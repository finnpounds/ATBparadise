// Somebody to play mini golf with (Finn, 2027-01-01: "handle well and have some npc interaction"). Each course has a regular, who stands by the
// first tee with a putter and plays a round with you if you ask; a rider you are out with plays theirs the same way. They hit a real ball
// round the same hole by the same rules (minigolf.js), pick their shots as golfbrain.js says and hit them as well as their hands let them.
// You hit first; each of theirs comes after yours, while you look over your next, so you are never kept waiting: and if they
// still have a putt or two when you are done, ✕ sees them in. Balls that meet knock.
// Here too: how anybody stands over a putt, you included (puttAt, holdClub), and the putter. activities.js plays the round and draws you.
import * as THREE from 'three';
import { BALL_R, ballAt, ballY, baseAt, clack, heightAt, hit, inside, lookFrom, moving, play, roll } from './minigolf.js';
import { shaky, think, togo } from './golfbrain.js';
import { act, live, person } from './peopleMesh.js';
import { someone } from './apparel.js';
import { bakeFlat } from './partMesh.js';

// ---- Who is at each course: clothes by a number (apparel.js someone), what else is theirs, how good they are, their ball, and what only they say. ----
// hi as you come up, win and lose at the end of a round (theirs), ask on the card. Names and words are made up; no name is used anywhere else in the game.
const R = (name, n, look, skill, ball, hi, win, lose) => ({ name, n, look: { beard: 'none', ...look }, skill, ball, hi, win, lose });
export const REGULARS = {
  fells: R('Quincy', 11, { hair: 'short', hairColor: 'grey', height: 181 }, 0.6, 0xf2b134, 'Nine holes. I’ve been on the seventh since spring.', 'Spring finally paid off.', 'Back to the seventh, then.'),
  tutorial: R('Maude', 23, { hair: 'bun', hairColor: 'white', height: 158 }, 0.35, 0xf06aa6, 'I only play the easy ones, dear. These are the easy ones.', 'Oh! I’ve won. Is that allowed?', 'Lovely. Now show me how you did that.'),
  fourwinds: R('Dashiell', 31, { hair: 'shaggy', hairColor: 'dark', height: 185 }, 0.75, 0x4fb3ff, 'I have a theory about the third hole. It’s wrong so far.', 'The theory holds!', 'New theory: you’re good.'),
  paradise: R('Kirby', 5, { hair: 'curly', hairColor: 'bleached', height: 172 }, 0.7, 0xff7a3c, 'Same lines as a bike. Look where you want to go.', 'Looked where I wanted to go!', 'You looked harder.'),
  ridgegap: R('Trudy', 47, { hair: 'ponytail', hairColor: 'brown', height: 169 }, 0.55, 0x8fd14f, 'Thirty years at the mill. Now I play it.', 'Shift’s over. I win.', 'Docked again.'),
  bridges: R('Jasper', 52, { hair: 'short', hairColor: 'ginger', beard: 'full', height: 179 }, 0.6, 0xe5533d, 'The beaver cheats. Otherwise it’s a fair course.', 'Beat you and the beaver.', 'You and the beaver are working together.'),
  driftless: R('Sunniva', 61, { hair: 'long', hairColor: 'blond', height: 175 }, 0.65, 0xffe066, 'You betcha I’ll play.', 'Uff da. Sorry about that.', 'Well, that’s different.'),
  fellsisland: R('Pascal', 71, { hair: 'buzz', hairColor: 'black', height: 176 }, 0.8, 0xb388ff, 'Puddingstone. Forty kinds of bounce.', 'Forty-one.', 'You found the good bounce.'),
  highland: R('Mungo', 83, { hair: 'mullet', hairColor: 'ginger', beard: 'big', height: 183 }, 0.7, 0xf4f1e8, 'Nae wind today. Well. Nae much.', 'It was the wind.', 'It was the wind!'),
  redwood: R('Calla', 97, { hair: 'long', hairColor: 'grey', height: 167 }, 0.5, 0xff9db0, 'Go slowly. The trees do.', 'Slowly did it.', 'You were slower. I respect that.'),
  volcano: R('Vito', 103, { hair: 'bald', hairColor: 'grey', beard: 'moustache', height: 171 }, 0.65, 0x66e0c2, 'I lost a ball in the lava once. It’s still going.', 'The mountain is pleased.', 'The mountain wants a word.'),
  strade: R('Umberto', 113, { hair: 'short', hairColor: 'white', beard: 'moustache', height: 174 }, 0.75, 0xd94f4f, 'First we play. Then we argue about it. Then lunch.', 'Lunch is on you.', 'Lunch is on me. Small lunch.'),
  fattire: R('Koji', 127, { hair: 'bun', hairColor: 'black', height: 177 }, 0.6, 0x4fd1ff, 'Tide’s out. We’ve got about a round.', 'Just before the tide.', 'Washed out.'),
  wheelhouse: R('Hedda', 131, { hair: 'bun', hairColor: 'auburn', height: 173 }, 0.8, 0xffc233, 'Built half of these holes. The fair half.', 'I know where it’s buried.', 'I’m moving that hole.'),
  homespoke: R('Ramona', 139, { hair: 'curly', hairColor: 'dark', height: 166 }, 0.5, 0xff8a5c, 'It ends up where it starts. Most things do.', 'And I end up ahead!', 'And I end up buying.'),
  harvard: R('Cecily', 149, { hair: 'short', hairColor: 'black', height: 164 }, 0.85, 0x9e1b32, 'I’m meant to be writing. Don’t tell anyone.', 'This counts as research.', 'Revise and resubmit.'),
  dropout: R('Zeke', 151, { hair: 'mullet', hairColor: 'bleached', height: 180 }, 0.45, 0x39e07a, 'No holes barred. That’s a joke. Hit it.', 'No way. NO way.', 'Yeah, that tracks.'),
  highflange: R('Soren', 157, { hair: 'shaggy', hairColor: 'blond', beard: 'stubble', height: 186 }, 0.7, 0xff6b6b, 'Listen for the 4:10. Then putt.', 'Right on time.', 'Delayed. Again.'),
  alm: R('Ursula', 163, { hair: 'ponytail', hairColor: 'grey', height: 170 }, 0.7, 0xd62828, 'The cows have right of way.', 'The cows saw that.', 'The cows saw that.'),
  hoodoo: R('Dimitri', 167, { hair: 'long', hairColor: 'dark', beard: 'goatee', height: 182 }, 0.55, 0x2ec4b6, 'Hot felt. It rolls forever, or it doesn’t.', 'It rolled forever!', 'It didn’t.'),
  momiji: R('Uma', 173, { hair: 'short', hairColor: 'black', height: 162 }, 0.8, 0xffffff, 'Breathe out, then putt.', 'Breathed out.', 'I held my breath. My mistake.'),
  headlands: R('Eamon', 179, { hair: 'curly', hairColor: 'white', beard: 'full', height: 178 }, 0.6, 0xf2a33a, 'Aim for the lamp. Everybody does.', 'Home safe.', 'On the rocks.'),
  arcade: R('Yolanda', 181, { hair: 'afro', hairColor: 'black', height: 171 }, 0.75, 0x39ffea, 'No tilting. I’m watching your hip.', 'High score! Mine.', 'Put your initials in.'),
  bobrun: R('Stellan', 191, { hair: 'buzz', hairColor: 'blond', height: 188 }, 0.7, 0xff5a3c, 'Four people used to sit in this. Now it’s just a ball.', 'Gold.', 'Silver is a nice color.'),
  dockside: R('Freya', 193, { hair: 'ponytail', hairColor: 'ginger', height: 168 }, 0.65, 0xffd23f, 'If it smells of fish, you’re on line.', 'Hauled it in.', 'The one that got away.'),
  toybox: R('Jocasta', 197, { hair: 'bun', hairColor: 'pink', height: 161 }, 0.55, 0xff4fa0, 'Everything goes back in the box after.', 'My toys, my rules.', 'You can borrow it again.'),
};
export const regularAt = site => REGULARS[site.course.id] ?? REGULARS.fells;

