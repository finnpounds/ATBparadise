// Fog of war on the full map (Finn, 2026-12-20: "Maybe there should be like a slight fog of war on the map as well if you haven't
// discovered certain things"): the map is cut into CELL m squares, and a square is seen once the bike has been within SIGHT of it.
// state.seen (the map's own save) holds them as a hex string, a bit a square. The veil is a small canvas, a pixel a square, drawn
// stretched and smoothed over the map so its edges are soft. Looks only; every mark still shows through it. No rendering here but
// the 2D canvas, which node never asks for.
export const CELL = 40, SIGHT = 130, UP = 8;

export function createFog(world, state) {
  const N = Math.ceil(2 * world.HALF / CELL), bits = new Uint8Array(Math.ceil(N * N / 8));
  const hex = state.seen ?? '';
  for (let i = 0; i < bits.length && 2 * i + 1 < hex.length; i++) bits[i] = parseInt(hex.slice(2 * i, 2 * i + 2), 16) || 0;
  let canvas = null, small = null, dirty = true, last = -1;
  const has = i => bits[i >> 3] & (1 << (i & 7));
  // The squares with land in the middle, looked up once as the map loads (the tide and the ice come later), and how many of them are seen.
  const land = [];
  for (let k = 0; k < N * N; k++) if (!['water', 'ice'].includes(world.surfaceAt((k % N + 0.5) * CELL - world.HALF, (Math.floor(k / N) + 0.5) * CELL - world.HALF))) land.push(k);
  let share = -1;
  const reveal = (x, z, r = SIGHT) => {
    const cx = (x + world.HALF) / CELL, cz = (z + world.HALF) / CELL, rc = r / CELL;
    let got = false;
    for (let j = Math.max(0, Math.floor(cz - rc)); j <= Math.min(N - 1, Math.floor(cz + rc)); j++)
      for (let i = Math.max(0, Math.floor(cx - rc)); i <= Math.min(N - 1, Math.floor(cx + rc)); i++) {
        if (Math.hypot(i + 0.5 - cx, j + 0.5 - cz) > rc + 0.35) continue;
        const k = j * N + i;
        if (!has(k)) { bits[k >> 3] |= 1 << (k & 7); got = true; }
      }
    if (got) { dirty = true; share = -1; state.seen = Array.from(bits, v => v.toString(16).padStart(2, '0')).join('').replace(/0+$/, ''); }
    return got;
  };
  return {
    N, reveal,
    share() { return share < 0 ? share = land.reduce((n, k) => n + !!has(k), 0) / land.length : share; },   // how much of the island's land has been seen, 0 to 1
    seen: (x, z) => { const i = Math.floor((x + world.HALF) / CELL), j = Math.floor((z + world.HALF) / CELL); return i >= 0 && j >= 0 && i < N && j < N && !!has(j * N + i); },
    // Called each frame with the bike: only a step into a new square looks again.
    step(x, z) {
      const k = Math.floor((z + world.HALF) / (CELL / 2)) * 4 * N + Math.floor((x + world.HALF) / (CELL / 2));
      if (k === last) return false;
      last = k;
      return reveal(x, z);
    },
    // The veil: unseen squares a soft grey-blue haze, seen ones clear, drawn eight times bigger and blurred once so its edge is soft.
    canvas() {
      if (!dirty && canvas) return canvas;
      small ??= Object.assign(document.createElement('canvas'), { width: N, height: N });
      canvas ??= Object.assign(document.createElement('canvas'), { width: N * UP, height: N * UP });
      const g = small.getContext('2d'), img = g.createImageData(N, N);
      for (let k = 0; k < N * N; k++) if (!has(k)) img.data.set([206, 212, 222, 150], 4 * k);
      g.putImageData(img, 0, 0);
      const c = canvas.getContext('2d');
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.filter = `blur(${UP * 0.6}px)`;
      c.drawImage(small, 0, 0, canvas.width, canvas.height);
      c.filter = 'none';
      dirty = false;
      return canvas;
    },
  };
}
