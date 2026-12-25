// Buildings and street pieces of our own (map id homespoke: the second story's town). A building in a map with `own: 'kind'` is drawn by the maker of
// that kind instead of main.js's plain house; `places.pieces` are the things that stand about: the square, poles, lamps, walls, docks. This
// file finds the makers, stands what they make on the land, and each frame passes on the hour and the snow. Where each floor and wall is comes from
// ownSizes.js (world.js, floors.js). A kind nobody has made is left to main.js, and only maps that have any load this.
//
// Windows: of an evening most houses light a few and put them out one by one. The story may take a house over: `hold(id)` and its windows stay as
// they are set, `hold(id, false)` gives them back. window.ownTown has it all, by the building's place in world.BUILDINGS, and by story name (`at`).
import * as THREE from 'three';
import * as world from './world.js';
import { createSpill } from './spill.js';
import { PLOTS, LAID, plotAt } from './homePlots.js';

const FILES = ['./homeMesh.js', './townhouses.js', './publicMesh.js', './countryBuildings.js', './homeMill.js', './homeHarbour.js', './homeCorner.js', './homeLanding.js', './homeMeadows.js', './homeSwamp.js', './homeYards.js', './homeCountry.js', './homeDesert.js', './smallPlacesMesh.js'];
const mods = await Promise.all(FILES.map(f => import(f).catch(e => (console.warn('own buildings:', f, e.message), {}))));
const OWN = Object.assign({}, ...mods.map(m => m.OWN)), M = Object.assign({}, ...mods);
export const has = kind => !!OWN[kind];

const FOOT = new THREE.MeshLambertMaterial({ color: 0x8d8778 });
const bare = (x, z) => world.height(x, z, false);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const yawOf = ([fx, fz]) => Math.atan2(fx, fz);
// The light a building's ground floor lays on the street (spill.js): a patch for every window and door, out past whatever porch it looks over (a floor marked
// `open`, the station's platform, has it from the wall). Its colour and how bright it is are read off the window itself, so dusk, shutting time and whatever the story does to a window need nothing more.
const AMBER = [1, 0.72, 0.42];      // laid over a blue evening the lamps' own colour came out white
const spillOf = (g, floors = []) => {
  const list = (g.userData.windows ?? []).filter(w => w.y - w.h / 2 < 2.1 && w.y < 3.3 && w.w > 0.3).map(w => {
    const out = [Math.sin(w.face), Math.cos(w.face)], on = e => floors.some(f => f.y > 0.25 && f.y < 1.5 && !f.steps && !f.open && Math.abs(w.x + out[0] * e - f.x) < f.w / 2 && Math.abs(w.z + out[1] * e - f.z) < f.d / 2); let past = 0;
    while (past < 4 && on(past + 0.3)) past += 0.2;
    const far = w.shop ? Math.min(8.5, 2.4 + w.h * 2.4) : Math.min(5, 1.8 + w.h * 1.6);      // a shop's reaches the middle of the street
    return { at: [w.x + out[0] * past, w.z + out[1] * past], w: w.w, d: far - past * 0.4, turn: w.face, spread: w.shop ? 1.9 : 1.7, gain: (w.shop ? 0.6 : 0.42) * (past ? 0.7 : 1), cols: w.w > 0.8 ? Math.max(2, Math.round(w.w / 0.75)) : 0, rows: 2,
      get on() { return w.on ?? 0; }, get color() { return w.tint?.map((c, i) => c * AMBER[i]) ?? null; } };
  });
  Object.defineProperty(list, 'stamp', { get: () => g.userData.told ?? 0 });
  return list;
};
// And the round pool under each lamp of a street.
const poolsOf = g => {
  const list = g.userData.lamps.map(l => ({ at: [l.at.x, l.at.z], r: 5, gain: 0.2, color: l.color.map((c, i) => c * AMBER[i]), get on() { return l.now ?? 0; } }));
  Object.defineProperty(list, 'stamp', { get: () => g.userData.told ?? 0 });
  return list;
};
// Pieces, each made of what the map says about it: [x, y, z] points are in the world, and the group then stands at the world's middle.
const on = (points, up = 0) => points.map(([x, z, ...r]) => [x, bare(x, z) + up, z, ...r]);
const PIECES = {
  square: () => M.squareSet?.(), busStop: () => M.busStop?.(), streetLamp: () => M.streetLamp?.(), parkBench: () => M.parkBench?.(), overlook: () => M.overlook?.(),
  trailSign: o => M.trailSign?.(o.words), lakeDock: o => M.lakeDock?.(o.length, { water: o.water }), hayBales: o => M.hayBales?.(o.n, o.seed), orchardLadder: () => M.orchardLadder?.(),
  corner: (o, _, x, z) => M.corner?.({ path: o.path, at: { x, z }, height: bare, half: o.half }),
  busSign: () => M.busSign?.(),
  greatOak: o => M.greatOak?.(o), boulders: o => M.boulders?.(o), picnicTable: o => M.picnicTable?.(o), kites: o => M.kites?.(o), topFlags: o => M.topFlags?.(o),
  flowerDrift: (o, _, x, z) => M.flowerDrift?.({ ...o, ground: (dx, dz) => bare(x + dx, z + dz) - bare(x, z) }),
  boulderPile: o => M.boulderPile?.(o), badlandRidge: (o, _, x, z) => M.badlandRidge?.({ ...o, ground: (u, v) => bare(x + u * Math.cos(o.yaw) + v * Math.sin(o.yaw), z - u * Math.sin(o.yaw) + v * Math.cos(o.yaw)) - bare(x, z) }),
  dryLake: (o, _, x, z) => M.dryLake?.({ ...o, ground: (u, v) => bare(x + u, z + v) - bare(x, z) }),
  heather: (o, _, x, z) => M.heather?.({ ...o, ground: (dx, dz) => bare(x + dx, z + dz) - bare(x, z) }),
  yards: (o, _, x, z) => M.yards?.({ lots: o.lots, at: { x, z }, ground: bare, road: (a, b) => world.surfaceAt(a, b) === 'road' }),
  swamp: (o, _, x, z) => {                              // stands with its water where the pond's is, clear of the boardwalk
    const under = (dx, dz, r = 0) => (o.walk ?? []).some(([a, b, c, e]) => Math.abs(x + dx - a) < c + r && Math.abs(z + dz - b) < e + r);
    const i = world.WATERS.findIndex(w => w.name === o.pond), W = world.WATERS[i]; if (!W) return null;
    return M.swamp?.({ ...o, shape: W.p.map((v, k) => v - (k % 2 ? z : x)), level: W.y - bare(x, z), clear: under, frozen: () => world.iced(i), wet: (dx, dz) => world.waterAt(x + dx, z + dz) === i || under(dx, dz, -1) });
  },
  footLog: o => M.footLog?.(o.length),
  stoneWall: o => M.stoneWall?.(o.points, { ground: bare, seed: o.seed }), splitRail: o => M.splitRail?.(o.points, { ground: bare, seed: o.seed }), fence: o => M.fence?.(o.line, { height: bare, gate: o.gate, color: o.color, seed: o.seed }),
  lampposts: o => M.lampposts?.(on(o.points)), poles: (o, homes) => M.poles?.(on(o.points), homes),
};

