"""Telegram-бот руководства BR Custom Forum: роли, баны, титулы, отчёты."""
from __future__ import annotations

import asyncio
import logging
import os
import sys
import time
from pathlib import Path

from aiogram import Bot, Dispatcher, F
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.filters import Command, CommandStart
from aiogram.types import BotCommand, CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message
from dotenv import load_dotenv

sys.path.insert(0, str(Path(__file__).resolve().parent))
from server import BADGES, STORE, Api, start_server  # noqa: E402

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / ".env")
TOKEN = os.getenv("BOT_TOKEN", "").strip()
GITHUB_REPO = os.getenv("GITHUB_REPO", "https://github.com/BR-Custom-Forum/BR-Custom-Forum").strip().rstrip("/")
OWNER_ID = int(os.getenv("OWNER_ID", "6564808901"))

CHARMS = ("crystal", "crown", "heart", "flame", "star", "bolt", "rose", "shield", "key", "dragon", "medal", "halo")
STAFF_LEVEL = {"member": 0, "mod": 50, "helper": 60, "admin": 80, "supervisor": 90, "team": 100, "owner": 100}
ROLE_ALIAS = {
    "helper": "helper", "support": "helper", "поддержка": "helper", "хелпер": "helper",
    "admin": "admin", "админ": "admin", "администратор": "admin",
    "supervisor": "supervisor", "следящий": "supervisor", "след": "supervisor",
    "mod": "mod", "moderation": "mod", "модерация": "mod", "модер": "mod",
    "team": "team", "команда": "team", "проект": "team",
    "member": "member", "участник": "member", "снять": "member",
}
# Две лестницы: поддержка → админ → следящий за адм; модерация → команда проекта.
NEXT_ROLE = {"helper": "admin", "admin": "supervisor", "mod": "team"}
PREV_ROLE = {"team": "mod", "supervisor": "admin", "admin": "helper", "helper": "member", "mod": "member"}
ASSIGNABLE = {
    "team": {"team", "supervisor", "admin", "helper", "mod", "member"},
    "owner": {"team", "supervisor", "admin", "helper", "mod", "member"},
    "supervisor": {"admin", "helper", "mod", "member"},
    "admin": {"helper", "mod", "member"},
}
ROLE_NAME = {
    "team": "команда проекта", "owner": "владелец", "supervisor": "следящий за администрацией",
    "admin": "админ", "helper": "поддержка", "mod": "модерация", "member": "участник",
}


def staff_of(uid: int) -> str:
    if uid == OWNER_ID:
        return "team"
    rec = (STORE.kv_get("staff", {}) or {}).get(str(uid), "member")
    if isinstance(rec, dict):
        return str(rec.get("role") or "member")
    return str(rec or "member")


def can(uid: int, need: str) -> bool:
    return STAFF_LEVEL.get(staff_of(uid), 0) >= STAFF_LEVEL[need]


def can_touch(actor_id: int, target_role: str) -> bool:
    actor = staff_of(actor_id)
    if target_role == "owner" and actor_id != OWNER_ID:
        return False
    if actor in ("team", "owner"):
        return True
    return STAFF_LEVEL.get(actor, 0) > STAFF_LEVEL.get(target_role, 0)


def set_staff(uid: int, role: str, nick: str = "") -> None:
    staff = dict(STORE.kv_get("staff", {}) or {})
    prev = staff.get(str(uid))
    if not nick and isinstance(prev, dict):
        nick = str(prev.get("nick") or "")
    staff[str(uid)] = {"role": role, "nick": nick[:40]}
    STORE.kv_set("staff", staff)


def sync_staff_nick(nick: str, role: str) -> None:
    staff = dict(STORE.kv_get("staff", {}) or {})
    changed = False
    for uid, rec in staff.items():
        if isinstance(rec, dict) and str(rec.get("nick") or "").lower() == nick.lower():
            staff[uid] = {"role": "team" if role == "owner" else role, "nick": rec.get("nick") or nick}
            changed = True
    if changed:
        STORE.kv_set("staff", staff)


def clear_staff_nick(nick: str) -> None:
    sync_staff_nick(nick, "member")


def parse_role(raw: str) -> str:
    return ROLE_ALIAS.get(raw.strip().lower(), "")


def esc(value) -> str:
    from html import escape
    return escape(str(value or ""))


def kb(rows: list[list[tuple[str, str]]]) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=text, callback_data=data) for text, data in row] for row in rows
    ])


