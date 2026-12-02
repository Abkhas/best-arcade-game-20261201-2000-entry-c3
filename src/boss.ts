// VOIDSLING IV — THE VOID KING. A black hole with a three-state machine:
// PULL drags EMBER inward, SPIN sweeps a debris ring, DEVOUR launches a
// rock volley. Its label and HP live in a dedicated top-centre band, never
// under the SLINGSHOT! headline. In the frozen save state the King is at
// full strength (HP 5/5) — the run ended on a planet, not on the boss.

import type { Boss, BossState, GameState } from './state';
import { SAVE_STATE } from './config';
import { Rand } from './rng';

const STATE_DURATIONS: Record<BossState, number> = {
  PULL: 4,
  SPIN: 3,
  DEVOUR: 2.5,
};

const NEXT_STATE: Record<BossState, BossState> = {
  PULL: 'SPIN',
  SPIN: 'DEVOUR',
  DEVOUR: 'PULL',
};

export function createBoss(wave: number, seed: number): Boss {
  const rng = new Rand(seed + wave * 104729);
  return {
    name: 'THE VOID KING',
    x: 640 + rng.range(-60, 60),
    y: 150,
    hp: SAVE_STATE.bossHp,
    hpMax: SAVE_STATE.bossHpMax,
    state: 'PULL',
    stateTimer: STATE_DURATIONS.PULL,
    ring: 74,
  };
}

export function updateBoss(state: GameState, dt: number): void {
  const boss = state.boss;
  if (!boss || state.gameOver) return;
  boss.stateTimer -= dt;
  if (boss.stateTimer <= 0) {
    boss.state = NEXT_STATE[boss.state];
    boss.stateTimer = STATE_DURATIONS[boss.state];
    if (boss.state === 'DEVOUR') {
      launchVolley(state);
    }
  }
  if (boss.state === 'PULL') {
    // PULL drags EMBER toward the event horizon.
    const c = state.comet;
    const dx = boss.x - c.x;
    const dy = boss.y - c.y;
    const dist = Math.hypot(dx, dy) || 1;
    const pull = 90 * dt;
    c.vx += (dx / dist) * pull;
    c.vy += (dy / dist) * pull;
  }
}

function launchVolley(state: GameState): void {
  const boss = state.boss;
  if (!boss) return;
  const rng = new Rand((state.time * 1000) | 0);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + rng.range(-0.1, 0.1);
    state.rocks.push({
      x: boss.x + Math.cos(angle) * boss.ring,
      y: boss.y + Math.sin(angle) * boss.ring,
      vx: Math.cos(angle) * rng.range(140, 220),
      vy: Math.sin(angle) * rng.range(140, 220),
      radius: rng.range(7, 13),
      spin: rng.range(-2, 2),
    });
  }
}

/** BURST cracks the event horizon when EMBER is close enough. */
export function burstHitsBoss(state: GameState, radius: number): boolean {
  const boss = state.boss;
  if (!boss) return false;
  const c = state.comet;
  const dist = Math.hypot(c.x - boss.x, c.y - boss.y);
  return dist < radius + boss.ring;
}

export function damageBoss(state: GameState, amount: number): void {
  const boss = state.boss;
  if (!boss) return;
  boss.hp = Math.max(0, boss.hp - amount);
  if (boss.hp <= 0) {
    state.bossSlain = true;
    state.boss = null;
    state.score += 500;
  }
}
