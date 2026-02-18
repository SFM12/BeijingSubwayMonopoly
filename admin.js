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

const el = {
  status: document.getElementById("status"),
  refreshBtn: document.getElementById("refreshBtn"),
  debugModeSwitch: document.getElementById("debugModeSwitch"),
  saveSystemBtn: document.getElementById("saveSystemBtn"),

  boardPointsInput: document.getElementById("boardPointsInput"),
  calibResetBtn: document.getElementById("calibResetBtn"),
  calibSaveBtn: document.getElementById("calibSaveBtn"),
  calibBoard: document.getElementById("calibBoard"),
  calibLayer: document.getElementById("calibLayer"),
  calibList: document.getElementById("calibList"),

  inviteCountInput: document.getElementById("inviteCountInput"),
  inviteMaxUsesInput: document.getElementById("inviteMaxUsesInput"),
  inviteExpiresDaysInput: document.getElementById("inviteExpiresDaysInput"),
  inviteGenBtn: document.getElementById("inviteGenBtn"),
  inviteGenResult: document.getElementById("inviteGenResult"),
  invites: document.getElementById("invites"),
  invitesPrevBtn: document.getElementById("invitesPrevBtn"),
  invitesNextBtn: document.getElementById("invitesNextBtn"),
  invitesPageText: document.getElementById("invitesPageText"),

  users: document.getElementById("users"),
  rooms: document.getElementById("rooms"),
  usersPrevBtn: document.getElementById("usersPrevBtn"),
  usersNextBtn: document.getElementById("usersNextBtn"),
  roomsPrevBtn: document.getElementById("roomsPrevBtn"),
  roomsNextBtn: document.getElementById("roomsNextBtn"),
  usersPageText: document.getElementById("usersPageText"),
  roomsPageText: document.getElementById("roomsPageText")
};

const state = {
  users: [],
  invites: [],
  rooms: [],
  invitesPage: 1,
  usersPage: 1,
  roomsPage: 1,
  pageSize: 12,
  boardTiles: [],
  boardPoints: {},
  defaultBoardPoints: {},
  dragging: null
};

function setStatus(t) { if (el.status) el.status.textContent = t || ""; }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function tabSwitch(tab) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === tab));
  document.querySelectorAll(".admin-tab").forEach((box) => box.classList.add("hidden"));
  document.getElementById(`tab-${tab}`)?.classList.remove("hidden");
}

function paged(list, page, size) {
  const total = Math.max(1, Math.ceil(list.length / size));
  const p = clamp(page, 1, total);
  return { page: p, total, items: list.slice((p - 1) * size, p * size) };
}

function renderUsers() {
  const p = paged(state.users, state.usersPage, state.pageSize);
  state.usersPage = p.page;
  el.users.innerHTML = p.items.map((x) => `
    <div class="item">
      <div><b>${x.username}</b> (${x.role})</div>
      <div class="small">${x.id}</div>
      <div class="row wrap">
        <button class="btn" data-reset-pwd="${x.id}" data-reset-name="${x.username}">重置密码</button>
      </div>
    </div>
  `).join("") || '<div class="small">暂无用户</div>';
  el.usersPageText.textContent = `${p.page}/${p.total}`;

  el.users.querySelectorAll("[data-reset-pwd]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const userId = btn.getAttribute("data-reset-pwd");
      const username = btn.getAttribute("data-reset-name") || "用户";
      const next = window.prompt(`请输入 ${username} 的新密码（至少6位）`);
      if (next === null) return;
      const pwd = String(next || "").trim();
      if (pwd.length < 6) {
        setStatus("新密码至少6位");
        return;
      }
      try {
        await api(`/api/admin/users/${encodeURIComponent(userId)}/reset-password`, { method: "POST", body: { newPassword: pwd } });
        setStatus(`已重置 ${username} 的密码`);
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
}

function fmtDate(ts) {
  const n = Number(ts || 0);
  if (!n) return "-";
  return new Date(n).toLocaleString("zh-CN");
}

function renderInvites() {
  const p = paged(state.invites, state.invitesPage, state.pageSize);
  state.invitesPage = p.page;
  const statusText = (x) => {
    if (x.revoked) return "已作废";
    if (x.expiresAt && Date.now() > x.expiresAt) return "已过期";
    if (Number(x.usedCount || 0) >= Number(x.maxUses || 1)) return "已用尽";
    return "可用";
  };
  el.invites.innerHTML = p.items.map((x) => `
    <div class="item">
      <div><b>${x.code}</b> <span class="small">${statusText(x)}</span></div>
      <div class="small">创建：${fmtDate(x.createdAt)} · 发放人：${x.createdBy || "-"}</div>
      <div class="small">使用次数：${Number(x.usedCount || 0)} / ${Number(x.maxUses || 1)} · 最近使用者：${x.usedByUsername || "-"}</div>
      <div class="small">过期时间：${x.expiresAt ? fmtDate(x.expiresAt) : "不过期"}</div>
      <div class="row wrap">
        <button class="btn danger" data-invite-revoke="${x.code}" ${x.revoked ? "disabled" : ""}>作废</button>
        <button class="btn" data-invite-delete="${x.code}">删除</button>
      </div>
    </div>
  `).join("") || '<div class="small">暂无邀请码</div>';
  el.invitesPageText.textContent = `${p.page}/${p.total}`;

  el.invites.querySelectorAll("[data-invite-revoke]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-invite-revoke");
      if (!code) return;
      try {
        await api(`/api/admin/invites/${code}/revoke`, { method: "POST" });
        setStatus(`邀请码 ${code} 已作废`);
        await load();
        tabSwitch("invites");
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
  el.invites.querySelectorAll("[data-invite-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-invite-delete");
      if (!code) return;
      if (!window.confirm(`确认删除邀请码 ${code} ?`)) return;
      try {
        await api(`/api/admin/invites/${code}/delete`, { method: "POST" });
        setStatus(`邀请码 ${code} 已删除`);
        await load();
        tabSwitch("invites");
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
}

function renderRooms() {
  const p = paged(state.rooms, state.roomsPage, state.pageSize);
  state.roomsPage = p.page;
  el.rooms.innerHTML = p.items.map((room) => {
    const humans = room.players.filter((x) => x.type === "user").length;
    return `
      <div class="item">
        <div><b>${room.title}</b> #${room.roomCode}</div>
        <div class="small">房主：${room.hostName} · 人数：${humans}/${room.maxPlayers} · 状态：${room.started ? "进行中" : "未开局"}</div>
        <div><button class="btn danger" data-close="${room.roomCode}">关闭房间</button></div>
      </div>
    `;
  }).join("") || '<div class="small">暂无房间</div>';
  el.roomsPageText.textContent = `${p.page}/${p.total}`;

  el.rooms.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.getAttribute("data-close");
      try {
        await api(`/api/admin/rooms/${code}/close`, { method: "POST" });
        setStatus(`房间 ${code} 已关闭`);
        await load();
      } catch (err) {
        setStatus(err.message);
      }
    });
  });
}

