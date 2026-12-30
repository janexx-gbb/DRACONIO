const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { getUserTotals } = require('../utils/calc');
const { formatNumber, formatDuration } = require('../utils/formatter');
const PERKS = require('../config/perks');

module.exports = {
  name: 'profile',
  aliases: ['prof'],
  execute: async (message) => {
    const target = message.mentions.users.first() || message.author;
    const db = loadDb();
    const user = getUser(db, target.id);
    const totals = getUserTotals(user);

    const dragonList = (user.nest || [])
      .slice(0, 6)
      .map((d) => `${d.shiny ? '✨' : '🐉'} ${d.name} (Lv.${d.level || 1})`)
      .join(', ') || 'None';

    const bgUrl = user.profileBg || (user.perk && PERKS[user.perk]?.bgUrl) || 'https://picsum.photos/seed/default_bg/900/420';

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`${user.customIcon ? `${user.customIcon} ` : ''}${target.username}'s Profile`)
      .setThumbnail(target.displayAvatarURL({ size: 512 }))
      .setDescription(
        [
          `**User ID:** \`${target.id}\``,
          `**Name:** ${target.username}`,
          `**MPS:** ${formatNumber(totals.totalMps)}/s`,
          `**DP:** ${formatNumber(totals.totalPower)}`,
          `**Playtime:** ${formatDuration(user.playtimeMs || 0)}`,
          `**Dragons:** ${dragonList}`,
        ].join('\n')
      )
      .setImage(bgUrl);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prof_bg').setLabel('Customize BG').setStyle(ButtonStyle.Secondary)
    );

    const msg = await message.reply({ embeds: [embed], components: [row] });
    const collector = msg.createMessageComponentCollector({ time: 60_000 });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }
      const freshDb = loadDb();
      const freshUser = getUser(freshDb, message.author.id);
      const pool = [
        ...(freshUser.backgroundsOwned || []),
        ...(freshUser.perk && PERKS[freshUser.perk] ? [PERKS[freshUser.perk].bgUrl] : []),
      ];
      if (!pool.length) {
        return interaction.reply({
          content: 'Bumili muna ng Profile BG sa `.shop` (Page 4) o magkaroon ng Supporter/Beta/Staff perk.',
          ephemeral: true,
        });
      }
      const nextBg = pool[(pool.indexOf(freshUser.profileBg) + 1) % pool.length];
      freshUser.profileBg = nextBg;
      saveDb(freshDb);
      embed.setImage(nextBg);
      await interaction.update({ embeds: [embed] });
    });
  },
};
