// How far the button reaches for the thing it would do here, felt out from the button itself (docs/controls.md, "A circle round what you can use"). No drawing: buttonring.js draws it, and check.mjs runs this.
// press(x, z) says what the button would do if you stood there, as a key, or ''. Nothing is listed anywhere, so a new thing to do has its circle the day the button knows it, and the circle is never wider or narrower than the button.
export const NEAR = 10, WIDEST = 13, RAYS = 32;       // m off that one begins to show; m from its middle past which it is no place but a stretch of country (a whole station, a shore; the helicopter with its sign is 11): none; how many ways it is measured in
const STEP = 1.5, SPOTS = [];                         // the ground round you, felt from near to far, a point every so many m
for (let i = -9; i <= 9; i++) for (let k = -9; k <= 9; k++) if (Math.hypot(i, k) * STEP <= NEAR) SPOTS.push([i, k]);
SPOTS.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);

// Its shape round (x, z), a point inside it: { key, x, z, r: how far each way }, or null where it is too wide. A generator: a yield before each press.
export function* shapeOf(press, key, x, z) {
  const inside = function* (a, b) { yield; return press(a, b) === key; };
  const edge = function* (cx, cz, a, from) {         // how far out from (cx, cz) toward a it still is
    const s = Math.sin(a), c = Math.cos(a); let lo = 0, hi = from ?? 0.8;
    while (yield* inside(cx + s * hi, cz + c * hi)) { lo = hi; hi += hi < 3 ? 0.8 : 1.4; if (hi > WIDEST + 2) return null; }
    if (from) while (hi - lo > 1.6) { const m = Math.max(0, hi - 0.8); if (yield* inside(cx + s * m, cz + c * m)) lo = m; else hi = m; }
    for (let n = 0; n < 5; n++) { const m = (lo + hi) / 2; if (yield* inside(cx + s * m, cz + c * m)) lo = m; else hi = m; }
    return lo;
  };
  for (let n = 0; n < 2; n++) for (const q of [Math.PI / 2, 0]) {      // to the middle of it, one way and then across
    const a = yield* edge(x, z, q), b = yield* edge(x, z, q + Math.PI); if (a === null || b === null) return null;
    x += Math.sin(q) * (a - b) / 2; z += Math.cos(q) * (a - b) / 2;
  }
  const r = []; for (let i = 0; i < RAYS; i++) { const e = yield* edge(x, z, i / RAYS * Math.PI * 2, i ? Math.max(0.8, r[i - 1] + 0.2) : undefined); if (e === null || e > WIDEST) return null; r.push(e); }
  if (Math.max(...r) < 0.5) return null;
  const s = { key, x, z, r, sure: [] }; for (let i = 0; i < RAYS; i++) { yield; const a = still(press, s, i); yield; if (a) s.sure.push(i); }      // the ways its edge reads cleanly: not the corners where two lie over each other
  return s;
}
const still = (press, s, i) => { const a = i / RAYS * Math.PI * 2, e = s.r[i], by = Math.max(0.15, e * 0.06), p = r => press(s.x + Math.sin(a) * r, s.z + Math.cos(a) * r) === s.key; return p(e - by) && !p(e + by); };      // two presses
export const outAt = (s, x, z) => { const a = Math.atan2(x - s.x, z - s.z) / (Math.PI * 2) * RAYS + RAYS, i = Math.floor(a), t = a - i; return Math.hypot(x - s.x, z - s.z) - (s.r[i % RAYS] * (1 - t) + s.r[(i + 1) % RAYS] * t); };      // m outside its edge; under 0, in it

// A few presses a frame, as many as `most`: the one the button has here, else the nearest there is. frame(x, z, secs) gives { shape, out } or null.
export function createReach(press, most = 7) {
  const known = new Map(), dull = new Map(); let at = 0, home = [0, 0], cand = null, work = null, now = null, t = 0, look = 0, miss = 0;
  const has = (key, x, z) => known.get(key)?.find(s => outAt(s, x, z) < 0.4), no = key => (dull.get(key) ?? 0) > t;
  const drop = s => { const l = known.get(s.key)?.filter(q => q !== s) ?? []; l.length ? known.set(s.key, l) : known.delete(s.key); if (now === s) now = null; };
  const want = (key, x, z) => { const s = has(key, x, z); if (s) { now = s; work = null; } else if (!work || work.key !== key) work = { key, g: shapeOf(press, key, x, z) }; };
  return {
    clear() { known.clear(); dull.clear(); now = work = cand = null; at = 0; },
    frame(x, z, dt) {
      t += dt; let left = most;
      const here = press(x, z); left--;
      if (here && !no(here)) { if (!(now?.key === here && outAt(now, x, z) < 0.6)) { if (work?.key !== here) now = null; want(here, x, z); } }
      else if (now && (outAt(now, x, z) < -0.5 || outAt(now, x, z) > NEAR)) { if (outAt(now, x, z) < -0.5) drop(now); now = null; }      // gone, or no longer to be had
      if (now && (look -= dt) < 0) {                  // is it still so? Somebody walking takes theirs along: no circle for them for a while
        look = 0.3; const i = now.sure[Math.floor(Math.random() * now.sure.length)] ?? 0; left -= 2; miss = still(press, now, i) ? 0 : miss + 1;
        if (miss > 1) { dull.set(now.key, t + 3); drop(now); miss = 0; }
      }
      while (left-- > 0) {
        if (work) { const q = work.g.next(); if (q.done) { const s = q.value; if (s) { known.set(work.key, [...known.get(work.key) ?? [], s].slice(-4)); now = s; } else dull.set(work.key, t + 25); work = null; } continue; }
        if (here && now) break;
        if (at === 0) { home = [Math.round(x / STEP), Math.round(z / STEP)]; cand = null; }
        const [i, k] = SPOTS[at++], px = (home[0] + i) * STEP, pz = (home[1] + k) * STEP, key = press(px, pz);
        if (key && !no(key)) { cand = key; at = 0; if (!here) { const s = has(key, px, pz); if (s !== now || !s) want(key, px, pz); } } else if (at >= SPOTS.length) { at = 0; if (!cand && now && !here) now = null; }
      }
      return now && !no(now.key) ? { shape: now, out: outAt(now, x, z) } : null;
    },
  };
}
