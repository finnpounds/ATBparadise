// Flicking through a row of things you own to pick one (Finn, 2026-12-29: "Better animations and menu interface for choosing disks and things like that"): which one you are on, how held presses repeat, and how
// everything eases to its place. No drawing: satchel.js is the open bag, check.mjs runs this.
export const FIRST = 0.3, EACH = 0.085, SOON = 0.12;       // seconds: held this long it goes on, then one every so often; SOON: the first of a hold is a press by itself till then
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Slowing into place, never past it: a spring with just enough damping. s: { x, v }; quick: how many times a second, about.
export function settle(s, to, quick, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n;
  for (let i = 0; i < n; i++) { const a = quick * quick * (to - s.x) - 2 * quick * s.v; s.v += a * h; s.x += s.v * h; }
  return s.x;
}

// row: the ids in the order they stand. on: the one to begin on. at: where the row's middle is now, in things, easing after `on`; up[i]: how far out each one is, 0 in the row, 1 out in front of you.
export function createFlick(row, on) {
  const at = { x: 0, v: 0 }, up = row.map(() => ({ x: 0, v: 0 }));
  let i = Math.max(0, row.indexOf(on)), way = 0, held = 0, next = 0; at.x = i;
  const F = {
    row, at, up, get on() { return row[i]; }, get i() { return i; },
    go(n) { const was = i; i = clamp(n, 0, row.length - 1); return i !== was; },
    // way now: -1, 0 or 1, as a stick, a key or a d-pad says. True when it went on to another.
    push(dt, now) {
      if (now !== way) { way = now; held = 0; next = FIRST; return now ? F.go(i + now) : false; }
      if (!now) return false;
      held += dt; if (held < next) return false;
      next = held + EACH; return F.go(i + now);
    },
    step(dt, out = true) { settle(at, i, 17, dt); up.forEach((s, k) => settle(s, out && k === i ? 1 : 0, 15, dt)); },
  };
  return F;
}
// The next one round from this, for a button that goes through them where you stand.
export const after = (row, id, way = 1) => row.length ? row[((Math.max(0, row.indexOf(id)) + way) % row.length + row.length) % row.length] : id;
// The one to swap back to: what was in your hand before, if it is still yours, or the next in the row.
export const back = (row, id, last) => last && last !== id && row.includes(last) ? last : after(row, id);
