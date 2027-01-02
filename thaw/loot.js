// What is lying about: finds thrown out of robots, chests, the machines that sell, and Sixpence, who is somewhere else every time. What a find is made of is in gear.js.
import * as THREE from 'three';
import * as I from './planet.js';
import { GUNS, createPerson } from './actors.js';
import { painted as P, merged } from './scenery.js';
import { SLAB, lamp, PALE, STONE, DARK, COOL, LAMP } from './concrete.js';
import { QUALITY, ELEMENT, roll, rollQuality, score, worth, cost, current, wear, fate, bag, scrap, ROOM } from './gear.js';
import { buff, you as me } from './classes.js';

const { TREE: T, nearer, START } = I, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tube = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), isle = n => I.isles.find(s => s.name === n), roof = (x, z, from = 300) => [x, I.floorAt(x, z, from, 1), z];
const garden = isle('garden'), shelf = isle('shelf'), dry = ([x, y, z]) => y > 0.6, high = I.isles.filter(s => !s.name && s.r > 6).sort((a, b) => b.y1 - a.y1);
// A clear spot of level ground near here.
function level(x, z, R = 30, r = 2.2) { for (let d = 0; d < R; d += 2) for (let k = 0; k < 9; k++) { const a = k * 0.7 + d, u = x + Math.sin(a) * d, v = z + Math.cos(a) * d, y = I.terrain(u, v); if (y > 1.2 && Math.hypot(...I.slopeAt(u, v)) < 0.3 && !I.blocked(u, v, y + 0.3, y + 4, r)) return [u, y, v]; } return roof(x, z); }
export const CHESTS = [[T.x + 7, T.top, T.z + 4], [garden.x - garden.r * 0.4, garden.y1, garden.z - garden.r * 0.3], [shelf.x + shelf.r * 0.35, shelf.y1, shelf.z + shelf.r * 0.5], ...I.spires.slice(0, 6).map(s => roof(s.x, s.z)), ...I.blocks.slice(0, 5).map(b => { const t = b.tiers.at(-1); return roof(t.x, t.z); }), ...I.halls.map(h => roof(h.x, h.z, h.y + 1)), ...[2, 7, 11].map(i => T.leaves[i]).map(q => [q.x, q.y, q.z]), ...high.filter((_, i) => i % 3 === 0).slice(0, 6).map(s => [s.x, s.y1, s.z]), ...I.PRIZES].filter(dry).map(([x, y, z], i) => ({ x, y, z, i, shut: true, lid: 0 }));
export const MACHINES = [[T.x - 8, T.top, T.z + 2], [garden.x + garden.r * 0.1, garden.y1, garden.z + garden.r * 0.55], [shelf.x - shelf.r * 0.3, shelf.y1, shelf.z - shelf.r * 0.2], level(START.x + 16, START.z - 2), level(228, -20), level(-250, 122), level(-286, -92), level(30, -262)].map(([x, y, z], i) => { I.addSolid({ k: 'cyl', x, z, r: 0.9, y0: y - 1, y1: y + 2.3 }); return { id: 'machine', n: i, name: 'The machine', x, y, z, stock: null }; });
export const STOPS = [level(START.x - 2, START.z + 16), [garden.x - garden.r * 0.1, garden.y1, garden.z - garden.r * 0.55], level(-246, 250), [shelf.x - shelf.r * 0.2, shelf.y1, shelf.z + shelf.r * 0.45], level(330, -116), level(64, -250)];
export const SAYS = { machine: ['It hums. It wants exact change.', 'Everything in it was found near something that fell over.', 'A light comes on that says THANK YOU. Nothing has happened yet.'], trader: ['Sixpence. I was somewhere else a minute ago. So was all of this.', 'I do not ask where I got it, and I would like you to do the same.', 'Three nations, no border, no customs. It has been a wonderful year.', 'That one talks. Only to say the same thing twice, but it means it.'] };

