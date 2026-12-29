// The chart: the whole archipelago as one sheet, past the edge of the island's own map (Finn, 2026-12-28: "construct the little archipelago in a bigger map too, all the islands.
// they're not all in a row ... there is the helicopter for travel to wherever"). Where each island lies is here and nowhere else: the full map draws it (bigmap.js), and the islands
// on the horizon stand the same way (farland.js). The picture, chart.webp, is drawn from the islands' own land by tools/chart/ (docs/archipelago.md, "The chart"). No rendering.
import { MAPS } from './maps.js';

// Kilometres east and south of The Big Ring, of the middle of each island; and how far below that its shore ends, for its name to go under.
export const LAY = {
  fourwinds: [0, 0, 1.85], ridgegap: [-1.35, -4, 1.15], highland: [2.75, -5.7, 0.9], driftless: [-4.3, -3.05, 1.35], redwood: [-6.5, 0.35, 0.87], dropout: [-5.1, 2.75, 0.8],
  paradise: [-2.75, 2.95, 1.18], strade: [-2.55, 6.35, 0.9], homespoke: [-0.05, 4.1, 0.83], tutorial: [2.2, 5.45, 0.35], wheelhouse: [4.35, 4.6, 0.88], highflange: [4.15, 2.15, 0.65],
  bridges: [4.05, -0.75, 1.35], fellsisland: [7, -2, 0.86], harvard: [6.75, 1.15, 0.9], volcano: [7.2, 3.95, 0.92], fattire: [5.85, 6.75, 0.7],
};
// The sheet is square: its west and north edges, and how wide it is, km.
export const SHEET = { x: -7.9, y: -7.6, w: 16.4 };
export const PICTURE = new URL('./chart.webp', import.meta.url).href;

// Story mode's sheet: the five islands its trains go to and no others (Finn, 2026-12-29: "in the story you should only see the basic archipelago of the five islands in the zoomed out map"), closer in.
export const FIVE = ['tutorial', 'wheelhouse', 'highflange', 'bridges', 'fourwinds'];
export const STORY_SHEET = { x: -3.2, y: -2.75, w: 9.9 };
export const REACH = 0.72;                             // how far past its shore an island's own piece of the picture goes there: its shallows, and none of the next island's, km
// A place on the sheet, 0 to 1 across and down, for an island and metres from its middle.
export const onSheet = (id, x = 0, z = 0, s = SHEET) => [(LAY[id][0] + x / 1000 - s.x) / s.w, (LAY[id][1] + z / 1000 - s.y) / s.w];
// The island at a place on the sheet, or null out at sea.
export function isleAt(u, v, s = SHEET, ids = Object.keys(LAY)) {
  const x = s.x + u * s.w, y = s.y + v * s.w;
  let best = null, near = 1.05;
  for (const id of ids) { const d = Math.hypot(LAY[id][0] - x, LAY[id][1] - y); if (d < near) { near = d; best = id; } }
  return best;
}
// How far one island is from another, m.
export const apart = (a, b) => Math.hypot(LAY[a][0] - LAY[b][0], LAY[a][1] - LAY[b][1]) * 1000;
// The note the next page load reads (isles.js readTicket): set down by the helicopter at the island's own station.
export const flight = (from, to) => JSON.stringify({ from, to, name: MAPS[to].name, by: 'heli', port: null });
