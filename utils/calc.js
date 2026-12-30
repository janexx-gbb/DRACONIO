const MUTATIONS = require('../config/mutations');
const TIERS = require('../config/tiers');
const { RARITY_MAP } = require('../config/rarities');

const TIER_MAP = Object.fromEntries(TIERS.map((t) => [t.key, t]));
const MAX_MONEY = 1e78; // Safe ceiling within Qiavg range

function clampMoney(val) {
  if (!Number.isFinite(val) || val < 0) return 0;
  return Math.min(val, MAX_MONEY);
}

function getDragonStats(dragon) {
  const level = Math.min(100, Math.max(1, Number(dragon.level) || 1));
  const levelMult = 1 + (level - 1) * 0.03;
  const shinyMult = dragon.shiny ? 1.5 : 1;
  const mut = dragon.mutation ? MUTATIONS[dragon.mutation] : null;
  const mutMult = mut ? mut.multiplier : 1;
  const tier = dragon.tier ? TIER_MAP[dragon.tier] : null;
  const tierMult = tier ? tier.multiplier : 1;

  const baseMps = Number(dragon.baseMps) || 0;
  const mps = clampMoney(baseMps * shinyMult * mutMult * tierMult * levelMult);
  const atk = Math.round((Number(dragon.baseAtk) || 0) * shinyMult * levelMult);
  const def = Math.round((Number(dragon.baseDef) || 0) * shinyMult * levelMult);
  const spd = Math.min(50, Math.max(1, Number(dragon.spd) || 1));

  const rarityPower = RARITY_MAP[dragon.rarity]?.basePower || 1000;
  const power = Math.round(rarityPower * levelMult * shinyMult * (mutMult * 0.25 + 0.75) * (tierMult * 0.1 + 0.9));

  return { mps, atk, def, spd, power, tierObj: tier, mutObj: mut };
}

function getUserTotals(player) {
  const nest = player.nest || [];
  let totalMps = 0;
  let totalPower = 0;
  for (const d of nest) {
    const s = getDragonStats(d);
    totalMps += s.mps;
    totalPower += s.power;
  }
  return { totalMps: clampMoney(totalMps), totalPower };
}

function rollWeighted(entries) {
  const total = entries.reduce((sum, e) => sum + e.chancePct, 0);
  let r = Math.random() * total;
  for (const e of entries) {
    r -= e.chancePct;
    if (r <= 0) return e;
  }
  return entries[entries.length - 1];
}

function rollSpeed() {
  // Higher speed = lower drop weight
  const weights = [];
  for (let s = 1; s <= 50; s++) {
    weights.push({ speed: s, chancePct: 1 / Math.pow(s, 0.85) });
  }
  return rollWeighted(weights).speed;
}

module.exports = { getDragonStats, getUserTotals, rollWeighted, rollSpeed, clampMoney };
