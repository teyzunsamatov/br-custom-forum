// BR Custom Forum — Cloudflare Worker + KV
// Перенос API /api/bcf/* и Telegram-бота @CustomFbot с Python/SQLite на Workers KV.
// Secrets: BOT_TOKEN, OWNER_ID (vars), ADMIN_CHAT (vars), BCF_API_KEY (secret), WEBHOOK_SECRET (secret)

const ROLE_POWER = { owner: 100, team: 100, supervisor: 90, admin: 80, helper: 60, mod: 50, member: 0 };
const ROLE_NAME = {
  owner: "Владелец", team: "Команда проекта", supervisor: "Следящий за администрацией",
  admin: "Администратор", helper: "Поддержка", mod: "Модерация", member: "Участник",
};
const BADGES = {
  team: ["Команда проекта", "🔐", "#c084fc"],
  owner: ["Владелец", "ღ", "#ff3355"],
  supervisor: ["Следящий", "👁", "#f5c451"],
  admin: ["Админ", "🛡", "#7dd3fc"],
  helper: ["Поддержка", "🆘", "#38bdf8"],
  mod: ["Модерация", "⚖", "#4ade80"],
};
const CHARMS = new Set(["crystal", "crown", "heart", "flame", "star", "bolt", "rose", "shield", "key", "dragon", "medal", "halo"]);
const LADDER_UP = { helper: "admin", admin: "supervisor", mod: "team" };
const LADDER_DOWN = { supervisor: "admin", admin: "helper", team: "mod" };
const DEFAULT_STYLE = { title: "Владелец", symbol: "ღ", color: "#ff3355" };

const keyOf = (n) => String(n || "").toLowerCase().trim().replace(/ /g, "_");
const now = () => new Date().toISOString().slice(0, 16).replace("T", " ");
const ms = () => Date.now();
const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,X-BCF-Key" },
});

const getKV = async (env, k, def) => { const r = await env.BCF_KV.get(k); return r ? JSON.parse(r) : def; };
const setKV = (env, k, v) => env.BCF_KV.put(k, JSON.stringify(v));

const getProfiles = (env) => getKV(env, "profiles", {});
const getProfile = async (env, nick) => (await getProfiles(env))[keyOf(nick)] || {};
async function saveProfile(env, p) { const all = await getProfiles(env); all[keyOf(p.nick)] = p; await setKV(env, "profiles", all); }
const getApps = (env) => getKV(env, "apps", []);
const getLogs = (env) => getKV(env, "logs", []);
const getChat = (env) => getKV(env, "chat", []);
const getBroadcasts = (env) => getKV(env, "broadcasts", []);
const getBugs = (env) => getKV(env, "bugs", []);
const getCfg = (env) => getKV(env, "cfg", {});

async function addLog(env, actor, action, target, detail, violation = false) {
  const logs = await getLogs(env);
  const rec = { id: logs.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1, ts: now(), actor, action, target, detail: String(detail || ""), violation: violation ? 1 : 0, reported: 0 };
  logs.unshift(rec);
  await setKV(env, "logs", logs.slice(0, 300));
  return rec;
}
async function addApp(env, kind, nick, text) {
  const apps = await getApps(env);
  const id = apps.reduce((m, a) => Math.max(m, a.id || 0), 0) + 1;
  apps.unshift({ id, kind, nick, text: String(text || "").slice(0, 1500), status: "pending", created_at: now(), reviewer_id: null });
  await setKV(env, "apps", apps.slice(0, 200));
  return id;
}
async function addBroadcast(env, text, author) {
  const list = await getBroadcasts(env);
  const rec = { id: list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1, text: String(text || "").slice(0, 1200), author: String(author || "Администрация").slice(0, 40), createdAt: now() };
  list.push(rec);
  await setKV(env, "broadcasts", list.slice(-30));
  return rec;
}
async function addChat(env, nick, text) {
  const list = await getChat(env);
  const rec = { id: list.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1, nick: String(nick || "").slice(0, 40), text: String(text || "").slice(0, 1000), time: now() };
  list.push(rec);
  await setKV(env, "chat", list.slice(-100));
  return rec;
}

