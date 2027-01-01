// The little map beside you, over the round one, while a shop has a parcel for you: where it goes, before you take it (Finn, 2027-01-01: "for the deliver a parcel, it should like show where on the map you're delivering it in general, so you can just know").
// The island's own picture (minimap.js) with the fog over it, you, and a star where it is going. Drawn once for each parcel, and again when you have moved.
import { HALF } from './world.js';
import * as US from './units.js';
import { placeOf, nameOf, nameIt } from './freight.js';

const S = 340, WAYS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
// Which way it is from (x, z) to P: north is -z, as on both maps.
export const wayTo = (x, z, P) => WAYS[Math.round(((Math.atan2(P.x - x, -(P.z - z)) + 2 * Math.PI) % (2 * Math.PI)) / (Math.PI / 4)) % 8];

export function createFreightCard({ map, fog, state }) {
  const el = Object.assign(document.createElement('div'), { id: 'freight' }), c = Object.assign(document.createElement('canvas'), { width: S, height: S }), words = document.createElement('div');
  el.append(c, words); document.body.append(el);
  let was = '';
  function draw(q, x, z) {
    const g = c.getContext('2d'), P = placeOf(q.to), W = map.width, far = Math.max(Math.abs(P.x - x), Math.abs(P.z - z));
    const side = Math.min(W, Math.max(W * 0.3, far * 2.6)), clampTo = v => Math.max(0, Math.min(W - side, v - side / 2)), u0 = clampTo((x + P.x) / 2 + HALF), v0 = clampTo((z + P.z) / 2 + HALF), k = S / side;
    const at = (X, Z) => [(X + HALF - u0) * k, (Z + HALF - v0) * k], [ax, ay] = at(x, z), [bx, by] = at(P.x, P.z);
    g.clearRect(0, 0, S, S); g.drawImage(map, u0, v0, side, side, 0, 0, S, S);
    const veil = fog?.canvas(); if (veil) { const f = veil.width / W; g.globalAlpha = 0.45; g.drawImage(veil, u0 * f, v0 * f, side * f, side * f, 0, 0, S, S); g.globalAlpha = 1; }        // thinner than on the big map: the shape of the island has to read this small
    g.strokeStyle = '#1c1917'; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([2, 15]); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff'; g.strokeStyle = '#1c1917'; g.lineWidth = 4; g.beginPath(); g.arc(ax, ay, 10, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#facc15'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 23, t = i * Math.PI / 5 - Math.PI / 2; g.lineTo(bx + r * Math.cos(t), by + r * Math.sin(t)); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6; g.stroke(); g.fill();
  }
  return {
    // q: the parcel on offer, or null for none; (x, z): where you are.
    show(q, x = 0, z = 0) {
      const key = q ? `${q.key}|${Math.round(x / 8)}|${Math.round(z / 8)}` : ''; if (key === was) return;
      was = key; el.classList.toggle('up', !!q); if (!q) return;
      const P = placeOf(q.to), name = nameIt(q); draw(q, x, z);
      words.innerHTML = '<b></b><span></span><i></i><i></i>';
      words.children[0].textContent = name[0].toUpperCase() + name.slice(1);
      words.children[1].textContent = `to ${nameOf(q.to, state)}`;
      words.children[2].textContent = `${US.far(Math.hypot(P.x - x, P.z - z))} ${wayTo(x, z, P)}`;
      words.children[3].textContent = `${q.pay} caps`;
    },
  };
}
