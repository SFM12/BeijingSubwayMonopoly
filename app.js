const PLAYER_COLORS = ["#d93654", "#1d63d8", "#2f8d3f", "#d17914"];
const PLAYER_AVATARS = ["1", "2", "3", "4"];
const TYPE_LABEL = { start: "起点", property: "车站", chance: "机会", fate: "命运", tax: "收费", penalty: "惩罚", event: "事件" };
const TILE_ZH = {
  tile_start:"太平湖车辆段",tile_xizhimen:"西直门",tile_chance_west:"机会",tile_chance_northwest:"机会",tile_chegongzhuang:"车公庄",tile_fuchengmen:"阜成门",
  tile_overtime_fare:"超时补票",tile_fuxingmen:"复兴门",tile_fate_southwest:"命运",tile_fate_north:"命运",tile_fate_south:"命运",tile_changchunjie:"长椿街",tile_xuanwumen:"宣武门",
  tile_hepingmen:"和平门",tile_temp_parking:"临时停车处",tile_qianmen:"前门",tile_souvenir_shop:"购买纪念品",tile_chongwenmen:"崇文门",
  tile_beijingzhan:"北京站",tile_chance_east:"机会",tile_jianguomen:"建国门",tile_water_meter:"水表",tile_chaoyangmen:"朝阳门",tile_dongsi_shitiao:"东四十条",
  tile_police_room:"车站警务室",tile_dongzhimen:"东直门",tile_fate_northeast:"命运",tile_yonghegong:"雍和宫",tile_andingmen:"安定门",
  tile_gulou_dajie:"鼓楼大街",tile_jishuitan:"积水潭"
};
const TILE_EN = {
  tile_start:"Taipinghu Depot",tile_xizhimen:"Xizhimen",tile_chance_west:"Chance",tile_chance_northwest:"Chance",tile_chegongzhuang:"Chegongzhuang",tile_fuchengmen:"Fuchengmen",
  tile_overtime_fare:"Fare",tile_fuxingmen:"Fuxingmen",tile_fate_southwest:"Destiny",tile_fate_north:"Destiny",tile_fate_south:"Destiny",tile_changchunjie:"Changchunjie",tile_xuanwumen:"Xuanwumen",
  tile_hepingmen:"Hepingmen",tile_temp_parking:"Temporary Stop",tile_qianmen:"Qianmen",tile_souvenir_shop:"Souvenir",tile_chongwenmen:"Chongwenmen",
  tile_beijingzhan:"Beijing Station",tile_chance_east:"Chance",tile_jianguomen:"Jianguomen",tile_water_meter:"Water Meter",tile_chaoyangmen:"Chaoyangmen",tile_dongsi_shitiao:"Dongsi Shitiao",
  tile_police_room:"Police Room",tile_dongzhimen:"Dongzhimen",tile_fate_northeast:"Destiny",tile_yonghegong:"Yonghegong",tile_andingmen:"Andingmen",
  tile_gulou_dajie:"Gulou Dajie",tile_jishuitan:"Jishuitan"
};
const CARD_TEXT = {
  chance_01:{title:"在鼓楼遇见赵雷，获得签名专辑",desc:"移动至鼓楼大街站并获得该站资产（如已占用则转移且清空建筑）。Tips：《鼓楼》描绘北京鼓楼与旧日电车。"},
  chance_02:{title:"洪水倒灌进地铁站",desc:"移除积水潭站资产；如没有，则移除资产最多者的一项资产。Tips：2023年暑期北京洪水。"},
  chance_03:{title:"城铁？地铁？轻轨？",desc:"三轮内经过西直门可换乘13号线直达东直门。（请保存此卡片，使用完成后放回牌堆）",keep:true},
  chance_04:{title:"下车喝口豆汁儿",desc:"暂停一轮，并摇骰获得点数×200的钱款。Tips：豆汁儿是老北京传统小吃。"},
  chance_05:{title:"文豪殒命太平湖",desc:"摇骰子：6或12可花600获得积水潭资产；其他点数扣除点数×200。Tips：老舍与太平湖历史事件。"},
  chance_06:{title:"晕头转向——在东四十条胡同里迷路",desc:"所有人游戏方向倒转。Tips：东四头条至东四十四条共14条胡同。"},
  chance_07:{title:"快速修整",desc:"摇骰子，奇数点免一次临时停车或车站警务室。（请保存此卡片，使用完成后放回牌堆）",keep:true},
  chance_08:{title:"拆迁户",desc:"花500元将自己一处地产置换到其他任意地产；新地产不继承原建筑。Tips：北京部分地区腾退与保护修缮。"},
  chance_09:{title:"飞向蓝天——换乘首都机场线",desc:"三轮内到达东直门罚款2500；若东直门有资产则免罚并奖励一幢房屋。（请保存此卡片，使用完成后放回牌堆）",keep:true},
  chance_10:{title:"极乐净土",desc:"花500元移动至雍和宫站，暂停一轮。Tips：雍和宫为清代高规格佛教寺院。"},
  chance_11:{title:"都市传说的终结",desc:"移动至东四十条站。Tips：东四十条“站中站”结构在3号线开通后启用。"},
  chance_12:{title:"奔向副中心",desc:"摇骰子，获得骰子点数×1000的钱款。Tips：副中心线于2017年开通。"},
  chance_13:{title:"跟着“非遗”过大年",desc:"摇骰：奇数奖励点数×1000，偶数奖励点数×200。Tips：东岳庙庙会为国家级非遗。"},
  chance_14:{title:"不到长城非好汉",desc:"跳转至积水潭并摇骰：6或12奖励5000，其余点数罚款1000。Tips：德胜门曾是赴八达岭交通节点。"},
  chance_15:{title:"民族魂",desc:"获得骰子点数×500的钱款。Tips：鲁迅旧居现为鲁迅博物馆。"},
  chance_16:{title:"不在北海的白塔",desc:"摇骰子，偶数获得阜成门资产（会清空原拥有者建筑）。Tips：妙应寺白塔为元代遗存。"},
  chance_17:{title:"决战高梁河",desc:"与现金最多者比骰子，大者跳转西直门并拿走对方3000（不足则全取）。Tips：高梁河之战改变北京历史走向。"},
  chance_18:{title:"民主的曙光",desc:"获得宣武门站资产（会清空原拥有者建筑）。Tips：宣武门附近为北洋政府国会旧址。"},
  chance_19:{title:"“快速快捷”的新公交",desc:"摇骰子，摇到几点向前走几步。Tips：北京快速公交1号线于2004年开通。"},
  chance_20:{title:"达速跨越北京北",desc:"三轮内跨越西直门；停留西直门自动移动到积水潭并可领钱。（请保存此卡片，使用完成后放回牌堆）",keep:true},
  fate_01:{title:"误闯宣和副线",desc:"被关入车站警务室并罚款1000元。Tips：宣和副线为都市传说。"},
  fate_02:{title:"被北京地铁官方邀请拍摄宣传片",desc:"奖励2000元。Tips：2号线由北京地铁运营三分公司运营。"},
  fate_03:{title:"裂成两半的昌平线",desc:"现金减半（如无现金，本张作废）。Tips：2023年昌平线事故。"},
  fate_04:{title:"游览城门时落入护城河",desc:"暂停一轮并回到起点（不可领钱）。Tips：护城河为古代重要防御设施。"},
  fate_05:{title:"修缮车站壁画",desc:"奖励1000元。Tips：2号线壁画整修后重焕光彩。"},
  fate_06:{title:"封站改造",desc:"移除一个车站资产（如没有，本张作废）。Tips：东四十条曾因13号线施工封站改造。"},
  fate_07:{title:"上错方向",desc:"所有人游戏方向倒转。Tips：2号线为环线，内外环都可到达目的地。"},
  fate_08:{title:"中轴之路",desc:"获得前门站资产（如已占有，本张作废）。Tips：北京中轴线承载城市历史文脉。"},
  fate_09:{title:"被时光列车吸引",desc:"下次移动时反向移动直到起点（可领钱）。Tips：2023年北京地铁“时光列车”。"},
  fate_10:{title:"被溜过来的XJ003撞飞",desc:"暂停一轮。Tips：西郊线开通首日曾出现溜车事故。"},
  fate_11:{title:"城墙的结局",desc:"扣除4000元。Tips：老北京城墙拆除遗迹与2号线隧道历史相关。"},
  fate_12:{title:"在“车轱辘庄”丢掉车轱辘",desc:"移动至临时停车处，并暂停一轮。Tips：车公庄地名由“车轱辘庄”演变而来。"},
  fate_13:{title:"走，看球去！",desc:"查询国安最后一场比赛，获得进球数×1000元（无查询条件作废）。Tips：东四十条曾承接工体看球客流。"},
  fate_14:{title:"401与402",desc:"获得复兴门站资产（会清空原拥有者建筑，新占有者不继承建筑）。Tips：2号线成环重组历史。"},
  fate_15:{title:"进不去城的高铁",desc:"扣除3000元。Tips：京沈高铁终点改至朝阳站。"},
  fate_16:{title:"中国人民站起来了！",desc:"获得5000元并移动至崇文门站。Tips：东交民巷“使馆界”历史。"},
  fate_17:{title:"天下第一楼",desc:"摇骰子，以点数×500的金额购买和平门站资产（会清空原拥有者建筑）。Tips：全聚德和平门店。"},
  fate_18:{title:"（南）锣鼓巷？",desc:"摇骰子，摇到2点或7点可获得5000元。Tips：安定门出站可达北锣鼓巷。"},
  fate_19:{title:"观星去也",desc:"移动至建国门站。Tips：建国门附近有古观象台。"},
  fate_20:{title:"大象来了",desc:"摇骰子，摇到1点获得长椿街资产，其他点数扣除2500元（会清空原拥有者建筑）。Tips：长椿街东边曾有“象来街”。"}
};
const BOARD_POINTS = {
  tile_start:{x:5.4,y:86.8},
  tile_jishuitan:{x:7.2,y:78.5},
  tile_chance_northwest:{x:8.0,y:63.0},
  tile_gulou_dajie:{x:8.8,y:49.0},
  tile_overtime_fare:{x:11.6,y:19.8},
  tile_andingmen:{x:20.2,y:19.8},
  tile_fate_north:{x:29.0,y:19.8},
  tile_souvenir_shop:{x:37.8,y:19.8},
  tile_yonghegong:{x:46.6,y:19.8},
  tile_dongzhimen:{x:55.4,y:19.8},
  tile_temp_parking:{x:64.2,y:19.8},
  tile_fate_northeast:{x:73.0,y:19.8},
  tile_dongsi_shitiao:{x:81.8,y:19.8},
  tile_chaoyangmen:{x:91.6,y:27.5},
  tile_jianguomen:{x:91.6,y:38.8},
  tile_water_meter:{x:91.6,y:50.0},
  tile_beijingzhan:{x:91.6,y:61.2},
  tile_chongwenmen:{x:91.6,y:72.4},
  tile_chance_east:{x:84.8,y:84.8},
  tile_qianmen:{x:76.4,y:84.8},
  tile_hepingmen:{x:68.0,y:84.8},
  tile_fate_south:{x:59.6,y:84.8},
  tile_xuanwumen:{x:51.2,y:84.8},
  tile_changchunjie:{x:42.8,y:84.8},
  tile_fuxingmen:{x:34.4,y:84.8},
  tile_police_room:{x:26.0,y:84.8},
  tile_fuchengmen:{x:17.6,y:84.8},
  tile_chegongzhuang:{x:9.2,y:84.8},
  tile_chance_west:{x:8.2,y:35.5},
  tile_xizhimen:{x:8.0,y:19.8}
};
const BOARD_POINTS_STORAGE_KEY = "bj2_board_points_v1";
let DEBUG_MODE = false;
let customBoardPoints = {};
let calibrationActiveTileId = null;
let BOARD_IMAGE_RATIO = 1.6;

const ui = {
  app: document.querySelector(".app"),
  setupPanel: document.getElementById("setupPanel"), gameRoot: document.getElementById("gameRoot"), boardShell: document.getElementById("boardShell"),
  sidePanel: document.querySelector(".side-panel"),
  playerInput: document.getElementById("playerInput"), humanName: document.getElementById("humanName"), aiCount: document.getElementById("aiCount"), startBtn: document.getElementById("startBtn"),
  winMode: document.getElementById("winMode"), matchMinutes: document.getElementById("matchMinutes"), startingCash: document.getElementById("startingCash"), passReward: document.getElementById("passReward"), turnTimeout: document.getElementById("turnTimeout"), diceCount: document.getElementById("diceCount"),
  quitGameBtn: document.getElementById("quitGameBtn"),
  dissolveRoomBtn: document.getElementById("dissolveRoomBtn"),
  gameSettingsBtn: document.getElementById("gameSettingsBtn"),
  rollBtn: document.getElementById("rollBtn"), endTurnBtn: document.getElementById("endTurnBtn"), turnTimer: document.getElementById("turnTimer"),
  currentActor: document.getElementById("currentActor"),
  boardMap: document.getElementById("boardMap"), coordLayer: document.getElementById("coordLayer"),
  players: document.getElementById("players"), logBox: document.getElementById("logBox"), liveFeed: document.getElementById("liveFeed"), actionHint: document.getElementById("actionHint"),
  metaText: document.getElementById("metaText"), diceBox: document.getElementById("diceBox"), dieA: document.getElementById("dieA"), dieB: document.getElementById("dieB"), diceSum: document.getElementById("diceSum"),
  toastHost: document.getElementById("toastHost"),
  debugDeck: document.getElementById("debugDeck"), debugCard: document.getElementById("debugCard"), debugRunBtn: document.getElementById("debugRunBtn"),
  debugPanel: document.getElementById("debugPanel"),
  walletBox: document.getElementById("walletBox"), assetBox: document.getElementById("assetBox"), handBox: document.getElementById("handBox"),
  modalOverlay: document.getElementById("modalOverlay"), modalBody: document.getElementById("modalBody"), modalClose: document.getElementById("modalClose")
};
function updateShellMode(){
  const inSetup = !!ui.gameRoot?.classList.contains("hidden");
  ui.app?.classList.toggle("setup-mode", inSetup);
}
window.updateShellMode = updateShellMode;

const game = {
  board:null, chance:null, fate:null, rule:null, tiles:[], tileById:new Map(), players:[], decks:{chance:[],fate:[]}, idx:0, round:1,
  phase:"idle", pending:null, logs:[], busy:false, over:false, direction:1, timerSec:30, timerHandle:null, viewPlayerId:null, viewLockedByUser:false,
  onlineLatencyByClientId:{},
  turnDeadlineAt: null, matchEndAt: null, matchTimerHandle: null, lastRoll: null, hintText: "", aiTurnToken: null, diceAnimating: false, directionChosen:false, remoteRescue:null, turnStartedAt:0, summaryShown:false
};
let diagSeq = 0;
function debugTrace(tag, extra = {}){
  if(!DEBUG_MODE) return;
  const cur = cp();
  const payload = {
    seq: ++diagSeq,
    t: new Date().toISOString(),
    tag,
    phase: game.phase,
    busy: !!game.busy,
    idx: Number(game.idx || 0),
    round: Number(game.round || 0),
    cur: cur ? { id: cur.id, name: cur.name, human: !!cur.is_human, active: !!cur.active } : null,
    timerSec: Number(game.timerSec || 0),
    turnDeadlineAt: Number(game.turnDeadlineAt || 0),
    modalOpen: !ui.modalOverlay?.classList.contains("hidden"),
    ...extra
  };
  try{
    window.__bj2_diag_logs = window.__bj2_diag_logs || [];
    window.__bj2_diag_logs.push(payload);
    if(window.__bj2_diag_logs.length > 200) window.__bj2_diag_logs.splice(0, window.__bj2_diag_logs.length - 200);
  }catch(_){}
  console.info("[BJ2-DIAG]", payload);
}
const moneyNoticeQueue = [];
let moneyNoticeActive = false;
let moneyNoticePaused = false;
let modalChain = Promise.resolve();
const liveQueue = [];
const toastQueue = [];
let toastActive = false;
const tokenNodes = new Map();
const tagNodes = new Map();
let lastActorId = null;
let currentUser = null;

