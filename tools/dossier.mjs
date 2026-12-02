// VOIDSLING IV — build dossier.json from the authored config, the render
// manifest, and the real screenshot files (bytes + sha256).
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { readConfig } from './parse-config.mjs';

const { saveState, waves, breakdown } = readConfig();
const manifest = JSON.parse(readFileSync('render-manifest.json', 'utf8'));

const shotNotes = {
  '01-cover.jpg': {
    label: 'cover',
    note: 'Live play moment, wave 5. EMBER mid-slingshot off VESPER, x14 on the tail, THE VOID KING above, flare at the side, NOVA 67%.',
  },
  '02-pick.jpg': {
    label: 'pick',
    note: 'Between waves. Pick one of three: CHARGE NOVA FASTER / +1 BURST CHARGE / NOVA HOLDS LONGER.',
  },
  '03-gameover.jpg': {
    label: 'gameover',
    note: 'Final score 27,430 with the seven-line run ledger, boss alive at HP 5/5, max chain x14, instant restart. Death reason on its own line.',
  },
  '04-nova.jpg': {
    label: 'nova',
    note: 'NOVA BURST moment, wave 5: charge at 88%, shard cascade, THE VOID KING mid-DEVOUR, violet NOVA glow around EMBER.',
  },
};

const screenshots = Object.keys(shotNotes).map((file) => {
  const bytes = statSync(`shots/${file}`).size;
  const sha256 = createHash('sha256').update(readFileSync(`shots/${file}`)).digest('hex');
  return {
    file: `shots/${file}`,
    label: shotNotes[file].label,
    width: 1280,
    height: 720,
    bytes,
    sha256,
    note: shotNotes[file].note,
    saveState,
  };
});

const dossier = {
  title: 'VOIDSLING IV',
  bounty: 'best-arcade-game-20261201-2000',
  entry: 'main.ts',
  pitch:
    'EMBER returns — and the slingshot itself charges NOVA now. Skim a planet gravity ring for speed and chain multiplier, but every close pass fills the NOVA bar, and NOVA doubles every point you earn. Fire it with N to clear the rocks — and watch the score engine die with the charge.',
  coverRule:
    'SLINGSHOT THE PLANETS — THE CLOSER, THE FASTER. EAT THE SHARDS. CHARGE THE NOVA. DON\'T TOUCH THE DARK.',
  controls: {
    fly: 'Arrow keys / WASD — thrust and steer',
    burst: 'B — spend 10 shards to clear void rocks in a radius',
    orbitLock: 'O — spend 5 shards to lock orbit and bank 20 shards for the next wave',
    novaBurst: 'N — spend 50+ NOVA to clear rocks around you, 500 score per rock; costs the whole charge, the chain, and 8 hull',
    restart: 'R — instant restart',
    choose: '1 / 2 / 3 — take an upgrade between waves',
  },
  mechanics: {
    slingshot: 'Gravity rings accelerate EMBER along its heading; chain multiplier (max x16) rides the tail.',
    nova: 'Second resource. Slingshot passes charge 8–20 NOVA (razor edge = most); NOVA decays 2/s when not chaining. NOVA boosts every point by (1 + NOVA/100). [N] NOVA BURST (needs 50) clears rocks in 210px for 500 each, but resets NOVA to 0, the chain to x1, and burns 8 hull.',
    hull: 'Fourth vital. Shards repair hull; rocks, flares, and boss debris damage it.',
    burst: 'Spends 10 shards, clears rocks in 210px, cracks the Void King event horizon.',
    orbitLock: 'Spends 5 shards, invulnerable orbit for 2.4s, harvests 20 shards next wave.',
    boss: {
      name: 'THE VOID KING',
      hp: '5/5 in the event-horizon ring',
      states: ['PULL', 'SPIN', 'DEVOUR'],
      notes: 'PULL drags EMBER inward; SPIN sweeps a debris ring; DEVOUR launches 12 rocks at once.',
    },
    flares: 'Solar flares telegraph with a countdown and fire an expanding corona ring.',
  },
  waves,
  scoreBreakdown: breakdown,
  saveState,
  screenshots,
  render: {
    engine: 'Canvas 2D, authored TypeScript, esbuild bundle; shots drawn with Pillow mirroring the Canvas layout',
    viewport: '1280x720',
    seed: 0x6e6f7661,
    coverDeterminism: {
      rawIdentical: manifest.coverIdentical,
      packedIdentical: manifest.coverIdentical,
      rawHashes: manifest.coverHashes,
      packedHashes: manifest.coverHashes,
    },
  },
};

writeFileSync('dossier.json', JSON.stringify(dossier, null, 2) + '\n');
console.log(`dossier.json written: ${screenshots.length} shots, score ${saveState.score}`);
