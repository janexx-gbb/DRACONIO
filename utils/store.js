const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ guilds: {}, users: {}, serverXp: {} }, null, 2));
  }
}

function loadDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function saveDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function getUser(db, userId) {
  if (!db.users[userId]) {
    db.users[userId] = {
      cash: 0,
      dragonCoins: 0,
      xp: 0,
      playtimeMs: 0,
      lastSeen: Date.now(),
      customIcon: '',
      iconsOwned: [],
      backgroundsOwned: [],
      profileBg: '',
      perk: '',
      inventory: {},
      nest: [],
    };
  }
  return db.users[userId];
}

function getGuildPrefix(db, guildId, fallback = '.') {
  if (!guildId) return fallback;
  return db.guilds[guildId]?.prefix || fallback;
}

module.exports = { loadDb, saveDb, getUser, getGuildPrefix };
