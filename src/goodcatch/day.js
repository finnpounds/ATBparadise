// Good Catch (Finn, 2026-12-31). Day one: your friends' sesh in the park, from big cup to the first triple. Day two: Gilda, grips and lighthouses, then the stall lord's treehouse. Day three: a clip, three games (games.js) and juggling. Day four: the comp. Day five: a box. What is taught, in what order, what counts, and
// what is said. No drawing: check.mjs lands both days by the kendama's own rules (../kendama.js). main.js here plays it.
//
//   const D = createDay(step, day)       day 1 to 5; D.now: the lesson you are on ({ id, title, how, ... }), D.at, D.over
//   D.feel(events, k, dt)                a frame's events: [{ who, say }, { done: lesson }, { far: 'n of 9' }, { over }]
//   holdSpin(H, input, k, dt)            the flip button held: turns are added while it is down, let go to catch
import * as KD from '../kendama.js';
import { GAMES } from './games.js';

export const FRIENDS = {
  dario: { name: 'Dario', skill: 0.75, tama: 0x2f77c9, look: [0xe9e2cf, 0x6b5a45, 0xc58d62, 0x2a1c14, 0x3f6b4c] },
  ione: { name: 'Ione', skill: 0.55, tama: 0xf0b429, look: [0xd4663d, 0x39455a, 0x8a5a3c, 0x17110d, null], face: { beard: 'none' } },
  percy: { name: 'Percy', skill: 0.05, tama: 0x8c4fc0, look: [0x4a7f86, 0xc9b48c, 0xe8b996, 0x7a4a26, 0xe6c15a] },
  gilda: { name: 'Gilda', skill: 0.42, tama: 0xefe6d2, look: [0x7d8f6b, 0x4a4038, 0xa8704a, 0xb9b4ac, null], face: { beard: 'none', hair: 'bun' } },
  desta: { name: 'Desta', skill: 0.8, tama: 0xe8743b, look: [0x2f3e63, 0xb98a4e, 0x6b4430, 0x14100e, null], face: { beard: 'none', hair: 'curly' } },
  // Two who came for the day, and never say anything.
  one: { name: '', skill: 0.4, tama: 0x6fae4a, look: [0xb5483f, 0x3c4a4a, 0xd9a47c, 0x5a3a22, 0x35506b], guest: true },
  two: { name: '', skill: 0.6, tama: 0xd94f7a, look: [0xc9b6d6, 0x55606e, 0x9c6a48, 0x1c1512, null], face: { beard: 'none' }, guest: true },
  // Four off the ferry, who do this for a living.
  mako: { name: 'Mako', skill: 1, tama: 0xf4f1ea, look: [0x23272e, 0x8b8f7a, 0xb98058, 0x16110e, 0xd2482a], face: { beard: 'none' } },
  bex: { name: 'Bex', skill: 0.9, tama: 0xe0407a, look: [0xf0b429, 0x2b3a55, 0xe2b28e, 0xb5532f, null], face: { beard: 'none', hair: 'bun' } },
  oke: { name: 'Oke', skill: 0.9, tama: 0x3aa655, look: [0x3f8f6b, 0x3a3532, 0x5d3a28, 0x120d0b, null] },
  inka: { name: 'Inka', skill: 0.9, tama: 0x5b7fd0, look: [0xe9dcc8, 0x5a4a6a, 0xe3b594, 0xd9b370, null], face: { beard: 'none', hair: 'curly' } },
  kid: { name: 'Kid', skill: 0.05, tama: 0xc8281f, look: [0x6aa9c9, 0x8a5b3d, 0xc98f63, 0x2b1b12, null], face: { beard: 'none', hair: 'short', height: 126 }, bare: true },      // nothing in their hands till day five
  lord: { name: 'The stall lord', skill: 1, tama: 0x2fae8f, look: [0xe6d9b8, 0x7a5b7d, 0xb77f55, 0xd8d3c8, null] },
};

