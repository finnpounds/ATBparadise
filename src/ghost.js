// The ghost of your best run on each sprint, out when you race it: a see-through bike and rider that rides the line you
// rode, at the speed you rode it. Each run is recorded eight times a second; the best one is kept in
// the save as whole numbers (decimetres and hundredths of a radian), about 12 kB for a minute and a half.
import { buildBike, poseBike, disposeBike } from './bikeMesh.js';

const EVERY = 0.125, FIELDS = 5;   // x, z, heading, height off the ground, wheelie

// A frame of a run (runs.js) written down on it, as run.rec: raced, or timed as you ride by.
export function recordRun(run, bike, dt, world) {
  run.rec ??= [];
  if ((run.since = (run.since ?? EVERY) + dt) < EVERY) return;
  run.since -= EVERY;
  run.rec.push(Math.round(bike.x * 10), Math.round(bike.z * 10), Math.round(bike.heading * 100),
    Math.round((bike.y - world.height(bike.x, bike.z)) * 10), Math.round(bike.wheelie * 100));
}
// A new best: the run is the ghost to beat.
export const keepGhost = (state, name, run) => { if (run.rec?.length >= FIELDS * 4) (state.ghosts ??= {})[name] = { f: run.rec }; };

export function createGhost(scene, world, state) {
  let mesh = null, run = null, dist = 0;
  const stop = () => { if (mesh) { scene.remove(mesh); disposeBike(mesh); } mesh = run = null; };
  return {
    // A race has begun: bring out the ghost of the best run if there is one.
    start(name) {
      stop();
      dist = 0;
      const best = state.ghosts?.[name];
      if (!best) return;
      run = best;
      mesh = buildBike(state.build, { who: { kit: state.kit, look: state.look } });
      mesh.traverse(o => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = false;
        o.material = [].concat(o.material).map(m => Object.assign(m.clone(), { transparent: true, opacity: 0.32, depthWrite: false }));
        if (o.material.length === 1) o.material = o.material[0];
      });
      scene.add(mesh);
    },
    // Every frame of a race: t is its clock. Moves the ghost to where it was at t.
    frame(t, dt) {
      if (!mesh) return;
      const f = run.f, n = f.length / FIELDS, at = Math.min(t / EVERY, n - 1), i = Math.min(Math.floor(at), n - 2), k = at - i;
      if (i < 0) return;
      const get = j => f[i * FIELDS + j] + (f[(i + 1) * FIELDS + j] - f[i * FIELDS + j]) * k;
      let dh = f[(i + 1) * FIELDS + 2] - f[i * FIELDS + 2];
      dh -= Math.round(dh / 628.3) * 628.3;                       // turn the short way round
      const x = get(0) / 10, z = get(1) / 10, before = mesh.position.clone();
      const ghost = { x, z, y: world.height(x, z) + get(3) / 10, heading: (f[i * FIELDS + 2] + dh * k) / 100, wheelie: get(4) / 100,
        vx: 0, vz: 0, pitch: 0, lean: 0, steer: 0, stand: 0, grounded: get(3) < 1, crank: 0 };
      const moved = Math.hypot(x - before.x, z - before.z);
      dist += moved < 5 ? moved : 0;
      ghost.crank = dist / 2.2 * Math.PI * 2;                     // about a turn of the cranks every 2.2 m
      ghost.vx = Math.sin(ghost.heading) * moved / Math.max(dt, 0.001);
      ghost.vz = Math.cos(ghost.heading) * moved / Math.max(dt, 0.001);
      poseBike(mesh, ghost, true, dt);
      mesh.visible = at < n - 1;                                  // the ghost has finished
    },
    cancel: stop,
  };
}
