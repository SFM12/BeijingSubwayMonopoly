const fs = require("fs");
const path = require("path");

function loadJson(p) {
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), p), "utf8"));
}

const chance = loadJson("game-data/cards_chance.json");
const fate = loadJson("game-data/cards_fate.json");

const supportedOps = new Set([
  "MONEY_CHANGE",
  "MONEY_CHANGE_BY_DICE",
  "MONEY_CHANGE_BY_LAST_ROLL",
  "MOVE_TO_TILE",
  "MOVE_STEPS",
  "SKIP_TURNS",
  "REVERSE_DIRECTION",
  "GAIN_PROPERTY",
  "GAIN_PROPERTY_IF_UNOWNED",
  "REMOVE_PROPERTY",
  "HALVE_CASH",
  "ADD_TEMP_RULE",
  "ADD_BUILDING",
  "EXTRA_ROLL_AND_MOVE",
  "ROLL_AND_BRANCH",
  "DUEL_WITH_RICHEST",
  "EXTERNAL_QUERY_MONEY",
  "SWAP_PROPERTY",
  "OPTION_PAY_TO_GAIN_PROPERTY",
  "OPTION_PAY_TO_GAIN_PROPERTY_BY_LAST_ROLL",
  "GO_TO_PENALTY"
]);

const allCards = [
  ...chance.cards.map((x) => ({ deck: "chance", ...x })),
  ...fate.cards.map((x) => ({ deck: "fate", ...x }))
];

const issues = [];

function checkEffect(cardCode, effect, parentDice = null) {
  if (!effect || typeof effect !== "object") return;
  const op = effect.op;
  if (!supportedOps.has(op)) {
    issues.push(`[${cardCode}] 未实现操作: ${op || "N/A"}`);
  }

  if (op === "ROLL_AND_BRANCH") {
    const dice = Number(effect.dice || 1);
    const min = dice;
    const max = dice * 6;
    for (const b of effect.branches || []) {
      const c = b.condition || {};
      if (c.type === "eq") {
        const v = Number(c.value);
        if (!Number.isFinite(v) || v < min || v > max) {
          issues.push(`[${cardCode}] 条件 eq=${c.value} 超出掷骰范围 ${min}-${max}`);
        }
      }
      if (c.type === "in" && Array.isArray(c.values)) {
        const bad = c.values.filter((v) => !Number.isFinite(Number(v)) || Number(v) < min || Number(v) > max);
        if (bad.length) {
          issues.push(`[${cardCode}] 条件 in 包含不可达点数: ${bad.join(",")}（掷骰范围 ${min}-${max}）`);
        }
      }
      for (const sub of b.effects || []) checkEffect(cardCode, sub, dice);
    }
  } else if (op === "MONEY_CHANGE_BY_LAST_ROLL" || op === "OPTION_PAY_TO_GAIN_PROPERTY_BY_LAST_ROLL") {
    if (!Number.isFinite(Number(effect.multiplier))) {
      issues.push(`[${cardCode}] ${op} 缺少有效 multiplier`);
    }
    if (parentDice == null) {
      issues.push(`[${cardCode}] ${op} 未在掷骰上下文中使用，可能无效`);
    }
  }
}

for (const card of allCards) {
  const code = card.code || card.id;
  for (const effect of card.effects || []) checkEffect(code, effect, null);
}

if (!issues.length) {
  console.log(`OK: 已检查 ${allCards.length} 张卡牌，未发现静态问题。`);
  process.exit(0);
}

console.log(`发现 ${issues.length} 条问题：`);
for (const i of issues) console.log(`- ${i}`);
process.exit(1);

