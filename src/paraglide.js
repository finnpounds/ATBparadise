// The paraglider you carry on foot (Finn, 2026-12-21: "jump off something and paraglide ... it could just like pop up and then just
// catch and go ... buttons for like land on bike versus land on foot"). flight.js has the rules (PARA, tryPara); this opens the
// wing, flies it and draws it; activities.js has you under it, the buttons, the camera and the landing. It opens anywhere on any
// map: on the ground it comes up behind you as you run a few steps, and off a jump or an edge it catches at once. It says no
// where it would only put you straight back down. Frame rate: the wing is one mesh and one set of lines, drawn only while it is up.
import { shown } from './showing.js';
import { uses } from './thingtrees.js';
import * as THREE from '../vendor/three.module.js';
import * as world from './world.js';
import { PARA, WINGS, wingOf, FLIES, sinkAt, opens, varioDue, createGlide, tryPara, paraKick } from './flight.js';
import { stepAcro } from './acro.js';
import { windAt, fromWord } from './wind.js';
import * as US from './units.js';

const RISE = 0.65, CATCH = 0.4;                    // s for the wing to come up off the ground, and to open in the air
const SHOULDER = 1.42, LINES = 6.1;                // m: where the lines meet over the feet, and up from there to the wing
const LEVEL = sinkAt(PARA.trim, PARA) / PARA.trim;  // the path down it glides hands off, where the wing sits square overhead
const ARC = 4.6, WIDE = 1, CHORD = 2.3;            // the canopy's arch: its radius, half its angle, and how deep it is in the middle

// Going over in a roll or a loop (acro.js): `body` and `sail`, how you and the wing hang flying straight, are turned toward the way it has you, by as much as it is drawn (w).
const FRAME = new THREE.Matrix4(), ROUND = new THREE.Quaternion(), STRAIGHT = new THREE.Quaternion(), LEAN = new THREE.Euler(0, 0, 0, 'YXZ'), ACROSS = new THREE.Vector3(), UP = new THREE.Vector3(), ON = new THREE.Vector3();
function goOver(T, heading, bank, body, sail) {
  UP.set(...T.u); ON.set(...T.d); ACROSS.crossVectors(UP, ON);
  ROUND.setFromRotationMatrix(FRAME.makeBasis(ACROSS, UP, ON));
  body.copy(STRAIGHT.setFromEuler(LEAN.set(0, heading, bank))).slerp(ROUND, T.w);
  sail.slerp(ROUND, T.w);
}

// The canopy: an arched, tapering aerofoil in cells of colour, nose along +z, hung LINES over the origin (the shoulders).
// cloth: its colours from the middle out to the tip (planes.js has a parachute of it in colours of its own).
export function wingMesh(cloth) {
  const N = 30, FOIL = [[0.36, 0], [0.3, 0.1], [0.12, 0.16], [-0.2, 0.12], [-0.64, 0], [-0.2, -0.015], [0.2, -0.03]];   // [along the chord, thickness], round from the nose
  const pos = [], col = [], c = new THREE.Color(), at = (t, [z, h]) => {
    const a = t * WIDE, chord = CHORD * Math.sqrt(1 - 0.75 * t * t), r = ARC + h * chord;
    return [r * Math.sin(a), LINES - ARC + r * Math.cos(a), z * chord - 0.25 * t * t];
  };
  for (let i = 0; i < N; i++) {
    const t0 = i / N * 2 - 1, t1 = (i + 1) / N * 2 - 1, m = Math.abs(t0 + t1) / 2;
    c.setHex(cloth[m > 0.86 ? 4 : m > 0.76 ? 3 : m > 0.42 ? 2 : m > 0.33 ? 1 : 0]);
    if (i % 2) c.multiplyScalar(0.94);                                     // every other cell a shade darker, so they read
    for (let k = 0; k < FOIL.length; k++) {
      const p = FOIL[k], q = FOIL[(k + 1) % FOIL.length], A = at(t0, p), B = at(t1, p), C = at(t1, q), D = at(t0, q);
      pos.push(...A, ...B, ...C, ...A, ...C, ...D);
      for (let v = 0; v < 6; v++) col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const wing = new THREE.Mesh(g, Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { defines: { LEAFY: '' } }));   // LEAFY (sky.js): the sun comes through the cloth
  wing.castShadow = true;
  const l = [];
  for (const s of [-1, 1]) for (const t of [0.12, 0.35, 0.58, 0.8, 0.97]) for (const z of [0.2, -0.3]) l.push(s * 0.2, 0, 0, ...at(s * t, [z, -0.02]));
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.LineBasicMaterial({ color: 0x2b2f33 }));
  const out = new THREE.Group();
  out.add(wing, lines);
  out.rotation.order = 'YXZ';
  out.visible = false;
  return out;
}

