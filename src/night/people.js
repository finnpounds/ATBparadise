// Who is up on the night train (docs/night-train.md): a conductor, a cook, a boy who can't sleep, a man with a cello, somebody asleep in a hat, and a cat with a label. Who they are, where they are, and every word they say:
// all of it Claude's. Few words each, and nobody has to be talked to. A line is said once a press, and the last of a list stays the last.
import * as THREE from 'three';
import { person, live, act } from '../peopleMesh.js';
import { kit } from '../owners/bike.js';
import { solid, B, C } from '../second/solid.js';
import { theCat } from '../second/props.js';
import { BAYS, MILOS, SEAT } from './cars.js';
import { RING, STOPS, LENGTH } from './line.js';

const wear = (clothes, look) => ({ kit: kit(clothes), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...look } }), PI = Math.PI;
const ODETTE = wear({ head: 'porter-cap', top: 'thermal', over: 'chore-coat', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 5, hair: 'bun', hairColor: 'white', height: 166 });
const ALBA = wear({ head: 'chef-hat', top: 'pocket-tee-navy', bottoms: 'work-pants', shoes: 'boots' }, { skin: 4, hair: 'curly', hairColor: 'black', height: 170 });
const MILO = wear({ top: 'union-suit', bottoms: 'work-pants', shoes: 'boots' }, { skin: 3, hair: 'shaggy', hairColor: 'dark', height: 128 });
const CASIMIR = wear({ top: 'wool-sweater', bottoms: 'work-pants', shoes: 'boots', carry: 'scarf' }, { skin: 1, hair: 'long', hairColor: 'white', beard: 'moustache', height: 184 });
const ASLEEP = wear({ head: 'mill-cap', top: 'fair-isle', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 6, hairColor: 'black', height: 176 });

export const SAYS = {
  hello: 'Odette: Good evening. Where to?', to: (name, time) => `Odette: ${name}. ${time}. I'll call it.`, anywhere: "Odette: Good. That's the best ticket we do.",
  next: name => `Odette: ${name}. ${name} next.`, yours: name => `Odette: ${name}. This one's you.`,
  missed: 'Odette: That was yours.', know: 'I know', missedAfter: 'Odette: I thought so.', knock: (name) => `Odette: ${name}, in a minute.`, morning: name => `Odette: ${name}. End of the night. Good morning.`,
  odette: ["Odette: Twenty-six years on this train. I've never seen the end of the line.", "Odette: It hasn't got one. It goes round.", 'Odette: You can miss a stop. It will be there tomorrow.', 'Odette: Go and stand at the back for a while. Everybody should.'],
  menu: "Alba: What's warm? Everything.", served: { cocoa: "Alba: Careful, that's hot.", bun: 'Alba: Just out. Mind the middle.', toastie: 'Alba: The burnt bit is the best bit.' },
  alba: ['Alba: I was getting off at Spindle Creek.', 'Alba: Nine years ago. There was soup on.', "Alba: It's a nice platform. I wave."],
  milo: ['Milo: Forty-one.', "Milo: Forty-two. That one's a boat.", "Milo: Dad says I can stop when I'm asleep.", "Milo: How would I know?"], late: ['Milo: Two hundred and six.', "Milo: Red ones count double. I decided."], lanterns: ["Milo: Those don't count.", 'Milo: Nobody could count those.'], dawn: ['Milo: They turned them all off.', 'Milo: I was winning.'],
  casimir: ['Casimir: She likes the window.', 'Casimir: I bought two tickets. They asked me her name.'], after: ['Casimir: That was for the engine.', 'Casimir: It keeps better time than I do.'],
  cat: 'The label says: Square Taper. She knows the way.', bike: "It's fine. It's swinging a little.",
};

function cello() {
  const wood = 0x9a4f28, dark = 0x2a1a12, L = [], put = (y, r, d = 0.1) => L.push([C(r, r, d, 14).rotateX(PI / 2), wood, 0, y, 0]);
  put(0.34, 0.21); put(0.66, 0.165); L.push([B(0.24, 0.24, 0.1), wood, 0, 0.5, 0], [B(0.045, 0.62, 0.03), dark, 0, 0.98, 0.062, -0.04], [B(0.035, 0.34, 0.045), 0x7a3c1e, 0, 1.0, 0.02], [C(0.03, 0.03, 0.05, 10).rotateZ(PI / 2), 0x7a3c1e, 0, 1.2, 0.0], [B(0.09, 0.05, 0.012), 0xd8b070, 0, 0.42, 0.075], [C(0.006, 0.006, 0.2, 5), 0xb0b4b8, 0, 0.05, 0], [B(0.05, 0.16, 0.014), dark, 0, 0.26, 0.066]);
  for (const s of [-1, 1]) L.push([B(0.012, 0.13, 0.004), dark, s * 0.085, 0.47, 0.053, 0, 0, s * 0.12]);
  return solid(L, false);
}

