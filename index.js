require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { loadDb, saveDb, getUser, getGuildPrefix } = require('./utils/store');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();
client.ownerIds = (process.env.OWNER_IDS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const commandsDir = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsDir).filter((f) => f.endsWith('.js'))) {
  const cmd = require(path.join(commandsDir, file));
  client.commands.set(cmd.name, cmd);
  for (const alias of cmd.aliases || []) client.commands.set(alias, cmd);
}

client.once('ready', () => {
  console.log(`Draconio online as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const db = loadDb();
  const user = getUser(db, message.author.id);

  // Playtime & per-message dragon leveling (max Lv. 100)
  const now = Date.now();
  const delta = Math.min(60_000, Math.max(0, now - (user.lastSeen || now)));
  user.playtimeMs = (user.playtimeMs || 0) + delta;
  user.lastSeen = now;
  user.xp = (user.xp || 0) + 10;

  if (message.guildId) {
    db.serverXp[message.guildId] = db.serverXp[message.guildId] || {};
    db.serverXp[message.guildId][message.author.id] =
      (db.serverXp[message.guildId][message.author.id] || 0) + 10;
  }

  for (const dragon of user.nest || []) {
    if ((dragon.level || 1) < 100) {
      dragon.xp = (dragon.xp || 0) + 15;
      const needed = (dragon.level || 1) * 100;
      if (dragon.xp >= needed) {
        dragon.xp -= needed;
        dragon.level = (dragon.level || 1) + 1;
      }
    }
  }

  const prefix = getGuildPrefix(db, message.guildId, process.env.DEFAULT_PREFIX || '.');
  saveDb(db);

  if (!message.content.startsWith(prefix)) return;
  const args = message.content.slice(prefix.length).trim().split(/\s+/);
  const cmdName = (args.shift() || '').toLowerCase();
  const command = client.commands.get(cmdName);
  if (!command) return;

  try {
    await command.execute(message, args, client);
  } catch (err) {
    console.error(err);
    await message.reply('May error sa pag-execute ng command.').catch(() => {});
  }
});

client.login(process.env.DISCORD_TOKEN);
