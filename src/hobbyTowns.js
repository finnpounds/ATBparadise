// High Flange's three hobby towns (Finn, 2026-12-27: "a kendama town, skiing town, shooting town, disc town etc... all with their own fun architecture styles and quirky npc's"):
// where everything in them is, how high, and what of it is solid. No drawing: hobbyTownMesh.js draws them, hobbyTown.js is who is about and what there is to do.
//
//   cup     Big Cup, kendama: a round square against the railway's arches, houses like turned cups with a ball sitting in each
//   top     Topmount, longboards: at the top of Long Spoke Road, sheds that are decks on trucks
//   chains  Chains, disc golf: tree houses in the empty east woods, joined by rope bridges you can walk or ride
//
// Laid after everything else on the island (layHobbyTowns, called last by main.js and check.mjs), with no dice, so nothing placed before them moves; what grows on their own ground comes out.
// A story takes what it needs from HOBBY: each town's middle `at`, its `stage` (a round of open ground, and the way it looks), its `folk`, and the places named below. How each stands (its big thing broken or whole,
// going or still) and whether its people are about is set in hobbyTown.js. docs/hobby-towns.md. Metres; a way `a` looks along (sin a, cos a), as everywhere.
import { MAP_ID } from './maps.js';

const TAU = Math.PI * 2, dir = a => [Math.sin(a), Math.cos(a)], deg = d => d * Math.PI / 180;
export const HOBBY = {};
export const hobbyTown = id => HOBBY[id] ?? null;
export const RAIL = 0.95;

// ---- Big Cup ----
// (Earth Turn, the kendama mode's island, has a Big Cup too, in the middle of it: the same square and people, with four lanes out, the way the stick points.)
const CUP = { ...(MAP_ID === 'earthturn' ? { x: 0, z: 0 } : { x: -41, z: -17 }), r: 11.4, out: 15, house: 3.6 };
// Round the square, by the way they lie from its middle: 0 is south, toward the town's ring; the lanes leave between them.
const CUPS = [
  { k: 'bakery', at: -47, ball: 0xe3b23c, h: 3.25 }, { k: 'turner', at: -143, ball: 0xc8553d, h: 3.2 }, { k: 'depot', at: 143, ball: 0x2f6f8f, h: 3.35 }, { k: 'room', at: 106, ball: 0xf0ece0, h: 3 }, { k: 'paint', at: 47, ball: 0x5d8f5a, h: 3.2 },
];
export const ROOM = { inner: 3.35, outer: 3.6, sides: 14 };                                         // the one you can go into: metres; one of its sides is the door
export const KEN = { arm: 13.5, unit: 0.0183, axis: 555, seat: 770, ball: 2.93, a: -0.42 };        // the statue (Finn's picture of a paper one, 2026-12-27): how far from the middle, metres to a unit of that picture, the heights of its crosspiece and of the ball's middle in those units, the ball's radius, the way it is turned
const LANES = MAP_ID === 'earthturn' ? [[[0, 11], [1, 22], [0, 38]], [[11, 2.4], [20, 1.6], [38, 0]], [[-10.6, -3], [-21, -5], [-38, 0]], [[4.4, -11], [4.6, -19], [0, -38]]] : [[[-41, -6], [-40.4, 6], [-37.5, 17], [-34.5, 26]], [[-30, -14.6], [-21, -15.4], [-8, -19], [8, -21], [22.5, -19]], [[-51.6, -20], [-62, -27.5], [-72, -34], [-81, -36.6], [-88, -34.6], [-97, -32]]];

// ---- Topmount ----
const TOP = { wheel: { x: 13, z: -605.6, hub: 3.2, r: 2.3 }, sheds: [
  { k: 'press', x: 24, z: -606, w: 8, d: 4.6, a: 0, color: 0xc9b28a, open: true }, { k: 'cafe', x: 73, z: -602.5, w: 8, d: 4.6, a: 0, color: 0x7fa3a0 }, { k: 'home', x: 87, z: -601.5, w: 6.4, d: 4.2, a: -0.06, color: 0xd0785a },
  { k: 'bunk', x: 35.1, z: -607, w: 4.8, d: 3.8, a: 0, color: 0xe6d9b8 }, { k: 'spare', x: 110, z: -602, w: 5.6, d: 4, a: -0.2, color: 0x8fa36b },
] };

