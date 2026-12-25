// How a repair feels under your thumb (Finn, 2026-12-25: "make the explore story better"): what a stroke is worth, no drawing. Every job of
// the story was the same tap, twelve times over. Now there are two, by what is in your hand, and neither can be failed: done any old how a
// job goes as it always went, a stroke at a time, and done well a third of the strokes will do.
//   swing: a marker goes back and forth and a tap on the gold counts three (hammer, saw, axe, hands).
//   pull: a wrench. Hold it and it takes up; let go on the gold and it is worth three. Too soon is still one, and held right through is two.
// m keeps { swing, gap, t, pull, at }: at is where the marker is, 0 to 1. The numbers are guesses, not felt by Finn.
export const WORK_GOLD = { swing: [0.38, 0.62], pull: [0.62, 0.88] };
export const SWEEP = 1.5, PULL = 0.95;                 // s there and back; s from slack to slipping
export function workFeel(tool, m, dt, press, held) {
  const [a, b] = WORK_GOLD[tool === 'wrench' ? 'pull' : 'swing'];
  if (tool === 'wrench') {
    const was = m.pull;
    if (m.swing > 0) { m.pull = 0; m.at = 0; return 0; }
    m.pull = held ? was + dt / PULL : 0;
    m.at = Math.min(1, m.pull);
    if (held) { if (m.pull < 1) return 0; m.pull = 0; return 2; }        // held on past it: it slips round, and starts again
    return !was ? 0 : was >= a && was <= b ? 3 : 1;
  }
  m.at = 0.5 - 0.5 * Math.cos(m.t / SWEEP * Math.PI * 2);
  if (press && m.swing <= 0.12) return m.at >= a && m.at <= b ? 3 : 1;
  return held && !press && m.gap <= 0 && m.swing <= 0 ? 1 : 0;
}
