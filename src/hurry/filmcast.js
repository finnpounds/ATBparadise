// Who and what is in No Hurry's cutscenes (films.js has what happens in them): people and bikes made for one scene and put away after it, and the game's own figures of them hidden meanwhile. Made only with ?hurry.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg.js';
import * as four from './leg4.js';
import * as five from './leg5.js';
import { PLACES } from './shops.js';
import { buildBike, disposeBike, fuse } from '../bikeMesh.js';
import { buildStand, CLAMP } from '../itemMesh.js';
import { person, live, act } from '../peopleMesh.js';

const { sin, cos, PI, min, max } = Math, ground = (x, z) => world.height(x, z);
// In what order a bike goes together. What isn't named comes last.
const ORDER = [['frame', 'fork', 'headset'], ['rims', 'hubs', 'cassette'], ['tyres'], ['cranks', 'rings', 'pedals'], ['chain', 'rearMech', 'frontMech'], ['stem', 'bars', 'grips'], ['seatpost', 'saddle'], ['brakes', 'levers', 'shifters', 'frontShifter']];

// k: what play.js lends its helpers. fly(g, e, t): the kite, e of the way up.
export function createCast(k) {
  const { d, H, scene, props, folk, logSeat, fly, ridden, poseOf, junk, cone, pie } = k, dressed = name => L.FOLK[name] ?? Object.values(PLACES).flat().find(p => p.keep.name === name)?.keep;
  let made = new Map(), hid = new Set(), out = new Set(), front = null, lifted = null;
  const make = (key, f) => { let o = made.get(key); if (!o) { made.set(key, o = f()); scene.add(o.g); } o.g.visible = true; return o; };
  const hideOne = o => { if (o?.visible) { o.visible = false; hid.add(o); } };
  const hidden = keys => { for (const [key, o] of props) if (keys.some(q => key.startsWith(q))) hideOne(o); };
  const C = {
    dt: 0.016,
    who(name, p) {
      hideOne(folk.get(name)); const { g } = make(`p${name}`, () => ({ g: person(name === 'you' ? d.who() : dressed(name)) })), at = p.see;
      live(g, C.dt, { x: p.x, y: p.y ?? ground(p.x, p.z), z: p.z, face: p.a ?? 0, look: at ? [at.x, ground(at.x, at.z) + 0.6, at.z] : null, ...(p.sit ? { sit: 1, seat: 0.46 } : {}) });
    },
    act(name, what) { const o = made.get(`p${name}`); if (o) act(o.g, what); },
    ride(name, build, at, v, as = name) { hideOne(folk.get(name)); const o = make(`r${name}`, () => ({ g: fuse(buildBike(build, { rider: true, who: L.FOLK[as], lite: true }), true), b: poseOf(), bike: true })); ridden(o.b, at, v, C.dt, o.g); },
    away(name) { for (const c of 'pr') { const o = made.get(c + name); if (o) o.g.visible = false; } },
    hide: hidden, log(key, p) { const o = make(key, () => ({ g: logSeat() })); o.g.position.set(p.x, ground(p.x, p.z), p.z); o.g.rotation.y = p.a; },
    // The camp the day after: nobody, nothing but the logs, a cold ring of stones and the stump.
    gone() { hidden(['tent', 'bed', 'mat']); for (const [key, o] of props) if (/^(Bix|Hetty|Arvid)c$/.test(key)) hideOne(o); for (const o of folk.values()) hideOne(o); if (props.get('fire')) hideOne(props.get('fire').userData.lit); C.you({ you: d.pose }, null); },
    fire() { const f = props.get('fire')?.userData.lit, T = performance.now() / 1000; if (f) { f.scale.set(1 + 0.1 * sin(T * 11), 1 + 0.18 * sin(T * 9.1) + 0.1 * sin(T * 17), 1); f.rotation.y = T * 1.7; } },
    kids: () => L.firstBike(H.pile?.[0] ?? 'w-porch-light'),
    lift(u) { const g = props.get('gift'); if (!g) return; lifted ??= { g, y: g.position.y }; g.position.y = lifted.y + 0.75 * u; g.visible = u < 0.98; },
    bikeOf: who => who === 'Tilly' ? five.tillys(H, L.firstBike).build : who === 'Lyle' ? five.LYLES : who === 'Una' ? four.unas(H.hub) : L.bikeOf(H, who).build,
    // You on your bike: { x, z, heading, v, foot, drop: how far its nose is down, without a front wheel }, or out of the picture (null).
    you(S, q, pedal = false) { S.you(q ? { ...q, y: ground(q.x, q.z) - 0.17 * (q.drop ?? 0), pitch: -0.32 * (q.drop ?? 0), pedal } : { x: d.you().x, y: -300, z: d.you().z, heading: 0 }); },
    yours(S, q) { C.you(S, { ...q, v: 0, foot: 1 }); },
    // Your front wheel by itself, u meters on its way and `over` of the way to lying down.
    wheel(w) {
      const f = d.mesh().userData.frontWheel; if (f?.visible) { f.visible = false; front = f; }
      const o = make('wheel', () => { const b = fuse(buildBike(d.state.build, { rider: false, lite: true })), r = b.userData.L.Rf ?? 0.34, wh = b.userData.frontWheel, g = new THREE.Group(), lean = new THREE.Group(), inner = new THREE.Group(); wh.removeFromParent(); wh.position.set(0, 0, 0); inner.add(wh); lean.add(inner); g.add(lean); return { g, lean, inner, r }; });
      const a = w.over * PI / 2 * 0.97; o.g.position.set(w.x, ground(w.x, w.z) + o.r * cos(a) + 0.03, w.z); o.g.rotation.y = -PI / 2; o.lean.rotation.z = a; o.inner.rotation.x = w.u / o.r;
    },
    // Your bike going together in a stand at q: t from 0 to 1. Gives how many lots of parts are on.
    assemble(q, a, t) {
      const o = make('whole', () => { const g = new THREE.Group(), b = buildBike(d.state.build, { rider: false, lite: true }), s = b.userData.slots, lots = ORDER.map(l => l.flatMap(n => s[n] ?? [])), named = new Set(ORDER.flat()); lots.push(Object.keys(s).filter(n => !named.has(n)).flatMap(n => s[n])); b.position.y = CLAMP.y; g.add(buildStand(), b); return { g, bike: true, lots: lots.filter(l => l.length).map(l => l.map(m => ({ m, y: m.position.y }))) }; });
      o.g.position.set(q.x, ground(q.x, q.z), q.z); o.g.rotation.y = a; const n = o.lots.length, at = t * n;
      o.lots.forEach((l, i) => { const e = i ? min(1, max(0, (at - i) * 2.2)) : 1; for (const { m, y } of l) { m.visible = e > 0; m.position.y = y + 0.35 * (1 - e) ** 2; } }); return min(n, Math.floor(at) + 1);
    },
    kite(e, t) { const g = props.get('kite'); if (g) fly(g, e, t); },
    cone(p) { const o = make('cone', () => ({ g: cone() })), s = sin(p.a), c = cos(p.a); o.g.position.set(p.x + s * 0.34 - c * 0.2, ground(p.x, p.z) + 1.1, p.z + c * 0.34 + s * 0.2); },
    pie(p) { const o = make('pie', () => ({ g: pie() })), s = sin(p.a), c = cos(p.a); o.g.position.set(p.x + s * 0.42, ground(p.x, p.z) + 1.02, p.z + c * 0.42); },
    keeper(name) { out.add(name); d.keeper(name, true); },           // whoever keeps a shop, when they have come out of it
    dress: null, load(name) { const o = made.get(`r${name}`); if (o && !o.g.getObjectByName('load')) C.dress?.(o.g); },
    end() { C.airy = false; for (const w of out) d.keeper(w, false); out.clear();
      for (const o of made.values()) if (o.bike) { scene.remove(o.g); disposeBike(o.g); } else junk(o.g);
      made = new Map(); for (const o of hid) o.visible = true; hid.clear(); if (front) { front.visible = true; front = null; } if (lifted) { lifted.g.position.y = lifted.y; lifted.g.visible = true; lifted = null; }
    },
  };
  return C;
}
