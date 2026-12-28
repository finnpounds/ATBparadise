// Petting a cat on foot (Finn, 2026-12-28: "you should be able to interact with the cats on foot"), as plain numbers: where the hand goes on it and
// what the cat makes of that. activities.js (petFrame, poseMe) has your body, animals.js and catwalk.js the cats. No rendering; check.mjs looks for jumps.
const clamp = x => Math.max(0, Math.min(1, x)), soft = x => { const u = clamp(x); return u * u * (3 - 2 * u); };
const mix = (a, b, k) => a + (b - a) * k;

// reach: how near you have to be (m); looks: and it is the one you are looking at, this far round (radians); down: seconds to get down to it, and up again;
// stand: how far from it you kneel, in third person and from your own eyes; sink, ahead: how far your eyes go down and lean over it then.
export const PET = { reach: 1.7, looks: 0.55, down: 0.45, stand: 0.62, standEyes: 0.74, sink: 0.72, ahead: 0.28, stroke: 1.7, rub: 2.4, purr: 3.7 };
const ROUND = 3 * PET.stroke + PET.rub;              // three strokes down its back, then between the ears

// The hand t seconds in: along, 0 at the neck to 1 at the tail; up, off its fur (m); head, 0 to 1 how much it is on its head; side, to and fro there (m); on, whether it touches.
export function hand(t) {
  const at = Math.max(0, t) % ROUND, n = Math.floor(at / PET.stroke), back = n < 3, u = back ? at / PET.stroke - n : (at - 3 * PET.stroke) / PET.rub;
  if (!back) return { along: 0, up: 0, head: soft(u / 0.18) * (1 - soft((u - 0.84) / 0.16)), side: 0.022 * Math.sin(at * 11) * soft(u / 0.2) * (1 - soft((u - 0.8) / 0.2)), on: true };
  const go = soft(u / 0.68), home = soft((u - 0.68) / 0.32);
  return { along: go * (1 - home), up: 0.07 * Math.sin(Math.PI * clamp((u - 0.68) / 0.32)), head: 0, side: 0, on: u < 0.7 };
}
// How it takes it: into the hand with its back, then its head, tail up; after a while it lies down for it. asleep: it was lying down when you came, and stays so.
// flops: 1 or -1 for one of those that end on their side, belly to you (you on its left, or its right). Its own numbers for creature.js pose, and roll (radians, onto its side).
export function cat(t, { asleep = false, flops = 0 } = {}) {
  const h = hand(t), low = asleep ? 1 : soft((t - 7) / 1.2), over = flops ? soft((t - 9.5) / 0.9) : 0, rump = h.head ? 0 : h.along * (1 - low);
  return { sit: 0, lie: low, pitch: 0.16 * rump, headDown: mix(-0.12, 0.05, low) - 0.22 * h.head, headYaw: 0.35 * Math.sin(t * 0.9) * (1 - h.head) + 6 * h.side,
    tail: mix(1.25 + 0.2 * rump, -0.2, low) + (0.05 + 0.13 * low) * Math.sin(t * 2.6), roll: 1.25 * over * flops };
}
// How long it has had enough after (seconds): never, for one that was lying down anyway.
export const enough = (i, asleep) => asleep ? Infinity : 24 + (i * 7) % 5 * 6;
// Where its back is along the hand's way, in its own torso's space (creature.js buildCat): z along the spine, r how thick it is there.
export function spine(along) { const z = mix(0.29, -0.07, along); return { z, r: 0.1 * Math.sqrt(Math.max(0.12, 1 - ((z - 0.13) / 0.23) ** 2)) }; }