function teamToken(password) {
  let h = 2166136261;
  for (const ch of String(password || "")) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
function badgeOf(p, style) {
  const role = p.role || "member";
  if (p.roleTitle) {
    const color = /^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(String(p.roleColor || "")) ? p.roleColor : "#7dd3fc";
    return [String(p.roleTitle).slice(0, 40), String(p.roleSymbol || "✦").slice(0, 8), color];
  }
  if (role === "owner") return [String(style.title || "Владелец").slice(0, 40), String(style.symbol || "ღ").slice(0, 8), style.color || "#ff3355"];
  return BADGES[role] || ["", "", ""];
}
async function stateOf(env, nick) {
  const p = await getProfile(env, nick);
  const cfg = await getCfg(env);
  const style = cfg.globalRoleStyle || DEFAULT_STYLE;
  const power = ROLE_POWER[p.role || "member"] || 0;
  const [roleTitle, roleSymbol, roleColor] = badgeOf(p, style);
  let ban = p.ban || null;
  if (ban && ban.until && Number(ban.until) <= ms()) ban = null;
  const all = Object.values(await getProfiles(env));
  const apps = await getApps(env);
  return {
    profile: p, role: p.role || "member", roleTitle, roleSymbol, roleColor,
    level: p.level || 1, xp: p.xp || 0, charm: p.charm || "", ban, globalRoleStyle: style,
    broadcasts: await getBroadcasts(env), chat: await getChat(env),
    formUrl: cfg.formUrl || "", sheetUrl: cfg.sheetUrl || "",
    apps: power >= 50 ? apps : [],
    pendingApps: apps.filter((a) => a.status === "pending").length,
    roles: Object.fromEntries(all.filter((q) => (q.role || "member") !== "member").map((q) => [keyOf(q.nick), Object.fromEntries(["title", "symbol", "color"].map((k, i) => [k, badgeOf(q, style)[i]]))])),
    profiles: Object.fromEntries(all.filter((q) => q.hardware).map((q) => [keyOf(q.nick), { nick: q.nick, hardware: q.hardware, level: q.level || 1, lastSeen: q.lastSeen || 0 }])),
    syncedAt: ms(),
  };
}

/* ---------- Telegram ---------- */
async function tg(env, method, payload) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload),
  });
  return r.json().catch(() => ({ ok: false }));
}
async function notify(env, text) {
  const chat = env.ADMIN_CHAT || env.OWNER_ID;
  if (chat) await tg(env, "sendMessage", { chat_id: chat, text, parse_mode: "HTML" });
}
function auth(body, need, env) {
  const secret = String(env.BCF_API_KEY || "").trim();
  if (secret) return body._key === secret;
  return (ROLE_POWER[(body.role || "")] || 0) >= need || body.by === env.OWNER_ID;
}
// Проверка прав по профилю в KV (для вызовов из userscript)
async function authBy(env, body, need) {
  const secret = String(env.BCF_API_KEY || "").trim();
  if (secret) return body._key === secret;
  const actor = await getProfile(env, body.by || "");
  if (String(body.by) === String(env.OWNER_ID)) return true;
  return (ROLE_POWER[actor.role || "member"] || 0) >= need;
}

