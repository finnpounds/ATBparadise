// Horse paintball out in the open (Finn, 2026-12-29: "just like needs to be horse paintball built in against other NPCs who ride around"): four riders who play it for the fun of it, on open
// ground by the horses (horsegrounds.js), whether you are there or not. You see them and their paint flying from the trail. Ride in on a horse, bring up what you shoot with, and you are in: a
// new round starts that moment. First to five; then they trot together, the winner's horse goes up on its hind legs, and a few seconds later it is on again. Put it away or ride off and you are
// out, and they play on. No menu, no count, no box. No horse? One of theirs stands spare at the edge, by a pink flag, and there the button does all of it: up on the horse, the paint gun out, and in (`offer`). The rules are mountmatch.js's, how they think horsewits.js's.
import { createMountMatch } from './mountmatch.js';
import { paintBits } from './mountpaint.js';
import { mountGuns } from './mountaim.js';
import { COLOURS, skillFor } from './paintball.js';
import { RIDES } from './mountruns.js';
import { makeBot } from './mountbots.js';
import { beats } from './horseMesh.js';
import { R, rideable } from './horsewits.js';
import { createTips } from './whisper.js';
import { shown } from './showing.js';

const SEEN = 230, GONE = 280, IN = R + 8, OFF = R + 45, REST = 7, SAY = 4.5;      // m they are there from and till, that you join within, and that you have left at; s between rounds; s the score stays up. Guesses

