const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const TIERS = require('../config/tiers');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { rollWeighted } = require('../utils/calc');

const COST_NO = 1e30; // 1No Cash

module.exports = {
  name: 'reroll',
  execute: async (message) => {
    let selectedIdx = 0;
    let showIndex = false;

    const buildEmbed = () => {
      const db = loadDb();
      const user = getUser(db, message.author.id);
      const dragon = user.nest?.[selectedIdx];

      if (showIndex) {
        return new EmbedBuilder()
          .setColor(0x9b59b6)
          .setTitle('🎲 Tier Index')
          .setDescription(
            TIERS.map((t) => `${t.icon} **${t.name}** x${t.multiplier} Income [${t.chancePct}%]`).join('\n')
          );
      }

      const currentTier = dragon?.tier ? TIERS.find((t) => t.key === dragon.tier) : null;
      return new EmbedBuilder()
        .setColor(0xf1c40f)
        .setTitle('🎲 Tier Reroll')
        .setDescription(
          [
            `**Selected Dragon:** ${dragon ? `${dragon.name} (\`${dragon.id}\`)` : 'None'}`,
            `**Current Tier:** ${currentTier ? `${currentTier.icon} ${currentTier.name}` : 'None'}`,
            '**Cost:** 1No Cash',
          ].join('\n')
        );
    };

    const row = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('rr_choose').setLabel('Choose Dragon').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('rr_roll').setLabel('Roll (1No)').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('rr_index').setLabel('Tier Index').setStyle(ButtonStyle.Primary)
      );

    const msg = await message.reply({ embeds: [buildEmbed()], components: [row()] });
    const collector = msg.createMessageComponentCollector({ time: 90_000 });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }
      const db = loadDb();
      const user = getUser(db, message.author.id);

      if (interaction.customId === 'rr_index') {
        showIndex = !showIndex;
      } else if (interaction.customId === 'rr_choose') {
        if (user.nest?.length) selectedIdx = (selectedIdx + 1) % user.nest.length;
      } else if (interaction.customId === 'rr_roll') {
        const dragon = user.nest?.[selectedIdx];
        if (!dragon) return interaction.reply({ content: 'Walang dragon sa Nest.', ephemeral: true });
        if ((user.cash || 0) < COST_NO) {
          return interaction.reply({ content: 'Kailangan ng 1No Cash para mag-reroll.', ephemeral: true });
        }
        user.cash -= COST_NO;
        const rolled = rollWeighted(TIERS);
        dragon.tier = rolled.key;
        saveDb(db);
        showIndex = false;
      }
      await interaction.update({ embeds: [buildEmbed()], components: [row()] });
    });
  },
};
