const { EmbedBuilder } = require('discord.js');
const { loadDb, getUser } = require('../utils/store');
const { getDragonStats } = require('../utils/calc');
const { getDragonArtUrl } = require('../utils/cdn');
const { formatNumber } = require('../utils/formatter');
const MUTATIONS = require('../config/mutations');

module.exports = {
  name: 'nest',
  execute: async (message) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);
    if (!user.nest?.length) return message.reply('Walang laman ang Nest mo.');

    const dragon = user.nest[0];
    const stats = getDragonStats(dragon);
    const mutIcon = dragon.mutation && MUTATIONS[dragon.mutation] ? ` ${MUTATIONS[dragon.mutation].icon}` : '';
    const tierLine = stats.tierObj ? stats.tierObj.icon : '---';

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setDescription(
        [
          `**Name:** ${dragon.shiny ? 'Shiny ' : ''}${dragon.name}${mutIcon}`,
          `**Tier:** ${tierLine}`,
          `**Rarity:** ${dragon.rarity}`,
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
