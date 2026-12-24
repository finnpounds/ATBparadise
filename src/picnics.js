// Picnics out in the world (Finn, 2026-12-24: "NPCs should have picnics. Maybe even people playing the game should be able to be like having picnics ...
// these two people are hanging out in the game instead of in real life, doing this thing that they would not do in real life"): now and then, on a dry day out
// of the snow, two riders who hardly know each other have one in the grass off a trail near you, with room for one more; and you can lay one out yourself, out
// of the bag, and whoever is passing sits down. picnic.js draws the blanket and moves the hands; main.js puts riders on the seats it is told here.
import { layPicnic, eater, CLOTHS } from './picnic.js';

const NEXT = [150, 260], STAY = [420, 600], TALK = 13;     // seconds: between other people's, how long they stay, between two lines (guesses)
const GONE = 230, GUESTS = 3;                               // metres you leave one behind you before it is packed up; how many come to yours
// Two people who have never had a reason to talk. A line each by turns, from the first.
export const WORDS = [
  ['We pass each other on the climb.', 'Nine years.', 'I rang the bell once.', 'I remember.'],
  ['Who brought the cheese?', 'It was in the basket.', 'Whose basket?'],
  ['I should be at work.', 'What do you do?', "Nobody's ever asked. I had an answer ready and it's gone."],
  ["I don't normally sit on things.", 'On the ground?', 'On anything. I lean.'],
  ["They think I'm on a ride.", 'You are on a ride.', "Can I tell them you said that?"],
  ['There is an ant on the bread.', 'That one is his.'],
  ['What happens now?', 'This.', 'For how long?', "I think it's just this."],
  ['Do you do this at home?', 'I have a table at home.', 'Do you sit at it?', 'I put mail on it.'],
  ['That cloud is a bottom bracket.', 'Threaded?', 'Threaded.', 'Good.'],
  ['We should do this again.', "We haven't finished this one."],
  ['I brought a knife and no food.', 'I brought food and no knife.', 'Imagine if one of us had stayed home.'],
  ['Is it all right if I take my shoes off?', "They're your shoes.", 'I want to be asked not to.'],
];
export const ARRIVE = ['Is anybody sitting here?', 'I could smell the bread from the road.', "I don't have anything with me. Is that all right?", 'Is this a private one?', 'I was going to turn round here anyway.'];
export const LEAVE = ["Right. I've forgotten where I was going.", "Best ride all week, and I didn't move.", 'Same time never?', "I'm going to think about that cheese."];
export const HELLO = ["There's room. There's always been room.", 'Mind the pie.', "Sit. We've run out of things to say.", 'You can have the corner that lies flat.'];

const pick = a => a[Math.floor(Math.random() * a.length)], between = ([a, b]) => a + Math.random() * (b - a);

