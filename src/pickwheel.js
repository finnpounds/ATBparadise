// The wheel R1 opens on foot to change what is in your hands (Finn, 2026-12-29: "the R1 menu of looking into your bag is well-intentioned, but way too much. I think just like a nice-looking hot select wheel").
// A bicycle wheel: a tire that rolls round till the red mark on its side is at the slot you point at, spokes between the slots, a picture of the real thing in each, and in the hub the name of the one you are on. Only the
// drawing is here; which slot a stick points at is quickhands.js's, and activities.js opens it, says what is in it and takes what you let go on (`dip`).
import { slotTurn } from './quickhands.js';

const C = 300, TIRE = 281, RIM = 262, OUT = 254, IN = 122, HUB = 112, MID = 190;   // in a square of 600
const at = (a, r) => [C + Math.sin(a) * r, C - Math.cos(a) * r].map(v => v.toFixed(2)).join(' ');   // a: radians clockwise from the top
// A slot: from a - h to a + h, its sides straight and as far apart all the way in, `gap` between it and the next.
function wedge(a, h, r0, r1, gap) {
  if (h > Math.PI - 0.01) return `M${at(0, r1)}A${r1} ${r1} 0 1 1 ${at(Math.PI, r1)}A${r1} ${r1} 0 1 1 ${at(0, r1)}ZM${at(0, r0)}A${r0} ${r0} 0 1 0 ${at(Math.PI, r0)}A${r0} ${r0} 0 1 0 ${at(0, r0)}Z`;
  const o = h - Math.asin(gap / 2 / r1), i = h - Math.asin(gap / 2 / r0), big = o > Math.PI / 2 ? 1 : 0;
  return `M${at(a - i, r0)}L${at(a - o, r1)}A${r1} ${r1} 0 ${big} 1 ${at(a + o, r1)}L${at(a + i, r0)}A${r0} ${r0} 0 ${big} 0 ${at(a - i, r0)}Z`;
}

export function createPickWheel() {
  const root = document.createElement('div'); root.id = 'pickwheel'; document.body.append(root);
  let made = '', slots = [], pics = [], turn = 0, on = false, wasAt = -1;
  const set = (el, html) => { if (el.innerHTML !== html) el.innerHTML = html; };
  const face = o => o.src ? `<img alt="" src="${o.src}">` : `<i>${o.icon ?? ''}</i>`;
  function build(n) {
    const h = Math.PI / n, turns = Array.from({ length: n }, (_, i) => slotTurn(i, n));
    const spokes = n < 2 ? '' : turns.map(a => [-1, 1].map(s => `<path d="M${at(a + h - s * 0.16, HUB)}L${at(a + h + s * 0.022, RIM)}"/>`).join('')).join('');
    root.innerHTML = `<div class="wheel"><svg viewBox="0 0 600 600"><g class="tire"><circle class="knobs" cx="300" cy="300" r="${TIRE + 9}"/><circle class="black" cx="300" cy="300" r="${TIRE}"/><circle class="tan" cx="300" cy="300" r="${TIRE - 9}"/><path class="tag" d="M${at(-0.17, TIRE - 9)}A${TIRE - 9} ${TIRE - 9} 0 0 1 ${at(0.17, TIRE - 9)}"/></g>
      <circle class="rim" cx="300" cy="300" r="${RIM}"/><g class="spokes">${spokes}</g>${turns.map((a, i) => `<path class="slot" data-i="${i}" d="${wedge(a, h, IN, OUT, 9)}"/>`).join('')}<circle class="hub" cx="300" cy="300" r="${HUB}"/></svg>
      ${turns.map((a, i) => `<div class="thing" data-i="${i}" style="left:${(C + Math.sin(a) * MID) / 6}%;top:${(C - Math.cos(a) * MID) / 6}%"></div>`).join('')}<div class="middle"><div class="row"><span></span><b class="big"></b><span></span></div><strong></strong><small></small></div></div><p></p>`;
    // as big as there is room for between the hub and the rim, and between the spokes
    root.style.setProperty('--thing', `${Math.min(19, 2 * MID * Math.sin(h) * 0.9 / 6).toFixed(1)}%`);
    slots = [...root.querySelectorAll('.slot')]; pics = [...root.querySelectorAll('.thing')]; wasAt = -1;
  }
  return {
    get on() { return on; },
    // things: [{ src, icon, off: shown pale, it can't be had now }], a slot each, the first at the bottom and on clockwise. i: the one you are on. mid: { src, icon, before, after: the ones either side of it or null, many, name, more }. how: the buttons, or ''.
    show(things, i, mid, how) {
      if (made !== `${things.length}`) { made = `${things.length}`; build(things.length); }
      things.forEach((o, k) => { set(pics[k], face(o)); slots[k].classList.toggle('on', k === i); slots[k].classList.toggle('off', !!o.off); pics[k].classList.toggle('off', !!o.off); pics[k].classList.toggle('on', k === i); });
      if (i !== wasAt) {                                   // the tire rolls the short way round
        const to = slotTurn(i, things.length) * 180 / Math.PI, by = ((to - turn) % 360 + 540) % 360 - 180; turn += by; wasAt = i;
        root.querySelector('.tire').style.transform = `rotate(${turn}deg)`;
        slots[i].parentNode.insertBefore(slots[i], root.querySelector('.hub'));       // over its neighbors
      }
      const [l, r] = root.querySelectorAll('.row span'), side = (o, c) => o ? `${c === '◀' ? c : ''}${face(o)}${c === '▶' ? c : ''}` : '';
      set(l, side(mid.before, '◀')); set(r, side(mid.after, '▶')); set(root.querySelector('.big'), mid.many ? face(mid) : '');
      root.classList.toggle('many', !!mid.many); set(root.querySelector('strong'), mid.name); set(root.querySelector('small'), mid.more ?? ''); set(root.querySelector('p'), how);
      root.classList.toggle('long', mid.name.length > 15);
      if (!on) { on = true; root.classList.add('up'); document.body.classList.add('inwheel'); }
    },
    hide() { if (!on) return; on = false; root.classList.remove('up'); document.body.classList.remove('inwheel'); },
    // Where a pointer on the screen is from the middle, in halves of the wheel: { x, y }.
    from(px, py) { const b = root.firstElementChild?.getBoundingClientRect(); return b?.width ? { x: (px - b.left - b.width / 2) / (b.width / 2), y: (py - b.top - b.height / 2) / (b.height / 2) } : null; },
  };
}
