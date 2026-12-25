// The sky in chapter eight of Second Best Day Ever (Finn, 2026-12-25: "instead of the wrench you should pop back out to computer cutscene and slide back
// over to the terminal and type in the fix"). The wrench doesn't reach it. So he puts the controller down, slides from the game over to the terminal, and
// types three lines, while the game goes on in a window beside them and comes to rest a line at a time. Then in through that window, to a night in July.
import * as THREE from 'three';
import { MADE, PLAYERS } from './cast.js';
import { controller, holdController } from './props.js';
import { smooth, wrench } from './ch8kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), { murph } = MADE, { kenlord9000: ken, hedge } = PLAYERS;
// What is written there, what he makes of it, and what the game says to that. The clock on his wall says the last one too.
const FIX = [['day  = ', '40 seconds', '24 hours', 'kenlord9000: its thursday. still'], ['year = ', '4 minutes', '12 months', 'Murph: That was my birthday.'], ['now  = ', 'whenever', '2:24 am', 'kenlord9000: stop. there. no']];
// The square at an hour of a month. Which ones go by, how long each, before the first line and after each of them.
const SEEN = { summer: [4.5, 13], fall: [7.6, 13], winter: [10.3, 13], spring: [1.6, 13], dusk: [10.3, 20.2], late: [7.6, 19.4], night: [4.5, 2.4] };
const PLAY = [[['summer', 'dusk', 'spring', 'late', 'winter', 'fall'], 0.24], [['spring', 'summer', 'fall', 'winter'], 0.55], [['summer'], 9], [['night'], 9]];

