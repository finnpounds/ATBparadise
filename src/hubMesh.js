// How the hangouts look (hangouts.js has the rules): the bar's sign, door, picnic tables, fire pit and string lights; the party's
// DJ table, coloured bulbs and sweeping beams; fire rings, log benches and lean-tos in the woods; and flames at every hub fire
// while someone is there. Static pieces are baked into one mesh a material for each place (partMesh.js bake), the bulbs are
// one InstancedMesh a string. Looks only: nothing here is solid. main.js calls frame() each frame.
import * as THREE from '../vendor/three.module.js';
import { bake } from './partMesh.js';
import { setFires } from './sky.js';

export function createHubLooks({ scene, world, HUBS, WOODS, ground, more = [] }) {     // more: fires of our own buildings (ownBuildings.js), { x, y, z, going() }
  const B = world.BAR, mats = new Map();
  const mat = hex => mats.get(hex) ?? mats.set(hex, new THREE.MeshLambertMaterial({ color: hex })).get(hex);
  const put = (g, geo, hex, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat(hex)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const box = (g, w, h, d, hex, x, y, z, ry = 0) => put(g, new THREE.BoxGeometry(w, h, d), hex, x, y, z, ry);
  const log = (g, len, r, x, y, z, ry, hex = 0x6b4a2f) => { const m = put(g, new THREE.CylinderGeometry(r, r * 1.05, len, 7).rotateZ(Math.PI / 2), hex, x, y, z, ry); return m; };
  const ring = (g, x, z, r = 0.6) => {
    const y = ground(x, z);
    put(g, new THREE.CircleGeometry(r - 0.1, 12).rotateX(-Math.PI / 2), 0x2b2622, x, y + 0.03, z).castShadow = false;
    for (let i = 0; i < 10; i++) put(g, new THREE.DodecahedronGeometry(0.12 + (i % 3) * 0.02, 0), [0x8a877f, 0x6f6c66, 0x9b978d][i % 3], x + Math.sin(i * 0.628) * r, y + 0.07, z + Math.cos(i * 0.628) * r, i);
    for (let i = 0; i < 3; i++) { const m = log(g, 0.6, 0.05, x + Math.sin(i * 2.1) * 0.1, y + 0.14, z + Math.cos(i * 2.1) * 0.1, i * 2.1, 0x3d2a1a); m.rotation.z = 0.45; }
  };
  const baked = g => { bake(g); scene.add(g); return g; };

  // Flames: three additive cones a fire, flickering; shown while the hub has people (or the party is on).
  const flameMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  const FLAME = [[0xff7a1c, 0.24, 0.8], [0xffa531, 0.17, 0.62], [0xffd36b, 0.1, 0.48]].map(([c, r, h]) => [new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0), flameMat(c)]);
  // The glow in the air round a fire: a soft additive sprite, cut off by whatever stands in front of it, so from the trail it is a
  // light between the trunks. And embers going up from the nearest one (one draw call).
  const halo = document.createElement('canvas'); halo.width = halo.height = 64;
  { const c = halo.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,190,110,.9)'); g.addColorStop(0.25, 'rgba(255,130,50,.38)'); g.addColorStop(0.6, 'rgba(255,90,25,.1)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const haloMap = new THREE.CanvasTexture(halo);
  const glow = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return s; };
  const ownGlow = glow(), sparkAt = new Float32Array(28 * 3);
  const sparks = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sparkAt, 3)), new THREE.PointsMaterial({ color: 0xffa04a, size: 0.045, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  sparks.frustumCulled = false; sparks.visible = false; scene.add(sparks);
  const flicker = (t, k) => 0.88 + 0.07 * Math.sin(t * 11 + k) + 0.05 * Math.sin(t * 23.7 + k * 2.1);
  // A glow at f ([x, y, z]), d metres off: a little bigger far off, or it would be a dot between the trees.
  const shine = (s, [x, y, z], d, k, dark) => {
    s.visible = dark > 0.08 && d < 260;
    if (!s.visible) return;
    s.position.set(x, y + 0.25, z);
    s.scale.setScalar((4.2 + d * 0.035) * (0.95 + 0.05 * k));
    s.material.opacity = Math.min(1, dark * 1.1) * k * (d < 12 ? 0.35 + 0.045 * d : 0.9) * Math.min(1, (260 - d) / 60);   // close by, thin: the flames are the thing
  };
  const fires = [];
  const flames = (x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const cones = FLAME.map(([geo, m], i) => { const c = new THREE.Mesh(geo, m); c.position.set(i ? Math.sin(i * 2.4) * 0.1 : 0, 0, i ? Math.cos(i * 2.4) * 0.1 : 0); g.add(c); return c; });
    g.visible = false; scene.add(g);
    return { x, z, y: y + 0.6, glow: glow(), g, cones, hubs: [] };
  };
  for (const h of HUBS) if (h.fire && !fires.some(f => f.x === h.fire[0] && f.z === h.fire[1])) {
    const [x, z] = h.fire;
    fires.push({ ...flames(x, ground(x, z) + 0.1, z), hubs: HUBS.filter(o => o.fire && o.fire[0] === x && o.fire[1] === z).map(o => o.id) });
  }
  for (const f of more) fires.push({ ...flames(f.x, f.y, f.z), going: f.going });

  // ---- The bar ----
  let bulbs = null, party = null, beams = [];
  if (B) {
    const g = new THREE.Group(), at = B.at, yaw = B.yaw, [fx, fz] = B.face, y0 = ground(...B.door);
    // The sign over the door, both its name and what it is. A bar that is a building of its own (ownBuildings.js) has a front already.
    if (!B.box?.own) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const x2 = c.getContext('2d');
      x2.fillStyle = '#23342b'; x2.fillRect(0, 0, 512, 128); x2.strokeStyle = '#d9b26a'; x2.lineWidth = 6; x2.strokeRect(8, 8, 496, 112);
      x2.fillStyle = '#f3e7c9'; x2.textAlign = 'center'; x2.font = 'bold 50px Georgia, serif'; x2.fillText(B.name.toUpperCase(), 256, 66, 470);
      x2.font = 'italic 26px Georgia, serif'; x2.fillStyle = '#d9b26a'; x2.fillText('cold beer · a fire out back · music late', 256, 104);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }));
      sign.position.set(B.door[0] + fx * 0.06, y0 + 2.7, B.door[1] + fz * 0.06); sign.rotation.y = yaw; scene.add(sign);
      box(g, 1.3, 2.1, 0.08, 0x5b3a22, B.door[0] + fx * 0.04, y0 + 1.05, B.door[1] + fz * 0.04, yaw);           // the door
      for (const s of [-1, 1]) { const [wx, wz] = at(s * 2.6, 0); box(g, 1.4, 0.9, 0.06, 0xf6d58a, wx + fx * 0.04, y0 + 1.5, wz + fz * 0.04, yaw); }   // windows, lit warm
    }
    // A bench by the wall and the picnic tables.
    for (const [x, z, ry] of B.tables) {
      const y = ground(x, z);
      box(g, 1.9, 0.06, 0.8, 0x8b6a44, x, y + 0.74, z, ry);
      for (const s of [-1, 1]) {
        const ox = Math.sin(ry) * 0.62 * s, oz = Math.cos(ry) * 0.62 * s;     // the benches either side of the top
        box(g, 1.9, 0.05, 0.26, 0x7a5c3a, x + ox, y + 0.44, z + oz, ry);
        const lx = Math.cos(ry) * 0.75 * s, lz = -Math.sin(ry) * 0.75 * s;    // the legs at either end
        box(g, 0.06, 0.74, 1.5, 0x6b4f33, x + lx, y + 0.37, z + lz, ry);
      }
    }
    // The fire pit, with two log benches.
    ring(g, ...B.fire, 0.7);
    for (const s of [-1, 1]) { const [lx, lz] = at(4.5 + s * 2.1, 10); log(g, 1.8, 0.17, lx, ground(lx, lz) + 0.17, lz, yaw); }
    // String lights: four poles round the yard, the wires sagging between them and zig-zagging across, a bulb every 0.7 m.
    const top = B.poles.map(([x, z]) => { const y = ground(x, z); put(g, new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6), 0x5c4630, x, y + 1.8, z); return new THREE.Vector3(x, y + 3.5, z); });
    const [a, b2, c2, d] = top, runs = [[a, b2], [c2, d], [a, c2], [b2, d], [a, d], [b2, c2]], pts = [];
    for (const [p, q] of runs) {
      const n = Math.max(2, Math.round(p.distanceTo(q) / 0.7));
      for (let i = 1; i < n; i++) { const t = i / n, v = p.clone().lerp(q, t); v.y -= Math.sin(Math.PI * t) * 0.6; pts.push(v); }
      const wire = new THREE.BufferGeometry().setFromPoints([...Array(n + 1).keys()].map(i => { const t = i / n, v = p.clone().lerp(q, t); v.y -= Math.sin(Math.PI * t) * 0.6 - 0.04; return v; }));
      scene.add(new THREE.Line(wire, new THREE.LineBasicMaterial({ color: 0x222222 })));
    }
    bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    pts.forEach((p, i) => { bulbs.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)); bulbs.setColorAt(i, col.setHex(0xfff0c8)); });
    bulbs.userData.n = pts.length;
    scene.add(bulbs);
    baked(g);

    // The party: the DJ's table with speakers, and beams sweeping from the far poles. Hidden till then.
    party = new THREE.Group();
    const [dx, dz] = B.dj, dy = ground(dx, dz);
    box(party, 1.8, 0.08, 0.7, 0x2a2a2a, dx, dy + 0.9, dz, yaw);
    for (const s of [-1, 1]) {
      const ox = B.side[0] * 0.8 * s, oz = B.side[1] * 0.8 * s;
      box(party, 0.06, 0.9, 0.6, 0x1f1f1f, dx + ox, dy + 0.45, dz + oz, yaw);
      const sx = dx + B.side[0] * 1.6 * s, sz = dz + B.side[1] * 1.6 * s, sy = ground(sx, sz);
      box(party, 0.6, 1.1, 0.5, 0x161616, sx, sy + 0.55, sz, yaw);
      for (const hh of [0.35, 0.8]) put(party, new THREE.CylinderGeometry(0.17, 0.17, 0.03, 12).rotateX(Math.PI / 2), 0x444444, sx - fx * 0.26, sy + hh, sz - fz * 0.26, yaw);
    }
    box(party, 0.36, 0.03, 0.26, 0x9ca3af, dx, dy + 0.96, dz, yaw);                                          // a laptop
    bake(party);
    party.visible = false; scene.add(party);
    // Beams: long thin additive cones from the two far poles, swinging over the floor.
    const beamGeo = new THREE.ConeGeometry(0.9, 9, 10, 1, true).translate(0, -4.5, 0);
    for (const [i, hex] of [[2, 0xff3fa4], [3, 0x38bdf8], [2, 0xa3e635], [3, 0xfacc15]].entries()) {
      const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: hex[1], transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.position.copy(top[hex[0]]); m.userData.k = i; m.visible = false; scene.add(m); beams.push(m);
    }
  }

  // ---- In the woods: a fire ring and log benches, and at a lean-to a slanted roof of poles on two posts behind it ----
  for (const w of WOODS) {
    const g = new THREE.Group(), y = ground(w.x, w.z), back = w.facing + Math.PI, bx = Math.sin(back), bz = Math.cos(back), sx = Math.cos(back), sz = -Math.sin(back);
    ring(g, w.x, w.z);
    for (const s of [-1, 1]) { const lx = w.x + sx * 1.9 * s, lz = w.z + sz * 1.9 * s; log(g, 1.6, 0.16, lx, ground(lx, lz) + 0.16, lz, back); }
    if (w.kind === 'leanto') {
      const cx = w.x + bx * 2.8, cz = w.z + bz * 2.8, cy = ground(cx, cz);
      for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.07, 0.08, 2.2, 6), 0x5c4630, cx + sx * 1.5 * s - bx * 0.6, cy + 1.1, cz + sz * 1.5 * s - bz * 0.6);
      const roof = put(g, new THREE.BoxGeometry(3.4, 0.08, 2.4), 0x6b5a45, cx, cy + 1.2, cz, back);
      roof.rotation.x = 0.62; roof.rotation.order = 'YXZ';
      box(g, 3.2, 0.25, 1.8, 0x4d5a3a, cx + bx * 0.2, cy + 0.12, cz + bz * 0.2, back);                        // a bed of boughs
    } else for (let i = 0; i < 5; i++) { const lx = w.x + bx * 1.7 + sx * (0.5 + (i % 3) * 0.15), lz = w.z + bz * 1.7 + sz * (0.5 + (i % 3) * 0.15); log(g, 0.7, 0.07, lx, ground(lx, lz) + 0.07 + Math.floor(i / 3) * 0.13, lz, back + 0.1 * i); }   // a woodpile
    baked(g);
  }

  const col = new THREE.Color(), warm = new THREE.Color(0xffd27a), dim = new THREE.Color(0x9a8f78), PARTY = [0xff3fa4, 0x38bdf8, 0xa3e635, 0xfacc15, 0xf97316, 0xc084fc].map(h => new THREE.Color(h));
  return {
    // t: seconds; dark: 0 by day to 1 at night; on: the party is on; lit(id): that hub has people; beat: 0..1 through the beat;
    // near(x, z): the camera's place, so far fires aren't flickered.
    // lamps: the lanterns of the camp you set up (pitching.js), [x, y, z] each.
    // own: a fire of your own (activities.js fireAt: [x, y, z, how high it burns]) or null.
    frame(t, { dark, on, lit, beat, from, own = null, lamps = [] }) {
      const light = [];
      for (const f of fires) {
        const show = f.going ? f.going() : (on && f.hubs.includes('party')) || f.hubs.some(lit);
        const d = Math.hypot(f.x - from.x, f.y - from.y, f.z - from.z);
        f.g.visible = show && d < 260;
        if (!f.g.visible) { f.glow.visible = false; continue; }
        const k = flicker(t, f.x);
        shine(f.glow, [f.x, f.y, f.z], d, k, dark);
        light.push([d, f.x + 0.06 * Math.sin(t * 7.3 + f.z), f.y, f.z + 0.06 * Math.cos(t * 6.1 + f.x), k]);
        f.cones.forEach((c, i) => { c.scale.set(1, 0.8 + 0.35 * Math.abs(Math.sin(t * (7 + i * 2.3) + i)), 1); c.rotation.y = t * (1 + i); });
      }
      if (own) {
        const [x, y, z, burn, bare] = own, d = Math.hypot(x - from.x, y - from.y, z - from.z), k = burn * flicker(t, 1);
        if (bare) ownGlow.visible = false; else shine(ownGlow, [x, y, z], d, k, dark);   // bare: light with no halo (its card would cut the ground in a hard line)
        light.push([d, x, y, z, k]);
      } else ownGlow.visible = false;
      for (const [x, y, z, k = 0.2, still] of lamps) { const d = Math.hypot(x - from.x, y - from.y, z - from.z); if (d < 60 && dark > 0.05) light.push([d + 6, x, y, z, k * (still ? 1 : flicker(t, x)), true]); }      // lanterns in camp: a small light, and a fire comes before them
      // The light itself: the three nearest, as far off as you'd see the trees round one; by day only close by, and faint.
      light.sort((a, b) => a[0] - b[0]);
      setFires(light.filter(([d]) => d < (dark > 0.08 ? 230 : 25)).slice(0, 3).map(([, x, y, z, k]) => [x, y, z, k * (0.25 + 2.35 * dark)]));
      const n = light[0], near = n && n[0] < 45;
      sparks.visible = !!near && !n[5] && dark > 0.05 && !(own && n[1] === own[0]);          // your own fire has its embers already
      if (sparks.visible) {
        for (let i = 0; i < 28; i++) {
          const u = (t * (0.22 + (i % 5) * 0.05) + i * 0.618) % 1, s = 0.12 + 0.5 * u;
          sparkAt[i * 3] = n[1] + Math.sin(i * 2.4 + t * 0.9) * s * 0.7; sparkAt[i * 3 + 1] = n[2] - 0.4 + u * u * 1.2 + u * 1.8; sparkAt[i * 3 + 2] = n[3] + Math.cos(i * 1.7 + t * 0.7) * s * 0.7;
        }
        sparks.geometry.attributes.position.needsUpdate = true;
        sparks.material.opacity = 0.9 * dark;
      }
      if (bulbs) {
        // Warm and glowing after dusk; at a party they take turns in colours with the beat.
        const near = Math.hypot(B.yard[0] - from.x, B.yard[1] - from.z) < 300;
        bulbs.visible = near;
        if (near) {
          const n = bulbs.userData.n, step = Math.floor(t * 116 / 60);
          for (let i = 0; i < n; i++) {
            if (on) col.copy(PARTY[(i + step) % PARTY.length]).multiplyScalar(0.5 + 0.5 * (1 - beat));
            else col.copy(dim).lerp(warm, dark);
            bulbs.setColorAt(i, col);
          }
          bulbs.instanceColor.needsUpdate = true;
        }
        party.visible = on;
        for (const m of beams) {
          m.visible = on && dark > 0.4 && near;
          if (!m.visible) continue;
          const k = m.userData.k, sw = t * (0.6 + 0.17 * k) + k * 1.7;
          m.rotation.set(0.5 + 0.25 * Math.sin(sw), B.yaw + Math.PI + 0.6 * Math.sin(sw * 0.7 + k), 0, 'YXZ');
          m.material.opacity = 0.1 + 0.08 * (1 - beat);
        }
      }
    },
  };
}
