// The Pack tab of the parts screen (workshop.js): your own bike, its bags gone see-through with what is in them showing, a paper tag tied to each, what isn't on the bike on a shelf along the foot, and a card of
// the four things a night out takes. Finn, 2027-01-01: "creatively reimagine the bike packing inventory system. Like make a cool visual menu ... you should be able to equip them if they fit inside the certain
// like bags or racks"; of three drawn designs he picked "See-through bags on the bike". Pick a thing up, go to a bag, put it in. What fits where is packing.js; the things are tripgear.js; the look workshop.css.
import * as THREE from '../vendor/three.module.js';
import { onTop, fitting, put, packAll, makeRoom, nightOut, offAt, stow, strict, loadWords } from './packing.js';
import { gear } from './tripgear.js';
import { pictureOf, picture, want } from './thumbs.js';
import { toward } from './aroundbike.js';
import { legend } from './pad.js';

const CALLED = { porteur: 'Front rack', basket: 'Basket', rear: 'Rear rack', panniers: 'Panniers', seatpack: 'Seat bag', saddlebag: 'Saddlebag', wedge: 'Saddle wedge', framebag: 'Frame bag', stembag: 'Stem bag', toptube: 'Top tube bag',
  barroll: 'Bar roll', bikepacking: 'Bag set', bed: 'Load bed' };
const nameOf = b => b.slot === 'strap' ? 'On the bars' : b.slot === 'trailer' ? 'Trailer' : CALLED[b.part.type] ?? 'Bag';
const REAR = ['rack', 'seatbag', 'framebag', 'trailer'];             // the tags on the back wheel's side
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NEED = { shelter: 'a shelter', bed: 'a sleeping bag', coffee: 'a stove', water: 'a water bottle' };
const LOOK = { shelter: 'tent', bed: 'three', coffee: 'stove', water: 'bottle' };

