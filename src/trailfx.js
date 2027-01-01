// Trail effects, looks only: tyre tracks in loose ground, one line for each wheel (the back runs inside the
// front's line through a turn), dirt and gravel kicked up behind a skid (or a slide, a drift out of a whip,
// a spinning back wheel), and leaves drifting down under the trees, lying on the trail and blown up
// again by a bike going through them; and the water a bike throws out of a puddle, more of it skidding. How many leaves, and what colour, goes by the time of year (season(),
// seasons.js): October's storm of gold and rust, a few green ones in summer, petals in May, none on snow.
import * as THREE from 'three';

const SPRAY = 360, LEAVES = 260, DROPS = 700;
const SHADES = [0xc8642a, 0xd9a03a, 0x9c3b22, 0xb5892f, 0x8a6a2a, 0x7d8a34, 0xe0b04a];
const GREEN = [0x5a8a3a, 0x4f7d35, 0x6f8f3a, 0x8a7a3a], PETALS = [0xf2eeee, 0xf6e4ea, 0xece6e4], PINK = [0xf7c6d6, 0xf4b3c8, 0xfadde6, 0xf2eeee], BROWN = [0x7a5a36, 0x8a6a40, 0x6a4a2c, 0x9c7a4a];

// Dark strips left lying on the ground: skid marks (main.js) and tyre tracks. Each stays STAYS s, then fades over FADES s (Finn, 2026-12-29:
// "skid marks should eventually vanish"; both times are guesses). Past n of them the oldest are reused.
const STAYS = 90, FADES = 30;
export function createStrips({ scene, world, n, color, opacity, half, up }) {
  const at = new Float32Array(n * 18), ink = new Uint8Array(n * 24).fill(255), born = new Float64Array(n).fill(-Infinity), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(at, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(ink, 4, true));      // white, and how much of the strip is left
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, vertexColors: true, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  mesh.frustumCulled = mesh.visible = false;
  scene.add(mesh);
  const left = (i, k) => { for (let v = 3; v < 24; v += 4) ink[i * 24 + v] = k; };
  let next = 0, looked = 0;
  mesh.onBeforeRender = () => {            // as it is drawn, so that it happens in the stories too; twice a second is often enough
    const now = performance.now() / 1000;
    if (now - looked < 0.5) return;
    looked = now;
    let any = false, changed = false;
    for (let i = 0; i < n; i++) {
      const k = Math.round(255 * Math.max(0, Math.min(1, 1 - (now - born[i] - STAYS) / FADES)));
      if (k) any = true;
      if (k !== ink[i * 24 + 3]) { left(i, k); changed = true; }
    }
    if (changed) geo.attributes.color.needsUpdate = true;
    mesh.visible = any;
  };
  return { mesh, lay(x1, z1, x, z, len) {
    const px = -(z - z1) / len * half, pz = (x - x1) / len * half, y1 = world.height(x1, z1) + up, y2 = world.height(x, z) + up;
    at.set([x1 - px, y1, z1 - pz, x1 + px, y1, z1 + pz, x + px, y2, z + pz, x1 - px, y1, z1 - pz, x + px, y2, z + pz, x - px, y2, z - pz], next * 18);
    born[next] = performance.now() / 1000; left(next, 255); mesh.visible = true;
    next = (next + 1) % n;
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  } };
}

