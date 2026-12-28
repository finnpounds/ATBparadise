// The buildings of modern.js as they go: when their lamps come on, snow on them, and who lives in one on each island (modernMesh.js is how they look). Nobody explains a building here: whoever lives there is
// doing one small thing, and says a few words. In Story mode nobody is out.
import * as THREE from 'three';
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { MODERN } from './modern.js';
import { drawModern } from './modernMesh.js';
import { person, live, act } from './peopleMesh.js';
import { spillOf } from './windowlight.js';

const kit = (top, bottoms, shoes, more = {}) => ({ top, bottoms, shoes, cleats: 'none', socks: 'crew-white', head: 'none', eyes: 'none', hands: 'none', wrist: 'none', carry: 'none', mouth: 'none', over: 'none', layer: 'on', ...more });
const look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
// One an island, at its first house that has a garden or a terrace, watering it. say: in turn. (homes: tools/modernspots.mjs WISH.)
export const FOLK = {
  paradise: { name: 'Thelma', kit: kit('tee-cream', 'work-pants', 'boston-clogs', { over: 'cardigan', eyes: 'wire-specs' }), look: look(3, 'curly', 'grey', 'none', 163), say: ['The door’s orange so I can find it.', 'In one side, out the other. Go on.'] },
  ridgegap: { name: 'Henning', kit: kit('thermal', 'work-pants', 'work-boots', {}), look: look(1, 'short', 'grey', 'full', 184), say: ['Blue’s walnut and patience.', 'The hills do the shearing. I do the pot.'] },
  bridges: { name: 'Idris', kit: kit('tee-forest', 'dickies-khaki', 'boston-clogs', {}), look: look(5, 'short', 'black', 'stubble', 178), say: ['She leaks. They all leak.', 'Paint’s dry. Mostly.'] },
  fourwinds: { name: 'Paloma', kit: kit('tee-rust', 'jeans-rolled', 'samba', { head: 'bandana' }), look: look(4, 'ponytail', 'black', 'none', 168), say: ['Ride through. Everyone does.', 'Mind the fern.'] },
  strade: { name: 'Beatriz', kit: kit('tee-rust', 'work-pants', 'boston-clogs', { head: 'bandana' }), look: look(4, 'curly', 'brown', 'none', 166), say: ['Everything here is the same red.', 'Take the wonky one.'] },
  driftless: { name: 'Astrid', kit: kit('tee-cream', 'work-pants', 'work-boots', { over: 'cardigan' }), look: look(1, 'ponytail', 'grey', 'none', 172), say: ['Slow by the white box.', 'They like clover and quiet.'] },
  fellsisland: { name: 'Birgit', kit: kit('tee-sky', 'jeans-rolled', 'boston-clogs', {}), look: look(2, 'curly', 'brown', 'none', 170), say: ['The cracked ones are the good ones.', 'Clay’s from the pond.'] },
  highland: { name: 'Gideon', kit: kit('thermal', 'work-pants', 'boots', { head: 'mill-cap' }), look: look(1, 'shaggy', 'grey', 'full', 180), say: ['That red is from a beetle.', 'Sheep on the roof again, was it?'] },
  redwood: { name: 'Delphine', kit: kit('tee-forest', 'baggies-orange', 'boots', {}), look: look(6, 'curly', 'black', 'none', 171), say: ['I left the roof off that bit.', 'It rains in the house. On purpose.'] },
  volcano: { name: 'Kenzo', kit: kit('tee-sky', 'jorts-knee', 'samba', { head: 'bucket' }), look: look(3, 'short', 'black', 'none', 175), say: ['It fills the pool, that roof.', 'Sit. The mountain’s doing something.'] },
  wheelhouse: { name: 'Casimir', kit: kit('tee-heather', 'dickies-khaki', 'boston-clogs', { over: 'cardigan' }), look: look(1, 'short', 'grey', 'full', 177), say: ['Green ones go faster.', 'I count bikes while it dries.'] },
  homespoke: { name: 'Petra', kit: kit('tee-rust', 'work-pants', 'work-boots', {}), look: look(3, 'short', 'brown', 'none', 169), say: ['Best at six o’clock.', 'That one’s onion skins.'] },
  dropout: { name: 'Ximena', kit: kit('tee-sky', 'jorts-knee', 'vans-old-skool', {}), look: look(5, 'ponytail', 'black', 'none', 167), say: ['Straight through. Don’t clip the couch.', 'Next door is my sister. Ride through hers too.'] },
  highflange: { name: 'Osman', kit: kit('tee-forest', 'jeans-rolled', 'samba', {}), look: look(5, 'short', 'black', 'full', 179), say: ['Nobody uses the door.', 'You left a tread mark. I like it.'] },
};

