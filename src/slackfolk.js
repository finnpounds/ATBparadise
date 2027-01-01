// Slack Line put to work (slackline.js has the places and rules, slacklineMesh.js the looks): who lives there, what they show you, the bait machine, the landlord, and casting the post
// (Finn, 2026-12-27: "quirky npc's"; "we need to rely more on showing"). main.js gives it the same hooks as Homespoke's cozy places (cozy.js): world() every frame, here() for what there
// is to do where you stand, and on(), frame(), action() while you are casting.
//
// For a story (window.slack): lean(k) sets Mrs. Plumb's hut from straight, 0, to as far over as it goes, 1. gather(yes) brings the shopkeepers out round the hole. hide(id, yes) keeps
// somebody out of the way of a cast of its own. post.start() is the casting, post.basket(id) where a basket is. passes() sends the fish by now. Nothing in here needs a story.
import * as THREE from 'three';
import * as world from './world.js';
import { SLACK, FOLK, SEATS, SPOTS, BASKETS, HUTS, SMOKEHOUSE, HOMES } from './slackline.js';
import { slackMesh } from './slacklineMesh.js';
import { puffs } from './cozyMesh.js';
import { person, live, act } from './peopleMesh.js';
import { shown, shownBody } from './showing.js';
import { setFires } from './sky.js';
import { DOORS, SLACKS } from './mainstreet.js';
import { freshFishing } from './fishing.js';
import { pantry } from './snacks.js';
import { quest } from './pay.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = t => { t = clamp(t); return t * t * (3 - 2 * t); }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NEAR = 75, REACH = 2.5;                          // m the people are drawn to; how close you talk from
const kit = o => ({ head: 'none', socks: 'crew-white', shoes: 'wellies', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });

