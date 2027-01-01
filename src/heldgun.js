// A gun in your own hands in first person, before the camera (x right, y up, the camera at the origin looking along -z), with aimhands.js's two hands on it:
// quick hands and the cans (activities.js), and the clubs (clubgames.js). A long gun is one from its butt at your shoulder to its front sight: stock, grip,
// receiver, fore-end, barrel, and whatever works it (Finn, 2027-01-01: "If you do a rifle, like it changes into a pistol for first person"). Looks only.
import * as THREE from 'three';
import { gunShape } from './gunshapes.js';
import { shown } from './showing.js';

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const M = { steel: flat(0x2a2b2e), wood: flat(0x8a5a2b), gold: flat(0xb8893a), black: flat(0x161616), silver: flat(0xb9bcc0), white: flat(0xffffff) };
const SHORT = ['revolver', 'dart', 'flare'];
// Held to the shoulder, not out at arm's length. Before you look down it, such a gun is carried lower and to the right, its side to you, so you see its length.
export const isLong = g => !(SHORT.includes(g.look) || g.look === 'blowgun' || (g.type === 'pistol' && !g.grip));
export const LOWERED = { x: 0.15, y: -0.045, yaw: 0.17, pitch: 0.035 };    // guesses

// g: gear.js's (id with it), its type 'rifle' or 'shotgun' for a long gun of your locker's. Returns what moves on it: a lever or a pump arm (turned about x), a shotgun's slide (pulled back along z), or null.
export function buildHeld(group, g) {
  group.clear();
  const box = (w, h, d, mat, x, y, z, parent = group) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const tube = (r, from, to, mat, x, y, parent = group) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, from - to, 10), mat); m.rotation.x = Math.PI / 2; m.position.set(x, y, (from + to) / 2); parent.add(m); return m; };
  if (g.toy) {                                     // the toys and the flare gun are the same shapes as from outside, turned round to point away
    const q = new THREE.Group(), long = isLong(g); gunShape(q, g.look, g.hue); q.rotation.y = Math.PI; if (long) q.scale.set(0.5, 0.5, 1.25); q.position.set(long ? 0.045 : 0.01, long ? -0.115 : -0.12, long ? -0.46 : -0.64); group.add(shown(q)); return null;
  }
  if (g.look === 'revolver') {                     // the back of the frame and hammer, the cylinder, a long barrel past it
    box(0.016, 0.018, 0.2, M.steel, 0.01, -0.08, -0.82); box(0.036, 0.036, 0.045, M.steel, 0.01, -0.088, -0.69);
    box(0.022, 0.04, 0.03, M.steel, 0.01, -0.088, -0.65); box(0.008, 0.016, 0.01, M.steel, 0.01, -0.062, -0.635);
    box(0.026, 0.08, 0.035, M.wood, 0.01, -0.14, -0.635).rotation.x = -0.35; box(0.004, 0.01, 0.006, M.steel, 0.01, -0.066, -0.91);
    return null;
  }
  if (g.look === 'blowgun') { box(0.02, 0.02, 1.5, M.black, 0, -0.075, -0.95); box(0.034, 0.034, 0.05, M.wood, 0, -0.075, -0.22); return null; }
  if (g.look === 'crossbow') {                     // the rail and stock, the limbs across the front, a string back from their tips and the bolt
    box(0.03, 0.035, 0.6, M.black, 0.02, -0.095, -0.5); box(0.034, 0.07, 0.2, M.black, 0.02, -0.12, -0.22);
    for (const s of [-1, 1]) { box(0.24, 0.022, 0.03, M.steel, 0.02 + s * 0.12, -0.085, -0.73).rotation.y = -s * 0.28; box(0.25, 0.003, 0.003, M.wood, 0.02 + s * 0.12, -0.078, -0.63).rotation.y = s * 0.24; }
    box(0.006, 0.006, 0.42, M.gold, 0.02, -0.074, -0.72); box(0.022, 0.03, 0.12, M.steel, 0.02, -0.045, -0.4);
    return null;
  }
  if (g.type === 'pistol') {                       // held out at arm's length, under the targets: the back of the slide and the grip
    box(0.026, 0.03, 0.17, M.black, 0.01, -0.085, -0.72);
    box(0.024, 0.075, 0.035, M.black, 0.01, -0.13, -0.66).rotation.x = -0.25;
    box(0.004, 0.008, 0.004, M.black, 0.01, -0.067, -0.8);   // the front sight
    return null;
  }
  // A long gun, shouldered. X, Y: the barrel's line. The right hand is on the wrist of the stock, the left under the fore-end (aimGrip).
  const X = 0.045, Y = -0.075, shot = g.type === 'shotgun', works = g.type === 'lever' || g.action === 'lever', dark = g.kind === 'semi-auto', stock = dark ? M.black : M.wood;
  const metal = g.id === 'ryder' || g.id === 'henry' ? M.gold : shot && !dark && g.kind !== 'pump' ? M.silver : M.steel;
  box(0.036, 0.085, 0.2, stock, X, Y - 0.1, -0.17).rotation.x = 0.2;                       // the butt, back to the shoulder
  box(0.034, 0.044, 0.17, stock, X, Y - 0.045, -0.325).rotation.x = 0.24;                      // the wrist
  box(0.03, 0.05, 0.2, metal, X, Y - 0.012, -0.47);                                           // the receiver
  if (!works) { box(0.005, 0.004, 0.07, M.black, X, Y - 0.062, -0.43); box(0.005, 0.028, 0.004, M.black, X, Y - 0.05, -0.465); }   // the trigger guard
  if (g.look === 'tommy') {                        // its long straight magazine, the fore-end and the fat end of the barrel
    box(0.022, 0.17, 0.04, M.steel, X, Y - 0.115, -0.53); box(0.034, 0.034, 0.24, M.wood, X, Y - 0.022, -0.71);
    tube(0.012, -0.56, -1.14, M.steel, X, Y); tube(0.017, -1.08, -1.16, M.black, X, Y); box(0.004, 0.014, 0.004, M.steel, X, Y + 0.018, -1.1);
    return null;
  }
  if (shot) {
    const slide = new THREE.Group(), beside = g.kind === 'side-by-side', far = beside ? -1.16 : -1.38;
    if (g.kind === 'pump') { tube(0.012, -0.56, far, M.steel, X, Y); tube(0.011, -0.56, -1.0, M.steel, X, Y - 0.026); group.add(slide); tube(0.021, -0.58, -0.77, M.wood, X, Y - 0.026, slide); }
    else if (dark) { tube(0.012, -0.56, far, M.steel, X, Y); box(0.036, 0.042, 0.34, M.black, X, Y - 0.024, -0.74); }
    else { for (const s of [-1, 1]) tube(0.012, -0.56, far, M.steel, X + (beside ? s * 0.0125 : 0), Y - 0.008 + (beside ? 0 : s * 0.0125)); box(0.038, 0.032, 0.28, M.wood, X, Y - 0.036, -0.71); }
    box(0.005, 0.005, 0.005, M.white, X, Y + 0.018, far + 0.02);                              // the bead
    return g.kind === 'pump' ? shown(slide) : null;
  }
  const end = g.type === 'rifle' ? -1.38 : -1.28;                     // a little longer than life: seen from behind, a barrel looks short
  tube(g.id === 'sharps' ? 0.014 : 0.011, -0.56, end, M.steel, X, Y);
  box(0.003, 0.014, 0.003, M.steel, X, Y + 0.014, end + 0.02); box(0.016, 0.01, 0.004, M.steel, X, Y + 0.016, -0.6);   // the front sight and the back one
  if (g.type !== 'pump') box(0.034, 0.036, g.type === 'rifle' ? 0.36 : 0.3, M.wood, X, Y - 0.022, g.type === 'rifle' ? -0.75 : -0.72);   // the fore-end
  if (works) tube(0.008, -0.85, end + 0.08, M.steel, X, Y - 0.019);                            // the tube under the barrel
  if (g.type === 'rifle') {                        // a glass on it, on two rings
    tube(0.012, -0.34, -0.6, M.black, X, Y + 0.04); tube(0.017, -0.56, -0.63, M.black, X, Y + 0.04); tube(0.015, -0.32, -0.37, M.black, X, Y + 0.04);
    for (const z of [-0.42, -0.53]) box(0.012, 0.022, 0.014, M.black, X, Y + 0.022, z);
    if (!works && g.action !== 'semi' && g.action !== 'single') { box(0.03, 0.007, 0.007, M.silver, X + 0.026, Y, -0.43); box(0.013, 0.013, 0.013, M.black, X + 0.044, Y - 0.004, -0.43); }   // the bolt's handle
  }
  if (works) {
    const pivot = new THREE.Group(); pivot.position.set(X, Y - 0.04, -0.48); group.add(pivot);
    box(0.008, 0.008, 0.12, M.steel, 0, -0.028, 0.06, pivot); box(0.008, 0.035, 0.008, M.steel, 0, -0.012, 0.12, pivot); box(0.008, 0.03, 0.008, M.steel, 0, -0.014, 0, pivot);
    return g.type === 'lever' ? shown(pivot) : null;
  }
  if (g.type === 'pump') {                         // the pump arm under the barrel, swinging down and back
    const pivot = new THREE.Group(); pivot.position.set(X, Y - 0.018, -1.0); group.add(pivot);
    box(0.032, 0.03, 0.34, M.wood, 0, -0.01, 0.19, pivot);
    return shown(pivot);
  }
  return null;
}
