// Bunty the pilot at work, and the paraglider's windsock: runs skyjobs.js (the rules) with skyjobsMesh.js (the looks). flying.js joins it for the pad, the phone and the flight; main.js asks it for what is here, the
// missions, the goal line and the marks. Nothing is made till you are near it, and a job's things go when it is over. No cards: Bunty talks (a toast with a name on it is speech), the goal is on the goal line.
import * as world from './world.js';
import { MAPS, MAP_ID, SECOND, BARE } from './maps.js';
import { ruled, flies, calls } from './helicall.js';
import * as J from './skyjobs.js';
import * as L from './skyjobsMesh.js';
import * as THREE from '../vendor/three.module.js';
import { CLOTH } from './apparel.js';

const hyp = Math.hypot, NEAR = 4.5, SEEN = 170, AGAIN = 14, LEFT = 90, GROUP = 'Bunty the pilot', WINGS = 'By paraglider';
export function createSkyPlay({ scene, state, flying, activities, menu, toast, sound, save, standing, chart, nearest, putBike, track, changed }) {
  const P = () => state.pilot ??= { hat: 0, done: {} }, on = () => J.hasPad && ruled(state) && !flying.grounded(), say = (t, s = 5) => toast(`Bunty: “${t}”`, s);
  const you = () => activities.standing() ?? flying.bike(), about = (p, r) => { const q = you(); return hyp(p.x - q.x, p.z - q.z) < r; }, turn = {};
  const one = (k, list) => list[(turn[k] = (turn[k] ?? -1) + 1) % list.length];                      // a joke told once isn't told again till the others have been
  const set = (o, p, yaw = 0) => { o.position.set(p.x, p.y, p.z); o.rotation.y = yaw; scene.add(o); return o; }, flat = (o, p, r) => { const [x, z] = J.lieOf(p, r); o.rotation.set(x, 0, z); return o; };
  let T = 0;

  // ---- Bunty by the pad ----
  let me = null, seat = null;
  function buntyNow(x, z) {
    const at = J.buntyAt(), want = on() && !flying.crew() && hyp(at.x - x, at.z - z) < SEEN, hat = J.hatDone(state) || !P().met && flies(state);   // (an old save's Bunty has lost nothing yet)
    if (me && (!want || me.hat !== hat)) { L.junk(me.me); me = null; }
    if (!want) return;
    if (!me) { const b = L.bunty(hat); set(b, at); me = { me: b, name: 'Bunty', x: at.x, y: at.y, z: at.z, hat, facing: Math.atan2(world.HELIPAD.x - at.x, world.HELIPAD.z - at.z) + 2.6 }; }
    standing(me, x, z);
  }

  // ---- The hat: on a fence post till you come, then the wind has it; on a scarecrow; on a sheep ----
  const HUNT = [['The hat is on a fence post', 'Bunty saw it come down that way'], ['The hat has gone on', 'The wind has it'], ['A sheep has the hat', 'Walk up to it. It gets bored of running'], ['Take Bunty the hat', 'By the helicopter']];
  const hunting = () => on() && P().met && !J.hatDone(state), step = () => P().hat;
  const where = () => { const S = J.hatSpots(); return step() === 3 ? J.buntyAt() : step() === 2 && sheep ? sheep.q : [S.post, S.scarecrow, S.sheep][step()]; };
  let post = null, crow = null, sheep = null, flock = null, blown = null;
  const next = () => { P().hat++; changed(); save(); };
  function blow(from, to, high) { blown = { o: set(L.hatMesh(1.3), from), from, to, t: 0, secs: 4.2, high }; sound.whoosh(); }
  function huntNow(dt, x, z) {
    const S = J.hatSpots(), go = hunting(), near = (p, r = SEEN) => go && hyp(p.x - x, p.z - z) < r;
    const show = (o, want, make) => { if (o && !want) { L.junk(o); return null; } return o ?? (want ? make() : null); };
    if (!go && !post && !crow && !flock && !blown) return;
    post = show(post, near(S.post) && step() < 2, () => { const o = set(L.postMesh(), S.post, S.post.yaw); if (step() === 0) { const h = L.hatMesh(1.3); h.position.set(0, 1.27, 0); o.add(h); o.userData.hat = h; } return o; });
    crow = show(crow, near(S.scarecrow) && step() < 3, () => { const o = set(L.scarecrowMesh(), S.scarecrow, S.scarecrow.yaw); if (step() < 2) { const h = L.hatMesh(1.15); h.position.set(0, 1.83, 0); h.visible = step() === 1; o.add(h); o.userData.hat = h; } return o; });
    if (step() === 0 && near(S.post, 6.5) && post?.userData.hat) { L.junk(post.userData.hat); post.userData.hat = null; blow({ ...S.post, y: S.post.y + 1.4 }, S.scarecrow, 26); next(); }
    if (crow?.userData.hat && step() === 1 && !blown) crow.userData.hat.visible = true;
    flock = show(flock, near(S.sheep, 240) && step() >= 2, () => { const o = L.hatSheep(); sheep ??= J.createHatSheep(S.sheep); set(o.g, sheep.q); o.hat.visible = step() === 2 && !blown; o.g.userData.kit = o; return o.g; });
    if (flock) {
      const q = sheep.q, k = flock.userData.kit; if (step() === 2 && !blown) k.hat.visible = true;
      if (step() === 2) sheep.step(dt, you());
      flock.position.set(q.x, q.y + (q.v > 1 ? 0.09 * Math.abs(Math.sin(q.n * 2.6)) : 0), q.z); flock.rotation.set(q.v > 1 ? 0.07 * Math.sin(q.n * 2.6) : 0, q.face, 0); k.head.rotation.x = q.v > 1 ? -0.1 : 0.08 * Math.sin(T * 1.3);
    }
    if (blown) {                                       // up, over and away: it is gone from sight before it is down
      const b = blown, u = Math.min(1, (b.t += dt) / b.secs), far = Math.min(1, 95 / hyp(b.to.x - b.from.x, b.to.z - b.from.z)), k = u * u * far;
      b.o.position.set(b.from.x + (b.to.x - b.from.x) * k + 2.5 * Math.sin(u * 9), b.from.y + b.high * Math.sin(u * 1.45), b.from.z + (b.to.z - b.from.z) * k + 2.5 * Math.cos(u * 7)); b.o.rotation.set(2 * Math.sin(b.t * 5), b.t * 11, Math.sin(b.t * 4)); b.o.scale.setScalar(Math.min(1, (1 - u) * 5));
      if (u >= 1) { L.junk(b.o); blown = null; }
    }
  }
  function takeHat() {
    const S = J.hatSpots();
    if (step() === 1) { crow?.userData.hat && (L.junk(crow.userData.hat), crow.userData.hat = null); blow({ ...S.scarecrow, y: S.scarecrow.y + 2 }, S.sheep, 18); next(); }
    else { flock?.userData.kit.hat.removeFromParent(); sound.coin(); next(); toast('You have the hat. It smells of sheep.', 4); }
  }
  // What Bunty says of where it is, asked again.
  const hint = () => say(['It came down by a fence. Then I stopped looking, because of the flying.', 'Still going? It’s got more hours up than I have.', 'A sheep. Right. Don’t run at it.'][Math.min(2, step())]);
  function meet(card) {
    const p = P();
    if (step() === 3) { p.hat = 4; p.fly = 1; state.caps += J.HAT_PAY; sound.caps(); changed(); save(); return say(p.kept ? `That’s the one. Here’s ${J.HAT_PAY} caps, and don’t tell the sheep.` : 'That’s the one. Take the helicopter up whenever you like. Same number of blades when it comes back, please.', 9); }
    if (!p.met && !flies(state)) return ask();
    card();
  }
  function ask() { const p = P(); p.met = 1; if (flies(state)) p.kept = 1; changed(); track('sky:hat'); save(); say('Have you seen a hat? I had it on. Then I started the engine. Find it and you can fly this thing yourself.'.replace(flies(state) ? ' Find it and you can fly this thing yourself.' : '', ''), 9); }

  // ---- A job in the air ----
  let game = null, prop = null, over = 0, idle = 0, tip = 0;
  const jobs = () => J.jobsHere(), done = () => J.JOBS.filter(j => P().done[j.id] !== undefined).length;
  function clear() { if (!prop) return; for (const o of prop.all) L.junk(o); prop = null; game = null; over = 0; }
  function start(id) {
    const j = jobs().find(q => q.id === id); if (!j || !flying.heli() && !flying.take()) return false;
    clear(); game = Object.assign(j.make(), { id }); prop = { all: [] }; idle = tip = 0; dress(); say(j.ask, 7); changed();
    return true;
  }
  const add = o => { prop.all.push(o); return o; };
  function dress() {
    const S = game.S;
    if (game.id === 'geese') { prop.geese = L.geeseMesh(); scene.add(add(prop.geese.g)); }
    if (game.id === 'sow') set(add(L.flagRing(S, J.SOW.r, J.SOW.n, world.height)), S);
    if (game.id === 'ball') { prop.ball = set(add(L.ballMesh()), game.b); flat(set(add(L.poolMesh()), S.to), S.to, 4); }
    if (game.id === 'wash') { set(add(L.lineOf()), S.line, 0.6); prop.cloth = game.bits.map(b => set(add(L.clothMesh(b.i)), b)); }
    if (game.id === 'piano') { prop.piano = set(add(L.pianoMesh()), game.p); prop.rope = add(L.ropeMesh()); scene.add(prop.rope); prop.rope.visible = false; flat(set(add(L.matMesh()), S.to), S.to, 3); prop.folk = [stand(L.pianist(), { ...S.to, x: S.to.x + 4.6 })]; }
    if (game.id === 'lunch') prop.folk = S.map(o => {
      if (o.kind === 'raft') { set(add(L.raftMesh()), o); return Object.assign(stand(L.eater('raft'), { x: o.x + 2.9, y: o.y + 0.5, z: o.z + 2.4 }), { o }); }
      const c = flat(set(add(L.clothOnGrass()), o), o, 1), q = stand(L.eater(o.kind), { x: o.x + 1.5, z: o.z + 0.4, y: world.height(o.x + 1.5, o.z + 0.4) }); return Object.assign(q, { o, c });
    });
  }
  const stand = (m, p) => { set(add(m), p); return { me: m, name: '', x: p.x, y: p.y, z: p.z, facing: 1 }; };
  const chord = (n, bad) => { for (let i = 0; i < n; i++) setTimeout(() => sound.ting(bad ? 180 + 700 * Math.random() : [262, 330, 392, 523, 392, 330][i % 6], bad ? 0.12 : 0.09, true), (bad ? 22 : 210) * i); };
  function fly(dt, h, hold) {
    drop(hold, { x: h.x, y: h.y, z: h.z, vx: Math.sin(h.heading) * h.v, vz: Math.cos(h.heading) * h.v });
    if (!game || game.done) return;
    idle = 0; game.step(dt, h);
    const g = game, once = k => { const v = g[k]; g[k] = null; return v; }; let v;
    if (once('said')) say('Lost it. Here’s the spare.');
    if (once('hooked')) { sound.click?.(); say('That’s it on. Up you go. Slowly.', 4); }
    if (v = once('jangle')) { chord(Math.round(5 + 7 * v), true); if (g.notes === 1 || g.notes % 4 === 0) say(one('jangle', ['That was a chord. It wasn’t a good one.', 'It’s insured. I think it’s insured.', 'They’ll say it was modern.']), 4); }
    if (v = once('caught')) { sound.ting(620 + 70 * g.n, 0.12); const c = prop.cloth[v.i], [x, y, z] = L.onSkid(v.slot); flying.body().add(c); c.position.set(x, y, z); c.rotation.set(0.35, 0, 0); if (v.name === 'polka dot pants') say('Nobody saw that. Whose are they?', 4); else if (v.name === 'the other sock' && g.bits[1].got) say('A pair! That never happens.', 4); }
    if (v = once('blew')) { v.gone = 0.01; say(one('blew', ['There goes the tablecloth.', 'That was a nice salad.']), 4); }
    if (v = once('fed')) { sound.coin(); const f = prop.folk.find(q => q.o === v); set(add(L.hamperMesh()), { x: f.x + 0.7, y: f.y, z: f.z - 0.5 }); L.act(f.me, 'wave'); if (g.n < 3) say({ raft: 'I asked how they got out there. They said by raft.', crag: 'They’ve been up there since breakfast. Hence lunch.', woods: 'Mushroom sandwich. To the woods. I know.', meadow: 'That one’s normal. I was worried for a minute.' }[v.kind], 5); }
    if (v = once('joined')) { sound.honk(); if (g.n === 1) say('That’s Nigel. He’s in charge. Don’t tell him otherwise.', 5); else if (g.n === J.GEESE.n) say('That’s the lot. To the water, and no overtaking.', 5); }
    if (v = once('lagged')) { sound.honk(); say(v > 1 ? 'You’ve lost some at the back. Slow down.' : 'One’s fallen behind. Slow down a bit.', 4); }
    if (once('splash')) sound.dip(0, 15, 1);
    if (!g.done && (tip += dt) > 9 && tip - dt <= 9 || tip > 24 && tip - dt <= 24) { const t = g.tips[tip > 20 ? 1 : 0], seen = P().tips ??= {}, k = `${g.id}${tip > 20 ? 1 : 0}`; if ((seen[k] ?? 0) < 2) { seen[k] = (seen[k] ?? 0) + 1; toast(t, 5); } }
    if (g.done) finish();
  }
  const WELL = { geese: ['Beautiful. They’ll be back tomorrow.', 'Nigel says he did it.'], sow: ['Look at that. You can see it from here. Well, you can.', 'Bees by Thursday, I should think.'], ball: ['And that’s a hole in one. More or less.', 'In! Mind the duck.'], lunch: ['Three lunches, no soup spilled. I didn’t say there was soup.', 'All fed. I’ve eaten mine.'], wash: ['That’s all of it. Peg it back and we were never here.', 'Eight. I had seven. Don’t ask.'], piano: ['Down in one piece. Listen to that.', 'Best concert I’ve ever been under.'] };
  function finish() {
    const g = game, r = J.record(state, g.id, g.score), best = r.better ? ', your best yet' : ''; over = 25;
    state.caps += r.pay; sound.caps(); if (g.id === 'piano') chord(14, false);
    changed(); save();
    toast(`${J.JOBS.find(j => j.id === g.id).name}: ${J.showScore(g.id, g.score)}${best}${r.pay ? ` · +${r.pay} caps` : ''}`, 5); say(one(g.id, WELL[g.id]), 6);
    if (r.number) setTimeout(() => {
      if (CLOTH[J.HAT_ID] && !state.closet?.includes(J.HAT_ID)) (state.closet ??= []).push(J.HAT_ID);
      sound.ting(1320, 0.12); save(); say('Here, my number. It’s in your phone. Any island, any time, I’m never doing anything. And have the other hat. Yes, there were two.', 11);
    }, 6500);
  }
  function jobNow(dt, x, z) {
    if (!game) return;
    const g = game;
    if (over && (over -= dt) <= 0) return clear();
    if (!g.done && !flying.heli() && (idle += dt) > LEFT) { clear(); changed(); return; }                              // you got out and wandered off: it keeps
    if (prop.geese) prop.geese.set(g.birds, T);
    if (prop.ball) { const b = g.b, v = hyp(b.vx, b.vz); prop.ball.position.set(b.x, b.y, b.z); if (v > 0.02) prop.ball.quaternion.premultiply(Q.setFromAxisAngle(A.set(b.vz / v, 0, -b.vx / v), v * dt / J.BALL.r)); }
    if (prop.cloth) g.bits.forEach((b, i) => { if (b.got) return; const c = prop.cloth[i]; c.position.set(b.x, b.y, b.z); c.rotation.set(0.5 * Math.sin(T * 1.7 + i), T * 0.5 + i, 0.4 * Math.sin(T * 1.3 + i * 2)); });
    if (prop.piano) { const p = g.p, h = flying.heli(); prop.piano.position.set(p.x, p.y, p.z); prop.piano.rotation.y = p.turn; prop.rope.visible = !!h && g.on; if (h && g.on) { prop.rope.from({ x: h.x, y: h.y + 0.4, z: h.z }, p, p.turn); const d = Math.max(4, h.y - p.y); prop.piano.rotation.x = (h.z - p.z) / d * 0.5; prop.piano.rotation.z = -(h.x - p.x) / d * 0.5; } else prop.piano.rotation.x = prop.piano.rotation.z = 0; }
    for (const f of prop.folk ?? []) {
      if (hyp(f.x - x, f.z - z) < 160) standing(f, x, z);
      if (f.o?.gone && f.c.visible) { const t = f.o.gone += dt; f.c.position.set(f.o.x + t * 7, f.o.y + 9 * Math.sin(Math.min(1.5, t * 0.6)), f.o.z + 3 * Math.sin(t * 2)); f.c.rotation.set(t * 3, t * 2, t); f.c.visible = t < 4; }
    }
  }
  const Q = new THREE.Quaternion(), A = new THREE.Vector3();

  // ---- Seeds: whatever you fly, held □ or F. The flowers stay where they came up till you have sown a good many more, or gone. ----
  let bed = null, rain = null, thrown = 0; const seeds = J.createSeeds();
  function seedNow(dt, x, z) {
    if (!bed) return;
    for (const q of seeds.step(dt, sowing && sowing.hold, sowing)) { bed.sow(q.x, q.z, world.height, q.thin); if (game && !game.done) game.sow?.(q); if (wing && !wing.done) wing.sow?.(q); if (!(++thrown % 6)) sound.ting(700 + 90 * (thrown / 6 % 6), 0.025, true); }
    sowing = null; bed.step(dt); rain.set(seeds.list);
    if (game?.high) { game.high = false; say('Too high. That’s the birds’ lunch now.', 4); }
    if (game?.id === 'sow' && game.done && !over) finish();
  }
  let sowing = null;
  function drop(hold, at) { if (hold && !bed) { bed = L.flowerBed(); rain = L.seedFall(); scene.add(bed.mesh, rain.mesh); } sowing = { ...at, hold }; }

  // ---- The windsock at the top, and one flight at a time ----
  let sock = null, wing = null, wp = null, again = 0, asked = null;
  const site = () => SECOND && !BARE ? null : J.wingSite();
  const wingClear = () => { if (wp) for (const o of wp.all) L.junk(o); wp = wing = null; };
  function wingStart(id) {
    const W = site();
    wingClear(); again = 0;
    if (!about(W, 8)) putBike(W.x, W.z, W.out);
    if (!activities.wingUp(W.out, about(W, 8) ? null : W)) return toast('Put down what you are doing first.', 3);
    asked = id; wing = J.createWingGame(id); wing.wait = 0; wp = { all: [], t: 0 };
    if (id === 'rug') { const o = flat(set(L.rugMesh(), W.rug), W.rug, 2.5); wp.all.push(o); }
    if (id === 'ribbon') { wp.ribbon = L.ribbonMesh(); scene.add(wp.ribbon.mesh); wp.all.push(wp.ribbon.mesh); }
    toast({ rug: 'Somebody has put the kettle on. Land by it.', seeds: 'Your pockets are full of seeds. Hold □ or F to drop them.', ribbon: 'A ribbon on your heel. Roll, loop, wingover.' }[id], 6); changed();
  }
  const wingMenu = () => menu('Off the top', J.WING.map(w => ({ label: w.name, note: P().done[w.id] === undefined ? w.note : `Your best: ${bestWing(w.id)}`, go: () => wingStart(w.id) })));
  const bestWing = id => { const s = P().done[id]; return id === 'seeds' ? `${Math.round(-s * 3.28084)} ft of flowers` : J.showScore(id, s); };
  function wingNow(dt, x, z) {
    const W = site(); if (!W) return;
    if (again > 0) again -= dt;
    const near = hyp(W.x - x, W.z - z) < 320;
    if (near && !sock) { sock = set(L.sockMesh(), { x: W.x - 2.2 * Math.cos(W.out), z: W.z + 2.2 * Math.sin(W.out), y: W.y }, W.out); } else if (!near && sock) { L.junk(sock); sock = null; }
    if (!wing) return;
    wp.t += dt;
    if (wing.done) { if (!(again > 0) && (wp.gone = (wp.gone ?? 0) + dt) > 30) wingClear(); return; }
    const s = activities.para();
    if (!s) { if ((wing.wait += dt) > 0.6) { wingClear(); changed(); } return; }
    if (s.phase !== 'fly') return;
    wing.fly(dt);
    if (wing.id === 'seeds') drop(pocket, { x: s.g.x, y: s.g.y, z: s.g.z, vx: Math.sin(s.g.heading) * s.g.v, vz: Math.cos(s.g.heading) * s.g.v });
    if (wp.ribbon) wp.ribbon.add(s.g.x, s.g.y + 0.2, s.g.z);
  }
  let pocket = false;
  const watch = {
    seeds(hold) { pocket = hold; return wing?.id === 'seeds' && !wing.done; },      // true: the button is theirs just now
    trick(kind) { if (wing && !wing.done && wing.trick(kind)) { sound.ting({ roll: 660, loop: 830, wingover: 990 }[kind], 0.12); changed(); } },
    land(g) {
      if (!wing || wing.done) return;
      const r = wing.land(g); again = AGAIN; changed();
      const near = Math.round(r.score * 3.28084);
      if (!r.ok) return toast(r.id === 'rug' ? `${near} ft from the teapot. It’s still warm.` : r.id === 'seeds' ? 'Not many flowers. Hold the button the whole way.' : 'The ribbon wants all three.', 5);
      const c = J.record(state, r.id, r.score); state.caps += c.pay; save(); sound.caps();
      toast(`${r.id === 'rug' ? r.score < J.RUG.gold ? `On the rug. Milk? ${near} ft from the teapot` : `${near} ft from the teapot. Somebody waves a biscuit` : r.id === 'seeds' ? `${Math.round(r.sown * 3.28084)} ft of flowers` : 'All three in one go. The ribbon’s in a knot'}${c.better ? ', your best yet' : ''}.${c.pay ? ` +${c.pay} caps` : ''}`, 7);
    },
  };
  activities.watchPara(watch);

  const hatNote = () => HUNT[step()][1];
  const S = {
    on, rings: () => on() || !SECOND && ruled(state), start, clear, game: () => game, wing: () => wing, wingStart, sheep: () => sheep,
    // ---- What flying.js asks ----
    asks: () => step() === 3 ? 'give Bunty the hat' : !P().met && !flies(state) ? 'talk to the pilot' : 'Bunty, and the helicopter',
    meet, seat: () => seat ??= L.buntyAboard(false),
    rows(bring, can) {
      const out = [];
      if (hunting()) out.push({ label: 'Ask about the hat', note: hatNote(), go: hint });
      else if (!P().met && flies(state)) out.push({ label: 'Ask what is wrong', note: 'Bunty keeps looking under the helicopter', go: ask });
      if (flies(state) && can) out.push({ label: 'Give Bunty a hand', note: `${done()} of ${jobs().length} done${calls(state) ? '' : `, and ${J.NUMBER_AT - done() === 1 ? 'one more gets' : `${J.NUMBER_AT} get`} you Bunty's number`}`,
        go: () => setTimeout(() => menu('Give Bunty a hand', jobs().map(j => ({ label: j.name, note: P().done[j.id] === undefined ? j.note : `Your best: ${J.showScore(j.id, P().done[j.id])}`, go() { if (bring()) start(j.id); } })))) });
      return out;
    },
    phone: () => SECOND || MAPS[MAP_ID].alone ? [{ label: 'The helicopter', note: 'Bunty, the pilot, is by the pad', go() {} }] : [{ label: 'Fly to another island', note: flies(state) ? `Any of them, from the big map. Do ${J.NUMBER_AT - done()} more job${J.NUMBER_AT - done() === 1 ? '' : 's'} for Bunty and it comes when you ring` : `Any of them, from the big map. To fly one yourself, see Bunty, the pilot, ${J.hasPad ? `by the ${world.HELIPAD.name}` : `on ${MAPS[nearest(J.PADS)]?.name ?? 'the next island'}`}`, go: chart }],
    up(crew) { if (crew) say(one('up', ['You have it. I’ll do the windows.', 'I’ll sit here and not touch anything.', 'Wake me if it’s interesting.', 'I like this seat. Less to do.']), 4); },
    fly, deck: (x, z) => game?.deck && !game.done ? game.deck(x, z) : -Infinity,
    view: () => game?.id === 'piano' && !game.done ? { back: 6, up: 4, down: 5 } : ['ball', 'sow'].includes(game?.id) && !game.done ? { back: 5, up: 4, down: 2 } : null,
    // ---- What main.js asks ----
    here(x, z, fast = false) {
      if (again > 0 && wing?.done) return { name: 'The windsock', label: 'again, from the top', say: 'again, from the top', go: () => wingStart(asked) };
      if (fast) return null;
      const by = (p, r) => hyp(p.x - x, p.z - z) < r;
      if (hunting()) {
        if (step() === 1 && by(J.hatSpots().scarecrow, NEAR) && !blown) return { name: 'The scarecrow', label: 'borrow the hat', say: 'borrows the hat', go: takeHat };
        if (step() === 2 && sheep?.tired() && by(sheep.q, J.TAKE)) return { name: 'The sheep', label: 'ask for the hat', say: 'asks for the hat', go: takeHat };
      }
      const W = site(); if (W && !activities.para() && by(W, NEAR)) return { name: 'The windsock', label: 'fly off the top', say: 'flies off the top', go: wingMenu, card: true };
      return null;
    },
    goal: () => game && !game.done ? game.goal(flying.heli() ?? undefined) : wing && !wing.done && activities.para() ? wing.goal() : null,
    missions() {
      const out = [], p = P();
      if (on() && !J.hatDone(state) && (p.met || !flies(state))) out.push({ id: 'sky:hat', group: GROUP, title: p.met ? HUNT[step()][0] : 'Meet Bunty, the pilot', note: p.met ? hatNote() : 'Hatless, by the helicopter. Help out and it’s yours to fly', at: p.met ? where() : J.buntyAt() });
      else if (on() && flies(state)) for (const j of jobs()) { const b = p.done[j.id]; out.push({ id: `sky:${j.id}`, group: GROUP, title: j.name, note: b === undefined ? j.note : `Your best: ${J.showScore(j.id, b)}`, at: flying.parked() ?? J.buntyAt(), later: b !== undefined }); }
      else if (!J.hasPad && !SECOND && !flies(state)) { const id = nearest(J.PADS); if (id) out.push({ id: 'sky:hat', group: GROUP, title: 'Meet Bunty, the pilot', note: `On ${MAPS[id].name}. Help out and a helicopter is yours to fly`, at: null, later: true }); }
      const W = site(); if (W) for (const w of J.WING) out.push({ id: `sky:${w.id}`, group: WINGS, title: w.name, note: p.done[w.id] === undefined ? w.note : `Your best: ${bestWing(w.id)}`, at: { x: W.x, z: W.z }, later: p.done[w.id] !== undefined });
      return out;
    },
    marks(full, x, z) {
      const W = site(), out = [];
      if (W && (full || hyp(W.x - x, W.z - z) < 250)) out.push({ x: W.x, z: W.z, color: '#f08a24', icon: '🪂', kind: 'places', label: full && 'The windsock: three things to do with a paraglider' });
      return out;
    },
    padSays: () => !flies(state) ? 'Bunty, the pilot, who has lost a hat' : 'Bunty, and the helicopter: up to any glider launch, or fly it yourself',
    frame(dt) { T += dt; const { x, z } = flying.heli() ?? you(); if (J.hasPad) { buntyNow(x, z); if (J.hatSpots()) huntNow(dt, x, z); jobNow(dt, x, z); } wingNow(dt, x, z); seedNow(dt, x, z); },
  };
  flying.join(S);
  return S;
}
