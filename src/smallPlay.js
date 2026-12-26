// You at the small places (smallPlaces.js has what they are and how they go, smallPlacesMesh.js how they look): the swing, the kites, the bells beside
// the trail, the paper boats, the music mill. main.js makes one where the map has any, and runs frame() every frame, whatever else you are doing: the boats
// drift and a kite you left tied is still up. activities.js asks here(x, z) what there is to do where you stand, and while `mode.play` is one of these
// it leaves you to it: play.frame(kit, dt, aim) until it says it is over. kit is the figure on foot and its camera.
//
// Kept in the map's own save, state.small: { bells: best pace 0 to 1, bellsBack, swing: farthest leap (m), kite: the one left up, loops: most in a row, line, boats: [...], mill: drums heard }.
import { shown } from './showing.js';
import * as THREE from 'three';
import * as world from './world.js';
import * as US from './units.js';
import { blowing, windAt } from './wind.js';
import { SWING, swingOn, swingStep, KITES, KITE, kiteUp, kiteStep, kiteAt, FLEET, boatDrift, DRUMS, drumLong, pegs, MILL, SMALL, bellRider, hz } from './smallPlaces.js';
import { kiteMesh, boatFleet } from './smallPlacesMesh.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), bare = (x, z) => world.height(x, z, false), V = (...a) => new THREE.Vector3(...a);
const PAY = { bells: 5, even: 5, swing: 3, loops: 3, line: 2, boat: 2, mill: 2 };              // caps, each once a map
const FAR = SWING.far, EVEN = 0.9;                 // a leap worth telling (there is a peg in the grass there); a pace steady enough to call it music

