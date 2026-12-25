// Something over the paint of a bike that comes off, or goes on, where you point: mud under a hose, black out of a can (Seven Owners, chapters four and five). One small picture of the bike
// from its side says how much of it is where, and every material on the bike looks its own place up in that. Looks only. For a bike that stands still.
import * as THREE from 'three';

const W = 512, H = 288, Z0 = -0.95, Z1 = 0.95, Y0 = -0.03, Y1 = 1.04;      // the picture: 1.9 m long, 1.07 m high, in the bike's own meters
// g: a bike as D.bare is (fused). color: of the stuff. full: how much there is of it to begin with, at (z, y), 0 to 1, or a number. skip(material): leave this one alone.
export function coat(g, { color = 0x5a4632, full = 0, skip = () => false } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), map = new THREE.CanvasTexture(c); map.flipY = false;
  const u = { coatMap: { value: map }, coatIn: { value: new THREE.Matrix4() }, coatColor: { value: new THREE.Color(color) }, coatAll: { value: 1 } };
  const px = z => (z - Z0) / (Z1 - Z0) * W, py = y => (y - Y0) / (Y1 - Y0) * H, img = x.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = typeof full === 'number' ? full : full(Z0 + (i + 0.5) / W * (Z1 - Z0), Y0 + (j + 0.5) / H * (Y1 - Y0)), k = (j * W + i) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * Math.min(1, Math.max(0, v))); img.data[k + 3] = 255; }
  x.putImageData(img, 0, 0);
  // Where the bike is in the picture: a sample of its corners, to say how much is done.
  const at = [], p = new THREE.Vector3(), own = new Map(); g.updateMatrixWorld(true); u.coatIn.value.copy(g.matrixWorld).invert();
  g.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    const pos = o.geometry.attributes.position, mats = [].concat(o.material); if (mats.every(skip)) return;
    for (let i = 0; i < pos.count; i += Math.max(1, pos.count >> 7)) { p.fromBufferAttribute(pos, i); if (o.isInstancedMesh) { const M = new THREE.Matrix4(); o.getMatrixAt(i % o.count, M); p.applyMatrix4(M); } p.applyMatrix4(o.matrixWorld).applyMatrix4(u.coatIn.value); const a = Math.round(px(p.z)), b = Math.round(py(p.y)); if (a >= 0 && a < W && b >= 0 && b < H) at.push((b * W + a) * 4); }
    const over = mats.map(m0 => {
      const m = m0.userData.under ?? m0;                 // coated before: from what is under that
      if (skip(m)) return m0; if (own.has(m)) return own.get(m);
      const n = m.clone(), was = m.onBeforeCompile; own.set(m, n); n.userData = { ...m.userData, under: m };
      n.onBeforeCompile = (s, r) => {
        THREE.Material.prototype.onBeforeCompile.call(n, s, r); was?.call(n, s, r); Object.assign(s.uniforms, u);   // sky.js gives every material the light there
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 coatIn; varying vec3 vCoat;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n q = instanceMatrix * q;\n#endif\n vCoat = (coatIn * modelMatrix * q).xyz; }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D coatMap; uniform vec3 coatColor; uniform float coatAll; varying vec3 vCoat;')
          .replace('#include <color_fragment>', `#include <color_fragment>\n{ float k = texture2D(coatMap, vec2((vCoat.z - ${Z0.toFixed(3)}) / ${(Z1 - Z0).toFixed(3)}, (vCoat.y - ${Y0.toFixed(3)}) / ${(Y1 - Y0).toFixed(3)})).r; diffuseColor.rgb = mix(diffuseColor.rgb, coatColor, smoothstep(0.22, 0.6, k) * coatAll); }`);
      };
      n.customProgramCacheKey = () => `coat${m.customProgramCacheKey?.() ?? ''}`; return n;
    });
    o.material = Array.isArray(o.material) ? over : over[0];
  });
  return {
    // A soft round of it at (z, y), r meters across its half: k > 0 lays it on, k < 0 takes it off.
    dab(z, y, r, k) { const a = px(z), b = py(y), q = r / (Z1 - Z0) * W, f = x.createRadialGradient(a, b, 0, a, b, q), t = k > 0 ? '255,255,255' : '0,0,0', o = Math.min(1, Math.abs(k)); f.addColorStop(0, `rgba(${t},${o})`); f.addColorStop(0.55, `rgba(${t},${o * 0.75})`); f.addColorStop(1, `rgba(${t},0)`); x.fillStyle = f; x.fillRect(a - q, b - q, 2 * q, 2 * q); map.needsUpdate = true; },
    // How much of the bike has it on, 0 to 1.
    much() { const d = x.getImageData(0, 0, W, H).data; let n = 0; for (const i of at) if (d[i] > 105) n++; return n / Math.max(1, at.length); },
    // Where there is most still to do: [z, y] of a place that has it (or has not), or null.
    left(has = true) { const d = x.getImageData(0, 0, W, H).data, l = at.filter(i => d[i] > 105 === has); if (!l.length) return null; const i = l[Math.floor(Math.random() * l.length)] / 4; return [Z0 + (i % W) / W * (Z1 - Z0), Y0 + Math.floor(i / W) / H * (Y1 - Y0)]; },
    all(k) { u.coatAll.value = k; },
    // Where a look from somewhere meets the bike's middle, as [z, y] on the bike.
    aim(from, way) { const a = from.clone().applyMatrix4(u.coatIn.value), d = way.clone().transformDirection(u.coatIn.value); if (Math.abs(d.x) < 1e-4) return null; const t = -a.x / d.x; return t > 0 ? [a.z + d.z * t, a.y + d.y * t] : null; },
  };
}
