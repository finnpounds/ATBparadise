// The full map: the whole world north-up, opened with M. Click a marker to travel to it, click
// elsewhere to drop a waypoint, and point at a trail to see its name. On a controller a cursor does the pointing.
// It zooms (Finn, 2026-12-19: "add zoom on the map"): the mouse wheel or + and - zoom about the pointer, dragging pans,
// and on a controller R2 and L2 zoom about the cursor, the view following the cursor to the edges.
import * as world from './world.js';

// map is the minimap's picture of the world (one pixel per metre). onClick is called with the
// { x, z } clicked. Returns { isOpen, open, close, draw(bike, marks, waypoint, summary, cursor) }: cursor,
// when a controller is in use, is { x, z, label }, label saying what Cross would do there.
export function createBigMap(map, onClick) {
  const el = document.getElementById('bigmap');
  el.innerHTML = '<canvas></canvas><p></p><small></small>';
  const canvas = el.querySelector('canvas'), caption = el.querySelector('p'), help = el.querySelector('small'), ctx = canvas.getContext('2d');
  let open = false, size = 0, hover = '';
  // What is in view: its middle in world metres, and the zoom (1 is the whole world, up to 8 times closer).
  const view = { x: 0, z: 0, zoom: 1 }, MOST = 8;
  let seen = view;                                    // the bike, as last drawn: + and - zoom about it
  const span = () => world.HALF / view.zoom;          // half the width of the view, in metres
  const hold = () => {                                // keep the view on the world
    const m = world.HALF - span();
    view.x = Math.max(-m, Math.min(m, view.x)); view.z = Math.max(-m, Math.min(m, view.z));
  };
  // Zoom by a factor, keeping the world point p where it is on screen.
  function zoomBy(f, p = view) {
    const before = view.zoom;
    view.zoom = Math.max(1, Math.min(MOST, view.zoom * f));
    const r = before / view.zoom;
    view.x = p.x + (view.x - p.x) * r; view.z = p.z + (view.z - p.z) * r;
    hold();
  }

  // Where on the world a mouse event points.
  const at = e => {
    const box = canvas.getBoundingClientRect();
    return { x: view.x + ((e.clientX - box.left) / box.width * 2 - 1) * span(), z: view.z + ((e.clientY - box.top) / box.height * 2 - 1) * span() };
  };
  let drag = null;                                    // a press that moves more than a few pixels pans instead of clicking
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }); });
  canvas.addEventListener('click', e => { if (!drag?.moved) onClick(at(e)); });
  canvas.addEventListener('pointermove', e => {
    if (drag && (drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6)) {
      const per = 2 * span() / canvas.getBoundingClientRect().width;
      view.x -= (e.clientX - drag.x) * per; view.z -= (e.clientY - drag.y) * per;
      hold();
      drag = { x: e.clientX, y: e.clientY, moved: true };
    }
    const p = at(e);
    hover = world.trailAt(p.x, p.z, 25);
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0025), at(e)); }, { passive: false });

  return {
    isOpen: () => open,
    open(bike) {                                      // opens on the bike, at the zoom it was left at
      open = true; el.hidden = false;
      if (bike) { view.x = bike.x; view.z = bike.z; hold(); }
    },
    zoom(step, about = seen) { zoomBy(step > 0 ? 1.5 : 1 / 1.5, about); },   // a step in (1) or out (-1), about a world point, or the bike
    close() { open = false; el.hidden = true; },
    draw(bike, marks, waypoint, summary, cursor) {
      seen = bike;
      const css = Math.min(innerWidth - 32, innerHeight - 110), px = Math.round(css * Math.min(devicePixelRatio, 2));
      if (px !== size) { size = canvas.width = canvas.height = px; canvas.style.width = canvas.style.height = css + 'px'; }
      // The controller's cursor pulls the view along once it nears an edge.
      if (cursor && view.zoom > 1) {
        const room = span() * 0.8;
        view.x += Math.max(0, Math.abs(cursor.x - view.x) - room) * Math.sign(cursor.x - view.x);
        view.z += Math.max(0, Math.abs(cursor.z - view.z) - room) * Math.sign(cursor.z - view.z);
        hold();
      }
      const k = px / (2 * span()), dot = px / 110, left = view.x - span(), top = view.z - span();   // pixels per metre; the size of a marker
      const per = map.width / (2 * world.HALF);         // the map picture's pixels per metre
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = view.zoom < 3;        // close in, the map's pixels stay crisp
      ctx.drawImage(map, (left + world.HALF) * per, (top + world.HALF) * per, 2 * span() * per, 2 * span() * per, 0, 0, px, px);
      ctx.font = `600 ${Math.round(px / 62)}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      ctx.lineWidth = dot / 4;
      for (const m of marks) {
        const x = (m.x - left) * k, y = (m.z - top) * k;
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
      ctx.translate((bike.x - left) * k, (bike.z - top) * k);   // the bike: an arrow pointing where it faces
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
        const x = (cursor.x - left) * k, y = (cursor.z - top) * k;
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
      help.textContent = (cursor ? 'Left stick or d-pad moves the cursor · R2 L2 zoom · L1 R1 jump between places · Cross travels or sets a waypoint · Circle closes'
        : 'Click a marker to travel there · click anywhere else to set a waypoint, and again to clear it · wheel or + − zooms, drag pans · M or Esc to close')
        + (view.zoom > 1.01 ? ` · ${view.zoom.toFixed(1)}×` : '');
    },
  };
}
