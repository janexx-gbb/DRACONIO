const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { DRAGONS } = require('../config/dragons');
const { loadDb, getUser } = require('../utils/store');

module.exports = {
  name: 'dex',
  execute: async (message) => {
    let rarityFilter = 'ALL';
    let sortAsc = true;
    let page = 0;

    const buildEmbed = () => {
      const db = loadDb();
      const user = getUser(db, message.author.id);
      const counts = {};
      for (const d of user.nest || []) {
        counts[d.key] = (counts[d.key] || 0) + 1;
      }

      let list = DRAGONS.filter((d) =>
        rarityFilter === 'ALL' ? true : d.normal.rarity === rarityFilter || d.shiny.rarity === rarityFilter
      );
      list = list.sort((a, b) => (sortAsc ? a.id - b.id : b.id - a.id));

      const totalPages = Math.max(1, Math.ceil(list.length / 10));
      page = Math.min(page, totalPages - 1);
      const slice = list.slice(page * 10, page * 10 + 10);

      const lines = slice.map((d, i) => {
        const qty = counts[d.key] ? ` x${counts[d.key]}` : '';
        return `${page * 10 + i + 1}. ${d.normal.icon} **${d.name}**${qty}`;
      });

      return new EmbedBuilder()
        .setColor(0x1abc9c)
        .setTitle(`📖 Draconio Dex (${rarityFilter}) — Page ${page + 1}/${totalPages}`)
        .setDescription(lines.join('\n') || 'Empty');
    };

    const row = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('dex_prev').setLabel('Prev').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
        new ButtonBuilder().setCustomId('dex_next').setLabel('Next').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('dex_sort').setLabel('Sort').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('dex_rar').setLabel('Rarity').setStyle(ButtonStyle.Secondary)
      );

    const msg = await message.reply({ embeds: [buildEmbed()], components: [row()] });
    const collector = msg.createMessageComponentCollector({ time: 90_000 });
    const rarities = ['ALL', 'Rare', 'Legendary', 'Mythic', 'Divine', 'Celestial', 'Cosmic', 'Supreme'];

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }
      if (interaction.customId === 'dex_prev') page = Math.max(0, page - 1);
      if (interaction.customId === 'dex_next') page += 1;
      if (interaction.customId === 'dex_sort') sortAsc = !sortAsc;
      if (interaction.customId === 'dex_rar') {
        rarityFilter = rarities[(rarities.indexOf(rarityFilter) + 1) % rarities.length];
        page = 0;
      }
      await interaction.update({ embeds: [buildEmbed()], components: [row()] });
    });
  },
};