// d: { ui, camera, state, sound, say, build() (resolved), bike(), yaw(), home() (at your house or a shop), changed() (packed otherwise), list(), racks(), by() (pad, keys or touch), k(button) (its name for that), bar(html) }.
export function createPackView(d) {
  const box = document.createElement('div'); box.className = 'pack'; d.ui.querySelector('.around').after(box);
  let on = false, held = null, lit = null, list = [], bags = [], dressed = null, sig = '', flipped = false, gearAt = null, ghosts = [], falling = null, stuck = false, anchors = {};
  const pic = look => { const key = `trip|${look}`; pictureOf(key, () => { const o = new THREE.Group(), g = gear(look); g.rotation.set(0, -0.876, 0.18, 'YXZ'); o.add(g); return o; }); const src = picture(key); return `<img data-thumb="${key}" alt=""${src ? ` src="${src}"` : ''}>`; };
  const sized = () => list.filter(t => t.size), off = () => sized().filter(t => t.at === 'back' || t.at === 'house'), thing = key => list.find(t => t.key === key);
  const canOff = t => offAt(d.state, t) === 'back' || d.home(), free = t => t.at !== 'house' || d.home();      // out on the trail nothing goes to the house or comes from it
  // Spaces are counted, and a night out is checked off, only where what doesn't fit stays at the house: No Hurry. Elsewhere your backpack takes the rest, and the bags are for looks (Finn, 2027-01-01).
  const pips = (n, f = 0, more = 0, over = 0) => !strict(d.state) ? '' : `<div class="pips">${Array.from({ length: n }, (_, i) => `<i class="${i < f ? 'f' : i < f + more ? 'n' : ''}"></i>`).join('')}${'<i class="x"></i>'.repeat(over)}</div>`;

  // ---- What is written ----
  function draw() {
    const p = d.build(); list = stow(d.state, p); if (held && !thing(held)) held = null;
    const t = held && thing(held); bags = t ? fitting(d.state, p, held) : fitting(d.state, p, '');
    for (const b of bags) b.things = sized().filter(q => q.at === b.slot && q.key !== held);
    if (!t) for (const b of bags) b.used = b.things.reduce((n, q) => n + q.size, 0);
    const home = strict(d.state), room = bags.reduce((n, b) => n + b.room, 0), used = bags.reduce((n, b) => n + b.used, 0) + (t && bags.some(b => b.slot === t.at) ? t.size : 0), night = nightOut(d.state, p, list), ready = night.filter(o => o.on).length;
    stuck = !!t && !bags.some(b => b.ok); check(t);
    const tag = b => { const L = t && lit?.slot === b.slot, short = t && b.short && b.room >= t.size;
      return `<button class="tag ${t ? b.ok ? 'yes' : 'no' : ''}" data-slot="${b.slot}" tabindex="-1"><b>${nameOf(b)}</b>${pips(b.room, b.used, L && b.ok ? t.size : 0, short ? b.short : 0)}${t ? `<em>${b.say}</em>` : ''}<span class="in">${b.things.map(q => `<i data-item="${esc(q.key)}" title="${esc(q.name)}">${pic(q.look)}</i>`).join('')}${!b.things.length && !t ? '<small>Empty</small>' : ''}</span></button>`; };
    const order = bags.slice().sort((a, b) => (anchors[b.slot]?.y ?? 0) - (anchors[a.slot]?.y ?? 0)), side = rear => order.filter(b => REAR.includes(b.slot) === rear).map(tag).join('');
    const tile = q => `<button class="thing ${free(q) ? '' : 'far'}" data-item="${esc(q.key)}" tabindex="-1">${pic(q.look)}<span>${esc(q.name)}</span>${pips(q.size, q.size)}</button>`;
    const away = off().filter(q => q.key !== held), back = away.filter(q => q.at === 'back'), house = away.filter(q => q.at === 'house'), pocket = list.filter(q => !q.size && !q.part).map(q => q.name.toLowerCase()), finds = loadWords(d.state);
    const missing = night.find(o => !o.on), says = !missing ? 'Shelter, bed, stove and water: all aboard.' : missing.got ? `${missing.name} ${d.home() ? 'needs a place on the bike' : 'is at your house'}.` : `You don’t have ${NEED[missing.key]} yet: shops sell them.`;
    const group = (name, all) => all.length ? `<b>${name}</b>${all.map(tile).join('')}` : '';
    const heldTile = t ? `<div class="thing ghost">${pic(t.look)}<span>In hand</span></div>` : '';
    box.innerHTML = `<svg><g></g></svg>
      <div class="say0"><b>${t ? esc(t.name) : 'Pack the bike'}</b><span>${t ? home ? `In hand · takes ${t.size} space${t.size > 1 ? 's' : ''}` : 'In hand' : !bags.length ? 'No bags or racks on it yet' : home ? `${used} of ${room} spaces used` : 'Your backpack takes what isn’t on the bike'}</span></div>
      <div class="col l">${side(!flipped)}</div><div class="col r">${side(flipped)}</div>
      ${!home ? '' : `<div class="night ${missing ? '' : 'done'}"><b>${missing ? `A night out: ${ready} of 4` : 'Ready for a night out'}</b><div>${night.map(o => `<span class="${o.on ? 'on' : ''}" ${thing(o.key)?.size ? `data-item="${o.key}"` : ''}><i>${pic(thing(o.key)?.look === 'box' ? LOOK[o.key] : thing(o.key)?.look ?? LOOK[o.key])}</i>${o.name}</span>`).join('')}</div><p>${says}</p></div>`}
      <div class="shelf" ${t ? 'data-off="1"' : ''}><div class="row">${heldTile}${group(home ? 'On your back' : 'In your backpack', back)}${group('At your house', house)}${!away.length && !t ? `<b class="clear">${sized().length ? 'Everything is packed' : 'No trip gear yet'}</b>` : ''}</div>
        <p>${house.length && !d.home() ? 'What is at your house can be packed there, or at any bike shop. ' : ''}${pocket.length ? `In your pockets, no space taken: ${esc(pocket.join(', '))}.` : ''}${finds ? ` Riding along: ${finds}.` : ''}</p></div>
      ${t ? `<div class="inhand">${pic(t.look)}</div>` : ''}
      ${stuck ? `<div class="wont"><b>It won’t fit ${bags.length ? 'anywhere yet' : 'on a bare bike'}</b><p>${room_() ? esc(roomSays(t)) : bags[0]?.slot === 'strap' ? 'The straps hold one small thing. A bag or a rack holds more.' : bags.some(b => b.room >= t.size) ? 'Every bag big enough is spoken for.' : `It needs a bag or a rack with ${t.size} space${t.size > 1 ? 's' : ''}${t.big ? ', an open one' : ''}.`}</p></div>` : ''}`;
    d.ui.classList.toggle('holding', !!t);
    light(); foot(); wantAll(); dress();
  }
  const wantAll = () => want([...new Set([...box.querySelectorAll('img[data-thumb]:not([src])')].map(i => i.dataset.thumb))]);
  let roomKey = '', roomIs = null;
  const room_ = () => { const k = held + JSON.stringify(d.state.pack) + bags.map(b => b.part?.id); if (k !== roomKey) { roomKey = k; roomIs = makeRoom(d.state, d.build(), held, d.home()); } return roomIs; };
  const listed = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
  const roomSays = t => { const r = room_(), b = bags.find(q => q.slot === r.slot), moved = r.out.filter((_, i) => !['back', 'house'].includes(r.to[i])), outs = r.out.filter(q => !moved.includes(q)), the = a => `the ${listed(a.map(q => q.name.toLowerCase()))}`;
    return `The ${nameOf(b).toLowerCase()} would take it${outs.length ? ` with ${the(outs)} out` : ''}${moved.length ? `${outs.length ? ', and' : ' with'} ${the(moved)} in another bag` : ''}.`; };
  // Where the cursor is, made good: on a thing, or, with one in hand, on a place it can go.
  function check(t) {
    if (t) { const ok = bags.filter(b => b.ok); if (lit?.slot && ok.some(b => b.slot === lit.slot) || lit?.shelf && canOff(t)) return; lit = ok.length ? { slot: (ok.find(b => b.slot === t.at) ?? ok[0]).slot } : null; return; }
    if (lit?.item && thing(lit.item)?.size) return;
    const first = off().find(free) ?? sized()[0]; lit = first ? { item: first.key } : null;
  }
  const same = el => lit && (lit.slot ? el.dataset.slot === lit.slot : lit.shelf ? 'off' in el.dataset : el.dataset.item === lit.item && !el.closest('.night'));
  function light() { for (const el of box.querySelectorAll('[data-item], [data-slot], [data-off]')) el.classList.toggle('lit', !!same(el)); box.querySelector('.thing.lit')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function foot() {
    const k = d.k, pad = d.by() === 'pad', touch = d.by() === 'touch', t = held && thing(held), room = stuck && room_();
    const at = lit?.item && thing(lit.item);
    d.bar(legend(t ? [!touch && lit && { k: k('✕'), what: lit.shelf ? ['back', 'house'].includes(thing(held)?.at) ? 'Leave it off' : 'Take it off' : 'Put it in', act: 'packact', main: true }, touch && !stuck && { k: '', what: 'Tap a bag to put it in' }, room && { k: k('□'), what: 'Make room', act: 'packroom', main: true }, stuck && { k: k('△'), what: 'See racks and bags', act: 'packracks', main: !room },
        !touch && !stuck && { k: pad ? 'L stick' : 'Arrows', what: 'Bag to bag' }, '|', { k: k('◯'), what: 'Put it back', act: 'packback', go: true }]
      : [!touch && at && { k: k('✕'), what: free(at) ? 'Pick it up' : 'At your house', act: 'packact', main: true, off: !free(at) }, touch && sized().length && { k: '', what: 'Tap a thing, then a bag' }, sized().length && { k: k('△'), what: 'Pack it all for me', act: 'packall', main: !at },
        !touch && { k: pad ? 'R stick' : 'Drag', what: 'Turn', wide: true }, '|', { k: k('□'), what: touch ? 'List' : 'List: food, hobbies, lube', act: 'packlist' }, { k: k('◯'), what: 'Ride it', act: 'ride', go: true }]));
  }

  // ---- What is done ----
  const done = (say, key) => { held = null; if (key) { lit = { item: key }; falling = { key, t: 0 }; } roomKey = ''; d.changed(say); draw(); };
  function pick(key) { const t = thing(key); if (!t?.size) return; if (!free(t)) { d.sound.deadClick?.(); return d.say('At your house', 'Pack it there, or at any bike shop'); } held = key; lit = { slot: t.at }; d.sound.rustle?.(); draw(); }
  function drop(slot) { const t = thing(held), b = bags.find(q => q.slot === slot); if (!t || !b) return; if (!b.ok) { d.sound.deadClick?.(); return d.say(nameOf(b), b.say); } put(d.state, d.build(), held, slot); d.sound.clip?.(); done([t.name, `In the ${nameOf(b).toLowerCase()}`], held); }
  function takeOff() { const t = thing(held); if (!t || !canOff(t)) { d.sound.deadClick?.(); return t && d.say(t.name, 'Leave it at your house or a bike shop'); } const at = offAt(d.state, t); put(d.state, d.build(), held, at); d.sound.rustle?.(); done([t.name, at === 'house' ? 'Stays at your house' : strict(d.state) ? 'On your back' : 'In your backpack'], null); }
  function all() { packAll(d.state, d.home()); d.sound.clip?.(); held = null; lit = null; roomKey = ''; list = stow(d.state, d.build()); const out = off().length; done(out ? ['Packed', `${out} thing${out > 1 ? 's' : ''} didn’t fit`] : ['Packed', 'Everything has a place'], null); }
  function room() { const r = held && room_(); if (!r) return; const key = held; r.out.forEach((q, i) => put(d.state, d.build(), q.key, r.to[i])); put(d.state, d.build(), key, r.slot); d.sound.clip?.(); done([thing(key).name, `In the ${nameOf(bags.find(b => b.slot === r.slot)).toLowerCase()}`], key); }
  const act = () => { if (!lit) return; if (!held) return pick(lit.item); lit.shelf ? takeOff() : drop(lit.slot); };
  const DO = { packact: act, packall: all, packroom: room, packracks: () => { held = null; d.racks(); }, packback: () => api.back(), packlist: () => d.list() };
  function move(dx, dy) {
    const t = held && thing(held), els = [...box.querySelectorAll(t ? '.tag.yes, .shelf[data-off]' : '.tag [data-item], .shelf [data-item]')].filter(el => !t || el.dataset.slot || canOff(t));
    if (!els.length) return;
    const at = els.map(el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), from = els.findIndex(same); let to = from < 0 ? 0 : toward(at, from, dx, dy);
    if (to === from && from >= 0) { const ahead = at.map((q, i) => ({ i, a: (q.x - at[from].x) * dx + (q.y - at[from].y) * dy, s: Math.abs((q.x - at[from].x) * dy - (q.y - at[from].y) * dx) })).filter(q => q.a > 12).sort((a, b) => a.a + a.s - b.a - b.s)[0]; if (ahead) to = ahead.i; }      // nothing within its reach that way: whatever lies farther round
    if (to === from) return;
    const el = els[to]; lit = el.dataset.slot ? { slot: el.dataset.slot } : el.dataset.item ? { item: el.dataset.item } : { shelf: true }; d.sound.tick?.();
    if (t) draw(); else { light(); foot(); }
  }

  // ---- The bike: bags you can see into, and what is in them ----
  function undress() { gearAt?.removeFromParent(); gearAt?.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); gearAt = null; for (const [o, m, r] of ghosts) { for (const q of [o.material].flat()) q.dispose(); o.material = m; o.renderOrder = r; } ghosts = []; dressed = null; sig = ''; }
  const parts = (bike, b) => {          // the meshes a bag is drawn with; a set is three bags under one name
    const S = bike.userData.slots, set = b.part?.type === 'bikepacking';
    return (set ? ['seatbag', 'cargo', 'framebag'] : [b.slot]).map(s => (S[s] ?? []).filter(g => { let any = false; g.traverse(o => { any ||= o.isMesh; }); return any; })).filter(g => g.length);
  };
  function dress() {
    const bike = d.bike(), now = list.filter(t => t.size && t.key !== held).map(t => `${t.key}${t.look}@${t.at}`).join() + bags.map(b => b.part?.id);
    if (bike === dressed && now === sig) return;
    if (bike !== dressed) { ghosts = []; gearAt = null; } else undress();
    dressed = bike; sig = now; bike.updateMatrixWorld(true);
    gearAt = new THREE.Group(); bike.add(gearAt);
    for (const b of bags) {
      const sides = b.part?.type === 'panniers' ? [-1, 1] : [];
      const regions = parts(bike, b).map(gs => gs.reduce((u, g) => u.union(new THREE.Box3().setFromObject(g)), new THREE.Box3())), deck = bike.userData.decks?.[b.slot], flat = deck && !['basket'].includes(b.part?.type);
      if (!flat || sides.length) for (const g of parts(bike, b).flat()) g.traverse(o => { if (!o.isMesh) return; const see = m => { const n = m.clone(); n.transparent = true; n.opacity = 0.3; n.depthWrite = false; return n; }; ghosts.push([o, o.material, o.renderOrder]); o.material = Array.isArray(o.material) ? o.material.map(see) : see(o.material); o.renderOrder = 5; });
      if (deck) { const at = deck.at.clone().applyMatrix4(deck.parent.matrixWorld), w = Math.max(deck.w, 0.16), l = Math.max(deck.l, 0.16), tall = flat ? 0.3 : Math.max(0.16, deck.walls); regions.splice(0, regions.length, new THREE.Box3(new THREE.Vector3(at.x - w / 2, at.y, at.z - l / 2), new THREE.Vector3(at.x + w / 2, at.y + tall, at.z + l / 2))); }
      if (deck) for (const s of sides) { const c = deck.at.clone().add(new THREE.Vector3(s * (deck.w / 2 + 0.07), -0.16, -0.02)).applyMatrix4(deck.parent.matrixWorld); regions.push(new THREE.Box3().setFromCenterAndSize(c, new THREE.Vector3(0.12, 0.3, 0.27))); }      // panniers: shelter and bed ride on the rack between them, the rest goes in the two bags
      const long = !deck && (b.part?.type === 'seatpack' || b.part?.type === 'bikepacking') && regions[0]; if (long) long.max.z -= 0.26 * (long.max.z - long.min.z);      // its straps, up at the seatpost, hold nothing
      if (!regions.length) continue;
      const mid = regions[0].getCenter(new THREE.Vector3()); b.at = mid; anchors[b.slot] = mid;
      const split = regions.map(() => []), load = s => s.reduce((n, q) => n + q.size, 0);
      for (const t of b.things) { const i = regions.length === 1 ? 0 : sides.length ? onTop(t) ? 0 : load(split[1]) < load(split[2]) ? 1 : 2 : t.key === 'shelter' && regions[1] ? 1 : t.key === 'bed' ? 0 : split.reduce((a, s, j) => s.reduce((n, q) => n + q.size, 0) < split[a].reduce((n, q) => n + q.size, 0) ? j : a, split.length - 1); split[i].push(t); }
      regions.forEach((r, i) => lay(split[i], r, deck && flat && !i, bike, regions.length > 1 ? null : b.slot, r === long));
    }
  }
  // Things in a row along the longest way of a bag, each with the share its size asks for; on a rack, in rows, standing on it.
  function lay(things, r, flat, bike, slot, tail) {      // tail: a seat pack, which rises to its back end and is fattest there
    if (!things.length) return;
    const size = r.getSize(new THREE.Vector3()), lift = bike.position.y, tri = slot === 'framebag', V = THREE.Vector3, total = things.reduce((n, t) => n + t.size, 0); let run = 0;
    const along = flat ? null : size.x > size.z * 1.15 ? 'x' : size.y > Math.max(size.x, size.z) * 1.3 && !tri ? 'y' : 'z', cols = flat && size.x > 0.24 ? 2 : 1, tops = {};
    things.forEach((t, n) => {
      const g = gear(t.look), b = new THREE.Box3().setFromObject(g), s = b.getSize(new V()), tallish = s.y > s.x * 1.1, o = new THREE.Group(); let c, k;
      g.position.copy(b.getCenter(new V())).negate(); o.add(g);
      if (flat) {                     // on a deck: across it, one behind another, a second layer over the first
        const rows = Math.max(1, Math.floor(size.z / 0.15)), cell = n % (cols * rows), row = Math.floor(cell / cols), wide = s.x > size.x / cols * 1.25, x = wide || cols === 1 ? 0 : (cell % cols - 0.5) * size.x / 2, z = (row + 0.5) / rows * size.z - size.z / 2, y = tops[wide ? row : `${row}:${cell % cols}`] ?? tops[row] ?? 0;
        k = Math.min(1, 0.42 / s.x); c = new V(r.min.x + size.x / 2 + x, r.min.y + y + s.y * k / 2, r.min.z + size.z / 2 - z); tops[wide ? row : `${row}:${cell % cols}`] = y + s.y * k;
      } else {
        const L = size[along], from = (run + t.size / 2) / total - 0.5, hold = { x: size.x * 0.84, y: size.y * (tri ? 0.5 : 0.8), z: size.z * 0.84 }; hold[along] = L * 0.9 * t.size / total; run += t.size;
        if (along === 'z' && !tallish) o.rotation.y = Math.PI / 2; else if (along === 'y' && !tallish) o.rotation.z = Math.PI / 2; else if (along === 'z') o.rotation.y = Math.PI / 2;
        const e = along === 'y' && !tallish ? new V(s.y, s.x, s.z) : along === 'z' ? new V(s.z, s.y, s.x) : s.clone();
        k = Math.min(1.1, Math.max(0.3, Math.min(hold.x / e.x * 1.15, hold.y / e.y * 1.15, hold.z / e.z * (tail ? 1.35 : 1)))); c = r.getCenter(new V()); c[along] += from * L * (tail ? 1 : -1) * 0.94; if (tri) c.y += size.y * 0.14;
        if (tail) { c.y += (r.min.z + size.z / 2 - c.z) * 0.3; o.rotation.set(0.3, Math.PI / 2, 0); }
      }
      o.scale.setScalar(k); o.position.copy(c); o.position.y -= lift; o.userData.key = t.key; o.userData.y = o.position.y; gearAt.add(o);
    });
  }

  // ---- Once a frame ----
  const v = new THREE.Vector3(), to = at => { v.copy(at).project(d.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  let drawnAs = '';
  const api = {
    on: () => on,
    show(now) { if (now === on) return; on = now; d.ui.classList.toggle('pack-on', on); held = null; lit = null; if (on) { anchors = {}; draw(); draw(); } else { box.innerHTML = ''; undress(); d.ui.classList.remove('holding'); drawnAs = ''; } },
    draw: () => on && draw(),
    bar: foot,
    back() { if (!held) return false; lit = { item: held }; held = null; d.sound.rustle?.(); draw(); return true; },
    press(n) {
      const dx = (n.right ? 1 : 0) - (n.left ? 1 : 0), dy = (n.down ? 1 : 0) - (n.up ? 1 : 0);
      if (dx || dy) return move(dx, dy);
      if (n.cross) return act();
      if (n.triangle) return held ? stuck && DO.packracks() : all();
      if (n.square) return held ? stuck && room() : d.list();
    },
    // A click or a tap. True if it was something here.
    click(e) {
      const what = e.target.closest('[data-do]')?.dataset.do; if (DO[what]) { DO[what](); return true; }
      if (!box.contains(e.target)) return false;
      const item = e.target.closest('[data-item]'), slot = e.target.closest('[data-slot]');
      if (held) { if (slot) drop(slot.dataset.slot); else if (e.target.closest('[data-off]')) takeOff(); else if (item && item.dataset.item !== held) pick(item.dataset.item); }
      else if (item) { lit = { item: item.dataset.item }; if (thing(item.dataset.item)) pick(item.dataset.item); }
      return true;
    },
    over(e) { if (d.by() === 'touch') return; const el = e.target.closest('.pack [data-slot], .pack .shelf'), it = e.target.closest('.pack [data-item]'); const was = JSON.stringify(lit);
      if (held) { if (el?.dataset.slot && bags.find(b => b.slot === el.dataset.slot)?.ok) lit = { slot: el.dataset.slot }; else if (el && 'off' in el.dataset && canOff(thing(held))) lit = { shelf: true }; else return; } else if (it && !it.closest('.night')) lit = { item: it.dataset.item }; else return;
      if (JSON.stringify(lit) !== was) { if (held) draw(); else { light(); foot(); } } },
    // A click on the bike itself: a bag to put it in, or what is in one.
    tapped(slot) { if (held) return slot && drop(slot); const b = bags.find(q => q.slot === slot); if (b?.things.length) { const i = b.things.findIndex(q => q.key === lit?.item); lit = { item: b.things[(i + 1) % b.things.length].key }; light(); foot(); } },
    frame(dt) {
      if (!on) return;
      if (d.bike() !== dressed) draw();
      const back = anchors.seatbag ?? anchors.rack ?? anchors.framebag, flip = Math.cos(d.yaw()) < 0; if (flip !== flipped && (back || anchors.cargo)) { flipped = flip; draw(); }
      if (falling) { falling.t = Math.min(1, falling.t + dt / 0.28); const o = gearAt?.children.find(q => q.userData.key === falling.key), e = (1 - falling.t) ** 2; if (o) o.position.y = o.userData.y + 0.22 * e; if (falling.t === 1) falling = null; }
      const lines = box.querySelector('svg g'), mine = lit?.item && thing(lit.item)?.at, out = [];
      for (const b of bags) { const el = box.querySelector(`.tag[data-slot="${b.slot}"]`), at = anchors[b.slot]; if (!el || !at) continue; const r = el.getBoundingClientRect(), [x, y] = to(at), left = r.left + r.width / 2 < x, hot = held ? lit?.slot === b.slot : mine === b.slot;
        out.push(`<line x1="${(left ? r.right : r.left).toFixed(1)}" y1="${(r.top + Math.min(24, r.height / 2)).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="${hot ? 'hot' : ''}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${hot && held ? 40 : 5}" class="${hot ? held ? 'ring' : 'hot' : ''}"/>`); }
      const html = out.join(''); if (lines && html !== drawnAs || lines && !lines.childNodes.length) { drawnAs = html; lines.innerHTML = html; }
      const h = box.querySelector('.inhand'); if (h) { const at = lit?.slot && anchors[lit.slot] ? to(anchors[lit.slot]) : [innerWidth / 2, innerHeight * 0.36]; h.style.transform = `translate(${at[0].toFixed(0)}px, ${(at[1] + (stuck ? 0 : 74)).toFixed(0)}px) translate(-50%, -50%)`; }
    },
    // What the outline is round: the bag the cursor is on, or the one the thing it is on is in.
    glowing() { const at = held ? lit?.slot : lit?.item && thing(lit.item)?.at; return at && dressed && bags.find(b => b.slot === at) ? at : null; },
    shelfTall: () => box.querySelector('.shelf')?.offsetHeight ?? 0,
  };
  return api;
}
