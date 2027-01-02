// The work: which probes are down, who guards them, what each is worth, when the next one comes, a few packs that roam about between them, and what the three nations have to say.
// Finn, 2026-12-30: "fewer enemies, but have them like clustered around the probes ... so you can take them out and then have them spawn in mini waves from the areas that need fixing".
import { SITES, TOWNS, terrain, slopeAt, floorAt, dice, taint, nearer, KEEPERS, START } from './planet.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const FIRST = ['ford', 'canyon', 'mouth', 'tarn'];
// What kind comes down where, to begin with; an old save says only where. After that it is whichever kind has not been seen for longest.
const AT = { ford: 'harvester', canyon: 'stack', mouth: 'balloon', tarn: 'vault', wood: 'walker', springs: 'brood', delta: 'stack', shelf: 'vault' }, MAKE = ['walker', 'brood', 'vault', 'balloon', 'stack', 'harvester'];
const UP = { drone: 6, kite: 40, mender: 6, serpent: 20, sower: 24, bobber: 9 };   // how far off the ground the ones that fly keep
const HAPPY = [['Hask, for Ossel', 'Our river is clear! We have thanked Vant for their silence by filing it as an act of silence.'], ['Dabb, for Vant', 'Marvellous shooting. Ossel says it was their probe, so technically you have broken something of theirs. Well done.'], ['Clerk Nine, for the Quorum', 'The Quorum notes the probe is gone. The motion to notice the probe will be heard in spring.'], ['Hask, for Ossel', 'Payment approved in only nine signatures. That is a record. There is a small ceremony. You are not invited, it is only nine chairs.'], ['Dabb, for Vant', 'The water is blue again! We are naming the bend after you, as soon as we agree whose bend it is.'], ['Clerk Nine, for the Quorum', 'Your form was filled in with the wrong pen. We have paid you anyway and are all quite shaken.']];
const NEW = [['Pim, on the radio', 'Another one just came down at SITE. I would tell the embassies, but they are in a meeting about the last one.'], ['Pim, on the radio', 'Probe at SITE! Ossel says it landed in Vant. Vant says it landed in Ossel. It landed in the river.'], ['Pim, on the radio', 'New one down, SITE. Same job, same form, bigger number on it.'], ['Pim, on the radio', 'SITE is going black. The Quorum has opened a window to look at it. That is their whole response.']];
export function createJobs({ mobs, blight, fx, sound, tell, pay }) {
  const sites = SITES.map(s => ({ s, probe: null })), state = { done: 0, next: -1, level: 1 }, last = [...MAKE], told = new Set(); let say = 0, news = 0;
  const pick = () => last.find(m => !sites.some(q => q.probe?.make === m)) ?? last[0];
  const live = () => sites.filter(q => q.probe), bounty = r => Math.round((220 + 90 * (r.level - 1)) * (r.boss ? 2.5 : 1) / 10) * 10;
  function put(q, level, more = {}) { const make = more.make ?? pick(); last.push(...last.splice(last.indexOf(make), 1)); q.probe = mobs.land(q.s, level, { ...more, make }); q.probe.pay = bounty(q.probe); if (more.quiet) blight.spread(q.s); return q.probe; }
  // ---- The guards ---- three knots of them stood round each probe, there before you are and not looking your way. Gone, they are gone, and then the probe makes a mini wave now and then, for as long as it stands: never a second while the first is about.
  const GUARD = [['mite', 'mite', 'mite', 'popper', 'strider'], ['warden', 'mite', 'mite', 'drone'], ['drone', 'popper', 'mite', 'mite'], ['kite', 'kite'], ['brute']], LATER = [['tumbler', 'mite', 'mite', 'mender', 'strider'], ['parasol', 'strider', 'mite', 'mite', 'mite'], ['auditor', 'auger', 'mite', 'mite'], ['auger', 'auger', 'tumbler', 'mite'], ['auditor', 'warden', 'mender', 'mite', 'mite'], ['tumbler', 'tumbler', 'popper', 'popper']], WAVE = ['mite', 'mite', 'drone', 'mite', 'popper', 'mite', 'strider', 'mite', 'drone', 'popper', 'mite', 'warden', 'tumbler', 'mite', 'auger', 'mite', 'mender', 'mite', 'auditor', 'mite', 'parasol', 'strider', 'mite'];
  // And those of the other kinds of probe: three knots, one in the air from the second grade on, something big from the third. wave: what it throws out later.
  const OWN = {
    stack: { sets: [['hound', 'hound', 'hound', 'mite'], ['sprinkler', 'hound', 'mite', 'mite'], ['angler', 'strider', 'mite', 'mite', 'popper'], ['kite', 'sower'], ['paver']], wave: ['hound', 'mite', 'mite', 'strider', 'hound', 'mite', 'sprinkler', 'popper', 'mite', 'hound', 'angler', 'mite', 'mite'] },
    balloon: { sets: [['serpent', 'mite', 'mite'], ['blinker', 'drone', 'drone', 'popper'], ['sower', 'bobber', 'bobber', 'strider'], ['kite', 'kite'], ['brute']], wave: ['drone', 'mite', 'bobber', 'mite', 'drone', 'popper', 'mite', 'blinker', 'bobber', 'mite', 'drone', 'mite', 'strider'] },
    vault: { sets: [['twin', 'twin', 'mite', 'mite', 'mite'], ['warden', 'sprinkler', 'mite', 'mite'], ['twin', 'twin', 'parasol', 'strider'], ['sower', 'kite'], ['brute']], wave: ['twin', 'twin', 'mite', 'mite', 'warden', 'mite', 'twin', 'twin', 'mite', 'popper', 'mite', 'sprinkler', 'mite'] },
    walker: { sets: [['tumbler', 'mite', 'mite', 'mite', 'popper'], ['angler', 'auger', 'auger', 'mite'], ['hound', 'hound', 'mender', 'strider'], ['serpent'], ['paver']], wave: ['mite', 'auger', 'mite', 'tumbler', 'mite', 'popper', 'hound', 'mite', 'hound', 'mite', 'angler', 'mite', 'strider'] },
    brood: { sets: [['nester', 'mite', 'mite', 'popper'], ['blinker', 'blinker', 'mite', 'mite'], ['nester', 'nester', 'mender'], ['bobber', 'bobber', 'bobber', 'bobber'], ['brute']], wave: ['nester', 'mite', 'mite', 'blinker', 'mite', 'popper', 'mite', 'nester', 'mite', 'mender', 'mite', 'mite', 'blinker'] },
  };
  // One knot in three is the old kinds; the others, one of each probe's own, so no two probes are guarded alike. One of them, from the second grade on, is a senior.
  const posted = r => { if (OWN[r.make]) return OWN[r.make].sets.filter((g, i) => i < 3 || i === 3 && r.level > 1 || i === 4 && (r.level > 2 || r.boss)); const at = r.site.id.length + r.site.id.charCodeAt(0) + state.done; return GUARD.map((g, i) => (i === 1 || i === 2 ? LATER[(at + i * 2) % LATER.length] : g)).filter((g, i) => i < 3 || i === 3 && r.level > 1 || i === 4 && (r.level > 2 || r.boss)); };
  const away = (o, you) => Math.hypot(nearer(o.x, you.x) - you.x, nearer(o.z, you.z) - you.z);
  // Where a knot stands: as near the probe's own height as there is, that way round.
  function knot(r, n) { const R = Math.min(27, r.site.r * 0.6); let best = null; for (let i = 0; i < 5; i++) { const a = r.t0 + n * 2.09 + (i - 2) * 0.35, x = r.x + Math.sin(a) * R, z = r.z + Math.cos(a) * R, y = floorAt(x, z, r.y + 3, 1), off = Math.abs(y - r.y); if (!best || off < best.off - 1) best = { x, y, z, off }; } return best; }
  const whole = m => [m, ...(m.tail ?? [])], still = L => L.flatMap(m => (m.alive ? [m] : m.nest ? still(m.nest) : []));   // a serpent is all its pieces; a nester, what was in it
  function station(r, d) {
    r.t0 ??= rnd(0, 6.28); const thrown = d < 120, sets = r.left ?? posted(r); r.post = []; r.left = null;
    sets.forEach((kinds, n) => { const c = knot(r, n); if (thrown) { for (const m of mobs.squad(r, kinds, { post: r, set: n })) { m.home = [c.x, c.y + (m.walks ? 0 : UP[m.kind] ?? 7), c.z]; r.post.push(...whole(m)); } return; }
      kinds.forEach((k, i) => { const a = i / kinds.length * 6.28, R = 2 + kinds.length * 0.6, x = c.x + Math.sin(a) * R, z = c.z + Math.cos(a) * R, up = UP[k] ?? 0, m = mobs.add(k, x, floorAt(x, z, c.y + 3, 1) + up, z, { step: a, post: r, set: n, senior: !r.seniorDone && n === 1 && i === 0 }); if (m) { m.home = [c.x, c.y + up, c.z]; r.post.push(...whole(m)); } }); });
  }
  function guard(r, dt, you) {
    if (r.state === 'shut') return; const d = away(r, you); if (d > 260) { if (r.post) { if (!r.clear) { r.seniorDone ||= !r.post.some(m => m.alive && m.senior); r.left = GUARD.map(() => []); for (const m of r.post) if (m.alive) { if (!m.lead) r.left[m.set].push(m.gen ? 'mite' : m.kind); mobs.drop(m); } r.left = r.left.filter(g => g.length); } r.post = null; } return; }
    if (!r.post && !r.clear) { if (d < 230) station(r, d); return; }
    if (!r.clear) { r.post = still(r.post); if (r.post.length) return; r.clear = true; r.rest = 12; tell.note('Guards cleared', 'Now the eye, before it makes more'); sound.play('ring'); return; }
    if (r.wave) { r.wave = still(r.wave); if (r.wave.length) return; r.wave = null; r.rest = rnd(16, 22); }
    if (d > 115 || !you.alive || (r.rest -= dt) > 0) return; const n = 5 + Math.min(3, r.level - 1) + (r.boss ? 3 : 0), W = OWN[r.make]?.wave ?? WAVE, at = Math.floor(rnd(0, W.length)); r.wave = mobs.squad(r, Array.from({ length: n }, (_, i) => W[(at + i) % W.length]), { from: r, mad: true }).flatMap(whole); sound.play('horn', r, 0.7); tell.note('Mini wave', `${r.wave.length} out of the probe`);
  }
  // A few small packs out in the country between, and two in the air. One wiped out stays wiped out until another probe comes down.
  const packs = []; {
    const dn = dice(77), far = (x, z, L, d) => L.every(p => Math.hypot(p.x - x, p.z - z) > d); for (let n = 0; n < 6000 && packs.length < 6; n++) { const x = (dn() * 2 - 1) * 480, z = (dn() * 2 - 1) * 480, y = terrain(x, z), [sx, sz] = slopeAt(x, z); if (y < 1.4 || y > 70 || Math.hypot(sx, sz) > 0.35 || Math.hypot(x - START.x, z - START.z) < 90 || TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.r + 34) || !far(x, z, SITES, 95) || !far(x, z, packs, 170)) continue; packs.push({ x, z, y, n: packs.length }); }
    for (const [x, z, y] of [[-280, 160, 70], [230, -40, 96]]) packs.push({ x, z, y, air: true, n: packs.length });
  }
  const MIX = [['mite', 'mite', 'mite', 'mite', 'popper'], ['strider', 'strider', 'mite', 'mite', 'drone'], ['popper', 'popper', 'popper', 'mite'], ['warden', 'strider', 'mite', 'mite'], ['drone', 'drone', 'drone', 'mite'], ['brute', 'mite', 'mite', 'mite'], ['tumbler', 'tumbler', 'mite', 'mite'], ['auger', 'auger', 'auger'], ['parasol', 'strider', 'mite', 'mite', 'mender'], ['auditor', 'auditor', 'mite', 'mite'], ['hound', 'hound', 'hound', 'hound'], ['purser', 'mite', 'mite'], ['twin', 'twin', 'twin', 'twin'], ['nester', 'nester', 'nester'], ['blinker', 'blinker', 'sprinkler'], ['angler', 'strider', 'mite', 'mite'], ['paver', 'mite', 'mite', 'mite'], ['purser', 'warden', 'mite', 'mite']];
  function roam(dt, you) {
    for (const p of packs) {
      if (p.done) continue; const d = away(p, you); if (p.out) { p.out = still(p.out); if (!p.out.length) { p.out = null; p.done = true; } else if (d > 250) { for (const r of p.out) mobs.drop(r); p.out = null; } continue; }
      if (d > 215 || d < 70) continue; const kinds = p.air ? [['kite', 'kite', 'kite'], ['serpent'], ['sower', 'sower', 'kite']][(p.n + state.done) % 3] : MIX[(p.n * 5 + state.done * 3 + 1) % MIX.length]; p.out = [];
      kinds.forEach((k, i) => { const a = i / kinds.length * 6.28, R = 3 + kinds.length * 0.7, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R, r = mobs.add(k, x, p.air ? p.y + i * 3 : floorAt(x, z, p.y + 3, 1) + (UP[k] ?? 0), z, { step: a, senior: !p.air && !i && p.n % 2 === 0 && !['paver', 'brute', 'twin', 'purser'].includes(k) }); if (r) { r.home = p.air ? [p.x, p.y + i * 4, p.z] : [p.x, r.y, p.z]; p.out.push(...whole(r)); } });
    }
    if (state.done > 0 && !mobs.count('tanker') && (state.tank = (state.tank ?? 20) - dt) < 0) { state.tank = 240; mobs.add('tanker', Math.sin(0.3) * 250, 78, Math.cos(0.3) * 210, { step: 0.3, way: 1, home: [0, 78, 0], heading: 1.87 }); }
  }
  return {
    sites, state, live, packs,
    start(saved) { if (saved) { state.done = saved.done; state.level = saved.level; for (const [id, level, make] of saved.up) { const q = sites.find(q => q.s.id === id); if (q) put(q, level, { quiet: true, make: OWN[make] || make === 'harvester' ? make : AT[id] }); } if (!saved.up.length) state.next = 3; } else for (const id of FIRST) put(sites.find(q => q.s.id === id), 1, { quiet: true, make: AT[id] }); },
    save: () => ({ done: state.done, level: state.level, up: live().map(q => [q.s.id, q.probe.level, q.probe.make]) }),
    // You have walked up to one: Pim says what it is, the first time you meet that kind.
    met(r) { if (told.has(r.make)) return; told.add(r.make); tell.say('Pim, on the radio', r.P.tip, 8); },
    // One sent for: the kind asked for, at the nearest place with none that is not on top of you.
    call(make, you) { const far = q => Math.hypot(nearer(q.s.x, you.x) - you.x, nearer(q.s.z, you.z) - you.z), free = sites.filter(q => !q.probe && far(q) > 60).sort((a, b) => far(a) - far(b)); if (!free.length) return false; put(free[0], state.level, { make }); return free[0].s; },
    landed(r) { blight.spread(r.site); const back = packs.filter(p => p.done); if (back.length) back[Math.floor(rnd(0, back.length))].done = false; tell.big(r.boss ? 'A Regional Manager is here' : `${r.P.what} is down`, `${r.site.name}, ${r.pay} embers`); const n = NEW[news++ % NEW.length]; if (r.boss) tell.say('Pim, on the radio', `That is a big one. That is a Regional Manager. It has come to see where all its probes have gone.`, 8); else tell.say(n[0], n[1].replace(/^SITE/, r.site.name[0].toUpperCase() + r.site.name.slice(1)).replace('SITE', r.site.name), 7.5); },
    killed(r) { const q = sites.find(q => q.probe === r); if (q) q.probe = null; state.done++; state.level = 1 + Math.floor(state.done / 2); state.next = live().length ? Math.min(state.next < 0 ? 1e9 : state.next, 34) : 14; },
    felled(r) { blight.bloom(r.x, r.z, r.site.r * 3.2, 42); pay(r.pay); tell.big('Probe scrapped', `${r.pay} embers paid`); const h = HAPPY[say++ % HAPPY.length]; setTimeout(() => tell.say(...h, 8), 2600); },
    update(dt, you) {
      roam(dt, you); for (const q of live()) guard(q.probe, dt, you); if (state.next > 0 && (state.next -= dt) <= 0) { state.next = -1; const free = sites.filter(q => !q.probe && Math.hypot(nearer(q.s.x, you.x) - you.x, nearer(q.s.z, you.z) - you.z) > 40); if (free.length && live().length < 4) { const boss = state.done % 4 === 3 && !live().some(q => q.probe.boss); put(free[Math.floor(rnd(0, free.length))], state.level, { boss }); if (live().length < 3) state.next = 45; } else state.next = 10; }
    },
  };
}
export const TALK = {
  pim: ['You are the pest person! Good. Pim, post office. I hired you because it was the only form with one page.', 'So. The planet was frozen, the sun moved in, and now it is lovely, and something up there has noticed.', 'The probes drink the rivers and what comes out the back is black. Shoot them in the eye. It is the only bit that is not hull.', 'All three nations agree somebody should do something. They have been agreeing for a year.', 'The war? It is about the border. The border was painted on the ice. The ice melted.', 'The horse comes when you whistle. The Manta too, and that one has guns. Well. You have guns.', 'Hook, let go, wings. Hook, let go, wings. I delivered the whole west side like that once.'],
  office: ['Ondry, joint office. Joint between whom is being decided.', 'I would stop the probes myself but I need three stamps, and one of the stamps is a probe now.', 'The stair of islands over the lake goes all the way up to the garden. Nobody owns the garden. Do not tell anybody.', 'We have a word for spring. We had to make it up last spring.'],
  ossel: ['Hask, Ossel Armoury. We made these to melt doors open. They work on other things.', 'Vant says the line went left of the big rock. The big rock was ice. There is no rock.', 'We were going to declare war, but the form asks for the location of the border.'],
  vant: ['Dabb, Vant Boatyard! If it floats or flies I have hit it with a hammer.', 'Ossel wants the lagoon back. It was not a lagoon when they lost it. It was a car park.', 'Keep the boost on till she lifts, and dive when you are bored.'],
  quorum: ['Clerk Nine. The Quorum was founded to monitor the border. We have not found it. We have found nineteen forms about it.', 'A licence to hit things harder is form 40-B. I am not supposed to say so, but it works.', 'We are strictly neutral. We are also against you, them and the weather.'],
};
export { KEEPERS };
