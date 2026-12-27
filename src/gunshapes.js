// What a thing to shoot with looks like from outside, in somebody's hands: the paintballers' (paintgame.js) and your own in a saddle, a boat or the air
// (mounted.js). Plain shapes pointing along +z from the grip at the origin, y up; look is paintball.js paintGun's. string false: a slingshot's or a bow's own
// bands are left off, for whoever draws them back (tipsOf says where they are tied).
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), lam = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
export const tipsOf = look => look === 'sling' ? [[0.055, 0.12, 0.01], [-0.055, 0.12, 0.01]] : look === 'bow' ? [[0, 0.62, -0.1], [0, -0.62, -0.1]] : null;
const stick = (g, a, b, r, color) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), new THREE.MeshLambertMaterial({ color })); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); return m; };
const round = (g, r, color, x, y, z, s = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.scale.set(...s); g.add(m); return m; };
const box = (g, w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(color)); m.position.set(x, y, z); g.add(m); return m; };
export function gunShape(g, look, color, string = true) {
  const black = 0x1d1f23, wood = 0x7a4d26;
  if (look === 'marker') { box(g, 0.05, 0.08, 0.3, black, 0, 0.02, 0.06); stick(g, V(0, 0.03, 0.2), V(0, 0.03, 0.5), 0.014, 0x2a2d31); round(g, 0.075, color, 0, 0.12, 0.05, [0.72, 0.75, 1.25]); box(g, 0.03, 0.05, 0.05, black, 0, 0.065, 0.06); stick(g, V(0, -0.02, -0.08), V(0, -0.05, -0.3), 0.036, 0xb9bcc0); box(g, 0.035, 0.12, 0.045, black, 0, -0.07, 0.0); }
  else if (look === 'pistol') { box(g, 0.035, 0.05, 0.2, 0x3c4246, 0, 0.03, 0.07); box(g, 0.03, 0.11, 0.045, black, 0, -0.04, 0); box(g, 0.04, 0.02, 0.05, color, 0, 0.065, 0.12); }
  else if (look === 'revolver') { stick(g, V(0, 0.045, 0.02), V(0, 0.045, 0.24), 0.011, 0x3c4246); stick(g, V(0, 0.035, -0.02), V(0, 0.035, 0.05), 0.026, 0x3c4246); box(g, 0.022, 0.05, 0.03, black, 0, 0.03, -0.04); box(g, 0.008, 0.025, 0.012, black, 0, 0.065, -0.055); stick(g, V(0, 0, -0.05), V(0, -0.09, -0.075), 0.016, wood); box(g, 0.024, 0.024, 0.02, color, 0, 0.045, 0.235); }
  else if (look === 'tommy') { stick(g, V(0, 0.03, 0.1), V(0, 0.03, 0.52), 0.012, black); box(g, 0.04, 0.06, 0.3, 0x2a2d31, 0, 0.02, 0.08); box(g, 0.026, 0.2, 0.045, 0x2a2d31, 0, -0.09, 0.14); box(g, 0.032, 0.03, 0.18, wood, 0, 0.005, 0.31); box(g, 0.034, 0.06, 0.24, wood, 0, -0.02, -0.2); box(g, 0.03, 0.03, 0.03, color, 0, 0.03, 0.52); }
  else if (look === 'crossbow') { box(g, 0.034, 0.04, 0.52, black, 0, 0.01, 0.12); box(g, 0.036, 0.09, 0.16, black, 0, -0.015, -0.2); for (const s of [-1, 1]) { stick(g, V(0, 0.025, 0.36), V(s * 0.25, 0.025, 0.27), 0.013, 0x3c4246); stick(g, V(s * 0.25, 0.025, 0.27), V(0, 0.035, 0.02), 0.003, 0xf5f5f0); } stick(g, V(0, 0.04, 0.02), V(0, 0.04, 0.4), 0.006, 0xd9a441); round(g, 0.035, color, 0, 0.04, 0.42); box(g, 0.02, 0.03, 0.1, black, 0, 0.065, 0.02); }
  else if (look === 'blowgun') { stick(g, V(0, 0.06, -0.3), V(0, 0.06, 0.85), 0.012, black); stick(g, V(0, 0.06, -0.32), V(0, 0.06, -0.26), 0.02, wood); stick(g, V(0, 0.06, 0.8), V(0, 0.06, 0.86), 0.016, color); }
  else if (look === 'sling') { stick(g, V(0, -0.09, 0), V(0, 0.03, 0), 0.016, wood); for (const s of [-1, 1]) { stick(g, V(0, 0.03, 0), V(s * 0.055, 0.12, 0.01), 0.011, wood); if (string) stick(g, V(s * 0.055, 0.12, 0.01), V(0, 0.09, -0.12), 0.005, 0xd9a441); } if (string) round(g, 0.04, color, 0, 0.09, -0.13); }
  else if (look === 'bow') { for (const s of [-1, 1]) { stick(g, V(0, 0, 0.03), V(0, s * 0.35, 0), 0.013, wood); stick(g, V(0, s * 0.35, 0), V(0, s * 0.62, -0.1), 0.01, wood); if (string) stick(g, V(0, s * 0.62, -0.1), V(0, 0, -0.1), 0.003, 0xf5f5f0); } if (string) { stick(g, V(0, 0.03, -0.1), V(0, 0.03, 0.5), 0.005, 0xe8e4d8); round(g, 0.025, color, 0, 0.03, 0.5); } }
  else {
    const two = look === 'shotgun'; box(g, 0.035, 0.07, 0.3, wood, 0, -0.03, -0.18); box(g, 0.036, 0.05, 0.2, black, 0, 0.02, 0.04); box(g, 0.034, 0.035, 0.24, wood, 0, 0, 0.24);
    stick(g, V(0, 0.03, 0.12), V(0, 0.03, 0.68), two ? 0.016 : 0.01, black); if (two) stick(g, V(0, 0, 0.12), V(0, 0, 0.66), 0.014, black); if (look === 'rifle') stick(g, V(0, 0.08, -0.05), V(0, 0.08, 0.2), 0.02, black);
    box(g, 0.03, 0.03, 0.04, color, 0, 0.03, 0.68);
  }
}
