// Breakdowns on the trail, and the tool roll that fixes them (Finn, 2026-12-19: "breakdowns in the tool roll ... the name
// of the game being best day ever, and that shouldn't happen that much on the best day ever. So make it like possible,
// but also kind of a sparse occurrence"). Rules only: nothing here draws, so check.mjs rides it.
//
// What can go wrong: a flat (a thorn, or a pinch flat when the rim bottoms out on a landing), a snapped chain (a worn one,
// stamped on), the stem's bolts rattling loose on rough ground, a spoke snapping on a big landing. Most of it is earned:
// a cared-for bike on sensible tyre pressure goes about 100 km or more between troubles, and never two within 8 km. A new save
// rides its first 8 km without any. Free build has none, and the settings screen can turn them off.
//
// The fix is in the tool roll (a multitool, tyre levers, a mini pump, a chain tool and a spoke key, bought once) and what
// it is used up on: tubes, patches, quick links and spare spokes, sold at every workshop. Without the right things you
// can ride it gently, walk it, or get to a workshop, which sorts it for a couple of caps.
import { PARTS } from './catalogue.js';
import { quest } from './pay.js';

export const ROLL_PRICE = 14, TUBE_PRICE = 3, PATCH_PRICE = 3, PATCHES_IN = 6, LINK_PRICE = 2, LINKS_IN = 2, SPOKE_PRICE = 2, SPOKES_IN = 3;
export const GAP = 8000;        // metres between one breakdown being fixed and the next, at least
export const GRACE = 8000;      // metres a new save rides before the first
export const freshKit = () => ({ roll: false, tubes: 0, patches: 0, links: 0, spokes: 0, plugs: 0, sealant: 0, valves: 0 });
export const PLUG_PRICE = 2, PLUGS_IN = 3;
export const kitOf = state => (state.toolkit ??= freshKit());
export const on = state => !state.free && state.settings?.breakdowns !== false;

// The troubles: what they are called and what a workshop charges to put them right.
export const TROUBLE = {
  flat: { name: where => `${where} flat`, shop: 2, blurb: where => `The ${where} tyre is flat. It still rolls, slowly and squirming, and a hard landing on it will dent the rim.` },
  chain: { name: () => 'snapped chain', shop: 2, blurb: () => 'The chain has snapped: the pedals spin and nothing happens. You can scoot it along at a walk.' },
  loose: { name: () => 'loose stem', shop: 1, blurb: () => 'The stem bolts have rattled loose: the bars twist in it and the steering goes vague.' },
  spoke: { name: where => `broken ${where} spoke`, shop: 3, blurb: where => `A ${where} spoke has snapped and the wheel has gone out of true: it rubs the brakes.` },
};
export const troubleName = t => t && (t.burp ? `${t.where} tyre burped soft` : TROUBLE[t.kind].name(t.where));

function start(state, kind, where) {
  state.trouble = { kind, where };
  state.troubleAt = state.odo;
  return state.trouble;
}
// Put right: the metres to the next one count from here, not from when it went (a flat ridden on for miles used them up).
export function mended(state) {
  state.trouble = null;
  state.troubleAt = state.odo;
}
const clear = state => on(state) && !state.trouble && state.odo >= GRACE && state.odo - (state.troubleAt ?? -Infinity) >= GAP;

