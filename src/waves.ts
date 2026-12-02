// VOIDSLING IV — the nine named waves. Wave 6 is NOVA WAVE, the new
// mechanic's home: the field is dense with rocks and the NOVA bar is the
// only way through. Wave 5, ROCK STORM, is the frozen save state.

import { WAVE_NAMES } from './config';

export interface WaveDef {
  name: string;
  rocks: number;
  shards: number;
  flares: number;
  boss: boolean;
  novaRich: boolean;
}

export function waveDef(wave: number): WaveDef {
  const name = WAVE_NAMES[(wave - 1) % WAVE_NAMES.length];
  return {
    name,
    rocks: Math.min(4 + wave * 2, 22),
    shards: Math.min(10 + wave * 3, 34),
    flares: wave >= 4 ? Math.min(wave - 2, 5) : 0,
    boss: wave === 3 || wave === 8,
    novaRich: wave >= 6,
  };
}

export function allWaveNames(): readonly string[] {
  return WAVE_NAMES;
}

/** The three between-wave upgrade choices. Each one answers a different
 * pressure: NOVA charge, burst economy, or slingshot efficiency. */
export function upgradeChoices(): { label: string; detail: string }[] {
  return [
    {
      label: 'CHARGE NOVA FASTER',
      detail: 'Slingshot passes charge +4 NOVA each — fill the bar sooner.',
    },
    {
      label: '+1 BURST CHARGE',
      detail: 'Carry one more BURST. Costs 10 shards each, as ever.',
    },
    {
      label: 'NOVA HOLDS LONGER',
      detail: 'NOVA decays half as fast — keep the charge between passes.',
    },
  ];
}
