// A camp set up by hand, where and how you want it (Finn, 2026-12-28: "more of a nice interface for camping. setting up tent, etc. good chill
// controls and animations. you should be able to set up your camp where and how you want it, if you want"): what there is to put down, how each
// goes up step by step, where it fits, and what the save keeps of it. Rules only, no drawing, so check.mjs runs them; pitching.js draws them
// and has the buttons. The standing camp is camp(state).pitched = { map, pieces: [{ k, x, z, a, n, s? }] }: a the way its front faces, n the
// steps done, s which shelter.
import * as world from './world.js';
import { camp, CHAIRS, SHELTERS, FIRE_WOOD, SIT_GROUND, fireable, firewood, siteAt, hasKit, bagHere } from './camp.js';
import { withYou } from './athome.js';
import { LAMPS, STRING, lampOf, hasString } from './fireside.js';

// How a thing goes up: [id, how, seconds, what you do, times]. hold: the trigger held till it is done (raise sags again if let go); tap: a press
// each. The seconds are guesses.
const ROLL = ['roll', 'hold', 1.1, 'Roll it out'], STAKES = ['stake', 'tap', 0.2, 'Push in a stake', 4];
// What lies on the ground, by look. half: metres either side and front to back, for the ghost's reach and where you stand. round: circles
// [across, along, radius] in its own frame, front toward +z: what keeps things apart. steep: the most it may lean, rise over run.
export const LOOKS = {
  tent:    { half: [0.75, 1.35], round: [[0, -0.75, 0.7], [0, 0, 0.75], [0, 0.75, 0.7]], steep: 0.22, steps: [ROLL, STAKES, ['raise', 'hold', 1.5, 'Raise it']] },
  hot:     { half: [1.2, 1.5], round: [[0, -0.75, 1.1], [0, 0, 1.1], [0, 0.7, 1.05]], steep: 0.2, steps: [ROLL, STAKES, ['raise', 'hold', 2.1, 'Raise the poles'], ['pipe', 'tap', 0.5, 'Fit the stovepipe', 1]] },
  tarp:    { half: [0.95, 1.3], round: [[0, -0.7, 0.9], [0, 0.7, 0.9]], steep: 0.22, steps: [ROLL, STAKES, ['raise', 'hold', 1.4, 'Raise it']] },
  bivy:    { half: [0.4, 1.05], round: [[0, -0.6, 0.45], [0, 0, 0.45], [0, 0.6, 0.45]], steep: 0.22, steps: [ROLL, ['raise', 'hold', 0.8, 'Prop up the hood']] },
  roll:    { half: [0.35, 1], round: [[0, -0.6, 0.4], [0, 0, 0.4], [0, 0.6, 0.4]], steep: 0.22, steps: [ROLL, ['puff', 'tap', 0.4, 'Shake the bag out', 1]] },
  leaves:  { half: [0.55, 1.1], round: [[0, -0.6, 0.5], [0, 0, 0.5], [0, 0.6, 0.5]], steep: 0.22, steps: [['heap', 'tap', 0.3, 'Rake up leaves', 3]] },
  fire:    { half: [0.7, 0.7], round: [[0, 0, 0.75]], steep: 0.3, steps: [['stones', 'hold', 1.5, 'Set the stones round'], ['sticks', 'tap', 0.25, 'Lean a stick in', 3], ['light', 'tap', 0.1, 'Light it', 1]] },
  log:     { half: [0.75, 0.25], round: [[-0.45, 0, 0.3], [0.45, 0, 0.3]], steep: 0.35, steps: [['drop', 'tap', 0.25, 'Roll it into place', 1]] },
  blanket: { half: [0.8, 1], round: [[0, -0.5, 0.7], [0, 0.5, 0.7]], steep: 0.35, steps: [['shake', 'tap', 0.75, 'Shake it out', 1]] },
  lantern: { half: [0.12, 0.12], round: [[0, 0, 0.14]], steep: 0.5, steps: [['light', 'tap', 0.3, 'Light it', 1]] },
  // Other lanterns and the string lights (fireside.js): two poles two and a half metres apart, bulbs strung between them well over your head.
  candle:  { half: [0.1, 0.1], round: [[0, 0, 0.12]], steep: 0.5, steps: [['light', 'tap', 0.3, 'Light it', 1]] },
  gaslamp: { half: [0.14, 0.14], round: [[0, 0, 0.16]], steep: 0.4, steps: [['pump', 'tap', 0.25, 'Pump it up', 3], ['light', 'tap', 0.3, 'Light it', 1]] },
  string:  { half: [1.3, 0.12], round: [[-1.25, 0, 0.12], [1.25, 0, 0.12]], steep: 0.4, steps: [['poles', 'tap', 0.35, 'Push in a pole', 2], ['hang', 'hold', 1.2, 'String the bulbs']] },
  chair:   { half: [0.35, 0.35], round: [[0, 0, 0.35]], steep: 0.35, steps: [['open', 'tap', 0.35, 'Snap it open', 1]] },
};
// What you can put down, in the order it is offered. most: how many. A shelter you own, or the best bed you have without one.
export const PIECES = {
  bed: { most: 1, icon: '⛺' }, fire: { most: 1, icon: '🔥', name: 'Fire' }, log: { most: 2, icon: '🪵', name: 'Log seat' },
  blanket: { most: 1, icon: '🧺', name: 'Blanket' }, lantern: { most: 2, icon: '🏮', name: 'Lantern' }, chair: { most: 1, icon: '🪑' }, string: { most: 1, icon: '💡', name: STRING.name },
};
export const SPREAD = 16;                           // the camp stays within this of its first piece, metres
const OPEN = 0.7;                                   // clear ground between a bed and a fire

