// Where Independent Study happens (meters; face is a heading, 0 along +z, away from a wall or a door). The Harvard Square island says where its own places
// are (MAP.places.study, made by its tool), so nothing here has to follow when a street moves. On Four Winds they stand in, for trying a scene before that island was up.
import { STUDY } from '../world.js';
import { MAP_ID } from '../maps.js';

const avenue = (x0, x1, z = 0, n = 12) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z]);
const STANDIN = {
  kiosk: { x: -32, z: 12, face: Math.PI }, chess: { x: -60, z: 9.4, face: 0 }, yard: { x: 63, z: -236, face: 0 }, statue: { x: 0, z: -40, face: 0 }, library: { x: 62, z: -8, face: 0 }, cellarwall: { x: 62, z: -8, face: 0 },
  dorm: { x: -20.5, z: -10.2, face: 0 }, registrar: { x: 40.5, z: 11.4, face: Math.PI }, lawn: { x: 143.6, z: 339.7, face: 0 }, footbridge: { x: 138, z: 382, face: 0 }, halldoor: { x: -18, z: -62, face: 0 }, woods: { x: -190, z: 140, face: 0.6 }, roadend: { x: -731, z: 1056, face: 1.2 },
  cross: { route: avenue(60, -150) }, home: { route: avenue(200, 4) }, fetch: { route: avenue(-10, 240, 0, 14) }, river: { route: avenue(-240, 235, 0, 26) }, rowing: { route: avenue(-240, 235, 16, 26) },
  hallstreet: { route: [[2, -4], [0, -14], [0, -60], [0, -94], [0, -128], [0, -160], [0, -196], [4.9, -203.4], [19.8, -213.6], [39.6, -227.1], [57, -239]] },
  track: { route: [...avenue(-200, -10), [0, -12], [0, -60], [0, -94]] }, rush: { route: avenue(240, 45, 0, 14) }, longway: { route: avenue(-240, 235, 0, 26) },
};
export const STUDY_PLACES = { [MAP_ID]: { ...STANDIN, ...STUDY } };
for (const p of Object.values(STUDY_PLACES)) p.gate = p.kiosk;
