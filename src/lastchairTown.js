// Last Chair put up and working: its houses (lastchairMesh.js), its people, and what the action button offers there. lastchair.js has where, who and what they say. main.js makes one on Wrenchberg.
//
// frame(dt, w) every frame, in Explore and in a story's scenes (from the sky's own frame); offers(x, z, add) as homeDays.js's, for the bike; here(x, z) the same for somebody on foot.
// show(on): the townspeople and what they offer, there or not, for a scene that wants the square to itself. fire(on): the fire kept in or out by a story; null and it goes by the hour.
import * as THREE from 'three';
import * as world from './world.js';
import { Kit } from './countryBuildings.js';
import { drawTown, createTow } from './lastchairMesh.js';
import { person, live, act } from './peopleMesh.js';
import { PLACES, SEATS, SPOTS, FOLK, FIRE, TOW, NAME, TINS, WAX, MAP_WORDS, GLOVES, STAKE, put, lineFor, wax } from './lastchair.js';
import { SNACKS, COFFEES, BEERS, addTo, addBeer } from './snacks.js';

const NEAR = 85, FAR = 100;                                // metres: the people are made this near, and let go of past that
const COUNTERS = { inge: 'inge', tuva: 'tuva', berit: 'lend', ebba: 'mug', pelle: 'bar' };     // who is talked to across a counter, and the spot in front of it
// (On the bike the view stays the bike's: the card's own turns round who is on foot.)
// d: { scene, state, bike, mirror, toast, answer(name, words, at), activities(), talkCard(name, words), sound, save, story (Story mode), skis() a way to put them on or null, busy() somebody else has the bike }
export function createLastChair(d) {
  const { scene, state, bike } = d, bare = (x, z) => world.height(x, z, false), clumps = drawTown(bare), tow = createTow(bare);
  for (const c of clumps) { scene.add(c.g); c.g.traverse(o => { if (o.isMesh && !o.userData.noMirror) o.layers.enable(d.mirror); }); }
  scene.add(tow.g);
  let shown = true, dark = 0, snowed = 0, kept = null, was = { night: -1, snow: -1 }, pull = null, t = 0;
  const said = {}, read = {}, here = p => Math.hypot(p.x - FIRE.x, p.z - FIRE.z);
  const lit = () => kept ?? (dark > 0.25 || snowed > 0.2);

  // ---- The people ----
  const folk = Object.entries(FOLK).map(([id, F]) => { const [k, u, v] = F.at, P = PLACES[k], [x, z] = put(P, u, v); return { id, F, x, z, y: world.height(x, z) + (F.up ?? 0), a: P.a + F.face, spot: SPOTS[COUNTERS[id]] ?? { x, z }, me: null }; });
  const by = id => folk.find(f => f.id === id);
  // Sixten's boots: buckled in November, and not since.
  const skiBoots = () => { const k = new Kit(3); for (const e of [-0.13, 0.13]) { k.box(0.13, 0.12, 0.33, 0xe07a2c, e, 0.06, 0.04); k.box(0.13, 0.3, 0.16, 0xe07a2c, e, 0.25, -0.05, { r: [0.12, 0, 0] }); for (const y of [0.09, 0.2, 0.31]) k.box(0.15, 0.025, 0.07, 0xf3e7cf, e, y, 0.05); } const g = k.done('boots'); g.traverse(o => { o.castShadow = false; }); return g; };
  function people(on) {
    for (const f of folk) if (on && !f.me) {
      f.me = person(f.F); f.me.castShadow = !COUNTERS[f.id]; f.me.layers.enable(d.mirror); scene.add(f.me);
      if (f.F.boots) { f.boots = skiBoots(); f.boots.position.set(f.x + Math.sin(f.a) * 0.46, f.y, f.z + Math.cos(f.a) * 0.46); f.boots.rotation.y = f.a; scene.add(f.boots); }
    } else if (!on && f.me) { for (const m of [f.me, f.boots]) if (m) { m.removeFromParent(); m.traverse(o => o.geometry?.dispose()); } f.me = f.boots = null; }
  }
  function move(dt, you) {
    for (const f of folk) {
      const near = Math.hypot(you.x - f.x, you.z - f.z) < 5, eyes = [you.x, (you.y ?? f.y) + 1.55, you.z], want = { x: f.x, y: f.y, z: f.z, face: f.a, look: near ? eyes : null, talk: t < (f.talks ?? 0) };
      if (f.F.sit) Object.assign(want, { sit: 1, seat: f.F.sit[0], feet: [0, f.F.sit[1]] });
      if (f.id === 'ulla' && !near) want.look = [f.x + 9 * Math.sin(1.96), f.y + 1.3, f.z + 9 * Math.cos(1.96)];             // where a bus would come from
      if (f.id === 'nils') want.hands = [[-0.16, 0.72, 0.42], [0.16, 0.72, 0.42]];
      // Each sister keeps an eye on the other's customers.
      const other = f.id === 'inge' ? by('tuva') : f.id === 'tuva' ? by('inge') : null; if (other && !near && Math.hypot(you.x - other.spot.x, you.z - other.spot.z) < 3) { want.look = [other.spot.x, f.y + 1.4, other.spot.z]; want.hands = [[-0.12, 1.08, 0.2], [0.12, 1.12, 0.2]]; }
      if (f.id === 'ebba' && !near) { const a = t * 2.1; want.hands = [[-0.1, 1.12, 0.34], [0.1 + 0.05 * Math.cos(a), 1.2, 0.34 + 0.05 * Math.sin(a)]]; }       // stirring
      if (f.id === 'pelle' && !near) { const a = t * 1.8; want.hands = [[-0.05, 1.2, 0.3], [0.08 + 0.03 * Math.cos(a), 1.22, 0.3 + 0.03 * Math.sin(a)]]; }                          // a glass that is clean by now
      if (near && !f.met) { f.met = true; if (f.id !== 'nils' || !dark) act(f.me, f.id === 'ulla' || f.id === 'sixten' ? 'nod' : 'wave'); } else if (Math.hypot(you.x - f.x, you.z - f.z) > 15) f.met = false;
      live(f.me, dt, want);
    }
  }

  // ---- Talking, and what is over the counters ----
  const line = f => { const words = lineFor(f.id, said[f.id] = (said[f.id] ?? -1) + 1, { snow: snowed > 0.2, dark: dark > 0.5 }); f.talks = t + 1.2 + words.length * 0.05; return words; };
  function buy(price, name, give, done) { if (state.caps < price) return d.toast(`${price} caps: you have ${state.caps}.`, 2.5); state.caps -= price; give(state); d.sound.pickup?.(); d.save(); d.toast(done ?? `Bought: ${name}. It’s in your bag.`, 3); }
  const sells = (name, note, price, give, done) => ({ label: `${name} · ${price} caps`, note, go: () => buy(price, name, give, done) });
  const eat = (id, price) => sells(SNACKS[id].name, `${SNACKS[id].bites} bites`, price, s => addTo(s, 'snack', id, 1));
  const ROWS = {
    cocoa: () => [sells('Hot chocolate', COFFEES.choc.say, COFFEES.choc.price, s => addTo(s, 'coffee', 'choc', 1)), eat('bun', 2), eat('whoopie', 3)],
    bar: () => [sells(`A ${BEERS.highlife.short}`, 'Cold. Everything here is', 2, s => addBeer(s, 'highlife', 1)), eat('cheese', 3), eat('pie', 3)],
    wax: f => [...(snowed > 0.2 ? [sells('Wax my skis', 'A little faster on snow, for two miles', WAX.price, s => { wax(s, f.id); const o = by(f.id === 'inge' ? 'tuva' : 'inge'); if (o.me) act(o.me, 'shrug'); }, TINS[f.id].done)] : []),
      { label: 'Look under the tin', note: TINS[f.id].name, go: () => d.toast(`In very small print: “Same as the ${f.id === 'inge' ? 'red' : 'blue'} one. Don’t tell her. Love, Mom.”`, 5) }],
    skis: () => { const on = d.skis(), shop = d.shop?.(); return [...(shop ? [{ label: 'Look at skis', note: shop.first ? 'Your first pair is free' : 'Six pairs, and yours', go: shop.go }] : []), ...(on ? [{ label: shop && !shop.first ? 'Put my skis on' : 'Borrow a pair of skis', note: 'Berit minds the bike', go: on }] : [])]; },
  };
  function talk(f) {
    const words = line(f), rows = f.F.asks ? ROWS[f.F.asks](f) : [];
    if (!rows.length) return d.answer(f.F.name, words, f);
    d.activities().menu(f.F.name, rows, { back: 'Bye', talk: d.activities().standing() ? { at: { walk: [f.x, f.z] } } : {} }); d.talkCard(f.F.name, words);
  }
  const next = (id, list) => list[(read[id] = (read[id] ?? -1) + 1) % list.length];
  // What is in reach: { name, label, go }, nearest first.
  function reach(x, z) {
    const out = [], add = (r, P, name, label, go) => { const m = Math.hypot(P.x - x, P.z - z); if (m < r) out.push({ m, name, label, go }); };
    if (shown && !d.away?.()) for (const f of folk) add(COUNTERS[f.id] ? 2.4 : 2.6, f.spot, f.F.name, `talk to ${f.F.name}`, () => talk(f));
    add(2.2, SPOTS.map, 'The map', 'look at the map', () => d.toast(next('map', MAP_WORDS), 6)); add(2, SPOTS.gloves, 'The glove tree', 'look at the gloves', () => d.toast(next('gloves', GLOVES), 5)); add(1.8, PLACES.stake, 'The snow stake', 'see how deep it gets', () => d.toast(STAKE[0], 5));
    return out.sort((a, b) => a.m - b.m);
  }

  // ---- The Flat Tow: takes hold of whoever is on a bike at its foot, and lets go at the other end, at the same height ----
  const [tx, tz] = TOW.from, long = TOW.to[0] - tx;
  function hauled(dt) {
    if (!pull) return; const s = bike.x - tx, off = bike.z - tz + 0.9;
    if (d.busy() || Math.abs(off) > 1.6 || s < -2.5 || pull.t > 20) { pull = null; return; }
    if (s > long - 1.2) { pull = null; d.toast('The top. Exactly as high as the bottom.', 4); return; }
    pull.t += dt; const v = TOW.pace * Math.min(1, pull.t / 0.8); bike.vx = v; bike.vz = -off * 1.2; bike.heading += Math.atan2(Math.sin(TOW.a - bike.heading), Math.cos(TOW.a - bike.heading)) * Math.min(1, dt * 3);
  }

  const api = {
    NAME, SPOTS, FOLK, folk, clumps, fires: [{ x: FIRE.x, y: bare(FIRE.x, FIRE.z) + 0.12, z: FIRE.z, going: lit }], groups: clumps.map(c => c.g),
    // light(n), 0 to 1: its lamps and windows, at once and out of turn; no number and it goes by the hour again.
    light(n = null) { if (n === null) was.night = -1; else for (const { g } of clumps) g.userData.night(n); },
    show(on) { shown = !!on; if (!on) people(false); }, fire(on = null) { kept = on; }, get shown() { return shown; }, talk: id => talk(by(id)),
    offers(x, z, add) {
      for (const o of reach(x, z)) add(o.label, o.go, { direct: true, where: o.name });
      if (!pull && !d.busy() && Math.hypot(x - tx, z - tz) < 3) add('hold on to the tow', () => { pull = { t: 0 }; }, { direct: true, where: 'The Flat Tow', note: 'Eight seconds, no hill' });
    },
    here: (x, z) => reach(x, z)[0] ?? null,
    // At the bar and the bus stop you are right at the seat, or it is somebody to talk to that is offered.
    seatBy(x, z, r = 2) { let m = r, s = null; for (const q of SEATS) { const e = Math.hypot(q.x - x, q.z - z); if (e < (q.k === 'bar' || q.k === 'stop' ? Math.min(m, 0.55) : m) && !(shown && folk.some(f => f.F.sit && Math.hypot(f.x - q.x, f.z - q.z) < 0.4))) { m = e; s = q; } } return s && { ...s, y: world.height(s.x, s.z) + s.y }; },
    fireBy: (x, z, r) => lit() && Math.hypot(FIRE.x - x, FIRE.z - z) < r ? [FIRE.x, FIRE.z] : null,
    marks: () => [{ x: PLACES.bar.x, z: PLACES.bar.z, color: '#b4473c', icon: '🚡', kind: 'places', label: `${NAME}: cocoa, wax, a fire` }, ...(d.shop?.() ? [{ x: PLACES.hut.x, z: PLACES.hut.z, color: '#2f4a6b', icon: '⛷️', kind: 'places', label: `The ski shop, in ${NAME}` }] : [])],
    // w: { eye, you, dark, snow: how much lies there }
    frame(dt, w) {
      t += dt; dark = w.dark; snowed = w.snow; const far = here(w.eye), night = Math.round(dark * 20) / 20, snow = Math.round(Math.min(1, snowed) * 10) / 10;
      for (const { g } of clumps) { if (night !== was.night) g.userData.night(night); if (snow !== was.snow) g.userData.snow(snow); } was = { night, snow };
      if (shown && far < NEAR) people(true); else if (far > FAR) people(false);
      if (folk[0].me) move(dt, w.you); tow.g.visible = far < 160; if (tow.g.visible) tow.frame(dt);
      hauled(dt);
    },
  };
  return api;
}
