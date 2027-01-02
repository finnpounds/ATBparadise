// A real city stood in the middle of a map (Harvard Square on Square Taper: `places.city`, tools/build_harvard.mjs), the rules of it, no drawing: what every half
// metre of its ground is, how it lies over the map's own (a kerb down to each street, eased off where people cross; the Pit), and its houses' walls, exactly where
// they stand. world.js asks it for these; src/squareMesh.js draws the same shapes. A map without a city never makes one.
// Rings are [x, z, ...] in decimetres, the outer one first, then its holes.
export const LAWN = 1, ROAD = 2, BRICK = 3, CONCRETE = 4, PATH = 5, DRIVE = 6, HOUSE = 7;
export const KERB = 0.12;                                    // metres a street lies below its pavements
export const PIT = { x: 7, z: 18.5, r: 8.2, deep: 1.15, flat: 3.4 };   // the sunken bowl by the kiosk: its rim, its depth, and how much of its floor is level
// Steps you can ride: up to a platform `deep` metres deep and `rise` high against the wall at (x, z), then down over `run`; `yaw` is the way they face.
export const STEPS = [
  { x: 212.5, z: -27.5, yaw: 2.917, w: 42, deep: 3.4, run: 7, rise: 2.2, n: 11 },        // the library's
  { x: 226.6, z: -129.6, yaw: -0.229, w: 15, deep: 3.6, run: 3.6, rise: 1.0, n: 5 },     // the church's
];
// The stadium over the river: the middle of its field, half its width, how far the stands run south and north of the middle, how deep and how high they are.
export const STAND = { x: -612, z: 610, half: 34, south: 62, north: -10, deep: 22, high: 9 };
export const standD = (x, z) => { const u = Math.abs(x - STAND.x), v = z - STAND.z; return v > STAND.south ? -1 : v > STAND.north ? u - STAND.half : Math.hypot(u, v - STAND.north) - STAND.half; };   // metres into the stands
// The chess tables by the kiosk's far corner, [x, z, the way they stand].
export const CHESS = [[20.5, 45.5, 0.4], [24.2, 47, 0.4], [27.9, 48.5, 0.4]];
// What stands along the kerbs (`things` in the map's city: [kind, x, z, yaw, dice], placed by tools/build_harvard.mjs): how long each is and how deep, metres.
export const THINGS = { rack: [3.2, 1.7], bench: [1.9, 0.6], papers: [1.6, 0.5], hydrant: [0.4, 0.4], mail: [0.6, 0.6], bin: [0.6, 0.6] };
// Shapes of the City's that are not drawn: a trailer, a roof, and what the City calls overhead walkways (one over the alley by the Coop, two at the art centre), which were boxes hung in the air (Finn, 2026-12-26: "There's a floating building in the square").
export const LEFT_OUT = b => b.t === 'MOBILE' || b.t === 'OVHD-WALKWAY' || b.id === '999-964';
// Heights put right by hand: the City measures a block of houses joined together as one, so the church of Bow Street and the parish house behind it had the height of its bell tower and stood as twelve floors
// of brick rooms (Finn, 2027-01-02: "maybe some building scale issues?"). h: eaves, up: the roof over them, metres, both guesses; the tower is in squareLandmarks.js.
const HEIGHTS = { '439-6': { h: 14, up: 6.5 }, '439-5': { h: 11.2, up: 3.6 } };
// How high a house stands: the lowest and highest ground at its corners, the foot of its walls and the floor they are measured from.
export function standing(b, high) {
  const r = cityRing(b.p); let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < r.length; i += 2) { const y = high(r[i], r[i + 1]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  return { lo, foot: lo - 0.8, base: hi };
}
export const cityRing = (r, k = 0.1) => r.map(v => v * k);

export function createCity(C, ways = []) {               // ways: the map's named ways ({ w: half their width, p: x, z, ... })
  const X0 = -424, Z0 = -530, W = 1776, H = 2400, at = (x, z) => { const i = Math.floor((x - X0) * 2), j = Math.floor((z - Z0) * 2); return i >= 0 && j >= 0 && i < W && j < H ? j * W + i : -1; };
  const kind = new Uint8Array(W * H), near = new Uint8Array(W * H), low = new Int16Array(W * H);
  const fill = (rings, each) => {                          // every cell inside the first ring and outside the rest
    let lo = Infinity, hi = -Infinity;
    for (let i = 1; i < rings[0].length; i += 2) { lo = Math.min(lo, rings[0][i]); hi = Math.max(hi, rings[0][i]); }
    for (let j = Math.max(0, Math.floor((lo - Z0) * 2)); j < Math.min(H, (hi - Z0) * 2); j++) {
      const z = (j + 0.5) / 2 + Z0, xs = [];
      for (const r of rings) for (let i = 0, n = r.length; i < n; i += 2) { const z1 = r[i + 1], x2 = r[(i + 2) % n], z2 = r[(i + 3) % n]; if ((z1 <= z) !== (z2 <= z)) xs.push(r[i] + (z - z1) / (z2 - z1) * (x2 - r[i])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - X0) * 2 - 0.5)); i < Math.min(W, (xs[k + 1] - X0) * 2 - 0.5); i++) each(j * W + i);
    }
  };
  const m = q => q.map(r => cityRing(r)), dab = (x, z, r, each) => { for (let b = -r; b <= r; b += 0.5) for (let a = -r; a <= r; a += 0.5) { const k = at(x + a, z + b); if (k >= 0) each(k); } };
  fill([C.crop], k => { kind[k] = LAWN; });
  for (const [k, v] of [['lawn', LAWN], ['drive', DRIVE], ['path', PATH], ['concrete', CONCRETE], ['brick', BRICK], ['road', ROAD]]) for (const q of C.ground[k]) fill(m(q), c => { if (kind[c]) kind[c] = v; });
  for (let k = 0; k < low.length; k++) if (kind[k] === ROAD) low[k] = -KERB * 1000;
  // Houses, and fences: each wall known to the 16 m squares it is in; `near` says where there is any use in looking.
  const TILE = 16, walls = new Map(), key = (i, j) => (i + 512) * 4096 + j + 512, NONE = [];
  const put = (o, x0, z0, x1, z1) => { for (let i = Math.floor((x0 - 1) / TILE); i <= Math.floor((x1 + 1) / TILE); i++) for (let j = Math.floor((z0 - 1) / TILE); j <= Math.floor((z1 + 1) / TILE); j++) { const k = key(i, j); walls.has(k) ? walls.get(k).push(o) : walls.set(k, [o]); } };
  const houses = [];
  for (const b of C.buildings) {
    if (HEIGHTS[b.id]) Object.assign(b, HEIGHTS[b.id]);   // (in C itself: squareMesh.js draws from it)
    if (LEFT_OUT(b)) continue;                    // up in the air: ridden under
    const rings = [cityRing(b.p), ...(b.holes ?? []).map(h => cityRing(h))], o = { b, rings, x0: Infinity, z0: Infinity, x1: -Infinity, z1: -Infinity };
    for (let i = 0; i < rings[0].length; i += 2) { o.x0 = Math.min(o.x0, rings[0][i]); o.x1 = Math.max(o.x1, rings[0][i]); o.z0 = Math.min(o.z0, rings[0][i + 1]); o.z1 = Math.max(o.z1, rings[0][i + 1]); }
    fill(rings, k => { if (kind[k]) kind[k] = HOUSE; near[k] = 1; });
    for (const r of rings) for (let i = 0; i < r.length; i += 2) { const x2 = r[(i + 2) % r.length], z2 = r[(i + 3) % r.length], n = Math.ceil(Math.hypot(x2 - r[i], z2 - r[i + 1])) || 1; for (let s = 0; s < n; s++) dab(r[i] + (x2 - r[i]) * s / n, r[i + 1] + (z2 - r[i + 1]) * s / n, 1.5, k => { near[k] = 1; }); }
    houses.push(o); put(o, o.x0, o.z0, o.x1, o.z1);
  }
  const posts = [], thin = (x, z, x2, z2) => {
    put({ line: [x, z, x2, z2] }, Math.min(x, x2), Math.min(z, z2), Math.max(x, x2), Math.max(z, z2));
    const n = Math.ceil(Math.hypot(x2 - x, z2 - z)) || 1; for (let s = 0; s <= n; s++) dab(x + (x2 - x) * s / n, z + (z2 - z) * s / n, 1.5, k => { near[k] = 1; });
  };
  // A fence of the City's never stands out in a street: some of its lines run across one, or down the middle (Holyoke and Plympton Streets, which nobody could ride). Such a stretch is
  // left out, from kerb to kerb; one that only touches the kerb stays. A named way counts as a street. squareMesh.js draws C.fence, so it goes there too.
  const cut = new Uint8Array(W * H);                       // 1: road, or a named way (South Street's mouth is paved in brick)
  for (let k = 0; k < cut.length; k++) if (kind[k] === ROAD) cut[k] = 1;
  for (const { w, p } of ways) for (let i = 2; i < p.length; i += 2) { const n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])) || 1; for (let s = 0; s <= n; s++) { const x = p[i - 2] + (p[i] - p[i - 2]) * s / n, z = p[i - 1] + (p[i + 1] - p[i - 1]) * s / n; for (let b = -w; b <= w; b += 0.5) for (let a = -w; a <= w; a += 0.5) if (a * a + b * b <= w * w) { const k = at(x + a, z + b); if (k >= 0) cut[k] = 1; } } }
  const street = (x, z) => { const k = at(x, z); return k >= 0 && !!cut[k]; }, AROUND = [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [0.85, 0.85], [0.85, -0.85], [-0.85, 0.85], [-0.85, -0.85]];
  C.fence = C.fence.flatMap(l => {
    const pts = [], r = cityRing(l);
    for (let i = 0; i + 3 < r.length; i += 2) { const n = Math.ceil(Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]) / 0.25) || 1; for (let s = i ? 1 : 0; s <= n; s++) { const x = r[i] + (r[i + 2] - r[i]) * s / n, z = r[i + 1] + (r[i + 3] - r[i + 1]) * s / n; pts.push({ x, z, corner: s === 0 || s === n, on: street(x, z) }); } }
    const gone = new Array(pts.length).fill(false);
    for (let i = 0; i < pts.length; i++) if (pts[i].on && AROUND.every(([a, b]) => street(pts[i].x + a, pts[i].z + b))) { for (let j = i; j >= 0 && pts[j].on && !gone[j]; j--) gone[j] = true; for (let j = i + 1; j < pts.length && pts[j].on; j++) gone[j] = true; }
    if (!gone.includes(true)) return [l];
    const left = []; let run = [];
    pts.forEach((p, i) => { if (!gone[i] && (p.corner || !i || gone[i - 1] || i === pts.length - 1 || gone[i + 1])) run.push(Math.round(p.x * 10), Math.round(p.z * 10)); if (gone[i] || i === pts.length - 1) { if (run.length > 3) left.push(run); run = []; } });
    return left;
  });
  for (const l of C.fence) { const r = cityRing(l); for (let i = 0; i + 3 < r.length; i += 2) thin(r[i], r[i + 1], r[i + 2], r[i + 3]); }
  for (const [x, z] of C.lamps) { posts.push([x, z]); put({ post: [x, z] }, x, z, x, z); dab(x, z, 1.5, k => { near[k] = 1; }); }
  // The kerb is let down where people cross and where a drive comes out, and dies away where the city does.
  const soft = new Uint8Array(W * H);
  for (const q of C.marks.cross) { const r = cityRing(q); for (let i = 0; i < r.length; i += 2) dab(r[i], r[i + 1], 1.5, k => { soft[k] = 1; }); }
  for (let k = W; k < kind.length - W; k++) if (kind[k] === DRIVE && (kind[k - 1] === ROAD || kind[k + 1] === ROAD || kind[k - W] === ROAD || kind[k + W] === ROAD)) dab((k % W) / 2 + X0, Math.floor(k / W) / 2 + Z0, 1.5, q => { soft[q] = 1; });
  const was = low.slice();
  for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) {
    const k = j * W + i; if (!soft[k]) continue;
    let s = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) s += was[k + b * W + a];
    low[k] = s / 49;
  }
  const P = C.crop, edge = (x, z) => { let d = 1e9; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const ax = P[j], az = P[j + 1], dx = P[i] - ax, dz = P[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
  for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) {
    const n = Math.ceil(Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1]) / 2);
    for (let s = 0; s <= n; s++) dab(P[j] + (P[i] - P[j]) * s / n, P[j + 1] + (P[i + 1] - P[j + 1]) * s / n, 6, k => { if (was[k] && low[k]) { low[k] = Math.round(was[k] * Math.min(1, edge((k % W) / 2 + X0, Math.floor(k / W) / 2 + Z0) / 6)); was[k] = 0; } });
  }
  dab(PIT.x, PIT.z, PIT.r + 1, k => { kind[k] = kind[k] && Math.hypot((k % W + 0.5) / 2 + X0 - PIT.x, (Math.floor(k / W) + 0.5) / 2 + Z0 - PIT.z) < PIT.r ? BRICK : kind[k]; if (kind[k] === ROAD || kind[k] === HOUSE) return; const d = Math.hypot((k % W + 0.5) / 2 + X0 - PIT.x, (Math.floor(k / W) + 0.5) / 2 + Z0 - PIT.z), t = Math.max(0, Math.min(1, (PIT.r - d) / (PIT.r - PIT.flat))); if (t) low[k] = -1000 * PIT.deep * t * t * (3 - 2 * t); });

  for (const S of STEPS) {
    const s = Math.sin(S.yaw), c = Math.cos(S.yaw), R = Math.hypot(S.w / 2, S.deep + S.run) + 1;
    dab(S.x, S.z, Math.ceil(R), k => { if (kind[k] === HOUSE) return; const dx = (k % W + 0.5) / 2 + X0 - S.x, dz = (Math.floor(k / W) + 0.5) / 2 + Z0 - S.z, u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) > S.w / 2 || v < -1.5 || v > S.deep + S.run) return; kind[k] = CONCRETE; low[k] = 1000 * S.rise * Math.min(1, (S.deep + S.run - v) / S.run); });
  }
  // The shopfronts: every long wall of a house with shops in it that looks onto a street is parted into shops seven to eleven metres wide, and what a shop has
  // put out in front of it stands against its wall. { b, a: [x, z], n: [x, z] out, t: [x, z] along, w, i, dice, out: { kind, x, z } | null }.
  const kindAt0 = (x, z) => { const k = at(x, z); return k < 0 ? 0 : kind[k]; }, roll = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); }, fronts = [];
  for (const o of houses) if (o.b.shop || o.b.id === '357-1') {
    const r = o.rings[0]; let area = 0; for (let i = 0, n = r.length; i < n; i += 2) area += r[i] * r[(i + 3) % n] - r[(i + 2) % n] * r[i + 1];
    for (let i = 0, n = r.length; i < n; i += 2) {
      let ax = r[i], az = r[i + 1], bx = r[(i + 2) % n], bz = r[(i + 3) % n]; if (area < 0) [ax, az, bx, bz] = [bx, bz, ax, az];
      const L = Math.hypot(bx - ax, bz - az); if (L < 4.4) continue;
      const tx = (bx - ax) / L, tz = (bz - az) / L, nx = tz, nz = -tx, open = d => { let q = 0; for (let k = 1; k < 6; k++) { const g = kindAt0(ax + tx * L * k / 6 + nx * d, az + tz * L * k / 6 + nz * d); if (g && g !== HOUSE) q++; } return q; };
      if (open(1.2) < 4 || open(3) < 4) continue;
      let street = 99; for (let d = 2; d < 20 && street > 90; d++) for (let k = 1; k < 4; k++) if (kindAt0(ax + tx * L * k / 4 + nx * d, az + tz * L * k / 4 + nz * d) === ROAD) street = d;
      if (street > 90 && o.b.id !== '357-1') continue;
      const m = Math.max(1, Math.round(L / 8.6));
      for (let k = 0; k < m; k++) {
        const w = L / m, f = { b: o.b, a: [ax + tx * w * k, az + tz * w * k], n: [nx, nz], t: [tx, tz], w, i: fronts.length, dice: roll(fronts.length + 1), out: null };
        const kind = ['table', 'plant', 'board', 'books', 'plant', 'table', null, null][Math.floor(roll(fronts.length * 3.3 + 7) * 8)], u = w * 0.24, x = f.a[0] + tx * u + nx * 0.75, z = f.a[1] + tz * u + nz * 0.75;
        if (kind && w > 5 && street > 3.4 && o.b.id !== '357-1' && [ROAD, HOUSE].every(g => kindAt0(x + nx * 1.6, z + nz * 1.6) !== g)) { f.out = { kind, x, z, yaw: Math.atan2(nx, nz) }; const p = [x, z, kind === 'table' || kind === 'books' ? 0.5 : 0.3]; put({ post: p }, x, z, x, z); dab(x, z, 1.5, q => { near[q] = 1; }); }
        fronts.push(f);
      }
    }
  }
  for (const [what, x, z, yaw] of C.things ?? []) {
    const [w, d] = THINGS[what], n = Math.max(1, Math.round(w / d));
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) / n - 0.5) * w, a = x + Math.cos(yaw) * u, b = z - Math.sin(yaw) * u; put({ post: [a, b, d / 2] }, a, b, a, b); dab(a, b, Math.ceil(d / 2) + 1, k => { near[k] = 1; }); }
  }
  for (const [x, z] of CHESS) { put({ post: [x, z, 0.8] }, x, z, x, z); dab(x, z, 2, k => { near[k] = 1; }); }
  const kindAt = (x, z) => { const k = at(x, z); return k < 0 ? 0 : kind[k]; };
  // How the ground lies over (or under) the map's own there, metres.
  function lie(x, z) {
    const u = (x - X0) * 2 - 0.5, v = (z - Z0) * 2 - 0.5, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return 0;
    const a = u - i, b = v - j, k = j * W + i;
    return ((low[k] * (1 - a) + low[k + 1] * a) * (1 - b) + (low[k + W] * (1 - a) + low[k + W + 1] * a) * b) / 1000;
  }
  // The wall, fence or lamp in the way of something `body` wide at (x, z): [nx, nz, depth] out of it, or null.
  function blocked(x, z, body, walls_only = false) {     // walls_only: buildings, and no fence or post (viewroom.js)
    const k = at(x, z);
    if (k < 0 || !near[k]) return null;
    let best = null;
    for (const o of walls.get(key(Math.floor(x / TILE), Math.floor(z / TILE))) ?? NONE) {
      if (walls_only && !o.rings) continue;
      if (o.post) { const dx = x - o.post[0], dz = z - o.post[1], d = Math.hypot(dx, dz), r = (o.post[2] ?? 0.1) + body; if (d < r && d > 0 && (!best || r - d > best[2])) best = [dx / d, dz / d, r - d]; continue; }
      if (o.line) {
        const [ax, az, bx, bz] = o.line, ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), dx = x - ax - ex * t, dz = z - az - ez * t, d = Math.hypot(dx, dz), r = 0.06 + body;
        if (d < r && d > 0 && (!best || r - d > best[2])) best = [dx / d, dz / d, r - d]; continue;
      }
      if (x < o.x0 - body || x > o.x1 + body || z < o.z0 - body || z > o.z1 + body) continue;
      let on = false, d = Infinity, nx = 0, nz = 0;
      for (const r of o.rings) for (let i = 0, n = r.length, j = n - 2; i < n; j = i, i += 2) {
        const ax = r[j], az = r[j + 1], ex = r[i] - ax, ez = r[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), dx = x - ax - ex * t, dz = z - az - ez * t, q = Math.hypot(dx, dz);
        if (q < d) { d = q; nx = dx; nz = dz; }
        if ((r[i + 1] > z) !== (az > z) && x < (ax - r[i]) * (z - r[i + 1]) / (az - r[i + 1]) + r[i]) on = !on;
      }
      if (!on && d >= body || d < 1e-6) continue;
      const out = on ? -1 : 1, deep = on ? d + body : body - d;
      if (!best || deep > best[2]) best = [nx / d * out, nz / d * out, deep];
    }
    return best;
  }
  // How far the plain ground is let down under the city's own drawn one: 0 at its edge.
  const sunk = (x, z) => { const d = Math.abs(x - STAND.x) < 60 && Math.abs(z - STAND.z) < 70 ? standD(x, z) : 0; if (d > 1.5 && d < STAND.deep + 3) return 0.8; const k = at(x, z); if (k < 0 || !kind[k]) return 0; return x > -300 && x < 340 && z > -320 && z < 420 && !(x > 200 && z > 250) ? 1.6 : Math.min(1.6, Math.max(0, edge(x, z) - 1) * 0.35); };
  return { C, houses, fronts, kindAt, lie, blocked, sunk, edge, at: (x, z) => kindAt(x, z) !== 0, cells: each => { for (let z = STAND.z - 74; z < STAND.z + 74; z++) for (let x = STAND.x - 62; x < STAND.x + 62; x++) { const d = standD(x, z); if (d > 0.4 && d < STAND.deep + 4.5) each(x, z, CONCRETE); } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (kind[j * W + i]) each((i + 0.5) / 2 + X0, (j + 0.5) / 2 + Z0, kind[j * W + i]); } };
}
