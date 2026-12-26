// DEADBITE — static game data: world layout, zones, strains, weapons and bosses.

export const WORLD = {
  half: 110,
  bound: 101,
  hubRadius: 17,
  start: { x: 0, z: 10, yaw: 0 },
};

export const RARITY = {
  common: { label: 'COMMON', color: '#c9cec7' },
  uncommon: { label: 'UNCOMMON', color: '#7bdc7b' },
  rare: { label: 'RARE', color: '#4db7ff' },
  epic: { label: 'EPIC', color: '#c98cff' },
  legendary: { label: 'LEGENDARY', color: '#ffb347' },
};

export const STRAINS = {
  shambler: {
    id: 'shambler', name: 'SHAMBLER', power: 'GRAVE STRENGTH', color: '#a8e063', glyph: 'skull',
    desc: '+12% weapon damage per rank',
    immune: 'IMMUNE TO SHAMBLER BITES',
    xp: 22, hp: 74, speed: 1.75, radius: 0.46, height: 1.82, bite: 11, swipe: 8, scale: 1,
  },
  runner: {
    id: 'runner', name: 'RUNNER', power: 'FERAL SURGE', color: '#ffd23f', glyph: 'bolt',
    desc: '+7% move speed · +15 stamina per rank',
    immune: 'IMMUNE TO RUNNER BITES',
    xp: 26, hp: 56, speed: 4.15, radius: 0.42, height: 1.72, bite: 10, swipe: 7, scale: 0.96,
  },
  spitter: {
    id: 'spitter', name: 'SPITTER', power: 'VENOM BLOOD', color: '#4de08a', glyph: 'drop',
    desc: 'Shots corrode enemies · slow health regen per rank',
    immune: 'IMMUNE TO SPITTER BITES',
    xp: 28, hp: 66, speed: 1.95, radius: 0.48, height: 1.86, bite: 13, swipe: 8, scale: 1.02,
  },
  brute: {
    id: 'brute', name: 'BRUTE', power: 'CARAPACE', color: '#ff864d', glyph: 'shield',
    desc: '+8% damage resistance · +10 max HP per rank',
    immune: 'IMMUNE TO BRUTE BITES',
    xp: 46, hp: 185, speed: 1.95, radius: 0.72, height: 2.32, bite: 20, swipe: 15, scale: 1.24,
  },
};

export const STRAIN_ORDER = ['shambler', 'runner', 'spitter', 'brute'];