def menu() -> InlineKeyboardMarkup:
    return kb([
        [("👥 Состав", "bcf:team"), ("📨 Заявки", "bcf:apps")],
        [("🚫 Бан", "bcf:ban"), ("✅ Разбан", "bcf:unban")],
        [("🎖 Титул", "bcf:title"), ("🔮 Брелок", "bcf:charm")],
        [("⚠️ Нарушение", "bcf:violation"), ("📊 Отчёт", "bcf:fullreport")],
        [("📜 Логи", "bcf:logs"), ("📋 Форма", "bcf:form")],
        [("📊 Таблица", "bcf:sheet"), ("🐙 GitHub", "bcf:github")],
    ])


def audit(actor: str, action: str, target: str, detail: str, violation: bool = False) -> dict:
    rec = STORE.add_log(actor, action, target, detail, violation)
    STORE.sync_sheet(rec)
    return rec


def apply_role(nick: str, role: str, actor: str, detail: str) -> None:
    profile = STORE.profile(nick)
    profile["nick"] = nick
    profile["role"] = role
    if role == "member":
        profile["roleTitle"] = ""
        profile["roleSymbol"] = ""
        profile["roleColor"] = ""
    elif role in BADGES:
        title, symbol, color = BADGES[role]
        profile["roleTitle"], profile["roleSymbol"], profile["roleColor"] = title, symbol, color
    STORE.save_profile(profile)
    sync_staff_nick(nick, role)
    audit(actor, "role", nick, detail)


def report_text() -> str:
    rows = STORE.activity_rows()
    lines = [
        f"📊 <b>Отчёт руководства</b> · {time.strftime('%Y-%m-%d %H:%M')}",
        "Кто что делал и было ли нарушение правил.",
        "",
    ]
    if not rows:
        lines.append("Действий пока нет.")
    for row in rows[:25]:
        lines.append(
            f"• <b>{esc(row['nick'])}</b> · {esc(row['role'])} · действий {row['actions']} · "
            f"нарушение: <b>{row['broke']}</b> ({row['violations']})"
        )
        if row["what"]:
            lines.append(f"  {esc(row['what'][:220])}")
    lines.append(f"\nGoogle Таблица: {esc(STORE.kv_get('sheetUrl', 'не подключена'))}")
    lines.append(f"Google Форма: {esc(STORE.kv_get('formUrl', 'не подключена'))}")
    return "\n".join(lines)


