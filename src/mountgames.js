// Target runs from whatever you ride (mountruns.js has the courses, the scoring and Finn's words), drawn and played: a flag where each begins, the balloons,
// ducks, discs and pie tins once it is on, the clock, and the big one that goes through every mount there is. Nothing starts by itself: at a flag, on the right
// mount, bringing something up to shoot with (R3 or G, mounted.js) starts a count of three. While it counts, △ or 2 goes round what there is to do there.
import * as THREE from 'three';
import { KIND, LEGS, RIDES, PRIZE, parOf, result, over } from './mountruns.js';
import { SLINGS } from './gear.js';
import { bakeFlat } from './partMesh.js';
import { shown } from './showing.js';
import { MAP_ID } from './maps.js';
import { createMountPaint } from './mountpaint.js';
import { createHorseRing } from './horsering.js';
import { createGalloping } from './galloping.js';
import { GROUNDS } from './horsegrounds.js';

const time = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`, MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' }, HUES = [0xe5484d, 0xf2c744, 0x3f7fd6, 0x54b36a, 0xe077b4];
const lam = (color, more) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...more });
const put = (g, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); g.add(m); return m; };

// What each looks like, the middle of it at (0, 0, 0), facing +z; down: the way to the ground, m.
function target(kind, i, down) {
  const g = new THREE.Group(), hue = HUES[i % HUES.length], pole = r => put(g, new THREE.CylinderGeometry(r, r, down, 6), 0xd9d2c0, 0, -down / 2, 0);
  if (kind === 'horse') { pole(0.022); const b = put(g, new THREE.SphereGeometry(0.24, 10, 8), hue, 0, 0.12, 0); b.scale.set(1, 1.18, 1); put(g, new THREE.ConeGeometry(0.04, 0.07, 6), hue, 0, -0.17, 0); }
  if (kind === 'air') { const b = put(g, new THREE.SphereGeometry(1, 12, 9), hue); b.scale.set(1, 1.18, 1); put(g, new THREE.ConeGeometry(0.16, 0.26, 7), hue, 0, -1.25, 0); put(g, new THREE.CylinderGeometry(0.02, 0.02, 3, 4), 0xf4efe4, 0, -2.8, 0); put(g, new THREE.TorusGeometry(1.01, 0.07, 5, 18).rotateX(Math.PI / 2), 0xf4efe4); }
  if (kind === 'boat') {                               // a rubber duck, a big one
    const y = put(g, new THREE.SphereGeometry(0.44, 10, 8), 0xf7cf2e, 0, -0.2, 0); y.scale.set(1, 0.72, 1.25); put(g, new THREE.SphereGeometry(0.27, 10, 8), 0xf7cf2e, 0, 0.2, 0.26);
    const t = put(g, new THREE.ConeGeometry(0.2, 0.36, 6), 0xf7cf2e, 0, 0, -0.55); t.rotation.x = -0.9; const b = put(g, new THREE.BoxGeometry(0.17, 0.05, 0.17), 0xf07f2a, 0, 0.16, 0.56); b.rotation.x = 0.1;
    for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.035, 6, 5), 0x1c1c1e, s * 0.13, 0.28, 0.47);
  }
  if (kind === 'ski') { pole(0.035); put(g, new THREE.BoxGeometry(0.62, 0.62, 0.05), 0xf4f1ea, 0, 0, -0.04); put(g, new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18).rotateX(Math.PI / 2), 0x17181b, 0, 0, 0.0); put(g, new THREE.BoxGeometry(0.66, 0.07, 0.08), 0xd8452e, 0, 0.34, -0.03); }
  if (kind === 'bike') { pole(0.025); put(g, new THREE.CylinderGeometry(0.24, 0.17, 0.05, 14).rotateX(Math.PI / 2), 0xc9ced3); put(g, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 14).rotateX(Math.PI / 2), 0xd9534a, 0, 0, 0.03); }
  return bakeFlat(g);
}
// Where one begins: a pole with a pennant in its own colour and a round sign on it (a float under it on the water).
const SIGN = { ring: 0xff4fa3, horse: 0xb4372f, boat: 0x2f6fb0, ski: 0x2f6fb0, air: 0xf08a24, bike: 0x3b7d58 };
function flag(c, y) {
  const g = new THREE.Group(), col = SIGN[c.kind]; put(g, new THREE.CylinderGeometry(0.035, 0.045, 3, 7), 0xf1ece0, 0, 1.5, 0);
  const p = put(g, new THREE.ConeGeometry(0.34, 0.95, 3).rotateZ(-Math.PI / 2), col, 0.5, 2.7, 0); p.scale.z = 0.06;
  put(g, new THREE.CylinderGeometry(0.34, 0.34, 0.05, 20).rotateX(Math.PI / 2), 0xf4f1ea, 0, 1.75, 0.05); put(g, new THREE.CylinderGeometry(0.22, 0.22, 0.06, 18).rotateX(Math.PI / 2), col, 0, 1.75, 0.055); put(g, new THREE.CylinderGeometry(0.09, 0.09, 0.07, 14).rotateX(Math.PI / 2), 0xf4f1ea, 0, 1.75, 0.06);
  if (c.kind === 'boat') put(g, new THREE.CylinderGeometry(0.42, 0.36, 0.4, 12), 0xd8452e, 0, 0.05, 0);
  bakeFlat(g); g.position.set(c.flag[0], y, c.flag[1]); g.rotation.y = c.heading + Math.PI; return g;
}

// list(): the courses. place(c): takes you to one and onto what it is ridden on; true once you are there. snow(c): enough of it for skis just now?
export function createMountGames({ scene, world, state, mounted, mount, sound, toast, earn, save, list, place, snow, here, padded, touching, bots, clear = () => true, day = () => true, spare, waits, ride, speak, hush, hoof, rumble, horse = () => null }) {
  let R = null, near = null, told = '', flags = null, lost = 0, spent = false;   // spent: put it away and bring it up again for another go
  const best = () => ((state.club ??= {}).mounts ??= { runs: {}, medley: {}, paint: {} }), at = new THREE.Vector3(), one = new THREE.Object3D(), tint = new THREE.Color();
  const panel = document.createElement('div'); panel.className = 'foot-ui plainwords'; panel.style.cssText = 'position:fixed;left:50%;top:26px;transform:translateX(-50%);text-align:center;white-space:pre-line;display:none;pointer-events:none;z-index:6';
  document.body.append(panel);
  const say = words => { document.body.classList.toggle('in-run', !!words); if (panel.textContent !== words) panel.textContent = words; panel.style.display = words ? 'block' : 'none'; };
  // Bits of what was hit, flying apart.
  const BITS = 90, bits = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.09), lam(0xffffff), BITS), bitList = []; bits.count = 0; bits.frustumCulled = false; bits.visible = false; scene.add(shown(bits));
  function burst(p, color, n = 14, k = 1) { for (let i = 0; i < n; i++) { if (bitList.length >= BITS) bitList.shift(); const a = Math.random() * 6.283, u = Math.random() * 2 - 0.6; bitList.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * 3 * k, vy: u * 3 * k, vz: Math.sin(a) * 3 * k, t: 0, s: (0.6 + Math.random()) * k, color }); } }
  function bitsFrame(dt) {
    for (let i = bitList.length - 1; i >= 0; i--) { const b = bitList[i]; if ((b.t += dt) > 0.9) { bitList.splice(i, 1); continue; } b.vy -= 7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; }
    bits.visible = bitList.length > 0; bits.count = bitList.length; if (!bits.visible) return;
    bitList.forEach((b, i) => { one.position.set(b.x, b.y, b.z); one.rotation.set(b.t * 9, i, b.t * 7); one.scale.setScalar(b.s * (1 - b.t / 0.95)); one.updateMatrix(); bits.setMatrixAt(i, one.matrix); bits.setColorAt(i, tint.setHex(b.color)); });
    bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
  }
  const ring = createHorseRing({ scene, world, state, ground: GROUNDS[MAP_ID], mounted, sound, hoof, toast, earn, save, burst, best, bots, padded, touching, day, spare, waits, ride, flag, speak, hush, rumble });
  const gallop = createGalloping({ scene, world, id: MAP_ID, state, mounted, sound, earn, save, burst, best, padded, touching, day, spare, waits, speak, hush, rumble, horse });
  const paint = createMountPaint({ open: () => !!ring, scene, world, state, mounted, sound, toast, earn, save, burst, say, best, bots, padded, touching });

  // The flags: made once, stood to the side of where you go, shown from 260 m.
  function raiseFlags() {
    return flags = list().map(c => { const r = c.kind === 'boat' ? 3 : c.kind === 'air' ? 5 : 2.4, sx = Math.sin(c.heading), cz = Math.cos(c.heading); let q = 1;
      for (const s of [1, -1]) if (c.kind === 'boat' ? world.surfaceAt(c.x - cz * r * s, c.z + sx * r * s) === 'water' : !world.blocked(c.x - cz * r * s, c.z + sx * r * s, 0, undefined, 0.3)) { q = s; break; }
      c.flag = [c.x - cz * r * q, c.z + sx * r * q]; const g = flag(c, c.kind === 'boat' ? c.launch.y : world.height(...c.flag)); scene.add(shown(g)); return { c, g }; });
  }
  const key = (c, m) => `${MAP_ID}.${c.id}:${m.how ?? m.kind}`, hits = r => r.shot;
  const modes = c => ['run', ...(paint.can(c) ? ['paint'] : []), ...(list().length > 2 ? ['medley'] : [])];
  const legs = () => { const l = LEGS.map(k => list().find(c => c.kind === k && (k !== 'ski' || snow(c)))).filter(Boolean); return l.length > 2 ? l : []; };

  function stand(c) {                                  // the targets, put up
    return c.marks.map((m, i) => { const g = target(c.kind, i, m.foot == null ? 0 : m.y - m.foot); g.position.set(m.x, m.y, m.z); g.rotation.y = m.yaw ?? 0; scene.add(shown(g)); return { ...m, i, r: KIND[c.kind].r, name: 'mark', g, gone: 0 }; });
  }
  function clearUp() { if (!R) return; spent = true; for (const m of R.marks) m.g.removeFromParent(); mounted.set(null); say(''); R = null; }
  function hit(m) {
    if (!R || m.gone || R.state !== 'on') return; m.gone = 0.001; R.shot++;
    const k = R.c.kind; if (k === 'horse' || k === 'air') { m.g.visible = false; burst(m, HUES[m.i % HUES.length], k === 'air' ? 26 : 14, k === 'air' ? 2.2 : 1); sound.pop?.(1); } else if (k === 'boat') { sound.boing?.(); sound.splash?.(0.4); burst(m, 0xf7cf2e, 6); } else { (sound.ding ?? sound.clank)?.(0.8); burst(m, 0xf4f1ea, 5, 0.7); }
  }
  // Armed: at the flag with something up. mode: run, paint or medley.
  function arm(c, m, medley = null) { R = { c, m, mode: 'run', state: 'count', t: medley ? 3 : 3.2, marks: stand(c), shot: 0, far: 0, was: null, medley, how: m.how ?? m.kind }; mounted.set({ marks: () => R ? R.marks.filter(o => !o.gone && R.state === 'on').map(o => (o.hit ??= () => hit(o), o)) : [], gun: null, swap: medley ? null : by => turn(by) }); }
  function turn(by = 1) { if (R?.state !== 'count' || R.medley) return false; const l = modes(R.c); R.mode = l[(l.indexOf(R.mode) + by + l.length) % l.length]; R.t = 3.6; sound.click?.(); return true; }
  const swapKey = () => touching() ? 'Change' : padded() ? '△' : '2';
  function counting() {
    const { c, m, mode } = R, K = KIND[c.kind], b = best(), was = b.runs[key(c, m)], n = Math.max(1, Math.ceil(R.t)), more = !R.medley && modes(c).length > 1 ? `\n${swapKey()}: ${{ run: 'something else here', paint: 'something else here', medley: 'something else here' }[mode]}` : '';
    const what = mode === 'run' ? `${K.icon} ${K.name}: ${c.n} ${K.what}, ${K.miss} s for each one left${was ? `\nYour best ${time(was.t)}` : ''}` : mode === 'paint' ? `🎨 ${paint.title(c)}` : `🏅 The Everything Biathlon: ${legs().map(l => KIND[l.kind].on.replace(/^(in|on|under) (a |the )?/, '')).join(', ')}\none after another, on the clock${b.medley[MAP_ID] ? ` · best ${time(b.medley[MAP_ID])}` : ''}`;
    say(`${R.medley ? `${R.medley.i + 1} of ${R.medley.legs.length} · ` : ''}${what}\n${n}${more}`);
  }
  function finish() {
    const { c, m, medley } = R, r = result(c, R.how, R.t, hits(R)), K = KIND[c.kind], b = best(), id = key(c, m), was = b.runs[id];
    if (medley) { medley.t += r.total; medley.hit += R.shot; medley.of += c.n; medley.i++; toast(`${K.name}: ${time(r.total)}, ${R.shot} of ${c.n}.`, 3); clearUp(); return next(medley); }
    const better = !was || r.total < was.t; if (better) b.runs[id] = { t: r.total, hit: R.shot };
    const words = `${MEDAL[r.medal] ?? ''} ${K.name}: ${time(r.total)}, ${R.shot} of ${c.n} ${K.what}${r.missed ? ` (${r.missed * K.miss} s for the ${r.missed === 1 ? 'one' : r.missed} left)` : ', every one'}.${was ? better ? ' Your best yet.' : ` Your best is ${time(was.t)}.` : ''}`.trim();
    sound.gong?.(); clearUp(); near = c; lost = 2;
    const pay = !was ? (r.medal ? 5 : 3) : better ? 3 : 0; if (pay) earn(pay, words); else toast(words, 6);
    const prize = PRIZE[c.kind]; if (r.medal && !state.gear.slings.includes(prize)) { state.gear.slings.push(prize); state.gear.sling = prize; setTimeout(() => toast(`Yours for the medal: a ${SLINGS[prize].name}. ${SLINGS[prize].says}.`, 7), 3200); }
    save();
  }
  // ---- The big one: each mount in turn, the clock stopped between ----
  let go = null;
  function next(M) {
    if (M.i >= M.legs.length) { const b = best().medley, was = b[MAP_ID], t = Math.round(M.t * 10) / 10; if (!was || t < was) b[MAP_ID] = t; go = null; sound.gong?.(); say('');
      const words = `🏅 The Everything Biathlon: ${time(t)}, ${M.hit} of ${M.of} hit on ${M.legs.length} mounts.${was ? t < was ? ' Your best yet.' : ` Your best is ${time(was)}.` : ''}`; const pay = !was ? 15 : t < was ? 6 : 0; if (pay) earn(pay, words); else toast(words, 7); save(); return; }
    go = { M, c: M.legs[M.i], t: 0, wait: 0 };
  }
  function goFrame(dt) {
    go.t += dt; say(`🏅 Next: ${KIND[go.c.kind].on}`);
    if (go.t > 25) { go = null; say(''); return toast('The next one is not to be had just now, so that is the end of it.', 4); }
    if (go.t < 0.4 || !place(go.c, go)) return;
    const m = mount(); if (!m || RIDES[m.kind] !== go.c.kind || (go.wait += dt) < 0.3) return;
    if (!mounted.up() && !mounted.raise(padded())) return;
    const g = go; go = null; arm(g.c, m, g.M);
  }

  return {
    on: () => !!R || !!go || paint.on() || !!ring?.in() || !!gallop?.on(), now: () => R ?? go, paint, ring, gallop, burst, clearUp, legs, start: arm, turn,
    go: M => next(M),
    quit() { clearUp(); go = null; paint.stop(); ring?.end(); gallop?.quit(); },
    marks: () => [...(ring ? [ring.mark()] : []), ...(gallop ? [gallop.mark()] : []), ...list().map(c => ({ x: c.x, z: c.z, color: '#e5484d', icon: KIND[c.kind].icon, kind: 'places', label: `${KIND[c.kind].name}, ${KIND[c.kind].on}: ${c.by ?? ''}`.replace(/: $/, '') }))],
    courses: () => list(),
    // What the action button does at a flag (main.js), on foot, on the bike or on a horse: { name, label, say, note, go }, or null.
    offer(x, z) {
      if (!clear() || R || go || paint.on() || gallop?.busy()) return null;
      const m = mount(), kind = m ? RIDES[m.kind] : null, o = ring?.offer(x, z, kind === 'horse'); if (o) return o;
      if (mounted.up() || kind !== 'bike' && kind !== 'horse') return null;
      const c = list().find(q => q.kind === kind && Math.hypot(q.x - x, q.z - z) < 5); if (!c) return null;
      return { at: { x: c.x, z: c.z }, name: KIND[kind].name, label: `start the ${KIND[kind].name.toLowerCase()}`, say: 'starts it', note: `${c.n} ${KIND[kind].what}, against the clock`, go: () => { spent = false; lost = 0; mounted.raise(padded()); } };
    },
    frame(dt) {
      if (!clear()) { if (R || go || paint.on() || ring?.on() || gallop?.on()) this.quit(); if (flags) for (const f of flags) f.g.visible = false; bits.visible = false; return; }
      bitsFrame(dt);
      const m = mount(); if (m) m.eye(at); const free = !R && !go && !paint.on(); ring?.frame(dt, m, at, here(), free, !!gallop?.busy()); if (!ring?.in()) gallop?.frame(dt, !!m && RIDES[m.kind] === 'horse', at, here(), free); if (go) return goFrame(dt);
      if (paint.on()) return paint.frame(dt, m, at); if (ring?.in() || gallop?.on()) return;
      const kind = m && RIDES[m.kind];
      if (!flags) raiseFlags();
      for (const f of flags) f.g.visible = Math.hypot(f.c.x - (m ? at.x : here().x), f.c.z - (m ? at.z : here().z)) < 260;
      if (!R) {
        if (lost > 0) lost -= dt; if (!mounted.up()) spent = false;
        const c = kind && list().find(q => q.kind === kind && (q.kind !== 'air' || m.kind !== 'heli') && Math.hypot(q.x - at.x, q.z - at.z) < (kind === 'air' ? 75 : 9));
        if (!c) { near = null; return; }
        if (near !== c && !mounted.up()) { near = c; if (told !== c.id) { told = c.id; toast(`${KIND[kind].name}: ${touching() ? 'Aim' : padded() ? (m.kind === 'bike' ? 'hold R3' : 'R3') : 'G'} brings yours up, and a count of three starts it.`, 5); } }
        if (mounted.up() && lost <= 0 && !spent) arm(c, m);
        return;
      }
      // Off the mount, or nothing up for a while: that is the end of it. A fall is not.
      if (!m || RIDES[m.kind] !== R.c.kind) { R.off = (R.off ?? 0) + dt; if (R.off > 5) { clearUp(); lost = 2; toast('Run over.', 2); } return; } R.off = 0;
      if (R.state === 'count') {
        if (!mounted.up()) { clearUp(); lost = 1; return; }
        if (R.c.kind !== 'air' && Math.hypot(at.x - R.c.x, at.z - R.c.z) > 13) { R.t = 3; say(`${KIND[R.c.kind].icon} Back to the flag: it counts from there`); if (Math.hypot(at.x - R.c.x, at.z - R.c.z) > 45) { if (R.medley) toast('That is the end of it.', 2); clearUp(); } return; }
        const was = Math.ceil(R.t); R.t -= dt; if (Math.ceil(R.t) !== was && R.t > 0) sound.tick?.(); counting();
        if (R.t > 0) return;
        const { c, mode } = R; if (mode === 'paint') { clearUp(); return paint.start(c, m); }
        if (mode === 'medley') { clearUp(); mounted.lower(); return next({ i: 0, legs: legs(), t: 0, hit: 0, of: 0 }); }
        R.state = 'on'; R.t = 0; mounted.set({ marks: () => R ? R.marks.filter(o => !o.gone) : [], gun: null }); for (const o of R.marks) o.hit = () => hit(o); sound.go?.(); return;
      }
      R.t += dt; R.far = Math.max(R.far, Math.hypot(at.x - R.c.x, at.z - R.c.z));
      for (const o of R.marks) {
        if (o.gone > 0 && o.gone < 1.2 && o.g.visible) { o.gone += dt; const k = Math.min(1, o.gone / 0.3); if (R.c.kind === 'boat') { o.g.rotation.z = Math.PI * k; o.g.position.y = o.y - 0.3 * k; } else if (R.c.kind === 'ski') o.g.rotation.y = (o.yaw ?? 0) + Math.PI * k; else o.g.rotation.x = -1.5 * k; }
        else if (!o.gone && R.c.kind === 'boat') { o.g.position.y = o.y + 0.04 * Math.sin(R.t * 2 + o.i); o.g.rotation.z = 0.06 * Math.sin(R.t * 1.7 + o.i); } else if (!o.gone && R.c.kind === 'air') o.g.position.y = o.y + 0.25 * Math.sin(R.t * 1.2 + o.i);
      }
      say(`${KIND[R.c.kind].icon} ${time(R.t)} · ${R.shot} of ${R.c.n}${R.c.kind === 'horse' && R.far < R.c.back - 4 ? '\nup one side, back down the other, home to the flag' : ''}`);
      const p = { x: at.x, z: at.z }; if (R.was && over(R.c, p, R.was, R.far)) return finish(); R.was = p;
      if (R.t > parOf(R.c, R.how) * 4 + 30 || (R.c.kind === 'air' && Math.hypot(at.x - R.c.x, at.z - R.c.z) > R.c.len + 160)) finish();
    },
  };
}
