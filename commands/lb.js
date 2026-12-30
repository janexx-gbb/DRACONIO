const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { loadDb } = require('../utils/store');
const { getUserTotals } = require('../utils/calc');
const { formatNumber } = require('../utils/formatter');

module.exports = {
  name: 'lb',
  execute: async (message) => {
    let mode = 'money'; // 'money' | 'power'
    let page = 0;

    const buildEmbed = () => {
      const db = loadDb();
      const entries = Object.entries(db.users || {})
        .map(([id, u]) => {
          const totals = getUserTotals(u);
          return {
            id,
            icon: u.customIcon || '',
            money: u.cash || 0,
            power: totals.totalPower,
          };
        })
        .sort((a, b) => (mode === 'money' ? b.money - a.money : b.power - a.power))
        .slice(0, 100);

      const start = page * 10;
      const slice = entries.slice(start, start + 10);
      const lines = slice.map((entry, idx) => {
        const rank = start + idx + 1;
        const iconPart = entry.icon ? `${entry.icon} ` : '';
        const val = mode === 'money' ? formatNumber(entry.money) : formatNumber(entry.power);
        return `${rank}. ${iconPart}<@${entry.id}> | ${val} |`;
      });

      return new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`🏆 Top 100 ${mode === 'money' ? 'Money' : 'Dragon Power'} (Page ${page + 1}/10)`)
        .setDescription(lines.join('\n') || 'No entries yet.');
    };

    const row = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('lb_mode').setLabel('Switch Money/Power').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('lb_prev').setLabel('Prev').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
        new ButtonBuilder().setCustomId('lb_next').setLabel('Next').setStyle(ButtonStyle.Secondary).setDisabled(page >= 9)
      );

    const msg = await message.reply({ embeds: [buildEmbed()], components: [row()] });
    const collector = msg.createMessageComponentCollector({ time: 60_000 });
    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }
      if (interaction.customId === 'lb_mode') mode = mode === 'money' ? 'power' : 'money';
      if (interaction.customId === 'lb_prev') page = Math.max(0, page - 1);
      if (interaction.customId === 'lb_next') page = Math.min(9, page + 1);
      await interaction.update({ embeds: [buildEmbed()], components: [row()] });
    });
  },
};
