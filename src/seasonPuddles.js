// Puddles that show the other half of the year, and take you there: ride or walk through one and the island is six months on (Finn, 2026-12-28: "maybe a few puddle portals here and there that change the season").
// Explore only, and no story in it. They are always there, rain or shine, frozen or not: a little off a trail, in the open. What draws them and lets you through is seasonPools.js; where they are was found by
// tools/seasonspots.mjs. Nothing placed knows of them, so they can be moved. [x, z] of each.
export const SPOTS = {
  tutorial: [[-129, 167.2], [94.6, 7], [49.2, -251.9]],     // Harbour Street; Lift Lane; Back Porch
  bridges: [[-293.6, -275.5], [1136, 859.2], [-316.7, 605.8]],     // Mirror Lake Trail; Boneyard Loop; Bald Hill Trail
  driftless: [[-804.7, -174.9], [592.3, 537.7], [-128.3, -284.6]],     // West Ridge Road; Goat Prairie Trail; Ridge Road
  dropout: [[90.5, 199], [-366.3, 137.2], [547.7, 515.9]],     // Gumnut; Main Street; The Long Push
  fattire: [[567.7, -169.3], [-359.8, 278.5], [233.1, 797]],     // Shore Road; Lagoon Loop; Keys Road
  fellsisland: [[-378.2, 116.6], [506.8, 23.8], [542.3, -631.7]],     // Harbour Street; Gerry Hill Trestle; Sheepfold Path
  fourwinds: [[7.6, -107], [837.1, 49.8], [-423.3, -783.9]],     // Church Street; East Road; Hut Road
  harvard: [[395.7, 296], [-502.6, -378.9], [612.5, -421.8]],     // Massachusetts Avenue South; Tory Row Backs; Tangent
  highflange: [[233.8, 279.5], [-27, -346.3], [-598, -12]],     // The Rim; Cross Thread; Loose Spoke
  highland: [[94, -617], [-551.5, -128.6], [-191.3, 520.3]],     // Lochan Dubh Loop; Moor Road; Crofters' Way
  homespoke: [[-93.3, 232.4], [471.4, -254.5], [445, 317.7]],     // Orchard Loop; Big Trees Road; South Shore
  paradise: [[4.7, 333.6], [434, -272], [592.2, 195.6]],     // Valley Road; Hollow Road; Lake Road
  redwood: [[-526.1, -647.1], [448.3, 715.2], [-783.1, 331.3]],     // Elk River Road; Elk River Road; Lost Coast Trail
  ridgegap: [[-49, 417.7], [507.2, 192.5], [-459.2, 5.9]],     // Beaver Meadow Path; Gap Ridge Trail; Notch Road
  strade: [[476.7, 623.8], [-913.6, -72.2], [-241.5, 537.6]],     // Via Aurelia; Lucignano d'Asso; Sentiero dei Tufi
  volcano: [[-367.2, 509], [99.6, 729.4], [132, -47]],     // Cinder Road; Coast Road; Lake Loop
  wheelhouse: [[-229.7, 158], [492.7, -14.7], [373, -613.1]],     // Ring Road; High Meadow Yard; Skyline Trail
};
export const SIZE = { a: 2.6, b: 1.9 };
const HALF_ON = { spring: 'autumn', autumn: 'spring', summer: 'winter', winter: 'summer' };
// The far side of the year from t (months from 1 March), and the season the settings hold it at, if they do.
export const across = (t, held = 'turn') => ({ year: (t + 6) % 12, held: HALF_ON[held] ?? 'turn' });
// How that side looks in the water (sky.js wlOther: 1 October, 2 winter, 5 spring), and its sky: r, g, b as light and how much of it.
export const seen = t => t >= 9 ? { look: 2, air: [0.6, 0.66, 0.78, 0.92] } : t >= 6 ? { look: 1, air: [0.12, 0.3, 0.72, 0.92] } : { look: 5, air: [0.3, 0.58, 0.95, 0.95] };
// Whether (x, z) is in it: 1 in the middle, 0 at the edge.
export const inside = (p, x, z) => 1 - Math.hypot(((x - p.x) * Math.sin(p.heading) + (z - p.z) * Math.cos(p.heading)) / p.a, ((x - p.x) * Math.cos(p.heading) - (z - p.z) * Math.sin(p.heading)) / p.b);
