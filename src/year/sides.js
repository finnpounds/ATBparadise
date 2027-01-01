// The things to do besides on the islands of Story mode, drawn and played (docs/story-mode.md, "If you like"). Which there are and when is sidelist.js; every word is in words.js (SIDE). They run beside whatever free stretch
// the story is in (kit.js yours()), and are there again in the next one, as far on as you left them. Each is one plain thing to do, and what you did is seen to have worked.
import { sprout } from './sprout.js';
import { keepers } from './keepers.js';
import { hold, isOpen } from '../thingtrees.js';
import * as THREE from 'three';
import { solid, B, C } from '../second/solid.js';
import { paper } from '../owners/things.js';
import { snowman, snowHat } from '../water/things.js';
import { buildBike } from '../bikeMesh.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { MAP_ID } from '../maps.js';
import { height } from '../world.js';
import { machine } from '../machines.js';
import { routeBetween } from '../riders.js';
import { startSprint, stepSprint } from '../runs.js';
import { stretch } from '../wayto.js';
import { quest } from '../pay.js';
import { load, noted } from '../second/save.js';
import { people, PEOPLE, PHILO } from './kit.js';
import { has } from './tools.js';
import { SIDES, wordsOf, NINE, hung, THREE_OF, sends, spoken } from './sidelist.js';
import { pinned, heldUp } from './sketch.js';
import { lendKen } from './deeken.js';
import { shelf } from './shelf.js';
import { teaching } from './learn.js';
import { finn } from './finn.js';
import { lamp, cans, fish, cocoa, sledding } from './snowjobs.js';
import { posters, lost, cones, pig, maypole, express, rolls } from './fairjobs.js';
import * as JULY from './lowjobs.js';
import * as SEPT from './septjobs.js';
import { hobday, rae, al, bertil, osamu } from './makerjobs.js';
import * as SKYFALL from './skyfall.js';
import { gossip } from './gossip.js';
import { MAKERS5 } from './hands.js';
import { HARVESTERS } from './septfolk.js';
import { bones, played } from './bones.js';
import { LOCALS } from './locals.js';
import { SIDE, TREE, DAY, GROW } from './words.js';
import { mapped, growsOf } from './growing.js';
import { reach, up, STEPS } from './pace.js';
import { drills } from './drills.js';

const PI = Math.PI, WOOD = 0x8a6640, PALE = 0xb98a52, IRON = 0x3a3f44, PAY = quest(4);
const bikeFor = () => normalise({ ...buildFor('antelope'), cargo: 'none', bars: 'nitto-b352-albatross' });
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

