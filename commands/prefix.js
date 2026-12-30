const { PermissionsBitField } = require('discord.js');
const { loadDb, saveDb } = require('../utils/store');

module.exports = {
  name: 'prefix',
  execute: async (message, args) => {
    if (!message.guild) return message.reply('Server-only command ito.');
    const botMember = message.guild.members.me;
    if (!botMember?.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return message.reply('Kailangan ng bot ng **Manage Server** permission para magpalit ng prefix.');
    }
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
      return message.reply('Kailangan mo ng **Manage Server** permission.');
    }
    const next = args[0];
    if (!next || next.length > 5) return message.reply('Gamitin: `.prefix <1-5 chars>`');

    const db = loadDb();
    db.guilds[message.guild.id] = { ...(db.guilds[message.guild.id] || {}), prefix: next };
    saveDb(db);
    await message.reply(`Prefix updated to \`${next}\`.`);
  },
};