export const WEAPONS = {
  m9: {
    id: 'm9', name: 'M9 SCAVENGER', slot: 'sidearm', type: 'pistol', tier: 0, rarity: 'common',
    damage: 22, pellets: 1, rpm: 300, mag: 12, reserve: 96, reload: 1.05, spread: 0.011, auto: false,
    tracer: '#ffe6a3', desc: 'Reliable 9mm sidearm. Never runs out of style.',
  },
  viper: {
    id: 'viper', name: 'VIPER .45', slot: 'sidearm', type: 'pistol', tier: 1, rarity: 'uncommon',
    damage: 33, pellets: 1, rpm: 330, mag: 12, reserve: 108, reload: 0.95, spread: 0.010, auto: false,
    tracer: '#ffd27a', desc: 'Hard-hitting .45 with a tuned trigger.',
  },
  judge: {
    id: 'judge', name: 'JUDGE HAND CANNON', slot: 'sidearm', type: 'revolver', tier: 2, rarity: 'rare',
    damage: 64, pellets: 1, rpm: 185, mag: 6, reserve: 54, reload: 1.25, spread: 0.016, auto: false,
    tracer: '#ffb46b', desc: 'Six rounds. Six reasons.',
  },
  hx9: {
    id: 'hx9', name: 'HX-9 PULSE', slot: 'sidearm', type: 'pulse', tier: 3, rarity: 'epic',
    damage: 36, pellets: 1, rpm: 430, mag: 18, reserve: 144, reload: 0.9, spread: 0.008, auto: true,
    tracer: '#65e6ff', desc: 'Prototype pulse sidearm. Automatic, accurate, vicious.',
  },
  compact: {
    id: 'compact', name: 'COMPACT SMG', slot: 'primary', type: 'smg', tier: 0, rarity: 'uncommon',
    damage: 15, pellets: 1, rpm: 640, mag: 28, reserve: 168, reload: 1.4, spread: 0.022, auto: true,
    tracer: '#ffe6a3', desc: 'A spray-and-pray starter with plenty of rounds.',
  },
  ranger: {
    id: 'ranger', name: 'RANGER CARBINE', slot: 'primary', type: 'rifle', tier: 1, rarity: 'rare',
    damage: 29, pellets: 1, rpm: 360, mag: 24, reserve: 144, reload: 1.55, spread: 0.012, auto: true,
    tracer: '#ffdf9a', desc: 'Balanced carbine. Rewards controlled bursts.',
  },
  breacher: {
    id: 'breacher', name: 'BREACHER 12G', slot: 'primary', type: 'shotgun', tier: 1, rarity: 'rare',
    damage: 12, pellets: 7, rpm: 78, mag: 6, reserve: 36, reload: 2.0, spread: 0.08, auto: false,
    tracer: '#ffc27a', desc: 'Seven pellets of close-range persuasion.',
  },
  vector: {
    id: 'vector', name: 'VECTOR-9', slot: 'primary', type: 'smg', tier: 2, rarity: 'epic',
    damage: 22, pellets: 1, rpm: 800, mag: 34, reserve: 204, reload: 1.35, spread: 0.017, auto: true,
    tracer: '#ffe0a0', desc: 'A bullet hose with surgical ambitions.',
  },
  warden: {
    id: 'warden', name: 'WARDEN LMG', slot: 'primary', type: 'lmg', tier: 3, rarity: 'epic',
    damage: 32, pellets: 1, rpm: 620, mag: 60, reserve: 240, reload: 2.5, spread: 0.026, auto: true,
    tracer: '#ffd08a', desc: 'Sixty rounds of "stay down".',
  },
  hx7: {
    id: 'hx7', name: 'HX-7 PULSE RIFLE', slot: 'primary', type: 'pulse', tier: 4, rarity: 'legendary',
    damage: 48, pellets: 1, rpm: 460, mag: 30, reserve: 210, reload: 1.45, spread: 0.007, auto: true,
    tracer: '#65e6ff', desc: 'Helix prototype. The strongest gun left on Earth.',
  },
};
for (const w of Object.values(WEAPONS)) {
  w.burstDps = w.damage * w.pellets * w.rpm / 60;
}

export const CRATE_LOOT = {
  hub: { primary: ['compact'], sidearm: [] },
  1: { primary: ['ranger', 'breacher', 'compact'], sidearm: ['viper'] },
  2: { primary: ['vector', 'ranger', 'breacher'], sidearm: ['viper', 'judge'] },
  3: { primary: ['warden', 'vector', 'breacher'], sidearm: ['judge', 'hx9'] },
  4: { primary: ['hx7', 'warden', 'vector'], sidearm: ['hx9', 'judge'] },
};

export const BOSS_DROPS = {
  warden: 'ranger',
  butcher: 'vector',
  voltaic: 'warden',
  overmind: 'hx7',
};

export const BOSS_POWERS = {
  warden: { id: 'bulwark', name: 'TIDEBREAKER', desc: '+25 max HP · -10% damage taken', color: '#5ad7e8' },
  butcher: { id: 'bloodrage', name: "BUTCHER'S EDGE", desc: '+18% weapon damage', color: '#ff6b57' },
  voltaic: { id: 'overcharge', name: 'OVERCHARGE', desc: 'Every 5th shot chains lightning', color: '#8b8cff' },
  overmind: { id: 'apex', name: 'APEX PREDATOR', desc: '+25% damage · -25% damage taken', color: '#ffb347' },
};

