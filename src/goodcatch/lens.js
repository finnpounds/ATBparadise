// The picture Good Catch is seen through: smooth edges, a soft glow, the far side of the park a little out of focus, and its color. It keeps itself quick: where frames take
// too long it draws fewer pixels, a step at a time, and never goes back up (a picture that keeps changing its mind is worse than a soft one).
//
//   const L = createLens(renderer)      L.draw(scene, camera, dt, { focus }); L.size(w, h); L.info: { ms, scale, calls, triangles }
import * as THREE from 'three';

const SLOW = 18.2, STEPS = [1, 0.85, 0.7, 0.58];          // ms a frame that is too long; shares of the full picture. Guesses, not timed on Finn's Mac
const MOST = 3.7e6;                                       // pixels, at first
export function createLens(renderer) {
  let W = 1, H = 1, step = 0, rt = null, sum = 0, n = 0, settle = 90;
  const info = { ms: 0, scale: 1, calls: 0, triangles: 0 };
  const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, z: { value: null }, px: { value: new THREE.Vector2() }, focus: { value: 2.2 }, near: { value: 0.03 }, far: { value: 4000 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D t,z; uniform vec2 px; uniform float focus,near,far;
    float dist(vec2 p){ float d=texture2D(z,p).x*2.-1.; return 2.*near*far/(far+near-d*(far-near)); }
    float coc(float d){ return d>7.? clamp((1./focus-1./d)*7.*smoothstep(7.,60.,d),0.,3.2):0.; }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ float r=coc(dist(u)); vec3 c=texture2D(t,u).rgb;
      if(r>.3){ vec3 s=c; float n=1.; for(int i=1;i<14;i++){ float a=float(i)*2.39996, q=sqrt(float(i)/14.)*r; vec2 p=u+vec2(cos(a),sin(a))*q*px*1.6; float k=step(6.5,dist(p)); s+=min(textureLod(t,p,.7).rgb,vec3(6.))*k; n+=k; } c=s/n; }
      vec3 b=vec3(0.); for(int l=3;l<8;l++) b+=max(textureLod(t,u,float(l)).rgb-.95,0.)*(l<5?.12:.10); c+=min(b,vec3(.55));
      c=aces(c*.79); c=pow(c,vec3(1./2.2)); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.12); c=mix(c,c*vec3(1.03,1.,.95),.7); vec2 v=u-.5; c*=1.-.28*dot(v,v); gl_FragColor=vec4(c,1.); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), flat = new THREE.Scene(), eye = new THREE.Camera();
  quad.frustumCulled = false; flat.add(quad);
  function build() {
    const full = Math.min(devicePixelRatio || 1, 2), cap = Math.min(1, Math.sqrt(MOST / (W * H * full * full))), k = full * cap * STEPS[step], w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k));
    rt?.depthTexture.dispose(); rt?.dispose();
    rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    renderer.setPixelRatio(full * cap); renderer.setSize(W, H);
    mat.uniforms.t.value = rt.texture; mat.uniforms.z.value = rt.depthTexture; mat.uniforms.px.value.set(1 / w, 1 / h); info.scale = STEPS[step]; info.size = `${w} × ${h}`;
    settle = 60; sum = n = 0;
  }
  function draw(scene, camera, dt, { focus = 2.2, steady = false } = {}) {
    mat.uniforms.focus.value = focus; mat.uniforms.near.value = camera.near; mat.uniforms.far.value = camera.far;
    renderer.setRenderTarget(rt); renderer.render(scene, camera); info.calls = renderer.info.render.calls; info.triangles = renderer.info.render.triangles;
    renderer.setRenderTarget(null); renderer.render(flat, eye);
    if (steady || dt > 0.2) return;                        // held still for a test, or the page was away
    if (settle-- > 0) return;
    sum += dt; if (++n < 60) return;
    info.ms = sum / n * 1000; sum = n = 0;
    if (info.ms > SLOW && step < STEPS.length - 1) { step++; build(); }
  }
  return { draw, size(w, h) { W = w; H = h; build(); }, info };
}