// Riding along: metres ridden this step, and how. tyres and chain are the fitted parts' condition (0 to 1).
// Chances are per kilometre: a puncture about one in 200 km on good tyres (Finn, 2026-12-21: "Make rear flats happen less"; it was 100) (three times as likely on perished ones, more
// on gravel and rock, less on tarmac and grass); a loose stem one in 100 km of shaking ground; a snapped chain only on a
// chain worn under 35%, stood on hard (one in 3 km of that), or under 20% at any pedalling (one in 10 km).
export const PER_KM = { puncture: 1 / 200, loose: 1 / 100, chainStood: 1 / 3, chainWorn: 1 / 10 };
export function rideOn(state, metres, { surface = 'dirt', pedal = 0, stand = 0, chatter = 0, tyres = 1, chain = 1 } = {}, rand = Math.random) {
  if (!(metres > 0) || !clear(state)) return null;
  const km = metres / 1000, ground = { gravel: 1.5, rock: 1.5, road: 0.7, grass: 0.5, mud: 0.8, water: 0, sand: 0.2, wetsand: 0.2 }[surface] ?? 1;
  const tl = tubeless(state);
  if (tl) tl.sealant = Math.max(0, tl.sealant - metres);
  if (rand() < PER_KM.puncture * km * ground * (tyres < 0.4 ? 3 : 1)) {
    const where = rand() < 0.6 ? 'rear' : 'front';
    if (tl && tl.sealant > 0 && rand() < SEALS) return { sealed: where };   // hiss, spray, and the sealant plugs it: ride on
    return start(state, 'flat', where);
  }
  if (chatter > 4 && rand() < PER_KM.loose * km) return start(state, 'loose');
  const snap = chain < 0.2 && pedal > 0.3 ? PER_KM.chainWorn : chain < 0.35 && pedal > 0.5 && stand ? PER_KM.chainStood : 0;
  if (snap && rand() < snap * km) return start(state, 'chain');
  return null;
}

// A landing: a rim strike well past what the tyre can take (PINCH_OVER m/s past rimHit, tune.js) pinches the tube one time in
// PINCHES (the back wheel more often), and a landing well past what the wheels are built for can snap a spoke (strength is
// wheelStrength() of the build). A spoke knocks the wheel out of true. Ridden hard, a bike strikes a rim about once a
// kilometre: any strike used to flat it a quarter of the time, a flat every 5 km (Finn, 2026-12-21: "Make rear flats happen less").
// However big the landing, a spoke goes at most one time in 1 / SPOKES (Finn, 2026-12-26: "sometimes ever so often you like break a rim or
// whatever ... or get a flat, but not super frequently"; a 10 m/s one was one in six).
export const PINCH_OVER = 1.5, PINCHES = 0.04, SPOKES = 0.04;
export function landed(state, { impact = 0, rimStrike = false, rimHit = 0, strength = 1 } = {}, rand = Math.random) {
  if (!clear(state)) return null;
  const tl = tubeless(state);
  if (rimStrike && impact > rimHit + PINCH_OVER && rand() < (tl ? BURPS[tl.kind] : PINCHES)) {           // tubeless has no tube to pinch, but the bead can burp air out
    const t = start(state, 'flat', rand() < 0.65 ? 'rear' : 'front');
    if (tl) t.burp = true;
    return t;
  }
  if (impact > 6.5 && rand() < Math.min(SPOKES, 0.05 * (impact - 6.5)) / strength) {
    state.true = Math.min(state.true ?? 1, 0.55);
    return start(state, 'spoke', rand() < 0.65 ? 'rear' : 'front');
  }
  return null;
}

// What a trouble does to the bike's numbers (tune.js's tuneFor), on a copy. A flat back tyre drags and squirms and has no
// cushion, so the rim bottoms out at once; a flat front drags less but washes out in corners and steers like a barrow. A
// snapped chain drives nothing (physics.js: snapped). A loose stem makes the steering slow and vague.
export function troubled(tune, t, tl) {
  if (!t && !tl) return tune;
  const out = { ...tune };
  if (tl) out.rollLoose *= ROLLS_TUBELESS;
  if (!t) return out;
  if (t.kind === 'flat') {
    const back = t.where === 'rear';
    out.rollHard *= back ? 4 : 2.5; out.rollLoose *= back ? 3 : 2;
    out.gripHard *= back ? 0.75 : 0.6; out.gripLoose *= back ? 0.7 : 0.55;
    out.rimHit = 1.2; out.soft *= 1.6;
    if (!back) out.quick *= 0.65;
  }
  if (t.kind === 'chain') out.snapped = true;
  if (t.burp) { out.rollHard /= 2; out.rollLoose /= 1.6; }                  // burped soft, not off the rim
  if (t.kind === 'loose') out.quick *= 0.55;
  return out;
}

