const { EmbedBuilder } = require('discord.js');
const { DRAGONS } = require('../config/dragons');
const { RARITIES } = require('../config/rarities');
const MUTATIONS = require('../config/mutations');
const EMOJIS = require('../config/emojis');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { rollWeighted, rollSpeed, getDragonStats } = require('../utils/calc');
const { getDragonArtUrl } = require('../utils/cdn');
const { formatNumber } = require('../utils/formatter');
const { t } = require('../utils/i18n');

const SHINY_CHANCE_PCT = 0.05; // Harder than normal rarities

function pickDragonForRarity(rarityKey, isShiny) {
  const pool = DRAGONS.filter((d) =>
    isShiny ? d.shiny?.rarity === rarityKey : d.normal?.rarity === rarityKey
  );
  if (pool.length) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  // Fallback to closest matching pool if a rarity has no dedicated dragon yet
  return DRAGONS[Math.floor(Math.random() * DRAGONS.length)];
}

module.exports = {
  name: 'dh',
  execute: async (message) => {
    const db = loadDb();
    const user = getUser(db, message.author.id);
    const lang = user.lang || 'en';

    const rolledRarity = rollWeighted(RARITIES);
    const isShiny = Math.random() * 100 < SHINY_CHANCE_PCT;
    const baseDragon = pickDragonForRarity(rolledRarity.key, isShiny);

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
      dexNumber: baseDragon.id,
      key: baseDragon.key,
      name: baseDragon.name,
      rarity: variant?.rarity || rolledRarity.key,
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
    const dragonIcon = variant.icon || '🐉';
    const mutIcon = rolledMutation && MUTATIONS[rolledMutation] ? ` ${MUTATIONS[rolledMutation].icon}` : '';
    const shinyIcon = isShiny ? ` ${EMOJIS.shiny}` : '';
    const artUrl = getDragonArtUrl(dragonObj);

    const embed = new EmbedBuilder()
      .setColor(rolledRarity.color || 0x5865f2)
      .setTitle(`${dragonIcon} ${t(lang, 'hunted')}: ${isShiny ? 'Shiny ' : ''}${dragonObj.name}${shinyIcon}${mutIcon}`)
      .setDescription(
        [
          `**${t(lang, 'rarity')}:** ${rolledRarity.label}`,
          `**${t(lang, 'mutation')}:** ${rolledMutation || 'None'}`,
          `${EMOJIS.cash} **${formatNumber(stats.mps)}/s** • **SPD:** ${stats.spd}`,
          `**ID:** \`${dragonObj.id}\``,
        ].join('\n')
      );

    if (artUrl && /^https?:\/\//i.test(artUrl)) {
      embed.setImage(artUrl);
    }

    await message.reply({ embeds: [embed] });
  },
};