const money = (n) => `￥${Number(n || 0).toLocaleString("zh-CN")}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (m) => Math.floor(Math.random() * m);
const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const deepClone = (x) => JSON.parse(JSON.stringify(x));
const cp = () => game.players[game.idx];
function localHumanPlayer(){
  return game.players.find((p)=>p.is_human && isLocalHumanPlayer(p)) || null;
}
const viewedPlayer = () => {
  if(window.__mp_mode_online){
    return game.players.find((p)=>p.id===game.viewPlayerId) || localHumanPlayer() || cp();
  }
  return game.players.find((p)=>p.id===game.viewPlayerId) || game.players.find((p)=>p.is_human) || cp();
};
const alive = () => game.players.filter((p) => p.active);
const tById = (id) => game.tileById.get(id);
const tZh = (t) => TILE_ZH[t.id] || t.name || t.id;
const tEn = (t) => TILE_EN[t.id] || t.name || t.id;
function loadCustomBoardPoints(){
  try{
    const raw = window.localStorage.getItem(BOARD_POINTS_STORAGE_KEY);
    if(!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  }catch(_){
    return {};
  }
}
function applyDebugModeUI(){
  ui.debugPanel?.classList.toggle("hidden", !DEBUG_MODE);
  const calib = document.getElementById("calibrationPanel");
  if(calib) calib.classList.toggle("hidden", !DEBUG_MODE);
}
function saveCustomBoardPoints(){
  try{
    window.localStorage.setItem(BOARD_POINTS_STORAGE_KEY, JSON.stringify(customBoardPoints));
  }catch(_){}
}
function clearCustomBoardPoints(){
  customBoardPoints = {};
  try{ window.localStorage.removeItem(BOARD_POINTS_STORAGE_KEY); }catch(_){}
}
function setCustomBoardPoints(points, persist = true){
  customBoardPoints = points && typeof points === "object" ? points : {};
  if(persist){
    try{ window.localStorage.setItem(BOARD_POINTS_STORAGE_KEY, JSON.stringify(customBoardPoints)); }catch(_){}
  }
  if(!ui.gameRoot.classList.contains("hidden")){
    buildBoard();
    renderTokens();
  }
}
const boardPoint = (tile) => customBoardPoints[tile.id] || BOARD_POINTS[tile.id] || {x:50,y:50};
function boardDrawRect(){
  const rect = ui.boardMap?.getBoundingClientRect?.();
  if(!rect || !rect.width || !rect.height){
    return { width:1, height:1, drawW:1, drawH:1, offsetX:0, offsetY:0 };
  }
  const width = rect.width;
  const height = rect.height;
  const ratio = BOARD_IMAGE_RATIO || 1.6;
  let drawW, drawH, offsetX, offsetY;
  if((width / height) > ratio){
    drawH = height;
    drawW = drawH * ratio;
    offsetX = (width - drawW) / 2;
    offsetY = 0;
  } else {
    drawW = width;
    drawH = drawW / ratio;
    offsetX = 0;
    offsetY = (height - drawH) / 2;
  }
  return { width, height, drawW, drawH, offsetX, offsetY };
}
function imagePctToContainerPct(pos){
  const p = { x: clampPct(pos?.x), y: clampPct(pos?.y) };
  const r = boardDrawRect();
  const xPx = r.offsetX + (p.x / 100) * r.drawW;
  const yPx = r.offsetY + (p.y / 100) * r.drawH;
  return {
    x: (xPx / r.width) * 100,
    y: (yPx / r.height) * 100
  };
}
function containerPxToImagePct(clientX, clientY){
  const rect = ui.boardMap.getBoundingClientRect();
  const r = boardDrawRect();
  const xPx = clampPct(((clientX - rect.left) / r.width) * 100) / 100 * r.width;
  const yPx = clampPct(((clientY - rect.top) / r.height) * 100) / 100 * r.height;
  const ix = ((xPx - r.offsetX) / Math.max(1, r.drawW)) * 100;
  const iy = ((yPx - r.offsetY) / Math.max(1, r.drawH)) * 100;
  return { x: clampPct(ix), y: clampPct(iy) };
}

function hint(text){ game.hintText = String(text || ""); ui.actionHint.textContent = game.hintText; }
function localClientId(){ return window.__mp_me_id || null; }
function isLocalHumanPlayer(p){
  if(!p || !p.is_human) return false;
  const me = localClientId();
  const onlineMode = !!window.__mp_mode_online;
  if(onlineMode){
    if(!me) return false;
    if(!p.client_id) return false;
    return p.client_id === me;
  }
  if(!me) return true;
  if(!p.client_id) return true;
  return p.client_id === me;
}
function turnHintText(p){
  if(!p) return "";
  if(!p.is_human) return `轮到 ${p.name}，AI思考中...`;
  if(window.__mp_mode_online) return `轮到 ${p.name}，请摇骰子`;
  return isLocalHumanPlayer(p) ? "轮到你，点击摇骰子（-）" : `轮到 ${p.name}，请等待行动`;
}
function computedHintText(){
  const p = cp();
  if(!p) return game.hintText || "";
  if(window.__mp_mode_online){
    if(!p.is_human) return `当前为AI回合，请等待 ${p.name} 行动`;
    if(isLocalHumanPlayer(p)){
      if(game.phase==="await_roll") return "轮到你，请摇骰子（-）";
      if(game.phase==="await_buy") return "你可购买当前站点，或结束回合";
      if(game.phase==="await_build") return "你可建造/抵押，或结束回合";
      if(game.phase==="await_end") return "可结束回合（+）";
      return `轮到你行动`;
    }
    return `轮到 ${p.name}，请等待其操作`;
  }
  return game.hintText || turnHintText(p);
}
function iconFor(type){ return ({dice:"D",move:"M",money:"+",pay:"-",card:"C",buy:"B",build:"U",warn:"!"}[type] || "I"); }
function nowTime(){ const d=new Date(); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`; }
function renderLive(){ if(!ui.liveFeed) return; ui.liveFeed.innerHTML = [...liveQueue].reverse().map((x)=>`<div class="live-item ${x.type||"system"}"><div class="t">${x.time}</div><div>${x.text}</div></div>`).join(""); }
function showToast(item){
  if(!ui.toastHost) return Promise.resolve();
  return new Promise((resolve)=>{
    const el=document.createElement("div");
    el.className="toast";
    el.innerHTML=`<div class="time">${item.time}</div><div>${item.text}</div>`;
    ui.toastHost.innerHTML="";
    ui.toastHost.appendChild(el);
    setTimeout(()=>{ el.remove(); resolve(true); }, 2800);
  });
}
async function runToastQueue(){
  if(toastActive) return;
  toastActive = true;
  try{
    while(toastQueue.length){
      const item=toastQueue.shift();
      await showToast(item);
    }
  } finally {
    toastActive = false;
  }
}
function pushLive(text,type="system"){ const item={text,type,time:nowTime()}; liveQueue.push(item); if(liveQueue.length>25) liveQueue.splice(0,liveQueue.length-25); toastQueue.push(item); runToastQueue().catch(console.error); renderLive(); }
function pushLog(text, type = "system"){ game.logs.push({text, type}); if(game.logs.length > 300) game.logs = game.logs.slice(-300); pushLive(text,type); renderLogs(); }
function renderLogs(){ ui.logBox.innerHTML = ""; [...game.logs].reverse().forEach((item)=>{ const d=document.createElement("div"); d.className="log-item"; const t=item.type||"system"; d.innerHTML=`<span class="log-icon ${t}">${iconFor(t)}</span><span>${item.text}</span>`; ui.logBox.appendChild(d); }); }
let busySinceTs = 0;
function setBusy(v){
  game.busy = v;
  if(v){
    if(!busySinceTs) busySinceTs = Date.now();
  } else {
    busySinceTs = 0;
  }
  debugTrace("busy_change", { value: !!v });
  renderControls();
}
function initialOf(name){
  const s = String(name || "").trim();
  return s ? s[0] : "?";
}
function isAvatarUrl(v){
  const s = String(v || "").trim();
  if(!s) return false;
  return s.startsWith("data:image/") || s.startsWith("/uploads/avatars/");
}
function avatarMarkup(player){
  const a = String(player?.avatar || "");
  if(isAvatarUrl(a)) return `<img src="${a}" alt="${player?.name||""}" class="avatar-img" />`;
  return `<span class="avatar-txt">${initialOf(player?.name)}</span>`;
}
function diceFace(n){
  const x = Number(n || 1);
  if(x >= 1 && x <= 6){
    try{ return String.fromCodePoint(0x2680 + x - 1); }catch(_){ return String(x); }
  }
  return String(x || "-");
}

const audioState = { ctx:null, enabled:true, master: 0.85 };
let lastTimerSoundSec = null;
function ensureAudio(){
  if(!audioState.enabled) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if(!Ctx) return null;
  if(!audioState.ctx) audioState.ctx = new Ctx();
  if(audioState.ctx.state === "suspended") audioState.ctx.resume().catch(()=>{});
  return audioState.ctx;
}
function setupAudioUnlockers(){
  const unlock = ()=>{
    ensureAudio();
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
    window.removeEventListener("touchstart", unlock, true);
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
  window.addEventListener("touchstart", unlock, true);
}
function tone(freq,dur=0.12,type="sine",gain=0.03,start=0){
  const ctx = ensureAudio();
  if(!ctx) return;
  const now = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.exponentialRampToValueAtTime(gain * audioState.master, now + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}
function playSfx(kind){
  switch(kind){
    case "dice": tone(320,0.08,"square",0.02,0); tone(480,0.08,"square",0.02,0.08); break;
    case "dice_tick": tone(240 + rand(220),0.035,"triangle",0.01,0); break;
    case "dice_land": tone(180,0.06,"square",0.018,0); tone(110,0.1,"triangle",0.018,0.05); break;
    case "move": tone(260,0.06,"triangle",0.018,0); break;
    case "card": tone(392,0.08,"sine",0.02,0); tone(523,0.11,"sine",0.02,0.08); break;
    case "open_modal": tone(460,0.05,"sine",0.014,0); break;
    case "close_modal": tone(320,0.05,"sine",0.012,0); break;
    case "timeout": tone(210,0.08,"square",0.015,0); break;
    case "turn_end": tone(280,0.06,"triangle",0.013,0); tone(360,0.08,"triangle",0.013,0.06); break;
    case "money": tone(520,0.09,"triangle",0.02,0); tone(659,0.12,"triangle",0.02,0.08); break;
    case "pay": tone(260,0.12,"sawtooth",0.018,0); break;
    case "buy": tone(330,0.07,"square",0.018,0); tone(440,0.1,"square",0.018,0.07); break;
    case "build": tone(294,0.07,"triangle",0.018,0); tone(392,0.07,"triangle",0.018,0.08); tone(523,0.12,"triangle",0.018,0.16); break;
    case "bankrupt": tone(260,0.12,"sawtooth",0.02,0); tone(196,0.2,"sawtooth",0.02,0.12); break;
    default: break;
  }
}

function stopTurnTimer(){
  if(game.timerHandle){ clearInterval(game.timerHandle); game.timerHandle = null; }
  game.turnDeadlineAt = null;
  debugTrace("turn_timer_stop");
}
function renderTimer(){
  const p=cp();
  if(!p||game.over){ ui.turnTimer.textContent="剩余时间：--"; return; }
  if(!p.is_human){ ui.turnTimer.textContent="当前为AI回合"; return; }
  let sec = Number(game.timerSec || 0);
  if(window.__mp_mode_online && !window.__mp_is_host && game.turnDeadlineAt){
    sec = Math.max(0, Math.ceil((Number(game.turnDeadlineAt) - Date.now())/1000));
  }
  if(sec !== lastTimerSoundSec){
    if(window.__mp_mode_online && !window.__mp_is_host && sec > 0 && sec <= 5) playSfx("dice_tick");
    lastTimerSoundSec = sec;
  }
  ui.turnTimer.textContent=`剩余时间：${Math.max(0, sec)}s`;
}
function stopMatchTimer(){ if(game.matchTimerHandle){ clearInterval(game.matchTimerHandle); game.matchTimerHandle=null; } }
function matchLeftSec(){ if(!game.matchEndAt) return null; return Math.max(0, Math.ceil((game.matchEndAt - Date.now())/1000)); }
function checkTimedWin(){
  const winType = game.rule?.win_condition?.type;
  if(winType!=="time_limit"||!game.matchEndAt||game.over) return false;
  if(Date.now() < game.matchEndAt) return false;
  game.over = true;
  game.phase = "game_over";
  stopTurnTimer();
  stopMatchTimer();
  hint("计时结束，进入结算");
  showGameSummary().catch(()=>{});
  return true;
}
function startMatchTimer(){
  stopMatchTimer();
  if(game.rule?.win_condition?.type!=="time_limit") return;
  const mins = Number(game.rule?.win_condition?.time_limit_min || 30);
  game.matchEndAt = Date.now() + mins * 60 * 1000;
  game.matchTimerHandle = setInterval(()=>{
    if(checkTimedWin()) return;
    render();
  },1000);
}
async function triggerTurnTimeout(){
  const p = cp();
  if(!p || game.over) return;
  if(typeof window.broadcastUiEvent === "function") window.broadcastUiEvent("turn_timeout", { playerId: p.id });
  playSfx("timeout");
  if(game.phase==="await_roll"){
    await onRoll().catch(console.error);
    if(!game.over && cp()?.id===p.id && cp()?.is_human && ["await_buy","await_build","await_end","await_roll"].includes(game.phase)){
      ensureTurnTimer();
    }
    return;
  }
  if(game.phase==="await_buy"||game.phase==="await_build"){
    game.pending = null;
    game.phase = "await_end";
    render();
    await endTurn(false).catch(console.error);
    return;
  }
  if(game.phase!=="await_end"){
    game.phase = "await_end";
    render();
  }
  await endTurn(false).catch(console.error);
}
function startTurnTimer(){
  stopTurnTimer();
  game.timerSec=Number(game.rule?.turn_timeout_sec||30);
  game.turnDeadlineAt = Date.now() + game.timerSec * 1000;
  debugTrace("turn_timer_start", { timeoutSec: Number(game.timerSec || 0) });
  renderTimer();
  if(!cp()?.is_human || game.over) return;
  game.timerHandle=setInterval(()=>{
    if(game.over || !cp()?.is_human){ stopTurnTimer(); return; }
    game.timerSec=Math.max(0, Math.ceil((Number(game.turnDeadlineAt||Date.now()) - Date.now()) / 1000));
    if(game.timerSec<=5&&game.timerSec>0) playSfx("dice_tick");
    renderTimer();
    if(game.timerSec>0) return;
    stopTurnTimer();
    debugTrace("turn_timer_reach_zero");
    triggerTurnTimeout().catch(console.error);
  },200);
}
function ensureTurnTimer(){
  if(game.over) return;
  const p = cp();
  if(!p || !p.is_human) return;
  if(game.timerHandle) return;
  if(!["await_roll","await_buy","await_build","await_end"].includes(game.phase)) return;
  startTurnTimer();
}

function grantTurnExtraSeconds(sec, reason = ""){
  const add = Math.max(0, Number(sec || 0));
  if(add <= 0) return;
  if(cp()?.is_human){
    if(!Number.isFinite(Number(game.turnDeadlineAt)) || Number(game.turnDeadlineAt) <= 0){
      game.turnDeadlineAt = Date.now() + Number(game.timerSec || game.rule?.turn_timeout_sec || 30) * 1000;
    }
    game.turnDeadlineAt += add * 1000;
    game.timerSec = Math.max(0, Math.ceil((Number(game.turnDeadlineAt) - Date.now()) / 1000));
    if(reason) pushLog(`${cp().name} 获得额外 ${add}s：${reason}`, "system");
    renderTimer();
  }
}

function renderControls(){ const human=isLocalHumanPlayer(cp()); ui.rollBtn.disabled = !(game.phase==="await_roll") || game.busy || game.over || !human; ui.endTurnBtn.disabled = !(["await_end","await_buy","await_build"].includes(game.phase)) || game.busy || game.over || !human; }

function modal(html,{closable=true,center=false,meta=null}={}){
  const run = () => new Promise((resolve)=>{
    ui.modalBody.innerHTML=html;
    // Reset modal metadata on every open to avoid leaking previous modal state.
    ui.modalBody.dataset.modalKind = "";
    ui.modalBody.dataset.stationTileId = "";
    ui.modalBody.dataset.autoCloseOnAction = "0";
    ui.modalBody.dataset.cardDoneEventId = "";
    ui.modalBody.dataset.cardViewerOnly = "0";
    if(meta && typeof meta === "object"){
      if(Object.prototype.hasOwnProperty.call(meta, "modalKind")) ui.modalBody.dataset.modalKind = String(meta.modalKind || "");
      if(Object.prototype.hasOwnProperty.call(meta, "stationTileId")) ui.modalBody.dataset.stationTileId = String(meta.stationTileId || "");
      if(Object.prototype.hasOwnProperty.call(meta, "autoCloseOnAction")) ui.modalBody.dataset.autoCloseOnAction = String(meta.autoCloseOnAction || "0");
      if(Object.prototype.hasOwnProperty.call(meta, "cardDoneEventId")) ui.modalBody.dataset.cardDoneEventId = String(meta.cardDoneEventId || "");
      if(Object.prototype.hasOwnProperty.call(meta, "cardViewerOnly")) ui.modalBody.dataset.cardViewerOnly = String(meta.cardViewerOnly || "0");
    }
    const forceCenter = !!center || window.matchMedia?.("(max-width: 1200px)")?.matches;
    ui.modalOverlay.classList.toggle("centered", !!forceCenter);
    ui.modalOverlay.classList.remove("hidden");
    debugTrace("modal_open", { closable: !!closable, centered: !!center });
    playSfx("open_modal");
    ui.modalClose.classList.toggle("hidden",!closable);
    ui.modalClose.onclick=null;
    ui.modalOverlay.onclick=null;
    const done=()=>{
      playSfx("close_modal");
      ui.modalOverlay.classList.add("hidden");
      ui.modalOverlay.classList.remove("centered");
      ui.modalBody.innerHTML="";
      ui.modalClose.onclick=null;
      ui.modalOverlay.onclick=null;
      ui.modalOverlay._closeModal = null;
      debugTrace("modal_close");
      resolve(true);
    };
    ui.modalOverlay._closeModal = done;
    if(closable){
      ui.modalClose.onclick=done;
      ui.modalOverlay.onclick=(e)=>{ if(e.target===ui.modalOverlay) done(); };
    }
  });
  const p = modalChain.then(run, run);
  modalChain = p.then(()=>{},()=>{});
  return p;
}
function waitForModalElement(id, timeoutMs=8000){
  return new Promise((resolve)=>{
    const start = Date.now();
    const timer = setInterval(()=>{
      const el = document.getElementById(id);
      const showing = !ui.modalOverlay.classList.contains("hidden");
      if(el && showing){
        clearInterval(timer);
        resolve(el);
        return;
      }
      if(Date.now() - start > timeoutMs){
        clearInterval(timer);
        resolve(null);
      }
    }, 40);
  });
}

function enqueueMoneyNotice(player, amount, reason = "") {
  if (!player?.is_human || !amount) return;
  if (window.__mp_mode_online && !isLocalHumanPlayer(player)) return;
  moneyNoticeQueue.push({ player, amount, reason });
  if (moneyNoticePaused) return;
  runMoneyNoticeQueue().catch(console.error);
}

function dispatchMoneyNotice(player, amount, reason = "") {
  if (!player?.is_human || !amount) return;
  enqueueMoneyNotice(player, amount, reason);
  if (window.__mp_mode_online && typeof window.broadcastUiEvent === "function") {
    window.broadcastUiEvent("money_notice", {
      playerId: player.id,
      amount: Number(amount || 0),
      reason: String(reason || "")
    });
  }
}

async function runMoneyNoticeQueue() {
  if (moneyNoticeActive || moneyNoticePaused || !moneyNoticeQueue.length) return;
  moneyNoticeActive = true;
  try {
    while (moneyNoticeQueue.length) {
      if (moneyNoticePaused) break;
      while (!ui.modalOverlay.classList.contains("hidden")) {
        await sleep(120);
      }
      const n = moneyNoticeQueue.shift();
      await showMoneyNotice(n.player, n.amount, n.reason);
    }
  } finally {
    moneyNoticeActive = false;
  }
}

function showMoneyNotice(player, amount, reason = "") {
  const isIncome = amount > 0;
  const actionText = isIncome ? "收入" : "支付";
  const title = isIncome ? "获得费用" : "支付费用";
  playSfx(isIncome ? "money" : "pay");
  const html = `
    <div class="modal-inner">
      <div class="station-sheet-head">
        <div class="cn">${title}</div>
        <div class="en">${player.name}</div>
      </div>
      <div class="station-sheet-body" style="padding:12px;">
        <div class="summary-item"><b>金额：</b>${money(amount)}</div>
        <div class="summary-item"><b>原因：</b>${reason || "常规结算"}</div>
      </div>
      <div class="station-close-wrap">
        <button id="moneyNoticeBtn" class="station-close-btn">${actionText}（10s）</button>
      </div>
    </div>
  `;
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if(settled) return;
      settled = true;
      resolve(true);
    };
    modal(html,{closable:false, meta:{ modalKind:"money", autoCloseOnAction:"0" }}).then(finish).catch(finish);
    setTimeout(()=>{
      let left = 10;
      const btn = document.getElementById("moneyNoticeBtn");
      const close = () => {
        clearInterval(timer);
        playSfx(isIncome ? "money" : "pay");
        ui.modalOverlay._closeModal?.();
      };
      if (btn) {
        btn.textContent = `${actionText}（${left}s）`;
        btn.addEventListener("click", close, { once: true });
      }
      const timer = setInterval(() => {
        left -= 1;
        if (btn) btn.textContent = `${actionText}（${Math.max(left, 0)}s）`;
        if (left <= 0) close();
      }, 1000);
    },0);
  });
}

