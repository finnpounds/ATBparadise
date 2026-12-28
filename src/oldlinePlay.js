// The Gap Line as it goes (oldline.js is where everything is and how a signal moves, oldlineMesh.js how it looks): the signals that clear for you, the wigwag at the road, who is there now, and the one
// thing to do at each stop. Finn, 2026-12-28: "I like history and trains". Nobody on the line explains it, and everybody says a few words at most.
//
//   Tansy        Della bakes in the goods shed. A bun, still hot, off the luggage barrow: eaten where you stand, or from the saddle.
//   Kettle Brook Magda keeps the fire under the bath. Get in; or stop under the crane that filled the engines, and pull the chain.
//   Water Gap    Orrin, who works the box. By day in his garden by the line, of an evening on the back porch, where there is a second chair. Two of his levers are down by the trail: pull one.
import * as THREE from 'three';
import * as world from './world.js';
import { person, live, act } from './peopleMesh.js';
import { spillOf } from './windowlight.js';
import { wantsClear, stepSignal, at, along, long } from './oldline.js';
import { drawOldLine, plumes } from './oldlineMesh.js';

const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'none', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more });
const look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
export const FOLK = {
  Della: { name: 'Della', kit: kit('tee-cream', 'jeans-rolled', 'boston-clogs', { head: 'bandana' }), look: look(3, 'curly', 'brown', 'none', 168) },
  Magda: { name: 'Magda', kit: kit('thermal', 'work-pants', 'work-boots', {}), look: look(2, 'ponytail', 'grey', 'none', 172) },
  Orrin: { name: 'Orrin', kit: kit('tee-heather', 'dickies-khaki', 'work-boots', { over: 'cardigan', head: 'mill-cap' }), look: look(2, 'short', 'grey', 'full', 173) },
};
const SAY = {
  Della: ['Mind, it’s hot.', 'Just out.', 'Eat it now. It’s no good later.', 'Same as yesterday. Better, maybe.'], Magda: ['Hot enough?', 'The brook does the work.', 'No hurry.'], Orrin: ['Nobody’s told them.', 'A week, I’d had the job.', 'You’re clear to the river.', 'Lovely evening for it.', 'Kettle’s on.'],
};
const HOURS = { Della: [4.5, 20], Magda: [8, 22.5], Orrin: [6.5, 22] };