async def main() -> None:
    if not TOKEN:
        raise RuntimeError("Укажи BOT_TOKEN в br_custom_forum_bot/.env")
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s: %(message)s")
    bot = Bot(TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = Dispatcher()
    loop = asyncio.get_running_loop()

    def notify_owner(text: str) -> None:
        chat = STORE.kv_get("tgChat", "")
        targets = []
        if str(chat).lstrip("-").isdigit():
            targets.append(int(chat))
        targets.append(OWNER_ID)
        for uid in dict.fromkeys(targets):
            asyncio.run_coroutine_threadsafe(bot.send_message(uid, text), loop)

    srv = start_server(Api(notify_owner), int(os.getenv("BCF_API_PORT", "8787")))
    logging.info("API руководства запущен на порту %s", srv.server_address[1])

    try:
        await bot.set_my_name(name="BR Руководство")
        await bot.set_my_short_description(short_description="Баны, роли, поддержка, титулы и отчёты BR Custom Forum")
        await bot.set_my_description(description=(
            "Бот руководства BR Custom Forum. "
            "Назначение поддержки, админов и следящих, команда проекта, баны, титулы, брелки, "
            "заявки на модерацию из Google Формы и автоматический отчёт в Google Таблицу: "
            "кто что сделал и было ли нарушение правил."
        ))
        await bot.set_my_commands([
            BotCommand(command="start", description="Панель руководства"),
            BotCommand(command="appoint", description="Назначить роль по Telegram ID"),
            BotCommand(command="promote", description="Повысить по лестнице"),
            BotCommand(command="demote", description="Понизить"),
            BotCommand(command="revoke", description="Забрать роль, титул и брелок"),
            BotCommand(command="ban", description="Бан в скрипте"),
            BotCommand(command="unban", description="Снять бан"),
            BotCommand(command="violation", description="Записать нарушение правил"),
            BotCommand(command="givetitle", description="Выдать титул"),
            BotCommand(command="taketitle", description="Забрать титул"),
            BotCommand(command="charm", description="Выдать брелок"),
            BotCommand(command="takecharm", description="Забрать брелок"),
            BotCommand(command="logs", description="Лог действий"),
            BotCommand(command="fullreport", description="Отчёт: кто что делал"),
            BotCommand(command="sheet", description="Подключить Google Таблицу"),
            BotCommand(command="form", description="Подключить Google Форму"),
            BotCommand(command="modapps", description="Заявки на модерацию"),
            BotCommand(command="who", description="Карточка человека"),
        ])
    except Exception as exc:
        logging.warning("Не удалось обновить профиль бота: %s", exc)

    def actor_name(m: Message) -> str:
        return (m.from_user.full_name or m.from_user.username or str(m.from_user.id))[:60]

    @dp.message(CommandStart())
    async def start(m: Message) -> None:
        role = ROLE_NAME.get(staff_of(m.from_user.id), "участник")
        await m.answer(
            "💎 <b>BR Руководство</b>\n"
            f"Твоя роль в боте: <b>{esc(role)}</b>\n\n"
            "Две лестницы повышения:\n"
            "• поддержка → админ → следящий за администрацией\n"
            "• модерация → команда проекта\n"
            "Команда проекта видит и меняет всё. Титул, админку, поддержку и брелок можно забрать.\n\n"
            "<code>/appoint TELEGRAM_ID роль ник</code>\n"
            "Роли: helper, admin, supervisor, mod, team, member\n"
            "<code>/promote ник</code> · <code>/demote ник</code> · <code>/revoke ник</code>\n"
            "<code>/ban ник минуты причина</code> · <code>/violation ник описание</code>\n"
            "<code>/givetitle ник | Текст | ★ | #7dd3fc</code> · <code>/charm ник crystal</code>\n"
            "<code>/sheet URL</code> веб-приложения таблицы · <code>/form URL</code> Google Формы\n"
            "Пока таблица не подключена, отчёт копится в боте и уходит в неё командой /sheet.",
            reply_markup=menu(),
        )

    @dp.message(Command("chatid"))
    async def chatid(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Привязка чата доступна админу и выше.")
        if m.chat.type in ("group", "supergroup"):
            STORE.kv_set("tgChat", str(m.chat.id))
            await m.answer(f"✅ Чат руководства привязан: <code>{m.chat.id}</code>")
        else:
            await m.answer(f"Текущий чат: <code>{esc(STORE.kv_get('tgChat', 'не задан'))}</code>")

    @dp.message(Command("appoint"))
    async def appoint(m: Message) -> None:
        actor = staff_of(m.from_user.id)
        parts = (m.text or "").split()[1:]
        uid = None
        nick = ""
        role = ""
        if m.reply_to_message and m.reply_to_message.from_user and parts:
            uid = m.reply_to_message.from_user.id
            role = parse_role(parts[0])
            nick = " ".join(parts[1:])[:40]
        elif len(parts) >= 2 and parts[0].lstrip("-").isdigit():
            uid = int(parts[0])
            role = parse_role(parts[1])
            nick = " ".join(parts[2:])[:40]
        if uid is None or not role:
            return await m.answer(
                "Формат: <code>/appoint TELEGRAM_ID helper|admin|supervisor|mod|team|member Ник</code>\n"
                "Или ответь на сообщение человека: <code>/appoint admin Ник</code>"
            )
        if role not in ASSIGNABLE.get(actor, set()):
            return await m.answer("Эту роль может выдать только более высокая ступень. Команда проекта — любую.")
        if uid == OWNER_ID and m.from_user.id != OWNER_ID:
            return await m.answer("Доступ владельца не снимается.")
        if not can_touch(m.from_user.id, staff_of(uid)):
            return await m.answer("Нельзя менять равную или более высокую роль.")
        set_staff(uid, role, nick)
        if nick:
            apply_role(nick, role, actor_name(m), f"назначение в боте: {role}, tg {uid}")
        else:
            audit(actor_name(m), "appoint", str(uid), role)
        await m.answer(f"✅ Telegram <code>{uid}</code> → <b>{ROLE_NAME[role]}</b>" + (f" · ник <b>{esc(nick)}</b>" if nick else ""))

    @dp.message(Command("sethelper", "setadmin", "setsupervisor", "setteam", "setmod"))
    async def assign_by_nick(m: Message) -> None:
        command = (m.text or "").split()[0].split("@")[0].lower()
        role = {"/sethelper": "helper", "/setadmin": "admin", "/setsupervisor": "supervisor", "/setteam": "team", "/setmod": "mod"}[command]
        if role not in ASSIGNABLE.get(staff_of(m.from_user.id), set()):
            return await m.answer("Недостаточно прав для этой роли.")
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer(f"Формат: <code>{command} ник</code>")
        apply_role(nick, role, actor_name(m), f"роль скрипта {role}")
        await m.answer(
            f"✅ <b>{esc(nick)}</b> → {ROLE_NAME[role]}\n"
            "Доступ к командам бота: <code>/appoint TELEGRAM_ID " + role + " " + esc(nick) + "</code>"
        )

    @dp.message(Command("promote"))
    async def promote(m: Message) -> None:
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/promote ник</code>\nПоддержка → админ → следящий. Модерация → команда проекта.")
        current = STORE.profile(nick).get("role") or "member"
        nxt = NEXT_ROLE.get(current)
        if not nxt:
            return await m.answer(f"У роли «{ROLE_NAME.get(current, current)}» нет следующей ступени. Назначение: /appoint.")
        if not can(m.from_user.id, "team") and nxt not in ASSIGNABLE.get(staff_of(m.from_user.id), set()):
            return await m.answer("Эту ступень повышает команда проекта.")
        if not can_touch(m.from_user.id, current):
            return await m.answer("Нельзя повышать равную или более высокую роль.")
        apply_role(nick, nxt, actor_name(m), f"повышение {current} → {nxt}")
        await m.answer(f"⬆️ <b>{esc(nick)}</b>: {ROLE_NAME.get(current, current)} → <b>{ROLE_NAME[nxt]}</b>")

    @dp.message(Command("demote"))
    async def demote(m: Message) -> None:
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/demote ник</code>")
        current = STORE.profile(nick).get("role") or "member"
        prev = PREV_ROLE.get(current)
        if not prev:
            return await m.answer("Ниже опускать некуда.")
        if not can_touch(m.from_user.id, current):
            return await m.answer("Недостаточно прав.")
        apply_role(nick, prev, actor_name(m), f"понижение {current} → {prev}")
        await m.answer(f"⬇️ <b>{esc(nick)}</b>: {ROLE_NAME.get(current, current)} → <b>{ROLE_NAME[prev]}</b>")

    @dp.message(Command("revoke"))
    async def revoke(m: Message) -> None:
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/revoke ник</code> — забирает роль, титул и брелок.")
        current = STORE.profile(nick).get("role") or "member"
        if not can_touch(m.from_user.id, current):
            return await m.answer("Забрать эту роль может только более высокая ступень.")
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["role"] = "member"
        profile["roleTitle"] = ""
        profile["roleSymbol"] = ""
        profile["roleColor"] = ""
        profile["charm"] = ""
        STORE.save_profile(profile)
        clear_staff_nick(nick)
        audit(actor_name(m), "revoke", nick, f"сняты роль {current}, титул и брелок")
        await m.answer(f"✅ У <b>{esc(nick)}</b> забраны роль, титул и брелок. Бан, если был, остаётся.")

    @dp.message(Command("ban"))
    async def ban(m: Message) -> None:
        if not can(m.from_user.id, "mod"):
            return await m.answer("Бан доступен модерации, поддержке и выше.")
        parts = (m.text or "").split(maxsplit=3)
        if len(parts) < 3:
            return await m.answer("Формат: <code>/ban ник минуты причина</code> (0 минут = навсегда)")
        nick = parts[1][:40]
        target_role = STORE.profile(nick).get("role") or "member"
        if not can_touch(m.from_user.id, target_role):
            return await m.answer("Нельзя банить равную или более высокую роль.")
        try:
            minutes = int(parts[2])
            reason = parts[3] if len(parts) > 3 else "Нарушение правил"
        except ValueError:
            minutes, reason = 1440, " ".join(parts[2:])
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["ban"] = {
            "active": True, "reason": reason[:300],
            "until": int(time.time() * 1000) + minutes * 60000 if minutes else 0,
            "by": actor_name(m)[:40], "at": time.strftime("%Y-%m-%d %H:%M"),
        }
        STORE.save_profile(profile)
        audit(actor_name(m), "ban", nick, reason[:300], True)
        await m.answer(f"🚫 Бан в скрипте: <b>{esc(nick)}</b> · {minutes or 'навсегда'} мин. Нарушение правил: ДА")

    @dp.message(Command("unban"))
    async def unban(m: Message) -> None:
        if not can(m.from_user.id, "helper"):
            return await m.answer("Разбан доступен поддержке и выше.")
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/unban ник</code>")
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Недостаточно прав.")
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["ban"] = None
        STORE.save_profile(profile)
        audit(actor_name(m), "unban", nick, "Бан в скрипте снят")
        await m.answer(f"✅ Бан снят: <b>{esc(nick)}</b>")

    @dp.message(Command("violation"))
    async def violation(m: Message) -> None:
        if not can(m.from_user.id, "mod"):
            return await m.answer("Нарушения фиксирует модерация, поддержка и выше.")
        parts = (m.text or "").split(maxsplit=2)
        if len(parts) < 3:
            return await m.answer("Формат: <code>/violation ник описание</code>")
        nick, detail = parts[1][:40], parts[2].strip()[:1000]
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Нельзя записать нарушение на равную или более высокую роль.")
        audit(actor_name(m), "violation", nick, detail, True)
        count = STORE.violations_of(nick)
        limit = int(STORE.kv_get("violationLimit", 3) or 3)
        banned = False
        if count >= limit:
            profile = STORE.profile(nick)
            profile["nick"] = nick
            profile["ban"] = {
                "active": True, "reason": f"Нарушений правил: {count}", "until": 0,
                "by": "Руководство", "at": time.strftime("%Y-%m-%d %H:%M"),
            }
            STORE.save_profile(profile)
            banned = True
        await m.answer(f"⚠️ <b>{esc(nick)}</b>: нарушение {count}/{limit}. Правил нарушал: ДА" + (" · автобан в скрипте" if banned else ""))

    @dp.message(Command("violimit"))
    async def violimit(m: Message) -> None:
        if not can(m.from_user.id, "team"):
            return await m.answer("Порог автобана меняет команда проекта.")
        raw = (m.text or "").partition(" ")[2].strip()
        if not raw.isdigit():
            return await m.answer("Формат: <code>/violimit 3</code>")
        STORE.kv_set("violationLimit", max(1, int(raw)))
        await m.answer(f"Автобан после {STORE.kv_get('violationLimit')} нарушений.")

    @dp.message(Command("givetitle"))
    async def givetitle(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Титулы выдаёт админ, следящий и команда проекта.")
        raw = (m.text or "").partition(" ")[2].strip()
        parts = [part.strip() for part in raw.split("|")]
        if len(parts) < 2 or not parts[0]:
            return await m.answer("Формат: <code>/givetitle ник | Текст титула | ★ | #7dd3fc</code>")
        nick = parts[0][:40]
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Недостаточно прав.")
        color = parts[3] if len(parts) > 3 and parts[3].startswith("#") else "#7dd3fc"
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["roleTitle"] = parts[1][:40]
        profile["roleSymbol"] = (parts[2] if len(parts) > 2 else "✦")[:8]
        profile["roleColor"] = color if len(color) in (4, 7, 9) else "#7dd3fc"
        STORE.save_profile(profile)
        audit(actor_name(m), "title", nick, profile["roleTitle"])
        await m.answer(f"🎖 <b>{esc(nick)}</b>: {esc(profile['roleSymbol'])}[ {esc(profile['roleTitle'])} ]")

    @dp.message(Command("taketitle"))
    async def taketitle(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Титул забирает админ и выше.")
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/taketitle ник</code>")
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Недостаточно прав.")
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["roleTitle"] = ""
        profile["roleSymbol"] = ""
        profile["roleColor"] = ""
        STORE.save_profile(profile)
        audit(actor_name(m), "taketitle", nick, "Титул снят")
        await m.answer(f"✅ Титул снят: <b>{esc(nick)}</b>")

    @dp.message(Command("title"))
    async def title(m: Message) -> None:
        if not can(m.from_user.id, "team"):
            return await m.answer("Общий титул владельца меняет команда проекта. Личный титул: /givetitle.")
        raw = (m.text or "").partition(" ")[2].strip()
        parts = [part.strip() for part in raw.split("|")]
        if not parts or not parts[0]:
            return await m.answer("Формат: <code>/title Владелец | ღ | #ff3355</code>")
        color = parts[2] if len(parts) > 2 and parts[2].startswith("#") else "#ff3355"
        STORE.kv_set("globalRoleStyle", {"title": parts[0][:40], "symbol": (parts[1] if len(parts) > 1 else "ღ")[:8], "color": color})
        audit(actor_name(m), "owner_title", "все", parts[0][:40])
        await m.answer("🎭 Общий титул владельца обновлён.")

    @dp.message(Command("charm"))
    async def charm(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Брелок выдаёт админ и выше.")
        parts = (m.text or "").split(maxsplit=2)
        if len(parts) < 3 or parts[2].strip() not in CHARMS:
            return await m.answer("Формат: <code>/charm ник брелок</code>\n" + ", ".join(CHARMS))
        nick = parts[1][:40]
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Недостаточно прав.")
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["charm"] = parts[2].strip()
        STORE.save_profile(profile)
        audit(actor_name(m), "charm", nick, profile["charm"])
        await m.answer(f"🔮 Брелок <code>{profile['charm']}</code> выдан: <b>{esc(nick)}</b>")

    @dp.message(Command("takecharm"))
    async def takecharm(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Брелок забирает админ и выше.")
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/takecharm ник</code>")
        if not can_touch(m.from_user.id, STORE.profile(nick).get("role") or "member"):
            return await m.answer("Недостаточно прав.")
        profile = STORE.profile(nick)
        profile["nick"] = nick
        profile["charm"] = ""
        STORE.save_profile(profile)
        audit(actor_name(m), "takecharm", nick, "Брелок снят")
        await m.answer(f"✅ Брелок снят: <b>{esc(nick)}</b>")

    @dp.message(Command("logs", "violations"))
    async def logs_cmd(m: Message) -> None:
        if not can(m.from_user.id, "helper") and not can(m.from_user.id, "mod"):
            return await m.answer("Логи видит модерация, поддержка и выше.")
        only = (m.text or "").startswith("/violations")
        rows = STORE.logs(25, only)
        body = "\n".join(
            f"#{r['id']} {r['ts']} · {esc(r['actor'])} · {esc(r['action'])} · <b>{esc(r['target'])}</b> · "
            f"{'нарушение ДА' if r['violation'] else 'нарушение НЕТ'} · {esc(r['detail'])[:120]}"
            for r in rows
        )
        await m.answer(("⚠️ <b>Нарушения</b>\n" if only else "📜 <b>Кто что делал</b>\n") + (body or "Записей нет."))

    @dp.message(Command("fullreport"))
    async def fullreport(m: Message) -> None:
        if not can(m.from_user.id, "supervisor"):
            return await m.answer("Сводку смотрит следящий и команда проекта.")
        text = report_text()
        await m.answer(text[:4000])
        chat = STORE.kv_get("tgChat", "")
        if str(chat).lstrip("-").isdigit():
            try:
                await bot.send_message(int(chat), text[:4000])
            except Exception:
                pass
        if STORE.push_summary():
            await m.answer("📊 Листы «Сводка» и «Состав» в Google Таблице обновлены.")

    @dp.message(Command("who"))
    async def who(m: Message) -> None:
        if not can(m.from_user.id, "mod"):
            return await m.answer("Карточку смотрит модерация и выше.")
        nick = (m.text or "").partition(" ")[2].strip()[:40]
        if not nick:
            return await m.answer("Формат: <code>/who ник</code>")
        profile = STORE.profile(nick)
        ban = profile.get("ban") or {}
        count = STORE.violations_of(nick)
        await m.answer(
            f"👤 <b>{esc(nick)}</b>\n"
            f"Роль: {ROLE_NAME.get(profile.get('role') or 'member', 'участник')}\n"
            f"Титул: {esc(profile.get('roleTitle') or 'нет')}\n"
            f"Брелок: {esc(profile.get('charm') or 'нет')}\n"
            f"Бан: {'ДА' if ban.get('active') else 'НЕТ'}\n"
            f"Нарушал правила: {'ДА' if count else 'НЕТ'} ({count})"
        )

    @dp.message(Command("sheet"))
    async def sheet_cmd(m: Message) -> None:
        if not can(m.from_user.id, "supervisor"):
            return await m.answer("Таблицу подключает следящий или команда проекта.")
        url = (m.text or "").partition(" ")[2].strip()
        if not url.startswith("https://script.google.com/"):
            return await m.answer(
                "Пришли URL веб-приложения из <code>google_apps_script.gs</code>.\n"
                "В таблице появятся листы «Логи», «Сводка» и «Состав»: кто что делал и было ли нарушение."
            )
        STORE.kv_set("sheetUrl", url)
        synced = sum(1 for row in STORE.logs(200) if not row["reported"] and STORE.sync_sheet(row))
        STORE.push_summary()
        await m.answer(f"✅ Таблица подключена. В неё ушло записей: {synced}. Дальше отчёт пишется сам после каждого действия.")

    @dp.message(Command("form", "apply"))
    async def form_cmd(m: Message) -> None:
        command = (m.text or "").split()[0].split("@")[0].lower()
        if command == "/form":
            if not can(m.from_user.id, "supervisor"):
                return await m.answer("Форму подключает следящий или команда проекта.")
            url = (m.text or "").partition(" ")[2].strip()
            if not url.startswith("https://docs.google.com/forms/"):
                return await m.answer("Нужна ссылка Google Формы. Поля: Ник и Обоснование. Отправка формы создаёт заявку в боте.")
            STORE.kv_set("formUrl", url)
            return await m.answer("✅ Google Форма заявок на модерацию подключена. Одобрение: /modapps — в поддержку или в модерацию.")
        url = STORE.kv_get("formUrl", "")
        await m.answer(f"📋 Заявка на модерацию:\n{url}" if url else "Форма ещё не задана. Команда: /form ссылка")

    @dp.message(Command("modapps"))
    async def modapps(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Заявки разбирает админ, следящий и команда проекта.")
        apps = STORE.apps("pending")
        if not apps:
            return await m.answer("Заявок нет. Форма для игроков: " + (STORE.kv_get("formUrl", "") or "ещё не подключена"))
        for app in apps[-15:]:
            await m.answer(
                f"📨 Заявка #{app['id']} от <b>{esc(app['nick'])}</b>\n{esc(app['text'])}",
                reply_markup=kb([[
                    ("🆘 Поддержка", f"bcfapp:helper:{app['id']}"),
                    ("⚖ Модерация", f"bcfapp:mod:{app['id']}"),
                    ("🚫 Отказ", f"bcfapp:no:{app['id']}"),
                ]]),
            )

    @dp.message(Command("team"))
    async def team(m: Message) -> None:
        if not can(m.from_user.id, "helper") and not can(m.from_user.id, "mod"):
            return await m.answer("Состав видит модерация, поддержка и выше.")
        profiles = [p for p in STORE.all_profiles() if (p.get("role") or "member") != "member"]
        lines = [
            f"• <b>{esc(p.get('nick'))}</b> — {ROLE_NAME.get(p.get('role'), p.get('role'))}"
            + (f" · {esc(p.get('roleTitle'))}" if p.get("roleTitle") else "")
            + (f" · {esc(p.get('charm'))}" if p.get("charm") else "")
            for p in profiles
        ]
        staff = STORE.kv_get("staff", {}) or {}
        access = [
            f"• tg <code>{uid}</code> — {ROLE_NAME.get(rec.get('role') if isinstance(rec, dict) else rec, 'участник')}"
            + (f" · {esc(rec.get('nick'))}" if isinstance(rec, dict) and rec.get("nick") else "")
            for uid, rec in staff.items()
        ]
        await m.answer(
            "👥 <b>Состав</b>\n" + ("\n".join(lines) or "В скрипте роли не назначены.")
            + "\n\n<b>Доступ к боту</b>\n" + ("\n".join(access) or "Пока только владелец. Назначение: /appoint")
        )

    @dp.message(Command("bcast"))
    async def bcast(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Объявление пишет админ и выше.")
        text = (m.text or "").partition(" ")[2].strip()
        if not text:
            return await m.answer("Формат: <code>/bcast текст</code>")
        rec = STORE.add_broadcast(text, actor_name(m))
        audit(actor_name(m), "broadcast", "все", text[:300])
        chat = STORE.kv_get("tgChat", "")
        if str(chat).lstrip("-").isdigit():
            try:
                await bot.send_message(int(chat), f"📢 <b>Объявление</b>\n{esc(text)}")
            except Exception as exc:
                logging.warning("Чат руководства недоступен: %s", exc)
        await m.answer(f"📢 Объявление #{rec['id']} отправлено в скрипт.")

    @dp.message(Command("sync"))
    async def sync_cmd(m: Message) -> None:
        if not can(m.from_user.id, "helper") and not can(m.from_user.id, "mod"):
            return await m.answer("Статус смотрит модерация, поддержка и выше.")
        profiles = STORE.all_profiles()
        online = sum(1 for p in profiles if p.get("lastSeen") and time.time() * 1000 - p["lastSeen"] < 900000)
        await m.answer(
            "📊 <b>Статус</b>\n"
            f"Профилей: {len(profiles)} · онлайн: {online}\n"
            f"Заявок: {len(STORE.apps('pending'))}\n"
            f"Таблица: {esc(STORE.kv_get('sheetUrl', 'не подключена'))}\n"
            f"Форма: {esc(STORE.kv_get('formUrl', 'не подключена'))}"
        )

    @dp.message(Command("alerts"))
    async def alerts(m: Message) -> None:
        if not can(m.from_user.id, "admin"):
            return await m.answer("Тревоги смотрит админ и выше.")
        rows = STORE.db.execute("SELECT text,created_at FROM alerts ORDER BY id DESC LIMIT 8").fetchall()
        await m.answer("🚨 <b>Тревоги</b>\n" + ("\n\n".join(f"{r['created_at']}\n{r['text']}" for r in rows) or "Тревог нет."))

    @dp.message(Command("github"))
    async def github(m: Message) -> None:
        await m.answer(
            f"🐙 <b>Репозиторий</b>\n{GITHUB_REPO}\n"
            f"Скрипт: {GITHUB_REPO}/blob/main/BR_Custom_Forum.user.js\n"
            f"Релизы: {GITHUB_REPO}/releases"
        )

    @dp.message(Command("teampass"))
    async def teampass(m: Message) -> None:
        if m.from_user.id != OWNER_ID:
            return await m.answer("Пароль скрытого раздела меняет владелец.")
        password = (m.text or "").partition(" ")[2].strip()[:60]
        if len(password) < 4:
            return await m.answer("Формат: <code>/teampass новый_пароль</code>")
        STORE.kv_set("teamPass", password)
        audit(actor_name(m), "teampass", "команда", "Пароль раздела обновлён")
        await m.answer("🔐 Пароль раздела команды обновлён.")

    @dp.message(Command("task"))
    async def task(m: Message) -> None:
        if not can(m.from_user.id, "helper"):
            return await m.answer("Задачи ставит поддержка и выше.")
        text = (m.text or "").partition(" ")[2].strip()
        if not text:
            return await m.answer("Формат: <code>/task текст</code>")
        item = STORE.add_task(text, actor_name(m))
        audit(actor_name(m), "task", "команда", text[:300])
        await m.answer(f"📌 Задача #{item['id']} создана.")

    @dp.message(Command("tasks"))
    async def tasks(m: Message) -> None:
        if not can(m.from_user.id, "helper") and not can(m.from_user.id, "mod"):
            return await m.answer("Задачи видит состав.")
        rows = [item for item in STORE.tasks() if item["status"] == "open"]
        await m.answer("📌 <b>Задачи</b>\n" + ("\n".join(f"#{item['id']} {esc(item['title'])}" for item in rows) or "Открытых задач нет."))

    @dp.message(Command("done"))
    async def done(m: Message) -> None:
        if not can(m.from_user.id, "helper"):
            return await m.answer("Закрывает поддержку и выше.")
        raw = (m.text or "").partition(" ")[2].strip()
        if not raw.isdigit():
            return await m.answer("Формат: <code>/done ID</code>")
        STORE.close_task(int(raw))
        audit(actor_name(m), "task_done", raw, "Задача закрыта")
        await m.answer(f"✅ Задача #{raw} закрыта.")

    @dp.message(Command("report"))
    async def report(m: Message) -> None:
        if not can(m.from_user.id, "mod"):
            return await m.answer("Отчёт пишет модерация, поддержка и выше.")
        text = (m.text or "").partition(" ")[2].strip()
        if not text:
            return await m.answer("Формат: <code>/report текст</code>")
        item = STORE.add_report(actor_name(m), text)
        audit(actor_name(m), "report", "руководство", text[:500])
        await m.answer(f"📄 Отчёт #{item['id']} сохранён и уйдёт в таблицу вместе с логом.")

    @dp.message(F.chat.type.in_({"group", "supergroup"}) & F.text & ~F.text.startswith("/"))
    async def group_msg(m: Message) -> None:
        text = (m.text or "").strip()
        if text:
            STORE.add_chat(m.from_user.full_name[:40], text)

    @dp.callback_query(F.data.startswith("bcfapp:"))
    async def app_decision(c: CallbackQuery) -> None:
        if not can(c.from_user.id, "admin"):
            return await c.answer("Недостаточно прав", show_alert=True)
        _, action, raw = c.data.split(":")
        app = next((item for item in STORE.apps() if item["id"] == int(raw) and item["status"] == "pending"), None)
        if not app:
            return await c.answer("Уже обработана")
        if action == "no":
            STORE.set_app(app["id"], "rejected", c.from_user.id)
            audit(c.from_user.full_name, "app_reject", app["nick"], "Заявка отклонена")
            verdict = "отклонена"
        else:
            role = "helper" if action == "helper" else "mod"
            if role not in ASSIGNABLE.get(staff_of(c.from_user.id), set()):
                return await c.answer("Эту роль назначает более высокая ступень", show_alert=True)
            STORE.set_app(app["id"], "approved", c.from_user.id)
            apply_role(app["nick"], role, c.from_user.full_name, f"заявка #{app['id']} → {role}")
            verdict = ROLE_NAME[role]
        if c.message:
            await c.message.edit_text(f"📨 {esc(app['nick'])}: {verdict}")
        await c.answer("Готово")

    def as_user(c: CallbackQuery, text: str) -> Message:
        return c.message.model_copy(update={"from_user": c.from_user, "text": text})

    @dp.callback_query(F.data.startswith("bcf:"))
    async def cb_menu(c: CallbackQuery) -> None:
        action = c.data.split(":")[1]
        hints = {
            "ban": "🚫 <code>/ban ник минуты причина</code>",
            "unban": "✅ <code>/unban ник</code>",
            "charm": "🔮 <code>/charm ник crystal</code>\nСнять: <code>/takecharm ник</code>",
            "title": "🎖 <code>/givetitle ник | Текст | ★ | #7dd3fc</code>\nСнять: <code>/taketitle ник</code> или всё сразу <code>/revoke ник</code>",
            "violation": "⚠️ <code>/violation ник описание</code>",
            "sheet": "📊 <code>/sheet https://script.google.com/...</code>",
            "github": None,
        }
        if action == "apps":
            await modapps(as_user(c, "/modapps"))
        elif action == "team":
            await team(as_user(c, "/team"))
        elif action == "logs":
            await logs_cmd(as_user(c, "/logs"))
        elif action == "fullreport":
            await fullreport(as_user(c, "/fullreport"))
        elif action == "github":
            await github(as_user(c, "/github"))
        elif action == "form":
            await form_cmd(as_user(c, "/apply"))
        else:
            await c.message.answer(hints.get(action, "Команды — в /start"))
        await c.answer()

    try:
        me = await bot.get_me()
        logging.info("Бот @%s запущен", me.username)
        await dp.start_polling(bot)
    finally:
        srv.shutdown()
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