// cherries: [x, z] of the cherry trees, whose petals fall round them in blossom time wherever they stand.
// water: what a puddle is drawn with (sky.js `puddle`), mirroring the sky.
export function createTrailFx({ scene, world, bike, season = () => ({ fall: 1, turn: 1, leaves: 1, fresh: 0, snow: 0 }), cherries = [], water }) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const mesh = (geo, n, mat) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    for (let i = 0; i < n; i++) { m.setMatrixAt(i, m4.makeScale(0, 0, 0)); m.setColorAt(i, col.set(0xffffff)); }
    scene.add(m);
    return m;
  };
  const sprayMesh = mesh(new THREE.IcosahedronGeometry(0.05, 0), SPRAY, new THREE.MeshLambertMaterial({ flatShading: true }));
  const leafMesh = mesh(new THREE.PlaneGeometry(0.16, 0.11), LEAVES, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
  const bits = [...Array(SPRAY)].map(() => ({ life: 0 }));
  const leaves = [...Array(LEAVES)].map(() => ({ state: 0 }));   // 0 unused, 1 falling (or blown up), 2 lying
  let splashOwed = 0, wasIn = 0, sinceWake = 0, nextWake = 0, nextBit = 0, owed = 0, woods = 0, sinceWoods = 1, fallOwed = 0, petalOwed = 0, near = [];

  // Tyre tracks: thin dark strips pressed into dirt, gravel, grass and mud, which fade and go as skid marks do.
  const tracks = createStrips({ scene, world, n: 3000, color: 0x2a2018, opacity: 0.22, half: 0.025, up: 0.03 });
  const wheels = [null, null];                    // where each tyre's track last got to: front, back
  const press = (k, x, z) => {
    const from = wheels[k];
    if (!from) { wheels[k] = [x, z]; return; }
    const [x1, z1] = from, len = Math.hypot(x - x1, z - z1);
    if (len < 0.15) return;
    if (len < 1.5) tracks.lay(x1, z1, x, z, len);
    wheels[k] = [x, z];
  };

  // A bit of the ground thrown up from where the back tyre is sliding.
  const kick = (x, z, y, vx, vz, color, size, vy = 0.8 + Math.random() * 1.8) => {
    const b = bits[nextBit = (nextBit + 1) % SPRAY];
    Object.assign(b, { x, y, z, vx, vy, vz, life: 1.1 + Math.random() * 0.8, size, spin: Math.random() * 6 });
    sprayMesh.setColorAt(nextBit, col.set(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.16));
    sprayMesh.instanceColor.needsUpdate = true;
  };
  // Water: drops drawn out along the way they fly, in the sky's own light, gone where they come down (now and then with a ring
  // on the puddle). Only the ones in the air are drawn.
  const dropMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false });
  const dropMesh = mesh(new THREE.OctahedronGeometry(1, 0), DROPS, dropMat), drops = [], up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  const fling = (x, y, z, vx, vy, vz, size) => { if (drops.length < DROPS) drops.push({ x, y, z, vx, vy, vz, size, floor: y - 0.05, mud: Math.random() < 0.12 }); };
  const wakes = water?.uniforms.wakes.value;       // rings on the puddles: where, how old in seconds (1 is gone), how strong
  const wake = (x, z, hard) => { if (wakes) wakes[nextWake++ % wakes.length].set(x, z, 0, hard); };
  // n drops off the wheel at k along the bike (0.53 the front). A rolling tyre parts the water low to both sides. Dragged, it
  // ploughs it up ahead of itself in a sheet, higher and wider the farther round the bike is kicked.
  const throwWater = (n, k, speed, dragged) => {
    const fx = Math.sin(bike.heading), fz = Math.cos(bike.heading), wx = bike.x + fx * k, wz = bike.z + fz * k, y = world.height(wx, wz) + 0.05;
    const ux = bike.vx / speed, uz = bike.vz / speed, across = dragged ? Math.min(1, Math.abs(bike.drift || 0) * 1.6) : 0, go = Math.min(1, speed / 8);
    for (let i = 0; i < n; i++) {
      const s = (Math.random() < 0.5 ? 1 : -1) * (0.35 + Math.random()) * go, a = Math.random();
      const out = dragged ? s * (1.7 + 0.8 * across) : s * 1.9, on = dragged ? speed * (0.45 + 0.55 * a) : speed * (0.15 + 0.3 * a);
      const along = (Math.random() - 0.5) * (0.2 + 0.5 * across);          // off the whole length of tyre that is in the water
      fling(wx + fx * along - uz * s * 0.06, y, wz + fz * along + ux * s * 0.06, ux * on - uz * out, 0.7 + go * (dragged ? 1.4 + 3.4 * Math.random() : 0.8 + 2.8 * Math.random() ** 1.5),
        uz * on + ux * out, (dragged ? 0.017 : 0.014) + 0.026 * Math.random() ** 3);
    }
  };
  const place = (l, x, z, pink = false) => {       // a leaf (or a petal) somewhere, its colour and how it tumbles
    Object.assign(l, { x, z, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, phase: Math.random() * 6, age: 0, sway: 0.5 + Math.random() });
    const i = leaves.indexOf(l), L = season();
    const shades = pink ? PINK : (L.bloom ?? 0) > 0.2 || (L.fresh > 0.5 && L.leaves > 0.3) ? PETALS : L.turn < 0.3 ? GREEN : L.leaves < 0.5 ? BROWN : SHADES;
    leafMesh.setColorAt(i, col.set(shades[Math.floor(Math.random() * shades.length)]).offsetHSL(0, 0, (Math.random() - 0.5) * 0.1));
    leafMesh.instanceColor.needsUpdate = true;
  };
  const free = () => leaves.find(l => l.state === 0);

  // Puddles (world.PUDDLES): each an ellipse of water draped over the ground just above it, all in one mesh,
  // shown as they fill (bike.puddles, from the weather) and gone once dry. Water mirrors the sky; frozen they are pale, milky ice.
  let puddles = null, ice = null;
  if (world.PUDDLES?.length) {
    const pos = [], rim = [], wood = [], idx = [], N = 14;
    for (const pd of world.PUDDLES) {
      const s = Math.sin(pd.heading), c = Math.cos(pd.heading), base = pos.length / 3, under = [0, 1, 2, 3, 4, 5].filter(k => world.woodsAt(pd.x + 6 * Math.sin(k * 1.047), pd.z + 6 * Math.cos(k * 1.047))).length / 6;   // how much of the way round trees stand over it
      const at = (u, v, k) => { const x = pd.x + s * u + c * v, z = pd.z + c * u - s * v; pos.push(x, world.height(x, z) + 0.02, z); rim.push(k); wood.push(under); };
      at(0, 0, 0);
      for (const k of [0.55, 1]) for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; at(Math.cos(t) * pd.a * k, Math.sin(t) * pd.b * k, k); }
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, i1 = base + 1 + i, j1 = base + 1 + j, i2 = i1 + N, j2 = j1 + N;
        idx.push(base, j1, i1, i1, j1, j2, i1, j2, i2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('rim', new THREE.Float32BufferAttribute(rim, 1));
    geo.setAttribute('wood', new THREE.Float32BufferAttribute(wood, 1));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    ice = new THREE.MeshPhongMaterial({ color: 0xc4d6df, specular: 0xd8e8f0, shininess: 160, transparent: true, opacity: 0, depthWrite: false,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    puddles = new THREE.Mesh(geo, water);
    puddles.receiveShadow = true;
    puddles.visible = false;
    scene.add(puddles);
  }

  // at: off the bike (a game, on foot, a lift, a flight, a boat, photo mode) the place to keep the leaves falling round,
  // usually the camera; the bike is parked then, so it throws nothing up and blows no leaves about.
  function frame(dt, at = null) {
    const riding = !at, speed = riding ? Math.hypot(bike.vx, bike.vz) : 0, fx = riding ? Math.sin(bike.heading) : 0, fz = riding ? Math.cos(bike.heading) : 0;
    const cx = riding ? bike.x : at.x, cz = riding ? bike.z : at.z;
    if (puddles) {
      const fill = bike.puddles || 0;
      puddles.material = bike.puddleIce ? ice : water;
      ice.opacity = Math.min(0.9, fill * 1.6);
      water.uniforms.fill.value = fill;
      water.uniforms.crowns.value = 0.35 + 0.65 * (season().leaves ?? 1);   // evergreens and bare branches in winter
      puddles.visible = fill > 0.02 && !api.dry;
    }
    // Riding through a puddle throws water up off both wheels and out to both sides, more the faster and deeper, with a
    // splash as each goes in or a jump lands in it. A back wheel sliding through one throws far more (throwWater).
    const wetIn = riding ? bike.inPuddle || 0 : 0, dragging = riding && bike.grounded && speed > 1.5 && (bike.skid || bike.scuff || bike.landDrift > 0 || bike.slide > 0.05);
    if (wetIn > 0.05 && speed > 1.2) {
      const deep = 0.3 + 0.7 * wetIn;
      if (wasIn <= 0.05) for (const k of [0.53, -0.53]) throwWater(Math.min(70, speed * 11 * deep), k, speed, false);
      splashOwed += dt * deep * (dragging ? Math.min(1100, 170 * speed) : Math.min(480, speed * speed * 15));
      const n = Math.floor(splashOwed);
      splashOwed -= n;
      const front = dragging ? Math.round(n * 0.2) : Math.round(n / 2);
      throwWater(front, 0.53, speed, false);
      throwWater(n - front, -0.53, speed, dragging);
      if ((sinceWake += dt * speed) > 0.45) {
        sinceWake = 0;
        const k = nextWake % 2 || dragging ? -0.53 : 0.53;
        wake(bike.x + fx * k, bike.z + fz * k, Math.min(1, 0.3 + speed / 9) * (dragging ? 1.4 : 1));
      }
    } else splashOwed = 0;
    wasIn = wetIn;
    if (wakes) for (const w of wakes) if (w.z < 1) w.z = Math.min(1, w.z + dt * 0.9);
    const soft = ['dirt', 'gravel', 'grass', 'mud', 'sand', 'wetsand'].includes(bike.surface), half = (bike.tune?.wheelbase || 1.07) / 2;
    if (riding && bike.grounded && soft && speed > 0.5 && !bike.walking) {
      if (bike.wheelie > 0.1) wheels[0] = null; else press(0, bike.x + fx * half, bike.z + fz * half);   // front up in a wheelie: no line from it
      if (bike.nose > 0.1) wheels[1] = null; else press(1, bike.x - fx * half, bike.z - fz * half);     // back up on a stoppie
    } else wheels[0] = wheels[1] = null;
    // Spray: a locked or sliding back wheel, or one spinning on loose ground, throws the ground up behind
    // it, more the faster it is going. Pavement gives a little grey grit, water a splash; in a puddle it is mostly water (above).
    const sliding = riding && bike.grounded && speed > 1.5 && (bike.skid || bike.scuff || bike.landDrift > 0 || bike.slide > 0.05 || bike.dab);
    if (sliding) {
      const surf = bike.surface, color = surf === 'water' || surf === 'ice' || ((bike.snow > 0.3 || bike.snow > 0.05 && bike.kept === 'trail') && surf !== 'road') ? 0xdfeef0 : surf === 'road' ? 0x6a6a6e : world.SURFACES[surf]?.color ?? 0x8a6a4a;
      // Kicked out on a berm it digs into the bank: far more dirt, thrown up and out over the top, most of it as the back steps out.
      const bank = bike.bankKick && bike.skid && surf !== 'road' ? Math.max(0.3, 1 - (bike.skidFor || 0) / 0.6) : 0;
      owed += dt * (Math.min(90, speed * (surf === 'road' ? 2 : 9)) + 330 * bank) * (wetIn > 0.05 ? 0.3 : 1);
      const face = bike.heading + bike.flip, rx = bike.x + (bike.scuff ? Math.sin(face) * bike.scuff : -fx) * 0.5, rz = bike.z + (bike.scuff ? Math.cos(face) * bike.scuff : -fz) * 0.5, side = Math.sign(bike.round || (bike.around ? bike.aroundWay : 0) || bike.drift || bike.steer || 1);   // the tyre that is sliding: the front one in a J-turn
      for (; owed >= 1; owed--) {
        const out = (Math.random() - 0.2) * side * (1.6 + 3 * bank), back = 0.25 + Math.random() * 0.4;
        kick(rx + (Math.random() - 0.5) * 0.2, rz + (Math.random() - 0.5) * 0.2, world.height(rx, rz) + 0.05,
          bike.vx * back - fz * out, bike.vz * back + fx * out, color, surf === 'road' ? 0.6 : 0.7 + Math.random() * (0.9 + 0.7 * bank), 0.8 + Math.random() * (1.8 + 2 * bank));
      }
    } else owed = 0;
    bits.forEach((b, i) => {
      if (b.life <= 0) return;
      b.life -= dt;
      const ground = world.height(b.x, b.z);
      if (b.y > ground + 0.01 || b.vy > 0) {
        b.vy -= 9.8 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt;
        b.vx *= 1 - 1.5 * dt; b.vz *= 1 - 1.5 * dt; b.spin += dt * 8;
        if (b.y < ground) { b.y = ground + 0.01; b.vy = 0; }
      }
      const s = b.size * Math.min(1, b.life * 2.5);
      sprayMesh.setMatrixAt(i, m4.compose(p.set(b.x, b.y, b.z), q.setFromEuler(e.set(b.spin, b.spin * 0.7, 0)), sc.set(s, s, s)));
      if (b.life <= 0) sprayMesh.setMatrixAt(i, m4.makeScale(0, 0, 0));
    });
    sprayMesh.instanceMatrix.needsUpdate = true;
    let live = 0;
    for (const d of drops) {
      d.vy -= 9.8 * dt; d.vx *= 1 - 1.2 * dt; d.vz *= 1 - 1.2 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y < d.floor) { if (Math.random() < 0.03 && world.puddleAt(d.x, d.z) > 0) wake(d.x, d.z, 0.35); continue; }
      const fast = Math.hypot(d.vx, d.vy, d.vz);
      dropMesh.setMatrixAt(live, m4.compose(p.set(d.x, d.y, d.z), q.setFromUnitVectors(up, way.set(d.vx, d.vy, d.vz).divideScalar(fast || 1)), sc.set(d.size, d.size * (1.2 + 0.45 * fast), d.size)));
      dropMesh.setColorAt(live, d.mud ? col.setRGB(0.55, 0.43, 0.3) : col.setRGB(1, 1, 1));
      drops[live++] = d;
    }
    drops.length = dropMesh.count = live;
    dropMesh.visible = live > 0;
    if (live) {
      dropMat.color.copy(water.uniforms.horizon.value).multiplyScalar(1.45);
      dropMesh.instanceMatrix.needsUpdate = dropMesh.instanceColor.needsUpdate = true;
    }

    // Leaves: only under the trees. A few drift down near the bike all the time; some already lie on the
    // ground ahead, so the trail is scattered with them; a bike going through blows them up.
    if ((sinceWoods += dt) > 0.5) {
      sinceWoods = 0;
      let n = 0;
      for (let a = 0; a < 8; a++) n += world.woodsAt(cx + 9 * Math.sin(a * 0.785), cz + 9 * Math.cos(a * 0.785)) ? 1 : 0;
      woods = n / 8;
      near = cherries.filter(([x, z]) => Math.abs(x - cx) < 30 && Math.abs(z - cz) < 30);
    }
    const L = season(), litter = L.snow > 0.4 ? 0 : Math.min(1, L.fall + 0.5 * (1 - L.leaves) * L.turn + 0.15);   // leaves lying about: none under snow
    fallOwed += dt * 7 * woods * (L.fall + 0.5 * (L.bloom ?? 0));   // in blossom time the wild cherries and shadbush shed petals
    // Petals off the cherry trees nearby, drifting down the wind (they fall slower than leaves: see the sway).
    petalOwed += dt * 2.5 * near.length * (L.bloom ?? 0);
    for (; petalOwed >= 1; petalOwed--) {
      const l = free();
      if (!l) break;
      const [cx, cz] = near[Math.floor(Math.random() * near.length)], a = Math.random() * 6.28, r = Math.random() * 2.8, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r;
      place(l, x, z, true);
      l.state = 1; l.y = world.height(x, z) + 4.5 + Math.random() * 4; l.vx = 0; l.vz = 0; l.vy = -0.4; l.sway = 1.2 + Math.random() * 0.6;
    }
    for (; fallOwed >= 1; fallOwed--) {
      const l = free();
      if (!l) break;
      const a = Math.random() * 6.28, r = 2 + Math.random() * 20, x = cx + Math.sin(a) * r + fx * 5, z = cz + Math.cos(a) * r + fz * 5;
      if (!world.woodsAt(x, z) && !world.woodsAt(x + 4, z) && !world.woodsAt(x - 4, z)) continue;
      place(l, x, z);
      l.state = 1; l.y = world.height(x, z) + 5 + Math.random() * 6; l.vx = 0; l.vz = 0; l.vy = -0.7;
    }
    if (woods > 0 && Math.random() < dt * 40 * woods * litter) {    // lying about, mostly ahead
      const l = free();
      const a = (Math.random() - 0.5) * 2.4, r = 5 + Math.random() * 22, x = cx + Math.sin(bike.heading + a) * r, z = cz + Math.cos(bike.heading + a) * r;
      if (l) { place(l, x, z); l.state = 2; l.y = world.height(x, z) + 0.015; }
    }
    leaves.forEach((l, i) => {
      if (!l.state) return;
      const dx = l.x - cx, dz = l.z - cz, d = Math.hypot(dx, dz);
      if (d > 32) { l.state = 0; leafMesh.setMatrixAt(i, m4.makeScale(0, 0, 0)); return; }
      const ground = world.height(l.x, l.z);
      if (l.state === 2) {
        l.age += dt;
        if (riding && d < 1.3 && speed > 3 && bike.y - ground < 0.5) {   // blown up by the bike going through
          l.state = 1; l.vy = 0.8 + Math.random() * speed * 0.18;
          l.vx = bike.vx * 0.35 + (dx / (d || 1)) * 1.2; l.vz = bike.vz * 0.35 + (dz / (d || 1)) * 1.2;
        } else if (l.age > 40) { l.state = 0; leafMesh.setMatrixAt(i, m4.makeScale(0, 0, 0)); return; }
      }
      if (l.state === 1) {                       // falling: it sways side to side and tumbles as it drops
        l.phase += dt * 2.6;
        l.vy = Math.max(l.vy - 6 * dt, -0.6 - 0.3 * l.sway);
        l.vx *= 1 - 2 * dt; l.vz *= 1 - 2 * dt;
        const [wx, wz] = bike.wind || [0.15, 0];     // falling leaves drift with the wind where the bike is
        l.x += (l.vx + Math.cos(l.phase) * 0.5 * l.sway + wx * 0.6) * dt;
        l.z += (l.vz + Math.sin(l.phase * 0.7) * 0.4 * l.sway + wz * 0.6) * dt;
        l.y += l.vy * dt;
        l.rx += dt * 3 * l.sway; l.rz += dt * 2.1;
        if (l.y <= ground + 0.015) { l.state = 2; l.y = ground + 0.015; l.age = 0; l.rx = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; l.rz = 0; }
      }
      const fade = l.state === 2 ? Math.min(1, (40 - l.age) / 3) : 1;
      leafMesh.setMatrixAt(i, m4.compose(p.set(l.x, l.y, l.z), q.setFromEuler(e.set(l.rx, l.ry, l.rz)), sc.set(fade, fade, fade)));
    });
    leafMesh.instanceMatrix.needsUpdate = true;
  }
  const api = { frame, dry: false };      // dry: none of the land's own puddles, for a story in which they have gone (year/hole.js)
  return api;
}