export const ZONES = {
  hub: {
    id: 'hub', name: 'HAVEN OUTPOST', label: 'HAVEN OUTPOST', tag: 'SAFE ZONE', level: 'SAFE',
    short: 'HAVEN', color: '#ffb347', center: [0, 0], tier: 0, danger: 'No infected within the perimeter',
  },
  harbor: {
    id: 'harbor', name: 'HARBOR DOCKS', label: 'HARBOR DOCKS', tag: 'TIDAL RUINS', level: '01 — 02',
    short: 'HARBOR', color: '#5ad7e8', center: [-68, 16], tier: 1, crateTier: 1,
    danger: 'Shamblers · Spitters',
    boss: {
      id: 'warden', name: 'THE DROWNED WARDEN', title: 'TIDEBOUND EXECUTIONER', strain: 'brute',
      hp: 880, speed: 2.5, scale: 2.05, radius: 1.25, height: 3.8, home: [-68, 16], aggro: 17,
      swipe: 22, bite: 24, xp: 320, color: '#5ad7e8', bitePower: 'bulwark',
    },
    survivor: {
      id: 'maya', name: 'MAYA REYES', role: 'Harbor Engineer', pos: [-58, -21],
      perk: 'SCAVENGER ROUNDS', perkDesc: '+50% ammo capacity · refills reserves', color: '#ffd166',
    },
    ambient: {
      fog: '#b9785d', skyTop: '#1d3858', skyHorizon: '#f6a35f', skyBottom: '#5a3b3c',
      sun: '#ffd3a1', hemiSky: '#ffd9b8', hemiGround: '#3c3039', sunIntensity: 2.5,
      hemiIntensity: 1.15, fogDensity: 0.011, stars: 0.12, particle: '#ffd08a',
    },
  },
  pines: {
    id: 'pines', name: 'PINE RIDGE', label: 'PINE RIDGE', tag: 'FORGOTTEN WOODS', level: '02 — 03',
    short: 'PINES', color: '#8bd46b', center: [8, -68], tier: 2, crateTier: 2,
    danger: 'Shamblers · Runners · Spitters',
    boss: {
      id: 'butcher', name: 'THE BUTCHER', title: 'LUMBER CAMP MANIAC', strain: 'brute',
      hp: 1280, speed: 3.25, scale: 2.15, radius: 1.25, height: 3.9, home: [8, -68], aggro: 17,
      swipe: 25, bite: 28, xp: 420, color: '#ff7d57', bitePower: 'bloodrage',
    },
    survivor: {
      id: 'cole', name: 'COLE VANCE', role: 'Forest Ranger', pos: [-17, -55],
      perk: 'RANGER STRIDE', perkDesc: '+12% movement speed · +25 stamina', color: '#8bd46b',
    },
    ambient: {
      fog: '#8da18e', skyTop: '#3e5d70', skyHorizon: '#e5bb90', skyBottom: '#3c4a3c',
      sun: '#ffe0b5', hemiSky: '#dbe7d5', hemiGround: '#2e3a2b', sunIntensity: 2.1,
      hemiIntensity: 1.05, fogDensity: 0.014, stars: 0.05, particle: '#d8e6b8',
    },
  },
  neon: {
    id: 'neon', name: 'NEON DISTRICT', label: 'NEON DISTRICT', tag: 'DEAD CITY', level: '03 — 04',
    short: 'NEON', color: '#ff5ad1', center: [68, 2], tier: 3, crateTier: 3,
    danger: 'Runners · Spitters · Brutes',
    boss: {
      id: 'voltaic', name: 'VOLTAIC', title: 'THE LIVE WIRE', strain: 'runner',
      hp: 1680, speed: 3.0, scale: 2.1, radius: 1.25, height: 3.8, home: [68, 4], aggro: 18,
      swipe: 27, bite: 30, xp: 540, color: '#9d8cff', bitePower: 'overcharge',
    },
    survivor: {
      id: 'nyx', name: 'NYX', role: 'Underground Hacker', pos: [53, -14],
      perk: 'BLACK MARKET CACHE', perkDesc: 'Loot rolls one tier higher · grants HX-9 Pulse', color: '#ff5ad1',
    },
    ambient: {
      fog: '#2d1c52', skyTop: '#070516', skyHorizon: '#8d2b79', skyBottom: '#130a2a',
      sun: '#a89bff', hemiSky: '#8e83ff', hemiGround: '#1c0e2d', sunIntensity: 0.95,
      hemiIntensity: 0.95, fogDensity: 0.013, stars: 0.85, particle: '#ff8ae2',
    },
  },
  hive: {
    id: 'hive', name: 'THE HIVE', label: 'THE HIVE', tag: 'QUARANTINE ZONE', level: '05 — FINAL',
    short: 'HIVE', color: '#ff4d5a', center: [0, 78], tier: 4, crateTier: 4,
    danger: 'All strains · Apex biomass',
    boss: {
      id: 'overmind', name: 'THE OVERMIND', title: 'PATIENT ZERO', strain: 'brute',
      hp: 2850, speed: 2.9, scale: 2.65, radius: 1.65, height: 4.9, home: [0, 78], aggro: 20,
      swipe: 31, bite: 34, xp: 850, color: '#ff4d5a', bitePower: 'apex',
    },
    survivor: {
      id: 'aris', name: 'DR. ELENA ARIS', role: 'Virologist · Project IMMUNE', pos: [-21, 82],
      perk: 'LIVING CURE', perkDesc: '+30 max HP · full recovery · completes the cure', color: '#4de08a',
    },
    ambient: {
      fog: '#551b21', skyTop: '#120407', skyHorizon: '#9c2c2d', skyBottom: '#1d090b',
      sun: '#ff7a5c', hemiSky: '#c65a54', hemiGround: '#1d0b0d', sunIntensity: 1.35,
      hemiIntensity: 0.9, fogDensity: 0.016, stars: 0.3, particle: '#ff6a5e',
    },
  },
};

