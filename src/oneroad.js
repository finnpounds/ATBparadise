// One road where there were two (Finn, 2026-12-29: "I want a general audit for roads that have been added and then go over other roads. Kind of charming though"; of Wrenchberg's middle island: "a few roads and trails that are just like
// intersecting in weird ways. There might just be one thing written over another"). Laid with the roads round Topmount (toproads.js), after everything is placed, with no dice: only the ways themselves move, and what grew in their new line goes.
// BENDS: a way taken round what stood in it, or drawn again. [which, from which of its points, how far to clear, the points], as many as there were: riders and sprints know them by number.
// SHARED: a way that ran along half on another, or wove over it, goes along on the other's tread and leaves it again, as relaid.js has it for The Big Ring's hairpins: [the way, where it leaves its own line, where it is back on it, [the other, where it joins, where it leaves]].
// Left as they are: stretches with a jump, a banked corner or a bridge of their own in them, and the odd short overlap. How they were found: docs/trails.md, "One road where there were two". No rendering.
import { MAP_ID } from './maps.js';
import { relay } from './relaid.js';

// Bow Street on Old Chainstay came down the canal's bank on a bridge of its own and into the side of Ferrule Street's (Finn, 2026-12-30: "these birdges overlap"). That bridge isn't built (UNBUILT, boardwalks.js), and both its pieces go
// over the grass as one road to Ferrule Street, before its bridge. Not done in the map's own data: a way moved there rolls every find on the island again.
export const UNBUILT = { bridges: ['Bow Street'] }[MAP_ID] ?? [];
const BENDS = {
  bridges: [
    ['Bow Street', 0, 2.6, [902.9, 76.5, 904.0, 78.9, 905.4, 81.5, 906.8, 83.6, 908.5, 85.7, 910.4, 87.8, 912.3, 89.9, 914.2, 91.7, 916.3, 93.6]],
    ['Bow Street', 21, 3, [903.3, 51.2, 902.2, 55.4, 901.3, 59.6, 900.4, 64.0, 900.4, 68.3, 901.5, 72.4, 902.9, 76.5, 904.8, 80.5, 907.3, 84.3, 910.1, 87.4, 913.1, 90.7, 916.3, 93.6]],
  ],
  highflange: [
    ['The Rim', 185, 2.3, [-10.1, -183.7, -7.8, -181.1, -5.5, -178.5, -3.1, -175.9, -0.5, -173.6, 2.5, -171.7, 5.7, -170.4, 9.1, -170, 12.6, -170.4, 15.8, -171.7, 18.8, -173.6, 21.7, -175.5]],
    ['Cross Thread', 0, 1.25, [356.1, -435.7, 355.3, -430.8, 353, -426.5, 348.9, -423.8, 344, -423.6, 339.4, -425.4, 334.8, -427.3, 330, -428.1, 325, -428]],
  ],
  wheelhouse: [
    ["Easy Up", 105, 2.3, [105.6, -25.9, 108.3, -26.3, 111.1, -26.4, 113.8, -25.8, 116.3, -24.7, 118.3, -22.8, 119.6, -20.4, 120, -17.7, 119.5, -15, 118.2, -12.6, 116.6, -10.3, 114.9, -8.1, 113.2, -6, 111.4, -3.9, 109.6, -1.8, 107.7, 0.2, 105.9, 2.3, 104.2, 4.5, 102.6, 6.8, 101, 9]],
    ["Island Yard", 0, 2.3, [119.8, -17.5, 124.7, -17.8, 129.5, -16.9, 133.9, -14.9, 137.9, -12.1, 141.4, -8.6, 144.4, -4.8, 146.8, -0.5, 148.2, 4.2, 149, 9]],
    ["Corkscrew", 0, 2.1, [139.4, 20.5, 139.8, 21, 140.2, 21.4, 140.5, 21.9, 140.9, 22.4, 141.3, 22.8, 141.7, 23.3, 142.1, 23.7, 142.5, 24.1, 143, 24.5, 143.4, 24.9, 143.9, 25.3, 144.4, 25.7, 144.8, 26.1, 145.3, 26.4, 145.8, 26.8, 146.3, 27.2, 146.7, 27.5, 147.2, 27.9]],
    ["Big Easy", 0, 2.2, [141.8, 33.1, 142.4, 33.6, 143, 34.1, 143.5, 34.6, 144.1, 35, 144.7, 35.5, 145.4, 35.9, 146.1, 36.2, 146.8, 36.5, 147.5, 36.8, 148.2, 37, 148.9, 37.2, 149.7, 37.4, 150.4, 37.6, 151.2, 37.7, 151.9, 37.6, 152.7, 37.5, 153.4, 37.3]],
    ["Lake Loop", 0, 2.3, [-157.5, -43.5, -156.9, -46.4, -156.3, -49.4, -155.6, -52.3, -154.8, -55.2, -153.9, -58, -153, -60.9, -152.2, -63.7, -151.3, -66.6, -150.3, -69.4, -148.9, -72, -147.2, -74.5, -145.4, -76.9, -143.5, -79.2, -141.5, -81.5, -139.5, -83.7, -137.5, -85.9, -135.6, -88.3, -133.8, -90.6, -131.9, -92.9, -130, -95.2, -128.1, -97.5, -126.3, -99.9, -124.6, -102.4]],
    ["Lake Loop", 38, 2.3, [-102.4, -145.2, -100.9, -148.7, -99.5, -152.3, -98.6, -156.1, -98, -159.9, -97.2, -163.7, -96.3, -167.4, -95.1, -171.1, -93.3, -174.5, -91, -177.6, -88.4, -180.5, -85.7, -183.2, -82.8, -185.7, -79.7, -188, -76.6, -190.2, -73.3, -192.3, -70.1, -194.4, -66.8, -196.4, -63.4, -198.3, -60.1, -200.2, -56.7, -202, -53.2, -203.6, -49.6, -205.1, -46, -206.5]],
    ["Long Bridge", 0, 2.3, [-60, -200.6, -56.8, -195.5, -53.7, -190.4]],
    ["Lake Loop", 77, 2.3, [1.3, -229.5, 3.5, -231.8, 5.7, -234.2, 7.9, -236.4, 10.3, -238.5, 12.8, -240.5, 15.5, -242.1, 18.5, -243.2, 21.7, -243.8, 24.9, -243.8, 28, -244, 31.2, -244.6, 34.3, -245.3, 37.3, -246.3, 40.3, -247.4, 43.3, -248.5]],
  ],
};
export const BENT = BENDS[MAP_ID] ?? [];

