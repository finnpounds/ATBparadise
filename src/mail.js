// Sending finds home (Finn, 2026-12-20: "an option to bring up a little cell phone and have a bike messenger come and pick up
// your stuff, your excess stuff, and bring it back to your house. And then there should be a post office in every town where you
// can like mail your stuff back to your house. They should just be throughout the map also. Just, yeah, make that easier so you
// can just shed inventory"). No rendering: main.js draws the post office, the boxes and the messenger.
//
// The found parts riding along (packing.js `state.load`) weigh the bike down until they are left somewhere. Besides a workshop
// or home, they can now go home by post (the town's post office, free, or a blue box by the trail, 1 cap) or with a messenger
// called on the phone (3 caps): one rides out over the paths from 300 m or so, takes the lot and rides off with it. Either way
// they are in My parts the whole time, as before; only the weight goes.
import { POST, MAILBOXES, height } from './world.js';
import { dropOff, loadWords } from './packing.js';
import { inbound } from './riders.js';

export const PRICE = { post: 0, box: 1, messenger: 3 };
export const MESSENGER = { name: 'Jules', outfit: 'Spoke & Satchel Couriers', rig: 'Track fixie', speed: 8, from: 300, waits: 120 };
const REACH = 3.2;      // how close to the counter window or a box you stand to post
const HANDOFF = 7;      // how close to the messenger, once they're there, to hand it over
const STOP = 2.5;       // they pull up this far short of where you called from
const GIVE_UP = 200;    // leave the spot you called from by more than this and they turn back (no charge)

// The post office or a box within reach of (x, z): { kind: 'post' | 'box', name, x, z } or null.
export function mailAt(x, z, r = REACH) {
  if (POST && Math.hypot(POST.x - x, POST.z - z) < r) return { kind: 'post', name: POST.name, x: POST.x, z: POST.z };
  for (const m of MAILBOXES) if (Math.hypot(m.x - x, m.z - z) < r) return { kind: 'box', name: 'A mailbox', x: m.x, z: m.z };
  return null;
}
// The nearest place to post from.
export function nearestMail(x, z) {
  const all = [...(POST ? [{ kind: 'post', name: POST.name, x: POST.x, z: POST.z }] : []), ...MAILBOXES.map(m => ({ kind: 'box', name: 'Mailbox', x: m.x, z: m.z }))];
  return all.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0] ?? null;
}
// What sending the load home costs and would send, as words for a card: { ok, note }.
export function offer(state, how) {
  const n = state.load?.length ?? 0, price = PRICE[how];
  if (!n) return { ok: false, note: 'Nothing to send: parts and clothes you find by the trails ride along until you leave them somewhere' };
  if (state.caps < price) return { ok: false, note: `${price} caps: you have ${state.caps}` };
  return { ok: true, note: `${loadWords(state)[0].toUpperCase() + loadWords(state).slice(1)} to go home${price ? ` · ${price} cap${price > 1 ? 's' : ''}` : ' · free'}` };
}
// Post the load home: how many went, or 0.
export function post(state, how) {
  if (!offer(state, how).ok) return 0;
  state.caps -= PRICE[how];
  return dropOff(state);
}

// The messenger: called to (x, z), rides in over the paths, waits there, takes the load, rides off the way they came.
// tick(dt, at) with at = where you are ({ x, z }); returns an event now and then: 'here', 'took', 'gone', 'gaveup'.
// Position, heading and speed are read off it for drawing. null when it can't find a way in.
export function call(state, x, z) {
  const way = inbound(x, z, MESSENGER.from);
  if (!way || way.length < 2) return null;
  const legs = [0];
  for (let i = 1; i < way.length; i++) legs.push(legs[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const total = legs[legs.length - 1];
  const m = { x: way[0][0], z: way[0][1], y: height(way[0][0], way[0][1]), heading: 0, v: 0, s: 0, phase: 'coming', wait: 0, took: 0, total, way, legs, called: [x, z], crank: 0, pitch: 0 };
  const placeAt = s => {
    let i = 1;
    while (i < legs.length - 1 && legs[i] < s) i++;
    const [ax, az] = way[i - 1], [bx, bz] = way[i], t = Math.min(1, Math.max(0, (s - legs[i - 1]) / ((legs[i] - legs[i - 1]) || 1)));
    m.x = ax + (bx - ax) * t; m.z = az + (bz - az) * t;
    const y = height(m.x, m.z), dy = y - m.y;
    let h = Math.atan2(bx - ax, bz - az);
    if (m.phase === 'going') h += Math.PI;
    const turn = Math.atan2(Math.sin(h - m.heading), Math.cos(h - m.heading));
    m.heading += turn * 0.2;
    m.pitch = Math.atan2(-dy, 0.3 + Math.abs(m.v) * 0.016);
    m.y = y;
  };
  placeAt(0);
  m.heading = Math.atan2(way[1][0] - way[0][0], way[1][1] - way[0][1]);
  m.eta = () => Math.round((m.total - m.s) / MESSENGER.speed + 3);
  m.far = () => m.total - m.s;
  m.tick = (dt, at) => {
    const near = Math.hypot(at.x - m.x, at.z - m.z), home = Math.hypot(at.x - x, at.z - z);
    if (m.phase === 'coming') {
      if (home > GIVE_UP) { m.phase = 'going'; return 'gaveup'; }
      const left = m.total - m.s - STOP, want = Math.min(MESSENGER.speed, 1 + left * 0.6);   // eases up, stopping beside you
      m.v += Math.max(-4 * dt, Math.min(2.5 * dt, want - m.v));
      m.s = Math.min(m.total, m.s + m.v * dt);
      placeAt(m.s);
      if (left < 0.2) { m.v = 0; m.phase = 'waiting'; return 'here'; }
    } else if (m.phase === 'waiting') {
      m.wait += dt;
      if (near < HANDOFF && m.wait > 0.8) {
        m.took = post(state, 'messenger');
        m.phase = 'going'; m.wait = 0;
        return m.took ? 'took' : 'gaveup';
      }
      if (m.wait > MESSENGER.waits || home > GIVE_UP) { m.phase = 'going'; return 'gaveup'; }
    } else if (m.phase === 'going') {
      m.wait += dt;
      if (m.wait < 1.2) return null;                  // a moment to stow it and turn round
      m.v += Math.max(-4 * dt, Math.min(2.5 * dt, MESSENGER.speed - m.v));
      m.s = Math.max(0, m.s - m.v * dt);
      placeAt(m.s);
      if (m.s <= 0 || (near > 140 && m.total - m.s > 80)) { m.phase = 'gone'; return 'gone'; }
    }
    m.crank += m.v * dt / 2.1 * 2 * Math.PI * 17 / 48;    // a fixed gear (48 x 17): the cranks go round whenever the wheel does
    return null;
  };
  return m;
}
