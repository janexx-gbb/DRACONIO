const { EmbedBuilder } = require('discord.js');
const { loadDb, getUser } = require('../utils/store');
const { getDragonStats } = require('../utils/calc');
const { getDragonArtUrl } = require('../utils/cdn');
const { formatNumber } = require('../utils/formatter');
const MUTATIONS = require('../config/mutations');
const EMOJIS = require('../config/emojis');

module.exports = {
  name: 'dragon',
  aliases: ['drag'],
  execute: async (message, args) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);
    if (!user.nest?.length) return message.reply('No dragons in your Nest yet.');

    const dragon = args[0]
      ? user.nest.find((d) => String(d.id).toLowerCase() === args[0].toLowerCase()) || user.nest[0]
      : user.nest.find((d) => d.id === user.equippedDragonId) || user.nest[0];

    const stats = getDragonStats(dragon);
    const mutObj = dragon.mutation ? MUTATIONS[dragon.mutation] : null;
    const mutText = mutObj ? `${mutObj.icon} ${mutObj.name}` : 'None';
    const tierText = stats.tierObj ? `${stats.tierObj.icon} ${stats.tierObj.name}` : '---';
    const displayName = `${dragon.shiny ? 'Shiny ' : ''}${dragon.name}`;
    const shinyBadge = dragon.shiny ? ` ${EMOJIS.shiny}` : '';
    const artUrl = getDragonArtUrl(dragon);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`Level ${dragon.level || 1} ${displayName}${shinyBadge}`)
      .setThumbnail(message.author.displayAvatarURL({ size: 256 }))
      .setDescription(
        [
          '**Details**',
          `Tier: ${tierText}`,
          `Rarity: ${dragon.rarity}`,
          `Mutation: ${mutText}`,
          `${EMOJIS.cash} Income: **${formatNumber(stats.mps)}/s**`,
          '',
          '**Stats**',
          `ATK: **${formatNumber(stats.atk)}**`,
          `DEF: **${formatNumber(stats.def)}**`,
          `SPD: **${stats.spd}**`,
        ].join('\n')
      )
      .setFooter({
        text: `Displaying dragon #${dragon.dexNumber || 1} • ID: ${dragon.id} • Hunted ${new Date(dragon.dateHunt || Date.now()).toLocaleDateString('en-US')}`,
      });

    if (artUrl && /^https?:\/\//i.test(artUrl)) {
      embed.setImage(artUrl);
    }

    await message.reply({ embeds: [embed] });
  },
};
