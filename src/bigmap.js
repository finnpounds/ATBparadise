// The full map: the whole world north-up, opened with M. Click a marker to travel to it, click
// elsewhere to drop a waypoint, and point at a trail to see its name.
import * as world from './world.js';

// map is the minimap's picture of the world (one pixel per metre). onClick is called with the
// { x, z } clicked. Returns { isOpen, open, close, draw(bike, marks, waypoint, summary) }.
export function createBigMap(map, onClick) {
  const el = document.getElementById('bigmap');
  el.innerHTML = '<canvas></canvas><p></p><small>Click a marker to travel there · click anywhere else to set a waypoint, and again to clear it · M or Esc to close</small>';
  const canvas = el.querySelector('canvas'), caption = el.querySelector('p'), ctx = canvas.getContext('2d');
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
    draw(bike, marks, waypoint, summary) {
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
        ctx.arc(x, y, dot, 0, 6.283);
        ctx.fillStyle = m.color; ctx.strokeStyle = '#fff';
        ctx.fill(); ctx.stroke();
        if (m.label) {
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = dot / 1.6;
          ctx.strokeText(m.label, x + dot * 1.5, y + dot / 2);
          ctx.fillStyle = '#1d1d1f';
          ctx.fillText(m.label, x + dot * 1.5, y + dot / 2);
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
      caption.textContent = [hover, summary].filter(Boolean).join(' · ');
    },
  };
}
