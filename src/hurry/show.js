// Bix and Hetty show you things (No Hurry, ?hurry only): a trick on the trail now and then, and the basics of a hobby the first time you pick it up. Finn, 2027-01-01: "what about tutorials for no hurry?", "and how does progression with learning tricks go?", and "yeah" to the two.
// Words and rules only, no page: check.mjs runs them. pals.js draws them. Nothing here can be failed, and nothing waits for it. Every word and number is Claude's.
const by = (pad, keys, touch) => ({ pad, keys, touch });

// In the order they come up. can(build): there is a use for it on that bike. how: for the foot of the picture. did(m): you are doing it now, for `secs` in all. m is the bike as physics.js keeps it, with v in m/s.
// At your own pace: a little of it will do. What the trick list wants for the same trick is more.
export const SHOWS = [
  { id: 'skid', who: 'Bix', watch: 'Watch. This one’s just for fun.', how: by('Go fast, then all of [R2] to skid', 'Go fast, then hold [X] to skid', 'Go fast, then hold [Rear] to skid'), did: m => m.skid && m.grounded && m.v > 2, secs: 0.4, good: 'You drew a line! I’m framing that.' },
  { id: 'wheelie', who: 'Hetty', watch: 'Sit back, and pedal the front wheel up.', how: by('Keep pedaling, [L stick] back to wheelie', 'Keep pedaling, hold [Z] to wheelie', 'Keep pedaling, hold [Lean] to wheelie'), did: m => m.grounded && !m.manual && m.wheelie > 0.3, secs: 0.8, good: 'There it is. Nobody forgets their first one.' },
  { id: 'manual', who: 'Bix', watch: 'Front wheel up, no pedaling. It’s lazy. It’s great.', how: by('Coast, then [L stick] back to manual', 'Coast, then hold [Z] to manual', 'Coast, then hold [Lean] to manual'), did: m => m.manual && m.wheelie > 0.15, secs: 0.8, good: 'Look at you! Not even pedaling!' },
  { id: '180', who: 'Hetty', watch: 'Sometimes I like to see where I’ve been.', how: by('Hold [◯], [L stick] all the way to one side: a 180', 'Hold [Space], and [A] or [D]: a 180', 'Slide [Pump] up and hold, stick to one side: a 180'), did: m => m.fakie, secs: 0.1, good: 'Backwards! It’s a whole other trail.' },
  { id: 'barspin', who: 'Bix', watch: 'Let go of the bars. They come back. Usually.', how: by('Hold [◯], then [R1] right away: a barspin', 'Hold [Space], then [E] right away: a barspin', 'Hop and hold, then the harder gear: a barspin'), did: m => m.twirl === 'bar', secs: 0.1, good: 'They came back!' },
  { id: 'tailwhip', who: 'Hetty', watch: 'And this is the bars staying, and me staying, and the bike leaving.', can: b => (b.trailer ?? 'none') === 'none', how: by('Hold [◯], then [L1] right away: a tailwhip', 'Hold [Space], then [Q] right away: a tailwhip', 'Hop and hold, then the easier gear: a tailwhip'), did: m => m.twirl === 'tail', secs: 0.1, good: 'I can’t believe that works either.' },
];
export const EVERY = 150, FIRST = 60, TRY = 24, AGAIN = 6.5, AT = [0.22, 0.62];      // s of riding between two when they come by, and before the first; s the hint is up; s till they do it once more; how far along a ride down
export const HI = [['Bix', 'On your left!'], ['Hetty', 'Only me.']], BYE = ['Bix', 'See you at the house!'];

// Which is next: what you have never done and been shown least, twice at most. H.shown: { id: times }, H.did: { id: 1 }.
export function next(H, state, who = null) {
  const S = H.shown ?? {}, left = SHOWS.filter(q => !H.did?.[q.id] && !state.trickList?.[q.id] && (S[q.id] ?? 0) < 2 && (!q.can || q.can(state.build)) && (!who || who.includes(q.who)));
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
  if (id === 'skid') return e > 1.3 ? null : { skid: true, yaw: 0.6 * held(e, 1.3), crank: 0 };
  if (id === 'wheelie') return e > 2.6 ? null : { wheelie: (0.72 + 0.05 * Math.sin(e * 5)) * held(e, 2.6, 0.5), crank: 1 };
  if (id === 'manual') return e > 2.6 ? null : { wheelie: (0.42 + 0.05 * Math.sin(e * 4)) * held(e, 2.6, 0.5), crank: 0 };
  if (id === '180') return e > 2.5 ? null : { ...(e < 1 ? hop(e, 0.7, 0.55) : hop(e - 1.8, 0.7, 0.55)), flip: Math.PI * (soft(e / 0.7) + soft((e - 1.8) / 0.7)), crank: 0 };
  return e > 0.75 ? null : { ...hop(e, 0.75, 0.7), twirl: id === 'barspin' ? 'bar' : 'tail', twirlWay: 1, twirlAt: Math.max(0, Math.min(1, (e - 0.1) / 0.55)), crank: 0 };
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
