// No Hurry's seaplane (docs/no-hurry.md, ?hurry only): after the night by the lagoon on Tallstem you borrow it, your friends on the wing, and fly it off the edge of the map to Loch Ring, and land it there. leg4.js has where, and what is said.
// Finn, 2027-01-01: "maybe one night you and your crew camp on a lake and you like steal a seaplane and fly to some other island". How it flies is planes.js's: this puts it there, sits them on it and says when you have crossed. Made only with ?hurry.
import * as THREE from 'three';
import * as world from '../world.js';
import * as L from './leg.js';
import * as four from './leg4.js';
import { aloft } from '../plane.js';
import { over, ashore } from '../planeland.js';
import { LIVERIES } from '../planeMesh.js';
import { buildBike, fuse } from '../bikeMesh.js';
import { person, live } from '../peopleMesh.js';

const { hypot: hyp, sin, cos, PI, max, abs } = Math, EDGE = world.HALF - 110;      // (planes.js turns you round 20 m further out)
export function createSea(k) {
  const { d, H, scene, map, prop, stand, drop, say, keep, folk, act, noteMesh, film } = k, { planes, bike } = d, here0 = map === 'redwood', at = s => L.STEPS.indexOf(H.step) - L.STEPS.indexOf(s);
  let c = null, T = 0, said = 0, quiet = 3, crossing = false, crew = null, told = false;
  const flying = () => !!c && planes.plane() === c.p, all = () => L.friends(H), near = (p, r) => hyp(p.x - d.you().x, p.z - d.you().z) < r;
  const moor = q => { c ??= planes.park('sea', q, LIVERIES[0]); return c; };

  // ---- Who and what is on it: their bikes on the top wing, them on the bottom one ----
  const SEATS = { Hank: 1.35, Pinion: -1.35, Arvid: 2.25 };      // m out along the lower wing; your bike is on the right of the hull
  function load(on) {
    if (!c?.m) return; if (!on) { if (crew) { crew.forEach(o => o.g.removeFromParent()); crew = null; } return; }
    crew ??= all().flatMap(who => {
      const x = SEATS[who], b = fuse(buildBike(H.lent === who ? H.mine : L.bikeOf(H, who).build, { rider: false, lite: true })), r = new THREE.Group(); r.add(b); r.position.set(x * 0.85, 2.93 + abs(x) * 0.02, 0.05); r.rotation.y = x > 0 ? 0.04 : -0.04; c.m.body.add(r);
      const g = person(L.FOLK[who]); g.visible = false; c.m.body.add(g); return [{ g: r }, { g, who, x }];
    });
  }
  function aboard(dt, yes) { for (const o of crew ?? []) if (o.who) { o.g.visible = yes; if (yes) live(o.g, dt, { x: o.x, y: 0.85, z: 0.34, face: 0, glide: true, sit: 1, seat: 0.45, feet: [0.12, 0.42], look: [o.x + 6 * sin(T * 0.3 + o.x), 1.6 + sin(T * 0.21), 12], talk: 0 }); } }

  // ---- Tallstem: it is tied up by the camp. In the morning nobody is using it ----
  const bank = () => ashore(c.p.x, c.p.z, 20) ?? four.BANK;
  function borrow() {
    if (crossing) return; told = true; say('Pinion', 'We’re leaving a note.', 4); keep(); T = 0; said = 0; quiet = 7; planes.start(c);
  }
  function cross() {
    crossing = true; const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:98;background:linear-gradient(#dfe9ee,#f7f5ee);opacity:0;transition:opacity 1.5s;color:#55636b;font:italic 500 22px Georgia,serif;display:flex;align-items:center;justify-content:center'; el.innerHTML = `<span>${four.CLOUD}</span>`; document.body.append(el); requestAnimationFrame(() => { el.style.opacity = 1; });
    setTimeout(() => { planes.abandon(); H.step = 'down4'; d.save(); d.chooseMap('highland'); }, 4200);
  }

  // ---- Loch Ring: in over the sea, as high as the hills, and down on the water by Kilbrae ----
  const W = four.WATER;
  function arrive() {
    const s = four.SKY, h = Math.atan2(W.x - s.x, W.z - s.z); moor(W); c.p = aloft(s.x, s.z, s.y, h, 'sea'); T = 0; said = 0; quiet = 2.5; planes.start(c); c.p.v = hyp(c.p.vx, c.p.vz);
  }

  function goal() {
    if (here0 && at('wake4') === 0) return flying() ? { goal: 'Fly out to sea, when you’ve had a look round', progress: '', target: four.OUT } : c ? { goal: 'Borrow the seaplane', progress: '', target: { x: c.p.x, z: c.p.z } } : null;
    if (!here0 && at('down4') === 0 && flying()) return { goal: 'Land on the water by Kilbrae', progress: '', target: W };
    return null;
  }
  function here(add, by) {
    if (!here0 || !c || flying() || c.away || !by(c.p, 13)) return;
    if (at('wake4') === 0) add('The seaplane', 'borrow the seaplane', 'borrows the seaplane', () => { if (d.mount()) borrow(); });
    else if (at('wake4') < 0) add('The seaplane', 'read the note on it', 'reads the note', () => d.toast(four.NOTE, 5));
  }
  function frame(dt) {
    T += dt; const up = flying();
    if (here0) {
      const on = at('done3') >= 0 && at('wake4') <= 0; if (!on) return; moor(four.PLANE);
      const go = at('wake4') === 0, b = near(c.p, 130) && !up && go ? bank() : null, a = b && Math.atan2(c.p.x - b.x, c.p.z - b.z);
      load(go && near(c.p, 300)); aboard(dt, up);
      if (go) all().forEach((who, i) => { const s = (i - 0.5) * 1.5; stand(who, b && !c.away ? { x: b.x + cos(a) * s - sin(a) * 1.2, z: b.z - sin(a) * s - cos(a) * 1.2, a } : null, dt); });
      prop('note4', told && near(four.BANK, 90), () => { const g = new THREE.Group(), n = noteMesh(four.LEFT), y = world.height(four.BANK.x, four.BANK.z); n.position.y = 0.62; n.rotation.x = -0.15; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.8, 6), new THREE.MeshLambertMaterial({ color: 0x8d6636 })); post.position.set(0, 0.35, -0.03); g.add(post, n); g.position.set(four.BANK.x, y, four.BANK.z); return g; });
      if (up && go) { talk(four.OVER_TREES); if (!crossing && max(abs(c.p.x), abs(c.p.z)) > EDGE && over(c.p.x, c.p.z).kind === 'water') cross(); }
      return;
    }
    if (at('done4') >= 0) { if (near(W, 500)) moor(W); return; }
    if (at('down4') !== 0 || !c) return;
    load(true); aboard(dt, up); if (up) return talk(four.FLY_SAID.filter(q => q[2] !== 'arvid' || all().includes('Arvid')));
    if (near(L.DAWNS.highland.ends, 70) && hyp(bike.vx, bike.vz) < 6 && bike.y - world.height(bike.x, bike.z) < 1) { load(false); k.arrived(); }      // ashore, or down under a parachute
  }
  // One after another while you fly; the last waits for the water.
  function talk(lines) { if (said < lines.length && T > quiet && !crossing) { const [who, words] = lines[said++]; say(who, words, 5); quiet = T + 6.5; } }
  return { frame, here, goal, arrive, flying };
}
