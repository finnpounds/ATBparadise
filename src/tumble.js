// Falling, and what you learn from it (Finn, 2026-12-28: "have ragdoll on by default, and make skills for no fall damage, instant fall reset, etc"): the rules of the small tree called You
// (thingtrees.js). It is the only tree about you and not a thing you use, so what it has goes for the bike, the skateboard and skis alike, and some of it on foot and on a horse. main.js puts it to work. No rendering.
// Every number here is a guess, not felt by Finn yet.
export const FALLS = {
  drop: 3.66,          // m down that counts as a big drop: 12 ft
  hard: 5,             // m/s into a tree, a rock or a wall that counts as a hit
  up: 0.12,            // s into a fall from which you can be straight back up
  keep: 0.8, least: 4, // how much of the speed you fell at you are up with, and the least of it, m/s
  bounce: 0.85, lift: 2.6,     // how much speed a tree gives back, and how hard it throws you up, m/s
  run: 0.6, most: 8,   // how much of the speed you come down with goes on along the ground, if you press as you land, and the most, m/s
  early: 0.22, late: 0.18,     // s before touching down and after it that the press still counts
  catch: 3, sink: 1, hang: 1.5, turn: 1.6,      // catching yourself: m/s up as you do, and while the button is held: how fast you come down at most, m/s, for how many s, and rad/s the stick turns you
  askew: 0.45, over: 0.35, flat: 0.65, // Rubber bones: how much speed is left of a landing across the way you go, on your head, or laid over or with the board not round
};
// Something solid met square on: off it to the side you were already going, or the free one, rather than back where you came from. v0: [vx, vz] before; n: the way out of it. Returns [vx, vz].
export function bounceOff([vx, vz], [nx, nz], side = 0) {
  const v = Math.hypot(vx, vz), t = -vx * nz + vz * nx, s = Math.abs(t) > 0.12 * v ? Math.sign(t) : Math.sign(side) || 1, k = v * FALLS.bounce / Math.hypot(1, 0.55);
  return [(-nz * s + nx * 0.55) * k, (nx * s + nz * 0.55) * k];
}
// Coming down at `down` m/s: how much faster you go on.
export const runOut = down => Math.min(FALLS.most, Math.max(0, down - 4) * FALLS.run);

// Hit the ground running: a press as you land, a moment before it or after. tick: every frame, whether the button is down. land(give): you have come down, and give() is what a press in time is worth.
export function createStomp() {
  let was = false, since = 9, owed = null, left = 0;
  return {
    tick(dt, down) { since += dt; left -= dt; if (down && !was) { since = 0; if (owed && left > 0) { owed(); since = 9; owed = null; } } was = down; },
    land(give) { if (since < FALLS.early) { give(); since = 9; owed = null; } else { owed = give; left = FALLS.late; } },
  };
}
