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
    if (!user.nest?.length) return message.reply('Wala ka pang dragon sa Nest.');

    const dragon = args[0]
      ? user.nest.find((d) => String(d.id).toLowerCase() === args[0].toLowerCase()) || user.nest[0]
      : user.nest[0];

    const stats = getDragonStats(dragon);
    const mutIcon = dragon.mutation && MUTATIONS[dragon.mutation] ? ` ${MUTATIONS[dragon.mutation].icon}` : '';
    const shinyBadge = dragon.shiny ? ` ${EMOJIS.shiny}` : '';
    const displayName = `${dragon.shiny ? 'Shiny ' : ''}${dragon.name}`;
    const tierLine = stats.tierObj ? `${stats.tierObj.icon} ${stats.tierObj.name}` : '---';

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setDescription(
        [
          `**Name:** ${displayName}${shinyBadge}${mutIcon}`,
          `**Tier:** ${tierLine}`,
          `**Rarity:** ${dragon.rarity}`,
          `**Level:** ${dragon.level || 1} / 100`,
          `${EMOJIS.cash} **${formatNumber(stats.mps)}/s**`,
          '',
          `**ATK:** ${formatNumber(stats.atk)}`,
          `**DEF:** ${formatNumber(stats.def)}`,
          `**SPD:** ${stats.spd}`,
          '',
          `**Date Hunt:** ${new Date(dragon.dateHunt || Date.now()).toLocaleDateString('en-US')}`,
          `**ID:** \`${dragon.id}\``,
        ].join('\n')
      )
      .setImage(getDragonArtUrl(dragon));

    await message.reply({ embeds: [embed] });
  },
};