const SHARES = {
  tutorial: [
    ['Sunset Line', [-274.7, 139.7], [-227.1, 178.8], ['Shore Road', [-266.2, 141.9], [-227.1, 178.8]]],
  ],
  bridges: [
    ['Fern Stairs', [536.2, -407.4], [540.6, -357.2], ['Lantern Lane', [534.9, -398.6], [540.7, -365.8]]],
    ['Fern Stairs', [554.5, -330.8], [530.9, -299.4], ['Lantern Lane', [558.2, -323], [538.7, -301.1]]],
    ['The Long Way Down', [-1116.9, -640.9], [-1087.5, -612], ['Star Nut Rim', [-1112, -634], [-1095.4, -615.1]]],
  ],
  fourwinds: [
    ['Grat Trail', [-542.3, -1129], [-610.9, -1121.3], ['Summit Road', [-542.3, -1129], [-602.2, -1123.9]]],
    ['Grünbach Trail', [-175, -605.9], [-308.9, -612.2], ['Höhenweg', [-177.4, -602.2], [-302.6, -616.1]]],
  ],
  paradise: [
    ['Creek Road', [-106.9, -483.9], [-144.1, -418.4], ['Baldy Road', [-104.1, -476.4], [-145.5, -407.7]]],
    ['Creek Road', [-196.6, -596.5], [-236, -511.6], ['Spine Road', [-199.5, -603.2], [-236, -511.6]]],
    ['Creek Road', [-99.4, -527], [-106.9, -483.9], ['Spine Road', [-102.9, -535.1], [-109, -493.1]]],
    ['Skyline Trail', [-119.1, -608.7], [-68.9, -615.6], ['Spine Road', [-113.6, -615.8], [-76.4, -614.6]]],
  ],
  ridgegap: [
    ['Fire Tower Road', [493.7, 413.1], [612.9, 466], ['Rail Trail', [498.8, 416.2], [606.5, 470.7]]],
    ['Fire Tower Road', [627.5, 350.9], [449.9, 333.8], ['Bottom Road', [627.5, 350.9], [449.2, 324.3]]],
    ['Backside Loop', [-113.4, -493.8], [-228.1, -501], ['Hogback Ridge Trail', [-119, -498.7], [-228.1, -501]]],
    ['Freight Train', [-171.6, -444.3], [-118.3, -425.7], ['Tote Road', [-165, -440.5], [-123.8, -428.5]]],
    ['Notch Road', [-472.7, 352.4], [-427.8, 355], ['Bottom Road', [-466.5, 357.4], [-427.8, 355]]],
    ['Cellar Hole Loop', [-95.5, 84], [-140.6, 61.4], ['Sugarbush Trail', [-100.3, 78.6], [-133.5, 62.2]]],
  ],
  driftless: [
    ['Sugar Bush Trail', [-519.1, 11.5], [-562.3, 36.2], ['West Ridge Road', [-527.1, 12.4], [-562.3, 36.2]]],
    ['Sugar Bush Trail', [-530, -145.3], [-510.2, -58.8], ['West Ridge Road', [-528, -139.3], [-514, -64]]],
    ['Dutch Hollow Road', [-190.7, 735.4], [-181, 880.8], ['Hegg Ridge Road', [-192.2, 741.3], [-188.1, 876.4]]],
    ['Spring Creek Trail', [459.4, -302.1], [318.2, -237.5], ['Spring Coulee Road', [451.6, -303.8], [318.1, -237.8]]],
    ['Coon Prairie Road', [-735, 711.2], [-741.6, 824.4], ['Hegg Ridge Road', [-737.3, 719.8], [-736.9, 817.2]]],
    ['Oxbow Trail', [-801.5, 319.4], [-708.6, 349.9], ['County Road P', [-800.5, 318.5], [-715.2, 355.1]]],
    ['Ridgeville Road', [383.7, -786.7], [369.3, -719.6], ['County Road NN', [387.6, -779.4], [369.3, -719.6]]],
    ['Hemlock Ravine', [-542, -239.1], [-530.1, -208.4], ['West Ridge Road', [-535.5, -234.6], [-530, -208.4]]],
  ],
  highland: [
    ['The Lairig', [768.8, -343.2], [787.9, -231.1], ['Bealach na Gaoithe', [768.2, -336.1], [787.9, -231.1]]],
  ],
  redwood: [
    ['Big Tree Trail', [-11.9, 433.6], [-101.4, 430.6], ['Wilder Ridge Road', [-18.8, 438.2], [-92.9, 432.9]]],
    ['Elkhorn Ridge Road', [640, -430], [544.8, -431.1], ['Bluff Road', [640, -430], [549.8, -437.2]]],
    ['Huckleberry Traverse', [-77.9, -249.6], [-12.6, -208.3], ['Lookout Fire Road', [-70, -250.4], [-13.8, -216.1]]],
    ['Big Tree Trail', [108.7, 510.5], [60.2, 448.8], ['Goosepen Trail', [101.6, 511.5], [64.6, 454.2]]],
    ['Prairie Creek Trail', [400, 10], [438.4, 113.2], ['Bald Hills Road', [400, 10], [434.5, 106.8]]],
    ['Cathedral Loop', [165.4, 568.3], [122.2, 524.5], ['Goosepen Trail', [159.5, 567.1], [121.5, 532.2]]],
  ],
  volcano: [
    ['Little Ember Loop', [605.5, 561.5], [523.5, 564.9], ['Palm Line', [600.3, 566.5], [529.2, 569.5]]],
    ['Ash Cone Loop', [-425.7, -569], [-327, -625.9], ['Coast Road', [-424.2, -576.5], [-334.5, -628.8]]],
  ],
  strade: [
    ['Monte Sante Marie', [954.9, -286.8], [853.1, -328.3], ['La Piana', [955.4, -295.2], [858.5, -325.6]]],
    ['Strada della Marina', [505.1, 614.8], [526.8, 555.7], ['Strada Provinciale', [505.1, 614.8], [520, 562.1]]],
    ['Vidritta', [74.7, -776.1], [140.4, -841.2], ['Bagnaia', [83.3, -778.5], [134.9, -833.2]]],
    ['Strada delle Vigne', [588.7, 40.1], [627.6, 37.8], ['Strada Provinciale', [588.7, 40.1], [620.8, 43.1]]],
  ],
  fattire: [
    ['Palm Traverse', [-306.5, 192.7], [-160.7, 207.7], ['Lagoon Trail', [-300.5, 191.7], [-165.8, 199.5]]],
    ['Big Dune Line', [-615.1, -355.1], [-608.8, -396.6], ['Shore Road', [-609.4, -360.6], [-608.6, -396.6]]],
    ['Banyan Trail', [400.6, 240.1], [414.6, 271.1], ['Keys Road', [407.9, 244.7], [414.6, 271.1]]],
  ],
};
export const SHARED = SHARES[MAP_ID] ?? [];

