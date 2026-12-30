const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { getDragonStats, getUserTotals } = require('./calc');
const { getDragonArtUrl } = require('./cdn');
const { formatNumber } = require('./formatter');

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

async function renderProfileCard(userObj, discordUser, options = {}) {
  const width = 960;
  const height = 440;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  const totals = getUserTotals(userObj);
  const equipped = (userObj.nest || []).find(
    (d) => d.id === userObj.equippedDragonId || d.equipped === true
  );

  // Background
  const bgImg = await safeLoadImage(userObj.profileBg || options.defaultBg);
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#141824');
    grad.addColorStop(1, '#272f46');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Dark overlay + Glass style
  const glassAlpha = options.glassStyle ? 0.62 : 0.42;
  ctx.fillStyle = `rgba(10, 12, 18, ${glassAlpha})`;
  ctx.fillRect(0, 0, width, height);

  const accent = options.highlightColor || '#e74c3c';

  // Left Glass Panel (Profile + Stats)
  roundRect(ctx, 28, 28, 535, 384, 22);
  ctx.fillStyle = 'rgba(20, 24, 34, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Avatar (Left)
  const avatarImg = await safeLoadImage(discordUser.displayAvatarURL({ extension: 'png', size: 256 }));
  roundRect(ctx, 52, 54, 108, 108, 18);
  ctx.save();
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(avatarImg, 52, 54, 108, 108);
  } else {
    ctx.fillStyle = '#333';
    ctx.fillRect(52, 54, 108, 108);
  }
  ctx.restore();

  // Name
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(discordUser.username, 180, 102);

  ctx.fillStyle = '#b8c0d4';
  ctx.font = '18px sans-serif';
  ctx.fillText(`ID: ${discordUser.id}`, 180, 136);

  // Stats rows (MPS, Total DP, Dragon coins)
  const stats = [
    ['MPS', `${formatNumber(totals.totalMps)}/s`],
    ['Total DP', formatNumber(totals.totalPower)],
    ['Dragon coins', formatNumber(userObj.dragonCoins || 0)],
  ];

  let y = 212;
  for (const [label, val] of stats) {
    roundRect(ctx, 52, y - 34, 486, 56, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();

    ctx.fillStyle = '#d0d7e6';
    ctx.font = '600 22px sans-serif';
    ctx.fillText(`${label}:`, 70, y + 2);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(val, 520, y + 2);
    ctx.textAlign = 'left';
    y += 74;
  }

  // Right Panel: Display Dragon ONLY if equipped
  roundRect(ctx, 590, 28, 342, 384, 22);
  ctx.fillStyle = options.darkDisplayBg ? 'rgba(12, 14, 20, 0.88)' : 'rgba(20, 24, 34, 0.65)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();

  if (equipped) {
    const artImg = await safeLoadImage(getDragonArtUrl(equipped));
    const dStats = getDragonStats(equipped);

    if (artImg) {
      ctx.drawImage(artImg, 625, 58, 272, 240);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`${equipped.shiny ? 'Shiny ' : ''}${equipped.name}`, 616, 342);

    ctx.fillStyle = '#c5cde0';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Lv. ${equipped.level || 1} • ${formatNumber(dStats.mps)}/s`, 616, 374);
  }

  return canvas.toBuffer('image/png');
}

module.exports = { renderProfileCard };
