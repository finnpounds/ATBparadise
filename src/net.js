// Riding with friends (Finn, 2026-12-20: "a simple version of this. I want 4 players ... drop items and other people pick
// them up"). Whoever starts a ride is the host, on their own phone or computer; friends anywhere open the link and their
// browsers connect straight to the host's (WebRTC, as video calls do). A relay is needed only for the first seconds, to
// introduce them: a broadcast channel on Supabase Realtime named for the room. Nothing about the ride goes through it
// after that. The host passes each rider's state on to the others, keeps the things dropped on the ground and says who
// picked each one up. No rendering here; party.js draws the others and runs the ride in the game.

import { kindNumber, kindAt } from './snacks.js';
export const MAX = 4;                 // riders in a ride, the host among them
export const RATE = 10;               // states a second each rider sends
const RELAY = 'wss://tmvaqvmdqcnxazasafqs.supabase.co/realtime/v1/websocket';
// The project's publishable key. It is meant to be in a web page: it lets a browser use Realtime and nothing the
// project's rules don't allow. Rooms are public broadcast channels, so it reads and writes no tables.
const KEY = 'sb_publishable_sgpm4Y4FBOMXR8eSnT6-pA_QJEjnBTv';
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];

// A room code: five letters and digits that can't be misread (no 0 O 1 I L).
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const roomCode = (rand = Math.random) => Array.from({ length: 5 }, () => ABC[Math.floor(rand() * ABC.length)]).join('');
export const fromLink = hash => { const m = /[#&]ride=([2-9A-Z]{5})\b/.exec(hash || ''); return m ? m[1] : null; };

// A rider's state on the wire: the numbers poseBike needs, rounded, and a few flags in one number.
const FLAGS = ['grounded', 'walking', 'skid', 'backing', 'carry', 'onStand', 'pedalling'];
const r2 = v => Math.round((v || 0) * 100) / 100, r3 = v => Math.round((v || 0) * 1000) / 1000;
// Over the flags: what is in their hand ({ what, id, left, lift }, handheld.js), so a page from before it takes no notice.
export function pack(b, foot = null, has = null) {
  let f = 0;
  FLAGS.forEach((k, i) => { if (b[k]) f |= 1 << i; });
  const n = has ? kindNumber(has.what, has.id) : 0;
  if (n) f |= (n & 127) << 7 | n >> 7 << 31 | Math.round(15 * Math.max(0, Math.min(1, has.lift || 0))) << 14 | Math.round(15 * Math.max(0, Math.min(1, has.left ?? 1))) << 18;
  // And over that (the top bit, 31, is the kind's eighth), how far round a flip they are, in 256ths of a turn (nothing: 0).
  if (b.flipOver) f |= Math.round(Math.max(-1, Math.min(1, b.flipOver / (2 * Math.PI))) * 255) + 256 << 22;
  const p = [r2(b.x), r2(b.y), r2(b.z), r3(b.heading + (b.flip || 0)), r3(b.pitch), r3(b.lean), r3(b.steer), r3(b.crank), r3(b.wheelie), r3(b.nose), r2(b.stand),
    f, r2(b.vx), r2(b.vz), b.foot ? (b.foot > 0 ? 1 : -1) : 0, b.ring | 0, b.cog | 0, r3(b.drift), r3(b.table)];
  if (foot) p.push(r2(foot.x), r2(foot.z), r3(foot.yaw));
  return p;
}
export function unpack(p) {
  const [x, y, z, heading, pitch, lean, steer, crank, wheelie, nose, stand, f, vx, vz, foot, ring, cog, drift, table] = p;
  const b = { x, y, z, heading, pitch, lean, steer, crank, wheelie, nose, stand, vx, vz, foot, ring, cog, drift, table };
  FLAGS.forEach((k, i) => { b[k] = !!(f & (1 << i)); });
  b.flipOver = f >> 22 & 511 ? ((f >> 22 & 511) - 256) / 255 * 2 * Math.PI : 0;
  const kind = kindAt(f >>> 31 << 7 | f >> 7 & 127);
  return { b, has: kind && { ...kind, lift: (f >> 14 & 15) / 15, left: (f >> 18 & 15) / 15 }, foot: p.length > 19 ? { x: p[19], z: p[20], yaw: p[21] } : null };
}

// The host's ground: things dropped, and who got each. Pure, so check.mjs can play it.
export function createGround() {
  const items = new Map();
  let n = 0;
  return {
    items,
    drop(item, by) { const key = `${by}-${++n}`; items.set(key, { ...item, key, by }); return items.get(key); },
    // The first to ask gets it; anyone after finds it gone.
    grab(key) { const it = items.get(key); if (!it) return null; items.delete(key); return it; },
    list: () => [...items.values()],
  };
}

const wake = () => typeof fetch !== 'undefined' && fetch(RELAY.replace('wss:', 'https:').replace('/realtime/v1/websocket', '/auth/v1/health'), { mode: 'no-cors' }).catch(() => {});
// The introductions: Supabase Realtime spoken by hand (the Phoenix channel protocol), so no library is needed.
function relay(code, onMessage, onOpen) {
  const topic = `realtime:altbike-${code}`;
  let ws = null, ref = 0, beat = 0, closed = false, ready = false, tries = 0;
  const queue = [];
  const send = (event, payload, t = topic) => ws?.readyState === 1 && ws.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref), join_ref: '1' }));
  const open = () => {
    ws = new WebSocket(`${RELAY}?apikey=${encodeURIComponent(KEY)}&vsn=1.0.0`);
    ws.onopen = () => {
      send('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } });
      beat = setInterval(() => send('heartbeat', {}, 'phoenix'), 25e3);
    };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic !== topic) return;
      if (m.event === 'phx_reply' && m.ref === '1' && !ready) {
        ready = m.payload?.status === 'ok';
        // The relay's project sleeps when nobody has ridden for a while: a call wakes it, and the join is tried again.
        if (!ready && ++tries < 8) { wake(); ws.close(); return; }
        if (!ready) { closed = true; ws.close(); onOpen?.('The relay for rides with friends isn\'t answering. Try again in a minute.'); return; }
        for (const q of queue.splice(0)) post(q);
        onOpen?.(null);
      }
      if (m.event === 'broadcast' && m.payload?.event === 'sig') onMessage(m.payload.payload);
    };
    ws.onclose = () => { clearInterval(beat); ready = false; ref = 0; if (!closed) setTimeout(open, tries ? 4000 : 2000); };
  };
  wake();
  const post = msg => ready ? send('broadcast', { type: 'broadcast', event: 'sig', payload: msg }) : queue.push(msg);
  open();
  return { post, close() { closed = true; clearInterval(beat); ws?.close(); } };
}

