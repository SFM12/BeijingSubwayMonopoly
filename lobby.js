const el = {
  meText: document.getElementById("meText"),
  statusText: document.getElementById("statusText"),
  logoutBtn: document.getElementById("logoutBtn"),
  roomTitle: document.getElementById("roomTitle"),
  maxPlayers: document.getElementById("maxPlayers"),
  isPublic: document.getElementById("isPublic"),
  createWinMode: document.getElementById("createWinMode"),
  createMatchMinutes: document.getElementById("createMatchMinutes"),
  createStartingCash: document.getElementById("createStartingCash"),
  createPassReward: document.getElementById("createPassReward"),
  createTurnTimeout: document.getElementById("createTurnTimeout"),
  winMode: document.getElementById("winMode"),
  matchMinutes: document.getElementById("matchMinutes"),
  startingCash: document.getElementById("startingCash"),
  passReward: document.getElementById("passReward"),
  turnTimeout: document.getElementById("turnTimeout"),
  createRoomBtn: document.getElementById("createRoomBtn"),
  refreshRoomsBtn: document.getElementById("refreshRoomsBtn"),
  publicRooms: document.getElementById("publicRooms"),
  inviteCode: document.getElementById("inviteCode"),
  joinInviteBtn: document.getElementById("joinInviteBtn"),
  roomPanel: document.getElementById("roomPanel"),
  roomCodeText: document.getElementById("roomCodeText"),
  roomMeta: document.getElementById("roomMeta"),
  roomPlayers: document.getElementById("roomPlayers"),
  toggleReadyBtn: document.getElementById("toggleReadyBtn"),
  leaveRoomBtn: document.getElementById("leaveRoomBtn"),
  startRoomBtn: document.getElementById("startRoomBtn"),
  saveSettingsBtn: document.getElementById("saveSettingsBtn"),
  seatMenu: document.getElementById("seatMenu")
};

let me = null;
let room = null;
let ws = null;
let seatMenuState = null;
let roomsCache = [];
let roomsPage = 1;
const ROOMS_PAGE_SIZE = 6;
let rematchFocusPending = localStorage.getItem("bj2_rematch_focus_settings") === "1";
let rematchFocusRoomCode = localStorage.getItem("bj2_rematch_room_code") || "";

function showPane(name = "browse") {
  const browse = name === "browse";
  document.getElementById("browsePane")?.classList.toggle("hidden", !browse);
  document.getElementById("roomPane")?.classList.toggle("hidden", browse);
  document.getElementById("tabBrowseBtn")?.classList.toggle("active", browse);
  document.getElementById("tabRoomBtn")?.classList.toggle("active", !browse);
}

function updateWinModeUI() {
  const timer = el.winMode?.value === "timer";
  if (!el.matchMinutes) return;
  el.matchMinutes.disabled = !timer;
  el.matchMinutes.readOnly = !timer;
  el.matchMinutes.style.opacity = timer ? "1" : ".6";
}
function updateCreateWinModeUI() {
  const timer = el.createWinMode?.value === "timer";
  if (!el.createMatchMinutes) return;
  el.createMatchMinutes.disabled = !timer;
  el.createMatchMinutes.readOnly = !timer;
  el.createMatchMinutes.style.opacity = timer ? "1" : ".6";
}
function consumeRematchFocusIfNeeded() {
  if (!rematchFocusPending || !room || !isHost() || room.started) return;
  if (rematchFocusRoomCode && room.roomCode !== rematchFocusRoomCode) return;
  rematchFocusPending = false;
  rematchFocusRoomCode = "";
  localStorage.removeItem("bj2_rematch_focus_settings");
  localStorage.removeItem("bj2_rematch_room_code");
  showPane("room");
  document.querySelector(".settings-grid")?.scrollIntoView({ behavior: "smooth", block: "center" });
  el.winMode?.focus();
  setStatus("已进入再开一局设置，请先调整并保存，然后点击房主开始");
}

