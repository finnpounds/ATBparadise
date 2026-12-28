// You with the footbag, the boomerang, your own kite and the deck of cards (pockets.js has the rules). activities.js starts one from the bag as it does the small places (smallPlay.js): each is
// play(kit) => { name, stop(), frame(kit, dt, aim) }, and it is over when frame says false. Everybody else goes on as they were; the footbag's circle is the kendama's (circling.js), playing this instead.
import * as THREE from 'three';
import * as world from './world.js';
import * as US from './units.js';
import { blowing, windAt } from './wind.js';
import { KITE, kiteUp, kiteStep, kiteAt } from './smallPlaces.js';
import { kiteMesh } from './smallPlacesMesh.js';
import { SACK, newSack, send, sackFall, touch, stray, due, boomThrow, boomStep, boomWind, boomBest, catchable, SUITS, RANKS, deal, playPile, turnUp, goes, cardsLeft, stuck, funBest, funScore } from './pockets.js';

const V = (...a) => new THREE.Vector3(...a), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const LETS = {
  join: ['Room for one more?', 'Is that a footbag? I am in.', 'Oh no. There goes my afternoon.', 'I am terrible at this. Pass it here.', 'I haven’t done this since school.'],
  all: ['That’s a hack!', 'Everybody touched it!', 'All of us! Again, again.'],
  drop: ['Mine! Sorry. Not mine.', 'My foot was right there.', 'Doesn’t count, the sun was out.', 'Good rally.', 'Whose was that?'],
  end: ['That was so good.', 'Same again tomorrow?', 'My knees. Worth it.', 'Best part of my day, that.'],
};
const pick = l => l[Math.floor(Math.random() * l.length)];