/* ---------- API ---------- */
async function apiHandle(env, action, method, url, body) {
  const cfg = await getCfg(env);
  if (action === "state" && method === "GET") return json(await stateOf(env, url.searchParams.get("nick") || ""));
  if (method !== "POST") return json({ error: "Method not allowed" }, 405);

  if (action === "team-auth") {
    const pass = String(body.password || "");
    const current = cfg.teamPass || "BRCF-TEAM-2026";
    if (pass !== current) return json({ ok: false, error: "bad password" }, 403);
    const all = Object.values(await getProfiles(env));
    return json({
      ok: true, token: teamToken(current),
      status: { ok: true, cloudflare: "Workers + KV", bot: "активен", profiles: all.length,
        online: all.filter((p) => p.lastSeen && ms() - p.lastSeen < 900000).length,
        apps: (await getApps(env)).length, pendingApps: (await getApps(env)).filter((a) => a.status === "pending").length,
        broadcasts: (await getBroadcasts(env)).length, bugs: (await getBugs(env)).length, ts: now() },
      bugs: await getBugs(env),
    });
  }
  if (action === "status" || action === "bugreport") {
    if (body.token !== teamToken(cfg.teamPass || "BRCF-TEAM-2026")) return json({ ok: false, error: "forbidden" }, 403);
    if (action === "status") return json({ ok: true, profiles: Object.keys(await getProfiles(env)).length, bugs: await getBugs(env), ts: now() });
    const bugs = await getBugs(env);
    bugs.push({ id: ms(), nick: String(body.nick || "—").slice(0, 40), code: String(body.code || "БАГ").slice(0, 40),
      text: String(body.text || "").slice(0, 1500), errors: (body.errors || []).slice(0, 5), time: now() });
    await setKV(env, "bugs", bugs.slice(-50));
    await notify(env, `🐛 <b>Баг от команды</b> [${esc(body.code || "БАГ")}]\n${esc(String(body.text || "").slice(0, 600))}`);
    return json({ ok: true });
  }
  if (action === "alert") {
    const text = String(body.text || body.message || "").slice(0, 1200);
    await addLog(env, String(body.nick || "система"), "alert", "", text);
    await notify(env, `🚨 <b>Alert</b>: ${esc(text)}`);
    return json({ ok: true });
  }
  const nick = String(body.nick || "").trim().slice(0, 40);

  if (action === "heartbeat") {
    if (!nick) return json({ error: "nick required" }, 400);
    const p = await getProfile(env, nick);
    p.nick = nick;
    p.lastSeen = ms();
    if (body.hardware && typeof body.hardware === "object") {
      const hw = {};
      for (const [k, v] of Object.entries(body.hardware)) if (k !== "cores" && k !== "memory") hw[k] = String(v).slice(0, 120);
      hw.cores = body.hardware.cores || 0;
      hw.memory = body.hardware.memory || 0;
      p.hardware = hw;
    }
    p.level = Math.max(Number(p.level || 1), Number(body.level || 1));
    p.xp = Math.max(Number(p.xp || 0), Number(body.xp || 0));
    await saveProfile(env, p);
    return json({ ok: true });
  }
  if (action === "app") {
    if (!nick) return json({ error: "nick required" }, 400);
    const id = await addApp(env, ["mod", "appeal", "report"].includes(body.kind) ? body.kind : "mod", nick, body.text);
    await notify(env, `📨 <b>Новая заявка в скрипт</b> (#${id}) от ${esc(nick)}\n${esc(String(body.text || "").slice(0, 600))}`);
    return json({ ok: true, id });
  }
  if (action === "modstats") {
    await addLog(env, nick || "—", "mod_stats", "отчёт активности", body.text);
    return json({ ok: true });
  }
  if (action === "google-form" || action === "form-submit") {
    const n = String(body.nick || body["Ник"] || "").trim().slice(0, 40);
    const t = String(body.text || body["Комментарий"] || "Заявка через Google Форму").slice(0, 1500);
    if (!n) return json({ error: "nick required" }, 400);
    const id = await addApp(env, "mod", n, t);
    await addLog(env, "Google Form", "mod_apply", n, t);
    await notify(env, `📋 <b>Заявка из Google Формы</b> (#${id})\nОт: ${esc(n)}\n${esc(t)}`);
    return json({ ok: true, id });
  }
  if (action === "sheet" || action === "form") {
    const url = String(body.url || "").trim();
    const need = action === "sheet" ? "https://script.google.com/" : "https://docs.google.com/forms/";
    if (!url.startsWith(need)) return json({ error: "Некорректная ссылка" }, 400);
    cfg[action === "sheet" ? "sheetUrl" : "formUrl"] = url;
    await setKV(env, "cfg", cfg);
    return json({ ok: true });
  }
  if (action === "violation" || action === "report") {
    if (!(await authBy(env, body, 50))) return json({ error: "forbidden" }, 403);
    if (action === "violation") {
      const target = String(body.nick || "").trim().slice(0, 40);
      if (!target) return json({ error: "nick required" }, 400);
      const detail = String(body.text || body.reason || "Нарушение правил").slice(0, 1000);
      await addLog(env, String(body.by || "—"), "violation", target, detail, true);
      const violations = (await getLogs(env)).filter((l) => l.action === "violation" && l.target === target).length;
      const limit = Number(cfg.violationLimit || 3);
      let banned = false;
      if (violations >= limit) {
        const p = await getProfile(env, target);
        p.nick = target;
        p.ban = { active: true, reason: `Нарушений правил: ${violations}`, until: 0, by: "Руководство", at: now() };
        await saveProfile(env, p);
        banned = true;
      }
      await notify(env, `⚠️ <b>Нарушение</b>: ${esc(target)} (${violations}/${limit})\n${esc(detail)}${banned ? "\n🚫 Автобан" : ""}`);
      return json({ ok: true, violations, autoBanned: banned });
    }
    const logs = (await getLogs(env)).slice(0, Number(body.limit || 100));
    if (body.violationsOnly) return json({ ok: true, logs: logs.filter((l) => l.violation), sheetUrl: cfg.sheetUrl || "", formUrl: cfg.formUrl || "" });
    return json({ ok: true, logs, text: logs.slice(0, 50).reverse().map((r) => `${r.ts} | ${r.actor} | ${r.action} | ${r.target} | ${r.violation ? "⚠️ " : ""}${r.detail}`).join("\n"), sheetUrl: cfg.sheetUrl || "", formUrl: cfg.formUrl || "" });
  }
  if (action === "chat") {
    if (!nick) return json({ error: "nick required" }, 400);
    const m = await addChat(env, nick, body.text);
    const chatId = cfg.chatId;
    if (chatId) await tg(env, "sendMessage", { chat_id: chatId, text: `💬 <b>${esc(nick)}</b>: ${esc(m.text)}`, parse_mode: "HTML" });
    return json({ ok: true, message: m });
  }
  if (!(await authBy(env, body, 80))) return json({ error: "forbidden" }, 403);

  if (action === "ban") {
    const target = String(body.nick || "").trim().slice(0, 40);
    if (!target) return json({ error: "nick required" }, 400);
    const actor = await getProfile(env, String(body.by || ""));
    const other = await getProfile(env, target);
    const ap = ROLE_POWER[actor.role || "member"] || 0, op = ROLE_POWER[other.role || "member"] || 0;
    if (other.role === "owner" && actor.role !== "owner") return json({ error: "cannot ban owner" }, 403);
    if (op > ap || (op === ap && !["owner", "team"].includes(actor.role))) return json({ error: "cannot ban equal or higher role" }, 403);
    const p = await getProfile(env, target);
    p.nick = target;
    let detail, violation;
    if (body.unban) { p.ban = null; detail = "Разбан в скрипте"; violation = false; }
    else {
      const mins = Math.max(0, Math.min(60 * 24 * 365, Number(body.minutes || 0)));
      const reason = String(body.reason || "Нарушение правил скрипта").slice(0, 300);
      p.ban = { active: true, reason, until: mins ? ms() + mins * 60000 : 0, by: String(body.by || "Модерация").slice(0, 40), at: now() };
      detail = reason; violation = true;
    }
    await saveProfile(env, p);
    await addLog(env, String(body.by || "API"), body.unban ? "unban" : "ban", target, detail, violation);
    return json({ ok: true });
  }
  if (action === "grant") {
    const target = String(body.nick || "").trim().slice(0, 40);
    if (!target) return json({ error: "nick required" }, 400);
    const p = await getProfile(env, target);
    p.nick = target;
    if ("charm" in body) p.charm = CHARMS.has(String(body.charm)) ? String(body.charm) : "";
    if ("role" in body && body.role in ROLE_POWER) p.role = body.role;
    if ("roleTitle" in body) {
      p.roleTitle = String(body.roleTitle || "").slice(0, 40);
      p.roleSymbol = String(body.roleSymbol || "ღ").slice(0, 8);
      const col = String(body.roleColor || "#ff3355");
      p.roleColor = /^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(col) ? col : "#ff3355";
    }
    await saveProfile(env, p);
    await addLog(env, String(body.by || "API"), "grant", target,
      [body.role ? `роль ${p.role}` : "", body.roleTitle ? `титул ${p.roleTitle}` : "", "charm" in body ? `брелок ${p.charm || "снят"}` : ""].filter(Boolean).join(" ") || "выдача");
    return json({ ok: true });
  }
  if (action === "role-style") {
    const col = /^#([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(String(body.color || "")) ? body.color : "#ff3355";
    cfg.globalRoleStyle = { title: String(body.title || "Владелец").slice(0, 40), symbol: String(body.symbol || "ღ").slice(0, 8), color: col };
    await setKV(env, "cfg", cfg);
    return json({ ok: true });
  }
  if (action === "broadcast") {
    const rec = await addBroadcast(env, body.text, body.author);
    return json({ ok: true, id: rec.id });
  }
  return json({ error: "Unknown action" }, 404);
}

