// Lookout towers you climb on foot (Finn, 2026-12-23: "You should make the lookout towers have little stairs that you can walk up as
// the player. You get off your bike and walk up the lookout tower"). Each kind of tower as what your feet and shoulders meet: floors
// (flights, landings, the top), rails, the stone in the middle. world.js puts them on the ground (`towerAt`, asked by standOn and
// walkBlocked only, so nothing on the map was laid out round them and the bike rides as it did) and sightMesh.js draws the same ones.
// No rendering. In a tower's own metres: up from the ground at its middle, x and z about it, turned by its `a`.

export const RAIL_TALL = 0.95;                       // a rail as drawn
const RAIL = 0.72, UNDER = 1.7;                      // how high your feet have to be to go over one (the legs tuck up); under a flight lower than UNDER your head would hit it
const TURN = Math.PI * 2, quarter = (x, z, k) => { for (; k > 0; k--) [x, z] = [z, -x]; return [x, z]; }, back = (x, z, k) => quarter(x, z, (4 - k % 4) % 4);

// Flights round a square, a landing on each corner: from the ground at the corner (+, +), `n` of them up to `top`, between i and w
// metres out. `core`: the middle is a building's own walls (which stop you), so no rail is wanted on that side.
function square({ i, w, n, top, core = false, stand = null }) {
  const rise = top / n, floors = [], rails = [], up = RAIL, down = UNDER;
  const floor = (k, x0, x1, z0, z1, y0, y1 = y0) => floors.push({ k: k % 4, x0, x1, z0, z1, y0, y1 });            // y0 at z1, y1 at z0
  const rail = (k, ax, az, ya, bx, bz, yb, up = RAIL, down = UNDER, unseen = false) => rails.push({ a: [...quarter(ax, az, k % 4), ya], b: [...quarter(bx, bz, k % 4), yb], up, down, unseen });
  for (let k = 0; k < n; k++) {
    const y0 = k * rise, y1 = y0 + rise;
    floor(k, i, w, i, w, y0 + (k ? 0 : 0.03));
    floor(k, i, w, -i, i, y0, y1);
    rail(k, w, i, y0, w, -i, y1, up, down);
    if (!core) rail(k, i, i, y0, i, -i, y1, up, down);
    if (k) { rail(k, w, i, y0, w, w, y0, up, down); rail(k, i, w, y0, w, w, y0, up, down); }
  }
  const low = i - 2 * i * (UNDER + 0.05) / rise;       // under the first flight, where it gets too low to stand
  rail(0, i, low, 0, w, low, 0, 1.2, 2, true);
  const e = n - 1;                                     // the top: a deck all round but for the last flight's way up through it
  floor(e, -w, i, -w, w, top); floor(e, i, w, -w, -i, top); floor(e, i, w, i, w, top);
  for (let k = 0; k < 4; k++) rail(k, w, w, top, w, -w, top, up, 0.3);
  rail(e, i, i, top, i, -i, top, up, 0.3); rail(e, i, i, top, w, i, top, up, 0.3);
  return { shape: 'square', i, w, n, top, rise, floors, rails, rings: [], arcs: [], cores: stand ? [stand] : [], foot: [(i + w) / 2 + 0.9, (i + w) / 2 + 0.9], start: [(i + w) / 2, (i + w) / 2], out: w, turns: 4 };
}

// Steps let into the outside of a round tower of radius r, winding up to its flat top inside a parapet.
function round({ r, w, top, slope, lip = 0.38 }) {
  const mid = (r + w) / 2, wound = top / slope / mid, end = wound + lip, wall = r - 0.05;
  const rings = [{ r0: r - 0.15, r1: w, a0: 0, a1: wound, y0: 0.03, y1: top }, { r0: r - 0.15, r1: w, a0: wound, a1: end, y0: top, y1: top }, { r0: 0, r1: r + 0.1, a0: 0, a1: TURN, y0: top, y1: top }];
  const arcs = [{ r: w, a0: 0, a1: wound, y0: 0, y1: top, up: RAIL, down: UNDER }, { r: w, a0: wound, a1: end, y0: top, y1: top, up: RAIL, down: UNDER },
    { r: wall, a0: end - 0.02, a1: TURN + wound + 0.06, y0: top, y1: top, up: RAIL, down: 0.5, wall: true }];
  const at = (rad, a) => [rad * Math.sin(a), rad * Math.cos(a)], low = (UNDER + 0.05) / top * wound;
  const rails = [{ a: [...at(r, end), top], b: [...at(w, end), top], up: RAIL, down: 0.3 }, { a: [...at(r, low), 0], b: [...at(w, low), 0], up: 1.2, down: 2, unseen: true }];
  return { shape: 'round', r, w, top, wound, end, wall, floors: [], rings, rails, arcs, cores: [{ x: 0, z: 0, r: r - 0.1, y0: -9, y1: top }], foot: at(mid, -0.35), start: at(mid, 0), out: w, turns: 16 };
}

