// The one fork on each long ride (No Hurry, ?hurry only): where it is, what is said there, and which way you took. No drawing; play.js rides it, check.mjs tries both ways.
// Finn, 2027-01-02, of the friends at a fork: "Yeah, these are good." Hank lists them, Pinion picks before he is done, they both look at you. First time you shrug, then you pick, and near the end the two of them swap.
// at: near where the ways part. via: a point on the other way. pick: Pinion's. shrug: what you say when you leave it to them. there: what is said on each way, once you are close to x, z.
// sawn: a tree down across one of the ways that somebody has cut already, in this story.
// Every way is right, and has something good on it.
export const FORKS = {
  driftless: { at: [192, -330], via: [74, -22], pick: 'main', goal: 'Pick a way, or don’t',
    said: [['Hank', 'So the road goes all the way round the hill. Or there’s gravel, and then it’s trail right down into town. Or the road, and then the'], ['Pinion', 'Trail.']], shrug: 'Sure. Whatever.',
    main: { words: ['Pinion', 'I can smell pancakes.'], at: [190, 66] }, other: { words: ['Hank', 'No hands! Look! No, don’t look!'], at: [74, -22] } },
  strade: { at: [212, -890], via: [55, -900], sawn: [33.7, -883.8], pick: 'other', goal: 'Pick a way: past the bar, or over the top',
    said: [['Hank', 'So there’s a bar that way. Or that way’s over the top, and you’d see everything. Or do we'], ['Pinion', 'Top.']],
    main: { words: ['Hank', 'There’s the bar! Is it open? It looks open.'], at: [150, -838] }, other: { words: ['Hank', 'You can see everything! Is that where we’re going? Is that where we were?'], at: [55, -900] } },
  redwood: { at: [498, 701], via: [433, 656], pick: 'main', goal: 'Pick a way: the gravel, or the road with the porch',
    said: [['Hank', 'The road’s got a porch on it, with dominoes. Or there’s gravel. Is gravel quieter? It’s louder, but it’s'], ['Pinion', 'Gravel.']],
    main: { words: ['Hank', 'Okay, yeah. Gravel.'], at: [512, 640] }, other: { words: ['Hank', 'There’s the porch! Who’s winning? Who’s ever winning?'], at: [433, 656] } },
  ridgegap: { at: [-205, -484], via: [-16, -236], pick: 'main', goal: 'Pick a way: the steep one, or the long one', swap: true,
    said: [['Hank', 'Let’s just go.'], ['Pinion', 'Hang on. Look at this.']],
    main: { words: ['Hank', 'Steep one! Yes!'], at: [-208, -368] }, other: { words: ['Pinion', 'No rush. Look at that.'], at: [-16, -236] } },
};
export const now = { goal: null };      // what the goal says while they wait for you (leg.js)
const far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
const near = (way, x, z, a, b) => { let best = 1e9, at = a; for (let u = a; u < b; u += 3) { const k = far(way.at(u), { x, z }); if (k < best) { best = k; at = u; } } return [best, at]; };

// A way with its spurs cut off: where it goes out along a trail and comes straight back (to a point on the way, or round the end of a road), it goes on from where it left.
export function tidy(way, from = 0) {
  const pts = []; for (let u = from; u < way.long; u += 2) pts.push(way.at(u)); pts.push(way.at(way.long));
  for (let i = 0; i < pts.length; i++) for (let j = Math.min(pts.length - 1, i + 100); j > i + 6; j--) if (far(pts[i], pts[j]) < 4) { pts.splice(i + 1, j - i - 1); break; }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + far(pts[i - 1], pts[i]));
  return { long: len.at(-1), at(u) {
    u = Math.max(0, Math.min(len.at(-1), u)); let a = 0, b = len.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (len[c] <= u) a = c; else b = c; }
    const p = pts[a], q = pts[b], f = len[b] > len[a] ? (u - len[a]) / (len[b] - len[a]) : 0; return { x: p.x + (q.x - p.x) * f, z: p.z + (q.z - p.z) * f, a: Math.atan2(q.x - p.x, q.z - p.z) };
  } };
}

// The two ways, each whole from the camp to the end: { stop (where they wait), main, other }, both { long, at(u) }. track is rides.js's.
export function forked(F, whole, to, track) {
  const main = tidy(whole), u0 = Math.max(0, near(main, ...F.at, 0, main.long)[1] - 40), via = { x: F.via[0], z: F.via[1] }, a = track(main.at(u0), via), b = track(via, to), long = a.long + b.long, alt = u => u < a.long ? a.at(u) : b.at(u - a.long);
  let d = 0, m = u0; for (; d < a.long; d += 1) { const [k, u] = near(main, alt(d).x, alt(d).z, Math.max(u0, m - 3), m + 9); if (k > 2.5) break; m = u; }
  return { stop: Math.max(1, m - 4), main, other: tidy({ long: m + long - d, at: u => u <= m ? main.at(u) : alt(u - m + d) }) };
}
// Which way you have taken, by where you are: 'main', 'other', or null while it could be either.
export function taken(f, x, z) {
  if (far(f.main.at(f.stop), { x, z }) < 16) return null;
  const [a] = near(f.main, x, z, f.stop + 12, f.stop + 200), [b] = near(f.other, x, z, f.stop + 12, f.stop + 200);
  return a < 9 && b > 14 ? 'main' : b < 9 && a > 14 ? 'other' : null;
}
// The tree across a way is cut already, as if you had done it (main.js, before the world is drawn).
export function sawn(F, trees, cleared) { const i = F?.sawn ? trees.findIndex(t => Math.hypot(t.x - F.sawn[0], t.z - F.sawn[1]) < 4) : -1; if (i >= 0 && !cleared.includes(i)) cleared.push(i); return i; }