function owner(tile){ return tile.owner_id ? game.players.find((p)=>p.id===tile.owner_id) : null; }
function isProp(tile){ return tile.type==="property" && !!tile.property; }
function mortgageValue(tile){ return tile.property?.mortgage_value ?? Math.round((tile.property?.price||0)/2); }
function redeemCost(tile){ return Math.round(mortgageValue(tile)*1.1); }
function rent(tile){ if(tile.mortgaged) return 0; const lv=tile.building_level||0; if(lv<=0) return tile.property.base_rent; return tile.property.upgrade_levels.find((u)=>u.level===lv)?.rent || tile.property.base_rent; }
function aiPersonality(player){
  if(!player) return { risk: 1, pace: 1 };
  if(!player._aiMeta){
    player._aiMeta = {
      risk: 0.9 + Math.random() * 0.35,   // >1 更激进
      pace: 0.9 + Math.random() * 0.45    // >1 更慢
    };
  }
  return player._aiMeta;
}
function aiThreatPressure(player){
  const others = alive().filter((x)=>x.id!==player.id);
  let highRent = 0;
  for(const op of others){
    for(const id of op.properties || []){
      const t = tById(id);
      if(!t || !isProp(t) || t.mortgaged) continue;
      highRent = Math.max(highRent, rent(t));
    }
  }
  return Math.min(3600, highRent * 2.2 + game.round * 35);
}
function aiCashReserve(player){
  const persona = aiPersonality(player);
  const base = 450 + game.round * 70;
  const risk = Math.max(0, 2 - player.properties.size) * 220;
  const threat = aiThreatPressure(player) * 0.45;
  return Math.round((base + risk + threat) * (1.1 - (persona.risk - 1) * 0.35));
}
function tileStrategicValue(player,tile){
  if(!tile || !isProp(tile)) return 0;
  const base = tile.property.base_rent || 0;
  const best = (tile.property.upgrade_levels || []).slice(-1)[0]?.rent || base;
  const group = tile.property.group;
  const ownGroup = group ? [...player.properties].map((id)=>tById(id)).filter((t)=>t?.property?.group===group).length : 0;
  const groupBonus = ownGroup * 120;
  return base * 4 + best * 1.8 + groupBonus + (tile.property.mortgage_value || 0) * 0.2;
}
function aiShouldBuyTile(player,tile,cost){
  if(!tile || !isProp(tile)) return false;
  const persona = aiPersonality(player);
  const reserve = aiCashReserve(player);
  const after = player.cash - cost;
  if(after < reserve) return false;
  const value = tileStrategicValue(player,tile);
  const ratio = value / Math.max(cost,1);
  const group = tile.property.group;
  const sameGroupOwned = group ? [...player.properties].map((id)=>tById(id)).filter((t)=>t?.property?.group===group).length : 0;
  const groupTotal = group ? game.tiles.filter((t)=>t?.property?.group===group).length : 0;
  const completeSetSoon = groupTotal > 0 && (sameGroupOwned + 1) >= groupTotal;
  let threshold = 1.16 / persona.risk;
  if(completeSetSoon) threshold -= 0.2;
  if(game.round <= 3) threshold += 0.06;
  if(after > reserve + 2200) threshold -= 0.08;
  if(ratio < threshold) return false;
  // 模拟真人偶尔保守，不是每次都机械最优
  if(ratio < threshold + 0.08 && Math.random() < 0.18) return false;
  return true;
}
function aiShouldBuildTile(player,tile,next){
  if(!tile || !next) return false;
  const persona = aiPersonality(player);
  const reserve = aiCashReserve(player);
  const after = player.cash - next.cost;
  if(after < reserve) return false;
  const inc = (next.rent || 0) - rent(tile);
  const paybackTurns = next.cost / Math.max(inc, 1);
  let limit = 8.4 / persona.risk;
  if(after > reserve + 3200) limit += 1.6;
  if(game.round <= 4) limit -= 0.6;
  if(paybackTurns > limit) return false;
  if(inc < Math.max(90, next.cost * 0.14) && after < reserve + 2800) return false;
  if(Math.random() < 0.14 && after < reserve + 2200) return false;
  return true;
}
function assign(tile,player,clearBuildings=true){ const old=owner(tile); if(old&&old.id!==player.id) old.properties.delete(tile.id); tile.owner_id=player.id; tile.mortgaged=false; if(clearBuildings) tile.building_level=0; player.properties.add(tile.id); }
function clearProp(tile){ const old=owner(tile); if(old) old.properties.delete(tile.id); tile.owner_id=null; tile.building_level=0; tile.mortgaged=false; }
function addMoney(p,amt,reason=""){ p.cash+=amt; pushLog(`${p.name} ${amt>=0?"+":""}${money(amt)}${reason?`（${reason}）`:""}`, amt>=0?"money":"pay"); playSfx(amt>=0?"money":"pay"); dispatchMoneyNotice(p, amt, reason); if(p.cash<0) bankrupt(p); }
function pay(from,to,amt,reason=""){ if(amt<=0) return; from.cash-=amt; to.cash+=amt; playSfx("pay"); pushLog(`${from.name} 向 ${to.name} 支付 ${money(amt)}${reason?`（${reason}）`:""}`,"pay"); dispatchMoneyNotice(from, -amt, reason || `支付给${to.name}`); dispatchMoneyNotice(to, amt, reason || `来自${from.name}`); if(from.cash<0) bankrupt(from); }
function showBankruptAnim(name){ playSfx("bankrupt"); const el=document.createElement("div"); el.className="bankrupt-pop"; el.textContent=`${name} 破产出局`; document.body.appendChild(el); setTimeout(()=>el.remove(),1300); }
function calcPlayerScore(p){ let assetValue=0; for(const id of p.properties){ const t=tById(id); if(!t||!t.property) continue; const lv=t.building_level||0; const build=(t.property.upgrade_levels||[]).slice(0,lv).reduce((a,b)=>a+(b.cost||0),0); assetValue += (t.mortgaged?mortgageValue(t):(t.property.price||0)) + build; } return {assetValue,total:p.cash+assetValue}; }
function rescueMortgageCandidates(player){
  return [...(player.properties||[])].map((id)=>tById(id)).filter((t)=>t&&isProp(t)&&!t.mortgaged&&(t.building_level||0)===0);
}
function canRescueByMortgage(player){
  if(!player || player.cash >= 0) return false;
  const need = -player.cash;
  const total = rescueMortgageCandidates(player).reduce((a,t)=>a + mortgageValue(t), 0);
  return total >= need;
}
function applyMortgageForPlayer(player, tile){
  if(!player||!tile||tile.mortgaged||(tile.building_level||0)>0||owner(tile)?.id!==player.id) return false;
  tile.mortgaged = true;
  const value = mortgageValue(tile);
  player.cash += value;
  pushLog(`${player.name} 抵押 ${tZh(tile)}，获得 ${money(value)}`, "money");
  dispatchMoneyNotice(player, value, `抵押${tZh(tile)}`);
  return true;
}
function remoteRescuePayload(player){
  const options = rescueMortgageCandidates(player);
  return {
    playerId: player.id,
    playerName: player.name,
    cash: Number(player.cash || 0),
    need: Math.max(0, Number(-(player.cash || 0))),
    options: options.map((t)=>({
      tileId: t.id,
      tileName: tZh(t),
      value: Number(mortgageValue(t) || 0)
    }))
  };
}
function startRemoteMortgageRescue(player){
  if(!window.__mp_mode_online || !window.__mp_is_host) return false;
  if(!player?.is_human || isLocalHumanPlayer(player)) return false;
  const payload = remoteRescuePayload(player);
  if(!payload.options.length) return false;
  player._rescueing = true;
  game.remoteRescue = {
    playerId: player.id,
    clientId: player.client_id
  };
  setBusy(true);
  pushLog(`${player.name} 现金不足，正在选择是否抵押资产`, "warn");
  if(typeof window.broadcastUiEvent === "function"){
    window.broadcastUiEvent("mortgage_rescue_prompt", payload);
  }
  return true;
}
async function remoteMortgageRescuePanel(payload){
  const target = game.players.find((x)=>x.id===payload?.playerId);
  if(!target || !isLocalHumanPlayer(target)) return;
  const options = Array.isArray(payload?.options) ? payload.options : [];
  const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">破产保护</div><div class="en">Mortgage Rescue</div></div><div class="station-sheet-body" style="padding:12px; display:grid; gap:8px;"><div class="summary-item"><b>当前现金：</b>${money(payload?.cash || 0)}（缺口 ${money(payload?.need || 0)}）</div><div class="summary-item">请选择要抵押的资产，或放弃抵押直接出局。</div><div class="choice-list">${options.map((t)=>`<button class="choice-btn" data-rescue-tile="${t.tileId}">${t.tileName} ｜ 抵押价值 ${money(t.value || 0)}</button>`).join("")}</div></div><div class="station-close-wrap"><button id="rescueGiveUpBtn" class="station-close-btn">放弃抵押，直接出局</button></div></div>`;
  const pm = modal(html, { closable:false });
  setTimeout(()=>{
    document.querySelectorAll("[data-rescue-tile]").forEach((el)=>{
      el.addEventListener("click", ()=>{
        const tileId = String(el.getAttribute("data-rescue-tile") || "");
        window.sendOnlineAction?.("rescue_mortgage", { decision:"mortgage", tileId }, { force:true });
        if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click();
      }, { once:true });
    });
    document.getElementById("rescueGiveUpBtn")?.addEventListener("click", ()=>{
      window.sendOnlineAction?.("rescue_mortgage", { decision:"giveup" }, { force:true });
      if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click();
    }, { once:true });
  }, 0);
  await pm.catch(()=>{});
}
async function mortgageRescuePanel(player){
  if(!player || player.cash >= 0) return true;
  if(!player.is_human || !isLocalHumanPlayer(player)) return false;
  while(player.cash < 0){
    const options = rescueMortgageCandidates(player);
    if(!options.length) return false;
    const need = -player.cash;
    const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">破产保护</div><div class="en">Mortgage Rescue</div></div><div class="station-sheet-body" style="padding:12px; display:grid; gap:8px;"><div class="summary-item"><b>当前现金：</b>${money(player.cash)}（缺口 ${money(need)}）</div><div class="summary-item">你可以抵押资产补足缺口，或放弃抵押直接出局。</div><div class="choice-list">${options.map((t,i)=>`<button class="choice-btn" data-rescue="${i}">${tZh(t)} ｜ 抵押价值 ${money(mortgageValue(t))}</button>`).join("")}</div></div><div class="station-close-wrap"><button id="rescueGiveUpBtn" class="station-close-btn">放弃抵押，直接出局</button></div></div>`;
    const selected = await new Promise((resolve)=>{
      const p = modal(html, { closable:false });
      setTimeout(()=>{
        document.querySelectorAll("[data-rescue]").forEach((el)=>{
          el.addEventListener("click", ()=>{
            const idx = Number(el.getAttribute("data-rescue"));
            resolve(options[idx] || null);
            if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click();
          }, { once:true });
        });
        document.getElementById("rescueGiveUpBtn")?.addEventListener("click", ()=>{
          resolve(null);
          if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click();
        }, { once:true });
      }, 0);
      p.catch(()=>resolve(null));
    });
    if(!selected) return false;
    applyMortgageForPlayer(player, selected);
    render();
  }
  return true;
}
function finalizeBankrupt(player){
  if(!player.active) return;
  player.active=false;
  [...player.properties].forEach((id)=>{ const t=tById(id); if(t) clearProp(t); });
  player.properties.clear();
  player.hand=[];
  pushLog(`${player.name} 破产出局`,`warn`);
  showBankruptAnim(player.name);
  const wasCurrent = cp()?.id === player.id;
  const ended = checkOver();
  if(!ended && wasCurrent){
    game.pending = null;
    game.phase = "await_end";
    setTimeout(()=>endTurn(false).catch(console.error), 60);
  }
}
function handleRemoteRescueAction(fromClientId, payload={}){
  if(!window.__mp_mode_online || !window.__mp_is_host) return;
  const rr = game.remoteRescue;
  if(!rr) return;
  const player = game.players.find((p)=>p.id===rr.playerId);
  if(!player || !player.active){
    game.remoteRescue = null;
    return;
  }
  const from = String(fromClientId || "");
  const expect = String(rr.clientId || player.client_id || "");
  if(!from || !expect || from !== expect) return;
  const decision = String(payload?.decision || "");
  if(decision === "mortgage"){
    const tile = tById(String(payload?.tileId || ""));
    if(!applyMortgageForPlayer(player, tile)) return;
    if(player.cash < 0 && canRescueByMortgage(player)){
      const nextPayload = remoteRescuePayload(player);
      if(nextPayload.options.length && typeof window.broadcastUiEvent === "function"){
        window.broadcastUiEvent("mortgage_rescue_prompt", nextPayload);
      }
      render();
      return;
    }
    game.remoteRescue = null;
    player._rescueing = false;
    setBusy(false);
    if(player.cash >= 0){
      pushLog(`${player.name} 通过抵押避免了破产`, "system");
      render();
      ensureTurnTimer();
      return;
    }
    finalizeBankrupt(player);
    return;
  }
  if(decision === "giveup"){
    game.remoteRescue = null;
    player._rescueing = false;
    setBusy(false);
    finalizeBankrupt(player);
  }
}
async function loadOnlineRoomSettings(code){
  try{
    const res = await fetch(`/api/lobby/rooms/${code}`);
    const data = await res.json().catch(()=>({}));
    const s = data?.room?.settings || {};
    return {
      win_mode: "timer",
      time_limit_min: 30,
      starting_cash: Number(s.starting_cash || 2000),
      pass_start_reward: Number(s.pass_start_reward || 2000),
      turn_timeout_sec: Number(s.turn_timeout_sec || 30)
    };
  }catch(_){
    return {
      win_mode: "timer",
      time_limit_min: 30,
      starting_cash: 2000,
      pass_start_reward: 2000,
      turn_timeout_sec: 30
    };
  }
}
async function openRematchSettingsDialog(code){
  const s = await loadOnlineRoomSettings(code);
  const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">再开一局设置</div><div class="en">Rematch Settings</div></div><div class="station-sheet-body" style="padding:12px; display:grid; gap:10px;"><label class="summary-item">判赢方式<select id="rsWinMode"><option value="eliminate" ${s.win_mode==="eliminate"?"selected":""}>淘汰制</option><option value="timer" ${s.win_mode==="timer"?"selected":""}>计时制</option></select></label><label class="summary-item">计时分钟<input id="rsMinutes" type="number" min="3" max="180" value="${s.time_limit_min}" /></label><label class="summary-item">初始金额<input id="rsCash" type="number" min="0" step="100" value="${s.starting_cash}" /></label><label class="summary-item">过起点奖励<input id="rsPass" type="number" min="0" step="100" value="${s.pass_start_reward}" /></label><label class="summary-item">回合秒数<input id="rsTurn" type="number" min="10" max="180" value="${s.turn_timeout_sec}" /></label></div><div class="station-close-wrap"><button id="rsCancel" class="station-close-btn" style="margin-bottom:8px;">取消</button><button id="rsApply" class="station-close-btn">应用并再开一局</button></div></div>`;
  const pm = modal(html,{closable:true});
  return await new Promise((resolve)=>{
    let settled = false;
    const done=(v)=>{
      if(settled) return;
      settled = true;
      if(!ui.modalOverlay.classList.contains("hidden")) ui.modalOverlay._closeModal?.();
      resolve(v);
    };
    (async ()=>{
      const mode = await waitForModalElement("rsWinMode");
      const mins = await waitForModalElement("rsMinutes");
      const cancelBtn = await waitForModalElement("rsCancel");
      const applyBtn = await waitForModalElement("rsApply");
      if(!mode || !mins || !cancelBtn || !applyBtn){ done(null); return; }
      const sync = ()=>{ const timer = mode.value === "timer"; mins.disabled = !timer; mins.readOnly = !timer; mins.style.opacity = timer ? "1" : ".6"; };
      mode.addEventListener("change", sync);
      sync();
      cancelBtn.addEventListener("click", ()=>done(null), { once:true });
      applyBtn.addEventListener("click", ()=>{
        done({
          win_mode: mode.value === "timer" ? "timer" : "eliminate",
          time_limit_min: Number(document.getElementById("rsMinutes")?.value || 30),
          starting_cash: Number(document.getElementById("rsCash")?.value || 2000),
          pass_start_reward: Number(document.getElementById("rsPass")?.value || 2000),
          turn_timeout_sec: Number(document.getElementById("rsTurn")?.value || 30)
        });
      }, { once:true });
    })().catch(()=>done(null));
    pm.then(()=>done(null)).catch(()=>done(null));
  });
}
async function showGameSummary(opts={}){
  const externalRank = Array.isArray(opts.externalRank) ? opts.externalRank : null;
  const rank = externalRank
    ? externalRank.map((x)=>({
        p: { name: String(x.name||"玩家"), is_human: !x.isAI, cash: Number(x.cash||0), active: !!x.active },
        assetValue: Number(x.assetValue||0),
        total: Number(x.total||0)
      }))
    : [...game.players].map((p)=>({p,...calcPlayerScore(p)})).sort((a,b)=>b.total-a.total);
  const isOnline = !!window.__mp_mode_online;
  const isHostOnline = isOnline && !!window.__mp_is_host;
  const canSingleRestart = !isOnline && !externalRank;
  game.summaryShown = true;
  if(isOnline && isHostOnline && !opts.skipBroadcast && typeof window.broadcastUiEvent === "function"){
    window.broadcastUiEvent("game_summary", {
      rank: rank.map((r)=>({
        name: r.p.name,
        isAI: !r.p.is_human,
        cash: Number(r.p.cash || 0),
        assetValue: Number(r.assetValue || 0),
        total: Number(r.total || 0),
        active: !!r.p.active
      }))
    });
  }
  const html=`<div class="modal-inner"><div class="station-sheet-head"><div class="cn">游戏结算</div><div class="en">Match Summary</div></div><div class="summary-list">${rank.map((r,i)=>`<div class="summary-item"><div><b>#${i+1} ${r.p.name}</b> ${r.p.is_human?"":"（AI）"}</div><div>现金 ${money(r.p.cash)} ｜ 资产估值 ${money(r.assetValue)} ｜ 总分 ${money(r.total)}</div><div>状态：${r.p.active?"存活":"破产"}</div></div>`).join("")}</div><div class="station-close-wrap">${isHostOnline?'<button id="summaryRematch" class="station-close-btn" style="margin-bottom:8px;">再开一局（先改设置）</button>':""}${canSingleRestart?'<button id="summarySingleRestart" class="station-close-btn" style="margin-bottom:8px;">再来一局（可改设置）</button>':""}<button id="summaryClose" class="station-close-btn">关闭</button></div></div>`;
  const pm=modal(html,{closable:true});
  setTimeout(()=>{
    document.getElementById("summaryClose")?.addEventListener("click",()=>ui.modalClose.click(), { once:true });
    document.getElementById("summarySingleRestart")?.addEventListener("click", ()=>{
      ui.modalClose.click();
      stopTurnTimer();
      stopMatchTimer();
      game.over = false;
      game.phase = "idle";
      applyRuleToSetup();
      ui.gameRoot.classList.add("hidden");
      ui.setupPanel.classList.remove("hidden");
      updateShellMode();
      ui.startBtn?.focus();
    }, { once:true });
    document.getElementById("summaryRematch")?.addEventListener("click", async ()=>{
      const code = String(window.__mp_room_code || "");
      if(!code) return;
      const btn = document.getElementById("summaryRematch");
      if(btn){ btn.disabled = true; btn.textContent = "处理中..."; }
      try{
        if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click();
        await sleep(80);
        const next = await openRematchSettingsDialog(code);
        if(!next){
          if(btn){ btn.disabled = false; btn.textContent = "再开一局（先改设置）"; }
          return;
        }
        await fetch(`/api/lobby/rooms/${code}/settings`, {
          method:"POST",
          headers:{ "Content-Type":"application/json" },
          body: JSON.stringify({ settings: next })
        });
        localStorage.setItem("bj2_rematch_focus_settings", "1");
        localStorage.setItem("bj2_rematch_room_code", code);
        await fetch(`/api/lobby/rooms/${code}/rematch`, { method:"POST", headers:{ "Content-Type":"application/json" } });
      }catch(_){
        if(btn){ btn.disabled = false; btn.textContent = "再开一局（先改设置）"; }
      }
    }, { once:true });
  },0);
  await pm;
}
function bankrupt(player){
  if(!player?.active) return;
  if(player._rescueing) return;
  if(player.cash < 0 && canRescueByMortgage(player) && player.is_human && !player._rescueing){
    if(window.__mp_mode_online && window.__mp_is_host && !isLocalHumanPlayer(player)){
      if(startRemoteMortgageRescue(player)) return;
    }
    if(!isLocalHumanPlayer(player)) {
      finalizeBankrupt(player);
      return;
    }
    player._rescueing = true;
    setBusy(true);
    mortgageRescuePanel(player).then((ok)=>{
      player._rescueing = false;
      setBusy(false);
      if(ok && player.cash >= 0){
        pushLog(`${player.name} 通过抵押避免了破产`, "system");
        render();
        ensureTurnTimer();
        return;
      }
      finalizeBankrupt(player);
    }).catch(()=>{
      player._rescueing = false;
      setBusy(false);
      finalizeBankrupt(player);
    });
    return;
  }
  finalizeBankrupt(player);
}
function checkOver(){
  if(checkTimedWin()) return true;
  const list=alive();
  if(game.rule?.win_condition?.type==="time_limit") return false;
  if(list.length<=1){ game.over=true; game.phase="game_over"; stopTurnTimer(); stopMatchTimer(); hint(list.length?`游戏结束：${list[0].name} 获胜`:"游戏结束"); renderControls(); showGameSummary().catch(()=>{}); return true; }
  return false;
}
function nextAlive(from){ for(let i=1;i<=game.players.length;i+=1){ const x=(from+i)%game.players.length; if(game.players[x].active) return x; } return from; }

