// Health bars and the numbers that jump off things. All of them are one mesh of little cards that face you, drawn in one go.
import * as THREE from 'three';
import { BENT } from './scenery.js';

const GLYPHS = '0123456789!+', MOST = 420, rnd = (a, b) => a + Math.random() * (b - a);
export function createBars(scene) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 96; const g = cv.getContext('2d'); g.font = '900 78px "Lilita One", Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const cw = 1024 / (GLYPHS.length + 1);
  const paint = () => { g.clearRect(0, 0, 1024, 96); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, 96); g.lineWidth = 14; g.strokeStyle = '#000'; [...GLYPHS].forEach((c, i) => { const x = (i + 1.5) * cw; g.strokeText(c, x, 50); g.fillText(c, x, 50); }); }; paint();
  const tex = new THREE.CanvasTexture(cv); document.fonts?.load?.('400 78px "Lilita One"').then(() => { g.font = '400 82px "Lilita One", sans-serif'; paint(); tex.needsUpdate = true; }).catch(() => {});
  const geo = new THREE.InstancedBufferGeometry(), at = new Float32Array(MOST * 4), size = new Float32Array(MOST * 4), col = new Float32Array(MOST * 4); geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const A = [['at', at], ['size', size], ['tint', col]].map(([n, a]) => { const b = new THREE.InstancedBufferAttribute(a, 4); b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, b); return b; });
  // at: where, and how far to the side of it; size: wide, high, up from it, which picture
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, uniforms: { map: { value: tex } }, vertexShader: `attribute vec4 at, size, tint; varying vec2 u; varying vec4 c; ${BENT} void main() { vec4 v = bent( viewMatrix * vec4( at.xyz, 1.0 ) ); float k = max( 1.0, - v.z * 0.045 ); v.xy += vec2( position.x * size.x + at.w, position.y * size.y + size.z ) * k; v.z += 1.2; gl_Position = projectionMatrix * v; u = vec2( ( size.w + 0.5 + position.x * ( size.w > 0.5 ? 1.0 : 0.5 ) ) / ${(GLYPHS.length + 1).toFixed(1)}, position.y + 0.5 ); c = tint; }`, fragmentShader: 'uniform sampler2D map; varying vec2 u; varying vec4 c; void main() { vec4 t = texture2D( map, u ); if ( t.a < 0.05 ) discard; gl_FragColor = vec4( t.rgb * c.rgb, t.a * c.a ); }' });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 20; scene.add(mesh); let n = 0; const nums = [], c = new THREE.Color();
  const card = (x, y, z, side, w, h, up, pic, color, alpha = 1) => { if (n >= MOST) return; const k = n++ * 4; c.set(color); at[k] = x; at[k + 1] = y; at[k + 2] = z; at[k + 3] = side; size[k] = w; size[k + 1] = h; size[k + 2] = up; size[k + 3] = pic; col[k] = c.r ** 0.4545; col[k + 1] = c.g ** 0.4545; col[k + 2] = c.b ** 0.4545; col[k + 3] = alpha; };
  return {
    // Damage done, off robot r. The same robot hit again at once adds to its number, so a stream of fire counts up.
    num(r, x, y, z, dmg, crit) { const was = nums.find(q => q.r === r && q.t < 0.3 && q.crit === crit); if (was) { was.v += dmg; was.t = Math.min(was.t, 0.08); was.pop = 1; Object.assign(was, { x, z }); return; } if (nums.length > 46) nums.shift(); nums.push({ r, x: x + rnd(-0.4, 0.4), y, z: z + rnd(-0.4, 0.4), v: dmg, t: 0, crit, side: rnd(-0.5, 0.5), pop: 1 }); },
    begin() { n = 0; },
    // wide: metres; old: where the health was a moment ago, which drains after it
    bar(x, y, z, k, old, wide, color) { card(x, y, z, 0, wide + 0.12, 0.26, 0, 0, 0x14101c, 0.8); if (old > k) card(x, y, z, -wide / 2 + wide * (k + old) / 2, wide * (old - k), 0.15, 0, 0, 0xfff1d0); card(x, y, z, -wide / 2 + wide * k / 2, wide * Math.max(k, 0.001), 0.15, 0, 0, color); },
    end(dt) {
      for (let i = nums.length; i--;) { const q = nums[i]; q.t += dt; q.pop *= Math.exp(-14 * dt); if (q.t > 0.85) { nums.splice(i, 1); continue; } const s = `${Math.max(1, Math.round(q.v))}${q.crit ? '!' : ''}`, big = (q.crit ? 0.95 : 0.62) * (1 + 0.7 * q.pop) * Math.min(1.35, 0.85 + q.v / 400), a = 1 - Math.max(0, (q.t - 0.55) / 0.3), up = 0.5 + 2.1 * (1 - (1 - q.t / 0.85) ** 3); [...s].forEach((ch, j) => card(q.x, q.y, q.z, q.side + (j - (s.length - 1) / 2) * big * 0.56, big * 0.92, big * 1.12, up, GLYPHS.indexOf(ch) + 1, q.crit ? 0xffd23c : 0xffffff, a)); }
      geo.instanceCount = n; for (const b of A) { b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; }
    },
  };
}
