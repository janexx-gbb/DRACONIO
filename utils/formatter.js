const SUFFIXES = [
  '', 'K', 'M', 'B', 'T', 'Qd', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc',
  'Dd', 'Udc', 'Ddc', 'Td', 'Qad', 'Qid', 'Spd', 'Sxnd', 'Nod', 'Vg', 'Uvg', 'Quavg', 'Qiavg',
];

function formatNumber(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return '0';
  if (n < 1000) return Math.floor(n).toLocaleString('en-US');

  let tier = Math.floor(Math.log10(Math.abs(n)) / 3);
  if (tier >= SUFFIXES.length) tier = SUFFIXES.length - 1;
  const scaled = n / Math.pow(10, tier * 3);
  return `${scaled.toFixed(scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2)}${SUFFIXES[tier]}`;
}

function parseSuffix(input) {
  if (typeof input === 'number') return Number.isFinite(input) ? input : NaN;
  const match = String(input).trim().match(/^([0-9]*\.?[0-9]+)\s*([a-zA-Z]*)$/);
  if (!match) return NaN;
  const value = parseFloat(match[1]);
  const suffix = match[2];
  if (!suffix) return value;
  const idx = SUFFIXES.findIndex((s) => s.toLowerCase() === suffix.toLowerCase());
  if (idx === -1) return NaN;
  return value * Math.pow(10, idx * 3);
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}h ${m}m ${s}s`;
}

module.exports = { formatNumber, parseSuffix, formatDuration };
