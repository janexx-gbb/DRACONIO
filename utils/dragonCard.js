const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { getDragonStats } = require('./calc');
const { getDragonArtUrl } = require('./cdn');
const { formatNumber } = require('./formatter');
const { RARITY_MAP } = require('../config/rarities');
const MUTATIONS = require('../config/mutations');

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function safeLoadImage(url) {
  if (!url) return null;
  try {
    return await loadImage(url);
  } catch {
    return null;
  }
}

function hexFromColor(colorNum) {
  if (typeof colorNum !== 'number') return '#5865f2';
  return `#${colorNum.toString(16).padStart(6, '0')}`;
}

async function renderDragonCard(dragon, ownerUser, isEquipped = false) {
  const width = 1080;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  const stats = getDragonStats(dragon);
  const rarityCfg = RARITY_MAP[dragon.rarity] || {};
  const accent = hexFromColor(rarityCfg.color);
  const mutObj = dragon.mutation ? MUTATIONS[dragon.mutation] : null;

  // Background gradient + vignette
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0c101b');
  bgGrad.addColorStop(0.55, '#151c2e');
  bgGrad.addColorStop(1, '#090c14');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle rarity glow behind dragon showcase
  const glow = ctx.createRadialGradient(820, 250, 20, 820, 250, 260);
  glow.addColorStop(0, `${accent}66`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(540, 0, 540, height);

  // Outer card frame
  roundRect(ctx, 20, 20, width - 40, height - 40, 26);
  ctx.fillStyle = 'rgba(16, 20, 32, 0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Header badge (Level + Name + Shiny/Equipped)
  const titleText = `Lv. ${dragon.level || 1}  ${dragon.shiny ? 'Shiny ' : ''}${dragon.name}`;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(titleText, 52, 82);

  // Rarity pill
  roundRect(ctx, 52, 102, 220, 38, 12);
  ctx.fillStyle = `${accent}33`;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(dragon.rarity || 'Rare', 70, 128);

  if (isEquipped) {
    roundRect(ctx, 286, 102, 145, 38, 12);
    ctx.fillStyle = 'rgba(46, 204, 113, 0.22)';
    ctx.fill();
    ctx.fillStyle = '#55efc4';
    ctx.fillText('EQUIPPED', 307, 128);
  }

  // Details & Stats glass panel (Left)
  roundRect(ctx, 52, 164, 540, 284, 20);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const rows = [
    ['Tier', stats.tierObj ? `${stats.tierObj.name} (x${stats.tierObj.multiplier})` : '---'],
    ['Mutation', mutObj ? `${mutObj.name} (x${mutObj.multiplier})` : 'None'],
    ['Income', `${formatNumber(stats.mps)}/s`],
    ['ATK / DEF', `${formatNumber(stats.atk)}  /  ${formatNumber(stats.def)}`],
    ['SPD', `${stats.spd}`],
  ];

  let y = 212;
  for (const [label, val] of rows) {
    ctx.fillStyle = '#9fb0cc';
    ctx.font = '600 22px sans-serif';
    ctx.fillText(label, 76, y);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, 566, y);
    ctx.textAlign = 'left';
    y += 50;
  }

  // Right Dragon Showcase Frame
  roundRect(ctx, 622, 54, 406, 394, 22);
  ctx.fillStyle = 'rgba(9, 12, 20, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();

  const artImg = await safeLoadImage(getDragonArtUrl(dragon));
  if (artImg) {
    const pad = 28;
    const maxW = 406 - pad * 2;
    const maxH = 310;
    const scale = Math.min(maxW / artImg.width, maxH / artImg.height);
    const drawW = artImg.width * scale;
    const drawH = artImg.height * scale;
    const drawX = 622 + (406 - drawW) / 2;
    const drawY = 66 + (maxH - drawH) / 2;
    ctx.drawImage(artImg, drawX, drawY, drawW, drawH);
  }

  // Footer strip inside showcase
  ctx.fillStyle = '#d6dfef';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(`ID: ${dragon.id}`, 646, 404);

  const dateStr = new Date(dragon.dateHunt || Date.now()).toLocaleDateString('en-US');
  ctx.fillStyle = '#8fa1bf';
  ctx.font = '18px sans-serif';
  ctx.fillText(`${ownerUser?.username || 'Trainer'} • ${dateStr}`, 646, 432);

  return canvas.toBuffer('image/png');
}

module.exports = { renderDragonCard };