export const buildMachines = () => MACHINES.map(m => { const L = [P(box(1.3, 2.2, 0.9), PALE, 0, 1.1, 0), P(box(1.44, 0.22, 1.04), 0x2f9c98, 0, 2.25, 0), P(box(0.94, 0.96, 0.06), DARK, -0.08, 1.42, 0.46), ...[0, 1, 2, 3].map(i => P(box(0.3, 0.3, 0.1), QUALITY[i + 1].tint, -0.3 + 0.44 * (i % 2), 1.64 - 0.42 * (i >> 1), 0.47)), P(box(0.12, 0.5, 0.06), COOL, 0.53, 1.5, 0.46), P(box(0.9, 0.2, 0.08), DARK, 0, 0.5, 0.46), P(tube(0.05, 0.05, 0.9, 5), DARK, 0, 2.7, 0), P(new THREE.TorusGeometry(0.34, 0.07, 6, 18), LAMP, 0, 3.3, 0), P(tube(1.4, 1.5, 0.12, 14), STONE, 0, 0.02, 0)], o = merged(L, SLAB); o.position.set(m.x, m.y, m.z); o.rotation.y = m.turn = Math.atan2(START.x - m.x, START.z - m.z); lamp(m.x, m.y + 3.3, m.z, 3, LAMP, 1); return o; });

