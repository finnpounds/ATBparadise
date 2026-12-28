// A town's street as drawn: shop fronts, windows, awnings and painted names on the buildings that ask for them, and lamps with lights
// strung over the road (Wrenchberg; Finn, 2026-12-22: "an absolute bike utopia. Like a little downtown city").
// Looks only: the walls themselves are main.js's, and nothing here is solid.
//
// A building's `front` is { sign?, awning? (a colour), house? (a door and windows, no shop window), clock? (faces up its walls) }.
// In a bigger town (towns.js, cityMesh.js) it may also be a `kind` of its own (hall, church, tower, cinema, kiosk, flats), or a `brick` block of
// shops, or one of the country towns' own looks (chalet, machiya, adobe, shingle, cay: countryMesh.js): `trim`, `blade` (a board hung out over the pavement, in `color`) and `top` (what is on its flat roof).
// `places.lamps` is a list of [x, z, x2, z2]: two lamps facing each other over a road, with bulbs hung between them.
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import { works } from './machines.js';
import { KINDS, brick, onRoof, rows } from './cityMesh.js';
import { COUNTRY } from './countryMesh.js';
import { townSpill, lampSpill } from './windowlight.js';
import { roomsFor, hash } from './hygge.js';

const OWN = { 'Drop Bar Brewing': 'brewery', 'Wrenchberg Ironworks': 'ironworks', 'High Gear Farm': 'weed-farm' };
const FRAME = 0xf0ebdf, CREAM = 0xf3ead6, WOOD = 0x6b4a32, IRON = 0x2e3a3a, GLASS = 0x5f7f90, FLOWERS = [0xd9604c, 0xe8b64a, 0xf2efe6, 0xb36aa8];
const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });

