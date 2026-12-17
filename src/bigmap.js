// The full map: the whole world north-up, opened with M. Click a marker to travel to it, click
// elsewhere to drop a waypoint, and point at a trail to see its name. On a controller a cursor does the pointing.
import * as world from './world.js';

// map is the minimap's picture of the world (one pixel per metre). onClick is called with the
// { x, z } clicked. Returns { isOpen, open, close, draw(bike, marks, waypoint, summary, cursor) }: cursor,
// when a controller is in use, is { x, z, label }, label saying what Cross would do there.
export function createBigMap(map, onClick) {
  const el = document.getElementById('bigmap');
  el.innerHTML = '<canvas></canvas><p></p><small></small>';
  const canvas = el.querySelector('canvas'), caption = el.querySelector('p'), help = el.querySelector('small'), ctx = canvas.getContext('2d');
  let open = false, size = 0, hover = '';

  // Where on the world a mouse event points.
  const at = e => {
    const box = canvas.getBoundingClientRect();
    return { x: (e.clientX - box.left) / box.width * 2 * world.HALF - world.HALF, z: (e.clientY - box.top) / box.height * 2 * world.HALF - world.HALF };
  };
  canvas.addEventListener('click', e => onClick(at(e)));
  canvas.addEventListener('pointermove', e => {
    const p = at(e);
    hover = world.trailAt(p.x, p.z, 25);
  });

  return {
    isOpen: () => open,
    open() { open = true; el.hidden = false; },
    close() { open = false; el.hidden = true; },
    draw(bike, marks, waypoint, summary, cursor) {
      const css = Math.min(innerWidth - 32, innerHeight - 110), px = Math.round(css * Math.min(devicePixelRatio, 2));
      if (px !== size) { size = canvas.width = canvas.height = px; canvas.style.width = canvas.style.height = css + 'px'; }
      const k = px / (2 * world.HALF), dot = px / 110;        // pixels per metre; the size of a marker
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(map, 0, 0, px, px);
      ctx.font = `600 ${Math.round(px / 62)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.lineWidth = dot / 4;
      for (const m of marks) {
        const x = (m.x + world.HALF) * k, y = (m.z + world.HALF) * k;
        ctx.beginPath();
        ctx.arc(x, y, m.icon ? dot * 1.9 : dot, 0, 6.283);
        ctx.fillStyle = m.icon ? '#fff' : m.color; ctx.strokeStyle = m.icon ? m.color : '#fff';
        if (m.icon) ctx.lineWidth = dot / 2.5;
        ctx.fill(); ctx.stroke();
        ctx.lineWidth = dot / 4;
        if (m.icon) {                         // a place to play: its icon in a ringed white disc
          const font = ctx.font;
          ctx.font = `${Math.round(dot * 2.2)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(m.icon, x, y + dot * 0.1);
          ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
          ctx.font = font;
        }
        if (m.label) {
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = dot / 1.6;
          ctx.strokeText(m.label, x + dot * (m.icon ? 2.4 : 1.5), y + dot / 2);
          ctx.fillStyle = '#1d1d1f';
          ctx.fillText(m.label, x + dot * (m.icon ? 2.4 : 1.5), y + dot / 2);
          ctx.lineWidth = dot / 4;
        }
      }
      ctx.translate((bike.x + world.HALF) * k, (bike.z + world.HALF) * k);   // the bike: an arrow pointing where it faces
      ctx.rotate(Math.PI - bike.heading);
      ctx.beginPath();
      ctx.moveTo(0, -dot * 2.2); ctx.lineTo(dot * 1.5, dot * 1.7); ctx.lineTo(0, dot * 0.8); ctx.lineTo(-dot * 1.5, dot * 1.7);
      ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222';
      ctx.fill(); ctx.stroke();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // The compass: north is up. A letter in the middle of each edge, north in red.
      ctx.font = `800 ${Math.round(px / 34)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = px / 160; ctx.strokeStyle = 'rgba(20, 24, 22, .8)';
      const edge = px / 30;
      for (const [letter, x, y] of [['N', px / 2, edge], ['E', px - edge, px / 2], ['S', px / 2, px - edge], ['W', edge, px / 2]]) {
        ctx.fillStyle = letter === 'N' ? '#ff5a4a' : '#fff';
        ctx.strokeText(letter, x, y);
        ctx.fillText(letter, x, y);
      }
      ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
      if (cursor) {                           // the controller's cursor: a ring with a cross through it
        const x = (cursor.x + world.HALF) * k, y = (cursor.z + world.HALF) * k;
        ctx.lineWidth = dot / 2.5;
        for (const [color, w] of [['#1d1d1f', 1.8], ['#fff', 1]]) {
          ctx.strokeStyle = color; ctx.lineWidth = dot / 2.5 * w;
          ctx.beginPath();
          ctx.arc(x, y, dot * 2.2, 0, 6.283);
          ctx.moveTo(x - dot * 3.4, y); ctx.lineTo(x - dot * 1.2, y); ctx.moveTo(x + dot * 1.2, y); ctx.lineTo(x + dot * 3.4, y);
          ctx.moveTo(x, y - dot * 3.4); ctx.lineTo(x, y - dot * 1.2); ctx.moveTo(x, y + dot * 1.2); ctx.lineTo(x, y + dot * 3.4);
          ctx.stroke();
        }
      }
      caption.textContent = [cursor ? world.trailAt(cursor.x, cursor.z, 25) : hover, cursor?.label, summary].filter(Boolean).join(' · ');
      help.textContent = cursor ? 'Left stick or d-pad moves the cursor · L1 R1 jump between places · Cross travels or sets a waypoint · Circle closes'
        : 'Click a marker to travel there · click anywhere else to set a waypoint, and again to clear it · M or Esc to close';
    },
  };
}
