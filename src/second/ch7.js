// Chapter seven of Second Best Day Ever, "Somebody else": he sends the link to one friend, and a few nights later there is somebody by the pond. Then three,
// then nine. Here are the first of them, the night he takes the trash out, the kendama that falls, and the morning he sleeps till ten; the town full of people
// who have gone to dinner is ch7town.js, the players' days ch7days.js, the two small side jobs ch7jobs.js, what they are all made with ch7kit.js and statues.js.
// It is July in there all through, and January at home (docs/second.md, "Seasons and weather"). Nobody says who anybody is.
import * as THREE from 'three';
import { statue, wake, stop, put, pin, cast, says, hop, BONE } from './statues.js';
import { places, mine, goals, rider, trail, parked, rings, lantern, talk, snap, onScreen, smooth, JULY, JANUARY, EVENING } from './ch7kit.js';
import { PLAYERS, MADE, PLAIN, CITY } from './cast.js';
import { solid, B, C, gate as makeGate, controller, squeak, sandwich, createArm, createDama, chickadee, theCat } from './props.js';
import { theirLight } from './theirlight.js';
import { atPlay } from './atplay.js';
import { town } from './ch7town.js';
import { days, picnicSpot } from './ch7days.js';
import { note } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const AT = { pond: 'pond', three: 'square', trash: 'gate', lanterns: 'lanterns', picnic: 'pond', sundown: 'sundown', nextdoor: 'gate', drop: 'kendama', ten: 'pond' };
export const start = (D, step) => { const A = { ...D.P, ...places(D.P) }; return A[AT[step]] ?? A.square; };

const dim = H => { H.lamp.intensity = 1.25; H.hemi.intensity = 1.15; return H.S; };   // his room at night, by one lamp

