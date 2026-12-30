const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { t } = require('../utils/i18n');

module.exports = {
  name: 'lang',
  aliases: ['language'],
  execute: async (message, args) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);

    const pick = (args[0] || '').toLowerCase();
    if (pick === 'en' || pick === 'tl') {
      user.lang = pick;
      saveDb(db);
      return message.reply(t(pick, 'lang_set'));
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('lang_en').setLabel('English').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('lang_tl').setLabel('Tagalog').setStyle(ButtonStyle.Secondary)
    );

    const msg = await message.reply({
      content: `Current: **${(user.lang || 'en').toUpperCase()}** — Select language:`,
      components: [row],
    });

    const collector = msg.createMessageComponentCollector({ time: 30_000 });
    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }
      const nextLang = interaction.customId === 'lang_tl' ? 'tl' : 'en';
      const freshDb = loadDb();
      const freshUser = getUser(freshDb, message.author.id);
      freshUser.lang = nextLang;
      saveDb(freshDb);
      await interaction.update({ content: t(nextLang, 'lang_set'), components: [] });
    });
  },
};
