// The work: which probes are down, what each is worth, when the next one comes, the packs that roam about between them, and what the three nations have to say.
import { SITES, TOWNS, terrain, slopeAt, floorAt, dice, taint, nearer, KEEPERS, START } from './planet.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const FIRST = ['ford', 'canyon', 'mouth', 'tarn'];
const HAPPY = [['Hask, for Ossel', 'Our river is clear! We have thanked Vant for their silence by filing it as an act of silence.'], ['Dabb, for Vant', 'Marvellous shooting. Ossel says it was their probe, so technically you have broken something of theirs. Well done.'], ['Clerk Nine, for the Quorum', 'The Quorum notes the probe is gone. The motion to notice the probe will be heard in spring.'], ['Hask, for Ossel', 'Payment approved in only nine signatures. That is a record. There is a small ceremony. You are not invited, it is only nine chairs.'], ['Dabb, for Vant', 'The water is blue again! We are naming the bend after you, as soon as we agree whose bend it is.'], ['Clerk Nine, for the Quorum', 'Your form was filled in with the wrong pen. We have paid you anyway and are all quite shaken.']];
const NEW = [['Pim, on the radio', 'Another one just came down at SITE. I would tell the embassies, but they are in a meeting about the last one.'], ['Pim, on the radio', 'Probe at SITE! Ossel says it landed in Vant. Vant says it landed in Ossel. It landed in the river.'], ['Pim, on the radio', 'New one down, SITE. Same job, same form, bigger number on it.'], ['Pim, on the radio', 'SITE is going black. The Quorum has opened a window to look at it. That is their whole response.']];
export function createJobs({ mobs, blight, fx, sound, tell, pay }) {
  const sites = SITES.map(s => ({ s, probe: null })), state = { done: 0, next: -1, level: 1 }; let say = 0, news = 0;
  const live = () => sites.filter(q => q.probe), bounty = r => Math.round((220 + 90 * (r.level - 1)) * (r.boss ? 2.5 : 1) / 10) * 10;
  function put(q, level, more = {}) { q.probe = mobs.land(q.s, level, more); q.probe.pay = bounty(q.probe); if (more.quiet) blight.spread(q.s); return q.probe; }
  // Packs that roam about: walkers on the land, flyers over it. One wiped out comes back a good while later, when you are not looking.
  const packs = []; {
    const dn = dice(77); for (let n = 0; n < 6000 && packs.length < 30; n++) { const x = (dn() * 2 - 1) * 480, z = (dn() * 2 - 1) * 480, y = terrain(x, z), [sx, sz] = slopeAt(x, z); if (y < 1.4 || y > 70 || Math.hypot(sx, sz) > 0.35 || Math.hypot(x - START.x, z - START.z) < 62 || TOWNS.some(t => Math.hypot(x - t.x, z - t.z) < t.r + 34) || packs.some(p => Math.hypot(p.x - x, p.z - z) < 74)) continue; packs.push({ x, z, y, n: packs.length, wait: 0, out: null }); }
    for (const [x, z, y] of [[60, 120, 70], [-200, 60, 84], [230, -10, 92], [40, -230, 110], [-280, 160, 70], [260, 250, 80], [-60, 380, 60]]) packs.push({ x, z, y, air: true, n: packs.length, wait: 0, out: null });
  }
  const MIX = [['mite', 'mite', 'mite', 'mite', 'mite', 'mite', 'popper', 'popper'], ['strider', 'strider', 'mite', 'mite', 'mite', 'drone'], ['popper', 'popper', 'popper', 'popper', 'popper', 'mite', 'mite'], ['warden', 'warden', 'strider', 'mite', 'mite', 'mite'], ['drone', 'drone', 'drone', 'drone', 'mite', 'mite'], ['brute', 'mite', 'mite', 'mite', 'mite', 'popper']];
  function roam(dt, you) {
    for (const p of packs) {
      const d = Math.hypot(nearer(p.x, you.x) - you.x, nearer(p.z, you.z) - you.z); if (p.out) { p.out = p.out.filter(r => r.alive); if (!p.out.length) { p.out = null; p.wait = p.lost ? 0 : 70; p.lost = false; } else if (d > 250) { for (const r of p.out) mobs.drop(r); p.lost = true; } continue; }
      p.wait -= dt; if (p.wait > 0 || d > (p.air ? 210 : 165) || d < (p.back ? 85 : 40) || mobs.moving().length > 44) continue; p.back = true; const kinds = p.air ? ['kite', 'kite', 'kite', ...(state.done > 1 ? ['kite'] : [])] : MIX[(p.n + state.done) % MIX.length].filter((k, i) => k !== 'brute' || state.done > 0 || p.n % 2); p.out = [];
      kinds.forEach((k, i) => { const a = i / kinds.length * 6.28, R = 3 + kinds.length * 0.7, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R, r = mobs.add(k, x, p.air ? p.y + i * 3 : floorAt(x, z, p.y + 3, 1) + (k === 'drone' ? 6 : 0), z, { step: a }); if (r) { r.home = p.air ? [p.x, p.y + i * 4, p.z] : [p.x, r.y, p.z]; p.out.push(r); } });
    }
    if (mobs.count('tanker') < 2) { state.tank = (state.tank ?? 0) - dt; if (state.tank < 0) { state.tank = 90; const way = mobs.count('tanker') ? -1 : 1, a = way > 0 ? 0.3 : 3.6; mobs.add('tanker', Math.sin(a) * 250, 78, Math.cos(a) * 210, { step: a, way, home: [0, 78, 0], heading: a + 1.57 * way }); } }
  }
  return {
    sites, state, live, packs,
    start(saved) { if (saved) { state.done = saved.done; state.level = saved.level; for (const [id, level] of saved.up) { const q = sites.find(q => q.s.id === id); if (q) put(q, level, { quiet: true }); } if (!saved.up.length) state.next = 3; } else for (const id of FIRST) put(sites.find(q => q.s.id === id), 1, { quiet: true }); },
    save: () => ({ done: state.done, level: state.level, up: live().map(q => [q.s.id, q.probe.level]) }),
    landed(r) { blight.spread(r.site); tell.big(r.boss ? 'A Regional Manager is here' : 'A probe is down', `${r.site.name}, ${r.pay} embers`); const n = NEW[news++ % NEW.length]; if (r.boss) tell.say('Pim, on the radio', `That is a big one. That is a Regional Manager. It has come to see where all its probes have gone.`, 8); else tell.say(n[0], n[1].replace(/^SITE/, r.site.name[0].toUpperCase() + r.site.name.slice(1)).replace('SITE', r.site.name), 7.5); },
    killed(r) { const q = sites.find(q => q.probe === r); if (q) q.probe = null; state.done++; state.level = 1 + Math.floor(state.done / 2); state.next = live().length ? Math.min(state.next < 0 ? 1e9 : state.next, 34) : 14; },
    felled(r) { blight.bloom(r.x, r.z, r.site.r * 3.2, 42); pay(r.pay); tell.big('Probe scrapped', `${r.pay} embers paid`); const h = HAPPY[say++ % HAPPY.length]; setTimeout(() => tell.say(...h, 8), 2600); },
    update(dt, you) {
      roam(dt, you); if (state.next > 0 && (state.next -= dt) <= 0) { state.next = -1; const free = sites.filter(q => !q.probe && Math.hypot(nearer(q.s.x, you.x) - you.x, nearer(q.s.z, you.z) - you.z) > 40); if (free.length && live().length < 4) { const boss = state.done % 4 === 3 && !live().some(q => q.probe.boss); put(free[Math.floor(rnd(0, free.length))], state.level, { boss }); if (live().length < 3) state.next = 45; } else state.next = 10; }
    },
  };
}
export const TALK = {
  pim: ['You are the pest person! Good. Pim, post office. I hired you because it was the only form with one page.', 'So. The planet was frozen, the sun moved in, and now it is lovely, and something up there has noticed.', 'The probes drink the rivers and what comes out the back is black. Shoot them in the eye. It is the only bit that is not hull.', 'All three nations agree somebody should do something. They have been agreeing for a year.', 'The war? It is about the border. The border was painted on the ice. The ice melted.', 'The horse comes when you whistle. The seaplane too, and that one has guns. Well. You have guns.', 'Hook, let go, wings. Hook, let go, wings. I delivered the whole west side like that once.'],
  office: ['Ondry, joint office. Joint between whom is being decided.', 'I would stop the probes myself but I need three stamps, and one of the stamps is a probe now.', 'The stair of islands over the lake goes all the way up to the garden. Nobody owns the garden. Do not tell anybody.', 'We have a word for spring. We had to make it up last spring.'],
  ossel: ['Hask, Ossel Armoury. We made these to melt doors open. They work on other things.', 'Vant says the line went left of the big rock. The big rock was ice. There is no rock.', 'We were going to declare war, but the form asks for the location of the border.'],
  vant: ['Dabb, Vant Boatyard! If it floats or flies I have hit it with a hammer.', 'Ossel wants the lagoon back. It was not a lagoon when they lost it. It was a car park.', 'Keep the boost on till she lifts, and dive when you are bored.'],
  quorum: ['Clerk Nine. The Quorum was founded to monitor the border. We have not found it. We have found nineteen forms about it.', 'A licence to hit things harder is form 40-B. I am not supposed to say so, but it works.', 'We are strictly neutral. We are also against you, them and the weather.'],
};
export { KEEPERS };
