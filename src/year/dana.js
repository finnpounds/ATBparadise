// Your bike, as the year goes on (docs/first-bike.md, "And then the year"). Finn, 2026-12-31: "in the main story, make a little more emphasis on the bike. it's very customizable, so there should be some proportional focus on that".
// Dana asked how you like to sit, and you didn't mind (firstbike.js). From each island on there is a parcel from her where you set out: one piece for that place, and the same question. Put it on there and then, or don't. And whoever you ride past
// says something about what you really have changed. Rules, and the parcel; the words are in bikewords.js.
import { MAP_ID } from '../maps.js';
import { PARTS, why, needs, withPart } from '../catalogue.js';
import { gain } from '../spares.js';
import { solid, B } from '../second/solid.js';
import { paper } from '../owners/things.js';
import { handy } from '../owners/scene.js';
import { load, note, noted } from '../second/save.js';
import * as world from '../world.js';
import { yourBike } from './firstbike.js';
import { HAND, people } from './kit.js';
import { DANA_POST as W, NOTICED, SITS } from './bikewords.js';

// One an island, and only in the story's own months there. [slot, id] of what is in it.
export const POST = {
  wheelhouse: { in: ['wren', 'slope', 'thaw'], part: ['tyres', 'wtb-velociraptor'] }, highflange: { in: ['march', 'fair', 'ball'], part: ['stembag', 'swift-sidekick'] },
  bridges: { in: ['low'], part: ['bottle', 'goodenough-cage'] }, fourwinds: { in: ['winds', 'sky', 'wet'], part: ['light', 'owlight-storm-lantern'] },
};
const owns = state => (slot, id) => id === 'none' || state.owned[slot]?.[id] !== undefined;
export const canPut = (state, slot, id) => state.build[slot] !== id && !why(slot, PARTS[slot].find(p => p.id === id), state.build) && !needs(state.build, slot, id, owns(state)).length;
export const putOn = (state, slot, id) => Object.assign(state.build, withPart(state.build, slot, id, owns(state)));
// What is on your bike now that wasn't when she gave it you, the most to look at first.
const SEEN = ['frame', 'bars', 'tyres', 'saddle', 'paint', 'light', 'rims', 'cargo', 'bell', 'stembag', 'bottle', 'grips', 'pedals', 'cranks', 'brakes', 'shifters', 'fork', 'rack', 'seatbag', 'framebag', 'stem', 'hubs', 'cassette'];
export const changed = state => { const was = yourBike(); return SEEN.filter(s => s in was && String(state.build[s]?.id ?? state.build[s]) !== String(was[s]?.id ?? was[s])); };
// Somebody you ride past (gossip.js): the first change nobody has said anything about.
export const remark = (state, heard, name) => { const s = changed(state).find(k => NOTICED[k] && !heard.includes(`bike-${k}`)); return s ? { id: `bike-${s}`, say: [`${name}: ${NOTICED[s]}`] } : null; };
// How you like to sit, once you mind: by the bars that are on it.
export const sits = state => [...state.build.bars === yourBike().bars ? [] : [W.moved], SITS[state.build.bars] ?? SITS.other];

export function* parcel(D) {
  const { S, state, sound, height, b } = D, P = POST[MAP_ID], id = `post-${MAP_ID}`; if (!P || !P.in.includes(load().part) || noted(id) || !noted('bars')) return;
  while (!S.quiet) yield;
  const s = Math.sin(b.heading), c = Math.cos(b.heading), at = [[8, 2.4], [8, -2.4], [12, 3], [12, -3], [5, 2.6], [5, -2.6], [2, 2]].map(([f, a]) => ({ x: b.x + s * f + c * a, z: b.z + c * f - s * a })).find(q => !world.blocked(q.x, q.z) && world.surfaceAt(q.x, q.z) !== 'water' && Math.abs(height(q.x, q.z) - height(b.x, b.z)) < 1.2); if (!at) return;
  const box = S.add(solid([[B(0.62, 0.42, 0.44), 0xb98a54, 0, 0.21, 0], [B(0.64, 0.03, 0.06), 0xe9dcbc, 0, 0.42, 0], [B(0.06, 0.44, 0.46), 0xe9dcbc, 0, 0.212, 0], [B(0.2, 0.006, 0.13), 0xf3ecd8, 0.17, 0.425, -0.1]])); box.position.set(at.x, height(at.x, at.z), at.z); box.rotation.y = b.heading + 0.4;
  D.post = { id: 'post', group: 'Story', title: W.title, note: W.where, at }; S.later(() => { D.post = null; });
  yield* D.taken(at, W.open, 5); D.post = null; note(id); const [slot, pid] = P.part, had = state.owned[slot]?.[pid] !== undefined; if (!had) gain(state, slot, pid, 1); D.host.save?.();
  yield* D.aside(function* () {
    const K = handy(D), { read } = people(D, K, {}), E = D.eyes({ x: at.x - Math.sin(b.heading) * 1.3, z: at.z - Math.cos(b.heading) * 1.3, face: b.heading, h: 1.6, pitch: -0.6, turn: [0.6, 0.5], fov: 50 }), arm = K.hand({ sleeve: 0x2f56a8 }); D.show('none'); K.eyes(E, 0.6); yield* S.fade(0, 0.4);
    const p = paper(0.17, 0.13, { px: 680, bg: '#f3ecd8', ink: '#3a2c1c', basic: true }); p.draw([...W.notes[MAP_ID].map((l, i) => [l, 50, 110 + i * 92, 54, { font: HAND }]), ['Dana', 290, 460, 58, { font: HAND, weight: 700 }]]); yield* read(E, arm, p, W.fold); yield* S.line(W.think[MAP_ID]); yield* S.fade(1, 0.35); arm.hide(); E.shut = true;
  });
  if (!canPut(state, slot, pid)) return void S.say(W.kept, 4);
  let on = false; const off = D.offer(at, W.put, () => { on = true; }, 5); S.say(W.either, 5); while (!on) yield; off();
  yield* S.cut(() => { putOn(state, slot, pid); D.host.refit(); D.host.save?.(); sound.clank?.(); S.drop(box); }, 0.6); yield* S.wait(0.8); S.say(W.on[MAP_ID], 4);
}
