// The shooting stands of the story's islands, set up like somebody had fun doing it (Finn, 2026-12-28: "details and hobbies and all that ... there are so many hobbies and that could add real richness to
// the game"). Each was a mat and three posts in one of three layouts, the same all over. A stand stays where it is and keeps its part; what you shoot at there is now a scene of its own: an old truck with
// cans along it, pans hung from a beam, a fence running off up the hill, boats up on blocks. Five targets, near to far and low to high, and two stones over. No drawing here: shotMesh.js draws it.
// A scene: pieces [k, out, across, turn, ...] stood on the ground in front of the mat (m; across is to your left hand's... the side `right` below gives; turn, radians, 0 = facing you),
// and targets [kind, piece, u, v, h]: on piece n, u along it, v toward the back, h over its foot. A plate's h is where it hangs or stands from.
import { MAP_ID } from './maps.js';

export const PIECE = {                                                      // [half width, half depth, how high a stone clears it]
  truck: [2.3, 0.85, 1.0], beam: [1.75, 0.08, 0], stump: [0.32, 0.32, 0], boat: [0.7, 1.9, 1.05], wall: [2.4, 0.3, 0.75], barrel: [0.33, 0.33, 0.85], bale: [0.62, 0.6, 1.15], post: [0.07, 0.07, 0], tower: [0.6, 0.6, 0],
};
const SCENES = {
  truck: { title: 'The Old Truck', pieces: [['truck', 15, 0.3, 0.25], ['barrel', 10.5, -3.2, 0], ['beam', 24, 2.2, 0]],
    targets: [['can', 1, 0, 0, 0.9], ['can', 0, 1.6, 0, 1.12], ['tin', 0, 0.35, 0, 1.76], ['can', 0, -1.7, -0.7, 1.2], ['plate', 2, 0, 0, 1.25]] },
  kitchen: { title: 'The Kitchen', pieces: [['beam', 11, -1.6, 0.12], ['beam', 18, 2, -0.12], ['barrel', 14, 3.8, 0]],
    targets: [['plate', 0, -0.75, 0, 1.3], ['plate', 0, 0.75, 0, 1.0], ['tin', 2, 0, 0, 0.9], ['plate', 1, -0.75, 0, 1.35], ['plate', 1, 0.75, 0, 1.05]] },
  fence: { title: 'The Long Fence', pieces: [['post', 9, -3, 0, 1.1], ['post', 12, -1.8, 0, 1.1], ['post', 15, -0.6, 0, 1.1], ['post', 18.5, 0.8, 0, 1.1], ['post', 22, 2.2, 0, 1.1]], rails: [0, 1, 2, 3, 4],
    targets: [['can', 0, 0, 0, 1.1], ['can', 1, 0, 0, 1.1], ['can', 2, 0, 0, 1.1], ['tin', 3, 0, 0, 1.1], ['tin', 4, 0, 0, 1.1]] },
  stumps: { title: 'Stump Stairs', pieces: [['stump', 9, 1.8, 0, 0.55], ['stump', 11.5, -1, 0, 0.9], ['stump', 14, 1.4, 0, 1.3], ['stump', 17, -1.4, 0, 1.75], ['stump', 21, 0.6, 0, 2.3]],
    targets: [['can', 0, 0, 0, 0.55], ['can', 1, 0, 0, 0.9], ['tin', 2, 0, 0, 1.3], ['tin', 3, 0, 0, 1.75], ['plate', 4, 0, 0, 2.3]] },
  boats: { title: 'Dry Dock', pieces: [['boat', 12, -2, 1.2], ['boat', 18, 1.8, 1.9], ['barrel', 9.5, 2, 0], ['beam', 24, -1.6, 0]],
    targets: [['can', 2, 0, 0, 0.9], ['can', 0, 0, -0.9, 1.17], ['can', 0, 0, 0.9, 1.17], ['tin', 1, 0, 0, 1.2], ['plate', 3, 0, 0, 1.25]] },
  wall: { title: 'The Last Wall', pieces: [['wall', 13, -0.6, 0.15], ['stump', 19, 2.6, 0, 1.5], ['beam', 24, -1.4, 0]],
    targets: [['can', 0, 2, 0, 0.78], ['can', 0, 0.8, 0, 1.08], ['tin', 0, -1.7, 0, 1.68], ['tin', 1, 0, 0, 1.5], ['plate', 2, 0, 0, 1.3]] },
  bales: { title: 'Harvest Home', pieces: [['bale', 10, -2.6, 0, 1], ['bale', 14, 1.6, 0, 1], ['bale', 14, 2.86, 0, 2], ['tower', 19, -1.4, 0], ['beam', 25, 1.8, 0]],
    targets: [['can', 0, 0, 0, 1.24], ['can', 1, 0, 0, 1.24], ['tin', 2, 0, 0, 2.3], ['tin', 3, 0, 0, 2.9], ['plate', 4, 0, 0, 1.25]] },
  washday: { title: 'Wash Day', pieces: [['beam', 10, 1.4, -0.1, 'line'], ['beam', 16, -2.7, 0.1, 'line'], ['barrel', 21, 1.8, 0]],
    targets: [['tin', 0, -0.75, 0, 1.15], ['tin', 0, 0.7, 0, 1.4], ['tin', 1, -0.75, 0, 1.4], ['tin', 1, 0.75, 0, 1.1], ['plate', 2, 0, 0, 0.9]] },
  churns: { title: 'Ten Barrels', pieces: [['barrel', 13, -1.4, 0], ['barrel', 13, -0.7, 0], ['barrel', 13, 0, 0], ['barrel', 13, 0.7, 0], ['barrel', 13, -1.05, 0, 0.88], ['barrel', 13, -0.35, 0, 0.88], ['barrel', 13, 0.35, 0, 0.88], ['barrel', 9.5, 3, 0], ['barrel', 18, -3.4, 0], ['barrel', 22, 2.6, 0]],
    targets: [['can', 7, 0, 0, 0.9], ['can', 3, 0.15, 0, 0.9], ['tin', 5, 0, 0, 1.78], ['tin', 8, 0, 0, 0.9], ['plate', 9, 0, 0, 0.9]] },
};
// Which scene, in the order the stands were found (venues.js WILD_RANGES). [scene, x, z, facing]: moved or turned, for it pointed at a trail, stood in a wall or a fence (Dry Dock on High Flange, Wash Day on Homespoke),
// or on Wrenchberg shot straight over a campfire with people round it.
const AT = {
  tutorial: ['fence', 'washday', 'boats'], wheelhouse: ['truck', ['fence', -240, 636, 5.5], ['churns', 279, -257, 1.05], 'wall'], highflange: [['boats', -71, 363, 4.97], 'stumps', 'wall', 'kitchen'],
  bridges: ['kitchen', 'fence', 'bales', 'truck', ['stumps', -230, 859, 1.6]], fourwinds: [['churns', 825, 851, 0.52], ['washday', 855, 228, 2.09], ['kitchen', 513, -978, 4.45], ['fence', 1311, 244, 1.57], 'stumps'], homespoke: ['stumps', ['washday', 18, 382, 6.02], 'churns', 'truck'],
};
export const SHOTS = { stands: [], range: null };