// {toss} and the rest are the buttons in use, put in by main.js. sun: how far the day has gone, 0 afternoon to 1 the sun going down.
// on(e, k, run): has it been done, by this event. run is this lesson's own memory.
const lands = (...moves) => e => e.type === 'land' && moves.includes(e.move);
const CUPS = ['big', 'small', 'base'];
const USA = KD.LINES.find(l => l.id === 'usa').steps;
export const LESSONS = [
  { id: 'big', title: 'Big cup', how: '{toss}, stick left alone', sun: 0, say: ['dario', "You made it! Get yours out. Big cup first, it's the easy one."], on: e => e.type === 'land' && e.spot === 'big', after: ['percy', 'That took me a day.'] },
  { id: 'small', title: 'Small cup', how: '{toss}, and hold {L}', sun: 0.05, say: ['percy', 'Now the other side. Smaller.'], on: e => e.type === 'land' && e.spot === 'small' },
  { id: 'base', title: 'Base cup', how: '{toss}, and hold {F}', sun: 0.1, say: ['ione', 'And the bottom one.'], on: e => e.type === 'land' && e.spot === 'base', after: ['ione', "That's all three."] },
  { id: 'spike', title: 'Spike', how: '{toss}, and hold {B}', sun: 0.16, say: ['dario', 'Okay. The hole goes on the pointy bit.'], on: e => e.type === 'land' && e.spot === 'spike', after: ['dario', 'Yes! Hear that?'] },
  { id: 'kenflip', title: 'Kenflip to big cup', how: '{flip}, stick left alone', sun: 0.24, say: ['ione', 'Same toss, but let the ken go round once.'], on: e => e.type === 'land' && e.spot === 'big' && e.flips > 0 && !e.juggles, after: ['percy', 'Oh, come on. Already?'] },
  { id: 'flow', title: 'Cup flow', how: 'Any cup you like, eight times, whenever', sun: 0.34, say: ['ione', "Now don't stop. Any cup. Just hang out in it."], many: 8,
    on: (e, k, run) => e.type === 'land' && CUPS.includes(e.spot) && (run.n = (run.n ?? 0) + 1) >= 8, after: ['ione', "See? That's the whole thing, really."] },
  { id: 'earth', title: 'Earth turn', how: 'On the spike, {toss} and hold {B}', sun: 0.42, say: ['dario', 'From the spike, once round and back on.'], on: lands('earth_turn', 'double_earth_turn'), after: ['dario', "Okay, now you've got all the pieces."] },
  { id: 'usa', title: 'Around USA', how: 'Big cup, spike, earth turn\nsmall cup, spike, earth turn\nbase cup, spike, earth turn', sun: 0.52, say: ['dario', 'Around USA. Nobody leaves till you get it. No pressure.'],
    on: (e, k, run) => {
      if (e.type === 'land') { const l = k.landed.map(x => x.to); run.far = 0; for (let n = Math.min(USA.length, l.length); n > 0; n--) if (USA.slice(0, n).every((s, i) => l[l.length - n + i] === s)) { run.far = n; break; } run.best = Math.max(run.best ?? 0, run.far); }
      if (e.type === 'lineEnd') run.far = 0;
      return e.type === 'line' && e.id === 'usa';
    }, after: ['percy', 'THE WHOLE COUNTRY.'] },
  { id: 'airplane', title: 'Airplane', how: '{grip} to hold the ball, then {toss} and hold {B}', sun: 0.7, say: ['dario', 'Turn it round. Hold the ball, throw the stick.'], on: e => e.type === 'land' && e.move === 'airplane', after: ['ione', 'Smooth.'] },
  { id: 'jump', title: 'Jumping stick', how: 'From airplane, tap {flip}', sun: 0.8, say: ['dario', 'From there, pop it. Once round, back in.'], on: e => e.type === 'land' && /^((double|triple) )?jumping stick$/i.test(e.name), after: ['dario', 'Getting late. Last ones?'] },
  { id: 'triple', title: 'The triple', how: 'From airplane, hold {flip}\nlet go to catch it', sun: 0.95, say: ['you', 'Let me try a triple.'], hush: true, on: e => e.type === 'land' && e.name === 'Triple jumping stick' },
];
// Day two (Finn, the same day: "bike back, someone new teaches grip switches, lighthouse, in, lighthouse flips, a basic swap", then "the stall lord" in a treehouse: stalls mixed with all you know).
// at: where it is learned, the park or the treehouse. stay: seconds the stall is held. The 1.5 swap bird belongs after the last of these; how it goes is Finn's to say.
const STALLS = ['on_bird', 'on_lbird', 'on_handle', 'stilt_st', 'instilt_st'];
// These catches, one after another with nothing dropped between.
const inTurn = (...moves) => (e, k, run) => {
  if (e.type === 'miss') run.n = 0;
  if (e.type !== 'land') return false;
  const is = (i, m = moves[i]) => typeof m === 'string' ? k.state === m : m.test(e.name);
  const n = run.n ?? 0; run.n = is(n) ? n + 1 : n > 1 && is(n - 1) ? n : is(0) ? 1 : 0;           // the same one twice is no harm
  return run.n === moves.length;
};
// Finn's own (2026-12-31): "1.5 means like the rotations of the ken. So you start airplane, flip 1.5, swap, and instead of catching spike, you catch bird."
export const LESSONS2 = [
  { id: 'grips', title: 'Grip switches', how: '{grip} takes the other part\n{ends} takes the other end of it', at: 'park', sun: 0.05, say: ['gilda', "Don't throw anything yet. Just move your hand."], many: 4,
    on: (e, k, run) => { run.seen ??= new Set(['ken']); if (e.type === 'grip') run.seen.add(KD.STATES[k.state].grip); run.n = run.seen.size; return run.n >= 4; }, after: ['gilda', 'Little moves. Everything is in there.'] },
  { id: 'lighthouse', title: 'Lighthouse', how: '{grip} to hold the ball, then {toss} and hold {F}', at: 'park', sun: 0.1, say: ['gilda', 'Now stand it up. Then leave it alone.'], on: e => e.type === 'land' && e.move === 'lighthouse', after: ['percy', "It's just STANDING there."] },
  { id: 'in', title: 'Lighthouse, in', how: 'From lighthouse, {toss} and hold {B}', at: 'park', sun: 0.16, say: ['gilda', "Let it fall. You're only there to meet it."], on: e => e.type === 'land' && /fall in$/i.test(e.name), after: ['gilda', 'Yes.'] },
  { id: 'lhflip', title: 'Lighthouse flip', how: 'From lighthouse, tap {flip}', at: 'park', sun: 0.22, say: ['dario', 'Oh, do the flip one. I love the flip one.'], on: e => e.type === 'land' && /lighthouse flip$/i.test(e.name), after: ['ione', 'So clean.'] },
  { id: 'lhline', title: 'Lighthouse, flip, in', how: 'All three, nothing dropped', at: 'park', sun: 0.28, say: ['gilda', 'Now make it one thing.'], many: 3, on: inTurn('lh_st', /lighthouse flip$/i, /fall in$/i), after: ['dario', "That's a LINE."] },
  { id: 'swap', title: 'Swap lighthouse', how: 'From ken grip, {toss}, tap {grip}\nand hold {F}', at: 'park', sun: 0.36, say: ['gilda', "Let go of the stick. Catch the ball. That's all a swap is."], on: e => e.type === 'land' && /swap lighthouse$/i.test(e.name), after: ['gilda', "You're listening to it. Good."],
    leave: [['gilda', 'If you really want to learn kendama, go see the stall lord.'], ['percy', 'The WHAT?']] },
  { id: 'bird', title: 'Bird', how: 'Big cup, then {stall}\nstay three seconds', at: 'tree', sun: 0.46, say: ['lord', 'Everybody lands it. Nobody stays. Bird.'], stay: 3, in: 'on_bird', after: ['percy', 'I was holding MY breath.'] },
  { id: 'handle', title: 'Handlestall', how: 'Base cup, then {stall}\nstay three seconds', at: 'tree', sun: 0.5, say: ['lord', 'Handlestall. Stay.'], stay: 3, in: 'on_handle', after: ['lord', 'Better.'] },
  { id: 'night', title: 'Nightingale', how: 'Small cup, then {stall}\nstay three seconds', at: 'tree', sun: 0.54, say: ['lord', 'Nightingale. Breathe out.'], stay: 3, in: 'on_lbird', after: ['percy', "It's so TINY up there."] },
  { id: 'stilt', title: 'Stilt', how: 'Hold the ball, then {toss} and hold {R}\nstay three seconds', at: 'tree', sun: 0.6, say: ['lord', 'Stilt. Stop helping it.'], stay: 3, in: 'stilt_st', after: ['lord', 'Now you can stand still. So move.'] },
  { id: 'flipbird', title: 'Kenflip bird', how: '{flip}, then {stall} in the air', at: 'tree', sun: 0.66, say: ['lord', 'Arrive from somewhere.'], on: e => e.type === 'land' && e.spot === 'bird' && e.flips > 0, after: ['percy', 'WHAT.'] },
  { id: 'birdflip', title: 'Bird flip', how: 'On the bird, {toss} and hold {R}', at: 'tree', sun: 0.72, say: ['lord', 'Leave. Come back to the same place.'], on: e => e.type === 'land' && e.move === 'bird_flip', after: ['lord', 'Like you never left.'] },
  { id: 'over', title: 'Lighthouse, stilt, in', how: 'Lighthouse, {toss} with {R}\n{toss} with {B}', at: 'tree', sun: 0.78, say: ['lord', 'Lighthouse, stilt, in. One thought.'], many: 3, on: inTurn('lh_st', 'stilt_st', /stilt, in$/i), after: ['percy', "Okay, that's sick."] },
  { id: 'swapstilt', title: 'Swap stilt', how: 'From ken grip, {toss}, tap {grip}\nthen {stall}', at: 'tree', sun: 0.86, say: ['lord', 'Gilda showed you a swap. So.'], on: e => e.type === 'land' && /swap stilt$/i.test(e.name), after: ['lord', 'Hm. Get on the plank.'] },
  { id: 'plank', title: 'The plank', how: 'Four different stalls, nothing dropped', at: 'plank', sun: 0.97, say: ['percy', 'The PLANK?'], hush: true, many: 4,
    on: (e, k, run) => { run.seen ??= new Set(); if (e.type === 'miss') run.seen.clear(); if (e.type === 'land' && STALLS.includes(k.state)) run.seen.add(k.state); run.n = run.seen.size; return run.n >= 4; }, after: ['percy', "YOU'RE ON A PLANK!"] },
  { id: 'swapbird', title: '1.5 swap bird', how: 'From airplane, tap {grip}\nstick let go, hold {stall}', at: 'plank', sun: 1, say: ['lord', "There's one more."], on: e => e.type === 'land' && e.name === '1.5 swap bird' },
];
export const AFTER2 = [['percy', 'What WAS that?'], ['lord', 'Hm.'], ['percy', "That's the good hm! That's the good one!"], ['lord', "That's all of mine. Go and play somebody."]];
// Day three (Finn: "filming clips", juggling somewhere, "play people in KEN, Add On, Follow"). game: played by games.js, not counted here. {clip}: what you posted.
export const LESSONS3 = [
  { id: 'film', game: 'film', at: 'film', sun: 0.2, say: ['lord', 'You say you landed it. Where is the clip?'] },
  { id: 'follow', game: 'follow', at: 'three', sun: 0.32, say: ['ione', 'Everybody saw it! Come on. I do one, you do it.'], after: ['ione', "You lead better than I do."] },
  { id: 'addon', game: 'addon', at: 'three', sun: 0.42, say: ['dario', 'Add On! We build one long trick. Watch.'], after: ['dario', 'I HAD it. I had it and then I looked at it.'] },
  { id: 'ken', game: 'ken', at: 'three', sun: 0.52, say: ['desta', "You're the {clip} person. Play me in KEN."] },
  { id: 'juggle', title: 'Juggle', how: '{toss}, then {grip} {grip} in the air\nstick left alone', at: 'dock', sun: 0.64, say: ['desta', 'Let go of the stick, touch the ball, and back to the stick.'], on: e => e.type === 'land' && e.juggles > 0, after: ['percy', 'You had NOTHING in your hand!'] },
  { id: 'jspike', title: 'Juggle spike', how: '{toss}, then {grip} {grip} in the air\nand hold {B}', at: 'dock', sun: 0.72, say: ['desta', 'Same thing. End it on the point.'], on: e => e.type === 'land' && e.juggles > 0 && e.spot === 'spike', after: ['desta', 'There it is.'] },
  { id: 'jline', title: 'Three juggles', how: 'Any three, one after another\nnothing dropped', at: 'dock', sun: 0.82, say: ['desta', "Now don't stop."], many: 3,
    on: (e, k, run) => { if (e.type === 'miss' || e.type === 'reset') run.n = 0; else if (e.type === 'land' && e.juggles > 0) run.n = (run.n ?? 0) + 1; return run.n >= 3; }, after: ['desta', "Okay. Now it's fair."] },
  { id: 'rematch', game: 'rematch', at: 'dock', sun: 0.96, say: ['desta', 'KEN. One more time.'] },
];
export const AFTER3 = [['percy', 'K! E! N!'], ['desta', 'You held still. Who taught you to hold still?'], ['percy', 'We know somebody in a tree.'], ['desta', "Be here Friday. There's a ferry."]];
// Day four (Finn: "the pros come", "a little comp"): the ferry, a run against the clock, KEN with Bex, KEN with Mako.
export const LESSONS4 = [
  { id: 'warm', title: 'Warm up', how: 'Five different tricks\nnothing dropped', at: 'ferry', sun: 0.14, say: ['percy', "They're on that boat. ALL of them."], many: 5,
    on: (e, k, run) => { run.seen ??= new Set(); if (e.type === 'miss') run.seen.clear(); if (e.type === 'land') run.seen.add(e.name); run.n = run.seen.size; return run.n >= 5; }, after: ['dario', "You're warm. Come on, it's starting."] },
  { id: 'free', game: 'free', at: 'jam', sun: 0.32, say: ['gilda', "Forty-five seconds. Show them what you like."], after: ['percy', "You're THROUGH!"] },
  { id: 'semi', game: 'semi', at: 'jam', sun: 0.56, say: ['bex', 'I have every flip there is. KEN?'], after: ['bex', 'Go get Mako.'] },
  { id: 'final', game: 'final', at: 'jam', sun: 0.88, say: ['mako', 'I saw your clip.'] },
];
export const AFTER4 = [['percy', 'YOU BEAT MAKO!'], ['mako', 'Nobody films those. Who taught you?'], ['lord', 'Hm.'], ['mako', 'Somebody should be sending you kendamas. Let me make a call.']];
// Day five, the last (Finn: "a bunch of kendamas ... you just like give bro a freshie").
export const LESSONS5 = [{ id: 'gift', game: 'gift', at: 'box', sun: 0.3, say: ['percy', "There's a BOX. It's for YOU."] }];
export const AFTER5 = [['percy', 'THIRD TRY? That took me a DAY.'], ['kid', 'Again.']];
// What somebody tells you at your first lost letter: what the one you play always drops.
const HINTS = { ken: ['gilda', "Desta can't sit still. Never could."], semi: ['desta', 'Bex never lets go of it. Never.'], final: ['lord', 'Mako has seen every clip. Nobody films the small ones.'] };
export const DAYS = { 1: LESSONS, 2: LESSONS2, 3: LESSONS3, 4: LESSONS4, 5: LESSONS5 };
export const AFTER = [['percy', 'NO WAY.'], ['ione', 'You did NOT just do that.'], ['dario', "First day! That's your FIRST DAY!"], ['percy', 'Do it again. No, wait. Never do it again.']];
const MISSED = [['percy', 'So close.'], ['ione', 'Again.'], ['dario', "You've got it. Wait for it."], ['ione', 'Let go a bit sooner.'], ['dario', 'One more.']];