function setStatus(text) { if (el.statusText) el.statusText.textContent = text || ""; }
function safeText(s, fallback = "") {
  const raw = String(s || "").trim();
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/\uFFFD/g, "")
    .replace(/[^\u4e00-\u9fa5A-Za-z0-9 _\-#]/g, "")
    .trim();
  return cleaned || fallback;
}
function shortId(id) {
  const s = String(id || "");
  if (!s) return "";
  if (s.length <= 10) return s;
  return `${s.slice(0, 6)}...${s.slice(-2)}`;
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

function roomItemHtml(r) {
  const title = safeText(r.title, `${safeText(r.hostName, "房主")}的房间`);
  const actionText = r.started ? "观战" : "加入房间";
  const actionAttr = r.started ? "data-watch" : "data-join";
  const status = r.started ? "对局中" : "等待中";
  return `<div class="item">
    <div><b class="room-title">${title}</b> <span class="small">#${r.roomCode}</span></div>
    <div class="small">房主：${r.hostName} · 人数：${r.humanCount}+AI${r.aiCount}/${r.maxPlayers} · ${status}</div>
    <div><button class="btn" ${actionAttr}="${r.roomCode}">${actionText}</button></div>
  </div>`;
}

function updateRoomsPager() {
  const totalPages = Math.max(1, Math.ceil((roomsCache.length || 0) / ROOMS_PAGE_SIZE));
  if (roomsPage > totalPages) roomsPage = totalPages;
  const txt = document.getElementById("roomsPageText");
  if (txt) txt.textContent = `第 ${roomsPage} / ${totalPages} 页`;
  const prev = document.getElementById("roomsPrevBtn");
  const next = document.getElementById("roomsNextBtn");
  if (prev) prev.disabled = roomsPage <= 1;
  if (next) next.disabled = roomsPage >= totalPages;
}

function renderPublicRooms() {
  const totalPages = Math.max(1, Math.ceil((roomsCache.length || 0) / ROOMS_PAGE_SIZE));
  if (roomsPage > totalPages) roomsPage = totalPages;
  const start = (roomsPage - 1) * ROOMS_PAGE_SIZE;
  const pageRows = roomsCache.slice(start, start + ROOMS_PAGE_SIZE);
  el.publicRooms.innerHTML = pageRows.length ? pageRows.map(roomItemHtml).join("") : '<div class="small">暂无公共房间</div>';
  el.publicRooms.querySelectorAll("[data-join]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const code = btn.getAttribute("data-join");
        await api(`/api/lobby/rooms/${code}`, { method: "POST" });
        setStatus(`已加入房间 ${code}`);
        showPane("room");
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
  el.publicRooms.querySelectorAll("[data-watch]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const code = btn.getAttribute("data-watch");
        const r = await api(`/api/lobby/rooms/${code}/watch`, { method: "POST" });
        room = r.room;
        renderRoom();
        setStatus(`已进入房间 ${code} 观战`);
        setTimeout(() => { location.href = "/online.html"; }, 160);
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
  updateRoomsPager();
}

async function refreshRooms() {
  try {
    const r = await api("/api/lobby/rooms");
    roomsCache = Array.isArray(r.rooms) ? r.rooms : [];
    renderPublicRooms();
  } catch (err) {
    setStatus(err.message);
  }
}

function isHost() {
  return !!(room && me && room.hostUserId === me.id);
}

function fillSettingsFromRoom() {
  if (!room) return;
  const s = room.settings || {};
  if (el.winMode) el.winMode.value = s.win_mode === "timer" ? "timer" : "eliminate";
  if (el.matchMinutes) el.matchMinutes.value = String(Number(s.time_limit_min || 30));
  if (el.startingCash) el.startingCash.value = String(Number(s.starting_cash || 2000));
  if (el.passReward) el.passReward.value = String(Number(s.pass_start_reward || 2000));
  if (el.turnTimeout) el.turnTimeout.value = String(Number(s.turn_timeout_sec || 30));
  updateWinModeUI();
}

function updateSettingsEditable() {
  const disabled = !room || room.started || !isHost();
  [el.winMode, el.matchMinutes, el.startingCash, el.passReward, el.turnTimeout, el.saveSettingsBtn]
    .forEach((node) => { if (node) node.disabled = disabled; });
}

function hideSeatMenu() {
  seatMenuState = null;
  if (!el.seatMenu) return;
  el.seatMenu.classList.add("hidden");
  el.seatMenu.innerHTML = "";
}

function openSeatMenu(x, y, seat) {
  if (!el.seatMenu) return;
  const items = [];
  if (seat.type === "empty") items.push({ id: "set_ai", text: "设为 AI 玩家" });
  if (seat.type === "ai") items.push({ id: "set_empty", text: "设为空位" });
  if (seat.type === "user" && seat.userId && seat.userId !== room.hostUserId) items.push({ id: "kick", text: "踢出该玩家", danger: true });
  if (!items.length) return;
  seatMenuState = { seat, items };
  el.seatMenu.innerHTML = items.map((x) => `<button data-act="${x.id}" class="${x.danger ? "danger" : ""}">${x.text}</button>`).join("");
  el.seatMenu.classList.remove("hidden");
  const maxX = window.innerWidth - 210;
  const maxY = window.innerHeight - 160;
  el.seatMenu.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
  el.seatMenu.style.top = `${Math.max(8, Math.min(y, maxY))}px`;
}

function bindSeatContextMenu() {
  el.roomPlayers.querySelectorAll(".room-seat").forEach((node) => {
    node.addEventListener("contextmenu", (ev) => {
      if (!isHost()) return;
      ev.preventDefault();
      const seatNo = Number(node.getAttribute("data-seat") || 0);
      const seat = (room.players || []).find((x) => Number(x.seat) === seatNo);
      if (!seat) return;
      openSeatMenu(ev.clientX, ev.clientY, seat);
    });
  });
}

async function handleSeatMenuAction(act) {
  if (!room || !seatMenuState?.seat) return;
  const seat = seatMenuState.seat;
  try {
    if (act === "set_ai") {
      const r = await api(`/api/lobby/rooms/${room.roomCode}/assign-ai`, {
        method: "POST",
        body: { seat: Number(seat.seat), mode: "ai" }
      });
      room = r.room;
      renderRoom();
      setStatus(`座位${seat.seat} 已设为 AI`);
    } else if (act === "set_empty") {
      const r = await api(`/api/lobby/rooms/${room.roomCode}/assign-ai`, {
        method: "POST",
        body: { seat: Number(seat.seat), mode: "empty" }
      });
      room = r.room;
      renderRoom();
      setStatus(`座位${seat.seat} 已设为空位`);
    } else if (act === "kick" && seat.userId) {
      const r = await api(`/api/lobby/rooms/${room.roomCode}/kick`, {
        method: "POST",
        body: { userId: String(seat.userId) }
      });
      room = r.room;
      renderRoom();
      setStatus(`已踢出 ${seat.username || "玩家"}`);
    }
  } catch (err) {
    setStatus(err.message);
  } finally {
    hideSeatMenu();
  }
}

function renderRoom() {
  const has = !!room;
  el.roomPanel.classList.toggle("hidden", !has);
  hideSeatMenu();
  if (!has) return;
  showPane("room");
  el.roomCodeText.textContent = room.roomCode;
  const spectatorTag = room.isSpectator ? " · 你当前为观战者" : "";
  const spectatorCount = Number(room.spectatorCount || 0);
  el.roomMeta.textContent = `房主：${room.hostName} · ${room.isPublic ? "公共房间" : "私密房间"} · 邀请码：${room.inviteCode || "-"} · 观战 ${spectatorCount}${spectatorTag}`;
  const players = room.players || [];
  el.roomPlayers.innerHTML = players.map((p) => {
    const who = p.type === "user" ? p.username : (p.type === "ai" ? "AI玩家" : "空位");
    const tag = p.type === "user" ? `(${shortId(p.userId)})` : "";
    const ready = p.type === "user" ? ` · ${p.ready ? "已准备" : "未准备"}` : "";
    const hostClass = p.userId && p.userId === room.hostUserId ? " host" : "";
    let actionHtml = "";
    if (isHost()) {
      if (p.type === "empty") actionHtml = `<button class="btn" data-seat-act="set_ai" data-seat-no="${p.seat}">设为AI</button>`;
      if (p.type === "ai") actionHtml = `<button class="btn ghost" data-seat-act="set_empty" data-seat-no="${p.seat}">设为空位</button>`;
      if (p.type === "user" && p.userId && p.userId !== room.hostUserId) {
        actionHtml = `<button class="btn danger" data-seat-act="kick" data-seat-no="${p.seat}" data-seat-user="${p.userId}">踢出玩家</button>`;
      }
    }
    return `<div class="item room-seat${hostClass}" data-seat="${p.seat}"><div class="seat-title">座位${p.seat}：${who} ${tag}</div><div class="seat-sub">类型：${p.type}${ready}</div>${actionHtml ? `<div class="row wrap">${actionHtml}</div>` : ""}</div>`;
  }).join("");
  bindSeatContextMenu();
  if (isHost()) {
    el.roomPlayers.querySelectorAll("[data-seat-act]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const act = String(btn.getAttribute("data-seat-act") || "");
        const seatNo = Number(btn.getAttribute("data-seat-no") || 0);
        const seat = (room.players || []).find((x) => Number(x.seat) === seatNo);
        if (!seat || !act) return;
        seatMenuState = { seat };
        await handleSeatMenuAction(act);
      });
    });
  }
  fillSettingsFromRoom();
  updateSettingsEditable();
  if (el.toggleReadyBtn) el.toggleReadyBtn.disabled = !!room.isSpectator;
  if (el.startRoomBtn) el.startRoomBtn.disabled = !!room.isSpectator || !isHost();
  consumeRematchFocusIfNeeded();
}

function connectWs() {
  if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  ws = new WebSocket(`${proto}//${location.host}/ws`);
  ws.onopen = () => setStatus("联机通道已连接");
  ws.onclose = () => setStatus("联机通道已断开");
  ws.onmessage = (ev) => {
    let msg = null;
    try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.type === "room_update") { room = msg.room; renderRoom(); }
    if (msg.type === "kicked") { room = null; renderRoom(); showPane("browse"); setStatus("你已被房主移出房间"); }
    if (msg.type === "room_closed") { room = null; renderRoom(); showPane("browse"); setStatus("房间已关闭"); }
    if (msg.type === "started") {
      setStatus("房间已开局，正在进入游戏...");
      setTimeout(() => { location.href = "/online.html"; }, 250);
    }
    if (msg.type === "error") setStatus(msg.message || "联机错误");
  };
}

