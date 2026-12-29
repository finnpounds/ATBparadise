// What tools/wayspots.mjs can't see for itself: [x, z, metres] a story stands or rides somebody at, kept clear; `shut`, trails nothing new may come off; `to`, places a path would be welcome to.
import { YEAR_PLACES } from '../src/year/places.js';
import { SPOTS } from '../src/lastchair.js';
const ride = r => r.route ? r.route.map(([x, z]) => [x, z, 3]) : [[r.x, r.z, 4]], year = id => Object.values(YEAR_PLACES[id]).flatMap(ride);
// Story mode's side quests (the thread building them, 2026-12-28), 4 m each.
const QUESTS = {
  tutorial: [[-292, 196], [-40, 34], [243, -39], [-122, -206], [186, 261], [-88, 166], [-24, 16], [168, 252], [-70, 176], [-10, 208], [52, 228], [108, 256], [-43, -10], [156, 270], [342, -187], [243, -57], [-240, 20], [-133, 146], [7, 119]],
  wheelhouse: [[-353, 137, 14], [-344, -37, 14], [-389, 74, 14], [-268, 50, 14], [-118, 70, 14], [104, -16], [-315, -131], [225, -248], [60, 265], [-520, 275], [72, -94], [-54, -253], [-141, 98], [140, 112], [-151, -35], [-240, -13], [-60, 215], [-319, -210], [-158, -239], [-254.5, 119.7], [-407, -101], [-180, -159], [-364, -218], [-170, -200], [-255, -88]],
};
export const KEEP = {
  shut: ['Easy Does It', 'Lamp Lane', 'The Footbridge', 'Harbour Drawbridge'],
  tutorial: [...year('tutorial'), ...QUESTS.tutorial.map(q => [...q, 4]), [-143, 137, 10]],
  wheelhouse: [...year('wheelhouse'), ...QUESTS.wheelhouse.map(q => [...q, 4]), ...Object.values(SPOTS).map(s => [s.x, s.z, 14])],
  to: { tutorial: QUESTS.tutorial.slice(0, 5).map(q => [...q, 'a sketch']), wheelhouse: QUESTS.wheelhouse.slice(0, 5).map(q => [...q, 'a sketch']) },
};