// ground: { x, z } or null. bots(n): as mountpaint.js's. day(): is there light to play by. spare(x, z, yaw, there): stands one of the island's horses there for you, or (there false) lets it go; the horse, or null. waits(c, who): is it still there. ride(c): you get up on it. flag(c, y): a pole with a pennant (mountgames.js).
export function createHorseRing({ scene, world, state, ground, mounted, sound, hoof, toast, earn, save, burst, best, bots, padded, touching, day, spare, waits, ride, flag, speak, hush, rumble }) {
  if (!ground) return null;
  const P = paintBits({ scene, burst }), tips = createTips(state.settings.told ??= {}), c = { kind: 'horse', ring: true, id: 'ring', x: ground.x, z: ground.z, heading: 0, end: [ground.x, ground.z] };
  let G = null, asked = null, sayT = 0, nag = null, idle = 0, shot = 9, pole = null, want = 0; const greeted = new Set();
  const line = document.createElement('div'), help = document.createElement('div');
  for (const [el, css] of [[line, 'top:26px'], [help, 'bottom:54px']]) { el.className = 'foot-ui plainwords'; el.dataset.ring = el === help ? 'tip' : 'line'; el.style.cssText = `position:fixed;left:50%;${css};transform:translateX(-50%);text-align:center;white-space:pre-line;opacity:0;transition:opacity .35s;pointer-events:none;z-index:6`; document.body.append(el); }
  const tell = (head, t = SAY) => { const M = G.M; line.textContent = `${head}\n${M.table().map(p => `${p.name} ${p.score}`).join(' · ')}`; line.style.opacity = 1; sayT = t; };
  // Where the spare one stands: just outside, on the side the nearest path is.
  const post = (() => { let at = null, low = Infinity; for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, x = c.x + (R + 5) * Math.sin(a), z = c.z + (R + 5) * Math.cos(a); if (!rideable(world, x, z)) continue; const d = world.nearestPath(x, z)[0]; if (d > 3 && d < low) { low = d; at = [x, z, a + Math.PI]; } } return at; })();
  const mine = () => ['marker', ...mountGuns(state)], pick = () => mine().includes(state.gear.paintMount) ? state.gear.paintMount : 'marker';

  const door = post ? { x: post[0], z: post[1] } : { x: c.x, z: c.z };      // where the maps send you: the flag, not the middle of the field
  const AT = 5;      // m round the spare horse that the button plays from. A guess
  function raise() {
    if (!post) return; if (!pole) { const [x, z, yaw] = post, s = Math.cos(yaw) * 2.4, c2 = -Math.sin(yaw) * 2.4, q = world.blocked(x + s, z + c2, 0, undefined, 0.3) ? -1 : 1, at = [x + s * q, z + c2 * q]; pole = flag({ kind: 'ring', flag: at, heading: yaw }, world.height(...at)); scene.add(shown(pole)); }
    pole.visible = true;
  }
  function begin() {
    raise();
    const who = asked ?? bots(4), M = createMountMatch({ course: c, skill: skillFor(state), names: who.map(w => w.name) }); M.me.in = false; M.me.color = COLOURS[0]; M.players.forEach((p, i) => { p.color = COLOURS[i]; p.stride = 0; });
    G = { M, who, bots: [], off: 0, down: 0, far: 0, wait: 0, told: -1, ready: false };
  }
  function end() { if (!G) return; if (!G.in && G.ready) ready(false); leave(false); for (const b of G.bots) b.remove(); P.clear(); G = null; want = 0; if (pole) pole.visible = false; asked = null; greeted.clear(); if (nag) { spare(0, 0, 0, false); nag = null; } }
  // Riding up to it: the paint gun is what comes to hand, before you are in it.
  const ready = near => { if (G.ready === near) return; G.ready = near; if (near) arm(); else mounted.set(null); };
  function join() {
    const M = G.M; M.me.in = true; Object.assign(G, { off: 0, down: 0, far: 0, told: -1 }); M.again(); for (const b of G.bots) b.wipe(); P.clear(); G.in = true; arm(); sound.go?.(); tell('Paint!'); hush?.(G.who[0].name);
    const me = M.me; M.players.filter(p => !p.me).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)).slice(0, 2).forEach(p => { p.mood = 'charge'; p.foe = me; p.moodT = 7; p.passed = false; });      // two of them come to say hello
  }
  function arm() { mounted.set({ marks, gun: pick(), soft: { quiet: true }, swap: by => { const l = mine(); state.gear.paintMount = l[(l.indexOf(pick()) + by + l.length) % l.length]; arm(); sound.click?.(); save(); return true; } }); }
  function leave(words = true) { if (!G?.in) return; G.in = false; document.body.classList.remove('in-run'); G.ready = false; G.M.me.in = false; G.M.me.score = 0; mounted.set(null); P.mask(null); help.style.opacity = 0; if (words) tell('See you'); else { line.style.opacity = 0; sayT = 0; } }
  const seen = new Map();
  function marks() {
    const M = G?.M; if (!G?.in || M.over || M.rest > 0 || M.me.out > 0) return [];
    return M.players.filter(p => !p.me && !(p.out > 0) && !(p.safe > 0)).map(p => { const [x, y, z] = M.bodyOf(p); let o = seen.get(p); if (!o) seen.set(p, o = { of: p, r: M.K.r, name: p.name, hit: () => { G?.M.tag(p, G.M.me); } }); return Object.assign(o, { x, y, z, vx: p.vx, vy: p.vy, vz: p.vz }); });
  }
  function events(near) {
    const M = G.M;
    for (const e of M.events) {
      const p = e.p, d = p ? Math.hypot(p.x - near.x, p.z - near.z) : 0;
      if (e.k === 'splat') P.splat(e.x, e.y, e.z, e.by.color);
      else if (e.k === 'shot') { if (d < 45) sound.puff?.(0.75 * (1 - d / 48)); }
      else if (e.k === 'out') {
        const [x, y, z] = M.bodyOf(p); burst({ x, y, z }, e.by.color, 16, 1.1); if (!p.me) G.bots[p.i]?.mark(e.by.color, e.by.x - p.x, e.by.z - p.z, p.h.heading, 0.2 + 0.2 * Math.random());
        if (p.me) { P.mask(e.by.color, true); sound.splat?.(1); rumble?.(0.9, 0.7, 180); tell(`${e.by.name} got you`); } else if (e.by.me) { sound.tagged?.(); rumble?.(0.2, 0.7, 90); tell(`Got ${p.name}!`); } else { if (d < 45) sound.splat?.(0.5 * (1 - d / 48)); if (G.in) tell(`${e.by.name} got ${p.name}`, 3); }
      } else if (e.k === 'back' && p.me) P.mask(null);
      else if (e.k === 'go') { for (const b of G.bots) b.wipe(); P.clear(); if (G.in) { sound.go?.(); tell('Again!'); } }
    }
    M.events.length = 0;
  }
  function won() {
    const M = G.M, t = M.table(), top = t[0]; P.mask(null); if (top.h) top.cheer = 2.6;
    if (G.in) {
      const w = top.me && top.score > 0, r = best().paint.horse ??= { won: 0, played: 0, most: 0 }, first = w && !r.won; r.played++; if (w) r.won++; r.most = Math.max(r.most, M.me.score); sound.gong?.(); tell(w ? 'You win!' : `${top.name} wins`, REST - 1.5);
      if (w) earn(first ? 10 : 3, first ? 'Your first horse paintball win!' : 'Horse paintball, won'); save();
    }
    const kept = M.players.map(p => p.score), cheer = top.cheer; M.again(REST); M.players.forEach((p, i) => { p.score = kept[i]; }); top.cheer = cheer ? cheer + 2 : 0;     // the score stands till the next begins (again, from the match's own rest)
  }
  const keyed = (a, b, t) => touching() ? t : padded() ? a : b;
  const words = () => [keyed('Hold [R2] to fire', 'Hold click to fire', 'Hold Fire'), keyed('Let go of [Left stick]: your horse keeps its line', 'Let go of A and D: your horse keeps its line', 'Let go of the stick: your horse keeps its line'), keyed('[L1] gallops', '[Shift] gallops', 'Gallop gallops'), keyed('[L2] in a turn drifts', '[Q] in a turn drifts', 'Steady in a turn drifts'), keyed('[△] changes what you shoot', '[2] changes what you shoot', 'Change changes what you shoot'), keyed('[R3] puts it away, and you are out of it', '[G] puts it away, and you are out of it', 'Lower puts it away, and you are out of it')].join(' · ').replace(/[[\]]/g, '');

  return {
    // The button by the flag (main.js): from your feet or the bike, up on the spare horse and in; from a horse of your own, in. on: you are on a horse.
    offer(x, z, on) {
      if (!G || G.in || want > 0 || !post || Math.hypot(x - post[0], z - post[1]) > AT || mounted.up() || !on && (!nag || nag.ridden || Math.hypot(nag.x - post[0], nag.z - post[1]) > AT)) return null;
      return { at: { x: post[0], z: post[1] }, name: 'Horse paintball', label: 'play horse paintball', say: 'plays horse paintball', note: on ? 'First to five hits' : `On ${nag.name}. First to five hits`, go() { want = 4; greeted.add('horse').add('foot'); if (!on) ride(nag); } };
    },
    // As one of Story mode's side missions, for the mark over it (sidemarks.js).
    side: () => G && !G.in && post ? [{ id: 'horsepaint', group: 'Games', title: 'Horse paintball', at: { x: post[0], z: post[1] } }] : [],
    ground: c, on: () => !!G, in: () => !!G?.in, match: () => G?.M, end, post, by: (x, z) => Math.hypot(x - c.x, z - c.z) < R + 20,
    // Who will be there (routines: somebody you met who asked you along): a list as bots gives, up to four; the ones there now are sent off if you are not near enough to see it.
    expect(list, here) { if (G && Math.hypot(here.x - c.x, here.z - c.z) < SEEN) return false; end(); const more = bots(4).filter(b => !list.some(q => q.name === b.name)); asked = [...list, ...more].slice(0, 4); return true; },
    // On the minimap: where it is, from near by; and once you are in it, everybody else, in their colours.
    dots: h => G?.in ? G.M.players.filter(p => !p.me).map(p => ({ x: p.x, z: p.z, color: '#' + p.color.toString(16).padStart(6, '0'), guide: true, kind: 'places' })) : Math.hypot(h.x - c.x, h.z - c.z) < 300 ? [{ ...door, color: '#ff4fa3', icon: '🐎', kind: 'places' }] : [],
    mark: () => ({ ...door, color: '#ff4fa3', icon: '🐎', kind: 'places', label: 'Horse paintball: a horse is ready at the pink flag' }),
    // m: what you are on (main.js mountNow) or null; at: your eyes on it; here: where you are however you go; free: nothing else going on; hold: a speed course has your hands (galloping.js): they play on, and what you hold is left alone.
    frame(dt, m, at, here, free, hold = false) {
      const d = Math.hypot(here.x - c.x, here.z - c.z); if ((sayT -= dt) <= 0) line.style.opacity = 0;
      if (!G) { if (free && d < SEEN && day()) begin(); return; } if (!free || d > GONE || !G.in && !day() && d > 120) return end();
      const M = G.M, horse = !!m && RIDES[m.kind] === 'horse';
      if (G.bots.length < 4 && (G.wait += dt) > 0.05) { G.wait = 0; const i = G.bots.length, p = M.players[i + 1]; G.bots.push(makeBot({ scene, world, kind: 'horse', i, who: G.who[i].who, colours: G.who[i].colours, color: p.color })); }      // one a frame or so, never four at once
      if (want > 0) { want -= dt; if (G.in) want = 0; else if (horse && G.ready && !mounted.up()) mounted.raise(padded()); }      // the button was pressed: the gun comes out as soon as you are up
      if (nag && !waits(nag, 'ring')) nag = null;      // gone home while you were away: another is stood there
      // In and out.
      if (!G.in) {
        M.me.near = d < R + 25; if (hold) G.ready = false; else ready(horse && d < R + 30); if (!hold && horse && mounted.up() && d < IN) join();
        else if (!hold && d < R + 14 && horse && !greeted.has('horse')) { greeted.add('horse'); speak(G.who[0].name, '', `“You in? ${keyed('R3', 'G', 'Aim')}, and come and get us!”`, 5); }
        else if (!horse && nag && !nag.ridden && Math.hypot(here.x - nag.x, here.z - nag.z) < 22 && !greeted.has('foot')) { greeted.add('foot'); speak(G.who[asked ? 0 : 1].name, '', `“${nag.name}’s spare. Hop on, we’re playing paint!”`, 6); }
        if (!horse && !nag && post && d < 130) nag = spare(...post, true);
      } else {
        G.off = horse ? 0 : G.off + dt; G.down = mounted.up() ? 0 : G.down + dt; G.far = d > OFF ? G.far + dt : 0; if (G.off > 3 || G.down > 1.5 || G.far > 4) leave();
      }
      const you = horse ? at : { x: here.x, y: (here.y ?? 0) + 1.5, z: here.z }; M.step(dt, you); events(you); if (M.over) won();
      const f = mounted.fired(); if (G.in && f < shot) { const y = mounted.yaw(), q = mounted.pitch(); M.shotBy([at.x, at.y, at.z], [Math.sin(y) * Math.cos(q), Math.sin(q), Math.cos(y) * Math.cos(q)]); } shot = f;
      M.players.slice(1).forEach((p, i) => {
        const b = G.bots[i]; if (!b) return; b.frame(p, dt, p.up); b.gun.visible &&= !(p.out > 0); const far = Math.hypot(p.x - you.x, p.z - you.z);
        if (far < 34 && p.h.grounded) for (const [, k] of beats(p.h.gait, p.stride, p.h.stride)) hoof?.(world.surfaceAt(p.x, p.z), k * 0.55 * (1 - far / 34) ** 1.5); p.stride = p.h.stride;
      });
      P.balls(M.balls, true);
      if (G.in) {
        const left = Math.ceil(M.left); if (!M.rest && left === 10 && G.told !== 10) { G.told = 10; tell('Ten seconds', 3); } if (left > 10) G.told = -1;
        idle = 0; const t = tips(dt, 'horsepaint', M.rest > 0 || M.me.out > 0 ? '' : words(), 0); if (t) help.textContent = t; help.style.opacity = t ? 1 : 0; document.body.classList.add('in-run');
      }
    },
  };
}
