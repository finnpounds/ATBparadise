// No Hurry's first ride: once round the block on the bike you have just built, with Hank and Pinion (a shakedown ride). Finn, 2027-01-01: "there's like a tutorial, you know, maybe parts of the tutorial are skippable".
// Each thing a hand has to know comes up once, where there is a use for it: pedaling, standing up to sprint, a hop, stopping on a mark, changing a part. Nothing in it can be failed, whatever you ride past is passed, and riding off ends it.
// Words and rules only, no page: check.mjs rides it. play.js draws it. Kept in the save as hurry.lap: 'ask', 'on', 'done'; a save from before there was one has none, and is never asked. Every word, place and number is Claude's.
import { firstRide } from '../coach.js';

export const WAY = [[-47, -121], [-180, -123], [-292, -164], [-199, -167], [-54, -176]], HOME = { x: -54, z: -121 };      // out by the road and back by the gravel, then over the grass to the pile
export const SPRINT = 120, SIGN = 205, HOSE = 345, CHALK = 34;      // m along it: where Hank goes, the sign, the hose; and how far before the end of the gravel the line is
export const PACE = 9.5, OFF = 70, AWAY = 130;      // m/s Hank sprints at; m from both of them when you have gone your own way; m from home when you have, unasked
export const ASK = ['Hank: “Is it on tight? All of it? I’d go round the block first.”', { label: 'Ride round the block with them', note: 'A couple of minutes: what the buttons do, as you need them' }, { label: 'Skip it', note: 'You know how to ride. Straight to the jobs' }];
export const SAY = {
  go: ['Pinion', 'Follow me. If it falls off, shout.'], sprint: ['Hank', 'First to the town sign!'], won: ['Hank', 'I was deciding when to start.'], lost: ['Hank', 'I won? Did I? I won!'],
  hose: ['Pinion', 'Hose. Hop it.'], clean: ['Pinion', 'Dry as toast.'], wet: ['Hank', 'I’d have gone round. No. I’d have got wet, too.'],
  stop: ['Hank', 'See the chalk line? Go fast, then stop right on it.'], on: ['Hank', 'On the line! I’d have stopped early. Or late.'], near: n => ['Hank', `${n} ${n === 1 ? 'foot' : 'feet'} off. I’d call that parking.`], past: ['Hank', 'Or don’t stop. Is that better? It looked better.'],
  fit: ['Pinion', 'Anything feel off? Change it. Any time, anywhere.'], changed: ['Pinion', 'Good. Keep doing that, all the way there.'], over: ['Pinion', 'It holds together. Now it needs a bed on the back.'], left: ['Pinion', 'Good enough. We’ll be at the house.'],
};

export const begin = long => ({ beat: 'go', long, u: 0, stood: 0, fast: false, tick: 0, t: 0, out: false });
// One moment of it. m: { u: how far along you are, v: m/s, stand, up: both wheels off the ground, hank: how far along Hank is, build: your bike, as something to compare }. Gives what is said now, [who, words], or null; s.over when it is done.
export function step(s, m, dt) {
  const next = (beat, said) => { s.beat = beat; s.t = 0; return said; }, was = s.u, chalk = s.long - CHALK; s.u = m.u; s.t += dt; s.tick -= dt;
  const got = () => { s.tick = 1.1; };
  if (s.beat === 'go') { if (!s.out) { s.out = true; return SAY.go; } if (m.u > 25 && m.v > 2) { got(); return next('roll', null); } }
  if (s.beat === 'go' || s.beat === 'roll') { if (m.u > SPRINT) return next('sprint', SAY.sprint); return null; }
  if (s.beat === 'sprint') {
    if (m.stand && m.v > 2 && (s.stood += dt) > 1.2 && !s.up) { s.up = true; got(); }
    if (m.u >= SIGN) return next('after', m.hank < SIGN ? SAY.won : SAY.lost); return null;
  }
  if (s.beat === 'after') { if (m.u > HOSE - 48) return next('hose', SAY.hose); return null; }
  if (s.beat === 'hose') {
    if (was < HOSE && m.u >= HOSE) { s.wet = !m.up; if (m.up) got(); return next('dry', m.up ? SAY.clean : SAY.wet); }
    return null;
  }
  if (s.beat === 'dry') { if (s.t > 2.5 || m.u > chalk - 45) return next('stop', SAY.stop); return null; }
  if (s.beat === 'stop') {
    if (m.v > 4.4) s.fast = true; const off = Math.abs(m.u - chalk);
    if (s.fast && m.v < 0.4) { s.fast = false; if (off < 14) { got(); s.build = m.build; const n = Math.round(off / 0.3048); return next('said', n <= 2 ? SAY.on : SAY.near(n)); } }
    if (m.u > chalk + 18) { s.build = m.build; return next('said', SAY.past); } return null;
  }
  if (s.beat === 'said') { if (s.t > 3.2) return next('fit', SAY.fit); return null; }
  if (s.beat === 'fit') {
    if (m.build !== s.build) { got(); return next('end', SAY.changed); }
    if (s.t > 22) return next('end', null); return null;      // not now, then
  }
  if (s.beat === 'end' && s.t > 3.5) { s.over = true; return SAY.over; }
  return null;
}
// What to press now, { text, done }, or null. using: 'pad', 'keys', 'touch'.
export function how(s, v, using) {
  const on = (pad, keys, touch) => ({ pad, keys, touch })[using], say = text => ({ text, done: false });
  if (s.tick > 0) return { text: s.did ?? '', done: true };
  const text = s.beat === 'go' ? firstRide('ride', {}, v, using) : s.beat === 'sprint' && !s.up ? firstRide('stand', {}, v, using) : s.beat === 'hose' ? firstRide('hop', {}, v, using)
    : s.beat === 'stop' ? s.fast ? on('[R2], all of it, to skid to a stop', 'Hold [S] to stop', 'Hold [Rear] to skid to a stop') : 'Get some speed first' : s.beat === 'fit' ? on('Tap [Create] for your bike', '[B] for your bike', 'Tap [Parts] for your bike') : '';
  if (!text) return null; s.did = text; return say(text);
}
