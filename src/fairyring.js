// The fairy ring (Finn, 2026-12-24, yes to "One ring of toadstools in Lantern Wood. Sit down in the middle and the sound goes away."). Fly agarics
// in a circle on open ground off the trail, there whatever the month. Nothing tells you of it. Sat inside it, everything you can hear fades
// out over a few breaths, and comes back when you get up.
import { LOW } from './flora.js';
import { bakeNow } from './plants.js';
import { RING, toadstools, within, hushed } from './secrets.js';

export { RING };
export function createFairyRing({ scene, sound, look }) {
  let mesh = null, loud = 1;
  // October, always, for these.
  const autumn = { at: (x, z) => ({ ...look().at(x, z), t: 6.5 }) };
  return {
    // (x, z): where you are; sat: on the ground there.
    tick(x, z, sat, dt) {
      if (!RING) return;
      const far = Math.hypot(x - RING.x, z - RING.z);
      if (far < 90 && !mesh) { mesh = bakeNow(toadstools(RING).map(([a, b, s]) => [a, b, s, 'flyagaric', { kind: LOW.flyagaric }]), autumn); if (mesh) scene.add(mesh); }
      if (mesh) mesh.visible = far < 110;
      const next = hushed(loud, sat && within(x, z), dt);
      if (next !== loud) sound.hush?.(loud = next);
    },
  };
}
