const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const os = require("os");
const { WebSocketServer } = require("ws");

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";
const APP_ROOT = __dirname;
const LEGACY_DATA_DIR = path.join(APP_ROOT, "data");
const DATA_DIR = path.resolve(process.env.BJ2_DATA_DIR || path.join(os.homedir(), ".bj2_monopoly_data"));
const USERS_FILE = path.join(DATA_DIR, "users.json");
const CONFIG_FILE = path.join(DATA_DIR, "app_config.json");
const INVITES_FILE = path.join(DATA_DIR, "invites.json");
const AVATAR_DIR = path.join(DATA_DIR, "avatars");
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const ROOM_CAP_DEFAULT = 4;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf"
};

const usersById = new Map();
const usersByName = new Map();
const sessions = new Map(); // sid -> { userId, exp }
const rooms = new Map(); // roomCode -> room
const userRoom = new Map(); // userId -> roomCode
const userSockets = new Map(); // userId -> Set<ws>
const pendingLeaves = new Map(); // userId -> timeout
const guestUsers = new Map(); // guestUserId -> profile
const invitesByCode = new Map(); // code -> invite detail
let appConfig = { debug_mode: false };

function now() {
  return Date.now();
}
function uid(prefix = "", bytes = 6) {
  return `${prefix}${crypto.randomBytes(Math.max(3, Number(bytes) || 6)).toString("hex")}`;
}
function cleanText(v, maxLen = 160) {
  const s = String(v || "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[<>]/g, "")
    .trim();
  if (!s) return "";
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}
function randCode(len = 6) {
  return Math.random().toString(36).slice(2, 2 + len).toUpperCase();
}
function ensureDir(p) {
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
}
function ensurePersistentDataDir() {
  ensureDir(DATA_DIR);
  ensureDir(AVATAR_DIR);
  const migration = [
    { src: path.join(LEGACY_DATA_DIR, "users.json"), dst: USERS_FILE },
    { src: path.join(LEGACY_DATA_DIR, "invites.json"), dst: INVITES_FILE },
    { src: path.join(LEGACY_DATA_DIR, "app_config.json"), dst: CONFIG_FILE }
  ];
  for (const row of migration) {
    if (fs.existsSync(row.dst)) continue;
    if (!fs.existsSync(row.src)) continue;
    try { fs.copyFileSync(row.src, row.dst); } catch (_) {}
  }
}
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJson(file, obj) {
  ensureDir(path.dirname(file));
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
  fs.renameSync(tmp, file);
}
function dataUrlSizeBytes(dataUrl) {
  const s = String(dataUrl || "");
  const idx = s.indexOf(",");
  if (idx < 0) return Buffer.byteLength(s, "utf8");
  const b64 = s.slice(idx + 1).replace(/\s/g, "");
  const pad = b64.endsWith("==") ? 2 : (b64.endsWith("=") ? 1 : 0);
  return Math.max(0, Math.floor((b64.length * 3) / 4) - pad);
}
function avatarExtFromMime(mime) {
  const m = String(mime || "").toLowerCase();
  if (m === "image/png") return ".png";
  if (m === "image/jpeg" || m === "image/jpg") return ".jpg";
  if (m === "image/webp") return ".webp";
  if (m === "image/gif") return ".gif";
  return "";
}
function removeAvatarFileByUrl(urlPath) {
  const url = String(urlPath || "");
  if (!url.startsWith("/uploads/avatars/")) return;
  const fileName = path.basename(url);
  const filePath = path.join(AVATAR_DIR, fileName);
  if (!filePath.startsWith(AVATAR_DIR)) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (_) {}
}
function saveAvatarDataUrl(dataUrl, userId) {
  const raw = String(dataUrl || "").trim();
  const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/i);
  if (!match) return { ok: false, message: "头像格式无效，仅支持 PNG/JPG/WebP/GIF" };
  const mime = String(match[1] || "").toLowerCase();
  const ext = avatarExtFromMime(mime);
  if (!ext) return { ok: false, message: "头像格式无效，仅支持 PNG/JPG/WebP/GIF" };
  let bin;
  try {
    bin = Buffer.from(String(match[2] || "").replace(/\s/g, ""), "base64");
  } catch {
    return { ok: false, message: "头像编码无效" };
  }
  if (!bin || !bin.length) return { ok: false, message: "头像内容为空" };
  if (bin.length > 5 * 1024 * 1024) return { ok: false, message: "头像数据过大（最大 5MB）" };
  ensureDir(AVATAR_DIR);
  const safeUid = String(userId || "user").replace(/[^a-zA-Z0-9_-]/g, "");
  const fileName = `${safeUid}_${Date.now()}_${uid("a_", 3)}${ext}`;
  const filePath = path.join(AVATAR_DIR, fileName);
  fs.writeFileSync(filePath, bin);
  return { ok: true, url: `/uploads/avatars/${fileName}` };
}
function parseCookies(req) {
  const raw = req.headers.cookie || "";
  const out = {};
  raw.split(";").forEach((part) => {
    const i = part.indexOf("=");
    if (i <= 0) return;
    out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}
function sendJson(res, code, data, extraHeaders = {}) {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}
function parseBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 10 * 1024 * 1024) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}
function passwordHash(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  return passwordHash(password, salt) === `${salt}:${hash}`;
}
function safeUserView(u) {
  return { id: u.id, username: u.username, role: u.role || "user", createdAt: u.createdAt, avatar: u.avatar || "" };
}
function loadUsers() {
  ensurePersistentDataDir();
  const list = readJson(USERS_FILE, []);
  for (const u of list) {
    usersById.set(u.id, u);
    usersByName.set(u.username.toLowerCase(), u);
  }
  if (!usersByName.has("admin")) {
    const admin = {
      id: uid("u_", 4),
      username: "admin",
      passwordHash: passwordHash("admin123"),
      role: "admin",
      createdAt: now()
    };
    usersById.set(admin.id, admin);
    usersByName.set("admin", admin);
    persistUsers();
    console.log("[init] default admin created: admin / admin123");
  }
}
function persistUsers() {
  writeJson(USERS_FILE, [...usersById.values()]);
}
function loadInvites() {
  ensurePersistentDataDir();
  const list = readJson(INVITES_FILE, []);
  invitesByCode.clear();
  for (const x of Array.isArray(list) ? list : []) {
    const code = String(x.code || "").trim().toUpperCase();
    if (!code) continue;
    const usageRows = Array.isArray(x.usages) ? x.usages : [];
    const migratedUsage = x.usedAt
      ? [{ usedAt: Number(x.usedAt || 0), usedByUserId: String(x.usedByUserId || ""), usedByUsername: String(x.usedByUsername || "") }]
      : [];
    const usages = (usageRows.length ? usageRows : migratedUsage).filter((u) => Number(u.usedAt || 0) > 0);
    const maxUses = Math.max(1, Number(x.maxUses || 1));
    const usedCount = Math.max(0, Number(x.usedCount || usages.length || (x.usedAt ? 1 : 0)));
    invitesByCode.set(code, {
      code,
      createdAt: Number(x.createdAt || 0) || now(),
      createdBy: String(x.createdBy || "admin"),
      maxUses,
      usedCount,
      expiresAt: Number(x.expiresAt || 0) || 0,
      revoked: !!x.revoked,
      usages
    });
  }
  persistInvites();
}
function persistInvites() {
  writeJson(INVITES_FILE, [...invitesByCode.values()].sort((a, b) => b.createdAt - a.createdAt));
}
function makeInviteCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    code = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  } while (invitesByCode.has(code));
  return code;
}
function generateInvites({ count, createdBy = "admin", maxUses = 1, expiresAt = 0 }) {
  const n = Math.max(1, Math.min(200, Number(count || 1)));
  const uses = Math.max(1, Math.min(9999, Number(maxUses || 1)));
  const exp = Number(expiresAt || 0);
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const code = makeInviteCode();
    const item = {
      code,
      createdAt: now(),
      createdBy: String(createdBy || "admin"),
      maxUses: uses,
      usedCount: 0,
      expiresAt: exp > 0 ? exp : 0,
      revoked: false,
      usages: []
    };
    invitesByCode.set(code, item);
    out.push(item);
  }
  persistInvites();
  return out;
}
function inviteToView(x) {
  const latest = (x.usages || []).slice(-1)[0] || null;
  return {
    code: x.code,
    createdAt: x.createdAt,
    createdBy: x.createdBy || "",
    used: Number(x.usedCount || 0) > 0,
    usedAt: latest?.usedAt || 0,
    usedByUserId: latest?.usedByUserId || "",
    usedByUsername: latest?.usedByUsername || "",
    maxUses: Number(x.maxUses || 1),
    usedCount: Number(x.usedCount || 0),
    expiresAt: Number(x.expiresAt || 0),
    revoked: !!x.revoked
  };
}
function loadConfig() {
  ensurePersistentDataDir();
  const cfg = readJson(CONFIG_FILE, {});
  appConfig = {
    debug_mode: !!cfg.debug_mode,
    board_points: cfg.board_points && typeof cfg.board_points === "object" ? cfg.board_points : {}
  };
  writeJson(CONFIG_FILE, appConfig);
}
function saveConfig(next) {
  appConfig = { ...appConfig, ...(next || {}) };
  writeJson(CONFIG_FILE, appConfig);
}
function createSession(userId) {
  const sid = uid("s_");
  sessions.set(sid, { userId, exp: now() + SESSION_TTL_MS });
  return sid;
}
function getSessionUser(req) {
  const sid = parseCookies(req).sid;
  if (!sid) return null;
  const s = sessions.get(sid);
  if (!s) return null;
  if (s.exp < now()) {
    sessions.delete(sid);
    return null;
  }
  const user = usersById.get(s.userId);
  return user || null;
}
function requireUser(req, res) {
  const user = getSessionUser(req);
  if (!user) {
    sendJson(res, 401, { ok: false, message: "请先登录" });
    return null;
  }
  return user;
}
function requireAdmin(req, res) {
  const user = requireUser(req, res);
  if (!user) return null;
  if (user.role !== "admin") {
    sendJson(res, 403, { ok: false, message: "需要管理员权限" });
    return null;
  }
  return user;
}

