const { EmbedBuilder, AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { renderProfileCard } = require('../utils/profileCard');
const PERKS = require('../config/perks');

module.exports = {
  name: 'profile',
  aliases: ['prof'],
  execute: async (message) => {
    const target = message.mentions.users.first() || message.author;
    const db = loadDb();
    const user = getUser(db, target.id);

    let glassStyle = true;
    let highlightColor = '#e74c3c';
    let darkDisplayBg = true;

    const buildPayload = async () => {
      const freshDb = loadDb();
      const freshUser = getUser(freshDb, target.id);
      const defaultBg = freshUser.perk && PERKS[freshUser.perk]?.bgUrl ? PERKS[freshUser.perk].bgUrl : null;

      const buffer = await renderProfileCard(freshUser, target, {
        glassStyle,
        highlightColor,
        darkDisplayBg,
        defaultBg,
      });

      const file = new AttachmentBuilder(buffer, { name: 'profile.png' });
      const embed = new EmbedBuilder()
        .setColor(0xe74c3c)
        .setImage('attachment://profile.png');

      return { embeds: [embed], files: [file] };
    };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prof_glass').setLabel('Glass Style').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('prof_hl').setLabel('Highlight').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('prof_bg').setLabel('Background').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('prof_dark').setLabel('Display BG').setStyle(ButtonStyle.Secondary)
    );

    const initial = await buildPayload();
    const msg = await message.reply({ ...initial, components: [row] });

    const collector = msg.createMessageComponentCollector({ time: 90_000 });
    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }

      const freshDb = loadDb();
      const freshUser = getUser(freshDb, message.author.id);

      if (interaction.customId === 'prof_glass') glassStyle = !glassStyle;
      if (interaction.customId === 'prof_hl') {
        const palette = ['#e74c3c', '#3498db', '#9b59b6', '#2ecc71'];
        highlightColor = palette[(palette.indexOf(highlightColor) + 1) % palette.length];
      }
      if (interaction.customId === 'prof_dark') darkDisplayBg = !darkDisplayBg;
      if (interaction.customId === 'prof_bg') {
        const pool = [
          ...(freshUser.backgroundsOwned || []),
          ...(freshUser.perk && PERKS[freshUser.perk] ? [PERKS[freshUser.perk].bgUrl] : []),
        ];
        if (!pool.length) {
          return interaction.reply({
            content: 'Wala ka pang Profile BG. Bumili sa `.shop` (Page 4) o magkaroon ng perk.',
            ephemeral: true,
          });
        }
        freshUser.profileBg = pool[(pool.indexOf(freshUser.profileBg) + 1) % pool.length];
        saveDb(freshDb);
      }

      const next = await buildPayload();
      await interaction.update({ ...next, components: [row] });
    });
  },
};
