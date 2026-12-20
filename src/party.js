// Riding with friends, in the game (net.js does the connecting). Up to four riders: the host's map, time of day, season,
// weather and wind for everyone; each rider keeps their own save, bike, parts and finds. The others are drawn on their own
// bikes in their own clothes, with a name over them and a mark on the maps. A spare part can be dropped on the ground for
// the others: the first to ride over it gets it. Started from the pause menu's "Ride with friends"; a link with #ride=CODE
// joins. main.js calls frame(), line(), marks().
import * as THREE from 'three';
import { buildBike, poseBike, disposeBike, fuse } from './bikeMesh.js';
import { buildItem, buildPerson, buildStand } from './itemMesh.js';
import { PARTS, SLOTS, title } from './catalogue.js';
import { spares } from './garage.js';
import { MAP_ID, MAPS, chooseMap } from './maps.js';
import { encode, decode } from './share.js';
import { host, join, pack, unpack, fromLink, RATE, MAX } from './net.js';

const COLOURS = ['#22d3ee', '#f472b6', '#a78bfa', '#fb923c'];
const KEEP = 'altbike.ride';          // sessionStorage: the ride to get back into after the page reloads onto the host's map

export function createParty({ scene, bike, state, world, take, save, toast, found, menu, personLook, standing }) {
  let net = null, retried = false;
  const riders = new Map(), items = new Map(), asked = new Set(), shared = new Map();   // shared: the friends' bin at home, key -> item
  let sent = 0, told = 0, mine = null;     // mine: the rider's own day and night, clock and weather, given back on leaving

  // Your name over your head: set from the ride card; until then a rider number, so four new riders aren't all 'Rider'.
  const name = () => state.settings.rideName ||= `Rider ${10 + Math.floor(Math.random() * 90)}`;
  const me = () => ({ name: name(), bike: encode(state.build), kit: state.kit, look: state.look });
  const who = id => riders.get(id)?.who.name ?? (id === net?.id ? name() : 'A friend');

  // ---- The others, drawn ----
  function tag(text, colour) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.font = '600 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(20,20,22,.7)'; g.beginPath(); g.roundRect(8, 6, 240, 52, 18); g.fill();
    g.fillStyle = colour; g.fillText(text.slice(0, 14), 128, 33);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
    s.scale.set(1.6, 0.4, 1); s.renderOrder = 10;
    return s;
  }
  function add(id, w) {
    if (id === net?.id) return;
    gone(id);
    const colour = COLOURS[riders.size % COLOURS.length] , build = decode(w.bike)?.build ?? state.build;
    const looks = { kit: w.kit ?? state.kit, look: w.look ?? state.look };
    const r = { who: w, colour, build, looks, ride: null, parked: null, person: null, label: tag(w.name || 'Rider', colour), target: null, shown: null };
    scene.add(r.label);
    riders.set(id, r);
  }
  function gone(id) {
    const r = riders.get(id);
    if (!r) return;
    for (const m of [r.ride, r.parked]) if (m) { scene.remove(m); disposeBike(m); }
    if (r.person) scene.remove(r.person);
    scene.remove(r.label); r.label.material.map.dispose(); r.label.material.dispose();
    riders.delete(id);
  }
  const angle = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
  function draw(r, dt) {
    if (!r.target) return;
    const t = r.target.b;
    if (!r.shown || Math.hypot(t.x - r.shown.x, t.z - r.shown.z) > 30) r.shown = { ...t };   // first seen, or off the train: no gliding
    const s = r.shown, k = Math.min(1, dt * 12);
    // Between the ten a second: on along the way it was going, and eased toward where it says it is.
    s.x += (t.vx ?? 0) * dt; s.z += (t.vz ?? 0) * dt;
    for (const f of ['x', 'y', 'z', 'pitch', 'lean', 'steer', 'wheelie', 'nose', 'stand', 'drift', 'table']) s[f] += ((t[f] ?? 0) - (s[f] ?? 0)) * k;
    s.heading = angle(s.heading, t.heading, k);
    s.crank = angle(s.crank, t.crank, Math.min(1, dt * 20));
    for (const f of ['vx', 'vz', 'foot', 'ring', 'cog', 'grounded', 'walking', 'skid', 'backing', 'carry', 'onStand', 'pedalling']) s[f] = t[f];
    const foot = r.target.foot, show = (m, on) => { if (m) m.visible = on; };
    let mesh;
    if (foot) {                                       // off the bike: it stands where it was left, they walk about
      mesh = r.parked ??= (m => (scene.add(m), m))(fuse(buildBike(r.build, { rider: false, lite: true })));
      r.person ??= (p => (scene.add(p), p))(buildPerson(personLook(r.looks)));
      r.person.visible = true;
      r.person.position.set(foot.x, world.height(foot.x, foot.z), foot.z);
      r.person.rotation.y = foot.yaw;
      r.label.position.set(foot.x, r.person.position.y + 2.15, foot.z);
    } else {
      mesh = r.ride ??= (m => (scene.add(m), m))(fuse(buildBike(r.build, { who: r.looks, lite: true })));
      show(r.person, false);
      r.label.position.set(s.x, s.y + 2.05, s.z);
    }
    show(r.ride, mesh === r.ride); show(r.parked, mesh === r.parked);
    poseBike(mesh, s, s.pedalling, dt);
  }

  // ---- Things dropped on the ground ----
  function dropped(it) {
    if (items.has(it.key) || shared.has(it.key)) return;
    const part = PARTS[it.slot]?.find(p => p.id === it.id);
    if (!part) return;
    if (it.bin) {                                     // into the friends' bin at home, not onto the ground
      shared.set(it.key, it);
      if (it.by !== net?.id) toast(`${who(it.by)} put a ${title(part)} in the friends' bin at home.`, 5);
      return;
    }
    const g = new THREE.Group(), thing = buildItem(it.slot, part), ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 6, 24), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
    thing.position.y = 0.35;
    g.add(thing, ring);
    g.position.set(it.x, world.height(it.x, it.z), it.z);
    scene.add(g);
    items.set(it.key, { it, g, thing });
    if (it.by !== net?.id) toast(`${who(it.by)} dropped a ${title(part)} by the trail. Ride over it to pick it up.`, 5);
  }
  function picked(key, to, it0) {
    const d = items.get(key), it = d?.it ?? shared.get(key) ?? it0;
    shared.delete(key);
    if (d) { scene.remove(d.g); d.g.traverse(o => o.geometry?.dispose()); items.delete(key); }
    asked.delete(key);
    if (!it) return;
    const part = PARTS[it.slot]?.find(p => p.id === it.id);
    if (to === net?.id) {
      take(it.slot, it.id, it.cond ?? 1, true, `picked it up where ${who(it.by)} left it by the trail`);
      found(part ? title(part) : 'A part', `${SLOTS[it.slot] ?? ''} · ${it.by === net?.id ? 'back out of the friends\' bin' : `from ${who(it.by)}`}. It's in your parts.`);
      save();
    } else if (part) toast(`${who(to)} picked up the ${title(part)}.`, 4);
  }
  function dropHere() {
    const list = spares(state);
    if (!list.length) return toast('No spare parts to drop: everything you own is on the bike.', 4);
    menu('Drop a spare part here for your friends', list.slice(0, 30).map(([slot, id, cond]) => {
      const part = PARTS[slot].find(p => p.id === id);
      return { label: title(part), note: `${SLOTS[slot]} · ${Math.round(cond * 100)}%`, go() {
        if (!net) return;
        delete state.owned[slot][id];
        const side = bike.heading + Math.PI / 2;
        net.drop({ slot, id, cond, x: bike.x + Math.sin(side) * 1.4, z: bike.z + Math.cos(side) * 1.4 });
        save();
        toast(`Dropped the ${title(part)}. The first friend to ride over it gets it.`, 5);
      } };
    }));
  }

  // ---- Home ----
  // The friends' bin: anyone on the ride puts a spare in from the garage tab at home, and anyone takes it out (first come).
  const friendsBin = {
    on: () => !!net,
    list: () => [...shared.values()].map(it => ({ ...it, from: it.by === net?.id ? 'you' : who(it.by) })),
    put(slot, id) {
      const cond = state.owned[slot]?.[id];
      if (!net || cond === undefined) return false;
      delete state.owned[slot][id];
      net.drop({ slot, id, cond, bin: true });
      save();
      return true;
    },
    take(key) { if (net && shared.has(key) && !asked.has(key)) { asked.add(key); net.grab(key); } },
  };
  // A repair stand more in the yard for each friend riding with you, out from the garage wall beside yours.
  let racks = null;
  function stands(n) {
    if ((racks?.children.length ?? 0) === n) return;
    if (racks) { scene.remove(racks); racks = null; }
    const G = world.GARAGE, S = G?.shed;
    if (!n || !S?.stand) return;
    racks = new THREE.Group();
    const [fx, fz] = G.face, along = Math.atan2(fz, -fx);
    for (let i = 0; i < n; i++) {
      const x = S.stand[0] + fx * 1.7 * (i + 1), z = S.stand[1] + fz * 1.7 * (i + 1), st = buildStand();
      st.position.set(x, world.height(x, z), z); st.rotation.y = along;
      racks.add(st);
    }
    scene.add(racks);
  }

  // ---- The ride ----
  const on = {
    ready: err => { if (err) { toast(err, 6); end(); } },
    join(id, w) { add(id, w); toast(`${w.name || 'A friend'} joined the ride.`, 4); },
    known: id => riders.has(id),
    who(id, w) { const r = riders.get(id); if (r && w.bike !== r.who.bike) add(id, w); else if (r) r.who = w; },
    leave(id) { const n = who(id); gone(id); toast(`${n} left the ride.`, 4); },
    state(id, p) { const r = riders.get(id); if (r) r.target = unpack(p); },
    drop: dropped,
    gone: picked,
    note: t => toast(t, 6),
    welcome(m) {
      retried = false;
      if (m.world?.map && m.world.map !== MAP_ID) return move(m.world.map, m.host.name);
      add('h', m.host);
      for (const r of m.riders) add(r.id, r.who);
      for (const it of m.items) dropped(it);
      if (m.world) apply(m.world);
      toast(`Riding with ${[m.host.name, ...m.riders.map(r => r.who.name)].join(', ')}.`, 5);
    },
    world: w => { if (w.map !== MAP_ID) move(w.map, who('h')); else apply(w); },
    full() { toast(`That ride is full: ${MAX} riders at most.`, 5); end(); },
    // The host's page went away (the train to another map, or a reload): they host the same ride again as it comes back,
    // so try once more in ten seconds.
    end(why, away) {
      const code = net?.code;
      end();
      if (away && code && !retried) { retried = true; toast('The host has gone for a moment. Trying to catch up with them...', 5); setTimeout(() => !net && joinRide(code), 10e3); return; }
      toast(why || 'The ride is over. You ride on in your own world.', 6);
    },
  };
  // The host's world: their map (by train, the page starts again on it and rejoins), their time, season, weather and wind.
  function move(map, by) {
    sessionStorage.setItem(KEEP, net.code);
    toast(`Off to ${MAPS[map]?.name ?? 'the host’s map'}, where ${by} is riding...`, 4);
    net.close(); net = null;
    save();
    setTimeout(() => chooseMap(map), 600);
  }
  function apply(w) {
    mine ??= { daynight: state.settings.daynight, clock: state.clock, weather: structuredClone(state.weather), wind: state.wind && { ...state.wind } };
    state.settings.daynight = w.daynight;
    state.clock = w.clock;
    if (w.year != null) state.year = w.year;
    if (w.weather) Object.assign(state.weather, w.weather);
    if (w.wind) state.wind = { ...state.wind, ...w.wind };
  }
  function end() {
    net?.close(); net = null;
    for (const id of [...riders.keys()]) gone(id);
    for (const key of [...items.keys()]) { const d = items.get(key); scene.remove(d.g); items.delete(key); }
    shared.clear();
    stands(0);
    if (mine) { state.settings.daynight = mine.daynight; state.clock = mine.clock; Object.assign(state.weather, mine.weather); state.wind = mine.wind ?? state.wind; mine = null; }
    sessionStorage.removeItem(KEEP);
  }

  function hostRide() {
    end();
    net = host(me(), on);
    sessionStorage.setItem(KEEP + '.host', net.code);
    invite();
  }
  function joinRide(code) {
    end();
    net = join(code, me(), on);
    toast(`Joining ride ${code}...`, 4);
  }
  // The address as it is (a test tab's ?test stays, so a test joins a test), less the map: the host's map is sent on joining.
  const link = () => location.origin + location.pathname + location.search.replace(/([?&])map=[^&]*&?/, '$1').replace(/[?&]$/, '') + '#ride=' + net.code;
  function invite() {
    const url = link();
    navigator.clipboard?.writeText(url).catch(() => {});
    menu(`Ride ${net.code}: send this link to up to ${MAX - 1} friends<div style="font:500 14px ui-monospace,monospace;margin-top:8px;user-select:all;word-break:break-all;color:#22d3ee">${url}</div><div style="font:500 13px system-ui;opacity:.75;margin-top:4px">Copied. They can be anywhere: they open it on a phone or computer and turn up here. Keep this game open while you ride together.</div>`, [
      ...(navigator.share ? [{ label: 'Share the link', note: 'Messages, email or anything else on this device', go() { navigator.share({ title: 'Ride with me in AltBike', url }).catch(() => {}); } }] : []),
      { label: 'Copy it again', note: 'To paste into a message', go() { navigator.clipboard?.writeText(url).then(() => toast('Link copied.', 3), () => toast(url, 10)); } },
    ]);
  }
  function rename() {
    const n = prompt('Your name on rides with friends', name());
    if (n == null) return;
    state.settings.rideName = n.trim().slice(0, 14) || 'Rider';
    save();
    net?.who(me());
  }
  function open() {
    if (!net) return menu('Ride with friends', [
      { label: 'Invite friends', note: `Host a ride: up to ${MAX} of you, from anywhere. You get a link to send.`, go: hostRide },
      { label: `Your name: ${name().replace(/[<&]/g, '')}`, note: 'What your friends see over your head', go: rename },
    ]);
    menu(`Ride ${net.code} · ${riders.size + 1} rider${riders.size ? 's' : ''}${net.hosting ? ', hosted here' : ''}`, [
      ...(net.hosting ? [{ label: 'Invite more friends', note: 'The link again', go: invite }] : []),
      { label: 'Drop a part here', note: 'A spare, for the first friend to ride over it', go: dropHere },
      { label: net.hosting ? 'End the ride' : 'Leave the ride', note: net.hosting ? 'Everyone rides on alone in their own world' : 'You ride on alone, in your own world', go() { end(); sessionStorage.removeItem(KEEP + '.host'); toast('Riding alone again.', 3); } },
    ]);
  }

  // Each frame: send where you are ten times a second; the host sends the world every five seconds; draw the others;
  // anything dropped that you ride over is asked for (the host says who got it first).
  function frame(dt, now) {
    if (!net) return;
    if (now - sent > 1000 / RATE) { sent = now; net.state(pack(bike, standing())); }
    if (net.hosting && now - told > 5000) {
      told = now;
      net.world({ map: MAP_ID, daynight: !!state.settings.daynight, clock: state.clock, year: state.year, weather: state.weather, wind: state.wind });
    }
    for (const r of riders.values()) draw(r, dt);
    stands(riders.size);
    const foot = standing(), x = foot?.x ?? bike.x, z = foot?.z ?? bike.z;
    for (const [key, d] of items) {
      d.thing.rotation.y += dt;
      if (!asked.has(key) && Math.hypot(d.it.x - x, d.it.z - z) < 1.6 && Math.hypot(bike.vx, bike.vz) < 6) { asked.add(key); net.grab(key); }
    }
  }
  const line = () => net ? `ride ${net.code} · ${riders.size + 1}/${MAX}` : '';
  const marks = full => !net ? [] : [...riders.values()].filter(r => r.target).map(r => {
    const p = r.target.foot ?? r.target.b;
    return { x: p.x, z: p.z, color: r.colour, kind: 'friends', label: full && r.who.name };
  }).concat([...items.values()].map(({ it }) => ({ x: it.x, z: it.z, color: '#22d3ee', kind: 'friends', shape: 'tip', label: full && 'A part dropped by a friend' })));

  // Opened from a link (#ride=CODE), or back after the page started again on the host's map.
  {
    const code = fromLink(location.hash) ?? sessionStorage.getItem(KEEP), again = sessionStorage.getItem(KEEP + '.host');
    if (fromLink(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (code) setTimeout(() => joinRide(code), 1500);
    else if (again) setTimeout(() => { net = host(me(), on, again); toast(`Still hosting ride ${again}: your friends will follow you here.`, 5); }, 1500);
  }
  addEventListener('pagehide', () => net?.close(true));
  return { open, frame, line, marks, riding: () => !!net, hosting: () => !!net?.hosting, host: hostRide, join: joinRide, link: () => net && link(), riders, items, drop: item => net?.drop(item), friendsBin };
}
