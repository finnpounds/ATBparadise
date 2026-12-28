// The outline round the part you are on, going round the bike (workshop.js, "Around the bike"). The part alone is drawn white on a sheet of its
// own, and the edge of what is white there is drawn over the picture in cream: so it shows through whatever is in front, and works on a spoke as well
// as a frame. A place still empty on a bike in the stand is outlined where its part would go.
import * as THREE from 'three';

const WIDTH = 2.6;   // of the line, in CSS pixels. By eye
export function createGlow(renderer) {
  const parts = new THREE.Scene(), white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false });
  const sheet = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthBuffer: false }), size = new THREE.Vector2(), clear = new THREE.Color();
  const over = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { sheet: { value: sheet.texture }, px: { value: new THREE.Vector2() }, color: { value: new THREE.Color().setRGB(1, 0.93, 0.78) }, fill: { value: 0.2 } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 at; uniform sampler2D sheet; uniform vec2 px; uniform vec3 color; uniform float fill;
      void main() { float on = texture2D(sheet, at).r, near = 0.;
        for (int i = 0; i < 12; i++) { float a = float(i) * .5236; near = max(near, texture2D(sheet, at + vec2(cos(a), sin(a)) * px).r); }
        gl_FragColor = vec4(color, max(near * (1. - on), on * fill)); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), over), flat = new THREE.Scene(), eye = new THREE.Camera();
  quad.frustumCulled = false;
  flat.add(quad);
  let drawnOf = null;
  return {
    // groups: what to outline, from the bike as it stands; others: the groups of every other part, which may hang inside these. key: what they are, so they are gathered once.
    of(groups, others, key) {
      if (key === drawnOf) return;
      drawnOf = key;
      parts.clear();
      const gather = o => {
        if (others.has(o)) return;
        const m = o.material;
        if (o.isMesh && !(Array.isArray(m) ? m[0] : m).transparent) {
          const c = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, white, o.count) : new THREE.Mesh(o.geometry, white);
          if (o.isInstancedMesh) c.instanceMatrix = o.instanceMatrix;
          c.matrixAutoUpdate = c.frustumCulled = false;
          o.updateWorldMatrix(true, false);
          c.matrix.copy(o.matrixWorld);
          parts.add(c);
        }
        o.children.forEach(gather);
      };
      groups.forEach(gather);
    },
    draw(camera, beat) {
      if (!parts.children.length) return;
      renderer.getDrawingBufferSize(size);
      if (sheet.width !== size.x || sheet.height !== size.y) sheet.setSize(size.x, size.y);
      const auto = renderer.autoClear, was = renderer.getRenderTarget(), alpha = renderer.getClearAlpha(), k = WIDTH * renderer.getPixelRatio();
      renderer.getClearColor(clear);
      over.uniforms.px.value.set(k / size.x, k / size.y);
      over.uniforms.fill.value = 0.05 + 0.04 * Math.sin(beat * 4);   // hardly any: you are looking at the part, and its colour is its own
      renderer.setRenderTarget(sheet);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(parts, camera);
      renderer.setRenderTarget(was);
      renderer.setClearColor(clear, alpha);
      renderer.autoClear = false;
      renderer.render(flat, eye);
      renderer.autoClear = auto;
    },
  };
}