// Spawn tables: [strain, x, z, optional levelScale]
export const SPAWNS = {
  harbor: [
    ['shambler', -40, -10], ['shambler', -46, 14], ['shambler', -78, -10], ['shambler', -88, 4],
    ['shambler', -64, -34], ['shambler', -34, 29], ['shambler', -74, 29], ['runner', -94, 20],
    ['spitter', -42, 29], ['spitter', -92, -26], ['spitter', -50, 26], ['shambler', -60, 6],
    ['spitter', -32, -30],
  ],
  pines: [
    ['shambler', -8, -44], ['runner', 14, -46], ['shambler', 30, -56], ['runner', -28, -48],
    ['shambler', -34, -70], ['runner', 26, -74], ['spitter', -8, -82], ['shambler', 26, -81],
    ['runner', 12, -100], ['shambler', -30, -94], ['spitter', 36, -68], ['brute', -12, -92],
    ['runner', 36, -44],
  ],
  neon: [
    ['runner', 36, -8], ['runner', 44, 8], ['spitter', 52, 12], ['brute', 44, -12],
    ['runner', 84, -8], ['spitter', 86, 10], ['spitter', 58, -38], ['brute', 92, 30],
    ['runner', 99, 8], ['runner', 30, -34], ['spitter', 64, -44], ['brute', 82, 14],
    ['runner', 98, -34], ['shambler', 99, 28],
  ],
  hive: [
    ['shambler', -12, 46], ['runner', 12, 46], ['spitter', -26, 56], ['brute', 24, 50],
    ['runner', -16, 66], ['spitter', 18, 60], ['shambler', 30, 74], ['brute', -32, 72],
    ['runner', 36, 80], ['spitter', -40, 86], ['shambler', 18, 94], ['brute', 8, 96],
    ['runner', -8, 100], ['spitter', 32, 56],
  ],
};

// Supply caches. tier guards loot quality. starter = guaranteed starter primary.
export const CRATES = [
  { zone: 'hub', x: 4.6, z: 4.2, starter: true, tier: 0 },
  { zone: 'harbor', x: -48, z: 10, tier: 1 },
  { zone: 'harbor', x: -86, z: -4, tier: 1 },
  { zone: 'harbor', x: -76, z: -16, tier: 1 },
  { zone: 'harbor', x: -42, z: -36, tier: 1 },
  { zone: 'harbor', x: -93, z: 28, tier: 1 },
  { zone: 'pines', x: -22, z: -42, tier: 2 },
  { zone: 'pines', x: 22, z: -50, tier: 2 },
  { zone: 'pines', x: -36, z: -78, tier: 2 },
  { zone: 'pines', x: 36, z: -82, tier: 2 },
  { zone: 'pines', x: 5, z: -95, tier: 2 },
  { zone: 'neon', x: 54, z: 14, tier: 3 },
  { zone: 'neon', x: 100, z: -30, tier: 3 },
  { zone: 'neon', x: 34, z: -35, tier: 3 },
  { zone: 'neon', x: 76, z: -42, tier: 3 },
  { zone: 'neon', x: 34, z: 29, tier: 3 },
  { zone: 'hive', x: 18, z: 54, tier: 4 },
  { zone: 'hive', x: -24, z: 60, tier: 4 },
  { zone: 'hive', x: 36, z: 86, tier: 4 },
  { zone: 'hive', x: -30, z: 74, tier: 4 },
];

export const GATE_Z = 33;

export function xpForLevel(level) {
  return 90 + (level - 1) * 55 + Math.floor(Math.pow(level - 1, 1.5) * 14);
}

export function zoneForPosition(x, z) {
  if (z > GATE_Z - 1.5) return 'hive';
  if (z < -36 && Math.abs(x) < 50) return 'pines';
  if (x < -25 && Math.abs(z) < 50) return 'harbor';
  if (x > 25 && Math.abs(z) < 50) return 'neon';
  return 'hub';
}