// What any of them says: of their own shots, and of yours.
const SAYS = {
  ace: ['In one! Did you see that?', 'One. I’m retiring.'], under: ['I’ll take that.', 'That never happens.'], picked: ['We don’t talk about that one.', 'Pick it up. Walk away.'], lip: ['It was IN.', 'Right round and out.', 'Who moved the hole?'], water: ['Splash.', 'That one’s the fishes’.'], far: ['Too much breakfast.', 'Steady. Steady. Oh.'],
  yAce: ['One? ONE?', 'Do that again. You can’t.'], yUnder: ['Oh, you’ve played before.', 'Nice. Annoying, but nice.'], yPicked: ['It’s only a game. It is, though.', 'Happens to all of us. Not today, but it does.'], yLip: ['Ooh! Robbed.', 'That hole owes you one.'], yWater: ['Shallow there. Cold, though.', 'You hear that? That’s a stroke.'], knock: ['Hey! Mine was happy there.', 'Billiards, is it?'], tie: ['A tie. Best sort of round.', 'All square. Again sometime?'],
};

// ---- Standing over a putt, in a body's own metres (+z ahead to the ball, +x the way it will go, its left): the shoulders swing the club like a pendulum from a point between them. ----
const TOP = new THREE.Vector3(0, 1.3, 0.1), LIE = new THREE.Vector3(0.05, 0.03, 0.44), DOWN = LIE.clone().sub(TOP), REACH = DOWN.length(), SIDE = new THREE.Vector3(1, 0, 0);
DOWN.normalize(); SIDE.addScaledVector(DOWN, -DOWN.x).normalize();
export const STANCE = { side: LIE.x, off: LIE.z, lean: 0.4, drop: 0.045 };
const along = new THREE.Vector3();
// The hands with the club a radians from hanging straight (back from the ball below 0): [right, left].
export const puttAt = a => [0.56, 0.47].map(d => { along.copy(DOWN).multiplyScalar(Math.cos(a)).addScaledVector(SIDE, Math.sin(a)).multiplyScalar(d).add(TOP); return [along.x, along.y, along.z]; });
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), B = new THREE.Matrix4();
// Puts the club in those hands: g a child of the body, k the body's size.
export function holdClub(g, a, k = 1) {
  Y.copy(DOWN).multiplyScalar(-Math.cos(a)).addScaledVector(SIDE, -Math.sin(a)); X.copy(SIDE).multiplyScalar(Math.cos(a)).addScaledVector(DOWN, -Math.sin(a)); Z.crossVectors(X, Y);
  g.position.copy(TOP).multiplyScalar(k); g.quaternion.setFromRotationMatrix(B.makeBasis(X, Y, Z)); g.scale.setScalar(k);
}
// Or held like a stick by the right side, its head on the ground: the hands, and the club.
export const STICK = [[-0.3, 0.84, 0.16], null];
const hang = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0));
export function holdStick(g, k = 1) { g.position.set(-0.3 * k, REACH * 0.985 * k, 0.02); g.quaternion.copy(hang); g.scale.setScalar(k); }
// And how far back it goes for a shot of this power.
export const backswing = power => -0.16 - 0.62 * power;
// A putter: 0 at the point it swings from, its head REACH below, looking along +x.
export function putterMesh(grip = 0x1e1e1e) {
  const g = new THREE.Group(), add = (geo, c, y, x = 0, z = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); g.add(m); };
  add(new THREE.CylinderGeometry(0.007, 0.006, REACH - 0.66, 7), 0xb9c0c6, -(REACH + 0.64) / 2); add(new THREE.CylinderGeometry(0.014, 0.012, 0.27, 8), grip, -0.53);
  add(new THREE.BoxGeometry(0.028, 0.03, 0.13), 0x3b3f44, -REACH + 0.018, -0.036, 0.02);
  const baked = bakeFlat(g); baked.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return baked;
}