// Called once, after everything that is laid (main.js, check.mjs); no dice. told: a told story keeps the plain posts.
export function layShots(world, venues, told = false) {
  const plan = AT[MAP_ID]; if (!plan || told || SHOTS.stands.length) return SHOTS;
  const bare = (x, z) => world.height(x, z, false), was = world.feetAt(null);
  venues.WILD_RANGES.forEach((r, n) => {
    const [k0, nx, nz, face] = [plan[n]].flat(), S = SCENES[k0]; if (!S) return;
    if (nx !== undefined) {
      const [ox, oz] = r.mat; world.dropFloors(f => f.k === 'mat' && f.x === ox && f.z === oz);
      const by = world.nearestPath(nx, nz)[1]?.name;
      Object.assign(r, { mat: [nx, nz], facing: face, name: by ? `Shooting stand off ${by}` : r.name });
      world.setFloors([{ k: 'mat', x: nx, z: nz, s: Math.sin(face), c: Math.cos(face), hw: 0.8, hd: 1.1, y: bare(nx, nz) + 0.055, fall: 0 }]);
    }
    const s = Math.sin(r.facing), c = Math.cos(r.facing), [mx, mz] = r.mat, lanes = [];
    const pieces = S.pieces.map(([k, out, across, turn, size]) => {
      const x = mx + s * out + c * across, z = mz + c * out - s * across, a = r.facing + turn, [hw, hd, low] = PIECE[k], su = Math.sin(a), cu = Math.cos(a), under = [-1, 0, 1].flatMap(u => [-1, 1].map(v => bare(x + cu * u * hw + su * v * hd, z - su * u * hw + cu * v * hd)));
      if (k === 'barrel' && size) return { k, x, z, a, y: Math.max(...under) + size, foot: size, up: true };
      lanes.push([x, z, x, z, Math.max(hw, hd) + 0.7]);
      if (low) world.addSolid(x, z, su, cu, hw, hd, low * (k === 'bale' ? size : 1)); else if (k === 'beam') for (const u of [-1.65, 1.65]) world.addSolid(x + cu * u, z - su * u, su, cu, 0.08, 0.08); else world.addSolid(x, z, su, cu, hw, hd, (k === 'tower' ? 2.8 : size) - 0.05);
      return { k, x, z, a, y: Math.max(...under), foot: Math.min(...under), size };
    });
    // The targets, from near to far; a plate or a tin on a beam hangs, all else stands on something.
    const T = S.targets.map(([kind, p, u, v, h]) => { const P = pieces[p], x = P.x + Math.cos(P.a) * u + Math.sin(P.a) * v, z = P.z - Math.sin(P.a) * u + Math.cos(P.a) * v, y = P.up ? P.y - 0.88 + h : P.y + h; return { kind, x, z, y, hung: P.k === 'beam' ? P : null, d: Math.hypot(x - mx, z - mz) }; }).sort((a, b) => a.d - b.d);
    for (const t of T) lanes.push([mx, mz, t.x + s, t.z + c, 0.9]);
    lanes.push([mx, mz, mx - s * 3.2 + c * 0.9, mz - c * 3.2 - s * 0.9, 1.4]);                                  // where you stand, and the camera behind you
    world.clearLanes(lanes);
    Object.assign(r, { title: S.title, name: `${S.title}, ${r.name[0].toLowerCase()}${r.name.slice(1)}`, scene: pieces, rails: S.rails, hung: T.filter(t => t.hung), kind: T.map(t => t.kind), post: T.map(t => t.y), cans: T.map(t => [t.x, t.y + venues.TARGETS[t.kind].up, t.z]), dist: T.map(t => Math.round(t.d)), stones: T.length + 2 });
    SHOTS.stands.push(r);
  });
  // The range near town: bales behind the targets for the earth bank, and the table and the sign.
  const G = venues.RANGE;
  if (G) {
    const s = Math.sin(G.facing), c = Math.cos(G.facing), out = Math.max(...G.dist) + 3;
    G.scene = [-3.1, -1.86, -0.62, 0.62, 1.86, 3.1].map((u, i) => { const x = G.mat[0] + s * out + c * u, z = G.mat[1] + c * out - s * u, y = bare(x, z); return { k: 'bale', x, z, a: G.facing, y, foot: y, size: i % 5 ? 2 : 1 }; });
    world.clearLanes(G.scene.map(p => [p.x, p.z, p.x, p.z, 1])); for (const p of G.scene) world.addSolid(p.x, p.z, s, c, 0.62, 0.6, 1.15 * p.size);
    Object.assign(G, { title: 'The Range', posts: true, hung: [] }); SHOTS.range = G;
  }
  world.feetAt(was);
  return SHOTS;
}