async function initMe() {
  const r = await api("/api/auth/me");
  me = r.user;
  if (!me) {
    location.replace("/login.html");
    return;
  }
  el.meText.textContent = `当前账号：${me.username}${me.role === "admin" ? "（管理员）" : ""}`;
  connectWs();
  refreshRooms().catch(() => {});
}

el.logoutBtn?.addEventListener("click", async () => {
  try { await api("/api/auth/logout", { method: "POST" }); } catch (_) {}
  location.href = "/login.html";
});

el.createRoomBtn?.addEventListener("click", async () => {
  try {
    const inputTitle = el.roomTitle.value.trim();
    const defaultTitle = `${safeText(me?.username, "房主")}的房间`;
    const body = {
      title: inputTitle || defaultTitle,
      maxPlayers: Math.max(2, Math.min(5, Number(el.maxPlayers.value || 4))),
      isPublic: !!el.isPublic.checked,
      settings: {
        win_mode: el.createWinMode?.value === "timer" ? "timer" : "eliminate",
        time_limit_min: Number(el.createMatchMinutes?.value || 30),
        starting_cash: Number(el.createStartingCash?.value || 2000),
        pass_start_reward: Number(el.createPassReward?.value || 2000),
        turn_timeout_sec: Number(el.createTurnTimeout?.value || 30)
      }
    };
    const r = await api("/api/lobby/rooms", { method: "POST", body });
    room = r.room;
    renderRoom();
    setStatus(`房间 ${room.roomCode} 创建成功，已带入建房设置，可在房间内继续调整`);
  } catch (err) {
    setStatus(err.message);
  }
});

