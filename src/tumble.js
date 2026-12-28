// Falling, and what you learn from it (Finn, 2026-12-28: "have ragdoll on by default, and make skills for no fall damage, instant fall reset, etc"): the rules of the small tree called You
// (thingtrees.js). It is the only tree about you and not a thing you use, so what it has goes for the bike, the skateboard and skis alike, and some of it on foot and on a horse. main.js puts it to work. No rendering.
// Every number here is a guess, not felt by Finn yet.
export const FALLS = {
  drop: 3.66,          // m down that counts as a big drop: 12 ft
  hard: 5,             // m/s into a tree, a rock or a wall that counts as a hit
  up: 0.12,            // s into a fall from which you can be straight back up
  keep: 0.8, least: 4, // how much of the speed you fell at you are up with, and the least of it, m/s
  bounce: 0.85, lift: 2.6,     // how much speed a tree gives back, and how hard it throws you up, m/s
  run: 0.45, most: 7,  // how much of the speed you come down with goes on along the ground, and the most, m/s
  back: 2.6, wind: 0.7,        // s that are taken back, and s it takes to see them go by
};
// Something solid met square on: off it to the side you were already going, or the free one, rather than back where you came from. v0: [vx, vz] before; n: the way out of it. Returns [vx, vz].
export function bounceOff([vx, vz], [nx, nz], side = 0) {
  const v = Math.hypot(vx, vz), t = -vx * nz + vz * nx, s = Math.abs(t) > 0.12 * v ? Math.sign(t) : Math.sign(side) || 1, k = v * FALLS.bounce / Math.hypot(1, 0.55);
  return [(-nz * s + nx * 0.55) * k, (nx * s + nz * 0.55) * k];
}
// Coming down at `down` m/s: how much faster you go on.
export const runOut = down => Math.min(FALLS.most, Math.max(0, down - 4) * FALLS.run);

// Where you have just been, for taking a fall back: a place every tenth of a second, and the last six seconds of them.
export function createWake() {
  let list = [], t = 0, next = 0;
  return {
    clear() { list = []; },
    add(dt, p) {
      const l = list.at(-1); t += dt; if (t < next) return; next = t + 0.1;
      if (l && Math.hypot(p.x - l.x, p.z - l.z) > 12) list = [];                  // carried somewhere else: there is no way back over that
      list.push({ t, ...p }); if (list.length > 60) list.shift();
    },
    // The way back, from now to about `back` seconds ago, to where you were on the ground and rolling; null with nowhere to go back to.
    back() {
      let i = list.length - 1; const from = t - FALLS.back;
      while (i > 0 && (list[i].t > from || !list[i].grounded || Math.hypot(list[i].vx, list[i].vz) < 2)) i--;
      if (i < 0 || !list[i].grounded || list.length - i < 5) return null;
      const way = list.slice(i).reverse(); list = list.slice(0, i + 1); return way;
    },
  };
}