export function createPeople(scene) {
  const add = who => { const g = person(who); g.traverse(o => { o.frustumCulled = false; }); scene.add(g); return g; };
  const odette = add(ODETTE), alba = add(ALBA), milo = add(MILO), casimir = add(CASIMIR), asleep = add(ASLEEP), her = cello(), cat = theCat(), bow = solid([[C(0.006, 0.006, 0.68, 5).rotateZ(PI / 2), 0x5a3420, 0, 0, 0], [B(0.64, 0.003, 0.008), 0xf0e8d8, 0, -0.018, 0]], false);
  scene.add(her, bow, cat.root); cat.at(0.8, 0.64, -38.75, -PI / 2);
  // Hers is a crate with a cushion, by the open door, where the air is.
  scene.add(solid([[B(0.54, 0.56, 0.5), 0xa8885a, 0.8, 0.28, -38.75], [B(0.56, 0.05, 0.52), 0x7a5c3a, 0.8, 0.42, -38.75], [B(0.48, 0.07, 0.42), 0xb26248, 0.8, 0.6, -38.75], [B(0.12, 0.08, 0.002), 0xf4ecd8, 0.516, 0.3, -38.75, 0, PI / 2]], false));
  let playing = false, t = 0;
  const P = {
    odette, alba, milo, casimir, cat, get playing() { return playing; },
    // Where they are; eye: you. T: the train. Casimir goes along to the dining car about eleven, when you aren't looking.
    frame(dt, eye, T, car) {
      t += dt; const near = (x, z, r) => Math.hypot(eye.x - x, eye.z - z) < r ? [eye.x, eye.y, eye.z] : null, h = (T.clock + 12) % 24, stands = T.phase === 'stand';
      if (!playing && h > 10.9 && h < 17 && car !== 'seats' && car !== 'dining') playing = true; if (playing && h >= 17.2 && car !== 'seats' && car !== 'dining') playing = false;
      live(odette, dt, { x: -0.98, y: 0, z: -4.62, face: PI / 2, look: near(-0.98, -4.62, 3) });
      const waves = stands && RING[T.at] === 'driftless'; live(alba, dt, { x: -1.0, y: 0, z: waves ? 7.3 : 7.75, face: PI / 2, look: waves ? [6, 1.6, 6] : near(-1, 7.7, 3.4) }); if (waves && T.left > 8 && T.left < 20) act(alba, 'wave', [6, 1.7, 6]);
      live(milo, dt, { x: -0.92, y: 1.6, z: MILOS.z + 0.05, face: PI / 2, sit: 'cross', rest: 0, look: near(-0.6, MILOS.z, 2.2) });
      live(asleep, dt, { x: -1.05, y: 0, z: BAYS[3] + 0.72, face: PI, rest: 0, sit: 1, seat: SEAT + 0.02, feet: [0, 0.46], look: [-1.3, 0.2, BAYS[3] - 0.2] });
      if (playing) { const z = 8.85, a = Math.sin(t * 1.55), f = -PI / 2, on = [Math.sin(f), Math.cos(f)]; live(casimir, dt, { x: 0.98, y: 0, z, face: f, rest: 0, sit: 1, seat: SEAT, feet: [0, 0.42], apart: 0.26, look: [0.4, 0.75, z + 0.3], hands: [[0.14, 1.17 + 0.03 * Math.sin(t * 0.7), 0.24], [-0.3 + 0.13 * a, 0.72, 0.42]] });
        her.position.set(0.98 + on[0] * 0.36, 0, z); her.rotation.set(0, f, 0); her.rotateX(-0.22); bow.position.set(0.98 + on[0] * 0.45, 0.71, z - 0.1 - 0.13 * a); bow.rotation.set(0, f, 0); bow.visible = true; }
      else { const z = BAYS[1] - 0.72; live(casimir, dt, { x: 0.62, y: 0, z, face: 0, rest: 0, sit: 1, seat: SEAT + 0.02, feet: [0, 0.46], look: near(0.62, z, 3) }); her.position.set(1.12, SEAT, z + 0.08); her.rotation.set(-0.12, 0.25, 0); bow.visible = false; }
      const gone = (T.gone ?? 0) > 0; cat.root.visible = !gone; if (!gone) { cat.q.headYaw = near(0.8, -38.75, 2.5) ? 0.35 * Math.sin(t * 0.4) : 0; cat.step(dt, 0, t); }
    },
    // What there is to say for this one now, as a list; the caller keeps the place in it.
    lines(who, T, spot) { const h = (T.clock + 12) % 24; return who === 'milo' ? spot === 'lanterns' ? ['lanterns', SAYS.lanterns] : h > 17.4 ? ['dawn', SAYS.dawn] : h > 14 ? ['late', SAYS.late] : ['milo', SAYS.milo] : who === 'casimir' ? playing ? ['after', SAYS.after] : ['casimir', SAYS.casimir] : [who, SAYS[who]]; },
  };
  return P;
}
// The stretch with the lanterns on it, by the outside's own numbers.
export const lanternsAt = s => { const a = STOPS.at(-1).s; return s > a + (LENGTH - a) * 0.42 - 320 && s < a + (LENGTH - a) * 0.42 + 320; };
