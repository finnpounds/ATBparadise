// Filming friends on the kendama, drawn and run (Finn, 2026-12-22: "npc's filming eachother playing kendama, and filming is a small
// chill minigame with video camera options. consider cameras and lenses and focus"). The rules are in filming.js.
//
//   film.world(dt, riders, you, busy)   at a hangout near you two riders film each other: one plays, one holds the camera, and they swap
//   film.dress(r, want, me)             what a rider in it does with their body, laid over what main.js had for them; draws what they hold
//   film.begin(r, id, L)                you film r: frame(dt, aim) walks, aims, zooms, focuses and records
//   film.roll(r) / rollYou(...)         they film you while you play (activities.js, kendamaFrame)
//   film.play(clip)                     a clip watched: drawn again from what was kept of it
//   film.render()                       the picture through the lens, in place of the frame's own; false when nothing is being filmed
//
// The lens: the world is drawn once into a picture of the camera's own size (480 lines for tape, so fewer dots than the screen), with its
// depth, and one more pass bends it (fisheye), blurs each dot by how far it is from what is in focus, and gives it the tape's or film's look.
import * as THREE from 'three';
import * as KD from './kendama.js';
import { HAND, kenModel, kenPose, kenEvent, poseKen, hangString } from './kenMesh.js';
import { VIDEO, viewOf, smear, ringOf, ringAt, NEAR, autofocus, hands, createPlayer, createClip, shoot, lengthOf, mark, clipAt, verdict, dice } from './filming.js';
import { bakeFlat } from './partMesh.js';
import * as world from './world.js';
import * as US from './units.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const pick = list => list[Math.floor(Math.random() * list.length)];
const TAMAS = [0xc23a3a, 0x2f6fb0, 0xe0a526, 0x3f8f5a, 0xe5e1d6, 0x7a4fa3];
const SAYS = {
  first: ['Okay, going for {t}.', '{t}. Here we go.', 'Watch this. {t}.', 'I have been working on {t}.'],
  again: ['Again.', 'One more.', 'Hang on, hang on.', 'This one.', 'Okay. Breathe.'],
  close: ['Ohh, so close!', 'No way! That was in!', 'It was on there!', 'Ha! Robbed.'],
  bail: ['Nope.', 'Ha, not even near.', 'We do not keep that one.', 'Knees. I forgot my knees.'],
  yes: ['Yes! Did you get that?', "That's the one!", 'Oh my god. Tell me you got that.', 'There it is!'],
  off: ['Wait, were you rolling?', 'You were not rolling, were you.', 'Tell me that red light was on.'],
  camera: ['Got it!', "Ha! That's the clip.", 'I got all of it.', 'Oh, that looked so good in here.'],
  swap: ['My turn. Here, take the camera.', 'Okay, you film, I want a go.', 'Swap? Mind the lens.'],
  ask: ['Yo, film this one for us?', 'You any good with a camera? Come film this.', 'We need somebody on the camera. Yo!'],
  you: ['Rolling!', "Okay, I'm on you. Go.", 'Speed. Whenever you like.'],
  youGot: ['Got that one!', 'Yes! On tape.', 'Oh, clean. Keep going.', 'That was so smooth in here.'],
};

// ---- The cameras as held: the lens ahead (+z), sat on the hands' middle ----
function camModel(id) {
  const g = new THREE.Group(), C = VIDEO[id], fish = C.lenses[0].fish;
  const put = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  const box = (w, h, d, c, x, y, z) => put(new THREE.BoxGeometry(w, h, d), c, x, y, z), tube = (r, r2, d, c, x, y, z) => put(new THREE.CylinderGeometry(r2, r, d, 14).rotateX(Math.PI / 2), c, x, y, z);
  if (C.body === 'film') {                         // Super 8: a slab with a pistol grip
    box(0.05, 0.11, 0.16, 0x2b2b2d, 0, 0.02, 0); box(0.052, 0.03, 0.12, 0xb9b9b4, 0, 0.055, 0.01); box(0.035, 0.11, 0.04, 0x1a1a1b, 0, -0.085, -0.01);
    tube(0.027, 0.03, 0.09, 0x19191a, 0, 0.015, 0.12); tube(0.012, 0.012, 0.05, 0x111111, 0, 0.06, -0.1);
  } else if (C.body === 'slr') {
    box(0.135, 0.085, 0.045, 0x202022, 0, 0, 0); box(0.05, 0.028, 0.045, 0x202022, 0, 0.055, 0); box(0.035, 0.085, 0.03, 0x161617, -0.05, 0, 0.03);
    tube(0.034, 0.036, 0.075, 0x151516, 0, 0, 0.055); tube(0.037, 0.037, 0.008, 0xc2482f, 0, 0, 0.085); box(0.02, 0.02, 0.07, 0x3a3a3c, 0, 0.085, 0.01);
  } else {
    const long = C.body === 'vx' ? 0.3 : 0.2, grey = C.body === 'vx' ? 0x4a4d52 : 0x34363a;
    box(0.085, 0.095, long, grey, 0, 0, 0); box(0.09, 0.03, long * 0.7, 0x6f7378, 0, 0.035, 0);
    box(0.012, 0.075, 0.1, 0x18191a, -0.05, 0, -0.01); box(0.012, 0.06, 0.08, 0x8f1d1d, 0.049, 0.005, -0.04);
    tube(0.035, 0.037, 0.06, 0x17181a, 0, 0, long / 2 + 0.03); tube(0.018, 0.022, 0.1, 0x17181a, 0.01, 0.055, -long / 2 - 0.02);
    if (C.body === 'vx') { box(0.02, 0.02, 0.2, 0x2d2f32, 0, 0.115, 0.02); for (const z of [-0.07, 0.11]) box(0.018, 0.07, 0.018, 0x2d2f32, 0, 0.08, z); }
    if (fish) tube(0.045, 0.062, 0.05, 0x0f1011, 0, 0, long / 2 + 0.08);
  }
  const eye = new THREE.Mesh(new THREE.SphereGeometry(fish ? 0.055 : 0.026, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.45), new THREE.MeshPhongMaterial({ color: 0x1b2440, shininess: 120, specular: 0xb9c8ff }));
  eye.position.z = C.body === 'vx' ? 0.255 : C.body === 'slr' ? 0.092 : C.body === 'film' ? 0.165 : 0.16;
  bakeFlat(g);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), new THREE.MeshBasicMaterial({ color: 0xff2a1a }));     // the red light
  lamp.position.set(-0.03, C.body === 'slr' ? 0.05 : 0.04, C.body === 'slr' ? 0.024 : C.body === 'vx' ? 0.152 : C.body === 'film' ? 0.082 : 0.102);
  g.add(eye, lamp);
  return g;
}
// How each is held: the hands (right, left) and the camera, metres from the feet (178 cm); the VX by its top handle, down low.
const HOLD = {
  cam: { hands: [[-0.09, 1.5, 0.3], [0.08, 1.45, 0.34]], at: [0, 1.555, 0.34], squat: 0 },
  film: { hands: [[-0.01, 1.4, 0.3], [0.08, 1.5, 0.4]], at: [0, 1.52, 0.33], squat: 0 },
  slr: { hands: [[-0.08, 1.47, 0.3], [0.05, 1.45, 0.38]], at: [0, 1.53, 0.31], squat: 0 },
  vx: { hands: [[-0.06, 1.12, 0.42], [0.12, 1.0, 0.46]], at: [-0.06, 1.0, 0.46], squat: 0.12 },
};