// d: { scene, activities, mirror, folk: is anybody out at all, daynight(): do the hours pass, say(name, words), me(): where you are }
export function createModernLife(d) {
  const groups = drawModern(MODERN.list), was = groups.map(() => ({})), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), who = FOLK[MAP_ID], home = d.folk && who ? MODERN.list.find(M => M.who) : null;
  for (const g of groups) { d.scene.add(g); if (d.mirror !== undefined) g.traverse(o => { if (o.isMesh) o.layers.enable(d.mirror); }); }
  for (const M of MODERN.list) for (const s of M.seats) d.activities.seat({ ...s, n: M.k === 'umbrellas' ? 'the umbrellas' : M.k === 'works' ? (M.use === 'library' ? 'the library roof' : 'the top of the waterworks') : M.k === 'crescent' ? 'a log by the fire' : 'the house' });
  let me = null, can = null, t = 0, step = 0, talk = 0, n = 0; const want = home && { ...home.who, face: home.who.a };
  // Three pots along where they stand, a step to each; the can tips while they are at one.
  const posts = home && [-1.1, 0, 1.1].map(u => ({ x: home.who.x + Math.cos(home.who.a) * u, z: home.who.z - Math.sin(home.who.a) * u })).filter(p => !world.blocked(p.x, p.z, 0.25, home.who.y));
  function meet() { me = person(who); d.scene.add(me); if (!can) { const m = new THREE.MeshLambertMaterial({ color: 0x4f7f7a, flatShading: true }); can = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.2, 9), m), spout = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.025, 0.3, 5), m), grip = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 4, 9), m); spout.position.set(0, 0.03, 0.19); spout.rotation.x = 0.95; grip.position.y = 0.12; grip.rotation.y = Math.PI / 2; can.add(body, spout, grip); d.scene.add(can); } }
  function part() { me.removeFromParent(); me.geometry?.dispose?.(); me = null; if (can) can.visible = false; }
  const api = {
    groups, get person() { return me; },
    // Every frame. night: 0 by day to 1; clock; snowAt(x, z); eye: the camera's place.
    frame(dt, { night, clock, snowAt, eye }) {
      const dark = Math.round(night * 20) / 20;
      groups.forEach((g, i) => {
        const M = g.M, near = far(M, eye) < 1300, W = was[i]; g.visible = near; if (!near && W.dark !== undefined) return;
        const snow = Math.round(snowAt(M.x, M.z) * 10) / 10; if (snow !== W.snow) { W.snow = snow; g.userData.snow?.(snow); } if (dark !== W.dark) { W.dark = dark; g.userData.night?.(dark); }
      });
      if (!home) return;
      const you = d.me(), r = far(home.who, you), out = clock > 6.5 && clock < 22 || !d.daynight();
      if (!me && out && r < 95) meet(); else if (me && (!out || r > 125)) part(); if (!me) return;
      t += dt; talk -= dt; const close = r < 6;
      if (posts.length && !close && t > 5) { t = 0; step++; } const p = posts[step % posts.length] ?? home.who, dx = p.x - want.x, dz = p.z - want.z, l = Math.hypot(dx, dz), go = Math.min(l, 0.8 * dt); if (l > 0.01) { want.x += dx / l * go; want.z += dz / l * go; }
      want.face = home.who.a; const tip = l < 0.05 && !close ? 1 : 0, s = Math.sin(want.face), c = Math.cos(want.face); want.hands = [null, [0.2, 1.0, 0.3]]; can.visible = true; can.position.set(want.x + c * 0.2 + s * 0.32, want.y + 0.92, want.z - s * 0.2 + c * 0.32); can.rotation.set(tip * 0.55, want.face, 0, 'YXZ');
      want.look = close ? [you.x, you.y + 1.5, you.z]  : [want.x + Math.sin(want.face) * 0.9, want.y + 0.5, want.z + Math.cos(want.face) * 0.9]; want.talk = talk > 0; live(me, dt, want);
    },
    // What there is to do by whoever lives here, for the action button (main.js).
    here(x, z) { return me && far(want, { x, z }) < 3.6 ? [{ name: who.name, label: 'say hello', say: 'says hello', go() { const words = who.say[n++ % who.say.length]; talk = 1.2 + words.length * 0.05; if (n === 1) act(me, 'wave'); d.say(who.name, words); } }] : []; },
    // What their windows lay on the ground at night (windowlight.js).
    spills: () => groups.filter(g => g.userData.windows?.length).map(g => { g.userData.spill = spillOf(g); return g; }),
  };
  return api;
}