// Who they are. say: a line each time you ask, round and round. size: how big the fish is, shown with the hands: [how wide, how tall], meters. Names, clothes and words are made up.
export const WHO = {
  casper: { n: 'Casper', kit: kit({ head: 'mill-cap', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ hairColor: 'white', beard: 'full', height: 179 }), size: [1.25, 0], say: ['This big.', 'Nineteen years. Any minute now.', 'Winch? Under the bench. Everybody borrows it.'] },
  tunde: { n: 'Tunde', kit: kit({ top: 'tee-cream', over: 'slicker', bottoms: 'jeans-rolled' }), look: look({ skin: 5, hair: 'short', hairColor: 'black', height: 183 }), size: [0.14, 0], say: ['This big. But mean.', 'Casper has never even seen it.'] },
  enid: { n: 'Enid', kit: kit({ head: 'souwester', top: 'thermal', bottoms: 'overalls' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 160 }), size: [0.1, 0.62], say: ['It stands up. Like so.', 'There’s no hook on mine. I like the company.'] },
  edda: { n: 'Edda', kit: kit({ head: 'beanie', top: 'breton', bottoms: 'work-pants' }), look: look({ skin: 4, hair: 'curly', hairColor: 'dark', height: 169 }), size: [0.6, 0.3], say: ['Round. Like a cake.', 'Quiet. You’ll scare it.'] },
  zelda: { n: 'Zelda', kit: kit({ head: 'pom-beanie', top: 'tee-mustard', bottoms: 'shortalls' }), look: look({ skin: 3, hair: 'ponytail', hairColor: 'dark', height: 152 }), size: [1.6, 0], say: ['Bigger than the hole!', 'It goes by all the time. They never look down.', 'Watch the water. Not them.'] },
  wilma: { n: 'Wilma', kit: kit({ top: 'flannel-green', over: 'fishing-vest', bottoms: 'jeans-rolled' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', height: 168 }), sign: 'Slack & Sons', say: ['No sons. The sign looked lonely.', 'That lure works. Not on fish. On fishermen.'] },
  solange: { n: 'Solange', kit: kit({ head: 'bandana', top: 'tee-rust', bottoms: 'work-pants' }), look: look({ skin: 5, hair: 'afro', hairColor: 'black', height: 175 }), sign: 'The Full Creel', say: ['Soup?', 'It’s the same pot since May.', 'Vegetable. I couldn’t. I know them all.'] },
  vesna: { n: 'Vesna', kit: kit({ head: 'porter-cap', top: 'tee-cream', over: 'transit-coat', bottoms: 'work-pants', shoes: 'docs' }), look: look({ skin: 1, hair: 'long', hairColor: 'black', height: 176 }), post: true, say: ['We don’t deliver. We cast.', 'Aim for the basket. Eggs go first.'] },
  cosmo: { n: 'Cosmo', kit: kit({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'grey', beard: 'moustache', height: 186 }), sign: 'Hook, Line & Sweater', say: ['Try it on. Mind the hook.', 'The big one’s for the fish. He’s not been in.'] },
  dorrit: { n: 'Dorrit', kit: kit({ top: 'wool-sweater', bottoms: 'jeans-rolled', shoes: 'docs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'auburn', height: 163 }), say: ['It’s one fish.', 'One. Fish.', 'The belt is original.'] },
  plumb: { n: 'Mrs. Plumb', kit: kit({ top: 'thermal', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'curly', hairColor: 'white', height: 158 }), say: ['They got the house straight.', 'Now the table leans.'], leans: ['It’s not leaning. It’s listening.', 'I had the table cut to fit.'] },
  ferro: { n: 'Ferro', kit: kit({ head: 'bucket', top: 'tee-faded-black', over: 'detroit-jacket', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 4, hair: 'buzz', hairColor: 'black', beard: 'big', height: 188 }), sign: 'The Smokehouse', say: ['Smoked trout. Smoked cheddar.', 'Smoked hat. That one was an accident.'] },
  lottie: { n: 'Lottie', kit: kit({ head: 'straw-hat', top: 'tank-white', bottoms: 'trunks', shoes: 'arizona' }), look: look({ skin: 5, hair: 'long', hairColor: 'dark', height: 171 }), say: ['Cold for nine seconds. Count.', 'The boats stay outside the floats. Mostly.'], winter: ['It’s frozen. I’m still on duty.'] },
};
const PARCELS = [['red', 'eggs'], ['white', 'one left boot'], ['boat', 'a pillow'], ['blue', 'a clock, still going'], ['tower', 'a birthday cake']];
const LINES = { red: 'Ding. Eggs, all twelve.', white: 'Ding. Now they have a pair.', boat: 'Ding. Nobody woke up.', blue: 'Ding. And four minutes slow.', tower: 'Ding. Happy birthday, up there.' };

export function createSlack(d) {
  const { scene, camera, bike, state } = d, S = state.slack ??= { posted: 0, rent: 0 }, T = slackMesh(), Y = SLACK.y, home = T.root; let t = 0, r = null, fires = [], lean = 0, leanTo = 0, gathered = false, dark = 0;
  scene.add(home); home.updateMatrixWorld(true);
  const P = (u, v, h = 0) => { const [x, z] = SLACK.at(u, v); return [x, Y + h, z]; }, you = () => d.activities.walker()?.position ?? bike, far = (u, v, q = you()) => { const [x, z] = SLACK.at(u, v); return Math.hypot(x - q.x, z - q.z); };
  const hidden = new Set(), folk = Object.entries(FOLK).map(([id, F]) => ({ id, F, ...WHO[id], me: null, i: 0, talk: 0, show: 0 }));
  shownBody(() => r?.me);

  // The counters: a door each, as on any main street (mainstreet.js). folk: on foot you talk to whoever is there first, and the shop is its other button.
  for (const H of [...HUTS, SMOKEHOUSE]) {
    const w = folk.find(f => f.sign && (H.id === 'smokehouse' ? f.id === 'ferro' : f.sign.toUpperCase() === H.sign)); if (!w) continue;
    const [u, v] = H.id === 'smokehouse' ? [-31.6, 25] : [H.u + Math.sin(H.a) * 1.3, H.v], [x, z] = SLACK.at(u, v), [wx, wz] = SLACK.at(...w.F.at);
    DOORS.push({ sign: w.sign, folk: true, x, z, b: { x, z }, shop: { ...SLACKS[w.sign], who: { name: w.n, at: { walk: [wx, wz] } } } });
  }

  // ---- The people ----
  function chat(w) {
    const winter = w.winter && frozen(), lines = winter ? w.winter : w.id === 'plumb' && lean > 0.3 ? w.leans : w.say; w.i = w.was === lines ? (w.i + 1) % lines.length : 0; w.was = lines;
    d.speak(w.n, lines[w.i]); w.talk = 2.6; if (w.size && w.i === 0) { w.show = 3.4; w.talk = 0; }
    if (w.id === 'zelda' && w.i) passes();
  }
  const frozen = () => world.isFrozen();
  function people(dt) {
    const p = you(), eye = [p.x, p.y + 1.55, p.z];
    for (const w of folk) {
      const spot = gathered && w.F.gather || w.F.at, [x, , z] = P(...spot), f = Math.hypot(x - p.x, z - p.z), want = f < NEAR && !hidden.has(w.id);
      if (!want) { if (w.me && (f > NEAR + 15 || hidden.has(w.id))) { w.me.removeFromParent(); w.me.geometry.dispose(); w.me = null; } if (w.me) w.me.visible = false; continue; }
      if (!w.me) { w.me = person({ kit: w.kit, look: w.look }); scene.add(w.me); } w.me.visible = true;
      w.talk = Math.max(0, w.talk - dt); w.show = Math.max(0, w.show - dt); const near = f < 5.5, angler = !!w.F.rod, k = soft(Math.min(w.show * 3, (3.4 - w.show) * 3));
      if (near && !w.met && !angler) { w.met = true; act(w.me, 'wave'); } if (f > 25) w.met = false;
      const hands = angler ? w.show ? [[-mix(0.1, w.size[0] / 2, k), mix(0.85, 1.12 - w.size[1] / 2, k), 0.42], [mix(0.1, w.size[0] / 2, k), mix(0.85, 1.12 + w.size[1] / 2, k), 0.42]] : [[0.02, 0.72, 0.4], [0.16, 0.9, 0.52]] : null;
      // The five watch their floats, or each other, or you; only Zelda ever looks at what goes by.
      const F = T.shadow.position, seen = w.id === 'zelda' && pass > 0 ? [SLACK.x + F.x, Y - 0.6, SLACK.z + F.z] : null, other = angler && folk[(Math.floor(t / 7 + w.F.rod * 3) % 5)], at = angler ? P(spot[0] + Math.sin(spot[2]) * 2.6, spot[1] - Math.cos(spot[2]) * 2.6, -0.4) : null;
      live(w.me, dt, { x, y: Y, z, face: spot[2], look: seen ?? (near ? eye : other && other !== w ? P(other.F.at[0], other.F.at[1], 1.2) : at), talk: w.talk > 0, ...(w.F.sit ? { sit: 1, seat: w.F.sit } : null), ...(hands ? { hands } : null) });
    }
  }

  // ---- What goes by under the hole. Now and then, and nobody looks down. ----
  let pass = 0, next = 14, dir = 1;
  let dried = false;
  const passes = () => { if (pass <= 0 && !dried && !frozen()) { pass = 1; dir = -dir; } };
  function under(dt) {
    if ((next -= dt) < 0) { next = 26 + Math.random() * 30; passes(); }
    if (pass > 0) pass -= dt / 7; const k = 1 - clamp(pass), q = T.shadow, x = dir * mix(-8.5, 8.5, k); q.visible = pass > 0; q.position.x = x; q.position.z = -27 + 1.1 * Math.sin(k * 5); q.rotation.y = (dir < 0 ? Math.PI : 0) + 0.12 * Math.sin(t * 3); q.m.material.opacity = 0.62 * clamp(Math.min(k, 1 - k) * 6) * (0.45 + 0.55 * d.day().day);
    T.floats.forEach((f, i) => { const dip = q.visible ? Math.max(0, 1 - Math.hypot(f.position.x - x, f.position.z - q.position.z) / 2.4) : 0; f.position.y = T.W0 + (frozen() ? 0.05 : 0.02 * Math.sin(t * 1.6 + i * 2) - 0.2 * dip); f.b.rotation.z = 0.25 * Math.sin(t * 1.1 + i) * (frozen() ? 0 : 1); });
  }

  // ---- The bait machine, the landlord, the museum ----
  const BAIT = [['worm', 3, 'Three worms. One waves.'], ['worm', 5, 'Five worms, in a row, by height.'], ['mepps', 1, 'A spinner. Somebody’s earring?'], ['worm', 1, 'One worm. He looks hopeful.'], ['beetlespin', 1, 'A rubber beetle. It says thank you.']];
  function bait() { if (state.caps < 1) return d.toast('One cap, and you have none.', 3); state.caps--; const [id, n, say] = BAIT[Math.floor(Math.random() * BAIT.length)], f = state.fishing ??= freshFishing(); f.lures[id] = (f.lures[id] ?? 0) + n; d.sound.pickup?.(); d.toast(say, 3.5); d.save(); }
  function rent() {
    const m = pantry(state).meal, n = m?.fish ?? 0;
    if (!n) return d.toast('The landlord looks at you. Rent is one fish.', 4);
    m.fish = n - 1; S.rent++; d.sound.plop?.(0.5); d.earn(quest(1), S.rent > 1 ? 'Paid again. He gives you change.' : 'Down in one. He gives you change.');
  }
  const exhibit = () => { S.fish = (S.fish ?? 0) + 1; d.toast(S.fish % 2 ? 'THE FISH. Caught 1961. Also caught 1974.' : 'Please do not touch the belt.', 4); const w = folk.find(q => q.id === 'dorrit'); if (w?.me) act(w.me, 'nod'); };

  // ---- Casting the post: hold to load the rod, let go, and it lands where the ring is. A miss is wound back in, only wetter. ----
  const el = css => { const e = document.createElement('div'); e.style.cssText = css; document.body.appendChild(e); return e; };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '.casting #minimap, .casting #mini, .casting #goal, .casting #info, .casting #trailsign, .casting #hud { visibility: hidden !important }' }));
  const cue = el('position:fixed;left:50%;bottom:max(26px,env(safe-area-inset-bottom));transform:translateX(-50%);color:#fff;font:600 16px system-ui;text-shadow:0 1px 3px #000;width:max-content;max-width:94vw;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5'); cue.className = 'lowcue';
  const tell = w => { if (cue.textContent !== w) cue.textContent = w; cue.style.display = w ? 'block' : 'none'; };
  const keys = () => d.pad() ? { x: '✕', o: '◯', look: 'Either stick' } : d.touch() ? { x: 'Hurry', o: 'Be there', look: 'Drag' } : { x: 'Space', o: 'Q', look: 'A D' };
  const lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }), basket = id => { const B = BASKETS.find(b => b.id === id); return P(B.u, B.v, B.up + 0.25); };
  const props = (() => {
    const g = new THREE.Group(), rod = new THREE.Group(), shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.026, 3.2, 6).translate(0, 1.45, 0), lam(0x7a3f28)), reel = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 10).rotateZ(Math.PI / 2).translate(0, 0.12, 0.09), lam(0x2f6f6a)); rod.add(shaft, reel);
    const box = new THREE.Group(); box.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.34), lam(0xc9a26a)), new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.31, 0.06), lam(0xc2452f)));
    const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xf6f4ea })); line.frustumCulled = false;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 6, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false })), mark = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffd23f })); ring.renderOrder = 6;
    g.add(rod, box, line, ring, mark); g.visible = false; scene.add(g); shown(g, { when: () => !!r }); return { g, rod, box, line, ring, mark };
  })();
  function start() {
    if (r) return false; const back = d.activities.toHorse(); if (!back) return false;
    const me = person({ kit: state.kit, look: state.look }); scene.add(me); r = { me, left: back, n: 0, wet: 0, yaw: Math.PI / 2, load: 0, up: 1, phase: 'aim', t: 0, cam: null, tip: V(), kick: 0 }; props.g.visible = true; document.body.classList.add('casting'); d.done(); return true;
  }
  function end() {
    if (!r) return; const q = r; r = null; q.me.removeFromParent(); q.me.geometry.dispose(); props.g.visible = false; tell(''); document.body.classList.remove('casting');
    const [x, y, z] = P(23.4, 20.6); d.activities.fromHorse(q.left, { x, y, z, yaw: Math.PI / 2, cam: Math.PI / 2 }); d.done(); d.save();
  }
  const A = V(), B = V();
  function frame(dt, i) {
    const [sx, sy, sz] = P(24.1, 20.6), K = keys(), [id, what] = PARCELS[Math.min(r.n, PARCELS.length - 1)], aim = basket(id); r.t += dt;
    Object.assign(bike, { x: sx, y: sy, z: sz, vx: 0, vy: 0, vz: 0, heading: r.yaw, grounded: true });
    if (r.phase === 'aim') {
      const turn = i.x || i.look[0]; r.yaw = clamp(r.yaw - turn * dt * (r.load ? 0.55 : 0.85), 0.25, Math.PI - 0.35);
      if (i.hold && r.t > 0.3) { r.load += r.up * dt / 1.5; if (r.load > 1) { r.load = 1; r.up = -1; } if (r.load < 0.02 && r.up < 0) { r.load = 0.02; r.up = 1; } r.held = true; }
      else if (r.held) { r.held = false; const to = lands(); r.phase = 'fly'; r.t = 0; r.from = r.tip.clone(); r.to = to; r.T = 0.65 + to.far / 17; r.kick = 1; d.sound.whoosh?.(); d.rumble?.(0.35); }
      else if (i.leave) return end();
    } else if (r.phase === 'fly' && r.t > r.T) {
      r.phase = 'down'; r.t = 0; const to = r.to; r.hit = to.basket === id;
      if (r.hit) { d.sound.ding?.() ?? d.sound.coin?.(); d.rumble?.(0.5); d.speak('Vesna', LINES[id]); const v = folk.find(q => q.id === 'vesna'); if (v.me) act(v.me, 'cheer'); }
      else if (to.basket) d.speak('Vesna', 'Wrong basket. They’ll cast it back.');
      else if (to.wet) { r.wet++; d.sound.splash?.(); d.water?.splash?.(to.x, SLACK.wy, to.z, 0.5); } else d.sound.plop?.(0.6);
    } else if (r.phase === 'down' && r.t > (r.hit ? 1.7 : 1.2)) {
      if (r.hit && ++r.n >= PARCELS.length) { r.phase = 'done'; r.t = 0; S.posted++; if (S.posted === 1) d.earn(quest(4), 'The post is out.'); else d.toast('The post is out.', 3); d.save(); } else { r.phase = 'aim'; r.t = 0; r.load = 0; r.up = 1; }
    } else if (r.phase === 'done' && (r.t > 2.6 || i.leave || i.press)) return end();
    // You, and the rod: back over the shoulder as it loads, forward as it goes.
    r.kick = Math.max(0, r.kick - dt * 1.3); const load = r.phase === 'aim' ? r.load : 0, lean = mix(0.75, -0.95, soft(load)) + 0.45 * soft(r.kick) , up = mix(1.12, 1.5, soft(load));
    live(r.me, dt, { x: sx, y: sy, z: sz, face: r.yaw, look: [aim[0], aim[1], aim[2]], hands: [[-0.12, up, mix(0.42, 0.12, soft(load))], [0.02, up - 0.18, mix(0.4, 0.14, soft(load))]] }); r.me.updateMatrixWorld(true);
    const { rod, box, line, ring, mark } = props; A.copy(r.me.userData.life.hands?.[0] ?? V(-0.12, up, 0.4)); r.me.localToWorld(A); rod.position.copy(A); rod.rotation.set(lean, r.yaw, 0, 'YXZ'); rod.updateMatrixWorld(true); r.tip.set(0, 3.05, 0); rod.localToWorld(r.tip);
    // The parcel: hung from the tip, on its way, down in the basket or bobbing, then wound in.
    const k = clamp(r.t / (r.T || 1));
    if (r.phase === 'fly') { box.position.lerpVectors(r.from, B.set(r.to.x, r.to.y, r.to.z), k); box.position.y += Math.sin(k * Math.PI) * (2.2 + r.to.far * 0.13); box.rotation.x += dt * 7; }
    else if (r.phase === 'down') { box.position.set(r.to.x, r.to.y + (r.to.wet ? 0.05 * Math.sin(r.t * 6) : 0), r.to.z); if (!r.hit && r.t > 0.6) { const e = soft((r.t - 0.6) / 0.6); box.position.lerp(B.copy(r.tip).setY(r.tip.y - 0.7), e); } }
    else { box.position.copy(r.tip).setY(r.tip.y - 0.7); box.rotation.set(0, r.yaw, 0.2 * Math.sin(t * 2.4)); } box.visible = r.phase !== 'done';
    const L = line.geometry.attributes.position, sag = r.phase === 'fly' ? 0.6 : 0.02; for (let n = 0; n < 16; n++) { const e = n / 15; L.setXYZ(n, mix(r.tip.x, box.position.x, e), mix(r.tip.y, box.position.y + 0.15, e) - sag * Math.sin(e * Math.PI), mix(r.tip.z, box.position.z, e)); } L.needsUpdate = true; line.visible = box.visible && !(r.phase === 'down' && r.hit && r.t > 0.5);
    const to = lands(); ring.visible = r.phase === 'aim' && r.load > 0; ring.position.set(to.x, to.y + 0.06, to.z); ring.material.color.setHex(to.basket === id ? 0x7dff8a : 0xffffff); mark.material.color.setHex(ring.visible && to.basket === id ? 0x7dff8a : 0xffd23f); mark.scale.setScalar(ring.visible && to.basket === id ? 1.5 : 1);
    mark.visible = r.phase !== 'done'; mark.position.set(aim[0], aim[1] + 1.15 + 0.12 * Math.sin(t * 4), aim[2]); mark.rotation.y = t * 2;
    // Over your right shoulder, clear of the rod; after a hit it goes in to look.
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), see = r.phase === 'down' && r.hit ? soft(r.t / 0.5) * 0.55 : 0, p = [sx - s * 3.6 - c * 1.15, sy + 2.5, sz - c * 3.6 + s * 1.15], l = [sx + s * 13, sy + 1.5 + (id === 'tower' ? 1.4 : 0), sz + c * 13], cam = r.cam ??= { p: V(...p), l: V(...l) }; for (let n = 0; n < 3; n++) { p[n] = mix(p[n], aim[n] - [s * 4, -1.6, c * 4][n], see); l[n] = mix(l[n], aim[n], see); }
    const e = 1 - Math.exp(-dt * 7); cam.p.lerp(A.set(...p), e); cam.l.lerp(B.set(...l), e); camera.position.copy(cam.p); camera.lookAt(cam.l); if (Math.abs(camera.fov - 58) > 0.05) { camera.fov = 58; camera.updateProjectionMatrix(); }
    const B0 = BASKETS.find(b => b.id === id);
    tell(r.phase === 'done' ? (r.wet ? `All of it. ${r.wet} of it damp.` : 'All of it, and all of it dry.') : `${what[0].toUpperCase()}${what.slice(1)}, for ${B0.who}.${r.phase === 'aim' ? `\n${r.held ? 'Let go' : `${K.look}: aim · hold ${K.x}: load the rod · ${K.o}: leave`}` : ''}`);
    return null;
  }
  // Where a cast lands as it is loaded and aimed now. It is forgiving: near a basket is in it.
  function lands() {
    const [sx, , sz] = P(24.1, 20.6), far = 5 + 18 * r.load, x = sx + Math.sin(r.yaw) * far, z = sz + Math.cos(r.yaw) * far; let best = null, bd = 1.7;
    for (const b of BASKETS) { const q = basket(b.id), e = Math.hypot(q[0] - x, q[2] - z); if (e < bd) { bd = e; best = { x: q[0], y: q[1], z: q[2], basket: b.id, far: Math.hypot(q[0] - sx, q[2] - sz) }; } }
    if (best) return best; const f = world.onFloor(x, z); return { x, z, y: f ? world.height(x, z) + 0.15 : SLACK.wy + 0.02, wet: !f && !frozen(), far };
  }

  for (const [u, v, a] of SEATS) { const [x, y, z] = P(u, v, 0); d.activities.seat({ x, z, a, n: 'the docks at Slack Line' }); }

  // ---- Smoke from the stovepipes ----
  const glow = { value: new THREE.Color(1, 1, 1) }, smoke = puffs(60, glow); d.scene.add(smoke.mesh);
  const PIPES = [...HUTS.filter(H => !H.tower && H.id !== 'plumb'), ...HOMES, SMOKEHOUSE].map(H => { const w = H.id ? H.w / 2 - 0.9 : H.w / 2 - 0.8, q = H.d / 2 - 0.9, s = Math.sin(H.a), c = Math.cos(H.a), p = -w + 0.2; return P(H.u + s * -q + c * p, H.v - (c * -q - s * p), 5.9); });
  const LAMPS = [[-7, 18], [7, 18], [-7, 35], [7, 35], [0, 8], [0, 40], [0, 55], [0, 74], [22, 20], [-31, 25], [37, 27], [16, 27], [-16, 27]];

  const api = {
    on: () => !!r, frame, action() { if (r?.phase === 'aim' && !r.held) end(); }, abandon: end, holds: () => false, smokeAt: () => null, mist: () => 1, lights: () => 0, open() {},
    glow() { if (fires.length && far(0, 30, camera.position) < 90) setFires(fires); },
    marks: () => [{ x: SLACK.x, z: SLACK.z - 27, color: '#c2452f', icon: '🎣', kind: 'places', label: 'Slack Line: a fishing town' }],
    // What there is to do at (x, z), the nearest first.
    here(x, z) {
      const [u, v] = SLACK.into(x, z); if (Math.abs(u) > 60 || v < -12 || v > 95) return []; const out = [], p = d.activities.walker()?.position; if (p && p.y < Y - 0.5) return [];
      const add = (n, uv, reach, name, say, label, go, more) => { const q = Math.hypot(uv[0] - u, uv[1] - v); if (q < reach) out.push({ q: q + n, name, say, label, go, ...more }); };
      for (const w of folk) if (w.me && w.me.visible) add(0, gathered && w.F.gather || w.F.at, w.sign || w.post ? 3.3 : REACH, w.n, `talks to ${w.n}`, `talk to ${w.n}`, () => chat(w), w.post ? { shop: start, shopSay: 'Cast the post' } : w.sign && !gathered ? { shop: () => d.activities.openShop(w.sign) } : null);
      add(0, SPOTS.cast, 2.2, 'The post', 'casts the post', 'cast the post', start); add(0.2, SPOTS.bait, 2, 'Bait, live, sort of', 'puts in 1 cap', 'bait, 1 cap', bait); add(0.2, SPOTS.landlord, 1.9, 'The landlord', 'pays the rent', 'pay the landlord', rent); add(0.4, [SPOTS.fish[0], SPOTS.fish[1] - 1.4], 2, 'The Fish', 'reads the label', 'read the label', exhibit);
      return out.sort((a, b) => a.q - b.q);
    },
    // Drawn or not, by how far off the camera is. world() does it as you ride; a scene, which has no world(), asks for it by itself (main.js `air`): so its lamps and its snow are seen to here.
    near() { if (!(home.visible = far(0, 30, camera.position) < 480)) return false; const sky = d.day(); T.look(1 - sky.day, sky.day); T.snow(d.snowLies() > 0.35); return true; },
    world(dt) {
      t += dt; const q = camera.position, f = far(0, 30, q); if (!api.near()) return;
      const sky = d.day(), night = 1 - sky.day; dark = night; under(dt);
      if (Math.abs(leanTo - lean) > 1e-4) lean += clamp(leanTo - lean, -dt * 0.4, dt * 0.4); T.plumb.lean(lean, lean > 0.05 ? 0.004 * Math.sin(t * 1.3) : 0);
      fires = []; if (night > 0.35 && f < 90) fires = LAMPS.map(([u, v]) => [far(u, v), ...P(u, v, 3)]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, x, y, z]) => [x, y, z, 1.5 * clamp((night - 0.35) / 0.3)]);
      people(dt);
      glow.value.setScalar(0.25 + 0.75 * sky.day); if (f < 150) for (const p of PIPES) if (Math.random() < dt * 0.9) smoke.add(...p, 0.25, 0.6, 0.1, { r0: 0.12, r1: 0.9, len: 4, a: 0.22 }); smoke.step(dt);
    },
    // For a story.
    lean(k, now = false) { leanTo = clamp(k); if (now) lean = leanTo; return lean; }, leaning: () => lean, gather(yes = true) { gathered = yes; for (const w of folk) if (w.F.gather && w.me) w.me.userData.life.placed = false; }, hide(id, yes = true) { hidden[yes ? 'add' : 'delete'](id); }, who: id => folk.find(w => w.id === id)?.me ?? null, passes, dry(yes = true) { dried = yes; if (yes) pass = 0; }, fish: exhibit,
    post: { start, end, basket, now: () => r, set: (yaw, load) => { if (r) { r.yaw = yaw; r.load = load; } } }, mesh: T, spots: SPOTS, at: P,
  };
  return api;
}
