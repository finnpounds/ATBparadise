// The bike on its tyres (Finn, 2026-12-22: "make tires more kind of fun and bouncy and chill and tire-like with the logs and bumps
// and rocks"). physics.js rides the bike as one point stuck to the ground; here the drawn bike stands on two springs, its tyres, each
// meeting the ground, roots, rocks and logs where that wheel is. So the front wheel rolls up a log and then the back one does, a tyre
// squashes and pushes back, and a landing sinks in and rebounds. No rendering: riding.js calls stepTyres after stepBike and
// bikeMesh.js draws what it leaves on the bike: b.bob (m, up from b.y), b.nod (rad, on top of b.pitch) and b.squashF, b.squashR
// (m each tyre is squashed past its rest). b.perch is how much of b.y is a rock or log rather than the land (m), eased when it
// takes off or lands, so the camera can ride along level while the bike bounces. Looks only: nothing in physics.js reads them.

const G = 9.8, STEP = 1 / 240;
// How a tyre springs, from T.give (tune.js: 0 a 28 mm road tyre pumped hard, 0.33 stock, 1 a fat bike's at a few psi).
export const springOf = give => ({
  hz: 6.6 - 3.4 * give,          // bounces a second: a narrow tyre chatters, a fat one lollops
  damp: 0.27 - 0.1 * give,       // how soon it settles (1 would be no bounce at all); the legs add to it standing
  most: 0.012 + 0.05 * give,     // m it squashes before the rim is near and the legs take the rest
  kick: 0.75 + 0.35 * give,      // m/s, the most it throws the wheel back up
  back: 0.26 + 0.13 * give,      // share of the hit it gives back
});
// The small lumps a trail has and the 2 m height grid has not, m: only the tyres feel them.
const LUMPS = { dirt: 0.006, gravel: 0.004, grass: 0.009, rock: 0.005, mud: 0.004, sand: 0.006, wetsand: 0.002 };
const lump = (x, z) => 0.5 * Math.sin(x * 3.1 + z * 1.3) * Math.sin(z * 3.7 - x * 0.9) + 0.5 * Math.sin(x * 1.7 - z * 4.6 + 1) * Math.sin(x * 5.2 + z * 0.8);

export function stepTyres(b, dt, world) {
  const T = b.tune, S = springOf(T.give ?? 0.33), half = (T.wheelbase ?? 1.07) / 2, fx = Math.sin(b.heading), fz = Math.cos(b.heading);
  const wheels = b.tyres ??= [{ u: 0, v: 0, land: 0, s: 0 }, { u: 0, v: 0, land: 0, s: 0 }];   // front, back: height, speed, the land under it, squash
  const slope = Math.tan(b.pitch) * half, still = b.walking || b.carry || b.stall || b.looped > 0 || b.onStand || !(dt > 0);
  const jumped = Math.hypot(b.x - (b.tyreX ?? b.x), b.z - (b.tyreZ ?? b.z)) > 3 || b.tyreX === undefined;   // put somewhere else, or the first time
  b.tyreX = b.x; b.tyreZ = b.z;
  const speed = Math.hypot(b.vx, b.vz), mid = b.grounded && world.rockUnder ? world.rockUnder(b.x, b.z)[1] : 0;
  const damp = S.damp + 0.12 * (b.stand ? 1 : 0);
  wheels.forEach((w, i) => {
    const e = i ? -1 : 1, x = b.x + fx * half * e, z = b.z + fz * half * e;
    const base = b.y + slope * e;
    if (still || jumped) {                               // not being ridden: the bike is where physics.js has it
      w.u = base; w.v = 0; w.s = 0; w.land = world.height(x, z); w.air = !b.grounded;
      return;
    }
    // What is under this wheel: the land, and any rock, root or log on it unless the wheel is held up over it. The bottom bracket is
    // carried over a tall one between the wheels.
    // In the air it flies as physics.js says, easing there from wherever it left the ground, and still clears what is under it.
    const held = i ? b.nose > 0.05 : b.wheelie > 0.05, land = world.height(x, z);
    const rock = Math.max(held || !world.rockUnder ? 0 : world.rockUnder(x, z)[1], mid - 0.2);
    const top = land + rock + (LUMPS[b.surface] ?? 0) * lump(x, z) * Math.min(1, speed / 3);
    if (!b.grounded) {
      const was = w.u, u = Math.max(base + (w.air ? w.off : was - base) * Math.exp(-6 * dt), land + rock - S.most);
      w.off = u - base; w.u = u; w.v = Math.max(-8, Math.min(8, (u - was) / dt)); w.s = Math.max(0, land + rock - u); w.land = land; w.air = true;
      return;
    }
    const rate = w.air ? 0 : Math.max(-3, Math.min(3, (land - w.land) / dt));   // how fast the land itself rises: followed, not bounced off
    w.land = land; w.air = false;
    const k = (2 * Math.PI * S.hz) ** 2, c = 2 * damp * Math.sqrt(k);
    for (let n = Math.max(1, Math.ceil(dt / STEP)), h = dt / n, j = 0; j < n; j++) {
      const over = Math.max(0, w.u - top - 0.08);        // well clear of the ground, the rider's weight brings it down a little quicker than a fall
      w.v += (Math.max(-G, k * (top - w.u) - c * (w.v - rate)) - 120 * over) * h;   // the ground pushes a tyre, never pulls it
      w.u += w.v * h;
      if (top - w.u > S.most) {                          // squashed flat: carried up from here, and thrown back a little
        w.u = top - S.most;
        w.v = Math.max(w.v, rate + Math.min(S.kick, S.back * Math.max(0, rate - w.v) + 1.5 * rock));
      }
    }
    if (w.u > top + 0.35) { w.u = top + 0.35; w.v = Math.min(w.v, rate); }
    w.s = Math.max(0, top - w.u);
  });
  // On the ground perch is the rock's lift; what is left of it at a take-off or a landing fades out, so it never jumps.
  const on = b.grounded && !jumped ? Math.max(0, Math.min(0.7, b.y - world.height(b.x, b.z))) : 0;
  if (jumped) b.perchLeft = 0; else if (b.grounded !== b.tyreDown) b.perchLeft = (b.perch || 0) - on;
  b.tyreDown = b.grounded;
  b.perchLeft = (b.perchLeft || 0) * Math.exp(-5 * dt);
  b.perch = on + b.perchLeft;
  const [f, r] = wheels, lift = (f.u + r.u) / 2 - b.y, nod = Math.atan((f.u - r.u) / (2 * half)) - b.pitch;
  b.bob = Math.max(-0.45, Math.min(0.3, lift));
  b.nod = Math.max(-0.5, Math.min(0.5, nod));
  b.squashF = f.s; b.squashR = r.s;
}
