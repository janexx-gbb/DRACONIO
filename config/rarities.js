const RARITIES = [
  { key: 'Rare', label: '𝚁𝚊𝚛𝚎', chancePct: 35, basePower: 1_700, color: 0x3498db },
  { key: 'Legendary', label: '𝙻𝚎𝚐𝚎𝚗𝚍𝚊𝚛𝚢', chancePct: 17, basePower: 6_000, color: 0xf1c40f },
  { key: 'Mythic', label: '𝙼𝚢𝚝𝚑𝚒𝚌', chancePct: 8.2, basePower: 20_000, color: 0xe67e22 },
  { key: 'Divine', label: '𝙳𝚒𝚟𝚒𝚗𝚎', chancePct: 2.1, basePower: 100_000, color: 0x9b59b6 },
  { key: 'Celestial', label: '𝙲𝚎𝚕𝚎𝚜𝚝𝚒𝚊𝚕', chancePct: 0.92, basePower: 1_000_000, color: 0x1abc9c },
  { key: 'Cosmic', label: '𝙲𝚘𝚜𝚖𝚒𝚌', chancePct: 0.21, basePower: 15_000_000, color: 0x2c3e50 },
  { key: 'Event', label: '𝙴𝚟𝚎𝚗𝚝', chancePct: 0.04, basePower: 1.5e12, color: 0xff69b4 },
  { key: 'Supreme', label: '𝚂𝚞𝚙𝚛𝚎𝚖𝚎', chancePct: 0.01, basePower: 5e8, color: 0xe74c3c },
  { key: 'Eternal', label: '𝙴𝚝𝚎𝚛𝚗𝚊𝚕', chancePct: 0.0527, basePower: 1e10, color: 0x00ffff },
  { key: 'Supremacy', label: '𝚂𝚞𝚙𝚛𝚎𝚖𝚊𝚌𝚢', chancePct: 0.01943, basePower: 1.5e14, color: 0xff0055 },
  { key: 'Paradox', label: '𝙿𝚊𝚛𝚊𝚍𝚘𝚡', chancePct: 0.0177, basePower: 6e10, color: 0x7f8c8d },
  { key: 'Boundless', label: '𝙱𝚘𝚞𝚗𝚍𝚕𝚎𝚜𝚜', chancePct: 0.0054, basePower: 8.5e11, color: 0xffffff },
  { key: 'The Unwritten', label: '𝚃𝚑𝚎 𝚄𝚗𝚠𝚛𝚒𝚝𝚝𝚎𝚗', chancePct: 0.00482, basePower: 1e15, color: 0x8e44ad },
  { key: 'Primordial', label: '𝙿𝚛𝚒𝚖𝚘𝚛𝚍𝚒𝚊𝚕', chancePct: 0.0001, basePower: 2.5e13, color: 0xd35400 },
];

const RARITY_MAP = Object.fromEntries(RARITIES.map((r) => [r.key, r]));

module.exports = { RARITIES, RARITY_MAP };
