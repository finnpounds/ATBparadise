// What a teacher does on the bike while you watch (school.js): out along a line past you, the one thing you came to see done well and not
// too fast, round at the end and back to where they started. No rendering, and no rules of the bike's own: this is a demonstration, drawn by
// hand on the real ground, so it always comes off. school.js draws it.
const G = 9.8, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clean = () => ({ x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, steer: 0, crank: 0, vx: 0, vz: 0, stand: 0, wheelie: 0, nose: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0, flip: 0, flipOver: 0 });
const SPEED = { hop: 4.6, stall: 3.4, jump: 7.6, wheelie: 4.6, manual: 5.6, 180: 4.4, skid: 6.4, track: 3.6, pump: 3.4, berm: 5.4, ride: 5 };
// The way round at the end of a line and back beside it: k is which hand it is on (1 its left, -1 its right). treespot.js looks along both before
// a line is chosen, so that nobody shows you a wheelie through a tree.
const ROUND = 1.7;
const round = (x, z, h, turn, k) => [x + k * Math.cos(h) * ROUND * (1 - Math.cos(turn)) + Math.sin(h) * ROUND * Math.sin(turn), z - k * Math.sin(h) * ROUND * (1 - Math.cos(turn)) + Math.cos(h) * ROUND * Math.sin(turn)];
const beside = (s, S, k) => k * 2 * ROUND * ease(s / Math.max(6, S * 0.5));
export function wayBack([x, z, h, L], k) {
  const S = Math.floor(L / 0.5) * 0.5, on = (s, o) => [x + Math.sin(h) * s + Math.cos(h) * o, z + Math.cos(h) * s - Math.sin(h) * o], way = [];
  for (let a = 0.2; a < Math.PI; a += 0.25) way.push(round(...on(S, 0), h, a, k));
  for (let s = S; s > 0; s -= 0.4) way.push(on(s, beside(s, S, k)));
  return way;
}
const LOG = 0.32;                                           // how high you stand on one

