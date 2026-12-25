// Who is behind a window lit by the game: somebody on their own, a controller in their hands, in front of a screen with the game on it. Finn, 2026-12-25, of trash
// night: "the colors on the windows are not like exactly indicative of other people playing the game ... if that's what's supposed to be signified." It is.
//
//   const W = atPlay(D, theirs, { sunset, night, rain }, { near: { x, z } });   theirs: theirLight's (theirlight.js); three pictures of the game (D.picture)
//   W.at(house number, window id)   { p, n }: the middle of that window and the way it faces, for a camera
//
// Four rooms of real people, made once and drawn one a frame into one small picture, which every window along the street has a corner of: two draw calls out
// there for all of them. Which picture is on their screens follows theirLight's hour and sky, and the light on them is its color.
import * as THREE from 'three';
import { person, live } from '../peopleMesh.js';
import { controller, solid, B, C } from './props.js';
import { pin, BONE } from './statues.js';
import { HIS } from './home.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), CELL = [512, 368], ROOMS = 4;
const at = (kit, look) => ({ kit: { ...HIS.kit, head: 'none', socks: 'crew-white', shoes: 'chucks-black', ...kit }, look: { ...HIS.look, beard: 'none', ...look } });
const WHO = [at({ top: 'flannel-green', bottoms: 'jeans-rolled' }, { skin: 2, hair: 'bun', hairColor: 'brown', height: 170 }), at({ top: 'tee-cream', bottoms: 'jorts-knee' }, { skin: 5, hair: 'short', hairColor: 'black', height: 180 }),
  at({ top: 'flannel-red', bottoms: 'jeans-rolled', head: 'beanie' }, { skin: 1, hair: 'long', hairColor: 'auburn', height: 166 }), at({ top: 'tee-mustard', bottoms: 'jeans-rolled' }, { skin: 3, hair: 'short', hairColor: 'grey', beard: 'full', height: 176 })];

