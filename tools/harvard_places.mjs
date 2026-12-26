// Where things are in the Square and round it, for tools/build_harvard.mjs: the game's own shops in real buildings (CITY_SPOTS: a point by the wall the door
// is in), and the places the story of the student asks for (STUDY; tools/build_harvard.mjs tests each one). Metres from the kiosk, x east, z south.
// A way is a list of points to go through; the generator puts one every few metres.
export const CITY_SPOTS = {
  // id: [x, z of a point out on the pavement in front of the door, how high the house is]
  coop: [-52, -76], cafe: [-73, 27], shop: [-56, 70], garage: [87.6, 136.2], store: [-9, 3], post: [-77, 128],
  leavitt: [115.6, 70.6],                                  // 1316 Massachusetts Avenue, where it really is (the City's address points)
};
// What the student's story asks for. A place: [x, z, the way you look standing there (0 south, turning toward the east)]. A way: { by: [[x, z], ...] } to be found through these
// points by tools/harvard_ways.mjs, or { on: 'a trail', from, to } to go along one. That tool writes tools/harvard_study.json, which the generator puts in the map.
const W_ = Math.atan2(-0.975, -0.223);
export const SPOTS = {
  kiosk: [-10.5, 4.5, -1.2], chess: [23, 43.4, 0.4], yard: [101, -101, 0], statue: [137.6, -103.1, W_], library: [215.6, -41, 2.917], cellarwall: [169.6, 3.4, W_], registrar: [73, -93.4, 1.35],
  halldoor: [-576.6, -729, 1.571], dorm: [146.5, -204.5, 0.23], footbridge: [111, 514, -0.69], woods: [205, -470, 0.2], roadend: [905, -52, 1.571], lawn: [60, 472, -0.39],
};
// Trees of the City's that are left out so that a place is open: [the place, metres to each side, metres behind, metres in front].
export const OPEN = [['registrar', 4, 1, 8], ['cellarwall', 5, 1, 9], ['statue', 4, 0, 14], ['yard', 6, 17, 8], ['lawn', 14, 14, 15], ['dorm', 4, 1, 8], ['kiosk', 3, 0, 6], ['library', 6, 0, 10]];
export const WAYS = {
  river: { on: 'Head of the Charles', from: [60, 480], to: [-500, 480] },
  hallstreet: { by: [[-30, -108], [-60, -190], [-344, -447], [-576, -729]], street: true },
  longway: { on: 'The Long Way', from: [-86, -762], to: [896, -53] },
  cross: { by: [[169.6, 3.4], [186, -45], [262, -118], [200, -118], [137.6, -103.1], [146.5, -204.5]] },
  home: { by: [[205, -470], [226, -420], [215, -260], [176, -235], [137.6, -105]] },
  rowing: { by: [[0, 0]], water: 'river', off: 16 },
  fetch: { by: [[146.5, -204.5], [101, -101], [118, -8], [120, 40], [60, 480]] },
  track: { by: [[169.6, 3.4], [118, 5], [20, 34], [-27, 8], [9, -60], [28, -117], [101, -101], [137, -112], [146, -86], [140, -60], [169.6, 3.4]] },
  rush: { by: [[420, 178], [343, 219], [60, 38], [22, -30], [28, -116], [73, -93.4]] },
};