export function createDay(at = 0, n = 1) {
  const LIST = DAYS[n], D = { n, list: LIST, at: Math.max(0, Math.min(LIST.length, at)), run: {}, tries: 0, over: at >= LIST.length, game: null, get now() { return LIST[D.at] ?? null; }, feel, skip };
  const enter = () => { D.run = {}; D.game = D.now?.game ? GAMES[D.now.game]() : null; };
  enter();
  let misses = 0, beaten = 0;
  // One lesson is done: what is said of it, and what comes next.
  function did(L, out) {
    out.push({ done: L }); if (L.after) out.push({ who: L.after[0], say: L.after[1] });
    if (L.id === 'triple') D.tries++;
    D.at++; enter();
    if (!D.now) { D.over = true; out.push({ over: true }); } else out.push({ next: D.now });
  }
  function skip() { D.at++; enter(); }
  // input and tapes: what was pressed, and your goes as others can do them (circle.js's recorder). Only the games want them.
  function feel(events, k, dt = 0, input = null, tapes = []) {
    const out = [], S = D.now;
    if (D.game) {
      const G = D.game;
      for (const o of G.step(dt, events, k, input, tapes)) {
        out.push(o);
        if (o.won && G.id === 'ken') out.push({ who: 'desta', say: 'Okay. OKAY. But can you juggle?' });
        if (o.lost && G.id === 'ken') out.push({ who: 'desta', say: "It's only the juggle. Come on, I'll show you." });
        if (o.lost && G.id === 'rematch') { out.push({ who: 'desta', say: 'Again?' }); enter(); return out; }
        if (o.lost && (G.id === 'semi' || G.id === 'final')) { const n = beaten++; out.push(n ? { who: 'dario', say: 'Shake it off. Run it back.' } : { who: 'percy', say: "It's double elimination! You get ANOTHER ONE!" }); enter(); return out; }
        if (o.letter === 'you' && G.letters.you === 1 && HINTS[G.id]) out.push({ who: HINTS[G.id][0], say: HINTS[G.id][1] });
        if (o.won || o.lost) { did(S, out); return out; }
      }
      return out;
    }
    // A stall that has to be stayed in: counted while it sits, from nothing again once it is left.
    if (S?.stay) { D.run.t = k.phase === 'rest' && k.state === S.in ? (D.run.t ?? 0) + dt : 0; if (D.run.t >= S.stay) did(S, out); return out; }
    for (const e of events) {
      const L = D.now;
      if (!L || L.stay || L.game) break;
      if (L.id === 'triple' && e.type === 'miss') { D.tries++; const [who, say] = MISSED[misses++ % MISSED.length]; out.push({ who, say, soft: true }); }
      const far = D.run.far;
      if (L.on(e, k, D.run)) {
        did(L, out);
      } else if (L.id === 'usa' && D.run.far === undefined ? false : D.run.far !== far) out.push({ far: D.run.far, of: USA.length });
    }
    return out;
  }
  return D;
}