// ---- The lens ----
const LOOKS = { hi8: 0, super8: 1, vx: 2, digital: 3 }, LINES = { hi8: 480, super8: 600, vx: 540, digital: 1080 };
const LENS = {
  vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    varying vec2 vP;
    uniform sampler2D tCol, tDepth;
    uniform vec2 px, ends;            // a dot of the picture (in uv); the camera's near and far
    uniform float shape, wide, fish, tanHalf, blur, at, t, lines;   // width over height; the screen's; half the fisheye's view; the drawn view's; smear of what is 1/d apart; metres in focus
    uniform int look;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float far(vec2 uv) { return ends.x * ends.y / (ends.y - (ends.y - ends.x) * texture2D(tDepth, uv).r); }
    float soft(float d) { return 0.5 * blur * abs(1.0 / at - 1.0 / max(d, 0.2)); }      // radius, in frame heights
    vec3 seen(vec2 uv) {
      vec3 mid = texture2D(tCol, uv).rgb;
      float most = min(0.045, 0.5 * blur * max(1.0 / at, abs(1.0 / at - 1.4)));
      if (most < 1.2 * px.y) return mid;
      float d0 = far(uv), c0 = min(most, soft(d0)), n = 1.0, a = hash(gl_FragCoord.xy) * 6.2831;
      vec3 sum = mid;
      for (int i = 1; i < 44; i++) {
        float r = most * sqrt(float(i) / 44.0); a += 2.39996;
        vec2 s = uv + r * vec2(cos(a) / shape, sin(a));
        float d = far(s), c = min(most, soft(d));
        if (d > d0) c = min(c, 2.0 * c0);                                 // what is behind does not spill over what is sharp in front
        float w = smoothstep(r - px.y, r + px.y, c);
        sum += mix(sum / n, texture2D(tCol, s).rgb, w); n += 1.0;
      }
      return sum / n;
    }
    void main() {
      vec2 p = vP; p.x *= wide; p /= min(1.0, wide / shape);
      if (abs(p.x) > shape || abs(p.y) > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
      float shade = 1.0, frame = floor(t * (look == 1 ? 18.0 : 30.0));
      if (look == 1) {                                                    // film: the gate's round corners, and it weaves a little in it
        vec2 c = max(abs(p) - vec2(shape - 0.12, 0.88), 0.0);
        shade *= 1.0 - smoothstep(0.1, 0.125, length(c));
        p += 0.004 * vec2(hash(vec2(frame, 1.0)) - 0.5, hash(vec2(frame, 2.0)) - 0.5);
      }
      if (look == 0 && p.y < -0.965) p.x += 0.12 * hash(vec2(floor(p.y * 240.0), frame)) ;       // tape: the torn lines along the bottom
      vec2 q = p;
      if (fish > 0.0) {
        float r = length(p), a = min(r * fish, 1.5);
        q = r > 0.0 ? p / r * tan(a) / tanHalf : p;
        shade *= 1.0 - smoothstep(1.17, 1.3, r);
        shade *= step(abs(q.x), shape) * step(abs(q.y), 1.0);
      }
      vec2 uv = vec2(q.x / shape, q.y) * 0.5 + 0.5;
      vec3 c = seen(uv);
      float l = dot(c, vec3(0.299, 0.587, 0.114)), g = hash(floor((p + 2.0) * lines * 0.5) + frame * 7.31) - 0.5;
      if (look == 0) {                                                    // Hi8: the colour runs wider than the light, thin blacks, noise
        vec3 w = 0.4 * c + 0.3 * texture2D(tCol, uv + vec2(0.007, 0.0)).rgb + 0.3 * texture2D(tCol, uv - vec2(0.004, 0.0)).rgb;
        c = l + (w - dot(w, vec3(0.299, 0.587, 0.114))) * 0.9;
        c = 0.045 + 0.93 * c * vec3(1.0, 1.0, 1.03) + g * 0.06;
        c *= 0.97 + 0.03 * sin(p.y * lines * 3.1416 * 0.5);
      } else if (look == 1) {                                             // Super 8: warm, deep, grainy, brighter in the middle, flickering
        c = mix(vec3(l), c, 1.12); c = c * c * (1.6 - 0.6 * c) * 0.55 + c * 0.5;
        c *= vec3(1.1, 1.0, 0.82); c += vec3(0.035, 0.018, 0.0);
        float g2 = hash(floor((p + 2.0) * lines * 0.3) + frame * 3.7) - 0.5;
        c += g2 * 0.13 * (1.1 - l);
        c *= (1.0 - 0.28 * dot(p, p) / (1.0 + shape * shape) * 1.6) * (0.97 + 0.06 * hash(vec2(frame, 5.0)));
        if (hash(vec2(frame, 9.0)) > 0.86) c += 0.35 * smoothstep(0.0025, 0.0, abs(p.x - shape * (2.0 * hash(vec2(frame, 4.0)) - 1.0)));
      } else if (look == 2) {                                             // MiniDV: hard edges, strong colour
        vec3 r = texture2D(tCol, uv + px * 1.5).rgb + texture2D(tCol, uv - px * 1.5).rgb;
        c += 0.35 * (c - 0.5 * r) * step(blur, 0.2);
        c = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, 1.22) * vec3(0.99, 1.0, 1.03);
        c = (c - 0.5) * 1.08 + 0.5 + g * 0.025;
      } else c = (mix(vec3(l), c, 1.05) - 0.5) * 1.05 + 0.505 + g * 0.012;
      gl_FragColor = vec4(clamp(c, 0.0, 1.0) * shade, 1.0);
    }`,
};

const CSS = `
#film { position: fixed; inset: 0; margin: auto; z-index: 4; pointer-events: none; display: none; color: #fff; font: 600 15px ui-monospace, Menlo, Consolas, monospace; text-shadow: 0 1px 2px #000; container-type: size; }
#film > * { position: absolute; white-space: nowrap; }
#film .tl { left: 4%; top: 5%; } #film .tr { right: 4%; top: 11%; text-align: right; opacity: .85; }
#film .rec { color: #ff4a3a; } #film .bl { left: 4%; bottom: 5%; } #film .date { right: 5%; bottom: 5%; font-size: 5cqh; letter-spacing: .04em; color: #ffd9a0; }
#film .say { left: 0; right: 0; bottom: 28%; text-align: center; font: 600 19px system-ui, sans-serif; white-space: normal; padding: 0 12%; }
#film .ring { left: 25%; bottom: 5%; width: 33%; height: 20px; }
#film .ring i { position: absolute; left: 0; right: 0; top: 12px; height: 2px; background: rgba(255,255,255,.55); }
#film .ring b { position: absolute; top: 5px; width: 3px; height: 15px; margin-left: -1px; background: #fff; box-shadow: 0 0 3px #000; }
#film .ring u { position: absolute; top: 9px; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #facc15; }
#film .ring.sharp b { background: #4ade80; }
#film .mark { left: 50%; top: 50%; width: 9%; aspect-ratio: 1.4; transform: translate(-50%, -50%); opacity: .5; background: linear-gradient(#fff,#fff) 0 0/22% 1px, linear-gradient(#fff,#fff) 0 0/1px 30%, linear-gradient(#fff,#fff) 100% 0/22% 1px, linear-gradient(#fff,#fff) 100% 0/1px 30%, linear-gradient(#fff,#fff) 0 100%/22% 1px, linear-gradient(#fff,#fff) 0 100%/1px 30%, linear-gradient(#fff,#fff) 100% 100%/22% 1px, linear-gradient(#fff,#fff) 100% 100%/1px 30%; background-repeat: no-repeat; }
body.filming :is(#goal, #offpanel, #info, #minimap, #dare, #trailsign, #prompt) { display: none !important; }
body.touching #film .bl, body.touching #film .date, body.touching #film .ring { bottom: auto; top: 15%; } body.touching #film .say { bottom: 8%; }
`;

// ground(x, z); you: { me, pose: activities.js's meDo }; walk(aim, yaw, dt): a slow step; ended(clip, played): recording or watching is over.
export function createFilmGame({ scene, camera, renderer, sound, talked, toast, touching, near, mouse, ground, you, walk, ended, when = () => '' }) {
  let F = null, Y = null, Pl = null, acts = [], step = 0, stamp = 0, look = 0;
  const models = [], cams = new Map(), rested = new Map();                     // a hub's id -> when they may be at it again
  const clock = () => performance.now() / 1000;

  // ---- What they hold ----
  function model(a) {
    if (a.M) return a.M;
    const m = models.find(q => !q.of) ?? models[models.push(kenModel(TAMAS[models.length % TAMAS.length])) - 1];
    if (!m.g.parent) scene.add(m.g);
    m.of = a; a.S = kenPose();
    return (a.M = m);
  }
  function camMesh(id) {
    const list = cams.get(id) ?? cams.set(id, []).get(id);
    let m = list.find(q => q.seen !== stamp);
    if (!m) { m = { g: camModel(id) }; list.push(m); scene.add(m.g); }
    m.seen = stamp; m.g.visible = true;
    return m.g;
  }
  // Put away whatever nobody was drawn holding this frame.
  function tidy() { for (const m of models) m.g.visible = m.seen === stamp; for (const l of cams.values()) for (const m of l) m.g.visible = m.seen === stamp; }

  // ---- Two of them at it ----
  const actOf = r => (F?.act.player === r && F.act) || acts.find(a => a.player === r || a.filmer === r) || null;
  const here = r => r.at && !r.at.roll && !r.at.leaving && r.at.off >= 1;
  const there = r => !!r.at.hub === false || Math.hypot(r.at.walk[0] - r.at.stand[0], r.at.walk[1] - r.at.stand[1]) < 0.4;
  // A clear, fairly level place d metres from (x, z), as near to the way `face` as can be, away from the others.
  function clearBy(x, z, face, d, folk = []) {
    for (const off of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 3]) {
      const a = face + off, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d, y = ground(px, pz);
      if (Math.abs(y - ground(x, z)) > 0.6 || world.walkBlocked(px, pz, y) || world.walkBlocked((x + px) / 2, (z + pz) / 2, y) || folk.some(([fx, fz]) => Math.hypot(fx - px, fz - pz) < 0.9)) continue;
      return [px, pz];
    }
    return null;
  }
  const moveTo = (r, at) => { r.at.home ??= [r.at.stand, r.at.face]; r.at.stand = at; };
  const goHome = r => { if (r?.at?.home) { [r.at.stand, r.at.face] = r.at.home; r.at.home = null; } };
  function endAct(a) { acts = acts.filter(q => q !== a); if (a.M) { a.M.of = null; a.M = null; } goHome(a.player); goHome(a.filmer); }
  function world_(dt, riders, at, busy) {
    step = dt; stamp++;
    const now = clock();
    for (const a of [...acts]) {
      if (a === Pl?.act) continue;                  // on tape: it runs till the tape does
      const both = [a.player, a.filmer].filter(Boolean), far = Math.hypot(a.player.x - at.x, a.player.z - at.z);
      if (far > 45 || both.some(r => !here(r) || (r.at.dance))) { if (a.hub) rested.set(a.hub, now + 60); endAct(a); continue; }
      a.t += dt; a.held = both.some(busy);
      if (a.filmer && !a.asked && !a.held && a.t > 3 && Math.hypot(a.player.at.walk[0] - at.x, a.player.at.walk[1] - at.z) < 7) { a.asked = true; say(a.filmer, pick(SAYS.ask), a); }
      if (a.filmer && !a.held) for (const r of both) if (r.at.stay != null) r.at.stay = Math.max(r.at.stay, 20);           // nobody walks out of the shot
      if (a.t > 240 && a.P.k.phase === 'rest') { rested.set(a.hub, now + 120); endAct(a); }
    }
    if ((look -= dt) <= 0) {
      look = 1.5;
      if (acts.length < 2 && !F && !Pl) {
        const by = new Map();
        for (const r of riders) {
          if (actOf(r) || !here(r) || busy(r) || r.at.dance || Math.hypot(r.at.walk[0] - at.x, r.at.walk[1] - at.z) > 28) continue;
          if (r.at.venue === 'kendama' && !r.at.joined) acts.push(newAct(r, null));                                   // on their own at the bench by the water
          else if (r.at.hub && there(r)) by.set(r.at.hub, [...(by.get(r.at.hub) ?? []), r]);
        }
        for (const [hub, folk] of by) {
          if (folk.length < 2 || acts.some(a => a.hub === hub) || now < (rested.get(hub) ?? 0)) continue;
          rested.set(hub, now + 45);
          if (Math.random() > 0.65) continue;
          pair(folk, hub);
          break;
        }
      }
    }
  }
  const seedOf = r => (r.i ?? 0) * 7919 + Math.floor(Math.random() * 1e6);
  const skillOf = r => 0.25 + 0.65 * dice((r.i ?? 0) + 11)();
  const newAct = (player, filmer, o = {}) => ({ player, filmer, t: 0, lands: 0, P: createPlayer({ seed: seedOf(player), skill: skillOf(player), ...o }), S: kenPose(), M: null, K: null, face: player.at.facing, cam: ['hi8', 'super8', 'vx1000'][(filmer?.i ?? 0) % 3] });
  function pair(folk, hub) {
    const [p, f] = [...folk].sort(() => Math.random() - 0.5), others = folk.filter(r => r !== f).map(r => r.at.walk);
    const spot = clearBy(...p.at.walk, p.at.facing + Math.PI, 2.2, others);        // the fire is behind the one who plays
    if (!spot) return null;
    const a = { ...newAct(p, f), hub };
    a.face = Math.atan2(spot[0] - p.at.walk[0], spot[1] - p.at.walk[1]);
    moveTo(p, p.at.stand); moveTo(f, spot); p.at.face = a.face; f.at.face = a.face + Math.PI;
    acts.push(a);
    return a;
  }
  // They swap what they hold; where they stand stays.
  function swap(a) {
    say(a.filmer, pick(SAYS.swap), a);
    [a.player, a.filmer] = [a.filmer, a.player];
    a.face += Math.PI; a.lands = 0; a.t0 = a.t;
    a.P = createPlayer({ seed: seedOf(a.player), skill: skillOf(a.player) }); a.S = kenPose(); a.wait = 1.6;
  }
  let hushed = 0;
  function say(r, text, a) {
    if (!r || !text) return;
    const mine = F?.act === a || Pl;
    if (mine) { line = text; lineT = Math.max(1.6, text.length * 0.07); talked(r.name, `“${text}”`); return; }
    if (Math.hypot(r.at?.walk[0] - eyeAt.x, r.at?.walk[1] - eyeAt.z) > 9 || clock() < hushed) return;
    hushed = clock() + 7;
    toast(`${r.name}: “${text}”`, 3.5); talked(r.name, `“${text}”`);
  }
  let line = '', lineT = 0;
  const eyeAt = camera.position;
  const vol = p => Math.max(0, Math.min(1, 1.3 / Math.max(1, p.distanceTo(eyeAt)) - 0.1));
  function hear(m, v = 1) { if (v > 0.03) m.s === 'tock' ? sound.tock(v) : m.s === 'clack' && sound.clack(m.pitch, v); }
  const PITCH = { big: 0.85, small: 1.25, base: 1, lighthouse: 0.9, lunar: 1.1, inward: 1.1, stilt: 1.2, instilt: 1.2, bird: 1.2, lbird: 1.3, handle: 1.05 };
  // A rules event as it sounds: { s, pitch } or null.
  function noise(e, k) {
    if (e.type === 'land') { const s = KD.STATES[k.state].spot ?? KD.STATES[k.state].pose; return s === 'spike' || s === 'airplane' ? { s: 'tock' } : { s: 'clack', pitch: PITCH[s] ?? 1 }; }
    return e.type === 'tap' ? { s: 'clack', pitch: 1.4 } : e.type === 'swap' ? { s: 'tock' } : e.type === 'miss' ? { s: 'clack', pitch: 0.6 } : null;
  }

  // The player's go on by a frame, and what they and whoever films make of it.
  function play(a, dt) {
    if (a.wait > 0) { a.wait -= dt; return; }
    const mine = F?.act === a, p = a.player, f = a.filmer;
    a.P.ready = mine ? a.P.ready && F.go : !a.held;
    for (const e of a.P.step(dt)) {
      kenEvent(e, a.P.k, a.S);
      const n = noise(e, a.P.k);
      if (n) { hear(n, a.K ? vol(a.K.H) : 0); if (F?.act === a && F.rec) mark(F.clip, n); }
      if (e.type === 'try') say(p, e.n === 1 ? pick(SAYS.first).replace('{t}', e.name) : Math.random() < 0.6 ? pick(SAYS.again) : '', a);
      else if (e.type === 'bail') {
        p.gest = e.close ? 'laugh' : Math.random() < 0.5 ? 'shrug' : 'laugh';
        if (f && Math.random() < 0.7) f.gest = 'laugh';
        say(p, e.close ? pick(SAYS.close) : Math.random() < 0.6 ? pick(SAYS.bail) : '', a);
        if (F?.act === a && F.rec) mark(F.clip, { gest: p.gest });
      } else if (e.type === 'landed') {
        a.lands++; p.gest = 'cheer';
        if (F?.act === a) landed(e);
        else {
          if (f) f.gest = 'cheer';
          say(f && Math.random() < 0.5 ? f : p, pick(f ? (Math.random() < 0.5 ? SAYS.camera : SAYS.yes) : ['Ha. Nobody saw that.', 'There it is.']), a);
        }
      }
    }
    if (f && !a.held && a.lands >= 2 && a.P.resting > 0 && a.P.k.phase === 'rest' && a.t - (a.t0 ?? 0) > 25) swap(a);
  }

  // ---- Their bodies (main.js drawRiders, every frame they are drawn whole) ----
  const local = (p, want, face, k) => { const x = p.x - want.x, z = p.z - want.z, c = Math.cos(face), s = Math.sin(face); return [(x * c - z * s) / k, (p.y - want.y) / k, (x * s + z * c) / k]; };
  function holdCam(id, want, face, k, at) {
    const H = HOLD[VIDEO[id].body], g = camMesh(id), c = Math.cos(face), s = Math.sin(face), [x, y, z] = H.at.map(v => v * k), low = H.squat * 0.25;
    g.position.set(want.x + x * c + z * s, want.y + y - low, want.z - x * s + z * c);
    if (at) g.lookAt(at); else g.rotation.set(0, face, 0);
    Object.assign(want, { hands: H.hands, squat: H.squat, sesh: null, lift: 0 });
    return g;
  }
  function dress(r, want, me) {
    const a = actOf(r), k = me.userData.life.k;
    me.visible = true;
    if (Y?.r === r || Pl?.clip.you && Pl.clip.id === r.id) {                    // behind the camera, on you
      if (Pl) { me.visible = false; return want; }
      const p = you.me.position, face = Math.atan2(p.x - want.x, p.z - want.z);
      if (!there(r) || Math.hypot(r.at.walk[0] - r.at.stand[0], r.at.walk[1] - r.at.stand[1]) > 0.35) { want.sesh = null; return want; }
      want.face = face; want.look = [p.x, p.y + 1.4, p.z];
      const g = holdCam(Y.id, want, face, k, Y.aim);
      Y.eye = g.position.clone().addScaledVector(V(0, 0, 0.2).applyQuaternion(g.quaternion), 1);
      return want;
    }
    if (!a || (!Pl && Math.hypot(r.at.walk[0] - r.at.stand?.[0], r.at.walk[1] - r.at.stand?.[1]) > 0.4)) { if (a) want.sesh = null; return want; }
    if (r === a.filmer) {
      const p = a.player.at.walk, y = ground(...p) + 1.35, face = Math.atan2(p[0] - want.x, p[1] - want.z);
      if (a.held) return want;                                                  // you're talking to them
      want.face = face; want.look = a.K ? a.K.tamaAt.toArray() : [p[0], y, p[1]];
      holdCam(a.cam, want, face, k, a.K ? a.K.H : V(p[0], y, p[1]));
      return want;
    }
    // The one who plays.
    const M = model(a), at = V(want.x, want.y, want.z);
    M.seen = stamp;
    let fist;
    if (Pl && !Pl.clip.you && Pl.clip.id === r.id) {          // where they stood as it was shot: they have walked back to their place since
      const c = Pl.now, [x, z] = Pl.clip.spot, S = me.userData.life;
      if (!Pl.body) { Pl.body = S; S.placed = false; S.go = 0; S.gest = null; }
      Object.assign(want, { x, z, y: ground(x, z), off: null, face: c[31], look: [c[7], c[8], c[9]] });
      fist = V(c[14], c[15], c[16]);
    }
    else {
      if (a.player.at.venue === 'kendama' && !F) a.face = r.at.facing;
      const rest = a.P.k.phase === 'rest', on = F?.act === a ? camera.position : null;
      if (on && rest) { const to = Math.atan2(on.x - want.x, on.z - want.z), d = Math.atan2(Math.sin(to - a.face), Math.cos(to - a.face)); a.face += d * Math.min(1, step * 1.5); }
      play(a, step);
      a.K = poseKen(a.P.k, a.S, at, a.face, step, { hand: HAND.map(v => v * k), x: a.P.x });
      M.ken.position.copy(a.K.kenAt); M.ken.quaternion.copy(a.K.kenQ); M.tama.position.copy(a.K.tamaAt); M.tama.quaternion.copy(a.K.tamaQ);
      hangString(M.string, M.rope, a.K.tie, a.K.tamaAt, step, a.S);
      fist = a.K.fist;
      if (!a.held) { want.face = a.face; want.look = a.P.landed && rest && (a.filmer || on) && Math.sin(a.t * 1.3) > -0.3 ? (on ? on.toArray() : [a.filmer.at.walk[0], ground(...a.filmer.at.walk) + 1.5, a.filmer.at.walk[1]]) : a.K.tamaAt.toArray(); }
    }
    want.hands = [local(fist, want, want.face, k), null];
    want.sesh = null; want.lift = 0;
    return want;
  }

  // ---- You behind the camera ----
  const el = document.createElement('div'), css = document.createElement('style');
  css.textContent = CSS; document.head.append(css);
  el.id = 'film';
  el.innerHTML = '<div class="mark"></div><div class="tl"></div><div class="tr"></div><div class="bl"></div><div class="ring"><i></i><u></u><b></b></div><div class="date"></div><div class="say"></div>';
  document.body.append(el);
  const [markEl, tl, tr, bl, ringEl, dateEl, sayEl] = el.children, [, themEl, dotEl] = ringEl.children;
  const text = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  function lensOf(id, i) {
    const C = VIDEO[id], L = C.lenses[i % C.lenses.length];
    return { id, C, L, i: i % C.lenses.length, mm: L.mm.length > 1 ? Math.min(L.mm[1], Math.max(L.mm[0], C.h * 1.6)) : L.mm[0] };
  }
  const nowIn = () => F ?? Pl ?? null;
  function open() {
    if (!T) lens();
    document.body.classList.add('filming');
    el.style.display = 'block'; near(0.1); line = ''; lineT = 0;
  }
  function begin(r, id = 'hi8', i = 0, from = null) {
    const was = actOf(r);
    if (was) endAct(was);
    if (r.at) { r.at.left = Math.max(r.at.left, 600); if (r.at.stay != null) r.at.stay = Math.max(r.at.stay, 600); }
    const [x, z] = r.at.walk, p = you.me.position;
    if (r.at.hub) { moveTo(r, [x, z]); }
    const act = { ...newAct(r, null, { wait: true }), cam: null };
    act.P.again(); act.P.ready = false;
    act.face = Math.atan2(p.x - x, p.z - z);
    F = { r, act, ...lensOf(id, i), yaw: act.face + Math.PI, pitch: Math.atan2(ground(x, z) - ground(p.x, p.z) - 0.28, Math.hypot(p.x - x, p.z - z)), tall: 1.5, focus: { at: Math.hypot(p.x - x, p.z - z) }, auto: VIDEO[id].af != null, rec: false, go: false, t: 0, moving: 0, dist: 2, clip: null, after: -1, was: true, wasB: true, wasC: true };
    you.me.visible = false; mouse.take();
    open();
    say(r, from ?? pick(['Tell me when you are rolling.', 'Say when.', 'Okay. Hit the red button.']), act);
  }
  function landed(e) {
    if (F.rec) { F.clip.trick = e.name; F.after = 2.6; say(F.r, pick(SAYS.yes), F.act); mark(F.clip, { gest: 'cheer' }); sound.go?.(); }
    else { say(F.r, pick(SAYS.off), F.act); F.go = false; F.t = 0; F.act.P.again(); F.act.P.ready = true; F.r.gest = 'shrug'; }
  }
  function record() {
    if (F.rec) { cut(); return; }
    F.rec = F.go = true; F.act.P.ready = true; F.after = -1; F.all = F.seen = F.sharp = F.nearest = 0;
    F.clip = createClip({ id: F.r.id, name: F.r.name, cam: F.id, lens: F.i, you: false, spot: [...F.r.at.walk], trick: null, day: when() });
    sound.tick?.();
  }
  function cut() {
    F.rec = false;
    const clip = F.clip;
    F.clip = null;
    if (lengthOf(clip) < 1.5) { F.go = false; return; }
    clip.verdict = verdict({ seen: F.seen, sharp: F.sharp, all: F.all, fish: !!F.L.fish, near: F.nearest / Math.max(F.all, 0.1) });
    stop(); ended(clip, false);
  }
  // Everything put down (the clip being shot is kept only by cut).
  function stop() {
    if (F) { endAct(F.act); F = null; }
    if (Y) { goHome(Y.r); Y = null; }
    if (Pl) { if (Pl.act) endAct(Pl.act); if (Pl.body) Pl.body.placed = false; if (Pl.clip.you) { you.me.position.copy(Pl.was); you.me.rotation.y = Pl.turn; you.pose.hands = null; you.me.visible = Pl.shown; } Pl = null; }
    document.body.classList.remove('filming');
    el.style.display = 'none';
    camera.up.set(0, 1, 0); camera.fov = 58; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  const spot = V(0, 0, 0), ahead = V(0, 0, 0);
  function frame(dt, aim) {
    if (Pl) { watching(dt, aim); return; }
    if (!F) return;
    const r = F.r, K = F.act.K, L = F.L, me = you.me.position;
    if (!r.at || r.at.leaving) { const c = F.clip; stop(); ended(c && lengthOf(c) > 1.5 ? c : null, false); return; }
    F.t += dt;
    // The buttons: record, focus by itself or by hand, the next lens.
    const press = !!(aim.a || aim.r2 || mouse.held());
    if (press && !F.was) { F.was = true; record(); if (!F) return; }
    F.was = press;
    if (aim.b && !F.wasB) { if (F.C.af == null) { line = 'No autofocus on film: turn the ring.'; lineT = 2; } else F.auto = !F.auto; }
    if (aim.style && !F.wasC) {
      if (F.rec) { line = 'Stop the tape to change the lens.'; lineT = 1.6; }
      else if (F.C.lenses.length > 1) Object.assign(F, lensOf(F.id, F.i + 1));
      else { line = 'It only has the one lens.'; lineT = 1.6; }
    }
    F.wasB = !!aim.b; F.wasC = !!aim.style;
    if (L.mm.length > 1) F.mm = Math.max(L.mm[0], Math.min(L.mm[1], F.mm * Math.exp(-(aim.tilt || 0) * 1.2 * dt)));
    F.L = F.C.lenses[F.i];
    if (aim.side) { F.auto = false; F.focus.at = ringAt(ringOf(F.focus.at) + aim.side * dt * 0.32); F.focus.v = 0; }
    F.tall = Math.max(0.45, Math.min(1.9, F.tall + ((aim.dpy || 0) + (aim.cam?.[2] || 0)) * dt * 0.8));
    // Aim: slower the longer the lens.
    const fov = viewOf(F.C, F.L, F.mm), slow = Math.min(1, fov / 50), bend = v => Math.abs(v) < 0.1 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.1) / 0.9) ** 1.6, [mx, my] = mouse.move();
    F.yaw -= (bend(aim.rx || 0) * 2.2 + (aim.cam?.[0] || 0) * 1.4) * slow * dt + mx * 0.0022 * slow;
    F.pitch = Math.max(-1.1, Math.min(1.1, F.pitch + (-bend(aim.ry || 0) * 1.6 + (aim.cam?.[1] || 0) * 1.1) * slow * dt - my * 0.0019 * slow));
    // A slow step, never through them.
    const x0 = me.x, z0 = me.z;
    walk({ ...aim, tilt: 0, run: false, jump: false }, F.yaw, dt);
    const [px, pz] = r.at.walk, dx = me.x - px, dz = me.z - pz, d = Math.hypot(dx, dz) || 1, keep = d < 0.75 ? 0.75 : d > 14 ? 14 : d;
    if (keep !== d) { me.x = px + dx / d * keep; me.z = pz + dz / d * keep; me.y = ground(me.x, me.z); }
    F.moving += (Math.min(1, Math.hypot(me.x - x0, me.z - z0) / Math.max(dt, 1e-3) / 1.2) - F.moving) * Math.min(1, dt * 5);
    you.me.visible = false;
    const [wy, wp, wr] = hands(F.C, F.t, F.moving), yaw = F.yaw + wy, pitch = F.pitch + wp;
    if (!F.y || Math.abs(F.y - me.y) > 1) F.y = me.y;
    F.y += (me.y - F.y) * Math.min(1, dt * 8);
    camera.position.set(me.x + Math.sin(yaw) * 0.1, F.y + F.tall, me.z + Math.cos(yaw) * 0.1);
    ahead.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.up.set(0, 1, 0); camera.lookAt(spot.copy(camera.position).add(ahead)); camera.rotateZ(wr);
    view(F.C, fov);
    // What is in the middle, for the autofocus: them, if they are about there, else the land behind.
    const mid = spot.set(px, ground(px, pz) + 1.35, pz).sub(camera.position), off = mid.angleTo(ahead);
    F.dist = K ? K.H.distanceTo(camera.position) : mid.length();
    let to = 25;
    if (off < Math.max(0.12, 0.3 / F.dist, fov * 0.0045)) to = F.dist;
    else for (let s = 1; s < 25; s *= 1.25) if (camera.position.y + ahead.y * s < world.height(camera.position.x + ahead.x * s, camera.position.z + ahead.z * s)) { to = s; break; }
    if (F.auto) autofocus(F.focus, F.C, to, dt);
    if (K && F.rec) {
      camera.updateMatrixWorld();
      const s = K.tamaAt.clone().project(camera), seen = s.z < 1 && Math.abs(s.x) < 0.95 && Math.abs(s.y) < 0.95;
      F.all += dt; F.nearest += F.dist * dt;
      if (seen) F.seen += dt;
      if (smear(F.C, F.L, F.mm, F.focus.at, F.dist) < 0.01) F.sharp += dt;
      shoot(F.clip, dt, { ken: { p: K.kenAt, q: K.kenQ }, tama: { p: K.tamaAt, q: K.tamaQ }, fist: K.fist, tie: K.tie, cam: { p: camera.position, q: camera.quaternion }, more: [fov, F.focus.at, F.dist, F.mm, F.act.face] });
      if (F.after > 0 && (F.after -= dt) <= 0) { cut(); return; }
    }
    if (!F.rec && !F.go && F.t > 18) F.go = F.act.P.ready = true;                 // tired of waiting for you
    overlay(dt);
  }
  const view = (C, fov) => { camera.fov = fov; camera.aspect = C.shape; camera.updateProjectionMatrix(); };
  function overlay(dt) {
    const N = nowIn(), C = N.C, W = innerWidth, H = innerHeight, fit = Math.min(1, W / H / C.shape);
    el.style.width = `${Math.round(H * C.shape * fit)}px`; el.style.height = `${Math.round(H * fit)}px`;
    const s = Pl ? Pl.t : F.rec ? lengthOf(F.clip) : 0, time = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    text(tl, Pl ? `▶ PLAY ${time}` : F.rec ? `● REC ${time}` : 'STBY'); tl.classList.toggle('rec', !!F?.rec);
    markEl.style.display = ringEl.style.display = bl.style.display = tr.style.display = Pl ? 'none' : '';
    if (F) {
      const u = ringOf(F.focus.at), them = ringOf(F.dist);
      text(tr, `${C.name}\n${F.L.name}`.replace('\n', ' · '));
      text(bl, `${F.L.fish ? 'FISHEYE' : `${F.mm < 10 ? F.mm.toFixed(1) : Math.round(F.mm)} mm`}  ${F.auto ? 'AF' : 'MF'} ${F.focus.at > 25 ? '∞' : US.feet(F.focus.at, 1)}`);
      dotEl.style.left = `${u * 100}%`; themEl.style.left = `${them * 100}%`;
      ringEl.classList.toggle('sharp', smear(F.C, F.L, F.mm, F.focus.at, F.dist) < 0.01);
    }
    text(dateEl, C.date ? (Pl ? Pl.clip.day : when()) : '');
    lineT -= dt;
    text(sayEl, lineT > 0 ? line : '');
  }

  // ---- Them behind it, on you ----
  function roll(r, id = 'hi8', at = you.me.position, facing = you.me.rotation.y) {
    const was = actOf(r); if (was) endAct(was);
    const C = VIDEO[id], L = C.lenses[0], d = L.fish ? 1.15 : 2.6, there = clearBy(at.x, at.z, facing + 0.3, d) ?? [at.x + Math.sin(facing) * d, at.z + Math.cos(facing) * d];
    if (r.at.stay != null) r.at.stay = Math.max(r.at.stay, 900);
    r.at.left = Math.max(r.at.left, 900);
    moveTo(r, there); r.at.face = null;
    if (!r.at.hub) r.at.face = Math.atan2(at.x - there[0], at.z - there[1]);
    const face = Math.atan2(there[0] - at.x, there[1] - at.z) - 0.22;
    Y = { r, id, C, L, mm: L.mm[0], t: 0, aim: V(at.x, at.y + 1.3, at.z), eye: null, focus: { at: d }, q: null, said: 0, best: -1,
      clip: createClip({ id: r.id, name: r.name, cam: id, lens: 0, you: true, spot: [at.x, at.z], face, trick: null, day: when() }) };
    return { x: at.x, z: at.z, facing: face };
  }
  const op = new THREE.PerspectiveCamera();
  // Every frame of your own game: K from poseKen, and its events.
  function rollYou(K, dt, k, events) {
    if (!Y) return;
    if (!Y.eye) return;                               // still walking over
    if (!Y.t) toast(`${Y.r.name}: “${pick(SAYS.you)}”`, 3);
    Y.t += dt; Y.said -= dt;
    // They follow a little behind, keep you about half as tall as the frame, and creep in as it goes on.
    const D = Y.eye.distanceTo(K.H), to = K.H.clone().lerp(K.tamaAt, K.flying ? 0.45 : 0.2).add(V(0, 0.06, 0));
    Y.aim.lerp(to, 1 - Math.exp(-(Y.C.shake > 0.8 ? 3.2 : 5) * dt));
    const [wy, wp, wr] = hands(Y.C, Y.t, 0.12), tall = 1.15 - 0.25 * Math.min(1, Y.t / 25);
    if (Y.L.mm.length > 1) Y.mm += (Math.max(Y.L.mm[0], Math.min(Y.L.mm[1], Y.C.h * D / tall)) - Y.mm) * Math.min(1, dt * 0.8);
    op.position.copy(Y.eye); op.lookAt(Y.aim); op.rotateY(wy); op.rotateX(wp); op.rotateZ(wr);
    if (Y.C.af == null) Y.focus.at += (D - Y.focus.at) * Math.min(1, dt * 1.2); else autofocus(Y.focus, Y.C, D, dt);
    for (const e of events) {
      const n = noise(e, k);
      if (n) mark(Y.clip, n);
      if (e.type === 'line' || e.called) {
        Y.clip.trick = e.name; Y.best = lengthOf(Y.clip); Y.r.gest = 'cheer';
        if (Y.said <= 0) { Y.said = 6; toast(`${Y.r.name}: “${pick(SAYS.youGot)}”`, 3); talked(Y.r.name, `“${SAYS.youGot[0]}”`); }
      } else if (e.type === 'miss' && Math.random() < 0.4) Y.r.gest = 'laugh';
    }
    const was = Y.clip.at.length;
    shoot(Y.clip, dt, { ken: { p: K.kenAt, q: K.kenQ }, tama: { p: K.tamaAt, q: K.tamaQ }, fist: K.fist, tie: K.tie, cam: { p: op.position, q: op.quaternion }, more: [viewOf(Y.C, Y.L, Y.mm), Y.focus.at, D, Y.mm] });
    if (was && Y.clip.at.length === was && Y.clip.owed === 0 && Y.best > 0) Y.best = Math.max(0, Y.best);
  }
  // You put the ken away: what they have, from a little before the best of it. Null if there is nothing to see.
  function wrap() {
    if (!Y) return null;
    const c = Y.clip, end = lengthOf(c), last = c.marks.filter(m => m.s).at(-1)?.t ?? end, from = Math.max(0, (Y.best > 0 && c.trick ? Y.best - 9 : last - 9));
    c.from = Math.min(from, Math.max(0, end - 3)); c.to = Math.min(end, Math.max(c.from + 3, (Y.best > 0 && c.trick ? Y.best : last) + 2.2));
    goHome(Y.r); Y = null;
    return end > 2 ? c : null;
  }

  // ---- Watching one ----
  function play_(clip, r) {
    const C = VIDEO[clip.cam], L = C.lenses[clip.lens], p = you.me.position;
    Pl = { clip, r, C, L, t: clip.from ?? 0, end: clip.to ?? lengthOf(clip), held: 0, now: null, focus: { at: 2 }, mm: 0, was: p.clone(), turn: you.me.rotation.y, shown: you.me.visible, act: null, skip: true };
    Pl.now = clipAt(clip, Pl.t); Pl.mark = clip.marks.findIndex(m => m.t >= Pl.t); if (Pl.mark < 0) Pl.mark = clip.marks.length;
    if (clip.you) {
      p.set(clip.spot[0], ground(...clip.spot), clip.spot[1]); you.me.rotation.y = clip.face; you.me.visible = true;
      Pl.act = { S: kenPose(), M: null }; model(Pl.act);
    } else {
      const was = actOf(r); if (was) endAct(was);
      you.me.visible = false;
      Pl.act = { ...newAct(r, null), hub: null }; acts.push(Pl.act);
      model(Pl.act);
    }
    open();
  }
  function watching(dt, aim) {
    const c = Pl.clip, press = !!(aim.a || aim.r2 || aim.b || mouse.held());
    mouse.move();
    if (press && !Pl.skip) { done(); return; }
    Pl.skip = press;
    if (Pl.t < Pl.end) Pl.t = Math.min(Pl.end, Pl.t + dt); else if ((Pl.held += dt) > 0.9) { done(); return; }
    for (; Pl.mark < c.marks.length && c.marks[Pl.mark].t <= Pl.t; Pl.mark++) { const m = c.marks[Pl.mark]; if (m.gest) { if (!c.you) Pl.r.gest = m.gest; } else hear(m, 0.8); }
    const a = Pl.now = clipAt(c, Pl.t), M = Pl.act.M;
    camera.position.set(a[20], a[21], a[22]); camera.quaternion.set(a[23], a[24], a[25], a[26]);
    view(Pl.C, a[27]); Pl.focus.at = a[28]; Pl.dist = a[29]; Pl.mm = a[30];
    M.g.visible = true;
    M.ken.position.fromArray(a, 0); M.ken.quaternion.fromArray(a, 3); M.tama.position.fromArray(a, 7); M.tama.quaternion.fromArray(a, 10);
    hangString(M.string, M.rope, V(a[17], a[18], a[19]), M.tama.position, dt, Pl.act.S);
    if (c.you) { const p = you.me.position; you.me.visible = true; you.pose.hands = [local(V(a[14], a[15], a[16]), p, c.face, 1), null]; }
    overlay(dt);
  }
  function done() { const c = Pl.clip; stop(); ended(c, true); }

  // ---- The picture ----
  let T = null, quad = null, flat = null, shot = -1;
  function lens() {
    quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)),
      new THREE.ShaderMaterial({ ...LENS, depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.fromEntries(['tCol', 'tDepth', 'shape', 'wide', 'fish', 'tanHalf', 'blur', 'at', 't', 'lines', 'look'].map(n => [n, { value: 0 }]).concat([['px', { value: new THREE.Vector2() }], ['ends', { value: new THREE.Vector2() }]])) }));
    quad.frustumCulled = false;
    flat = new THREE.Scene(); flat.add(quad);
    T = new THREE.WebGLRenderTarget(4, 4, { samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    // The world is drawn into it exactly as onto the screen, tone mapping and all, by the same compiled shaders: three does that for a
    // headset's target. Any other target would have every material in sight compiled again as you raise the camera.
    T.isXRRenderTarget = true; T.texture.colorSpace = THREE.SRGBColorSpace; T.texture.generateMipmaps = false;
    T.texture.internalFormat = 'RGBA8';                                         // its samples are kept as RGBA8, and the two have to match to be put together; the lens reads the screen's own colours
  }
  function render() {
    const N = nowIn();
    if (!N || !T) return false;
    const C = N.C, h = Math.min(LINES[C.look], Math.round(innerHeight * renderer.getPixelRatio())), w = Math.round(h * C.shape), t = clock();
    const hold = C.fps && Math.floor(t * C.fps) === shot;                       // film runs at its own speed: between two of its frames the last one is shown
    if (T.width !== w || T.height !== h) T.setSize(w, h);
    if (!hold) {
      shot = Math.floor(t * (C.fps ?? 1e3));
      renderer.setRenderTarget(T); renderer.render(scene, camera); renderer.setRenderTarget(null);
    }
    const u = quad.material.uniforms, L = N.L;
    u.tCol.value = T.texture; u.tDepth.value = T.depthTexture; u.px.value.set(1 / w, 1 / h); u.ends.value.set(camera.near, camera.far);
    u.shape.value = C.shape; u.wide.value = innerWidth / innerHeight; u.fish.value = L.fish ? L.fish * Math.PI / 180 : 0; u.tanHalf.value = Math.tan(camera.fov * Math.PI / 360);
    u.blur.value = N.mm * N.mm / (L.f * C.h * 1000); u.at.value = Math.max(NEAR, N.focus.at); u.t.value = t % 1000; u.lines.value = h; u.look.value = LOOKS[C.look];
    renderer.render(flat, camera);
    return true;
  }

  return {
    hearKen(e, k) { const n = noise(e, k); if (n) hear(n, 0.8); },   // somebody showing you a trick (school.js)
    world: world_, dress, tidy, begin, frame, stop, roll, rollYou, wrap, render, pair, play: play_, actOf,
    on: () => !!(F || Pl), watching: () => !!Pl, rolling: () => !!Y, subject: () => F?.r ?? Y?.r ?? null,
    quit: () => { if (Pl) { done(); return; } if (F?.rec && lengthOf(F.clip) >= 1.5) { cut(); return; } stop(); ended(null, false); },
    help(pad) {
      if (Pl) return pad ? '✕ stops it' : touching() ? 'Stop stops it' : 'Space stops it';
      if (!F) return '';
      const zoom = F.L.mm.length > 1, more = F.C.lenses.length > 1;
      return pad ? `✕ or R2 ${F.rec ? 'stops' : 'records'} · right stick aims, left stick walks${zoom ? ' · L1 R1 zoom' : ''} · d-pad ◀ ▶ focus${F.C.af != null ? ' · △ autofocus' : ''}${more ? ' · □ lens' : ''} · d-pad ↑ ↓ higher, lower · ◯ done`
        : touching() ? `Rec ${F.rec ? 'stops' : 'records'} · drag aims, the stick walks${zoom ? ' · Wide and Long zoom' : ''} · Focus turns the ring${F.C.af != null ? ' · Auto autofocus' : ''} · Menu done`
        : `Space or a click ${F.rec ? 'stops' : 'records'} · mouse aims, W A S D walks${zoom ? ' · Q E zoom' : ''} · Z X focus${F.C.af != null ? ' · F autofocus' : ''}${more ? ' · R lens' : ''} · O U higher, lower · Esc done`;
    },
    // For poking at from the browser console, and check runs.
    poking: () => ({ F, Y, Pl, acts, T }),
  };
}