function roomPlayerName(userId) {
  const u = usersById.get(userId) || guestUsers.get(userId);
  return u?.username || "玩家";
}
function makeSeat(type = "empty", userId = null) {
  return { type, userId, ready: false };
}
function roomToView(room, viewerUserId = null) {
  const canSeeChat = room.members.has(viewerUserId) || room.hostUserId === viewerUserId || room.viewers?.has(viewerUserId);
  const inSeat = findUserSeat(room, viewerUserId) >= 0;
  const isSpectator = !inSeat && !!room.viewers?.has(viewerUserId);
  return {
    roomCode: room.roomCode,
    title: room.title,
    hostUserId: room.hostUserId,
    hostName: roomPlayerName(room.hostUserId),
    started: room.started,
    isSpectator,
    isPublic: room.isPublic,
    maxPlayers: room.maxPlayers,
    inviteCode: room.members.has(viewerUserId) || room.hostUserId === viewerUserId ? room.inviteCode : undefined,
    settings: room.settings,
    stateVersion: room.stateVersion,
    spectatorCount: Number(room.viewers?.size || 0),
    chatMessages: canSeeChat ? (room.chatMessages || []).slice(-80) : [],
    players: room.seats.map((s, i) => ({
      seat: i + 1,
      type: s.type,
      ready: !!s.ready,
      userId: s.userId,
      username: s.userId ? roomPlayerName(s.userId) : null
      ,
      avatar: s.userId ? (usersById.get(s.userId)?.avatar || "") : "",
      latencyMs: s.userId ? Number(room.latencyByUser?.[s.userId] || 0) : 0
    }))
  };
}
function broadcastRoom(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return;
  for (const [uid2, sockets] of userSockets.entries()) {
    for (const ws of sockets) {
      if (ws.roomCode !== roomCode) continue;
      wsSend(ws, { type: "room_update", room: roomToView(room, uid2) });
    }
  }
}
function roomPublicList() {
  return [...rooms.values()]
    .filter((r) => r.isPublic)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((r) => ({
      roomCode: r.roomCode,
      title: r.title,
      hostName: roomPlayerName(r.hostUserId),
      maxPlayers: r.maxPlayers,
      humanCount: r.seats.filter((s) => s.type === "user").length,
      aiCount: r.seats.filter((s) => s.type === "ai").length,
      started: r.started
    }));
}
function findUserSeat(room, userId) {
  const idx = room.seats.findIndex((s) => s.type === "user" && s.userId === userId);
  return idx >= 0 ? idx : -1;
}
function firstEmptySeat(room) {
  return room.seats.findIndex((s) => s.type === "empty");
}
function makeRoom({ hostUserId, title, isPublic, maxPlayers, settings, aiSeats }) {
  let roomCode = randCode();
  while (rooms.has(roomCode)) roomCode = randCode();
  const seats = Array.from({ length: maxPlayers }, () => makeSeat("empty"));
  seats[0] = makeSeat("user", hostUserId);
  for (const seatNo of aiSeats || []) {
    const i = Number(seatNo) - 1;
    if (i > 0 && i < seats.length && seats[i].type === "empty") seats[i] = makeSeat("ai", null);
  }
  const room = {
    roomCode,
    title: title || `${roomPlayerName(hostUserId)}的房间`,
    hostUserId,
    isPublic: !!isPublic,
    maxPlayers,
    started: false,
    inviteCode: uid("inv_").slice(0, 10).toUpperCase(),
    settings: settings || {},
    seats,
    members: new Set([hostUserId]),
    viewers: new Set(),
    createdAt: now(),
    lastSnapshot: null,
    stateVersion: 0,
    eventId: 0,
    lastActionByUser: new Map(),
    actionQueueBusy: false,
    chatMessages: [],
    latencyByUser: {}
  };
  rooms.set(roomCode, room);
  userRoom.set(hostUserId, roomCode);
  return room;
}
function leaveRoomByUser(userId) {
  const rc = userRoom.get(userId);
  if (!rc) return;
  const room = rooms.get(rc);
  userRoom.delete(userId);
  setUserSocketsRoom(userId, null);
  if (!room) return;
  const seat = findUserSeat(room, userId);
  if (seat >= 0) room.seats[seat] = makeSeat("empty");
  if (room.viewers?.has(userId)) room.viewers.delete(userId);
  room.members.delete(userId);
  room.lastActionByUser.delete(userId);
  if (room.latencyByUser && room.latencyByUser[userId]) delete room.latencyByUser[userId];
  if (!room.members.size) {
    rooms.delete(rc);
    return;
  }
  if (room.hostUserId === userId) {
    const nextSeat = room.seats.find((s) => s.type === "user" && s.userId);
    room.hostUserId = nextSeat?.userId || room.hostUserId;
  }
  broadcastRoom(rc);
}

