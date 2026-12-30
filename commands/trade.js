const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { formatNumber } = require('../utils/formatter');
const EMOJIS = require('../config/emojis');

module.exports = {
  name: 'trade',
  execute: async (message) => {
    const target = message.mentions.users.first();
    if (!target || target.bot || target.id === message.author.id) {
      return message.reply('I-mention ang ibang user: `.trade @user`');
    }

    let offerCash = 0;
    let offerCoins = 0;

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('tr_cash_1k').setLabel('+1K Cash').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('tr_coins_100').setLabel('+100 Coins').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('tr_accept').setLabel('Accept').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('tr_cancel').setLabel('Cancel').setStyle(ButtonStyle.Danger)
    );

    const embed = new EmbedBuilder()
      .setColor(0xf1c40f)
      .setTitle('🤝 Draconio Trade (10s Timeout)')
      .setDescription(
        `${message.author} ➡️ ${target}\n` +
        `${EMOJIS.cash} Cash: **${formatNumber(offerCash)}**\n` +
        `${EMOJIS.dragonCoins} Dragon Coins: **${formatNumber(offerCoins)}**`
      );

    const msg = await message.reply({ embeds: [embed], components: [row] });
    const collector = msg.createMessageComponentCollector({ time: 10_000 });

    collector.on('collect', async (interaction) => {
      if (![message.author.id, target.id].includes(interaction.user.id)) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }

      if (interaction.customId === 'tr_cash_1k' && interaction.user.id === message.author.id) {
        offerCash += 1_000;
      } else if (interaction.customId === 'tr_coins_100' && interaction.user.id === message.author.id) {
        offerCoins += 100;
      } else if (interaction.customId === 'tr_cancel') {
        collector.stop('cancelled');
        return interaction.update({ content: 'Trade cancelled.', components: [] });
      } else if (interaction.customId === 'tr_accept' && interaction.user.id === target.id) {
        const db = loadDb();
        const sender = getUser(db, message.author.id);
        const receiver = getUser(db, target.id);
        if (sender.cash < offerCash || sender.dragonCoins < offerCoins) {
          return interaction.reply({ content: 'Kul ang balance ng sender.', ephemeral: true });
        }
        sender.cash -= offerCash;
        receiver.cash += offerCash;
        sender.dragonCoins -= offerCoins;
        receiver.dragonCoins += offerCoins;
        saveDb(db);
        collector.stop('done');
        return interaction.update({ content: '✅ Trade completed!', components: [] });
      }

      embed.setDescription(
        `${message.author} ➡️ ${target}\n` +
        `${EMOJIS.cash} Cash: **${formatNumber(offerCash)}**\n` +
        `${EMOJIS.dragonCoins} Dragon Coins: **${formatNumber(offerCoins)}**`
      );
      await interaction.update({ embeds: [embed], components: [row] });
    });

    collector.on('end', async (_, reason) => {
      if (reason !== 'done' && reason !== 'cancelled') {
        await msg.edit({ content: '⏱️ Trade auto-cancelled (no response in 10s).', components: [] }).catch(() => {});
      }
    });
  },
};