function markerHtml(tile, idx) {
  const p = state.boardPoints[tile.id] || state.defaultBoardPoints[tile.id] || { x: 50, y: 50 };
  const n = idx + 1;
  const title = tile.name || tile.id;
  return `<button class="admin-marker" data-tile="${tile.id}" style="left:${p.x}%;top:${p.y}%" title="#${n} ${title}">#${n}</button>`;
}

function renderCalibList() {
  el.calibList.innerHTML = state.boardTiles.map((tile, idx) => {
    const p = state.boardPoints[tile.id] || state.defaultBoardPoints[tile.id] || { x: 50, y: 50 };
    return `<button class="calib-admin-item" data-tile="${tile.id}">#${idx + 1} ${tile.name || tile.id}<div class="small">${tile.id} · ${p.x.toFixed(2)}%, ${p.y.toFixed(2)}%</div></button>`;
  }).join("");

  el.calibList.querySelectorAll(".calib-admin-item").forEach((item) => {
    item.addEventListener("click", () => {
      const id = item.getAttribute("data-tile");
      const mk = el.calibLayer.querySelector(`.admin-marker[data-tile="${id}"]`);
      mk?.scrollIntoView({ block: "nearest", inline: "nearest" });
      mk?.classList.add("flash");
      setTimeout(() => mk?.classList.remove("flash"), 550);
    });
  });
}

function syncBoardJsonText() {
  if (!el.boardPointsInput) return;
  el.boardPointsInput.value = JSON.stringify(state.boardPoints, null, 2);
}

