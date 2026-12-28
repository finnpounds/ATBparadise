// Each island's look from the sea: radius m, height m, colour, and its outline (r 0 at the middle to 1 at the shore, a the bearing). The islands on the horizon (farland.js) and those the night
// train goes by (night/outside.js) are drawn from the same list. No rendering, and nothing of the world is loaded for it.
export const dome = r => (1 - r * r) ** 1.5;
export const FACES = {
  fourwinds: [1150, 520, 0x5d7f55, (r, a) => dome(r) * (0.25 + 0.75 * Math.max(0, -Math.sin(a)) ** 0.6)],         // the Nordkette along its north
  volcano: [800, 420, 0x4a4640, r => r < 0.16 ? 0.72 : Math.max(0, 1.1 - 1.25 * r) ** 1.6],                         // a cone with its top gone
  redwood: [950, 260, 0x41603f, (r, a) => dome(r) * (0.45 + 0.55 * Math.abs(Math.sin(a)))],
  highland: [850, 340, 0x75705a, (r, a) => dome(r) * (0.3 + 0.7 * Math.max(0, Math.cos(a - 0.4)))],
  driftless: [900, 150, 0x66854f, r => Math.min(0.8, dome(r) * 1.6)],                                             // flat-topped ridges
  strade: [900, 170, 0x9a9360, (r, a) => dome(r) * (0.6 + 0.4 * Math.cos(a * 3))],
  fattire: [850, 230, 0x5f8a58, r => r < 0.3 ? 0.95 - r * 0.5 : dome(r) * 0.95],                                   // a low dome with the ice on top
  wheelhouse: [800, 150, 0x5f8a50, (r, a) => dome(r) * (0.2 + 0.8 * Math.abs(Math.sin(a)))],                          // a hill at each end, the town between
  tutorial: [450, 90, 0x6f8f52, dome],
  homespoke: [800, 300, 0x5c7a50, (r, a) => dome(r) * (0.22 + 0.78 * Math.max(0, -Math.sin(a)) ** 0.8)],          // its range along the north, the town and the downs in front
  dropout: [900, 178, 0xb0a060, (r, a) => dome(r) * (0.2 + 0.8 * Math.max(Math.max(0, Math.cos(a + 0.86)) ** 3, 0.72 * Math.max(0, Math.cos(a - 4.1)) ** 3))],   // two golden hills along the north, Kingpin the higher
  highflange: [850, 140, 0x628a52, (r, a) => dome(r) * (0.16 + 0.84 * Math.max(0, -Math.sin(a)) ** 1.6)],        // one round hill along the north, the town under it
  harvard: [700, 120, 0x6a8450, (r, a) => dome(r) * (0.22 + 0.78 * Math.max(0, Math.cos(a * 2 + 1.2)) ** 0.7)],         // a hill at each side, the town flat between
};
export const FACE = [850, 170, 0x557a4c, (r, a) => dome(r) * (0.65 + 0.35 * Math.sin(a * 2 + 1))];