export function* mendSky(K, p) {
  const { D } = K, { S, sound } = D, up = D.off(p, 60), left = D.off(p, 4.6, 3.1), right = D.off(p, 5.2, -2.7), far = D.off(p, 6.6, 1.6), to = D.off(p, 1.6); to.y += 1; up.y += 40;
  const A = K.round([[ken, left.x, left.z], [hedge, far.x, far.z], [murph, right.x, right.z]], to), him = K.him(p.x, p.z, p.face), w = S.add(wrench()), h = V(0, 0, 0), sky = [up.x, up.y, up.z]; let high = 0;
  for (const F of [...A, him]) F.see(sky);
  him.tick = () => { him.want.hands = [[-0.24 + 0.1 * high, 0.82 + 1.12 * high, 0.2 + 0.12 * high], null]; him.hand(0, h); w.position.copy(h); w.quaternion.setFromEuler(new THREE.Euler(0, him.want.face + 1.2 - 1.2 * high, -1.2 + 2.6 * high, 'YXZ')); };
  // Days, and the year with them. He holds the wrench up to it.
  let hour = K.hour, month = K.month, going = true; K.wrong = 1; D.sun(K.up); D.clock(hour); D.host.month(month);
  S.par((function* () { while (going) { const dt = yield; if (!going) return; hour = (hour + 5 * dt) % 24; month = (month + 0.6 * dt) % 12; K.hour = hour; D.clock(hour); D.host.month(month); } })());
  S.dark = 1; S.wide(true); S.par(S.shot(K.see(p, [-3.4, -1.5, 1.35], [6, 0.4, 3.4], 58), K.see(p, [-4.2, -1.5, 1.2], [6, 0.4, 4.4], 58), 9)); yield* S.fade(0, 0.7); yield* S.wait(0.8);
  for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / 0.9); high = smooth(q); } yield* S.wait(0.9); yield* S.line('Murph: It doesn’t reach.'); him.see(null); for (let q = 0; q < 1;) { q = Math.min(1, q + (yield) / 0.7); high = 1 - smooth(q); } yield* S.wait(0.3);
  yield* S.press('Put the controller down'); S.dark = 1; S.wide(false); going = false; him.see(sky);
  // What it looks like from here, for the window on his screen.
  const eye = K.see(p, [-3.6, 0.7, 1.5], [12, 0, 6], 60), pics = {};
  for (const [name, [m, t]] of Object.entries(SEEN)) { if (name === 'night') K.settled(t); else { D.host.month(m); D.clock(t); } yield* S.wait(0.12); pics[name] = yield* D.picture(...eye); }

  yield* D.home(function* (H) {
    const { S: Q, sound: snd } = H, { l } = H.deskThings(), arm = Q.arm({ s: 1 }), cast = Q.arm({ s: -1, cast: true }), pad = Q.add(controller()), T = H.top; let down = 0, on = 0, slid = 0, typing = '', blink = 0, t = 0, i = 0, words = 'hedge: is it always like this', hands = true, trackpad = 0, ended = false;
    const cover = (x, img, X, Y, W, G) => { const iw = img.width || 1, ih = img.height || 1, k = Math.max(W / iw, G / ih), sw = W / k, sh = G / k; x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, X, Y, W, G); };
    // The game, all of the screen or a window of it, with what somebody has just typed along the bottom.
    const game = (x, X, Y, W, G, size) => { const [list, each] = PLAY[on], img = pics[list[i % list.length]]; if (t > each) { t = 0; i++; } cover(x, img, X, Y, W, G); if (!words) return; x.font = `600 ${size}px system-ui, sans-serif`; x.textAlign = 'center'; const wd = x.measureText(words).width + size * 1.4; x.fillStyle = '#0009'; x.fillRect(X + (W - wd) / 2, Y + G - size * 2.3, wd, size * 1.7); x.fillStyle = '#fff'; x.fillText(words, X + W / 2, Y + G - size * 1.1); x.textAlign = 'left'; };
    const draw = () => {
      const { ctx: x, texture } = l.screen, off = Math.round(-1024 * smooth(slid)); x.save(); x.fillStyle = '#1b1d22'; x.fillRect(0, 0, 1024, 672);
      if (slid < 1) game(x, off, 0, 1024, 672, 32);
      if (slid > 0) {
        x.translate(1024 + off, 0); x.fillStyle = '#1b1d22'; x.fillRect(0, 0, 1024, 672); x.fillStyle = '#2a2d34'; x.fillRect(0, 0, 1024, 44); ['#e0655a', '#e3b23c', '#6aa84f'].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.arc(30 + k * 30, 22, 8, 0, 7); x.fill(); });
        x.font = '26px ui-monospace, Menlo, Consolas, monospace'; x.fillStyle = '#9aa0aa'; x.fillText('sky.js', 130, 31); x.fillStyle = '#6b717c'; x.fillText(on > 2 ? '// it works by itself' : '// loose', 48, 92);
        x.font = '42px ui-monospace, Menlo, Consolas, monospace'; const one = x.measureText('m').width;
        FIX.forEach(([key, was, is], n) => { const y = 154 + n * 62, X = 48 + one * key.length; if (n === on) { x.fillStyle = '#262a33'; x.fillRect(28, y - 44, 968, 58); } x.fillStyle = '#9ab4d8'; x.fillText(key, 48, y); x.fillStyle = n < on ? '#8fce8a' : '#fff'; const say = n < on ? is : n === on ? typing : ''; x.fillText(say, X, y); if (n >= on && !say) { x.fillStyle = '#e0655a'; x.fillText(was, X, y); } if (n === on && blink % 1 < 0.6) { x.fillStyle = '#fff'; x.fillRect(X + one * say.length + 3, y - 34, 4, 42); } if (n < on) { x.fillStyle = '#8fce8a'; x.fillText('ok', 48 + one * 34, y); } });
        x.fillStyle = '#000'; x.fillRect(300, 322, 520, 332); game(x, 304, 326, 512, 324, 24);
      }
      x.restore(); texture.needsUpdate = true;
    };
    Q.par((function* () { for (;;) { const dt = yield; t += dt; blink += dt; draw();
      if (hands) { const y = T + 0.16 - 0.3 * smooth(down); pad.position.set(-0.93, y, -1.3); pad.rotation.set(0.6, 0, 0.05); if (down < 1) holdController(pad, arm, cast); else { hands = pad.visible = false; } } else H.castRest(cast); } })());
    draw(); Q.dark = 1; const IN = [[-0.93, 0.868, -1.735], [-0.93, 0.862, -1.79], 44], OUT = [[-0.93, 1.2, -0.98], [-0.93, 0.86, -1.6], 44]; Q.par(Q.fade(0, 0.5)); yield* Q.shot(IN, OUT, 2.2); yield* Q.wait(0.5);
    for (; down < 1;) down = Math.min(1, down + (yield) / 0.8); snd.thunk(); yield* Q.wait(0.1);
    // Over to the terminal: a finger on the trackpad, and the one goes off as the other comes on.
    const touch = dx => { const f = V(-0.93 + dx, T + 0.03, -1.5); arm.point(f, V(f.x - 0.12, T + 0.07, f.z + 0.28)); }; touch(0.035); yield* Q.press('Slide over to the terminal'); snd.tone({ type: 'sine', freq: 320, to: 210, len: 0.25, vol: 0.05, noise: 0.4 });
    for (; slid < 1;) { slid = Math.min(1, slid + (yield) / 0.55); touch(0.035 - 0.07 * smooth(slid)); } yield* Q.shot(OUT, H.TYPE, 1.3); yield* Q.wait(0.3);
    // A line at a time, and the game with it.
    const fake = { root: l.root, keys: l.keys, screen: { draw: o => { typing = o.typing ?? ''; } } };
    for (const [n, [, , is, said]] of FIX.entries()) {
      if (n) yield* Q.wait(0.9); yield* H.typeLine(fake, arm, is, {}, false); yield* Q.wait(0.35); on = n + 1; typing = ''; i = 0; t = 0; words = said; snd.clack(0.7, 0.5); snd.tone({ type: 'sine', freq: 523 * [1, 1.26, 1.5][n], len: 0.35, vol: 0.06, wet: 0.4 });
      if (n === 2) { snd.tone({ type: 'sine', freq: 130, to: 65, len: 0.4, vol: 0.12 }); } yield* Q.wait(1.3);
    }
    arm.set(V(-1.24, T + 0.035, -1.45), V(-1.24, T + 0.05, -1.15), 0.3, 1); yield* Q.wait(0.7); words = '';
    yield* Q.shot(H.TYPE, [[-0.905, 0.795, -1.7], [-0.905, 0.79, -1.79], 38], 1.7); Q.dark = 1;
  }, { night: true, windows: 0x7be08a, friend: { note: 'where is\nthe good\nmug' } });

  // It has stopped, and it's a summer night. They look at it for a while.
  K.mend('sky'); K.settled(2.4); K.hour = 2.4; K.month = 4.5; D.show('none'); S.dark = 1; S.wide(true); sound.song('owl', -0.4, 30); S.par(S.fade(0, 0.8));
  yield* S.shot(K.see(p, [-3.6, -1.3, 1.35], [8, 0.6, 3.2], 58), K.see(p, [-4.6, -1.3, 1.7], [8, 0.6, 5], 58), 5.5);
  yield* K.line('hedge: it was kind of nice'); yield* S.line('Murph: You have to pick one.'); yield* S.wait(0.8);
  yield* S.fade(1, 0.7);
}