export function atPlay(D, theirs, shots, { near, reach = 120 } = {}) {
  const { S } = D, R = S.renderer, room = new THREE.Scene(), eye = new THREE.PerspectiveCamera(40, CELL[0] / CELL[1], 0.1, 20), glow = new THREE.PointLight(0xffffff, 5, 9, 1.4), all = new THREE.AmbientLight(0xffffff, 0.35);
  // The room: they sit side on to the window, and the screen is turned a little toward it.
  room.background = new THREE.Color(0x0c0b0d); eye.position.set(0.02, 1.42, 2.75); eye.lookAt(0.02, 0.98, 0); glow.position.set(0.5, 1.4, 0.4); room.add(glow, all);
  const tv = new THREE.Group(); tv.position.set(0.4, 1.22, -0.62); tv.rotation.y = -0.3; room.add(tv); tv.add(solid([[B(1.16, 0.69, 0.05), 0x141518, 0, 0, -0.03], [B(0.3, 0.1, 0.12), 0x141518, 0, -0.35, -0.04]]));
  room.add(solid([[B(1.5, 0.7, 0.42), 0x6a4a34, 0.5, 0.43, -0.72], [B(6, 3, 0.05), 0x8b8378, 0, 1.5, -1.25], [B(6, 0.05, 4), 0x5a4030, 0, 0, 0],
    // What there is to either side, for the wide windows: a bookcase, and a picture and a plant.
    [B(0.8, 1.9, 0.3), 0x5a3f2c, 1.72, 0.95, -1.05], ...[0.45, 0.95, 1.45].flatMap((y, j) => [0, 1, 2, 3, 4].map(i => [B(0.07, 0.24 + 0.05 * ((i * 7 + j) % 3), 0.18), [0xa8543a, 0x3f6a7a, 0xd9b25a, 0x5d7a4c, 0xe6dcc6][(i + j * 2) % 5], 1.45 + i * 0.12, y + 0.14, -0.86])),
    [B(0.5, 0.62, 0.03), 0xe6dcc6, -1.35, 1.62, -1.2], [B(0.38, 0.5, 0.035), 0x5d8a9c, -1.35, 1.62, -1.195], [C(0.16, 0.12, 0.3, 10), 0xb8653f, -1.65, 0.15, -0.6], [new THREE.IcosahedronGeometry(0.34, 1).scale(1, 1.5, 1), 0x4f7a45, -1.65, 0.78, -0.6]]));
  const maps = Object.fromEntries(Object.entries(shots).map(([k, img]) => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return [k, t]; })), face = new THREE.PlaneGeometry(1.1, 0.62);
  const now = new THREE.MeshBasicMaterial({ map: maps.sunset }), next = new THREE.MeshBasicMaterial({ map: maps.sunset, transparent: true, opacity: 0 }), over = new THREE.Mesh(face, next); over.position.z = 0.004; tv.add(new THREE.Mesh(face, now), over);
  const folk = WHO.map((who, i) => {
    const g = new THREE.Group(), body = person(who), F = { g: body, want: { x: -0.52, y: 0, z: 0.12, face: 1.75 - i * 0.12, rest: 0, sit: 1, seat: 0.4, feet: [0, 0.5], hands: [[-0.07, 0.84, 0.36], [0.07, 0.84, 0.36]], look: [0.5, 1.2, -0.5] } };
    F.step = dt => live(body, dt, F.want); g.add(body, solid([[B(0.62, 0.38, 0.72), [0x5c6f7a, 0x7d5b45, 0x5a6a4a, 0x6b5470][i], -0.58, 0.2, 0.12], [B(0.2, 0.86, 0.72), [0x5c6f7a, 0x7d5b45, 0x5a6a4a, 0x6b5470][i], -0.92, 0.43, 0.12]])); room.add(g);
    for (let t = 0; t < 2; t += 0.05) F.step(0.05);
    const pad = controller(); pin(F, BONE.handR, pad, [-0.06, -0.02, 0.07], [0.5, 0, 0], 1.5); F.t = i * 1.7; return F;
  });
  // One picture with the four of them in it, side by side.
  const sheet = new THREE.WebGLRenderTarget(CELL[0] * ROOMS, CELL[1], { type: THREE.HalfFloatType, samples: 4 }), clear = new THREE.Color();
  const draw = i => {
    const to = R.getRenderTarget(), auto = R.autoClear, shade = R.shadowMap.needsUpdate, alpha = R.getClearAlpha(); R.getClearColor(clear);
    folk.forEach((F, k) => { F.g.parent.visible = k === i; }); sheet.viewport.set(CELL[0] * i, 0, ...CELL); sheet.scissor.copy(sheet.viewport); sheet.scissorTest = true;
    R.setRenderTarget(sheet); R.autoClear = true; R.render(room, eye); R.setRenderTarget(to); R.autoClear = auto; R.setClearColor(clear, alpha); R.shadowMap.needsUpdate = shade;
  };
  // The windows: a pane just in front of each lit one, big enough to see in at, with one of the four in it, now and then the other way round.
  const P = [], U = [], v = V(0, 0, 0), spots = new Map(); let n = 0;
  for (const h of window.ownTown?.houses.values() ?? []) {
    const o = h.g.position; if (!h.windows?.length || Math.hypot(o.x - near.x, o.z - near.z) > reach || h === window.ownTown.at(D.P.home.x, D.P.home.z, 14)) continue;
    h.g.updateMatrixWorld(true);
    for (const w of h.windows) {
      if (w.w < 0.6 || w.h < 0.75 || /door|hall|stairs/.test(w.id ?? '')) continue;
      // Two sashes side by side go by one name, and are one window to look in at.
      const parts = (w.src ?? []).filter(q => q.at && q.dir).map(q => q.at.clone().addScaledVector(q.dir, -0.25)), mid = parts.length ? parts.reduce((m, q) => m.add(q), V(0, 0, 0)).divideScalar(parts.length) : V(w.x, w.y, w.z), wide = w.w + Math.max(0, ...parts.map(q => 2 * Math.hypot(q.x - mid.x, q.z - mid.z)));
      const s = Math.sin(w.face ?? 0), c = Math.cos(w.face ?? 0), on = (a, b, z = 0.03) => h.g.localToWorld(v.set(mid.x + c * a + s * z, mid.y + b, mid.z - s * a + c * z)).clone(), i = (n * 7 + h.n) % ROOMS, turn = n++ % 3 === 1;
      const W = wide / 2 - 0.03, H = w.h / 2 - 0.03, A = Math.min(1, (wide / w.h) / (CELL[0] / CELL[1])), T = Math.min(1, (CELL[0] / CELL[1]) / (wide / w.h)), u = f => (i + 0.5 + (turn ? -f : f) * 0.5 * A) / ROOMS, t = f => 0.5 + f * 0.5 * T;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(...on(a * W, b * H).toArray()); U.push(u(a), t(b)); }
      spots.set(`${h.n} ${w.id}`, { p: on(0, 0), n: on(0, 0, 1.03).sub(on(0, 0)), i, turn });
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  const panes = S.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: sheet.texture }))); panes.frustumCulled = false;
  let turn = 0, is = 'sunset', k = 1;
  const step = dt => {
    const want = theirs.sky === 'rain' ? 'rain' : theirs.hour > 19.1 ? 'night' : 'sunset'; if (want !== is && k >= 1) { is = want; next.map = maps[is]; k = 0; }
    if (k < 1) { k = Math.min(1, k + dt / 0.9); next.opacity = k; if (k >= 1) { now.map = maps[is]; next.opacity = 0; } }
    const f = theirs.was ? 2.2 : 1; now.color.setScalar(f); next.color.setScalar(f); glow.color.copy(theirs.color); glow.intensity = theirs.was ? 14 : 5; all.color.copy(theirs.color);
    // A thumb, a lean into the corner: never still for long.
    for (const F of folk) { F.t += dt; const j = 0.012 * Math.sin(F.t * 7.3) * (Math.sin(F.t * 0.9) > 0 ? 1 : 0.2), l = 0.05 * Math.sin(F.t * 0.8) * Math.max(0, Math.sin(F.t * 0.31)); F.want.hands = [[-0.07 + l, 0.84 + j, 0.36], [0.07 + l, 0.84 - j, 0.36]]; F.step(dt); }
    if (theirs.was) for (let i = 0; i < ROOMS; i++) draw(i); else draw(turn++ % ROOMS);
  };
  for (let i = 0; i < ROOMS; i++) draw(i);
  S.par((function* () { for (;;) step(yield); })());
  S.later(() => { sheet.dispose(); geo.dispose(); for (const t of Object.values(maps)) t.dispose(); });
  return { at: (h, id) => spots.get(`${h} ${id}`), spots, room, eye };
}