// The ways to fix the trouble with what is carried: [{ id, label, note, ok, minutes }]. ok false says what's missing.
export function fixes(state) {
  const t = state.trouble, k = kitOf(state), roll = k.roll, out = [];
  if (!t) return out;
  const need = what => `you need ${what}`, big = PARTS.pump.some(p => p.id !== 'none' && p.id === state.build?.pump), quick = m => big ? Math.ceil(m / 2) : m;   // a frame pump on the bike: it does the tool roll's little one's work, in half the time
  if (t.kind === 'flat' && t.burp) {
    out.push({ id: 'pump', label: 'Pump it back up', minutes: quick(3), ok: roll || big, note: roll || big ? 'The bead burped some air; the sealant reseats it' : need('a tool roll or a frame pump') });
    return out;
  }
  if (t.kind === 'flat' && tubeless(state)) out.push({ id: 'plug', label: 'Plug the hole and pump it up', minutes: quick(4), ok: (roll || big) && k.plugs > 0,
    note: !roll && !big ? need('a tool roll or a frame pump') : k.plugs ? `${k.plugs} plug${k.plugs > 1 ? 's' : ''} left · stays tubeless` : need('tyre plugs') });
  if (t.kind === 'flat') {
    out.push({ id: 'tube', label: 'Put in a spare tube', minutes: big ? 6 : 8, ok: roll && k.tubes > 0,
      note: !roll ? need('a tool roll (levers and a pump)') : k.tubes ? `${k.tubes} tube${k.tubes > 1 ? 's' : ''} carried` : need('a spare tube') });
    out.push({ id: 'patch', label: 'Patch the tube', minutes: big ? 13 : 15, ok: roll && k.patches > 0,
      note: !roll ? need('a tool roll') : k.patches ? `${k.patches} patches left · slower, but it saves a tube` : need('a patch kit') });
  }
  if (t.kind === 'chain') {
    out.push({ id: 'link', label: 'Join it with a quick link', minutes: 5, ok: roll && k.links > 0,
      note: !roll ? need('a tool roll (the chain tool)') : k.links ? `${k.links} quick link${k.links > 1 ? 's' : ''} carried` : need('a quick link') });
    out.push({ id: 'pin', label: 'Take out the broken link and pin it', minutes: 12, ok: roll,
      note: !roll ? need('a tool roll (the chain tool)') : 'A link shorter: the chain wears 15% more, and it holds' });
  }
  if (t.kind === 'loose') out.push({ id: 'tighten', label: 'Line up the bars and tighten the stem', minutes: 2, ok: roll, note: roll ? 'The multitool, 5 mm' : need('a tool roll (the multitool)') });
  if (t.kind === 'spoke') {
    out.push({ id: 'spoke', label: 'Fit a spare spoke and true the wheel', minutes: 15, ok: roll && k.spokes > 0,
      note: !roll ? need('a tool roll (the spoke key)') : k.spokes ? `${k.spokes} spare spokes · the wheel comes back 90% true` : need('a spare spoke') });
    out.push({ id: 'open', label: 'True it round the gap as best you can', minutes: 6, ok: roll, note: roll ? 'The spoke key: about 80% true, enough to stop it rubbing' : need('a tool roll (the spoke key)') });
  }
  return out;
}

// What you haven't got for it, when none of the fixes can be done here: [the thing the fix is done with, what sells it], for one clear sentence.
export function lacking(state) {
  const t = state.trouble, k = kitOf(state);
  if (!t || fixes(state).some(o => o.ok)) return null;
  if (!k.roll) return { need: { flat: t.burp ? 'a pump' : 'tire levers and a pump', chain: 'a chain tool', loose: 'a multitool', spoke: 'a spoke key' }[t.kind], from: `It’s in the tool roll: ${ROLL_PRICE} caps at any workshop.` };
  return { need: 'a spare tube or a patch kit', from: `${TUBE_PRICE} caps at any workshop.` };      // (with the roll, a flat is the only one that can still want something)
}