export const KINDS = {
  firetower: square({ i: 1.25, w: 2.3, n: 6, top: 13.2, stand: { x: 0, z: 0, r: 0.3, y0: 13.2, y1: 14.2 } }),       // steel legs, the stairs inside them
  stonetower: round({ r: 2.6, w: 3.7, top: 9.78, slope: 0.62 }),
  walltower: square({ i: 1.5, w: 2.7, n: 5, top: 14, core: true }),                                                  // a tower that is a building: stairs and a gallery on brackets round its walls
};
// Towers that are one of a map's buildings, not one of its sights: by the building's place.
export const BUILT = { ridgegap: [{ k: 'walltower', n: 'Ledge Ridge Fire Tower', x: 603, z: 635, a: 0 }] };

// The heights at (x, z) there are floors at, each given to `each`.
export function floorsAt(T, x, z, each) {
  for (const f of T.floors) {
    const [u, v] = back(x, z, f.k);
    if (u >= f.x0 && u <= f.x1 && v >= f.z0 && v <= f.z1) each(f.y1 === f.y0 ? f.y0 : f.y1 + (f.y0 - f.y1) * (v - f.z0) / (f.z1 - f.z0));
  }
  if (T.rings.length) {
    const d = Math.hypot(x, z), a = (Math.atan2(x, z) + TURN) % TURN;
    for (const f of T.rings) if (d >= f.r0 && d <= f.r1 && a >= f.a0 && a <= f.a1) each(f.y0 + (f.y1 - f.y0) * (a - f.a0) / (f.a1 - f.a0));
  }
}
// What stops someone with feet y up and `body` metres round, at (x, z): [nx, nz, depth] or null. A rail leaves a little less room than a wall.
export function stopAt(T, x, z, y, body) {
  let best = null; const thin = body * 0.7;
  const hit = (nx, nz, depth) => { if (depth > 0 && (!best || depth > best[2])) best = [nx, nz, depth]; };
  for (const { a, b, up, down } of T.rails) {
    const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), h = y - a[2] - (b[2] - a[2]) * t;
    if (h > up || h < -down) continue;
    const dx = x - a[0] - ex * t, dz = z - a[1] - ez * t, d = Math.hypot(dx, dz);
    if (d > 1e-6) hit(dx / d, dz / d, thin - d);
  }
  const d = Math.hypot(x, z), a = (Math.atan2(x, z) + TURN) % TURN;
  if (d > 1e-6) for (const c of T.arcs) {
    const u = a < c.a0 ? a + TURN : a;
    if (u > c.a1) continue;
    const h = y - c.y0 - (c.y1 - c.y0) * (u - c.a0) / (c.a1 - c.a0), s = d < c.r ? -1 : 1;
    if (h <= c.up && h >= -c.down) hit(s * x / d, s * z / d, thin - Math.abs(d - c.r));
  }
  for (const c of T.cores) if (y < c.y1 - 0.45 && y > c.y0 - UNDER) {
    const dx = x - c.x, dz = z - c.z, q = Math.hypot(dx, dz);
    if (q > 1e-6) hit(dx / q, dz / q, c.r + body - q);
  }
  return best;
}
// Whether a camera at (x, y, z) would be in a floor, a roof or the stone.
export function solidAt(T, x, y, z) {
  if (T.cores.some(c => y < c.y1 + 0.2 && y > c.y0 && Math.hypot(x - c.x, z - c.z) < c.r + 0.2)) return true;
  if (T.roof && y > T.top + T.roof - 0.1 && y < T.top + T.roof + 0.5 && Math.max(Math.abs(x), Math.abs(z)) < T.w + 0.4) return true;
  let into = false;
  floorsAt(T, x, z, h => { if (h > 0.5 && y > h - 0.4 && y < h + 0.2) into = true; });
  return into;
}
KINDS.firetower.roof = 2.35;                           // over the deck, on posts
