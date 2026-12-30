const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { loadDb, saveDb, getUser } = require('../utils/store');
const { parseSuffix } = require('../utils/formatter');
const { DRAGONS } = require('../config/dragons');
const MUTATIONS = require('../config/mutations');

module.exports = {
  name: 'admin',
  execute: async (message, args, client) => {
    if (!client.ownerIds.includes(message.author.id)) {
      return message.reply('Owner-only command ito.');
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('adm_dragon').setLabel('Give Max-Tier Dragon').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('adm_money').setLabel('Give Cash & Coins').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('adm_mut').setLabel('Give Mutation').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('adm_xp_global').setLabel('Set Global XP').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('adm_xp_guild').setLabel('Set Server XP').setStyle(ButtonStyle.Secondary)
    );

    const embed = new EmbedBuilder()
      .setColor(0xe74c3c)
      .setTitle('🛡️ Draconio Admin Panel')
      .setDescription('Gamitin: `.admin [userId_or_self] [value]` o pindutin ang buttons para sa quick self-grant.');

    const msg = await message.reply({ embeds: [embed], components: [row] });
    const targetId = args[0] && /^\d+$/.test(args[0]) ? args[0] : message.author.id;
    const rawVal = args[1] || '1M';

    const collector = msg.createMessageComponentCollector({ time: 120_000 });
    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: 'You are not interacting this command', ephemeral: true });
      }

      const db = loadDb();
      const target = getUser(db, targetId);

      if (interaction.customId === 'adm_dragon') {
        const base = DRAGONS[DRAGONS.length - 1];
        target.nest.push({
          id: `DRG-${Date.now().toString(36).toUpperCase()}`,
          key: base.key,
          name: base.name,
          rarity: base.normal.rarity,
          level: 100,
          xp: 0,
          shiny: false,
          mutation: 'Universal',
          tier: 'Esekola',
          baseMps: base.normal.mps,
          baseAtk: base.normal.atk,
          baseDef: base.normal.def,
          spd: 1,
          dateHunt: new Date().toISOString(),
        });
        saveDb(db);
        return interaction.reply({ content: `Granted max-tier ${base.name} to <@${targetId}>.`, ephemeral: true });
      }

      if (interaction.customId === 'adm_money') {
        const amt = parseSuffix(rawVal) || 1_000_000;
        target.cash += amt;
        target.dragonCoins += 5_000;
        saveDb(db);
        return interaction.reply({ content: `Granted Cash & Coins to <@${targetId}>.`, ephemeral: true });
      }

      if (interaction.customId === 'adm_mut') {
        const mutKey = MUTATIONS[args[1]] ? args[1] : 'Universal';
        if (target.nest[0]) target.nest[0].mutation = mutKey;
        saveDb(db);
        return interaction.reply({ content: `Applied ${mutKey} mutation to <@${targetId}>'s first dragon.`, ephemeral: true });
      }

      if (interaction.customId === 'adm_xp_global') {
        target.xp = Number(rawVal) || 10_000;
        saveDb(db);
        return interaction.reply({ content: `Set Global XP for <@${targetId}> to ${target.xp}.`, ephemeral: true });
      }

      if (interaction.customId === 'adm_xp_guild' && message.guildId) {
        db.serverXp[message.guildId] = db.serverXp[message.guildId] || {};
        db.serverXp[message.guildId][targetId] = Number(rawVal) || 10_000;
        saveDb(db);
        return interaction.reply({ content: `Set Server XP for <@${targetId}>.`, ephemeral: true });
      }
    });
  },
};