export function buildTown({ BUILDINGS, STORE, POST, LAMPS, height, facing, whole = () => false }) {
  const things = new THREE.Group(), town = new THREE.Group(), out = new THREE.Group(), signs = [], own = [], hands = [];   // own: the lit windows of what can be stopped (machines.js), dark while it is
  let lit = town, now = null;
  const panes = new Map();                                  // building: its lit panes, for the light they lay on the street (windowlight.js)
  const rooms = new Map(), glints = [];                     // each pane's own room, and the small lights by the doors and over the road (hygge.js)
  const box = (to, w, h, d, color, x, y, z) => {
    let room = null;
    if (to === lit && now && h > 0.45 && Math.min(w, d) <= 0.12 && Math.max(w, d) > 0.4) {      // a pane: thin one way, which is the way it looks
      const q = panes.get(now) ?? panes.set(now, { list: [], group: lit }).get(now);
      q.list.push({ x, y, z, w: Math.max(w, d), h, face: w < d ? (x > now.x ? Math.PI / 2 : -Math.PI / 2) : z > now.z ? 0 : Math.PI });
      const up = y - h / 2 - height(now.x, now.z) > 2.1, own = hash(x + y * 3.1, z);           // upstairs, somebody is out or asleep
      room = { w: Math.max(w, d), h, side: w < d ? 1 : 0, seed: up && hash(z, x + y) < 0.4 ? 255 : Math.floor(own * 250) };
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color));
    m.position.set(x, y, z);
    to.add(m); if (room) rooms.set(m, room);
    return m;
  };
  // The walls that aren't the front: a window or two a floor, but none where the house next door is hard up against it.
  const sides = (b, y, face, floors, trim = FRAME) => {
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (nx === face[0] && nz === face[1]) continue;
      const half = (nx ? b.w : b.d) / 2, len = nx ? b.d : b.w, ox = b.x + nx * (half + 1.6), oz = b.z + nz * (half + 1.6);
      if (BUILDINGS.some(q => q !== b && Math.abs(q.x - ox) < q.w / 2 && Math.abs(q.z - oz) < q.d / 2)) continue;
      for (const up of floors) for (const u of len > 6 ? [-len * 0.26, len * 0.26] : [0]) {
        const side = (to, v, w, h, color) => box(to, nx ? 0.1 : w, h, nx ? w : 0.1, color, b.x + (nx ? nx * (half + v) : u), y + up, b.z + (nz ? nz * (half + v) : u));
        side(things, 0.02, 1.14, 1.34, trim); side(lit, 0.05, 0.9, 1.1, GLASS); side(things, 0.08, 0.07, 1.1, trim);
      }
    }
  };
  for (const q of [STORE, POST]) if (q && !q.box.own && !whole(q.box)) { now = q.box; sides(q.box, height(q.x, q.z), q.face, [1.6]); }
  BUILDINGS.forEach((b, n) => {
    if (!b.front || whole(b)) return;                       // (whole: dressed.js has drawn it, front and all)
    const id = OWN[b.front.sign] ?? (b.front.clock ? 'town-clock' : null);
    lit = town; now = b;
    if (id) { lit = new THREE.Group(); own.push([id, lit]); }
    // The front is the side toward the nearest path, as a porch's is (main.js). u runs along it, v out from the wall.
    const f = b.front, y = height(b.x, b.z), [alongX, s] = facing(b), W = alongX ? b.w : b.d, deep = (alongX ? b.d : b.w) / 2;
    const where = (u, v) => [b.x + (alongX ? u : s * (deep + v)), b.z + (alongX ? s * (deep + v) : u)];
    const at = (to, u, v, up, w, h, d, color) => { const [x, z] = where(u, v); return box(to, alongX ? w : d, h, alongX ? d : w, color, x, y + up, z); };
    const pane = (u, up, w, h) => {
      at(things, u, 0.02, up, w + 0.24, h + 0.24, 0.1, FRAME);
      at(lit, u, 0.05, up, w, h, 0.1, GLASS);
      at(things, u, 0.08, up, 0.07, h, 0.1, FRAME);
    };
    const door = (u, color) => { at(things, u, 0.03, 1.12, 1.24, 2.24, 0.12, FRAME); at(things, u, 0.07, 1.06, 1, 2.1, 0.12, color); at(lit, u, 0.1, 1.55, 0.6, 0.8, 0.1, GLASS); if (!id && !u) flames(); };
    // Outside a place you would sit down in, a candle in a tin on the ground by the door; by a house's door, a lantern on the wall. Nowhere else.
    const flames = () => { if (!f.house && !/caf|coffee|tea|bread|bak|pizza|brew|\bbar\b|tavern|pub\b|diner|book|inn\b|kitchen|noodle|soup|jockey|bottom|repack/i.test(f.sign ?? '')) return; const foot = b.porch ? 0.28 : 0.04; for (const e of [f.house ? 0.95 : 1.02]) { const v = f.house ? 0.2 : 0.42, up = f.house ? foot + 1.75 : foot + 0.09, [x, z] = where(e, v);
      if (f.house) { at(things, e, 0.12, up + 0.16, 0.05, 0.05, 0.2, IRON); at(things, e, v, up + 0.13, 0.2, 0.05, 0.2, IRON); at(things, e, v, up - 0.13, 0.18, 0.03, 0.18, IRON); at(lit, e, v, up, 0.12, 0.22, 0.12, 0xffb050); }
      else { at(things, e, v, up, 0.2, 0.18, 0.2, 0x4a4540); at(lit, e, v, up + 0.13, 0.06, 0.13, 0.06, 0xffb050); }
      glints.push({ x, y: y + up + (f.house ? 0 : 0.14), z, r: f.house ? 0.9 : 0.75, ground: y + foot, pool: f.house ? 2.4 : 1.7 }); } };
    // A name painted on a board: `side` for one hung out from the wall, read from up or down the street.
    const sign = (text, u, v, up, w, h, o = {}) => signs.push({ text, w, h, at: where(u, v), y: y + up, bg: o.bg, fg: o.fg, turn: o.side ? (alongX ? o.side * Math.PI / 2 : o.side > 0 ? 0 : Math.PI) : alongX ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2 });
    const tri = (u, v, up, w, h, d, color) => {                                             // a pediment
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), flat(color)), [x, z] = where(u, v);
      m.position.set(x, y + up, z); m.rotation.y = alongX ? 0 : Math.PI / 2; things.add(m);
    };
    const tilt = (m, a) => { m.rotation[alongX ? 'x' : 'z'] = (alongX ? 1 : -1) * s * a; return m; };       // falling away from the wall
    const ctx = { b, f, n, y, W, alongX, at, pane, door, sign, tri, tilt, box, things, lit };
    const country = COUNTRY[f.kind];
    if (country) { country.draw(ctx); box(things, b.w + 0.14, 1.7, b.d + 0.14, country.foot, b.x, y - 0.75, b.z); sides(b, y, alongX ? [0, s] : [s, 0], country.floors(b), country.trim); return; }
    if (f.top) onRoof(b, y, f.top, box, things);
    if (f.kind) {
      KINDS[f.kind](ctx);
      if (f.kind === 'flats') sides(b, y, alongX ? [0, s] : [s, 0], [1.7, 4.75, 7.8]);
      if (f.kind === 'hall') sides(b, y, alongX ? [0, s] : [s, 0], [2.6, 6.4]);
      if (!f.clock) return;
    }
    const upper = b.h > 5.2;
    if (f.kind) ;
    else if (f.house) {
      door(0, [0x3f6f74, 0x9a4436, 0x3d5a3c, 0xc99a3a][n % 4]);
      for (const u of [-W * 0.3, W * 0.3]) { pane(u, 1.6, 1.3, 1.3); at(things, u, 0.22, 0.82, 1.6, 0.24, 0.32, WOOD); at(things, u, 0.22, 1, 1.5, 0.18, 0.28, FLOWERS[(n + (u > 0)) % 4]); }
    } else {
      // A shop: a big window either side of the door, a panel under each, and the name over them.
      const w = W / 2 - 1.7;
      door(0, [0x2f5d62, 0x8c3b2e, 0x35543a, 0x3a4668][n % 4]);
      for (const u of [-1, 1]) { pane(u * (w / 2 + 0.95), 1.55, w, 1.7); at(things, u * (w / 2 + 0.95), 0.04, 0.34, w + 0.24, 0.66, 0.12, WOOD); }
      if (f.awning != null) for (let k = 0, m = 10; k < m; k++) {        // stripes, falling away from the wall
        tilt(at(things, -W / 2 + 0.7 + (W - 1.4) * (k + 0.5) / m, 0.8, 2.72, (W - 1.4) / m, 0.07, 1.7, k % 2 ? CREAM : f.awning), 0.3);
      }
      if (f.sign) { at(things, 0, 0.05, 3.5, W - 1.2, 0.78, 0.14, f.brick && f.color ? f.color : IRON); sign(f.sign, 0, 0.14, 3.5, W - 1.4, 0.62, f.brick && f.color ? { bg: f.color } : {}); }
    }
    if (f.brick) { brick(ctx); sides(b, y, alongX ? [0, s] : [s, 0], [1.7, ...rows(b)]); return; }
    if (f.house && b.porch && !upper) for (const u of [-W * 0.22, W * 0.22]) pane(u, b.h - 0.68, 0.9, 0.62);     // small ones up under the eaves, over the porch roof
    if (upper && !f.kind) for (const u of [-W * 0.3, 0, W * 0.3]) {
      const up = b.h - 1.1;
      if (up - 0.7 < 4) { if (f.house) pane(u, up, 1, 1.1); continue; }
      pane(u, up, 1, 1.2);
      if (u) { at(things, u, 0.2, up - 0.78, 1.2, 0.2, 0.28, WOOD); at(things, u, 0.2, up - 0.62, 1.1, 0.16, 0.24, FLOWERS[(n + 1) % 4]); }
    }
    if (!f.clock) sides(b, y, alongX ? [0, s] : [s, 0], upper ? [1.7, b.h - 1.1] : [1.7]);
    if (f.clock) for (const [ox, oz, turn] of [[b.w / 2 + 0.06, 0, Math.PI / 2], [-b.w / 2 - 0.06, 0, Math.PI / 2], [0, b.d / 2 + 0.06, 0], [0, -b.d / 2 - 0.06, 0]]) {
      const face = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 20).rotateX(Math.PI / 2), flat(0xf7efd8));
      face.position.set(b.x + ox, y + b.h - 2.2, b.z + oz); face.rotation.y = turn; lit.add(face);
      for (const [len, wide, slow] of [[0.8, 0.14, 12], [1.2, 0.1, 1]]) {      // the hour hand and the minute hand, each turned about the middle of the face
        const pin = new THREE.Group(), h = box(pin, wide, len, 0.05, IRON, 0, len / 2 - 0.1, 0);
        pin.position.set(b.x + ox * (1 + 0.1 / Math.abs(ox || oz)), y + b.h - 2.2, b.z + oz * (1 + 0.1 / Math.abs(ox || oz)));
        pin.rotation.y = ox ? Math.sign(ox) * Math.PI / 2 : oz < 0 ? Math.PI : 0;
        h.castShadow = false; out.add(pin); hands.push([pin, slow]);
      }
    }
  });
  lit = town; now = null;
  for (const [x1, z1, x2, z2, paper] of LAMPS) {
    const y1 = height(x1, z1), y2 = height(x2, z2), TALL = paper ? 3.9 : 4.6;
    if (paper) for (const [x, z, y] of [[x1, z1, y1], [x2, z2, y2]]) { box(things, 0.16, TALL + 0.3, 0.16, WOOD, x, y + TALL / 2, z); box(things, 0.5, 0.3, 0.5, 0x8d8a80, x, y + 0.1, z); }
    else for (const [x, z, y] of [[x1, z1, y1], [x2, z2, y2]]) {
      box(things, 0.34, 0.5, 0.34, IRON, x, y + 0.2, z);
      box(things, 0.12, TALL, 0.12, IRON, x, y + TALL / 2, z);
      box(things, 0.5, 0.1, 0.5, IRON, x, y + TALL - 0.42, z);
      box(lit, 0.34, 0.42, 0.34, 0xffc070, x, y + TALL - 0.16, z); glints.push({ x, y: y + TALL - 0.16, z, r: 1.7, k: 0.8 });
      box(things, 0.52, 0.12, 0.52, IRON, x, y + TALL + 0.1, z);
    }
    const len = Math.hypot(x2 - x1, z2 - z1), N = Math.max(4, Math.round(len / (paper ? 1.5 : 1.35))), pt = t => new THREE.Vector3(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + TALL + 0.1 - (paper ? 2 : 3.2) * t * (1 - t), z1 + (z2 - z1) * t);
    for (let k = 0; k < N; k++) {
      const a = pt(k / N), b = pt((k + 1) / N), wire = box(things, 0.025, 0.025, a.distanceTo(b), IRON, ...a.clone().lerp(b, 0.5).toArray());
      wire.lookAt(b);
      if (k && paper) { box(lit, 0.34, 0.42, 0.34, k % 2 ? 0xd2402e : 0xf4e6c4, a.x, a.y - 0.3, a.z); glints.push({ x: a.x, y: a.y - 0.3, z: a.z, r: 0.9, k: 0.6 }); for (const e of [-0.24, 0.24]) box(things, 0.22, 0.06, 0.22, IRON, a.x, a.y - 0.3 + e, a.z); }
      else if (k) { box(lit, 0.09, 0.13, 0.09, 0xffb860, a.x, a.y - 0.09, a.z); glints.push({ x: a.x, y: a.y - 0.09, z: a.z, r: 0.42, k: 0.8 }); }
    }
  }
  const bake = g => { const furnish = roomsFor(g, rooms); bakeFlat(g); furnish(); };
  bakeFlat(things); bake(town); for (const [, g] of own) bake(g);
  // The names, painted on one sheet.
  if (signs.length) {
    const ROW = 64, c = document.createElement('canvas'), n = signs.length;
    c.width = 1024; c.height = Math.ceil(n / 2) * ROW;
    const g = c.getContext('2d'), pos = [], uv = [];
    g.fillStyle = '#2e3a3a'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#f6e7c2'; g.textAlign = 'center'; g.textBaseline = 'middle';
    signs.forEach((q, k) => {
      const cx = (k % 2) * 512, cy = (k >> 1) * ROW;
      if (q.bg != null) { g.fillStyle = `#${q.bg.toString(16).padStart(6, '0')}`; g.fillRect(cx, cy, 512, ROW); }
      g.fillStyle = q.fg ?? '#f6e7c2';
      g.font = '600 42px Georgia, serif';
      // Drawn at the shape of the board it goes on, squeezed or stretched into its strip of the sheet.
      const tall = q.h ?? 0.62, wide = q.h && q.bg != null ? q.w : Math.min(q.w, 8 * tall), sq = 8 * tall / wide;
      g.save(); g.translate(cx + 256, cy + ROW / 2 + 2); g.scale(sq, 1); g.fillText(q.text, 0, 0, 490 / sq); g.restore();
      const co = Math.cos(q.turn), si = Math.sin(q.turn), w = wide / 2, h = tall / 2;
      const P = (u, v) => [q.at[0] + co * u, q.y + v, q.at[1] - si * u], [a, b, d, e] = [P(-w, -h), P(w, -h), P(w, h), P(-w, h)];
      const u0 = (cx + 2) / 1024, u1 = (cx + 510) / 1024, v0 = 1 - (cy + ROW - 2) / c.height, v1 = 1 - (cy + 2) / c.height;   // a little in, or the next one's colour shows along the edge
      pos.push(...a, ...b, ...d, ...a, ...d, ...e);
      uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    });
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), map = new THREE.CanvasTexture(c);
    geo.computeVertexNormals();
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    out.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map })));
  }
  out.add(things, town, ...own.map(([, g]) => g));
  things.traverse(o => { o.receiveShadow = true; });
  const glows = [[null, town], ...own].map(([id, g]) => [id, g.children[0]]).filter(([, m]) => m);
  for (const [, m] of glows) { m.material.emissive.set(0xffb55a); m.material.emissiveIntensity = 0; m.castShadow = false; }
  let told = null;
  // Windows, lamps and bulbs come on as it gets dark (night 0 to 1), but for those of a place that has stopped. The clock tells the
  // hour of the day; stopped, it says ten past ten, as every clock in a shop window.
  const spills = [...panes].map(([b, q]) => { const id = own.find(([, g]) => g === q.group)?.[0]; return townSpill(b, height(b.x, b.z), q.list, id ? () => works(id) : undefined); });
  spills.push(...lampSpill(LAMPS.flatMap(([a, b, c, d, paper]) => paper ? [] : [[a, b], [c, d]])));
  return { mesh: out, spills, glints, light(night, hour = 10.17) {
    const k = Math.min(1, Math.max(0, (night - 0.25) / 0.35)) * 0.85;
    for (const [id, m] of glows) m.material.emissiveIntensity = id && !works(id) ? 0 : k;
    const t = works('town-clock') ? Math.floor(hour * 60) : 610;
    if (t !== told) { told = t; for (const [pin, slow] of hands) pin.rotation.z = -(t / 60 / slow) * Math.PI * 2; }
  } };
}