export function createSmallPlay({ scene, state, sound, toast, earn, save, pieces }) {
  const S = state.small ??= {}, spots = [];
  // Where each is in the world, and there and back between its own frame and the world's.
  for (const [k, x, z, a = 0, o = {}] of world.PIECES) if (SMALL[k]) {
    const n = spots.filter(p => p.k === k).length, g = pieces[k]?.[n]; if (!g || o.hidden) continue;
    const s = Math.sin(a), c = Math.cos(a); spots.push({ k, x, z, a, y: bare(x, z), g, U: g.userData, out: (u, v) => [x + u * c + v * s, z - u * s + v * c], in: (X, Z) => [(X - x) * c - (Z - z) * s, (X - x) * s + (Z - z) * c] });
  }
  const of = k => spots.find(p => p.k === k), swing = of('bigSwing'), rack = of('kiteRack'), step = of('boatStep'), mill = of('musicMill'), row = of('bellFence');
  let kitNow = null;
  const near = (p, x, z, r, u = 0, v = 0) => { if (!p) return false; const [a, b] = p.in(x, z); return Math.hypot(a - u, b - v) < r; };
  const keys = (aim, kit) => aim.pad ? { x: '✕', b: '△', y: '□', ud: 'Stick', lr: 'Stick', out: 'up and down' } : kit.fingers() ? { x: 'Hop', b: 'Act', y: 'Use', ud: 'Stick', lr: 'Stick', out: 'up and down' } : { x: 'Space', b: 'E', y: 'R', ud: 'W and S', lr: 'A and D', out: 'W and S' };
  const wind = (x, z) => state.wind ? windAt(state.wind, x, z, 1) : [2, 1];
  const once = (key, caps, words) => { if (S[key]) return false; S[key] = 1; earn(caps, words); return true; };

  // ---- the swing ----
  function rideSwing(kit) {
    const { me, meDo } = kit, p = swing, s = swingOn(), h = v => { const [x, z] = p.out(0, v); return bare(x, z) - p.y; };
    let wasGo = true, down = 0, wasY = 0, lean = 0;
    kit.fromHere(); p.U.busy = true;
    const rest = () => { p.U.busy = false; Object.assign(meDo, { sit: false, sitK: undefined, seatY: null, tip: 0, hands: null, air: 0, thud: 0 }); };
    return {
      name: 'swing', stop: rest,
      frame(kit, dt, aim) {
        const go = aim.a || aim.act || aim.jump, off = go && !wasGo, K = keys(aim, kit); wasGo = go;
        if (s.phase === 'down') {                                             // landed: up out of it, and the way out measured
          down += dt; meDo.thud = Math.max(0, 1 - down / 0.45) * clamp(-s.vy / 9, 0.3, 1); camera(kit, dt); if (down < 0.7) return true;
          rest(); return false;
        }
        const was = s.phase, said = swingStep(s, { y: aim.y || 0, go: off && s.th > -0.25 }, dt, h);
        if (off && was === 'on' && s.phase === 'on' && s.t > 0.4 && s.th <= -0.25) { const [x, z] = p.out(0, -0.9); rest(); kit.fromHere(); me.position.set(x, kit.ground(x, z), z); return false; }      // at the back of it: just step down
        lean += ((aim.y || 0) - lean) * Math.min(1, dt * 5);
        if (s.phase === 'on') {
          p.U.swing(s.th); const [x, z] = p.out(0, s.z), sy = p.y + s.y + 0.02;
          me.position.set(x, sy - 0.5, z); me.rotation.y = p.a; Object.assign(meDo, { sit: true, sitK: 1, seatY: 0.5, moving: 0, tipAt: 0.5, tip: -s.th - 0.2 * lean, air: 0, what: null, left: null, hands: [[-SWING.gap, 1.2, 0.01 + 0.05 * lean], [SWING.gap, 1.2, 0.01 + 0.05 * lean]] });
          if (said === 'top' && Math.abs(s.th) > 0.45) sound.creak?.(clamp(Math.abs(s.th)) * 0.7);
          if (wasY <= 0 && s.th > 0 && s.om > 0.5) sound.whoosh?.(); wasY = s.th;
          kit.say(`${K.ud}: forward on the way out, back on the way in · ${K.x} lets go`);
        }
        if (said === 'off') { Object.assign(meDo, { sit: false, sitK: undefined, seatY: null, hands: null, tip: 0 }); p.U.busy = false; sound.whoosh?.(); }
        if (s.phase === 'air') { const [x, z] = p.out(0, s.z); me.position.set(x, p.y + s.y - 0.85, z); const up = 1.15 + 0.35 * Math.min(1, s.t * 4) + 0.03 * Math.sin(s.t * 19); Object.assign(meDo, { air: Math.min(1, s.t * 5), vy: s.vy, tip: 0.12, hands: [[-0.55, up, 0.12], [0.55, up, 0.12]] }); kit.say(''); }
        if (said === 'down') {
          const [x, z] = p.out(0, s.z); me.position.set(x, kit.ground(x, z), z); meDo.air = 0; meDo.tip = 0; meDo.hands = null; sound.footstep?.('grass', true); const far = s.z, best = S.swing ?? 0;
          if (far > best + 0.05) S.swing = +far.toFixed(2);
          const words = `${US.feet(far)} out${best && far > best + 0.05 ? ', your farthest' : best ? `. Your best is ${US.feet(Math.max(best, far))}` : ''}.`;
          if (!(far > FAR && once('leapt', PAY.swing, `${words.slice(0, -1)}, and on your feet.`))) toast(far < 1.5 ? 'More of a sitting down than a leap.' : S.leapt ? words : `${words} The red peg is at ${US.feet(FAR)}.`, 3); save();
        }
        camera(kit, dt); return true;
      },
    };
    // Behind and to the open side, low: the sea comes up over your shoulder as you go out.
    function camera(kit, dt) { const v = s.phase === 'on' ? s.z * 0.45 : s.z * 0.8, [cx, cz] = p.out(2.6, v - 5.6), q = me.position, [ax, az] = p.out(0, v + 2.5); kit.follow(cx, p.y + 2.1 + Math.max(0, s.y - 0.6) * 0.3 + Math.min(0, h(Math.max(0, v))) * 0.5, cz, V((q.x + ax) / 2, q.y + 1.15, (q.z + az) / 2), dt); }
  }

  // ---- kites ----
  let flown = null, idle = 0;                      // { k (kiteStep's), g, hand: the end of the line }
  const windTo = () => state.wind ? Math.atan2(...blowing(state.wind)) : 0.9, U0 = () => clamp(Math.hypot(...wind(rack.x, rack.z)), 4.5, 9);
  const put = (id, k = kiteUp(id)) => { if (flown) scene.remove(flown.g); flown = { k, g: kiteMesh(id), hand: V(), at: V() }; scene.add(flown.g); const U = flown.g.userData; shown(U.kite); shown(U.line, { line: true }); shown(U.tail, { line: () => U.pts.filter((_, i) => i % 2 === 0) }); rack.U.gone(id); return flown; };
  const draw = dt => { const w = windTo(), q = kiteAt(flown.k, w); flown.at.set(flown.hand.x + q[0], flown.hand.y + q[1], flown.hand.z + q[2]); flown.g.userData.frame(flown.hand, flown.at, flown.k.turn, [Math.sin(w), Math.cos(w)], Math.min(dt, 0.05)); };
  const post = () => { const [x, z] = rack.out(rack.U.tieAt[0], rack.U.tieAt[2]); return V(x, rack.y + rack.U.tieAt[1], z); };
  const takeIn = () => { if (!flown) return; scene.remove(flown.g); rack.U.gone(flown.k.id, false); rack.U.tied(false); flown = null; delete S.kite; };
  if (rack && S.kite) { const F = put(S.kite); F.k.L = 46; F.k.el = 0.95; F.hand.copy(post()); rack.U.tied(true); }
  function fly(kit, id) {
    const { me, meDo } = kit, p = rack;
    if (!flown || flown.k.id !== id) { takeIn(); put(id); } else { flown.k.phase = 'up'; flown.k.az = clamp(flown.k.az, -1, 1); }
    p.U.tied(false); delete S.kite;
    const F = flown, k = F.k; let wasX = true, wasB = true, wasR = true, tug = 0, best = S.loops ?? 0;
    const [sx, sz] = p.out(-0.2, 3.4); kit.fromHere(true); me.position.set(sx, kit.ground(sx, sz), sz); me.rotation.y = windTo();      // a few steps clear of the rack
    toast(`${KITES.find(q => q.id === id).say}`, 4); sound.whoosh?.();
    const rest = () => Object.assign(meDo, { hands: null, tip: 0 });
    return {
      name: 'kite', stop() { rest(); if (flown === F) { F.hand.copy(post()); k.L = Math.max(k.L, 30); k.el = Math.max(k.el, 0.6); k.phase = 'up'; S.kite = id; p.U.tied(true); save(); } },         // called away in the middle: it is tied for you
      frame(kit, dt, aim) {
        const K = keys(aim, kit), x = (aim.a || aim.jump) && !aim.act, b = aim.act, r = aim.style || aim.use, w = windTo(); tug = x && !wasX ? 0.35 : Math.max(0, tug - dt);
        const end = b && !wasB ? 'in' : r && !wasR ? 'tie' : null; wasX = x; wasB = b; wasR = r;
        const said = kiteStep(k, { x: aim.x || 0, y: aim.y || 0, tug: tug > 0 }, U0(), dt, 0.6);
        // Turned to face it, both hands on the reel, leaning back against the pull.
        const face = w - k.az * 0.7, turn = Math.atan2(Math.sin(face - me.rotation.y), Math.cos(face - me.rotation.y)); me.rotation.y += turn * Math.min(1, dt * 3);
        const pull = clamp(k.v / 9) + (tug > 0 ? 0.5 : 0), sx = aim.x || 0; Object.assign(meDo, { moving: 0, air: 0, what: null, left: null, tipAt: 0.05, tip: -0.07 - 0.07 * pull, hands: [[-0.1 + sx * 0.16, 1.28 - pull * 0.1, 0.36 - pull * 0.07], [0.12 + sx * 0.16, 1.2 - pull * 0.08 + Math.abs(sx) * 0.07, 0.32 - pull * 0.07]] });
        me.updateMatrixWorld(true); F.hand.copy(me.localToWorld(V(sx * 0.16, 1.27 - pull * 0.09, 0.4))); draw(dt);
        if (said === 'loop') { sound.whoosh?.(); const n = k.row; if (n > best) { best = S.loops = n; save(); } if (n === 3 && once('looped', PAY.loops, 'Three loops on the trot, and the line not tangled.')) ; else if (n > 1) toast(`${n} loops in a row.`, 1.6); }
        if (said === 'out' && !once('line', PAY.line, `All ${US.feet(KITE.most)} of line out. That is as high as it goes.`)) toast('All the line there is.', 2);
        if (said === 'down') { sound.brush?.(); toast('Into the grass. A flick, and up again.', 2); }
        kit.say(`${K.lr} to steer, ${K.out} for line · ${K.x} tugs · ${K.y} ties it to the post · ${K.b} brings it in · ${US.feet(k.L)} out`);
        // The camera low behind you, looking up the line as far as lets you stay in the picture.
        const q = me.position, a = w - k.az * 0.5, sa = Math.sin(a), ca = Math.cos(a), up = Math.atan2(k.L * Math.sin(k.el) - 0.2, k.L * Math.cos(k.el) + 7), e = clamp(up - 0.34, 0.05, 0.47);
        kit.follow(q.x - sa * 7 + ca * 1.3, q.y + 1.3, q.z - ca * 7 - sa * 1.3, V(q.x + sa * 6 + ca * 0.6, q.y + 1.3 + Math.tan(e) * 13, q.z + ca * 6 - sa * 0.6), dt);
        if (!end) return true;
        rest(); if (end === 'in') { takeIn(); toast('Wound in, and back on the rack.', 2.5); save(); } else { F.hand.copy(post()); if (k.phase === 'down' || k.L < 20) { k.L = Math.max(k.L, 20); k.phase = 'up'; k.el = Math.max(k.el, 0.5); } S.kite = id; p.U.tied(true); save(); toast('Made fast. It will be up there till you come back for it.', 4); }
        return false;
      },
    };
  }
  const kiteCard = start => ({ title: 'The kite rack', rows: [...KITES].sort((a, b) => (b.id === S.kite) - (a.id === S.kite)).map(K => ({ label: S.kite === K.id ? `Take the line of ${K.name} again` : `Fly ${K.name}`, note: S.kite === K.id ? 'It is still up' : K.say, go: () => start(kit => fly(kit, K.id)) })).concat(S.kite ? [{ label: 'Wind it in', note: 'Back on the rack with the others', go: () => { takeIn(); save(); toast('Wound in, and back on the rack.', 2.5); } }] : []) });

  // ---- paper boats ----
  let fleet = null, boats = (S.boats ?? []).map(([x, z, a, c, seed]) => ({ x, z, a, c, seed, t: 30, gone: 0 })), kept = 0;
  const wet = (x, z) => world.surfaceAt(x, z) === 'water', waterBy = step && (() => { for (let d = 1; d < 6; d += 0.5) { const [x, z] = step.out(0, d), i = world.waterAt(x, z); if (i >= 0) return i; } return -1; })();
  const frozen = () => waterBy >= 0 && world.iced(waterBy), keep = () => { S.boats = boats.filter(b => !b.sink).map(b => [+b.x.toFixed(1), +b.z.toFixed(1), +b.a.toFixed(2), b.c, +b.seed.toFixed(3)]); };
  function launch(kit) {
    if (frozen()) { toast('Frozen from edge to edge. The box says: SPRING, PROBABLY.', 4); return; }
    const { me } = kit, [x, z] = step.out(0, 0.05); kit.fromHere(true); me.position.set(x, kit.ground(x, z), z); kit.look(step.a, 0);
    kit.reach(() => {
      let d = 0.7; while (d < 6 && !wet(...step.out(0, d))) d += 0.2; const [bx, bz] = step.out((Math.random() - 0.5) * 0.4, d + 0.25), n = S.floated = (S.floated ?? 0) + 1;
      boats.push({ x: bx, z: bz, a: step.a + (Math.random() - 0.5) * 0.7, c: n % 5, seed: Math.random(), t: 0 }); if (boats.filter(b => !b.sink).length > FLEET) boats.find(b => !b.sink).sink = 0.01;
      sound.dip?.(0, 4, 0.35); keep();
      if (!once('sailed', PAY.boat, 'Off it goes, candle and all.')) toast(n === 5 ? 'Five of them out there now. It is getting to be a fleet.' : n === FLEET ? 'Fourteen. That is all the candles there are; the oldest will have to make room.' : ['Off it goes.', 'This one leans a bit. So do most good boats.', 'It has a look at the others, and joins them.'][n % 3], 3); save();
    });
  }
  function sail(dt, dark, eye) {
    if (!step) return; const far = Math.hypot(eye.x - step.x, eye.z - step.z);
    if (!boats.length || far > 420 || frozen()) { if (fleet) fleet.visible = false; return; }
    if (!fleet) scene.add(fleet = boatFleet()); fleet.visible = true;
    const w = wind(step.x, step.z), y = world.WATERS[waterBy].y, t = performance.now() / 1000;
    for (const b of boats) { boatDrift(b, dt, w, wet); if (b.sink) b.sink += dt * 0.12; const s = b.seed * 40; Object.assign(b, { y: y - (b.sink ?? 0) + 0.012 * Math.sin(t * 1.7 + s) + 0.004, pitch: 0.05 * Math.sin(t * 1.3 + s) + (b.sink ?? 0), roll: 0.07 * Math.sin(t * 1.1 + s * 2), yaw: b.a + 0.35 * Math.sin(t * 0.21 + s) + (1 - Math.exp(-(b.t ?? 0) / 30)) * 0.8 * Math.sin(t * 0.07 + s) }); }
    if (boats.some(b => b.sink > 0.4)) boats = boats.filter(b => !(b.sink > 0.4));
    fleet.userData.put(boats, clamp((dark - 0.12) * 1.6), eye); if ((kept += dt) > 20) { kept = 0; keep(); }
  }

  // ---- the music mill ----
  let turns = null, run = 0;                       // { d: which drum, t: seconds into it, n: times round }
  function pull() {
    if (mill.U.frozen) { toast('Stuck fast till the thaw. Somebody has knitted the lever a hat.', 4); return; }
    if (turns) { turns = null; sound.creak?.(0.5); return; }
    const d = (S.drum ?? -1) + 1; S.drum = d % DRUMS.length; turns = { d: S.drum, t: -1.4, n: 0 }; sound.creak?.(0.8);
    S.heard = [...new Set([...(S.heard ?? []), S.drum])]; if (S.heard.length === DRUMS.length && once('drums', PAY.mill, `${DRUMS[S.drum].name}. That is all three drums heard.`)); else toast(`${DRUMS[S.drum].name}.`, 3); save();
  }
  function grind(dt, ear) {
    if (!mill) return; const far = Math.hypot(ear.x - mill.x, ear.z - mill.z); if (mill.U.frozen) turns = null;
    const want = turns ? 1 : 0; if (run !== want) { run = want ? Math.min(1, run + dt / 1.3) : Math.max(0, run - dt / 1.8); mill.U.run(run); }
    if (far < 160) mill.U.turn(dt);
    if (!turns) return;
    const D = DRUMS[turns.d], L = drumLong(D), a = turns.t; turns.t += dt * (0.4 + 0.6 * run);
    if (far < 75) { const vol = 0.11 / (1 + (far / 9) ** 2); for (const [n, loud] of pegs(D, a, turns.t)) sound.ting?.(hz(n), vol * loud, true); }
    if (turns.t >= L + 0.6) { turns.t = -0.4; if (++turns.n >= MILL.times) { turns = null; sound.creak?.(0.4); } }
  }

  // ---- the bells ----
  const riding = row && bellRider(row.U.spots); let clock = 0;
  function pass(dt, at) {
    if (!row) return; clock += dt; const e = riding.pass(at.x, at.z, clock); row.U.tock(dt); if (!e) return;
    e.rung.forEach(i => { const s = row.U.spots[i]; row.U.ring(i); sound.ting?.(hz(s.note + 12), 0.13, false); });
    if (!e.done) return; const { back, even } = e.done, pct = Math.round(even * 100);
    if (back) { if (!once('bellsBack', PAY.bells, 'All of it, backwards. It is nearly another song.')) toast('Backwards again. It grows on you.', 3); }
    else { const first = !S.bells; if (even > (S.bells ?? 0)) S.bells = +even.toFixed(3); if (first) earn(PAY.bells, even >= EVEN ? 'Daisy Bell, all of it, and in time.' : 'Daisy Bell, all of it. Now steadier.'); if (even >= EVEN && !S.inTime) { S.inTime = 1; if (!first) earn(PAY.even, 'Daisy Bell, and in time.'); } else if (!first) toast(even >= EVEN ? `Daisy Bell, in time: ${pct} out of 100.` : `Daisy Bell, more or less: ${pct} out of 100 for keeping time.`, 3.5); }
    save();
  }

  // What there is to do at (x, z): { name, say (what ✕ does), label (on the bike's prompt), and one of play(kit) that starts a game on foot, card, or go }.
  function here(x, z, r = 0) {
    if (near(swing, x, z, 1.9 + r)) return { name: 'The big swing', say: 'has a go on the swing', label: 'have a go on the swing', play: rideSwing };
    if (near(rack, x, z, 2.5 + r, 0.2, 0.3)) return { name: 'The kite rack', say: S.kite ? 'takes the line' : 'flies a kite', label: 'fly a kite', card: kiteCard };
    if (near(step, x, z, 1.7 + r, -0.2, -0.4)) return { name: 'Paper boats', say: 'folds a paper boat', label: 'fold a paper boat', play: launch };
    if (near(mill, x, z, 2.6 + r, 0.2, 0.7)) return { name: 'The music mill', say: turns ? 'drops the gate' : 'pulls the lever', label: turns ? 'drop the gate' : 'pull the lever', go: pull };
    return null;
  }
  return {
    here, spots, S, get kite() { return flown; }, get boats() { return boats; }, get mill() { return turns; },
    // at: where you are, bike or feet. eye: the camera. dark: 0 to 1. busy: a game here has hold of the kite this frame.
    frame(dt, { at, eye, dark, flying = false }) {
      pass(dt, at); grind(dt, at); sail(dt, dark, eye);
      if (flown && !flying && Math.hypot(eye.x - rack.x, eye.z - rack.z) < 900) {        // tied and left: it wanders about up there by itself
        idle += dt; const k = flown.k, L = 46; k.L += (L - k.L) * Math.min(1, dt * 0.3); const el = 0.98 + 0.09 * Math.sin(idle * 0.31), az = 0.3 * Math.sin(idle * 0.17) + 0.08 * Math.sin(idle * 0.6), e = Math.min(1, dt * 0.8);
        k.el += (el - k.el) * e; k.az += (az - k.az) * e; const t = 0.35 * Math.cos(idle * 0.17 + 0.4) + 0.12 * Math.sin(idle * 1.3); k.turn += (t - k.turn) * Math.min(1, dt * 2); draw(dt);
      }
    },
  };
}