function renderBoardMarkers() {
  if (!el.calibLayer) return;
  el.calibLayer.innerHTML = state.boardTiles.map(markerHtml).join("");

  const startDrag = (ev, node) => {
    ev.preventDefault();
    const id = node.getAttribute("data-tile");
    state.dragging = { id };
  };

  el.calibLayer.querySelectorAll(".admin-marker").forEach((node) => {
    node.addEventListener("mousedown", (ev) => startDrag(ev, node));
    node.addEventListener("touchstart", (ev) => startDrag(ev.touches[0], node), { passive: false });
  });

  const onMove = (ev) => {
    if (!state.dragging) return;
    const rect = el.calibLayer.getBoundingClientRect();
    const cx = "touches" in ev ? ev.touches[0].clientX : ev.clientX;
    const cy = "touches" in ev ? ev.touches[0].clientY : ev.clientY;
    const x = clamp(((cx - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((cy - rect.top) / rect.height) * 100, 0, 100);
    state.boardPoints[state.dragging.id] = { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
    const mk = el.calibLayer.querySelector(`.admin-marker[data-tile="${state.dragging.id}"]`);
    if (mk) {
      mk.style.left = `${x}%`;
      mk.style.top = `${y}%`;
    }
  };

  const endMove = () => {
    if (!state.dragging) return;
    state.dragging = null;
    syncBoardJsonText();
    renderCalibList();
  };

  window.onmousemove = onMove;
  window.onmouseup = endMove;
  window.ontouchmove = onMove;
  window.ontouchend = endMove;

  renderCalibList();
  syncBoardJsonText();
}

function parseBoardJsonInput() {
  try {
    const text = (el.boardPointsInput?.value || "").trim();
    if (!text) return {};
    const obj = JSON.parse(text);
    if (!obj || typeof obj !== "object") throw new Error("invalid");
    return obj;
  } catch {
    throw new Error("坐标 JSON 格式错误");
  }
}

async function saveConfig({ saveSystem = true, saveBoard = true } = {}) {
  const body = {};
  if (saveSystem) body.debug_mode = !!el.debugModeSwitch?.checked;
  if (saveBoard) body.board_points = parseBoardJsonInput();
  const r = await api("/api/admin/config", { method: "POST", body });
  const cfg = r.config || {};
  if (el.debugModeSwitch) el.debugModeSwitch.checked = !!cfg.debug_mode;
  state.boardPoints = cfg.board_points && typeof cfg.board_points === "object" ? cfg.board_points : {};
  renderBoardMarkers();
}

async function load() {
  try {
    const me = await api("/api/auth/me");
    if (!me.user || me.user.role !== "admin") {
      location.href = "/admin-login.html";
      return;
    }

    const [invResp, usersResp, roomsResp, cfgResp, board] = await Promise.all([
      api("/api/admin/invites"),
      api("/api/admin/users"),
      api("/api/admin/rooms"),
      api("/api/admin/config"),
      fetch("/game-data/board.json").then((x) => x.json())
    ]);

    state.invites = invResp.invites || [];
    state.users = usersResp.users || [];
    state.rooms = roomsResp.rooms || [];
    const conf = cfgResp.config || {};
    state.boardTiles = (board.tiles || []).filter((t) => t.id !== "tile_direction_hub");

    state.defaultBoardPoints = {};
    for (const t of state.boardTiles) state.defaultBoardPoints[t.id] = { x: 50, y: 50 };

    if (el.debugModeSwitch) el.debugModeSwitch.checked = !!conf.debug_mode;
    state.boardPoints = conf.board_points && typeof conf.board_points === "object" ? conf.board_points : {};

    renderInvites();
    renderUsers();
    renderRooms();
    renderBoardMarkers();

    setStatus("加载完成");
  } catch (err) {
    setStatus(err.message);
  }
}

el.refreshBtn?.addEventListener("click", () => load().catch((e) => setStatus(e.message)));
el.saveSystemBtn?.addEventListener("click", async () => {
  try {
    await saveConfig({ saveSystem: true, saveBoard: false });
    setStatus("系统设置已保存");
  } catch (err) {
    setStatus(err.message);
  }
});
el.calibSaveBtn?.addEventListener("click", async () => {
  try {
    await saveConfig({ saveSystem: false, saveBoard: true });
    setStatus("全局格子坐标已保存");
  } catch (err) {
    setStatus(err.message);
  }
});
el.calibResetBtn?.addEventListener("click", () => {
  state.boardPoints = JSON.parse(JSON.stringify(state.defaultBoardPoints));
  renderBoardMarkers();
  setStatus("已重置为默认坐标（未保存）");
});
el.boardPointsInput?.addEventListener("change", () => {
  try {
    state.boardPoints = parseBoardJsonInput();
    renderBoardMarkers();
    setStatus("已应用 JSON 到预览（未保存）");
  } catch (err) {
    setStatus(err.message);
  }
});

el.usersPrevBtn?.addEventListener("click", () => { state.usersPage -= 1; renderUsers(); });
el.usersNextBtn?.addEventListener("click", () => { state.usersPage += 1; renderUsers(); });
el.invitesPrevBtn?.addEventListener("click", () => { state.invitesPage -= 1; renderInvites(); });
el.invitesNextBtn?.addEventListener("click", () => { state.invitesPage += 1; renderInvites(); });
el.roomsPrevBtn?.addEventListener("click", () => { state.roomsPage -= 1; renderRooms(); });
el.roomsNextBtn?.addEventListener("click", () => { state.roomsPage += 1; renderRooms(); });
el.inviteGenBtn?.addEventListener("click", async () => {
  try {
    const count = Math.max(1, Math.min(200, Number(el.inviteCountInput?.value || 20)));
    const maxUses = Math.max(1, Math.min(9999, Number(el.inviteMaxUsesInput?.value || 1)));
    const expiresAtDays = Math.max(0, Math.min(3650, Number(el.inviteExpiresDaysInput?.value || 0)));
    const r = await api("/api/admin/invites/generate", { method: "POST", body: { count, maxUses, expiresAtDays } });
    const codes = (r.invites || []).map((x) => x.code);
    if (el.inviteGenResult) el.inviteGenResult.textContent = `已生成 ${codes.length} 个邀请码：${codes.join(" , ")}`;
    await load();
    tabSwitch("invites");
  } catch (err) {
    setStatus(err.message);
  }
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => tabSwitch(btn.getAttribute("data-tab")));
});

load().catch((e) => setStatus(e.message));