// A connection to one other browser: two channels, one quick and lossy for the 10-a-second states, one sure for the rest.
function link(pc, onData, onOpen, onClose) {
  const ch = {};
  const wire = (c) => {
    ch[c.label] = c;
    c.onmessage = e => { try { onData(JSON.parse(e.data)); } catch { /* a bad packet is dropped */ } };
    c.onopen = () => { if (ch.ride?.readyState === 'open' && ch.talk?.readyState === 'open') onOpen(); };
    c.onclose = onClose;
  };
  return {
    wire,
    send(msg, sure = true) { const c = sure ? ch.talk : ch.ride; if (c?.readyState === 'open') c.send(JSON.stringify(msg)); },
    open: () => ch.talk?.readyState === 'open',
  };
}
// The offer or answer with every way in already gathered (no trickling: one message each way), or what there is after 4 s.
async function settled(pc) {
  if (pc.iceGatheringState !== 'complete') await new Promise(res => {
    const t = setTimeout(res, 4000);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } });
  });
  return pc.localDescription;
}

// Host a ride. me: { name, build, look }. on: { join(id, who), leave(id), state(id, p), drop(item), gone(key, to), note(text) }.
export function host(me, on, code = roomCode()) {
  const id = 'h', peers = new Map(), ground = createGround();
  let world = null;
  const others = () => [...peers.values()].filter(p => p.who);
  const toAll = (msg, sure = true, but = null) => { for (const [pid, p] of peers) if (pid !== but) p.link.send(msg, sure); };
  const sig = relay(code, async m => {
    if (m.t === 'hello' && m.from && !peers.has(m.from)) {
      if (peers.size >= MAX - 1) return sig.post({ t: 'full', to: m.from });
      const pc = new RTCPeerConnection({ iceServers: ICE }), pid = m.from;
      const peer = { pc, who: null };
      peer.link = link(pc, msg => fromGuest(pid, msg), () => {
        peer.link.send({ t: 'welcome', you: pid, host: me, world, riders: others().map(p => ({ id: p.id, who: p.who })), items: ground.list() });
      }, () => drop(pid));
      peer.id = pid;
      peers.set(pid, peer);
      peer.link.wire(pc.createDataChannel('talk'));
      peer.link.wire(pc.createDataChannel('ride', { ordered: false, maxRetransmits: 0 }));
      pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) drop(pid); };
      await pc.setLocalDescription(await pc.createOffer());
      sig.post({ t: 'offer', to: pid, sdp: (await settled(pc)).toJSON() });
      setTimeout(() => { if (!peer.who && peers.get(pid) === peer) { on.note?.('A friend tried to join but couldn\'t connect: their network may block it.'); drop(pid); } }, 20e3);
    }
    if (m.t === 'answer' && peers.has(m.from)) await peers.get(m.from).pc.setRemoteDescription(m.sdp).catch(() => drop(m.from));
  }, err => on.ready?.(err));
  function fromGuest(pid, msg) {
    const p = peers.get(pid);
    if (!p) return;
    if (msg.t === 'who') {
      const first = !p.who;
      p.who = msg.who;
      toAll({ t: 'who', id: pid, who: msg.who }, true, pid);
      if (first) on.join(pid, msg.who); else on.who?.(pid, msg.who);
    }
    if (msg.t === 's') { on.state(pid, msg.p); toAll({ t: 's', id: pid, p: msg.p }, false, pid); }
    if (msg.t === 'a' && p.who) { on.does?.(pid, msg.p); toAll({ t: 'a', id: pid, p: msg.p }, false, pid); }        // what they are doing, and what things look like (showing.js)
    if (msg.t === 'h' && p.who) { on.shape?.(pid, msg.p); toAll({ t: 'h', id: pid, p: msg.p }, true, pid); }
    if (msg.t === 'drop') { const it = ground.drop(msg.item, pid); toAll({ t: 'drop', item: it }); on.drop(it); }
    if (msg.t === 'grab') grab(msg.key, pid);
    if (msg.t === 'g' && p.who) on.play?.(pid, msg.m);        // a move in a game together (friendgames.js), for the referee
    if (msg.t === 'say') { toAll({ t: 'say', id: pid, text: msg.text }, true, pid); on.say?.(pid, msg.text); }
  }
  function grab(key, to) {
    const it = ground.grab(key);
    if (!it) return;
    toAll({ t: 'gone', key, to });
    on.gone(key, to, it);
  }
  function drop(pid) {
    const p = peers.get(pid);
    if (!p) return;
    peers.delete(pid);
    try { p.pc.close(); } catch { /* already */ }
    if (p.who) { toAll({ t: 'bye', id: pid }); on.leave(pid); }
  }
  return {
    code, id, hosting: true,
    count: () => 1 + others().length,
    state(p) { toAll({ t: 's', id, p }, false); },
    does(p) { toAll({ t: 'a', id, p }, false); },
    shape(p) { toAll({ t: 'h', id, p }); },
    who(w) { Object.assign(me, w); toAll({ t: 'who', id, who: me }); },
    world(w) { world = w; toAll({ t: 'world', w }); },
    drop(item) { const it = ground.drop(item, id); toAll({ t: 'drop', item: it }); on.drop(it); },
    grab(key) { grab(key, id); },
    say(text) { toAll({ t: 'say', id, text }); },
    play(m, but = null) { toAll({ t: 'g', m }, true, but); },      // what the referee says, or one player's throw to the others
    close(away = false) { toAll({ t: 'end', away }); for (const pid of [...peers.keys()]) drop(pid); sig.close(); },
  };
}