export function createPicnics({ scene, world, riders, say, toast }) {
  const { height, surfaceAt, blocked, PATHS, HALF } = world;
  let mine = null, theirs = null, wait = 60;
  const unsaid = [];                                         // each exchange once before any comes round again
  const seated = new WeakMap();                              // the rider's figure -> { E, want }: somebody eating

  // Somewhere to lay one: grass, near enough level, nothing standing in it, off the path.
  function fits(x, z, off = 1.2) {
    if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 20) return 'too near the edge';
    const y = height(x, z);
    for (let i = 0; i < 13; i++) {
      const r = i ? (i % 2 ? 1.9 : 1.1) : 0, a = i * Math.PI / 6, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, s = surfaceAt(px, pz);
      if (s === 'water' || s === 'ice') return 'too near the water';
      if (blocked(px, pz)) return 'something is in the way';
      if (Math.abs(height(px, pz) - y) > 0.3 + r * 0.02) return 'too steep here';
    }
    const [d, p] = world.nearestPath(x, z);
    return p && d < p.half + off ? 'people ride here' : null;
  }
  function lay(x, z, face, people, own) {
    const P = layPicnic({ height, x, z, face, cloth: pick(Object.keys(CLOTHS)), people });
    scene.add(P.root);
    return { P, own, at: Array(P.seats.length).fill(null), t: 0, next: 6, words: [], stay: between(STAY), come: 9 };
  }
  // A rider rides the last of the way over, leans the bike and sits down in seat i.
  function invite(G, r, i, from = null) {
    const s = G.P.seats[i], dx = s.x - G.P.x, dz = s.z - G.P.z, d = Math.hypot(dx, dz) || 1;
    let bike = null;
    for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const a = Math.atan2(dx / d, dz / d) + k, x = G.P.x + Math.sin(a) * 4.2, z = G.P.z + Math.cos(a) * 4.2; if (!blocked(x, z) && surfaceAt(x, z) !== 'water') { bike = [x, z, a]; break; } }
    if (!bike) return false;
    if (from) Object.assign(r, { x: from[0], z: from[1], y: height(...from), at: null, broken: null, goal: null });
    riders.settle(r, { bike: bike.slice(0, 2), heading: bike[2] + Math.PI / 2, stand: [s.x, s.z], facing: s.face });
    if (!from) r.at.walk = [s.x, s.z], r.at.off = 1;         // been here a while
    r.at.picnic = { G, s, i }; r.sesh = null;
    G.at[i] = r;
    return true;
  }
  const free = far => riders.riders.filter(r => !r.at && !r.broken && !r.group && !r.race && !r.quest && far(r)).sort(() => Math.random() - 0.5);
  const sat = G => G.at.filter(r => r && r !== 'you' && r.at?.picnic?.down);
  // Up first, then off: the figure gets to its feet before it walks.
  function letGo(G, r) { const p = r.at?.picnic; G.at[G.at.indexOf(r)] = null; if (!p) return; p.up = 0.9; p.down = false; rising.add(r); }
  const rising = new Set();
  function end(G) { G.at.forEach(r => { if (r && r !== 'you') letGo(G, r); }); G.P.off(); if (G === mine) mine = null; else theirs = null; }

  // Grass off a trail, 90 to 160 m from you, with nobody's house by it.
  function spot(you) {
    const near = [];
    for (const p of PATHS) if (p.surface !== 'road') for (let i = 0; i < p.pts.length - 3; i += 2) { const d = Math.hypot(p.pts[i] - you.x, p.pts[i + 1] - you.z); if (d > 90 && d < 160) near.push([p, i]); }
    for (let n = 0; near.length && n < 24; n++) {
      const [p, i] = pick(near), [ax, az, bx, bz] = p.pts.slice(i, i + 4);
      const l = Math.hypot(bx - ax, bz - az) || 1, side = Math.random() < 0.5 ? 1 : -1, off = p.half + 4 + Math.random() * 4, x = ax + (bz - az) / l * side * off, z = az - (bx - ax) / l * side * off;
      const s = surfaceAt(x, z); if ((s !== 'grass' && s !== 'sparse') || fits(x, z, 3)) continue;
      return [x, z, Math.atan2(ax - x, az - z) + Math.PI / 2];
    }
    return null;
  }

  function talk(G, dt, you) {
    if (Math.hypot(you.x - G.P.x, you.z - G.P.z) > 9 || (G.next -= dt) > 0) return;
    const who = sat(G);
    if (who.length < 2) return void (G.next = 3);
    if (!G.words.length) { if (!unsaid.length) unsaid.push(...WORDS); G.words = [...unsaid.splice(Math.floor(Math.random() * unsaid.length), 1)[0]]; G.turn = 0; G.pair = [...who].sort(() => Math.random() - 0.5).slice(0, 2); G.next = TALK; }
    if (!G.pair.every(r => who.includes(r))) { G.words = []; G.next = 4; return; }
    say(G.pair[G.turn++ % 2], G.words.shift());
    G.next = G.words.length ? 4.2 : TALK + Math.random() * 14;
  }

  const Q = {
    fits, mine: () => mine, theirs: () => theirs,
    // Yours: laid in front of you, you at the first place. Says why not, or null.
    layOut(x, z, yaw) {
      const px = x + Math.sin(yaw) * 0.62, pz = z + Math.cos(yaw) * 0.62, no = fits(px, pz, 0.2);
      if (no) return no;
      if (mine) end(mine);
      mine = lay(px, pz, yaw, 2, true);
      return null;
    },
    pack() { if (mine) end(mine); },
    soon() { wait = 0; },                                    // the next of other people's now, for a look
    // The picnic here with a place to spare, and the place: yours, or somebody's you have come up to.
    near(x, z, d = 2.6) {
      const G = [mine, theirs].find(G => G && Math.hypot(G.P.x - x, G.P.z - z) < d);
      if (!G) return null;
      const i = G.P.seats.map((s, i) => [i, Math.hypot(s.x - x, s.z - z)]).filter(([i]) => !G.at[i]).sort((a, b) => a[1] - b[1])[0]?.[0];
      return i == null ? null : { G, i, seat: G.P.seats[i], who: sat(G) };
    },
    sitDown({ G, i }) { G.at[i] = 'you'; const r = sat(G)[0]; if (r && !G.own && !G.met) { G.met = true; say(r, pick(HELLO)); G.next = 8; } },
    getUp() { for (const G of [mine, theirs]) if (G) { const i = G.at.indexOf('you'); if (i >= 0) G.at[i] = null; } },
    // you: { x, z, look }, look the way the camera looks; fair: a dry day out of the snow and the dark.
    step(dt, you, fair) {
      for (const r of rising) { const p = r.at?.picnic; if (!p || (p.up -= dt) <= 0) { rising.delete(r); if (r.at) { r.at.picnic = null; riders.leave(r); } } }
      for (const G of [mine, theirs]) {
        if (!G) continue;
        G.t += dt;
        for (const r of G.at) { const a = r && r !== 'you' && r.at; if (!a) continue; const d = Math.hypot(a.stand[0] - a.walk[0], a.stand[1] - a.walk[1]); if (d < 0.35 && a.off >= 1) { const k = Math.min(1, dt * 3); a.walk[0] += (a.stand[0] - a.walk[0]) * k; a.walk[1] += (a.stand[1] - a.walk[1]) * k; if (!a.picnic.down) { a.picnic.down = true; if (G.own && !a.picnic.said) { a.picnic.said = true; say(r, pick(ARRIVE)); G.next = Math.max(G.next, 7); } } } }
        talk(G, dt, you);
        const away = Math.hypot(you.x - G.P.x, you.z - G.P.z);
        if (away > GONE) { end(G); continue; }
        const here = G.at.includes('you');
        if (G.own) {
          // Yours: while you sit there somebody comes by, then somebody else.
          if (here && fair && (G.come -= dt) < 0) {
            G.come = 24 + Math.random() * 26;
            const i = [1, 3, 2].find(i => !G.at[i]), r = G.at.filter(q => q && q !== 'you').length < GUESTS && i && free(() => true)[0];
            if (r) for (const k of [0, 0.4, -0.4, 0.9, -0.9, 1.5]) {                 // from behind you if there is a way over
              const a = you.look + Math.PI + k, x = G.P.x + Math.sin(a) * 15, z = G.P.z + Math.cos(a) * 15;
              if (blocked(x, z) || surfaceAt(x, z) === 'water') continue;
              invite(G, r, i, [x, z]); break;
            }
          }
          if (!here && !G.at.some(Boolean) && away > 60) end(G);
        } else if (!here && G.t > G.stay) { const r = sat(G)[0]; if (r && away < 9) say(r, pick(LEAVE)); end(G); }
        else if (!fair && !here && away > 40) end(G);
      }
      if (theirs || !fair || (wait -= dt) > 0) return;
      wait = 12;
      const at = spot(you), two = at && free(r => Math.hypot(r.x - you.x, r.z - you.z) > 90).slice(0, 2);
      if (!at || two.length < 2) return;
      wait = between(NEXT);
      theirs = lay(...at, 2, false);
      two.forEach((r, i) => { if (!invite(theirs, r, i)) theirs.stay = 0; });
    },
    // What a rider at one is told to do, on top of standing where they are (live in peopleMesh.js).
    seat(r, me, want, dt) {
      const p = r.at?.picnic, S = seated.get(me);
      if (!p?.down) { if (S) { S.E.drop(); seated.delete(me); } return want; }
      let T = S;
      if (!T) { const w = { sit: 'cross', hands: null }; seated.set(me, T = { want: w, E: eater(me, w, p.G.P, { seed: p.i * 2 + 1 }) }); }
      T.E.step(dt);
      return Object.assign(want, { sit: 'cross', hands: T.want.hands, sesh: null });
    },
  };
  return Q;
}