export function createPocketPlay({ scene, state, sound, toast, earn, save, circle }) {
  const keys = (aim, kit) => aim.pad ? { x: '✕', b: '△', y: '□', out: '◯', ud: 'Stick', lr: 'Stick', go: 'The stick' } : kit.fingers() ? { x: 'Hop', b: 'Act', y: 'Use', ud: 'Stick', lr: 'Stick', go: 'The stick' } : { x: 'Space', b: 'E', y: 'R', ud: 'W and S', lr: 'A and D', go: 'W A S D' };
  const wind = (x, z) => state.wind ? windAt(state.wind, x, z, 1) : [2, 1];
  const once = (key, caps, words) => { const S = ((state.pantry ??= {}).funPaid ??= {}); if (S[key]) return false; S[key] = 1; earn(caps, words); return true; };
  const wet = (x, z) => /water/.test(world.surfaceAt(x, z));
  const mat = hex => new THREE.MeshLambertMaterial({ color: hex, flatShading: true });
  // The edges of the buttons, and who wants to stop: △ or E puts it away.
  const buttons = () => { let a = true, b = true, y = true; return aim => { const A = !!(aim.a || aim.jump) && !aim.act, B = !!aim.act, Y = !!(aim.style || aim.use), r = { hit: A && !a, held: A, off: !A && a, out: B && !b, alt: Y && !y }; a = A; b = B; y = Y; return r; }; };
  // You walking within it: toward (x, y) of the stick, the way the camera looks.
  const step = (kit, aim, dt, face, v, near) => {
    const p = kit.me.position, x = aim.x || 0, y = aim.y || 0, l = Math.min(1, Math.hypot(x, y)); let go = 0;
    if (l > 0.12) { const s = Math.sin(face), c = Math.cos(face), nx = p.x + (s * y - c * x) * v * dt, nz = p.z + (c * y + s * x) * v * dt, g = kit.ground(nx, nz); if (Math.abs(g - p.y) < 0.5 && !world.blocked(nx, nz) && !wet(nx, nz) && near(nx, nz)) { p.set(nx, g, nz); go = l * v; } }
    Object.assign(kit.meDo, { moving: go > 0.1 ? Math.min(1, go / 1.6) : 0, speed: go, step: (kit.meDo.step || 0) + go * dt * 2.6 }); return go;
  };
  const bare = meDo => Object.assign(meDo, { hands: null, kick: null, moving: 0, speed: 0, tip: 0, tipAt: 0, sit: false, sitK: undefined, seatY: undefined, what: null, left: null });

  // ---- The footbag ----
  let bagM = null, ringM = null;
  function sack(kit) {
    const { me, meDo } = kit, B = newSack(), press = buttons(), home = me.position.clone(), LEG = new Map();
    if (!bagM) {
      bagM = new THREE.Group(); const g = new THREE.IcosahedronGeometry(0.042, 1), col = []; const C = [0xb5442f, 0xe0b13c, 0x2f6f73, 0x6b3f7a].map(c => new THREE.Color(c)), n = g.attributes.position;
      for (let i = 0; i < n.count; i += 3) { const a = Math.atan2(n.getZ(i) + n.getZ(i + 1), n.getX(i) + n.getX(i + 1)), c = C[Math.floor((a / Math.PI + 1) * 2) % 4]; for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); m.castShadow = true; m.scale.y = 0.86; bagM.add(m);
      ringM = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.75, depthWrite: false })); scene.add(bagM, ringM);
    }
    bagM.visible = true; kit.fromHere(true);
    let face = me.rotation.y, own = 0, best = funBest(state, 'sack'), kick = null, tell = '', told = 0, down = 0, gone = false, since = 0;
    const at = who => who === 'you' ? [me.position.x, me.position.z] : circle.members().find(m => m.id === who)?.at?.filter((_, i) => i !== 1) ?? null;
    const speak = (what, who) => { const m = who ? circle.members().find(q => q.id === who) : pick(circle.members()); if (m) toast(`${m.name}: “${pick(LETS[what])}”`, 2.5); };
    const pat = (v = 0.5) => sound.sackHit(v);
    // Off somebody's foot to somebody (who; themselves too), falling a little wide of them the worse it was hit.
    const pass = (from, to, clean) => { const p = at(to) ?? at('you'), [dx, dz] = stray(to === 'you' && from !== 'you' ? Math.max(clean, 0.72) : clean, Math.random), T = from === to ? SACK.each : SACK.pass, a = at(from), f = Math.atan2(p[0] - a[0], p[1] - a[1]);
      send(B, p[0] + dx - (from === to ? -Math.sin(face) * 0.22 : Math.sin(f) * 0.3), p[1] + dz - (from === to ? -Math.cos(face) * 0.22 : Math.cos(f) * 0.3), T); B.who = to; B.n++; B.touched.add(from); pat(0.35 + 0.4 * clean); since = to === from ? since + 1 : 0;
      const all = circle.members(); if (all.length && B.touched.size > all.length && B.hacked !== true) { B.hacked = true; speak('all'); sound.go(); tell = 'That’s a hack: everybody touched it'; told = 2.5; once('hack', SACK.hack, 'A hack: everybody in the circle touched it.'); }
      if (B.n > best) { best = B.n; funScore(state, 'sack', best); if (B.n === 10) once('ten', 2, 'Ten without a drop.'); } };
    const serve = () => { Object.assign(B, newSack(), { x: me.position.x + Math.sin(face) * 0.3, y: 1.05, z: me.position.z + Math.cos(face) * 0.3, touched: new Set() }); B.hacked = false; };
    serve();
    const G = {
      get own() { return own; }, says: LETS,
      // Whoever is in the circle: watching it, a foot out when it is theirs.
      body(m, want, k, dt) {
        const L = LEG.get(m.id) ?? LEG.set(m.id, { w: 0, s: 1, at: [0, 0.3, 0.3] }).get(m.id), mine = B.who === m.id && B.phase === 'air', p = m.at;
        want.look = [B.x, B.y + me.position.y, B.z]; want.squat = mine ? 0.16 : 0.05; want.hands = [mine ? [-0.42, 1.02, 0.1] : null, mine ? [0.42, 1.02, 0.1] : null];
        if (mine && due(B) < 0.34) { const dx = B.x - p[0], dz = B.z - p[2], s = Math.sin(m.face), c = Math.cos(m.face), out = dx * c - dz * s; L.s = out < 0 ? -1 : 1; L.at = [clamp(out, -0.45, 0.45), SACK.best - 0.1, clamp(dx * s + dz * c, 0.05, 0.55)]; L.w = Math.min(1, L.w + dt * 5); } else L.w = Math.max(0, L.w - dt * 4);
        want.kick = L.w > 0.01 ? { s: L.s, at: L.at, w: L.w } : null;
      },
    };
    const rest = () => { bagM.visible = ringM.visible = false; bare(meDo); circle.end(); save(); };
    return {
      name: 'sack', stop: rest, B, high: true,
      frame(kit, dt, aim) {
        const K = keys(aim, kit), b = press(aim), p = me.position, all = circle.members(), y0 = p.y;
        if (b.out) { rest(); toast(best ? `Back in your pocket. Best so far, ${best}.` : 'Back in your pocket.', 2.5); return false; }
        const c = circle.frame(dt, { at: p, facing: face, game: G });
        if (c.facing != null) face += turn(c.facing - face) * Math.min(1, dt * 2.5);
        me.rotation.y = face;
        step(kit, aim, dt, face, 2.1, (x, z) => Math.hypot(x - home.x, z - home.z) < SACK.roam);
        // Yours: a kick, or held as it comes, it sits on your foot till you let go.
        if (B.phase === 'hand') { Object.assign(B, { x: p.x + Math.sin(face) * 0.32 - Math.cos(face) * -0.12, y: 1.02, z: p.z + Math.cos(face) * 0.32 }); if (b.hit) { pass('you', 'you', 1); own++; } }
        else if (B.phase === 'stall') {
          B.hold += dt; const f = kick; Object.assign(B, { x: p.x + Math.sin(face) * 0.42, z: p.z + Math.cos(face) * 0.42, y: 0.4 + 0.03 * Math.sin(B.hold * 5) }); if (f) { f.t = 0.1; f.at = [f.s * 0.05, 0.33 + 0.03 * Math.sin(B.hold * 5), 0.42]; }
          if (b.off || !b.held || B.hold > SACK.stall) { const to = whom(aim, all); pass('you', to, 1); own++; }
        } else if (B.phase === 'air') {
          if (sackFall(B, dt)) { pat(0.8); down = 0; const n = B.n; if (n > 1) { tell = `${n}${n >= best && n > 4 ? ', your best' : ''}`; told = 2.2; } if (all.length && n > 3 && Math.random() < 0.6) speak('drop', B.who === 'nobody' ? B.missed : null); }
          else if (B.who === 'you') { if (b.hit) { const q = touch(B, p.x, p.z); swing(); if (q) { if (q.clean > 0.55 && q.with === 'inside') { B.phase = 'stall'; B.hold = 0; } else { pass('you', whom(aim, all), q.clean); own++; } } } }
          else if (B.vy < 0 && B.y < SACK.best + 0.05) { const m = all.find(q => q.id === B.who); if (!m) { if (B.who !== 'nobody') B.who = 'you'; } else if (Math.random() > 0.04 + 0.1 * (1 - m.J.skill)) { const again = since < 2 && Math.random() < 0.35, others = all.filter(q => q !== m); pass(m.id, again ? m.id : others.length && Math.random() < 0.4 ? pick(others).id : 'you', 0.55 + 0.45 * m.J.skill); } else { B.missed = m.id; B.who = 'nobody'; } }
        } else if ((down += dt) > 1.3) serve();
        // The leg: out to it as it comes, up with the kick.
        function swing() { const dx = B.x - p.x, dz = B.z - p.z, s = Math.sin(face), co = Math.cos(face), out = dx * co - dz * s; kick = { s: out < 0 ? -1 : 1, at: [clamp(out, -0.5, 0.5), clamp(B.y - 0.08, 0.12, 0.8), clamp(dx * s + dz * co, 0.05, 0.6)], t: 0 }; }
        if (kick) { kick.t += dt; const w = kick.t < 0.12 ? 1 : 1 - (kick.t - 0.12) / 0.3; if (w <= 0) kick = null; else meDo.kick = { s: kick.s, at: [kick.at[0], kick.at[1] + 0.1 * Math.min(1, kick.t * 6), kick.at[2]], w }; } if (!kick) meDo.kick = null;
        const go = B.who === 'you' && B.phase === 'air' ? 0.35 : 0.1;
        meDo.hands = B.phase === 'hand' ? [[-0.12, 1.02, 0.32], null] : [[-0.34 - go * 0.4, 1.0 + go * 0.2, 0.12], [0.34 + go * 0.4, 1.0 + go * 0.2, 0.12]];
        bagM.position.set(B.x, y0 + B.y, B.z); bagM.rotation.x += dt * (B.phase === 'air' ? 5 : 0); bagM.rotation.y += dt * (B.phase === 'air' ? 3 : 0);
        // Where it comes down to your foot, and when: the ring closes on it.
        const t = due(B); ringM.visible = B.phase === 'air' && B.who === 'you'; if (ringM.visible) { ringM.position.set(B.x + B.vx * t, y0 + 0.03, B.z + B.vz * t); ringM.scale.setScalar(0.13 + 0.42 * t); ringM.material.color.setHex(touch(B, p.x, p.z) ? 0x86efac : 0xfacc15); }
        told -= dt;
        kit.say(`${told > 0 ? tell : B.phase === 'hand' ? 'Footbag' : `${B.n}`}${all.length ? ` · with ${all.map(m => m.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : ''}\n${B.phase === 'hand' ? `${K.x} lets it go` : own > 7 ? 'Get under it' : `Get under it, ${K.x} as the ring closes${all.length ? ', the stick toward somebody passes it' : ''}; held, it sits on your foot`} · ${K.b} puts it away`);
        const s = Math.sin(face), co = Math.cos(face), side = 1.15; kit.follow(p.x - s * 2.9 - co * side, p.y + 2.15, p.z - co * 2.9 + s * side, V(p.x + s * 0.9, p.y + 0.62 + 0.25 * clamp(B.y - 0.6, 0, 1), p.z + co * 0.9), dt);
        return true;
      },
    };
    // Who your kick goes to: whoever the stick leans toward; without, back to yourself, and now and then on round the circle.
    function whom(aim, all) {
      if (!all.length) return 'you'; const x = aim.x || 0, y = aim.y || 0; if (Math.hypot(x, y) < 0.4) return since >= 2 ? pick(all).id : 'you';
      const a = face - Math.atan2(x, y), by = all.map(m => [Math.abs(turn(Math.atan2(m.at[0] - me.position.x, m.at[2] - me.position.z) - a)), m]).sort((p, q) => p[0] - q[0])[0]; return by[0] < 1.1 ? by[1].id : 'you';
    }
  }

  // ---- The boomerang ----
  let boomM = null;
  function boom(kit) {
    const { me, meDo } = kit, press = buttons(); kit.fromHere(true);
    if (!boomM) {
      const s = new THREE.Shape(); s.moveTo(-0.27, -0.13); s.quadraticCurveTo(-0.29, -0.09, -0.24, -0.08); s.quadraticCurveTo(-0.04, 0.01, 0, 0.1); s.quadraticCurveTo(0.04, 0.01, 0.24, -0.08); s.quadraticCurveTo(0.29, -0.09, 0.27, -0.13); s.quadraticCurveTo(0.08, -0.09, 0, -0.03); s.quadraticCurveTo(-0.08, -0.09, -0.27, -0.13);
      const w = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 5 }).translate(0, 0.03, -0.006), mat(0xb0763d)); w.castShadow = true; boomM = new THREE.Group(); boomM.add(w);
      for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.052, 0.015), mat(e > 0 ? 0xc23b2a : 0x2f6f73)); m.position.set(e * 0.2, -0.05, 0); m.rotation.z = e * -0.45; boomM.add(m); } scene.add(boomM);
    }
    boomM.visible = true;
    let yaw = me.rotation.y, B = null, pow = 0, pulling = false, thru = 9, row = 0, best = funBest(state, 'boom'), said = '', told = 0, snatch = 0, way = null, lookK = 0;
    const rest = () => { boomM.visible = false; bare(meDo); save(); };
    const hand = () => me.localToWorld(V(-0.3, 1.45, 0.25));
    return {
      name: 'boom', stop: rest, get B() { return B; }, get way() { return way; }, set yaw(v) { yaw = v; }, get row() { return row; },
      frame(kit, dt, aim) {
        const K = keys(aim, kit), b = press(aim), p = me.position; told -= dt; thru += dt; snatch = Math.max(0, snatch - dt * 2.5);
        if (b.out) { rest(); toast(best ? `Back in the bag. Most in a row, ${best}.` : 'Back in the bag.', 2.5); return false; }
        const w = boomWind(wind(p.x, p.z)), from = Math.atan2(-w[0], -w[1]), strong = Math.hypot(...w);
        if (!B) {
          // Turning to it: the right stick, or the left one from side to side; the best way in this wind is known to whoever carved it, and it says so.
          yaw = turn(yaw - ((aim.rx || 0) + (Math.abs(aim.x || 0) > 0.2 ? aim.x * 0.8 : 0)) * 1.7 * dt); me.rotation.y = yaw;
          Object.assign(meDo, { moving: 0, speed: 0 });
          if (b.held) { pulling = true; pow = Math.min(1, pow + dt / 1.3); }
          if (!way || way.of !== Math.round(strong * 2)) { const q = boomBest([0, strong]); way = { of: Math.round(strong * 2), rel: turn(q.a - Math.PI), hard: q.hard }; }      // from straight into the wind
          const off = turn(yaw - from - way.rel);
          if (pulling && b.off) { me.updateMatrixWorld(); const h = hand(); B = boomThrow(h.x, h.y, h.z, yaw, pow); B.hard = pow; pulling = false; pow = 0; thru = 0; sound.whoosh(); }
          const wrong = Math.abs(off) < 0.22 ? 'That’s the way to throw it' : `Turn ${off > 0 ? 'right' : 'left'}${Math.abs(off) > 0.9 ? '' : ' a little'}, a bit to the right of the wind`;
          if (!told || told < 0) said = `${wrong}. ${way.hard < 0.33 ? 'Not much wind: throw it easy' : way.hard < 0.7 ? 'A fair wind: half as hard as you can' : 'A good wind: throw it hard'}`;
          meDo.hands = pulling ? [[-0.42, 1.5 + 0.1 * pow, -0.1 - 0.25 * pow], [0.25, 1.2, 0.35]] : [[-0.3, 1.2, 0.3], null]; meDo.tip = pulling ? -0.1 * pow : 0; meDo.tipAt = 0;
          me.updateMatrixWorld(); boomM.position.copy(me.localToWorld(V(...(pulling ? [-0.45, 1.64 + 0.1 * pow, -0.12 - 0.25 * pow] : [-0.32, 1.32, 0.36])))); boomM.rotation.set(0, yaw + Math.PI / 2, 0.2, 'YXZ'); lookK = Math.max(0, lookK - dt * 2);
        } else {
          const air = B.phase === 'air'; lookK = Math.min(1, lookK + dt * 1.5);
          if (air) {
            for (let n = Math.ceil(dt / 0.02), i = 0; i < n && B.phase === 'air'; i++) { const g = world.height(B.x, B.z), e = boomStep(B, dt / n, w, g, B.t > 0.15 && B.y - g < 6 && world.blocked(B.x, B.z)); if (e) { sound[e === 'hit' ? 'tock' : 'rustle'](); row = 0; said = e === 'hit' ? 'Into the woodwork' : wet(B.x, B.z) ? 'In the water. It floats' : `Down, ${US.feet(Math.hypot(B.x - p.x, B.z - p.z))} off`; told = 3; } }
            if (Math.floor(B.spin / 6.28) !== B.beat) { B.beat = Math.floor(B.spin / 6.28); const d = Math.hypot(B.x - p.x, B.z - p.z); sound.boomBeat(clamp(1 - d / 34, 0.06, 1)); }
            if (b.hit) snatch = 1;
            if (snatch > 0.45 && catchable(B, p.x, p.z, p.y)) {
              row++; const d = B.far; if (row > best) { best = row; funScore(state, 'boom', best); } sound.clap(); said = `Caught it${row > 1 ? `, ${row} in a row` : ''}. It went ${US.feet(d)} out`; told = 3.5; once('boom', 3, 'Out, round, and back into your hands.'); B = null; yaw = me.rotation.y; save();
            }
          }
          if (B) {
            const f = Math.atan2(B.x - p.x, B.z - p.z), cam = kit.boomCam ?? f; me.rotation.y += turn(f - me.rotation.y) * Math.min(1, dt * 7); yaw = me.rotation.y;
            const go = step(kit, aim, dt, cam, 3.9, () => true); meDo.speed = go;
            meDo.hands = thru < 0.35 ? [[-0.05, 1.15, 0.6], [0.3, 1.1, 0]] : snatch > 0 || air && B.turned > 5 ? [[-0.14 - 0.1 * (1 - snatch), 1.38, 0.46], [0.14 + 0.1 * (1 - snatch), 1.38, 0.46]] : null; meDo.tip = thru < 0.35 ? 0.16 : 0;
            boomM.position.set(B.x, B.y, B.z); boomM.rotation.set(air ? (B.turned > 5 ? -Math.PI / 2 : -0.5 - 0.9 * Math.min(1, B.turned / 5)) : -Math.PI / 2, air ? B.a : 0, B.phase === 'air' ? B.spin : 0.4, 'YXZ');
            if (!air) { B.y = Math.max(world.height(B.x, B.z) + 0.03, B.y - 5 * dt); const d = Math.hypot(B.x - p.x, B.z - p.z); if (d < 1.3 || b.hit) { B = null; if (d >= 1.3) toast('You go and get it.', 1.5); yaw = turn(from + (way?.rel ?? 0)); } else if (told <= 0) said = `It’s over there. Walk to it, or ${K.x} and you go and get it`; }
            else if (told <= 0) said = B.turned > 4.2 ? `Here it comes: under it, and ${K.x}` : 'Out it goes';
          }
        }
        kit.say(`${said}\n${B ? `${K.go} to run · ${K.x} catches` : `${K.lr} to turn · hold ${K.x} and let go`}${pulling ? ` · ${Math.round(pow * 100)}%` : ''} · ${K.b} puts it away`);
        // Behind you as you turn; while it flies, behind you and looking at it.
        const a = B ? Math.atan2(B.x - p.x, B.z - p.z) : yaw; kit.boomCam = kit.boomCam == null ? a : kit.boomCam + turn(a - kit.boomCam) * Math.min(1, dt * (B ? 2.6 : 9));
        const s = Math.sin(kit.boomCam), c = Math.cos(kit.boomCam), up = B ? clamp(Math.atan2(B.y - p.y - 1.6, Math.max(4, Math.hypot(B.x - p.x, B.z - p.z))), -0.1, 0.5) : 0;
        kit.follow(p.x - s * 4.2 - c * 0.7, p.y + 2.1, p.z - c * 4.2 + s * 0.7, V(p.x + s * 7, p.y + 1.7 + Math.tan(up) * 5.5 * lookK, p.z + c * 7), dt);
        return true;
      },
    };
  }

  // ---- Your own kite: smallPlay.js's, off the hill you are on, with no post to tie it to. ----
  let kiteG = null;
  function kite(kit) {
    const { me, meDo } = kit, press = buttons(), k = kiteUp('own'), windTo = () => state.wind ? Math.atan2(...blowing(state.wind)) : 0.9, H = V(), at = V(); let tug = 0;
    kit.fromHere(true); kiteG ??= kiteMesh('own'); scene.add(kiteG); me.rotation.y = windTo(); sound.whoosh();
    const breeze = Math.hypot(...wind(me.position.x, me.position.z)); if (breeze < 3) toast('Not much wind here. Up a hill there is more.', 3.5);
    const rest = () => { scene.remove(kiteG); bare(meDo); };
    return {
      name: 'own kite', stop: rest,
      frame(kit, dt, aim) {
        const K = keys(aim, kit), b = press(aim), w = windTo(), p = me.position; tug = b.hit ? 0.35 : Math.max(0, tug - dt);
        if (b.out) { rest(); toast('Wound in, and rolled up in the bag.', 2.5); return false; }
        const said = kiteStep(k, { x: aim.x || 0, y: aim.y || 0, tug: tug > 0 }, clamp(Math.hypot(...wind(p.x, p.z)), 4.5, 9), dt, 0.6), sx = aim.x || 0, pull = clamp(k.v / 9) + (tug > 0 ? 0.5 : 0);
        me.rotation.y += turn(w - k.az * 0.7 - me.rotation.y) * Math.min(1, dt * 3);
        Object.assign(meDo, { moving: 0, air: 0, what: null, left: null, tipAt: 0.05, tip: -0.07 - 0.07 * pull, hands: [[-0.1 + sx * 0.16, 1.28 - pull * 0.1, 0.36 - pull * 0.07], [0.12 + sx * 0.16, 1.2 - pull * 0.08 + Math.abs(sx) * 0.07, 0.32 - pull * 0.07]] });
        me.updateMatrixWorld(true); H.copy(me.localToWorld(V(sx * 0.16, 1.27 - pull * 0.09, 0.4))); const q = kiteAt(k, w); at.set(H.x + q[0], Math.max(world.height(H.x + q[0], H.z + q[2]) + 0.4, H.y + q[1]), H.z + q[2]); kiteG.userData.frame(H, at, k.turn, [Math.sin(w), Math.cos(w)], Math.min(dt, 0.05));
        if (said === 'loop') { sound.whoosh(); if (k.row > 1) { const best = funScore(state, 'kite', k.row); toast(`${k.row} loops in a row${best && k.row > 2 ? ', your most' : ''}.`, 1.6); } }
        if (said === 'out') toast('All the line there is.', 2);
        if (said === 'down') { sound.rustle(); toast('Into the grass. A flick, and up again.', 2); }
        kit.say(`${K.lr} to steer, ${aim.pad || kit.fingers() ? 'up and down' : 'W and S'} for line · ${K.x} tugs · ${K.b} winds it in · ${US.feet(k.L)} of ${US.feet(KITE.most)} out`);
        const a = w - k.az * 0.5, s = Math.sin(a), c = Math.cos(a), up = Math.atan2(k.L * Math.sin(k.el) - 0.2, k.L * Math.cos(k.el) + 7), e = clamp(up - 0.34, 0.05, 0.47);
        kit.follow(p.x - s * 7 + c * 1.3, p.y + 1.3, p.z - c * 7 - s * 1.3, V(p.x + s * 6 + c * 0.6, p.y + 1.3 + Math.tan(e) * 13, p.z + c * 6 - s * 0.6), dt);
        return true;
      },
    };
  }

  // ---- The cards: sat on the ground, the table on the screen, a few in your hand. ----
  let table = null, fan = null;
  function cards(kit) {
    const { me, meDo } = kit, press = buttons(); kit.fromHere(true);
    if (!table) {
      table = document.createElement('div'); table.id = 'cardTable'; document.body.append(table);
      const css = document.createElement('style'); css.textContent = `#cardTable { position: fixed; left: 50%; bottom: 74px; transform: translateX(-50%); display: none; gap: 8px; padding: 12px 14px; background: rgba(38,62,48,.93); border-radius: 14px; box-shadow: 0 8px 30px rgba(0,0,0,.45); font: 700 17px Georgia, serif; z-index: 6; touch-action: none; }
        #cardTable .p { position: relative; width: clamp(34px, 8.6vw, 54px); height: clamp(112px, 26vh, 158px); border-radius: 7px; cursor: pointer; } #cardTable .p.on { outline: 3px solid #facc15; outline-offset: 3px; }
        #cardTable .c { position: absolute; left: 0; width: 100%; height: clamp(50px, 12vh, 76px); background: #fbf7ec; color: #26262a; border-radius: 6px; border: 1px solid #b9b2a0; padding: 2px 5px; line-height: 1.05; box-sizing: border-box; } #cardTable .c.r { color: #b3261e; } #cardTable .c.back { background: repeating-linear-gradient(45deg, #7a2f2a 0 5px, #8f3b34 5px 10px); border: 3px solid #fbf7ec; }
        #cardTable .c.can { box-shadow: 0 0 0 2px #86efac; } #cardTable .n { position: absolute; bottom: 2px; width: 100%; text-align: center; color: #e6efe6; font: 600 12px system-ui, sans-serif; } #cardTable .hand { margin-left: 14px; }`;
      document.head.append(css);
      const g = new THREE.PlaneGeometry(0.058, 0.088), front = new THREE.MeshLambertMaterial({ color: 0xfbf7ec, side: THREE.DoubleSide }); fan = new THREE.Group(); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(g, front); m.position.set((i - 2) * 0.017, 0.045 - Math.abs(i - 2) * 0.004, i * 0.0012); m.rotation.z = (2 - i) * 0.2; fan.add(m); } scene.add(fan);
    }
    let g = deal(Math.random), at = 3, wasX = 0, over = 0, html = '', click = null, quiet = 0; fan.visible = true; sound.cardShuffle();
    table.onpointerdown = e => { const d = e.target.closest('[data-p]'); if (d) { click = +d.dataset.p; e.stopPropagation(); } };
    const card = (c, y, cls = '') => `<div class="c ${c % 26 > 12 && c < 26 || c >= 26 && c < 39 ? 'r' : ''} ${cls}" style="top:${y}%">${RANKS[c % 13]}<br>${SUITS[Math.floor(c / 13)]}</div>`;
    const draw = () => {
      const h = g.piles.map((p, i) => `<div class="p ${i === at ? 'on' : ''}" data-p="${i}">${p.map((c, j) => card(c, j * 16, j === p.length - 1 && goes(c, g.top) ? 'can' : '')).join('')}</div>`).join('') + `<div class="p hand ${at === 7 ? 'on' : ''}" data-p="7">${card(g.top, 0)}${g.stock.length ? '<div class="c back" style="top:50%"></div>' : ''}<div class="n">${g.stock.length ? '' : 'none left'}</div></div>`;
      if (h !== html) table.innerHTML = html = h;
    };
    const doIt = i => { if (over) return; if (i === 7) { if (turnUp(g)) sound.cardFlip(); } else if (playPile(g, i)) sound.cardFlip(); else { sound.rustle(); quiet = 1.4; } if (!cardsLeft(g)) { over = 1; const n = funBest(state, 'cards') + 1; funScore(state, 'cards', n); once('cards', 2, 'The table is clear.'); sound.go(); save(); } else if (stuck(g)) over = 2; };
    const rest = () => { table.style.display = 'none'; fan.visible = false; bare(meDo); };
    return {
      name: 'cards', stop: rest, high: true, get g() { return g; },
      frame(kit, dt, aim) {
        const K = keys(aim, kit), b = press(aim), x = Math.abs(aim.x || 0) > 0.5 ? Math.sign(aim.x) : 0, p = me.position; quiet -= dt;
        if (b.out) { rest(); toast('Squared up, and back in the box.', 2); return false; }
        if (x && x !== wasX) at = (at + x + 8) % 8; wasX = x;
        if (over && b.hit) { g = deal(Math.random); over = 0; sound.cardShuffle(); } else if (b.hit) doIt(at); else if (b.alt) doIt(7);
        if (click != null) { at = click; if (over) { g = deal(Math.random); over = 0; } else doIt(click); click = null; }
        draw(); table.style.display = 'flex';
        const breathe = 0.01 * Math.sin(performance.now() / 900); Object.assign(meDo, { sit: true, seatY: 0.14, moving: 0, speed: 0, what: null, left: null, hands: [[-0.1, 0.72 + breathe, 0.34], [0.12, 0.7 + breathe, 0.34]] });
        me.updateMatrixWorld(); fan.position.copy(me.localToWorld(V(0.05, 0.75 + breathe, 0.38))); fan.rotation.set(-0.5, me.rotation.y + Math.PI, 0, 'YXZ');
        kit.say(over === 1 ? `The table is clear. ${K.x} deals again · ${K.b} puts them away` : over ? `Stuck, with ${cardsLeft(g)} left on the table. ${K.x} deals again · ${K.b} puts them away`
          : `${quiet > 0 ? 'One up or one down from the card on the right' : `Clear the table: one up or one down, any suit. ${cardsLeft(g)} left`}\n${K.lr} to pick · ${K.x} plays it · ${K.y} turns the next one up · ${K.b} puts them away`);
        const s = Math.sin(me.rotation.y), c = Math.cos(me.rotation.y); kit.follow(p.x + s * 2.3 - c * 1.1, p.y + 1.25, p.z + c * 2.3 + s * 1.1, V(p.x, p.y + 0.35, p.z), dt);
        return true;
      },
    };
  }
  const best = id => id === 'cards' ? `${funBest(state, id)} won` : id === 'sack' ? `${funBest(state, id)} without a drop` : `${funBest(state, id)} in a row`;
  return { sack, boom, kite, cards, best };
}
