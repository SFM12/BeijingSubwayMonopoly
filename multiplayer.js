(() => {
  if (typeof window === "undefined") return;
  window.__mp_mode_online = true;

  const qs = (id) => document.getElementById(id);
  const el = {
    onlineMeta: qs("onlineMeta"),
    roomPlayers: qs("roomPlayers"),
    rollBtn: qs("rollBtn"),
    endTurnBtn: qs("endTurnBtn"),
    chatDock: qs("chatDock"),
    chatToggleBtn: qs("chatToggleBtn"),
    netPing: qs("netPing"),
    chatList: qs("chatList"),
    chatInput: qs("chatInput"),
    chatSendBtn: qs("chatSendBtn")
  };

  const net = {
    ws: null,
    connected: false,
    active: false,
    roomCode: null,
    room: null,
    started: false,
    me: null,
    isHost: false,
    applying: false,
    syncTimer: null,
    stateVersion: 0,
    actionId: 0,
    awaitingAction: false,
    awaitingSince: 0,
    actionTimeout: null,
    gameBootstrapped: false,
    knownRoomUsers: new Set(),
    snapshotRetryTimer: null,
    pendingSnapshotTimer: null,
    pingTimer: null,
    lastPingTs: 0,
    chatCollapseTimer: null,
    chatUnread: 0
  };
  window.__mp_is_host = false;

  function resetSyncCursorForNewMatch() {
    net.stateVersion = 0;
    net.gameBootstrapped = false;
    net.awaitingAction = false;
    net.awaitingSince = 0;
    clearTimeout(net.actionTimeout);
    net.actionTimeout = null;
    clearInterval(net.snapshotRetryTimer);
    net.snapshotRetryTimer = null;
    clearTimeout(net.pendingSnapshotTimer);
    net.pendingSnapshotTimer = null;
  }

  function setMeta(text) {
    if (el.onlineMeta) el.onlineMeta.textContent = text || "";
  }
  function setPingText(ms) {
    if (!el.netPing) return;
    const n = Number(ms);
    if (!Number.isFinite(n) || n <= 0) {
      el.netPing.textContent = "-- ms";
      return;
    }
    el.netPing.textContent = `${Math.max(1, Math.round(n))} ms`;
  }
  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  function firstChar(s) {
    const txt = String(s || "").trim();
    return txt ? txt.slice(0, 1).toUpperCase() : "?";
  }
  function avatarMarkup(avatar, username) {
    const url = String(avatar || "").trim();
    if (url) return `<img class="chat-avatar" src="${esc(url)}" alt="" />`;
    return `<span class="chat-avatar-fallback">${esc(firstChar(username))}</span>`;
  }
  function refreshUnreadBadge() {
    if (!el.chatToggleBtn) return;
    const n = Number(net.chatUnread || 0);
    if (n <= 0) {
      el.chatToggleBtn.removeAttribute("data-badge");
      return;
    }
    el.chatToggleBtn.setAttribute("data-badge", n > 99 ? "99+" : String(n));
  }
  function openChatDock(focusInput = false) {
    if (!el.chatDock) return;
    el.chatDock.classList.remove("collapsed");
    net.chatUnread = 0;
    refreshUnreadBadge();
    clearTimeout(net.chatCollapseTimer);
    net.chatCollapseTimer = setTimeout(() => {
      if (document.activeElement === el.chatInput) return;
      el.chatDock?.classList.add("collapsed");
    }, 10000);
    if (focusInput && el.chatInput) {
      setTimeout(() => {
        el.chatInput.focus();
        el.chatInput.select();
      }, 0);
    }
  }
  function collapseChatDock() {
    if (!el.chatDock) return;
    clearTimeout(net.chatCollapseTimer);
    net.chatCollapseTimer = null;
    el.chatDock.classList.add("collapsed");
  }
  function toggleChatDock() {
    if (!el.chatDock) return;
    if (el.chatDock.classList.contains("collapsed")) {
      openChatDock(false);
      return;
    }
    collapseChatDock();
  }
  function touchChatDock() {
    if (!el.chatDock || el.chatDock.classList.contains("collapsed")) return;
    clearTimeout(net.chatCollapseTimer);
    net.chatCollapseTimer = setTimeout(() => {
      if (document.activeElement === el.chatInput) return;
      el.chatDock?.classList.add("collapsed");
    }, 10000);
  }
  function applyLatencyMapFromRoom(room) {
    if (!window.setOnlineLatencyMap || !room?.players?.length) return;
    const out = {};
    room.players.forEach((s) => {
      if (s?.type !== "user" || !s.userId) return;
      const ms = Number(s.latencyMs || 0);
      if (Number.isFinite(ms) && ms > 0) out[s.userId] = Math.round(ms);
    });
    window.setOnlineLatencyMap(out);
  }
  function chatTime(ts) {
    const d = new Date(Number(ts || Date.now()));
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    const sec = String(d.getSeconds()).padStart(2, "0");
    return `${h}:${m}:${sec}`;
  }
  function renderChatMessages(messages = []) {
    if (!el.chatList) return;
    const meId = String(net.me?.id || "");
    const rows = Array.isArray(messages) ? messages.slice(-80) : [];
    if (!rows.length) {
      el.chatList.innerHTML = `<div class="mini-item">暂无聊天消息</div>`;
      return;
    }
    el.chatList.innerHTML = rows.map((x) => {
      const mine = String(x.userId || "") === meId;
      return `<div class="chat-item ${mine ? "me" : ""}">
        <div class="meta"><span class="chat-user">${avatarMarkup(x.avatar, x.username)}<span>${esc(x.username || "玩家")}</span></span><span>${chatTime(x.ts)}</span></div>
        <div class="txt">${esc(x.text || "")}</div>
      </div>`;
    }).join("");
    el.chatList.scrollTop = el.chatList.scrollHeight;
  }
  function appendChatMessage(item) {
    if (!el.chatList || !item) return;
    const meId = String(net.me?.id || "");
    const mine = String(item.userId || "") === meId;
    const div = document.createElement("div");
    div.className = `chat-item ${mine ? "me" : ""}`;
    div.innerHTML = `<div class="meta"><span class="chat-user">${avatarMarkup(item.avatar, item.username)}<span>${esc(item.username || "玩家")}</span></span><span>${chatTime(item.ts)}</span></div><div class="txt">${esc(item.text || "")}</div>`;
    const hasPlaceholder = el.chatList.querySelector(".mini-item");
    if (hasPlaceholder) el.chatList.innerHTML = "";
    el.chatList.appendChild(div);
    while (el.chatList.children.length > 80) el.chatList.removeChild(el.chatList.firstChild);
    el.chatList.scrollTop = el.chatList.scrollHeight;
    if (el.chatDock?.classList.contains("collapsed") && !mine) {
      net.chatUnread = Math.max(0, Number(net.chatUnread || 0) + 1);
      refreshUnreadBadge();
      return;
    }
    touchChatDock();
  }
  function startPingLoop() {
    clearInterval(net.pingTimer);
    if (!net.ws || net.ws.readyState !== 1) return;
    const pingOnce = () => {
      if (!net.ws || net.ws.readyState !== 1) return;
      net.lastPingTs = Date.now();
      send({ type: "ws_ping", ts: net.lastPingTs });
    };
    pingOnce();
    net.pingTimer = setInterval(pingOnce, 5000);
  }
  function sendChat() {
    const txt = String(el.chatInput?.value || "").trim();
    if (!txt || !net.active || !net.roomCode) return;
    send({ type: "chat_send", roomCode: net.roomCode, text: txt.slice(0, 140) });
    if (el.chatInput) el.chatInput.value = "";
    touchChatDock();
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
  function send(msg) {
    if (net.ws && net.ws.readyState === 1) net.ws.send(JSON.stringify(msg));
  }
  function wsUrl() {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${location.host}/ws`;
  }

  function connectIfNeeded() {
    if (net.ws && (net.ws.readyState === 0 || net.ws.readyState === 1)) return;
    net.ws = new WebSocket(wsUrl());
    net.ws.onopen = () => {
      net.connected = true;
      setMeta("联机通道已连接");
      if (net.roomCode) send({ type: "request_snapshot" });
      startPingLoop();
    };
    net.ws.onclose = () => {
      net.connected = false;
      setMeta("联机通道已断开，返回大厅重连");
      clearInterval(net.pingTimer);
      net.pingTimer = null;
      clearTimeout(net.chatCollapseTimer);
      net.chatCollapseTimer = null;
      setPingText(0);
    };
    net.ws.onmessage = (ev) => {
      let msg = null;
      try { msg = JSON.parse(ev.data); } catch { return; }
      onMessage(msg);
    };
  }

  function roomSeats() {
    return net.room?.players || [];
  }

  function renderRoomPlayers() {
    if (!el.roomPlayers) return;
    if (!net.active || !net.room) {
      el.roomPlayers.textContent = "";
      return;
    }
    const lines = roomSeats().map((s) => {
      const who = s.type === "user" ? `${s.username || "玩家"}` : (s.type === "ai" ? "AI玩家" : "空位");
      const ready = s.type === "user" ? (s.ready ? "已准备" : "未准备") : "-";
      return `座位${s.seat}：${who} · ${ready}`;
    });
    el.roomPlayers.textContent = `房间 ${net.room.roomCode}\n${lines.join("\n")}`;
  }

  function syncHostActionButtons() {
    if (!window.ui?.dissolveRoomBtn) return;
    const show = !!(net.active && net.isHost && net.roomCode);
    window.ui.dissolveRoomBtn.classList.toggle("hidden", !show);
    window.ui.dissolveRoomBtn.disabled = !show;
  }

  function reconcileDisconnectedHumans(curUsers) {
    const game = window.game;
    if (!game?.players?.length || !curUsers) return;
    let changed = false;
    for (const p of game.players) {
      if (!p?.active) continue;
      if (!p.is_human) continue;
      const cid = String(p.client_id || "");
      if (!cid || cid === "AI") continue;
      if (curUsers.has(cid)) continue;
      p.is_human = false;
      p.client_id = "AI";
      if (!String(p.name || "").startsWith("AI接管-")) p.name = `AI接管-${p.name || "玩家"}`;
      changed = true;
    }
    if (!changed) return;
    window.pushLive?.("有玩家离线，已自动切换为AI托管，游戏继续", "warn");
    window.pushLog?.("离线玩家已自动托管为AI", "warn");
    window.render?.();
    if (net.isHost) {
      const cur = game.players[game.idx];
      if (cur && !cur.is_human && game.phase === "await_roll" && !game.busy) {
        window.onRoll?.().catch(console.error);
      }
    }
  }

  function applyRoomSettingsToUI(settings = {}) {
    if (!window.ui) return;
    if (window.ui.winMode) window.ui.winMode.value = settings.win_mode === "timer" ? "timer" : "eliminate";
    if (window.ui.matchMinutes && Number.isFinite(Number(settings.time_limit_min))) window.ui.matchMinutes.value = String(settings.time_limit_min);
    if (window.ui.startingCash && Number.isFinite(Number(settings.starting_cash))) window.ui.startingCash.value = String(settings.starting_cash);
    if (window.ui.passReward && Number.isFinite(Number(settings.pass_start_reward))) window.ui.passReward.value = String(settings.pass_start_reward);
    if (window.ui.turnTimeout && Number.isFinite(Number(settings.turn_timeout_sec))) window.ui.turnTimeout.value = String(settings.turn_timeout_sec);
    if (typeof window.updateWinModeUI === "function") window.updateWinModeUI();
  }

  function serializeState() {
    const game = window.game;
    return {
      stateVersion: net.stateVersion + 1,
      rule: game.rule,
      idx: game.idx,
      round: game.round,
      phase: game.phase,
      pending: game.pending,
      hintText: game.hintText || "",
      logs: game.logs,
      over: game.over,
      direction: game.direction,
      timerSec: game.timerSec,
      turnDeadlineAt: game.turnDeadlineAt || null,
      matchEndAt: game.matchEndAt || null,
      lastRoll: game.lastRoll || null,
      viewPlayerId: game.viewPlayerId,
      tiles: game.tiles,
      decks: game.decks,
      players: game.players.map((p) => ({ ...p, properties: [...(p.properties || [])] }))
    };
  }

  function applyState(snapshot) {
    const game = window.game;
    if (!game || !snapshot) return;
    const ver = Number(snapshot.stateVersion || 0);
    if (ver && ver <= net.stateVersion) return;
    const prevLogs = Array.isArray(game.logs) ? game.logs.slice() : [];
    const prevRoll = game.lastRoll ? JSON.stringify(game.lastRoll) : "";
    net.stateVersion = Math.max(net.stateVersion, ver);
    net.applying = true;
    try {
      game.idx = snapshot.idx;
      game.round = snapshot.round;
      game.phase = snapshot.phase;
      game.pending = snapshot.pending;
      game.hintText = snapshot.hintText || "";
      game.logs = snapshot.logs || [];
      game.rule = snapshot.rule || game.rule;
      game.busy = false;
      game.over = !!snapshot.over;
      game.direction = snapshot.direction || 1;
      game.timerSec = Number(snapshot.timerSec || game.timerSec || 0);
      game.turnDeadlineAt = snapshot.turnDeadlineAt || null;
      game.matchEndAt = snapshot.matchEndAt || null;
      game.lastRoll = snapshot.lastRoll || null;
      game.tiles = snapshot.tiles || game.tiles;
      game.tileById = new Map(game.tiles.map((t) => [t.id, t]));
      game.decks = snapshot.decks || game.decks;
      game.players = (snapshot.players || []).map((p) => ({ ...p, properties: new Set(p.properties || []) }));
      const cur = game.players?.[game.idx];
      if (cur?.is_human && !game.turnDeadlineAt && Number.isFinite(game.timerSec) && game.timerSec > 0) {
        // Fallback for occasional packet reorder/loss where deadline field is missing.
        game.turnDeadlineAt = Date.now() + Number(game.timerSec) * 1000;
      }
      // Keep local card-pack view on non-host client: default to myself and do not follow host view.
      const meId = String(net.me?.id || window.__mp_me_id || "");
      const mine = game.players.find((p) => p.is_human && String(p.client_id || "") === meId);
      if (!game.viewLockedByUser) {
        game.viewPlayerId = mine?.id || game.players.find((p) => p.is_human)?.id || game.players[0]?.id || null;
      } else {
        const keep = game.players.find((p) => p.id === game.viewPlayerId);
        if (!keep) {
          game.viewLockedByUser = false;
          game.viewPlayerId = mine?.id || game.players.find((p) => p.is_human)?.id || game.players[0]?.id || null;
        }
      }
      if (window.ui?.setupPanel) {
        window.ui.setupPanel.classList.add("hidden");
        window.ui.gameRoot.classList.remove("hidden");
      }
      if (typeof window.updateShellMode === "function") window.updateShellMode();
      const nextRoll = game.lastRoll ? JSON.stringify(game.lastRoll) : "";
      const rollChanged = prevRoll !== nextRoll && game.lastRoll?.vals?.length;
      const delta = Math.max(0, (game.logs?.length || 0) - prevLogs.length);
      if (delta > 0) {
        window.ensureAudio?.();
        const fresh = game.logs.slice(-Math.min(delta, 6));
        fresh.forEach((item) => {
          if (item?.text) window.pushLive?.(item.text, item.type || "system");
          const t = item?.type || "";
          if (t === "dice") window.playSfx?.("dice");
          if (t === "buy") window.playSfx?.("buy");
          if (t === "build") window.playSfx?.("build");
          if (t === "money") window.playSfx?.("money");
          if (t === "pay") window.playSfx?.("pay");
          if (t === "warn") window.playSfx?.("warn");
          if (t === "card") window.playSfx?.("card");
        });
      }
      if (window.ui?.actionHint) window.ui.actionHint.textContent = game.hintText || "";
      window.buildBoard?.();
      window.render?.();
      if (rollChanged) window.playRemoteDiceRoll?.(game.lastRoll);
      if (game.over && game.phase === "game_over" && !game.summaryShown) {
        window.showGameSummary?.({ skipBroadcast: true }).catch?.(() => {});
      }
      net.gameBootstrapped = true;
    } finally {
      net.applying = false;
    }
  }

  function scheduleSync() {
    if (!net.active || !net.isHost || net.applying || !net.started || !net.gameBootstrapped) return;
    clearTimeout(net.syncTimer);
    net.syncTimer = setTimeout(() => {
      const snap = serializeState();
      net.stateVersion = Math.max(net.stateVersion, Number(snap.stateVersion || 0));
      send({ type: "state_sync", roomCode: net.roomCode, stateVersion: snap.stateVersion, payload: snap });
    }, 50);
  }
  function forceSyncNow() {
    if (!net.active || !net.isHost || net.applying || !net.started || !net.gameBootstrapped) return;
    const snap = serializeState();
    net.stateVersion = Math.max(net.stateVersion, Number(snap.stateVersion || 0));
    send({ type: "state_sync", roomCode: net.roomCode, stateVersion: snap.stateVersion, payload: snap });
  }
  function startSnapshotRetry() {
    clearInterval(net.snapshotRetryTimer);
    if (!net.active || net.isHost || !net.started || net.gameBootstrapped) return;
    let remain = 30;
    net.snapshotRetryTimer = setInterval(() => {
      if (!net.active || net.isHost || !net.started || net.gameBootstrapped || remain <= 0) {
        clearInterval(net.snapshotRetryTimer);
        net.snapshotRetryTimer = null;
        return;
      }
      remain -= 1;
      send({ type: "request_snapshot" });
    }, 1000);
  }
  function requestSnapshotSoon(delayMs = 380) {
    clearTimeout(net.pendingSnapshotTimer);
    net.pendingSnapshotTimer = setTimeout(() => {
      if (!net.active || net.isHost || !net.started) return;
      send({ type: "request_snapshot" });
    }, Math.max(80, Number(delayMs || 380)));
  }

  function localPlayerId() {
    if (!window.game?.players?.length || !net.me) return null;
    const cur = window.game.players.find((p) => p.client_id === net.me.id);
    return cur?.id || null;
  }

  function isMyTurn() {
    const game = window.game;
    if (!game || !game.players?.length || !net.me) return false;
    const cur = game.players[game.idx];
    if (!cur || !cur.is_human) return false;
    return cur.client_id === net.me.id;
  }

  async function hostStartOnline() {
    if (!net.isHost || !net.room || net.gameBootstrapped) return;

    const seats = roomSeats().filter((s) => s.type !== "empty");
    const list = seats.map((s, idx) => (s.type === "user" ? (s.username || `玩家${idx + 1}`) : `AI-${idx + 1}`));
    if (list.length < 2) {
      setMeta("联机至少需要2个占位（真人或AI）");
      return;
    }

    applyRoomSettingsToUI(net.room.settings || {});
    if (window.ui?.playerInput) window.ui.playerInput.value = list.join(",");
    await window.startGame?.({ randomizeOrder: false, autoBegin: false, showStartLog: false });

    const game = window.game;
    const map = [];
    for (let i = 0; i < game.players.length; i += 1) {
      const seat = seats[i];
      const gp = game.players[i];
      if (!gp || !seat) continue;
      if (seat.type === "user") {
        gp.client_id = seat.userId;
        gp.is_human = true;
        gp.name = seat.username || gp.name;
        gp.avatar = seat.avatar || "";
      } else {
        gp.client_id = "AI";
        gp.is_human = false;
        gp.name = `AI玩家${i + 1}`;
        gp.avatar = "";
      }
      map.push({ playerId: gp.id, clientId: gp.client_id, name: gp.name });
    }
    window.randomizeTurnOrder?.();
    const orderText = (game.players || []).map((p, i) => `${i + 1}.${p.name}`).join(" → ");
    if (orderText) {
      window.pushLive?.(`联机随机先后顺序：${orderText}`, "system");
      if (typeof window.pushLog === "function") window.pushLog(`联机开局先后顺序 ${orderText}`, "system");
    }

    game.viewPlayerId = localPlayerId() || game.players[0]?.id || null;
    net.gameBootstrapped = true;
    forceSyncNow();
    send({ type: "start_game", payload: { playerMap: map, settings: net.room.settings || {}, seats } });
    forceSyncNow();
    await window.chooseInitialDirection?.();
    await window.beginTurn?.();
    window.render?.();
    forceSyncNow();
    scheduleSync();
  }

  function sendAction(action, payload = {}, opts = {}) {
    if (net.isHost) return;
    if (!net.active || !net.started || !net.roomCode) return;
    if (net.awaitingAction && !opts?.force) return;
    const id = ++net.actionId;
    if (!opts?.force) {
      net.awaitingAction = true;
      net.awaitingSince = Date.now();
      clearTimeout(net.actionTimeout);
      net.actionTimeout = setTimeout(() => { net.awaitingAction = false; net.awaitingSince = 0; }, 5000);
    }
    if (action === "roll") {
      window.playRemoteDiceStart?.({ cnt: Number(window.game?.rule?.dice_count || 2) }).catch?.(()=>{});
    }
    window.debugTrace?.("mp_send_action", { action, force: !!opts?.force, awaiting: !!net.awaitingAction });
    send({ type: "player_action", roomCode: net.roomCode, action, payload, actionId: id, turnId: Number(window.game?.round || 0) });
  }

  function interceptControls() {
    document.addEventListener("click", (e) => {
      if (!net.active || !net.started) return;
      const id = e.target?.id;
      if (!id) return;
      const actionMap = {
        rollBtn: "roll",
        endTurnBtn: "endTurn",
        actionBuy: "buy",
        actionBuild: "build",
        actionMortgage: "mortgage",
        actionRedeem: "mortgage"
      };
      const action = actionMap[id];
      if (!action) return;
      if (net.isHost) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (!isMyTurn()) return;
      const payload = {};
      if (id === "actionMortgage" || id === "actionRedeem") {
        payload.tileId = e.target.getAttribute("data-tile-id");
        payload.toMortgage = id === "actionMortgage";
      }
      sendAction(action, payload);
      if (id === "actionBuy" || id === "actionBuild") {
        window.closeActiveModal?.();
      }
    }, true);

    document.addEventListener("keydown", (e) => {
      if (!net.active || !net.started || net.isHost) return;
      const tag = String(e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      const k = String(e.key || "");
      const isRoll = (k === "-" || k === "Subtract" || k === "NumpadSubtract");
      const isEnd = (k === "+" || k === "=" || k === "Add" || k === "NumpadAdd");
      if (!isRoll && !isEnd) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (!isMyTurn()) return;
      sendAction(isRoll ? "roll" : "endTurn");
    }, true);
  }

  function patchRenderForSync() {
    const baseRender = window.render;
    if (typeof baseRender !== "function") return;
    window.render = function patchedRender(...args) {
      baseRender.apply(this, args);
      if (!net.active || !net.started) return;
      const game = window.game;
      const cur = game?.players?.[game.idx];
      const myTurn = !!cur && !!net.me && cur.client_id === net.me.id;
      const aiTurn = !!cur && (!cur.is_human || cur.client_id === "AI");
      const canAct = net.isHost ? (myTurn || aiTurn) : myTurn;
      if (el.rollBtn && el.endTurnBtn && (!canAct || (!net.isHost && net.awaitingAction))) {
        el.rollBtn.disabled = true;
        el.endTurnBtn.disabled = true;
      }
      if (!net.isHost && net.awaitingAction && net.awaitingSince > 0) {
        const elapsed = Date.now() - net.awaitingSince;
        if (elapsed > 7000) {
          net.awaitingAction = false;
          net.awaitingSince = 0;
          requestSnapshotSoon(80);
        }
      }
      if (net.isHost) scheduleSync();
    };

    const baseRenderTokens = window.renderTokens;
    if (typeof baseRenderTokens === "function") {
      window.renderTokens = function patchedRenderTokens(...args) {
        const out = baseRenderTokens.apply(this, args);
        if (net.active && net.started && net.isHost) scheduleSync();
        return out;
      };
    }
  }

  function onMessage(msg) {
    if (msg.type === "connected") {
      net.me = msg.user || null;
      if (net.me?.id) window.__mp_me_id = net.me.id;
      net.roomCode = msg.roomCode || net.roomCode;
      window.__mp_room_code = net.roomCode || "";
      if (!net.roomCode) {
        setMeta("未检测到房间，请返回联机大厅加入房间");
      }
      return;
    }

    if (msg.type === "error") {
      setMeta(`联机错误：${msg.message || "未知错误"}`);
      return;
    }

    if (msg.type === "kicked" || msg.type === "room_closed") {
      net.active = false;
      net.started = false;
      net.room = null;
      net.roomCode = null;
      net.isHost = false;
      window.__mp_is_host = false;
      net.gameBootstrapped = false;
      net.awaitingAction = false;
      clearTimeout(net.actionTimeout);
      net.actionTimeout = null;
      clearInterval(net.snapshotRetryTimer);
      net.snapshotRetryTimer = null;
      renderRoomPlayers();
      setMeta(msg.type === "kicked" ? "你已被移出房间，正在返回大厅..." : "房间已关闭，正在返回大厅...");
      setTimeout(() => { location.href = "/lobby.html"; }, 600);
      return;
    }
    if (msg.type === "room_reset") {
      net.started = false;
      resetSyncCursorForNewMatch();
      setMeta("房主发起再开一局，正在返回房间等待区...");
      setTimeout(() => { location.href = "/lobby.html"; }, 450);
      return;
    }

    if (msg.type === "room_update") {
      const wasStarted = !!net.started;
      const prevUsers = net.knownRoomUsers;
      net.room = msg.room || null;
      net.active = !!net.room;
      net.roomCode = net.room?.roomCode || null;
      window.__mp_room_code = net.roomCode || "";
      net.started = !!net.room?.started;
      net.isHost = !!(net.room && net.me && net.room.hostUserId === net.me.id);
      window.__mp_is_host = !!net.isHost;
      const roomStateVer = Number(net.room?.stateVersion || 0);
      if (net.room) {
        const userCnt = net.room.players?.filter((x) => x.type === "user").length || 0;
        setMeta(`房间 ${net.room.roomCode} · ${net.isHost ? "你是房主" : "联机中"} · 真人 ${userCnt}/${net.room.maxPlayers}`);
        const curUsers = new Set((net.room.players || []).filter((x) => x.type === "user" && x.userId).map((x) => x.userId));
        if (prevUsers.size) {
          for (const uid of prevUsers) {
            if (!curUsers.has(uid)) window.pushLive?.("有玩家离开了房间", "warn");
          }
          for (const uid of curUsers) {
            if (!prevUsers.has(uid) && uid !== net.me?.id) window.pushLive?.("有新玩家加入房间", "system");
          }
        }
        net.knownRoomUsers = curUsers;
        reconcileDisconnectedHumans(curUsers);
        renderChatMessages(net.room?.chatMessages || []);
        applyLatencyMapFromRoom(net.room);
      }
      if (window.ui?.dissolveRoomBtn) window.ui.dissolveRoomBtn.classList.toggle("hidden", !net.isHost);
      syncHostActionButtons();
      window.debugTrace?.("mp_room_update", { started: !!net.started, isHost: !!net.isHost, roomCode: net.roomCode || "" });
      renderRoomPlayers();

      // Fallback for clients that miss room_reset: once a running room is reset to waiting,
      // clear local sync state and return to lobby so next round starts from a clean state.
      if (wasStarted && !net.started) {
        resetSyncCursorForNewMatch();
        setMeta("对局已重置，正在返回房间等待区...");
        setTimeout(() => { location.href = "/lobby.html"; }, 350);
        return;
      }

      // Fallback for clients missing `started`/`room_reset`: if server room snapshot cursor
      // looks reset while local cursor is still from previous match, force local reset.
      if (!net.isHost && roomStateVer === 0 && net.stateVersion > 0) {
        resetSyncCursorForNewMatch();
      }
      // Another guard: if room cursor moved backwards, treat as new match.
      if (!net.isHost && roomStateVer > -1 && roomStateVer < net.stateVersion) {
        resetSyncCursorForNewMatch();
      }

      if (net.started && net.isHost && !net.gameBootstrapped) {
        hostStartOnline().catch(console.error);
      }
      if (net.started && !net.isHost) {
        send({ type: "request_snapshot" });
        startSnapshotRetry();
      }
      return;
    }
    if (msg.type === "ws_pong") {
      const ts = Number(msg.ts || 0);
      const base = ts > 0 ? ts : net.lastPingTs;
      if (base > 0) {
        const ms = Date.now() - base;
        setPingText(ms);
        if (net.active && net.roomCode) send({ type: "latency_report", roomCode: net.roomCode, ms: Math.max(1, Math.round(ms)) });
      }
      return;
    }
    if (msg.type === "latency_update") {
      const map = { ...(window.game?.onlineLatencyByClientId || {}) };
      if (msg?.userId) map[String(msg.userId)] = Number(msg.ms || 0);
      window.setOnlineLatencyMap?.(map);
      return;
    }
    if (msg.type === "chat_event") {
      appendChatMessage(msg.item || null);
      return;
    }

    if (msg.type === "started") {
      net.started = true;
      if (!net.isHost) {
        // Always reset sync cursor on non-host when a new match starts in the same room.
        resetSyncCursorForNewMatch();
      }
      const payload = msg.payload || {};
      applyRoomSettingsToUI(payload.settings || net.room?.settings || {});
      if (window.ui?.dissolveRoomBtn) window.ui.dissolveRoomBtn.classList.toggle("hidden", !net.isHost);
      syncHostActionButtons();
      setMeta("房间已开局，联机对局进行中");
      if (!net.isHost && !net.gameBootstrapped) {
        Promise.resolve(window.startGame?.({ randomizeOrder: false, autoBegin: false, showStartLog: false })).catch(() => {});
        window.render?.();
      }
      if (net.isHost && !net.gameBootstrapped) hostStartOnline().catch(console.error);
      if (net.isHost && net.gameBootstrapped) {
        // Ensure a first snapshot exists for peers right after start.
        forceSyncNow();
      }
      if (!net.isHost) {
        send({ type: "request_snapshot" });
        startSnapshotRetry();
      }
      window.debugTrace?.("mp_started", { isHost: !!net.isHost });
      return;
    }

    if (msg.type === "state_sync") {
      if (net.isHost) return;
      applyState(msg.payload);
      net.awaitingAction = false;
      net.awaitingSince = 0;
      clearTimeout(net.actionTimeout);
      net.actionTimeout = null;
      clearTimeout(net.pendingSnapshotTimer);
      net.pendingSnapshotTimer = null;
      clearInterval(net.snapshotRetryTimer);
      net.snapshotRetryTimer = null;
      window.debugTrace?.("mp_state_sync", { ver: Number(msg?.payload?.stateVersion || 0) });
      return;
    }
    if (msg.type === "action_ack") {
      if (net.isHost) return;
      if (!msg.ok) {
        net.awaitingAction = false;
        net.awaitingSince = 0;
        clearTimeout(net.actionTimeout);
        net.actionTimeout = null;
        setMeta(msg.message || "动作被拒绝");
      } else {
        // In rare packet ordering/loss cases, ack may arrive before/without state_sync.
        // Pull a snapshot shortly to avoid non-host UI being stuck on old state.
        requestSnapshotSoon(320);
        clearTimeout(net.actionTimeout);
        net.actionTimeout = setTimeout(() => {
          net.awaitingAction = false;
          net.awaitingSince = 0;
          net.actionTimeout = null;
          window.render?.();
        }, 1200);
      }
      return;
    }
    if (msg.type === "ui_event") {
      window.handleUiEvent?.(msg.event, msg.payload || {});
      return;
    }

    if (msg.type === "player_action") {
      if (!net.isHost) return;
      const game = window.game;
      const cur = game?.players?.[game.idx];
      if (!cur) return;
      if (cur.client_id !== msg.fromUserId && cur.client_id !== msg.fromClientId) return;
      const action = msg.action;
      if (action === "roll") window.onRoll?.().catch(console.error);
      if (action === "endTurn") window.endTurn?.(true).catch(console.error);
      if (action === "buy") window.buyPending?.();
      if (action === "build") window.buildPending?.();
      if (action === "mortgage") window.mortgageTile?.(msg.payload?.tileId, !!msg.payload?.toMortgage);
      if (action === "rescue_mortgage") window.handleRemoteRescueAction?.(msg.fromUserId, msg.payload || {});
      forceSyncNow();
    }
  }

  function init() {
    connectIfNeeded();
    interceptControls();
    patchRenderForSync();
    if (el.chatSendBtn) el.chatSendBtn.addEventListener("click", () => sendChat());
    if (el.chatToggleBtn) el.chatToggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleChatDock();
    });
    if (el.chatInput) {
      el.chatInput.addEventListener("focus", () => openChatDock(false));
      el.chatInput.addEventListener("input", () => touchChatDock());
      el.chatInput.addEventListener("blur", () => touchChatDock());
      el.chatInput.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        sendChat();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (!net.active || !net.started) return;
      if (e.key !== "t" && e.key !== "T") return;
      const tag = String(e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      e.preventDefault();
      openChatDock(true);
    });
    el.chatDock?.addEventListener("pointerdown", () => {
      if (el.chatDock?.classList.contains("collapsed")) openChatDock(false);
      else touchChatDock();
    });
    window.broadcastUiEvent = (event, payload = {}) => {
      if (!net.active || !net.started || !net.isHost) return;
      send({ type: "ui_event", roomCode: net.roomCode, event, payload });
    };
    window.sendOnlineAction = (action, payload = {}, opts = {}) => {
      sendAction(action, payload, opts);
    };
    window.handleDissolveRoom = async () => {
      if (!net.isHost) {
        setMeta("仅房主可解散房间");
        return;
      }
      if (!net.roomCode) return;
      const ok = window.confirm("确认解散当前房间并让所有玩家退出对局？");
      if (!ok) return;
      try {
        await api(`/api/lobby/rooms/${net.roomCode}/close`, { method: "POST" });
        setMeta("房间已解散，正在返回大厅...");
        setTimeout(() => { location.href = "/lobby.html"; }, 500);
      } catch (err) {
        setMeta(err.message || "解散房间失败");
      }
    };
    syncHostActionButtons();
    renderRoomPlayers();
  }

  init();
})();
