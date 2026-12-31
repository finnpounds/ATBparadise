// Good Catch, day one (Finn, 2026-12-31): your friends' sesh in the park, from big cup to the first triple. What is taught, in what order, what counts, and
// what is said. No drawing: check.mjs lands the whole day by the kendama's own rules (../kendama.js). main.js here plays it.
//
//   const D = createDay(step)            D.now: the lesson you are on ({ id, title, how, ... }), D.at, D.over
//   D.feel(events, k)                    a frame's events: [{ who, say }, { done: lesson }, { far: 'n of 9' }, { over }]
//   holdSpin(H, input, k, dt)            the flip button held: turns are added while it is down, let go to catch
import * as KD from '../kendama.js';

export const FRIENDS = {
  dario: { name: 'Dario', skill: 0.75, tama: 0x2f77c9, look: [0xe9e2cf, 0x6b5a45, 0xc58d62, 0x2a1c14, 0x3f6b4c] },
  ione: { name: 'Ione', skill: 0.55, tama: 0xf0b429, look: [0xd4663d, 0x39455a, 0x8a5a3c, 0x17110d, null] },
  percy: { name: 'Percy', skill: 0.05, tama: 0x8c4fc0, look: [0x4a7f86, 0xc9b48c, 0xe8b996, 0x7a4a26, 0xe6c15a] },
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
export const AFTER = [['percy', 'NO WAY.'], ['ione', 'You did NOT just do that.'], ['dario', "First day! That's your FIRST DAY!"], ['percy', 'Do it again. No, wait. Never do it again.']];
const MISSED = [['percy', 'So close.'], ['ione', 'Again.'], ['dario', "You've got it. Wait for it."], ['ione', 'Let go a bit sooner.'], ['dario', 'One more.']];

export function createDay(at = 0) {
  const D = { at: Math.max(0, Math.min(LESSONS.length, at)), run: {}, tries: 0, over: at >= LESSONS.length, get now() { return LESSONS[D.at] ?? null; }, feel };
  let misses = 0;
  function feel(events, k) {
    const out = [];
    for (const e of events) {
      const L = D.now;
      if (!L) break;
      if (L.id === 'triple' && e.type === 'miss') { D.tries++; const [who, say] = MISSED[misses++ % MISSED.length]; out.push({ who, say, soft: true }); }
      const far = D.run.far;
      if (L.on(e, k, D.run)) {
        out.push({ done: L }); if (L.after) out.push({ who: L.after[0], say: L.after[1] });
        if (L.id === 'triple') D.tries++;
        D.at++; D.run = {};
        if (!D.now) { D.over = true; out.push({ over: true }); } else out.push({ next: D.now });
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
