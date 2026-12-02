// VOIDSLING IV — the simulation step. Thrust, slingshot (with NOVA),
// shards (score + hull repair), BURST, ORBIT LOCK, NOVA BURST, rocks,
// flares, and the boss. The interlock lives here: NOVA is both the score
// engine and the emergency button, and it leaks away unless you keep
// chaining — so speed earns the charge, spending it kills the engine.

import { BURST, COMET, HULL, NOVA, ORBIT, SLING, VIEW } from './config';
import type { GameState } from './state';
import { applySlingshot, clampToView, decayChain, decayNova, novaBoost } from './planets';
import { burstHitsBoss, damageBoss, updateBoss } from './boss';

export function step(state: GameState, input: { up: boolean; down: boolean; left: boolean; right: boolean }, dt: number): void {
  if (state.gameOver) return;
  state.time += dt;
  state.waveTimer = Math.max(0, state.waveTimer - dt);
  if (state.novaFlash > 0) state.novaFlash -= dt;

  const c = state.comet;
  if (input.left) c.angle -= COMET.turnRate * dt;
  if (input.right) c.angle += COMET.turnRate * dt;
  if (input.up) {
    c.vx += Math.cos(c.angle) * COMET.thrust * dt;
    c.vy += Math.sin(c.angle) * COMET.thrust * dt;
  }
  if (input.down) {
    c.vx -= Math.cos(c.angle) * COMET.reverseThrust * dt;
    c.vy -= Math.sin(c.angle) * COMET.reverseThrust * dt;
  }
  // Drag + speed cap.
  const drag = Math.exp(-COMET.drag * dt);
  c.vx *= drag;
  c.vy *= drag;
  const speed = Math.hypot(c.vx, c.vy);
  if (speed > COMET.maxSpeed) {
    c.vx = (c.vx / speed) * COMET.maxSpeed;
    c.vy = (c.vy / speed) * COMET.maxSpeed;
  }
  c.x += c.vx * dt;
  c.y += c.vy * dt;
  if (c.invuln > 0) c.invuln -= dt;

  // Trail (for the renderer's glow).
  c.trail.unshift({ x: c.x, y: c.y, age: 0 });
  if (c.trail.length > 26) c.trail.pop();
  for (const t of c.trail) t.age += dt;

  // The slingshot: speed + chain + NOVA charge.
  const slung = applySlingshot(state, dt);
  if (slung && state.multiplier < SLING.maxMultiplier) {
    state.multiplier = Math.min(SLING.maxMultiplier, state.multiplier + 1);
    state.maxChain = Math.max(state.maxChain, state.multiplier);
  }
  decayChain(state, dt);
  decayNova(state, dt, slung);
  clampToView(state);

  // Shards: score (NOVA-boosted), hull repair.
  const boost = novaBoost(state);
  for (let i = state.shardsOnField.length - 1; i >= 0; i--) {
    const sh = state.shardsOnField[i];
    const d = Math.hypot(c.x - sh.x, c.y - sh.y);
    if (d < 26) {
      state.shardsOnField.splice(i, 1);
      state.shards += 1;
      state.score += Math.round(40 * state.multiplier * boost);
      state.hull = Math.min(HULL.max, state.hull + HULL.shardRepair);
    }
  }

  // Rocks drift and hurt.
  for (let i = state.rocks.length - 1; i >= 0; i--) {
    const r = state.rocks[i];
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    if (r.x < -40 || r.x > VIEW.width + 40 || r.y < -40 || r.y > VIEW.height + 40) {
      state.rocks.splice(i, 1);
      continue;
    }
    const d = Math.hypot(c.x - r.x, c.y - r.y);
    if (d < r.radius + COMET.radius && c.invuln <= 0) {
      state.rocks.splice(i, 1);
      state.hull = Math.max(0, state.hull - HULL.rockDamage);
      state.multiplier = 1;
      c.invuln = COMET.respawnInvuln;
      if (state.hull <= 0) {
        state.gameOver = true;
        state.deathReason = 'THE VOID KILLS';
      }
    }
  }

  updateBoss(state, dt);
}

/** BURST: spend 10 shards, clear rocks in a radius, crack the Void King. */
export function doBurst(state: GameState): boolean {
  if (state.shards < BURST.cost || state.gameOver) return false;
  state.shards -= BURST.cost;
  const c = state.comet;
  const boost = novaBoost(state);
  let cleared = 0;
  for (let i = state.rocks.length - 1; i >= 0; i--) {
    const r = state.rocks[i];
    if (Math.hypot(c.x - r.x, c.y - r.y) < BURST.radius) {
      state.rocks.splice(i, 1);
      cleared += 1;
      state.score += Math.round(BURST.rockScore * state.multiplier * boost);
    }
  }
  if (burstHitsBoss(state, BURST.bossRange)) {
    damageBoss(state, 1);
    state.score += Math.round(200 * state.multiplier * boost);
  }
  return cleared > 0 || state.bossSlain;
}

/** ORBIT LOCK: spend 5 shards, hold a safe orbit, harvest 20 next wave. */
export function doOrbitLock(state: GameState): boolean {
  if (state.shards < ORBIT.cost || state.gameOver) return false;
  state.shards -= ORBIT.cost;
  state.comet.invuln = Math.max(state.comet.invuln, ORBIT.duration);
  state.score += Math.round(ORBIT.harvest * state.multiplier * novaBoost(state));
  return true;
}

/** NOVA BURST: spend the whole charge (needs 50+) to clear the rocks
 * around EMBER. It pays 500 per rock — and it costs the charge, the chain
 * multiplier back to x1, and 8 hull. The emergency button that eats the
 * score engine: fire it to live, and the run's income dies with it. */
export function doNovaBurst(state: GameState): boolean {
  if (state.nova < NOVA.burstCost || state.gameOver) return false;
  const c = state.comet;
  let cleared = 0;
  for (let i = state.rocks.length - 1; i >= 0; i--) {
    const r = state.rocks[i];
    if (Math.hypot(c.x - r.x, c.y - r.y) < NOVA.burstRadius) {
      state.rocks.splice(i, 1);
      cleared += 1;
      state.score += NOVA.burstRockScore;
    }
  }
  if (burstHitsBoss(state, NOVA.burstRadius)) {
    damageBoss(state, 1);
    state.score += 500;
  }
  state.nova = 0;
  state.multiplier = 1;
  state.chainTimer = SLING.chainLife;
  state.hull = Math.max(0, state.hull - NOVA.burstHullCost);
  state.novaFlash = 1.2;
  state.novaBursts += 1;
  if (state.hull <= 0 && !state.gameOver) {
    state.gameOver = true;
    state.deathReason = 'NOVA BURNOUT';
  }
  return cleared > 0 || state.bossSlain;
}
