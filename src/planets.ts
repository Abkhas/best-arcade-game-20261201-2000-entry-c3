// VOIDSLING IV — planets and the slingshot. A close pass accelerates EMBER
// and raises the chain — and charges NOVA. The closer the pass, the more
// NOVA, so the fastest line is also the most charged. NOVA leaks away when
// you stop chaining, so the charge must be earned again and again.

import { NOVA, SLING, VIEW } from './config';
import type { GameState, Planet } from './state';
import { Rand } from './rng';

const PLANET_NAMES = ['VESPER', 'KESTREL', 'ORPHEUS', 'HALCYON'] as const;

const PLANET_HUES: { hue: string; ringHue: string }[] = [
  { hue: '#e8803a', ringHue: '#ffd97a' },
  { hue: '#c94f6d', ringHue: '#ffa0bc' },
  { hue: '#7a5fd0', ringHue: '#c9a8ff' },
  { hue: '#3fae8e', ringHue: '#7df2cb' },
];

export function createPlanetsForWave(wave: number, seed: number): Planet[] {
  const rng = new Rand(seed + wave * 7919);
  const count = wave >= 6 ? 3 : 2;
  const planets: Planet[] = [];
  const spots = [
    { x: 300, y: 300 },
    { x: 950, y: 280 },
    { x: 640, y: 420 },
  ];
  for (let i = 0; i < count; i++) {
    const spot = spots[i % spots.length];
    const hue = PLANET_HUES[(wave + i) % PLANET_HUES.length];
    planets.push({
      name: PLANET_NAMES[(wave + i) % PLANET_NAMES.length],
      x: spot.x + rng.range(-40, 40),
      y: spot.y + rng.range(-30, 30),
      radius: rng.range(52, 74),
      ring: rng.range(1.5, 1.8),
      hue: hue.hue,
      ringHue: hue.ringHue,
      spin: rng.range(0.1, 0.5),
    });
  }
  return planets;
}

/** Gravity assist: inside a planet's ring band EMBER accelerates along its
 * heading, the chain climbs, and NOVA charges — closer = more charge. */
export function applySlingshot(state: GameState, dt: number): boolean {
  const c = state.comet;
  let slung = false;
  for (const p of state.planets) {
    const dx = c.x - p.x;
    const dy = c.y - p.y;
    const dist = Math.hypot(dx, dy);
    const bandIn = p.radius * SLING.bandStart;
    const bandOut = p.radius * SLING.bandOuter;
    if (dist < bandOut && dist > bandIn) {
      // Closeness 0..1: 1 at the razor edge of the ring, 0 at the outer edge.
      const closeness = 1 - (dist - bandIn) / (bandOut - bandIn);
      const gain = SLING.speedGain * (0.35 + 0.65 * closeness) * dt;
      const heading = Math.atan2(c.vy, c.vx);
      c.vx += Math.cos(heading) * gain;
      c.vy += Math.sin(heading) * gain;
      // NOVA: the reward for speed. Razor-edge passes charge fastest.
      state.nova = Math.min(
        NOVA.max,
        state.nova + (NOVA.passMin + (NOVA.passMax - NOVA.passMin) * closeness) * dt,
      );
      // Chain: a slingshot refreshes the chain timer and can raise it.
      state.chainTimer = SLING.chainLife;
      slung = true;
    } else if (dist <= bandIn) {
      // Touching the planet is fatal — unless invulnerable.
      if (c.invuln <= 0 && !state.gameOver) {
        state.gameOver = true;
        state.deathReason = 'THE PLANET TOOK EMBER';
      }
    }
  }
  return slung;
}

/** Chain multiplier: decays when no slingshot refreshes it. Playing safe
 * bleeds the chain — aggression is the only way to hold x14. */
export function decayChain(state: GameState, dt: number): void {
  if (state.multiplier <= 1) return;
  state.chainTimer -= dt;
  if (state.chainTimer <= 0) {
    state.multiplier = Math.max(1, Math.floor(state.multiplier / 2));
    state.chainTimer = SLING.chainLife;
  }
}

/** NOVA leaks away while the chain is not being fed. A hoarded charge is
 * a wasted charge — the only way to hold it is to keep slinging. */
export function decayNova(state: GameState, dt: number, chaining: boolean): void {
  if (chaining) return;
  state.nova = Math.max(0, state.nova - NOVA.decay * dt);
}

/** NOVA score boost: every point earned is worth (1 + NOVA/100). */
export function novaBoost(state: GameState): number {
  return 1 + state.nova / NOVA.max;
}

export function clampToView(state: GameState): void {
  const c = state.comet;
  const m = 30;
  if (c.x < m) { c.x = m; c.vx = Math.abs(c.vx) * 0.6; }
  if (c.x > VIEW.width - m) { c.x = VIEW.width - m; c.vx = -Math.abs(c.vx) * 0.6; }
  if (c.y < 84) { c.y = 84; c.vy = Math.abs(c.vy) * 0.6; }
  if (c.y > VIEW.height - 84) { c.y = VIEW.height - 84; c.vy = -Math.abs(c.vy) * 0.6; }
}