// ---- Them. ----
const WALK = 2.1, NEAR = 70, HELLO = 9, pick = l => l[Math.floor(Math.random() * l.length)];
// at(site, i, u, v): the felt's height in the world there, or the ground's off it. say(name, words). sound: as the game's.
export function createMates({ scene, sites, ground, say, sound }) {
  const regulars = sites.map(site => ({ site, who: regularAt(site), me: null, club: null, met: false })), ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 12, 8), new THREE.MeshLambertMaterial()), dist = new Map();
  ball.visible = false; ball.castShadow = true; scene.add(ball);
  let M = null, spoke = 0;                                  // the round going on, and when they last said something
  const words = (w, line, always) => { const t = performance.now(); if (!always && t - spoke < 7000) return; spoke = t; say(w.name, Array.isArray(line) ? pick(line) : line); };
  const inHole = (site, i, x, z) => { const s = Math.sin(site.yaw), c = Math.cos(site.yaw), a = x - site.x, b = z - site.z; return [a * c - b * s - site.holes[i].ox, a * s + b * c]; };
  function floor(site, x, z) { for (let i = 0; i < site.holes.length; i++) { const [u, v] = inHole(site, i, x, z), h = site.course.holes[i]; if (inside(h, u, v)) return site.holes[i].y + baseAt(h, u, v); } return ground(x, z); }
  const far = h => { if (!dist.has(h)) dist.set(h, togo(h)); return dist.get(h); };

  // A round with you: who ({ name, skill, ball }), and where they stand now if they aren't the course's own regular (a rider: drawn in main.js, dressed here).
  function begin(site, who, rider = null) {
    const reg = rider ? null : regulars.find(r => r.site === site), [x, z] = rider?.at ?? reg?.at ?? [site.x, site.z];
    M = { site, who, rider, reg, x, z, face: site.yaw, scores: [], club: putterMesh(who.ball ?? 0x1e1e1e), k: 1, a: 0, hole: -1, lip: 0 };
    scene.add(M.club); ball.material.color.setHex(who.ball ?? 0xffe14a); M.face = 0;
    return M;
  }
  function hole(i) {
    const h = M.site.course.holes[i];
    Object.assign(M, { hole: i, h, n: 0, done: false, ball: ballAt(h, [h.tee[0] + (h.tee[0] > 0 ? -0.13 : 0.13), h.tee[1]]), mind: null, shot: null, swing: null, over: 0, hurry: false, g: 1 });
    far(h);
  }
  function end() { if (!M) return; scene.remove(M.club); M.club.traverse(o => o.geometry?.dispose()); if (M.reg) M.reg.back = 1; ball.visible = false; M = null; }
  const holed = n => {
    M.done = true; M.n = n; M.scores[M.hole] = n; M.shot = M.mind = M.swing = null;
    const par = M.h.par, line = n === 1 ? SAYS.ace : n < par ? SAYS.under : n >= par + 3 ? SAYS.picked : null;
    if (line) words(M.who, line, n === 1);
    if (M.reg?.me) act(M.reg.me, n < par ? 'cheer' : n > par ? 'shrug' : 'nod');
  };
  // Whether a ball down by a knock costs nothing is activities.js's for yours; here theirs goes back to where it lay.
  function settled(ev) {
    const b = M.ball, h = M.h;
    if (b.state === 'holed') return holed(Math.max(1, M.n));
    if (b.state === 'water') { M.n++; words(M.who, SAYS.water); Object.assign(b, { u: b.rest[0], v: b.rest[1], vu: 0, vv: 0, up: 0, state: 'rest' }); }
    if (b.state === 'rest' && M.n >= h.par + 3) holed(h.par + 3);
  }
  // Their last putts all at once, when you would rather get on.
  function seeIn() {
    const h = M.h;
    for (let k = 0; k < 9 && !M.done; k++) {
      if (moving(M.ball)) { let t = M.clock; for (let q = 0; q < 2600 && moving(M.ball); q++) roll(M.ball, h, 1 / 80, t += 1 / 80); }
      else {
        const lie = [M.ball.u, M.ball.v], mind = think(h, lie, M.clock, far(h), 0.3), s = shaky(mind.step(30) ?? mind.best() ?? { yaw: lookFrom(h, lie), power: 0.4 }, M.who.skill);
        M.n++; M.ball = play(h, lie, s.yaw, s.power, M.clock).ball; M.ball.rest = lie;
      }
      settled([]);
    }
    if (!M.done) holed(h.par + 3);
  }

  // Each frame of a round. yours: your ball; you: { n (strokes you've had), done (you're out of this hole), yaw (the way you look) }. Returns what the two balls did to each other.
  function round(dt, clock, yours, you, eye) {
    const { site, h, hole: i, who } = M, b = M.ball, out = { knocked: false };
    M.clock = clock;
    if (M.hurry && !M.done) seeIn();
    if (moving(b)) {
      const ev = roll(b, h, dt, clock);
      for (const e of ev) { if (e === 'rail') sound.rail(Math.hypot(b.vu, b.vv) / 3); else if (e === 'tyre' || e === 'pad') sound.boing(); else if (e === 'cup') sound.cup(); else if (e === 'post' || e === 'rim' || e === 'pin' || e === 'mover') sound.tock(0.6); else if (e === 'fire') sound.boom?.(); if (e === 'lip') M.lip = 1; if (e === 'water') sound.splash(); }
      if (!moving(b)) { if (b.state === 'rest' && M.lip) words(who, SAYS.lip); M.lip = 0; settled(ev); }
    }
    if (!you.done && !M.done && b.state !== 'holed') {
      const was = yours.state === 'rest', mine = b.state === 'rest';
      if (Math.hypot(yours.vu, yours.vv) + Math.hypot(b.vu, b.vv) > 0.05 && clack(Math.hypot(yours.vu, yours.vv) >= Math.hypot(b.vu, b.vv) ? yours : b, Math.hypot(yours.vu, yours.vv) >= Math.hypot(b.vu, b.vv) ? b : yours)) {
        sound.tock(0.8); if (was) { yours.rest = [yours.u, yours.v]; out.knocked = true; } if (mine) { b.rest = [b.u, b.v]; M.shot = M.mind = M.swing = null; words(who, SAYS.knock); }
      }
    }
    // Their turn once you have hit more than they have, or are done. They look at it while you wait or play, and hit it when it is theirs.
    const turn = !M.done && b.state === 'rest' && (you.done || you.n > M.n) && !(moving(yours) && Math.hypot(yours.vu, yours.vv) > 0.6), lie = [b.u, b.v];
    if (turn && !M.shot) {
      if (!M.mind) M.g = !you.done && Math.hypot(yours.u - b.u, yours.v - b.v) < 1.1 ? -1 : 1;   // left-handed, from the other side of the ball, if you are standing where they would
      M.mind ??= think(h, lie, clock + 1.2, far(h), who.skill); M.over += dt;
      const found = M.mind.step(3.5) ?? (M.over > 2.2 ? M.mind.best() : null);
      if (found) { M.shot = shaky(found, who.skill); M.mind = null; }
    }
    // Where they are: over their ball if it is their turn, or out of the way beside the lane, a little on from yours, or by the cup.
    const aim = M.aim = M.swing?.yaw ?? M.shot?.yaw ?? (moving(b) ? M.aim : lookFrom(h, lie)), W = site.yaw + aim, F = [Math.sin(W), Math.cos(W)], P = [-Math.cos(W), Math.sin(W)], k = M.k;
    let to, face, look = null;
    const addressing = (turn || M.swing) && !(M.swing?.t > 0.9);
    const [bx, bz] = M.stood && M.swing ? M.stood : site.toWorld(i, b.u, b.v);
    if (addressing) { to = [bx - M.g * k * (STANCE.side * F[0] + STANCE.off * P[0]), bz - M.g * k * (STANCE.side * F[1] + STANCE.off * P[1])]; face = W - M.g * Math.PI / 2; look = [bx + F[0] * 0.05, floor(site, bx, bz), bz + F[1] * 0.05]; }
    else {
      const at = M.done && you.done ? h.cup : M.done ? h.cup : [yours.u, yours.v], s = !you.done && Math.cos(you.yaw) < 0 ? 1 : -1;   // on your right as you look, where your own body isn't
      to = site.toWorld(i, s > 0 ? h.max[0] + 0.5 : h.min[0] - 0.5, Math.max(0.2, Math.min(h.max[1] - 0.3, at[1] + (M.done ? 0 : 1.3))));
      const [yx, yz] = site.toWorld(i, yours.u, yours.v); face = Math.atan2(yx - M.x, yz - M.z); look = [yx, floor(site, yx, yz), yz];
    }
    const dx = to[0] - M.x, dz = to[1] - M.z, d = Math.hypot(dx, dz), step = Math.min(d, WALK * dt * (d > 6 ? 1.6 : 1));
    if (d > 1e-4) { M.x += dx / d * step; M.z += dz / d * step; }
    const there = d < 0.03;
    if (!there && d > 0.4) face = Math.atan2(dx, dz);
    M.face += Math.atan2(Math.sin(face - M.face), Math.cos(face - M.face)) * (1 - Math.exp(-9 * dt));
    // The swing: back, through, and held a moment.
    if (M.shot && there && turn && !M.swing && Math.abs(Math.sin(face - M.face)) < 0.05) { M.swing = { t: -1.05, ...M.shot }; M.stood = site.toWorld(i, b.u, b.v); M.shot = { yaw: M.swing.yaw }; }
    if (M.swing) {
      const q = M.swing, was = q.t; q.t += dt;
      const back = backswing(q.power);
      M.a = M.g * (q.t < -0.55 ? 0 : q.t < -0.12 ? back * Math.sin((q.t + 0.55) / 0.43 * Math.PI / 2) : q.t < 0 ? back * Math.cos((q.t + 0.12) / 0.12 * Math.PI / 2) : -back * 0.6 * Math.sin(Math.min(1, q.t / 0.2) * Math.PI / 2));
      if (was < 0 && q.t >= 0) { M.n++; hit(b, q.yaw, q.power); sound.putt(q.power * 0.7); M.over = 0; }
      if (q.t > 1.1) M.swing = M.shot = null;
    } else M.a *= Math.exp(-6 * dt);
    const putting = addressing && (there || !!M.swing);
    M.put = (M.put ?? 0) + ((putting ? 1 : 0) - (M.put ?? 0)) * (1 - Math.exp(-8 * dt));
    M.want = { x: M.x, y: floor(site, M.x, M.z), z: M.z, face: M.face, look, rest: 0, lean: STANCE.lean * M.put, drop: STANCE.drop * M.put, hands: M.put > 0.3 ? puttAt(M.a) : STICK };
    if (M.reg?.me) { live(M.reg.me, dt, M.want); M.reg.me.visible = Math.hypot(eye.x - M.x, eye.z - M.z) > 1.5; }   // not seen as they walk by right in front of the view
    club(M.club, M.reg?.me, M.want, M.put > 0.3 ? M.a : null); M.club.visible = M.reg?.me?.visible ?? true;
    // The ball.
    const [x, z] = site.toWorld(i, b.u, b.v), down = b.state === 'cup' || b.state === 'holed';
    ball.visible = b.state !== 'holed' || !M.done ? b.state !== 'pipe' || !!b.via.lift : false;
    ball.position.set(x, site.holes[i].y + BALL_R + (down ? heightAt(h, ...h.cup) + b.up : ballY(h, b)), z);
    return out;
  }
  // The club in the world: in the hands over a putt (a), or held like a stick by the right side, its head on the ground.
  const turnY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), spot = new THREE.Vector3();
  function club(g, me, want, a) {
    const S = me?.userData.life, k = S?.k ?? 1, x = S?.x ?? want.x, y = S?.y ?? want.y, z = S?.z ?? want.z, yaw = S?.yaw ?? want.face;
    if (a != null) holdClub(g, a, k); else holdStick(g, k);
    turnY.setFromAxisAngle(UP, yaw); spot.copy(g.position).applyQuaternion(turnY); g.position.set(x + spot.x, y + spot.y, z + spot.z); g.quaternion.premultiply(turnY);
  }

  // Each frame, a round or not: the regulars at their courses. you: { x, y, z }. playing: a round is on.
  function frame(dt, you) {
    for (const r of regulars) {
      const { site, who } = r, d = Math.hypot(site.x - you.x, site.z - you.z);
      if (d > NEAR + 10) { if (r.me) r.me.visible = r.club.visible = false; continue; }
      if (!r.me) { if (d > NEAR) continue; const s = someone(who.n); r.me = person({ kit: s.kit, look: { ...s.look, ...who.look } }); r.club = putterMesh(who.ball); scene.add(r.me, r.club); r.at = site.toWorld(0, site.course.holes[0].min[0] - 1.9, -1.1); }
      const mine = M?.reg === r; r.club.visible = !mine; if (!mine) r.me.visible = true;
      if (mine) { M.k = r.me.userData.life.k; continue; }   // round() has them
      const at = site.toWorld(0, site.course.holes[0].min[0] - 1.9, -1.1), e = [you.x - at[0], you.z - at[1]], near = Math.hypot(...e);
      if (r.back) { const S = r.me.userData.life, dx = at[0] - S.x, dz = at[1] - S.z, q = Math.hypot(dx, dz); if (q < 0.05 || q > 60) r.back = 0; else { const m = Math.min(q, WALK * dt); r.at = [S.x + dx / q * m, S.z + dz / q * m]; } } else r.at = at;
      if (near < HELLO && !r.met && !M) { r.met = true; act(r.me, 'wave'); words(who, who.hi, true); }
      if (near > 45) r.met = false;
      const want = { x: r.at[0], y: floor(site, ...r.at), z: r.at[1], face: r.back ? Math.atan2(at[0] - r.at[0], at[1] - r.at[1]) : near < HELLO ? Math.atan2(...e) : site.yaw + 2.6, look: near < HELLO ? [you.x, you.y + 1.5, you.z] : null, rest: 0, hands: STICK };
      live(r.me, dt, want); club(r.club, r.me, want, null);
    }
  }
  return {
    frame, begin, hole, round, end, regular: site => regularAt(site),
    get on() { return M; },
    hurry() { if (M && !M.done) M.hurry = true; },
    // What they make of how you did: 'ace', 'under', 'picked', 'lip' or 'water'.
    remark(what) { if (M && what) words(M.who, SAYS['y' + what[0].toUpperCase() + what.slice(1)], what === 'ace'); },
    final(res) { if (!M) return; const w = M.who; words(w, res === 'won' ? w.lose ?? SAYS.yUnder : res === 'lost' ? w.win ?? SAYS.under : SAYS.tie, true); if (M.reg?.me) act(M.reg.me, res === 'lost' ? 'cheer' : res === 'won' ? 'shrug' : 'laugh'); },
    // A rider's own figure, while they play with you (main.js): what they'd do, changed to this.
    dress: (r, want) => M?.rider && M.rider.r === r && M.want ? { ...want, ...M.want, sesh: null, lift: 0, aim: undefined, off: null, beat: null } : want,
  };
}