// d: { scene, state, sound, activities, mirror, toast, save, say(name, words), me() (where you are), riding(), month() }
export function createOldLine(d, OLD) {
  const { scene, state, sound } = d, bare = (x, z) => world.height(x, z, false), M = drawOldLine(OLD, { at, long, bare }), { spin } = M, { bakery, bath, box } = OLD.sites, far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  scene.add(M.all); M.all.traverse(o => { if (o.isMesh && d.mirror !== undefined) o.layers.enable(d.mirror); });
  for (const b of [bakery, bath, box]) for (const s of b.seats) d.activities.seats.push(s);
  const smoke = plumes([{ ...bakery.pot, y: bakery.pot.y + 0.4, n: 16, wide: 0.2, tall: 6, size: 1.5, much: 0.55, tint: 0.9 }, { ...bath.spot(bath.tub.u, bath.tub.w, bath.deck + bath.tub.y), n: 22, wide: 1.05, tall: 1.9, size: 0.75, much: 0.6 }, { ...bath.flue, y: bath.flue.y + 0.1, n: 9, wide: 0.6, tall: 2.6, size: 1, much: 0.45 },
    { ...bath.spot(bath.tub.u + 1.85, bath.tub.w + 0.5, bath.deck + 3.4), n: 8, wide: 0.06, tall: 3, size: 0.8, much: 0.4, tint: 0.85 }, { ...box.flue, y: box.y + box.up + 4.5, n: 9, wide: 0.06, tall: 3.6, size: 0.9, much: 0.42, tint: 0.88 }]); scene.add(smoke);
  let t = 0, you = null, was = null, v = 0, dir = 1, dark = 0, passed = false, pouring = 0, wet = false;

  // ---- who is there ----
  const folk = {}, bun = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5).scale(1.15, 0.7, 1), new THREE.MeshLambertMaterial({ color: 0xc98a45, flatShading: true })); bun.visible = false; scene.add(bun);
  const spot = { Della: () => bakery.baker, Magda: () => bath.keeper, Orrin: h => h > 16.5 || h < 7.5 ? box.him.eve : box.him.day };
  const part = n => { const f = folk[n]; if (!f) return; f.me.removeFromParent(); f.me.geometry?.dispose?.(); delete folk[n]; };
  const tell = (n, words) => { const f = folk[n]; if (!f) return; f.talk = 1.2 + words.length * 0.05; d.say(n, words); }, next = n => { const f = folk[n], L = SAY[n], w = L[(f.n ??= Math.floor(state.clock) % L.length) % L.length]; f.n++; return w; };
  function people(dt, clock) {
    for (const n of Object.keys(FOLK)) {
      const q = spot[n](clock), [a, b] = HOURS[n], here = !state.settings?.daynight || clock > a && clock < b, r = far(q, you); let f = folk[n];
      if (!f && here && r < 95) { const me = person(FOLK[n]); scene.add(me); f = folk[n] = { me, t: 0, want: {} }; } else if (f && (!here || r > 125)) { part(n); f = null; }
      if (!f) continue;
      f.t += dt; const w = f.want, near = r < 9; Object.assign(w, { x: q.x, z: q.z, y: q.y, face: q.a, look: near ? [you.x, you.y + 1.5, you.z] : undefined, talk: (f.talk = (f.talk ?? 0) - dt) > 0 });
      if (n === 'Orrin') { const eve = q === box.him.eve; Object.assign(w, { sit: eve ? 1 : 0, seat: 0.5, squat: !eve && !near && f.t % 13 > 6 ? 1 : 0 }); if (!eve && near) w.face = Math.atan2(you.x - q.x, you.z - q.z); }
      if (n === 'Magda') Object.assign(w, { sit: 1, seat: 0.42, hands: undefined });
      if (n === 'Della') { const busy = !near && f.t % 8 < 5; w.hands = busy ? [[-0.16, 1.0, 0.42 + 0.05 * Math.sin(f.t * 5)], [0.16, 1.0, 0.42 - 0.05 * Math.sin(f.t * 5)]] : undefined; }
      live(f.me, dt, w);
    }
    if (bun.visible) { const f = folk.Della; if (!f || (bun.t -= dt) < 0) bun.visible = false; else { const k = Math.min(1, (1.1 - bun.t) / 0.7), a = [f.want.x, f.want.y + 1.15, f.want.z], b = [you.x, you.y + 1.25, you.z]; bun.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.8 * k * (1 - k), a[2] + (b[2] - a[2]) * k); } }
  }
  function buy() { act(folk.Della.me, 'give'); bun.visible = true; bun.t = 1.1; tell('Della', next('Della')); state.fed = Math.min(900, (state.fed || 0) + 300); d.save(); }

  // ---- the crane ----
  const DROPS = 60, drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.3, 0.035), new THREE.MeshLambertMaterial({ color: 0xcfe6ea, transparent: true, opacity: 0.75, emissive: 0x47606a }), DROPS), m4 = new THREE.Matrix4(); drops.visible = false; drops.frustumCulled = false; scene.add(drops);
  function pour() { pouring = 3.6; wet = false; sound.creak?.(0.7); }
  function water(dt) {
    drops.visible = pouring > 0; if (pouring <= 0) return; pouring -= dt; const { x, z, y } = bath.under, on = pouring < 3.2 && pouring > 0.3, under = far(bath.under, you) < 1.5;
    for (let i = 0; i < DROPS; i++) { const p = (t * 1.9 + i * 0.618) % 1, a = i * 2.4, q = 0.05 + 0.26 * ((i * 7) % 11) / 11 * (0.5 + p), top = under && i % 2 ? 1.55 : 0; m4.makeTranslation(x + Math.cos(a) * q * (top ? 1.7 : 1), on ? y + 0.05 + 2.7 - (2.7 - top) * p * p : -999, z + Math.sin(a) * q * (top ? 1.7 : 1)); drops.setMatrixAt(i, m4); } drops.instanceMatrix.needsUpdate = true;
    if (on && (water.next = (water.next ?? 0) - dt) < 0) { water.next = 0.32; sound.dip?.(0, far(bath.under, you), under ? 1 : 0.2); }
    if (on && under && !wet) { wet = true; const dirty = (state.dirt || 0) > 0.08; state.dirt = 0; sound.splash?.(); d.toast(dirty ? 'Cold. And clean, both of you.' : 'Cold!', 3); d.save(); }
  }

  // ---- the signals, and the road's wigwags ----
  function signals(dt, night) {
    const p = you, q = along(p.x, p.z, was && far(p, was) < 30 && Math.abs(was.v) < 25 ? was.s : null), by = Math.abs(q.v) < 9;
    if (was && dt > 0 && far(p, was) < 30) { const go = (q.s - was.s) / dt; v += (Math.min(16, Math.abs(go)) - v) * Math.min(1, dt * 3); if (Math.abs(go) > 0.6) dir = Math.sign(go); } was = { ...q, x: p.x, z: p.z };
    for (const s of OLD.signals) {
      s.hold = Math.max(0, (s.hold ?? 0) - dt); const away = far(s, p), k = s.k, landed = stepSignal(s, s.hold > 0 || by && wantsClear(s, q.s, dir, v), dt);
      if (landed && away < 130) { const w = 1 - away / 130; sound.tock?.(0.9 * w); if (away < 70) sound.creak?.(0.35 * w); }
      if (s.k !== k || s.bounce > 0 || night !== dark) spin.set(s, night);
    }
    for (const [i, w] of OLD.wigwags.entries()) {
      const near = by && Math.abs(q.s - w.s) < 46 && v > 0.8; w.k += ((near ? 1 : 0) - w.k) * Math.min(1, dt * (near ? 3 : 1.2)); const a = w.k > 0.02 ? 0.62 * w.k * Math.sin((w.t += dt) * 4.4) : 0, m = spin.wig[i], old = w.a0 ?? 0; w.a0 = a; m.rotation.z = a; m.updateMatrix();
      if (near && i === 0 && old * a < 0) sound.ting?.(1180, 0.07);
      const c = 1.0, e = w.v > 0 ? -1.2 : 1.2, X = e + Math.sin(a) * c; spin.lampOf(OLD.signals.length + i, w.x + Math.cos(w.a) * X, w.y + 3.55 - Math.cos(a) * c, w.z - Math.sin(w.a) * X, near ? 0.35 + 0.65 * night : 0);
    }
    // Going by the box: two on the bell in there, and he looks up.
    const close = by && Math.abs(q.s - box.s) < 48; if (close && !passed && v > 1) { sound.ting?.(1480, 0.08); setTimeout(() => sound.ting?.(1480, 0.08), 260); if (folk.Orrin) act(folk.Orrin.me, 'wave'); } passed = close;
  }
  function lever() { const s = OLD.signals.reduce((m, q) => far(q, box.frame) < far(m, box.frame) ? q : m), all = OLD.signals.filter(q => Math.abs(q.s - s.s) < 260); sound.clank?.(); all.forEach((q, i) => setTimeout(() => { q.hold = 14; }, 250 + i * 380)); sound.ting?.(1480, 0.07); if (folk.Orrin && far(folk.Orrin.want, you) < 12) { act(folk.Orrin.me, 'nod'); tell('Orrin', next('Orrin')); } }

  return {
    OLD, FOLK, M, people: folk, pour, lever,
    frame(dt, { night, clock, snowAt, eye, month }) {
      t += dt; you = d.me(); const step = Math.round(night * 20) / 20;
      for (const g of M.parts) { const dx = g.position.x - eye.x, dz = g.position.z - eye.z; g.visible = dx * dx + dz * dz < g.far; if (!g.visible && g.seen.snow !== undefined) continue; const u = g.userData, snow = Math.round(snowAt(g.position.x, g.position.z) * 10) / 10; if (g.seen.snow !== snow) { g.seen.snow = snow; u.snow?.(snow); } if (g.seen.night !== step) { g.seen.night = step; u.night?.(step); }
        const open = clock > 4 && clock < 14; if (g.kind === 'bakery' && g.seen.oven !== open) { g.seen.oven = open; for (const w of u.windows) if (w.id === 'oven') w.set(open ? 'lit' : 'candle'); }
        const late = step > 0.2 && (clock > 12 ? clock < 22.5 : clock > 4.4), key = `${late}`; if (g.seen.lit !== key && ['bakery', 'bath', 'box'].includes(g.kind)) { g.seen.lit = key; u.windows.forEach((w, i) => { if (w.id === 'fire') w.set('candle'); else if (w.id !== 'oven') w.set(late && i % 4 !== 3 ? 'lit' : 'dark'); }); } if (g.kind === 'bath') u.tick?.(t); }
      const U = smoke.userData.U; U.at.value = t; U.light.value = 1 - 0.72 * night; const W = state.wind; if (W && Array.isArray(W)) U.wind.value.set(W[0] * 0.2, W[1] * 0.2);
      spin.wires.visible = true; spin.season(month); people(dt, clock); signals(dt, step); water(dt); dark = step;
    },
    spills() { const out = []; for (const g of M.parts) if (['bakery', 'bath', 'box'].includes(g.kind)) { g.userData.spill = spillOf(g); out.push(g); } return out; },
    here(x, z) {
      const out = [], p = { x, z }, add = (name, label, say, go) => out.push({ name, label, say, go });
      if (folk.Della && far(bakery.cart, p) < 4.6 && !bun.visible) add('Della', 'have a bun', 'has a bun', buy);
      if (pouring <= 0 && (far(bath.under, p) < 1.7 || far(bath.crane, p) < 2)) add('The water crane', 'pull the chain', 'pulls the chain', pour);
      if (far(box.frame, p) < 3.4) add('The levers', 'pull one', 'pulls a lever', lever);
      if (folk.Orrin && far(folk.Orrin.want, p) < 2.6 && !out.length) add('Orrin', 'say hello', 'says hello', () => tell('Orrin', next('Orrin')));
      if (folk.Magda && far(folk.Magda.want, p) < 2.4) add('Magda', 'say hello', 'says hello', () => tell('Magda', next('Magda')));
      if (!out.length && spin.fruit.visible && OLD.apples.some(a => far(a, p) < 1.9)) add('An old apple tree', 'pick one', 'picks an apple', () => { state.fed = Math.min(900, (state.fed || 0) + 120); sound.tock?.(0.4); d.toast('Small, and sharp, and good.', 3); d.save(); });
      return out;
    },
    marks: () => [{ ...bakery, icon: '🥖', label: 'Tansy' }, { ...bath, icon: '♨️', label: 'Kettle Brook' }, { ...box, icon: '🚦', label: 'Water Gap' }].map(m => ({ x: m.x, z: m.z, color: '#2f5a4a', kind: 'places', icon: m.icon, label: m.label })),
  };
}
