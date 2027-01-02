// Where Story mode happens (meters; face and heading as everywhere, 0 along +z). The book's places are Standing Water's own (src/water/places.js), with two ways more to ride; the town's are its own.
import { WATER_PLACES } from '../water/places.js';
import { PLACES } from '../second/places.js';

const W = WATER_PLACES.homespoke, HILL = PLACES.homespoke.crowd.route;
export const YEAR_PLACES = {
  homespoke: { ...W,
    // Into the square, to where the shed is; and up the hill past Walt's, with something to hop on the way.
    road: { route: [[-117, 66], [-117, 40], [-121, 31], [-130, 32.5], [-140, 35], [-147, 35]] },
    climb: { route: [[-158, -21], [-155.5, -28], [-152, -44], [-150, -62], [-150, -80], [-150, -98], [-150, -116], [-148.4, -131], [-146, -146]] },
    // The third pothole is at the top of the hill here, and Joan by it, so that the ride home is one way, down, and nowhere twice (Finn, 2026-12-30: "you teleport up the hill and then reach the point joan was at, back in the town?").
    three: { x: -159, z: -308, heading: 1.33, a: 1.8, b: 2.5, deep: 0.11 }, dee: { x: -138.5, z: -304.4, face: -1.75 },
    threeIs: 'top of the hill',
    tothree: { route: [[-179.4, -320.5], [-178, -318], [-172, -313], [-163, -309], [-159, -308], [-155, -307], [-146, -307], [-137, -307], [-128, -306], [-119, -304.8]] },
    // Back through town from Emil's to the foot of the climb: the two brakes, on the way to where they are wanted.
    feel: { route: [[-6, -24], ...HILL.slice(27, 35).reverse(), [-160, -4], [-163, -10], [-159, -19]] },
    // The last of the climb, the real hill, up to the pothole itself (until 2027-01-01 the road ended 500 feet short of it, at no pothole at all, and the next thing you saw was it, in the woods).
    upto: { route: [[-162.3, -268.3], [-144.6, -270.6], [-126.8, -272.5], [-110.3, -278.8], [-104.9, -296], [-119, -304.8], [-136.7, -306.5], [-146, -307], [-155, -307]] },
    planks: [{ x: -150, z: -97, face: Math.PI }, { x: -149.6, z: -119, face: Math.PI }] },
  tutorial: { gate: { x: -262, z: 226, face: 1.6 },
    // Down off the platform, along Harbour Street and down Lamp Lane, past the first five lamps to where the table is.
    lamps: { route: [[-260, 227], [-256, 220], [-250, 209], [-241, 194], [-230, 181], [-214, 172], [-197, 166], [-180, 161], [-162, 160], [-144, 160], [-131, 159.5], [-126, 156], [-124, 151], [-122.2, 143], [-123, 134], [-125, 126], [-127, 117], [-127, 109], [-125, 101], [-123, 92], [-120, 84], [-116, 77]] },
    puddle: { x: -126.9, z: 113, heading: Math.PI, a: 1.5, b: 1.15 },
    table: { x: -115.6, z: 69.4, face: 0.7 },
    home: { route: [[-117, 78], [-120, 84], [-123, 92], [-125, 101], [-127, 109], [-127, 117], [-125, 126], [-123, 134], [-124, 140], [-130, 142.5], [-138, 142.5], [-145, 142]] },
    stand: { x: -145.5, z: 137.6, face: 3.1 },
    bridge: { route: [[-146, 143], [-136, 144], [-124, 144], [-123.5, 151], [-126, 158], [-117, 160.5], [-104, 161.5], [-96.5, 162], [-94, 170], [-92, 179], [-90, 188], [-90, 206], [-91, 223], [-90, 241], [-90, 259], [-91, 268], [-93, 274]] },
    quay: { x: -98.5, z: 277, face: -1.57 },
    // Straight there from the station, on the last night of the year; and over the bridge, once there is one.
    eve: { route: [[-260, 227], [-256, 220], [-250, 209], [-241, 194], [-230, 181], [-214, 172], [-197, 166], [-180, 161], [-162, 160], [-144, 160], [-131, 159.5], [-117, 160.5], [-104, 161.5], [-96.5, 162], [-94, 170], [-92, 179], [-90, 188], [-90, 206], [-91, 223], [-90, 241], [-90, 259], [-91, 268], [-93, 274]] },
    over: { route: [[-96, 284], [-100, 286], [-115, 286], [-130, 286], [-145, 286], [-160, 286], [-175, 286], [-189, 286], [-195, 283]] },
  },
  // Wrenchberg: off the train, on the road by the platform, and out of your own garage door.
  wheelhouse: { gate: { x: -355.3, z: 111.7, face: -0.76 }, door: { x: -404, z: 45.4, face: Math.PI }, phone: { x: -353.9, z: 115.3, face: -0.76 + Math.PI },
    // Her way through the town, from the cabins to the fire, round it, and back to open water by the cabins: clear of everything that stands there by 1.6 m. (It ended at the bottom of the East Run, where the redrawn
    // ground stands 3 inches out of the water: Finn, 2026-12-30, of holding up her glove: "it's like blocked by land somehow".) check.mjs holds all of it under water. level: how high the water stands; lights: where you start under the northern lights; pools: the lights in the water.
    thaw: { level: 66.07, lights: [96, -406, Math.PI], pools: [[94, -414], [80, -411.5], [72, -419], [62, -431], [47, -437.3], [36, -446], [48, -440.5], [60, -432.5], [74, -430], [69, -423]], route: [[22, -439], [34, -439], [46, -437.3], [56.5, -434.4], [62, -432.6], [66.5, -434.4], [71, -434], [75.8, -430.5], [75.4, -425.6], [71, -422.8], [66.6, -423.8], [62.4, -427], [60.5, -431], [54, -436], [47, -439.6], [41, -443.6], [38, -447]] } },
  // High Flange: in Big Cup's square, looking at what came down in it (hobbyTowns.js).
  highflange: { gate: { x: -39, z: -8, face: Math.PI }, phone: { x: 50, z: -28.5, face: Math.PI } },
  // Old Chainstay: on the bank, where the Long Plank begins (slackline.js).
  // The Big Ring: out of the station and up to College Avenue.
  fourwinds: { gate: { x: -20, z: 50, face: Math.PI } },
  bridges: { gate: { x: 440, z: -617, face: Math.PI }, phone: { x: 443.1, z: -619.4, face: Math.PI } },
};
