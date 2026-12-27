// Who is at the cozy places: the bar's three and its cat, the balloon's pilot, and the night market's crowd. Looks and what they do with themselves; nobody has a name
// or says who they are. Clothes and looks are apparel.js ids; peopleMesh.js draws and moves them.
import { person, live, act, smokeAt } from './peopleMesh.js';
import { catProp } from './creature.js';
import { BAR, MARKET, at } from './cozyPlots.js';
import { ROOM } from './cozyMesh.js';

const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...o });
const WHO = {
  keeper: { kit: kit({ top: 'thermal', over: 'none', bottoms: 'overalls', shoes: 'docs' }), look: look({ skin: 5, hair: 'short', hairColor: 'grey', beard: 'goatee', height: 183 }) },
  player: { kit: kit({ head: 'mill-cap', top: 'wool-sweater', bottoms: 'jeans-rolled', shoes: 'docs' }), look: look({ skin: 3, hair: 'long', hairColor: 'dark', height: 170 }) },
  reader: { kit: kit({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'auburn', height: 165 }) },
  pilot: { kit: kit({ head: 'beanie', top: 'wool-sweater', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'curly', hairColor: 'grey', height: 168 }) },
};
const CROWD = [
  { kit: kit({ head: 'bucket', top: 'flannel-green', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', height: 180 }) },
  { kit: kit({ top: 'breton', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 1, hair: 'curly', hairColor: 'auburn', height: 167 }) },
  { kit: kit({ head: 'cap-red', top: 'tee-cream', bottoms: 'dickies-khaki', shoes: 'arizona' }), look: look({ skin: 5, hair: 'buzz', hairColor: 'black', height: 186 }) },
  { kit: kit({ top: 'rugby', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 4, hair: 'ponytail', hairColor: 'black', height: 164 }) },
  { kit: kit({ head: 'beret', top: 'ringer-red', bottoms: 'jeans-rolled', shoes: 'docs' }), look: look({ skin: 2, hair: 'long', hairColor: 'white', height: 162 }) },
  { kit: kit({ head: 'mill-cap', top: 'flannel-red', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', beard: 'full', height: 177 }) },
  { kit: kit({ top: 'tee-mustard', bottoms: 'baggies-navy', shoes: 'arizona' }), look: look({ skin: 5, hair: 'afro', hairColor: 'black', height: 172 }) },
  { kit: kit({ head: 'beanie', top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boots' }), look: look({ skin: 1, hair: 'shaggy', hairColor: 'brown', beard: 'stubble', height: 181 }) },
];

// What somebody has going (Finn, 2026-12-24: "you should definitely be able to smoke and drink"): habit(what, id, every) and then h(me, dt, air) before live(), which gives { sesh, lift } to
// put in with the rest: something in the hand all the time, up to the lips every so often, and the smoke of it (air: smoke.js). h.after(me, dt, air) goes after live().
function habit(hold, id, every = 11, long = 1.5) {
  let t = Math.random() * every, n = 0, up = 0; const who = {};
  return { step(dt) { t += dt; if (t > every) { t = -Math.random() * every * 0.5; n++; } const u = t < 0 ? 0 : Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (long - t) / 0.5)); up = u * u * (3 - 2 * u); return { sesh: { hold, id, left: 1 - 0.8 * ((n % 9) / 9) }, lift: up }; },
    after(me, dt, air) { if (!air || !(hold === 'smoke' || hold === 'joint') || !(me.userData.held.k > 0.9)) return; me.updateMatrixWorld(true); air.follow(who, { ...smokeAt(me), lift: up }, dt); } };
}
// The bar. frame(dt, m): m the music, { on, beat (counting up), hits (0 to 1, how hard the hands go) }, you: where your eyes are, or null.
export function barFolk(ox, oy, oz) {
  const all = ['keeper', 'player', 'reader'].map(n => person(WHO[n])), [keeper, player, reader] = all, cat = catProp('grey'), W = (x, y, z) => [ox + x, oy + y, oz + z], C = ROOM.cat; let t = 0, wipe = 0, next = 5, head = 0, headTo = 0, tail = 0, stretch = 0;
  const read = habit('smoke', undefined, 14, 2), smokeBreak = habit('smoke', undefined, 4.5, 1.6); let rest = 12;
  cat.root.position.set(ox + C[0] - 0.42, oy + C[1], oz + C[2]); cat.root.rotation.y = 0.5; all.forEach(m => { m.castShadow = false; });
  const folk = { all: [...all, cat.root], keeper, cat, air: null,
    frame(dt, m, you) {
      t += dt; if ((next -= dt) < 0) { next = 7 + Math.random() * 9; wipe = wipe ? 0 : 1; headTo = (Math.random() - 0.5) * 1.6; if (Math.random() < 0.3) act(reader, 'nod'); if (Math.random() < 0.2) stretch = 2.4; }
      const [kx, kz] = ROOM.keeper, a = t * 2.4; live(keeper, dt, { x: ox + kx + (wipe ? 1.1 : 0), y: oy, z: oz + kz, face: 0, look: you, hands: wipe ? [[-0.12 + 0.13 * Math.sin(a), 1.13, 0.42 + 0.05 * Math.cos(a)], [0.27, 1.1, 0.36]] : [[-0.07 + 0.02 * Math.sin(a), 1.2, 0.27 + 0.02 * Math.cos(a)], [0.07, 1.17, 0.27]] });      // wiping down, or polishing a glass
      // One hand comes off the keys now and then for a smoke, and the other keeps the tune going.
      rest -= dt; if (rest < -10) rest = 24 + Math.random() * 20; const off = rest < 0;
      const [px, pz] = ROOM.player, b = m?.on && m.piano !== false ? (m.beat ?? 0) * Math.PI : 0, h = m?.on && m.piano !== false ? 0.035 : 0; live(player, dt, { x: ox + px, y: oy, z: oz + pz, face: -Math.PI / 2, look: W(-4, 1.05 + 0.06 * Math.sin(t * 0.4), pz), sit: 1, seat: 0.5, feet: [0, 0.46], ...(off ? smokeBreak.step(dt) : null),
        hands: [off ? null : [-0.17 + 0.1 * Math.sin(b * 0.25), 0.86 + h * Math.max(0, Math.sin(b)), 0.46], [0.2 + 0.14 * Math.sin(b * 0.13 + 1), 0.86 + h * Math.max(0, Math.sin(b + 2)), 0.46]] });
      if (off) smokeBreak.after(player, dt, folk.air);
      const [rx, rz] = ROOM.reader; live(reader, dt, { x: ox + rx, y: oy, z: oz + rz, face: -1.9, look: W(rx - 0.45, 0.6, rz - 0.15), sit: 1, seat: 0.47, hands: [null, [0.05, 0.86, 0.36]], ...read.step(dt) }); read.after(reader, dt, folk.air);
      head += (headTo - head) * Math.min(1, dt * 2); stretch = Math.max(0, stretch - dt); tail = m?.on ? 0.5 * Math.sin((m.beat ?? 0) * Math.PI / 2) : 0.3 * Math.sin(t * 0.7); const s = Math.sin(Math.min(1, stretch / 2.4) * Math.PI); cat.pose({ lie: 1 - 0.5 * s, sit: 0.25 * s, headYaw: head, headDown: 0.12 - 0.3 * s, tail: -1.1 + 0.2 * tail }); cat.root.getObjectByName('tail').rotation.z = tail;      // its tail keeps time
    } };
  return folk;
}
export const pilot = () => person(WHO.pilot);

// The market's: a cook, stallkeepers, people eating, looking, talking in twos.
export function marketFolk() {
  const M = MARKET, wx = (u, v) => at(M, u, v), spots = [
    { who: 0, u: -0.35, v: -6.75, face: 0, cook: true }, { who: 5, u: -9.4 - 0.55, v: -4.6 - 0.6, face: 0.75, keep: true }, { who: 3, u: 9.4 + 0.55, v: -5.2, face: -0.75, keep: true }, { who: 4, u: -9.75, v: 5.55, face: 2.3, keep: true, has: habit('coffee', undefined, 16) },
    { who: 1, u: -1.8, v: M.stool.v, face: Math.PI, sit: 1, eat: true }, { who: 2, u: -0.9, v: M.stool.v, face: Math.PI, sit: 1, eat: true }, { who: 6, u: 2.4, v: 1.9, face: 2.2, with: 7, has: habit('beer', undefined, 9) }, { who: 7, u: 3.2, v: 1.3, face: -0.9, with: 6, has: habit('smoke', undefined, 8) },
  ], all = spots.map(s => { const me = person(CROWD[s.who]); [s.x, s.z] = wx(s.u, s.v); return { ...s, me }; }); let t = 0, turn = 0, say = 3;
  const folk = { all: all.map(s => s.me), spots: all, air: null,
    frame(dt, ground, you) {
      t += dt; if ((say -= dt) < 0) { say = 2.5 + Math.random() * 4; turn = 1 - turn; const p = all[6 + turn].me; if (Math.random() < 0.3) act(p, 'laugh'); }
      all.forEach((s, i) => {
        const near = you && Math.hypot(you[0] - s.x, you[2] - s.z) < 3.4, o = s.with ? all.find(q => q.who === s.with) : null, want = { x: s.x, y: ground(s.x, s.z), z: s.z, face: s.face, look: near ? you : o ? [o.x, ground(o.x, o.z) + 1.6, o.z] : null, talk: !!o && (i % 2 === turn) };
        if (s.keep && near && !s.met) { s.met = true; act(s.me, 'wave'); } if (you && Math.hypot(you[0] - s.x, you[2] - s.z) > 14) s.met = false;
        if (s.cook) { const a = t * 2.2; want.hands = [[-0.22 + 0.1 * Math.sin(a), 1.12, 0.4 + 0.08 * Math.cos(a)], [0.2, 1.08, 0.38]]; if (near) want.look = you; }
        if (s.sit) { const e = Math.max(0, Math.sin(t * 1.1 + i * 2)) ** 3; Object.assign(want, { sit: 1, seat: M.stool.y, feet: [0.18, 0.36], hands: [[-0.1, 1.02 + 0.2 * e, 0.42 - 0.14 * e], [0.16, 1.0, 0.42]], look: near ? you : [s.x - Math.sin(s.face) * -0.5, ground(s.x, s.z) + 1.0, s.z + Math.cos(s.face) * 0.5] }); }
        if (s.has) Object.assign(want, s.has.step(dt));
        live(s.me, dt, want); s.has?.after(s.me, dt, folk.air);
      });
    } };
  return folk;
}
