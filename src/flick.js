// Going through a row of things you own to pick one (Finn, 2026-12-29: "Better animations and menu interface for choosing disks and things like that"): which one you are on and how held presses repeat.
// No drawing: the wheel (pickwheel.js, run by activities.js) shows it, check.mjs runs this.
export const FIRST = 0.3, EACH = 0.085;                    // seconds: held this long it goes on, then one every so often

// row: what is in it, in order. on: the one to begin on.
export function createFlick(row, on) {
  let i = Math.max(0, row.indexOf(on)), way = 0, held = 0, next = 0;
  const F = {
    get on() { return row[i]; }, get i() { return i; },
    go(n) { const was = i; i = Math.max(0, Math.min(row.length - 1, n)); return i !== was; },
    // way now: -1, 0 or 1, as a key or a d-pad says. True when it went on to another.
    push(dt, now) {
      if (now !== way) { way = now; held = 0; next = FIRST; return now ? F.go(i + now) : false; }
      if (!now) return false;
      held += dt; if (held < next) return false;
      next = held + EACH; return F.go(i + now);
    },
  };
  return F;
}
// The next one round from this, for a button that goes through them where you stand.
export const after = (row, id, way = 1) => row.length ? row[((Math.max(0, row.indexOf(id)) + way) % row.length + row.length) % row.length] : id;
// The one to swap back to: what was in your hand before, if it is still yours, or the next in the row.
export const back = (row, id, last) => last && last !== id && row.includes(last) ? last : after(row, id);