async function animateDice(cnt=2){
  game.diceAnimating = true;
  ui.diceBox.classList.remove("hidden");
  ui.dieA.classList.add("rolling");
  ui.dieB.classList.add("rolling");
  ui.dieA.classList.remove("land");
  ui.dieB.classList.remove("land");
  const frames = 18;
  for(let i=0;i<frames;i+=1){
    const a = rand(6)+1;
    const b = rand(6)+1;
    ui.dieA.textContent=diceFace(a);
    ui.dieB.textContent=cnt>1?diceFace(b):"-";
    ui.dieA.style.transform=`rotate(${rand(720)-360}deg) translateY(${rand(8)-4}px)`;
    ui.dieB.style.transform=`rotate(${rand(720)-360}deg) translateY(${rand(8)-4}px)`;
    playSfx("dice_tick");
    await sleep(32 + i * 6);
  }
  const vals=Array.from({length:cnt},()=>rand(6)+1);
  const sum=vals.reduce((a,b)=>a+b,0);
  game.lastRoll = { vals:[...vals], sum, cnt };
  ui.dieA.textContent=diceFace(vals[0]);
  ui.dieB.textContent=cnt>1?diceFace(vals[1]):"-";
  ui.dieA.style.transform="none";
  ui.dieB.style.transform="none";
  ui.dieA.classList.remove("rolling");
  ui.dieB.classList.remove("rolling");
  ui.dieA.classList.add("land");
  ui.dieB.classList.add("land");
  ui.diceSum.textContent=`点数：${vals.join("+")}=${sum}`;
  playSfx("dice");
  playSfx("dice_land");
  await sleep(180);
  game.diceAnimating = false;
  return {vals,sum};
}

function clampPct(v){ return Math.max(0, Math.min(100, Number(v)||0)); }
function tileTypeClass(tile){ return String(tile.type||"").toLowerCase(); }

function renderCalibrationOrder(){
  if(!DEBUG_MODE) return;
  const box = document.getElementById("calibOrderBox");
  if(!box || !game.tiles?.length) return;
  box.innerHTML = game.tiles.map((tile)=>{
    const active = tile.id===calibrationActiveTileId ? "active" : "";
    const idx = String(tile.index+1).padStart(2,"0");
    return `<button class="calib-order-item ${active}" data-calib-id="${tile.id}">#${idx} ${tZh(tile)} ｜ ${tile.id}</button>`;
  }).join("");
  box.querySelectorAll("[data-calib-id]").forEach((el)=>{
    el.addEventListener("click",()=>{
      const id = el.getAttribute("data-calib-id");
      calibrationActiveTileId = id;
      renderCalibrationOrder();
      ui.boardMap.querySelectorAll(".station-hotspot").forEach((n)=>n.classList.remove("active"));
      const target = ui.boardMap.querySelector(`[data-tile-id="${id}"]`);
      if(target) target.classList.add("active");
    });
  });
}

