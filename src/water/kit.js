// What every chapter of Standing Water stands on (docs/water-story.md): two sides, and holes full of water that each show you the other.
//   here    the town you were hired by: the month the scene says, everything the right way round
//   there   the water's side, half a year behind: the same land recolored for that season, another sky and hour, the picture the other way round (signs, chain and all)
// A chapter says what each of its sides is like (SIDES has chapter one's); chapter six has a third.
// Nothing is built twice. The far side is the same land with its colors turned (sky.js wlOther), another sky, and the canvas flipped; a hole shows whichever side you are not on
// (looks.js BELOW). So going through one costs no more than a changed number, and can be done at any speed.
import { handy } from '../owners/scene.js';
import { LIGHT } from '../sky.js';
import { BELOW, MIRROR } from '../looks.js';
import { lendPuddle } from '../world.js';
import { kit as dressed } from '../owners/bike.js';
import { normalise } from '../catalogue.js';
import { buildFor } from '../completes.js';
import { pin, BONE } from '../second/statues.js';
import { nameTag } from '../study/things.js';
import { lantern } from '../second/ch7kit.js';
import * as T from './things.js';
import { through } from '../year/when.js';

const { THREE } = T, PI = Math.PI;
const BRISK = 0.7, upFor = words => 1.35 + words.length * 0.05;   // seconds a line stays up
export const wear = (kit, look) => ({ kit: dressed(kit), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174, ...look } });
const ME = { skin: 3, hair: 'curly', hairColor: 'black', height: 172 };
export const YOU = wear({ top: 'thermal', over: 'slicker', bottoms: 'work-pants', shoes: 'boots' }, ME);
export const NOT_YET = wear({ top: 'thermal', bottoms: 'work-pants', shoes: 'boots' }, ME);
export const SOMEBODY = wear({ head: 'bucket', top: 'thermal', over: 'slicker', bottoms: 'work-pants', shoes: 'boots' }, ME);   // the same jacket. There is only the one.
export const DEE = wear({ head: 'none', top: 'flannel-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 1, hair: 'ponytail', hairColor: 'ginger', height: 169 });
export const WALT = wear({ head: 'mill-cap', top: 'fair-isle', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'moustache', height: 178 });
export const BEA = wear({ top: 'thermal', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots', carry: 'scarf' }, { skin: 4, hair: 'bun', hairColor: 'white', height: 160 });
export const BIKE = normalise({ ...buildFor('antelope') });

// What a side is like. look: sky.js wlOther (0 as the month is, 1 October, 2 winter, 3 November or March, 4 a dry August, 5 spring). sky, wind (mph), hour (null: the scene's), wet: how wet the ground is.
// air: the sky as seen in a hole from the other side, r, g, b as light and how much of it; leaf: the crowns there. flip: the other way round. leads: where its holes go. name: the month, said each time you come out into it.
export const SIDES = {
  here: { name: 'April', look: 0, sky: 'rain', wind: 7, hour: null, wet: 1, air: [0.36, 0.4, 0.44, 0.85], leaf: null, flip: false, leads: 'there' },
  there: { name: 'October', look: 1, sky: 'clear', wind: 3, hour: null, wet: 0.15, air: [0.12, 0.3, 0.72, 0.92], leaf: [0.62, 0.3, 0.05], flip: true, leads: 'here' },
};
export const LEAF = { snow: [0.7, 0.78, 0.9], brown: [0.3, 0.24, 0.17], gold: [0.62, 0.3, 0.05], dry: [0.42, 0.38, 0.12] };

export function water(D, { month = 1.9, sides = {} } = {}) {
  const { S, V, lerp, clamp, ease, height, b, sound, input, state, rand } = D, K = handy(D), canvas = S.renderer.domElement, PW = D.host.pools, U = PW.water.uniforms, W = state.weather;
  state.settings.reflections = true;   // the story is in them, whatever the picture setting says
  const both = [], SIDE = Object.fromEntries([...new Set([...Object.keys(SIDES), ...Object.keys(sides)])].map(k => [k, { ...SIDES[k], ...sides[k] }]));
  const Q = {
    ...K, lane: K.side, there: false, at: 'here', SIDE, holes: [],
    // The scene: the hour, which side it is on. Everything is put right again when the step ends.
    set({ hour = 15, side = 'here', as = YOU, more = null, month: m = month, tools: kit = true } = {}) {
      b.auto = true; D.dress(BIKE, { who: as, mark: g => { if (kit) tools(g); more?.(g); } }); D.host.month(m); Q.hour = hour; both.length = 0; Q.holes = []; Q.side(side);
      S.later(() => { LIGHT.wlOther.value = 0; LIGHT.wlOwn.value.y = -999; BELOW.shows = null; U.beyond.value.set(0, 0, 0, 0); U.beyondGold.value = 0; LIGHT.wlFireHue.value.set(1, 0.4, 0.12); canvas.style.transform = ''; input.mirror = false; });
      S.par((function* () { for (;;) { yield; full(); } })()); full();
    },
    // Houses, fences and the like round a hole: in its picture too, as long as the scene lasts. (In the game itself a puddle leaves them out.)
    mirrored(p, r = 34) {
      const mine = new Set([D.m, D.bare]), got = [];
      for (const o of S.scene.children) if (o.isGroup && ['windows', 'floors', 'solids', 'snow'].some(k => k in o.userData) && !mine.has(o) && !o.layers.isEnabled(MIRROR) && o.layers.isEnabled(0) && Math.hypot(o.position.x - p.x, o.position.z - p.z) < r) o.traverse(m => { if (!m.layers.isEnabled(MIRROR)) { m.layers.enable(MIRROR); got.push(m); } });
      S.later(() => got.forEach(m => m.layers.disable(MIRROR)));
    },
    side(to) {
      const at = Q.at = typeof to === 'string' ? to : to ? 'there' : 'here', w = SIDE[at], o = SIDE[w.leads]; Q.there = w.flip;
      LIGHT.wlOther.value = w.look; BELOW.shows = o.look; U.beyond.value.set(...o.air); U.beyondGold.value = o.leaf ? 1 : 0; if (o.leaf) U.beyondLeaf.value.set(...o.leaf);
      canvas.style.transform = w.flip ? 'scaleX(-1)' : ''; input.mirror = w.flip; D.drag.x = 0;
      D.clock(w.hour ?? Q.hour); D.sky(w.sky, { wind: w.wind, cut: true }); W.wet = w.wet; if (w.sunset !== undefined) D.sunset(w.sunset); for (const f of both) f();
    },
    // Somebody or something that is only on some sides: seen by the eye on its own, and by the water from the side whose holes lead there.
    on(o, sides) { const g = o.g ?? o, f = () => { const now = sides[Q.at], below = sides[SIDE[Q.at].leads]; g.traverse(m => { m.layers.set(0); if (!now) m.layers.disable(0); if (below) m.layers.enable(MIRROR); }); }; both.push(f); f(); return o; },
    // A hole full of water. p: places.js. size(k): how much of it is left.
    hole(p) {
      const s = Math.sin(p.heading), c = Math.cos(p.heading), pos = [], rim = [], wood = [], idx = [], N = 24, rings = [0.35, 0.7, 1], y = height(p.x, p.z) + 0.02;
      const at = (u, v, k) => { const x = s * u + c * v, z = c * u - s * v; pos.push(x, height(p.x + x, p.z + z) + 0.025 - y, z); rim.push(k); wood.push(0); };
      at(0, 0, 0); for (const k of rings) for (let i = 0; i < N; i++) { const t = i / N * PI * 2, w = k === 1 ? 1 + 0.05 * Math.sin(t * 3 + p.x) + 0.04 * Math.sin(t * 5 + p.z) : 1; at(Math.cos(t) * p.a * k * w, Math.sin(t) * p.b * k * w, k); }
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(0, 1 + j, 1 + i); for (let r = 0; r < rings.length - 1; r++) { const a = 1 + r * N; idx.push(a + i, a + j, a + N + j, a + i, a + N + j, a + N + i); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1)); geo.setAttribute('wood', new THREE.Float32BufferAttribute(wood, 1)); geo.setIndex(idx); geo.computeVertexNormals();
      const m = S.add(new THREE.Mesh(geo, PW.water)), pd = { deep: 0.07, ...p, y }, off = lendPuddle(pd); m.position.set(p.x, y, p.z); m.receiveShadow = true; PW.list.push(pd);
      const H = { m, pd, was: true, small: p.small, over: false, size(k) { m.visible = k > 0.02; m.scale.set(k, 1, k); pd.a = Math.max(0.01, p.a * k); pd.b = Math.max(0.01, p.b * k); if (k <= 0.02) H.dry(); }, dry() { if (H.over) return; H.over = true; off(); const i = PW.list.indexOf(pd); if (i >= 0) PW.list.splice(i, 1); Q.holes = Q.holes.filter(h => h !== H); m.visible = false; } };
      S.later(() => { H.dry(); geo.dispose(); }); Q.holes.push(H); return H;
    },
    // A dark sheet in a hole, drawn after the ground and the trails and before its water: on pale ground the ground would else drown the picture.
    dark(H) {
      const g = H.m.geometry, rim = g.getAttribute('rim'), c = [], d = new THREE.BufferGeometry(); for (let i = 0; i < rim.count; i++) c.push(0.05, 0.06, 0.07, 0.94 * Math.min(1, (1 - rim.getX(i)) * 3));
      d.setAttribute('position', g.getAttribute('position')); d.setIndex(g.index); d.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
      const m = new THREE.Mesh(d, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.y = 0.01; H.m.renderOrder = 1; m.renderOrder = 0.5; H.m.add(m); S.later(() => { d.dispose(); m.material.dispose(); }); return H;
    },
    // Riding through one, near enough its middle and not at a crawl: over to the other side. Gives back the hole. For a ride's during().
    // want: the one this ride is for, which takes you at any speed at all: somebody who brakes for it is in it all the same.
    through(want = null) {
      const v = Math.hypot(b.vx, b.vz); let got = null;
      for (const H of Q.holes) { const { x, z, heading, a, b: w } = H.pd, dx = b.x - x, dz = b.z - z, s = Math.sin(heading), c = Math.cos(heading), more = H.kind ?? 0, r = Math.hypot((dx * s + dz * c) / (a + more), (dx * c - dz * s) / (w + more)); if (r > 1.5) H.was = false; else if (r < 0.8 && !H.was && !H.small && (v > 2 || H === want)) got = H; }
      if (got) Q.go(got); return got;
    },
    go(H) { H.was = true; Q.wash(clamp(Math.hypot(b.vx, b.vz) / 8, 0.5, 1)); Q.side(SIDE[Q.at].leads); Q.month(); Q.wet(true); input.rumble(0.6, 0.9, 160); },
    // Which month this is, large for a moment: how far a hole goes is never left to be guessed.
    wet(on) { wet = on; if (on) drops ??= drip(); },
    month(words = SIDE[Q.at].name, top = '19vh') {
      if (!words) return; said?.remove(); const o = said = document.createElement('div'); o.textContent = words; through(o, words, SIDE[Q.at].hour ?? Q.hour, D.state.year); o.style.cssText = `position:absolute;left:0;right:0;top:${top};text-align:center;font-size:clamp(26px,6vh,64px);font-weight:700;text-shadow:0 2px 18px #000a;opacity:0;pointer-events:none`; S.root.append(o);
      S.par((function* () { for (let t = 0; t < 2;) { t += yield; o.style.opacity = Math.min(1, t * 6) * clamp((2 - t) / 0.6); } o.remove(); })()); S.later(() => o.remove());
    },
    // A ride that ends in one: along the way and into H, where the way shown stops too. Ridden round, and it is ridden once more from a little way back; that time
    // passing it at all is in it, so nobody is sent back twice (Finn, 2026-12-26, at Emil's hole in the ice: "you get trapped in a loop"). easy: how wide of it still
    // counts the first time, in meters. floor: the arrows lie no lower than this. after: how far on it rolls, in seconds, once through. held(dt): what is carried, for while it does.
    *into({ way, H, name, lesson = null, during = null, words = 'In it. Not round it.', after = 0.6, back = 34, set: put = true, change = null, easy = 0, floor = undefined, edge = undefined, held = null }) {
      let over = false, missed = false, first = true; const { x, z } = H.pd, N = way.length, n = way.reduce((q, a, i) => Math.hypot(a[0] - x, a[1] - z) < Math.hypot(way[q][0] - x, way[q][1] - z) ? i : q, 0), [px, pz] = way[Math.max(0, n - 3)], [qx, qz] = way[Math.min(N - 1, n + 1)], l = Math.hypot(qx - px, qz - pz), s = (qx - px) / l, c = (qz - pz) / l;
      const to = [...way.slice(0, n), [x, z]]; let k0 = 0; while (k0 < n && (n - k0) * 2 > back) k0++; H.kind = 0.6;
      for (;;) {
        missed = false; yield* D.rideTo({ way: first ? to : to.slice(k0), name, within: 0.5, stop: false, floor, edge, set: first ? put : true, change, lesson: first ? lesson : null, until: () => over || missed, during: (dt, i, k) => {
          during?.(dt, i, (first ? k : k + k0) / N); if (Q.through(H) === H) { over = true; return; }
          const dx = b.x - x, dz = b.z - z, on = dx * s + dz * c, d = Math.hypot(dx, dz); if (d < 16 && on > (d < (first ? easy : 16) ? 0 : 4.5)) { if (d < (first ? easy : 16)) { Q.go(H); over = true; } else missed = true; } } });
        if (!over && !missed) { Q.go(H); over = true; }   // as near as the way goes
        if (over) break; first = false; yield* S.fade(1, 0.35); if (words) yield* Q.gail(words); H.was = false; H.kind = 3; S.par(S.fade(0, 0.5));
      }
      for (let t = 0; t < after;) { const dt = yield; t += dt; D.ride(dt); D.chase(dt); held?.(dt); }
    },
    // A road down through one after another, each of them meant (chapter one's, holes.js and year/book.js; Finn, 2026-12-28: "if you go off the road on the downhill thing with the puddles, make it so you pop back on
    // the road", and of missing one: "it gets a little weird. make sure that's fixed"). They are taken in order, so the side you are on is always the one the story thinks: on the road, passing one is being in it; off the
    // road, or wide of one, and you are put back a little way before it. Wide of the same one again, and it counts. holes: in the order they come. each(n): through the nth. words: said when one was missed.
    *descent({ way, holes, name, lesson = null, each = null, words = 'In it. Not round it.', wide = 5, edge = 9 }) {
      const at = holes.map(({ pd }) => way.reduce((q, a, i) => Math.hypot(a[0] - pd.x, a[1] - pd.z) < Math.hypot(way[q][0] - pd.x, way[q][1] - pd.z) ? i : q, 0)), missed = new Set(); let n = 0, pull = null;
      const back = k => Math.max(n ? at[n - 1] + 4 : 0, Math.min(k, at[n] - 9)), through = () => { n++; each?.(n); };      // (never to where the last one would be ridden into again)
      while (n < holes.length) yield* D.rideTo({ way, name, within: 0.5, stop: false, edge, back, lesson, set: n === 0, until: () => n >= holes.length, lost: () => { const k = pull; pull = null; return k; }, during: (dt, i, k) => {
        const H = holes[n]; if (!H) return; for (const o of holes) if (o !== H) o.was = true;
        if (Q.through(H) === H) return through();
        const [px, pz] = way[Math.max(0, at[n] - 2)], [qx, qz] = way[Math.min(way.length - 1, at[n] + 2)], l = Math.hypot(qx - px, qz - pz), s = (qx - px) / l, c = (qz - pz) / l, dx = b.x - H.pd.x, dz = b.z - H.pd.z, on = dx * s + dz * c, side = Math.abs(dx * c - dz * s);
        if (on > 0 && on < 14 && side < (missed.has(H) ? 16 : wide)) { Q.go(H); return through(); }
        if (on > 0 && on < 14 && side < 16 || k > at[n] + 9) { missed.add(H); pull = back(at[n] - 14); Q.says(words); }      // round it, or across a bend and past it
      } });
    },
    // The crew's lean-to in the square, with what hangs in it: there on the way to it and on the way from it too, not only once you stand in it. full: false: what was on the nails is taken.
    leanto(full = true) {
      const p = D.P.shed, o = S.add(T.shed()); o.position.copy(D.ground(p.x, p.z)); o.rotation.y = p.face; o.updateMatrixWorld(true); const at = (x, y, z) => o.localToWorld(V(x, y, z));
      const hang = (t, x, y, z = -0.52) => { S.add(t); t.position.copy(at(x, y, z)); t.rotation.y = p.face; return t; }; return full ? { o, at, jacket: hang(T.jacket(), -0.75, 1.68), radio: hang(T.radio(), -0.02, 1.6), list: hang(T.list('new hire', D.P.threeIs), 0.6, 1.53) } : { o, at };
    },
    // The two chairs by the second hole. first, second: which sides each is on; who sits is the scene's.
    chairs(first = { here: true, there: true }, second = { there: true }) {
      const p = D.P.walt, a = D.off(p, 0, 0.42), c = D.off(p, 0, -0.42), put = (o, q, web, other) => { const m = S.add(T.lawnChair(web, other)); m.position.copy(q); m.rotation.y = p.face; return Q.on(m, o); };
      return { p, a, c, one: put(first, a), two: put(second, c, 0xc9603f), sat: { sit: 1, seat: 0.42, feet: [0, 0.42] } };
    },
    // Up out of a chair and a step clear of it: standing where they sat, their legs come through the seat.
    rise(F, d = 0.5) { if (!F.want.sit) return; F.want.sit = 0; F.want.x += Math.sin(F.want.face) * d; F.want.z += Math.cos(F.want.face) * d; },
    // Somebody on the rack behind you, their hands at your sides. lean: how they sit. Call what it gives once the bike has moved, each frame.
    // glide: carried, not walking: without it the shoulders swing as at a run, and the arms flap between them and where the hands are (Finn, 2027-01-01, of Emil's right arm).
    aboard(F, { back = 0.6, seat = 0.84, hands = [[-0.17, 1.12, 0.4], [0.17, 1.12, 0.4]] } = {}) {
      Object.assign(F.want, { sit: 1, seat, feet: [0.34, 0.2], hands, glide: true }); const p = V(0, 0, 0), lay = () => { const g = D.m; if (!g) return; g.updateMatrixWorld(); g.localToWorld(p.set(0, 0, -back)); F.g.position.copy(p); F.g.quaternion.copy(g.quaternion); F.g.updateMatrixWorld(true); };
      const was = F.tick; F.tick = () => { F.want.x = b.x; F.want.z = b.z; lay(); }; S.later(() => { F.tick = was; }); return lay;
    },
    // A light somewhere: a lantern (amber), or a day coming up out of a hole. at(v): where, each frame; k(): how bright.
    light(at, k = () => 1, hue = [1, 0.4, 0.12], bare = false) { const p = V(0, 0, 0); LIGHT.wlFireHue.value.set(...hue); let on = true; S.par((function* () { while (on) { yield; at(p); D.host.fire([p.x, p.y, p.z, k(), bare]); } D.host.fire(null); })()); return { off() { on = false; D.host.fire(null); }, hue: (...h) => LIGHT.wlFireHue.value.set(...h) }; },
    lantern(k = 1) { const L = lantern(); L.lit(k); S.add(L.root); return L; },
    // Rain coming up: what falls into a hole on its far side comes out of it on this one, and drops back round it.
    uprain(p, n = 150, tall = 2.6) {
      const g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xcfe0e8, transparent: true, opacity: 0.75, depthWrite: false }), n)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = V(0, 1, 0), d = V(0, 0, 0), y = height(p.x, p.z); g.frustumCulled = false; let k = 0;
      const one = o => { const a = rand() * PI * 2, r = Math.sqrt(rand()) * Math.min(p.a, p.b) * 0.85, v = Math.sqrt(2 * 9.8 * tall * (0.35 + 0.65 * rand())); o.p.set(p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r); o.v.set(Math.cos(a) * r * 0.5, v, Math.sin(a) * r * 0.5); o.r = 0.004 + 0.006 * rand(); return o; }, L = Array.from({ length: n }, () => ({ ...one({ p: V(0, 0, 0), v: V(0, 0, 0) }), wait: rand() * 1.5 }));
      S.par((function* () { for (;;) { const dt = yield; L.forEach((o, i) => { if (o.wait > 0) o.wait -= dt; else { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < y - 0.05) { one(o); o.wait = rand() * 0.25; } } const on = o.wait > 0 ? 0 : o.r * k; m.compose(o.p, q.setFromUnitVectors(up, d.copy(o.v).normalize()), s.set(on, on * (2 + Math.abs(o.v.y) * 0.9), on)); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } })());
      return v => { k = v; };
    },
    // A sheet of water over everything for a moment, and what runs down after it.
    wash(k = 1, secs = 0.55) {
      sound.dip(0, 1, 1); sound.tone({ type: 'sine', freq: 180, to: 60, len: 0.5, vol: 0.09 * k }); sound.footstep('water');
      const o = document.createElement('div'); o.style.cssText = 'position:absolute;inset:0;overflow:hidden'; o.innerHTML = '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 78%,#f4fafb,#c9dde4 45%,#8fb2c0)"></div>' + Array.from({ length: 16 }, () => { const w = 6 + rand() * 16; return `<i style="position:absolute;left:${(rand() * 100).toFixed(1)}%;top:${(rand() * 62).toFixed(1)}%;width:${w.toFixed(0)}px;height:${(w * (1.6 + rand() * 3)).toFixed(0)}px;border-radius:50% 50% 50% 50%/30% 30% 70% 70%;background:linear-gradient(#ffffff22,#ffffff99);opacity:.8"></i>`; }).join('');
      S.root.insertBefore(o, S.el.black); const sheet = o.firstChild, drops = [...o.querySelectorAll('i')].map(e => [e, 20 + rand() * 60]); sheet.style.opacity = 0.97 * k;
      S.par((function* () { for (let t = 0; t < 2.4;) { t += yield; sheet.style.opacity = 0.97 * k * Math.max(0, 1 - ease(t / secs)); for (const [e, v] of drops) { e.style.transform = `translateY(${(v * t * t * 1.5).toFixed(0)}px)`; e.style.opacity = 0.8 * Math.max(0, 1 - t / 2.3); } } o.remove(); })()); S.later(() => o.remove());
    },
    // A sheet of it thrown up from a point, over whoever is that way.
    sheet(from, way, n = 170, v = 6) {
      const g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xc4d6dc, transparent: true, opacity: 0.8, depthWrite: false }), n)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), up = V(0, 1, 0), d = V(0, 0, 0); g.frustumCulled = false;
      const L = Array.from({ length: n }, () => ({ p: V(from.x + (rand() - 0.5) * 0.9, from.y, from.z + (rand() - 0.5) * 0.9), v: V(way.x * v * (0.3 + rand()) + (rand() - 0.5) * 3, 2 + rand() * 3.6, way.z * v * (0.3 + rand()) + (rand() - 0.5) * 3), r: 0.012 + 0.03 * rand() ** 2 }));
      S.par((function* () { for (let t = 0; t < 1.6;) { const dt = yield; t += dt; L.forEach((o, i) => { o.v.y -= 9.8 * dt; o.p.addScaledVector(o.v, dt); const on = o.p.y > from.y - 0.1 ? o.r : 0; m.compose(o.p, q.setFromUnitVectors(up, d.copy(o.v).normalize()), s.set(on, on * 2.6, on)); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } S.drop(g); })());
    },
    // A ring on the water, with a drip.
    drip(x, z, hard = 0.6) { const w = U.wakes.value; w[Math.floor(rand() * w.length)].set(x, z, 0, hard); sound.dip(0, 2, 0); },
    // Round a point, as somebody at `face` sees it: r to the right, f ahead, up off the ground.
    frame: (p, face) => (r, f, up = 0) => { const s = Math.sin(face), c = Math.cos(face), x = p.x + s * f - c * r, z = p.z + c * f + s * r; return V(x, height(x, z) + up, z); },
    flat(o, p, up = 0.03) { o.traverse(m => { m.receiveShadow = false; }); o.position.set(p.x, height(p.x, p.z) + up, p.z); o.quaternion.setFromUnitVectors(V(0, 1, 0), V(height(p.x - 1, p.z) - height(p.x + 1, p.z), 2, height(p.x, p.z - 1) - height(p.x, p.z + 1)).normalize()); return o; },
    // Gravel into a hole, by the shovel: back to the heap, forward over the water (chapter one's, holes.js, for any hole). H: the hole; from, to: where it digs and where it throws; n: how many loads it takes; each(i, k): after load i, k of it filled.
    *fill(E, H, { from, to, heap = null, patch = null, n = 3, each = null, colors = {} }) {
      const arm = Q.hand({ sleeve: 0xe3b52e, skin: 0xc98f68, ...colors }), arm2 = Q.hand({ sleeve: 0xe3b52e, skin: 0xc98f68, ...colors, s: 1 }), sh = S.add(T.shovel()), up = V(0, 1, 0), blade = V(0, 0, 0), top = V(0, 0, 0), d = V(0, 0, 0), roll = new THREE.Quaternion(); let k = 0.55, loaded = false, done = 0, told = '', size = 1; D.drag.y = 0; if (patch) patch.visible = false;
      while (done < n) {
        const dt = yield; k = clamp(k + Q.pull() * 2.1 * dt, 0, 1); const e = ease(k), tip = loaded ? clamp((k - 0.8) / 0.2, 0, 1) : 0; blade.lerpVectors(from, to, e); blade.y += 0.22 * Math.sin(k * PI); top.copy(E.p(lerp(0.34, 0.12, e), lerp(-0.4, -0.36, e), 0.42)); d.subVectors(top, blade).normalize(); sh.quaternion.setFromUnitVectors(up, d).multiply(roll.setFromAxisAngle(up, PI * 0.9 * tip)); sh.position.copy(blade); sh.updateMatrixWorld();
        arm.grip(sh.localToWorld(V(0, 1.24, 0)), E.p(0.5, -0.55, -0.05), d, 0.02, 0.7); arm2.grip(sh.localToWorld(V(0, 0.8, 0)), E.p(-0.35, -0.6, 0.12), d, 0.018, 0.7);
        if (!loaded && k < 0.06) { loaded = true; sh.load.visible = true; sound.footstep('gravel'); sound.footstep('gravel'); heap?.scale.multiplyScalar(0.88); }
        if (loaded && k > 0.94) { loaded = false; sh.load.visible = false; done++; sound.footstep('gravel'); if (done < n) sound.dip(0, 2, 0); Q.drip(H.pd.x, H.pd.z, 0.8); if (patch) patch.visible = true; const a = size, z = done === n ? 0 : 1 - 0.75 * (done / n) ** 1.4, me = done; S.par((function* () { for (let t = 0; t < 0.6;) { t += yield; size = lerp(a, z, ease(t / 0.6)); H.size(size); } })()); each?.(me, me / n); }
        const now = `${loaded}${input.using}`; if (told !== now) { told = now; Q.tell(!loaded, loaded ? 'Throw it in' : 'Dig into the gravel'); }
      }
      S.hint(); yield* S.wait(0.5); arm.hide(); arm2.hide(); S.drop(sh);
    },
    // And down with the tamper, n times. each(i): as it lands.
    *tamp(E, at, { n = 3, step = 0.3, each = null, colors = {} } = {}) {
      const arm = Q.hand({ sleeve: 0xe3b52e, skin: 0xc98f68, ...colors }), arm2 = Q.hand({ sleeve: 0xe3b52e, skin: 0xc98f68, ...colors, s: 1 }), ta = S.add(T.tamper()), up = V(0, 1, 0), blade = V(0, 0, 0), top = V(0, 0, 0), d = V(0, 0, 0); let q = 0.2, armed = false, i = 0, told = ''; D.drag.y = 0;
      while (i < n) {
        const dt = yield, want = Q.pull(); q = clamp(q + want * (want < -0.3 && armed ? 5.5 : 2) * dt, 0, 1); if (q > 0.85) armed = true; blade.copy(at).addScaledVector(E.r, (i - (n - 1) / 2) * step); blade.y += 0.03 + 0.3 * ease(q); top.copy(blade).add(up).addScaledVector(E.f, -0.12); d.subVectors(top, blade).normalize(); ta.quaternion.setFromUnitVectors(up, d); ta.position.copy(blade); ta.updateMatrixWorld(); arm.grip(ta.localToWorld(V(0, 1.05, 0)), E.p(0.5, -0.6, 0), d, 0.02, 0.7); arm2.grip(ta.localToWorld(V(0, 0.8, 0)), E.p(-0.4, -0.65, 0.05), d, 0.02, 0.7);
        if (armed && q < 0.04) { armed = false; i++; E.kick = -0.02; S.par((function* () { yield* S.wait(0.08); E.kick = 0; })()); sound.tone({ type: 'sine', freq: 92, to: 42, len: 0.16, vol: 0.2 }); sound.footstep('gravel'); input.rumble(0.8, 0.3, 90); each?.(i); }
        const now = `${armed}${input.using}`; if (told !== now) { told = now; Q.tell(armed, armed ? 'Bring it down' : 'Lift the tamper'); }
      }
      S.hint(); yield* S.wait(0.5); arm.hide(); arm2.hide(); S.drop(ta);
    },
    // The radio on your collar.
    // Few words, and on to the next (Finn, 2026-12-26: "much too long"): a line stays up a little less long than in the other stories, and a pause between two (a number) is 0.7 of what is written.
    *gail(...all) { for (const l of all) { if (typeof l === 'number') { yield* S.wait(l * BRISK); continue; } hiss(); yield* S.line(`Gail: ${l}`, upFor(l)); } },
    says(l) { hiss(); S.say(`Gail: ${l}`); },
    *lines(...all) { for (const l of all) typeof l === 'number' ? yield* S.wait(l * BRISK) : yield* S.line(l, upFor(l.replace(/^\w+: /, ''))); },
    hiss: () => hiss(),
    eyes(E, slow) { return K.eyes(E, slow); },
    // The eyes go somewhere else, and look at a point as they do.
    *move(E, { x = E.at.x, y = E.at.y, z = E.at.z } = {}, look = null, secs = 1.2, fov = E.fov) { const a = E.at.clone(), c = V(x, y, z), y0 = E.yaw, p0 = E.pitch, f0 = E.fov, was = E.slow; E.slow = 0; const dx = look ? look.x - x : 0, dz = look ? look.z - z : 0, y1 = look ? y0 + D.wrap(Math.atan2(dx, dz) - y0) : y0, p1 = look ? Math.atan2(look.y - y, Math.hypot(dx, dz)) : p0;
      for (let t = 0; t < secs;) { t += yield; const k = ease(t / secs); E.at.lerpVectors(a, c, k); E.yaw = lerp(y0, y1, k); E.pitch = lerp(p0, p1, k); E.fov = lerp(f0, fov, k); } E.slow = was; },
    // Held up and read, till the button (as the student's problem sets are, study/kit.js). first: what is done with it before that.
    *read(E, arm, o, words = 'Put it away', { far = 0.32, x = 0.02, y = -0.02, half = 0.09, turn = 0, first = null } = {}) {
      S.add(o); let k = 0, down = false, on = true; const hold = dt => { k = clamp(k + (down ? -dt : dt) * 2.4, 0, 1); const e = ease(k); o.position.copy(E.p(x, lerp(-0.5, y, e), far)); o.quaternion.copy(D.camera.quaternion); o.rotateX(lerp(-0.9, -0.05, e)); o.rotateZ(turn); arm.grip(E.p(x + half, lerp(-0.5, y, e) - 0.09, far - 0.004), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); };
      S.par((function* () { while (on) { const dt = yield; if (on) hold(dt); } })()); yield* S.wait(0.7); if (first) yield* first(); yield* S.press(words); down = true; yield* S.wait(0.45); on = false; arm.hide(); o.visible = false;
    },
    // Up and down by the stick, the keys or a finger: -1 to 1.
    pull() { const y = D.drag.y; D.drag.y = 0; return input.using === 'touch' ? clamp(-y * 0.09, -3, 3) : input.stick.y; },
    tell(down, words) { S.hint(input.using === 'touch' ? `<b>Swipe ${down ? 'down' : 'up'}</b>${words}` : `<b>${{ pad: ['Stick back', 'Stick forward'], keys: ['S', 'W'] }[input.using][down ? 0 : 1]}</b>${words}`); },
    // Something long held in somebody's two hands, as they hold it: from the lower hand up through the other.
    held(F, o, along = 0.4, dir = 1) { const p = V(0, 0, 0), q = V(0, 0, 0), up = V(0, 1, 0); S.par((function* () { for (;;) { yield; F.hand(0, p); F.hand(1, q); const d = q.clone().sub(p).multiplyScalar(dir).normalize(); o.quaternion.setFromUnitVectors(up, d); o.position.copy(dir > 0 ? p : q).addScaledVector(d, -along); } })()); return o; },
    face(F, p) { F.want.face = D.toward(F.want.x, F.want.z, p.x, p.z); F.see(p); },
    // Eyes that have somebody's face a little above the middle, on a slope too: looked over, they stood behind their own words.
    level(E, F, k = 0.13) { const h = Q.head(F), p = Math.atan2(h.y - E.at.y, Math.hypot(h.x - E.at.x, h.z - E.at.z)) - k; E.pitch = p; E.face(E.yaw, p); },
    head: F => V(F.want.x, (F.y ?? height(F.want.x, F.want.z)) + (F.want.sit ? 1.2 : 1.5), F.want.z),
    tag(F, words) { return pin(F, BONE.chest, nameTag(words), [-0.07, 0.36, 0.2], [-0.08, 0, 0]); },
  };
  let said = null, drops = null, wet = false;
  // Whoever has been through one drips for the rest of the ride: wet is what gets you home (docs/water-story.md, the rules).
  const drip = () => {
    const n = 26, g = S.add(new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xd5e8ef, transparent: true, opacity: 0.85, depthWrite: false }), n)), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(0, 0, 0), L = Array.from({ length: n }, () => ({ p: V(0, -99, 0), v: 0, wait: rand() * 0.6 })); g.frustumCulled = false;
    S.par((function* () { for (;;) { const dt = yield; g.visible = wet && !!D.m?.visible; L.forEach((o, i) => { if ((o.wait -= dt) < 0) { o.wait = 0.45 + rand() * 0.4; o.v = 0; o.p.set(b.x + (rand() - 0.5) * 0.7, b.y + 0.5 + rand() * 0.8, b.z + (rand() - 0.5) * 0.7); } o.v += 9.8 * dt; o.p.y -= o.v * dt; const r = o.p.y > b.y ? 0.013 : 0; m.compose(o.p, q, s.set(r, r * 3, r)); g.setMatrixAt(i, m); }); g.instanceMatrix.needsUpdate = true; } })()); return g;
  };
  S.water = Q;   // for the bots that play it
  const full = () => { W.puddles = b.puddles = 1; b.puddleIce = false; b.wet = W.wet; LIGHT.wlOwn.value.set(b.x, b.y + 0.9, b.z); };
  const hiss = () => { sound.tone({ type: 'sawtooth', freq: 2600, to: 2300, len: 0.09, vol: 0.02, noise: 1 }); sound.tone({ type: 'square', freq: 1180, len: 0.03, vol: 0.006, at: 0.09 }); };
  // Shovel and tamper, strapped along the frame.
  const tools = g => { const q = g.userData.body; if (!q) return; const a = T.shovel(), c = T.tamper(); a.position.set(0.1, 0.62, -0.78); a.rotation.set(PI / 2 - 0.08, 0, 0); c.position.set(-0.1, 0.62, -0.72); c.rotation.set(PI / 2 - 0.08, 0, 0); q.add(a, c); };
  return Q;
}
