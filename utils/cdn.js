const CDN_BASE = process.env.CDN_BASE || 'https://cdn.jsdelivr.net/gh/YOUR_USER/draconio@main/assets/dragons';

function getDragonArtUrl(dragon) {
  if (dragon.cdnUrl) return dragon.cdnUrl;
  const prefix = dragon.shiny ? 'shiny_' : '';
  const slug = String(dragon.key || dragon.name || 'dragon')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `${CDN_BASE}/${prefix}${slug}.png`;
}

module.exports = { getDragonArtUrl };