// Fix it: uses up what the fix takes. Returns what was done, in words, or null if it can't be.
export function fix(state, id) {
  const f = fixes(state).find(o => o.id === id), k = kitOf(state), t = state.trouble;
  if (!f?.ok) return null;
  if (id === 'tube') { k.tubes--; untubeless(state); }   // a tube in a tubeless tyre: tubed again until it's set up again
  if (id === 'patch') { k.patches--; untubeless(state); }
  if (id === 'plug') k.plugs--;
  if (id === 'link') k.links--;
  if (id === 'pin') { const c = state.build.chain; if (c in state.owned.chain) state.owned.chain[c] = Math.max(0.15, state.owned.chain[c] - 0.15); }
  if (id === 'spoke') { k.spokes--; state.true = Math.max(state.true ?? 1, 0.9); }
  if (id === 'open') state.true = Math.max(state.true ?? 1, 0.8);
  mended(state);
  state.fixed = (state.fixed || 0) + 1;
  return `${f.label}: ${f.minutes} minutes by the trail, and you're riding again.`;
}

// A workshop puts it right for a few caps (a new tube, a link, a spoke, trued), or for nothing if you're broke.
export function shopFix(state) {
  const t = state.trouble;
  if (!t) return 0;
  const pay = Math.min(state.caps, TROUBLE[t.kind].shop);
  state.caps -= pay;
  if (t.kind === 'spoke') state.true = Math.max(state.true ?? 1, 0.95);
  mended(state);
  return pay;
}

// ---- Tubeless (Finn, 2026-12-19: "You should also be able to have tubeless"; then "add tubeless. make it so you gotta get
// sealant or find it. same with stems. be able to have a spare tube as well") ----
// Wheels are set up tubeless at a workshop or on the home workbench, with sealant and valves you bring: a bottle of sealant
// (both tyres) and, for a tubeless-ready rim and tyre, a pair of tubeless valve stems. Both are sold (sealant at every
// workshop, valves at the co-op, the bike shop and the framebuilder) and lie about in the woods. Tubeless-ready is the
// catalogue's own `tubeless` on the rim and the tyre; any other pair gets the old split-tube trick: a
// split 20" tube as rim strip, its own valve, and the sealant. It works, but burps air more readily. Either way there's no
// tube to pinch on a rim strike (it can burp instead), the sealant seals most thorns before you notice, and the tyre rolls
// a little easier with no tube rubbing inside it. Sealant dries out over about 60 km; a bottle tops it up, anywhere with
// the tool roll. Change the tyres or the rims, or put a tube in by the trail, and the setup goes (the valves come back
// to the tool roll; the sealant is lost).
export const TUBELESS_PRICE = 3, SPLIT_PRICE = 2, TOPUP_PRICE = 1, SEALANT_PRICE = 3, VALVES_PRICE = 3, SEALANT_LASTS = 60000;
export const SEALS = 0.85, BURPS = { ready: 0.01, split: 0.03 };
export const tubelessKind = (rim, tyre) => rim?.tubeless && tyre?.tubeless ? 'ready' : 'split';
export const sellsValves = kind => ['coop', 'shop', 'frames'].includes(kind);
// The setup going: tubed again. A tubeless-ready setup's valves come out and go back in the tool roll.
function untubeless(state) {
  if (state.tubeless?.kind === 'ready') kitOf(state).valves = (kitOf(state).valves || 0) + 1;
  state.tubeless = null;
}
// The setup on the bike now, or null (and forgotten) if the tyres or rims have changed since.
export function tubeless(state) {
  const t = state.tubeless;
  if (t && (t.tyres !== state.build.tyres || t.rims !== state.build.rims)) untubeless(state);
  return state.tubeless || null;
}
export function setTubeless(state, kind) {
  state.tubeless = { tyres: state.build.tyres, rims: state.build.rims, kind, sealant: SEALANT_LASTS };
  if (state.trouble?.kind === 'flat') mended(state);
}
// What setting these wheels up takes that isn't in the bag, in words ([] when it can be done).
export function setupMissing(state, rim, tyre) {
  const k = kitOf(state), out = [];
  if (!(k.sealant > 0)) out.push('a bottle of sealant');
  if (tubelessKind(rim, tyre) === 'ready' && !(k.valves > 0)) out.push('a pair of tubeless valves');
  return out;
}
// Set them up, using the sealant and (tubeless-ready) the valves. Returns the kind, or null if something is missing.
export function setUp(state, rim, tyre) {
  if (setupMissing(state, rim, tyre).length) return null;
  const k = kitOf(state), kind = tubelessKind(rim, tyre);
  k.sealant--;
  if (kind === 'ready') k.valves--;
  setTubeless(state, kind);
  return kind;
}
// A bottle into the tyres: the sealant is fresh again. Needs the tool roll (a valve core tool and the pump) by the trail.
export function topUp(state) {
  const k = kitOf(state), tl = tubeless(state);
  if (!tl || !(k.sealant > 0)) return false;
  k.sealant--;
  tl.sealant = SEALANT_LASTS;
  return true;
}
export const ROLLS_TUBELESS = 0.96;   // rolling drag off-road, with no tube inside