export function besides(D) {
  const { S, V, sound, input, state } = D, all = state.sides ??= {}, list = (SIDES[MAP_ID] ?? []).filter(q => !(q.dry && D.full) && (q.may || !D.may) && (q.early || !D.still)), now = {}, kit = people(D, null, { ...LOCALS, ...HARVESTERS, ...SKYFALL.SKYFOLK, Philo: PHILO });
  const at = id => load()[id], c = { noted, done: id => !!all[id]?.done, told: id => !!all[id]?.told, tool: id => has(state, id), get part() { return at('part'); }, get step() { return at('step'); } };
  const hush = function* () { for (let t = 0; t < 0.8;) { const dt = yield; t = +S.el.say.style.opacity > 0 ? 0 : t + dt; } };      // till nobody is speaking, and not only between two lines
  const tally = html => { Object.assign(S.el.count.style, html ? { right: 'auto', left: '50%', bottom: 'auto', top: '15vh', transform: 'translateX(-50%)', textAlign: 'center' } : {}); S.count(html); };      // up by the goal: the minimap has the corner
  S.later(() => Object.assign(S.el.count.style, { right: '', left: '', bottom: '', top: '', transform: '', textAlign: '' }));
  const keep = () => D.host.save?.(), far = (x, z) => { const m = D.me(); return Math.hypot(m.x - x, m.z - z); }, stand = (o, x, z, turn = 0, up = 0) => { S.add(o); o.position.set(x, height(x, z) + up, z); o.rotation.y = turn; return o; };
  const follow = id => { state.tracked = `side:${id}`; }, unfollow = id => { if (state.tracked === `side:${id}`) state.tracked = null; };

  const talk = gossip(D, { c, murmur: kit.murmur, far, keep });      // what they have heard of the other islands
  // ---- Who is there. Somebody the scene has already put on the island is asked where they are; and while they are teaching you something they are only there. ----
  const who = (name, [x, z, face], more, as) => { const was = D.about?.[name]; if (was && !was.gone && was.g.parent) { talk.passing(was, name); return was; } const F = as ? D.folk(as, x, z, face, { rest: 0, ...more }) : kit.folk(name, x, z, face, more); if (as) { F.name = name; F.high = as.look.height / 174; (D.about ??= {})[name] = F; } talk.passing(F, name); S.par((function* () { for (;;) { F.g.visible = !window.school?.here?.(name); yield; } })()); return F; };
  const spot = F => () => F.g.visible ? { x: F.want.x, z: F.want.z } : null;
  const chat = function* (F, lines) { for (const w of lines) { const m = D.me(), n = /^(\w+): /.exec(w)?.[1]; F?.see(V(m.x, m.y + 1.5, m.z)); if (n) kit.murmur(n, w); yield* S.line(w); } F?.see(null); };
  const meet = function* (q, W, F, lines = W.ask) { const s = all[q.id]; if (s.told) return; now[q.id] = { title: W.name, note: W.note, at: spot(F)() ?? { x: F.want.x, z: F.want.z } }; yield* D.taken(spot(F), W.take, 3.4); yield* chat(F, lines); s.told = 1; follow(q.id); keep(); };
  const aim = (q, title, at, note) => { now[q.id] = { title, at, note: note ?? SIDE[wordsOf(q)].then ?? SIDE[wordsOf(q)].note }; };
  const finish = function* (q, W) { const s = all[q.id]; if (s.done) return; s.done = 1; delete now[q.id]; unfollow(q.id); state.caps += PAY; sound.caps?.(); keep(); if (!NINE[MAP_ID]?.includes(q.id)) { S.say(`${W.thing}. It’s on the shelf by your shed. +${PAY} caps`, 4.5); yield* S.wait(1); } };
  const linger = function* (F, W) { if (W.after) for (let n = 0; ; n++) { yield* D.taken(spot(F), W.take, 3.4); yield* chat(F, n && talk.again(F.name) || W.after); } };
  // Each of some places in any order: made(i) draws what is there; got(i, n) happens at it, and is done with.
  const round = function* (q, title, words, r, made, got) {
    const s = all[q.id], G = s.got ??= []; let busy = false;
    q.spots.forEach((p, i) => { const o = made?.(i, G.includes(i)); if (G.includes(i)) return; const go = function* () { busy = true; G.push(i); keep(); aim(q, title(G.length), near()); yield* got(i, G.length, o); busy = false; }; const off = D.offer(() => busy ? null : { x: p[0], z: p[1] }, words, () => { off(); S.par(go()); }, r); });
    const near = () => { let best = null, d = 1e9; q.spots.forEach(([x, z], i) => { const e = far(x, z); if (!G.includes(i) && e < d) { d = e; best = { x, z }; } }); return best; };
    while (G.length < q.spots.length || busy) { if (!busy) aim(q, title(G.length), near()); yield* S.wait(0.5); }
  };
  const post = (h = 1.5) => solid([[B(0.09, h, 0.09), WOOD, 0, h / 2, 0]]);
  // A little box on a post, with a flag that goes up.
  const box = (color = 0x3f6b8a) => { const g = new THREE.Group(), flag = solid([[B(0.02, 0.2, 0.1), 0xd9543a, 0, 0.1, 0]]); g.add(solid([[B(0.08, 1.0, 0.08), WOOD, 0, 0.5, 0], [B(0.24, 0.2, 0.42), color, 0, 1.1, 0], [C(0.12, 0.12, 0.42, 14).rotateX(PI / 2), color, 0, 1.2, 0], [B(0.16, 0.12, 0.01), 0x22262a, 0, 1.12, 0.215]]), flag); flag.position.set(0.135, 1.12, -0.08); flag.rotation.x = -PI / 2; g.flag = flag; return g; };
  const tween = function* (secs, f) { for (let t = 0; t < secs;) { t += yield; f(ease(Math.min(1, t / secs))); } };
  const chime = (f, len = 1.6, vol = 0.07) => { sound.tone({ type: 'sine', freq: f, len, vol }); sound.tone({ type: 'sine', freq: f * 2.4, len: len * 0.5, vol: vol * 0.3 }); };

  const RUN = {
    // ---- Wren's drawings, each pinned to a post where she stood. In any order you find them, they are told in hers. ----
    *sketches(q, W) {
      const s = all[q.id], put = i => pinned(D, q.spots[i]);
      const show = function* (i, n) {
        const { x, z } = D.me(), m0 = { x, z }, away = heldUp(D, q.spots[i], W[MAP_ID][n - 1]);
        let off = false; const un = D.offer(() => D.me(), W.keep, () => { off = true; }, 9); for (let t = 0; !off && t < 14 && Math.hypot(D.me().x - m0.x, D.me().z - m0.z) < 5;) t += yield; un(); yield* away(); if (n === 1 && q.id === 'sketches') S.say(W.first, 3);
      };
      yield* round(q, n => n ? `${W.name} · ${W.count(n)}` : W.name, W.take, 3.4, put, show); yield* S.line(W.done[0]); yield* finish(q, W);
    },

    // ---- Pim, on the bike you put right, to the pond. ----
    *race(q, W) {
      const way = (routeBetween(q.at[0], q.at[1], ...q.end, 60) ?? [q.at, q.end]).map(p => [p[0], p[1]]), kid = D.cyclist(PEOPLE.Pim, bikeFor()), home = { x: way[0][0], z: way[0][1] }, end = { x: way.at(-1)[0], z: way.at(-1)[1] }, s = all[q.id]; kid.g.scale.setScalar(0.78);
      const hid = () => window.school?.here?.('Pim'), line = () => { kid.go(way, { v: 6.4 }); kid.v = 0; kid.hold = true; }, there = () => hid() ? null : { x: kid.x, z: kid.z }; line(); S.par((function* () { for (;;) { kid.g.visible = !hid(); yield; } })());
      for (let tries = s.tries ?? 0; ;) {
        if (!s.done) now[q.id] = { title: W.name, note: W.note, at: home };
        yield* D.taken(there, tries || s.done ? W.again : W.take, 5); if (!tries && !s.done) yield* chat(null, W.ask); s.told = 1; follow(q.id); aim(q, W.goal, end);
        hold(true); for (const w of W.count) { kit.murmur('Pim', w); S.say(w, 0.9); sound.tone({ type: 'sine', freq: w === W.count.at(-1) ? 880 : 440, len: 0.3, vol: 0.07 }); yield* S.wait(0.85); }
        kid.top = Math.max(4.6, 6.4 - tries * 0.6); kid.hold = false; let won = null; while (won === null) { yield; if (far(end.x, end.z) < 7) won = true; else if (Math.hypot(kid.x - end.x, kid.z - end.z) < 3) won = false; else if (far(kid.x, kid.z) > 160) won = false; }
        hold(false); s.tries = ++tries; sound.bell(3000); for (let w = 0; won && !kid.stopped && w < 6;) w += yield;
        if (won) { yield* chat(null, s.done ? W.done.slice(0, 1) : W.done); yield* finish(q, W); } else yield* chat(null, W.lost); unfollow(q.id); delete now[q.id]; keep();
        kid.go([...way].reverse(), { v: 5.4 }); if (!s.done) now[q.id] = { title: W.name, note: W.note, at: home }; while (!kid.stopped) yield; line();
      }
    },

    // ---- Three signs the wind has turned. A push goes a sixth of the way round. ----
    *signs(q, W) {
      const [x, z, f] = q.at, s = all[q.id], G = s.got ??= [], side = d => [x + Math.cos(f) * d, z - Math.sin(f) * d];      // (the table itself: bones.js)
      const dot = who('Dot', [...side(0.98), f - PI / 2], { sit: 1, seat: 0.44, feet: [0, 0.42] }); dot.high = 0.72;
      const made = q.spots.map(([u, v, tu, tv], i) => {
        const g = post(2.3), arm = new THREE.Group(), words = [0, 1].map(k => { const p = paper(0.94, 0.2, { px: 420, bg: '#f3ead0', ink: '#2f4a3c', font: 'Georgia,serif', basic: false }); p.draw([[W.places[i], 34, 66, 56, { weight: 700 }]]); p.position.set(0.62, 0, k ? -0.024 : 0.024); p.rotation.y = k ? PI : 0; return p; });
        arm.add(solid([[B(1.06, 0.24, 0.04), 0xf3ead0, 0.62, 0, 0], [B(0.17, 0.17, 0.04), 0xf3ead0, 1.15, 0, 0, 0, 0, PI / 4]]), ...words); arm.position.y = 2.06; g.add(arm); stand(g, u, v); const right = Math.atan2(tu - u, tv - v) - PI / 2, off = [2, 3, 2][i]; arm.rotation.y = right - (G.includes(i) ? 0 : off * PI / 3); return { arm, right, off };
      });
      yield* meet(q, W, dot);
      q.spots.forEach(([u, v], i) => { if (G.includes(i)) return; let busy = false; const o = made[i], un = D.offer(() => busy ? null : { x: u, z: v }, W.turn, () => { busy = true; S.par((function* () { const a = o.arm.rotation.y; sound.clank(); yield* tween(0.4, k => { o.arm.rotation.y = a + PI / 3 * k; }); if (--o.off > 0) { busy = false; return; } un(); G.push(i); keep(); chime(659); S.say(W.right[G.length - 1], 2); })()); }, 3.6); });
      while (G.length < 3) { const l = q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0]; aim(q, `${W.goal} · ${G.length} of 3`, { x: l[0], z: l[1] }); yield* S.wait(0.5); }
      if (!s.done) { const old = D.about?.Walt, walt = old && !old.gone && old.g.parent ? null : who('Walt', [...side(-0.98), f + PI / 2], { sit: 1, seat: 0.44, feet: [0, 0.42] }); if (walt) walt.high = 0.8; aim(q, 'Back to Dot', { x, z }); yield* D.taken(spot(dot), W.take, 3.6); yield* chat(dot, W.done); yield* finish(q, W); }
      yield* linger(dot, W);
    },

    // ---- A gull with a hat on. Ride at it and it is off to the next place; it can only carry it so far. ----
    *gull(q, W) {
      const s = all[q.id], hal = who('Hal', q.at); let bare = null;
      if (!s.done && D.about.Hal === hal) { bare = D.folk({ ...PEOPLE.Hal, kit: { ...PEOPLE.Hal.kit, head: undefined } }, q.at[0], q.at[1], q.at[2], { rest: 0 }); bare.name = 'Hal'; hal.g.visible = false; S.par((function* () { while (bare) { hal.g.visible = false; bare.g.visible = !window.school?.here?.('Hal'); yield; } })()); }
      const F = bare ?? hal, cap = () => solid([[new THREE.SphereGeometry(0.13, 14, 8, 0, PI * 2, 0, PI / 2).scale(1.05, 0.62, 1.2), 0x5a5248, 0, 0, 0], [C(0.13, 0.13, 0.012, 14).scale(0.8, 1, 0.6), 0x4a443c, 0, 0.006, 0.13]]);
      if (!s.done) {
        const g = new THREE.Group(), W0 = 0xf6f7f4, wing = k => { const w = new THREE.Group(); w.add(solid([[B(0.42, 0.02, 0.19), 0xaeb6bd, k * 0.21, 0, 0], [B(0.2, 0.018, 0.12), 0x34383d, k * 0.5, 0, -0.02]])); w.position.set(k * 0.07, 0.24, 0); g.add(w); return w; }, wings = [wing(-1), wing(1)], hat = cap(); g.add(solid([[new THREE.SphereGeometry(0.12, 12, 9).scale(0.85, 0.8, 1.7), W0, 0, 0.2, 0], [new THREE.SphereGeometry(0.075, 10, 8), W0, 0, 0.36, 0.17], [new THREE.ConeGeometry(0.022, 0.1, 6).rotateX(PI / 2), 0xe8a33a, 0, 0.35, 0.28], ...[-1, 1].map(k => [C(0.008, 0.008, 0.14, 5), 0xe8a33a, k * 0.045, 0.07, 0])]), hat); g.scale.setScalar(1.5); hat.scale.setScalar(0.72); hat.position.set(0, 0.42, 0.17);
        let n = s.n ?? 0, held = !s.hat; const pose = up => wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * up; w.rotation.y = up ? 0 : (i ? 1 : -1) * 1.25; }); pose(0); if (held) stand(g, ...q.spots[n], 2);
        yield* meet(q, W, F);
        while (held) {
          const [x, z] = q.spots[n]; aim(q, W.goal, { x, z }); while (far(x, z) > 6.5) yield; const last = n === q.spots.length - 1, to = last ? [x + 60, z + 70] : q.spots[n + 1], y0 = g.position.y, y1 = height(...to), d = Math.hypot(to[0] - x, to[1] - z), T = d / 13; sound.tone({ type: 'sawtooth', freq: 1250, to: 820, len: 0.34, vol: 0.035 }); sound.tone({ type: 'sawtooth', freq: 1300, to: 860, len: 0.3, vol: 0.03, at: 0.4 }); g.rotation.y = Math.atan2(to[0] - x, to[1] - z); S.say(W.off[last ? 2 : n % 2], 2.2);
          if (last) { hat.removeFromParent(); stand(hat, x, z, 1, 0.03); hat.scale.setScalar(1.15); held = false; s.hat = 1; } else aim(q, W.goal, { x: to[0], z: to[1] }); let k = 0; const fly = function* () { for (let t = 0; t < T;) { t += yield; k = Math.min(1, t / T); g.position.set(lerp(x, to[0], k), lerp(y0, y1, k) + (last ? 26 * k : 9 * Math.sin(k * PI)), lerp(z, to[1], k)); pose(0.15 + 0.75 * Math.sin(t * 13)); } pose(0); if (last) S.drop(g); };
          if (last) S.par(fly()); else { yield* fly(); s.n = ++n; } keep();
        }
        if (!s.picked) { const [x, z] = q.spots.at(-1); if (!hat.parent || hat.parent === g) { hat.removeFromParent(); stand(hat, x, z, 1, 0.03); hat.scale.setScalar(1.15); } aim(q, W.goal, { x, z }); while (far(x, z) > 2.6) yield; S.drop(hat); sound.pickup(); s.picked = 1; keep(); }
        aim(q, W.back, { x: F.want.x, z: F.want.z }); yield* D.taken(spot(F), W.take, 3.6); if (bare) { const b = bare; bare = null; b.leave(); hal.g.visible = true; } yield* chat(hal, W.done); yield* finish(q, W);
      }
      yield* linger(hal, W);
    },

    // ---- Down the hill against a time. It starts as you leave the top, as often as you like. ----
    // The whole way down is lit on both maps from when you are told of it till it is beaten (Finn, 2026-12-30: "it would be nicer to have the path on the minimap the whole time"): main.js litWays, by yearCourse.
    *record(q, W) {
      const s = all[q.id], name = W.who ?? 'Dee', dee = who(name, [q.at[0] + 2.6, q.at[1] + 1.2, q.at[2]]), [x, z] = q.at, end = { x: q.end[0], z: q.end[1] }, course = { pts: stretch(q.way, q.at, q.end) };
      if (q.id === 'record') yield* lendKen(D, dee, { spot: spot(dee), chat, keep, far, list: (t, n) => aim(q, t, spot(dee)(), n) }); yield* meet(q, W, dee, W.ask(clock(q.secs))); S.say(W.go, 3);
      const show = t => tally(`<b style="font-size:1.5em">${clock(t)}</b><br>${name} ${clock(q.secs)}`); let run = null, set = !s.done; course.length = course.pts.reduce((l, v, i, p) => i > 1 && i % 2 === 0 ? l + Math.hypot(v - p[i - 2], p[i + 1] - p[i - 1]) : l, 0);
      const lit = () => !set || state.tracked !== `side:${q.id}` && !run ? null : run ? { run: true, pts: course.pts.slice(run.k) } : course; window.yearCourse = lit; S.later(() => { tally(); if (window.yearCourse === lit) delete window.yearCourse; });
      if (!s.done) S.par(function* () { for (;;) { yield* D.taken(spot(dee), W.take, 3.4); yield* chat(dee, s.done ? W.after : [W.ask(clock(q.secs))[0], W.go]); follow(q.id); } }());
      // Ready once you have been at the top, or been told of it; off as you go out of the top down the hill. Away some other way, it waits for you to come back.
      const down = () => { const m = D.me(); let d = 1e9; for (let i = 0; i < course.pts.length; i += 2) d = Math.min(d, Math.hypot(course.pts[i] - m.x, course.pts[i + 1] - m.z)); return d < 12; };
      for (let ready = true; !s.done;) {
        aim(q, W.name, { x, z }); for (let d; (d = far(x, z)) <= 14 || !ready || !down();) { ready = d <= 14 || ready && d < 60; yield; }
        ready = false; aim(q, W.goal, end); hold(true); run = startSprint(course); let over = null;
        while (over === null) { const how = stepSprint(run, D.b, {}, yield); show(run.t); if (how === 'done') over = run.t <= q.secs; else if (how === 'gone' || far(x, z) < 8 && run.t > 4 || run.t > q.secs * 2) over = 'again'; }
        const { t } = run; run = null; hold(false); if (over === true) { set = false; chime(784); yield* chat(null, W.done(clock(t))); tally(); yield* finish(q, W); } else { if (over === false || t > q.secs) { S.say(W.over, 3); yield* S.wait(3); } tally(); }
      }
      yield* linger(dee, W);
    },

    // ---- The mail, two months late. ----
    *mail(q, W) {
      const s = all[q.id], ines = who('Ines', q.at); s.got ??= []; const drawn = q.spots.map(([x, z], i) => stand(box(), x, z, i * 1.3)); drawn.forEach((g, i) => { if (s.got.includes(i)) g.flag.rotation.x = 0; }); yield* meet(q, W, ines);
      if (!s.done) { yield* round(q, W.goal, W.drop, 3.4, i => drawn[i], function* (i, n, g) { if (n < 4) { sound.page(); yield* tween(0.4, k => { g.flag.rotation.x = -PI / 2 * (1 - k); }); sound.tock(0.5); } yield* S.line(W.letters[n - 1]); }); yield* chat(null, W.done); yield* finish(q, W); }
      yield* linger(ines, W);
    },

    // ---- The horse on the platform (finn.js). ----
    *finn(q, W) {
      const s = all[q.id];
      yield* finn(D, q, W, { s, far, stand, keep, chat, evening: c.part === 'dusk', part: c.part, aim: (title, at) => aim(q, title, at), finish: () => finish(q, W),
        hal: () => c.part === 'dusk' && !(D.about?.Hal && !D.about.Hal.gone) ? who('Hal', [q.at[0] - 1.5, q.at[1] + 1.2, 2]) : null,
        *meet(at, F, lines) { now[q.id] = { title: W.name, note: W.note, at: at() }; yield* D.taken(at, W.take, 4); yield* chat(F, lines); s.told = 1; follow(q.id); keep(); } });
    },

    // ---- A flat, and the pump that Mo gave you. ----
    *flat(q, W) {
      const s = all[q.id]; if (s.done) return; const [x, z, f] = q.at, dot = who('Dot', q.at), bike = buildBike(bikeFor(), { rider: false }), bx = x + Math.cos(f) * 1.1, bz = z - Math.sin(f) * 1.1; stand(bike, bx, bz, f + 0.3, -0.035); bike.rotation.z = 0.05; now[q.id] = { title: W.name, note: W.note, at: { x, z } };
      yield* D.taken(spot(dot), W.take, 4); yield* chat(dot, W.ask); s.told = 1; follow(q.id); aim(q, W.name, { x, z });
      for (let i = 0; i < 4; i++) { yield* D.taken({ x: bx, z: bz }, W.pump[i], 4.5); sound.tone({ noise: true, freq: 700 + 160 * i, len: 0.35, vol: 0.09 }); const y0 = bike.position.y; yield* tween(0.35, k => { bike.position.y = y0 + 0.009 * k; }); } chime(523 * 1.5, 0.6);
      yield* chat(dot, W.done); s.done = 0; yield* finish(q, W); dot.leave(); S.drop(bike);
      const way = (routeBetween(x, z, -115, 69, 60) ?? [[x, z], [x + 30, z + 30]]).map(p => [p[0], p[1]]), C1 = D.cyclist(PEOPLE.Dot, bikeFor()); C1.go([[bx, bz], ...way.slice(1)], { v: 4.6 }); yield* S.wait(1.2); for (let i = 0; i < 4 && !C1.stopped; i++) { sound.bell(2100); yield* S.wait(2.5); } while (!C1.stopped && far(C1.x, C1.z) < 130) yield; S.drop(C1.g);
    },

    // ---- The kite, on a string off the back of your bike: it goes up as fast as you do. ----
    *kite(q, W) {
      const s = all[q.id], pim = who('Pim', q.at), g = new THREE.Group(), sail = new THREE.Shape([[0, 0.62], [0.42, 0.1], [0, -0.72], [-0.42, 0.1]].map(p => new THREE.Vector2(...p))), face = new THREE.Mesh(new THREE.ShapeGeometry(sail), new THREE.MeshLambertMaterial({ color: 0xd9543a, side: THREE.DoubleSide, emissive: 0x3a1008 })), tail = Array.from({ length: 5 }, (_, i) => { const o = solid([[B(0.16, 0.06, 0.02), [0xe9b03a, 0x3f7fae][i % 2], 0, 0, 0]], false); g.add(o); return o; });
      g.add(face, solid([[B(0.02, 1.34, 0.02), PALE, 0, -0.05, 0.01], [B(0.84, 0.02, 0.02), PALE, 0, 0.1, 0.01]])); S.add(g); const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]), new THREE.LineBasicMaterial({ color: 0xffffff })); line.frustumCulled = false; S.add(line);
      let up = s.done ? 1 : 0, t = 0, mine = false, low = 0; const v = V(0, 0, 0), h = V(0, 0, 0), b = D.b;
      S.par((function* () { for (;;) { const dt = yield; t += dt; const by = mine ? D.me() : null, x = by ? by.x : pim.want.x, z = by ? by.z : pim.want.z, a = by ? b.heading + PI : 2.2; if (by) h.set(x, height(x, z) + 0.9, z); else pim.hand(1, h); const out = 1.4 + 9 * up, u = height(x, z) + 0.75 + 13 * up; v.set(x + Math.sin(a) * out + 0.8 * up * Math.sin(t * 0.9), u + 0.5 * up * Math.sin(t * 1.7), z + Math.cos(a) * out); g.position.lerp(v, Math.min(1, dt * 5)); g.rotation.set(-0.5 * up, a + PI, 0.22 * Math.sin(t * 2.1) * (0.3 + up)); tail.forEach((o, i) => { o.position.set(0.1 * Math.sin(t * 5 + i) * (1 + up), -0.85 - i * 0.2, -0.05 * i); o.rotation.z = 0.5 * Math.sin(t * 6 + i); }); const p = line.geometry.attributes.position; p.setXYZ(0, h.x, h.y, h.z); p.setXYZ(1, g.position.x, g.position.y, g.position.z); p.needsUpdate = true; } })());
      if (!s.done) {
        now[q.id] = { title: W.name, note: W.note, at: { x: pim.want.x, z: pim.want.z } }; yield* D.taken(spot(pim), W.take, 4); yield* chat(pim, W.ask); s.told = 1; follow(q.id); mine = true; aim(q, W.goal, null);
        while (up < 1) { const dt = yield, w = Math.hypot(b.vx, b.vz); up = Math.max(0, Math.min(1, up + dt * (w > 4.6 ? 0.13 * w / 6 : -0.12))); tally(`Kite<br><b style="font-size:1.5em">${Math.round(up * 43)} ft</b>`); if (w > 1 && w < 4.6 && (low -= dt) < 0) { low = 9; S.say(W.low, 1.2); } }
        tally(); chime(988); kit.murmur('Pim', W.done[0]); yield* chat(null, W.done); mine = false; yield* finish(q, W);
      }
      yield* linger(pim, W);
    },

    // ---- Edie's rolls, to four doors. ----
    *bread(q, W) {
      const s = all[q.id], edie = who('Edie', q.at), doors = q.spots.map(([x, z], i) => { const g = new THREE.Group(), glow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd58a })), roll = solid([[new THREE.SphereGeometry(0.09, 10, 8).scale(1.2, 0.7, 0.9), 0xc98a4a, 0, 0, 0]]); glow.position.y = 1.62; roll.position.y = 1.05; g.roll = roll; roll.visible = !!s.got?.includes(i); g.add(solid([[B(0.1, 1.5, 0.1), WOOD, 0, 0.75, 0.2], [B(0.5, 0.05, 0.34), PALE, 0, 0.96, 0], [B(0.5, 0.05, 0.4), 0xb4372f, 0, 1.5, 0, 0.25]]), glow, roll); return stand(g, x, z, i * 1.4); });
      yield* meet(q, W, edie);
      if (!s.done) { yield* round(q, W.goal, W.drop, 3.4, i => doors[i], function* (i, n, g) { for (let k = 0; k < 3; k++) { sound.tock(0.8); yield* S.wait(0.18); } g.roll.visible = true; yield* S.wait(0.4); yield* S.line(W.doors[n - 1]); }); yield* chat(null, W.done); yield* finish(q, W); }
      yield* linger(edie, W);
    },

    // ---- Three snowmen, whose hats have blown down to the lake. ----
    *hats(q, W) {
      const s = all[q.id], [x, z, f] = q.at, frank = who('Frank', [x + 2.1, z + 0.6, f - 1.2]), COLORS = [0xb8372b, 0x3f6f8a, 0xe9c43a], men = COLORS.map((h, i) => stand(snowman([1, 0.86, 1.08][i], i + 1, true), x - 1.2 + i * 1.15, z + 0.2 * (i % 2), f)), on = k => men.forEach((m, i) => { const g = solid(snowHat(COLORS[i])); m.add(g); void k; }); if (s.done) on();
      yield* meet(q, W, frank);
      if (!s.done) { yield* round(q, W.goal, W.pick, 3.6, (i, got) => { if (got) return null; const g = solid(snowHat(COLORS[i]).map(([a, k, u, y, w]) => [a, k, u, y - 1.49, w])); return stand(g, ...q.spots[i], 0, 0.04); }, function* (i, n, g) { S.drop(g); sound.pickup(); yield; });
        aim(q, W.back, { x, z }); yield* D.taken(spot(frank), W.give, 4); on(); sound.footstep('snow'); chime(659); yield* chat(frank, W.done); yield* finish(q, W); }
      yield* linger(frank, W);
    },

    // ---- Birch for a fire that is fussy. ----
    *wood(q, W) {
      const s = all[q.id], h = machine('ironworks').spots.hammer, x = h.at[0] - 2.8, z = h.at[1], fw = [x - Math.sin(h.yaw) * -1.4, z - Math.cos(h.yaw) * -1.4], ferris = who('Ferris', [fw[0] + Math.cos(h.yaw) * 1.3, fw[1] - Math.sin(h.yaw) * 1.3, h.yaw]);
      const drum = [ferris.want.x + 1.3, ferris.want.z + 0.9], flame = new THREE.Group(), cones = [[0xff7a1c, 0.2, 0.8], [0xffa531, 0.14, 0.6], [0xffd36b, 0.09, 0.42]].map(([color, r, u]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, u, 7).translate(0, u / 2, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })); flame.add(m); return m; }), light = new THREE.PointLight(0xff9a3c, 0, 10, 1.3); light.position.y = 0.6; flame.add(light); stand(solid([[C(0.3, 0.28, 0.72, 14, 1), IRON, 0, 0.36, 0]]), ...drum); stand(flame, ...drum, 0, 0.66); let size = s.done ? 1.3 : 0.4, t = 0; S.par((function* () { for (;;) { t += yield; cones.forEach((m, i) => m.scale.set(size, size * (0.85 + 0.25 * Math.sin(t * (9 + i * 3))), size)); light.intensity = size * (5 + Math.sin(t * 11)); } })());
      yield* meet(q, W, ferris);
      const pile = () => solid(Array.from({ length: 6 }, (_, i) => [C(0.07, 0.07, 0.6, 8).rotateZ(PI / 2), i % 2 ? 0xe9e4d6 : 0xd8d0bc, 0, 0.07 + 0.13 * Math.floor(i / 3), (i % 3 - 1) * 0.15 + 0.05 * Math.floor(i / 3)]));
      if (!s.done) { yield* round(q, W.goal, W.pick, 3.6, (i, got) => got ? null : stand(pile(), ...q.spots[i], i), function* (i, n, g) { S.drop(g); sound.axe?.(); yield* S.wait(0.3); });
        aim(q, W.back, { x: ferris.want.x, z: ferris.want.z }); yield* D.taken(spot(ferris), W.give, 4.5); for (let i = 0; i < 3; i++) { sound.tock(0.7); const a = size; yield* tween(0.35, k => { size = a + 0.32 * k; }); } sound.tone({ noise: true, freq: 420, len: 1.6, vol: 0.1 }); yield* chat(ferris, W.done); yield* finish(q, W); }
      yield* linger(ferris, W);
    },

    // ---- Four bells round the lake, frozen dumb. The last one gets an answer. ----
    *bells(q, W) {
      const s = all[q.id], NOTES = [392, 494, 587, 784], wendell = who('Wendell', q.at), G = s.got ??= [], made = q.spots.map(([x, z], i) => { const g = new THREE.Group(), bell = new THREE.Group(), ice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), new THREE.MeshLambertMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.8, flatShading: true })); bell.add(solid([[C(0.07, 0.17, 0.24, 16), 0xc9a24a, 0, -0.14, 0], [C(0.19, 0.19, 0.03, 16), 0xc9a24a, 0, -0.27, 0], [new THREE.SphereGeometry(0.035, 8, 6), IRON, 0, -0.31, 0]])); bell.position.y = 1.95; ice.position.y = 1.78; ice.scale.y = 1.25; g.add(solid([[B(0.1, 2.2, 0.1), WOOD, -0.42, 1.1, 0], [B(0.1, 2.2, 0.1), WOOD, 0.42, 1.1, 0], [B(1.06, 0.1, 0.12), WOOD, 0, 2.1, 0], [B(1.2, 0.05, 0.5), IRON, 0, 2.24, 0]]), bell, ice); ice.visible = !G.includes(i); g.bell = bell; g.ice = ice; g.n = 0; return stand(g, x, z, i); });
      const ring = (i, vol = 0.09) => { chime(NOTES[i], 2.4, vol); S.par(tween(1.4, k => { made[i].bell.rotation.x = 0.5 * Math.sin(k * 22) * (1 - k); })); }; yield* meet(q, W, wendell);
      if (!s.done) {
        q.spots.forEach(([x, z], i) => { if (G.includes(i)) return; const g = made[i]; let un = null; const next = () => { un = D.offer({ x, z }, W.knock[g.n], () => { un(); g.n++; input.rumble?.(0.4, 0.4, 70); if (g.n < 3) { sound.tock(1); g.ice.scale.multiplyScalar(0.74); g.ice.position.x += 0.05; chime(NOTES[i], 0.25, 0.03); if (g.n === 2) g.ice.visible = false; next(); } else { G.push(i); keep(); ring(i); } }, 3.4); }; next(); });
        while (G.length < 4) { const l = q.spots.filter((p, i) => !G.includes(i)).sort((a, b) => far(...a) - far(...b))[0]; aim(q, W.goal(G.length), { x: l[0], z: l[1] }); yield* S.wait(0.5); }
        yield* S.wait(2); for (const i of [0, 1, 2, 3, 2, 3]) { ring(i, 0.06); yield* S.wait(0.55); } yield* chat(null, W.done); yield* finish(q, W);
      }
      S.par((function* () { for (;;) { yield* S.wait(38 + 30 * Math.random()); const i = Math.floor(Math.random() * 4), d = far(...q.spots[i]); if (d < 190) ring(i, 0.05 * (1 - d / 200)); } })()); yield* linger(wendell, W);
    },
  };
  RUN.sketches2 = RUN.sketches3 = RUN.sketches4 = RUN.sketches; RUN.road = RUN.record;
  // ---- Wrenchberg's other five (snowjobs.js). ----
  const more = q => ({ s: all[q.id], aim: (_, ...a) => aim(q, ...a), finish, meet, chat, far, stand, keep, who, linger, spot, tween, chime, tally, murmur: kit.murmur, people: PEOPLE, iced: c.part === 'slope', part: c.part, done: c.done, open: id => !!list.find(o => o.id === id)?.open(c) });
  for (const [id, f] of Object.entries({ lamp, cans, fish, cocoa, sled: sledding, posters, lost, cones, pig, maypole, express, rolls, throws: cans, ...JULY, ...SEPT, hobday, rae, al, bertil, osamu, ...Object.fromEntries(['cup', 'door', 'cloud', 'basket', 'brollies', 'storm', 'dropped'].map(id => [id, SKYFALL[id]])) })) RUN[id] = (q, W) => f(D, q, W, more(q));

  // Whoever has begun to teach you since you were last told, said once.
  const news = function* () { const known = state.teachers ??= teaching(noted); for (;;) { if (window.school?.shows?.()) for (const n of teaching(noted)) if (!known.includes(n)) { known.push(n); yield* S.wait(6); yield* hush(); S.say(TREE.opened(n), 4.5); keep(); yield* S.wait(5); } yield* S.wait(2); } };
  // One more of the island's nine is on your tree: what it is, and how many that makes.
  const strung = function* () { const seen = new Set(hung(MAP_ID, state, noted)); for (;;) { const l = hung(MAP_ID, state, noted), id = l.find(k => !seen.has(k)); if (id) { seen.add(id); const n = l.length; yield* S.wait(0.6); yield* hush(); S.say(SIDE.strung(SIDE[id]?.thing ?? SIDE.lent[id], n, n < THREE_OF && sends(MAP_ID) ? THREE_OF : NINE[MAP_ID].length), 5); keep(); yield* S.wait(2); } yield* S.wait(0.5); } };
  const going = new Set();
  S.par((function* () {
    while (!S.quiet) yield; if (MAP_ID === 'tutorial') { shelf(D, all); bones(D, { at: list.find(q => q.id === 'signs').at, signs: () => all.signs, folk: kit.folk, who, murmur: kit.murmur, stand, keep, part: c.part, mission: m => { if (m) now.bones = m; else { delete now.bones; unfollow('bones'); } } }); window.yearEvening = c.part === 'dusk'; } S.par(news()); if (spoken('sprout', c)) S.par(sprout(D, { hush, keep })); S.par(keepers(D, { c, now, who, spot, chat, far, stand, keep, hush, chime, tween, bike: bikeFor })); reach(state, c.part, c.step); S.par(drills(D, { now, who, spot, chat, stand, keep, hush, chime, tween })); S.par(mapped(D, { c, hush, keep })); S.par(lending()); if (NINE[MAP_ID]) S.par(strung());
    for (;;) { for (const q of list) if (!going.has(q.id) && (all[q.id]?.done ? q.open(c) && wordsOf(q) !== 'sketches' : q.open(c))) { going.add(q.id); all[q.id] ??= {}; S.par(RUN[q.id](q, SIDE[wordsOf(q)])); } yield* S.wait(1); }
  })());
  // Trees come up as the story goes on (pace.js), all that do at once said once; and a new step that opens more in the ones you have.
  function* lending() {
    for (;;) {
      yield* S.wait(3); const T = state.things, more = up(state), on = isOpen(state, 'bike') && T.step > (T.told ?? 0) && STEPS[T.step].opens.length > 1; if (!more.length && !on) continue;
      if (isOpen(state, 'bike')) T.told = T.step; keep(); yield* hush(); sound.page(); if (more.length) { S.say(GROW.up(more.map(t => t.name)), 5); yield* S.wait(5.5); } if (on) { S.say(GROW.more, 5); yield* S.wait(5); }
    }
  }
  // What you have done on this island, for the missions' Done tab (jobs.js).
  window.yearDone = () => { const W = q => SIDE[wordsOf(q)]; return [...hung(MAP_ID, state, noted).map(id => ({ id: `done:${id}`, group: SIDE.tree, title: SIDE[id]?.name ?? DAY[id]?.title, note: '' })), ...MAP_ID === 'tutorial' && played(state) ? [{ id: 'done:bones', group: SIDE.group, title: SIDE.bones.name, note: '' }] : [], ...list.filter(q => all[q.id]?.done && !NINE[MAP_ID]?.includes(q.id)).map(q => ({ id: `done:${q.id}`, group: SIDE.group, title: W(q).name, note: '' }))]; };
  D.untold = () => [...Object.entries(now).filter(([id]) => MAP_ID === 'tutorial' && !spoken(id, c)).map(([id, o]) => ({ id: `side:${id}`, title: o.title, at: o.at, quiet: true })), ...D.lending?.() ?? []];
  D.sideJobs = () => [...Object.entries(now).filter(([id]) => (!D.apart || D.apart.id === id) && (MAP_ID !== 'tutorial' || spoken(id, c))).map(([id, o]) => ({ id: `side:${id}`, group: o.group ? o.group : MAKERS5.includes(id) ? SIDE.makers : NINE[MAP_ID]?.includes(id) ? sends(MAP_ID) ? SIDE.nine : SIDE.tree : SIDE.group, title: o.title, note: o.note, at: o.at, grow: growsOf(id) })), ...D.apart ? [] : D.grown?.() ?? []];
}
