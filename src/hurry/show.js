// Bix and Hetty show you things (No Hurry, ?hurry only): a trick on the trail now and then, and the basics of a hobby the first time you pick it up. Finn, 2027-01-01: "what about tutorials for no hurry?", "and how does progression with learning tricks go?", and "yeah" to the two.
// Words and rules only, no page: check.mjs runs them. pals.js draws them. Nothing here can be failed, and nothing waits for it. Every word and number is Claude's.
import { MOVE, CHAPTERS, known } from '../chapters.js';
import { resolve } from '../catalogue.js';

// In the order they come up. leg: not before that stage of the trip: all of them are out by the second island, Spindle Creek (Finn, 2027-01-01: "you should have it all down by spindle creek"), each after the easier ones it is made of (chapters.js, where all of them can be done at any time). can(build): there is a use for it on that bike. did(m): you are doing it now, for `secs` in all. m is the bike as physics.js keeps it, with v in m/s.
// The hint at the foot of the picture is the chapters' own (MOVE). At your own pace: a little of it will do. What the trick list wants for the same trick is more.
const hand = b => resolve(b).brakes.id !== 'none';
export const SHOWS = [
  { id: 'skid', leg: 1, who: 'Bix', watch: 'Watch. This one’s just for fun.', did: m => m.skid && m.grounded && m.v > 2, secs: 0.4, good: 'You drew a line! I’m framing that.' },
  { id: 'wheelie', leg: 1, who: 'Hetty', watch: 'Sit back, and pedal the front wheel up.', did: m => m.grounded && !m.manual && m.wheelie > 0.3 && !m.twirl, secs: 0.8, good: 'There it is. Nobody forgets their first one.' },
  { id: 'manual', leg: 1, who: 'Bix', watch: 'Front wheel up, no pedaling. It’s lazy. It’s great.', did: m => m.manual && m.wheelie > 0.15 && !m.twirl, secs: 0.8, good: 'Look at you! Not even pedaling!' },
  { id: 'bunny', leg: 1, who: 'Hetty', watch: 'Lean back, then hop. It’s a taller hop.', did: m => !m.grounded && m.hopTip > 0.23, secs: 0.02, good: 'You could clear a dog with that. Don’t.' },
  { id: '180', leg: 1, who: 'Hetty', watch: 'Sometimes I like to see where I’ve been.', did: m => m.fakie && m.grounded, secs: 0.1, good: 'Backwards! It’s a whole other trail.' },
  { id: 'stoppie', leg: 2, who: 'Bix', watch: 'Front brake. Gently. I said gently.', can: hand, did: m => m.grounded && m.nose > 0.1, secs: 0.35, good: 'Back wheel up! On purpose!' },
  { id: 'barwheelie', leg: 2, who: 'Hetty', watch: 'Front wheel up, and then just throw the bars away.', did: m => m.twirl === 'bar' && m.grounded, secs: 0.1, good: 'Look, no hands. Look, hands.' },
  { id: 'barspin', leg: 2, who: 'Bix', watch: 'Let go of the bars. They come back. Usually.', did: m => m.twirl === 'bar' && !m.grounded, secs: 0.1, good: 'They came back!' },
].map(q => ({ ...q, how: MOVE[q.id].how }));
export const EVERY = 150, FIRST = 60, TRY = 24, AGAIN = 6.5, AT = [0.22, 0.62];      // s of riding between two when they come by, and before the first; s the hint is up; s till they do it once more; how far along a ride down
export const HI = [['Bix', 'On your left!'], ['Hetty', 'Only me.']], BYE = ['Bix', 'See you at the house!'], WHERE = ['Hetty', 'They’re all in the pause menu, under Tricks. You can go and do any of them now.'], BIG = ['Bix', 'That’s all of mine. Flips want a big jump. Pause, Tricks, and it takes you to one.'];      // WHERE: once, after the first. BIG: once, when they have no more to show and you have some to learn
// How far along the trip a step is, 1 to 5: the island you are on, or home at the end.
export const legOf = (steps, step) => Math.min(5, 1 + steps.slice(0, steps.indexOf(step) + 1).filter(s => /^done/.test(s)).length);
// The chapter they would do next, by then: the first not finished, the first four on the first island, and all seven from Spindle Creek on. { ch, who } or null.
export const chapter = (state, leg) => { const c = CHAPTERS.slice(0, leg < 2 ? 4 : 7).find(q => q.moves.some(m => !known(state, m))); return c ? { ch: c.n, who: `${c.n % 2 ? 'Bix' : 'Hetty'} would do this one next` } : null; };