export const bedOf = state => { const c = camp(state), s = c.shelter; return hasKit(state) && withYou('shelter') && SHELTERS[s] && !SHELTERS[s].hang && bagHere(state) ? s : bagHere(state) ? 'roll' : 'leaves'; };
export const lookOf = (k, state) => k === 'bed' ? bedOf(state) : k === 'lantern' ? lampOf(state) : k;
export const nameOf = (k, state, s = null) => k === 'bed' ? { tent: 'Tent', hot: 'Hot tent', tarp: 'Tarp', bivy: 'Bivy', roll: 'Sleeping bag', leaves: 'Bed of leaves' }[s ?? bedOf(state)] : k === 'chair' ? CHAIRS[camp(state).chair]?.name ?? 'Chair' : k === 'lantern' ? LAMPS[s ?? lampOf(state)]?.name ?? 'Lantern' : PIECES[k].name;
export const kinds = state => Object.keys(PIECES).filter(k => k === 'chair' ? CHAIRS[camp(state).chair] && withYou('chair') : k === 'string' ? hasString(state) : true);
export const look = p => LOOKS[p.s ?? p.k];

// The steps one by one: { id, how, secs, say, of (which of its id), n (how many of them) }.
const made = new Map();
export function stepsOf(l) {
  if (!made.has(l)) made.set(l, LOOKS[l].steps.flatMap(([id, how, secs, say, n = 1]) => Array.from({ length: n }, (_, of) => ({ id, how, secs, say, of, n }))));
  return made.get(l);
}
export const done = p => p.n >= stepsOf(p.s ?? p.k).length;
// How far each step has got with t of them done (3.4: three, and two fifths of the next): { roll: 1, stake: 2.4, raise: 0 }.
export function progress(l, t) {
  const v = {};
  stepsOf(l).forEach((s, i) => { v[s.id] = (v[s.id] ?? 0) + Math.max(0, Math.min(1, t - i)); });
  return v;
}

// A point in a piece's own frame, on the ground of the world.
export const at = (p, x, z) => [p.x + x * Math.cos(p.a) + z * Math.sin(p.a), p.z - x * Math.sin(p.a) + z * Math.cos(p.a)];
// How the ground lies under it: { y, gx, gz (its lean along the world's x and z), steep, lumpy (the worst it stands off that lean, m) }.
export function lie(l, x, z, a) {
  const [w, h] = LOOKS[l].half, p = { x, z, a }, pts = [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h], [w, h], [-w, h], [w, -h], [-w, -h]].map(([u, v]) => { const q = at(p, u, v); return [q[0], q[1], world.height(...q)]; });
  const across = (pts[1][2] - pts[2][2]) / (2 * w), along = (pts[3][2] - pts[4][2]) / (2 * h), c = Math.cos(a), s = Math.sin(a);
  const y = pts.reduce((n, q) => n + q[2], 0) / pts.length, gx = across * c + along * s, gz = -across * s + along * c;
  return { y, gx, gz, steep: Math.hypot(gx, gz), lumpy: Math.max(...pts.map(q => Math.abs(q[2] - y - gx * (q[0] - x) - gz * (q[1] - z)))) };
}
const FLATNESS = 0.22;
// Wood enough for a camp's fire within a short walk: farther than for one lit on the spot (camp.js firewood), as you have the evening for it.
export const woodBy = (x, z) => firewood(x, z) || [28, 42].some(r => [...Array(12).keys()].filter(a => world.woodsAt(x + Math.sin(a * 0.524) * r, z + Math.cos(a * 0.524) * r)).length >= 2);
const circles = p => look(p).round.map(([x, z, r]) => [...at(p, x, z), r]);
// The named campsites have a ring, two logs and a woodpile already, which a camp of your own goes round.
const siteRounds = c => { const q = { x: c.x, z: c.z, a: c.facing }; return [[0, 0, 0.8], ...[-1, 1].flatMap(s => [[s * 1.9, -0.4, 0.35], [s * 1.9, 0.6, 0.35]]), [1.75, -2, 0.55]].map(([x, z, r]) => [...at(q, x, z), r]); };
const SMALL = ['lantern'], FLAT = ['blanket'];