el.refreshRoomsBtn?.addEventListener("click", () => refreshRooms().catch((err) => setStatus(err.message)));

el.joinInviteBtn?.addEventListener("click", async () => {
  try {
    const r = await api("/api/lobby/join-by-invite", { method: "POST", body: { inviteCode: el.inviteCode.value.trim() } });
    room = r.room;
    renderRoom();
    showPane("room");
    setStatus(`已通过邀请码加入房间 ${room.roomCode}`);
  } catch (err) {
    setStatus(err.message);
  }
});

el.toggleReadyBtn?.addEventListener("click", async () => {
  if (!room) return;
  try {
    const r = await api(`/api/lobby/rooms/${room.roomCode}/ready`, { method: "POST" });
    room = r.room;
    renderRoom();
  } catch (err) {
    setStatus(err.message);
  }
});

el.leaveRoomBtn?.addEventListener("click", async () => {
  if (!room) return;
  try {
    await api(`/api/lobby/rooms/${room.roomCode}/leave`, { method: "POST" });
    room = null;
    renderRoom();
    showPane("browse");
    setStatus("已离开房间");
  } catch (err) {
    setStatus(err.message);
  }
});

el.saveSettingsBtn?.addEventListener("click", async () => {
  if (!room || !isHost() || room.started) return;
  try {
    const body = {
      settings: {
        win_mode: el.winMode.value,
        time_limit_min: Number(el.matchMinutes?.value || 30),
        starting_cash: Number(el.startingCash.value || 2000),
        pass_start_reward: Number(el.passReward.value || 2000),
        turn_timeout_sec: Number(el.turnTimeout.value || 30)
      }
    };
    const r = await api(`/api/lobby/rooms/${room.roomCode}/settings`, { method: "POST", body });
    room = r.room;
    renderRoom();
    setStatus("房间设置已保存并同步");
  } catch (err) {
    setStatus(err.message);
  }
});

