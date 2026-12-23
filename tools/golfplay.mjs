// Plays mini golf holes without a browser, for check.mjs and golfpar.mjs: how far is left to roll from anywhere on a hole,
// the best shot there is, and a player with shaky hands.
import * as G from '../src/minigolf.js';

const segd = (p, [a, b]) => { const eu = b[0] - a[0], ev = b[1] - a[1], l = eu * eu + ev * ev || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * eu + (p[1] - a[1]) * ev) / l)); return Math.hypot(p[0] - a[0] - eu * t, p[1] - a[1] - ev * t); };
// Metres left to roll from each spot to the cup, round the rails and through the pipes, on a 7 cm grid. Water is only a way
// on a hole with a kicker to jump it.
export function togo(h) {
  const C = 0.07, nu = Math.ceil((h.max[0] - h.min[0]) / C) + 1, nv = Math.ceil((h.max[1] - h.min[1]) / C) + 1, D = new Float64Array(nu * nv).fill(Infinity), open = new Uint8Array(nu * nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const p = [h.min[0] + i * C, h.min[1] + j * C];
    open[j * nu + i] = G.inside(h, ...p) && (h.kicks || G.surface(h, ...p) !== 'water')
      && h.rails.every((r, q) => { const b = h.boxes[q]; return p[0] < b[0] || p[1] < b[1] || p[0] > b[2] || p[1] > b[3] || segd(p, r) > G.BALL_R + 0.02; })
      && [...(h.tyres ?? []), ...(h.posts ?? [])].every(y => Math.hypot(p[0] - y.u, p[1] - y.v) > y.r + G.BALL_R) ? 1 : 0;
  }
  const cell = ([u, v]) => Math.round((v - h.min[1]) / C) * nu + Math.round((u - h.min[0]) / C);
  const spread = from => {                    // rings outward in steps of a tenth of a cell
    const Q = [], add = (k, d) => (Q[Math.round(d * 10 / C)] ??= []).push(k);
    from.forEach(([k, d]) => { D[k] = d; add(k, d); });
    for (let q = 0; q < Q.length; q++) for (const c of Q[q] ?? []) {
      const d = D[c]; if (Math.round(d * 10 / C) < q) continue;
      const i = c % nu, j = (c - i) / nu;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di, b = j + dj, k = b * nu + a; if ((!di && !dj) || a < 0 || b < 0 || a >= nu || b >= nv || !open[k]) continue; const e = d + C * Math.hypot(di, dj); if (e < D[k] - 1e-9) { D[k] = e; add(k, e); } }
    }
  };
  spread([[cell(h.cup), 0]]);
  for (let pass = 0; pass < 2; pass++) for (const p of h.pipes ?? []) { const m = cell([p.u, p.v]), e = D[cell(p.out)] + 0.5; if (e < D[m]) spread([[m, e]]); }
  return ([u, v]) => { let best = Infinity; const i = Math.round((u - h.min[0]) / C), j = Math.round((v - h.min[1]) / C); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (j + b) * nu + i + a; if (D[k] < best) best = D[k]; } return best; };
}

