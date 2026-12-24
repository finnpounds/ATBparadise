// Foraging as you do it (the rules, the kinds and the recipes are forage.js): the patches near you drawn as they are now, what there is to
// pick within reach, a handful picked, and the field guide filled in by whatever you stand still by.
//
// Two things can be picked: a patch (forage.js), and any wild plant drawn with its fruit on it that a patch could be of (a blueberry in the
// undergrowth is a blueberry), which gives one handful. A patch's mesh is one draw call, made when you are within SEEN metres, dropped past GONE.
import * as world from './world.js';
import { EDIBLE, PATCHES, patchesNear, plantFor, inSeason, leftAt, pickFrom, keyOf, learn, entry, have, MOST, REGROW, GUIDE_KEYS, known } from './forage.js';
import { LOW, treeOf } from './flora.js';
import { bakeNow, shapeOf, showing, inMonths, plantsBy, strip, whenPicked } from './plants.js';
import { flowersAt } from './flowers.js';
import { treesNear } from './birds.js';

const SEEN = 75, GONE = 95, STILL = 0.8;               // metres; seconds stood still before a plant tells you its name
const WHOLE = { ramps: 1, wildgarlic: 1 }, SNIPPED = { thyme: 1, rosemary: 1, teabush: 1 };   // of the undergrowth: pulled up whole; cut, and none the worse for it