function wsSend(ws, payload) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(payload));
}
function registerSocket(userId, ws) {
  const oldTimer = pendingLeaves.get(userId);
  if (oldTimer) {
    clearTimeout(oldTimer);
    pendingLeaves.delete(userId);
  }
  let set = userSockets.get(userId);
  if (!set) {
    set = new Set();
    userSockets.set(userId, set);
  }
  set.add(ws);
}
function unregisterSocket(userId, ws) {
  const set = userSockets.get(userId);
  if (!set) return;
  set.delete(ws);
  if (!set.size) userSockets.delete(userId);
}
function scheduleLeaveIfOffline(userId, delayMs = 15000) {
  const oldTimer = pendingLeaves.get(userId);
  if (oldTimer) clearTimeout(oldTimer);
  const timer = setTimeout(() => {
    pendingLeaves.delete(userId);
    const hasAliveSocket = (userSockets.get(userId)?.size || 0) > 0;
    if (hasAliveSocket) return;
    if (userRoom.get(userId)) leaveRoomByUser(userId);
  }, Math.max(1000, Number(delayMs) || 15000));
  pendingLeaves.set(userId, timer);
}
function setUserSocketsRoom(userId, roomCode) {
  for (const ws of userSockets.get(userId) || []) {
    ws.roomCode = roomCode || null;
  }
}
function roomSockets(roomCode) {
  const out = [];
  for (const set of userSockets.values()) {
    for (const ws of set) {
      if (ws.roomCode === roomCode) out.push(ws);
    }
  }
  return out;
}
function roomHostSockets(roomCode) {
  const room = rooms.get(roomCode);
  if (!room) return [];
  return [...(userSockets.get(room.hostUserId) || [])].filter((ws) => ws.roomCode === roomCode);
}
function withQueue(room, fn) {
  if (room.actionQueueBusy) return false;
  room.actionQueueBusy = true;
  Promise.resolve()
    .then(fn)
    .catch(() => {})
    .finally(() => {
      room.actionQueueBusy = false;
    });
  return true;
}
function addRoomChat(room, item) {
  if (!room || !item) return;
  if (!Array.isArray(room.chatMessages)) room.chatMessages = [];
  room.chatMessages.push(item);
  if (room.chatMessages.length > 160) room.chatMessages = room.chatMessages.slice(-160);
}

