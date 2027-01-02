// The shops: what is for sale, what it costs, and the counter you buy it over. Mouse, thumb, keyboard and controller all work.
import { GUN, LEVELS } from './guns.js';
import { KEEPERS } from './planet.js';
import { kit } from './moves.js';
import { extra, tally, buff } from './classes.js';
import { QUALITY, lines, current, fate } from './gear.js';

// Each thing has steps; a step is [price, what you get].
const THINGS = [
  { id: 'tank', name: 'Jetpack tank', at: 'vant', steps: [[140, 'Burns half as long again'], [320, 'Burns twice as long'], [620, 'Burns nearly three times as long']] },
  { id: 'hook', name: 'Hook and winch', at: 'vant', steps: [[150, 'Reaches a quarter further, throws you harder'], [380, 'Reaches half as far again, throws you harder still']] },
  { id: 'plane', name: 'Manta rings', at: 'vant', steps: [[160, 'A fifth faster on the boost'], [420, 'Two fifths faster on the boost']] },
  { id: 'horse', name: 'Better oats', at: 'vant', steps: [[130, 'The horse is a sixth faster'], [360, 'The horse is a third faster']] },
  { id: 'coat', name: 'Padded coat', at: 'quorum', steps: [[130, '130 health'], [300, '165 health'], [560, '200 health']] },
  { id: 'magnet', name: 'Ember magnet', at: 'quorum', steps: [[90, 'Embers come from twice as far'], [220, 'Embers come from four times as far']] },
  { id: 'tuner', name: 'Shield tuner', at: 'quorum', steps: [[140, 'Shields hold 20% more'], [320, '40% more'], [620, '60% more']] },
  { id: 'clock', name: 'Ability spring', at: 'vant', steps: [[160, 'Your ability is back 13% sooner'], [360, '26% sooner'], [660, '39% sooner']] },
  { id: 'shoe', name: 'Lucky horseshoe', at: 'quorum', steps: [[180, 'Better finds'], [420, 'Better finds still'], [800, 'The best finds']] },
  { id: 'glass', name: 'Scope grinder', at: 'ossel', steps: [[120, 'A little longer to make a quickscope count'], [300, 'Longer again']] },
  { id: 'licence', name: 'Form 40-B', at: 'quorum', steps: [[200, 'All guns hit 12% harder'], [420, '24% harder'], [700, '36% harder'], [1000, '48% harder']] },
];
export const WHERE = { pim: ['Post office counter', null], office: ['Joint office counter', null], ossel: ['Ossel Armoury', 'guns'], vant: ['Vant Boatyard', 'vant'], quorum: ['Quorum Permits', 'quorum'], machine: ['Vending machine', 'gear'], trader: ['Sixpence’s rug', 'gear'] };
const NOTE = { pim: 'Everything, at the full price. The three nations each sell their own trade a fifth cheaper.', office: 'Everything, at the full price. The three nations each sell their own trade a fifth cheaper.', ossel: 'Guns and scopes, a fifth cheaper here.', vant: 'Tank, hook, Manta, horse and spring, a fifth cheaper here.', quorum: 'Coat, magnet, tuner, horseshoe and licence, a fifth cheaper here.', machine: 'Found guns and shields. You wear one make of each gun, and one shield; the others go in your bag. New stock after every probe.', trader: 'Rare and better, a tenth off. Sixpence moves on after every probe.' };
export function createShop({ box, guns, wallet, sound, apply, loot }) {
  const has = Object.fromEntries(THINGS.map(t => [t.id, 0])); let open = null, was = {}, at = 0, stand = null;
  function put() {                                                  // what you own, made true
    kit.tank = [1, 1.5, 2.1, 2.9][has.tank]; kit.reach = [1, 1.25, 1.5][has.hook]; kit.fling = [1, 1.16, 1.32][has.hook]; kit.plane = [1, 1.2, 1.4][has.plane]; guns.state.power = 1 + 0.12 * has.licence; Object.assign(extra, { shield: has.tuner, clock: has.clock, luck: has.shoe, glass: has.glass }); tally(); apply({ health: [100, 130, 165, 200][has.coat], horse: [1, 1.16, 1.32][has.horse], magnet: [13, 26, 50][has.magnet] });
  }
  const off = (id, kind) => (WHERE[id][1] === kind || id === kind ? 0.8 : 1), price = p => Math.round(p / 5) * 5;
  function rows(id) {
    if (WHERE[id][1] === 'gear') return loot.stock(stand).map((s, i) => ({ kind: 'gear', n: i, s, name: s.g.name, tag: QUALITY[s.g.q].name, full: s.sold, lines: lines(s.g), cost: s.cost, tint: QUALITY[s.g.q].tint }));
    const only = WHERE[id][1], out = []; GUN.forEach((g, n) => { if (g.gone) return; const l = guns.level(n); out.push({ kind: 'gun', n, name: g.name, tag: `level ${l}`, full: l >= LEVELS, what: l >= LEVELS ? g.what : g.more[l - 1], cost: l >= LEVELS ? 0 : price(g.cost[l - 1] * off(id, 'guns')), cheap: only === 'guns', tint: g.tint }); });
    for (const t of THINGS) { const l = has[t.id], s = t.steps[l]; out.push({ kind: 'thing', id: t.id, name: t.name, tag: l ? `step ${l} of ${t.steps.length}` : 'none yet', full: !s, what: s ? s[1] : t.steps[l - 1][1], cost: s ? price(s[0] * off(id, t.at)) : 0, cheap: only === t.at || id === t.at }); }
    return only ? [...out.filter(r => r.cheap), ...out.filter(r => !r.cheap)] : out;
  }
  function draw() {
    const id = open, list = box.querySelector('.goods'), keep = document.activeElement?.dataset?.key; box.querySelector('h2').textContent = WHERE[id][0]; box.querySelector('.note1').textContent = NOTE[id]; box.querySelector('.purse b').textContent = wallet.embers; list.replaceChildren(...rows(id).map((r, i) => {
      const b = document.createElement('button'), can = !r.full && wallet.embers >= r.cost; b.type = 'button'; b.dataset.key = r.kind + (r.n ?? r.id); b.className = `good${r.full ? ' full' : can ? '' : ' dear'}${r.cheap ? ' cheap' : ''}`; if (r.tint) b.style.setProperty('--tint', `#${r.tint.toString(16).padStart(6, '0')}`);
      for (const [tag, cls, text] of [['b', '', r.name], ['small', '', r.tag], ['span', '', r.what], ['em', '', r.full ? r.kind === 'gear' ? 'Yours' : 'All bought' : `${r.cost}`]]) { const q = document.createElement(tag); if (cls) q.className = cls; if (r.lines && tag === 'span') for (const [t, up] of r.lines) { const l = document.createElement('u'); l.className = up > 0 ? 'up' : up < 0 ? 'down' : ''; l.textContent = t; q.append(l); } else q.textContent = text; b.append(q); } b.addEventListener('click', () => buy(r)); b.addEventListener('focus', () => { at = i; }); return b;
    })); const again = [...list.children].find(b => b.dataset.key === keep); again?.focus({ preventScroll: true });
  }
  function buy(r) { if (r.full || wallet.embers < r.cost) { sound.play('no'); return; } const say = box.querySelector('#shopSay'); if (r.kind === 'gear' && fate(r.s.g) === 'full') { sound.play('no'); say.textContent = 'Your bag is full. Scrap something on the loot screen first.'; return; } wallet.embers -= r.cost; if (r.kind === 'gear') { r.s.sold = true; say.textContent = loot.put(r.s.g) === 'bag' ? `${r.name} is in your bag.` : `You are wearing ${r.name}.`; } else if (r.kind === 'gun') guns.state.level[r.n]++; else has[r.id]++; put(); sound.play('buy'); draw(); wallet.saved(); }
  put();
  return {
    get open() { return open; }, has, put, show(id, k) { open = id; stand = k; at = 0; box.classList.add('on'); draw(); box.querySelector('.good')?.focus({ preventScroll: true }); box.querySelector('.goods').scrollTop = 0; }, hide() { open = null; box.classList.remove('on'); document.activeElement?.blur?.(); },
    pad(c) { const all = [...box.querySelectorAll('.good')], now = { up: c.padUp || c.y > 0.6, down: c.padDown || c.y < -0.6, yes: c.padYes, no: c.padNo }; const hit = k => now[k] && !was[k]; if (hit('up')) all[at = Math.max(0, at - 1)]?.focus(); if (hit('down')) all[at = Math.min(all.length - 1, at + 1)]?.focus(); if (hit('yes') && document.activeElement?.click) document.activeElement.click(); const shut = hit('no'); was = now; return shut; }, prime(c) { was = { up: true, down: true, yes: true, no: true }; },
    near: (x, y, z) => KEEPERS.find(k => Math.hypot(k.x - x, k.z - z) < 4.6 && Math.abs(k.y - y) < 3) ?? null,
  };
}
