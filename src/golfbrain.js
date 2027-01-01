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
  return { yaw: shot.yaw + bell() * off * 8 * Math.PI / 180, power: Math.max(0.05, Math.min(1, shot.power * (1 + bell() * off * 0.28))) };
}

// ---- Who is at each course: clothes by a number (apparel.js someone), what else is theirs, how good they are, their ball, and what only they say. ----
// hi as you come up, win and lose at the end of a round (theirs), ask on the card. Names and words are made up; no name is used anywhere else in the game.
const R = (name, n, look, skill, ball, hi, win, lose) => ({ name, n, look: { beard: 'none', ...look }, skill, ball, hi, win, lose });
export const REGULARS = {
  fells: R('Quincy', 11, { hair: 'short', hairColor: 'grey', height: 181 }, 0.6, 0xf2b134, 'Nine holes. I’ve been on the seventh since spring.', 'Spring finally paid off.', 'Back to the seventh, then.'),
  tutorial: R('Maude', 23, { hair: 'bun', hairColor: 'white', height: 158 }, 0.35, 0xf06aa6, 'I only play the easy ones, dear. These are the easy ones.', 'Oh! I’ve won. Is that allowed?', 'Lovely. Now show me how you did that.'),
  fourwinds: R('Dashiell', 31, { hair: 'shaggy', hairColor: 'dark', height: 185 }, 0.75, 0x4fb3ff, 'I have a theory about the third hole. It’s wrong so far.', 'The theory holds!', 'New theory: you’re good.'),
  paradise: R('Kirby', 5, { hair: 'curly', hairColor: 'bleached', height: 172 }, 0.7, 0xff7a3c, 'Same lines as a bike. Look where you want to go.', 'Looked where I wanted to go!', 'You looked harder.'),
  ridgegap: R('Trudy', 47, { hair: 'ponytail', hairColor: 'brown', height: 169 }, 0.55, 0x8fd14f, 'Thirty years at the mill. Now I play it.', 'Shift’s over. I win.', 'Docked again.'),
  bridges: R('Jasper', 52, { hair: 'short', hairColor: 'ginger', beard: 'full', height: 179 }, 0.6, 0xe5533d, 'The beaver cheats. Otherwise it’s a fair course.', 'Beat you and the beaver.', 'You and the beaver are working together.'),
  driftless: R('Sunniva', 61, { hair: 'long', hairColor: 'blond', height: 175 }, 0.65, 0xffe066, 'You betcha I’ll play.', 'Uff da. Sorry about that.', 'Well, that’s different.'),
  fellsisland: R('Pascal', 71, { hair: 'buzz', hairColor: 'black', height: 176 }, 0.8, 0xb388ff, 'Puddingstone. Forty kinds of bounce.', 'Forty-one.', 'You found the good bounce.'),
  highland: R('Mungo', 83, { hair: 'mullet', hairColor: 'ginger', beard: 'big', height: 183 }, 0.7, 0xf4f1e8, 'Nae wind today. Well. Nae much.', 'It was the wind.', 'It was the wind!'),
  redwood: R('Calla', 97, { hair: 'long', hairColor: 'grey', height: 167 }, 0.5, 0xff9db0, 'Go slowly. The trees do.', 'Slowly did it.', 'You were slower. I respect that.'),
  volcano: R('Vito', 103, { hair: 'bald', hairColor: 'grey', beard: 'moustache', height: 171 }, 0.65, 0x66e0c2, 'I lost a ball in the lava once. It’s still going.', 'The mountain is pleased.', 'The mountain wants a word.'),
  strade: R('Umberto', 113, { hair: 'short', hairColor: 'white', beard: 'moustache', height: 174 }, 0.75, 0xd94f4f, 'First we play. Then we argue about it. Then lunch.', 'Lunch is on you.', 'Lunch is on me. Small lunch.'),
  fattire: R('Koji', 127, { hair: 'bun', hairColor: 'black', height: 177 }, 0.6, 0x4fd1ff, 'Tide’s out. We’ve got about a round.', 'Just before the tide.', 'Washed out.'),
  wheelhouse: R('Hedda', 131, { hair: 'bun', hairColor: 'auburn', height: 173 }, 0.8, 0xffc233, 'Built half of these holes. The fair half.', 'I know where it’s buried.', 'I’m moving that hole.'),
  homespoke: R('Ramona', 139, { hair: 'curly', hairColor: 'dark', height: 166 }, 0.5, 0xff8a5c, 'It ends up where it starts. Most things do.', 'And I end up ahead!', 'And I end up buying.'),
  harvard: R('Cecily', 149, { hair: 'short', hairColor: 'black', height: 164 }, 0.85, 0x9e1b32, 'I’m meant to be writing. Don’t tell anyone.', 'This counts as research.', 'Revise and resubmit.'),
  dropout: R('Zeke', 151, { hair: 'mullet', hairColor: 'bleached', height: 180 }, 0.45, 0x39e07a, 'No holes barred. That’s a joke. Hit it.', 'No way. NO way.', 'Yeah, that tracks.'),
  highflange: R('Soren', 157, { hair: 'shaggy', hairColor: 'blond', beard: 'stubble', height: 186 }, 0.7, 0xff6b6b, 'Listen for the 4:10. Then putt.', 'Right on time.', 'Delayed. Again.'),
  alm: R('Ursula', 163, { hair: 'ponytail', hairColor: 'grey', height: 170 }, 0.7, 0xd62828, 'The cows have right of way.', 'The cows saw that.', 'The cows saw that.'),
  hoodoo: R('Dimitri', 167, { hair: 'long', hairColor: 'dark', beard: 'goatee', height: 182 }, 0.55, 0x2ec4b6, 'Hot felt. It rolls forever, or it doesn’t.', 'It rolled forever!', 'It didn’t.'),
  momiji: R('Uma', 173, { hair: 'short', hairColor: 'black', height: 162 }, 0.8, 0xffffff, 'Breathe out, then putt.', 'Breathed out.', 'I held my breath. My mistake.'),
  headlands: R('Eamon', 179, { hair: 'curly', hairColor: 'white', beard: 'full', height: 178 }, 0.6, 0xf2a33a, 'Aim for the lamp. Everybody does.', 'Home safe.', 'On the rocks.'),
  arcade: R('Yolanda', 181, { hair: 'afro', hairColor: 'black', height: 171 }, 0.75, 0x39ffea, 'No tilting. I’m watching your hip.', 'High score! Mine.', 'Put your initials in.'),
  bobrun: R('Stellan', 191, { hair: 'buzz', hairColor: 'blond', height: 188 }, 0.7, 0xff5a3c, 'Four people used to sit in this. Now it’s just a ball.', 'Gold.', 'Silver is a nice color.'),
  dockside: R('Freya', 193, { hair: 'ponytail', hairColor: 'ginger', height: 168 }, 0.65, 0xffd23f, 'If it smells of fish, you’re on line.', 'Hauled it in.', 'The one that got away.'),
  toybox: R('Jocasta', 197, { hair: 'bun', hairColor: 'pink', height: 161 }, 0.55, 0xff4fa0, 'Everything goes back in the box after.', 'My toys, my rules.', 'You can borrow it again.'),
};
export const regularAt = site => REGULARS[site.course.id] ?? REGULARS.fells;