loadUsers();
loadConfig();
loadInvites();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const pathname = url.pathname;

  if (pathname === "/healthz") {
    sendJson(res, 200, { ok: true, rooms: rooms.size, users: usersById.size });
    return;
  }

  // Auth API
  if (pathname === "/api/auth/register" && req.method === "POST") {
    const body = await parseBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const inviteCode = String(body.inviteCode || "").trim().toUpperCase();
    if (!inviteCode) {
      sendJson(res, 400, { ok: false, message: "请输入邀请码" });
      return;
    }
    const invite = invitesByCode.get(inviteCode);
    if (!invite) {
      sendJson(res, 400, { ok: false, message: "邀请码无效" });
      return;
    }
    if (invite.revoked) {
      sendJson(res, 400, { ok: false, message: "邀请码已作废" });
      return;
    }
    if (invite.expiresAt && now() > invite.expiresAt) {
      sendJson(res, 400, { ok: false, message: "邀请码已过期" });
      return;
    }
    if (Number(invite.usedCount || 0) >= Number(invite.maxUses || 1)) {
      sendJson(res, 400, { ok: false, message: "邀请码可用次数已耗尽" });
      return;
    }
    if (!/^[a-zA-Z0-9_\u4e00-\u9fa5]{2,24}$/.test(username)) {
      sendJson(res, 400, { ok: false, message: "Invalid username format (2-24 chars)" });
      return;
    }
    if (password.length < 6) {
      sendJson(res, 400, { ok: false, message: "Password must be at least 6 characters" });
      return;
    }
    if (usersByName.has(username.toLowerCase())) {
      sendJson(res, 409, { ok: false, message: "用户名已存在" });
      return;
    }
    const user = { id: uid("u_", 4), username, passwordHash: passwordHash(password), role: "user", createdAt: now(), avatar: "" };
    usersById.set(user.id, user);
    usersByName.set(username.toLowerCase(), user);
    invite.usedCount = Number(invite.usedCount || 0) + 1;
    if (!Array.isArray(invite.usages)) invite.usages = [];
    invite.usages.push({
      usedAt: now(),
      usedByUserId: user.id,
      usedByUsername: user.username
    });
    invitesByCode.set(inviteCode, invite);
    persistUsers();
    persistInvites();
    const sid = createSession(user.id);
    sendJson(
      res,
      200,
      { ok: true, user: safeUserView(user) },
      { "Set-Cookie": `sid=${encodeURIComponent(sid)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}` }
    );
    return;
  }
  if (pathname === "/api/auth/login" && req.method === "POST") {
    const body = await parseBody(req);
    const username = String(body.username || "").trim();
    const password = String(body.password || "");
    const user = usersByName.get(username.toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      sendJson(res, 401, { ok: false, message: "Invalid username or password" });
      return;
    }
    const sid = createSession(user.id);
    sendJson(
      res,
      200,
      { ok: true, user: safeUserView(user) },
      { "Set-Cookie": `sid=${encodeURIComponent(sid)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}` }
    );
    return;
  }
  if (pathname === "/api/auth/logout" && req.method === "POST") {
    const sid = parseCookies(req).sid;
    if (sid) sessions.delete(sid);
    sendJson(
      res,
      200,
      { ok: true },
      { "Set-Cookie": "sid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" }
    );
    return;
  }
  if (pathname === "/api/auth/me" && req.method === "GET") {
    const user = getSessionUser(req);
    sendJson(res, 200, { ok: true, user: user ? safeUserView(user) : null });
    return;
  }
  if (pathname === "/api/auth/profile" && req.method === "GET") {
    const user = requireUser(req, res);
    if (!user) return;
    sendJson(res, 200, { ok: true, profile: safeUserView(user) });
    return;
  }
  if (pathname === "/api/auth/profile" && req.method === "POST") {
    const user = requireUser(req, res);
    if (!user) return;
    const body = await parseBody(req);
    const avatar = String(body.avatar || "").trim();
    const oldAvatar = String(user.avatar || "");
    if (!avatar) {
      removeAvatarFileByUrl(oldAvatar);
      user.avatar = "";
    } else if (avatar.startsWith("data:image/")) {
      if (dataUrlSizeBytes(avatar) > 5 * 1024 * 1024) {
        sendJson(res, 400, { ok: false, message: "头像数据过大（最大 5MB）" });
        return;
      }
      const saved = saveAvatarDataUrl(avatar, user.id);
      if (!saved.ok) {
        sendJson(res, 400, { ok: false, message: saved.message || "头像保存失败" });
        return;
      }
      user.avatar = saved.url;
      if (oldAvatar && oldAvatar !== user.avatar) removeAvatarFileByUrl(oldAvatar);
    } else if (avatar.startsWith("/uploads/avatars/")) {
      user.avatar = avatar;
    } else {
      sendJson(res, 400, { ok: false, message: "头像格式无效" });
      return;
    }
    persistUsers();
    sendJson(res, 200, { ok: true, profile: safeUserView(user) });
    return;
  }
  if (pathname === "/api/public/config" && req.method === "GET") {
    sendJson(res, 200, {
      ok: true,
      config: {
        debug_mode: !!appConfig.debug_mode,
        board_points: appConfig.board_points || {}
      }
    });
    return;
  }

  // Lobby API
  if (pathname === "/api/lobby/rooms" && req.method === "GET") {
    sendJson(res, 200, { ok: true, rooms: roomPublicList() });
    return;
  }
  if (pathname === "/api/lobby/rooms" && req.method === "POST") {
    const user = requireUser(req, res);
    if (!user) return;
    const body = await parseBody(req);
    if (userRoom.get(user.id)) {
      sendJson(res, 400, { ok: false, message: "你已在房间中，请先离开当前房间" });
      return;
    }
    const maxPlayers = Math.max(2, Math.min(5, Number(body.maxPlayers || ROOM_CAP_DEFAULT)));
    const aiSeats = Array.isArray(body.aiSeats) ? body.aiSeats : [];
    const room = makeRoom({
      hostUserId: user.id,
      title: String(body.title || "").trim(),
      isPublic: body.isPublic !== false,
      maxPlayers,
      settings: body.settings || {},
      aiSeats
    });
    setUserSocketsRoom(user.id, room.roomCode);
    broadcastRoom(room.roomCode);
    sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
    return;
  }
  if (pathname === "/api/lobby/join-by-invite" && req.method === "POST") {
    const user = requireUser(req, res);
    if (!user) return;
    const body = await parseBody(req);
    const invite = String(body.inviteCode || "").trim().toUpperCase();
    const room = [...rooms.values()].find((r) => r.inviteCode === invite);
    if (!room) {
      sendJson(res, 404, { ok: false, message: "邀请码无效" });
      return;
    }
    if (userRoom.get(user.id)) leaveRoomByUser(user.id);
    const empty = firstEmptySeat(room);
    if (empty >= 0 && !room.started) {
      room.seats[empty] = makeSeat("user", user.id);
      if (room.viewers?.has(user.id)) room.viewers.delete(user.id);
    } else {
      room.members.add(user.id);
      room.viewers.add(user.id);
    }
    room.members.add(user.id);
    userRoom.set(user.id, room.roomCode);
    setUserSocketsRoom(user.id, room.roomCode);
    broadcastRoom(room.roomCode);
    sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
    return;
  }

  const roomCodeMatch = pathname.match(/^\/api\/lobby\/rooms\/([A-Z0-9]+)(?:\/([a-z-]+))?$/);
  if (roomCodeMatch) {
    const user = requireUser(req, res);
    if (!user) return;
    const roomCode = roomCodeMatch[1];
    const op = roomCodeMatch[2] || "";
    const room = rooms.get(roomCode);
    if (!room) {
      sendJson(res, 404, { ok: false, message: "Room not found" });
      return;
    }
    const isHost = room.hostUserId === user.id;
    const isAdmin = user.role === "admin";

    if (!op && req.method === "POST") {
      if (userRoom.get(user.id) && userRoom.get(user.id) !== roomCode) leaveRoomByUser(user.id);
      if (findUserSeat(room, user.id) >= 0) {
        setUserSocketsRoom(user.id, room.roomCode);
        sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
        return;
      }
      const empty = firstEmptySeat(room);
      if (empty < 0) {
        if (room.started) {
          room.members.add(user.id);
          room.viewers.add(user.id);
          userRoom.set(user.id, room.roomCode);
          setUserSocketsRoom(user.id, room.roomCode);
          broadcastRoom(room.roomCode);
          sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
          return;
        }
        sendJson(res, 400, { ok: false, message: "房间已满" });
        return;
      }
      room.seats[empty] = makeSeat("user", user.id);
      if (room.viewers?.has(user.id)) room.viewers.delete(user.id);
      room.members.add(user.id);
      userRoom.set(user.id, room.roomCode);
      setUserSocketsRoom(user.id, room.roomCode);
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "watch" && req.method === "POST") {
      if (userRoom.get(user.id) && userRoom.get(user.id) !== roomCode) leaveRoomByUser(user.id);
      if (findUserSeat(room, user.id) >= 0) {
        setUserSocketsRoom(user.id, room.roomCode);
        sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
        return;
      }
      room.members.add(user.id);
      room.viewers.add(user.id);
      userRoom.set(user.id, room.roomCode);
      setUserSocketsRoom(user.id, room.roomCode);
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (!op && req.method === "GET") {
      const inRoom = room.members.has(user.id) || findUserSeat(room, user.id) >= 0;
      if (!inRoom && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "你不在该房间" });
        return;
      }
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "leave" && req.method === "POST") {
      leaveRoomByUser(user.id);
      sendJson(res, 200, { ok: true });
      return;
    }
    if (op === "ready" && req.method === "POST") {
      const seat = findUserSeat(room, user.id);
      if (seat < 0) {
        sendJson(res, 403, { ok: false, message: "你不在该房间" });
        return;
      }
      room.seats[seat].ready = !room.seats[seat].ready;
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "kick" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "仅房主或管理员可踢人" });
        return;
      }
      const body = await parseBody(req);
      const targetUserId = String(body.userId || "");
      if (!targetUserId || targetUserId === room.hostUserId) {
        sendJson(res, 400, { ok: false, message: "目标无效" });
        return;
      }
      const seat = findUserSeat(room, targetUserId);
      if (seat < 0) {
        sendJson(res, 404, { ok: false, message: "目标不在房间" });
        return;
      }
      room.seats[seat] = makeSeat("empty");
      room.members.delete(targetUserId);
      room.lastActionByUser.delete(targetUserId);
      if (userRoom.get(targetUserId) === room.roomCode) userRoom.delete(targetUserId);
      for (const ws of userSockets.get(targetUserId) || []) {
        if (ws.roomCode === room.roomCode) {
          ws.roomCode = null;
          wsSend(ws, { type: "kicked", roomCode: room.roomCode });
        }
      }
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "assign-ai" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "仅房主或管理员可调整AI座位" });
        return;
      }
      const body = await parseBody(req);
      const seatNo = Number(body.seat || 0) - 1;
      const mode = String(body.mode || "ai"); // ai|empty
      if (seatNo < 0 || seatNo >= room.seats.length) {
        sendJson(res, 400, { ok: false, message: "Invalid seat number" });
        return;
      }
      const s = room.seats[seatNo];
      if (s.type === "user") {
        sendJson(res, 400, { ok: false, message: "该座位已有玩家，无法直接设置AI" });
        return;
      }
      room.seats[seatNo] = makeSeat(mode === "ai" ? "ai" : "empty");
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "settings" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "Only host/admin can change settings" });
        return;
      }
      const body = await parseBody(req);
      room.settings = { ...room.settings, ...(body.settings || {}) };
      if (Number.isFinite(Number(body.maxPlayers)) && !room.started) {
        const next = Math.max(2, Math.min(5, Number(body.maxPlayers)));
        if (next !== room.maxPlayers) {
          if (next > room.maxPlayers) {
            while (room.seats.length < next) room.seats.push(makeSeat("empty"));
          } else {
            const tail = room.seats.slice(next);
            if (tail.some((s) => s.type === "user")) {
              sendJson(res, 400, { ok: false, message: "Cannot shrink: user in tail seats" });
              return;
            }
            room.seats = room.seats.slice(0, next);
          }
          room.maxPlayers = next;
        }
      }
      if (typeof body.isPublic === "boolean") room.isPublic = body.isPublic;
      if (typeof body.title === "string") room.title = body.title.trim() || room.title;
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "start" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "Only host can start" });
        return;
      }
      const humans = room.seats.filter((s) => s.type === "user");
      const activeSeats = room.seats.filter((s) => s.type !== "empty");
      if (humans.length < 1) {
        sendJson(res, 400, { ok: false, message: "At least one human player required" });
        return;
      }
      if (activeSeats.length < 2) {
        sendJson(res, 400, { ok: false, message: "至少需要2个玩家或AI占位后才能开局" });
        return;
      }
      const notReadyHumans = humans.filter((s) => !s.ready);
      if (notReadyHumans.length) {
        sendJson(res, 400, { ok: false, message: "有人未准备，无法开局" });
        return;
      }
      room.started = true;
      room.eventId += 1;
      for (const s of room.seats) if (s.type === "user") s.ready = false;
      for (const ws of roomSockets(room.roomCode)) {
        wsSend(ws, {
          type: "started",
          roomCode: room.roomCode,
          eventId: room.eventId,
          payload: {
            settings: room.settings,
            seats: room.seats.map((s, idx) => ({
              seat: idx + 1,
              type: s.type,
              userId: s.userId,
              username: s.userId ? roomPlayerName(s.userId) : `AI-${idx + 1}`,
              avatar: s.userId ? (usersById.get(s.userId)?.avatar || "") : ""
            }))
          }
        });
      }
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "rematch" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "仅房主或管理员可发起再开一局" });
        return;
      }
      if (!room.started) {
        sendJson(res, 400, { ok: false, message: "当前房间未在对局中" });
        return;
      }
      room.started = false;
      room.stateVersion = 0;
      room.lastSnapshot = null;
      room.lastActionByUser.clear();
      room.eventId += 1;
      for (const s of room.seats) if (s.type === "user") s.ready = false;
      for (const ws of roomSockets(room.roomCode)) {
        wsSend(ws, { type: "room_reset", roomCode: room.roomCode, eventId: room.eventId });
      }
      broadcastRoom(room.roomCode);
      sendJson(res, 200, { ok: true, room: roomToView(room, user.id) });
      return;
    }
    if (op === "close" && req.method === "POST") {
      if (!isHost && !isAdmin) {
        sendJson(res, 403, { ok: false, message: "仅房主或管理员可解散房间" });
        return;
      }
      for (const s of room.seats) {
        if (s.type === "user" && s.userId && userRoom.get(s.userId) === room.roomCode) userRoom.delete(s.userId);
      }
      for (const uid2 of room.viewers || []) {
        if (userRoom.get(uid2) === room.roomCode) userRoom.delete(uid2);
      }
      for (const ws of roomSockets(room.roomCode)) {
        wsSend(ws, { type: "room_closed", roomCode: room.roomCode });
        ws.roomCode = null;
      }
      rooms.delete(room.roomCode);
      sendJson(res, 200, { ok: true });
      return;
    }
    sendJson(res, 404, { ok: false, message: "未知操作" });
    return;
  }

  // Admin API
  if (pathname === "/api/admin/users" && req.method === "GET") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    sendJson(res, 200, { ok: true, users: [...usersById.values()].map(safeUserView) });
    return;
  }
  const adminUserReset = pathname.match(/^\/api\/admin\/users\/([^/]+)\/reset-password$/);
  if (adminUserReset && req.method === "POST") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const userId = decodeURIComponent(adminUserReset[1]);
    const user = usersById.get(userId);
    if (!user) {
      sendJson(res, 404, { ok: false, message: "用户不存在" });
      return;
    }
    const body = await parseBody(req);
    const newPassword = String(body.newPassword || "").trim();
    if (newPassword.length < 6) {
      sendJson(res, 400, { ok: false, message: "新密码至少6位" });
      return;
    }
    user.passwordHash = passwordHash(newPassword);
    persistUsers();
    sendJson(res, 200, { ok: true });
    return;
  }
  if (pathname === "/api/admin/invites" && req.method === "GET") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const rows = [...invitesByCode.values()]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(inviteToView);
    sendJson(res, 200, { ok: true, invites: rows });
    return;
  }
  if (pathname === "/api/admin/invites/generate" && req.method === "POST") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const body = await parseBody(req);
    const expiresAtDays = Number(body.expiresAtDays || 0);
    const expiresAt = expiresAtDays > 0 ? (now() + Math.max(1, Math.min(3650, expiresAtDays)) * 24 * 60 * 60 * 1000) : 0;
    const created = generateInvites({
      count: Number(body.count || 1),
      createdBy: admin.username || "admin",
      maxUses: Number(body.maxUses || 1),
      expiresAt
    }).map(inviteToView);
    sendJson(res, 200, { ok: true, invites: created });
    return;
  }
  const adminInviteOp = pathname.match(/^\/api\/admin\/invites\/([A-Z0-9]+)\/(revoke|delete)$/);
  if (adminInviteOp && req.method === "POST") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const code = String(adminInviteOp[1] || "").toUpperCase();
    const op = String(adminInviteOp[2] || "");
    const invite = invitesByCode.get(code);
    if (!invite) {
      sendJson(res, 404, { ok: false, message: "邀请码不存在" });
      return;
    }
    if (op === "revoke") {
      invite.revoked = true;
      invitesByCode.set(code, invite);
      persistInvites();
      sendJson(res, 200, { ok: true, invite: inviteToView(invite) });
      return;
    }
    if (op === "delete") {
      invitesByCode.delete(code);
      persistInvites();
      sendJson(res, 200, { ok: true });
      return;
    }
  }
  if (pathname === "/api/admin/rooms" && req.method === "GET") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    sendJson(res, 200, {
      ok: true,
      rooms: [...rooms.values()].map((r) => roomToView(r, admin.id))
    });
    return;
  }
  if (pathname === "/api/admin/config" && req.method === "GET") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    sendJson(res, 200, {
      ok: true,
      config: {
        debug_mode: !!appConfig.debug_mode,
        board_points: appConfig.board_points || {}
      }
    });
    return;
  }
  if (pathname === "/api/admin/config" && req.method === "POST") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const body = await parseBody(req);
    const next = { debug_mode: !!body.debug_mode };
    if (body.board_points && typeof body.board_points === "object") {
      next.board_points = body.board_points;
    }
    saveConfig(next);
    sendJson(res, 200, {
      ok: true,
      config: {
        debug_mode: !!appConfig.debug_mode,
        board_points: appConfig.board_points || {}
      }
    });
    return;
  }
  const adminRoomClose = pathname.match(/^\/api\/admin\/rooms\/([A-Z0-9]+)\/close$/);
  if (adminRoomClose && req.method === "POST") {
    const admin = requireAdmin(req, res);
    if (!admin) return;
    const room = rooms.get(adminRoomClose[1]);
    if (!room) {
      sendJson(res, 404, { ok: false, message: "Room not found" });
      return;
    }
    for (const s of room.seats) {
      if (s.type === "user" && s.userId && userRoom.get(s.userId) === room.roomCode) userRoom.delete(s.userId);
    }
    for (const uid2 of room.viewers || []) {
      if (userRoom.get(uid2) === room.roomCode) userRoom.delete(uid2);
    }
    for (const ws of roomSockets(room.roomCode)) {
      wsSend(ws, { type: "room_closed", roomCode: room.roomCode });
      ws.roomCode = null;
    }
    rooms.delete(room.roomCode);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname.startsWith("/uploads/avatars/")) {
    const fileName = path.basename(pathname);
    const filePath = path.join(AVATAR_DIR, fileName);
    if (!filePath.startsWith(AVATAR_DIR)) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=86400"
      });
      res.end(data);
    });
    return;
  }

  // Static files
  const reqPath = pathname === "/" ? "/login.html" : pathname;
  const safePath = path.normalize(reqPath).replace(/^([.][.][\\/])+/, "").replace(/^[/\\]+/, "");
  const filePath = path.join(APP_ROOT, safePath);
  if (!filePath.startsWith(APP_ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: "/ws" });