export function createForaging({ scene, state, look, map, sound, toast, save, size, biomeAt }) {
  const drawn = new Map(), at = { x: NaN, z: NaN, t: 0 }, monthAt = (x, z) => look().at(x, z).t;
  const wildKey = (x, z) => `b${x.toFixed(1)},${z.toFixed(1)}`;
  const wasPicked = (x, z) => { const e = state.picked?.[wildKey(x, z)], odo = state.odo ?? 0; return !!e && odo >= e[1] && odo - e[1] < REGROW; };
  whenPicked((x, z, id) => (state.picked && wasPicked(x, z) && !SNIPPED[id] ? WHOLE[id] ? { gone: true } : { dots: 0 } : undefined));
  // A patch as it stands: the plants already picked stripped of their fruit, or gone if it was the plant itself that was picked.
  function draw(p) {
    const E = EDIBLE[p.id], K = plantFor(p.id), left = leftAt(state, p), here = look().at(p.x, p.z), on = inSeason(p, here.t), whole = K.fixed || !K.fr;
    const season = p.always && !inMonths(here.t, E.when) ? { at: () => ({ ...here, t: (E.when[0] + E.when[1]) / 2, leaves: Math.max(here.leaves, 0.9), turn: 0 }) } : look();
    if (K.fixed && (!left || !on)) return null;
    const things = p.plants.map(([x, z, s], i) => {
      const gone = E.one1 ? 0 : i < E.n - left && on, more = { kind: K };
      if (E.one1) more.dots = Math.round((K.shape[1].dots ?? 1e6) * left / E.n); else if (gone) { if (whole) { if (!SNIPPED[p.id] && (K.fixed || K.die)) more.gone = true; } else more.dots = 0; }
      return [x, z, s, E.plant, more];
    });
    return bakeNow(things, season);
  }
  const lookOf = p => `${leftAt(state, p)}|${Math.round(monthAt(p.x, p.z) * 4)}`;
  function drop(p) { const d = drawn.get(p); if (d.mesh) { scene.remove(d.mesh); d.mesh.geometry.dispose(); } drawn.delete(p); }
  function show(p) { if (drawn.has(p)) drop(p); const mesh = draw(p); if (mesh) scene.add(mesh); drawn.set(p, { mesh, look: lookOf(p) }); }

  const ready = p => leftAt(state, p) > 0 && inSeason(p, monthAt(p.x, p.z));
  // What can be picked within r metres of a spot: { p } a patch, or { plant } one of the undergrowth (`wild`: on foot); or null.
  function near(x, z, r, wild = true) {
    let best = null, far = r;
    for (const p of patchesNear(x, z, r + 2)) if (ready(p)) for (const [px, pz] of p.plants) { const d = Math.hypot(px - x, pz - z) - 0.3; if (d < far) { far = d; best = { p, id: p.id, x: px, z: pz }; } }
    if (best || !wild) return best;
    for (const q of plantsBy(x, z, r)) {
      const E = EDIBLE[q[3]], K = LOW[q[3]];
      if (!E || E.plant !== q[3] || wasPicked(q[0], q[1]) || !inMonths(monthAt(q[0], q[1]), E.when)) continue;
      const see = showing(K, look().at(q[0], q[1]));
      if (see && (!K.fr || see.fruit)) return { plant: q, id: q[3], x: q[0], z: q[1] };
    }
    return null;
  }
  const words = o => EDIBLE[o.id].one.replace(/^(?!ʻ)./, c => c.toLowerCase());
  const plus = n => n.pay ? ` ${n.n} plants in your field guide: ${n.pay} caps.` : '';
  // One handful of what near() found. Returns what came of it (forage.js pickFrom), or null.
  function pick(o) {
    const p = o.p ?? { id: o.id, x: o.x, z: o.z, key: wildKey(o.plant[0], o.plant[1]), always: true };
    if (o.plant) {                                     // one bush, one handful: as a patch that is down to its last
      for (const k in state.picked) if (k[0] === 'b' && (state.odo ?? 0) - state.picked[k][1] >= REGROW) delete state.picked[k];
      if (have(state, EDIBLE[o.id].as ?? o.id) < MOST) (state.picked ??= {})[p.key] = [EDIBLE[o.id].n - 1, Math.round(state.odo ?? 0)];
    }
    const got = pickFrom(state, p, monthAt(o.x, o.z));
    if (!got) return null;
    if (got.full) { toast(`Your bag has all the ${words(o)} it can hold (${MOST} handfuls). Eat some, or cook something.`, 3.5); return got; }
    if (o.plant) { if (!SNIPPED[o.id]) strip(o.plant, !!WHOLE[o.id]); } else show(p);
    sound.forage?.(EDIBLE[o.id].tags[0]);
    const new_ = learn(state, keyOf(p), map, monthAt(o.x, o.z)), E = EDIBLE[got.id];
    if (got.first) toast(`${got.name}. ${plantFor(o.id).note} ${E.eat ? 'Eat them as they are, or cook with them.' : E.tags.some(t => t === 'tea' || t === 'hip' || t === 'ade') ? 'For a pot of tea: the bag, Food, sat by a stove.' : 'For the pot: the bag, Food, by a stove.'}${new_ ? plus(new_) : ''}`, 7);
    else toast(`${got.name} · ${got.have} in the bag${got.left && o.p ? ` · ${got.left} more here` : ''}${new_ ? plus(new_) : ''}`, 2);
    save();
    return got;
  }
  // What is growing right by you that the guide has not got yet: its key, or null.
  function unknown(x, z) {
    const has = k => state.flora?.[k], t = monthAt(x, z);
    for (const p of patchesNear(x, z, 2.6)) if (!has(keyOf(p)) && (drawn.get(p)?.mesh)) return keyOf(p);
    for (const q of plantsBy(x, z, 1.9)) if (!has(`p.${q[3]}`) && showing(LOW[q[3]], look().at(q[0], q[1]))) return `p.${q[3]}`;
    const f = look().at(x, z), side = size;
    if (!(f.snow > 0.2)) for (const q of flowersAt(Math.floor(x / side) * side, Math.floor(z / side) * side, side, f.life ?? t, biomeAt)) if (Math.hypot(q[0] - x, q[1] - z) < 1.8 && !has(`f.${q[2]}`) && entry(`f.${q[2]}`)) return `f.${q[2]}`;
    for (const n of treesNear(x, z, 3.4)) { const k = `t.${treeOf(world.TREES[n])}`; if (!has(k)) return k; }
    return null;
  }
  let due = 0, told = false;
  return {
    near, pick, words,
    // Each frame: the patches about are drawn; on foot (`walking`: free to look about), a plant stood by is named, one each time you stop.
    tick(x, z, dt, walking = false) {
      if ((due -= dt) <= 0) {
        due = 0.4;
        for (const p of drawn.keys()) if (Math.hypot(p.x - x, p.z - z) > GONE) drop(p);
        let made = 0;
        for (const p of patchesNear(x, z, SEEN)) if (made < 3 && drawn.get(p)?.look !== lookOf(p)) { show(p); made++; }   // a few at a time
        if (made === 3) due = 0;
      }
      if (!walking) { at.x = NaN; return; }
      if (!(Math.hypot(x - at.x, z - at.z) < (told ? 1.6 : 0.12))) { at.x = x; at.z = z; at.t = 0; told = false; return; }
      if (told || (at.t += dt) < STILL) return;
      told = true;
      const key = unknown(x, z), n = key && learn(state, key, map, monthAt(x, z));
      if (!n) return;
      sound.page?.();
      toast(`${n.entry.name}, ${n.entry.latin}.${n.entry.note ? ` ${n.entry.note}` : ''}${n.n === 1 ? ' It goes in your field guide (the Book): stand by something growing and you learn its name.' : plus(n)}`, 6);
      save();
    },
    // The patches you have picked before, for the map: a forager remembers where. { x, z, id, ready }
    remembered: () => (state.picked ? PATCHES.filter(p => state.picked[p.key]).map(p => ({ x: p.x, z: p.z, id: p.id, ready: ready(p) })) : []),
    inGuide: () => `${known(state)}/${GUIDE_KEYS.length}`,
    drawn,                                              // for check and for poking at
  };
}
export const patchIcon = id => { const t = EDIBLE[id].tags; return t.includes('mushroom') || t.includes('truffle') ? '🍄' : t.includes('nut') || t.includes('chestnut') ? '🌰' : t.includes('apple') ? '🍎' : t.includes('tropic') ? '🥭' : t.includes('berry') || t.includes('sour') ? '🫐' : '🌿'; };
