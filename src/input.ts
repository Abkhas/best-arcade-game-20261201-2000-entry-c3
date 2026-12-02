// VOIDSLING IV — keyboard input. Arrows / WASD steer, B bursts, O locks
// orbit, N fires a NOVA BURST, R restarts instantly, 1/2/3 pick an upgrade
// between waves.

export interface Input {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  burst: boolean;
  orbit: boolean;
  nova: boolean;
  restart: boolean;
  pick: number; // 0 = none, else 1..3
}

export function emptyInput(): Input {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    burst: false,
    orbit: false,
    nova: false,
    restart: false,
    pick: 0,
  };
}

type BoolKey = 'up' | 'down' | 'left' | 'right' | 'burst' | 'orbit' | 'nova' | 'restart';
type PickKey = 'pick1' | 'pick2' | 'pick3';

const KEY_MAP: Record<string, BoolKey | PickKey> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyB: 'burst',
  KeyO: 'orbit',
  KeyN: 'nova',
  KeyR: 'restart',
  Digit1: 'pick1',
  Digit2: 'pick2',
  Digit3: 'pick3',
};

export function attachInput(): { input: Input; detach: () => void } {
  const input = emptyInput();
  const down = (e: KeyboardEvent): void => {
    const mapped = KEY_MAP[e.code];
    if (!mapped) return;
    if (mapped === 'pick1') input.pick = 1;
    else if (mapped === 'pick2') input.pick = 2;
    else if (mapped === 'pick3') input.pick = 3;
    else input[mapped] = true;
    e.preventDefault();
  };
  const up = (e: KeyboardEvent): void => {
    const mapped = KEY_MAP[e.code];
    if (!mapped) return;
    if (mapped === 'pick1' || mapped === 'pick2' || mapped === 'pick3') return;
    input[mapped] = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return {
    input,
    detach: () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    },
  };
}

/** Consume an edge-triggered action (burst / orbit / nova / restart / pick). */
export function consume(input: Input, key: 'burst' | 'orbit' | 'nova' | 'restart'): boolean {
  if (!input[key]) return false;
  input[key] = false;
  return true;
}
