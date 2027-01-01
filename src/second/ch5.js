// Chapter 5 of Second Best Day Ever, "Let there be light": an average sunset at home, the line he types about it, the fog going off the
// mountains, the ride to the top, and dinner forgotten. The flat world and its lifting are ch5look.js, the tune ch5tune.js. What was decided is in docs/story.md.
import { PointLight } from 'three';
import { plainLook, farLamp } from './ch5look.js';
import { tune } from './ch5tune.js';
import { solid, C, can, createArm, controller, holdController, theCat, meow } from './props.js';
import { MADE } from './cast.js';
import { HIS } from './home.js';
import { cast } from './statues.js';

// The back step's own edge, where you can sit (homeMesh.js, `step`): places.js has the yard beside it.
const STEP = { x: 80.1, z: -17.9, face: -0.9 };
const JULY = 4.5, DECEMBER = 9.95;
const PROMPT = 'I want the game to be beautiful, and I want to be able to go to the mountains';
// The rest of the town he got on the second try: shirt, legs, skin, hair, cap (peopleMesh.js).
const LOCALS = [[0xb5533c, 0x3f4a5a, 0xe0b090, 0x4a3020, null], [0x5a7a8c, 0x6b5a44, 0x8d5a3a, 0x1c1614, 0xd8b25a], [0xd9c28a, 0x4d5a3f, 0xf0c8a8, 0xb0a89a, null], [0x6f8f5a, 0x2f3a4a, 0xc08a60, 0x2a1c14, null], [0x8a5a7a, 0x5b5148, 0xe8bc98, 0x8a4a24, 0x3f5a6a], [0xe0d6c2, 0x3a5a78, 0x6f4630, 0x14100e, null], [0xc97a3a, 0x40403c, 0xdba888, 0xd0c8b8, null], [0x3f6b6b, 0x7a6a50, 0xb97f58, 0x33241a, 0xb5402f]];
export const start = (D, step) => step === 'sunset' || step === 'ask' || step === 'dinner' ? D.P.backstep : step === 'yours' || step === 'look' ? { ...D.P.top } : D.P.view5;

