// Somebody else playing mini golf with you: where the cup is from anywhere on a hole, and how they pick a shot. Plain maths; golfmate.js
// has who they are and draws them. tools/golfplay.mjs (check.mjs, the pars) uses togo too.
import * as G from './minigolf.js';

export const segd = (p, [a, b]) => { const eu = b[0] - a[0], ev = b[1] - a[1], l = eu * eu + ev * ev || 1e-9, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * eu + (p[1] - a[1]) * ev) / l)); return Math.hypot(p[0] - a[0] - eu * t, p[1] - a[1] - ev * t); };
// Metres left to roll from each spot to the cup, round the rails and through the pipes, on a 7 cm grid. Water is only a way
// on a hole with something to throw the ball over it.
export function togo(h) {
  const jumps = !!(h.kicks || h.pads || h.pipes?.some(p => p.loft));
  const C = 0.07, nu = Math.ceil((h.max[0] - h.min[0]) / C) + 1, nv = Math.ceil((h.max[1] - h.min[1]) / C) + 1, D = new Float64Array(nu * nv).fill(Infinity), open = new Uint8Array(nu * nv);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const p = [h.min[0] + i * C, h.min[1] + j * C];
    open[j * nu + i] = G.inside(h, ...p) && (jumps || G.surface(h, ...p) !== 'water')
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

// What is left after a shot, in strokes, roughly.
const worth = (r, left, here) => r.ball.state === 'holed' ? 0 : r.ball.state === 'water' ? 2 + here : 1 + left([r.ball.u, r.ball.v]) / 8;

// Thinks a shot over, a slice at a time: call step(ms) each frame till it answers { yaw, power }. They try shots at the cup and up the
// lane first, then all round, then the best few again a little off, as somebody does who knows their own hands aren't steady.
export function think(h, lie, t, left, skill, rnd = Math.random) {
  const here = 1 + left(lie) / 8, aim = G.lookFrom(h, lie), tries = [], all = [], deg = Math.PI / 180;
  const far = Math.hypot(h.cup[0] - lie[0], h.cup[1] - lie[1]);
  for (const a of [0, -3, 3, -7, 7, -12, 12, -20, 20, -32, 32, -48, 48]) for (const p of far < 2.5 ? [0.16, 0.24, 0.32, 0.42, 0.6] : [0.25, 0.37, 0.5, 0.62, 0.75, 0.9]) tries.push([aim + a * deg, p]);
  if (skill > 0.5) for (let a = 60; a <= 300; a += 20) for (const p of [0.4, 0.65, 0.9]) tries.push([aim + a * deg, p]);
  let i = 0, best = null, close = 0;
  return {
    step(ms) {
      const until = performance.now() + ms;
      do {
        if (i >= tries.length) {
          all.sort((a, b) => a.s - b.s);
          if (close++ < (skill > 0.4 ? 2 : 1)) { for (const b of all.slice(0, 5)) for (let k = 0; k < 8; k++) tries.push([b.yaw + (rnd() - 0.5) * 6 * deg / close, Math.min(1, b.power * (1 + (rnd() - 0.5) * 0.2 / close))]); continue; }
          best = all[0]; break;
        }
        const [yaw, power] = tries[i++], r = G.play(h, lie, yaw, power, t);
        all.push({ yaw, power, s: worth(r, left, here) + 0.15 * power });
      } while (performance.now() < until);
      return best;
    },
    // The best so far, if they have to hit it now.
    best: () => best ?? all.reduce((a, b) => !a || b.s < a.s ? b : a, null),
  };
}
// What their hands make of it: off by up to a few degrees and a few parts in a hundred, by how good they are (skill 0 to 1); long ones more.
export function shaky(shot, skill, rnd = Math.random) {
  const bell = () => rnd() + rnd() + rnd() - 1.5, off = 1.15 - skill;
  return { yaw: shot.yaw + bell() * off * 4.5 * Math.PI / 180, power: Math.max(0.05, Math.min(1, shot.power * (1 + bell() * off * 0.17))) };
}
