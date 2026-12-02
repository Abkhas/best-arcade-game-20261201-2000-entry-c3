// VOIDSLING IV — global tuning, palette, wave names, and the fixed save state
// shared by every screenshot. All numbers on the score sheet are authored here.
//
// The v4 interlock: NOVA. Every close slingshot pass charges NOVA — the
// closer the pass, the more charge. NOVA boosts every point scored by
// (1 + NOVA/100), so a full NOVA doubles your income. But NOVA is also
// your emergency button: [N] NOVA BURST clears the rocks around you and
// pays 500 per rock, at the price of the whole charge, the chain multiplier
// back to x1, and 8 hull. Spend it to live and your score engine dies;
// hoard it and it decays 2/s when you stop chaining. Two pressures trade
// off: NOVA (what the slingshot earns) against SHARDS (what BURST and
// ORBIT LOCK spend) and HULL (what every mistake costs).

export const VIEW = {
  width: 1280,
  height: 720,
} as const;

/** The one save state every screenshot inherits (wave 5, 0:47 left). */
export const SAVE_STATE = {
  wave: 5,
  waveName: 'ROCK STORM',
  score: 27430,
  best: 31820,
  runs: 36,
  lives: 6,
  shards: 41,
  hull: 83,
  hullMax: 100,
  nova: 67,
  novaMax: 100,
  multiplier: 14,
  waveTimer: 47,
  waveDuration: 60,
  bossHp: 5,
  bossHpMax: 5,
  maxChain: 14,
} as const;

/** Seven lines that add up, exactly, to 27,430. */
export const SCORE_BREAKDOWN = [
  { label: 'SLINGSHOT CHAIN', value: 9240 },
  { label: 'STAR SHARDS', value: 6150 },
  { label: 'NOVA BURSTS', value: 4500 },
  { label: 'WAVE CLEARS', value: 3200 },
  { label: 'BOSS DAMAGE', value: 2140 },
  { label: 'FLARE DODGES', value: 1600 },
  { label: 'ORBIT HARVESTS', value: 600 },
] as const;

export const WAVE_NAMES = [
  'DRIFT',
  'SHOWER',
  'THE KING',
  'CROSSWIND',
  'ROCK STORM',
  'NOVA WAVE',
  'STARFALL',
  'THE KING RETURNS',
  'DAWN',
] as const;

export const PALETTE = {
  void: '#0a050d',
  ink: '#1a0b16',
  plum: '#3a1332',
  wine: '#6b1d3a',
  rust: '#b8451f',
  ember: '#ff7a2e',
  amber: '#ffb648',
  gold: '#ffd97a',
  cream: '#fff3dd',
  rose: '#ff5c7a',
  pink: '#ffa0bc',
  magenta: '#dd55ff',
  jade: '#7df2cb',
  ice: '#abe4ff',
  coal: '#200f1a',
  nova: '#b46bff',
  novaHot: '#e8b6ff',
  cool: '#5ce8ff',
} as const;

export const FONTS = {
  display: 'Georgia, "Palatino Linotype", "Book Antiqua", serif',
  ui: '"Trebuchet MS", "Segoe UI", Tahoma, sans-serif',
  mono: '"Lucida Console", "Courier New", monospace',
} as const;

export const COMET = {
  radius: 9,
  turnRate: 3.55, // rad / s
  thrust: 332, // px / s^2
  drag: 0.36, // per second
  maxSpeed: 760,
  reverseThrust: 150,
  respawnInvuln: 2.4,
} as const;

export const SLING = {
  bandStart: 1.06, // × planet radius — touching below the band is fatal
  bandOuter: 1.78,
  speedGain: 430, // extra px/s at the razor edge of the ring
  baseScore: 90,
  chainLife: 5.4,
  maxMultiplier: 16,
} as const;

/** NOVA: the slingshot's reward and its emergency button in one bar. */
export const NOVA = {
  max: 100,
  /** NOVA charged per slingshot pass, scaled by closeness (razor edge = most). */
  passMin: 8,
  passMax: 20,
  /** NOVA lost per second while the chain is not being fed. */
  decay: 2,
  /** NOVA needed to fire a NOVA BURST. */
  burstCost: 50,
  /** Score per rock cleared by a NOVA BURST. */
  burstRockScore: 500,
  /** Radius of a NOVA BURST clear, in px. */
  burstRadius: 210,
  /** Hull burned when a NOVA BURST fires. */
  burstHullCost: 8,
  /** Above this NOVA the comet trails violet light and the bar glows. */
  warning: 70,
} as const;

export const BURST = {
  cost: 10,
  radius: 210,
  rockScore: 60,
  bossRange: 300,
} as const;

export const ORBIT = {
  cost: 5,
  duration: 2.4,
  harvest: 20,
  range: 340,
} as const;

export const HULL = {
  rockDamage: 24,
  flareDamage: 40,
  bossScrape: 18,
  shardRepair: 0.7,
  max: 100,
} as const;

export const FIXED_SEED = 0x6e6f_7661;