el.startRoomBtn?.addEventListener("click", async () => {
  if (!room) return;
  try {
    const r = await api(`/api/lobby/rooms/${room.roomCode}/start`, { method: "POST" });
    room = r.room;
    renderRoom();
    setStatus("房间已开局，正在进入游戏...");
    setTimeout(() => { location.href = "/online.html"; }, 200);
  } catch (err) {
    setStatus(err.message);
  }
});

el.seatMenu?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  handleSeatMenuAction(btn.getAttribute("data-act"));
});

document.addEventListener("click", (e) => {
  if (el.seatMenu?.classList.contains("hidden")) return;
  if (!e.target.closest("#seatMenu")) hideSeatMenu();
});

window.addEventListener("resize", hideSeatMenu);
el.winMode?.addEventListener("change", updateWinModeUI);
el.createWinMode?.addEventListener("change", updateCreateWinModeUI);
document.getElementById("tabBrowseBtn")?.addEventListener("click", () => showPane("browse"));
document.getElementById("tabRoomBtn")?.addEventListener("click", () => showPane("room"));
document.getElementById("roomsPrevBtn")?.addEventListener("click", () => { roomsPage = Math.max(1, roomsPage - 1); renderPublicRooms(); });
document.getElementById("roomsNextBtn")?.addEventListener("click", () => { roomsPage += 1; renderPublicRooms(); });

updateWinModeUI();
updateCreateWinModeUI();
showPane("browse");
renderRoom();

initMe().catch((err) => setStatus(err.message));

// Fallback auto refresh to avoid stale room list/status when ws messages are delayed/lost.
setInterval(async () => {
  try {
    await refreshRooms();
    if (room?.roomCode) {
      const r = await api(`/api/lobby/rooms/${room.roomCode}`);
      room = r.room;
      renderRoom();
    }
  } catch (_) {}
}, 5000);