export function steps(D) {
  const { S, P, V, lerp, clamp, ease, height, input, sound, b, clock, toward, scene } = D;

  // ---- December. The back step, and all of an average sunset. ----
  function* sunset() {
    D.host.month(DECEMBER); D.sky('high', { wind: 3 }); clock(15.2); S.dark = 1;
    const p = STEP, E = D.eyes({ x: p.x, z: p.z + 0.28, face: p.face, h: 1.32, pitch: -0.02, turn: [1.15, 0.5], speed: 0.8 });
    const floor = height(84, -23.3) + 0.5, seat = { x: p.x, z: p.z + 0.1 }; E.at.y = floor + 0.78;
    D.catSit(p.x + 0.5, p.z - 0.15, p.face + 0.3); D.cat.root.position.y = floor;
    const beer = S.add(can(0x2f6fa8)), left = createArm(scene, { s: 1 }), right = createArm(scene, { s: -1, cast: true }); S.add(left.root); S.add(right.root);
    // Him, from behind, for the first look and the last.
    const him = D.folk({ kit: { ...HIS.kit, top: 'flannel-red', bottoms: 'jeans-rolled', shoes: 'boots' }, look: HIS.look }, seat.x, seat.z, p.face, { sit: 1, seat: 0.02, feet: [-0.42, 0.5] }); him.y = floor; him.want.y = floor; cast(him); him.see([seat.x - 60, floor + 6, seat.z]);
    him.want.hands = [[-0.14, 0.32, 0.3], [0.2, 0.36, 0.34]];
    let own = false, hour = 15.2, sip = 0, going = 0, t = 0;
    const frame = dt => {
      t += dt; hour = Math.min(16.5, hour + dt * 1.3 / 42); clock(hour); him.g.visible = !own; left.root.visible = right.root.visible = beer.visible = own;
      if (!own) return;
      E.aim(dt, 0.6); E.see(); if (going) sip = Math.min(1, sip + dt / 2.8); if (sip >= 1) going = sip = 0;
      const k = ease(sip / 0.3) * (1 - ease((sip - 0.68) / 0.32)), c = E.p(lerp(-0.17, -0.02, k), lerp(-0.25, -0.11, k), lerp(0.42, 0.25, k));
      beer.position.copy(c); beer.quaternion.setFromAxisAngle(E.r, 0.95 * k); const mid = c.clone().add(V(0, 0.055, 0).applyQuaternion(beer.quaternion));
      left.grip(mid, E.p(-0.4, -0.52, 0.1), V(0, 1, 0).applyQuaternion(beer.quaternion), 0.034, 0.55);
      right.set(E.p(0.2, -0.29 + 0.006 * Math.sin(t * 1.3), 0.5), E.p(0.36, -0.5, 0.2), 0.3, 0.8);
      if (going && !frame.crack && sip > 0.35) { frame.crack = 1; sound.tone({ type: 'sine', freq: 180, to: 120, len: 0.12, vol: 0.02, noise: 0.6 }); } if (!going) frame.crack = 0;
    };
    S.par((function* () { for (;;) frame(yield); })());
    S.wide(true); S.par(S.shot([[p.x + 3.6, floor + 1.5, p.z + 2.3], [p.x - 3, floor + 0.75, p.z - 1.4], 38], [[p.x + 2.9, floor + 1.35, p.z + 1.9], [p.x - 3, floor + 0.8, p.z - 1.4], 38], 7.5));
    yield* S.fade(0, 1.4); yield* S.wait(5.6); yield* S.fade(1, 0.5); S.wide(false); own = true; yield* S.wait(0.1); yield* S.fade(0, 0.5);
    // All of it, as long as it takes. There is a beer.
    for (let q = 0; hour < 16.2;) { const dt = yield; q += dt; if (q > 2 && !going) S.hint(S.btn('go', 'Sip')); else S.hint(); if (input.press && !going) { going = 1; S.hint(); } }
    S.hint(); yield* S.until(() => !going, 3);
    yield* S.line('That was alright.', 2.2); yield* S.press('Go in'); yield* S.fade(1, 0.9);
  }

  // ---- He asks for it. It takes longer than usual. ----
  function* ask() {
    yield* D.home(function* (H) {
      const cat = theCat(); H.S.add(cat.root); cat.at(-0.28, H.top, -1.62, -0.5); let t = 0, tick = 0, turn = 0;
      H.S.par((function* () { for (;;) { const dt = yield; t += dt; cat.q.headYaw += ((turn ? -0.9 : 0.5) - cat.q.headYaw) * Math.min(1, dt * 3); cat.step(dt, 0, t); if ((tick -= dt) < 0) { tick = 1; H.sound.tone({ type: 'square', freq: 1900, len: 0.012, vol: 0.006 }); } } })());
      const sent = H.sound.clack; let asked = false; H.sound.clack = (...a) => { asked = true; sent.apply(H.sound, a); }; H.S.later(() => { H.sound.clack = sent; });
      H.S.par((function* () { while (!asked) yield; yield* H.S.wait(4.2); turn = 1; yield* H.S.wait(2.4); H.S.say('Take your time.', 2); yield* H.S.wait(3); turn = 0; })());
      yield* H.prompt(PROMPT, { wait: 11 });
    }, { night: true, windows: 0xe8b060 });
  }

  // ---- The town as it was, and then not. ----
  const crowd = () => {
    const Q = P.square, at = [[MADE.murph, -3.2, -9], [MADE.bev, 1.6, -7.2], [MADE.clerk, 4.6, -10.4], [MADE.pell, -6.4, -6.2], [MADE.dot, 0.2, -11.8], [LOCALS[0], -1.4, -4.4], [LOCALS[1], 7.2, -6.4], [LOCALS[2], -8.8, -10], [LOCALS[3], 3.2, -3.4]];
    return at.map(([who, x, z], i) => { const F = D.folk(who, Q.x + x, Q.z + z, [2.6, -1.8, -2.7, 1.2, 0.4, 2.9, -1.2, 1.8, -2.2][i], { rest: [3, 0, 3, 1, 0, 2, 0, 3, 1][i] }); F.see([F.want.x + Math.sin(F.want.face) * 5, F.want.y + 1.3, F.want.z + Math.cos(F.want.face) * 5]); return F; });
  };
  function* lift() {
    D.host.month(JULY); D.sky('fair', { wind: 0 }); clock(8.4); S.dark = 1;
    const Q = P.square, g = height(Q.x, Q.z), vol = () => D.state.settings.volume ?? 1, here = (x, z) => { b.x = x; b.z = z; }; here(Q.x, Q.z);
    const L = plainLook(D, { plain: scene.children.filter(o => o.renderOrder === 5) }); L.far = 58;
    const all = crowd(), [murph, bev] = all;
    // Three more, who come out of the shops on the east side when it happens.
    const late = [[LOCALS[4], -111.4, 29.2, -137.5, 30.2], [LOCALS[5], -111.4, 42.2, -138.6, 36.5], [LOCALS[6], -111.4, 54, -140.4, 41]].map(([who, x, z, tx, tz]) => { const F = D.folk(who, x, z, -1.57); F.g.visible = false; F.to = [tx, tz]; return F; });
    sound.setVolume(0); S.later(() => sound.setVolume(vol()));                                    // it makes no sound at all
    const eye = [Q.x - 0.6, g + 1.68, Q.z + 3.4];
    S.wide(true); S.look(eye, [Q.x - 0.4, g + 1.5, Q.z - 12], 48);
    yield* S.fade(0, 0.8); yield* S.shot([eye, [Q.x - 0.4, g + 1.5, Q.z - 12], 48], [[eye[0], eye[1], eye[2] - 0.8], [Q.x - 0.4, g + 1.5, Q.z - 12], 48], 4.2);
    // All at once.
    L.k = 0; D.sky('fair', { wind: 7 }); sound.setVolume(vol()); sound.song('chickadee', -0.5, 14); L.far = 150;
    S.par((function* () { yield* S.wait(1.1); sound.song('robin', 0.6, 20); yield* S.wait(2.2); sound.song('chickadee', 0.3, 30); })());
    for (const F of all) F.see([F.want.x + 0.5, F.want.y, F.want.z + 0.6]);
    yield* S.wait(1.8);
    // Everybody has one of these now.
    const m = murph.want, sun = V(0, 0, 0); { const s = scene.children.find(o => o.isDirectionalLight); sun.copy(s.position).sub(s.target.position).setY(0).normalize(); }
    murph.want.face = Math.atan2(-sun.x, -sun.z); const feet = [m.x - sun.x * 0.75, m.y, m.z - sun.z * 0.75], side = [sun.z, -sun.x]; murph.see(feet);
    let up = 0; murph.want.rest = 0;
    S.par((function* () { yield* S.wait(1.3); murph.want.hands = [null, null]; for (let q = 0; q < 2.6;) { q += yield; up = Math.sin(Math.min(1, q / 2.6) * Math.PI); murph.want.hands = [null, [0.24 + 0.36 * up, 0.86 + 0.75 * up, 0.12 + 0.1 * up]]; } murph.want.hands = null; })());
    const front = (a, c, up) => [m.x - sun.x * a + side[0] * c, m.y + up, m.z - sun.z * a + side[1] * c], feet2 = [m.x - sun.x * 0.6, m.y + 0.82, m.z - sun.z * 0.6];
    yield* S.shot([front(4.4, 1.9, 1.75), feet2, 42], [front(3.9, 1.5, 1.6), feet2, 40], 4.6);
    murph.see(null);
    // Doors.
    for (const [i, F] of late.entries()) S.par((function* () { yield* S.wait(i * 0.5); F.g.visible = true; yield* F.walk(...F.to, 1.25); F.want.face = Math.PI; })());
    yield* S.shot([[-128, g + 1.7, 33], [-111, g + 1.5, 40], 58], [[-130, g + 1.7, 33.5], [-111, g + 1.5, 40], 58], 4.4);
    L.open = false;
    // The fog goes: off the lake...
    yield* S.fade(1, 0.35); here(P.lake.x, P.lake.z + 60); L.far = 140; yield* S.wait(0.5); const lk = height(170, 330);
    let shot = 1; const clear = (n, from, secs, to) => S.par((function* () { for (let q = 0; q < secs;) { q += yield; if (shot !== n) return; L.far = from * (to / from) ** ease(q / secs); } })());   // stops at the cut: the next shot has its own fog
    clear(1, 140, 6.5, 720);
    S.look([177, lk + 7, 330], [165, lk + 5, 180], 50); S.par(S.fade(0, 0.5));
    yield* S.shot([[177, lk + 7, 330], [165, lk + 5, 180], 50], [[177, lk + 9, 326], [165, lk + 8, 180], 50], 6);
    // ...then the Landing, up on its bench...
    yield* S.fade(1, 0.35); shot = 2; here(-130, -40); L.far = 380; for (const F of all) { F.want.face = Math.PI; F.want.rest = undefined; F.see([-70, 150, -600]); }
    late.forEach(F => { F.g.visible = true; F.want.x = F.to[0]; F.want.z = F.to[1]; F.want.face = Math.PI; F.see([-70, 150, -600]); }); yield* S.wait(0.5);
    clear(2, 380, 5, 760);   // not as far as the peaks: they are for the next shot
    S.look([-150, 60, -20], [-40, 140, -396], 17); S.par(S.fade(0, 0.5));                      // over the trees
    yield* S.shot([[-150, 60, -20], [-40, 140, -396], 17], [[-146, 62, -26], [-40, 134, -396], 14], 5.6);
    // ...and then what was behind it the whole time.
    yield* S.fade(1, 0.35); shot = 3; S.look([Q.x + 1, g + 1.75, Q.z + 5], [Q.x + 16, g + 14, -100], 52); here(Q.x, Q.z); L.far = 620; yield* S.wait(0.3); S.par(S.fade(0, 0.6));
    S.par((function* () { yield* S.wait(1.2); for (let q = 0; q < 11;) { q += yield; L.far = 620 * (L.GONE / 620) ** ease(q / 11); } L.far = L.GONE; })());
    yield* S.shot([[Q.x + 1, g + 1.75, Q.z + 5], [Q.x + 16, g + 12, -100], 52], [[Q.x + 2, g + 2.1, Q.z + 9], [Q.x + 20, g + 24, -100], 50], 12.5);
    yield* S.wait(1.6); yield* S.line('Huh.', 1.4); yield* S.wait(2.2); yield* S.fade(1, 0.9); S.wide(false);
  }

  // ---- The ride up. Nothing plays until he is nearly there. ----
  // The last quarter mile of Summit Road and no more (Finn, 2026-12-26: the early missions "more straightforward"): the whole climb from town was over a mile, most of it with nothing to do.
  const UP = 210, climb = () => { const way = D.clear(D.wayTo({ ...P.top, from: P.landing })).slice(-UP), [x, z] = way[0]; return { way, from: height(x, z), to: height(P.top.x, P.top.z) }; };
  function* top() {
    D.sky('fair', { wind: 6 }); D.host.month(JULY); D.cat.on = 'away'; S.dark = 1;
    const T = P.top, c = climb(), way = c.way, by = (i, side) => { const p = way[i], q = way[i + 2], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / d * side, p[1] + (q[0] - p[0]) / d * side]; }, hut = window.ownTown?.of('tophut')[0]?.g.userData; hut?.open(1);
    D.place(...way[2], D.toward(...way[2], ...way[6]));
    yield* D.free(function* () {
      D.goal('Ride to the top', T); D.guide(way, ''); S.top();   // the chalk; the words are the game's own line
      // Out looking, all the way up. They can't get over it, each in their own way, and you can ride straight by.
      const seen = [], look = (who, x, z, face, lines, more) => { const F = D.folk(who, x, z, face, more); let n = 0; D.offer(() => F.want, 'say hi', () => { S.par(D.talk(F, lines[n++ % lines.length])); }, 3.6); seen.push(F); return F; };
      look(LOCALS[0], ...by(14, 3.6), 2.9, [['It goes all the way back.']], { rest: 2 });
      look(LOCALS[2], ...by(52, -3.6), -2.9, [['Mine follows me.'], ['Don’t step on it.']], { look: [by(52, -4.4)[0], height(...by(52, -4.4)), by(52, -4.4)[1]] });
      const L = P.lifthill, bev = look(MADE.bev, -33.5, -385.2, 0.5, [['You’ll want to breathe for a bit.', 'There’s coffee. It’s been on since before there was a morning.'], ['The lifts go up as well, you know.', 'Everybody rides past them today.']], { rest: 1 });
      look(LOCALS[7], -48.5, -383, 0.1, [['I live here.', 'I had no idea.']], { sit: 1, seat: 0.05, feet: [-0.2, 0.5] });
      const otto = look(MADE.otto, 47.4, -619.4, -1.2, [['Nearly ready.'], ['It wants one more thing.', 'I’ll know when I see it.']], { rest: 1 });
      const murph = look(MADE.murph, 33, -604.6, 0.25, [['What did you do yesterday?', 'No. Nobody.', 'I came up here to ask somebody new. There’s only Otto.'], ['You can see the whole of it from here.', 'I counted. There’s one of everything.']]);
      murph.want.look = [-20, 60, 200];
      let high = 0, hour = 8.7, dist = 1e9; S.par(tune(sound, () => clamp((230 - dist) / 190, 0, 1)));
      const seat = { x: T.x, z: T.z }; let there = false, off = null, down = false;
      while (!down) {
        const dt = yield, q = D.me(); dist = Math.hypot(q.x - T.x, q.z - T.z);
        high = Math.max(high, clamp((height(q.x, q.z) - c.from) / (c.to - c.from), 0, 1)); const want = lerp(8.7, 17.6, high); if (want > hour) { hour = Math.min(want, hour + dt * 0.25); clock(hour); }
        if (dist < 90 && D.cat.on !== 'ground') D.catSit(T.x + 1.6, T.z + 1.2, 0.2);
        if (dist < 16 && !there) { there = true; D.goal('Sit a while', T); off = D.offer(seat, 'sit down', () => { down = true; }, 6); D.cat.q.headYaw = 0.8; }
      }
    }, { hour: 8.7, month: JULY });
  }

  // ---- He sits there while the whole day goes down, and everywhere there is puts its light on. ----
  // Three have a big light of their own (the lighthouse, the shack, the hut); the others get one here. In the order they come on.
  const POSTS = [['sunshack'], ['landing', -31, 5, -389], ['mill', -179.5, 7, 168], ['chandlery', -375, 7, 446], ['lighthouse'], ['tophut']];
  const lamps = POSTS.map(() => 0);
  const outposts = (on, i) => { lamps[i] = on; for (const o of window.ownTown?.of(POSTS[i][0]) ?? []) { o.g.userData.open?.(on); o.g.userData.light?.(on ? null : 0); } };
  const lampsOut = () => POSTS.forEach(([id, x, up, z], i) => { if (up) { let k = 0; farLamp(D, [x, height(x, z) + up, z], () => { k += (lamps[i] * D.host.dark() - k) * 0.06; return k; }); } });
  function* look() {
    D.host.see?.(5); S.later(() => D.host.see?.(null));       // the whole island from up there, whatever the view distance is set to (main.js)
    D.host.month(JULY); D.sky('fair', { wind: 4 }); S.dark = 1; const T = P.top, y = height(T.x, T.z); D.place(T.x + 3.4, T.z - 1.6, 0.5); D.show('stand'); D.pose(false, 0.02); b.x = T.x; b.z = T.z;
    POSTS.forEach((_, i) => outposts(0, i));
    const sit = { sit: 1, seat: 0.03, feet: [0, 0.62] }, him = D.folk(HIS, T.x, T.z, 0.05, sit), murph = D.folk(MADE.murph, T.x - 1.5, T.z - 0.1, 0.1, sit), way = [T.x - 60, y - 40, T.z + 500]; him.see(way); murph.see(way);
    him.want.hands = [[-0.24, 0.05, -0.16], [0.24, 0.05, -0.16]];
    D.catSit(T.x + 0.85, T.z + 0.15, 0.15); const day = D.rush({ hour: 17.8, hours: 0.15, on: () => fast }); let fast = 1, k = 1; S.par(tune(sound, () => k));
    S.wide(true); const cut = function* (a, c, secs) { yield* S.shot(a, c, secs); };
    S.par(S.fade(0, 1.2));
    yield* cut([[T.x + 0.6, y + 1.9, T.z - 5.2], [T.x - 6, y - 4, T.z + 40], 48], [[T.x + 0.3, y + 1.7, T.z - 4.4], [T.x - 6, y - 5, T.z + 40], 48], 8);
    yield* cut([[T.x + 2.3, y + 0.95, T.z + 3.1], [T.x - 0.5, y + 0.72, T.z], 34], [[T.x + 1.9, y + 0.95, T.z + 3.2], [T.x - 0.5, y + 0.72, T.z], 34], 5.5);
    // Seen from up there, east round to west: one, then another. The last is right behind them.
    lampsOut(); const eye = [T.x, y + 2.6, T.z + 3], to = a => [eye[0] + Math.sin(a) * 100, eye[1] - 9, eye[2] + Math.cos(a) * 100]; let pan = 0;
    S.par((function* () { for (;;) { const k = ease(pan / 17); S.look(eye, to(lerp(0.62, -0.92, k)), 40); if (pan > 17) return; pan += yield; } })());
    yield* S.until(() => day.hour > 20.1, 9); fast = 0.3;
    for (let i = 0; i < 5; i++) { outposts(1, i); sound.tone({ type: 'sine', freq: 392 * [1, 1.125, 1.25, 1.5, 1.667][i], len: 1.6, vol: 0.02, wet: 0.6 }); yield* S.wait([4, 1.6, 1.6, 3, 0][i]); }
    yield* S.until(() => pan > 17, 9); yield* S.wait(1.4);
    yield* S.fade(1, 0.5); S.look([T.x + 0.4, y + 1.4, T.z - 3.5], [T.x - 6, y - 1, T.z + 40], 56); yield* S.fade(0, 0.5);   // this side of the hut's lamp post, which only stands there once the hut is lit
    yield* S.wait(0.7); outposts(1, 5); sound.tone({ type: 'sine', freq: 784, len: 1.6, vol: 0.02, wet: 0.6 });
    yield* S.wait(1); murph.see([T.x, y + 0.8, T.z]); yield* S.wait(0.9); yield* S.line('So this is what we did today.', 2.4); yield* S.wait(1.4); murph.see(way);
    yield* S.wait(1.6); k = 0; yield* S.fade(1, 1.8); S.wide(false);
  }

  // ---- And then it's all his: back down, or for as long as he likes. ----
  function* yours() {
    D.sky('fair'); D.host.month(JULY); POSTS.forEach((_, i) => outposts(1, i)); S.dark = 1; const way = climb().way.reverse(); D.place(...way[2], D.toward(...way[2], ...way[6])); lampsOut();
    yield* D.free(function* () {
      D.state.clock = 9.4; clock(null);                                           // the day goes by itself now
      S.par((function* () { yield* S.wait(150); D.sky(); })());                   // clear enough to see all of it, and then the sky does as it likes
      // Down the way he came up, chalked, and that is the end of the day. Or anywhere else: at the gate, or on foot wherever he is, he can stop as well.
      const [ex, ez] = way[way.length - 1]; let over = false; const end = () => { over = true; };
      D.goal('Ride back down', { x: ex, z: ez }); D.guide(way, ''); S.top(); D.offer(P.gate, 'put the controller down', end, 5); D.last = { words: 'put the controller down', go: end };
      S.par((function* () { yield* D.reach({ x: ex, z: ez }, 16); end(); })());   // wide, for whoever came straight down the bank; the road itself keeps 28 m off until its last bend
      while (!over) yield;
    }, { hour: 9.4, month: JULY, daynight: true });
  }

  // ---- It got late. ----
  function* dinner() {
    // What is on his screen: the gate over there, in the long light, and the bike against it.
    S.dark = 1; D.host.month(JULY); D.sky('fair'); clock(18.6); const q = P.gate, y = height(q.x, q.z); D.place(q.x - 1.6, q.z - 1.7, q.face + 2.1); D.show('stand'); D.pose(false, 0.02); yield* S.wait(0.4);
    const picture = yield* D.picture([q.x - 4.6, y + 1.7, q.z - 6.4], [q.x + 0.6, y + 1.5, q.z + 4], 52);
    yield* D.home(function* (H) {
      const { S: s, V: v, top: y, LAP } = H, { l } = H.deskThings(), arm = s.arm({ s: 1 }), cast = s.arm({ s: -1, cast: true }), pad = s.add(controller()), cat = theCat(), bowl = solid([[C(0.085, 0.065, 0.045, 18), 0x5a7f94, 0, 0.0225, 0], [C(0.072, 0.072, 0.004, 18), 0x3d5a6a, 0, 0.0445, 0]]);
      s.add(bowl).position.set(0.42, 0.001, -0.98); s.add(cat.root); cat.at(0.62, 0, -1.22, -0.72); let t = 0, up = 1, eyes = -0.5;
      l.screen.draw({ picture }); const fill = new PointLight(0xffb878, 1.1, 3.2, 1.6); fill.position.set(0.1, 1.2, -0.9); s.add(fill);
      const hold = () => { const k = ease(up), at = v(-0.93, y + lerp(0.022, 0.16, k), lerp(-1.38, -1.3, k)); pad.position.copy(at); pad.rotation.set(0.6 * k, 0, 0);
        holdController(pad, arm, gone < 1 ? cast : null, 1 - k); if (gone > 0) H.castRest(cast); };
      let gone = 0; hold();
      s.par((function* () { for (;;) { const dt = yield; t += dt; hold(); cat.q.headYaw += (eyes - cat.q.headYaw) * Math.min(1, dt * 4); cat.step(dt, 0, t); } })());
      s.look([-0.93, 0.868, -1.735], [-0.93, 0.862, -1.79], 44); s.dark = 1; yield* s.fade(0, 1);
      yield* s.shot([[-0.93, 0.868, -1.735], [-0.93, 0.862, -1.79], 44], [[-0.93, 1.2, -0.98], [-0.93, 0.88, -1.6], 44], 3);
      yield* s.press('Put it down'); for (; up > 0;) { up = Math.max(0, up - (yield) * 1.1); } H.sound.tock?.(); gone = 1; yield* s.wait(0.9);
      // The window. It was light out.
      yield* s.shot([[-0.93, 1.2, -0.98], [-0.93, 0.88, -1.6], 44], [[-0.9, 1.26, -0.86], [-0.9, 1.52, -2], 46], 1.5); yield* s.wait(1.9); yield* s.line('What time is it.', 1.9); yield* s.wait(0.5);
      meow(H.sound, 0.05); eyes = 0; yield* s.shot([[-0.9, 1.26, -0.86], [-0.9, 1.52, -2], 46], [[-0.35, 1.22, -0.35], [0.5, 0.12, -1.1], 40], 1.1); yield* s.wait(1.7); yield* s.line('Dinner.', 1.5); yield* s.wait(0.5); meow(H.sound, 0.045, 1.08); yield* s.wait(1.1);
      yield* s.fade(1, 1.1);
    }, { night: true, windows: 0xe8b060, friend: { note: 'you need\nto eat\nsomething', shoes: 'both', lamp: true } });
  }

  return [['sunset', sunset], ['ask', ask], ['lift', lift], ['top', top], ['look', look], ['yours', yours], ['dinner', dinner]].map(([id, run]) => ({ id, run }));
}