// Which is next: what you have never done and been shown least, twice at most. H.shown: { id: times }, H.did: { id: 1 }.
export function next(H, state, who = null, leg = 5) {
  const S = H.shown ?? {}, left = SHOWS.filter(q => q.leg <= leg && !H.did?.[q.id] && !known(state, MOVE[q.id]) && (S[q.id] ?? 0) < 2 && (!q.can || q.can(state.build)) && (!who || who.includes(q.who)));
  return left.sort((a, b) => (S[a.id] ?? 0) - (S[b.id] ?? 0))[0] ?? null;      // (sort keeps the order of equals)
}
export const begin = (H, q) => { (H.shown ??= {})[q.id] = (H.shown[q.id] ?? 0) + 1; return { q, t: 0, got: 0, tick: 0, over: false }; };
// One moment of it: 'show' when they are to do it, 'done' as you have, 'over' at the end, or null.
export function step(s, H, m, dt) {
  const was = s.t; s.t += dt; if (s.tick > 0) { s.tick -= dt; if (s.tick <= 0) { s.over = true; return 'over'; } return null; }
  if (s.q.did(m) && (s.got += dt) >= s.q.secs) { (H.did ??= {})[s.q.id] = 1; s.tick = 1.4; return 'done'; }
  if (s.t > LEAD + TRY) { s.over = true; return 'over'; }
  return was < LEAD && s.t >= LEAD || s.t > LEAD && Math.floor((s.t - LEAD) / AGAIN) > Math.floor((was - LEAD) / AGAIN) ? 'show' : null;
}
export const LEAD = 1.5;      // s from "watch" to the trick
export const how = (s, using) => s.tick > 0 ? { text: s.q.how[using], done: true } : s.t > LEAD ? { text: s.q.how[using], done: false } : null;

// How they look doing it, e s in: what to lay over somebody riding along (bikeMesh.js poseBike). null: done.
const up = (e, long) => e > 0 && e < long ? 4 * (e / long) * (1 - e / long) : 0, soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, held = (e, long, edge = 0.35) => soft(e / edge) * soft((long - e) / edge);
export function pose(id, e) {
  const hop = (e, long, high) => ({ lift: high * up(e, long), grounded: !(e > 0 && e < long) });
  if (id === 'bunny') return e > 1.3 ? null : { ...hop(e - 0.45, 0.8, 0.85), wheelie: e < 0.45 ? 0.5 * soft(e / 0.4) : 0.5 * (1 - soft((e - 0.45) / 0.5)), crank: 0 };
  if (id === 'stoppie') return e > 1.6 ? null : { nose: 0.5 * held(e, 1.6, 0.4), crank: 0 };
  if (id === 'barwheelie') return e > 2.6 ? null : { wheelie: 0.72 * held(e, 2.6, 0.5), crank: 1, ...(e > 0.9 && e < 1.6 && { twirl: 'bar', twirlWay: 1, twirlAt: (e - 0.9) / 0.7 }) };
  if (id === 'skid') return e > 1.3 ? null : { skid: true, yaw: 0.6 * held(e, 1.3), crank: 0 };
  if (id === 'wheelie') return e > 2.6 ? null : { wheelie: (0.72 + 0.05 * Math.sin(e * 5)) * held(e, 2.6, 0.5), crank: 1 };
  if (id === 'manual') return e > 2.6 ? null : { wheelie: (0.42 + 0.05 * Math.sin(e * 4)) * held(e, 2.6, 0.5), crank: 0 };
  if (id === '180') return e > 2.5 ? null : { ...(e < 1 ? hop(e, 0.7, 0.55) : hop(e - 1.8, 0.7, 0.55)), flip: Math.PI * (soft(e / 0.7) + soft((e - 1.8) / 0.7)), crank: 0 };
  return e > 0.75 ? null : { ...hop(e, 0.75, 0.7), twirl: 'bar', twirlWay: 1, twirlAt: Math.max(0, Math.min(1, (e - 0.1) / 0.55)), crank: 0 };
}

// ---- The hobbies, by the game's own name for them (activities.game()). had(state): you know it already. count(state): goes up as you do it. The buttons come up by themselves in each, one at a time (whisper.js), so these are only what a friend would say ----
export const HOBBIES = {
  kendama: { who: 'Bix', say: ['Toss it, then bend your knees.', 'That’s the whole secret. Knees.'], had: s => (s.kendama ?? 0) > 2, count: s => s.kendama ?? 0, good: 'Knees! I told you!' },
  disc: { who: 'Hetty', say: ['Throw it flat. Everybody throws it up.', 'Flat and smooth. Like a plate you like.'], had: s => (s.things?.flown ?? 0) > 300, count: s => s.things?.flown ?? 0, good: 'That flew!' },
  golf: { who: 'Hetty', say: ['Hit it softer than you want to.'], had: s => Object.values(s.golf ?? {}).some(c => c?.best || Object.keys(c?.holes ?? {}).length) },
  fish: { who: 'Bix', say: ['Cast, and then do nothing. I’m very good at this part.', 'When it pulls, pull back.'], had: s => (s.fishing?.total ?? 0) > 0, count: s => s.fishing?.total ?? 0, good: 'You got one! Say hi. Put it back.' },
  shoot: { who: 'Hetty', say: ['Aim a little over it. Breathe out. Let go.'], had: s => (s.skills?.n?.sling ?? 0) > 2 },
};
export const LASTS = 40, SPEAK = 1.2;      // s they look on for what you do; s before they say anything
