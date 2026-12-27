"""HTTP API для скрипта BR Custom Forum (stdlib, без внешних зависимостей).

Эндпоинты /api/bcf/*: state, heartbeat, app, alert, ban, grant, role-style,
broadcast, chat. Данные хранятся в data/bot.db (SQLite, WAL).
"""
from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Callable
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)
DB_PATH = DATA / "bot.db"

CHARMS = {
    "crystal", "crown", "heart", "flame", "star", "bolt",
    "rose", "shield", "key", "dragon", "medal", "halo",
}
ROLE_POWER = {"owner": 100, "team": 100, "supervisor": 90, "admin": 80, "helper": 60, "mod": 50, "member": 0}
BADGES = {
    "team": ("Команда проекта", "🔐", "#c084fc"),
    "owner": ("Владелец", "ღ", "#ff3355"),
    "supervisor": ("Следящий", "👁", "#f5c451"),
    "admin": ("Админ", "🛡", "#7dd3fc"),
    "helper": ("Поддержка", "🆘", "#38bdf8"),
    "mod": ("Модерация", "⚖", "#4ade80"),
}


def now() -> str:
    return time.strftime("%Y-%m-%d %H:%M")


def team_token(password: str) -> str:
    h = 2166136261
    for ch in str(password or ""):
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return format(h, "08x")


def key_of(nick: str) -> str:
    return str(nick or "").lower().strip().replace(" ", "_")


def badge_of(profile: dict, style: dict) -> tuple[str, str, str]:
    role = profile.get("role") or "member"
    if profile.get("roleTitle"):
        color = str(profile.get("roleColor") or "#7dd3fc")
        if not (color.startswith("#") and len(color) in (4, 7, 9)):
            color = "#7dd3fc"
        return str(profile.get("roleTitle"))[:40], str(profile.get("roleSymbol") or "✦")[:8], color
    if role == "owner":
        return str(style.get("title") or "Владелец")[:40], str(style.get("symbol") or "ღ")[:8], str(style.get("color") or "#ff3355")
    if role in BADGES:
        return BADGES[role]
    return "", "", ""


