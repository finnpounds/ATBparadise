// The shops: what is for sale, what it costs, and the counter you buy it over. Mouse, thumb, keyboard and controller all work.
import { GUN, LEVELS } from './guns.js';
import { KEEPERS } from './planet.js';
import { kit } from './moves.js';
import { extra, tally, buff } from './classes.js';
import { steer } from './skills.js';
import { QUALITY, lines, fate, bag, spare, scrap, sells, trades, ROOM } from './gear.js';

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
  const has = Object.fromEntries(THINGS.map(t => [t.id, 0])); let open = null, was = {}, stand = null, tab = 'buy', sure = null, hold = 0; const offer = new Set();   // offer: what you have put down in front of Sixpence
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
  // Your side of it: everything in the bag, at the price it has here.
  const mine = price => [...bag].reverse().map(g => ({ kind: tab, g, name: g.name, tag: QUALITY[g.q].name, full: g.keep, lines: lines(g), cost: price(g), tint: QUALITY[g.q].tint, on: offer.has(g) }));
  const credit = () => [...offer].reduce((n, g) => n + trades(g), 0);
  function sell(list) { if (!list.length) return; const ask = list.length > 1 ? 'all' : list[0]; if ((list.length > 1 || list[0].q > 2) && sure !== ask) { sure = ask; sound.play('catch', null, 0.5); draw(); return; } sure = null; const n = list.reduce((n, g) => n + sells(g), 0); scrap(list); wallet.embers += n; sound.play('buy'); tell(`${list.length > 1 ? `${list.length} sold` : `${list[0].name}, sold`} for ${n} embers.`); draw(); wallet.saved(); }
  const tell = text => { box.querySelector('#shopSay').textContent = text; };
  function rowsNow() {
    if (tab === 'buy') return rows(open); if (tab === 'sell') { const S = spare(); return [...(S.length > 1 ? [{ kind: 'all', name: sure === 'all' ? 'Really? Press again' : `Sell the ${S.length} worse than what you wear`, tag: '', what: 'Not the storied ones, or any you keep', cost: S.reduce((n, g) => n + sells(g), 0), list: S }] : []), ...mine(sells)]; }
    const c = credit(); return [...mine(trades), ...rows(open).map(r => ({ ...r, kind: 'swap', from: r.cost, cost: Math.max(0, r.cost - c) }))];
  }
  function draw() {
    const keep = document.activeElement?.dataset?.key, keptG = document.activeElement?.g;
    const tabs = WHERE[open] && [['buy', 'Buy'], ['sell', 'Sell'], ...(open === 'trader' ? [['trade', 'Trade']] : [])]; for (const g of offer) if (!bag.includes(g) || g.keep) offer.delete(g);
    box.querySelector('.tabs').replaceChildren(...tabs.map(([id, text]) => { const b = document.createElement('button'); b.type = 'button'; b.className = `plain${id === tab ? ' at' : ''}`; b.dataset.key = `tab${id}`; b.textContent = text; b.setAttribute('aria-pressed', id === tab); b.addEventListener('click', () => go(id)); return b; }));
    const id = open, list = box.querySelector('.goods'); box.querySelector('h2').textContent = WHERE[id][0]; box.querySelector('.note1').textContent = tab === 'sell' ? 'Twice what they scrap for. What you sell is gone for good.' : tab === 'trade' ? `Put down what you would give, then take something from the rug. Trades are worth more than a sale, and you pay the rest in embers. Anything over comes back at half.` : NOTE[id]; box.querySelector('.purse b').textContent = wallet.embers; const all = rowsNow(), made = all.map(r => {
      const b = document.createElement('button'), can = !r.full && (['sell', 'trade', 'all'].includes(r.kind) || wallet.embers >= r.cost); b.type = 'button'; b.g = r.g; b.dataset.key = r.kind + (r.n ?? r.id ?? ''); if (r.kind === 'trade') b.setAttribute('aria-pressed', r.on); b.className = `good${r.full ? ' full' : can ? '' : ' dear'}${r.cheap ? ' cheap' : ''}${r.on ? ' on' : ''}${r.kind === 'all' ? ' all' : ''}`; if (r.tint) b.style.setProperty('--tint', `#${r.tint.toString(16).padStart(6, '0')}`);
      for (const [tag, cls, text] of [['b', '', r.name], ['small', '', r.tag], ['span', '', r.what], ['em', '', r.full ? r.g ? 'Kept' : r.s ? 'Yours' : 'All bought' : r.g && sure === r.g ? 'Really?' : `${r.g || r.list ? '+' : ''}${r.cost}`]]) { const q = document.createElement(tag); if (cls) q.className = cls; if (r.lines && tag === 'span') for (const [t, up] of r.lines) { const l = document.createElement('u'); l.className = up > 0 ? 'up' : up < 0 ? 'down' : ''; l.textContent = t; q.append(l); } else q.textContent = text; if (tag === 'em' && r.from > r.cost && !r.full) { const s = document.createElement('s'); s.textContent = ` ${r.from}`; q.append(s); } b.append(q); } b.addEventListener('click', () => pick(r, b)); return b;
    }); list.classList.toggle('trade', tab === 'trade'); const side = (title, L, none) => { const d = document.createElement('div'), h = document.createElement('h3'); d.className = 'side'; h.textContent = title; d.append(h, ...L); if (!L.length) d.append(none); return d; }, none = () => { const p = document.createElement('p'); p.textContent = 'Your bag is empty. Gold robots, chests and probes always leave something.'; return p; };
    if (tab === 'trade') { const n = mine(trades).length; list.replaceChildren(side(offer.size ? `You give ${offer.size}, worth ${credit()}` : 'You give', made.slice(0, n), none()), side('On the rug', made.slice(n))); } else list.replaceChildren(...(made.length ? made : [none()]));
    if (keep !== undefined) ([...box.querySelectorAll('.good,.tabs .plain')].find(b => keptG ? b.g === keptG : b.dataset.key === keep) ?? list.querySelector('.good'))?.focus({ preventScroll: true });
  }
  function go(id) { if (id === tab) return; tab = id; sure = null; offer.clear(); sound.play('catch', null, 0.4); draw(); box.querySelector('.goods').scrollTop = 0; }
  function pick(r) { if (r.kind === 'sell') { if (r.full) sound.play('no'); else sell([r.g]); } else if (r.kind === 'all') sell(r.list); else if (r.kind === 'trade') { if (r.full) { sound.play('no'); return; } if (!offer.delete(r.g)) offer.add(r.g); sound.play('catch', null, 0.5); draw(); } else if (r.kind === 'swap') swap(r); else { sure = null; buy(r); } }
  // What you put down and the rest in embers, for one thing on the rug.
  function swap(r) { if (r.full || wallet.embers < r.cost) { sound.play('no'); return; } const give = [...offer], over = Math.max(0, credit() - r.from); if (bag.length - give.length >= ROOM) { sound.play('no'); tell('Your bag is full. Put something down for it.'); return; } scrap(give); offer.clear(); wallet.embers += Math.round(over / 2) - r.cost; r.s.sold = true; const how = loot.put(r.s.g); sound.play('buy'); tell(`${give.length ? 'Done, and shaken on' : 'Bought'}. ${how === 'bag' ? `${r.name} is in your bag` : `You are wearing ${r.name}`}${over ? `, and ${Math.round(over / 2)} embers back` : ''}.`); draw(); wallet.saved(); }
  function buy(r) { if (r.full || wallet.embers < r.cost) { sound.play('no'); return; } if (r.kind === 'gear' && fate(r.s.g) === 'full') { sound.play('no'); tell('Your bag is full. Sell something first.'); return; } wallet.embers -= r.cost; if (r.kind === 'gear') { r.s.sold = true; tell(loot.put(r.s.g) === 'bag' ? `${r.name} is in your bag.` : `You are wearing ${r.name}.`); } else if (r.kind === 'gun') guns.state.level[r.n]++; else has[r.id]++; put(); sound.play('buy'); draw(); wallet.saved(); }
  put();
  return {
    get open() { return open; }, has, put, show(id, k) { open = id; stand = k; tab = 'buy'; sure = null; offer.clear(); box.classList.add('on'); draw(); box.querySelector('.good')?.focus({ preventScroll: true }); box.querySelector('.goods').scrollTop = 0; }, hide() { open = null; box.classList.remove('on'); document.activeElement?.blur?.(); },
    pad(c, dt) { const x = (c.padRight ? 1 : 0) - (c.padLeft ? 1 : 0) || (Math.abs(c.x) > 0.6 ? Math.sign(c.x) : 0), y = (c.padDown ? 1 : 0) - (c.padUp ? 1 : 0) || (Math.abs(c.y) > 0.6 ? -Math.sign(c.y) : 0), page = (c.padR ? 1 : 0) - (c.padL ? 1 : 0); hold = x || y ? hold + dt : 0; if ((x || y) && (!was.x && !was.y || hold > 0.35)) { if (hold > 0.35) hold = 0.24; if (y && Math.abs(c.y) > Math.abs(c.x) || !x) steer(box, 0, y); else steer(box, x, 0); } if (page && !was.page) { const all = open === 'trader' ? ['buy', 'sell', 'trade'] : ['buy', 'sell']; go(all[(all.indexOf(tab) + page + all.length) % all.length]); } if (c.padYes && !was.yes) document.activeElement?.click?.(); const shut = c.padNo && !was.no; was = { x, y, page, yes: c.padYes, no: c.padNo }; return shut; }, prime(c) { was = { x: 1, y: 1, page: 1, yes: true, no: true }; },
    near: (x, y, z) => KEEPERS.find(k => Math.hypot(k.x - x, k.z - z) < 4.6 && Math.abs(k.y - y) < 3) ?? null,
  };
}
