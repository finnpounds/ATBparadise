// Mo's first lesson at the tee, in Story mode (docs/golf.md, "Mo's lesson"): four throws, a line before each. Where you look, how far you pull, tipping it, and a short one at the chains.
// Finn, 2026-12-29: "Get a little disc golf tutorial going at the Mo thing." Rules only, no drawing, so check.mjs can run it. activities.js throws for it (coach), lenders.js says the words (words.js, MO.lesson).
//
// threw(r), for each throw that has come to rest: r = { off, power, bank, in, hit, past }
//   off: how far left (+) or right (-) of the basket it was aimed, radians.  power: 0..1 of the pull.  bank: how far it was tipped, radians.
//   in: it stayed in the chains.  hit: a tree stopped it.  past: metres past the basket (less than 0: short).
// What each throw asks is met or, off the tee, let go after a second try: nobody is kept here. The putt comes closer until it drops.
export const STEPS = ['aim', 'power', 'tip', 'putt'];
export const CLOSER = [6, 5, 4];             // m from the basket, a miss at a time
const OFF = 0.2, FULL = 0.8, TIPPED = 0.12;
const ASKED = {
  aim: r => r.in || Math.abs(r.off) < OFF ? null : r.off > 0 ? 'left' : 'right',
  power: r => r.power >= FULL ? null : 'more',
  tip: r => Math.abs(r.bank) >= TIPPED ? null : 'tipMore',
};
export function discLesson(say, over) {
  let k = 0, tries = 0, on = false;
  const L = {
    get on() { return on; }, get step() { return on ? STEPS[k] : null; },
    // Where the next throw is from: 'tee', metres from the basket, or null when it is over.
    get from() { return !on ? null : STEPS[k] === 'putt' ? CLOSER[Math.min(tries, CLOSER.length - 1)] : 'tee'; },
    begin() { on = true; k = tries = 0; say('aim'); return L.from; },
    threw(r) {
      if (!on) return null;
      if (STEPS[k] === 'putt') {
        if (r.in) { on = false; over(true); return null; }
        tries++; say(r.past > 0 ? 'long' : 'short'); return L.from;
      }
      const wrong = ASKED[STEPS[k]](r);
      if (wrong && !tries) { tries = 1; say(wrong); return L.from; }
      k++; tries = 0; say(STEPS[k]); return L.from;
    },
    skip() { if (on) { on = false; over(false); } },
    left() { on = false; },                        // walked off in the middle: it begins again next time
  };
  return L;
}
