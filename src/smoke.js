// Smoke: off the lit end of a cigarette, breathed out after a drag, rings blown by whoever takes a long one (Finn, 2026-12-22: "another
// pass on like the drinking and smoking animation mechanics"). Soft round puffs that spread, thin out and go off down the wind, all of
// everybody's in one draw call. They are as light as the sky is, so at night they don't glow. Looks only.
import * as THREE from 'three';

const MOST = 320, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function createSmoke(scene) {
  const plane = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
  geo.index = plane.index; geo.setAttribute('position', plane.attributes.position); geo.setAttribute('uv', plane.attributes.uv);
  const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), how = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 2), 2);
  at.setUsage(THREE.DynamicDrawUsage); how.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('puff', at); geo.setAttribute('how', how); geo.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { light: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: `attribute vec4 puff; attribute vec2 how; varying vec2 vAt; varying float vA; varying float vS;
      void main() { vAt = uv * 2.0 - 1.0; vA = how.x; vS = how.y; vec4 p = viewMatrix * vec4(puff.xyz, 1.0);
        vA *= smoothstep(0.03, 0.16, -p.z); // thins out right in front of the eye
        p.xy += position.xy * puff.w; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 light; varying vec2 vAt; varying float vA; varying float vS;
      void main() { float r = length(vAt), a = atan(vAt.y, vAt.x) + vS;
        float lumpy = 0.5 + 0.22 * sin(a * 3.0 + vS * 7.0 + r * 4.0) + 0.16 * sin(vAt.x * 5.0 + vS * 11.0) * sin(vAt.y * 4.0 - vS * 5.0);
        float soft = 1.0 - smoothstep(0.1, 1.0, r + 0.25 * (0.5 - lumpy)); soft *= soft;
        float alpha = vA * soft * (0.6 + 0.8 * lumpy);
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(light * (0.92 + 0.12 * vAt.y), alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false; scene.add(mesh);
  // Each puff: where, how it moves, how old, how long it lasts, its size at first and last, how thick.
  const live = [], spare = [], breaths = [];
  const puff = (p, vx, vy, vz, life, a, b, thick, rise = 0.12, drag = 1.6) => {
    const q = live.length >= MOST ? live.shift() : spare.pop() ?? {};
    Object.assign(q, { x: p.x, y: p.y, z: p.z, vx, vy, vz, t: 0, life, a, b, thick, rise, drag, seed: Math.random() * 6.28 }); live.push(q);
  };
  const dir = V(), side = V(), up = V(), hub = V(), wisps = new WeakMap(), rnd = k => (Math.random() - 0.5) * k;
  const them = new WeakMap(), smoke = {
    mesh, get count() { return live.length; },
    // The thread off a lit end, asked for each frame by whoever holds it (who: any object, to keep its own time).
    wisp(who, tip, dt, k = 1) {
      let w = (wisps.get(who) ?? Math.random()) + dt * 15;
      for (; w >= 1; w--) puff(tip, rnd(0.03), 0.2 + rnd(0.05), rnd(0.03), 1.5 + Math.random() * 0.8, 0.008, 0.1 * k, 0.2 * k, 0.16, 0.9);
      wisps.set(who, w);
    },
    // A breath out: mouth and face are asked again each frame, since whoever it is may be moving ({ at, dir } filled in by where(out)).
    // big: 1 a drag, more for a long one, a joint or a vape. rings: three of them first.
    breathe(where, { big = 1, wait = 0.3, rings = false } = {}) { if (breaths.length < 12) breaths.push({ where, big, t: -wait, secs: 0.75 + 0.55 * Math.min(2, big), owed: 0, rings: rings ? 3 : 0, at: V(), dir: V(0, 0, 1) }); },
    // Somebody else's, asked for each frame they are in view: the thread off the lit end (tip, null for a vape), and a breath out as the
    // hand comes down from a drag (lift, 0 to 1). mouth and dir are in the world; big as for breathe().
    follow(who, { tip = null, mouth, dir: face, lift = 0, big = 1 }, dt) {
      let s = them.get(who);
      if (!s) them.set(who, s = { up: 0, mouth: V(), dir: V() });
      s.mouth.copy(mouth); s.dir.copy(face);
      if (tip) smoke.wisp(who, tip, dt);
      if (lift > 0.9) s.up += dt;
      else if (s.up > 0) { if (s.up > 0.15) smoke.breathe(b => { b.at.copy(s.mouth); b.dir.copy(s.dir); }, { big: big * Math.min(1.8, 0.75 + 0.3 * s.up) }); s.up = 0; }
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
        if (b.rings) {                                    // out and up, one after another, each opening as it goes
          if (b.t > 0.55 * (3 - b.rings)) {
            b.rings--; dir.y += 0.25; dir.normalize(); side.set(dir.z, 0, -dir.x).normalize(); up.crossVectors(dir, side);
            for (let j = 0; j < 14; j++) { const c = Math.cos(j / 14 * 6.283), s = Math.sin(j / 14 * 6.283); hub.copy(b.at).addScaledVector(side, 0.022 * c).addScaledVector(up, 0.022 * s);
              puff(hub, dir.x * 0.85 + (side.x * c + up.x * s) * 0.12, dir.y * 0.85 + (side.y * c + up.y * s) * 0.12, dir.z * 0.85 + (side.z * c + up.z * s) * 0.12, 2.1, 0.026, 0.09, 0.42, 0.03, 0.9); }
            if (!b.rings) { b.t = -0.35; b.big *= 0.6; }
          }
          continue;
        }
        const u = b.t / b.secs; b.owed += dt * 30 * (0.6 + 0.4 * b.big);
        for (; b.owed >= 1; b.owed--) { const v = (1.45 - 0.8 * u) * (0.85 + Math.random() * 0.3), spread = 0.16; puff(b.at, dir.x * v + rnd(spread), dir.y * v - 0.12 + rnd(spread), dir.z * v + rnd(spread), 1.7 + Math.random() * 1.1, 0.03, 0.34 + 0.16 * b.big, 0.2 + 0.07 * Math.min(2, b.big), 0.1, 2.1); }
        if (u >= 1) breaths.splice(i, 1);
      }
      let n = 0;
      for (let i = 0; i < live.length; i++) {
        const q = live[i]; q.t += dt;
        if (q.t >= q.life) { spare.push(q); continue; }
        live[n++] = q;
      }
      live.length = n; mesh.visible = n > 0; geo.instanceCount = n;
      if (!n) return;
      const [wx, wz] = wind(live[n - 1].x, live[n - 1].z);
      for (let i = 0; i < n; i++) {
        const q = live[i], u = q.t / q.life, d = 1 - Math.exp(-q.drag * dt), curl = 0.05 * u;
        q.vx += (wx * 0.8 + curl * Math.sin(q.t * 3 + q.seed) - q.vx) * d; q.vz += (wz * 0.8 + curl * Math.cos(q.t * 2.6 + q.seed) - q.vz) * d; q.vy += (q.rise - q.vy) * d;
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        at.setXYZW(i, q.x, q.y, q.z, 2 * (q.a + (q.b - q.a) * Math.sqrt(u)));
        how.setXY(i, q.thick * Math.min(1, q.t * 14) * (1 - u) * (1 - u * 0.5), q.seed);
      }
      at.needsUpdate = how.needsUpdate = true;
    },
  };
  return smoke;
}
