// Where Standing Water happens, on Homespoke (meters; face and heading as everywhere, 0 along +z). A hole is an ellipse: a along its heading, b across, deep at the middle.
import { PLACES } from '../second/places.js';

const HILL = PLACES.homespoke.crowd.route;   // from the top of the woods down to Spoke Street, 770 yards
const hole = (x, z, heading, a, b, deep = 0.11) => ({ x, z, heading, a, b, deep });
export const WATER_PLACES = { homespoke: {
  gate: { x: -150, z: 32, face: 0.9 }, shed: { x: -151.5, z: 33.5, face: 2.2 },
  // From the square to the first hole on Spoke Street, and on from there to the second.
  out: { route: [[-146, 35], [-138, 33.5], [-128, 26], [-119, 13], [-114, 3], [-101, -4.5], [-82.3, -7], [-70, -9.6], [-62, -11.4], [-52.5, -13.4]] },
  on: { route: [[-48, -14.4], [-29.6, -18.8], [-12.1, -23.2], [-1, -26]] },
  one: hole(-52.5, -13.2, 1.8, 1.5, 1.25), two: hole(5.4, -26.8, 1.8, 1.9, 2.6), three: hole(-112, -171, -1.6, 1.8, 2.5),
  walt: { x: 7.6, z: -23.9, face: 3.9 },
  tothree: { route: [[-61, -169.4], [-80, -170], [-96, -170.5], [-112, -171], [-126, -171.2], [-136, -170.8], [-141, -166.5], [-143, -158], [-144.7, -151], [-146.6, -141]] },
  dee: { x: -148.8, z: -135.5, face: 2.9 },
  // All the way down: the holes on it, each with how the world is past it. The last is Walt's.
  down: { route: [...HILL.slice(0, 13), [-109, -224], ...HILL.slice(13, 15), [-128, -192.3], [-130.1, -186], [-131.6, -181], [-133.2, -177], [-136, -172.8], [-140.8, -166.6], ...HILL.slice(17, 37)] },   // a little wide of the gondola's walls
  holes: [hole(-135.7, -271.5, -1.46, 1.8, 2.2), hole(-137, -236.1, 1.6, 1.8, 2.2), hole(-147.3, -137.5, -0.18, 1.9, 2.6), hole(-149.8, -84, 0.03, 1.9, 2.6)],
  spare: hole(-91, -5.3, 1.72, 1.9, 2.8),   // only there for somebody who missed one, so that the street is always reached from the far side
} };
