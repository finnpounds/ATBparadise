// Riding with friends, in the game (net.js does the connecting). Up to four riders: the host's map, time of day, season,
// weather and wind for everyone; each rider keeps their own save, bike, parts and finds. The others are drawn on their own
// bikes in their own clothes, with a name over them and a mark on the maps. A spare part can be dropped on the ground for
// the others: the first to ride over it gets it. Started from the pause menu's "Ride with friends"; a link with #ride=CODE
// joins. main.js calls frame(), line(), marks(). Games together (friendgames.js has the rules): the host's device referees,
// activities.js plays them; here is the asking round, and the messages.
import * as THREE from 'three';
import { buildBike, poseBike, disposeBike, fuse } from './bikeMesh.js';
import { buildItem, buildStand } from './itemMesh.js';
import { person, live, posed, smokeAt } from './peopleMesh.js';
import { createShowing, createProps, createTrack, sane, openBody, openHand, openEyes, openPlace, HZ } from './showing.js';
import { SMOKES } from './snacks.js';
import { PARTS, SLOTS, title } from './catalogue.js';
import { spares } from './garage.js';
import { MAP_ID, MAPS, OPEN, chooseMap } from './maps.js';
import { encode, decode } from './share.js';
import { host, join, pack, unpack, fromLink, RATE, MAX } from './net.js';
import { createReferee, NAMES, ROUND, PROVES, clean } from './friendgames.js';
import { COURSES, setUpCans } from './venues.js';
import { windAt, exposure } from './wind.js';

const COLOURS = ['#22d3ee', '#f472b6', '#a78bfa', '#fb923c'];
const KEEP = 'altbike.ride';          // sessionStorage: the ride to get back into after the page reloads onto the host's map

