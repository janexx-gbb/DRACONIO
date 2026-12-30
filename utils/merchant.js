const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;

const MERCHANT_POOL = [
  { id: 'm_food', name: 'Ancient Drake Feast', costDC: 300, type: 'food', value: 10_000 },
  { id: 'm_icon', name: 'Eclipse Sigil', costDC: 950, type: 'icon', value: '🌘' },
  { id: 'm_bg', name: 'Aurora Glass', costDC: 1600, type: 'bg', value: 'https://picsum.photos/seed/aurora/900/420' },
];

function getMerchantState(db) {
  const now = Date.now();
  if (!db.merchant || now - db.merchant.spawnedAt >= TWELVE_HOURS_MS) {
    db.merchant = {
      spawnedAt: now,
      nextSpawnAt: now + TWELVE_HOURS_MS,
      offers: MERCHANT_POOL,
    };
  }
  return db.merchant;
}

module.exports = { getMerchantState, TWELVE_HOURS_MS };