export function steps(D) {
  const { S, P, lerp, clamp, height, ground, off, sound, input, scene, clock } = D, A = places(P), G = goals(D), plain = w => ({ ...w, kit: PLAIN });
  const beside = (gen, f) => S.par((function* () { for (;;) f(yield); })());

  // ---- The link ----
  function* link() {
    yield* D.home(function* (H) {
      const Q = dim(H), { l, beer } = H.deskThings(), arm = Q.arm({ s: 1 }), plaster = Q.arm({ s: -1, cast: true }), T = talk(l), top = H.top;
      Q.par((function* () { for (;;) { const dt = yield; H.castRest(plaster); if (T.dots) T.dots += dt; if (T.card?.on) T.card.t = Math.min(T.card.to, T.card.t + dt * T.card.fast); if (T.dots || T.card?.on) T.draw({ typing: '' }); } })());
      T.said = [{ text: 'you alive' }, { his: 1, text: 'mostly' }, { text: 'hows the hand' }, { his: 1, text: 'cant feel it. so good' }];
      T.draw({ typing: '' }); arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
      Q.dark = 1; const a = Q.par(Q.shot([[-0.8, 1.34, -0.82], [-0.92, 0.86, -1.66], 44], H.TYPE, 2.4)); yield* Q.fade(0, 1); yield* Q.join(a);
      yield* H.typeLine(l, arm, 'made a thing. its got bikes', {});
      T.said.push({ his: 1, text: 'made a thing. its got bikes', link: 1 }); T.draw({ typing: '' }); H.sound.click();
      const rest = () => arm.set(V(-1.24, top + 0.035, -1.45), V(-1.24, top + 0.05, -1.15), 0.3, 1); rest();
      yield* Q.wait(0.7); for (const at of [0, 0.42]) H.sound.tone({ type: 'triangle', freq: 128, at, len: 0.26, vol: 0.045, noise: 0.25 });   // a phone, on somebody's shelf, through the door
      yield* Q.wait(1.3);
      // Four minutes of somebody else playing it. He watches the number.
      T.card = { t: 0, to: 11, fast: 1, on: true }; H.sound.click(); yield* Q.wait(2.2);
      const see = Q.par(Q.shot(H.TYPE, [[-0.96, 1.16, -1.12], [-0.93, 0.88, -1.78], 40], 3)); yield* Q.wait(3.4);
      yield* Q.fade(1, 0.6); Object.assign(T.card, { t: 190, to: 240, fast: 11 }); const b0 = beer.position.clone(); beer.position.set(-1.27, top, -1.46); yield* Q.wait(0.5); yield* Q.fade(0, 0.6); yield* Q.join(see);
      // The beer goes up while the last of it runs, and stays there.
      const hold = p => arm.grip(V(p.x, p.y + 0.055, p.z), V(p.x - 0.1, p.y, p.z + 0.27), V(0, 1, 0), 0.034, 0.55), b1 = beer.position.clone(); let up = 0;
      Q.par((function* () { for (; !beer.done;) { const dt = yield; up = Math.min(1, up + dt / 1.3); const k = H.ease(up); beer.position.set(lerp(b1.x, -1.17, k), lerp(b1.y, 0.93, k), lerp(b1.z, -1.22, k)); beer.rotation.x = 0.12 * k; hold(beer.position); } })());
      yield* Q.until(() => T.card.t >= 240, 12); T.card.on = false; T.draw({ typing: '' }); yield* Q.wait(1.8);
      T.dots = 0.01; yield* Q.wait(2); T.dots = 0; T.said.push({ text: 'this is sick' }); T.draw({ typing: '' }); H.sound.tone({ type: 'sine', freq: 740, to: 880, len: 0.12, vol: 0.05 });
      yield* Q.wait(2.2); T.dots = 0.01; yield* Q.wait(1.5); T.dots = 0; T.said.push({ text: 'sent it to somebody' }); T.draw({ typing: '' }); H.sound.tone({ type: 'sine', freq: 740, to: 880, len: 0.12, vol: 0.05 });
      yield* Q.wait(2);
      beer.done = true; for (let t = 0; t < 0.9;) { t += yield; const k = 1 - H.ease(t / 0.9); beer.position.set(lerp(b1.x, -1.17, k), lerp(b1.y, 0.93, k), lerp(b1.z, -1.22, k)); hold(beer.position); } beer.position.copy(b1); beer.rotation.set(0, 0, 0); H.sound.tock();
      arm.point(V(-1.0, top + 0.07, -1.55), V(-1.13, top + 0.07, -1.27));
      yield* H.typeLine(l, arm, 'who', {}); T.said.push({ his: 1, text: 'who' }); T.draw({ typing: '' }); rest();
      yield* Q.wait(1.6); T.read = 'Read 11:48 PM'; T.draw({ typing: '' }); yield* Q.shot([[-0.96, 1.16, -1.12], [-0.93, 0.88, -1.78], 40], [[-0.95, 1.2, -1.02], [-0.92, 0.96, -1.85], 44], 3.4);
      // Ten feet behind him, the whole time. The light under it goes out.
      yield* Q.shot([[-0.95, 1.2, -1.02], [-0.92, 0.96, -1.85], 44], [[-0.95, 1.22, -0.95], [0.66, 0.72, 1.95], 42], 1.3); yield* Q.wait(1.7); H.sound.tone({ type: 'triangle', freq: 900, len: 0.03, vol: 0.03 }); H.his({ shoes: 'both' }); yield* Q.wait(1.5);
      yield* Q.fade(1, 1.1);
    }, { night: true, friend: { shoes: 'both', lamp: true } });
  }

  // ---- Somebody by the pond ----
  function* pond() {
    const p = P.pond, way = D.wayTo(p, P.sandwich, 170); S.dark = 1; clock(EVENING); D.host.month(JULY); D.sky('clear', { wind: 2 });
    D.place(way[0][0], way[0][1], D.toward(way[0][0], way[0][1], ...way[4]));
    // There already, a long way off across the grass, with the sun behind them.
    const spot = off(p, 1.7, 2.2), who = plain(PLAYERS.kenlord9000);
    yield* D.free(function* () { const far = D.folk(who, spot.x, spot.z, p.face); far.want.rest = 0; G.main('Watch the sun go down by the pond', p); yield* D.reach(p, 19); far.g.visible = false; }, { hour: EVENING, month: JULY });
    const here = off(p, -4.6, -1.5); D.place(here.x, here.z, p.face - 0.12); D.show('ride'); D.cat.on = 'away';
    const level = off(p, 9).y, ring = rings(S, level), F = D.folk(who, spot.x, spot.z, p.face), bikeAt = off(p, 1.2, 0.75), stood = parked(D, CITY[0], bikeAt.x, bikeAt.z, p.face), R = rider(D, who, { tag: null });
    F.tag('kenlord9000'); F.want.rest = 0; F.see(off(p, 30, 0, 2)); R.g.visible = false;
    beside(0, dt => D.ride(dt, { still: true }));
    const e1 = off(p, -8.2, -2.7, 1.9), a1 = off(p, 3, 0.9, 1.0), e2 = off(p, -7.7, -2.5, 1.8);
    S.wide(true); S.par(S.fade(0, 1.4)); const c = S.par(S.shot([e1, a1, 44], [e2, a1, 40], 9));
    yield* S.wait(3); F.see(V(here.x, here.y + 1.4, here.z)); yield* S.wait(0.9); F.want.face = p.face + Math.PI + 0.3; yield* S.wait(1.7);
    yield* hop(F); yield* S.wait(0.12); yield* hop(F); yield* S.wait(1.4); yield* S.join(c);
    // Closer. Down, and up, and down.
    const h = F.at(), ee = off(p, -2.0, 0.8, 1.4), aa = h.clone().setY(h.y + 1.12); const d = S.par(S.shot([ee, aa, 40], [ee.clone().lerp(aa, 0.08), aa, 38], 5));
    yield* S.wait(0.7); F.want.squat = 1; yield* S.wait(1.1); F.want.squat = 0; yield* S.wait(0.7); F.want.squat = 1; yield* S.wait(0.9); F.want.squat = 0; yield* S.wait(1.2); yield* S.join(d);
    // On the bike, and in.
    const s1 = off(p, 4.4, -7.6, 1.15), s2 = off(p, 5.4, -7.2, 1.0), look = off(p, 2.4, 0.9, 0.7), look2 = off(p, 5.6, 0.7, 0.45);
    const left = off(p, 1.2, 1.3); F.see(null); S.look(s1, look, 42); const g = S.par(S.shot([s1, look, 42], [s2, look2, 42], 8));
    yield* F.walk(left.x, left.z, 1.6); F.want.face = p.face; yield* S.wait(0.25);
    for (let t = 1; t > 0;) { t -= (yield) * 1.7; F.want.off = { x: bikeAt.x, z: bikeAt.z, heading: p.face, t: Math.max(0.001, t) }; }
    F.g.visible = stood.visible = false; R.g.visible = true; const tag = F.label; tag.removeFromParent(); tag.position.y = 1.86; R.g.add(tag);
    const end = off(p, 22, 0.6); R.go([[bikeAt.x, bikeAt.z], [end.x, end.z]], { v: 3.1 }); sound.click();
    let edge = 0; for (let a = 1; a < 12; a += 0.2) if (!edge && D.world.surfaceAt(off(p, a, 0.7).x, off(p, a, 0.7).z) === 'water') edge = a;
    const run = () => (R.x - p.x) * Math.sin(p.face) + (R.z - p.z) * Math.cos(p.face) - edge; let wet = 0, gone = false, lap = 0;
    while (!gone) { const dt = yield, q = run(); if (q > -0.8) { R.lift = -Math.min(3, Math.max(0, q + 0.8) * 0.5); R.nose = -0.16 * clamp(q, 0, 1); R.top = 2.6; }
      if (q > -0.3 && !wet) { wet = 1; sound.splash(); } if (wet && (lap -= dt) < 0) { lap = 0.42; ring(R.x, R.z, 0.8); sound.plop(0.25); } if (R.lift < -2.3) { gone = true; } }
    R.g.visible = false; const x = R.x, z = R.z; ring(x, z, 1.6); sound.plop(0.6); yield* S.wait(0.5); ring(x, z, 1); yield* S.wait(0.8); ring(x + 0.1, z, 0.4); sound.plop(0.1); yield* S.join(g); yield* S.wait(0.6); ring(x, z + 0.1, 0.3); sound.plop(0.08);
    // The two of them, he and the pond.
    yield* S.shot([off(p, -8.2, -3.0, 1.9), off(p, 3, 0.2, 0.9), 40], [off(p, -7.9, -2.9, 1.85), off(p, 3, 0.2, 0.9), 39], 3.4);
    const pic = yield* snap(D); yield* S.fade(1, 0.5); S.wide(false); D.hush();
    yield* D.home(function* (H) {
      const Q = dim(H), { l, beer } = H.deskThings(), arm = Q.arm({ s: 1 }), plaster = Q.arm({ s: -1, cast: true }), top = H.top; yield* onScreen(l, pic);
      const pad = Q.add(controller()); pad.position.set(-0.72, top + 0.022, -1.42); pad.rotation.y = -0.25;
      const hi = V(-1.1, 1.0, -1.2), lo = V(-1.27, top, -1.46), at = k => { beer.position.lerpVectors(hi, lo, k); beer.rotation.x = 0.35 * (1 - k); const q = beer.position; arm.grip(V(q.x, q.y + 0.055, q.z), V(q.x - 0.1, q.y - 0.02, q.z + 0.27), V(0, 1, 0), 0.034, 0.55); }; at(0);
      Q.par((function* () { for (;;) { yield; H.castRest(plaster); } })());
      Q.dark = 1; const see = Q.par(Q.shot([[-0.98, 1.24, -0.93], [-0.98, 0.93, -1.7], 47], [[-0.98, 1.22, -0.97], [-1.0, 0.9, -1.7], 45], 6)); yield* Q.fade(0, 0.6); yield* Q.wait(1.6);
      yield* Q.hold('Put the beer down, very slowly', 3.6, k => at(H.ease(k))); at(1); H.sound.tone({ type: 'sine', freq: 520, to: 480, len: 0.04, vol: 0.04 }); H.sound.tone({ type: 'triangle', freq: 170, len: 0.05, vol: 0.05 });
      yield* Q.wait(2.6); yield* Q.join(see); yield* Q.fade(1, 0.9);
    }, { night: true });
  }

  // ---- Three of them ----
  const LOAF = () => solid([[new THREE.IcosahedronGeometry(0.1, 2).scale(1, 0.62, 1.75), 0xb87a3e, 0, 0.055, 0], ...[-0.08, 0, 0.08].map(z => [B(0.1, 0.012, 0.022), 0xe8c48a, 0, 0.113 - Math.abs(z) * 0.2, z, 0, 0.35, 0])]);
  const BUNCH = () => solid([...Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = 0.018 * Math.sqrt(i); return [new THREE.IcosahedronGeometry(0.026, 1).scale(1, 0.7, 1), [0xf2c84b, 0xe98fb0, 0xf4f1e6, 0x8f7bd0][i % 4], r * 1.7 * Math.sin(a), 0.2 + 0.03 * Math.cos(i), r * 1.7 * Math.cos(a)]; }), ...Array.from({ length: 6 }, (_, i) => [C(0.004, 0.004, 0.24, 4), 0x5c8a3f, 0.02 * Math.sin(i), 0.08, 0.02 * Math.cos(i), 0.12 * Math.cos(i), 0, -0.12 * Math.sin(i)])]);
  function* three() {
    S.dark = 1; clock(EVENING - 0.15); D.host.month(JULY); D.sky('clear', { wind: 2 });
    const p = P.pond, q = A.square, sx = Math.sin(p.face), sc = Math.cos(p.face); D.place(q.x, q.z, D.toward(q.x, q.z, A.mill.x, A.mill.z)); let got = null, rode = [];
    yield* D.free(function* () {
      const patch = off(p, -34, -8), tin = lantern(), step = A.boat; const T = trail(D, { hop: () => { hops++; } }); let hops = 0;
      const pell = D.folk(MADE.pell, A.mill.x, A.mill.z, (A.mill.face ?? 0) + Math.PI, { rest: 0 }), loaf = pin(pell, BONE.handR, LOAF(), [0, -0.09, 0.03], [0, 1.2, 1.4]); pell.want.hands = [[-0.12, 1.12, 0.36], null];
      beside(0, () => { const m = D.me(); pell.see(Math.hypot(m.x - pell.want.x, m.z - pell.want.z) < 14 ? [m.x, m.y + 1.5, m.z] : null); });
      const blooms = Array.from({ length: 9 }, (_, i) => { const g = S.add(BUNCH()), a = i * 2.4, r = 0.45 * Math.sqrt(i), x = patch.x + r * Math.sin(a), z = patch.z + r * Math.cos(a); g.position.set(x, height(x, z) + 0.02, z); g.rotation.y = a; g.scale.setScalar(1.25); return g; });
      S.add(tin.root).position.copy(ground(step.x, step.z, 0)); tin.root.scale.setScalar(1.5); tin.lit(1);
      const take = (what, words, at, then) => D.offer(at, words, () => { if (got) return; got = what; then(); for (const o of offs) o(); }, 5);
      const offs = [
        take('bread', 'ask Pell for a loaf', A.mill, () => S.par((function* () { yield* D.talk(pell, ['Is it for somebody?', 'Nobody’s ever been for somebody.']); pell.do('give', [D.me().x, 0, D.me().z]); yield* S.wait(0.5); loaf.off(); pell.want.hands = null; pell.do('wave'); })())),
        take('lantern', 'borrow the lantern', step, () => { tin.root.visible = false; sound.click(); }),
        take('flowers', 'pick some flowers', patch, () => { for (const b of blooms.slice(0, 5)) b.visible = false; sound.tone({ type: 'triangle', freq: 260, len: 0.08, vol: 0.05, noise: 1 }); })];
      const F = ['kenlord9000', 'hedge', 'quiet_please'].map((k, i) => { const w = PLAYERS[k], o = off(p, 1.4 + 0.5 * (i % 2), 2.6 - i * 1.5), f = D.folk(i ? plain(w) : w, o.x, o.z, p.face); f.tag(w.name); f.want.rest = 0; f.see([p.x + sx * 40, p.y ?? o.y + 1, p.z + sc * 40]); return f; });
      const bikes = F.map((f, i) => { const o = off(p, -1.4, 3.6 - i * 1.5); return { o, g: parked(D, CITY[i], o.x, o.z, p.face + 0.6) }; });
      G.main('Get a loaf from Pell, to bring', A.mill);   // one thing to go for (Finn, 2026-12-26); the flowers and the lantern will do as well, for whoever finds them
      yield* S.until(() => got || Math.hypot(D.me().x - p.x, D.me().z - p.z) < 17);
      if (!got) { G.main('Something. Anything', patch); yield* S.until(() => got); }
      G.main('The pond, same time', p); yield* D.reach(p, 11);
      const you = () => { const m = D.me(); return [m.x, m.y + 1.4, m.z]; };
      for (const f of F) { f.want.face = p.face + Math.PI; } beside(0, () => { for (const f of F) if (!f.busy) f.see(you()); });
      yield* S.wait(0.8); hops = 0; G.main(`Say hello. (${input.word('hop')} is a hop)`, p);
      // They wait for it. If it doesn't come they go first.
      for (let round = 0, t = 0; round < 3;) { const dt = yield; t += dt; if (hops > round || t > 11) { round = Math.max(round + 1, 0); hops = round; t = 0; for (const [i, f] of F.entries()) S.par((function* () { yield* S.wait(0.18 + 0.24 * i); yield* hop(f); if (round === 3) yield* hop(f); })()); yield* S.wait(round === 3 ? 2.2 : 0.9); } }
      for (const f of F) f.want.squat = 1; yield* S.wait(0.6); for (const f of F) f.want.squat = 0; yield* S.wait(0.5); for (const f of F) f.want.squat = 1; yield* S.wait(0.5); for (const f of F) f.want.squat = 0;
      const [ken, hed, qui] = F, what = { bread: 'Give them the bread', lantern: 'Give them the lantern', flowers: 'Give them the flowers' }[got], mid = hed;
      G.main(what, { x: mid.want.x, z: mid.want.z }); yield* D.taken({ x: mid.want.x, z: mid.want.z }, what.toLowerCase(), 6); G.main(null);
      mid.busy = true; mid.do('take', you()); yield* S.wait(0.7);
      const thing = got === 'lantern' ? (() => { const t = lantern(); t.lit(1); t.root.scale.setScalar(1); const g = new THREE.Group(); g.add(t.root); t.root.position.y = -0.39; return g; })() : got === 'bread' ? LOAF() : BUNCH();
      mid.want.hands = [[-0.1, 1.2, 0.36], null]; pin(mid, BONE.handR, thing, got === 'bread' ? [0, -0.09, 0.03] : got === 'flowers' ? [0, -0.02, 0.02] : [0, -0.02, 0], got === 'bread' ? [0, 1.2, 1.4] : got === 'flowers' ? [1.3, 0, 0] : [0, 0, 0]);
      for (const f of [ken, qui]) { f.busy = true; f.see(mid.at().setY(mid.want.y + 1.2)); f.want.face = D.toward(f.want.x, f.want.z, mid.want.x, mid.want.z); }
      for (const [f, w, t] of { bread: [[hed, 'its bread', 1.5], [ken, 'IS IT', 1.2], [hed, 'im holding bread', 1.9], [qui, 'pass it here', 1.6]], lantern: [[hed, 'its warm', 1.6], [qui, 'how is it warm', 1.9], [ken, 'let me hold it', 1.6]], flowers: [[hed, 'these have petals', 1.9], [qui, 'who did the petals', 2], [ken, 'let me hold it', 1.6]] }[got]) { says(f, w, t + 0.8); yield* S.wait(t); }
      ken.do('cheer'); yield* S.wait(0.9);
      // On their bikes, behind you, wherever you go.
      const riders = F.map((f, i) => { const w = PLAYERS[['kenlord9000', 'hedge', 'quiet_please'][i]], R = rider(D, i ? plain(w) : w, { parts: CITY[i] }); R.g.visible = false; R.set(bikes[i].o.x, bikes[i].o.z, p.face + 0.6); return R; }); rode = riders;
      for (const f of F) f.busy = true; yield* S.join(...F.map((f, i) => S.par(f.walk(bikes[i].o.x, bikes[i].o.z, 2.2))));
      F.forEach((f, i) => { f.g.visible = bikes[i].g.visible = false; riders[i].g.visible = true; });
      says(riders[0], 'where are we going', 2.6); G.main('Show them around. The lake is that way', A.dock);
      T.at.length = 0; { const m = D.me(); for (const o of [bikes[2].o, bikes[1].o, bikes[0].o]) T.at.push([o.x, o.z]); T.at.push([m.x, m.z]); } T.at.splice(0, T.at.length, ...D.spread(T.at, 0.8));
      riders.forEach((r, i) => r.follow(T, 4.5 + i * 3.2));
      let talked = 0; const lines = [[1, 'theres hills'], [0, 'jump again'], [2, 'i heard a robin'], [1, 'who mows all this'], [0, 'race you'], [2, 'no']]; beside(0, dt => { if ((talked += dt) > 7 && lines.length) { talked = 0; const [i, w] = lines.shift(); says(riders[i], w, 2.8); } });
      yield* D.reach(A.dock, 12); for (const r of riders) r.trail = null; yield* S.wait(0.6);
    }, { hour: EVENING - 0.15, month: JULY });
    // By the lake, in a row, as you do. Then one of them isn't moving. The three who rode behind him are these three.
    for (const r of rode) r.g.visible = false;
    clock(EVENING + 0.12); const d = { ...A.dock, face: A.dock.face ?? 0 }; const L = ['hedge', null, 'kenlord9000', 'quiet_please'].map((k, i) => { const o = off(d, 0.4 + 0.25 * (i % 2), 1.9 - i * 1.25), w = k ? (i === 2 ? PLAYERS[k] : plain(PLAYERS[k])) : { ...mine(D), name: null }, f = D.folk(w, o.x, o.z, d.face); if (k) f.tag(k); f.want.rest = k ? [3, 0, 1, 2][i] : 0; f.see(off(d, 40, 0, 3)); return f; }), [hed, me, ken, qui] = L; b0(D, off(d, -3, 4)); cast0(me);
    S.wide(true); S.par(S.fade(0, 1)); const back = S.par(S.shot([off(d, -6.6, 1.0, 1.7), off(d, 6, -0.4, 1.2), 46], [off(d, -5.6, 0.6, 1.65), off(d, 6, -0.3, 1.2), 44], 7)); yield* S.wait(3.4);
    ken.do('cheer'); yield* S.wait(0.5); says(ken, 'ok one more ti', 9); yield* S.wait(0.22); stop(ken); yield* S.join(back);
    const e = off(d, 2.9, 1.9, 1.45), a = off(d, 0.4, -0.5, 1.25); S.look(e, a, 46); yield* S.wait(1.2); hed.see(ken.at().setY(ken.want.y + 1.4)); me.see(ken.at().setY(ken.want.y + 1.4)); yield* S.wait(0.6); qui.see(ken.at().setY(ken.want.y + 1.4)); yield* S.wait(1.3);
    says(hed, 'you broke him', 2.4); yield* S.wait(2.3); qui.want.face += 0.7; says(qui, 'dinner brb', 8); yield* S.wait(0.7); stop(qui); yield* S.wait(1.5); hed.see(qui.at().setY(qui.want.y + 1.4)); yield* S.wait(1.1); hed.see(me.at().setY(me.want.y + 1.5)); yield* S.wait(0.7); hed.want.squat = 0.4; hed.do('wave'); yield* S.wait(0.6); hed.want.squat = 0; stop(hed); yield* S.wait(1.6);
    me.see(null); me.want.look = undefined; const w = off(d, -9, -3.4, 2.2); const o = S.par(S.shot([w, off(d, 2, -0.2, 1.1), 44], [off(d, -10.5, -3.8, 2.6), off(d, 2, -0.2, 1.3), 44], 8));
    // Somebody comes along the shore with a lantern and a book.
    const ida = D.folk(MADE.ida, off(d, -2.2, -9).x, off(d, -2.2, -9).z, d.face, { rest: 0 }), tin = lantern(); tin.lit(1); tin.root.position.y = -0.39; const hang = new THREE.Group(); hang.add(tin.root); pin(ida, BONE.handL, hang, [0, -0.03, 0]); ida.want.hands = [null, [0.24, 1.0, 0.22]];
    const by = off(d, -0.9, -3.1); yield* ida.walk(by.x, by.z, 1.25); ida.want.face = D.toward(by.x, by.z, qui.want.x, qui.want.z); ida.see(qui.at().setY(qui.want.y + 1.5)); me.see(ida.at().setY(ida.want.y + 1.4)); yield* S.join(o);
    S.look(off(d, 2.6, -2.9, 1.4), off(d, -0.4, -1.9, 1.3), 46); yield* S.wait(0.8); yield* S.line('Are they all right?', 2.2); me.do('shrug'); yield* S.wait(1.9); ida.see(ken.at().setY(ken.want.y + 1.4)); yield* S.line('I’ll write them down.', 2.4); yield* S.wait(0.8);
    note('ida', 'has the first three in her book'); yield* S.fade(1, 1.2); S.wide(false);
  }
  const b0 = (D, q) => { D.place(q.x, q.z, 0); D.show('none'); }, cast0 = () => {};

  // ---- Trash night ----
  function* square() {
    const q = A.square, out = {}, me = off(q, -2.2, -4.4); D.host.month(JULY); D.show('none'); D.place(q.x + 9, q.z, 0);
    const him = statue(D, { ...mine(D), name: null }, me.x, me.z, q.face + 2.7, { pose: 'laugh', tag: null }), m = him.at(), kid = statue(D, PLAYERS.kenlord9000, m.x - 0.7, m.z - 1.7, 0.4, { pose: 'wave' });
    for (const [k, h, sky, wind] of [['sunset', 19.2, 'clear', 2], ['night', 20.8, 'clear', 0], ['rain', 20.05, 'rain', 4]]) { clock(h); D.sky(sky, { wind }); D.place(q.x + 9, q.z, 0); S.look([m.x + 4.6, m.y + 1.75, m.z + 0.5], [m.x - 6, m.y + 1.35, m.z - 1.3], 46); yield* S.wait(0.5); out[k] = yield* D.picture([m.x + 4.2, m.y + 1.6, m.z + 0.3], [m.x - 6, m.y + 1.3, m.z - 1.6], 46); }
    him.leave(); kid.leave(); return out;
  }
  function* trash() {
    // What his friend has to say about it.
    S.dark = 1;
    // What is on everybody's screen tonight: the square, somebody running at the sun, and him, who has stopped. The same place in the evening, at night and in the rain.
    const shots = yield* square(), H0 = shots.sunset;
    yield* D.home(function* (H) {
      const Q = dim(H), { l } = H.deskThings(), plaster = Q.arm({ s: -1, cast: true }); l.screen.draw({ picture: H0 }); Q.par((function* () { for (;;) { yield; H.castRest(plaster); } })()); Q.dark = 1;
      const on = [[-0.9, 1.16, -0.98], [-0.93, 0.88, -1.8], 44]; const a = Q.par((function* () { yield* Q.shot(on, [[-0.9, 1.15, -1.02], [-0.92, 0.89, -1.8], 42], 2.6); yield* Q.shot([[-0.9, 1.15, -1.02], [-0.92, 0.89, -1.8], 42], [[-0.12, 1.36, -1.22], [-0.05, 1.33, -1.98], 34], 3); })()); yield* Q.fade(0, 0.8); yield* Q.join(a); yield* Q.wait(1.1); yield* Q.line('It’s Thursday.', 1.7); yield* Q.wait(0.5); yield* Q.fade(1, 0.8);
    }, { night: true, windows: 0xf0a050, friend: { shoes: 'in', note: 'trash\nis\nthursday' } });
    const g = P.gate, out = g.face; S.dark = 1; clock(20.2); D.host.month(JANUARY); D.sky('snow', { wind: 1 }); D.place(g.x + 14, g.z - 7, 0); D.show('none');
    // Everybody up and down the street is in there, and in there the sun is going down.
    const theirs = theirLight(D, { hour: 18.2, hours: 0.034, month: JULY });
    const rooms = atPlay(D, theirs, shots, { near: g }), across = rooms.at(11, 'f2');
    const leaf = makeGate(); S.add(leaf.root).position.set(g.x, height(g.x, g.z), g.z); leaf.root.rotation.y = out;
    const him = D.folk({ kit: { ...D.HIS.kit, over: 'chore-coat', head: 'beanie', bottoms: 'jeans-rolled', shoes: 'boots', socks: 'crew-white' }, look: D.HIS.look }, off(g, -6).x, off(g, -6).z, out, { rest: 0 }); cast(him);
    const sack = pin(him, BONE.handL, solid([[new THREE.IcosahedronGeometry(0.2, 2).scale(1, 1.25, 0.9), 0x23252a, 0, -0.36, 0], [new THREE.IcosahedronGeometry(0.13, 1), 0x1c1e22, 0.1, -0.3, 0.07], [new THREE.IcosahedronGeometry(0.12, 1), 0x2a2d33, -0.09, -0.42, 0.06], [new THREE.ConeGeometry(0.075, 0.17, 7), 0x23252a, 0, -0.08, 0]])); him.want.hands = [null, [0.24, 0.86, 0.1]];
    const bin = solid([[C(0.27, 0.23, 0.72, 12), 0x5f6b66, 0, 0.36, 0], ...[0.18, 0.36, 0.54].map(y => [C(0.262 + y * 0.018, 0.262 + y * 0.014, 0.02, 12), 0x4e5955, 0, y, 0])]), lid = solid([[C(0.27, 0.29, 0.06, 12), 0x5f6b66, 0, 0, 0], [new THREE.TorusGeometry(0.05, 0.011, 5, 10, Math.PI), 0x3d4643, 0, 0.03, 0], [new THREE.IcosahedronGeometry(0.26, 2).scale(1, 0.24, 1), 0xf6f9fd, 0, 0.035, 0]]), bx = off(g, 2.2, -1.5); S.add(bin).position.copy(bx); S.add(lid).position.copy(bx).y += 0.75;
    // The gate, as it always has: wide, and back by itself, saying so.
    let k = 0, want = 0, sq = 0; beside(0, dt => { const was = k; k += clamp(want - k, -dt * 0.9, dt * 1.6); leaf.open(-k); if (Math.abs(k - was) > dt * 0.3 && (sq -= dt) < 0) { sq = 0.44; squeak(sound, (want > k ? 0.9 : 0.78) + 0.3 * k, 0.045); } });
    const porch = new THREE.PointLight(0xffd2a0, 16, 17, 1.5), over = new THREE.PointLight(0xffb050, 18, 34, 1.3); S.add(porch).position.copy(off(g, -3.2, 1.2, 3.2)); S.add(over).position.copy(off(g, 15, 1, 2.6)); theirs.lights.push(over);   // his own porch, and what comes over the road from everybody else's
    const e0 = off(g, 5.4, 3.4, 1.3), a0 = off(g, 0, -0.1, 0.95), e1 = off(g, 6.1, 3.0, 1.35), a1 = off(g, 1.1, -0.6, 0.95);
    S.wide(true); yield* S.until(() => false, 4); S.par(S.fade(0, 1.4)); S.par(S.shot([e0, a0, 38], [e1, a1, 38], 9));
    const go = function* (a, l, v = 1.15) { const q = off(g, a, l); yield* him.walk(q.x, q.z, v); };
    yield* go(-1.1, 0); him.want.hands = [[-0.12, 0.95, 0.42], [0.24, 0.86, 0.1]]; yield* S.press('Open the gate'); want = 1; yield* S.wait(0.35); him.want.hands = [null, [0.24, 0.86, 0.1]]; yield* go(1.5, -0.1); want = 0; yield* go(2.1, -0.75, 1); him.want.face = D.toward(him.want.x, him.want.z, bx.x, bx.z); yield* S.press('Put it in');
    // The lid off with the good hand, the bag in, the lid on.
    him.want.hands = [[-0.28, 1.0, 0.36], [0.24, 0.86, 0.1]]; for (let t = 0; t < 0.6;) { t += yield; lid.position.set(bx.x + 0.32 * smooth(t / 0.6), bx.y + 0.75 + 0.35 * smooth(t / 0.6), bx.z + 0.1); lid.rotation.z = -0.7 * smooth(t / 0.6); } sound.tone({ type: 'triangle', freq: 640, to: 520, len: 0.12, vol: 0.03 });
    him.want.hands = [[-0.28, 1.0, 0.36], [0.02, 1.25, 0.5]]; yield* S.wait(0.7); sack.off(); sound.tone({ type: 'triangle', freq: 110, len: 0.16, vol: 0.09, noise: 1 }); him.want.hands = [[-0.1, 0.98, 0.4], null]; for (let t = 0; t < 0.5;) { t += yield; const q = 1 - smooth(t / 0.5); lid.position.set(bx.x + 0.32 * q, bx.y + 0.75 + 0.35 * q, bx.z + 0.1 * q); lid.rotation.z = -0.7 * q; } sound.tone({ type: 'triangle', freq: 420, to: 360, len: 0.2, vol: 0.06 }); him.want.hands = null; yield* S.wait(0.6);
    // He looks up at it coming down. Behind him, all the way up the street and all the way back.
    him.want.face = out + 0.25; him.want.look = [him.want.x + Math.sin(out) * 3, him.want.y + 5.6, him.want.z + Math.cos(out) * 3]; him.want.rest = 3;
    const u = him.at(), se = off(g, 0.3, 2.4, 1.35), hi = off(g, 6.6, -12, 4.3), sa = u.clone().setY(u.y + 1.45), ha = off(g, 9, 60, 0.5);
    S.look(se, sa, 40); yield* S.shot([se, sa, 40], [se.clone().lerp(sa, 0.12), sa, 38], 3.6);
    // Then over the road, at who is in there.
    if (across) {
      const w = across.p, to = (d, l, y) => V(w.x + across.n.x * d + across.n.z * l, w.y + y, w.z + across.n.z * d - across.n.x * l); him.want.look = [w.x, w.y, w.z]; him.want.face = D.toward(him.want.x, him.want.z, w.x, w.z);
      yield* S.shot([to(19.2, 1.5, 0.55), to(0, 0.2, 0.05), 24], [to(18.4, 1.3, 0.5), to(0, 0.2, 0.05), 22], 3.2); const close = S.par(S.shot([to(3.4, 0.9, 0.12), to(0, 0.02, 0), 34], [to(2.3, 0.55, 0.06), to(0, 0.02, 0), 34], 6.5)); yield* S.wait(2.6); yield* S.line('They’re all in there.', 2.4); yield* S.join(close);
    }
    him.want.look = undefined;
    const rise = S.par(S.shot([off(g, 7.4, -6.5, 2.1), off(g, 5, 20, 1.5), 46], [hi, ha, 46], 9.5)); yield* S.wait(1.6);
    S.par((function* () { yield* go(1.2, 0); want = 1; yield* go(-1.4, 0); want = 0; yield* go(-7, 0); })()); theirs.hours = 0.125; yield* S.join(rise); theirs.hours = 0.01; yield* S.wait(1.6); theirs.sky = 'rain'; yield* S.wait(1.3); theirs.flash(); yield* S.wait(1.5);
    if (across) { const w = across.p, n = across.n, to = (d, l, y) => V(w.x + n.x * d + n.z * l, w.y + y, w.z + n.z * d - n.x * l); const see = S.par(S.shot([to(2.6, -0.5, 0.08), to(0, 0, 0), 34], [to(2.3, -0.3, 0.05), to(0, 0, 0), 34], 6)); yield* S.wait(1.2); theirs.flash(); yield* S.wait(1); yield* S.line('It’s raining in there.', 2.2); theirs.flash(); yield* S.join(see); } else { theirs.flash(); yield* S.wait(1.6); }
    yield* S.fade(1, 1.6); S.wide(false); D.sky();
  }

  // ---- Showing off for nobody ----
  function* drop() {
    const p = P.kendama, f = p.face, at = ground(p.x, p.z); S.dark = 1; clock(19.85); D.host.month(JULY); D.sky('clear', { wind: 0 }); D.park(p, 2.6, 2.7, 1.1);
    const arm = createArm(scene, { s: -1, bare: true }); S.add(arm.root); const E = D.eyes({ ...p, pitch: -0.25 });
    // Something has been put in his hand while he was away.
    const lunch = sandwich(), h2 = lunch.halves[0]; const bite = new THREE.Group(); h2.position.set(0, 0, 0); h2.rotation.set(0, 0, 0); bite.add(h2); S.add(bite); let up = 0;
    const eat = dt => { const q = E.p(lerp(0.13, 0.03, up), lerp(-0.2, -0.1, up), lerp(0.42, 0.24, up)); bite.position.copy(q); bite.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(E.r, E.u, E.f.clone().negate())); bite.rotateX(0.6); bite.rotateY(0.6); arm.grip(q.clone().addScaledVector(E.r, 0.015).addScaledVector(E.u, -0.02), E.p(0.4, -0.5, 0.12), E.f.clone().addScaledVector(E.r, -0.5).normalize(), 0.024, 0.5); E.see(); };
    let on = 1; S.par((function* () { for (; on;) eat(yield); })()); S.par(S.fade(0, 1.2)); yield* S.wait(1.8); yield* S.press('Eat it');
    const chew = () => { sound.tone({ type: 'triangle', freq: 320, len: 0.07, vol: 0.07, noise: 1 }); sound.tone({ type: 'triangle', freq: 240, at: 0.16, len: 0.06, vol: 0.05, noise: 1 }); };
    for (let i = 0; i < 2; i++) { for (let t = 0; t < 0.4;) { t += yield; up = smooth(t / 0.4); } chew(); h2.scale.setScalar(i ? 0.01 : 0.62); for (let t = 0; t < 0.45;) { t += yield; up = 1 - smooth(t / 0.45); } yield* S.wait(0.25); } on = 0; bite.visible = false; arm.hide(); yield* S.wait(0.3);
    const dama = createDama(scene, { sound, arm }); S.later(() => dama.drop()); D.buttons('kendama'); D.host.near(true);
    let lands = 0, t = 0, thrown = 0; const none = { x: 0, y: 0 }, play = (dt, i) => { t += dt; for (const e of dama.step(dt, i, at, f)) { if (e.type === 'land') { lands++; input.rumble(0.2, 0.5, 60); } if (e.type === 'miss') thrown++; } dama.view(S, at, 60); };
    S.hint(S.btn('go', 'Nobody’s looking')); while (lands + thrown < 5 && t < 25) { play(yield, input.dama()); if (lands + thrown) S.hint(); }
    S.hint(S.btn('go', 'Bigger')); let toss = false; for (let w = 0; !toss;) { const dt = yield; w += dt; const i = input.dama(); play(dt, i); toss = dama.k.phase === 'fly' && w > 0.4; }
    // It goes up, and the ken goes out of his hand after it.
    S.hint(); D.buttons(null); for (let q = 0; q < 0.34;) { const dt = yield; q += dt; play(dt, none); }
    const K = dama.K, m = dama.m, a = [m.ken, m.tama].map((o, i) => ({ o, p: o.position.clone(), v: V(0, i ? 1.6 : 0.5, 0).addScaledVector(E.f.clone().setY(0).normalize(), 0.7 + 0.3 * i), w: i ? 6 : -7 })); let q = 0, fell = false; const look = [S.camera.position.clone(), D.V(0, 0, 0).copy(a[0].p)]; const rope = dama.S;
    const tie = V(0, 0, 0); while (!fell) { const dt = yield; q += dt; for (const o of a) { o.v.y -= 9.81 * dt; o.p.addScaledVector(o.v, dt); o.o.position.copy(o.p); o.o.rotateX(o.w * dt); } const gap = a[1].p.clone().sub(a[0].p), L = gap.length(); if (L > 0.4) { gap.multiplyScalar((L - 0.4) / L / 2); a[0].p.add(gap); a[1].p.sub(gap); } if (m.string) m.string.visible = false; const e = Math.min(1, q * 2.4); arm.set(E.p(lerp(0.14, 0.2, e), lerp(-0.28, -0.24, e), 0.42), E.p(0.42, -0.55, 0.12), 0.05, 0.3); look[1].lerp(a[0].p, Math.min(1, dt * 9)); S.look(look[0], look[1], 60); fell = a[0].p.y < at.y + 0.05; }
    // The floor it lands on is not that one.
    const pic = yield* snap(D); S.dark = 1; D.hush();
    yield* D.home(function* (Hh) { yield* falls(Hh, pic); }, { night: true });
  }
  function* falls(H, pic) {
    const Q = dim(H), { l } = H.deskThings(), arm = Q.arm({ s: 1 }), plaster = Q.arm({ s: -1, cast: true }), cat = theCat(), ken = H.hung, hook = H.hook, K0 = ken.ken.position.clone(), M0 = ken.tama.position.clone(), KQ = ken.ken.quaternion.clone(); Q.add(cat.root); cat.at(0.62, 0.012, 0.62, -2.3); arm.hide(); Q.dark = 1; yield* onScreen(l, pic); H.hemi.intensity = 2.6;
    Q.later(() => { ken.ken.position.copy(K0); ken.tama.position.copy(M0); ken.ken.quaternion.copy(KQ); });
    // On the boards, rolling, the string after it.
    const fl = 0.03 - hook.y, at = (g, x, y, z) => g.position.set(x - hook.x, y - hook.y, z - hook.z); let x = -0.25, v = 0.62, roll = 0, tx = 0.05, tv = 0.95, t = 0, hold = null, rests = true; ken.g.children.forEach(o => { if (o !== ken.ken && o !== ken.tama) o.visible = false; });
    const cord = solid([[C(0.0014, 0.0014, 1, 4), 0xeeeae0]]); Q.add(cord); const lay = (a, b) => { const d = b.clone().sub(a); cord.position.copy(a).add(b).multiplyScalar(0.5); cord.scale.y = Math.max(0.01, d.length()); cord.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    const move = dt => { t += dt; if (!hold) { v *= Math.exp(-dt * 0.75); tv *= Math.exp(-dt * 0.6); x += v * dt; tx = Math.min(tx + tv * dt, x + 0.4); roll += v * dt / 0.022; at(ken.ken, x, 0.022, -0.55 + 0.1 * Math.sin(x * 2)); ken.ken.rotation.set(0, 0.5 + 0.25 * x, 0); ken.ken.rotateX(Math.PI / 2); ken.ken.rotateY(roll); at(ken.tama, tx + 0.06, 0.031, -0.32 - 0.12 * tx); ken.tama.rotation.set(0, 0, -tx / 0.03); lay(V(x, 0.02, -0.52), V(tx + 0.06, 0.02, -0.32 - 0.12 * tx)); if (Math.abs(v) > 0.05 && (move.n = (move.n ?? 0) - dt) < 0) { move.n = 0.09 + 0.1 / Math.max(0.2, v); H.sound.tone({ type: 'triangle', freq: 210 + 60 * Math.random(), len: 0.03, vol: 0.02 * v, noise: 1 }); } } cat.step(dt, 0, t); if (rests) H.castRest(plaster); };
    Q.par((function* () { for (;;) move(yield); })()); move(0.001);
    H.sound.clack(1); H.sound.tone({ type: 'triangle', freq: 180, len: 0.09, vol: 0.1, noise: 1 }); cat.q.headYaw = 0.9; cat.q.headDown = 0.3;
    // From the desk, round to it.
    const eye = V(-0.8, 1.14, -0.95); Q.dark = 0; Q.look(eye, [-0.93, 0.9, -1.8], 46); yield* Q.wait(0.4);
    Q.par((function* () { for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / 0.35); plaster.root.position.y = -0.7 * q * q; } rests = false; plaster.hide(); })()); yield* Q.wait(0.15);   // it comes down off the desk as he turns; left resting there it would pull his head down after it when he stands
    yield* Q.shot([eye, [-0.93, 0.9, -1.8], 46], [[-0.75, 1.16, -0.85], [0.35, 0.05, -0.45], 46], 0.9); yield* Q.wait(2.1);
    yield* Q.shot([[-0.75, 1.16, -0.85], [0.35, 0.05, -0.45], 46], [[-0.75, 1.16, -0.85], [0.13, 1.42, -1.95], 46], 0.8); yield* Q.wait(1.5);
    cat.q.headYaw = 0; cat.q.headDown = 0; yield* Q.shot([[-0.75, 1.16, -0.85], [0.13, 1.42, -1.95], 46], [[-0.75, 1.16, -0.85], [0.62, 0.22, 0.6], 40], 0.8); yield* Q.wait(1.5);
    for (let q = 0; q < 0.5;) { q += yield; cat.q.headYaw = 0.95 * H.ease(q / 0.5); cat.q.headDown = 0.35 * H.ease(q / 0.5); } yield* Q.wait(1.7);
    yield* Q.press('Hang it back up'); yield* Q.fade(1, 0.35); hold = 1; cord.visible = false; ken.g.children.forEach(o => { if (o !== ken.string) o.visible = true; });
    ken.ken.quaternion.copy(KQ); cat.q.headYaw = 0.5; cat.q.headDown = 0; let k = 0; const place = () => { const d = 1 - H.ease(k), o = V(-0.05 * d, -0.1 * d + 0.03 * Math.sin(Math.PI * k), 0.34 * d); ken.ken.position.copy(K0).add(o); ken.tama.position.copy(M0).add(o); ken.g.children.forEach(c => { if (c.isGroup && c !== ken.ken && c !== ken.tama) c.position.copy(o); }); const g = V(hook.x + K0.x + o.x, hook.y + K0.y + o.y - 0.02, hook.z + K0.z + o.z); arm.grip(g, V(g.x - 0.2, g.y - 0.2, g.z + 0.3), V(0, 1, 0), 0.013, 0.75); }; place();
    const s = Q.par(Q.shot([[-0.35, 1.56, -0.85], [0.12, 1.36, -1.95], 42], [[-0.33, 1.56, -0.9], [0.12, 1.36, -1.95], 40], 4.5)); yield* Q.fade(0, 0.35);
    for (; k < 1;) { k = Math.min(1, k + (yield) / 1.5); place(); } H.sound.tock(); yield* Q.wait(0.4); for (let q = 0; q < 0.7;) { q += yield; const g = V(hook.x - 0.05 - 0.1 * q, hook.y - 0.14 - 1.1 * q, hook.z + 0.12 + 0.2 * q); arm.set(g, V(g.x - 0.1, g.y - 0.4, g.z + 0.14), 0.3, 0.5); }   // down out of the picture, not back past his own eyes arm.hide(); yield* Q.join(s); yield* Q.wait(0.6); yield* Q.fade(1, 1.1);
    note('kendama', 'fell in the game, and off the hook');
  }

  // ---- Ten o'clock ----
  function* ten() {
    yield* D.home(function* (H) {
      const Q = H.S, cat = theCat(); let t = 0; Q.add(cat.root); cat.at(-1.55, 0.53, 1.02, -2.6); cat.q.lie = 1; cat.q.sit = 0; H.light([0.35, 0.75, -0.7], [-0.5, 0.5, 0.3], 4.2, 2.6); H.hemi.intensity = 2; H.lamp.intensity = 0; const { l } = H.deskThings();
      const x = l.screen.ctx, W = l.screen.canvas.width; x.fillStyle = '#10141c'; x.fillRect(0, 0, W, 672); x.fillStyle = '#f7f1e3'; x.font = '600 190px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('10:02', W / 2, 390); x.textAlign = 'left'; l.screen.texture.needsUpdate = true;
      Q.par((function* () { for (;;) { const dt = yield; t += dt; cat.step(dt, 0, t); cat.root.position.y = 0.53 + 0.004 * Math.sin(t * 1.3); } })());
      const bed = [-1.86, 0.8, 1.5]; Q.dark = 1; Q.look(bed, [-1.0, 1.4, -2], 56); yield* Q.wait(1); yield* Q.press('Sleep in'); yield* Q.wait(2.6); yield* Q.press('Wake up'); const a = Q.par(Q.shot([bed, [-1.1, 1.3, -2], 56], [[-1.82, 0.9, 1.42], [-1.0, 1.32, -2], 50], 6)); yield* Q.fade(0.5, 1); yield* Q.fade(1, 0.5); yield* Q.wait(0.4); yield* Q.fade(0, 1.6); yield* Q.join(a);
      yield* Q.shot([[-1.82, 0.9, 1.42], [-1.0, 1.32, -2], 50], [[-1.82, 0.92, 1.38], [-0.95, 0.9, -1.7], 26], 2.6); yield* Q.wait(1.6);
      // The sill, with snow on it. The cat has been looking at it for a while.
      cat.q.headYaw = -0.3; yield* Q.shot([[-1.82, 0.92, 1.38], [-0.95, 0.9, -1.7], 26], [[-1.8, 0.95, 1.35], [-0.72, 1.06, -2.1], 24], 1.8); yield* Q.wait(2.4); yield* Q.line('Ten.', 1.6); yield* Q.wait(1); yield* Q.fade(1, 1.2);
    }, { season: 'winter', night: false });
    // In there it is ten in the morning too.
    const p = picnicSpot(D), st = D.state; if (st.kit?.head === 'traffic-cone') st.kit = { ...st.kit, head: D.hat ?? 'none' };
    S.dark = 1; clock(10.05); D.host.month(JULY); D.sky('clear', { wind: 0 }); const way = D.wayTo(p, P.sandwich, 120); D.place(way[0][0], way[0][1], D.toward(way[0][0], way[0][1], ...way[4]));
    const dee = chickadee(), n = off(p, 2.5, 5.2), gy = height(n.x, n.z), post = S.add(solid([[C(0.05, 0.06, 1.35, 7), 0x7a6248, 0, 0.6, 0], [B(0.34, 0.03, 0.24), 0x8a6a48, 0, 1.28, 0]])); post.position.set(n.x, gy, n.z); S.add(dee.root).position.set(n.x, gy + 1.296, n.z); let bt = 0, song = 1, near = null;
    const sing = dt => { bt += dt; song -= dt; const c = S.camera.position, d = dee.root.position.distanceTo(c); if (song < 0 && d < 90) { song = 4.6; sound.song('chickadee', 0, Math.min(d * 0.45, 24)); } dee.root.rotation.y = p.face + 2.4 + 0.7 * Math.sin(Math.floor(bt * 0.6) * 2.1); dee.pose({ t: bt, turn: 0.8 * Math.sin(Math.floor(bt * 1.4) * 2.3), tail: 0.2 * Math.max(0, Math.sin(bt * 5)), hop: bt % 5 < 0.25 ? (bt % 5) * 4 : 0 }); };
    beside(0, sing); const w = off(p, 1.0, 1.7), Qp = D.folk(PLAYERS.quiet_please, w.x, w.z, D.toward(w.x, w.z, n.x, n.z), { rest: 0 }); Qp.tag('quiet_please'); const book = solid([[B(0.17, 0.012, 0.23), 0x3f6b5c, 0, 0, 0], [B(0.155, 0.008, 0.215), 0xf4efe2, 0, 0.009, 0], [C(0.004, 0.004, 0.15, 6).rotateX(Math.PI / 2), 0xe3b23c, 0.1, 0.012, 0]]); pin(Qp, BONE.handL, book, [0, -0.02, 0.09], [0.5, 0, 0]); Qp.want.hands = [null, [0.1, 1.12, 0.32]]; Qp.see(dee.root.position);
    yield* D.free(function* () { G.main('Go down to the pond', p); yield* D.reach(p, 9); }, { hour: 10.05, month: JULY });
    const h = off(p, -2.4, 0.2); D.place(h.x, h.z, p.face + 0.35); D.show('ride'); beside(0, dt => D.ride(dt, { still: true }));
    S.wide(true); S.par(S.fade(0, 1)); song = 1.4; Qp.want.face = D.toward(w.x, w.z, n.x, n.z); yield* S.shot([off(p, -5.2, -0.5, 1.8), off(p, 2.2, 3.1, 1.1), 44], [off(p, -4.8, -0.3, 1.75), off(p, 2.2, 3.1, 1.1), 41], 4.4);
    const b = dee.root.position; S.look(V(w.x, w.y + 1.5, w.z).lerp(b, 0.42).add(V(0, 0.12, 0)), b.clone().setY(b.y + 0.05), 24); song = 0.5; yield* S.wait(3.6);
    const c = off(p, 3.7, 3.1, 1.35), a = V(w.x, w.y + 1.5, w.z), close = S.par(S.shot([c, a, 50], [c.clone().lerp(a, 0.08), a, 48], 6.4)); yield* S.wait(1); Qp.want.hands = [[-0.02, 1.16, 0.36], [0.1, 1.12, 0.32]]; Qp.see([book.matrixWorld.elements[12], w.y + 1.1, book.matrixWorld.elements[14]]); for (let i = 0; i < 2; i++) { yield* S.wait(0.35); sound.tone({ type: 'triangle', freq: 1700, len: 0.05, vol: 0.012, noise: 1 }); Qp.want.hands = [[0.02 + 0.04 * i, 1.14 + 0.03 * i, 0.38], [0.1, 1.12, 0.32]]; }
    yield* S.wait(0.7); Qp.want.hands = [null, [0.1, 1.12, 0.32]]; Qp.see(b); yield* S.wait(0.9); says(Qp, 'thats all of them', 3.6); yield* S.wait(3.2); yield* S.join(close);
    S.look(off(p, -5.6, -1.6, 1.9), off(p, 3, 2.6, 1.0), 42); Qp.see([D.b.x, D.b.y + 1.4, D.b.z]); Qp.want.face = p.face + Math.PI + 0.5; yield* S.wait(0.9); yield* hop(Qp); yield* S.wait(0.1); yield* hop(Qp); yield* S.wait(0.8); song = 0.2; yield* S.wait(2.2); yield* S.fade(1, 1.6); S.wide(false);
    note('chickadee', 'by the pond, in the game');
  }

  return [{ id: 'link', run: link }, { id: 'pond', run: pond }, { id: 'three', run: three }, { id: 'trash', run: trash }, ...town(D, { A, G }), ...days(D, { A, G }), { id: 'drop', run: drop }, { id: 'ten', run: ten }];
}