export function createParty({ scene, bike, state, world, take, save, toast, found, menu, standing, activities, sound = null, ridden = () => true, mesh: myBike = () => null, mount = () => null, steed = () => {}, free = () => true }) {
  let net = null, retried = false;
  const riders = new Map(), items = new Map(), asked = new Set(), shared = new Map();   // shared: the friends' bin at home, key -> item
  const showing = createShowing(scene), props = createProps(scene);      // what each is doing (showing.js): sent, and drawn
  let sent = 0, told = 0, did = 0, over = 0, mine = null;     // mine: the rider's own day and night, clock and weather, given back on leaving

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
    const r = { who: w, colour, build, looks, ride: null, parked: null, person: null, label: tag(w.name || 'Rider', colour), target: null, shown: null, track: createTrack() };
    scene.add(r.label);
    riders.set(id, r);
  }
  function gone(id) {
    const r = riders.get(id);
    if (!r) return;
    for (const m of [r.ride, r.parked]) if (m) { scene.remove(m); disposeBike(m); }
    if (r.person) scene.remove(r.person);
    props.gone(id); steed(id, null, 0);
    scene.remove(r.label); r.label.material.map.dispose(); r.label.material.dispose();
    riders.delete(id);
  }
  const angle = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;
  const ahead = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), TURN = new THREE.Quaternion();
  function draw(id, r, dt) {
    if (!r.target) return;
    const t = r.target.b;
    if (!r.shown || Math.hypot(t.x - r.shown.x, t.z - r.shown.z) > 30) r.shown = { ...t };   // first seen, or off the train: no gliding
    const s = r.shown, k = Math.min(1, dt * 12);
    // Between the ten a second: on along the way it was going, and eased toward where it says it is.
    s.x += (t.vx ?? 0) * dt; s.z += (t.vz ?? 0) * dt;
    for (const f of ['x', 'y', 'z', 'pitch', 'lean', 'steer', 'wheelie', 'nose', 'stand', 'drift', 'table']) s[f] += ((t[f] ?? 0) - (s[f] ?? 0)) * k;
    s.heading = angle(s.heading, t.heading, k);
    s.flipOver = angle(s.flipOver ?? 0, t.flipOver ?? 0, k);       // part way round a flip
    s.crank = angle(s.crank, t.crank, Math.min(1, dt * 20));
    for (const f of ['vx', 'vz', 'foot', 'ring', 'cog', 'grounded', 'walking', 'skid', 'backing', 'carry', 'onStand', 'pedalling']) s[f] = t[f];
    const foot = r.target.foot, has = r.target.has, to = has?.lift ?? 0;
    r.lift = Math.abs(to - (r.lift ?? 0)) < 0.02 ? to : (r.lift ?? 0) + (to - (r.lift ?? 0)) * Math.min(1, dt * 14);
    s.smoke = has && { ...has, lift: r.lift };
    const show = (m, on) => { if (m) m.visible = on; };
    const now = r.track.at(performance.now()), off = now?.k !== undefined, trick = now?.w;     // just what they are at, if that has come: off the bike when it says where the bike is
    props.draw(id, now?.t, now?.l); steed(id, now?.o, dt);
    if (trick) Object.assign(s, { twirl: trick.twirl, twirlWay: trick.way, twirlAt: trick.at, pose: trick.pose, poseWay: trick.poseWay, footOut: trick.foot, wave: trick.wave, waveT: performance.now() / 1000 });
    else if (s.pose || s.twirl || s.footOut || s.wave) Object.assign(s, { twirl: '', twirlAt: 0, pose: '', footOut: false, wave: 0 });
    let mesh, body = null;                            // body: whichever holds what they smoke
    if (off || foot) {                                // off the bike: it stands where it was left (or lies in the boat), they are where they are
      mesh = r.parked ??= (m => (scene.add(m), m))(fuse(buildBike(r.build, { rider: false, lite: true, who: r.looks }), true));
      const P = r.person ??= (p => (scene.add(p), p))(person(r.looks)), hold = has && { hold: has.what, id: has.id, left: has.left };
      let at = null;
      P.visible = true;
      if (now?.b) { posed(P, openBody(now.b)); at = P.position; }
      else if (now?.e) {                              // seen from their own eyes: they stand and walk as anyone does, their hands where they have them
        const e = openEyes(now.e), c = Math.cos(e.yaw), q = Math.sin(e.yaw), k = P.userData.life.k;
        const grips = now.h && now.h.map(h => { const g = openHand(h); if (!g) return null; const x = g.at.x - e.x, z = g.at.z - e.z; g.at.set(x * c - z * q, g.at.y - e.y, x * q + z * c); g.q?.premultiply(TURN.setFromAxisAngle(UP, -e.yaw)); return g; });
        live(P, dt, { x: e.x, y: e.y, z: e.z, face: e.yaw, sit: e.seat ? 1 : 0, ...(e.seat && { seat: e.seat }), look: [e.x + q * 9, e.y + 1.6 * k + 9 * Math.tan(e.pitch), e.z + c * 9], grips, sesh: hold, lift: r.lift });
        if (grips?.some(Boolean) && Math.abs(angle(P.userData.life.yaw, e.yaw, 1) - P.userData.life.yaw) > 0.02) { P.userData.life.yaw = e.yaw; P.rotation.y = e.yaw; }   // turned with their aim, or the hands would lag behind it
        at = P.position;
      } else if (foot && !off) { live(P, dt, { x: foot.x, y: world.height(foot.x, foot.z), z: foot.z, face: foot.yaw, loose: true, sesh: hold, lift: r.lift }); at = P.position; }
      else P.visible = false;                         // aboard something: a boat with a figure of its own, a train
      if (P.visible) body = P;
      if (at) r.label.position.set(at.x, at.y + 2.15, at.z); else r.label.position.set(s.x, s.y + 2.4, s.z);
    } else {
      mesh = r.ride ??= (m => (scene.add(m), m))(fuse(buildBike(r.build, { who: r.looks, lite: true }), true));
      show(r.person, false);
      body = mesh;
      r.label.position.set(s.x, s.y + 2.05, s.z);
    }
    show(r.ride, mesh === r.ride); show(r.parked, mesh === r.parked && !(off && !now.k));
    poseBike(mesh, s, s.pedalling, dt);
    if (off && now.k) { const k = openPlace(now.k); mesh.position.copy(k.at); if (k.q) mesh.quaternion.copy(k.q); }
    if (body && has?.what === 'smoke' && Math.hypot(s.x - bike.x, s.z - bike.z) < 60) {     // theirs smokes too, off the end and breathed out
      const K = SMOKES[has.id];
      body.updateMatrixWorld(true);
      const from = body === r.person ? smokeAt(body) : body.userData.smokeAt;
      if (from && now?.s) from.tip = ahead.set(...now.s).divideScalar(1000).clone();       // laid as they are, what they hold is one of their things, and its end was sent
      if (from) activities.smoke.follow(r, { tip: K?.vape ? null : from.tip, mouth: from.mouth, dir: from.dir ?? ahead.set(Math.sin(s.heading), 0, Math.cos(s.heading)), lift: r.lift, big: K?.weed ? 1.4 : K?.vape ? 1.7 : 1 }, dt);
    }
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
      return { label: title(part), note: `${SLOTS[slot]} · ${cond < 1 ? 'used' : 'new'}`, go() {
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

  // ---- Games together ----
  let game = null, ref = null, passed = null;    // game: the referee's last word; passed: a game you said no to
  const inGame = () => !!game?.players.some(p => p.id === net?.id);
  const referee = () => ref ??= createReferee({ name: who, riders: () => riders.size + 1, holes: c => COURSES[c]?.holes,
    wind: h => state.wind ? windAt(state.wind, ...h.tee, exposure(world, ...h.tee)).map(v => Math.round(v * 100) / 100) : [0, 0],
    tell(S) { const m = { S: structuredClone(S) }; net?.play(m); heard(m); } });
  // To the referee (yours, if you host), or straight to the other players ({ x }): a throw, a shot, the kendama in your hand.
  const send = m => { if (!net) return; if (net.hosting) moved(net.id, m); else net.play(m); };
  function moved(from, m) {                           // on the host: what a player says
    if (!m || typeof m !== 'object') return;
    if (m.show) { net.play({ show: m.show, from }, from); if (from !== net.id) activities.friendSaw(from, m.show); }
    else referee().hear(from, m);
  }
  function heard(m) {                                 // on every device: what the referee says, or what another player is doing
    if (m.show) return activities.friendSaw(m.from, m.show);
    const S = m.S, was = game;
    if (!S) return;
    game = S.phase === 'over' ? null : S;
    const you = S.players.some(p => p.id === net?.id), first = was?.id !== S.id;
    if (S.phase === 'lobby') {
      if (first && S.by !== net?.id && activities.askInKen({ title: `${clean(who(S.by))} is up for ${what(S)}.`, yes: { label: 'Join in', note: 'You are brought to where they are', go: () => say('join') }, no: () => say('pass') })) toast(`${clean(who(S.by))} is up for ${what(S)}. Finish your line.`, 4);
      else if (first && S.by !== net?.id) toast(`${clean(who(S.by))} is up for ${what(S)}. ${free() ? 'The action button joins in' : 'Join from the pause menu, Ride with friends'}.`, 8);
      else if (!first && S.players.length > was.players.length && S.by === net?.id) toast(`${S.players.at(-1).name} is in.`, 3);
    } else if (S.why === 'nobody' && you) toast('Nobody joined in this time.', 4);
    else if (S.why === 'off' && you) toast('That game is off.', 3);
    else if ((you || activities.friendsOn(S.id)) && !activities.friendGame(S, first || was.phase === 'lobby', free())) { toast('The game started without you: you were in the middle of something.', 5); send({ a: 'leave', id: S.id }); }
  }
  const what = S => S.game === 'disc' ? `disc golf, ${S.count} hole${S.count > 1 ? 's' : ''}` : S.game === 'dama' ? `${S.word === 'KEN' ? 'a game of KEN' : 'KEN, spelled KENDAMA'}, ${S.proves || 'no'} prove-it${S.proves === 1 ? '' : 's'} each` : `shooting cans, ${ROUND} seconds`;
  function ask(m) {
    if (game) return toast('There is a game on already.', 3);
    if (!riders.size) return toast('Nobody is riding with you yet: invite them first.', 4);
    if (!free()) return toast('Finish what you are doing first.', 3);
    send({ a: 'open', ...m });
    toast('Asking your friends...', 3);
  }
  function say(a) {
    if (!game) return;
    if (a === 'join' && !free()) return toast('Finish what you are doing first, then join in.', 3);
    if (a === 'pass') passed = game.id;
    send({ a, id: game.id });
    if (a === 'join') toast('You are in. It starts once everyone has answered.', 4);
  }
  // The start cards: every game, or the ones for the place you are at ('disc', 'dama', 'cans').
  function games(only) {
    const p = standing() ?? { x: bike.x, z: bike.z, yaw: bike.heading }, at = [p.x, p.z, p.yaw], opts = [];
    if (!only || only === 'disc') {
      const far = c => Math.hypot(c.holes[0].tee[0] - p.x, c.holes[0].tee[1] - p.z);
      const i = COURSES.map((c, i) => i).filter(i => !COURSES[i].wild && COURSES[i].holes.length).sort((a, b) => far(COURSES[a]) - far(COURSES[b]))[0];
      if (i != null) for (const n of new Set([Math.min(3, COURSES[i].holes.length), COURSES[i].holes.length]))
        opts.push({ label: `Disc golf: ${n === COURSES[i].holes.length ? `all ${n} holes` : `${n} holes`}`, note: `${COURSES[i].name || 'The course by town'} · a throw at a time, farthest out goes next`, go: () => ask({ game: 'disc', course: i, count: n }) });
    }
    if (!only || only === 'dama') opts.push({ label: 'Play KEN', note: 'Kendama: match the line or take a letter', go: () => ken(at) });
    if (!only || only === 'cans') opts.push({ label: `Shoot cans: ${ROUND} seconds`, note: `All at once at the same cans, everyone with ${activities.slingName()}. Most cans down wins`, go() {
      const range = setUpCans(...at);
      if (!range) return toast('No room to set up cans here: trees or water all round. Try somewhere more open.', 4);
      ask({ game: 'cans', at, range, sling: activities.slingId() });
    } });
    menu('Play with your friends', opts);
  }
  // KEN, and what it is played with: kept for next time.
  function ken(at, sel = 0) {
    const how = state.settings.ken ??= { word: 'KEN', proves: PROVES[0] }, turn = (list, v) => list[(list.indexOf(v) + 1) % list.length], again = i => ken(at, i);
    menu('A game of KEN', [
      { label: 'Start', note: 'Your friends are asked to join. Three tries to match a line', go: () => ask({ game: 'dama', word: how.word, proves: how.proves, at }) },
      { label: `Prove-its: ${how.proves || 'none'}${how.proves ? ' each' : ''}`, note: 'On your last letter, out of tries, call one: whoever set the line must land it again, or there is no letter. With none, the last letter has a fourth try', go() { how.proves = turn([0, 1, 2, 3], how.proves); save(); again(1); } },
      { label: `Playing to: ${how.word}`, note: how.word === 'KEN' ? 'Three letters' : 'Seven letters, a long one', go() { how.word = turn(['KEN', 'KENDAMA'], how.word); save(); again(2); } },
      { label: 'Who sets', note: 'Whoever asks sets first, then it goes round, landed or not. No line twice in a game', go: () => again(3) },
    ], { sel });
  }
  // What the action button does about a game being got together: join in, or (yours) start with who's in. { label, go } or null.
  function invite1() {
    if (!net || game?.phase !== 'lobby') return null;
    if (game.by === net.id) return game.players.length > 1 ? { label: `start ${NAMES[game.game].toLowerCase()} now (${game.players.length} in)`, go: () => say('start') } : null;
    return inGame() || passed === game.id || !free() ? null : { label: `join ${clean(who(game.by))}: ${what(game)}`, go: () => say('join') };
  }
  const club = { me: () => net?.id, send, games, riding: () => !!net && riders.size > 0, at: id => riders.get(id)?.target?.foot ?? null };
  activities.setClub(club);

  // ---- The ride ----
  const on = {
    ready: err => { if (err) { toast(err, 6); end(); } },
    play: (from, m) => net?.hosting ? moved(from, m) : heard(m),
    does(id, p) { const r = riders.get(id); if (r && sane(p)) r.track.push(p, performance.now()); },
    shape(id, p) { if (riders.has(id)) props.piece(id, p); },
    join(id, w) { add(id, w); showing.again(); ref?.again(); toast(`${w.name || 'A friend'} joined the ride.`, 4); },
    known: id => riders.has(id),
    who(id, w) { const r = riders.get(id); if (r && w.bike !== r.who.bike) add(id, w); else if (r) r.who = w; },
    leave(id) { const n = who(id); gone(id); ref?.gone(id); toast(`${n} left the ride.`, 4); },
    state(id, p) { const r = riders.get(id); if (r) r.target = unpack(p); },
    drop: dropped,
    gone: picked,
    note: t => toast(t, 6),
    welcome(m) {
      retried = false;
      if (m.world?.map && m.world.map !== MAP_ID) return move(m.world.map, m.host.name);
      add('h', m.host); showing.again();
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
    if (!OPEN.includes(map)) { end(); toast(`${by} is on a map this version of the game doesn't have. If you both reload the page, you can ride together.`, 8); return; }
    game = null; activities.friendsGone();
    sessionStorage.setItem(KEEP, net.code);
    toast(`Off to ${MAPS[map]?.name ?? 'the host’s map'}, where ${by} is riding...`, 4);
    net.close(); net = null;
    save();
    setTimeout(() => chooseMap(map), 600);
  }
  function apply(w) {
    mine ??= { daynight: state.settings.daynight, clock: state.clock, year: state.year, weather: structuredClone(state.weather), wind: state.wind && { ...state.wind } };
    state.settings.daynight = w.daynight;
    state.clock = w.clock;
    if (w.year != null) state.year = w.year;
    if (w.weather) Object.assign(state.weather, w.weather);
    if (w.wind) state.wind = { ...state.wind, ...w.wind };
  }
  function end() {
    game = ref = null;
    activities.friendsGone();
    net?.close(); net = null;
    for (const id of [...riders.keys()]) gone(id);
    props.end();
    for (const key of [...items.keys()]) { const d = items.get(key); scene.remove(d.g); items.delete(key); }
    shared.clear();
    stands(0);
    if (mine) { state.settings.daynight = mine.daynight; state.clock = mine.clock; state.year = mine.year; state.yearTo = null; Object.assign(state.weather, mine.weather); state.wind = mine.wind ?? state.wind; mine = null; }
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
    if (activities.friendsOn()) return toast('You are in a game: ◯ or Esc twice leaves it.', 3);
    if (!net) return menu('Ride with friends', [
      { label: 'Invite friends', note: `Host a ride: up to ${MAX} of you, from anywhere. You get a link to send.`, go: hostRide },
      { label: `Your name: ${name().replace(/[<&]/g, '')}`, note: 'What your friends see over your head', go: rename },
    ]);
    menu(`Ride ${net.code} · ${riders.size + 1} rider${riders.size ? 's' : ''}${net.hosting ? ', hosted here' : ''}`, [
      ...(!game ? riders.size ? [{ label: 'Play a game together', note: 'Disc golf, KEN on the kendama, or shooting cans', go: () => games() }] : []
        : game.phase === 'lobby' && !inGame() ? [{ label: `Join ${clean(who(game.by))}: ${what(game)}`, note: 'You and your bike are brought there', go: () => say('join') }, ...(passed === game.id ? [] : [{ label: 'Not this time', note: 'They start without you', go: () => say('pass') }])]
        : game.phase === 'lobby' ? [...(invite1() ? [{ label: 'Start the game now', note: `${game.players.map(p => p.name).join(', ')}`, go: () => say('start') }] : []), { label: game.by === net.id ? 'Call the game off' : 'Not playing after all', note: 'The ride goes on', go: () => say('leave') }] : []),
      ...(net.hosting ? [{ label: 'Invite more friends', note: 'The link again', go: invite }] : []),
      { label: 'Drop a part here', note: 'A spare, for the first friend to ride over it', go: dropHere },
      { label: net.hosting ? 'End the ride' : 'Leave the ride', note: net.hosting ? 'Everyone rides on alone in their own world' : 'You ride on alone, in your own world', go() { end(); sessionStorage.removeItem(KEEP + '.host'); toast('Riding alone again.', 3); } },
    ]);
  }

  // What you are doing, for the friends to see (showing.js): your figure and all that is shown while you are off the bike, a trick while on it;
  // nothing at all for plain riding, which the ten a second say. Cans and kendama together are played over again on each device (friendgames.js).
  function perform(now) {
    if (now - did < 1000 / HZ - 4 || !riders.size) return;
    did = now;
    const playing = activities.friendsOn() ? game?.game : null, off = !ridden() && playing !== 'cans' && playing !== 'dama';
    const w = !off && ridden() && (bike.twirl || bike.pose || bike.footOut || bike.wave) ? { twirl: bike.twirl || '', way: bike.twirlWay || 1, at: Math.round((bike.twirlAt || 0) * 1000) / 1000, pose: bike.pose || '', poseWay: bike.poseWay || 1, foot: !!bike.footOut, wave: Math.round((bike.wave || 0) * 100) / 100 } : null;
    const aboard = !off && ridden() && !playing ? showing.look(now, { bike: myBike(), spot: bike, riding: true, more: w && { w } }) : null;     // the few things you ride on or behind
    if (aboard && (w || aboard.t || aboard.l)) { over = 4; net.does(aboard); }
    else if (off) {
      over = 4;
      const s = activities.smokeEnd(), o = mount();                    // o: the horse you are on
      net.does(showing.look(now, { body: activities.showBody(), bike: myBike(), spot: bike, game: !!playing, more: { ...(s && { s: s.toArray().map(v => Math.round(v * 1000)) }), ...(o && { o }) } }));
    } else if (over) { over--; net.does({ m: Math.round(now), z: 1 }); }        // and that is that, said more than once: any one may be lost
    for (const p of showing.next()) net.shape(p);
  }

  // Each frame: send where you are ten times a second; the host sends the world every five seconds; draw the others;
  // anything dropped that you ride over is asked for (the host says who got it first).
  function frame(dt, now) {
    if (!net) return;
    if (now - sent > 1000 / RATE) { sent = now; const at = standing(); net.state(pack(bike, at, at ? activities.inHand() : bike.smoke)); }
    if (net.hosting && now - told > 5000) {
      told = now;
      net.world({ map: MAP_ID, daynight: !!state.settings.daynight, clock: state.clock, year: state.year, weather: state.weather, wind: state.wind });
    }
    perform(now);
    for (const [id, r] of riders) draw(id, r, dt);
    if (ref) ref.tick(Math.min(1, (now - (ref.at ?? now)) / 1000)), ref.at = now;     // real seconds, whatever the frame rate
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
    return { x: p.x, z: p.z, color: r.colour, kind: 'friends', keep: true, label: full && r.who.name };
  }).concat([...items.values()].map(({ it }) => ({ x: it.x, z: it.z, color: '#22d3ee', kind: 'friends', shape: 'tip', label: full && 'A part dropped by a friend' })));

  // Opened from a link (#ride=CODE), or back after the page started again on the host's map.
  {
    const code = fromLink(location.hash) ?? sessionStorage.getItem(KEEP), again = sessionStorage.getItem(KEEP + '.host');
    if (fromLink(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (code) setTimeout(() => joinRide(code), 1500);
    else if (again) setTimeout(() => { net = host(me(), on, again); toast(`Still hosting ride ${again}: your friends will follow you here.`, 5); }, 1500);
  }
  addEventListener('pagehide', () => net?.close(true));
  return { open, games, invite: invite1, game: () => game, frame, line, marks, riding: () => !!net, hosting: () => !!net?.hosting, host: hostRide, join: joinRide, link: () => net && link(), leave() { end(); sessionStorage.removeItem(KEEP + '.host'); }, riders, items, drop: item => net?.drop(item), friendsBin };
}
