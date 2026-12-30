const DRAGONS = [
  {
    id: 1,
    key: 'azurak',
    name: 'Azurak',
    normal: { rarity: 'Rare', mps: 50_000, atk: 120, def: 90, icon: '<:Azurak:1585950959945908254>' },
    shiny: { rarity: 'Legendary', mps: 800_000, atk: 180, def: 135, icon: '<:ShinyAzurak:1585950962495922398>' },
  },
  {
    id: 2,
    key: 'solvarnix',
    name: 'Solvarnix',
    normal: { rarity: 'Rare', mps: 250_000, atk: 240, def: 170, icon: '<:Solvarnix:1585950954627272856>' },
    shiny: { rarity: 'Legendary', mps: 1_500_000, atk: 360, def: 255, icon: '<:ShinySolvarnix:1585950957491978441>' },
  },
  {
    id: 3,
    key: 'zephyrax',
    name: 'Zephyrax',
    normal: { rarity: 'Rare', mps: 700_000, atk: 420, def: 310, icon: '<:Zephyrax:1586208705748140282>' },
    shiny: { rarity: 'Mythic', mps: 25_000_000, atk: 630, def: 465, icon: '<:SZephyrax:1586208708352942181>' },
  },
  {
    id: 4,
    key: 'terravorn',
    name: 'Terravorn',
    normal: { rarity: 'Legendary', mps: 3_500_000, atk: 900, def: 780, icon: '<:Terravorn:1586208695690461287>' },
    shiny: { rarity: 'Divine', mps: 900_000_000, atk: 1350, def: 1170, icon: '<:STerravorn:1586208698718625936>' },
  },
  {
    id: 5,
    key: 'oblivexar',
    name: 'Oblivexar',
    normal: { rarity: 'Legendary', mps: 12_000_000, atk: 1650, def: 1200, icon: '<:Oblivexar:1586208701201518592>' },
    shiny: { rarity: 'Divine', mps: 5e9, atk: 2475, def: 1800, icon: '<:SOblivexar:1586208703411912836>' },
  },
  {
    id: 6,
    key: 'solmeryth',
    name: 'Solmeryth',
    normal: { rarity: 'Celestial', mps: 1e9, atk: 5200, def: 4100, icon: '<:Solmeryth:1586208710924042313>' },
    shiny: { rarity: 'Cosmic', mps: 6e11, atk: 7800, def: 6150, icon: '<:SSolmeryth:1586208713684033546>' },
  },
  {
    id: 7,
    key: 'asper_lumidrake',
    name: 'Asper Lumidrake',
    normal: { rarity: 'Divine', mps: 5e11, atk: 18000, def: 14500, icon: '<:AsperLumidrake:1586208716032843786>' },
    shiny: { rarity: 'Supreme', mps: 1.6e14, atk: 27000, def: 21750, icon: '<:SAsperLumidrake:1586208822517571644>' },
  },
];

module.exports = { DRAGONS };