// ---- Other riders broken down by the trail (riders.js has them) ----
// What they need, and what you could give: a tube or a patch, a quick link (with your chain tool) or a spare chain from
// your parts, a tyre from your parts that fits their wheels (or a patch to boot the slash), or the loan of a multitool.
export const NEEDS = {
  flat: { says: "Flat, and I've used my only tube. You haven't got a spare, have you?" },
  chain: { says: "Snapped my chain on the climb. I've got no chain tool, no link, nothing." },
  tyre: { says: "Sliced the sidewall on a rock. The tube just bulges out of it." },
  loose: { says: "My bars have twisted round in the stem and I left the multitool at home." },
};
export const NEED_KINDS = Object.keys(NEEDS);
// Spare parts: owned, and not the one on your own bike. fits limits it (a tyre for their wheel size).
const spare = (state, slot, fits = () => true) => Object.keys(state.owned[slot] ?? {})
  .filter(id => id !== state.build[slot] && fits(PARTS[slot].find(p => p.id === id)));
export function helps(state, need, wheel) {
  const k = kitOf(state), roll = k.roll, out = [];
  if (need === 'flat') {
    if (k.tubes > 0) out.push({ id: 'tube', label: 'Give them a spare tube', note: `${k.tubes} carried` });
    if (k.patches > 0 && roll) out.push({ id: 'patch', label: 'Patch their tube, with your pump', note: `${k.patches} patches left` });
  }
  if (need === 'chain') {
    if (k.links > 0 && roll) out.push({ id: 'link', label: 'Join it with your chain tool and a quick link', note: `${k.links} links carried` });
    const c = spare(state, 'chain')[0];
    if (c) out.push({ id: 'part', slot: 'chain', part: c, label: `Give them a chain: your ${PARTS.chain.find(p => p.id === c).name}`, note: 'From your parts' });
  }
  if (need === 'tyre') {
    const t = spare(state, 'tyres', p => !!p?.fit?.[wheel])[0];
    if (t) out.push({ id: 'part', slot: 'tyres', part: t, label: `Give them a tyre: your ${PARTS.tyres.find(p => p.id === t).name}`, note: `A ${wheel}" tyre from your parts` });
    if (k.patches > 0) out.push({ id: 'boot', label: 'Boot the slash with a patch', note: 'It gets them home' });
  }
  if (need === 'loose' && roll) out.push({ id: 'tool', label: 'Lend them your multitool', note: 'Two minutes and they are off' });
  return out;
}
export const HELP_PAY = quest(4);
// Help them: what it uses up, and what they give back: caps, and now and then a beer or a part from their bag.
export function help(state, h, rand = Math.random) {
  const k = kitOf(state);
  if (h.id === 'tube') k.tubes--;
  if (h.id === 'patch' || h.id === 'boot') k.patches--;
  if (h.id === 'link') k.links--;
  if (h.id === 'part') { delete state.owned[h.slot][h.part]; if (h.slot === 'brakeHousing') delete state.owned.shiftHousing[h.part]; }
  state.helped = (state.helped || 0) + 1;
  const pay = HELP_PAY + (h.id === 'part' ? quest(4) : 0);
  state.caps += pay;
  const r = rand(), extra = r < 0.3 ? 'beer' : r < 0.55 ? 'part' : null;
  if (extra === 'beer') state.beers = (state.beers || 0) + 1;
  return { pay, extra };
}