let laid = false;
export function layOneRoad(world) {
  if (laid) return; laid = true;
  const was = world.feetAt(null), clear = [], put = (p, from, pts, half) => { world.moveRoad(p, from, pts); for (let i = 0; i + 3 < pts.length; i += 2) clear.push([...pts.slice(i, i + 4), half]); };
  for (const [n, from, half, pts] of BENT) {
    const off = p => Math.hypot(p.pts[2 * from] - pts[0], p.pts[2 * from + 1] - pts[1]), p = world.PATHS.filter(p => p.name === n && p.pts.length >= 2 * from + pts.length).sort((a, b) => off(a) - off(b))[0];
    if (p) put(p, from, pts, half + 1);
  }
  // relay gives each its new points on the spot; moveRoad needs the old ones to take the old tread up, and the road they share is painted again over the trail that came on to it.
  const hosts = new Map();
  const came = relay(world.PATHS, SHARED), now = new Map(came.map(({ p }) => [p, p.pts])); for (const { p, old } of came) p.pts = old;
  for (const { p, old, from, to, on } of came) {
    const a = Math.max(0, from - 5), b = Math.min(old.length / 2 - 1, to + 5), pts = now.get(p).slice(2 * a, 2 * b + 2); put(p, a, pts.map(v => +v.toFixed(2)), p.half + 0.6);
    for (const o of on) if (o) { const h = hosts.get(o[0]) ?? hosts.set(o[0], [1e9, 0]).get(o[0]); h[0] = Math.min(h[0], Math.floor(o[1])); h[1] = Math.max(h[1], Math.ceil(o[1])); }
  }
  for (const [q, [a, b]] of hosts) world.moveRoad(q, Math.max(0, a - 3), q.pts.slice(2 * Math.max(0, a - 3), 2 * (b + 4)));
  if (clear.length) world.clearLanes(clear);
  world.feetAt(was);
}
