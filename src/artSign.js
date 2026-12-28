// The small sign beside a sculpture or a light room: a low post and a card tipped back to be read, with the title, who made it, what it is made of and one short line.
// One for all of them: signFor({ title, by, of, line }) is a group with its foot at 0, 0, 0 that is read from +z. The card is a picture 512 by 320, so make it when somebody is near and take() it away when not.
import * as THREE from 'three';

export const SIGN = { wide: 0.5, tall: 0.3125, up: 0.52, tip: 0.75 };   // m, and how far back it leans
const steel = new THREE.MeshLambertMaterial({ color: 0x4b5155, flatShading: true });
const post = new THREE.CylinderGeometry(0.016, 0.02, SIGN.up + 0.3, 5).translate(0, (SIGN.up - 0.3) / 2, -0.02), back = new THREE.BoxGeometry(SIGN.wide + 0.03, SIGN.tall + 0.03, 0.015).translate(0, 0, -0.009), card = new THREE.PlaneGeometry(SIGN.wide, SIGN.tall);

// Lines no wider than room, in the font that is set.
function wrap(c, text, room) { const out = ['']; for (const w of text.split(' ')) { const l = out[out.length - 1], to = l ? `${l} ${w}` : w; if (l && c.measureText(to).width > room) out.push(w); else out[out.length - 1] = to; } return out; }

export function signFor({ title, by, of = '', line = '' }) {
  const el = document.createElement('canvas'); el.width = 512; el.height = 320; const c = el.getContext('2d'); c.fillStyle = '#efeadd'; c.fillRect(0, 0, 512, 320);
  c.textBaseline = 'alphabetic'; c.fillStyle = '#262522'; let size = 50, rows; do { c.font = `700 ${size}px Georgia, serif`; rows = wrap(c, title, 448); size -= 3; } while ((rows.length > 2 || rows.some(r => c.measureText(r).width > 448)) && size > 26);
  let y = 30; const say = (font, color, text, step) => { c.font = font; c.fillStyle = color; for (const r of wrap(c, text, 448)) { y += step; c.fillText(r, 32, y); } };
  for (const r of rows) { y += size + 5; c.fillText(r, 32, y); }
  y += 6; if (by) say('400 32px system-ui, sans-serif', '#262522', by, 38); y += 10; if (of) say('400 25px system-ui, sans-serif', '#5d5a52', of, 31); if (line && y < 262) say('italic 400 25px Georgia, serif', '#5d5a52', line, 31);
  const map = new THREE.CanvasTexture(el); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const G = new THREE.Group(), top = new THREE.Group(), face = new THREE.Mesh(card, new THREE.MeshLambertMaterial({ map })); top.position.y = SIGN.up; top.rotation.x = -SIGN.tip; top.add(new THREE.Mesh(back, steel), face); G.add(new THREE.Mesh(post, steel), top); for (const m of [G.children[0], top.children[0]]) m.castShadow = true;
  G.userData.take = () => { G.removeFromParent(); map.dispose(); face.material.dispose(); }; return G;
}
// What a piece is made of and the line about it, from one text: "Steel, cut flat sixty times. The rest of it is on the grass".
export const twoParts = what => { const i = what.indexOf('. '); return i < 0 ? { of: what } : { of: what.slice(0, i), line: what.slice(i + 2) }; };
