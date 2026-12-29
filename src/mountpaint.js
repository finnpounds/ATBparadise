// Paintball from a mount, drawn and run (mountmatch.js has the rules and Finn's words): the four of them (mountbots.js), the balls, where paint lands, what is said,
// and what it is to be hit. Your own shots are your own guns', off your own mount (mounted.js). mountgames.js starts it, at the same flags as the target runs.
import * as THREE from 'three';
import { createMountMatch, MATCH, TO, TIME } from './mountmatch.js';
import { COLOURS, skillFor } from './paintball.js';
import { KIND, RIDES } from './mountruns.js';
import { makeBot } from './mountbots.js';
import { shown } from './showing.js';

const css = c => `#${c.toString(16).padStart(6, '0')}`, WORD = { horse: 'Horse paintball', boat: 'Boat paintball', ski: 'Ski paintball', air: 'Sky paintball' }, BALLS = 24, SPLATS = 60;

// The paint itself, for a match started at a flag (below) and for the one always going on by the horses (horsering.js): balls in the air, where they land, and what it is to be hit.
export function paintBits({ scene }) {
  const one = new THREE.Object3D(), tint = new THREE.Color(), V = new THREE.Vector3();
  const inst = (geo, n) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), n); m.count = 0; m.visible = false; m.frustumCulled = false; scene.add(shown(m)); return m; };
  const air = inst(new THREE.SphereGeometry(0.075, 7, 5), BALLS), splats = inst(new THREE.CircleGeometry(0.34, 9).rotateX(-Math.PI / 2), SPLATS); let splatN = 0;
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:4'; document.body.append(veil);
  return {
    splat(x, y, z, color) { const i = splatN++ % SPLATS; one.position.set(x, y + 0.03, z); one.rotation.set(0, i, 0); one.scale.setScalar(0.7 + 0.6 * Math.random()); one.updateMatrix(); splats.setMatrixAt(i, one.matrix); splats.setColorAt(i, tint.setHex(color)); splats.count = Math.min(SPLATS, splatN); splats.visible = true; splats.instanceMatrix.needsUpdate = splats.instanceColor.needsUpdate = true; },
    // long: drawn out along the way they go, to be seen from a gallop.
    balls(list, long = false) {
      air.count = Math.min(BALLS, list.length); air.visible = air.count > 0; if (!air.visible) return;
      for (let i = 0; i < air.count; i++) { const b = list[i]; one.position.set(b.x, b.y, b.z); one.rotation.set(0, 0, 0); one.scale.setScalar(1); if (long) { one.lookAt(V.set(b.x + b.vx, b.y + b.vy, b.z + b.vz)); one.scale.set(1.25, 1.25, 5); } one.updateMatrix(); air.setMatrixAt(i, one.matrix); air.setColorAt(i, tint.setHex(b.by.color)); }
      air.instanceMatrix.needsUpdate = true; if (air.instanceColor) air.instanceColor.needsUpdate = true;
    },
    // Over your eyes, in the colour of whoever got you; null: wiped off.
// edges: blots round the rim of the picture instead, so that somebody on a galloping horse can see where it is going.
    mask(color, edges = false) {
      if (color === null) { veil.style.opacity = 0; return; } const q = css(color), blot = (x, y, r) => `radial-gradient(circle at ${x}% ${y}%, ${q} 0 ${r}vh, ${q}66 ${r + 0.5}vh, transparent ${r + 1.4}vh)`;
      veil.style.background = edges ? [[7, 22, 13], [14, 40, 5], [21, 13, 4], [3, 52, 4], [92, 14, 9], [84, 7, 4], [96, 34, 5], [88, 78, 7], [80, 90, 3], [12, 74, 3]].map(b => blot(...b)).join(', ') : `radial-gradient(circle at 42% 45%, ${q}cc 0 12%, transparent 30%), radial-gradient(circle at 68% 30%, ${q}b0 0 7%, transparent 18%), radial-gradient(circle, transparent 45%, ${q}90)`; veil.style.opacity = edges ? 0.95 : 0.85;
    },
    clear() { air.visible = splats.visible = false; splats.count = splatN = 0; veil.style.opacity = 0; },
  };
}
// bots(n): n riders, [{ name, who, colours }].
export function createMountPaint({ open = () => false, scene, world, state, mounted, sound, toast, earn, save, burst, say, best, bots, padded, touching }) {
  let G = null; const P = paintBits({ scene });
  const note = document.createElement('div'); note.className = 'foot-ui'; note.style.cssText = 'position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);color:#fff;font:800 26px system-ui,sans-serif;text-shadow:0 2px 6px rgba(0,0,0,.7);text-align:center;display:none;pointer-events:none;z-index:6'; document.body.append(note); let noteT = 0;
  const shout = (text, color = '#fff', t = 1.6) => { note.textContent = text; note.style.color = color; note.style.display = 'block'; noteT = t; };
  function stop() { if (!G) return; for (const b of G.bots) b.remove(); P.clear(); note.style.display = 'none'; mounted.set(null); say(''); G = null; }
  function marksNow() { const M = G.M; return M.over || M.me.out > 0 ? [] : M.players.filter(p => !p.me && !(p.out > 0) && !(p.safe > 0)).map(p => { const [x, y, z] = M.bodyOf(p); return { x, y, z, r: M.K.r, name: p.name, hit: () => { if (M.tag(p, M.me)) M.balls.length = Math.min(M.balls.length, BALLS); } }; }); }
  function events() {
    const M = G.M;
    for (const e of M.events) {
      if (e.k === 'splat') { P.splat(e.x, e.y, e.z, e.by.color); }
      else if (e.k === 'shot') { const d = Math.hypot(e.p.x - M.me.x, e.p.z - M.me.z); if (d < 40) sound.pop?.(0.5 * (1 - d / 45)); }
      else if (e.k === 'out') { const [x, y, z] = M.bodyOf(e.p); burst({ x, y, z }, e.by.color, 16, 1.1);
        if (e.p.me) { P.mask(e.by.color); sound.splat?.(1); shout(`${e.by.name} got you`, css(e.by.color)); }
        else if (e.by.me) { sound.tagged?.(); shout(`Got ${e.p.name}!`, css(e.p.color)); } else { const d = Math.hypot(x - M.me.x, z - M.me.z); if (d < 40) sound.splat?.(0.5 * (1 - d / 45)); } }
      else if (e.k === 'back' && e.p.me) P.mask(null);
    }
    M.events.length = 0;
  }
  function over() {
    const M = G.M, c = G.c, t = M.table(), place = t.indexOf(M.me) + 1, won = place === 1 && M.me.score > 0, B = best().paint, r = B[c.kind] ??= { won: 0, played: 0, most: 0 }, first = won && !r.won;
    r.played++; if (won) r.won++; const more = M.me.score > r.most; r.most = Math.max(r.most, M.me.score); const words = `🎨 ${WORD[c.kind]}: ${won ? 'you win' : `${t[0].name} wins, you came ${['', 'first', 'second', 'third', 'fourth', 'last'][place]}`}, ${M.me.score} to ${t[won ? 1 : 0].score}.${more && r.played > 1 ? ' Your most yet.' : ''}`;
    stop(); sound.gong?.(); const pay = first ? 10 : won ? 3 : 0; if (pay) earn(pay, words); else toast(words, 6); save();
  }
  return {
    on: () => !!G, match: () => G?.M, stop,
    can: c => c.kind in MATCH && !(c.kind === 'horse' && open()),     // on a horse it is played out in the open (horsering.js), where there is the ground for it
    title: c => `${WORD[c.kind]}: four riders on the same, first to ${MATCH[c.kind].to ?? TO}, ${c.kind === 'air' ? 'or ahead when you land' : `${(MATCH[c.kind].time ?? TIME) / 60} minutes at most`}${best().paint[c.kind]?.won ? `\nWon ${best().paint[c.kind].won} of ${best().paint[c.kind].played}` : ''}`,
    start(c) {
      stop(); const who = bots(MATCH[c.kind].n), M = createMountMatch({ course: c, skill: skillFor(state), names: who.map(w => w.name) }); M.me.color = COLOURS[0]; M.players.forEach((p, i) => { p.color = COLOURS[i]; });
      G = { c, M, off: 0, bots: M.players.slice(1).map((p, i) => makeBot({ scene, world, kind: c.kind, i, who: who[i].who, colours: who[i].colours, color: p.color })) };
      mounted.set({ marks: () => G ? marksNow() : [], gun: null }); sound.go?.(); shout('Paint!', '#fff', 1.2);
    },
    frame(dt, m, at) {
      const M = G.M; if (noteT > 0 && (noteT -= dt) <= 0) note.style.display = 'none';
      if (!m || RIDES[m.kind] !== G.c.kind) { if (G.c.kind === 'air' && M.t > 15 && !m) return over(); if ((G.off += dt) > 5) { stop(); toast('Match over: you left it.', 3); } return; } G.off = 0;
      M.step(dt, at); events();
      M.players.slice(1).forEach((p, i) => { G.bots[i].frame(p, dt, p.up); const blink = p.out > 0 || p.safe > 0 && Math.sin(M.t * 22) > 0.3; G.bots[i].gun.visible &&= !(p.out > 0); G.bots[i].group.userData.blink = blink; });
      P.balls(M.balls);
      const s = Math.max(0, Math.ceil(M.left)); say(`🎨 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · ${M.table().map(p => `${p.name} ${p.score}`).join(' · ')}${M.me.out > 0 ? `\nBack in ${Math.ceil(M.me.out)}` : !mounted.up() ? `\n${touching() ? 'Aim' : padded() ? (m.kind === 'bike' ? 'hold R3' : 'R3') : 'G'} brings yours up` : ''}`);
      if (M.over) over();
    },
  };
}
