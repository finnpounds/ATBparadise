// Everything a scene needs, got ready while its screen is black (Finn, 2026-12-24: "the start of the story where you initially ride through
// the town is running at super low framerate"; "fluidity and high frame rate are key"). A thing costs most the first time it is drawn: its
// shader is made, its shape and colours go to the graphics card, a bike gets its coarser shapes. A scene used to fade in at once and meet
// all that on the way, up to half a second at a time. So as a black is about to lift, the story stops there while the view goes out to where it
// is going, the ground is made as far as that, and whatever is within it is drawn once, whichever way he looks; then it lifts. On the same spot again that is two pictures.
import * as THREE from 'three';
import { inOneGo } from '../coarse.js';
import { CULL } from '../farland.js';

const MOST = 2500, GROUND = 50, PICTURES = 6;   // ms spent on the ground at the very most, ms of it a frame; then the most pictures (guesses)

// frame(): what goes on round about each frame anyway. ground(ms): makes ground that long, true while there is near ground to make.
export function createReadying({ S, renderer, scene, camera, seeing, frame, ground }) {
  const at = new THREE.Vector3();
  let since = 0, pictures = 0, last = '', wasBlack = true;
  // One picture of everything round here, whichever way the camera looks.
  const all = () => {
    const seen = [];
    scene.updateMatrixWorld();
    const look = o => {
      if (!o.visible) return;
      if (o.frustumCulled && o.geometry) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const b = o.geometry.boundingSphere;
        if (at.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(camera.position) - b.radius * o.matrixWorld.getMaxScaleOnAxis() < CULL.reach) { o.frustumCulled = false; seen.push(o); }
      }
      for (const c of o.children) look(c);
    };
    look(scene);
    try { renderer.render(scene, camera); } finally { for (const o of seen) o.frustumCulled = true; }
  };
  return {
    most: MOST, took: 0,
    // Once a frame, after the story has moved. True while the black is held: the story then stays where it is.
    get holding() { return since > 0; },
    frame(dt) {
      if (!since) {
        const lifts = wasBlack && S.dark < 1;
        wasBlack = S.dark >= 1;
        if (!lifts) return false;
        since = performance.now(); pictures = 0; last = '';
      }
      S.el.black.style.opacity = 1;
      seeing.pass();                                   // these frames say nothing about how fast the machine is, and the view is out at once
      frame(dt);
      if (ground(GROUND) && performance.now() - since < this.most) return true;
      inOneGo(true);
      try { all(); } finally { inOneGo(false); }
      const { programs, memory } = renderer.info, now = `${programs.length} ${memory.geometries} ${memory.textures}`, same = now === last;
      last = now;
      if (!same && ++pictures < PICTURES) return true;
      this.took = Math.round(performance.now() - since);   // for the console: day.readying.took
      since = 0;
      S.dark = S.dark;                                 // and the page's black goes by the story's again
      return true;
    },
  };
}
