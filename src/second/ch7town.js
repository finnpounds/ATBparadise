// Chapter seven's town full of people who have gone to dinner: they stop dead wherever they were, and the ones who never stop look after them. A
// meeting is held round one of them, a scarf goes on you, the first rain he never asked for comes down, and somebody hangs lanterns in the wood.
import * as THREE from 'three';
import { statue, wake, stop, put, pin, BONE } from './statues.js';
import { mine, lantern, crook, smooth, JULY } from './ch7kit.js';
import { PLAYERS, MADE, PLAIN } from './cast.js';
import { solid, B, C } from './props.js';
import { note } from './save.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Three more of them, in what everybody is given and with what everybody is called till they type something else.
const guest = (n, more) => ({ name: `Guest ${n}`, kit: PLAIN, look: { ...PLAYERS.guest7.look, beard: 'none', ...more } });
export const GUESTS = [guest(4, { skin: 4, hair: 'short', hairColor: 'black', height: 181 }), guest(9, { skin: 1, hair: 'long', hairColor: 'auburn', height: 169 }), guest(12, { skin: 5, hair: 'buzz', hairColor: 'black', height: 175 })];

export function town(D, { A, G }) {
  const { S, P, off, lerp, sound, clock, ground } = D, beside = f => S.par((function* () { for (;;) f(yield); })());
  const facing = (F, T) => { F.want.face = D.toward(F.want.x, F.want.z, T.want.x, T.want.z); F.see(V(T.want.x, T.want.y + 1.45, T.want.z)); };
  const cloth = () => { for (let i = 0; i < 3; i++) sound.tone({ type: 'triangle', freq: 150 - 20 * i, at: i * 0.13, len: 0.12, vol: 0.035, noise: 1 }); };
  const book = () => solid([[B(0.17, 0.03, 0.24), 0x2f4f6f, 0, 0, 0], [B(0.155, 0.022, 0.23), 0xf4efe2, 0.004, 0.006, 0]]);

  function* statues() {
    const q = A.square, at = (a, l) => off(q, a, l); let hour = 18.1; S.dark = 1; clock(hour); D.host.month(JULY); D.sky('high', { wind: 3 }); D.place(at(-14, 9).x, at(-14, 9).z, q.face); D.show('none');
    const put1 = (who, a, l, turn, pose) => { const p = at(a, l); return statue(D, who, p.x, p.z, q.face + turn, { pose }); }, made = (who, a, l, turn = 0) => { const p = at(a, l); return D.folk(who, p.x, p.z, q.face + turn, { rest: 0 }); };
    const X = PLAYERS, quiet = put1(X.quiet_please, 1.2, -1.2, Math.PI, 'shrug'), hedge = put1(X.hedge, 3.5, 5.2, 2.6, 'sandwich'), time = put1(X.onTime_44, -2.6, 4.2, 3.6, 'watch'), ken = put1(X.kenlord9000, 6.5, -5.5, 1.9, 'stride');
    put1(GUESTS[0], -7.4, 1.6, 2.2, 'wave'); put1(GUESTS[1], 7.5, 1.6, 3.4, 'stretch'); put1(GUESTS[2], 3.2, 9, 4.4, 'crouch');
    const me = statue(D, { ...mine(D), name: null }, at(-2.2, -4.4).x, at(-2.2, -4.4).z, q.face + 2.7, { pose: 'laugh', tag: null });
    // The meeting: a ring of them round somebody halfway through a shrug.
    const ring = [['clerk', 2.75, -0.7], ['pell', 1.5, 0.6], ['otto', 1.1, -2.95], ['dot', 2.6, -2.3]].map(([k, a, l]) => { const F = made(MADE[k], a, l); facing(F, quiet); return F; }), [clerk, pell, otto, dot] = ring;
    const paper = pin(clerk, BONE.handL, solid([[B(0.2, 0.004, 0.27), 0xf6f1e2, 0, 0, 0], ...[0, 1, 2, 3].map(i => [B(0.13, 0.002, 0.008), 0x6b7078, -0.01, 0.003, -0.08 + i * 0.045])]), [0, -0.03, 0.1], [0.6, 0, 0]); clerk.want.hands = [null, [0.1, 1.22, 0.32]]; void paper; otto.want.rest = 2; dot.want.rest = 1;
    const bev = made(MADE.bev, -8, 7, 0.4), can = pin(bev, BONE.handR, solid([[C(0.03, 0.03, 0.75, 7), 0x8a5a33, 0, 0.2, 0], [B(0.3, 0.05, 0.07), 0xd9b25a, 0, -0.2, 0], ...[-0.12, -0.06, 0, 0.06, 0.12].map(x => [B(0.045, 0.16, 0.05), 0xe3c46e, x, -0.29, 0])]), [0, 0, 0.02]); void can;
    // Bev sweeps round them, not under them.
    let bt = 0; const sweep = [at(-3.6, 3.2), at(-2.0, 5.4), at(-3.4, 5.6)]; S.par((function* () { for (let i = 0; ; i = (i + 1) % 3) { yield* bev.walk(sweep[i].x, sweep[i].z, 0.9); bev.want.face = D.toward(bev.want.x, bev.want.z, time.want.x, time.want.z); for (let t = 0; t < 2.6;) { const dt = yield; t += dt; bt += dt; bev.want.hands = [[-0.12 + 0.14 * Math.sin(bt * 5), 0.98, 0.34], [0.02 + 0.1 * Math.sin(bt * 5), 1.2, 0.3]]; if (Math.sin(bt * 5) > 0.98) sound.tone({ type: 'triangle', freq: 900, len: 0.06, vol: 0.005, noise: 1 }); } bev.want.hands = null; } })());
    S.wide(true); S.par(S.fade(0, 1.4)); yield* S.shot([at(-10.5, 6.5).setY(q.y ?? at(0, 0).y + 3.1), at(3, -0.8).setY(at(0, 0).y + 0.9), 40], [at(-9, 4.2).setY(at(0, 0).y + 2.6), at(3, -0.8).setY(at(0, 0).y + 1), 40], 7.5);
    S.look(off(q, -2.3, 0.1, 1.7), off(q, 1.6, -1.2, 1.25), 44); clerk.want.look = [quiet.want.x, quiet.want.y + 1.1, quiet.want.z]; yield* S.wait(0.8); clerk.see(paper.getWorldPosition(V(0, 0, 0)));
    // What everybody in town has noticed by now, and nobody can account for.
    yield* S.line('Item three. The ones with their names over their heads.', 3); otto.see(quiet.at().setY(quiet.want.y + 2)); yield* S.wait(0.3); yield* S.line('Sometimes they just stop.', 2.1); pell.do('nod'); yield* S.wait(0.4); yield* S.line('What’s the deal with that?', 2); yield* S.wait(1.5); dot.see(clerk.at().setY(clerk.want.y + 1.5)); yield* S.wait(0.7);
    yield* S.line('Item four. The bunting.', 2.4);
    for (const F of ring) facing(F, quiet); yield* S.wait(1.6); const c = off(q, -0.6, -1.1, 1.5); S.look(c, quiet.at().setY(quiet.want.y + 1.5), 42); yield* S.wait(2.2);
    S.look(off(q, -2.3, 0.1, 1.7), off(q, 1.6, -1.2, 1.25), 44); yield* S.line('She doesn’t mind either way.', 2.3); pell.do('nod'); yield* S.wait(0.25); otto.do('nod'); dot.do('nod'); yield* S.wait(0.7); yield* S.line('Carried.', 1.5); yield* S.wait(0.5);
    // It has happened to you too.
    const m = me.at(), near = (a, l, up) => { const s = Math.sin(me.want.face), k = Math.cos(me.want.face); return V(m.x + s * a + k * l, m.y + up, m.z + k * a - s * l); };
    const w = near(0.42, -0.62, 0), murph = D.folk(MADE.murph, w.x, w.z, D.toward(w.x, w.z, m.x, m.z), { rest: 0 }), i0 = near(0.3, 1.0, 0), ida = D.folk(MADE.ida, i0.x, i0.z, D.toward(i0.x, i0.z, m.x, m.z), { rest: 0 });
    pin(ida, BONE.handL, book(), [0, -0.03, 0.09], [0.5, 0, 0]); ida.want.hands = [[-0.02, 1.12, 0.34], [0.1, 1.08, 0.3]]; ida.see(V(m.x, m.y + 1.4, m.z)); murph.see(V(m.x, m.y + 1.4, m.z)); murph.want.hands = [[-0.1, 1.36, 0.42], [0.12, 1.36, 0.42]];
    const wool = put(me, 'scarf'); me.fresh = true; let mt = 0; beside(dt => { if (murph.done) return; mt += dt; murph.want.hands = [[-0.1 - 0.05 * Math.sin(mt * 2.1), 1.36 + 0.05 * Math.cos(mt * 2.1), 0.42], [0.12 + 0.05 * Math.sin(mt * 1.8), 1.34 + 0.05 * Math.sin(mt * 2.1), 0.42]]; });
    const e0 = near(3.5, 0.25, 1.6), e1 = near(3.0, 0.22, 1.6), a0 = near(0.05, 0.1, 1.36), y0 = near(4.4, 1.5, 1.7), y1 = near(3.7, 0.9, 1.65); const eye = F => V(F.want.x, F.want.y + 1.5, F.want.z), his = V(m.x, m.y + 1.4, m.z);
    const come = S.par(S.shot([y0, a0, 42], [y1, a0, 42], 8)); yield* S.wait(1.3); yield* S.line('This one’s just standing here.', 2.4); yield* S.wait(0.3); murph.see(eye(ida)); yield* S.line('I did something with him yesterday.', 2.5); ida.see(eye(murph)); yield* S.wait(0.9); ida.see(his); murph.see(his); yield* S.line('He was talking and everything.', 2.3); yield* S.join(come); yield* S.wait(0.5);
    const go = S.par(S.shot([e0, a0, 42], [e1, a0, 42], 9)); cloth(); yield* S.wait(1.4); yield* S.line('They stand still for nine hours.', 2.6); yield* S.wait(0.7); cloth();
    murph.see(eye(ida)); yield* S.line('And you’re telling me I’m the one who isn’t real?', 3.2); ida.see(null); ida.want.look = [i0.x + (m.x - i0.x) * 0.3, i0.y + 1.0, i0.z + (m.z - i0.z) * 0.3]; yield* S.wait(0.9); ida.see(his); yield* S.line('Lift his chin.', 1.8); yield* S.join(go);
    murph.see(V(m.x, m.y + 1.5, m.z)); yield* S.wait(0.6);
    // Where he has been: at dinner. The very same view, on the laptop, with him stock still in it. The controller picked up is what wakes him.
    yield* S.fade(1, 0.35); S.wide(false); const seen = yield* D.picture(e1, a0, 42);
    yield* D.home(function* (H) {
      const Q = H.S, { l } = H.deskThings(), arm = Q.arm({ s: 1 }), plaster = Q.arm({ s: -1, cast: true }); let rest = 1; l.screen.draw({ picture: seen }); Q.par((function* () { while (rest) { yield; H.castRest(plaster); } })()); arm.hide(); Q.dark = 1;
      const a = Q.par(Q.shot([[-0.5, 1.34, -0.72], [-0.93, 0.9, -1.75], 44], [[-0.93, 1.14, -1.06], [-0.93, 0.88, -1.8], 42], 3.4)); yield* Q.fade(0, 0.5); yield* Q.join(a); yield* Q.wait(0.8); rest = 0; yield* H.pickUp(l, arm, plaster, { picture: seen });
    }, { night: true, windows: 0xf0a050, friend: { shoes: 'in', lamp: 1, note: 'dinner!!\n(it was\ngood)' } });
    S.wide(true); S.look(e1, a0, 42); yield* S.fade(0, 0.4); yield* S.wait(0.5);
    wake(me); me.want.rest = 0; me.want.look = [near(0.25, 0, 1.15).x, m.y + 1.0, near(0.25, 0, 1.15).z]; murph.done = true; murph.want.hands = [[-0.1, 1.36, 0.42], [0.12, 1.36, 0.42]]; yield* S.wait(1.5); me.see(V(murph.want.x, murph.want.y + 1.72, murph.want.z)); yield* S.wait(1.1); murph.want.hands = null; yield* S.wait(0.4); yield* S.line('Morning.', 1.8); yield* S.wait(1.1);
    yield* S.fade(1, 0.5); S.wide(false); me.g.visible = false; wool.off();
    // You keep it on.
    const st = D.state; if (st.kit) { st.kit = { ...st.kit, carry: 'scarf' }; if (Array.isArray(st.closet) && !st.closet.includes('scarf')) st.closet.push('scarf'); }
    for (const F of ring) { F.see(null); F.want.hands = null; } paper.off(); D.place(m.x, m.z, q.face);

    // ---- Out there: the first rain he never asked for ----
    const three = [{ F: hedge, p: A.bench, what: 'coat', o: { color: 0x7a5a3a }, words: 'hang a coat on hedge' }, { F: time, p: { x: off(A.station, 5, 5).x, z: off(A.station, 5, 5).z, face: A.station.face }, what: 'umbrella', o: {}, words: 'tie an umbrella to onTime_44' }, { F: ken, p: A.course, what: 'coat', o: { color: 0x35506b }, words: 'hang a coat on kenlord9000' }];
    // They aren't where they were: they have been about, since, and stopped somewhere else.
    three.forEach((t, i) => { t.F.g.removeFromParent(); t.F.step = () => {}; t.F = statue(D, [X.hedge, X.onTime_44, X.kenlord9000][i], t.p.x, t.p.z, (t.p.face ?? 0) + [0, 0.6, 0][i], { pose: ['sandwich', 'watch', 'stride'][i] }); });
    yield* D.free(function* () {
      let goal = hour; beside(dt => { if (hour < goal) { hour = Math.min(goal, hour + dt * 0.035); clock(hour); } });
      const line = off(q, -3, 2.4), pile = S.add(solid([[B(0.62, 0.1, 0.42), 0x7a5a3a, 0, 0.5, 0], [B(0.58, 0.09, 0.4), 0x35506b, 0.02, 0.59, 0.01], [C(0.03, 0.03, 0.8, 7), 0xb8453a, 0.05, 0.67, 0.12, 0, 0, Math.PI / 2], [B(0.75, 0.45, 0.45), 0x8a6a48, 0, 0.225, 0]])); pile.position.copy(ground(line.x, line.z, 0)); pile.rotation.y = q.face;
      const h = off(q, -3.4, 1.4); ida.want.x = h.x; ida.want.z = h.z; ida.want.hands = [null, [0.1, 1.08, 0.3]]; beside(() => { const y = D.me(); if (!ida.off) { ida.want.face = D.toward(ida.want.x, ida.want.z, y.x, y.z); ida.see([y.x, y.y + 1.5, y.z]); } });
      // The rest of the meeting is still about, and each has something to say about it, once, if you come by.
      for (const [F, words] of [[otto, ['You do it too, you know.', 'You stopped halfway through a word.']], [pell, ['I told one of them my whole life, once.', 'She was very good about it.']], [dot, ['Does it hurt?']], [clerk, ['We’ve written to whoever is in charge.']]])
        S.par((function* () { for (let t = 0; t < 0.5;) { const dt = yield, y = D.me(); t = Math.hypot(F.want.x - y.x, F.want.z - y.z) < 3.4 && !S.el.say.textContent ? t + dt : 0; } const y = D.me(); F.see([y.x, y.y + 1.5, y.z]); F.want.face = D.toward(F.want.x, F.want.z, y.x, y.z); for (const w of words) yield* S.line(w, 2.3); F.see(null); })());
      yield* S.wait(7); D.sky('rain', { ease: true }); sound.tone({ type: 'sine', freq: 70, len: 1.6, vol: 0.05, noise: 0.8 }); yield* S.wait(5);
      G.main('See what Ida wants', ida.want); yield* D.taken(() => ida.want, 'talk to Ida', 5); G.main(null); yield* S.line('It’s raining.', 1.8); yield* S.wait(0.5); yield* S.line('Did you do that?', 1.9); yield* S.wait(1.3); yield* S.line('Three of them are still out in it.', 2.6); cloth(); pile.visible = false;
      let n = 0; const say = () => G.main('Keep the rain off them', three.filter(t => !t.done).sort((a, b) => Math.hypot(a.p.x - D.me().x, a.p.z - D.me().z) - Math.hypot(b.p.x - D.me().x, b.p.z - D.me().z))[0]?.p, `${n} of 3`);
      for (const t of three) t.un = D.offer(t.p, t.words, () => { if (t.done) return; t.done = true; t.un(); n++; goal += 0.42; cloth(); const g = put(t.F, t.what, t.o); t.F.fresh = true; t.F.step(0.01); void g; if (n < 3) say(); }, 5);
      say(); let near = 0; while (n < 3) { near += yield; if (near > 2) { near = 0; say(); } }
      G.main(null); yield* S.wait(3); D.sky('clear', { ease: true, wind: 2 }); goal = 20.2; yield* S.wait(2);
      G.main('Somebody is in Lantern Wood', A.lanterns); yield* D.reach(A.lanterns, 15);
    }, { hour, month: JULY });

  }

  // ---- Lantern Wood ----
  function* lanterns() {
    G.main(null);
    const p = A.lanterns, L = (a, l) => off(p, a, l); S.dark = 1; D.host.month(JULY); clock(20.75); D.sky('clear', { wind: 1 }); const here = L(-3.2, 1.2); D.place(here.x, here.z, p.face); D.show('stand', { x: here.x, z: here.z, face: p.face });
    const row = [[1, 2.6], [3.4, -2.8], [6.4, 2.4], [9.8, -2.2], [13, 2.9], [16.5, -2.6], [20, 2.3], [24, -2.0]].map(([a, l], i) => { const o = L(a, l), post = S.add(crook()), t = lantern(); post.position.copy(ground(o.x, o.z, 0)); post.rotation.y = p.face + (l > 0 ? Math.PI : 0); t.root.position.set(0.34, 1.54, 0); post.add(t.root); t.lit(i === 1 ? 0 : 1); return { a, l, o, t, post }; }), last = row[1]; last.t.root.visible = false;
    const f = L(4.6, -0.6), lost = statue(D, GUESTS[1], f.x, f.z, p.face + 2.4, { pose: 'crouch' }); void lost;
    const mu = L(2.55, -2.15), man = D.folk(MADE.murph, mu.x, mu.z, D.toward(mu.x, mu.z, last.o.x, last.o.z), { rest: 0 }), tin = lantern(), hang = new THREE.Group(), swing = new THREE.Group(); tin.root.position.y = -0.39; swing.add(tin.root); hang.add(swing); pin(man, BONE.handR, hang, [0, -0.03, 0]); tin.lit(1); man.want.hands = [[-0.04, 1.86, 0.5], [0.2, 1.2, 0.34]];
    // A lantern hangs straight down, whatever the hand does.
    const Q = new THREE.Quaternion(), up = new THREE.Euler(); beside(() => { hang.getWorldQuaternion(Q).invert(); swing.quaternion.copy(Q).multiply(new THREE.Quaternion().setFromEuler(up.set(0, man.want.face, 0))); });
    const warm = new THREE.PointLight(0xffc888, 3.2, 12, 1.5); S.add(warm).position.copy(L(3.4, -1.6)).y += 1.7; const warm2 = new THREE.PointLight(0xffc888, 4.5, 18, 1.5); S.add(warm2).position.copy(L(9, 1)).y += 1.9;
    S.wide(true); S.par(S.fade(0, 1.2)); yield* S.shot([L(-3.0, 3.0).setY(ground(here.x, here.z, 1.9).y), L(5, -0.9).setY(ground(f.x, f.z, 1.1).y), 48], [L(-2.0, 2.6).setY(ground(here.x, here.z, 1.8).y), L(5, -0.9).setY(ground(f.x, f.z, 1.2).y), 42], 4.6);
    // He hears you. He does what anybody would.
    man.see(V(here.x, here.y + 1.5, here.z)); yield* S.wait(0.5); stop(man); const mh = man.at(); S.look(L(0.4, 0.5).setY(mh.y + 1.7), mh.clone().setY(mh.y + 1.66), 38); yield* S.wait(3.4); wake(man); yield* S.wait(0.3); yield* S.line('I was passing.', 2); yield* S.wait(0.9); man.see(lost.at().setY(lost.want.y + 0.7)); yield* S.wait(1.5);
    man.see(V(here.x, here.y + 1.5, here.z)); man.want.face = D.toward(mu.x, mu.z, here.x, here.z); man.want.hands = [[-0.14, 1.32, 0.5], null]; yield* S.press('Hang the last one'); man.want.hands = [[-0.1, 1.2, 0.3], null]; hang.visible = false; man.want.hands = null; last.t.root.visible = true; last.t.lit(1); sound.tone({ type: 'triangle', freq: 1240, len: 0.5, vol: 0.03 }); sound.tone({ type: 'triangle', freq: 820, at: 0.05, len: 0.3, vol: 0.02 });
    let sw = 1; beside(dt => { sw *= Math.exp(-dt * 0.7); last.t.root.rotation.z = 0.28 * sw * Math.sin(S.time ? S.time * 5 : (last.k = (last.k ?? 0) + dt * 5)); });
    man.want.face = p.face; man.see(L(12, 0).setY(ground(f.x, f.z, 1.2).y)); yield* S.shot([L(1.0, 0.9).setY(mh.y + 1.6), last.o.clone().setY(last.o.y + 1.65), 40], [L(-3.8, 2.2).setY(mh.y + 1.9), L(7, 0).setY(mh.y + 1.2), 44], 4.6); yield* S.wait(0.4); yield* S.line('So they aren’t scared.', 2.4); yield* S.wait(1.8);
    man.see(V(here.x, here.y + 1.5, here.z)); yield* S.line('Don’t tell them it was me.', 2.3); const end = S.par(S.shot([L(-3.8, 2.2).setY(mh.y + 1.9), L(7, 0).setY(mh.y + 1.2), 44], [L(-3.0, 3.6).setY(mh.y + 2.3), L(9, 0).setY(mh.y + 1.1), 46], 6)); yield* S.wait(1); yield* man.walk(L(9, 0.2).x, L(9, 0.2).z, 1.1); yield* S.join(end); yield* S.fade(1, 1.5); S.wide(false); note('lanterns', 'Murph hangs them'); D.sky();
  }
  return [{ id: 'statues', run: statues }, { id: 'lanterns', run: lanterns }];
}
