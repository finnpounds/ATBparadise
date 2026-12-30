// Finn, the horse of Story mode's first island (Finn, 2026-12-27: "There should be a horse in the story named Finn."; docs/story-mode.md, "Finn"). He has met every train since August. The first evening he is on the platform; ridden
// home to his stable in the meadow on Shore Road, he comes when you whistle. He is one of the game's own horses (livestock.js keep, horseback.js) and rides as they do, but for a puddle: he won't step in one.
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { paper } from '../owners/things.js';
import * as world from '../world.js';
import { roti } from './roti.js';
import { SIDE } from './words.js';

const PI = Math.PI, WOOD = 0x8a6640, DARK = 0x5f4630, PALE = 0xb98a52, ROOF = 0x4f6f63, HAY = 0xd9b65a;
// Out of the front (+z): three walls and a roof, a rail either side, a trough, some hay and a board of how he has done.
function stable(W) {
  const boards = (n, w, h, x, z, turn) => Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * w / n; return [B(w / n - 0.02, h, 0.05), i % 3 ? WOOD : 0x7f5d3a, x + Math.cos(turn) * a, h / 2 + 0.05, z - Math.sin(turn) * a, 0, turn]; });
  const post = (x, z, h, y = 0) => [B(0.14, h, 0.14), DARK, x, h / 2 + y, z], rail = s => [...[2.1, 4.4, 6.7].map(a => post(s * a, 1.55, 1.25)), ...[0.55, 1.0].map(y => [B(4.7, 0.09, 0.05), PALE, s * 4.4, y, 1.62])];
  const g = solid([...boards(14, 4.2, 2.5, 0, -1.6, 0), ...boards(9, 3, 2.4, -2.05, -0.1, PI / 2), ...boards(9, 3, 2.4, 2.05, -0.1, PI / 2), post(-2.05, 1.45, 2.9), post(2.05, 1.45, 2.9), [B(4.9, 0.09, 4), ROOF, 0, 2.86, -0.05, -0.13], [B(4.3, 0.16, 0.12), DARK, 0, 2.86, 1.5], ...rail(-1), ...rail(1),
    [B(1.5, 0.42, 0.5), DARK, 3.4, 0.35, 0.95], [B(1.36, 0.02, 0.38), 0x7fa3b0, 3.4, 0.53, 0.95], [B(0.9, 0.5, 0.6), HAY, -1.2, 0.27, -1.0, 0, 0.2], [B(0.8, 0.45, 0.55), 0xcaa64c, -1.15, 0.74, -1.02, 0, -0.1], [C(0.17, 0.14, 0.3, 12), 0x9aa3a8, 1.3, 0.16, 0.9]]);
  const p = paper(1.9, 0.86, { px: 900, bg: '#2c3a36', ink: '#f1ead6', font: 'Georgia,serif', basic: false }); p.draw([[W.board[0], 60, 140, 120, { weight: 700 }], [W.board[1], 60, 245, 84, {}], [W.board[2], 60, 345, 84, {}]], x => { x.strokeStyle = '#f1ead6'; x.lineWidth = 7; x.strokeRect(18, 18, 864, 371); }); p.position.set(0, 2.36, 1.66); g.add(p, solid([[B(2.02, 0.98, 0.05), DARK, 0, 2.36, 1.62], [B(0.14, 0.2, 0.14), 0xffd58a, 1.75, 2.1, 1.62]]));
  return g;
}
export function* finn(D, q, W, H) {
  const { S, sound, input } = D, { s, aim, finish, meet, chat, far, stand, keep, evening, part, hal } = H, stock = window.livestock, R = window.horseback; if (!stock?.keep) return;
  const [hx, hz, hf] = q.home; stand(stable(W), hx, hz, hf); if (evening) stand(new THREE.PointLight(0xffc27a, 9, 14, 1.1), hx + Math.sin(hf) * 2.6, hz + Math.cos(hf) * 2.6, 0, 2.4); const door = { x: hx + Math.sin(hf) * 3.2, z: hz + Math.cos(hf) * 3.2 };
  // Not home yet, he is on the platform; and there again for the train you come back on.
  const [x, z, f] = !s.done || !['dusk', 'day'].includes(part) ? q.at : [door.x, door.z, hf], c = stock.keep('Finn', 'bay', x, z, f), him = () => R.on() ? null : { x: c.x, z: c.z };
  S.par(roti(D, c, H));
  S.later(() => { if (R.on()) R.stop(true); stock.away(c); });
  if (!s.done) {
    if (!s.told) { const F = hal(); yield* meet(him, F, F ? W.ask : W.tag); }
    let told = 0, fast = 0;
    while (!(R.on() && far(door.x, door.z) < 9)) { yield* S.wait(0.2); const on = R.on(); aim(on ? W.goal : W.name, on ? door : him()); if (on && (fast += R.horse().speed > 7 ? 0.2 : 0) > 2 && !told) { told = 1; S.say(W.drift[input.using] ?? W.drift.keys, 5); } }
    aim(W.goal, door); while (R.on() && !R.canStop()) yield; if (R.on()) R.stop(); c.yaw = hf; keep(); yield* S.wait(0.7); yield* chat(null, W.done); yield* finish();
    S.say(W.call, 5);
  } else if (!evening && x === q.at[0] && !s.met) S.par((function* () { while (far(c.x, c.z) > 14) yield; s.met = 1; keep(); yield* S.wait(0.6); yield* S.line(W.met); })());
}
// His whistle. Once he is home it is yours on every island and in every free stretch of the story, not only where he lives (Finn, 2026-12-30: "you get it and then you don't have it in the inventory"; docs/story-mode.md, "Finn").
// In your pockets (pockets.js) and in the bag R1 opens (main.js myGear). It hangs on state.sides.finn.done, so a game that was given it before has it too. kit.js yours() calls this.
export function whistle(D) {
  const { S, sound } = D, stock = window.livestock, R = window.horseback, W = SIDE.finn; if (!stock?.keep) return;
  const his = () => stock.herds.find(h => h.of === 'Finn')?.beasts?.[0];
  // He goes round a puddle, or over it at a run; and stands and thinks about it at a walk.
  R.shy = (u, v) => R.horse() && R.name() === 'Finn' && D.b.puddles > 0.05 && world.puddleAt(u, v) > 0.05;
  // He comes from behind you, by a way that is clear, and along with you till the story goes on.
  const come = () => { sound.tone({ type: 'sine', freq: 1500, to: 2300, len: 0.22, vol: 0.06 }); sound.tone({ type: 'sine', freq: 2300, to: 1700, len: 0.3, vol: 0.06, at: 0.26 }); if (R.on()) return;
    const m = D.me(), from = { x: m.x, z: m.z, heading: D.b.heading + PI }; stock.comes(his() ?? stock.keep('Finn', 'bay', m.x, m.z, from.heading), from); R.sound.neigh(); S.say(W.comes, 2.5); };
  window.yearFinn = () => D.state.sides?.finn?.done ? [{ icon: '🐴', name: W.whistle, note: W.pocket, use: 'Whistle', go: come, stay: false }] : [];
  S.later(() => { if (R.on()) R.stop(true); R.shy = null; window.yearFinn = null; const c = his(); if (c) stock.away(c); });
}