function attachCalibrationDrag(btn,tile){
  if(!DEBUG_MODE) return;
  btn.classList.add("calibrating");
  btn.classList.add(tileTypeClass(tile));
  btn.addEventListener("pointerdown",(ev)=>{
    ev.preventDefault();
    calibrationActiveTileId = tile.id;
    renderCalibrationOrder();
    ui.boardMap.querySelectorAll(".station-hotspot").forEach((n)=>n.classList.remove("active"));
    btn.classList.add("active");
    const move = (e)=>{
      const pt = containerPxToImagePct(e.clientX, e.clientY);
      const x = pt.x;
      const y = pt.y;
      customBoardPoints[tile.id] = { x:Number(x.toFixed(2)), y:Number(y.toFixed(2)) };
      saveCustomBoardPoints();
      const mapped = imagePctToContainerPct(customBoardPoints[tile.id]);
      btn.style.left = `${mapped.x}%`;
      btn.style.top = `${mapped.y}%`;
      renderTokens();
    };
    const up = ()=>{
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  });
}

function buildBoard(){
  ui.boardMap.innerHTML="";
  for(const tile of game.tiles){
    const p = imagePctToContainerPct(boardPoint(tile));
    const btn=document.createElement("button");
    btn.className="station-hotspot";
    btn.setAttribute("data-tile-id", tile.id);
    btn.setAttribute("data-tile-index", String(tile.index));
    btn.style.left=`${p.x}%`;
    btn.style.top=`${p.y}%`;
    btn.title=`${tZh(tile)} ${TYPE_LABEL[tile.type]||tile.type}`;
    if(DEBUG_MODE){
      const idx = String(tile.index+1).padStart(2,"0");
      btn.innerHTML = `<span class="calib-label"><b>#${idx} ${tZh(tile)}</b><span>${tile.id}</span></span>`;
    }
    btn.onclick=()=>{
      ensureAudio();
      if(DEBUG_MODE) return;
      if(tile.type==="chance"||tile.type==="fate"){ hint("机会/命运只能在回合触发，不支持点击查看"); return; }
      openStationModal(tile,false).catch(console.error);
    };
    attachCalibrationDrag(btn,tile);
    ui.boardMap.appendChild(btn);
  }
  renderCalibrationOrder();
}
function renderTokens(){
  const used = new Set();
  const slotOffsets = [
    {x:0,y:0},
    {x:11,y:0},
    {x:-11,y:0},
    {x:0,y:11},
    {x:0,y:-11},
    {x:8,y:8},
    {x:-8,y:8},
    {x:8,y:-8},
    {x:-8,y:-8}
  ];
  const groups = new Map();
  for(const p of game.players){
    if(!p.active) continue;
    const key = String(p.position);
    if(!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  for(const [pos,list] of groups.entries()){
    const tile = game.tiles[Number(pos)];
    const xy = imagePctToContainerPct(boardPoint(tile));
    const n = list.length;
    list.forEach((p,idx)=>{
      const slot = slotOffsets[idx] || { x: (idx % 3) * 8 - 8, y: Math.floor(idx / 3) * 8 - 8 };
      const dx = n===1 ? 0 : slot.x;
      const dy = n===1 ? 0 : slot.y;
      let token = tokenNodes.get(p.id);
      if(!token){
        token=document.createElement("div");
        token.className="token pawn";
        tokenNodes.set(p.id, token);
        ui.coordLayer.appendChild(token);
      }
      token.style.background=p.color;
      token.style.left=`calc(${xy.x.toFixed(3)}% + ${dx.toFixed(2)}px)`;
      token.style.top=`calc(${xy.y.toFixed(3)}% + ${dy.toFixed(2)}px)`;
      if(isAvatarUrl(p.avatar)){
        token.innerHTML = `<img src="${p.avatar}" alt="${p.name}" class="token-avatar" />`;
      } else {
        token.textContent = initialOf(p.name);
      }
      token.classList.toggle("active-turn", cp()?.id===p.id);
      used.add(p.id);

      let tag = tagNodes.get(p.id);
      if(!tag){
        tag=document.createElement("div");
        tag.className="coord-tag";
        tagNodes.set(p.id, tag);
        ui.coordLayer.appendChild(tag);
      }
      tag.style.left=`calc(${xy.x.toFixed(3)}% + ${dx.toFixed(2)}px)`;
      tag.style.top=`calc(${xy.y.toFixed(3)}% + ${(dy-22).toFixed(2)}px)`;
      tag.textContent=`${p.name} @ #${tile.index}`;
      used.add(`${p.id}-tag`);
    });
  }
  for(const [id,node] of tokenNodes.entries()){
    if(used.has(id)) continue;
    node.remove();
    tokenNodes.delete(id);
  }
  for(const [id,node] of tagNodes.entries()){
    if(used.has(`${id}-tag`)) continue;
    node.remove();
    tagNodes.delete(id);
  }
}

function upgradeLabel(level,name){
  if(level===5) return "1幢旅馆";
  if(level>=1&&level<=4) return `${level}幢房屋`;
  return (name&&/\?/.test(name)) ? "建筑升级" : (name || "建筑升级");
}
function buildingStats(tile){
  const lv = tile?.building_level || 0;
  if(lv >= 5) return { houses: 0, hotels: 1 };
  return { houses: Math.max(0, lv), hotels: 0 };
}
function stationSheet(tile,opts={}){
  const own=owner(tile);
  const canBuy=!!opts.canBuy,canBuild=!!opts.canBuild,canMortgage=!!opts.canMortgage,canRedeem=!!opts.canRedeem;
  const bs = buildingStats(tile);
  const badge=isProp(tile)
    ? `资产占有：${own?own.name:"无"} ｜ 房屋 ${bs.houses} ｜ 旅馆 ${bs.hotels} ｜ 状态：${tile.mortgaged?"已抵押":"正常"}`
    : `格子类型：${TYPE_LABEL[tile.type]||tile.type}`;
  const rentRows=isProp(tile)
    ? [{label:"基础租金",rent:tile.property.base_rent},...(tile.property.upgrade_levels||[]).map((u)=>({label:`${upgradeLabel(u.level,u.name)}（建造费${money(u.cost)}）`,rent:u.rent}))]
    : [];
  return `<div class="station-sheet"><div class="station-sheet-head"><div class="cn">${tZh(tile)}</div><div class="en">${tEn(tile)}</div><div class="sub">${TYPE_LABEL[tile.type]||tile.type}</div></div><div class="station-sheet-body">${isProp(tile)?`<div class="station-price"><div class="station-price-row"><span class="k">购买价格</span><span class="v">${money(tile.property.price)}</span></div><div class="station-price-row"><span class="k">抵押价值</span><span>${money(mortgageValue(tile))}</span></div><div class="station-price-row"><span class="k">赎回费用</span><span>${money(redeemCost(tile))}</span></div><div class="station-price-row"><span class="k">当前建筑</span><span>房屋 ${bs.houses} ｜ 旅馆 ${bs.hotels}</span></div></div><div class="station-rent"><div class="station-rent-title">过路费 / 建造费</div><div class="station-rent-list">${rentRows.map((r,i)=>`<div class="station-rent-item ${i===0?"base":""}"><span>${r.label}</span><span>${money(r.rent)}</span></div>`).join("")}</div></div>`:""}<div class="station-badge">${badge}</div><div class="station-actions">${canBuy?'<button id="actionBuy" class="action-btn action-buy">购买此站点</button>':''}${canBuild?'<button id="actionBuild" class="action-btn action-build">在此建造</button>':''}${canMortgage?`<button id="actionMortgage" data-tile-id="${tile.id}" class="action-btn action-mortgage">抵押资产</button>`:''}${canRedeem?`<button id="actionRedeem" data-tile-id="${tile.id}" class="action-btn action-redeem">赎回资产</button>`:''}</div><div class="station-close-wrap"><button id="stationCloseBtn" class="station-close-btn">关闭</button></div></div></div>`;
}

async function openStationModal(tile,fromLanding,opts={}){
  const p=cp();
  const isCurrentTile=p&&game.tiles[p.position]?.id===tile.id;
  const own=owner(tile);
  const autoCloseSec = fromLanding ? Number(opts.autoCloseSec||10) : 0;
  let canBuy=false,canBuild=false,canMortgage=false,canRedeem=false;
  if(isProp(tile)){
    const isLocalTurnPlayer = !!p?.is_human && isLocalHumanPlayer(p) && !game.over;
    const canActHere = isCurrentTile && isLocalTurnPlayer;
    if(canActHere&&!own&&game.phase==="await_buy"&&game.pending?.tileId===tile.id&&p.cash>=tile.property.price) canBuy=true;
    if(canActHere&&own?.id===p.id&&game.phase==="await_build"&&game.pending?.tileId===tile.id){
      const next=tile.property.upgrade_levels.find((u)=>u.level===(tile.building_level||0)+1);
      if(next&&p.cash>=next.cost&&!tile.mortgaged) canBuild=true;
    }
    if(isLocalTurnPlayer && own?.id===p.id&&!tile.mortgaged&&(tile.building_level||0)===0) canMortgage=true;
    if(isLocalTurnPlayer && own?.id===p.id&&tile.mortgaged&&p.cash>=redeemCost(tile)) canRedeem=true;
    if(opts.canBuy===true && canActHere) canBuy = true;
    if(opts.canBuild===true && canActHere) canBuild = true;
    if(opts.canMortgage===true && canActHere && own?.id===p?.id) canMortgage = true;
    if(opts.canRedeem===true && canActHere && own?.id===p?.id) canRedeem = true;
  }
  const centerOnMobile = !!fromLanding && ["tile_start","tile_police_room","tile_water_meter","tile_temp_parking"].includes(String(tile?.id||""));
  const pm=modal(stationSheet(tile,{canBuy,canBuild,canMortgage,canRedeem}),{
    closable:true,
    center:centerOnMobile,
    meta:{
      modalKind:"station",
      stationTileId:String(tile?.id || ""),
      autoCloseOnAction:(fromLanding && (canBuy || canBuild)) ? "1" : "0"
    }
  });
  (async ()=>{
    const closeBtn = await waitForModalElement("stationCloseBtn");
    const closeNow = ()=>{
      if(ui.modalOverlay.classList.contains("hidden")) return;
      if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
      else ui.modalClose.click();
    };
    if(closeBtn){
      closeBtn.addEventListener("click", closeNow, { once:true });
      closeBtn.addEventListener("pointerup",(e)=>{ e.preventDefault(); closeNow(); },{ once:true });
      closeBtn.addEventListener("touchend",(e)=>{ e.preventDefault(); closeNow(); },{ once:true, passive:false });
    }
    if(closeBtn && autoCloseSec>0){
      let left = autoCloseSec;
      closeBtn.textContent = `关闭（${left}s）`;
      const timer = setInterval(()=>{
        if(ui.modalOverlay.classList.contains("hidden")){ clearInterval(timer); return; }
        left -= 1;
        closeBtn.textContent = `关闭（${Math.max(left,0)}s）`;
        if(left<=0){ clearInterval(timer); closeNow(); }
      },1000);
    }
    const bindAction = (id, fn)=>{
      const btn = document.getElementById(id);
      if(!btn) return;
      let fired = false;
      const run = (e)=>{
        if(fired) return;
        fired = true;
        e?.preventDefault?.();
        try{ fn(); } finally { closeNow(); }
      };
      btn.addEventListener("click", run, { once:true });
      btn.addEventListener("touchend", run, { once:true, passive:false });
    };
    bindAction("actionBuy", buyPending);
    bindAction("actionBuild", buildPending);
    bindAction("actionMortgage", ()=>mortgageTile(tile.id,true));
    bindAction("actionRedeem", ()=>mortgageTile(tile.id,false));
  })().catch(console.error);
  await pm;
}

function cardText(card){ const m = CARD_TEXT[card.id]; return { title: m?.title || card.name || card.id, desc: m?.desc || card.desc || "", keep: m?.keep || false }; }
function sanitizeCardText(text){
  const s = String(text || "");
  // Remove leaked JSON fragments from bad source data extraction.
  const cleaned = s
    .replace(/[{[]\s*"op"\s*:\s*"[^]*$/g, "")
    .replace(/"op"\s*:\s*"[^"]+"[^]*$/g, "")
    .replace(/[_A-Z]{3,}\s*"?\s*,?\s*"reward_amount"[^]*$/g, "")
    .replace(/,\s*"effects"\s*:\s*\[[^]*$/g, "")
    .replace(/,\s*"post_effects"\s*:\s*\[[^]*$/g, "")
    .replace(/[?]\s*"(ROLL_AND_BRANCH|DUEL_WITH_RICHEST|ADD_TEMP_RULE|MONEY_CHANGE_BY_DICE)[^]*$/g, "")
    .replace(/[\uFFFD]+/g, "")
    .replace(/[^\S\r\n]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  const lines = cleaned
    .split(/\r?\n/)
    .map((x)=>x.trimEnd())
    .filter((line)=>!/"op"\s*:|reward_amount|post_effects|effects"\s*:|branches"\s*:|rule_key|duration_turns|move_winner_to_tile|condition"\s*:|dice"\s*:|target"\s*:|grant_pass_reward|force_transfer|clear_buildings/i.test(line))
    .filter((line)=>!/^[\s,:{}\[\]"'A-Z_0-9.-]{8,}$/.test(line));
  const out = lines.join("\n").trim();
  return out || "（无描述）";
}
function formatCardDescription(text){
  const s = sanitizeCardText(text || "");
  return s
    .replace(/\s*(Tips[:：])/gi, "\n\n$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
function escapeHtml(text){
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function cardTextHtml(text){
  return escapeHtml(text || "").replace(/\r?\n/g, "<br>");
}
function shouldKeepCard(card){
  const t = cardText(card);
  const txt=`${t.title} ${t.desc}`;
  const id = String(card?.id || "");
  const code = String(card?.code || "");
  if(id === "chance_07" || code === "BJ2-JH-07") return true;
  return t.keep || card.keep_in_hand===true || card.keep===true || /请保留|请保存|keep this card/i.test(txt);
}
function effectText(e){
  if(!e || typeof e!=="object") return "未知效果";
  if(e.op==="MONEY_CHANGE") return `现金变化 ${money(e.amount||0)}`;
  if(e.op==="MONEY_CHANGE_BY_DICE") return `掷骰结算：点数 x ${e.multiplier||0}`;
  if(e.op==="MOVE_TO_TILE") return `移动到 ${TILE_ZH[e.tile_id]||e.tile_id}`;
  if(e.op==="MOVE_STEPS") return `移动步数 ${e.steps||0}`;
  if(e.op==="SKIP_TURNS") return `暂停 ${e.turns||0} 回合`;
  if(e.op==="GAIN_PROPERTY"||e.op==="GAIN_PROPERTY_IF_UNOWNED") return `获得资产 ${TILE_ZH[e.tile_id]||e.tile_id}`;
  if(e.op==="REMOVE_PROPERTY") return "移除资产";
  if(e.op==="REVERSE_DIRECTION") return "方向反转";
  if(e.op==="DRAW_CARD") return `抽取 ${e.deck==="chance"?"机会":"命运"} 牌 ${e.count||1} 张`;
  if(e.op==="HALVE_CASH") return "现金减半";
  if(e.op==="ADD_BUILDING") return `获得免费建筑（${e.tile_id?(TILE_ZH[e.tile_id]||e.tile_id):"需选择目标"}）`;
  if(e.op==="ADD_TEMP_RULE") return `获得临时规则：${e.rule_key||"特殊效果"}（${e.duration_turns||1}回合）`;
  if(e.op==="EXTRA_ROLL_AND_MOVE") return `额外掷骰并移动（${e.dice||1}颗骰子）`;
  if(e.op==="ROLL_AND_BRANCH") return `掷骰分支判定（${e.dice||1}颗骰子）`;
  if(e.op==="DUEL_WITH_RICHEST") return "与现金最多玩家进行对决";
  if(e.op==="EXTERNAL_QUERY_MONEY") return "外部数据结算奖励";
  if(e.op==="SWAP_PROPERTY") return "置换一处地产";
  if(e.op==="OPTION_PAY_TO_GAIN_PROPERTY") return `可选择支付 ${money(e.amount||0)} 获得 ${TILE_ZH[e.tile_id]||e.tile_id}`;
  if(e.op==="OPTION_PAY_TO_GAIN_PROPERTY_BY_LAST_ROLL") return `按掷骰点数支付并获得资产（点数 x ${e.multiplier||0}）`;
  if(e.op==="GO_TO_PENALTY") return `移动到惩罚格 ${TILE_ZH[e.tile_id]||e.tile_id}`;
  return `未知效果类型：${e.op||"N/A"}`;
}
function branchConditionText(cond){
  if(!cond || cond.type==="else") return "其他情况";
  if(cond.type==="odd") return "奇数点";
  if(cond.type==="even") return "偶数点";
  if(cond.type==="eq") return `点数 = ${cond.value}`;
  if(cond.type==="in") return `点数 ∈ [${(cond.values||[]).join(", ")}]`;
  return "条件分支";
}
function describeEffects(effects,depth=0){
  const pad = "　".repeat(Math.max(0,depth));
  const out = [];
  for(const e of effects||[]){
    if(!e) continue;
    out.push(`${pad}• ${effectText(e)}`);
    if(e.op==="ROLL_AND_BRANCH" && Array.isArray(e.branches)){
      for(const b of e.branches){
        out.push(`${pad}　- 条件：${branchConditionText(b?.condition)}`);
        const sub = describeEffects(b?.effects||[], depth+2);
        out.push(...sub);
      }
    }
  }
  return out;
}
function cardNeedsDice(card){
  const check = (effects=[]) => effects.some((e)=>{
    if(["MONEY_CHANGE_BY_DICE","ROLL_AND_BRANCH","EXTRA_ROLL_AND_MOVE","DUEL_WITH_RICHEST"].includes(e.op)) return true;
    if(Array.isArray(e.branches)) return e.branches.some((b)=>check(b.effects||[]));
    return false;
  });
  return check(card.effects || []);
}

async function openCardModal(deck,card,triggerPlayer,opts={}){
  const title=deck==="chance"?"机会牌":"命运牌";
  const raw=cardText(card);
  const info={...raw,title:sanitizeCardText(raw.title),desc:formatCardDescription(raw.desc)};
  const keep=shouldKeepCard(card);
  const needRoll=cardNeedsDice(card);
  const effectLines=describeEffects(card.effects||[]);
  const doneEventId = String(opts.doneEventId || `${deck}:${card?.id||""}:${triggerPlayer?.id||""}:${Date.now()}`);
  if(opts.broadcast!==false && typeof window.broadcastUiEvent === "function"){
    window.broadcastUiEvent("card_reveal", {
      deck,
      card,
      triggerPlayer: { id: triggerPlayer?.id || "", name: triggerPlayer?.name || "未知玩家" },
      doneEventId
    });
  }
  const viewerOnly = !!opts.viewerOnly;
  const html=`<div class="modal-inner"><div class="station-sheet-head"><div class="cn">${title}</div><div class="en">${escapeHtml(card.code||"")}</div><div class="sub">触发玩家：${escapeHtml(triggerPlayer?.name||"未知玩家")}</div></div><div class="card-reveal flip" id="cardReveal"><div class="card-face"><div class="card-front">${deck==="chance"?"机会":"命运"}</div><div class="card-back"><h4>${escapeHtml(info.title)}</h4><p class="card-main-desc">${cardTextHtml(info.desc||"（无描述）")}</p><div class="card-effect-list"><div><b>完整效果：</b></div>${effectLines.length?effectLines.map((line)=>`<div>${escapeHtml(line)}</div>`).join(""):"<div>• 无效果</div>"}<div><b>${keep?"请保留此牌":"本牌不保留，结算后弃置"}</b></div></div></div></div></div><div class="station-close-wrap"><button id="cardCloseBtn" class="station-close-btn">${viewerOnly?"等待玩家操作":(needRoll?"摇骰结算":"关闭")}</button></div></div>`;
  const p=modal(html,{
    closable:true,
    meta:{
      modalKind:"card",
      cardDoneEventId:doneEventId,
      cardViewerOnly:viewerOnly ? "1" : "0"
    }
  });
  playSfx("card");
  setTimeout(()=>{
    requestAnimationFrame(()=>document.getElementById("cardReveal")?.classList.add("flip"));
    const btn=document.getElementById("cardCloseBtn");
    let left=10;
    const actionText=viewerOnly?"等待玩家结算":(needRoll?"摇骰结算":"关闭");
    const close=()=>{ if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click(); };
    if(btn){
      btn.textContent=`${actionText}（${left}s）`;
      btn.disabled = false;
      btn.addEventListener("click",close);
    }
    const timer=setInterval(()=>{
      if(ui.modalOverlay.classList.contains("hidden")){ clearInterval(timer); return; }
      left-=1;
      if(btn) btn.textContent=`${actionText}（${Math.max(left,0)}s）`;
      if(left<=0){ clearInterval(timer); close(); }
    },1000);
    setTimeout(close, 10500);
  },120);
  await p;
  if(!viewerOnly && opts.broadcastDone !== false && typeof window.broadcastUiEvent === "function"){
    window.broadcastUiEvent("card_reveal_done", { doneEventId });
  }
}

function draw(deck){ const d=game.decks[deck]; if(!d.length) return null; const c=d.shift(); d.push(c); return c; }
function evalBranch(cond,value){ if(!cond||cond.type==="else") return true; if(cond.type==="eq") return value===cond.value; if(cond.type==="odd") return value%2===1; if(cond.type==="even") return value%2===0; if(cond.type==="in") return (cond.values||[]).includes(value); return false; }
async function chooseTileFromList(player,tiles,title,desc){
  if(!tiles.length) return null;
  if(!player.is_human){
    const score = (t) => t.property?.upgrade_levels?.find((u)=>u.level===((t.building_level||0)+1))?.rent || t.property?.base_rent || 0;
    return [...tiles].sort((a,b)=>score(b)-score(a))[0];
  }
  const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">${title}</div><div class="en">Select Target</div></div><div class="choice-list">${desc?`<div class="mini-item">${desc}</div>`:""}${tiles.map((t,i)=>`<button class="choice-btn" data-choice="${i}">${tZh(t)} ｜ ${TYPE_LABEL[t.type]||t.type}</button>`).join("")}</div><div class="station-close-wrap"><button id="chooseCloseBtn" class="station-close-btn">取消</button></div></div>`;
  const pm = modal(html, { closable:true });
  return await new Promise((resolve)=>{
    let settled = false;
    const done=(v)=>{
      if(settled) return;
      settled = true;
      if(!ui.modalOverlay.classList.contains("hidden")){
        if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
        else ui.modalClose.click();
      }
      resolve(v);
    };
    setTimeout(()=>{
      document.querySelectorAll("[data-choice]").forEach((el)=>el.addEventListener("click",()=>done(tiles[Number(el.getAttribute("data-choice"))]||null), { once:true }));
      document.getElementById("chooseCloseBtn")?.addEventListener("click",()=>done(null), { once:true });
    },0);
    pm.then(()=>done(null)).catch(()=>done(null));
  });
}
async function chooseBuildTarget(player,reason){
  const options=[...player.properties].map((id)=>tById(id)).filter((t)=>t&&isProp(t)&&!t.mortgaged&&!!t.property?.upgrade_levels?.find((u)=>u.level===(t.building_level||0)+1));
  if(!options.length){ pushLog(`${player.name} 无可建造站点（${reason}）`,"warn"); hint(`${player.name} 当前没有可放置建筑的位置`); return null; }
  return chooseTileFromList(player, options, "请选择建筑落点", reason);
}
function consumeTempRule(player, key){
  const idx = (player.temp_rules || []).findIndex((r) => r.rule === key);
  if (idx < 0) return null;
  const [hit] = player.temp_rules.splice(idx, 1);
  return hit || null;
}
async function applySkipTurns(actor, turns, meta = {}){
  const t = Number(turns || 0);
  if(t <= 0) return;
  const reason = String(meta.reason || "");
  const tileId = String(meta.tile_id || "");
  const fromTileType = String(meta.tile_type || "");
  const eligibleTile = tileId === "tile_temp_parking" || tileId === "tile_police_room";
  const eligibleReason = /Police room|Skip turn|临时停车|警务室|罚停|暂停/i.test(reason);
  const eligibleByType = fromTileType === "penalty";
  const hasRapidFix = (actor.temp_rules || []).some((r) => r.rule === "penalty_immunity_once");
  if(hasRapidFix && (eligibleTile || eligibleReason || eligibleByType)){
    pushLog(`${actor.name} 使用“快速修整”进行免罚判定`,"card");
    const r = await animateDice(1);
    consumeTempRule(actor, "penalty_immunity_once");
    if((r.sum % 2) === 1){
      pushLog(`${actor.name} 摇出 ${r.sum}（奇数），免除本次罚停`,"system");
      return;
    }
    pushLog(`${actor.name} 摇出 ${r.sum}（偶数），未免除罚停`,"warn");
  }
  actor.skip_turns += t;
}
async function runEffects(actor,effects,ctx={}){ for(const e of effects||[]){ await runEffect(actor,e,ctx); if(game.over) break; } }
async function runDuelWithRichest(actor,e){
  const rival=[...alive()].filter((p)=>p.id!==actor.id).sort((a,b)=>b.cash-a.cash)[0];
  if(!rival) return;
  pushLog(`${actor.name} 向 ${rival.name} 发起比骰对决`,"dice");
  hint(`${actor.name} 与 ${rival.name} 比骰中...`);
  await sleep(260);
  const aRoll = await animateDice(1);
  pushLog(`${actor.name} 掷出 ${aRoll.sum}`,"dice");
  await sleep(320);
  const bRoll = await animateDice(1);
  pushLog(`${rival.name} 掷出 ${bRoll.sum}`,"dice");
  if(aRoll.sum===bRoll.sum){
    pushLog("对决平局，本次效果作废","warn");
    return;
  }
  const win=aRoll.sum>bRoll.sum?actor:rival;
  const lose=aRoll.sum>bRoll.sum?rival:actor;
  const amt=Math.min(e.reward_amount||0,lose.cash);
  pay(lose,win,amt,"比骰对决");
  pushLog(`对决胜者：${win.name}`,"system");
  if(e.move_winner_to_tile) await moveTo(win,e.move_winner_to_tile,false,false);
}
async function runEffect(actor,e,ctx={}){
  const canTransferByRule = (tile, opts={}) => {
    if(!tile || !isProp(tile)) return { ok:false, reason:"invalid_tile" };
    const old = owner(tile);
    if(opts.onlyUnowned && old) return { ok:false, reason:"owned" };
    if(old && old.id!==actor.id && !opts.forceTransfer) return { ok:false, reason:"need_transfer_permission" };
    return { ok:true, old };
  };
  const applyTransferByRule = (tile, opts={}) => {
    const c = canTransferByRule(tile, opts);
    if(!c.ok) return c;
    assign(tile, actor, opts.clearBuildings!==false);
    return c;
  };
  switch(e.op){
    case "MONEY_CHANGE": addMoney(actor,e.amount||0,"卡牌效果"); break;
    case "MONEY_CHANGE_BY_DICE": { const r=await animateDice(e.dice||1); ctx.last=r.sum; addMoney(actor,r.sum*(e.multiplier||0),"卡牌掷骰"); break; }
    case "MONEY_CHANGE_BY_LAST_ROLL": addMoney(actor,(ctx.last||0)*(e.multiplier||0),"连带结算"); break;
    case "MOVE_TO_TILE": {
      const shouldResolveLanding = e.resolve_landing !== false;
      await moveTo(actor,e.tile_id,!!e.grant_pass_reward,shouldResolveLanding);
      break;
    }
    case "MOVE_STEPS": await moveSteps(actor,Number(e.steps)||0); break;
    case "SKIP_TURNS":
      await applySkipTurns(actor, e.turns || 0, {
        reason: e.reason || ctx.reason,
        tile_id: e.tile_id || ctx.tile_id,
        tile_type: ctx.tile_type
      });
      break;
    case "REVERSE_DIRECTION": game.direction*=-1; pushLog("全场方向倒转","warn"); break;
    case "GAIN_PROPERTY":
    case "GAIN_PROPERTY_IF_UNOWNED": {
      let t=e.tile_id?tById(e.tile_id):null;
      if(!t){
        const cands=game.tiles.filter((x)=>isProp(x)&&(e.op!=="GAIN_PROPERTY_IF_UNOWNED"||!owner(x)));
        t=await chooseTileFromList(actor,cands,"请选择要获得的资产","卡牌允许选择资产落点");
      }
      if(!t||!isProp(t)) break;
      const r = applyTransferByRule(t,{
        onlyUnowned: e.op==="GAIN_PROPERTY_IF_UNOWNED",
        forceTransfer: !!e.force_transfer,
        clearBuildings: !!e.clear_buildings
      });
      if(!r.ok && r.reason==="owned"){
        pushLog(`${actor.name} 抽到资产奖励，但 ${tZh(t)} 已被占有，效果作废`,"warn");
        break;
      }
      if(!r.ok && r.reason==="need_transfer_permission"){
        pushLog(`${actor.name} 抽到资产奖励，但未满足转移条件：${tZh(t)}`,"warn");
        break;
      }
      if(!r.ok) break;
      const o = r.old;
      if(o&&o.id!==actor.id){
        pushLog(`${actor.name} 通过卡牌获得 ${tZh(t)}（从 ${o.name} 转移）`,"card");
      } else {
        pushLog(`${actor.name} 通过卡牌获得 ${tZh(t)}`,"card");
      }
      break;
    }
    case "REMOVE_PROPERTY": { const direct=e.tile_id?tById(e.tile_id):null; if(direct?.owner_id){ clearProp(direct); break; } const rich=[...alive()].sort((a,b)=>b.properties.size-a.properties.size)[0]; if(rich?.properties.size){ const id=[...rich.properties][0]; const rt=tById(id); if(rt) clearProp(rt); } break; }
    case "HALVE_CASH": {
      const before = actor.cash || 0;
      if(before <= 0){
        pushLog(`${actor.name} 现金为0，本次“现金减半”作废`,"warn");
        break;
      }
      const after = Math.floor(before / 2);
      const delta = after - before;
      addMoney(actor, delta, "现金减半");
      break;
    }
    case "ADD_TEMP_RULE": actor.temp_rules.push({rule:e.rule_key,left:e.duration_turns??1}); break;
    case "ADD_BUILDING": {
      const target=e.tile_id?tById(e.tile_id):await chooseBuildTarget(actor,"卡牌奖励建筑");
      if(!target) break;
      const next=target.property?.upgrade_levels?.find((u)=>u.level===(target.building_level||0)+1);
      if(!next){ pushLog(`${actor.name} 在 ${tZh(target)} 已达到最高建筑`,"warn"); break; }
      target.building_level=next.level;
      pushLog(`${actor.name} 在 ${tZh(target)} 获得免费建筑`,"build");
      break;
    }
    case "EXTRA_ROLL_AND_MOVE": { const r=await animateDice(e.dice||1); await moveSteps(actor,r.sum); await resolveLanding(actor); break; }
    case "ROLL_AND_BRANCH": { const r=await animateDice(e.dice||1); ctx.last=r.sum; for(const b of e.branches||[]){ if(evalBranch(b.condition,r.sum)){ await runEffects(actor,b.effects||[],{...ctx,last:r.sum}); break; } } break; }
    case "DUEL_WITH_RICHEST": { await runDuelWithRichest(actor,e); break; }
    case "EXTERNAL_QUERY_MONEY": {
      if(!actor.is_human){
        pushLog(`${actor.name} 抽到外部查询牌：AI回合作废（无可用查询）`,"warn");
        break;
      }
      grantTurnExtraSeconds(30, "外部查询");
      hint(`${actor.name} 可用额外30秒查询国安进球数`);
      const v=Number(window.prompt("请输入查询值（如进球数）","0"));
      if(Number.isFinite(v)&&v>0) addMoney(actor,v*(e.multiplier||0),"外部数据");
      else pushLog(`${actor.name} 未输入有效查询值，本牌作废`,"warn");
      break;
    }
    case "SWAP_PROPERTY": {
      const ownList=[...actor.properties].map((id)=>tById(id)).filter((t)=>t&&isProp(t));
      if(!ownList.length){ pushLog(`${actor.name} 没有可置换资产，本牌作废`,"warn"); break; }
      const own = await chooseTileFromList(actor, ownList, "请选择要置换出去的资产", "将移除此资产（含原有建筑）");
      if(!own){ pushLog(`${actor.name} 取消了资产置换`,"warn"); break; }
      const targetList=game.tiles.filter((t)=>isProp(t)&&t.id!==own.id);
      if(!targetList.length){ pushLog(`${actor.name} 没有可置换目标资产`,"warn"); break; }
      const target = await chooseTileFromList(actor, targetList, "请选择置换目标资产", "新资产不会继承原建筑");
      if(!target){ pushLog(`${actor.name} 取消了资产置换`,"warn"); break; }
      const oldTargetOwner = owner(target);
      clearProp(own);
      assign(target,actor,true);
      if(oldTargetOwner && oldTargetOwner.id!==actor.id){
        pushLog(`${actor.name} 置换资产：失去 ${tZh(own)}，获得 ${tZh(target)}（从 ${oldTargetOwner.name} 转移）`,"card");
      } else {
        pushLog(`${actor.name} 置换资产：失去 ${tZh(own)}，获得 ${tZh(target)}`,"card");
      }
      break;
    }
    case "OPTION_PAY_TO_GAIN_PROPERTY": {
      const t=tById(e.tile_id);
      const amount=Number(e.amount||0);
      if(!t||!isProp(t)||amount<=0) break;
      if(actor.cash<amount){ pushLog(`${actor.name} 现金不足，无法支付 ${money(amount)} 获得 ${tZh(t)}`,"warn"); break; }
      const canTransfer = canTransferByRule(t,{
        onlyUnowned: !!e.only_unowned,
        forceTransfer: !!e.force_transfer,
        clearBuildings: e.clear_buildings!==false
      });
      if(!canTransfer.ok && canTransfer.reason==="owned"){ pushLog(`${actor.name} 尝试获得 ${tZh(t)} 失败：已被占有`,"warn"); break; }
      if(!canTransfer.ok && canTransfer.reason==="need_transfer_permission"){ pushLog(`${actor.name} 尝试获得 ${tZh(t)} 失败：未授权强制转移`,"warn"); break; }
      const doIt = actor.is_human ? window.confirm(`${actor.name} 支付 ${money(amount)} 获得 ${tZh(t)} ?`) : aiShouldBuyTile(actor,t,amount);
      if(!doIt){ pushLog(`${actor.name} 放弃支付获得 ${tZh(t)}`,"warn"); break; }
      addMoney(actor,-amount,"购买资产");
      const r = applyTransferByRule(t,{
        onlyUnowned: !!e.only_unowned,
        forceTransfer: !!e.force_transfer,
        clearBuildings: e.clear_buildings!==false
      });
      if(!r.ok){ pushLog(`${actor.name} 购买资产失败：${tZh(t)}`,"warn"); break; }
      pushLog(`${actor.name} 通过卡牌支付 ${money(amount)} 获得 ${tZh(t)}`,"card");
      break;
    }
    case "OPTION_PAY_TO_GAIN_PROPERTY_BY_LAST_ROLL": {
      const t=tById(e.tile_id);
      const multiplier=Number(e.multiplier||0);
      const amount=Math.max(0, Number(ctx.last||0) * multiplier);
      if(!t||!isProp(t)||amount<=0){ pushLog(`${actor.name} 卡牌支付获地失败：目标或金额无效`,"warn"); break; }
      if(actor.cash<amount){ pushLog(`${actor.name} 现金不足，无法支付 ${money(amount)} 获得 ${tZh(t)}`,"warn"); break; }
      const doIt = actor.is_human ? window.confirm(`${actor.name} 掷得 ${ctx.last||0} 点，支付 ${money(amount)} 获得 ${tZh(t)} ?`) : aiShouldBuyTile(actor,t,amount);
      if(!doIt){ pushLog(`${actor.name} 放弃支付获得 ${tZh(t)}`,"warn"); break; }
      addMoney(actor,-amount,"卡牌支付获地");
      const r = applyTransferByRule(t,{
        onlyUnowned: !!e.only_unowned,
        forceTransfer: !!e.force_transfer,
        clearBuildings: e.clear_buildings!==false
      });
      if(!r.ok){ pushLog(`${actor.name} 支付后未能获得 ${tZh(t)}（条件不满足）`,"warn"); break; }
      if(r.old && r.old.id!==actor.id) pushLog(`${actor.name} 通过卡牌获得 ${tZh(t)}（从 ${r.old.name} 转移）`,"card");
      else pushLog(`${actor.name} 通过卡牌获得 ${tZh(t)}`,"card");
      break;
    }
    case "GO_TO_PENALTY":
      await moveTo(actor,e.tile_id,!!e.grant_pass_reward,false);
      if(e.fine) addMoney(actor,-e.fine,"罚款");
      if(e.skip_turns) await applySkipTurns(actor, e.skip_turns, {
        tile_id: e.tile_id,
        reason: e.reason,
        tile_type: "penalty"
      });
      break;
    default: break;
  }
  render();
}

async function moveTo(player,tileId,passReward=false,resolveNow=false){
  const idx=game.tiles.findIndex((t)=>t.id===tileId);
  if(idx<0) return;
  const prev=player.position;
  const dir=player.reverse?-game.direction:game.direction;
  const startIdx = game.tiles.findIndex((t)=>t.id==="tile_start");
  player.position=idx;
  playSfx("move");
  renderTokens();
  await sleep(160);
  const crossed = (dir===1&&idx<prev)||(dir===-1&&idx>prev);
  if(passReward && crossed && idx!==startIdx && prev!==startIdx){
    addMoney(player,game.rule.pass_start_reward,"过起点");
    player._gotStartRewardThisMove=true;
  }
  if(resolveNow) await resolveLanding(player);
}
async function moveSteps(player,steps){
  const dir=player.reverse?-game.direction:game.direction;
  const total=game.tiles.length;
  const startIdx = game.tiles.findIndex((t)=>t.id==="tile_start");
  for(let i=0;i<steps;i+=1){
    const prev=player.position;
    const next=(prev+dir+total)%total;
    player.position=next;
    renderTokens();
    const crossed = (dir===1&&next<prev)||(dir===-1&&next>prev);
    const isFinalStep = i===steps-1;
    const landedOnStart = next===startIdx;
    if(crossed && prev!==startIdx && !(isFinalStep && landedOnStart)){
      addMoney(player,game.rule.pass_start_reward,"过起点");
      player._gotStartRewardThisMove=true;
    }
    await sleep(160);
  }
  playSfx("move");
}
async function moveReverseUntilStart(player){
  const total = game.tiles.length;
  const startIdx = game.tiles.findIndex((t)=>t.id==="tile_start");
  const dir = player.reverse ? game.direction : -game.direction;
  while(player.position !== startIdx){
    const prev = player.position;
    const next = (prev + dir + total) % total;
    player.position = next;
    renderTokens();
    await sleep(160);
  }
  if(!player._gotStartRewardThisMove){
    addMoney(player, game.rule.pass_start_reward, "时光列车到达起点");
    player._gotStartRewardThisMove = true;
  }
}
async function settleStationAfterCardMove(player){
  const tile = game.tiles[player.position];
  if(!tile || !isProp(tile)) return false;
  const own = owner(tile);
  const isLocalHuman = !!player.is_human && isLocalHumanPlayer(player);
  const maybeBroadcastLanding = (actionFlags={})=>{
    if(typeof window.broadcastUiEvent !== "function") return;
    if(!player?.is_human) return;
    window.broadcastUiEvent("station_landing", {
      playerId: player.id,
      tileId: tile?.id || "",
      autoCloseSec: 10,
      canBuy: !!actionFlags.canBuy,
      canBuild: !!actionFlags.canBuild,
      canMortgage: false,
      canRedeem: false
    });
  };
  if(!own){
    let canBuyHere = false;
    if(player.cash >= tile.property.price){
      game.pending = { type:"buy", tileId:tile.id };
      game.phase = "await_buy";
      hint(`${player.name} 可在站点详情中购买 ${tZh(tile)}`);
      canBuyHere = true;
    } else {
      game.phase = "await_end";
    }
    maybeBroadcastLanding({ canBuy: canBuyHere });
    if(isLocalHuman) await openStationModal(tile, true, { autoCloseSec:10, canBuy:canBuyHere });
    return true;
  }
  if(own.id === player.id){
    const next = tile.property.upgrade_levels.find((u)=>u.level===((tile.building_level||0)+1));
    let canBuildHere = false;
    if(next && player.cash >= next.cost && !tile.mortgaged){
      game.pending = { type:"build", tileId:tile.id };
      game.phase = "await_build";
      hint(`${player.name} 可在站点详情中建造`);
      canBuildHere = true;
    } else {
      game.phase = "await_end";
    }
    maybeBroadcastLanding({ canBuild: canBuildHere });
    if(isLocalHuman) await openStationModal(tile, true, { autoCloseSec:10, canBuild:canBuildHere });
    return true;
  }
  const fee = rent(tile);
  if(fee > 0) pay(player, own, fee, `${tZh(tile)} 过路费`);
  game.phase = "await_end";
  maybeBroadcastLanding();
  if(isLocalHuman) await openStationModal(tile,true,{autoCloseSec:10});
  return true;
}

async function resolveLanding(player){
  let tile=game.tiles[player.position];
  debugTrace("resolve_landing_enter", { tileId: tile?.id || "" });
  const maybeBroadcastLanding = (autoCloseSec=10, actionFlags={})=>{
    if(typeof window.broadcastUiEvent !== "function") return;
    if(!player?.is_human) return;
    window.broadcastUiEvent("station_landing", {
      playerId: player.id,
      tileId: tile?.id || "",
      autoCloseSec: Number(autoCloseSec || 10),
      canBuy: !!actionFlags.canBuy,
      canBuild: !!actionFlags.canBuild,
      canMortgage: !!actionFlags.canMortgage,
      canRedeem: !!actionFlags.canRedeem
    });
  };
  if(tile.id==="tile_xizhimen"&&consumeTempRule(player,"pass_xizhimen_to_dongzhimen")){ player.position=game.tiles.findIndex((x)=>x.id==="tile_dongzhimen"); tile=game.tiles[player.position]; pushLog(`${player.name} 触发卡牌换乘效果，直达东直门`,`move`); }
  else if(tile.id==="tile_xizhimen"&&consumeTempRule(player,"land_on_xizhimen_jump_jishuitan")){
    player.position=game.tiles.findIndex((x)=>x.id==="tile_jishuitan");
    tile=game.tiles[player.position];
    addMoney(player,game.rule.pass_start_reward,"达速跨越奖励");
    pushLog(`${player.name} 触发换乘效果，直达积水潭并获得过站奖励`,`move`);
  }

  if(tile.id==="tile_dongzhimen"&&consumeTempRule(player,"reach_dongzhimen_within_3_turns")){
    const dTile = tById("tile_dongzhimen");
    if(owner(dTile)?.id===player.id){
      addMoney(player, 2500, "机场线任务免罚奖励");
      const target = await chooseBuildTarget(player, "机场线奖励一幢房屋");
      if(target){
        const next = target.property?.upgrade_levels?.find((u)=>u.level===(target.building_level||0)+1);
        if(next){ target.building_level = next.level; pushLog(`${player.name} 在 ${tZh(target)} 获得奖励建筑`, "build"); }
      } else {
        pushLog(`${player.name} 无可放置奖励建筑的站点`, "warn");
      }
    } else {
      addMoney(player, -2500, "机场线任务到站罚款");
    }
  }
  const isLocalHuman = !!player.is_human && isLocalHumanPlayer(player);

  if(tile.type==="start"){ game.phase="await_end"; maybeBroadcastLanding(10); if(isLocalHuman) await openStationModal(tile,true,{autoCloseSec:10}); return; }

  if(isProp(tile)){
    const own=owner(tile);
    if(!own){
      let canBuyHere = false;
      if(player.cash>=tile.property.price){ game.pending={type:"buy",tileId:tile.id}; game.phase="await_buy"; hint(`${player.name} 可在站点详情中购买 ${tZh(tile)}`); canBuyHere = true; }
      else game.phase="await_end";
      maybeBroadcastLanding(10,{ canBuy: canBuyHere });
      if(isLocalHuman) await openStationModal(tile,true);
      return;
    }
    if(own.id===player.id){
      const next=tile.property.upgrade_levels.find((u)=>u.level===(tile.building_level||0)+1);
      let canBuildHere = false;
      if(next&&player.cash>=next.cost&&!tile.mortgaged){ game.pending={type:"build",tileId:tile.id}; game.phase="await_build"; hint(`${player.name} 可在站点详情中建造`); canBuildHere = true; }
      else game.phase="await_end";
      maybeBroadcastLanding(10,{ canBuild: canBuildHere });
      if(isLocalHuman) await openStationModal(tile,true);
      return;
    }
    const fee=rent(tile); if(fee>0) pay(player,own,fee,`${tZh(tile)} 过路费`);
    game.phase="await_end";
    maybeBroadcastLanding(10);
    if(isLocalHuman) await openStationModal(tile,true);
    return;
  }

  if(tile.type==="chance"||tile.type==="fate"){
    pushLog(`${player.name} 触发${tile.type==="chance"?"机会":"命运"}格`,"card");
    const deck=tile.type==="chance"?"chance":"fate";
    const card=draw(deck);
    let settledStation = false;
    try{
      if(card){
        const info=cardText(card);
        const keep=shouldKeepCard(card);
        pushLog(`${player.name} 抽到${deck==="chance"?"机会":"命运"}：${info.title}`,"card");
        await openCardModal(deck,card,player);
        if(keep){ player.hand.unshift({id:card.id,deck,code:card.code||"",title:sanitizeCardText(info.title),desc:sanitizeCardText(info.desc)}); if(player.hand.length>10) player.hand=player.hand.slice(0,10); }
        await runEffects(player,card.effects||[]);
        settledStation = await settleStationAfterCardMove(player);
      }
    } catch(err){
      console.error(err);
      pushLog(`${player.name} 卡牌结算异常，已跳过剩余效果`, "warn");
    } finally {
      if(typeof window.broadcastUiEvent === "function"){
        window.broadcastUiEvent("card_resolved", {
          triggerPlayerId: player.id,
          deck
        });
      }
      if(!settledStation && !["await_buy","await_build","await_end","game_over"].includes(String(game.phase||""))){
        game.phase="await_end";
      }
    }
    return;
  }

  if(["tax","penalty","event"].includes(tile.type)){ pushLog(`${player.name} 触发 ${tZh(tile)} 效果`,"warn"); await runEffects(player,tile.stop_effects||[],{ tile_id: tile.id, tile_type: tile.type, reason: tile.name||tZh(tile) }); game.phase="await_end"; maybeBroadcastLanding(10); if(isLocalHuman) await openStationModal(tile,true,{autoCloseSec:10}); return; }
  game.phase="await_end";
}

function mortgageTile(tileId,toMortgage){ const p=cp(),tile=tById(tileId); if(!p||!tile||!isProp(tile)||owner(tile)?.id!==p.id) return; if(toMortgage){ if(tile.mortgaged||(tile.building_level||0)>0) return; tile.mortgaged=true; addMoney(p,mortgageValue(tile),`抵押${tZh(tile)}`); } else { if(!tile.mortgaged) return; const cost=redeemCost(tile); if(p.cash<cost) return; addMoney(p,-cost,`赎回${tZh(tile)}`); tile.mortgaged=false; } render(); }
function updateTemp(player){
  const nextRules = [];
  for(const r of (player.temp_rules || [])){
    const left = (r.left || 1) - 1;
    if(left > 0){ nextRules.push({...r,left}); continue; }
    if(r.rule === "reach_dongzhimen_within_3_turns"){
      addMoney(player, -2500, "机场线任务超时罚款");
      pushLog(`${player.name} 未在时限内完成东直门任务`, "warn");
    }
  }
  player.temp_rules = nextRules;
}

async function aiTakeTurn(turnToken){
  const p=cp();
  if(!p||p.is_human||game.over) return;
  const persona = aiPersonality(p);
  const sameTurn = ()=> !game.over && game.aiTurnToken===turnToken && cp()?.id===p.id && !cp()?.is_human;
  const think = async (min,max,msg)=>{
    if(msg) hint(`${p.name}${msg}`);
    const mn = Math.max(120, Math.round(min * persona.pace));
    const mx = Math.max(mn + 40, Math.round(max * persona.pace));
    await sleep(mn + rand(Math.max(1,mx-mn)));
  };
  let guard = 0;
  while(sameTurn() && guard < 24){
    guard += 1;
    if(game.busy){ await sleep(180); continue; }
    try{
      if(game.phase==="await_roll"){
        await think(900,2200," 正在观察局势...");
        if(rand(100)<68) await think(520,1600," 正在盘算现金流...");
        if(rand(100)<46) await think(360,1200," 还在犹豫要不要冒险...");
        await onRoll();
        await sleep(160);
        continue;
      }
      if(game.phase==="await_buy"&&game.pending?.type==="buy"){
        const t=tById(game.pending.tileId);
        const willBuy = !!(t&&aiShouldBuyTile(p,t,t.property.price));
        await think(760,2000, willBuy ? " 倾向买下这个站点" : " 这站点先不买");
        if(willBuy && rand(100)<35) await think(360,1180," 再想一秒，确认风险...");
        if(willBuy) buyPending(); else { game.pending=null; game.phase="await_end"; render(); }
        await sleep(120);
        continue;
      }
      if(game.phase==="await_build"&&game.pending?.type==="build"){
        const t=tById(game.pending.tileId);
        const next=t?.property?.upgrade_levels?.find((u)=>u.level===(t.building_level||0)+1);
        const willBuild = !!(next&&aiShouldBuildTile(p,t,next));
        await think(700,1800, willBuild ? " 准备加盖建筑" : " 暂缓建造");
        if(willBuild && rand(100)<28) await think(320,980," 正在权衡回本周期...");
        if(willBuild) buildPending(); else { game.pending=null; game.phase="await_end"; render(); }
        await sleep(120);
        continue;
      }
      if(game.phase==="await_end"){
        await think(520,1350," 正在整理资产...");
        const redeemable=[...p.properties].map((id)=>tById(id)).filter((t)=>t&&t.mortgaged&&p.cash>redeemCost(t)+aiCashReserve(p)).sort((a,b)=>redeemCost(a)-redeemCost(b));
        if(redeemable[0]&&rand(100)<70) mortgageTile(redeemable[0].id,false);
        if(p.cash<aiCashReserve(p)){
          const mortgables=[...p.properties].map((id)=>tById(id)).filter((t)=>t&&!t.mortgaged&&(t.building_level||0)===0).sort((a,b)=>mortgageValue(b)-mortgageValue(a));
          if(mortgables[0]) mortgageTile(mortgables[0].id,true);
        }
        await think(320,900," 准备结束回合");
        await endTurn(false);
        return;
      }
      await sleep(180);
    }catch(err){
      console.error(err);
      pushLog(`${p.name} AI动作异常，系统继续托管`, "warn");
      await sleep(140);
    }
  }
  if(sameTurn()){
    pushLog(`${p.name} AI托管兜底：强制结束回合`, "warn");
    game.pending = null;
    game.phase = "await_end";
    render();
    await endTurn(false);
  }
}

async function beginTurn(){
  if(game.over) return;
  const p=cp();
  if(!p||!p.active){ game.idx=nextAlive(game.idx); await beginTurn(); return; }
  debugTrace("begin_turn_enter");
  game.turnStartedAt = Date.now();
  game.pending=null;
  if(p.skip_turns>0){
    p.skip_turns-=1;
    pushLog(`${p.name} 跳过本回合`,`warn`);
    game.phase="await_end";
    render();
    await endTurn(false);
    return;
  }
  game.phase="await_roll";
  hint(turnHintText(p));
  render();
  startTurnTimer();
  if(!p.is_human){
    const turnToken = `${p.id}-${Date.now()}`;
    game.aiTurnToken = turnToken;
    debugTrace("ai_turn_start", { token: turnToken });
    aiTakeTurn(turnToken).catch(console.error);
    setTimeout(()=>{
      if(game.over) return;
      if(game.aiTurnToken !== turnToken) return;
      const cur = cp();
      if(!cur || cur.id !== p.id || cur.is_human) return;
      pushLog(`${p.name} 行动超时，系统托管处理`,"warn");
      debugTrace("ai_turn_timeout_guard", { token: turnToken });
      if(game.phase==="await_roll" && !game.busy){
        onRoll().catch(console.error);
        return;
      }
      game.pending = null;
      game.phase = "await_end";
      endTurn(false).catch(console.error);
    }, 15000);
  }
}

async function endTurn(manual=true){
  if(game.over) return;
  if(manual&&!(["await_end","await_buy","await_build"].includes(game.phase))) return;
  debugTrace("end_turn_enter", { manual: !!manual });
  game.aiTurnToken = null;
  if(typeof window.broadcastUiEvent === "function") window.broadcastUiEvent("turn_end", { playerId: cp()?.id || "" });
  playSfx("turn_end");
  stopTurnTimer();
  const p=cp();
  if(p?.active) updateTemp(p);
  if(checkOver()) return;
  const prev=game.idx;
  game.idx=nextAlive(prev);
  if(game.idx<=prev) game.round+=1;
  debugTrace("end_turn_next", { from: prev, to: game.idx });
  await beginTurn();
}
async function onRoll(){
  const p=cp();
  if(game.phase!=="await_roll"||game.busy||game.over||!p) return;
  debugTrace("roll_enter");
  p._gotStartRewardThisMove=false;
  setBusy(true);
  moneyNoticePaused = true;
  try{
    if(typeof window.broadcastUiEvent === "function"){
      window.broadcastUiEvent("dice_roll_start", { cnt:Number(game.rule.dice_count||2) });
    }
    const r=await animateDice(game.rule.dice_count||2);
    debugTrace("roll_result", { vals:[...r.vals], sum:r.sum });
    if(typeof window.broadcastUiEvent === "function"){
      window.broadcastUiEvent("dice_roll", { vals:[...r.vals], sum:r.sum, cnt:Number(game.rule.dice_count||2) });
    }
    pushLog(`${p.name} 摇骰：${r.vals.join("+")}=${r.sum}`,"dice");
    if(consumeTempRule(p,"reverse_until_start_once")){
      pushLog(`${p.name} 触发时光列车：反向移动至起点`,"move");
      await moveReverseUntilStart(p);
    } else {
      await moveSteps(p,r.sum);
    }
    await resolveLanding(p);
    debugTrace("roll_resolved");
  } catch(err){
    console.error(err);
    pushLog(`${p.name} 回合结算异常，已切换到结束回合`, "warn");
    game.phase="await_end";
    debugTrace("roll_error", { message: String(err?.message || err || "") });
  } finally {
    moneyNoticePaused = false;
    runMoneyNoticeQueue().catch(console.error);
    render();
    setBusy(false);
    ensureTurnTimer();
  }
}
function buyPending(){ const p=cp(); if(game.phase!=="await_buy"||!game.pending||game.pending.type!=="buy") return; const tile=tById(game.pending.tileId); if(!tile||!isProp(tile)||owner(tile)||p.cash<tile.property.price) return; const cost=tile.property.price; p.cash-=cost; enqueueMoneyNotice(p,-cost,`购买${tZh(tile)}`); if(p.cash<0){ bankrupt(p); return; } assign(tile,p,true); playSfx("buy"); game.pending=null; game.phase="await_end"; pushLog(`${p.name} 购买了 ${tZh(tile)}，花费 ${money(cost)}`,"buy"); if(ui.modalOverlay && !ui.modalOverlay.classList.contains("hidden") && String(ui.modalBody?.dataset?.modalKind||"")==="station"){ if(typeof ui.modalOverlay._closeModal==="function") ui.modalOverlay._closeModal(); else ui.modalClose.click(); } if(typeof window.broadcastUiEvent === "function") window.broadcastUiEvent("station_action_done", { playerId:p.id, action:"buy", tileId:tile.id }); renderControls(); render(); ensureTurnTimer(); }
function buildPending(){ const p=cp(); if(game.phase!=="await_build"||!game.pending||game.pending.type!=="build") return; const tile=tById(game.pending.tileId); if(!tile||!isProp(tile)||tile.mortgaged||owner(tile)?.id!==p.id) return; const next=tile.property.upgrade_levels.find((u)=>u.level===(tile.building_level||0)+1); if(!next||p.cash<next.cost) return; const label=upgradeLabel(next.level,next.name); addMoney(p,-next.cost,`建造${label}`); tile.building_level=next.level; playSfx("build"); game.pending=null; game.phase="await_end"; pushLog(`${p.name} 在 ${tZh(tile)} 建造：${label}`,"build"); if(ui.modalOverlay && !ui.modalOverlay.classList.contains("hidden") && String(ui.modalBody?.dataset?.modalKind||"")==="station"){ if(typeof ui.modalOverlay._closeModal==="function") ui.modalOverlay._closeModal(); else ui.modalClose.click(); } if(typeof window.broadcastUiEvent === "function") window.broadcastUiEvent("station_action_done", { playerId:p.id, action:"build", tileId:tile.id }); renderControls(); render(); ensureTurnTimer(); }
function playerLatencyInfo(p){
  if(!window.__mp_mode_online || !p?.is_human || !p.client_id || p.client_id==="AI") return null;
  const ms = Number(game.onlineLatencyByClientId?.[p.client_id]);
  if(!Number.isFinite(ms) || ms <= 0) return { text:"--", cls:"none", bars:0 };
  if(ms <= 80) return { text:`${Math.round(ms)}ms`, cls:"good", bars:4 };
  if(ms <= 160) return { text:`${Math.round(ms)}ms`, cls:"mid", bars:3 };
  if(ms <= 260) return { text:`${Math.round(ms)}ms`, cls:"warn", bars:2 };
  return { text:`${Math.round(ms)}ms`, cls:"bad", bars:1 };
}
function renderPlayers(){
  ui.players.innerHTML="";
  const cur=cp();
  const vp=viewedPlayer();
  game.players.forEach((p)=>{
    const d=document.createElement("div");
    d.className=`player-row ${cur?.id===p.id?"active":""}`;
    const role = p.is_human ? (isLocalHumanPlayer(p) ? "（你）" : "") : "（AI）";
    const lat = playerLatencyInfo(p);
    const latencyHtml = lat ? `<div class="latency-chip ${lat.cls}" title="网络延迟"><span class="lat-text">${lat.text}</span><span class="lat-bars"><i class="${lat.bars>=1?"on":""}"></i><i class="${lat.bars>=2?"on":""}"></i><i class="${lat.bars>=3?"on":""}"></i><i class="${lat.bars>=4?"on":""}"></i></span></div>` : "";
    d.innerHTML=`<div class="player-row-head"><div>${p.name}${role} ${p.active?(cur?.id===p.id?"(当前)":""):"(出局)"} ${vp?.id===p.id?"｜查看中":""}</div>${latencyHtml}</div><div>现金 ${money(p.cash)} ｜ 资产 ${p.properties.size} ｜ 罚停 ${p.skip_turns}</div>`;
    d.style.cursor="pointer";
    d.addEventListener("click",()=>{ game.viewPlayerId=p.id; game.viewLockedByUser=true; render(); });
    ui.players.appendChild(d);
  });
}
function renderActor(){ const p=cp(); if(!ui.currentActor||!p) return; ui.currentActor.innerHTML=`<div class="actor-avatar" style="background:${p.color}">${avatarMarkup(p)}</div><div class="actor-meta"><div class="actor-name">${p.name}</div><div class="actor-role">${p.is_human?"玩家":"AI玩家"} ${p.active?"进行中":"已出局"}</div></div>`; }

function bindCardClicks(){
  ui.assetBox.querySelectorAll(".wallet-card.property").forEach((el)=>{ const id=el.getAttribute("data-tile-id"); if(!id) return; el.addEventListener("click",()=>{ const t=tById(id); if(t) openStationModal(t,false).catch(console.error); }); });
  ui.handBox.querySelectorAll(".wallet-card.keep").forEach((el)=>{ const key=el.getAttribute("data-hand-key"); if(!key) return; el.addEventListener("click",async()=>{ const p=viewedPlayer(); const card=p?.hand?.find((x)=>`${x.id}-${x.code}`===key); if(!card) return; const pm=modal(`<div class="modal-inner"><div class="station-sheet-head"><div class="cn">${card.title}</div><div class="en">${card.code||""}</div></div><div class="station-sheet-body" style="padding:12px;"><p>${card.desc||"（无描述）"}</p><div class="card-effect-list"><div><b>请保留此牌</b></div></div></div><div class="station-close-wrap"><button id="handCloseBtn" class="station-close-btn">关闭</button></div></div>`,{closable:true}); setTimeout(()=>document.getElementById("handCloseBtn")?.addEventListener("click",()=>ui.modalClose.click()),0); await pm; }); });
}

function renderWallet(){
  const p=viewedPlayer();
  if(!p){ ui.walletBox.textContent=""; ui.assetBox.innerHTML=""; ui.handBox.innerHTML=""; return; }
  const role = p.is_human ? (isLocalHumanPlayer(p) ? "（你）" : "") : "（AI）";
  ui.walletBox.textContent=`卡包查看：${p.name}${role} ｜ 钱包：${money(p.cash)}`;
  const assets=[...p.properties].map((id)=>{
    const t=tById(id);
    if(!t) return "";
    const status=t.mortgaged?"已抵押":`租金${money(rent(t))}`;
    const bs = buildingStats(t);
    return `<div class="wallet-card property" data-tile-id="${t.id}"><div class="t">${tZh(t)}</div><div class="s">${tEn(t)}</div><div class="m">${status} ｜ 房屋 ${bs.houses} ｜ 旅馆 ${bs.hotels}</div></div>`;
  }).join("");
  ui.assetBox.innerHTML=assets||'<div class="mini-item">暂无资产</div>';
  const hands=(p.hand||[]).map((c)=>`<div class="wallet-card keep" data-hand-key="${c.id}-${c.code}"><div class="t">${c.title}</div><div class="s">${c.code||"保留牌"}</div><div class="m">点击查看完整内容</div></div>`).join("");
  ui.handBox.innerHTML=hands||'<div class="mini-item">暂无保留牌</div>';
  bindCardClicks();
}

function render(){
  if(window.__mp_mode_online && !game.viewPlayerId){
    game.viewPlayerId = localHumanPlayer()?.id || cp()?.id || null;
  }
  const timerInfo = game.rule?.win_condition?.type==="time_limit" ? ` · 对局剩余 ${Math.floor((matchLeftSec()||0)/60)}分${(matchLeftSec()||0)%60}秒` : "";
  ui.metaText.textContent=`起始资金 ${money(game.rule.starting_cash)} · 过起点奖励 ${money(game.rule.pass_start_reward)} · 第${game.round}轮${timerInfo}`;
  const curId = cp()?.id || null;
  if(curId && curId !== lastActorId){
    const actorBox = ui.currentActor?.closest(".panel-card");
    actorBox?.classList.add("turn-swap");
    ui.boardShell?.classList.add("turn-swap");
    setTimeout(()=>actorBox?.classList.remove("turn-swap"), 520);
    setTimeout(()=>ui.boardShell?.classList.remove("turn-swap"), 520);
    lastActorId = curId;
  }
  if(game.lastRoll?.vals?.length && !game.diceAnimating){
    ui.diceBox.classList.remove("hidden");
    ui.dieA.classList.remove("rolling");
    ui.dieB.classList.remove("rolling");
    ui.dieA.classList.add("land");
    ui.dieB.classList.add("land");
    ui.dieA.style.transform = "none";
    ui.dieB.style.transform = "none";
    ui.dieA.textContent = diceFace(game.lastRoll.vals[0]);
    ui.dieB.textContent = game.lastRoll.cnt > 1 ? diceFace(game.lastRoll.vals[1]) : "-";
    ui.diceSum.textContent = `点数：${game.lastRoll.vals.join("+")}=${game.lastRoll.sum}`;
  }
  if(ui.actionHint) ui.actionHint.textContent = computedHintText();
  syncActionStationModal();
  renderActor(); renderPlayers(); renderWallet(); renderTokens(); renderControls(); renderTimer(); renderLogs();
  if(game.over && game.phase==="game_over" && !game.summaryShown){
    game.summaryShown = true;
    showGameSummary({ skipBroadcast:true }).catch(()=>{ game.summaryShown = false; });
  }
}

function syncActionStationModal(){
  if(!ui.modalOverlay || ui.modalOverlay.classList.contains("hidden")) return;
  if(String(ui.modalBody?.dataset?.modalKind||"") !== "station") return;
  if(String(ui.modalBody?.dataset?.autoCloseOnAction||"") !== "1") return;
  const tileId = String(ui.modalBody?.dataset?.stationTileId || "");
  if(!tileId) return;
  const p = cp();
  const canKeepBuy = game.phase==="await_buy" && game.pending?.tileId===tileId && !!p?.is_human && isLocalHumanPlayer(p) && game.tiles?.[p.position]?.id===tileId;
  const canKeepBuild = game.phase==="await_build" && game.pending?.tileId===tileId && !!p?.is_human && isLocalHumanPlayer(p) && game.tiles?.[p.position]?.id===tileId;
  if(canKeepBuy || canKeepBuild) return;
  if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
  else ui.modalClose.click();
}

let remoteDiceAnimToken = 0;
async function playRemoteDiceRoll(lastRoll){
  const token = ++remoteDiceAnimToken;
  game.diceAnimating = true;
  const cnt = Number(lastRoll?.cnt || (Array.isArray(lastRoll?.vals) ? lastRoll.vals.length : 2));
  ui.diceBox.classList.remove("hidden");
  ui.dieA.classList.add("rolling");
  ui.dieB.classList.add("rolling");
  for(let i=0;i<9;i+=1){
    if(token !== remoteDiceAnimToken) return;
    ui.dieA.textContent = diceFace(rand(6)+1);
    ui.dieB.textContent = cnt>1 ? diceFace(rand(6)+1) : "-";
    await sleep(26 + i * 4);
  }
  if(token !== remoteDiceAnimToken) return;
  const vals = Array.isArray(lastRoll?.vals) ? lastRoll.vals : [rand(6)+1, rand(6)+1].slice(0,cnt);
  const sum = Number(lastRoll?.sum || vals.reduce((a,b)=>a+b,0));
  game.lastRoll = { vals:[...vals], sum, cnt };
  ui.dieA.classList.remove("rolling");
  ui.dieB.classList.remove("rolling");
  ui.dieA.classList.add("land");
  ui.dieB.classList.add("land");
  ui.dieA.textContent = diceFace(vals[0]);
  ui.dieB.textContent = cnt>1 ? diceFace(vals[1]) : "-";
  ui.diceSum.textContent = `点数：${vals.join("+")}=${sum}`;
  game.diceAnimating = false;
}
let remoteDiceStartToken = 0;
async function playRemoteDiceStart(lastRoll){
  const token = ++remoteDiceStartToken;
  const cnt = Number(lastRoll?.cnt || 2);
  ensureAudio();
  game.diceAnimating = true;
  ui.diceBox.classList.remove("hidden");
  ui.dieA.classList.add("rolling");
  ui.dieB.classList.add("rolling");
  ui.dieA.classList.remove("land");
  ui.dieB.classList.remove("land");
  for(let i=0;i<18;i+=1){
    if(token !== remoteDiceStartToken) return;
    const a = rand(6)+1;
    const b = rand(6)+1;
    ui.dieA.textContent = diceFace(a);
    ui.dieB.textContent = cnt>1 ? diceFace(b) : "-";
    ui.dieA.style.transform=`rotate(${rand(720)-360}deg) translateY(${rand(8)-4}px)`;
    ui.dieB.style.transform=`rotate(${rand(720)-360}deg) translateY(${rand(8)-4}px)`;
    playSfx("dice_tick");
    await sleep(24 + i * 4);
  }
  setTimeout(()=>{
    if(token !== remoteDiceStartToken) return;
    if(ui.dieA.classList.contains("rolling") || ui.dieB.classList.contains("rolling")) return;
    game.diceAnimating = false;
  }, 2200);
}
function findPlayerForUiEvent(info){
  if(!info) return cp();
  if(info.id){
    const byId = game.players.find((p)=>p.id===info.id);
    if(byId) return byId;
  }
  if(info.name){
    const byName = game.players.find((p)=>p.name===info.name);
    if(byName) return byName;
  }
  return cp();
}
function handleUiEvent(event,payload={}){
  if(!window.__mp_mode_online) return;
  ensureAudio();
  if(event==="dice_roll_start"){
    playRemoteDiceStart({ cnt:Number(payload.cnt || 2) }).catch(()=>{});
    return;
  }
  if(event==="turn_end"){
    playSfx("turn_end");
    return;
  }
  if(event==="turn_timeout"){
    playSfx("timeout");
    return;
  }
  if(event==="dice_roll"){
    playRemoteDiceRoll({
      vals: Array.isArray(payload.vals) ? payload.vals : [1,1],
      sum: Number(payload.sum || 2),
      cnt: Number(payload.cnt || (Array.isArray(payload.vals)?payload.vals.length:2))
    }).catch(()=>{});
    playSfx("dice");
    playSfx("dice_land");
    return;
  }
  if(event==="money_notice"){
    // Host already has local authoritative settlement and local queue; avoid duplicate popups.
    if(window.__mp_is_host) return;
    const target = game.players.find((x)=>x.id===payload.playerId);
    if(!target || !isLocalHumanPlayer(target)) return;
    enqueueMoneyNotice(target, Number(payload.amount || 0), String(payload.reason || ""));
    return;
  }
  if(event==="card_reveal"){
    const deck = payload.deck === "fate" ? "fate" : "chance";
    const card = payload.card;
    if(!card || typeof card !== "object") return;
    const who = findPlayerForUiEvent(payload.triggerPlayer || {});
    const viewerOnly = !isLocalHumanPlayer(who);
    openCardModal(deck, card, who, { broadcast:false, viewerOnly, doneEventId: payload.doneEventId || "" }).catch(console.error);
    return;
  }
  if(event==="card_reveal_done"){
    // Viewer card modal now has its own 10s countdown and manual close.
    return;
  }
  if(event==="card_resolved"){
    // Keep viewer card modal visible by its own countdown; do not force-close here.
    return;
  }
  if(event==="station_action_done"){
    const target = game.players.find((x)=>x.id===payload.playerId);
    if(target && isLocalHumanPlayer(target) && ui.modalOverlay && !ui.modalOverlay.classList.contains("hidden") && String(ui.modalBody?.dataset?.modalKind||"")==="station"){
      if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
      else ui.modalClose.click();
    }
    return;
  }
  if(event==="station_landing"){
    const local = game.players.find((x)=>x.id===payload.playerId);
    if(!local || !isLocalHumanPlayer(local)) return;
    const wantTileId = String(payload.tileId || "");
    let tries = 0;
    const openWhenReady = ()=>{
      const t = tById(wantTileId);
      if(!t) return;
      if(ui.modalOverlay && !ui.modalOverlay.classList.contains("hidden")) return;
      const onTile = game.tiles?.[Number(local.position)]?.id === wantTileId;
      const phaseOk = ["await_buy","await_build","await_end"].includes(String(game.phase || ""));
      if(onTile && phaseOk){
        openStationModal(t, true, {
          autoCloseSec: Number(payload.autoCloseSec || 10),
          canBuy: !!payload.canBuy,
          canBuild: !!payload.canBuild,
          canMortgage: false,
          canRedeem: false
        }).catch(console.error);
        return;
      }
      tries += 1;
      if(tries <= 10){
        setTimeout(openWhenReady, 120);
        return;
      }
      openStationModal(t, true, {
        autoCloseSec: Number(payload.autoCloseSec || 10),
        canBuy: !!payload.canBuy,
        canBuild: !!payload.canBuild,
        canMortgage: false,
        canRedeem: false
      }).catch(console.error);
    };
    openWhenReady();
    return;
  }
  if(event==="game_summary"){
    const rows = Array.isArray(payload.rank) ? payload.rank : [];
    showGameSummary({ externalRank: rows, skipBroadcast: true }).catch(console.error);
    return;
  }
  if(event==="mortgage_rescue_prompt"){
    const target = game.players.find((x)=>x.id===payload.playerId);
    if(!target || !isLocalHumanPlayer(target)) return;
    remoteMortgageRescuePanel(payload).catch(console.error);
  }
}

function parseNames(raw){
  if(ui.aiCount){
    const human = (ui.humanName?.value || currentUser?.username || "玩家1").trim() || "玩家1";
    const aiN = Math.max(1, Math.min(4, intOr(ui.aiCount?.value, 2, 1, 4)));
    const out = [human];
    for(let i=1;i<=aiN;i+=1) out.push(`AI玩家${i}`);
    return out;
  }
  const uniq=[...new Set((raw||"").split(/[，,]/).map((s)=>s.trim()).filter(Boolean))];
  if(!uniq.length) uniq.push("玩家1");
  while(uniq.length<(game.rule?.min_players||2)) uniq.push(`AI玩家${uniq.length}`);
  return uniq.slice(0,game.rule.max_players||4);
}
function randomizeTurnOrder(){
  if(!Array.isArray(game.players) || game.players.length <= 1) return;
  const arr = [...game.players];
  for(let i=arr.length-1;i>0;i-=1){
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  game.players = arr;
  game.idx = 0;
}
function intOr(v,def,min,max){
  const n = Number(v);
  if(!Number.isFinite(n)) return def;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
function applySetupToRule(){
  if(!game.rule) return;
  game.rule.starting_cash = intOr(ui.startingCash?.value, game.rule.starting_cash||2000, 0, 10000000);
  game.rule.pass_start_reward = intOr(ui.passReward?.value, game.rule.pass_start_reward||2000, 0, 10000000);
  game.rule.turn_timeout_sec = intOr(ui.turnTimeout?.value, game.rule.turn_timeout_sec||30, 10, 180);
  game.rule.dice_count = intOr(ui.diceCount?.value, game.rule.dice_count||2, 1, 2);
  const mode = ui.winMode?.value === "timer" ? "time_limit" : "last_player_standing";
  const mins = intOr(ui.matchMinutes?.value, 30, 3, 180);
  game.rule.win_condition = { ...(game.rule.win_condition||{}), type: mode, time_limit_min: mins };
}
function syncRuleInputsFromConfig(){
  if(!game.rule) return;
  const isTimer = game.rule?.win_condition?.type==="time_limit";
  if(ui.winMode) ui.winMode.value = isTimer ? "timer" : "eliminate";
  if(ui.matchMinutes) ui.matchMinutes.value = String(game.rule?.win_condition?.time_limit_min || 30);
  if(ui.startingCash) ui.startingCash.value = String(game.rule.starting_cash||2000);
  if(ui.passReward) ui.passReward.value = String(game.rule.pass_start_reward||2000);
  if(ui.turnTimeout) ui.turnTimeout.value = String(game.rule.turn_timeout_sec||30);
  if(ui.diceCount) ui.diceCount.value = String(game.rule.dice_count||2);
  updateWinModeUI();
}
function updateWinModeUI(){
  if(!ui.matchMinutes) return;
  const isTimer = ui.winMode?.value === "timer";
  ui.matchMinutes.disabled = !isTimer;
  ui.matchMinutes.readOnly = !isTimer;
  ui.matchMinutes.classList.toggle("disabled-field", !isTimer);
  ui.matchMinutes.title = isTimer ? "计时制下可配置对局分钟数" : "淘汰制下此项不可修改";
  const wrap = ui.matchMinutes.closest("label");
  if(wrap) wrap.classList.toggle("disabled", !isTimer);
}
async function chooseInitialDirection(){
  if(game.directionChosen) return;
  if(window.__mp_mode_online && !window.__mp_is_host) return;
  const chooser = window.__mp_mode_online ? "房主" : "你";
  const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">决定行进方向</div><div class="en">Choose Loop Direction</div></div><div class="station-sheet-body" style="padding:12px; display:grid; gap:10px;"><div class="summary-item"><b>${chooser}掷 1 颗骰子决定方向</b></div><div class="summary-item">奇数：内环（顺时针）</div><div class="summary-item">偶数：外环（逆时针）</div><div id="dirResult" class="summary-item">等待掷骰...</div></div><div class="station-close-wrap"><button id="dirRollBtn" class="station-close-btn">掷骰决定方向</button></div></div>`;
  const p = modal(html, { closable:false });
  setTimeout(()=>{
    const btn = document.getElementById("dirRollBtn");
    const box = document.getElementById("dirResult");
    if(!btn) return;
    const doRoll = async ()=>{
      btn.disabled = true;
      const r = await animateDice(1);
      const odd = (r.sum % 2) === 1;
      game.direction = odd ? 1 : -1;
      game.directionChosen = true;
      const txt = odd ? "内环（顺时针）" : "外环（逆时针）";
      if(box) box.textContent = `点数 ${r.sum}，方向：${txt}`;
      pushLog(`开局方向由${chooser}掷骰决定：${txt}`, "system");
      hint(`本局方向：${txt}`);
      btn.textContent = "已决定";
      setTimeout(()=>{ if(!ui.modalOverlay.classList.contains("hidden")) ui.modalClose.click(); }, 850);
    };
    btn.addEventListener("click", doRoll, { once:true });
    // 兜底：若未点击，8秒后自动掷骰，避免整局卡住
    setTimeout(()=>{ if(!game.directionChosen && !ui.modalOverlay.classList.contains("hidden")) doRoll().catch(console.error); }, 8000);
  }, 0);
  await p;
}
async function openGameSettings(){
  const html = `<div class="modal-inner"><div class="station-sheet-head"><div class="cn">游戏设置</div><div class="en">Audio & Control</div></div><div class="station-sheet-body" style="padding:12px; display:grid; gap:10px;"><label class="summary-item"><b>主音量</b><input id="volRange" type="range" min="0" max="100" value="${Math.round(audioState.master*100)}" style="width:100%;" /></label><label class="summary-item"><b>静音</b><input id="muteToggle" type="checkbox" ${audioState.enabled?"":"checked"} /></label><div class="summary-item"><b>调试模式由后台管理</b><div style="color:#5e5b56; font-size:12px; margin-top:4px;">当前状态：${DEBUG_MODE?"开启":"关闭"}</div></div></div><div class="station-close-wrap"><button id="settingsCloseBtn" class="station-close-btn">关闭</button></div></div>`;
  const pm = modal(html,{closable:true});
  setTimeout(()=>{
    document.getElementById("settingsCloseBtn")?.addEventListener("click",()=>ui.modalClose.click(),{once:true});
    document.getElementById("volRange")?.addEventListener("input",(e)=>{ const v=Number(e.target.value||85); audioState.master=Math.max(0,Math.min(1,v/100)); });
    document.getElementById("muteToggle")?.addEventListener("change",(e)=>{ audioState.enabled=!e.target.checked; });
  },0);
  await pm;
}

async function startGame(opts = {}){
  const randomizeOrder = opts?.randomizeOrder !== false;
  const autoBegin = opts?.autoBegin !== false;
  const showStartLog = opts?.showStartLog !== false;
  stopTurnTimer();
  stopMatchTimer();
  game.busy = false;
  busySinceTs = 0;
  game.aiTurnToken = null;
  if(!ui.modalOverlay.classList.contains("hidden")){
    if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
    else ui.modalOverlay.classList.add("hidden");
  }
  applySetupToRule();
  const names=parseNames(ui.playerInput.value);
  game.tiles=deepClone(game.board.tiles).filter((t)=>t.id!=="tile_direction_hub");
  game.tiles.forEach((t,i)=>{ t.index=i; t.owner_id=null; t.building_level=0; t.mortgaged=false; });
  game.tileById=new Map(game.tiles.map((t)=>[t.id,t]));
  game.players=names.map((name,i)=>({ id:`p${i+1}`, name, is_human:i===0, avatar:(i===0 ? (currentUser?.avatar || "") : ""), color:PLAYER_COLORS[i%PLAYER_COLORS.length], cash:game.rule.starting_cash, position:0, properties:new Set(), hand:[], skip_turns:0, temp_rules:[], reverse:false, active:true }));
  game.idx=0; game.round=1; game.phase="await_roll"; game.pending=null; game.logs=[]; game.over=false; game.direction=1; game.directionChosen=false;
  game.remoteRescue = null;
  game.summaryShown = false;
  if(randomizeOrder) randomizeTurnOrder();
  game.matchEndAt = null;
  game.viewPlayerId = null;
  game.viewLockedByUser = false;
  game.onlineLatencyByClientId = {};
  game.lastRoll = null;
  game.decks.chance=shuffle((game.chance.cards||[]).filter((c)=>c.enabled!==false));
  game.decks.fate=shuffle((game.fate.cards||[]).filter((c)=>c.enabled!==false));
  ui.setupPanel.classList.add("hidden");
  ui.gameRoot.classList.remove("hidden");
  ui.gameSettingsBtn?.classList.remove("hidden");
  updateShellMode();
  buildBoard();
  applyDebugModeUI();
  const orderText = game.players.map((p,i)=>`${i+1}.${p.name}`).join(" → ");
  if(showStartLog) pushLog(`游戏开始：先后顺序 ${orderText}`,"system");
  game.viewPlayerId = game.players.find((p)=>p.is_human)?.id || game.players[0]?.id || null;
  render();
  startMatchTimer();
  if(!window.__mp_mode_online){
    await chooseInitialDirection();
    render();
  }
  if(autoBegin){
    await beginTurn();
  } else {
    stopTurnTimer();
    renderControls();
    renderTimer();
  }
}

async function loadData(){
  const [b,ch,fa,r,cfg,me]=await Promise.all([
    fetch("./game-data/board.json").then((x)=>x.json()),
    fetch("./game-data/cards_chance.json").then((x)=>x.json()),
    fetch("./game-data/cards_fate.json").then((x)=>x.json()),
    fetch("./game-data/rule_config.json").then((x)=>x.json()),
    fetch("/api/public/config").then((x)=>x.json()).catch(()=>({ok:true,config:{debug_mode:false}})),
    fetch("/api/auth/me").then((x)=>x.json()).catch(()=>({ok:true,user:null}))
  ]);
  game.board=b; game.chance=ch; game.fate=fa; game.rule=r;
  currentUser = me?.user || null;
  if(ui.humanName){
    ui.humanName.value = currentUser?.username || "玩家1";
    if(ui.playerInput) ui.playerInput.value = `${ui.humanName.value},AI玩家1,AI玩家2`;
  }
  DEBUG_MODE = !!cfg?.config?.debug_mode;
  const globalPts = cfg?.config?.board_points;
  if(globalPts && typeof globalPts === "object" && Object.keys(globalPts).length){
    setCustomBoardPoints(globalPts, true);
  }
}
function populateDebugCards(){
  if(!ui.debugDeck || !ui.debugCard) return;
  const deck = ui.debugDeck.value === "fate" ? game.fate : game.chance;
  const cards = (deck?.cards||[]).filter((c)=>c.enabled!==false);
  ui.debugCard.innerHTML = cards.map((c)=>`<option value="${c.id}">${c.code||c.id}｜${sanitizeCardText(cardText(c).title)}</option>`).join("");
}
async function debugRunCard(){
  if(ui.gameRoot.classList.contains("hidden") || !game.players.length){ window.alert("请先开始游戏后再调试卡牌。"); return; }
  const p = cp();
  const deckName = ui.debugDeck?.value === "fate" ? "fate" : "chance";
  const deckData = deckName === "fate" ? game.fate : game.chance;
  const cardId = ui.debugCard?.value;
  const card = (deckData?.cards||[]).find((c)=>c.id===cardId);
  if(!card) return;
  const phaseBak = game.phase;
  const pendingBak = game.pending;
  setBusy(true);
  try{
    pushLog(`[调试] ${p.name} 触发${deckName==="chance"?"机会":"命运"}：${sanitizeCardText(cardText(card).title)}`,"card");
    await openCardModal(deckName, card, p);
    if(shouldKeepCard(card)){
      p.hand.unshift({id:card.id,deck:deckName,code:card.code||"",title:sanitizeCardText(cardText(card).title),desc:sanitizeCardText(cardText(card).desc)});
      if(p.hand.length>10) p.hand=p.hand.slice(0,10);
    }
    await runEffects(p,card.effects||[]);
  } catch(err){
    console.error(err);
  } finally {
    game.phase = phaseBak;
    game.pending = pendingBak;
    setBusy(false);
    render();
    ensureTurnTimer();
  }
}

function bind(){
  ui.startBtn.addEventListener("click",()=>{ ensureAudio(); startGame().catch(console.error); });
  ui.rollBtn.addEventListener("click",()=>{ ensureAudio(); onRoll().catch((e)=>{ console.error(e); setBusy(false); }); });
  ui.endTurnBtn.addEventListener("click",()=>{ ensureAudio(); endTurn(true).catch(console.error); });
  ui.debugDeck?.addEventListener("change",populateDebugCards);
  ui.debugRunBtn?.addEventListener("click",()=>debugRunCard().catch(console.error));
  ui.gameSettingsBtn?.addEventListener("click",()=>openGameSettings().catch(console.error));
  ui.quitGameBtn?.addEventListener("click",()=>{ location.href="/mode.html"; });
  ui.dissolveRoomBtn?.addEventListener("click",()=>window.handleDissolveRoom?.());
  ui.winMode?.addEventListener("change",updateWinModeUI);
  ui.aiCount?.addEventListener("change",()=>{ if(ui.playerInput&&ui.humanName){ const n=Math.max(1,Math.min(4,intOr(ui.aiCount.value,2,1,4))); ui.playerInput.value=[ui.humanName.value,...Array.from({length:n},(_,i)=>`AI玩家${i+1}`)].join(","); } });
  window.addEventListener("resize",()=>{
    if(ui.gameRoot.classList.contains("hidden")) return;
    buildBoard();
    renderTokens();
  });
  ui.modalClose.addEventListener("click",()=>{
    if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
    else ui.modalOverlay.classList.add("hidden");
  });
  document.addEventListener("keydown",(e)=>{
    if(ui.gameRoot.classList.contains("hidden")) return;
    const tag = String(e.target?.tagName || "").toLowerCase();
    if(tag === "input" || tag === "textarea") return;
    const k = String(e.key || "");
    if(k==="+" || k==="=" || k==="Add" || k==="NumpadAdd"){
      if(!isLocalHumanPlayer(cp())) return;
      ensureAudio();
      endTurn(true).catch(console.error);
      return;
    }
    if(k==="-" || k==="Subtract" || k==="NumpadSubtract"){
      e.preventDefault();
      if(!isLocalHumanPlayer(cp())) return;
      ensureAudio();
      onRoll().catch(console.error);
    }
  });
  setInterval(()=>{ if(ui.gameRoot.classList.contains("hidden")) return; if(game.over) return; renderTimer(); }, 250);
  // 回合卡死兜底：busy 超过 22s 自动解锁，避免整局不可继续
  setInterval(()=>{
    if(ui.gameRoot.classList.contains("hidden")) return;
    if(game.over) return;
    if(!game.busy || !busySinceTs) return;
    if(Date.now() - busySinceTs < 22000) return;
    setBusy(false);
    if(!["await_roll","await_buy","await_build","await_end"].includes(game.phase)) game.phase = "await_end";
    pushLog("检测到回合卡顿，系统已自动解锁操作", "warn");
    render();
    ensureTurnTimer();
  }, 1000);
  // 回合推进兜底：AI/计时器异常时自动修复
  setInterval(()=>{
    if(ui.gameRoot.classList.contains("hidden")) return;
    if(game.over) return;
    const p = cp();
    if(!p) return;
    const elapsed = Date.now() - Number(game.turnStartedAt || Date.now());
    const actionable = ["await_roll","await_buy","await_build","await_end"].includes(game.phase);
    if(p.is_human){
      if(window.__mp_mode_online && !window.__mp_is_host){
        if(!game.turnDeadlineAt && Number(game.timerSec||0) > 0 && actionable){
          game.turnDeadlineAt = Date.now() + Number(game.timerSec||30) * 1000;
          renderTimer();
        }
      } else if(actionable && !game.timerHandle){
        startTurnTimer();
      }
      return;
    }
    if(elapsed < 12000) return;
    if(game.aiTurnToken) return;
    // AI回合但无token，重新拉起AI托管
    const token = `${p.id}-${Date.now()}-watchdog`;
    game.aiTurnToken = token;
    aiTakeTurn(token).catch(console.error);
    if(elapsed > 26000){
      pushLog(`${p.name} 回合超时，系统强制推进`, "warn");
      game.pending = null;
      game.phase = "await_end";
      endTurn(false).catch(console.error);
    }
  }, 1000);
}

function setupCalibrationPanel(){
  if(!ui.sidePanel) return;
  const panel = document.createElement("div");
  panel.id = "calibrationPanel";
  panel.className = "calibration-panel";
  panel.innerHTML = `
    <div><b>坐标校准模式</b></div>
    <div class="calibration-tip">每个圈都显示 #序号 + 中文名 + tile_id。拖拽圆圈到格子中心；机会/命运可通过编号和 tile_id 区分。</div>
    <div class="calibration-row">
      <button id="calibExportBtn" class="btn">导出坐标</button>
      <button id="calibResetBtn" class="btn">重置坐标</button>
    </div>
    <div id="calibOrderBox" class="calib-order"></div>
  `;
  panel.classList.add("hidden");
  ui.sidePanel.appendChild(panel);
  document.getElementById("calibExportBtn")?.addEventListener("click", async ()=>{
    if(!game.tiles?.length){
      window.alert("请先点击“开始游戏”进入棋盘后再导出坐标。");
      return;
    }
    const full = {};
    for(const tile of game.tiles){
      const p = boardPoint(tile);
      full[tile.id] = { x: Number((p.x||0).toFixed(2)), y: Number((p.y||0).toFixed(2)) };
    }
    const output = JSON.stringify(full, null, 2);

    let copied = false;
    try{
      if(navigator.clipboard?.writeText){
        await navigator.clipboard.writeText(output);
        copied = true;
      }
    }catch(_){}

    try{
      const blob = new Blob([output], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "board-points.export.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }catch(_){}

    if(!copied){
      window.prompt("复制下方坐标 JSON", output);
    }else{
      window.alert("坐标已复制到剪贴板，并下载为 board-points.export.json");
    }
  });
  document.getElementById("calibResetBtn")?.addEventListener("click", ()=>{
    clearCustomBoardPoints();
    if(ui.gameRoot.classList.contains("hidden")) return;
    buildBoard();
    renderTokens();
    hint("已重置为默认坐标");
  });
  renderCalibrationOrder();
}

function setOnlineLatencyMap(map){
  game.onlineLatencyByClientId = (map && typeof map === "object") ? { ...map } : {};
  if(!ui.gameRoot.classList.contains("hidden")) renderPlayers();
}
function closeActiveModal(){
  if(ui.modalOverlay && !ui.modalOverlay.classList.contains("hidden")){
    if(typeof ui.modalOverlay._closeModal === "function") ui.modalOverlay._closeModal();
    else ui.modalClose.click();
  }
}

Object.assign(window,{
  game,
  ui,
  startGame,
  buildBoard,
  render,
  onRoll,
  endTurn,
  buyPending,
  buildPending,
  mortgageTile,
  hint,
  updateWinModeUI,
  chooseInitialDirection,
  setCustomBoardPoints,
  randomizeTurnOrder,
  beginTurn,
  playRemoteDiceRoll,
  playRemoteDiceStart,
  handleUiEvent,
  handleRemoteRescueAction,
  setOnlineLatencyMap,
  closeActiveModal,
  showGameSummary,
  debugTrace,
  playSfx,
  ensureAudio,
  pushLive,
  pushLog
});

(async function init(){
  customBoardPoints = loadCustomBoardPoints();
  setupAudioUnlockers();
  bind();
  setupCalibrationPanel();
  applyDebugModeUI();
  ui.startBtn.disabled=true;
  hint("正在加载数据...");
  await loadData();
  try{
    const img = new Image();
    img.onload = ()=>{
      if(img.naturalWidth && img.naturalHeight){
        BOARD_IMAGE_RATIO = img.naturalWidth / img.naturalHeight;
        if(!ui.gameRoot.classList.contains("hidden")){
          buildBoard();
          renderTokens();
        }
      }
    };
    img.src = "assets/board.jpg";
  }catch(_){}
  applyDebugModeUI();
  syncRuleInputsFromConfig();
  updateWinModeUI();
  populateDebugCards();
  ui.startBtn.disabled=false;
  hint("点击开始游戏");
  updateShellMode();
  renderControls();
  renderTimer();
})().catch((e)=>{ console.error(e); window.alert("加载失败，请用 http 服务运行"); });

