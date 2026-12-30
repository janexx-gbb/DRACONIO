const { EmbedBuilder } = require('discord.js');
const { loadDb, getUser } = require('../utils/store');

module.exports = {
  name: 'ci',
  aliases: ['cu'],
  execute: async (message) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);
    const list = user.iconsOwned?.length ? user.iconsOwned.join(' ') : 'None (Available in events, shops & merchant)';

    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle('✨ Customize Icon Inventory')
      .setDescription(`Active: ${user.customIcon || 'None'}\nOwned: ${list}`);
    await message.reply({ embeds: [embed] });
  },
};
