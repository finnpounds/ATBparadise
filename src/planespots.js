// Written by tools/planespots.mjs: change that, never this. Where the planes wait, an island a line: [x, z, heading], and what for (planeland.js).
const at = (kind, n, x, z, heading) => ({ kind, n, x, z, heading });
export const PLANES = {
  paradise: [at('sea', "Bluebird Lake", 585, 280, 4.712), at('land', "strip", -160, 390, 2.356)],
  ridgegap: [at('land', "strip", -570, 350, 1.571)],
  bridges: [at('sea', "Big Lake", 350, -645, 1.963), at('land', "strip", -620, 270, 1.963)],
  fourwinds: [at('sea', "the Bay", -1015, 450, 3.534), at('land', "strip", -60, 0, 1.571), at('sea', "Shiosai Bay", 1360, 360, 0.785)],
  tutorial: [at('sea', "the Sound", 140, 290, 0)],
  driftless: [at('land', "strip", -110, -610, 1.178)],
  fellsisland: [at('sea', "Middle Reservoir", 300, -520, 5.498), at('sea', "the Fells Sound", -565, 95, 3.927), at('sea', "the Fells Sound", -220, 770, 0)],
  highland: [at('sea', "the Minch", -765, 520, 4.32), at('land', "strip", -570, -650, 1.963), at('sea', "the Minch", 480, -845, 2.356)],
  redwood: [at('sea', "the Pacific", 880, 140, 0.785), at('sea', "the Pacific", -860, 5, 4.32), at('sea', "the Pacific", -565, 745, 0)],
  volcano: [at('sea', "the Ember Sea", 610, -570, 1.963), at('sea', "the Ember Sea", 775, 480, 0.393), at('land', "strip", -160, 720, 1.963)],
  strade: [at('sea', "the Tyrrhenian Sea", -255, 660, 0.393), at('land', "strip", 790, 70, 0.393)],
  fattire: [at('sea', "the Palm Sea", 620, 755, 5.498), at('sea', "the Palm Sea", -130, 830, 0), at('sea', "the Palm Sea", -735, -10, 5.105)],
  wheelhouse: [at('sea', "Big Lake", -105, 70, 1.178), at('land', "strip", 660, 50, 0)],
  homespoke: [at('sea', "the Sound", -395, 420, 5.89), at('sea', "The Long Look", 320, 170, 5.105)],
  harvard: [at('sea', "the Bay", 435, 855, 0), at('land', "strip", -650, 230, 0)],
  dropout: [at('sea', "the Sound", -710, 185, 3.927), at('sea', "the Sound", 410, 675, 0), at('land', "strip", 40, -20, 1.178)],
  highflange: [at('land', "strip", -30, 30, 0.393)],
};