// How good a shot's end is: strokes still to come, roughly. Water puts the ball back and costs one.
const worth = (r, left, here) => r.ball.state === 'holed' ? 0 : r.ball.state === 'water' ? 2 + here : 1 + left([r.ball.u, r.ball.v]) / 8;
const RAD = Math.PI / 180;
// The best of about n shots from a lie: every few degrees and powers, then closer round the best few.
export function bestShot(h, lie, t, left, { da = 6, dp = 0.045, sure = 0, rnd } = {}) {
  const here = 1 + left(lie) / 8, all = [];                // (with no `sure`, the first shot found that goes in will do: none is better)
  const take = (yaw, p) => { const r = G.play(h, lie, yaw, p, t), e = { yaw, p, r, s: worth(r, left, here) }; all.push(e); return e; };
  for (let a = 0; a < 360; a += da) for (let p = 0.08; p <= 1.001; p += dp) { const e = take(a * RAD, p); if (!sure && !e.s) return e; }
  for (const b of all.sort((a, b) => a.s - b.s).slice(0, 4)) for (let y = -2; y <= 2; y++) for (let q = -2; q <= 2; q++) if (b.s > 0) { const e = take(b.yaw + y * da / 5 * RAD, Math.min(1, b.p + q * dp / 5)); if (!sure && !e.s) return e; }
  all.sort((a, b) => a.s - b.s);
  if (!sure) return all[0];
  // A careful player takes the shot that still works when it is a little off.
  for (const e of all.slice(0, 10)) { e.m = e.s; for (let k = 0; k < sure; k++) e.m += worth(G.play(h, lie, e.yaw + rnd() * 2 * RAD, Math.min(1, e.p * (1 + rnd() * 0.06)), t + rnd() * 0.3), left, here); }
  return all.slice(0, 10).sort((a, b) => a.m - b.m)[0];
}
// Plays the hole taking the best shot each time. Returns { n, done, path }.
export function perfect(h, max = h.par + 3, left = togo(h)) {
  let lie = h.tee, n = 0, t = 0;
  const path = [];
  while (n < max) {
    n++;
    const { yaw, p, r } = bestShot(h, lie, t, left);
    path.push(G.play(h, lie, yaw, p, t, { path: true }).pts);
    if (r.ball.state === 'holed') return { n, done: true, path };
    if (r.ball.state !== 'water') lie = [r.ball.u, r.ball.v];
    t = r.t;
  }
  return { n, done: false, path };
}
// Plays it `rounds` times with shaky hands (2 degrees, 6% of power): the average strokes, ten at the most.
export function shaky(h, rounds, left = togo(h)) {
  let seed = 7;
  const u = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rnd = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
  let total = 0;
  for (let k = 0; k < rounds; k++) {
    let lie = h.tee, n = 0, t = k * 1.7;
    while (n < 10) {
      n++;
      const e = bestShot(h, lie, t, left, { da: 9, dp: 0.07, sure: 3, rnd }), r = G.play(h, lie, e.yaw + rnd() * 2 * RAD, Math.min(1, e.p * (1 + rnd() * 0.06)), t);
      if (r.ball.state === 'holed') break;
      if (r.ball.state === 'water') n++; else lie = [r.ball.u, r.ball.v];
      t = r.t + 2;
    }
    total += Math.min(10, n);
  }
  return total / rounds;
}
// Every 6 degrees across from the tee and every 5% of power: how many go in, get wet or get off the felt.
export function spray(h) {
  let aces = 0, wet = 0, lost = 0, shots = 0;
  for (let a = -90; a <= 90; a += 6) for (let p = 0.05; p <= 1.001; p += 0.05) {
    const { ball } = G.play(h, h.tee, a * RAD, p);
    shots++;
    if (!(ball.u >= h.min[0] - 0.01 && ball.u <= h.max[0] + 0.01) || !G.inside(h, ball.u, ball.v)) lost++; else if (ball.state === 'holed') aces++; else if (ball.state === 'water') wet++;
  }
  return { aces, wet, lost, shots };
}

// The longest a ball stands still before the game says it is at rest, in seconds, over `n` shots from round the hole.
export function longestWait(h, n) {
  let seed = 11, worst = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < n;) {
    const lie = [h.min[0] + rnd() * (h.max[0] - h.min[0]), h.min[1] + rnd() * (h.max[1] - h.min[1])];
    if (!G.inside(h, ...lie) || G.surface(h, ...lie) === 'water' || h.rails.some(r => segd(lie, r) < G.BALL_R + 0.04)) continue;
    k++;
    const ball = G.ballAt(h, lie), dt = 1 / 60;
    G.hit(ball, rnd() * 2 * Math.PI, rnd());
    for (let t = 0, still = 0; G.moving(ball); t += dt) {
      const { u, v } = ball;
      G.roll(ball, h, dt, t);
      still = ball.state === 'roll' && Math.hypot(ball.u - u, ball.v - v) < 0.04 * dt ? still + dt : 0;
      worst = Math.max(worst, still);
    }
  }
  return worst;
}