// Join a ride by its code. on: as for host, plus welcome({ host, world, riders, items }), world(w), end(), full().
export function join(code, me, on) {
  const id = Math.random().toString(36).slice(2, 10);
  let pc = null, l = null, welcomed = false, ended = false;
  const sig = relay(code, async m => {
    if (m.to !== id) return;
    if (m.t === 'full') { on.full(); leave(); }
    if (m.t === 'offer' && !pc) {
      pc = new RTCPeerConnection({ iceServers: ICE });
      l = link(pc, fromHost, () => l.send({ t: 'who', who: me }), () => { if (!ended) { ended = true; on.end(); } });
      pc.ondatachannel = e => l.wire(e.channel);
      pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && !ended) { ended = true; on.end(welcomed ? null : 'Couldn\'t connect to the host: one of your networks may block it.'); } };
      await pc.setRemoteDescription(m.sdp);
      await pc.setLocalDescription(await pc.createAnswer());
      sig.post({ t: 'answer', from: id, sdp: (await settled(pc)).toJSON() });
    }
  }, err => { if (err) on.end(err); else sig.post({ t: 'hello', from: id }); });
  // Nobody answered: no host in that room (they left, or the code is wrong).
  const quiet = setTimeout(() => { if (!pc && !ended) { ended = true; on.end('Nobody is hosting that ride now.'); leave(); } }, 15e3);
  function fromHost(msg) {
    if (msg.t === 'welcome') { welcomed = true; clearTimeout(quiet); sig.close(); on.welcome(msg); }
    if (msg.t === 'who') { if (on.known?.(msg.id)) on.who?.(msg.id, msg.who); else on.join(msg.id, msg.who); }
    if (msg.t === 's') on.state(msg.id, msg.p);
    if (msg.t === 'a') on.does?.(msg.id, msg.p);
    if (msg.t === 'h') on.shape?.(msg.id, msg.p);
    if (msg.t === 'world') on.world(msg.w);
    if (msg.t === 'drop') on.drop(msg.item);
    if (msg.t === 'gone') on.gone(msg.key, msg.to);
    if (msg.t === 'bye') on.leave(msg.id);
    if (msg.t === 'say') on.say?.(msg.id, msg.text);
    if (msg.t === 'g') on.play?.('h', msg.m);
    if (msg.t === 'end' && !ended) { ended = true; on.end(null, msg.away); }
  }
  function leave() { clearTimeout(quiet); sig.close(); try { pc?.close(); } catch { /* already */ } }
  return {
    code, id, hosting: false,
    state(p) { l?.send({ t: 's', p }, false); },
    does(p) { l?.send({ t: 'a', p }, false); },
    shape(p) { l?.send({ t: 'h', p }); },
    who(w) { Object.assign(me, w); l?.send({ t: 'who', who: me }); },
    drop(item) { l?.send({ t: 'drop', item }); },
    grab(key) { l?.send({ t: 'grab', key }); },
    say(text) { l?.send({ t: 'say', text }); },
    play(m) { l?.send({ t: 'g', m }); },
    close() { ended = true; leave(); },
  };
}