// ---- Chains ----
// The four platforms: [x, z, how high over the ground there, radius].
const HUTS = [{ k: 'front', x: 607, z: -84, up: 3.1, r: 4.3, roof: 0xd9603f }, { k: 'dye', x: 590, z: -69, up: 4.2, r: 4.3, roof: 0x2f8a86 }, { k: 'loft', x: 572, z: -82, up: 4.4, r: 4.3, roof: 0xe0b23a }, { k: 'lost', x: 587, z: -98, up: 3.6, r: 4.3, roof: 0xe9e4d6 }];
const WAYS = [[0, 1], [1, 2], [2, 3], [3, 0]], BRIDGE = { half: 1, sag: 0.55, parts: 8 };
export const HUT = { r: 1.95, trunk: 0.72 };
export const LIFT = { r: 1.12 };                          // the basket that goes up and down at the dye house

// Laid once, on the finished ground. world: world.js.
export function layHobbyTowns(world) {
  if (MAP_ID !== 'highflange' && MAP_ID !== 'earthturn' || HOBBY.cup) return HOBBY;
  const was = world.feetAt(null), bare = (x, z) => world.height(x, z, false), floors = [], clear = [];
  const most = (x, z, r) => { let y = bare(x, z); for (let i = 0; i < 24; i++) for (const k of [0.35, 0.7, 1]) y = Math.max(y, bare(x + Math.sin(i * TAU / 24) * r * k, z + Math.cos(i * TAU / 24) * r * k)); return y; };
  const round = (x, z, r, low, top, foot) => { for (const t of [15, 45, 75]) world.addSolid(x, z, 0, 1, r * Math.cos(deg(t)), r * Math.sin(deg(t)), low, top, foot); };    // three boxes in one circle
  const line = (pts, r) => { for (let i = 0; i + 1 < pts.length; i++) clear.push([...pts[i], ...pts[i + 1], r]); };

  // Big Cup.
  {
    const y = most(CUP.x, CUP.z, CUP.r) + 0.05, C = [CUP.x, CUP.z], off = (a, r) => [C[0] + Math.sin(a) * r, C[1] + Math.cos(a) * r];
    floors.push({ k: 'hobby', x: C[0], z: C[1], r: CUP.r, y, fall: 0 }); clear.push([...C, ...C, 21]);
    for (const l of LANES) line(l, 2.4);
    // Where a lane comes to the square lower than its edge, a stone ramp up on to it.
    const ramps = MAP_ID !== 'highflange' ? [] : LANES.map(([a]) => { const l = Math.hypot(a[0] - C[0], a[1] - C[1]), s = (a[0] - C[0]) / l, c = (a[1] - C[1]) / l; if (l > CUP.r + 0.5) return null; const e = [C[0] + s * (CUP.r - 0.02), C[1] + c * (CUP.r - 0.02)], y0 = bare(e[0] + s * 4, e[1] + c * 4) + 0.02; return y - y0 < 0.1 ? null : { x: e[0], z: e[1], a: Math.atan2(s, c), l: 4, hw: 1.3, y, y0 }; }).filter(Boolean);
    for (const q of ramps) floors.push({ k: 'hobby', x: q.x + Math.sin(q.a) * q.l / 2, z: q.z + Math.cos(q.a) * q.l / 2, s: Math.sin(q.a), c: Math.cos(q.a), hw: q.hw, hd: q.l / 2 + 0.05, y: (q.y + q.y0) / 2, fall: (q.y - q.y0) / q.l });
    const houses = CUPS.map(h => { const a = deg(h.at), [x, z] = off(a, CUP.out); return { ...h, x, z, y, a: a + Math.PI, r: CUP.house }; });
    for (const h of houses) if (h.k !== 'room') round(h.x, h.z, h.r); else {
      floors.push({ k: 'hobby', x: h.x, z: h.z, r: h.r, y, fall: 0 });
      const n = ROOM.sides, m = (ROOM.inner + ROOM.outer) / 2; h.walls = [];
      for (let i = 0; i < n; i++) { const t = i * TAU / n; if (i === 0) continue; const [s, c] = dir(h.a + t); world.addSolid(h.x + s * m, h.z + c * m, s, c, m * Math.tan(Math.PI / n) + 0.02, 0.13); h.walls.push(i); }      // (the gap, side 0, is the door)
      const [s, c] = dir(h.a + Math.PI); h.table = { x: h.x + s * 2.5, z: h.z + c * 2.5, a: h.a }; world.addSolid(h.table.x, h.table.z, s, c, 0.75, 0.42, 0.78);
      h.door = { x: h.x - s * 3.5, z: h.z - c * 3.5, a: h.a };
    }
    const ken = { x: C[0], z: C[1] - KEN.arm, y: Math.min(y, bare(C[0], C[1] - KEN.arm)) }; round(ken.x, ken.z, 1.95);
    const strings = { a: deg(-82) + Math.PI }; [strings.x, strings.z] = off(deg(-82), 13.4); { const [s, c] = dir(strings.a); world.addSolid(strings.x, strings.z, s, c, 2.3, 0.15); }
    const chair = { a: deg(62) + Math.PI, up: 1.7 }; [chair.x, chair.z] = off(deg(62), 9.9); world.addSolid(chair.x, chair.z, ...dir(chair.a), 0.5, 0.5);
    const benches = []; for (const m of [-1, 1]) for (const s of [-1, 1]) { const x = C[0] + m * 6.3, z = C[1] + 3.6 + s * 1.05; benches.push({ x, z, a: s < 0 ? 0 : Math.PI, y }); world.addSolid(x, z, 0, 1, 0.95, 0.24, 0.5); }      // two and two, facing each other
    const lamps = [20, 86, 128, 164, -20, -65, -100, -166].map(d => off(deg(d), 10.8)).map(([x, z]) => ({ x, z, y })); for (const l of lamps) world.addSolid(l.x, l.z, 0, 1, 0.09, 0.09);
    // Under the arches by the road, west along the lane: level, and you look along the line.
    const arch = MAP_ID === 'highflange' ? { x: -83.4, z: -39, r: 3.9, look: Math.PI / 2 } : null; if (arch) clear.push([-90, -39, -76, -39, 5]);
    const bake = houses[0], [bs, bc] = dir(bake.a);
    HOBBY.cup = { id: 'cup', name: 'Big Cup', at: C, y, r: CUP.r, houses, ken, strings, chair, benches, lamps, lanes: LANES, ramps, arch, stage: { x: C[0], z: C[1], r: 8, look: 0 }, room: houses.find(h => h.k === 'room'),
      ball: { x: ken.x, z: ken.z, y: ken.y + KEN.seat * KEN.unit, r: KEN.ball }, lain: { x: C[0] + 0.6, z: C[1] - 3.2 },      // the ball on its spike; and where it lies when it has come down
      folk: { judge: { x: chair.x, z: chair.z, y: y + chair.up, a: chair.a }, baker: { x: bake.x + bs * 4.15 + bc * 0.9, z: bake.z + bc * 4.15 - bs * 0.9, y, a: bake.a } } };
  }

  // Topmount.
  if (MAP_ID === 'highflange') {
    const sheds = TOP.sheds.map(q => {
      const [s, c] = dir(q.a), hw = q.w / 2 + 0.9, porch = 1.5, hd = (q.d + porch) / 2, at = (u, v) => [q.x + c * u + s * v, q.z - s * u + c * v], corner = [-1, 1].flatMap(i => [-1, 1].map(j => bare(...at(i * hw, j * hd + porch / 2))));
      const side = q.k === 'cafe' ? 1 : -1, from = at(side * (hw - 1), porch / 2 + hd), low = at(side * (hw - 1), porch / 2 + hd + 3.4), y0 = bare(...low) + 0.02;           // the ramp up to the porch
      const y = Math.max(Math.max(...corner) + 0.72, y0), mid = at(0, porch / 2), deck = { k: 'hobby', x: mid[0], z: mid[1], s, c, hw, hd, y, fall: 0 }; floors.push(deck);
      floors.push({ k: 'hobby', x: (from[0] + low[0]) / 2, z: (from[1] + low[1]) / 2, s, c, hw: 0.8, hd: 1.75, y: (y + y0) / 2, fall: (y - y0) / 3.4 });
      const back = (u, v, w, d) => world.addSolid(...at(u, v), s, c, w / 2, d / 2);
      if (q.open) { back(0, -q.d / 2 + 0.08, q.w, 0.16); back(-q.w / 2 + 0.08, 0, 0.16, q.d); back(q.w / 2 - 0.08, 0, 0.16, q.d); back(-1.9, -q.d / 2 + 0.75, 3.2, 0.9); back(2.6, -0.2, 0.7, 2); } else back(0, 0, q.w, q.d);
      clear.push([...at(-hw, 0), ...at(hw, 0), 6]);
      return { ...q, y, hw, hd, porch, side, foot: Math.min(...corner), place: at };
    });
    const w = { ...TOP.wheel, y: bare(TOP.wheel.x, TOP.wheel.z) }, step = 1.35; Object.assign(w, { step, stand: { x: w.x, z: w.z + 2.5, y: w.y + step, a: Math.PI } });
    round(w.x, w.z - 0.6, 1.5); clear.push([w.x, w.z, w.x, w.z + 6, 4]);
    floors.push({ k: 'hobby', x: w.x, z: w.z + 2.35, s: 0, c: 1, hw: 1.5, hd: 0.95, y: w.y + step, fall: 0 }, { k: 'hobby', x: w.x, z: w.z + 3.3 + 2.5, s: 0, c: 1, hw: 0.95, hd: 2.5, y: w.y + step / 2 + 0.01, fall: step / 5 });
    const press = sheds[0], bench = press.place(-1.9, -press.d / 2 + 0.75), wall = { x: 96, z: -604, a: 0 }; wall.y = bare(wall.x, wall.z); world.addSolid(wall.x, wall.z, 0, 1, 2.1, 0.2); clear.push([wall.x - 2, wall.z, wall.x + 2, wall.z, 3]);
    const bales = [{ x: 64.5, z: -596.6, a: 0.2, n: 6 }, { x: 103, z: -597, a: -0.2, n: 3 }].map(b => ({ ...b, y: bare(b.x, b.z) })); for (const b of bales) world.addSolid(b.x, b.z, ...dir(b.a), b.n > 3 ? 1.6 : 1.1, 0.5, 0.9);
    HOBBY.top = { id: 'top', name: 'Topmount', at: [73, -598.5], y: bare(73, -598.5), sheds, wheel: w, wall, bales, stage: { x: 25, z: -597.5, r: 5, look: Math.PI }, press: { x: bench[0] + 0.7, z: bench[1], y: press.y + 0.9, a: 0, stand: { x: bench[0] + 0.7, z: bench[1] + 1.1, y: press.y, a: Math.PI } },
      folk: { bearings: { x: press.place(0.55, 0.35)[0], z: press.place(0.55, 0.35)[1], y: press.y, a: 0.15 }, walker: { x: 22, z: -590.5, y: bare(22, -590.5), a: 1.4 } } };
  }

  // Chains.
  if (MAP_ID === 'highflange') {
    const huts = HUTS.map(h => ({ ...h, y: bare(h.x, h.z) + h.up, foot: bare(h.x, h.z), open: [] })), glade = { x: 588.5, z: -83.5, r: 6.5 };
    const toward = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [dx / l, dz / l, l]; };
    const bridges = WAYS.map(([i, j]) => {
      const A = huts[i], B = huts[j], [ux, uz, l] = toward([A.x, A.z], [B.x, B.z]), p = [A.x + ux * (A.r - 0.12), A.z + uz * (A.r - 0.12)], q = [B.x - ux * (B.r - 0.12), B.z - uz * (B.r - 0.12)], L = l - A.r - B.r + 0.24, n = BRIDGE.parts;
      A.open.push([ux, uz]); B.open.push([-ux, -uz]);
      const pts = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [p[0] + (q[0] - p[0]) * t, A.y + (B.y - A.y) * t - BRIDGE.sag * 4 * t * (1 - t), p[1] + (q[1] - p[1]) * t]; });
      for (let k = 0; k < n; k++) { const a = pts[k], b = pts[k + 1]; floors.push({ k: 'hobby', x: (a[0] + b[0]) / 2, z: (a[2] + b[2]) / 2, s: ux, c: uz, hw: BRIDGE.half, hd: L / n / 2 + 0.01, y: (a[1] + b[1]) / 2, fall: (a[1] - b[1]) / (L / n), rail: RAIL }); }
      clear.push([A.x, A.z, B.x, B.z, 2.2]);
      return { pts, ux, uz, half: BRIDGE.half };
    });
    // The ways up: the front one from the trail's side, through a gate that opens to a putt; and one round the back, which nobody mentions.
    const ramp = (h, x, z) => { const [ux, uz, l] = toward([h.x, h.z], [x, z]), a = [h.x + ux * (h.r - 0.12), h.z + uz * (h.r - 0.12)], y0 = bare(x, z) + 0.02, L = l - h.r + 0.12; h.open.push([ux, uz]);
      floors.push({ k: 'hobby', x: (a[0] + x) / 2, z: (a[1] + z) / 2, s: ux, c: uz, hw: 1, hd: L / 2, y: (h.y + y0) / 2, fall: (h.y - y0) / L, rail: RAIL }); clear.push([h.x, h.z, x + ux * 5, z + uz * 5, 2.4]); return { a: [a[0], h.y, a[1]], b: [x, y0, z], ux, uz, L, half: 1 }; };
    const front = ramp(huts[0], 629, -90), back = ramp(huts[2], 566, -58);
    const lift = { x: 0, z: 0, r: LIFT.r }; { const h = huts[1], [ux, uz] = toward([h.x, h.z], [glade.x, glade.z]); lift.x = h.x + ux * (h.r + LIFT.r + 0.04); lift.z = h.z + uz * (h.r + LIFT.r + 0.04); lift.u = [ux, uz]; lift.low = most(lift.x, lift.z, LIFT.r) + 0.06; lift.high = h.y; h.open.push([ux, uz]);
      lift.floor = { k: 'hobby', x: lift.x, z: lift.z, r: LIFT.r, y: lift.low, fall: 0, rail: RAIL, open: [[ux, uz], [-ux, -uz]] }; floors.push(lift.floor); }
    for (const h of huts) { floors.push({ k: 'hobby', x: h.x, z: h.z, r: h.r, y: h.y, fall: 0, rail: RAIL, open: h.open }); round(h.x, h.z, HUT.r, Infinity, h.y + 3.2, h.y); round(h.x, h.z, HUT.trunk); clear.push([h.x, h.z, h.x, h.z, h.r + 2.2]); }
    clear.push([glade.x, glade.z, glade.x, glade.z, glade.r + 1.5]);
    const way = [[629, -90], [636, -92], [645, -96]]; line(way, 2);
    // The gate, at the top of the front ramp, and the basket it wants a putt in: to the right of the ramp as you come to it.
    const g = { x: front.a[0] + front.ux * 0.7, z: front.a[2] + front.uz * 0.7, y: huts[0].y - 0.1, a: Math.atan2(front.ux, front.uz) }, basket = { x: 616.5, z: -95.5 }, tee = { x: 627, z: -94.5 }; basket.y = bare(basket.x, basket.z); tee.y = bare(tee.x, tee.z); tee.a = Math.atan2(basket.x - tee.x, basket.z - tee.z); basket.far = Math.hypot(basket.x - tee.x, basket.z - tee.z);
    line([[tee.x, tee.z], [basket.x, basket.z]], 2.6);
    const wall = { x: 588, z: -90.3, a: 0 }; wall.y = bare(wall.x, wall.z); world.addSolid(wall.x, wall.z, 0, 1, 2.6, 0.15);
    const hang = []; for (const b of bridges) for (const t of [0.28, 0.72]) { const k = Math.round(t * BRIDGE.parts), p = b.pts[k]; hang.push([p[0] - b.uz * 1.12, p[1] + 1.75, p[2] + b.ux * 1.12, p[1]]); }
    HOBBY.chains = { id: 'chains', name: 'Chains', at: [glade.x, glade.z], y: bare(glade.x, glade.z), huts, bridges, ramps: [front, back], lift, gate: g, basket, tee, wall, lamps: hang, way, stage: { ...glade, look: Math.PI },
      folk: { looker: { x: wall.x - 1.4, z: wall.z + 1, y: bare(wall.x - 1.4, wall.z + 1), a: Math.PI }, throws: { x: 632, z: -86.6, y: bare(632, -86.6), a: 1.9 } } };
  }
  world.clearLanes(clear); world.treadWays(hobbyWays()); world.setFloors(floors); world.feetAt(was);
  return HOBBY;
}

