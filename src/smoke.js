// Smoke: off the lit end of a cigarette, breathed out after a drag, rings blown by whoever takes a long one (Finn, 2026-12-22: "another
// pass on like the drinking and smoking animation mechanics"). Soft round puffs that spread, thin out and go off down the wind, all of
// everybody's in one draw call. They are as light as the sky is, so at night they don't glow. Looks only.
// Smoke tricks and steam since 2026-12-24 (Finn: "blows little O's or does smoke tricks"; "Steam is a lovely little concept. Smoke and steam
// and things like that catching the light"). What catches it: a low sun behind a puff lights its thin edges, a fire warms it, a headlamp
// picks it out. The sun is looked up in its own shadow map, once a corner of each puff, so smoke goes dark in the shade of a trunk and
// lights up as it drifts out of it. No light shafts, no second draw call.
import * as THREE from 'three';

const MOST = 480, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function createSmoke(scene) {
  const NONE = new THREE.Color(0, 0, 0), plane = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
  geo.index = plane.index; geo.setAttribute('position', plane.attributes.position); geo.setAttribute('uv', plane.attributes.uv);
  const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), how = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2);
  at.setUsage(THREE.DynamicDrawUsage); how.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('puff', at); geo.setAttribute('how', how); geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { light: { value: new THREE.Color(1, 1, 1) },
      sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color(0, 0, 0) }, sunMap: { value: null }, sunMat: { value: new THREE.Matrix4() },
      fires: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, lampAt: { value: V() }, lampDir: { value: V(0, 0, 1) }, lampCol: { value: new THREE.Color(0, 0, 0) }, lampCos: { value: 1 } },
    vertexShader: `attribute vec4 puff; attribute vec2 how; varying vec2 vAt; varying float vA; varying float vS; varying vec3 vSun; varying vec3 vNear;
      uniform vec3 sunDir, sunCol, lampAt, lampDir, lampCol; uniform float lampCos; uniform vec4 fires[3]; uniform mat4 sunMat; uniform highp sampler2DShadow sunMap;
      void main() {
        vSun = vNear = vec3(0.0);
        if (sunCol.r > 0.01) {
          vec4 s = sunMat * vec4(puff.xyz, 1.0); s.xyz /= s.w;
          float open = 1.0, off = 0.004 * puff.w;               // the shadow camera is 90 m across
          if (all(greaterThan(s.xyz, vec3(0.0))) && all(lessThan(s.xyz, vec3(1.0)))) open = (texture(sunMap, vec3(s.xy, s.z - 0.0015))
            + texture(sunMap, vec3(s.xy + vec2(off, off), s.z - 0.0015)) + texture(sunMap, vec3(s.xy - vec2(off, off), s.z - 0.0015))) / 3.0;
          float c = max(0.0, dot(normalize(puff.xyz - cameraPosition), sunDir)), c2 = c * c, c8 = c2 * c2 * c2 * c2;
          vSun = sunCol * open * (0.05 + 0.24 * c2 * c2 + 0.5 * c8 * c8);   // smoke throws light on the way it was going: bright with the sun behind it
        }
        for (int i = 0; i < 3; i++) if (fires[i].w > 0.0) { vec3 d = fires[i].xyz - puff.xyz; vNear += vec3(1.0, 0.42, 0.13) * (0.5 * fires[i].w / (1.0 + 0.35 * dot(d, d))); }
        if (lampCol.r > 0.0) { vec3 d = puff.xyz - lampAt; float l = length(d) + 1e-4; vNear += lampCol * smoothstep(lampCos, mix(lampCos, 1.0, 0.6), dot(d / l, lampDir)) * smoothstep(0.1, 0.5, l) / (1.0 + 0.08 * l * l); }
         vAt = uv * 2.0 - 1.0; vA = how.x; vS = how.y; vec4 p = viewMatrix * vec4(puff.xyz, 1.0);
        vA *= smoothstep(0.03, 0.16, -p.z); // thins out right in front of the eye
        p.xy += position.xy * puff.w; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 light; varying vec2 vAt; varying float vA; varying float vS; varying vec3 vSun; varying vec3 vNear;
      void main() { float r = length(vAt), a = atan(vAt.y, vAt.x) + vS;
        float lumpy = 0.5 + 0.22 * sin(a * 3.0 + vS * 7.0 + r * 4.0) + 0.16 * sin(vAt.x * 5.0 + vS * 11.0) * sin(vAt.y * 4.0 - vS * 5.0);
        float soft = 1.0 - smoothstep(0.1, 1.0, r + 0.25 * (0.5 - lumpy)); soft *= soft;
        float alpha = vA * soft * (0.6 + 0.8 * lumpy);
        if (alpha < 0.003) discard;
        // Lit, it is seen as well as seen through; the thin edge of a backlit puff is the brightest of it.
        vec3 lit = vSun * (1.15 - 0.45 * soft) * (0.55 + 0.75 * lumpy) + vNear;
        alpha = min(0.85, alpha * (1.0 + 0.3 * min(1.5, max(lit.r, lit.b))));
        gl_FragColor = vec4(light * (0.92 + 0.12 * vAt.y) + lit, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false; scene.add(mesh);
  // Each puff: where, how it moves, how old, how long it lasts, its size at first and last, how thick. air: how much of the wind
  // it takes. keep: how much of its life it stays as thick. to, turn: from that age it goes to a place that may be moving (drawn back in).
  const live = [], spare = [], breaths = [], hoops = [];
  const puff = (p, vx, vy, vz, life, a, b, thick, rise = 0.12, drag = 1.6) => {
    const q = live.length >= MOST ? live.shift() : spare.pop() ?? {};
    Object.assign(q, { x: p.x, y: p.y, z: p.z, vx, vy, vz, t: 0, life, a, b, thick, rise, drag, seed: Math.random() * 6.28, air: 0.8, keep: 0, to: null, turn: 0, hoop: null }); live.push(q); return q;
  };
  const dir = V(), side = V(), up = V(), hub = V(), wisps = new WeakMap(), rnd = k => (Math.random() - 0.5) * k;
  const them = new WeakMap();
  // ---- The tricks (smoketricks.js): each is run every frame of a breath, b.t seconds in, until it says it is done. ----
  // facing: dir the way the face points, side across it to its left, up out of the top of it, and where the nose is.
  const facing = b => { side.set(dir.z, 0, -dir.x).normalize(); up.crossVectors(dir, side); b.nose.copy(b.at).addScaledVector(up, 0.036).addScaledVector(dir, 0.004); };
  // A ring off the lips: r across to begin with, opening at `open` m/s, going at v, of n puffs grown from `thin` to `fat`.
  function ring(b, { r = 0.022, open = 0.1, v = 0.95, n = 18, life = 2.3, thin = 0.017, fat = 0.05, thick = 0.4, drag = 0.7, air = 0.8, keep = 0.25, lift = 0.2, hoop = null }) {
    const ux = dir.x, uy = dir.y + lift, uz = dir.z, l = Math.hypot(ux, uy, uz);
    for (let j = 0; j < n; j++) {
      const a = j / n * 6.2832, c = Math.cos(a), s = Math.sin(a), k = open * (0.93 + Math.random() * 0.14);
      hub.copy(b.at).addScaledVector(side, r * c).addScaledVector(up, r * s);
      const q = puff(hub, b.vel.x + ux / l * v + (side.x * c + up.x * s) * k, b.vel.y + uy / l * v + (side.y * c + up.y * s) * k, b.vel.z + uz / l * v + (side.z * c + up.z * s) * k, life * (0.9 + Math.random() * 0.2), thin, fat, thick, 0.03, drag);
      q.air = air; q.keep = keep; q.hoop = hoop;
    }
  }
  const HANG = 7;                                         // seconds a big O is there to throw at
  const middle = h => {                                    // where a big O has got to, and how far across it is (its radius; 0 once it has gone)
    let x = 0, y = 0, z = 0, n = 0, r = 0;
    for (const q of live) if (q.hoop === h) { x += q.x; y += q.y; z += q.z; n++; }
    if (n < 12) return [0, 0, 0, 0];
    x /= n; y /= n; z /= n;
    for (const q of live) if (q.hoop === h) r += Math.hypot(q.x - x, q.y - y, q.z - z);
    return [x, y, z, r / n];
  };
  // A thin stream from p along (a of dir, s of side, u of up), at v.
  const jet = (b, p, a, s, u, v, k) => puff(p, b.vel.x + (dir.x * a + side.x * s + up.x * u) * v + rnd(0.08), b.vel.y + (dir.y * a + side.y * s + up.y * u) * v + rnd(0.08), b.vel.z + (dir.z * a + side.z * s + up.z * u) * v + rnd(0.08), 1.2 + Math.random() * 0.6, 0.007, 0.1 + 0.06 * k, 0.2 + 0.05 * k, 0.06, 2.6);
  const nostrils = (b, k) => { for (const e of [-1, 1]) jet(b, hub.copy(b.nose).addScaledVector(side, 0.008 * e), 0.5, 0.35 * e, -0.75, 1.1, k); };
  const TRICKS = {
    rings(b) { if (b.i < b.n && b.t > 0.5 * b.i) { b.i++; ring(b, {}); } return b.i >= b.n && b.t > 0.5 * b.n; },
    hoop(b) {
      if (!b.i++) { const h = { t: 0, n: dir.clone().setY(dir.y + 0.06).normalize(), broken: false }; hoops.push(h); ring(b, { r: 0.03, open: 0.26, v: 1.25, n: 44, life: HANG + 0.6, thin: 0.022, fat: 0.085, thick: 0.5, drag: 0.62, air: 0.1, keep: 0.6, lift: 0.06, hoop: h }); }
      return b.t > 0.6;
    },
    double(b) {
      if (b.i === 0) { b.i = 1; ring(b, { r: 0.026, open: 0.2, v: 0.62, n: 26, life: 3, fat: 0.06, lift: 0.1 }); }
      if (b.i === 1 && b.t > 0.75) { b.i = 2; ring(b, { r: 0.014, open: 0.035, v: 1.75, n: 14, life: 2.2, thin: 0.013, fat: 0.036, thick: 0.45, lift: 0.1 }); }
      return b.t > 1.7;
    },
    ghost(b) {                                             // a ball of it, stopped in front of the face, and pulled back in whole
      if (!b.i++) for (let j = 0; j < 26; j++) {
        const v = 0.62 + rnd(0.3), q = puff(hub.copy(b.at).addScaledVector(dir, 0.02), b.vel.x + dir.x * v + rnd(0.3), b.vel.y + dir.y * v + rnd(0.3), b.vel.z + dir.z * v + rnd(0.3), 1.7, 0.02, 0.075, 0.3, 0, 3.6);
        q.to = b.at; q.turn = 0.62 + Math.random() * 0.12; q.keep = 0.8; q.air = 0.15;
      }
      return b.t > 1.5;
    },
    french(b, dt) {                                        // rolling up over the lip into the nose, then out of it
      if (b.t < 1.4) for (b.owed += dt * 48; b.owed >= 1; b.owed--) {
        const e = Math.random() < 0.5 ? -1 : 1, q = puff(hub.copy(b.at).addScaledVector(dir, 0.01).addScaledVector(side, rnd(0.03)), b.vel.x + dir.x * 0.16 + side.x * e * 0.05, b.vel.y + 0.1, b.vel.z + dir.z * 0.16 + side.z * e * 0.05, 0.9, 0.013, 0.034, 0.42, 0.1, 2);
        q.to = b.nose; q.turn = 0.16 + Math.random() * 0.1; q.keep = 0.7; q.air = 0.1;
      } else if (b.t > 1.8) for (b.owed += dt * 26; b.owed >= 1; b.owed--) nostrils(b, b.big);
      return b.t > 2.7;
    },
    dragon(b, dt) {
      for (b.owed += dt * 32; b.owed >= 1; b.owed--) { nostrils(b, b.big); for (const e of [-1, 1]) jet(b, hub.copy(b.at).addScaledVector(side, 0.024 * e), 0.6, 0.8 * e, 0.08, 1.35, b.big); }
      return b.t > 1.2;
    },
  };
  const smoke = {
    mesh, get count() { return live.length; },
    // The thread off a lit end, asked for each frame by whoever holds it (who: any object, to keep its own time).
    wisp(who, tip, dt, k = 1) {
      let w = (wisps.get(who) ?? Math.random()) + dt * 15;
      for (; w >= 1; w--) puff(tip, rnd(0.03), 0.2 + rnd(0.05), rnd(0.03), 1.5 + Math.random() * 0.8, 0.008, 0.1 * k, 0.2 * k, 0.16, 0.9);
      wisps.set(who, w);
    },
    // A breath out: mouth and face are asked again each frame, since whoever it is may be moving ({ at, dir } filled in by where(out)).
    // big: 1 a drag, more for a long one, a joint or a vape. trick: one of smoketricks.js's, before the rest of it; n: how many little O's.
    // where may fill in vel too, how fast whoever it is goes: a trick is blown ahead of a bike, not left behind it.
    breathe(where, { big = 1, wait = 0.3, trick = null, n = 3 } = {}) { if (breaths.length < 12) breaths.push({ where, big, t: -wait, secs: 0.75 + 0.55 * Math.min(2, big), owed: 0, trick, n, i: 0, at: V(), dir: V(0, 0, 1), vel: V(), nose: V() }); },
    // Steam off something hot at p, asked for each frame: thin, quick to rise, gone in a second or two, and off down the wind with the rest.
    steam(who, p, dt, k = 1) {
      let w = (wisps.get(who) ?? Math.random()) + dt * 20;
      for (; w >= 1; w--) puff(hub.set(p.x + rnd(0.05 * k), p.y, p.z + rnd(0.05 * k)), rnd(0.05), 0.26 + rnd(0.08), rnd(0.05), 1.2 + Math.random() * 0.9, 0.022, 0.07 + 0.07 * k, 0.42 * k, 0.34, 1.3).air = 0.3;   // in the lee of whoever is making it
      wisps.set(who, w);
    },
    // A thing thrown from a to b ([x, y, z]) this step: 'through' a big O or 'clip' of its edge, which breaks it up along the way it went; else null.
    through(a, b) {
      for (const h of hoops) {
        if (h.broken) continue;
        const [x, y, z, r] = middle(h), side0 = (a[0] - x) * h.n.x + (a[1] - y) * h.n.y + (a[2] - z) * h.n.z, side1 = (b[0] - x) * h.n.x + (b[1] - y) * h.n.y + (b[2] - z) * h.n.z;
        if (!r || side0 * side1 > 0 || side0 === side1) continue;
        const u = side0 / (side0 - side1), off = Math.hypot(a[0] + (b[0] - a[0]) * u - x, a[1] + (b[1] - a[1]) * u - y, a[2] + (b[2] - a[2]) * u - z);
        if (off > r + 0.13) continue;
        h.broken = true;
        dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        for (const q of live) if (q.hoop === h) {        // pulled along behind it, thrown outward, and curling away thinner
          const k = 0.6 + Math.random() * 1.3, ox = (q.x - x) / r, oy = (q.y - y) / r, oz = (q.z - z) / r;
          q.vx += dir.x * k + ox * 0.55 + rnd(0.5); q.vy += dir.y * k + oy * 0.55 + rnd(0.5); q.vz += dir.z * k + oz * 0.55 + rnd(0.5);
          q.drag = 1.7; q.air = 0.8; q.a = q.a + (q.b - q.a) * Math.sqrt(q.t / q.life); q.b = 0.2 + Math.random() * 0.14; q.t = 0.08; q.life = 1.3 + Math.random() * 0.9; q.keep = 0; q.thick *= 0.8;
        }
        return off < r - 0.02 ? 'through' : 'clip';
      }
      return null;
    },
    // Where a line of sight (from cam along dir, unit) goes through a big O hanging there, [x, y, z], or null: what a disc thrown walking aims for.
    ringOn(cam, dir) {
      for (const h of hoops) {
        const [x, y, z, r] = middle(h), along = dir[0] * h.n.x + dir[1] * h.n.y + dir[2] * h.n.z;
        if (h.broken || !r || Math.abs(along) < 0.2) continue;
        const d = ((x - cam[0]) * h.n.x + (y - cam[1]) * h.n.y + (z - cam[2]) * h.n.z) / along, at = [0, 1, 2].map(i => cam[i] + dir[i] * d);
        if (d > 0 && Math.hypot(at[0] - x, at[1] - y, at[2] - z) < r) return at;
      }
      return null;
    },
    // What lights it, set by main.js: sun { dir, col, map, mat } (col black: none), fires (sky.js's), lamp { at, dir, col, cos } or null.
    lit(sun, fires, lamp) {
      const U = mat.uniforms;
      U.sunDir.value.copy(sun.dir); U.sunCol.value.copy(sun.map ? sun.col : NONE); U.sunMap.value = sun.map; U.sunMat.value = sun.mat; U.fires.value = fires;
      if (lamp) { U.lampAt.value.copy(lamp.at); U.lampDir.value.copy(lamp.dir); U.lampCol.value.copy(lamp.col); U.lampCos.value = lamp.cos; } else U.lampCol.value.copy(NONE);
    },
    // Somebody else's, asked for each frame they are in view: the thread off the lit end (tip, null for a vape), and a breath out as the
    // hand comes down from a drag (lift, 0 to 1). mouth and dir are in the world; big as for breathe(). still: stood
    // or sat about, so one in five comes out in O's.
    follow(who, { tip = null, mouth, dir: face, lift = 0, big = 1, still = false }, dt) {
      let s = them.get(who);
      if (!s) them.set(who, s = { up: 0, mouth: V(), dir: V() });
      s.mouth.copy(mouth); s.dir.copy(face);
      if (tip) smoke.wisp(who, tip, dt);
      if (lift > 0.9) s.up += dt;
      else if (s.up > 0) { if (s.up > 0.15) smoke.breathe(b => { b.at.copy(s.mouth); b.dir.copy(s.dir); }, { big: big * Math.min(1.8, 0.75 + 0.3 * s.up), trick: still && Math.random() < 0.2 ? 'rings' : null, n: 2 + (Math.random() * 2 | 0) }); s.up = 0; }
    },
    // In a train the air goes along with you (trains.js, metroMesh.js): what is in it is moved as far as the car went.
    carry(dx, dy, dz) { for (const q of live) { q.x += dx; q.y += dy; q.z += dz; } },
    // Once a frame. wind(x, z) gives the air's own movement there; light: how bright the sky makes it.
    frame(dt, wind, light) {
      if (light) mat.uniforms.light.value.copy(light);
      for (let i = breaths.length - 1; i >= 0; i--) {
        const b = breaths[i]; b.t += dt;
        if (b.t < 0) continue;
        if (b.where(b) === false) { breaths.splice(i, 1); continue; }
        dir.copy(b.dir).normalize();
        if (b.trick) {                                    // the trick first, then what is left of the breath (a big O takes it all, and nothing hides it)
          facing(b);
          if (TRICKS[b.trick](b, dt)) { if (b.trick === 'hoop') { breaths.splice(i, 1); continue; } b.trick = null; b.t = -0.35; b.big *= 0.55; b.secs *= 0.7; }
          continue;
        }
        const u = b.t / b.secs; b.owed += dt * 30 * (0.6 + 0.4 * b.big);
        for (; b.owed >= 1; b.owed--) { const v = (1.45 - 0.8 * u) * (0.85 + Math.random() * 0.3), spread = 0.16; puff(b.at, b.vel.x + dir.x * v + rnd(spread), b.vel.y + dir.y * v - 0.12 + rnd(spread), b.vel.z + dir.z * v + rnd(spread), 1.7 + Math.random() * 1.1, 0.03, 0.34 + 0.16 * b.big, 0.2 + 0.07 * Math.min(2, b.big), 0.1, 2.1); }
        if (u >= 1) breaths.splice(i, 1);
      }
      let n = 0;
      for (let i = 0; i < live.length; i++) {
        const q = live[i]; q.t += dt;
        if (q.t >= q.life) { q.hoop = null; spare.push(q); continue; }
        live[n++] = q;
      }
      live.length = n;
      for (let i = hoops.length - 1; i >= 0; i--) if (hoops[i].broken || (hoops[i].t += dt) > HANG) hoops.splice(i, 1);
      mesh.visible = n > 0; geo.instanceCount = n;
      if (!n) return;
      const [wx, wz] = wind(live[n - 1].x, live[n - 1].z);
      for (let i = 0; i < n; i++) {
        const q = live[i], u = q.t / q.life, d = 1 - Math.exp(-q.drag * dt), curl = 0.05 * u;
        let size = q.a + (q.b - q.a) * Math.sqrt(u);
        if (q.to && q.t > q.turn) {                       // drawn back in: quicker the nearer, and smaller, like down a plughole
          const k = 1 - Math.exp(-dt * (3 + 14 * (q.t - q.turn))), dx = q.to.x - q.x, dy = q.to.y - q.y, dz = q.to.z - q.z, far = Math.hypot(dx, dy, dz);
          q.x += dx * k; q.y += dy * k; q.z += dz * k; size *= Math.min(1, 0.2 + far / 0.1);
          if (far < 0.012) q.t = q.life;
        } else {
          q.vx += (wx * q.air + curl * Math.sin(q.t * 3 + q.seed) - q.vx) * d; q.vz += (wz * q.air + curl * Math.cos(q.t * 2.6 + q.seed) - q.vz) * d; q.vy += (q.rise - q.vy) * d;
          q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        }
        at.setXYZW(i, q.x, q.y, q.z, 2 * size);
        const f = q.keep ? Math.min(1, (1 - u) / (1 - q.keep)) : (1 - u) * (1 - u * 0.5);
        how.setXY(i, q.thick * Math.min(1, q.t * 14) * f, q.seed);
      }
      at.needsUpdate = how.needsUpdate = true;
    },
  };
  return smoke;
}
