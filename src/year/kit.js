// What every part of Story mode on an island shares (docs/story-mode.md): who lives there and how they look, how people talk, a thing held up to read, and what is in your pockets while the island is yours.
import * as THREE from 'three';
import { paper } from '../owners/things.js';
import { solid, B, C } from '../second/solid.js';
import { wear } from '../water/kit.js';
import { umbrella } from '../water/things.js';
import { STATION } from '../venues.js';
import { load, note, noted } from '../second/save.js';
import { give, turnedAway, requires } from './tools.js';
import { music } from '../music.js';
import { besides } from './sides.js';
import { hung, THREE_OF } from './sidelist.js';
import { whistle } from './finn.js';
import { MAP_ID } from '../maps.js';
import { label } from '../pad.js';
import { sheetPocket } from './sheet.js';
import { parcel } from './dana.js';
import { findPocket, findMission, jotting } from './findwren.js';
import { STOPS } from './earlywords.js';
import { atPhone, phoneThere } from './phone.js';
import { islands, nextStop, whereTo } from './trips.js';
import { ASK, CALL, LIST as FIRST, LOCKED, POCKETS, MARBLES, TICKET, TONIGHT, TRIP } from './words.js';

const PI = Math.PI;
// Your bag. It stands packed by every bed you sleep in till July (low.js unpack), and nobody remarks on it but Hal, once (docs/story-arc.md).
export const bag = () => solid([[B(0.36, 0.27, 0.2), 0x7a6a44, 0, 0.135, 0], [B(0.32, 0.02, 0.16), 0x2d2a22, 0, 0.268, 0], [B(0.37, 0.2, 0.02), 0x8a7850, 0, 0.18, 0.105, 0.1], [B(0.3, 0.13, 0.045), 0x857349, 0, 0.09, 0.118], [B(0.04, 0.3, 0.012), 0x4a3a26, -0.1, 0.15, 0.125, 0.06], [B(0.04, 0.3, 0.012), 0x4a3a26, 0.1, 0.15, 0.125, 0.06], [new THREE.TorusGeometry(0.13, 0.012, 6, 18, PI), 0x4a3a26, 0, 0.27, -0.08]]);
export const HAND = '"Bradley Hand","Segoe Script","Comic Sans MS",cursive';
const ME = { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 174 };
// ---- Missing a little (Finn, 2026-12-28: "I like the little button prompt scenes, and I don't want them to ever be that annoying. you should probably be able to fail though, a little"; docs/story-arc.md) ----
// Turned till it is tight, and let go while the bar is in the green: held past the end it slips back a bit and you go on from there. Once; the second time it is simply tight.
export function* snug(D, words, secs, each, slipped = () => {}) {
  const { S, input, sound } = D; S.hint(S.btn('go', words)); const bar = S.el.hint.querySelector('i'), green = document.createElement('div');
  green.style.cssText = 'height:8px;margin:.45em 0 -8px;border-radius:2px;background:linear-gradient(90deg,#ffffff2e 68%,#7fb256 68%)'; if (bar) { bar.style.marginTop = 0; bar.style.height = '8px'; bar.style.position = 'relative'; bar.style.opacity = 0.85; bar.before(green); }
  yield; let t = 0, was = false, slips = 0, to = 0;
  for (;;) {
    const dt = yield; if (to) { t = Math.max(to, t - dt * 2.4); if (t === to) to = 0; } else if (input.held) { was = true; t += dt / secs; } else { if (was && t >= 0.68) break; was = false; }
    if (t >= 1) { t = 1; if (slips++) break; to = 0.4; sound.clank(); input.rumble(0.8, 0.4, 140); slipped(); }
    S.fill(t); each(t, dt);
  }
  S.hint();
}
export const OCT = 7.6;       // the middle of October: the game's year begins in March
export const COAT = wear({ top: 'thermal', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'boots' }, ME);
// Who flies the seaplane that lands on Old Chainstay's lake (lake.js): in the clothes they have in Explore (newfolk.js).
export const LINNET = { kit: { head: 'none', top: 'thermal', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'work-boots', carry: 'scarf' }, look: { skin: 4, hair: 'short', hairColor: 'auburn', beard: 'none', height: 177 } };
// And who is out in the rain on Topcap (topcap.js).
export const PHILO = wear({ head: 'bucket', top: 'wool-sweater', over: 'mackinaw', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 5, hair: 'short', hairColor: 'grey', height: 164 });
export const PEOPLE = {
  You: COAT,
  Hal: wear({ head: 'mill-cap', top: 'thermal', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'boots' }, { skin: 3, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 184 }),
  Dot: wear({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boots', carry: 'scarf', eyes: 'wire-specs' }, { skin: 4, hair: 'bun', hairColor: 'white', height: 158 }),
  Walt: wear({ head: 'bucket', top: 'flannel-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'full', height: 180 }),
  Dee: wear({ head: 'beanie', top: 'snap-t', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 4, hair: 'ponytail', hairColor: 'black', height: 168 }),
  Mo: wear({ top: 'tee-sky', over: 'trucker-jacket', bottoms: 'g-shorts', shoes: 'chucks-black' }, { skin: 5, hair: 'short', hairColor: 'black', height: 176 }),
  Ines: wear({ top: 'thermal', over: 'transit-coat', bottoms: 'jeans-rolled', shoes: 'boots', eyes: 'wire-specs' }, { skin: 2, hair: 'bun', hairColor: 'grey', height: 166 }),
  Edie: wear({ head: 'pom-beanie', top: 'fair-isle', over: 'mackinaw', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 1, hair: 'bun', hairColor: 'white', height: 160 }),
  Frank: wear({ head: 'ushanka', top: 'thermal', over: 'sherpa-trucker', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'moustache', height: 186 }),
  Ferris: wear({ top: 'thermal', bottoms: 'overalls', shoes: 'boots', carry: 'neck-bandana' }, { skin: 4, hair: 'short', hairColor: 'white', beard: 'short', height: 190 }),
  Nell: wear({ head: 'beanie', top: 'wool-sweater', bottoms: 'work-pants', shoes: 'boots' }, { skin: 2, hair: 'long', hairColor: 'auburn', height: 172 }),
  Wendell: wear({ head: 'beanie', top: 'wool-sweater', over: 'detroit-jacket', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 5, hair: 'short', hairColor: 'grey', beard: 'full', height: 171 }),
  Dana: wear({ head: 'beanie', top: 'flannel-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 3, hair: 'ponytail', hairColor: 'brown', height: 172 }),      // (no beard: Explore's letters call her she)
  Pim: wear({ head: 'cap-flipped', top: 'tee-rust', bottoms: 'g-shorts', shoes: 'chucks-black' }, { skin: 3, hair: 'shaggy', hairColor: 'black', height: 126 }),
  Bo: wear({ head: 'beanie', top: 'ringer-red', bottoms: 'overalls', shoes: 'boots' }, { skin: 4, hair: 'shaggy', hairColor: 'dark', height: 138 }),
  Junie: wear({ head: 'pom-beanie', top: 'wool-sweater', bottoms: 'jeans-rolled', shoes: 'boots' }, { skin: 2, hair: 'long', hairColor: 'brown', height: 149 }),
  Tove: wear({ head: 'beanie', top: 'snap-t', bottoms: 'work-pants', shoes: 'boots' }, { skin: 1, hair: 'ponytail', hairColor: 'grey', height: 170 }),
  Otto: wear({ head: 'mill-cap', top: 'flannel-green', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, { skin: 3, hair: 'short', hairColor: 'white', beard: 'full', height: 172 }),
};
const VOICE = { Linnet: 150, Philo: 168, Bertil: 102, Hobday: 116, Rae: 188, Al: 90, Osamu: 96, Fenno: 100, Ghislaine: 194, Wilf: 106, Nobu: 110, Sverre: 86, Burgi: 186, Moira: 206, Kiyo: 232, Aki: 128, Hal: 105, Dana: 200, Walt: 92, Dot: 215, Pim: 330, Dee: 240, Mo: 180, Ines: 200, Edie: 225, Frank: 98, Ferris: 84, Wendell: 122, Nell: 190, Bo: 310, Junie: 270, Tove: 170, Otto: 100, Wim: 112, Lotte: 220, Roz: 195, Ansel: 96, Tilda: 235, Gil: 160, Casper: 94, Tunde: 118, Enid: 210, Edda: 188, Zelda: 320, Wilma: 176, Solange: 182, Vesna: 205, Cosmo: 124, Dorrit: 228, Plumb: 236, Ferro: 88, Lottie: 216, Perrin: 126, Olive: 208, Augusta: 198, Leopold: 114, Urs: 90, Hanae: 226, Maybelle: 178, Purdy: 102, Hyacinth: 222, Horace: 94, Prudence: 172, Cuthbert: 108 };

// Hal's timetable: the front of it. On the back is the page you fill in (sheet.js).
export function timetable() {
  const c = paper(0.15, 0.2, { px: 600, bg: '#efe6cf', ink: '#2f5d46', basic: true }); c.material.side = THREE.DoubleSide;
  c.draw([[ASK.card[0], 60, 130, 66, { weight: 700 }], ...STOPS.map((n, i) => [n, 60, 302 + i * 62, 36, { weight: 600 }]), [ASK.card[1], 60, 200, 36, {}], [ASK.sky[0], 60, 612, 36, { weight: 600 }], [ASK.sky[1], 350, 612, 40, { font: HAND, ink: '#3a3f44' }], [ASK.card[2], 110, 712, 60, { font: HAND, ink: '#3a3f44' }]], x => { x.lineCap = 'round'; x.lineWidth = 6; x.strokeStyle = '#2f5d4677'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(350, 290 + i * 62); x.lineTo(540, 290 + i * 62); x.stroke(); } });
  return c;
}
// as: what somebody has on for this part of the story, by name, where it isn't what they always wear.
export function people(D, K, as = {}) {
  const { S, V, lerp, clamp, ease, sound } = D;
  // ---- Talk. The eyes go to whoever is speaking, they look at you, and there is a murmur under the words, each in a voice of their own. ----
  const murmur = (who, words) => { const f = VOICE[who]; if (!f) return; const n = Math.min(9, 2 + Math.round(words.length / 7)); for (let i = 0; i < n; i++) sound.tone({ type: 'triangle', freq: f * (1 + 0.16 * Math.sin(i * 2.3 + words.length)), to: f * (0.94 + 0.1 * Math.sin(i * 1.7)), len: 0.07, vol: 0.022, at: 0.02 + i * 0.105 }); };
  const face = F => F.at().add(V(0, 1.5 * (F.high ?? 1), 0));
  const talk = function* (E, cast, lines, { stay = false } = {}) {
    for (const l of [lines].flat()) {
      const who = /^(?:Mrs\. )?(\w+): /.exec(l)?.[1], F = cast[who];
      if (F) { F.see(E.at); F.want.talk = true; music.met(who); murmur(who, l.slice(l.indexOf(': ') + 2)); if (!stay) S.par(K.turn(E, face(F), 0.55)); }
      yield* S.line(l); if (F) F.want.talk = false;
    }
  };
  const folk = (name, x, z, face, more) => { const F = D.folk(as[name] ?? PEOPLE[name], x, z, face, { rest: 0, ...more }); F.high = (as[name] ?? PEOPLE[name]).look.height / 174; F.name = name; (D.about ??= {})[name] = F; return F; };
  const listPaper = (done = 0, LIST = FIRST) => { if (LIST === FIRST) return frontPage(done); const c = paper(0.17, 0.2, { px: 680, bg: '#f3ecd8', ink: '#24355e', lined: 0, basic: true }); c.material.side = THREE.DoubleSide; const f = { font: HAND }; c.draw([[LIST.head, 60, 110, 64, { ...f, weight: 700 }], ...LIST.rows.map((r, i) => [`${i + 1}  ${r}`, 60, 250 + i * 118, 56, f]), [LIST.foot, 130, 250 + LIST.rows.length * 118 + 30, 46, { ...f, ink: '#24355eaa' }]], x => { x.strokeStyle = '#b8442f'; x.lineWidth = 9; x.lineCap = 'round'; for (let i = 0; i < done; i++) { x.beginPath(); x.moveTo(52, 236 + i * 118); x.quadraticCurveTo(330, 222 + i * 118, 610, 240 + i * 118); x.stroke(); } }); return c; };
  // The front of Wren's list: a line an island, in the order the train comes to them, and what there is to do under the first. The rest have a line to write it on. `done`: how many jobs under the first are crossed off.
  const frontPage = (done = 0) => { const c = paper(0.17, 0.2, { px: 680, bg: '#f3ecd8', ink: '#24355e', lined: 0, basic: true }), f = { font: HAND }, y = i => i ? 372 + i * 78 : 206, job = i => 262 + i * 52; c.material.side = THREE.DoubleSide;
    c.draw([[FIRST.head, 60, 110, 64, { ...f, weight: 700 }], ...FIRST.rows.map((r, i) => [`${i + 1}  ${r}`, 60, y(i), 46, { ...f, weight: 700 }]), ...FIRST.first.map((r, i) => [r, 112, job(i), 40, f]), [FIRST.foot, 60, 772, 38, { ...f, ink: '#24355eaa' }]], x => { x.lineCap = 'round'; x.strokeStyle = '#24355e44'; x.lineWidth = 4; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(420, y(i) + 2); x.lineTo(620, y(i) + 2); x.stroke(); } x.strokeStyle = '#b8442f'; x.lineWidth = 8; for (let i = 0; i < done; i++) { x.beginPath(); x.moveTo(104, job(i) - 12); x.quadraticCurveTo(300, job(i) - 20, 520, job(i) - 9); x.stroke(); } }); return c; };
  // Something written, held up in front of you till a button puts it away.
  const read = function* (E, arm, c, words = 'Fold it up') {
    S.add(c); let up = 0, down = false, held = true;
    S.par((function* () { while (held) { up = clamp(up + (yield) * (down ? -2.8 : 2.8), 0, 1); const e = ease(up); c.position.copy(E.p(0.01, lerp(-0.5, 0, e), 0.29)); c.quaternion.copy(D.camera.quaternion); c.rotateX(lerp(-0.9, -0.06, e)); arm.grip(E.p(0.088, lerp(-0.5, 0, e) - 0.085, 0.286), E.p(0.42, -0.62, 0.02), E.r.clone().multiplyScalar(-0.4).addScaledVector(E.u, 1), 0.006, 0.7); } })());
    sound.page(); yield* S.wait(0.8); yield* S.press(words); sound.page(); down = true; yield* S.wait(0.36); held = false; arm.hide(); S.drop(c);
  };
  // A rod in somebody's hand, held out over the water.
  const fishing = F => { const pole = S.add(solid([[C(0.004, 0.014, 2.6, 8).rotateX(PI / 2), 0x6a4b32, 0, 0, 1.0], [C(0.02, 0.02, 0.24, 8).rotateX(PI / 2), 0x2c2f33, 0, 0, -0.2]])), v = V(0, 0, 0); F.want.hands = [[-0.06, 1.0, 0.36], [0.08, 1.06, 0.42]]; S.par((function* () { while (pole.parent) { F.hand(1, v); pole.position.copy(v); pole.rotation.set(-0.32, F.g.rotation.y, 0, 'YXZ'); yield; } })()); return pole; };
  return { talk, murmur, face, folk, listPaper, read, fishing };
}
// The first purple house along the harbor road on Little Ringham: a chair on its porch, two bowls and a jar beside it, and an umbrella left open. Nobody says whose it is (Wren, on the last night before: what happened to Bea is true).
export function porch(D) {
  const x = -83.7, z = 193.3, o = D.S.add(solid([[B(0.5, 0.05, 0.46), 0x4f7f86, 0, 0.44, 0], [B(0.05, 0.62, 0.46), 0x4f7f86, 0.24, 0.72, 0, 0, -0.14], ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => [B(0.05, 0.44, 0.05), 0x3b6067, a * 0.21, 0.22, b * 0.19]), [B(0.4, 0.42, 0.34), 0x9a7348, -0.05, 0.21, 0.62], [C(0.085, 0.05, 0.06, 12), 0xf0ead8, -0.12, 0.45, 0.55], [C(0.085, 0.05, 0.06, 12), 0xf0ead8, 0.02, 0.45, 0.71], [C(0.045, 0.045, 0.13, 10), 0x7fa05a, 0.09, 0.485, 0.53]])), u = D.S.add(umbrella());
  const y = D.height(-78, 196) + 0.28; o.position.set(x, y, z); u.position.set(x + 0.45, y + 0.5, z - 0.85); u.rotation.set(0.2, 0, 1.75);
}
// While the island is yours to ride about on: what is in your pockets, what is on the list of missions, and what Hal says over the counter. `list`: how far the list in your pocket says you are;
// `jobs`: missions besides the drawbridge; `shop`: Hal's lines, one after another.
export function yours(D, { list = null, jobs = () => [], shop = null, book = null, bridge = true }) {
  const st = D.state, need = requires('bridge'), q = D.P.quay, at = bridge && q && !noted('drawn') && { x: q.x, z: q.z };      // (the drawbridge, till it is mended)
  let said = 0;
  give(st, 'hex'); if (bridge) turnedAway(st, 'bridge');      // (bridge: false before you have been to look at it. Said here as well, for a game that was past them before there was a roll)
  const eat = id => { (st.eaten ??= []).push(id); D.sound.tone({ noise: true, freq: 900, len: 0.18, vol: 0.05 }); };
  window.yearPockets = () => POCKETS.map((p, i) => i === 2 && noted('drawn') ? MARBLES : p).filter(p => !st.eaten?.includes(p[3]) && (p[3] !== 'orange' || bridge || noted('drawn') || load().part !== 'dusk')).map(([icon, name, note, food], i) => ({ icon, name, note: i === 1 && list ? list() : i === 0 && book ? book : note, ...food && { go: () => eat(food), use: 'Eat it', stay: true } })).concat(findPocket(), sheetPocket(), window.yearFinn?.() ?? []);
  window.yearCounter = w => shop && w === 0 ? shop[said++ % shop.length] : null;
  window.yearMissions = () => D.apart ? D.sideJobs?.() ?? [] : [...jobs(), ...D.post ? [D.post] : [], ...findMission(), ...D.sideJobs?.() ?? [], ...at ? [{ id: 'bridge', group: 'Story', title: need.name, note: `${need.needs} ${need.how} ${LOCKED.bridge.when}`, at }] : []];
  // And where each of those stands in the world, for the marks over them (sidemarks.js) and the button there: also what nobody has told you of yet (`quiet`), which is on no list or map and shows only from close by.
  const sides = () => [...D.apart ? [] : jobs().filter(m => m.group !== 'Story'), ...D.sideJobs?.() ?? [], ...D.apart ? [] : D.untold?.() ?? []].filter(m => m.at && !m.id.startsWith('grow:'));
  phoneThere(D);
  let at0 = -1, were = []; const cached = () => { const t = performance.now(); if (t - at0 > 120) { at0 = t; were = sides(); } return were; };
  window.yearSides = () => D.S.quiet ? cached() : []; D.sidesAt = cached; D.S.later(() => { D.sidesAt = null; });
  Object.assign(st, { kit: { ...st.kit, ...COAT.kit }, look: { ...st.look, ...COAT.look } });
  D.boarding = false; if (MAP_ID === 'tutorial') porch(D); whistle(D); besides(D); D.S.par(rails(D)); D.S.par(jotting(D)); D.S.par(parcel(D));
  return () => at && D.offer(at, LOCKED.bridge.look, () => window.yearBag?.open({ show: 'welder' }), 6);
}
// The goal is a train: a pin on the platform, and the button from anywhere at the station, on foot or on the bike, the platform end to end and the road behind it (Finn, 2026-12-27: "The area where you press
// triangle to take the train at Little Ringham Depot ... needs to be bigger. I just spent some time like walking around the platform looking for the button to pop up"). In a free stretch.
export const AT_STATION = { along: 16, front: 10, back: 14 };        // meters from where you would stand to board: each way along the track, over it, and behind
export const atStation = (x, z) => { const s = Math.sin(STATION.facing), c = Math.cos(STATION.facing), dx = x - STATION.x, dz = z - STATION.z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.abs(a) < AT_STATION.along && b < AT_STATION.front && b > -AT_STATION.back; };
export const platform = () => ({ x: STATION.x + Math.sin(STATION.facing) * 2.7, z: STATION.z + Math.cos(STATION.facing) * 2.7 });
export function* board(D, { goal, take }) {
  D.goal(goal, platform()); D.boarding = true; yield* D.S.wait(1.5); do yield* D.taken(() => { const q = D.me(); return atStation(q.x, q.z) && !atPhone(D, q) ? q : null; }, take, 1, true); while (!(yield* whereTo(D, nextStop())));      // (and still boarding as it goes black, or a second press would ask where to again: yours() puts it back)
}
// And at any other time, where there is another island to go back to (trips.js).
function* rails(D) {
  if (!islands(load().part).some(id => id !== MAP_ID)) return;
  do yield* D.S.wait(1); while (!D.S.quiet);      // a train that is the goal says so first: a press as the stretch begins took you “back for a visit” to the island the story was going to
  for (;;) { yield* D.taken(() => { const q = D.me(); return !D.boarding && atStation(q.x, q.z) && !atPhone(D, q) ? q : null; }, TRIP.take, 1, true); yield* whereTo(D); }
}
// The train goes once any three of the island's nine are on your tree (sidelist.js NINE): how many are is the goal till then, and the list of missions has the rest.
export function* three(D) {
  const n = () => hung(MAP_ID, D.state, noted).length; if (n() >= THREE_OF) return;
  yield* D.S.wait(6.5); for (const l of MAP_ID === 'tutorial' ? TICKET.say : TICKET.again) yield* D.S.line(l);
  if (n() < THREE_OF) D.S.say(label(TICKET.where[D.input.using] ?? TICKET.where.keys), 6);
  for (let was = -1; n() < THREE_OF;) { if (n() !== was) D.goal(TICKET.goal, null, `${was = n()} of ${THREE_OF}`); yield* D.S.wait(0.5); }
  yield* D.S.wait(5); D.S.say(TICKET.enough, 4);
}
export { note, noted };

// A bed to go to while the evening is still coming on (D.free's `dusk`): by daylight it is somewhere to go in, and once it is dark it is bed. Either ends the day, so nobody waits for the clock
// (Finn, 2026-12-30: "it says go to bed, but like it's the day"). words: { light, in, goal, at }.
export function* bedtime(D, bed, words, r) {
  for (const night of [false, true]) {
    if (!night && D.host.dark() > 0.4) continue; let hit = false; D.goal(night ? words.goal : words.light, bed);
    const off = D.offer(bed, night ? words.at : words.in, () => { hit = true; }, r, 2.5); while (!hit && (night || D.host.dark() <= 0.4)) yield; off(); if (hit) return;
  }
}
// The first time there is a bed to go to: that there is no hurry, what else there is, and where to look it up (Finn, 2026-12-28: "it should also show you that there are other side quests you can find in the menu").
// Up for a while, longer if you stop by the bed to think about it; in nobody's way, and once a game.
export function* tonight(D, bed) {
  const { S, input } = D, st = D.state; if (st.tonight) return; const jobs = () => (window.yearMissions?.() ?? []).filter(q => q.id !== 'bridge'); for (let t = 0; t < 3 && !jobs().length;) t += yield; if (!jobs().length) return;
  const card = document.createElement('div'); card.id = 'tonight'; const row = (l, s) => `<div style="${s}">${l}</div>`; card.style.cssText = 'position:fixed;z-index:3;pointer-events:none;left:4vw;top:15vh;transform:translate(-14px,0) rotate(-0.8deg);opacity:0;background:#f4e9cd;color:#2b1d14;padding:2.2vh 3.4vh 2.4vh;border-radius:3px;box-shadow:0 10px 34px #0007;font-family:var(--print);font-weight:600;transition:opacity .3s,transform .3s;max-width:min(78vw,60vh);text-align:left';
  let shown = ''; const draw = () => { const l = jobs(), most = jobs().length > 7 ? 6 : 7, html = row(TONIGHT.head, 'font:900 italic clamp(21px,4vh,38px)/.95 var(--decal);text-transform:uppercase') + row(TONIGHT.open, 'font-size:clamp(14px,2.2vh,21px);margin-top:1.1vh;opacity:.8') + l.slice(0, most).map(q => row(`☐ ${q.title}`, 'font-size:clamp(15px,2.5vh,24px);margin-top:.5vh')).join('') + (l.length > most ? row(TONIGHT.more(l.length - most), 'font-size:clamp(14px,2.2vh,21px);margin-top:.5vh;opacity:.8') : '')
    + (st.knows?.jobs ? '' : row(label(TONIGHT.where[input.using] ?? TONIGHT.where.keys), 'font-size:clamp(15px,2.5vh,24px);margin-top:1.3vh;color:#c2412a;font-weight:700')) + row(TONIGHT.safe, 'font-size:clamp(14px,2.2vh,21px);margin-top:.5vh'); if (html !== shown) card.innerHTML = shown = html; };
  draw(); document.body.append(card); S.later(() => card.remove()); yield; card.style.opacity = 1; card.style.transform = 'translate(0,0) rotate(-0.8deg)'; D.sound.page();
  for (let t = 0; t < 15 || t < 60 && Math.hypot(D.me().x - bed.x, D.me().z - bed.z) < 9;) { t += yield; card.style.visibility = S.quiet ? '' : 'hidden'; if (Math.floor(t * 2) !== Math.floor((t - 0.02) * 2)) draw(); }
  st.tonight = true; (st.settings.told ??= {})['menu:jobs'] = 2; card.style.opacity = 0; yield* S.wait(0.4); card.remove();
}
