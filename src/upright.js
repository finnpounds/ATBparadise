// A phone held upright (Finn, 2026-12-25: "make it so you don't have to play landscape on the phone. vertical works a little better
// honestly"). A camera's fov is how much it sees up the screen, so on a tall one you would look down a slot: about 31° across, where a
// wide screen has 90. tallView(camera) shows more up and down there, and so more across, by the camera's own zoom: `camera.fov` stays what
// the game set it to, and camera.getEffectiveFOV() is what is really seen, for whoever turns angles into pixels. On a screen wider than
// it is tall nothing changes. No rendering.
const HOW = 0.6, MOST = Math.tan(50 * Math.PI / 180);   // guesses, by eye: how much of what is lost across is given back, and the most seen up the screen (100°)
export function zoomFor(fov, aspect) {
  if (aspect >= 1) return 1;
  const t = Math.tan(fov * Math.PI / 360);
  return t / Math.max(t, Math.min(MOST, t * aspect ** -HOW));
}
// camera.frame: looking through something (a viewfinder, binoculars, a scope): fov is then what is seen across that, and frame the share of the
// screen's height it takes up. 0 for the bare eye.
export function tallView(camera) {
  const plain = camera.updateProjectionMatrix;
  camera.frame = 0;
  camera.updateProjectionMatrix = function () { this.zoom = this.frame && this.aspect < 1 ? this.frame : zoomFor(this.fov, this.aspect); plain.call(this); };
  camera.updateProjectionMatrix();
  return camera;
}
// A phone held upright, as the styles have it (index.html, touch.js).
const phone = globalThis.matchMedia?.('(max-width: 600px) and (orientation: portrait)');
export const tallPhone = () => !!phone?.matches;