// sky(): the thermals (flying.js `sky`).
export function createParaglide({ scene, state, sound, sky }) {
  let wing = null, sewn = null, falling = null, seen = { t: -9 };
  const body = new THREE.Quaternion(), over = new THREE.Quaternion();
  // Whistling up wind (Finn, 2026-12-28: "cool abilities"; thingtrees.js, the paraglider's tree): warm air comes up under you and goes with you. A second skill keeps it up for as long as you whistle. Numbers are guesses.
  const CALL = { up: 4.2, on: 7, wait: 14, top: 320 }, puffs = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 1.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), 48), M4 = new THREE.Matrix4(), QY = new THREE.Quaternion(), UPY = new THREE.Vector3(0, 1, 0), PV = new THREE.Vector3(), SV = new THREE.Vector3();
  puffs.frustumCulled = false; puffs.visible = false; scene.add(puffs);
  const whistleUp = (s, dt, ask) => {
    const g = s.g; s.callWait = Math.max(0, (s.callWait ?? 0) - dt); s.call = Math.max(0, (s.call ?? 0) - dt);
    if (uses(state, 'wing', 'wind') && ask) {
      if (!s.asked && s.callWait <= 0) { s.call = CALL.on; s.callWait = CALL.wait; sound.whistleUp?.(); }
      else if (s.call > 0 && s.call < 1.2 && uses(state, 'wing', 'hold')) { s.call = 1.2; s.callWait = 1; }
    }
    s.asked = ask; s.warm = (s.warm ?? 0) + ((s.call > 0 ? 1 : 0) - (s.warm ?? 0)) * Math.min(1, dt * 1.6);
    puffs.visible = s.warm > 0.03; if (!puffs.visible) return;
    for (let i = 0; i < 48; i++) { const a = i * 2.4, r = 2.2 + (i * 1.7) % 4.5, k = ((g.t * (0.5 + (i % 5) * 0.07) + i * 0.37) % 1 + 1) % 1; puffs.setMatrixAt(i, M4.compose(PV.set(g.x + Math.sin(a) * r, g.y - 5 + k * 13, g.z + Math.cos(a) * r), QY.setFromAxisAngle(UPY, a), SV.setScalar(s.warm * Math.sin(k * Math.PI)))); }
    puffs.instanceMatrix.needsUpdate = true;
  };
  const windHere = (x, z) => state.wind ? windAt(state.wind, x, z, 1) : [0, 0];
  const windWords = wind => { const v = Math.hypot(...wind); return v < 0.8 ? 'hardly any wind' : `wind ${US.mph(v)} mph from the ${fromWord(Math.atan2(-wind[0], wind[1]))}`; };
  // The wing hung from the shoulders at (x, y, z) (the feet's place), leaning with you; open 0 (laid out behind) to 1 (overhead).
  // s.over: how far from hanging straight you are, going over (a turn in the world, to put on anything that hangs with you), or null.
  function hang(s, x, y, z, heading, bank, nose, open) {
    const W = WINGS[s.wing ?? 'own']; if (sewn !== W) { wing?.removeFromParent(); scene.add(shown(wing = wingMesh(W.cloth))); sewn = W; }
    const e = open * open * (3 - 2 * open);
    wing.visible = true;
    wing.position.set(x + Math.cos(heading) * -SHOULDER * Math.sin(bank), y + SHOULDER * Math.cos(bank), z + Math.sin(heading) * SHOULDER * Math.sin(bank));
    wing.rotation.set(nose - 1.65 * (1 - e), heading, bank);
    wing.scale.set((0.35 + 0.65 * e) * W.size[0], 0.8 + 0.2 * e, W.size[1]);
    s.over = null;
    if (s.g?.turn) {
      goOver(s.g.turn, heading, bank, body, wing.quaternion);
      wing.position.set(0, SHOULDER, 0).applyQuaternion(body).add(ON.set(x, y, z));
      s.over = over.copy(body).multiply(STRAIGHT.invert());
    }
    s.hung = [x, y, z, heading];
  }
  // How it would fly from here. from: { x, y, z, heading, air (off the ground already), v, vy }. Returns { ok, heading, wind }.
  function look({ x, y, z, heading, air, v = 0, vy = 0 }) {
    const wind = windHere(x, z), kick = air ? { up: vy, v } : { up: paraKick(wind, heading) };
    const r = tryPara(x, z, y, heading, wind, world.height, { ...kick, half: world.HALF, spec: WINGS[wingOf(state)].spec });
    return { ok: r.t >= FLIES, heading: r.heading, wind };
  }
  return {
    can: from => look(from).ok,                      // afresh, for a press: say()'s answer can be a third of a second old
    // The words under the view with it in hand, worked out three times a second.
    say(from) {
      const now = performance.now() / 1000;
      if (now - seen.t > 0.33) {
        const r = look(from), W = Math.hypot(...r.wind), into = -(r.wind[0] * Math.sin(from.heading) + r.wind[1] * Math.cos(from.heading));
        seen = { t: now, ok: r.ok, words: !r.ok ? '' : from.air ? 'Open the paraglider!' : `Paraglide from here${W < 1 ? '' : into > 0.6 * W ? ' · wind in your face' : into < -0.6 * W ? ' · wind behind you' : ' · wind across'}` };
      }
      return seen;
    },
    // Opens it. The flight, or a string saying why not.
    open(from) {
      const r = look(from);
      if (!r.ok) return from.air ? 'Not enough air under you to open it.' : `It wouldn't stay up from here (${windWords(r.wind)}). Face down a slope, run off an edge, or find a hill with the wind blowing up it.`;
      const s = { wing: wingOf(state), phase: from.air ? 'fly' : 'run', open: 0, heading: r.heading, g: null, beep: {}, vario: 0 };
      if (from.air) this.lift(s, from.x, from.y, from.z, from.vy, from.v);
      sound.whoosh?.();
      seen.t = -9; falling = null;
      return s;
    },
    // Off the ground at (x, y, z): vy and v its speed up and along, or left out the kick of the wing catching.
    lift(s, x, y, z, vy, v) {
      const spec = WINGS[s.wing ?? 'own'].spec; v ??= spec.trim; const g = s.g = createGlide(x, z, y, s.heading, spec);
      // Speed to spare (off a jump on the bike) carries it up as it opens.
      Object.assign(g, { v: opens(v, spec), vy: vy == null ? paraKick(windHere(x, z), s.heading) : Math.max(-6, vy) });
      s.phase = 'fly';
      sky().start(x, z, s.heading, y);
    },
    // Coming up behind you as you run: true once it is overhead.
    rise(s, dt, p, heading) {
      s.open = Math.min(1, s.open + dt / RISE);
      hang(s, p.x, p.y, p.z, heading, 0, 0, s.open * 0.85);
      return s.open >= 1;
    },
    // A frame of flight. input { pitch, roll, trick (the jump button: acro.js) }. g.landed once down; g.done, a move just finished, and g.low, no room for one, are the caller's to take.
    fly(s, dt, input) {
      const g = s.g, wind = windHere(g.x, g.z);
      dt = Math.min(dt, 0.05);
      s.open = Math.min(1, s.open + dt / CATCH);
      sky().step(dt, wind, g.x, g.z);
      whistleUp(s, dt, !!input.call);
      const was = g.turn;
      stepAcro(g, dt, input, wind, world.height, world.HALF, s.warm > 0.03 ? (x, z, y) => (sky().lift?.(x, z, y) ?? 0) + CALL.up * s.warm * Math.max(0, Math.min(1, (CALL.top - y + world.height(x, z)) / 60)) : sky().lift);
      if (g.turn && !was) sound.whoosh?.();
      s.vario += (g.vy - s.vario) * Math.min(1, dt * 3);
      const lifted = !g.turn && g.t > 2 && varioDue(s.beep, g, dt);
      if (lifted) sound.vario?.(lifted);   // as the hang glider's
      sound.air?.(g.v, g.turn ? { path: 0.9, bank: 0.7 * g.turn.side } : g);
      hang(s, g.x, g.y, g.z, g.heading, g.bank, -0.6 * (g.path + LEVEL), 0.85 + 0.15 * s.open - 0.5 * (1 - s.open));
      s.agl = Math.max(0, g.y - world.height(g.x, g.z));
      s.words = `${US.mph(g.ground)} mph · ${US.feet(s.agl)} up · ${g.turn ? `${g.turn.kind === 'loop' ? 'looping' : 'rolling'} ` : g.ask ? 'diving for speed ' : g.path < -0.3 ? 'diving ' : g.path > 0.2 ? 'swooping up ' : ''}${s.vario >= 0.05 ? '▲' : '▼'} ${US.climb(s.vario)}${g.warm > 0.3 ? ' · in a thermal: circle tight' : g.lift > 0.3 ? ' · ridge lift' : g.lift + g.warm < -0.3 ? ' · sinking air' : ''} · ${windWords(wind)}`;
      return g;
    },
    // Down, or put away: the wing folds and drops ahead of where you landed (tick; behind, the camera would come in through it), or is gone at once.
    done(s, gone = false) {
      sky().stop(); puffs.visible = false;
      falling = !gone && s.hung ? { t: 0, at: s.hung, s } : null;
      if (!falling && wing) wing.visible = false;
    },
    // Every frame, on foot or riding: the wing going down after a landing.
    tick(dt) {
      if (!falling) return;
      const u = Math.min(1, (falling.t += dt) / 0.55);
      hang(falling.s, ...falling.at, 0, 1.45 * u * u, 1);
      wing.scale.set(1 - 0.75 * u, 1 - 0.4 * u, 1);
      if (u >= 1) { falling = null; wing.visible = false; }
    },
  };
}