wss.on("connection", (ws, req) => {
  const cookies = parseCookies(req);
  const sid = cookies.sid;
  let authedUser = null;
  if (sid) {
    const s = sessions.get(sid);
    if (s && s.exp >= now()) authedUser = usersById.get(s.userId) || null;
  }
  if (!authedUser) {
    const guestId = uid("g_", 4);
    const guestName = `游客-${guestId.slice(-4)}`;
    authedUser = { id: guestId, username: guestName, role: "guest", createdAt: now() };
    guestUsers.set(guestId, authedUser);
  }
  ws.userId = authedUser.id;
  ws.roomCode = userRoom.get(authedUser.id) || null;
  ws.isAlive = true;
  registerSocket(authedUser.id, ws);
  wsSend(ws, {
    type: "connected",
    user: safeUserView(authedUser),
    roomCode: ws.roomCode || null
  });
  if (ws.roomCode && rooms.has(ws.roomCode)) {
    const room = rooms.get(ws.roomCode);
    wsSend(ws, { type: "room_update", room: roomToView(room, ws.userId) });
    if (room.lastSnapshot) wsSend(ws, { type: "state_sync", roomCode: room.roomCode, payload: room.lastSnapshot });
  }
  ws.on("pong", () => {
    ws.isAlive = true;
  });

  ws.on("message", (buf) => {
    let msg;
    try {
      msg = JSON.parse(String(buf));
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== "string") return;
    if (msg.type === "ws_ping") {
      wsSend(ws, { type: "ws_pong", ts: Number(msg.ts || 0), serverTs: now() });
      return;
    }

    // Backward compatibility for existing client ws room flows.
    if (msg.type === "create_room") {
      if (userRoom.get(ws.userId)) leaveRoomByUser(ws.userId);
      const room = makeRoom({
        hostUserId: ws.userId,
        title: msg.title || `${roomPlayerName(ws.userId)}的房间`,
        isPublic: msg.isPublic !== false,
        maxPlayers: Math.max(2, Math.min(5, Number(msg.maxPlayers || ROOM_CAP_DEFAULT))),
        settings: msg.settings || {},
        aiSeats: Array.isArray(msg.aiSeats) ? msg.aiSeats : []
      });
      ws.roomCode = room.roomCode;
      broadcastRoom(room.roomCode);
      return;
    }
    if (msg.type === "join_room") {
      const code = String(msg.roomCode || "").trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        wsSend(ws, { type: "error", message: "Room not found" });
        return;
      }
      if (userRoom.get(ws.userId) && userRoom.get(ws.userId) !== code) leaveRoomByUser(ws.userId);
      if (findUserSeat(room, ws.userId) < 0) {
        const empty = firstEmptySeat(room);
        if (empty < 0) {
          wsSend(ws, { type: "error", message: "Room is full" });
          return;
        }
        room.seats[empty] = makeSeat("user", ws.userId);
        room.members.add(ws.userId);
      }
      userRoom.set(ws.userId, room.roomCode);
      ws.roomCode = room.roomCode;
      broadcastRoom(room.roomCode);
      return;
    }
    if (msg.type === "leave_room") {
      leaveRoomByUser(ws.userId);
      ws.roomCode = null;
      return;
    }
    if (msg.type === "chat_send") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room) return;
      if (findUserSeat(room, ws.userId) < 0) return;
      const text = cleanText(msg.text, 140);
      if (!text) return;
      const item = {
        id: uid("chat_"),
        ts: now(),
        userId: ws.userId,
        username: roomPlayerName(ws.userId),
        avatar: usersById.get(ws.userId)?.avatar || "",
        text
      };
      addRoomChat(room, item);
      for (const cws of roomSockets(room.roomCode)) {
        wsSend(cws, { type: "chat_event", roomCode: room.roomCode, item });
      }
      return;
    }
    if (msg.type === "latency_report") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room) return;
      if (findUserSeat(room, ws.userId) < 0) return;
      const ms = Math.max(1, Math.min(2000, Number(msg.ms || 0)));
      if (!Number.isFinite(ms)) return;
      if (!room.latencyByUser || typeof room.latencyByUser !== "object") room.latencyByUser = {};
      room.latencyByUser[ws.userId] = Math.round(ms);
      for (const cws of roomSockets(room.roomCode)) {
        wsSend(cws, {
          type: "latency_update",
          roomCode: room.roomCode,
          userId: ws.userId,
          ms: room.latencyByUser[ws.userId]
        });
      }
      return;
    }
    if (msg.type === "toggle_ready") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room || room.started) return;
      const seat = findUserSeat(room, ws.userId);
      if (seat < 0) return;
      room.seats[seat].ready = !room.seats[seat].ready;
      broadcastRoom(room.roomCode);
      return;
    }
    if (msg.type === "start_game") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room) return;
      if (room.hostUserId !== ws.userId) {
        wsSend(ws, { type: "error", message: "Only host can start" });
        return;
      }
      const humans = room.seats.filter((s) => s.type === "user");
      const activeSeats = room.seats.filter((s) => s.type !== "empty");
      if (humans.length < 1) {
        wsSend(ws, { type: "error", message: "At least one human player required" });
        return;
      }
      if (activeSeats.length < 2) {
        wsSend(ws, { type: "error", message: "至少需要2个玩家或AI占位后才能开局" });
        return;
      }
      const notReadyHumans = humans.filter((s) => !s.ready);
      if (notReadyHumans.length) {
        wsSend(ws, { type: "error", message: "有人未准备，无法开局" });
        return;
      }
      room.started = true;
      room.eventId += 1;
      for (const s of room.seats) if (s.type === "user") s.ready = false;
      for (const cws of roomSockets(room.roomCode)) {
        wsSend(cws, {
          type: "started",
          roomCode: room.roomCode,
          eventId: room.eventId,
          payload: msg.payload || {
            seats: room.seats.map((s, idx) => ({
              seat: idx + 1,
              type: s.type,
              userId: s.userId,
              username: s.userId ? roomPlayerName(s.userId) : `AI-${idx + 1}`,
              avatar: s.userId ? (usersById.get(s.userId)?.avatar || "") : ""
            })),
            settings: room.settings
          }
        });
      }
      broadcastRoom(room.roomCode);
      return;
    }
    if (msg.type === "state_sync") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room || !room.started) return;
      if (room.hostUserId !== ws.userId) return;
      const incomingVer = Number(msg.stateVersion || 0);
      const nextVer = Number.isFinite(incomingVer) && incomingVer > 0 ? incomingVer : room.stateVersion + 1;
      if (nextVer <= room.stateVersion) return;
      room.stateVersion = nextVer;
      room.lastSnapshot = { ...(msg.payload || {}), stateVersion: room.stateVersion, roomCode: room.roomCode };
      for (const cws of roomSockets(room.roomCode)) {
        if (cws.userId === ws.userId) continue;
        wsSend(cws, { type: "state_sync", roomCode: room.roomCode, payload: room.lastSnapshot });
      }
      return;
    }
    if (msg.type === "player_action") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room || !room.started) return;
      const seat = findUserSeat(room, ws.userId);
      if (seat < 0) return;
      const actionId = Number(msg.actionId || 0);
      const last = Number(room.lastActionByUser.get(ws.userId) || 0);
      if (actionId > 0 && actionId <= last) {
        wsSend(ws, { type: "action_ack", ok: true, duplicate: true, actionId });
        return;
      }
      if (actionId > 0) room.lastActionByUser.set(ws.userId, actionId);
      const hosts = roomHostSockets(room.roomCode);
      if (!hosts.length) {
        wsSend(ws, { type: "action_ack", ok: false, actionId, message: "Host offline, action rejected" });
        return;
      }
      const forwarded = () => {
        room.eventId += 1;
        for (const hws of hosts) {
          wsSend(hws, {
            type: "player_action",
            roomCode: room.roomCode,
            eventId: room.eventId,
            fromUserId: ws.userId,
            fromClientId: ws.userId, // compatibility
            action: msg.action,
            actionId,
            turnId: Number(msg.turnId || 0),
            payload: msg.payload || {}
          });
        }
        wsSend(ws, { type: "action_ack", ok: true, actionId, eventId: room.eventId });
      };
      if (!withQueue(room, forwarded)) {
        wsSend(ws, { type: "action_ack", ok: false, actionId, message: "Action queue busy, retry" });
      }
      return;
    }
    if (msg.type === "request_snapshot") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room || !room.lastSnapshot) return;
      wsSend(ws, { type: "state_sync", roomCode: room.roomCode, payload: room.lastSnapshot });
      return;
    }
    if (msg.type === "ui_event") {
      const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
      if (!room || !room.started) return;
      if (room.hostUserId !== ws.userId) return;
      const evt = String(msg.event || "").trim();
      if (!evt) return;
      for (const cws of roomSockets(room.roomCode)) {
        if (cws.userId === ws.userId) continue;
        wsSend(cws, {
          type: "ui_event",
          roomCode: room.roomCode,
          event: evt,
          payload: msg.payload || {}
        });
      }
      return;
    }
  });

  ws.on("close", () => {
    unregisterSocket(ws.userId, ws);
    scheduleLeaveIfOffline(ws.userId, 15000);
  });
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 15000);

wss.on("close", () => clearInterval(heartbeat));

server.listen(PORT, HOST, () => {
  console.log(`BJ2 server running: http://${HOST}:${PORT}`);
  console.log(`[data] persistent dir: ${DATA_DIR}`);
});

