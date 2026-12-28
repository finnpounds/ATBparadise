// The tread each tire maker molds, for the made-up makers (Finn, 2026-12-28: "I think I want to go for the full parts and frames re-do"). One pattern a maker, so you can tell whose
// tire it is by the print it would leave; the tire's own `knob` then says how tall, how far apart and how much of it there is. All are our own; none is a real tire's.
//
// A pattern is one cell of tread, again and again round the wheel. knobs: [across, along, width, length, turn, only]. across is how far round the casing from the middle, in radians
// (1.1 is the shoulder); along is where in the cell, 0 to 1; width and length are shares of the tire's width and of the cell; turn is in radians, the other way on the other side; only
// 'tall' or 'low' leaves a knob to the knobby ones or the fast ones. Every knob is on both sides; `step` is how far the left side runs behind the right (0: arrows, 0.5: footsteps).
// cells: how many go round, on a full knobby. shape: 'block', 'round' or 'hex'.
export const PATTERNS = {
  kuma: { cells: 38, step: 0.5, shape: 'round', knobs: [[0.34, 0.2, 0.2, 0.3], [0.1, 0.5, 0.085, 0.17], [0.34, 0.6, 0.085, 0.19], [0.58, 0.5, 0.085, 0.17], [1.04, 0.05, 0.13, 0.26], [1.04, 0.55, 0.13, 0.26]] },   // a bear walking
  particular: { cells: 46, step: 0, knobs: [[0.14, 0.1, 0.1, 0.36], [0.46, 0.55, 0.14, 0.3], [0.78, 0.1, 0.1, 0.36], [1.1, 0.55, 0.14, 0.4]] },                                                                         // ruled with a ruler
  trailmix: { cells: 30, step: 0.37, knobs: [[0.13, 0.08, 0.13, 0.16, 0.4], [0.4, 0.3, 0.17, 0.12, -0.3], [0.2, 0.52, 0.09, 0.2, 0.9], [0.62, 0.62, 0.12, 0.17, 0.2], [0.34, 0.82, 0.14, 0.13, -0.7], [0.9, 0.12, 0.15, 0.16, 0.1], [1.08, 0.45, 0.13, 0.2, -0.2], [0.86, 0.86, 0.1, 0.13, 0.6]] },   // nuts, seeds, a raisin
  zugvogel: { cells: 50, step: 0, knobs: [[0.09, 0.72, 0.13, 0.2, 0.75], [0.33, 0.55, 0.14, 0.2, 0.75], [0.58, 0.36, 0.14, 0.2, 0.75], [0.84, 0.16, 0.14, 0.2, 0.75], [1.12, 0.6, 0.13, 0.34, 0.3, 'tall']] },                 // geese, going over in a V
  bigpickle: { cells: 48, step: 0.5, shape: 'round', knobs: [[0.2, 0.1, 0.17, 0.42], [0.5, 0.62, 0.09, 0.22], [0.74, 0.12, 0.15, 0.38], [1.08, 0.6, 0.13, 0.36]] },                                                  // warts, big and little
  belleroute: { cells: 54, step: 0, knobs: [[0.2, 0.3, 0.27, 0.13, 0.62], [0.2, 0.8, 0.27, 0.13, 0.62], [0.72, 0.55, 0.24, 0.13, 0.62], [1.08, 0.2, 0.14, 0.3, 0, 'tall']] },                                             // herringbone, like a good coat
  supernormale: { cells: 44, step: 0.5, knobs: [[0.0, 0.25, 0.17, 0.36, 0.785], [0.4, 0.5, 0.14, 0.3, 0.785], [0.74, 0.02, 0.115, 0.24, 0.785], [1.06, 0.5, 0.13, 0.28, 0.785]] },                                      // diamonds, smaller to the side
  ferris: { cells: 44, step: 0, knobs: [[0.24, 0.3, 0.32, 0.15, 0.45], [0.42, 0.78, 0.12, 0.16, 0.45], [0.86, 0.45, 0.24, 0.15, 0.3], [1.14, 0.95, 0.11, 0.3]] },                                                        // a long arrow, then a short one
  tasso: { cells: 40, step: 0.5, knobs: [[0.12, 0.3, 0.055, 0.5, 0.35], [0.34, 0.42, 0.055, 0.58, 0.35], [0.56, 0.54, 0.055, 0.5, 0.35], [1.0, 0.1, 0.15, 0.26], [1.0, 0.6, 0.15, 0.26, 0, 'tall']] },                    // three claws
  oxcart: { cells: 44, step: 0.5, knobs: [[0.26, 0.25, 0.4, 0.2], [0.82, 0.5, 0.19, 0.2], [0.82, 0.02, 0.19, 0.2], [1.14, 0.25, 0.11, 0.34, 0, 'tall']] },                                                               // planks
  prickle: { cells: 46, step: 0.5, shape: 'round', tall: 1.35, knobs: [[0.13, 0.1, 0.09, 0.26], [0.35, 0.6, 0.09, 0.26], [0.57, 0.1, 0.09, 0.26], [0.8, 0.6, 0.09, 0.26], [1.06, 0.1, 0.09, 0.24]] },                       // what it says
  grumble: { cells: 42, step: 0.5, shape: 'hex', knobs: [[0.27, 0.1, 0.24, 0.5], [0.72, 0.6, 0.21, 0.46], [1.12, 0.1, 0.16, 0.4]] },                                                                                     // big nuts, off something bigger
  frostheave: { cells: 40, step: 0.5, knobs: [[0.24, 0.12, 0.2, 0.15], [0.24, 0.32, 0.2, 0.15], [0.7, 0.62, 0.17, 0.15], [0.7, 0.82, 0.17, 0.15], [1.1, 0.14, 0.13, 0.34, 0, 'tall']] },                                 // each block cut across, to bite ice
  pemberton: { cells: 46, step: 0, knobs: [[0.12, 0.5, 0.03, 0.96], [0.34, 0.5, 0.03, 0.96], [0.58, 0.5, 0.03, 0.96]] },                                                                                                 // ribs, straight round
  fogline: { cells: 40, step: 0.5, knobs: [[0.12, 0.3, 0.07, 0.44], [0.3, 0.14, 0.18, 0.13], [0.66, 0.74, 0.07, 0.42], [0.84, 0.58, 0.17, 0.13], [1.12, 0.1, 0.13, 0.36, 0, 'tall']] },                                    // an L and another L
};