// ---- Hold to spin, let go to catch (Finn, 2026-12-31: "just one jumping stick is just like tap once, and then to do a triple, you hold and then ... release to catch it") ----
// On a stall in tama grip a tap of the flip button is one turn. Kept down it is a second and a third, as they come round; still down as the ken arrives, nobody caught it.
// It is made of the presses the rules already know (another press is another turn), so kendama.js is as it was. EVERY and LATE are guesses.
export const EVERY = 0.1, LATE = 0.05;           // seconds held to each turn more; how long before it lands the button has to be up
export const newHold = () => ({ held: 0, sent: 0, was: false, on: false });
export function holdSpin(H, input, k, dt) {
  const down = !!input.flip, tama = KD.STATES[k.state].grip === 'tama', out = { ...input };
  if (down && !H.was) { H.on = tama && k.phase === 'rest' && !!KD.STATES[k.state].spot; H.held = 0; H.sent = 1; }
  if (H.on && down) {
    H.held += dt;
    if (H.was) out.flip = false;                   // let go of for the rules, to be pressed again
    if (H.was && k.phase === 'fly' && H.sent < 3 && H.held >= EVERY * H.sent) { out.flip = true; H.sent++; }
    if (k.phase === 'fly' && k.timeLeft() < LATE && H.held > 0.3 && !H.spoilt) { k.tilt0 += 0.3; H.spoilt = true; }
  }
  if (!down || k.phase === 'rest') H.spoilt = false;
  if (!down) H.on = false;
  H.was = down;
  return out;
}