export function createLoot({ scene, fx, sound, tell, wallet, changed }) {
  const drops = [], models = {}, basic = c => new THREE.MeshBasicMaterial({ color: c }), hoops = QUALITY.map(q => basic(q.tint)), hoop = new THREE.TorusGeometry(0.62, 0.05, 5, 24).rotateX(Math.PI / 2), halo = new THREE.TorusGeometry(0.34, 0.07, 6, 18), bead = new THREE.IcosahedronGeometry(0.2, 1);
  function model(g) { const o = new THREE.Group(), ring = new THREE.Mesh(hoop, hoops[g.q]), turn = new THREE.Group(); if (g.shield) turn.add(new THREE.Mesh(halo, hoops[g.q]), new THREE.Mesh(bead, basic(0x8fe8ff))); else { const m = (models[g.n] ??= GUNS[g.n]()).clone(); m.scale.setScalar(1.35); m.position.z = -0.4; turn.add(m); } turn.position.y = 0.85; o.add(ring, turn); o.turn = turn; if (g.q > 2) { const r2 = new THREE.Mesh(hoop, hoops[g.q]); r2.scale.setScalar(1.35); r2.position.y = 0.06; o.add(r2); } return o; }
  const gone = d => { scene.remove(d.o); drops.splice(drops.indexOf(d), 1); };
  function drop(x, y, z, g, burst = 1) { if (drops.length > 15) gone(drops[0]); const o = model(g), d = { g, o, x, y: y + 0.5, z, vx: rnd(-5, 5) * burst, vy: 8 * burst, vz: rnd(-5, 5) * burst, t: 0, down: false }; scene.add(o); drops.push(d); if (g.q > 2) { sound.play('win'); tell.note(QUALITY[g.q].name, g.name, QUALITY[g.q].tint); } return d; }
  // Something of a robot's is left over, now and then. A probe and a senior always leave something.
  function from(r) {
    const [x, y, z] = r.site ? [r.x + rnd(-6, 6), I.floorAt(r.x, r.z, r.y + 2, 1) + 1, r.z + rnd(-6, 6)] : [r.x, r.y + 0.6, r.z]; if (r.site) { for (let i = 0; i < (r.boss ? 4 : 2); i++) drop(x, y, z, roll(me.level, rollQuality(buff.luck * 1.5, r.boss ? 2 : 1)), 1.6); return; }
    if (r.senior) drop(x, y, z, roll(me.level, rollQuality(buff.luck * 1.6, 1))); else if (Math.random() < ({ brute: 0.7, tanker: 1, mite: 0.02, popper: 0.03 }[r.kind] ?? 0.085) * buff.luck) drop(x, y, z, roll(me.level, rollQuality(buff.luck, r.big ? 1 : 0)));
  }
  // ---- The chests ---- shut again once another probe has been scrapped
  const shell = merged([P(box(1.2, 0.6, 0.8), 0xe6e0d2, 0, 0.3, 0), P(box(1.26, 0.1, 0.86), 0xf0785a, 0, 0.1, 0), P(box(0.9, 0.06, 0.5), LAMP, 0, 0.58, 0)]), lid = merged([P(box(1.24, 0.24, 0.84), 0x2f9c98, 0, 0.12, 0.42), P(box(0.3, 0.2, 0.06), LAMP, 0, 0.06, 0.86), P(box(0.12, 0.27, 0.88), 0xf6c04a, 0.4, 0.12, 0.42), P(box(0.12, 0.27, 0.88), 0xf6c04a, -0.4, 0.12, 0.42)]);
  for (const c of CHESTS) { const o = new THREE.Group(), l = lid.clone(); l.position.set(0, 0.6, -0.42); o.add(shell.clone(), l); o.rotation.y = c.i * 2.4; o.lid = l; scene.add(o); c.o = o; }
  function open(c) { c.shut = false; sound.play('buy'); sound.play('mount'); fx.bolts(c.x, c.y + 0.8, c.z, 14); fx.ring(c.x, c.y + 0.3, c.z, 3, 0xffe9a8, 0.5); drop(c.x, c.y + 0.6, c.z, roll(me.level, rollQuality(buff.luck * 1.3, 1)), 0.6); if (Math.random() < 0.4) drop(c.x, c.y + 0.6, c.z, roll(me.level, rollQuality(buff.luck), true), 0.6); changed(); }
  // ---- Sixpence ---- a rug, a lamp, and a good deal of somebody else's property
  const person = createPerson({ jacket: 0x4a3f78, trim: 0xf6c04a, legs: 0x2b2540, boots: 0x5b3d2a, scarf: 0x7dffb4, hair: 0x2b2540, skin: 0xb9805a, hat: 0x4a3f78, pack: false }), cart = merged([P(box(3.4, 0.07, 2.2), 0xf0785a, 0, 0.05, 0.9), P(box(3.0, 0.08, 1.8), 0x7a4f86, 0, 0.06, 0.9), ...[0, 1, 2].map(i => P(new THREE.IcosahedronGeometry(0.16, 0), QUALITY[i + 2].tint, (i - 1) * 1.0, 0.3, 1.1)), P(tube(0.05, 0.05, 3.4, 6), DARK, 1.5, 1.7, -0.2), P(new THREE.IcosahedronGeometry(0.34, 1), [0.5, 2.3, 1.2], 1.5, 3.5, -0.2), P(box(1.1, 0.8, 0.7), 0x8a5a4a, -1.3, 0.45, -0.3), P(tube(0.3, 0.3, 1.2, 9), 0x2f9c98, -1.3, 1.0, -0.3, 0, 0, Math.PI / 2)]), trader = { id: 'trader', name: 'Sixpence', x: 0, y: 0, z: 0, stock: null }; scene.add(person.root, cart);
  function move(n) { const [x, y, z] = STOPS[n % STOPS.length]; Object.assign(trader, { x, y, z, stock: null }); }
  move(0);
  // What is for sale: five things in a machine, four rarer ones on the rug. New ones every time a probe goes.
  function stock(k) { if (k.stock && k.at === me.level) return k.stock; k.at = me.level; const rug = k.id === 'trader'; return k.stock = Array.from({ length: rug ? 5 : 6 }, (_, i) => { const g = roll(me.level, rollQuality(buff.luck * (rug ? 2.2 : 1.1), rug ? 2 : i ? 0 : 1), i < (rug ? 1 : 2)); return { g, cost: Math.round(cost(g) * (rug ? 0.9 : 1) / 5) * 5, sold: false }; }); }
  // Wears it if that hand is empty or it is better, or else it goes in the bag. Says which; 'full' is neither.
  function put(g) { const how = fate(g); if (how === 'bag') { g.fresh = true; bag.push(g); } else if (how !== 'full') wear(g); changed(); return how; }
  // Picked up off the ground: into the bag, or on at once if you ask for that or have nothing there. With the bag full the old one is left lying where the new one was.
  function grab(d, on) { const g = d.g, was = current(g), full = bag.length >= ROOM; if (!was || on) { if (was && full) { wear(g); scrap([was]); drop(d.x, d.y, d.z, was, 0.5); } else wear(g); changed(); return was ? full ? 'left' : 'swap' : 'wear'; } if (full) return 'full'; g.fresh = true; bag.push(g); changed(); return 'bag'; }
  let at = null; const spin = { t: 0 };
  return {
    drops, chests: CHESTS, trader, from, drop, stock, put, stops: [...MACHINES, trader],
    renew(n) { for (const c of CHESTS) c.shut = true; for (const m of MACHINES) m.stock = null; move(n); },
    save: () => ({ open: CHESTS.filter(c => !c.shut).map(c => c.i) }), load(s, n) { for (const c of CHESTS) c.shut = !s?.open?.includes(c.i); move(n); },
    get at() { return at; },                                         // { drop } or { chest } or null: what the talk button would take
    take(on = false) { if (!at) return false; if (at.chest) { open(at.chest); return true; } const d = at.drop; gone(d); const how = grab(d, on); at = null; sound.play('catch'); if (how === 'full') { wallet.embers += worth(d.g); sound.play('buy'); tell.note(d.g.name, `Scrapped, +${worth(d.g)} embers`); return true; } if (how !== 'bag') sound.play('level', null, 0.5); tell.note(d.g.name, { bag: 'In the bag', wear: 'On', swap: 'On. The old one is in the bag', left: 'On. The old one is on the ground' }[how]); return true; },
    update(dt, u, eye, hands) {
      spin.t += dt; at = null; let best = 2.9; for (const d of [...drops]) {
        d.t += dt; if (!d.down) { d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const g = I.floorAt(d.x, d.z, d.y + 0.4, 0.6); if (d.vy < 0 && d.y <= g + 0.1) { d.y = g + 0.1; d.down = true; } const b = I.blocked(d.x, d.z, d.y + 0.2, d.y + 0.8, 0.4); if (b) { d.x += b[0] * b[2]; d.z += b[1] * b[2]; } }
        if (d.t > 150) { gone(d); continue; } const x = nearer(d.x, eye.x), z = nearer(d.z, eye.z); d.o.visible = Math.hypot(x - eye.x, z - eye.z) < 130; d.o.position.set(x, d.y, z); d.o.turn.rotation.y = d.t * 1.6; d.o.turn.position.y = 0.85 + 0.1 * Math.sin(d.t * 2.4); const far = Math.hypot(nearer(d.x, u.x) - u.x, d.y - u.y, nearer(d.z, u.z) - u.z);
        // Plain, and worse than what you wear: it goes straight to embers.
        const was = current(d.g); if (hands && d.down && d.t > 0.8 && far < 2.2 && was && d.g.q === 0 && score(was) >= score(d.g)) { fx.bolts(d.x, d.y + 0.5, d.z, Math.round(worth(d.g) / 2)); gone(d); continue; } if (hands && d.t > 0.5 && far < best) { best = far; at = { drop: d }; }
      }
      for (const c of CHESTS) { const x = nearer(c.x, eye.x), z = nearer(c.z, eye.z), d = Math.hypot(x - eye.x, z - eye.z); c.o.visible = d < 260; if (!c.o.visible) continue; c.o.position.set(x, c.y, z); c.lid += ((c.shut ? 0 : 1) - c.lid) * Math.min(1, 7 * dt); c.o.lid.rotation.x = -1.9 * c.lid; if (c.shut && hands) { const f = Math.hypot(nearer(c.x, u.x) - u.x, c.y - u.y, nearer(c.z, u.z) - u.z); if (f < best) { best = f; at = { chest: c }; } } if (c.shut && Math.random() < 1.4 * dt && d < 90) fx.glow(x + rnd(-0.6, 0.6), c.y + rnd(0.6, 1.4), z + rnd(-0.6, 0.6), 0.16, 0xffd36b, 0.8); }
      const x = nearer(trader.x, eye.x), z = nearer(trader.z, eye.z), d = Math.hypot(x - eye.x, z - eye.z); person.root.visible = cart.visible = d < 240; if (d < 240) { const a = Math.atan2(u.x - x, u.z - z); person.root.position.set(x, trader.y, z); person.root.rotation.y = a; cart.position.set(x, trader.y, z); cart.rotation.y = a; if (d < 80) person.pose({ speed: 0, stride: 0, grounded: true, vy: 0, wave: d < 18 && d > 5 && spin.t % 6 < 1.8 }, dt); }
    },
    near: (x, y, z) => [...MACHINES, trader].find(k => Math.hypot(k.x - x, k.z - z) < 3.4 && Math.abs(k.y - y) < 2.5) ?? null, seam(go) { for (const d of drops) if (Math.hypot(nearer(d.x, 0) - d.x, nearer(d.z, 0) - d.z) > 1) go(d); },
  };
}
