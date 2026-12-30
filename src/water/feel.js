// Before the hill in chapter one of Standing Water, there and in Story mode's telling of it (year/book.js): each brake on its own and a gear each way, felt on an easy bit of road, one at a time (Finn, 2026-12-28; docs/water-story.md).
// What sets the two brakes apart is not said but measured: how far each took to stop you, both from the same speed, and the two stay side by side.
import { feet } from '../units.js';

const FROM = 6.7, FAST = 6.9;   // m/s (15 mph): the speed both stops are given from, and the speed asked for before each. Guesses, not felt by Finn.
export const WORDS = { go: 'Get some speed', rear: 'Back brake. Squeeze it till you stop', front: 'Now only the front', only: 'Only that one', hard: 'A harder gear, for going down', easy: 'An easier gear, for going up', name: 'Along the road', from: 'To stop from 15 mph', back: 'Back brake', fore: 'Front brake' };

// It is one ride, and it is never ridden twice (Finn, 2026-12-30, sent back to the start of it four times: "might just be a bug where the end of the road triggers a respawn, before you learn all the things"): the road is longer than the
// lesson, and where it ends the lesson does. gears: false: the brakes only. on: ridden to the end of the way all the same, once there is nothing more to learn. name: where to.
export function* feel(D, Q, { gears = true, on = false, name = WORDS.name } = {}) {
  const { S, P, sound, input, b } = D, way = D.spread(P.feel.route), speed = () => Math.hypot(b.vx, b.vz), got = {};
  const row = (l, v, lit) => `<div${lit ? ' style="color:#ffe27a"' : ''}>${l} · <b>${v}</b></div>`;
  const board = () => S.count(`<div style="background:#14161acc;border-radius:12px;padding:.6em 1em;font-size:1.25em"><div style="opacity:.75;font-size:.8em">${WORDS.from}</div>${got.rear ? row(WORDS.back, feet(got.rear)) : ''}${got.front ? row(WORDS.fore, feet(got.front), true) : ''}</div>`);
  let hint = ''; const tell = (what, words) => { const h = what ? S.btn(what, words) : ''; if (h !== hint) S.hint(hint = h); };
  // The lesson: every yield is a frame of riding, and brings back what the hands did in it (i) and how long it was (dt).
  const wait = function* (secs) { for (let t = 0; t < secs;) t += (yield).dt; };
  const quick = function* (v = FAST) { while (speed() < v) { tell('pedal', WORDS.go); yield; } };
  // One brake, from speed to a stop. With the other one pulled as well: only that one, and again.
  const stop = function* (lever, other) {
    for (let n = 0; n < 2; n++) {   // two goes, and then it is let be
      yield* quick(); let from = null, both = false;
      while (speed() > 0.5) {
        tell(lever, both ? WORDS.only : WORDS[lever]); const { i } = yield, more = i[other] > 0.3 || i.brake > 0.3;
        if (more) both = true;
        if (from && i[lever] < 0.15 && speed() > 1.5) from = null;   // let go of: from wherever it is pulled next
        if (!from && i[lever] > 0.3) { from = { x: b.x, z: b.z, v: speed() }; both = more; }
      }
      if (!from || both || from.v < 2.5) continue;
      got[lever] = Math.hypot(b.x - from.x, b.z - from.z) * (FROM / from.v) ** 2; sound.tone({ type: 'triangle', freq: got.front ? 784 : 523, len: 0.3, vol: 0.06 }); board(); tell(); return yield* wait(1.6);
    }
  };
  // Two clicks one way, and a few seconds on the pedals in what that gives. The game's own gears come up by themselves as they change.
  const gear = function* (what, words, by) {
    yield* quick(by < 0 ? 5 : 1.5); S.count();
    for (let n = 0, t = 0; n < 2 && t < 14;) { tell(what, words); const { i, dt } = yield; t += dt; if (Math.sign(i.shift || 0) === by) n++; }
    tell(); yield* wait(2.6);
  };
  const lesson = (function* () { yield* stop('rear', 'front'); yield* stop('front', 'rear'); if (gears && input.using !== 'touch') { yield* gear('down', WORDS.easy, -1); yield* gear('up', WORDS.hard, 1); } })();   // (a finger has no gear levers)
  let over = false; lesson.next(); S.dark = 1; S.par(S.fade(0, 0.8));
  yield* D.rideTo({ way, name, within: 6, stop: on, marks: false, until: () => over && !on, during: (dt, i) => { if (!over && i && lesson.next({ dt, i }).done) { over = true; S.hint(); S.par((function* () { yield* S.wait(2.5); S.count(); })()); } } });
  S.hint(); yield* S.fade(1, 0.6); S.count(); D.hush(); b.auto = D.state.settings.auto !== false; Q.quiet();
}
