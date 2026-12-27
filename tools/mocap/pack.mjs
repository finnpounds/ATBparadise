// The tracked slides the game plays, written as data for src/boardmoves.js: every third frame of each clip's poses (from retarget.mjs), three decimals.
//   node tools/mocap/pack.mjs heel.poses.json toe.poses.json     writes src/boardclips.js
import { readFileSync, writeFileSync } from 'node:fs';
export const KEYS = ['pelvis', 'neck', 'shoulders', 'hips', 'handF', 'handB', 'kF', 'kB', 'eF', 'eB', 'head'];
const STEP = 3, r3 = v => +v.toFixed(3);
const pack = file => {
  const c = JSON.parse(readFileSync(file)), at = []; for (let i = 0; i < c.frames.length; i += STEP) at.push(i);
  return { fps: c.fps / STEP, frames: at.map(i => { const f = c.frames[i]; return [...KEYS.flatMap(k => f[k].map(r3)), r3(f.heelB), r3(f.back), r3(Math.abs(c.angle[i]) * (Math.sign(c.angle[i]) === (c.phases.kind === 'heelside' ? 1 : -1) ? 1 : -1))]; }) };
};
const [heel, toe] = process.argv.slice(2).map(pack), rows = c => `{ fps: ${c.fps}, frames: [\n${c.frames.map(f => '  ' + JSON.stringify(f)).join(',\n')}] }`;
writeFileSync(new URL('../../src/boardclips.js', import.meta.url), `// Written by tools/mocap/pack.mjs: change that, not this. Two of Finn's own slides, read off film by eye (docs/longboard.md, "Real motion from clips").
// A row is a tenth of a second: ${KEYS.join(', ')} (three numbers each: toward the nose, toward the toes, up from the deck; metres at 1.78 m tall, or a way),
// then how far the back heel is up, how round the back is (metres), and how far round the board was, radians.
export const KEYS = ${JSON.stringify(KEYS)};
export const HEEL = ${rows(heel)};
export const TOE = ${rows(toe)};
`);
