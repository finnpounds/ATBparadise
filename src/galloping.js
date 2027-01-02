// The horse speed courses, drawn and played (gallops.js has Finn's words, the courses and the rules). A big gold balloon hangs where one begins: ride at it with something to shoot up and the clock
// starts as it goes. The next few balloons are up in the air ahead, the brush hedges are across the way, and those are all the signs there are. A horse stands ready by it, as at the paint match.
import * as THREE from 'three';
import { GALLOPS, HIT, layGallop, createGallop } from './gallops.js';
import { bakeFlat } from './partMesh.js';
import { mountGuns } from './mountaim.js';
import { createTips } from './whisper.js';

const HUES = [0xff5a4f, 0xffb02e, 0x3fb6e8, 0x8bcf4a, 0xe86bb5], GOLD = 0xf7c531, AHEAD = 4, SEEN = 320;      // how many balloons are up at once; m it is there from
const mm = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, exact = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export function createGalloping({ scene, world, id, state, mounted, sound, earn, save, burst, best, padded, touching, day, spare, waits, speak, hush, rumble, horse }) {
  if (!GALLOPS[id]) return null;
  const C = layGallop(GALLOPS[id], world), start = C.marks[0], tips = createTips(state.settings.told ??= {});
  let M = null, there = null, armed = false, nag = null, called = false, shot = 9, down = 0, rest = 0, sayT = 0, clock = 0, done = false;      // done: over, and what you shot with not put away yet
  const line = document.createElement('div'), help = document.createElement('div');
  for (const [el, css] of [[line, 'top:26px'], [help, 'bottom:54px']]) { el.className = 'foot-ui plainwords'; el.dataset.ring = el === help ? 'tip' : 'line'; el.style.cssText = `position:fixed;left:50%;${css};transform:translateX(-50%);text-align:center;white-space:pre-line;opacity:0;transition:opacity .35s;pointer-events:none;z-index:6`; document.body.append(el); }
  const tell = (words, t) => { line.textContent = words; line.style.opacity = 1; sayT = t; };
  const kept = () => (best().gallop ??= {})[id];

  // Balloons: a few of them, moved on ahead as they go. Hedges: one mesh for the lot.
  function build() {
    const g = new THREE.Group(), skin = new THREE.IcosahedronGeometry(1.25, 2), knot = new THREE.ConeGeometry(0.2, 0.3, 6).translate(0, -1.55, 0), tail = new THREE.CylinderGeometry(0.018, 0.018, 1, 4).translate(0, -0.5, 0), string = new THREE.MeshLambertMaterial({ color: 0xf4f1ea });
    skin.scale(1, 1.18, 1);
    const balls = Array.from({ length: AHEAD + 1 }, () => { const b = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: GOLD, flatShading: true }), t = new THREE.Mesh(tail, string); t.position.y = -1.6; b.add(new THREE.Mesh(skin, mat), new THREE.Mesh(knot, mat), t); b.userData = { mat, tail: t, mark: null }; b.visible = false; g.add(b); return b; });
    const brush = new THREE.Group(), twig = [0x6b4f33, 0x7d5f3d, 0x59422b].map(color => new THREE.MeshLambertMaterial({ color, flatShading: true })), leaf = [0x4d7a3a, 0x5f8f45].map(color => new THREE.MeshLambertMaterial({ color, flatShading: true })); let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.75 + 0.35 * r(), 4), twig[i % 3]); m.position.set(-3.5 + 7 * (i + r()) / 46, 0.4, (r() - 0.5) * 0.5); m.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.7); brush.add(m); }
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 + 0.12 * r(), 0), leaf[i % 2]); m.position.set(-3.4 + 6.8 * (i + r()) / 26, 0.5 + 0.35 * r(), (r() - 0.5) * 0.35); m.rotation.set(r() * 3, r() * 3, 0); brush.add(m); }
    for (const y of [0.32, 0.62]) for (const z of [-0.3, 0.3]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 7.3, 5).rotateZ(Math.PI / 2), twig[1]); m.position.set(0, y, z); brush.add(m); }
    bakeFlat(brush); const hedges = C.hedges.map(h => { const b = brush.clone(); b.position.set(h.x, h.y, h.z); b.rotation.y = h.a; g.add(b); return b; });
    scene.add(g); return { g, balls, hedges };
  }
  const mine = () => ['marker', ...mountGuns(state)], pick = () => mine().includes(state.gear.paintMount) ? state.gear.paintMount : 'marker';
  const live = new Map(), up = () => there.balls.filter(b => b.visible && b.userData.mark?.state === 'up');
  const marks = () => !armed || M?.ended ? [] : up().map(b => { const m = b.userData.mark; let o = live.get(m); if (!o) live.set(m, o = { of: m, r: HIT, name: 'balloon', hit: () => pop(m) }); return Object.assign(o, { x: b.position.x, y: b.position.y, z: b.position.z, vx: 0, vy: 0, vz: 0 }); });
  function arm() { mounted.set({ marks, gun: pick(), soft: { quiet: true }, swap: by => { const l = mine(); state.gear.paintMount = l[(l.indexOf(pick()) + by + l.length) % l.length]; arm(); sound.click?.(); save(); return true; } }); }
  const ready = near => { if (near !== armed) { armed = near; if (near) arm(); else mounted.set(null); } };
  function pop(m) {
    if (!M) begin(); const h = horse(), b = there.balls.find(q => q.userData.mark === m); if (!M.shot(m, !!h && !h.grounded)) return;
    burst(b.position, b.userData.mat.color.getHex(), 26, 2.2); sound.pop?.(1); rumble?.(0.15, 0.6, 80); b.visible = false; b.userData.mark = null; if (h && !h.grounded && m !== C.marks[0]) tell(`${mm(M.t)}\nin the air!`, 1.2);
  }
  function begin() { M = createGallop(C); live.clear(); down = 0; hush?.(who); for (const b of there.balls) if (b.userData.mark) b.userData.mark = M.marks[0]; sound.go?.(); document.body.classList.add('in-run'); tell(`Go!\n${exact(Math.min(kept()?.t ?? 1e3, C.beat))} to beat`, 3); }
  function stop(words) { if (!M) return; M = null; rest = 3; live.clear(); help.style.opacity = 0; if (!words) { line.style.opacity = 0; document.body.classList.remove('in-run'); } for (const b of there?.balls ?? []) { b.visible = false; b.userData.mark = null; } if (words) tell(words, 3); }
  function finish() {
    done = true;
    const r = M.result(), was = kept(), first = !was || was.t > C.beat, better = !was || r.t < was.t, beat = r.t <= C.beat, of = C.marks.length;
    if (better) best().gallop[id] = { t: r.t, clean: r.clean, hit: M.hit }; sound.gong?.(); rumble?.(0.6, 0.6, 200);
    const words = `${exact(r.t)}${r.clean ? ', clean!' : ''}\n${M.hit} of ${of}${M.knocked ? ` · ${M.knocked} hedge${M.knocked > 1 ? 's' : ''} down` : ''}${better && was ? ' · your best yet' : ''}`;
    stop(); tell(words, 7); document.body.classList.add('in-run'); if (beat && first) earn(10, `${C.name}, beaten`); else if (better && was) earn(3, `${C.name}, your best yet`); save();
  }
  const who = 'Tamsin';
  const keyed = (a, b, t) => touching() ? t : padded() ? a : b;

  return {
    on: () => !!M, busy: () => !!M || armed || done, run: () => M, course: C, stop,
    mark: () => ({ x: start.x, z: start.z, color: '#f7a531', icon: '🎈', kind: 'places', label: `${C.name}, on a horse: ${kept() ? `your best ${exact(kept().t)}` : `${exact(C.beat)} to beat`}` }),
    dots: h => M ? M.marks.filter(m => m.state === 'up').slice(0, 2).map(m => ({ x: m.x, z: m.z, color: '#f7a531', guide: true, kind: 'places' })) : Math.hypot(h.x - start.x, h.z - start.z) < 300 ? [{ x: start.x, z: start.z, color: '#f7a531', icon: '🎈', kind: 'places' }] : [],
    // on: on a horse; at: your eyes; here: where you are; free: nothing else going on.
    frame(dt, on, at, here, free) {
      if ((sayT -= dt) <= 0 && !M) { if (line.style.opacity > 0) document.body.classList.remove('in-run'); line.style.opacity = 0; } rest -= dt; clock += dt; if (done && sayT <= 0 && !mounted.up()) done = false;
      const d = Math.hypot(here.x - start.x, here.z - start.z), near = M || d < SEEN && free && (day() || d < 120);
      if (!near) { if (there) { ready(false); there.g.visible = false; if (nag && d > SEEN + 60) { spare(0, 0, 0, false, 'gallop'); nag = null; } } return; }
      there ??= build(); there.g.visible = true;
      for (const b of there.hedges) b.visible = on && Math.hypot(b.position.x - here.x, b.position.z - here.z) < 220;       // somebody on a bike has no use for them
      if (nag && !waits(nag, 'gallop')) nag = null;
      if (!on && !M && !nag && d < 60) nag = spare(...(p => [p.x, p.z, p.a])(C.at(1, -2.2)), true, 'gallop');
      if (!M) {
        ready(on && d < 45); const b = there.balls[0]; b.visible = rest <= 0; b.userData.mark = b.visible ? (b.userData.mark ?? { ...start, state: 'up' }) : null;
        if (on && d < 40 && !called) { called = true; speak(who, '', `“${keyed('R3', 'G', 'Aim')} for something to shoot with, then ride at the gold one. Hedges you jump.”`, 7); }
      }
      // The balloons: the next few, each with a tug at its string.
      if (M) for (const b of there.balls) { if (b.userData.mark && b.userData.mark.state === 'left') { b.position.y += dt * 9; if (b.position.y > b.userData.mark.y + 30) { b.visible = false; b.userData.mark = null; } } }
      if (M) for (const m of M.marks.filter(m => m.state === 'up').slice(0, AHEAD)) if (!there.balls.some(b => b.userData.mark === m)) { const b = there.balls.find(b => !b.userData.mark); if (b) b.userData.mark = m; }
      for (const [i, b] of there.balls.entries()) {
        const m = b.userData.mark; if (!m) { b.visible = false; continue; } if (m.state === 'left') continue; const n = M ? M.marks.indexOf(m) : 0, gold = !n || M && n === M.marks.length - 1;
        b.visible = true; b.position.set(m.x + 0.25 * Math.sin(clock * 0.9 + n * 2), m.y + 0.22 * Math.sin(clock * 1.3 + n), m.z + 0.25 * Math.cos(clock * 0.7 + n)); b.rotation.set(0.08 * Math.sin(clock * 1.1 + n), 0, 0.08 * Math.cos(clock + n)); const { mat } = b.userData; mat.color.setHex(gold ? GOLD : HUES[n % HUES.length]); mat.emissive.copy(mat.color).multiplyScalar(0.3); b.userData.tail.scale.y = Math.max(0.5, m.up - 1.6);
      }
      if (!M) { if (on && mounted.up() && rest <= 0 && d < 7) { begin(); pop(there.balls[0].userData.mark ?? M.marks[0]); } return; }
      down = on && mounted.up() ? 0 : down + dt; if (down > 2) return stop('');
      const h = horse(); if (!h) return; M.step(dt, h);
      for (const e of M.events) {
        if (e.k === 'knock') { burst({ x: h.x, y: h.y + 0.8, z: h.z }, 0x5f8f45, 22, 1.2); burst({ x: h.x, y: h.y + 0.6, z: h.z }, 0x7d5f3d, 12, 1.2); sound.snap?.(); rumble?.(0.8, 0.4, 160); h.vx *= 0.72; h.vz *= 0.72; }
        else if (e.k === 'left') sound.boing?.(); else if (e.k === 'lost') return stop('Off the course'); else if (e.k === 'end') return finish();
      }
      M.events.length = 0;
      if (sayT <= 0) { line.textContent = mm(M.t); line.style.opacity = 1; }
      const t = tips(dt, 'gallop', [keyed('Hold [R2] to fire', 'Hold click to fire', 'Hold Fire'), keyed('[✕] jumps the hedges', '[Space] jumps the hedges', 'Jump jumps the hedges'), 'Shot from the air, a balloon counts for more', keyed('[L2] in a turn drifts', '[Q] in a turn drifts', 'Steady in a turn drifts')].join(' · ').replace(/[[\]]/g, ''), 0); if (t) help.textContent = t; help.style.opacity = t ? 1 : 0;
    },
    quit() { stop(''); ready(false); if (there) there.g.visible = false; },
  };
}
