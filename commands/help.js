const { EmbedBuilder } = require('discord.js');
const EMOJIS = require('../config/emojis');

module.exports = {
  name: 'help',
  execute: async (message) => {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🐉 Draconio — Guide & Commands')
      .setDescription(
        [
          '**Paano Maglaro:** Mag-chat para mag-level up ang dragons (max Lv. 100), mag-ipon ng Cash at Dragon Coins, mag-reroll ng Tier, at i-trade ang dragons/resources.',
          '',
          '`.help` — Tutorial & commands',
          '`.trade @user` — Trade dragons, Cash, o Dragon Coins (10s timeout)',
          '`.prefix <new>` — Palitan ang server prefix (needs ManageGuild)',
          '`.admin` — Owner-only UI panel',
          '`.lb` — Top 100 Money & Dragon Power (10/page)',
          '`.ci` / `.cu` — Customize Icon inventory',
          '`.shop` / `.shp` — Shop (Food, Potion, CI, Profile BG) + 12h Merchant',
          '`.dragon` / `.drag [id]` — Dragon stats & big showcase',
          '`.nest` — Nest stats viewer',
          '`.dex` — Dragon Index (10/page, rarity filter & sort)',
          '`.reroll` — Tier reroll & Tier Index',
          '`.profile` / `.prof` — Profile card + BG customization',
          `${EMOJIS.cash} Cash • ${EMOJIS.dragonCoins} Dragon Coins`,
        ].join('\n')
      );
    await message.reply({ embeds: [embed] });
  },
};