// place: treespot.js, with `run` [x, z, heading, metres, which hand they come back on] or `line` [x, z, x, z ...]. ground(x, z).
export function createRide(show, place, ground) {
  const line = place.line ?? null, hand = place.run?.[4] ?? 1, jump = ['whip', 'nose', 'flip'].includes(show), pose = clean();
  // Where it goes, as points a half metre apart with how far along each is.
  const pts = [];
  if (line) for (let i = 0; i + 3 < line.length; i += 2) { const [ax, az, bx, bz] = line.slice(i, i + 4), d = Math.hypot(bx - ax, bz - az); for (let u = 0; u < d; u += 0.5) pts.push([ax + (bx - ax) * u / d, az + (bz - az) * u / d]); }
  else { const [x, z, h, L] = place.run; for (let u = 0; u <= L; u += 0.5) pts.push([x + Math.sin(h) * u, z + Math.cos(h) * u]); }
  const S = (pts.length - 1) * 0.5, at = s => { const f = Math.max(0, Math.min(pts.length - 1.001, s / 0.5)), i = Math.floor(f), u = f - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  const way = s => { const a = at(s - 0.8), b = at(s + 0.8); return Math.atan2(b[0] - a[0], b[1] - a[1]); }, up = s => ground(...at(s));
  let mid = 0; { let best = Infinity; pts.forEach((p, i) => { const d = Math.hypot(p[0] - place.spot[0], p[1] - place.spot[1]); if (d < best) { best = d; mid = i * 0.5; } }); }
  // Off a jump: where its lip is, and where to come down.
  let lip = 0, land = 0;
  if (jump) {
    let top = -Infinity, base = Infinity;
    for (let s = Math.max(0, mid - 9); s < Math.min(S, mid + 9); s += 0.25) { const u = up(s); if (u > top) top = u; }
    for (let s = Math.max(0, mid - 9); s < mid; s += 0.25) base = Math.min(base, up(s));
    const high = top - (top - base) * 0.12;
    for (let s = Math.max(0, mid - 9); s < Math.min(S, mid + 9); s += 0.25) if (up(s) > high) { if (!lip) lip = s; land = s; }
    if (!lip) lip = mid - 2;
    land = Math.max(land + 1.4, lip + 3);
  }
  const top = SPEED[jump ? 'jump' : show] ?? 5;
  let s = 0, v = 0, y = up(0), vy = 0, air = false, airT = 0, airFor = 1, did = 0, t = 0, hold = 0, phase = 'out', turn = 0, from = null, side = 0, done = false, peak = 0;
  const leap = (T, dy = 0) => { air = true; airT = 0; airFor = T; vy = (dy + G * T * T / 2) / T; did++; };
  function step(dt) {
    t += dt;
    const p = pose;
    let pedal = false, want = top, h = 0, extra = 0;
    p.skid = false; p.table = 0; p.stand = 0; p.drift = 0;
    if (phase === 'out') {
      const near = s > mid - 1.5;
      if (show === 'track' && did === 0 && s > mid - 2) { want = Math.max(0, (mid - s) * 2); if (v < 0.15) { v = 0; want = 0; hold += dt; if (hold > 4.6) did = 1; } p.stand = 1; }
      if (show === 'stall' && did === 1 && !air) { want = 0; v = 0; hold += dt; p.stand = 1; if (hold > 1.3) { v = 2.4; leap(0.42, -LOG); } }
      if (show === 'pump') {                                // legs down the back of each one, light up the front
        const k = up(s + 0.7) - up(s - 0.7); if (s > 4) { p.stand = k < -0.03 ? 1 : 0.25; want = Math.min(6.6, 3.4 + (s - 4) * 0.16); pedal = false; } else pedal = true;
      } else pedal = v < want - 0.05 || ['ride', 'wheelie', 'berm'].includes(show);
      if (show === 'skid' && s > mid - 3 && did === 0) { p.skid = true; v = Math.max(1.4, v - 3.4 * dt); want = v; hold += dt; extra = 0.75 * ease(hold / 0.5) * (v < 2 ? ease((v - 1.4) / 0.6) : 1); p.steer = -extra * 0.7; pedal = false; if (v <= 1.41) did = 1; } else p.steer = 0;
      if (show === 'manual' && s > 5 && s < S - 5) { p.stand = 1; pedal = false; want = v; }
      v += Math.max(-6 * dt, Math.min((jump ? 3.6 : 3) * dt, want - v));
      s += v * dt;
      if (!air) {
        if ((show === 'hop' && did === 0 && s > mid - 1.55) || (show === '180' && did === 0 && s > mid)) leap(show === 'hop' ? 0.62 : 0.66);
        if (show === 'stall' && did === 0 && s > mid - 1.1) { leap(0.36, LOG); peak = mid; }
        if (jump && did === 0 && s >= lip) { const T = Math.max((land - lip) / v, show === 'flip' ? 0.95 : 0.6); v = (land - lip) / T; leap(T, up(land) - up(s)); }
      }
      const tipUp = show === 'wheelie' ? 0.62 : show === 'manual' ? 0.5 : 0, on = tipUp && s > 5 && s < S - 5;
      p.wheelie += ((on ? tipUp + 0.05 * Math.sin(t * 5) : 0) - p.wheelie) * Math.min(1, dt * 5);
      const nose = show === 'nose' && did && (air ? airT / airFor > 0.35 : s < Math.min(S - 1, land + 9));
      p.nose += ((nose ? 0.36 + 0.03 * Math.sin(t * 6) : 0) - p.nose) * Math.min(1, dt * 6);
      if (s >= S - 0.6) { phase = 'turn'; from = [...at(S), way(S)]; turn = 0; side = 1; }
    } else if (phase === 'turn') {
      want = 2.2; v += Math.max(-5 * dt, Math.min(2 * dt, want - v)); turn += v / ROUND * dt; pedal = true;
      if (turn >= Math.PI) { turn = Math.PI; if (from[3]) { done = true; } else { phase = 'back'; s = S; } }
    } else {
      want = Math.min(4.6, 1.2 + s * 0.8); v += Math.max(-4 * dt, Math.min(2.5 * dt, want - v)); s -= v * dt; pedal = s > 5;
      side = beside(s, S, hand);
      if (s <= 0.4) { done = true; v = 0; }
    }
    // Where that is.
    let x, z;
    if (phase === 'out') { [x, z] = at(s); h = way(s); }
    else if (phase === 'turn') { [x, z] = round(...from, turn, hand); h = from[2] + turn * hand; }
    else { [x, z] = at(s); const w = way(s); x += Math.cos(w) * side; z -= Math.sin(w) * side; h = w + Math.PI; }
    const g = ground(x, z) + (show === 'stall' && did === 1 && Math.abs(s - mid) < 0.9 ? LOG : 0);
    if (air) {
      airT += dt; vy -= G * dt; y += vy * dt;
      const u = Math.min(1, airT / airFor);
      if (show === 'whip') p.table = 0.95 * Math.sin(Math.PI * u);
      if (show === 'flip') p.flipOver = 2 * Math.PI * ease((u - 0.06) / 0.88);
      if (show === '180') p.flip = Math.PI * ease(u);
      if ((vy < 0 && y <= g) || airT > airFor + 0.4) { air = false; y = g; p.flipOver = 0; hold = 0; if (show === '180') p.flip = Math.PI; }
    } else {
      y = g;
      if (show === '180' && did) { hold += dt; const u = ease((hold - 1.3) / 0.7); p.flip = Math.PI * (1 + u); if (u >= 1) { p.flip = 0; } if (hold < 1.3) pedal = false; }
    }
    const f = 0.53, slope = air ? Math.atan2(vy, Math.max(v, 2)) * 0.45 : Math.atan2(ground(x + Math.sin(h) * f, z + Math.cos(h) * f) - ground(x - Math.sin(h) * f, z - Math.cos(h) * f), 2 * f);
    p.pitch += (slope - p.pitch) * Math.min(1, dt * (air ? 7 : 16));
    const bend = phase === 'turn' ? v / ROUND * hand : phase === 'out' && v > 0.5 ? wrap(way(s + 0.6) - way(s - 0.6)) / 1.2 * v : 0, lean = Math.max(-0.62, Math.min(0.62, -Math.atan(bend * v / G)));
    p.lean += (lean - p.lean) * Math.min(1, dt * 7);
    if (!p.skid) p.steer = phase === 'turn' ? 0.42 * hand : Math.max(-0.4, Math.min(0.4, bend / Math.max(v, 1)));
    if (show === 'track' && v < 0.3 && did === 0) { p.steer = 0.35 + 0.18 * Math.sin(t * 5.2); p.lean = 0.05 * Math.sin(t * 3.7); }
    Object.assign(p, { x, y, z, heading: h + extra, grounded: !air, vx: Math.sin(h) * v, vz: Math.cos(h) * v });
    if (pedal && !air) p.crank += dt * Math.max(3.5, v * 1.5);
    return { pose: p, pedalling: pedal && !air, done, trick: did > 0 || s > mid + 2, out: phase === 'out' };
  }
  return { step, start: [...pts[0], way(0)], length: S };
}