export function buildOwn({ mirror }) {
  const all = [], houses = new Map(), byNumber = [], pieces = {};
  const place = (g, x, y, z, yaw) => {
    g.position.set(x, y, z); g.rotation.y = yaw; g.updateMatrixWorld(true);
    g.traverse(o => { if (o.isMesh && !o.userData.noMirror) o.layers.enable(mirror); });
    all.push({ g, x, z, at: { snow: -1, night: -1 } });
    return g;
  };
  const feet = [];
  world.BUILDINGS.forEach((b, n) => {
    if (!b.own || !has(b.own)) return;
    let g; try { g = OWN[b.own].draw({ ...(b.tint !== undefined && { color: b.tint }), seed: b.seed ?? n * 7 + 3, sign: b.sign, ...b.with }); } catch (e) { console.warn('own building', b.own, e); return; }
    // Those drawn from the ground up stand on a low stone foot, for land that is not quite level.
    if (new THREE.Box3().setFromObject(g).min.y > -0.1) feet.push([g, (OWN[b.own].w ?? b.w) - 0.3, (OWN[b.own].d ?? b.d) - 0.3]);
    place(g, b.x, bare(b.x, b.z), b.z, yawOf(b.face)); g.userData.drape?.(bare);
    if (g.userData.water !== undefined) { const sea = world.WATERS.find(w => w.n === 'the Sound' || w.name === 'the Sound')?.y ?? Math.min(...world.WATERS.map(w => w.y)); g.userData.water = sea - 0.1 - bare(b.x, b.z); g.userData.open?.(0); }
    if (g.userData.windows?.length) g.userData.spill ??= spillOf(g, OWN[b.own].floors);
    const h = { n, b, g, kind: b.own, windows: g.userData.windows ?? [], held: false, key: '' };
    houses.set(n, h); byNumber[n] = h;
  });
  // (all the feet in one draw)
  const foot = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.6, 1), FOOT, feet.length), M4 = new THREE.Matrix4();
  feet.forEach(([g, w, d], i) => { g.updateMatrixWorld(true); foot.setMatrixAt(i, M4.makeScale(w, 1, d).setPosition(0, -0.29, 0).premultiply(g.matrixWorld)); });
  // Where the wire comes in to each house on the street, for the poles.
  const v = new THREE.Vector3(), wires = [];
  for (const h of houses.values()) { const w = h.g.userData.wire ?? h.g.userData.spots?.wire; if (w) { v.set(w.x, w.y, w.z); h.g.localToWorld(v); wires.push([v.x, v.y, v.z]); h.wire = wires.length - 1; } }
  for (const [k, x, z, yaw = 0, o = {}] of world.PIECES) {
    const lined = !!(o.points || o.line), plot = PLOTS[k] && plotAt(world, k, x, z, yaw, o);
    if (plot) {                                          // homeCountry.js: made to the land it stands on. show() takes it away, boxes and all
      let g; try { g = M.COUNTRY[k](plot.made); } catch (e) { console.warn('own piece', k, e); continue; }
      const wood = !!LAID[k], u = g.userData, show = u.show, S = plot.made.spots;
      place(g, wood ? 0 : x, wood ? 0 : bare(x, z), wood ? 0 : z, wood ? 0 : yaw);
      if (wood && S.length) { const a = all.at(-1), mid = i => (Math.min(...S.map(s => s[i])) + Math.max(...S.map(s => s[i]))) / 2; a.x = mid('x'); a.z = mid('z'); a.near = 60 + Math.max(...S.map(s => Math.hypot(s.x - a.x, s.z - a.z))); }
      u.show = yes => { show(yes); plot.stand(yes); }; if (o.hidden) u.show(false);
      (pieces[k] ??= []).push(g); continue;
    }
    if (k === 'lakeDock') o.water = world.WATERS.reduce((m, w) => { const d = Math.abs(w.y - bare(x, z)); return d < m[0] ? [d, w.y] : m; }, [9, 0])[1] - bare(x, z);
    let g; try { g = PIECES[k]?.({ ...o, yaw }, wires, x, z); } catch (e) { console.warn('own piece', k, e); }
    if (!g) continue;
    if (k === 'lampposts') g.userData.spill = poolsOf(g);
    place(g, lined ? 0 : x, lined ? 0 : bare(x, z), lined ? 0 : z, lined ? 0 : yaw);
    (pieces[k] ??= []).push(g);
    // Nobody misses a fence or a flower a long way off: past `far` meters of its edge a piece isn't drawn.
    const b = new THREE.Box3().setFromObject(g), s = b.getBoundingSphere(new THREE.Sphere()), far = { flowerDrift: 90, splitRail: 260, stoneWall: 300, fence: 260, picnicTable: 200, boulders: 260, hayBales: 340, parkBench: 200, dryLake: 110, boulderPile: 420 }[k];
    if (far) Object.assign(all.at(-1), { mid: s.center, far: (far + s.radius) ** 2 });
  }

  // The light their windows and doors let fall on the ground (spill.js).
  // It lies on the ground, or a porch, platform or dock up to 1.5 m over it or over the building's own foot (a dock's bed is far under it): never on a roof or the upper steps of a stair, which are floors too (the station's).
  const top = (x, z, base) => { const y = world.height(x, z), low = Math.max(bare(x, z), base); if (y < low + 1.5) return y; const was = world.feetAt(low - 0.7), under = world.height(x, z); world.feetAt(was); return under; };
  const spill = createSpill({ groups: all.map(a => a.g), top });
  // What of ours can be sat on, and the fires that burn by them, standing in the world. userData.seats: { x, y, z, face, name }, y the top of the seat;
  // `open`: there only while the place is open (1) or shut (0). userData.fires: { x, y, z }, burning while the place is open, power cut or not.
  const out = (g, s) => { g.localToWorld(v.set(s.x, s.y, s.z)); return { x: v.x, y: v.y, z: v.z }; };
  const seats = all.flatMap(({ g }) => (g.userData.seats ?? []).filter(s => s.name).map(s => ({ ...out(g, s), a: g.rotation.y + s.face, n: s.name, there: () => s.open == null || s.open === (g.userData.isOpen ? 1 : 0) })));
  const fires = all.flatMap(({ g }) => (g.userData.fires ?? []).map(s => ({ ...out(g, s), going: () => !!g.userData.isOpen })));

  // The evening: a house lights up some way into the dusk, and goes to bed between nine and midnight.
  const evening = (h, night, clock) => {
    if (h.held || !h.windows.length || h.g.userData.open) return;         // (an outpost's are lit by its being open)
    const up = 5.6 + hash(h.n) * 1.4, bed = 21 + hash(h.n + 50) * 3, late = clock < 12 ? clock + 24 : clock, dusk = night > 0.18 + 0.3 * hash(h.n + 9), on = dusk && (late < bed || clock > up && clock < 12);
    const { shut = 21, opens = 7 } = h.g.userData, shop = night > 0.16 && (late < shut || clock > opens && clock < 12);      // a shop's windows (w.shop) are lit till it shuts
    const key = `${on ? late < bed ? Math.floor(late) : 'am' : 'off'}${shop ? '+' : ''}`;
    if (key === h.key) return;
    h.key = key;
    h.windows.forEach((w, i) => w.set((w.shop ? shop : on && hash(h.n * 13 + i * 7 + Math.floor(late / 2)) < 0.55 && (!w.flat || late < 20.5 + hash(h.n * 5 + w.flat) * 4)) ? 'lit' : 'dark'));      // (w.flat: a house of three flats goes to bed a floor at a time)
  };
  let was = 0, frames = 0;
  const api = {
    groups: [...all.map(a => a.g), foot, spill.group], houses, pieces, wires, seats, fires, spill,
    of: kind => [...houses.values()].filter(h => h.kind === kind),
    // the house nearest a place, for a story that knows its spots by name
    at: (x, z, r = 14) => [...houses.values()].reduce((m, h) => { const d = Math.hypot(h.b.x - x, h.b.z - z); return d < m[0] ? [d, h] : m; }, [r, null])[1],
    // the nearest free place to sit within r, and the nearest fire that is going
    seatBy: (x, z, r = 2) => seats.reduce((m, s) => { const d = Math.hypot(s.x - x, s.z - z); return d < m[0] && s.there() ? [d, s] : m; }, [r, null])[1],
    fireBy: (x, z, r) => { const f = fires.find(f => Math.hypot(f.x - x, f.z - z) < r && f.going()); return f ? [f.x, f.z] : null; },
    hold(h, yes = true) { h = typeof h === 'number' ? byNumber[h] : h; h.held = yes; h.key = ''; },
    // night: how dark it is, 0 to 1. clock: the hour. snowAt(x, z): how much lies there. wet: the ground, 0 to 1. eye: only what is near ticks.
    // lookAt(x, z): the year's look there (seasons.js), for what grows.
    frame(night, clock, snowAt, eye, t, lookAt, wet = 0) {
      const dark = Math.round(night * 20) / 20, dt = Math.min(0.1, Math.max(0, t - was)), turn = ++frames % 20 === 1; was = t;
      for (const a of all) {
        if (a.far) a.g.visible = (a.mid.x - eye.x) ** 2 + (a.mid.z - eye.z) ** 2 < a.far;
        const u = a.g.userData, s = Math.round(snowAt(a.x, a.z) * 10) / 10;
        if (u.near) u.near(Math.hypot(eye.x - a.x, eye.z - a.z));
        if (u.snow && s !== a.at.snow) { a.at.snow = s; u.snow(s); }
        if (u.night && dark !== a.at.night) { a.at.night = dark; u.night(dark); }
        const min = Math.floor(clock * 30); if (u.time && min !== a.at.min && Math.abs(eye.x - a.x) < 160 && Math.abs(eye.z - a.z) < 160) { a.at.min = min; u.time(min / 30); }   // its clocks, every two minutes
        if (u.season && lookAt && (turn || !a.at.year)) { a.at.year = 1; u.season(lookAt(a.x, a.z)); }
        if (u.step) { if (Math.abs(eye.x - a.x) < 250 && Math.abs(eye.z - a.z) < 250) u.step(dt); } else if (u.tick && Math.abs(eye.x - a.x) < (a.near ?? 60) && Math.abs(eye.z - a.z) < (a.near ?? 60)) u.tick(t);
      }
      for (const h of houses.values()) evening(h, night, clock);
      spill.frame(night, snowAt(eye.x, eye.z), wet, eye);
    },
  };
  return api;
}