// The lanes and ways as the ground is drawn with them (groundlook.js), beside the footpaths.
export const hobbyWays = () => HOBBY.cup ? [...HOBBY.cup.lanes.map(l => ({ surface: 'gravel', half: 1.5, pts: l.flat() })), ...(HOBBY.chains ? [{ surface: 'dirt', half: 1.2, pts: HOBBY.chains.way.flat() }] : [])] : [];

// ---- What goes, with nothing drawn ----
// The basket lift: so long at the bottom, up, so long at the top, down. t: seconds into the round. Returns 0 (bottom) to 1 (top).
export const LIFTS = { stay: 6, go: 7 };
export function liftAt(t) { const { stay, go } = LIFTS, all = 2 * (stay + go), q = (t % all + all) % all, e = k => k * k * (3 - 2 * k); return q < stay ? 0 : q < stay + go ? e((q - stay) / go) : q < 2 * stay + go ? 1 : 1 - e((q - 2 * stay - go) / go); }
// A way in throws, as Gil tells it: metres to a drive, a midrange and a putt, for somebody who throws like most people do.
export const THROWS = { drive: 85, mid: 55, putt: 8 };
export function inThrows(m) { const drives = Math.floor(m / THROWS.drive), left = m - drives * THROWS.drive, mid = left > 26 ? 1 : 0; return { drives, mid, putt: !mid || left - THROWS.mid > 4 }; }
const FEW = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen'];
export function throwWords(m) { const { drives, mid, putt } = inThrows(m), out = []; if (drives) out.push(`${FEW[drives] ?? drives} drive${drives > 1 ? 's' : ''}`); if (mid) out.push(out.length ? 'a mid' : 'One mid'); if (putt || !out.length) out.push(out.length ? 'a putt' : 'One putt'); return out.length > 1 ? `${out.slice(0, -1).join(', ')} and ${out.at(-1)}` : out[0]; }
// The judge's card, out of ten, for a line of the kendama or for time in the air on the bike. He has never given a ten to anybody he could see trying.
export const cardFor = { ken: (moves, score) => Math.min(10, Math.max(1, Math.round(1 + 1.1 * moves + 0.18 * score))), air: secs => Math.min(10, Math.max(2, Math.round(2 + secs * 5.5))) };
// The baker's roll: seconds in the air, and when a hand put out catches it.
export const ROLL = { fly: 1.15, from: 0.72, to: 1.2 };
