const { EmbedBuilder } = require('discord.js');
const { DRAGONS } = require('../config/dragons');
const { RARITIES } = require('../config/rarities');
const MUTATIONS = require('../config/mutations');
const EMOJIS = require('../config/emojis');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { rollWeighted, rollSpeed, getDragonStats } = require('../utils/calc');
const { getDragonArtUrl } = require('../utils/cdn');
const { formatNumber } = require('../utils/formatter');

const SHINY_CHANCE_PCT = 0.25; // Harder than normal rarities

module.exports = {
  name: 'dh',
  execute: async (message) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);

    const baseDragon = DRAGONS[Math.floor(Math.random() * DRAGONS.length)];
    const rolledRarity = rollWeighted(RARITIES);
    const isShiny = Math.random() * 100 < SHINY_CHANCE_PCT;

    // Mutations are NOT affected by Luck upgrades
    const mutList = Object.values(MUTATIONS);
    const mutRoll = Math.random() * 100;
    let acc = 0;
    let rolledMutation = null;
    for (const m of mutList) {
      acc += m.chancePct;
      if (mutRoll <= acc) {
        rolledMutation = m.key || m.name;
        break;
      }
    }

    const variant = isShiny ? baseDragon.shiny : baseDragon.normal;
    const dragonObj = {
      id: `DRG-${Date.now().toString(36).toUpperCase()}`,
      key: baseDragon.key,
      name: baseDragon.name,
      rarity: rolledRarity.key,
      level: 1,
      xp: 0,
      shiny: isShiny,
      mutation: rolledMutation,
      tier: null,
      baseMps: variant.mps,
      baseAtk: variant.atk,
      baseDef: variant.def,
      spd: rollSpeed(),
      dateHunt: new Date().toISOString(),
    };

    user.nest.push(dragonObj);
    user.dragonCoins = (user.dragonCoins || 0) + 15;
    saveDb(db);

    const stats = getDragonStats(dragonObj);
    const mutIcon = rolledMutation && MUTATIONS[rolledMutation] ? ` ${MUTATIONS[rolledMutation].icon}` : '';
    const shinyIcon = isShiny ? ` ${EMOJIS.shiny}` : '';

    const embed = new EmbedBuilder()
      .setColor(rolledRarity.color || 0x5865f2)
      .setTitle(`🐉 Hunted: ${isShiny ? 'Shiny ' : ''}${dragonObj.name}${shinyIcon}${mutIcon}`)
      .setDescription(
        [
          `**Rarity:** ${rolledRarity.label}`,
          `**Mutation:** ${rolledMutation || 'None'}`,
          `${EMOJIS.cash} **${formatNumber(stats.mps)}/s** • **SPD:** ${stats.spd}`,
          `**ID:** \`${dragonObj.id}\``,
        ].join('\n')
      )
      .setImage(getDragonArtUrl(dragonObj));

    await message.reply({ embeds: [embed] });
  },
};