class Store:
    def __init__(self) -> None:
        self.db = sqlite3.connect(DB_PATH, check_same_thread=False, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA journal_mode=WAL")
        self.db.executescript(
            """
            CREATE TABLE IF NOT EXISTS profiles (
                nick_key TEXT PRIMARY KEY, nick TEXT NOT NULL, data TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS apps (
                id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, nick TEXT NOT NULL,
                text TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT NOT NULL, reviewer_id INTEGER
            );
            CREATE TABLE IF NOT EXISTS broadcasts (
                id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL,
                author TEXT NOT NULL, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS chat (
                id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT NOT NULL,
                text TEXT NOT NULL, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, author TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT, nick TEXT NOT NULL, text TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, actor TEXT NOT NULL,
                action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL,
                violation INTEGER NOT NULL DEFAULT 0, reported INTEGER NOT NULL DEFAULT 0
            );
            """
        )
        self.db.commit()
        self.lock = threading.Lock()

    def kv_get(self, k: str, fallback=None):
        r = self.db.execute("SELECT value FROM kv WHERE key=?", (k,)).fetchone()
        return json.loads(r["value"]) if r else fallback

    def kv_set(self, k: str, v) -> None:
        with self.lock:
            self.db.execute("INSERT INTO kv(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                            (k, json.dumps(v, ensure_ascii=False)))
            self.db.commit()

    def profile(self, nick: str) -> dict:
        r = self.db.execute("SELECT data FROM profiles WHERE nick_key=?", (key_of(nick),)).fetchone()
        return json.loads(r["data"]) if r else {}

    def save_profile(self, data: dict) -> None:
        nick = data.get("nick", "")
        with self.lock:
            self.db.execute(
                "INSERT INTO profiles(nick_key,nick,data) VALUES(?,?,?) "
                "ON CONFLICT(nick_key) DO UPDATE SET nick=excluded.nick,data=excluded.data",
                (key_of(nick), nick, json.dumps(data, ensure_ascii=False)),
            )
            self.db.commit()

    def all_profiles(self, limit: int = 200) -> list[dict]:
        return [json.loads(r["data"]) for r in self.db.execute("SELECT data FROM profiles ORDER BY rowid DESC LIMIT ?", (limit,)).fetchall()]

    def add_app(self, kind: str, nick: str, text: str) -> int:
        with self.lock:
            cur = self.db.execute("INSERT INTO apps(kind,nick,text,status,created_at) VALUES(?,?,?,'pending',?)",
                                  (kind, nick, text[:1500], now()))
            self.db.commit()
            return cur.lastrowid

    def apps(self, status: str | None = None, limit: int = 50) -> list[dict]:
        sql = "SELECT * FROM apps WHERE 1=1"
        args: list = []
        if status:
            sql += " AND status=?"
            args.append(status)
        sql += " ORDER BY id DESC LIMIT ?"
        args.append(limit)
        return [dict(r) for r in self.db.execute(sql, args).fetchall()]

    def set_app(self, app_id: int, status: str, reviewer_id: int | None = None) -> None:
        with self.lock:
            self.db.execute("UPDATE apps SET status=?,reviewer_id=? WHERE id=?", (status, reviewer_id, app_id))
            self.db.commit()

    def add_broadcast(self, text: str, author: str) -> dict:
        with self.lock:
            cur = self.db.execute("INSERT INTO broadcasts(text,author,created_at) VALUES(?,?,?)", (text[:1200], author[:40], now()))
            self.db.commit()
        return {"id": cur.lastrowid, "text": text[:1200], "author": author[:40], "createdAt": now()}

    def broadcasts(self) -> list[dict]:
        return [
            {"id": r["id"], "text": r["text"], "author": r["author"], "createdAt": r["created_at"]}
            for r in self.db.execute("SELECT * FROM broadcasts ORDER BY id DESC LIMIT 30").fetchall()
        ][::-1]

    def add_chat(self, nick: str, text: str) -> dict:
        with self.lock:
            cur = self.db.execute("INSERT INTO chat(nick,text,created_at) VALUES(?,?,?)", (nick[:40], text[:1000], now()))
            self.db.commit()
        return {"id": cur.lastrowid, "nick": nick[:40], "text": text[:1000], "time": now()}

    def chat(self, limit: int = 40) -> list[dict]:
        return [
            {"id": r["id"], "nick": r["nick"], "text": r["text"], "time": r["created_at"]}
            for r in self.db.execute("SELECT * FROM chat ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        ][::-1]

    def add_task(self, title: str, author: str) -> dict:
        with self.lock:
            cur = self.db.execute("INSERT INTO tasks(title,author,status,created_at) VALUES(?,?,'open',?)",
                                  (title[:1000], author[:60], now()))
            self.db.commit()
        return {"id": cur.lastrowid, "title": title[:1000], "author": author[:60], "status": "open", "created_at": now()}

    def tasks(self, status: str | None = None) -> list[dict]:
        sql = "SELECT * FROM tasks WHERE 1=1"
        args: list = []
        if status:
            sql += " AND status=?"
            args.append(status)
        sql += " ORDER BY id DESC LIMIT 30"
        return [dict(r) for r in self.db.execute(sql, args).fetchall()]

    def close_task(self, task_id: int) -> None:
        with self.lock:
            self.db.execute("UPDATE tasks SET status='done' WHERE id=?", (task_id,))
            self.db.commit()

    def add_report(self, nick: str, text: str) -> dict:
        with self.lock:
            cur = self.db.execute("INSERT INTO reports(nick,text,created_at) VALUES(?,?,?)",
                                  (nick[:40], text[:1500], now()))
            self.db.commit()
        return {"id": cur.lastrowid, "nick": nick[:40], "text": text[:1500], "created_at": now()}

    def reports(self) -> list[dict]:
        return [dict(r) for r in self.db.execute("SELECT * FROM reports ORDER BY id DESC LIMIT 30").fetchall()]

    def add_log(self, actor: str, action: str, target: str, detail: str, violation: bool = False) -> dict:
        rec = {"ts": now(), "actor": str(actor or "")[:60], "action": str(action or "")[:60],
               "target": str(target or "")[:60], "detail": str(detail or "")[:1000],
               "violation": 1 if violation else 0, "reported": 0}
        with self.lock:
            cur = self.db.execute(
                "INSERT INTO logs(ts,actor,action,target,detail,violation,reported) VALUES(?,?,?,?,?,?,0)",
                (rec["ts"], rec["actor"], rec["action"], rec["target"], rec["detail"], rec["violation"]),
            )
            self.db.commit()
        rec["id"] = cur.lastrowid
        return rec

    def logs(self, limit: int = 100, violation_only: bool = False) -> list[dict]:
        sql = "SELECT * FROM logs WHERE 1=1"
        if violation_only:
            sql += " AND violation=1"
        sql += " ORDER BY id DESC LIMIT ?"
        return [dict(r) for r in self.db.execute(sql, (limit,)).fetchall()]

    def mark_reported(self, log_id: int) -> None:
        with self.lock:
            self.db.execute("UPDATE logs SET reported=1 WHERE id=?", (log_id,))
            self.db.commit()

    def violations_of(self, nick: str) -> int:
        return int(self.db.execute("SELECT COUNT(*) FROM logs WHERE violation=1 AND lower(target)=lower(?)", (nick,)).fetchone()[0])

    def activity_rows(self) -> list[dict]:
        buckets: dict[str, dict] = {}

        def bucket(name: str):
            name = str(name or "").strip()
            if not name or name == "—":
                return None
            return buckets.setdefault(name, {"did": [], "violations": 0})

        for r in reversed(self.logs(400)):
            actor = bucket(r["actor"])
            if actor is not None:
                bit = f"{r['ts']} {r['action']}"
                if r["target"]:
                    bit += f" → {r['target']}"
                if r["detail"]:
                    bit += f": {str(r['detail'])[:80]}"
                actor["did"].append(bit)
            if r["violation"]:
                target = bucket(r["target"])
                if target is not None:
                    target["violations"] += 1
        profiles = {key_of(p.get("nick", "")): p for p in self.all_profiles()}
        rows = []
        for name, info in buckets.items():
            profile = profiles.get(key_of(name), {})
            rows.append({
                "nick": name,
                "role": profile.get("role") or "—",
                "actions": len(info["did"]),
                "violations": info["violations"],
                "broke": "ДА" if info["violations"] else "НЕТ",
                "what": " | ".join(info["did"][-8:]),
            })
        rows.sort(key=lambda x: (-x["violations"], -x["actions"], x["nick"].lower()))
        return rows

    def roster_rows(self) -> list[dict]:
        rows = []
        for p in self.all_profiles():
            role = p.get("role") or "member"
            if role == "member" and not p.get("roleTitle") and not p.get("charm"):
                continue
            ban = p.get("ban") or {}
            rows.append({
                "nick": p.get("nick") or "",
                "role": role,
                "title": p.get("roleTitle") or "",
                "charm": p.get("charm") or "",
                "banned": "ДА" if ban.get("active") else "НЕТ",
                "violations": self.violations_of(p.get("nick") or ""),
                "broke": "ДА" if self.violations_of(p.get("nick") or "") else "НЕТ",
            })
        return rows

    def _post_sheet(self, payload: dict) -> bool:
        url = str(self.kv_get("sheetUrl", "") or "").strip()
        if not url.startswith("https://script.google.com/"):
            return False
        try:
            import urllib.request
            data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=8) as response:
                return response.status == 200
        except Exception:
            return False

    def push_summary(self) -> bool:
        ok_summary = self._post_sheet({"type": "summary", "rows": self.activity_rows(), "updated": now()})
        ok_roster = self._post_sheet({"type": "roster", "rows": self.roster_rows(), "updated": now()})
        return ok_summary or ok_roster

    def sync_sheet(self, rec: dict) -> bool:
        url = str(self.kv_get("sheetUrl", "") or "").strip()
        if not url.startswith("https://script.google.com/"):
            return False
        try:
            import urllib.request
            data = json.dumps({"type": "log", "row": rec}, ensure_ascii=False).encode("utf-8")
            req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=8) as r:
                ok = r.status == 200
            if ok:
                self.mark_reported(rec["id"])
                self.push_summary()
            return ok
        except Exception:
            return False

    def add_alert(self, payload: dict) -> str:
        text = (
            "🚨 <b>BR Custom Forum · защита скрипта</b>\n"
            f"Событие: <code>{str(payload.get('kind') or 'unknown')[:40]}</code>\n"
            f"Ник: <code>{str(payload.get('nick') or '—')[:40]}</code>\n"
            f"{json.dumps(payload.get('details') or {}, ensure_ascii=False)[:400]}\n"
            f"URL: {str(payload.get('href') or '')[:150]}"
        )
        with self.lock:
            self.db.execute("INSERT INTO alerts(text,created_at) VALUES(?,?)", (text, now()))
            self.db.commit()
        return text

    def state(self, nick: str) -> dict:
        p = self.profile(nick)
        style = self.kv_get("globalRoleStyle", {"title": "Владелец", "symbol": "ღ", "color": "#ff3355"})
        power = ROLE_POWER.get(p.get("role", "member"), 0)
        title, symbol, color = badge_of(p, style)
        ban = p.get("ban")
        if ban and ban.get("until") and float(ban["until"]) <= time.time() * 1000:
            ban = None
        return {
            "profile": p,
            "role": p.get("role", "member"),
            "roleTitle": title,
            "roleSymbol": symbol,
            "roleColor": color,
            "level": p.get("level", 1),
            "xp": p.get("xp", 0),
            "charm": p.get("charm", ""),
            "ban": ban,
            "globalRoleStyle": style,
            "broadcasts": self.broadcasts(),
            "chat": self.chat(),
            "formUrl": self.kv_get("formUrl", ""),
            "sheetUrl": self.kv_get("sheetUrl", ""),
            "apps": self.apps() if power >= 50 else [],
            "pendingApps": len(self.apps("pending")),
            "roles": {
                key_of(q.get("nick", "")): dict(zip(("title", "symbol", "color"), badge_of(q, style)))
                for q in self.all_profiles() if q.get("role", "member") != "member"
            },
            "profiles": {
                key_of(q.get("nick", "")): {"nick": q.get("nick"), "hardware": q.get("hardware"),
                                             "level": q.get("level", 1), "lastSeen": q.get("lastSeen", 0)}
                for q in self.all_profiles() if q.get("hardware")
            },
            "syncedAt": int(time.time() * 1000),
        }


STORE = Store()


class Api:
    def __init__(self, notify: Callable[[str], None] | None = None) -> None:
        self.notify = notify

    def team_status(self) -> dict:
        import time as _t
        profs = STORE.all_profiles()
        online = sum(1 for p in profs if p.get("lastSeen") and _t.time() * 1000 - p["lastSeen"] < 900000)
        return {
            "ok": True, "cloudflare": "Python API / Cloudflare-ready",
            "bot": "активен" if os.getenv("BOT_TOKEN") else "не задан",
            "profiles": len(profs), "online": online,
            "apps": len(STORE.apps()), "pendingApps": len(STORE.apps("pending")),
            "broadcasts": len(STORE.broadcasts()), "bugs": len(self.team_bugs()),
            "ts": now(),
        }

    def team_bugs(self) -> list[dict]:
        return STORE.kv_get("bugs", [])

    def auth(self, body: dict, need: int) -> bool:
        secret = os.getenv("BCF_API_KEY", "").strip()
        if secret:
            return body.get("_key") == secret
        actor = STORE.profile(str(body.get("by") or ""))
        return ROLE_POWER.get(actor.get("role", "member"), 0) >= need

    def handle(self, action: str, method: str, query: dict, body: dict) -> tuple[int, dict]:
        if action == "state" and method == "GET":
            return 200, STORE.state((query.get("nick") or [""])[0])
        if method != "POST":
            return 405, {"error": "Method not allowed"}
        if action == "team-auth":
            password = str(body.get("password") or "")
            current = STORE.kv_get("teamPass", "BRCF-TEAM-2026")
            if password != current:
                return 403, {"ok": False, "error": "bad password"}
            return 200, {"ok": True, "token": team_token(current), "status": self.team_status(), "bugs": self.team_bugs()}

        if action in ("status", "bugreport"):
            current = STORE.kv_get("teamPass", "BRCF-TEAM-2026")
            if body.get("token") != team_token(current):
                return 403, {"ok": False, "error": "forbidden"}
            if action == "status":
                return 200, {"ok": True, **self.team_status(), "bugs": self.team_bugs()}
            bugs = self.team_bugs()
            bugs.append({
                "id": int(time.time() * 1000), "nick": str(body.get("nick") or "—")[:40],
                "code": str(body.get("code") or "БАГ")[:40], "text": str(body.get("text") or "")[:1500],
                "errors": list(body.get("errors") or [])[:5], "time": now(),
            })
            STORE.kv_set("bugs", bugs[-50:])
            if self.notify:
                try:
                    self.notify(f"🐛 <b>Баг от команды</b> [{str(body.get('code') or 'БАГ')}]\n{str(body.get('text') or '')[:600]}")
                except Exception:
                    pass
            return 200, {"ok": True}

        if action == "alert":
            text = STORE.add_alert(body)
            if self.notify:
                try: self.notify(text)
                except Exception: pass
            return 200, {"ok": True}
        nick = str(body.get("nick") or "").strip()[:40]
        if action == "heartbeat":
            if not nick: return 400, {"error": "nick required"}
            p = STORE.profile(nick)
            p["nick"] = nick
            p["lastSeen"] = int(time.time() * 1000)
            if isinstance(body.get("hardware"), dict):
                p["hardware"] = {str(k): str(v)[:120] for k, v in body["hardware"].items() if k not in ("cores", "memory")}
                p["hardware"]["cores"] = body["hardware"].get("cores") or 0
                p["hardware"]["memory"] = body["hardware"].get("memory") or 0
            p["level"] = max(int(p.get("level") or 1), int(body.get("level") or 1))
            p["xp"] = max(int(p.get("xp") or 0), int(body.get("xp") or 0))
            STORE.save_profile(p)
            return 200, {"ok": True}
        if action == "app":
            if not nick: return 400, {"error": "nick required"}
            app_id = STORE.add_app(body.get("kind") if body.get("kind") in ("mod", "appeal", "report") else "mod", nick, str(body.get("text") or ""))
            if self.notify:
                try: self.notify(f"📨 <b>Новая заявка в скрипт</b> (#{app_id}) от {nick}\n{str(body.get('text') or '')[:600]}")
                except Exception: pass
            return 200, {"ok": True, "id": app_id}
        if action == "modstats":
            text = str(body.get("text") or "")[:1500]
            nick = str(body.get("nick") or "").strip()[:40] or "—"
            rec = STORE.add_log(nick, "mod_stats", "отчёт активности", text)
            STORE.sync_sheet(rec)
            return 200, {"ok": True}

        if action == "google-form":
            # Webhook из Google Формы (Apps Script onFormSubmit)
            nick = str(body.get("nick") or body.get("Ник") or "").strip()[:40]
            text = str(body.get("text") or body.get("Комментарий") or "Заявка через Google Форму")[:1500]
            if not nick: return 400, {"error": "nick required"}
            app_id = STORE.add_app("mod", nick, text)
            rec = STORE.add_log("Google Form", "mod_apply", nick, text)
            STORE.sync_sheet(rec)
            if self.notify:
                try: self.notify(f"📋 <b>Заявка на модерацию из Google Формы</b> (#{app_id})\nОт: {nick}\n{text}")
                except Exception: pass
            return 200, {"ok": True, "id": app_id}

        if action == "sheet":
            url = str(body.get("url") or "").strip()
            if not url.startswith("https://script.google.com/"):
                return 400, {"error": "Нужен URL Google Apps Script Web App"}
            STORE.kv_set("sheetUrl", url)
            return 200, {"ok": True}

        if action == "form":
            url = str(body.get("url") or "").strip()
            if not url.startswith("https://docs.google.com/forms/"):
                return 400, {"error": "Нужен URL Google Формы"}
            STORE.kv_set("formUrl", url)
            return 200, {"ok": True}

        if action in ("violation", "report"):
            if not self.auth(body, 50): return 403, {"error": "forbidden"}
            if action == "violation":
                target = str(body.get("nick") or "").strip()[:40]
                if not target: return 400, {"error": "nick required"}
                detail = str(body.get("text") or body.get("reason") or "Нарушение правил")[:1000]
                rec = STORE.add_log(str(body.get("by") or body.get("actor") or "—"), "violation", target, detail, True)
                STORE.sync_sheet(rec)
                count = STORE.violations_of(target)
                limit = int(STORE.kv_get("violationLimit", 3))
                banned = False
                if count >= limit:
                    p = STORE.profile(target); p["nick"] = target
                    p["ban"] = {"active": True, "reason": f"Нарушений правил: {count}", "until": 0,
                                "by": "Руководство", "at": now()}
                    STORE.save_profile(p)
                    banned = True
                if self.notify:
                    try: self.notify(f"⚠️ <b>Нарушение</b>: {target} ({count}/{limit})\n{detail}\n{'🚫 Автобан в скрипте' if banned else ''}")
                    except Exception: pass
                return 200, {"ok": True, "violations": count, "autoBanned": banned, "log": rec}
            recs = STORE.logs(int(body.get("limit") or 100), bool(body.get("violationsOnly")))
            text = "\n".join(
                f"{r['ts']} | {r['actor']} | {r['action']} | {r['target']} | {'⚠️ ' if r['violation'] else ''}{r['detail']}"
                for r in recs[:50]
            )
            return 200, {"ok": True, "logs": recs, "text": text, "sheetUrl": STORE.kv_get("sheetUrl", ""), "formUrl": STORE.kv_get("formUrl", "")}

        if action == "chat":
            if not nick: return 400, {"error": "nick required"}
            msg = STORE.add_chat(nick, str(body.get("text") or ""))
            if self.notify:
                try: self.notify(f"💬 <b>{nick}</b>: {msg['text']}")
                except Exception: pass
            return 200, {"ok": True, "message": msg}
        if not self.auth(body, 80 if action in ("role-style", "broadcast", "grant") else 50):
            return 403, {"error": "forbidden"}
        if action == "ban":
            target = str(body.get("nick") or "").strip()[:40]
            if not target: return 400, {"error": "nick required"}
            actor = STORE.profile(str(body.get("by") or ""))
            other = STORE.profile(target)
            actor_power = ROLE_POWER.get(actor.get("role", "member"), 0)
            other_power = ROLE_POWER.get(other.get("role", "member"), 0)
            if other.get("role") == "owner" and actor.get("role") != "owner":
                return 403, {"error": "cannot ban owner"}
            if other_power > actor_power or (other_power == actor_power and actor.get("role") not in ("owner", "team")):
                return 403, {"error": "cannot ban equal or higher role"}
            p = STORE.profile(target); p["nick"] = target
            if body.get("unban"):
                p["ban"] = None
                detail = "Разбан в скрипте"
                violation = False
                action_name = "unban"
            else:
                mins = max(0, min(60 * 24 * 365, int(body.get("minutes") or 0)))
                reason = str(body.get("reason") or "Нарушение правил скрипта")[:300]
                p["ban"] = {"active": True, "reason": reason,
                            "until": int(time.time() * 1000) + mins * 60000 if mins else 0,
                            "by": str(body.get("by") or "Модерация")[:40], "at": now()}
                detail = reason
                violation = True
                action_name = "ban"
            STORE.save_profile(p)
            rec = STORE.add_log(str(body.get("by") or "API"), action_name, target, detail, violation)
            STORE.sync_sheet(rec)
            return 200, {"ok": True}
        if action == "grant":
            target = str(body.get("nick") or "").strip()[:40]
            if not target: return 400, {"error": "nick required"}
            p = STORE.profile(target); p["nick"] = target
            if "charm" in body:
                p["charm"] = str(body["charm"]) if body["charm"] in CHARMS else ""
            if self.auth(body, 80) and "role" in body and body["role"] in ROLE_POWER:
                p["role"] = body["role"]
            if self.auth(body, 80) and "roleTitle" in body:
                p["roleTitle"] = str(body.get("roleTitle") or "")[:40]
                p["roleSymbol"] = str(body.get("roleSymbol") or "ღ")[:8]
                col = str(body.get("roleColor") or "#ff3355")
                p["roleColor"] = col if col.startswith("#") and len(col) in (4, 7, 9) else "#ff3355"
            STORE.save_profile(p)
            detail = " ".join(part for part in (
                f"роль {p.get('role')}" if "role" in body else "",
                f"титул {p.get('roleTitle')}" if "roleTitle" in body else "",
                f"брелок {p.get('charm') or 'снят'}" if "charm" in body else "",
            ) if part)
            rec = STORE.add_log(str(body.get("by") or "API"), "grant", target, detail or "выдача", False)
            STORE.sync_sheet(rec)
            return 200, {"ok": True}
        if action == "role-style":
            col = str(body.get("color") or "#ff3355")
            if not (col.startswith("#") and len(col) in (4, 7, 9)): col = "#ff3355"
            STORE.kv_set("globalRoleStyle", {"title": str(body.get("title") or "Владелец")[:40],
                                             "symbol": str(body.get("symbol") or "ღ")[:8], "color": col})
            return 200, {"ok": True}
        if action == "broadcast":
            rec = STORE.add_broadcast(str(body.get("text") or ""), str(body.get("author") or "Администрация"))
            return 200, {"ok": True, "id": rec["id"]}
        return 404, {"error": "Unknown action"}


def start_server(api: Api, port: int = 8787) -> ThreadingHTTPServer:
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):  # noqa: A002
            return

        def _cors(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type,X-BCF-Key")

        def _send(self, status: int, data: dict):
            raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self._cors()
            self.end_headers()
            self.wfile.write(raw)

        def do_OPTIONS(self):  # noqa: N802
            self.send_response(204); self._cors(); self.end_headers()

        def do_GET(self):  # noqa: N802
            u = urlparse(self.path); parts = [x for x in u.path.split("/") if x]
            if len(parts) < 3 or parts[:2] != ["api", "bcf"]:
                return self._send(404, {"error": "Not found"})
            self._send(*api.handle(parts[2], "GET", parse_qs(u.query), {}))

        def do_POST(self):  # noqa: N802
            u = urlparse(self.path); parts = [x for x in u.path.split("/") if x]
            if len(parts) < 3 or parts[:2] != ["api", "bcf"]:
                return self._send(404, {"error": "Not found"})
            try:
                body = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
            except Exception:
                body = {}
            if not isinstance(body, dict): body = {}
            secret = os.getenv("BCF_API_KEY", "").strip()
            if secret: body["_key"] = self.headers.get("X-BCF-Key") or body.get("_key")
            self._send(*api.handle(parts[2], "POST", {}, body))

    srv = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


if __name__ == "__main__":
    s = start_server(Api(), int(os.getenv("BCF_API_PORT", "8787")))
    print("BR Custom Forum API:", s.server_address)
    try:
        while True: time.sleep(3600)
    except KeyboardInterrupt:
        s.shutdown()
