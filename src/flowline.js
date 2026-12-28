// The line (Finn, 2026-12-28: "think about stuff that makes traversal as fun as possible"): going from one way of moving into another without
// stopping. Each swap adds a color to the light behind you, up to five, and each color makes whatever you are on a little quicker. Stand still, or
// walk about for long, and it goes out. No rendering (bikemagicMesh.js `line` draws it), and nothing here steers or brakes.
export const LINE = { most: 5, still: 2.2, slow: 1.5, foot: 7, go: 3, join: 2.5, push: 0.32, top: 17 };
// most: colors; still: s under `slow` m/s before it goes out; foot: s on foot it lasts; go: m/s that counts as moving, on both sides of a swap, within
// `join` s of it; push: m/s² for each color, up to `top` m/s (38 mph). Guesses, all of them.
export const createLine = () => ({ n: 0, last: null, was: null, moved: 99, since: 99, slow: 0, foot: 0, up: false });
// kind: 'bike', 'board', 'ski', 'horse', 'wing', 'warp' (the moment a disc or a shot puts you down), 'foot', or null for anything else (a lift, a train, a menu).
export function stepLine(L, kind, v, dt) {
  L.up = false;
  if (!kind) { L.n = 0; L.last = L.was = null; return L; }
  if (kind !== L.was) { L.due = kind !== 'foot' && L.last && kind !== L.last && L.moved < LINE.join ? kind : null; L.since = 0; if (kind !== 'foot' && !L.due) L.last = kind; L.was = kind; }
  L.moved = v >= LINE.go ? 0 : L.moved + dt;                 // s since you were last going; read above as it was before the swap
  L.since += dt;
  // It counts once you are going on the new thing, not at the press.
  if (L.due && (v >= LINE.go || L.due === 'warp')) { L.n = Math.min(LINE.most, L.n + 1); L.last = L.due; L.due = null; L.up = true; }
  else if (L.due && L.since > LINE.join) { L.last = L.due; L.due = null; }
  L.slow = v < LINE.slow && kind !== 'warp' ? L.slow + dt : 0; L.foot = kind === 'foot' ? L.foot + dt : 0;
  if (L.slow > LINE.still || L.foot > LINE.foot) { L.n = 0; L.last = kind === 'foot' ? null : kind; }
  return L;
}
// What it adds to the speed along the way you go, m/s, this frame.
export const lineShove = (L, v, dt) => v > LINE.go && v < LINE.top ? L.n * LINE.push * dt : 0;
