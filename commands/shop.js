const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const SHOP = require('../config/shop');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { getMerchantState, TWELVE_HOURS_MS } = require('../utils/merchant');
const { formatDuration } = require('../utils/formatter');
const EMOJIS = require('../config/emojis');

module.exports = {
  name: 'shop',
  aliases: ['shp'],
  execute: async (message) => {
    let page = 1;
    let merchantView = false;

    const buildEmbed = () => {
      const db = loadDb();
      if (merchantView) {
        const m = getMerchantState(db);
        saveDb(db);
        const rem = formatDuration(m.nextSpawnAt - Date.now());
        return new EmbedBuilder()
          .setColor(0xe67e22)
          .setTitle(`🧳 Traveling Merchant (Next in ${rem})`)
          .setDescription(
            m.offers.map((o, i) => `${i + 1}. **${o.name}** — ${EMOJIS.dragonCoins} ${o.costDC}`).join('\n')
          );
      }

      const cat = SHOP[page];
      return new EmbedBuilder()
        .setColor(0x2ecc71)
        .setTitle(`🛒 Shop — Page ${page}/4: ${cat.name}`)
        .setDescription(
          cat.items.map((item, i) => `${i + 1}. **${item.name}** — ${EMOJIS.dragonCoins} ${item.costDC} (${item.desc})`).join('\n')
        );
    };

    const row = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('shp_1').setLabel('Food').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('shp_2').setLabel('Potion').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('shp_3').setLabel('CI').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('shp_4').setLabel('Profile BG').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId('shp_m').setLabel(merchantView ? 'Back to Shop' : 'Merchant').setStyle(ButtonStyle.Primary)
      );

    const buyRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('shp_buy_1').setLabel('Buy #1').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('shp_buy_2').setLabel('Buy #2').setStyle(ButtonStyle.Success)
    );

    const msg = await message.reply({ embeds: [buildEmbed()], components: [row(), buyRow] });
    const collector = msg.createMessageComponentCollector({ time: 90_000 });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }

      const db = loadDb();
      const user = getUser(db, message.author.id);

      if (interaction.customId.startsWith('shp_') && ['1', '2', '3', '4'].includes(interaction.customId.slice(-1))) {
        merchantView = false;
        page = Number(interaction.customId.slice(-1));
      } else if (interaction.customId === 'shp_m') {
        merchantView = !merchantView;
      } else if (interaction.customId.startsWith('shp_buy_')) {
        const idx = Number(interaction.customId.split('_')[2]) - 1;
        const list = merchantView ? getMerchantState(db).offers : SHOP[page].items;
        const item = list[idx];
        if (!item) return interaction.reply({ content: 'Walang item diyan.', ephemeral: true });
        if ((user.dragonCoins || 0) < item.costDC) {
          return interaction.reply({ content: 'Kul ang Dragon Coins mo.', ephemeral: true });
        }
        user.dragonCoins -= item.costDC;
        if (item.type === 'icon' || page === 3) {
          user.iconsOwned.push(item.icon || item.value);
          user.customIcon = item.icon || item.value;
        } else if (item.type === 'bg' || page === 4) {
          user.backgroundsOwned.push(item.bgUrl || item.value);
          user.profileBg = item.bgUrl || item.value;
        } else {
          user.inventory[item.id] = (user.inventory[item.id] || 0) + 1;
        }
        saveDb(db);
        await interaction.reply({ content: `✅ Binili ang **${item.name}**!`, ephemeral: true });
      }

      await msg.edit({ embeds: [buildEmbed()], components: [row(), buyRow] });
    });
  },
};