/* ---------- Telegram commands ---------- */
async function handleMessage(env, msg) {
  const uid = msg.from?.id;
  const chat = msg.chat?.id;
  if (!uid || !chat) return;
  const cfg = await getCfg(env);
  const text = String(msg.text || "").trim();
  const [rawCmd, ...args] = text.split(/\s+/);
  const cmd = rawCmd.replace(/@\w+$/, "").toLowerCase();
  const argText = text.slice(rawCmd.length).trim();
  const isOwner = String(uid) === String(env.OWNER_ID);
  const reply = (t) => tg(env, "sendMessage", { chat_id: chat, text: t, parse_mode: "HTML" });

  if (cmd === "/start") {
    return reply("💎 <b>BR Custom Forum · @CustomFbot</b>\n\n" +
      "Управление: /appoint ID роль ник · /promote ник · /demote ник · /revoke ник\n" +
      "Наказания: /violation ник описание · /ban ник минуты причина · /violimit N\n" +
      "Настройки: /sheet URL · /form URL · /chatid · /bcast текст · /logs · /violations · /modapps · /team");
  }
  if (cmd === "/chatid") {
    cfg.chatId = String(chat);
    await setKV(env, "cfg", cfg);
    return reply(`✅ Чат привязан: <code>${chat}</code>`);
  }
  if (!isOwner && !cfg["tg:" + uid]) return reply("⛔ Нет доступа.");
  const myProfile = await getProfile(env, cfg["tg:" + uid] || String(uid));
  const power = ROLE_POWER[isOwner ? "owner" : (myProfile.role || "member")] || 0;

  if (cmd === "/team" || cmd === "/whoami") {
    const access = Object.entries(cfg).filter(([k]) => k.startsWith("tg:")).map(([k, v]) => `${v} — ${k.slice(3)}`);
    return reply(`🔐 <b>Права</b>\nВы: ${power} (${ROLE_NAME[isOwner ? "owner" : (myProfile.role || "member")]})\n\n<b>Доступ к боту</b>\n${access.join("\n") || "Пока только владелец. Назначение: /appoint"}`);
  }
  if (power < 50) return reply("⛔ Недостаточно прав (нужна роль от модерации).");

  if (cmd === "/appoint") {
    let tgId, role, nick;
    const p = args.slice();
    if (/^\d+$/.test(p[0] || "")) { tgId = p.shift(); role = p.shift(); nick = p.join(" "); }
    else {
      if (!reply || !msg.reply_to_message?.from) return reply("Формат: <code>/appoint TELEGRAM_ID роль ник</code>");
      tgId = String(msg.reply_to_message.from.id); role = p.shift(); nick = p.join(" ");
    }
    if (!(role in ROLE_POWER) || !nick) return reply("Формат: <code>/appoint TELEGRAM_ID helper|admin|supervisor|mod|team|member Ник</code>");
    if (ROLE_POWER[role] >= power && !isOwner) return reply("⛔ Нельзя назначить равную или выше роль.");
    cfg["tg:" + tgId] = nick;
    await setKV(env, "cfg", cfg);
    const prof = await getProfile(env, nick);
    prof.nick = nick; prof.role = role;
    await saveProfile(env, prof);
    await addLog(env, isOwner ? "Владелец" : myProfile.nick, "appoint", nick, `роль ${role}, TG ${tgId}`);
    return reply(`✅ <b>${esc(nick)}</b> → ${ROLE_NAME[role]} (TG <code>${tgId}</code>)`);
  }
  if (["/promote", "/demote", "/revoke"].includes(cmd)) {
    let nick = argText.trim() || msg.reply_to_message?.from?.first_name || "";
    if (!nick) return reply(`Формат: <code>${cmd} ник</code>`);
    const prof = await getProfile(env, nick);
    prof.nick = nick;
    if (cmd === "/revoke") {
      prof.role = "member"; prof.roleTitle = ""; prof.charm = "";
      await saveProfile(env, prof);
      await addLog(env, myProfile.nick || "Владелец", "revoke", nick, "роль, титул и брелок сняты");
      return reply(`✅ У ${esc(nick)} забраны роль, титул и брелок.`);
    }
    const ladder = cmd === "/promote" ? LADDER_UP : LADDER_DOWN;
    const next = ladder[prof.role || "member"];
    if (!next) return reply(`У роли «${ROLE_NAME[prof.role || "member"]}» нет следующей ступени.`);
    prof.role = next;
    await saveProfile(env, prof);
    await addLog(env, myProfile.nick || "Владелец", cmd.slice(1), nick, `роль ${next}`);
    return reply(`✅ ${esc(nick)} → ${ROLE_NAME[next]}`);
  }
  if (cmd === "/violation") {
    const sp = argText.split(/\s+/);
    const nick = sp.shift();
    if (!nick) return reply("Формат: <code>/violation ник описание</code>");
    await addLog(env, myProfile.nick || "Владелец", "violation", nick, sp.join(" "), true);
    const count = (await getLogs(env)).filter((l) => l.action === "violation" && l.target === nick).length;
    const limit = Number(cfg.violationLimit || 3);
    let banned = false;
    if (count >= limit) {
      const p = await getProfile(env, nick); p.nick = nick;
      p.ban = { active: true, reason: `Нарушений правил: ${count}`, until: 0, by: "Руководство", at: now() };
      await saveProfile(env, p); banned = true;
    }
    await notify(env, `⚠️ <b>Нарушение</b>: ${esc(nick)} (${count}/${limit})${banned ? "\n🚫 Автобан" : ""}`);
    return reply(`✅ Нарушение записано (${count}/${limit})${banned ? ", автобан" : ""}.`);
  }
  if (cmd === "/violimit") {
    const n = Number(argText);
    if (!Number.isInteger(n) || n < 1 || n > 50) return reply("Формат: <code>/violimit 3</code>");
    cfg.violationLimit = n; await setKV(env, "cfg", cfg);
    return reply(`✅ Лимит нарушений: ${n}`);
  }
  if (["/ban", "/unban"].includes(cmd)) {
    const sp = argText.split(/\s+/);
    const nick = sp.shift();
    if (!nick) return reply(`Формат: <code>${cmd} ник минуты причина</code>`);
    const p = await getProfile(env, nick); p.nick = nick;
    if (cmd === "/unban") p.ban = null;
    else p.ban = { active: true, reason: sp.slice(1).join(" ") || "Бан через бота", until: Number(sp[0] || 0) ? ms() + Number(sp[0]) * 60000 : 0, by: myProfile.nick || "Руководство", at: now() };
    await saveProfile(env, p);
    await addLog(env, myProfile.nick || "Владелец", cmd.slice(1), nick, p.ban ? p.ban.reason : "разбан", cmd === "/ban");
    return reply(cmd === "/unban" ? `✅ ${esc(nick)} разблокирован.` : `🚫 ${esc(nick)} заблокирован.`);
  }
  if (["/logs", "/violations", "/fullreport"].includes(cmd)) {
    let logs = await getLogs(env);
    if (cmd === "/violations") logs = logs.filter((l) => l.violation);
    if (!logs.length) return reply("Логи пусты.");
    return reply(logs.slice(0, 25).map((r) => `${r.ts} | ${esc(r.actor)} | ${esc(r.action)} | ${esc(r.target)} | ${r.violation ? "⚠️ " : ""}${esc(r.detail)}`).join("\n"));
  }
  if (cmd === "/sheet" || cmd === "/form") {
    const r = await apiHandle(env, cmd.slice(1), "POST", new URL("https://x/"), { url: argText });
    return reply(r.ok ? `✅ ${cmd === "/sheet" ? "Таблица" : "Форма"} подключена.` : "Нужна корректная ссылка.");
  }
  if (cmd === "/modapps") {
    const apps = (await getApps(env)).filter((a) => a.status === "pending").slice(0, 15);
    if (!apps.length) return reply("Открытых заявок нет.");
    return reply(apps.map((a) => `#${a.id} ${esc(a.nick)} [${a.kind}]: ${esc(a.text)}`).join("\n\n"));
  }
  if (cmd === "/bcast") {
    if (power < 80) return reply("⛔ Нужна роль от администратора.");
    if (!argText) return reply("Формат: <code>/bcast текст</code>");
    await apiHandle(env, "broadcast", "POST", new URL("https://x/"), { text: argText, author: myProfile.nick || "Администрация" });
    return reply("✅ Рассылка добавлена.");
  }
  if (cmd === "/who") {
    const p = await getProfile(env, argText);
    if (!p.nick) return reply("Не найден.");
    return reply(`👤 <b>${esc(p.nick)}</b>\nРоль: ${ROLE_NAME[p.role || "member"]}\nУровень: ${p.level || 1} · XP: ${p.xp || 0}\nТитул: ${esc(p.roleTitle || "—")} · Брелок: ${esc(p.charm || "—")}\nБан: ${p.ban ? esc(p.ban.reason) : "нет"}`);
  }
  return reply("Неизвестная команда. /start — список команд.");
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return json({}, 204);
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "api" && parts[1] === "bcf") {
      const action = parts[2] || "";
      let body = {};
      if (request.method === "POST") { try { body = await request.json(); } catch { return json({ error: "bad json" }, 400); } }
      try { return await apiHandle(env, action, request.method, url, body); }
      catch (e) { console.error("api_error", action, String(e)); return json({ error: "internal" }, 500); }
    }
    if (request.method === "POST" && (url.pathname === "/webhook" || (parts[0] === "webhook" && env.WEBHOOK_SECRET && parts[1] === env.WEBHOOK_SECRET))) {
      let update;
      try { update = await request.json(); } catch { return json({ error: "bad json" }, 400); }
      ctx.waitUntil((update.message ? handleMessage(env, update.message) : Promise.resolve()).catch((e) => console.error("bot_error", String(e))));
      return json({ ok: true });
    }
    if (url.pathname === "/") return json({ status: "BR Custom Forum API", version: "1.0-cf" });
    return json({ error: "not found" }, 404);
  },
};