// Can it go there? '' if so, or why not, in a few words. pieces: what is down already.
export function fits(state, k, x, z, a, pieces = []) {
  const l = lookOf(k, state), p = { k, s: l, x, z, a }, L = LOOKS[l], site = siteAt(x, z, 14);
  for (const [px, pz] of [[x, z], ...circles(p)]) {
    const s = world.surfaceAt(px, pz);
    if (s === 'water' || s === 'ice') return 'Not on the water';
    if (s === 'road' || s === 'gravel' || s === 'dirt' || s === 'boardwalk') return 'Off the trail a little';
    if (world.blocked(px, pz, 0)) return 'Something in the way';
  }
  if (Math.max(Math.abs(x), Math.abs(z)) > world.HALF - 15) return 'Too near the edge of the map';
  if (fireable(x, z)) return 'Not in town';
  const g = lie(l, x, z, a);
  if (g.steep > L.steep) return k === 'bed' ? 'Too steep to sleep on' : 'Too steep here';
  if (g.lumpy > FLATNESS) return 'Too lumpy here';
  if (k === 'fire' && site) return 'There is a fire ring here already';
  if (k === 'fire' && !woodBy(x, z) && (state.wood || 0) < FIRE_WOOD) return 'No dead wood by here, and none in the bag';
  if (pieces.length && Math.hypot(pieces[0].x - x, pieces[0].z - z) > SPREAD) return 'Too far from the rest of the camp';
  const mine = circles(p), near = (c, gap = 0) => mine.some(m => Math.hypot(m[0] - c[0], m[1] - c[1]) < m[2] + c[2] + gap);
  for (const q of pieces) {
    if (SMALL.includes(k) && FLAT.includes(q.k) || SMALL.includes(q.k) && FLAT.includes(k)) continue;   // a lantern may stand on the blanket
    const hot = k === 'bed' && q.k === 'fire' || k === 'fire' && q.k === 'bed';
    if (circles(q).some(c => near(c, hot ? OPEN : 0))) return hot ? `Too close to the ${k === 'bed' ? 'fire' : 'bed: sparks'}` : 'Something is there already';
  }
  if (site && siteRounds(site).some((c, i) => near(c, k === 'bed' && !i ? OPEN : 0))) return 'Something is there already';
  return '';
}

// ---- What the save keeps ----
export const standing = (state, map) => { const p = camp(state).pitched; return p?.map === map && p.pieces?.length ? p : null; };
const cm = v => Math.round(v * 100) / 100;
export function putDown(state, map, k, x, z, a, n = 0) {
  const c = camp(state);
  if (c.pitched?.map !== map) c.pitched = { map, pieces: [] };        // one camp at a time: one left on another island is packed up
  const p = { k, x: cm(x), z: cm(z), a: cm(a), n, ...(k === 'bed' || k === 'lantern' && lampOf(state) !== 'lantern' ? { s: lookOf(k, state) } : {}) };
  c.pitched.pieces.push(p);
  return p;
}
export function takeUp(state, p) {
  const c = camp(state), l = c.pitched?.pieces ?? [], i = l.indexOf(p);
  if (i >= 0) l.splice(i, 1);
  if (!l.length) delete c.pitched;
}
export function strike(state) { delete camp(state).pitched; }
export const left = (state, k, pieces) => PIECES[k].most - pieces.filter(p => p.k === k).length;
// What to offer next: the first kind with one left.
export const nextUp = (state, pieces, after = null) => { const l = kinds(state), i = Math.max(0, l.indexOf(after)); return [...l.slice(i), ...l.slice(0, i)].find(k => left(state, k, pieces) > 0) ?? null; };
// Turned toward the fire, if there is one near: where a seat or a tent's door would face. null with none.
export function faceFire(x, z, pieces) {
  const f = pieces.find(p => p.k === 'fire') ?? siteAt(x, z, 14), d = f && Math.hypot(f.x - x, f.z - z);
  return f && d > 0.5 && d < 9 ? Math.atan2(f.x - x, f.z - z) : null;
}
// Where you sit on it: [{ x, z, a, up (the hips over the ground, m) }]. A log is sat on from the side the fire is.
export function seatsOf(state, p, pieces) {
  if (p.k === 'log') {
    const f = faceFire(p.x, p.z, pieces), back = f !== null && Math.cos(f - p.a) < 0, a = p.a + (back ? Math.PI : 0);
    return [-0.36, 0.36].map(x => { const [sx, sz] = at(p, x, back ? -0.05 : 0.05); return { x: sx, z: sz, a, up: 0.42 }; });
  }
  if (p.k === 'chair') return [{ x: p.x, z: p.z, a: p.a, up: CHAIRS[camp(state).chair]?.seat ?? 0.34 }];
  if (p.k === 'blanket') return [-0.4, 0.4].map(x => { const [sx, sz] = at(p, x, 0.1); return { x: sx, z: sz, a: p.a, up: SIT_GROUND + 0.03 }; });
  return [];
}
// A campsite's two logs, sat on facing the fire and a little toward the view past it.
export const siteSeats = c => [-1, 1].map(s => { const [x, z] = at({ x: c.x, z: c.z, a: c.facing }, s * 1.86, 0.2); return { x, z, a: c.facing - s * 1.15, up: 0.42 }; });
