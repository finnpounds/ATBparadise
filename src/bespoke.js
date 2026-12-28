// Matt and what he makes (Finn, 2026-12-24: add Matt "as like a character in the game, as the maker of all the PDOX stuff. And he's like super
// cool and edgy and different, or like at least other people call him that, and he's just, you know, making cool bespoke clothes in the game";
// PDOX, short for Paradox, is the kendama brand the two of them started; "just like call him Matt, you know": no surname anywhere).
// Everybody else has a word for him; he has a sewing machine. His shop is on College Avenue in Hollis, on The Big
// Ring, over the road from The Garment Rack (towns.js), and he works at a table outside it.
//
// Bespoke: you pick a cut and a cloth, pay half, ride WAIT metres while he sews it, and come back for it. PDOX's own shirts hang
// on the rail until you have them, and two one-offs a restock for whoever can't wait. Data and rules only, no rendering and no imports but the shop's: apparel.js takes the clothes from
// PIECES, mainstreet.js opens the counter, riderMesh.js has the cloths' prints, bespokeMesh.js draws his table.
//
// His name, the label's and how he looks are here and nowhere else.
export const MATT = { name: 'Matt', brand: 'PDOX',
  // Made up, not from a picture of him.
  who: { kit: { head: 'none', eyes: 'none', mouth: 'none', top: 'mc-work-ticking', over: 'none', hands: 'none', wrist: 'none', bottoms: 'jeans-rolled', socks: 'crew-white', shoes: 'boston-clogs', cleats: 'none', carry: 'none' },
    look: { skin: 2, hair: 'short', hairColor: 'dark', beard: 'none', height: 180 } },
  // Beside his door, facing the street; his table; his rail.
  x: -97.1, z: 11.3, facing: Math.PI, table: [-99.2, 11.9], rail: [-91.3, 12.2] };

// The cuts and the cloths are Claude's own, and so are the prices and the wait. draw: what riderMesh.js needs.
export const CUTS = {
  camp: { name: 'camp shirt', slot: 'top', kind: 'shirt', price: 14, note: 'Boxy, open at the neck, short in the body', draw: { sleeve: 0.38 } },
  work: { name: 'work shirt', slot: 'top', kind: 'shirt', price: 16, note: 'Long sleeves and a pocket that fits a multi-tool', draw: { sleeve: 0.95, patch: true } },
  tank: { name: 'tank', slot: 'top', kind: 'tank', price: 10, note: 'What is left of a shirt when you take the hot parts off', draw: { sleeve: 0 } },
  chore: { name: 'chore coat', slot: 'over', kind: 'jacket', price: 22, note: 'Three pockets. Goes over anything, or rolls up on the bars', draw: { sleeve: 0.95 } },
  shorts: { name: 'shorts', a: '', slot: 'bottoms', kind: 'baggies', price: 12, note: 'Cut wide so your knees can get on with it', draw: { len: 0.66 } },
  cap: { name: 'cycling cap', slot: 'head', kind: 'cycling', price: 8, note: 'Four panels and a brim, out of the ends', draw: {} },
};
// trim: the thread, the pockets and the collar. pattern: riderMesh.js's print.
export const CLOTHS = {
  quilt: { name: 'quilt', pattern: 'mc-quilt', trim: 0xf0e4c8, note: 'A bed quilt that had one good half' },
  ticking: { name: 'mattress ticking', pattern: 'mc-ticking', trim: 0x2b3a55, note: 'Striped, tough, and has already had a good rest' },
  curtain: { name: 'curtain', pattern: 'mc-curtain', trim: 0x8a3b1e, note: 'Big orange flowers, out of somebody\'s 1974' },
  gingham: { name: 'tablecloth', pattern: 'mc-gingham', trim: 0xf4f0e4, note: 'Check. The wine stain is on the inside' },
  tent: { name: 'tent', pattern: 'mc-tent', trim: 0x2b2b2e, note: 'Ripstop. It has been up more hills than either of us' },
  sail: { name: 'sailcloth', pattern: 'mc-sail', trim: 0xd9483b, note: 'Off a boat at Driftwood. Number and all' },
};
const idOf = (cut, cloth) => `mc-${cut}-${cloth}`;
export const PIECES = Object.entries(CUTS).flatMap(([cut, C]) => Object.entries(CLOTHS).map(([cloth, F]) => ({
  id: idOf(cut, cloth), slot: C.slot, brand: MATT.brand, name: `${F.name[0].toUpperCase()}${F.name.slice(1)} ${C.name}`, kind: C.kind, color: 0xffffff, pattern: F.pattern, trim: F.trim, price: C.price, ...C.draw,
  late: true, stock: 'maker' })));               // stock: sold by him alone, and on no other rack, rider or trail
// PDOX's own: the heavy tees and long sleeves and the colours they really come in, as a kendama shop lists them (kendamasenses.com, 2026-12-24).
// Colours read off the photos. art: the three lads in caps across the chest in silver or gold line, drawn over again by hand (riderMesh.js `artMaterial`), and
// on a long sleeve more of them down the outside of each arm.
export const SHIRTS = [['tee-pepper', 'tee, pepper and silver', 0x5e5e62, 0xeceef0], ['tee-spruce', 'tee, blue spruce and silver', 0x467d80, 0xeceef0], ['long-espresso', 'long sleeve, espresso and gold', 0x8a726c, 0xd8c98a], ['long-spruce', 'long sleeve, blue spruce and gold', 0x396c78, 0xd8c08a]]
  .map(([id, name, color, trim]) => ({ id: `pdox-${id}`, slot: 'top', brand: MATT.brand, name, kind: 'tee', color, trim, art: 'lads', sleeve: id.startsWith('long') ? 0.95 : 0.34, price: id.startsWith('long') ? 12 : 9, late: true, stock: 'maker' }));
// PDOX kendamas: the tama's colour in your own hands (activities.js) from then on. The colours are made up.
export const TAMAS = { black: ['black', 0x202024], spruce: ['blue spruce', 0x3f6a68], gold: ['gold', 0xd2a94a] };
// What the kendama mode has to pick from, for nothing (kenmode.js): kept in its own save.
export const KEN_TAMAS = { red: ['Red', 0xc23a3a], black: ['Black', 0x202024], spruce: ['Blue spruce', 0x3f6a68], gold: ['Gold', 0xd2a94a], sky: ['Sky', 0x6fb3dc], cream: ['Cream', 0xf0e8d4], orange: ['Orange', 0xe0762a], grape: ['Grape', 0x7a4fa3], moss: ['Moss', 0x6d8f3f], pink: ['Pink', 0xe88aa8] };
export const tamaColour = s => KEN_TAMAS[s.kenTama]?.[1] ?? TAMAS[s.bespoke?.tama]?.[1] ?? 0xc23a3a;
const NAME = Object.fromEntries([...SHIRTS, ...PIECES].map(p => [p.id, p])), low = id => NAME[id].name[0].toLowerCase() + NAME[id].name.slice(1);

// ---- Having something made ----
export const WAIT = 2400;                                  // metres ridden while he sews: about a mile and a half
export const HALF = id => Math.ceil(NAME[id].price / 2);   // paid when you ask, and again when you come for it
// state.bespoke (the rider's save): { id: what he is making you, due: state.odo when it is done, n: how many he has made you, met, tama: the kendama bought of him (TAMAS) }.
export const orders = s => s.bespoke ??= { id: null, due: 0, n: 0, met: false };
const book = s => s.bespoke ?? { id: null, due: 0, n: 0, met: false };
export const ready = s => !!book(s).id && s.odo >= book(s).due;
const wear = (s, id) => { (s.closet ??= []).push(id); s.kit = { ...s.kit, [NAME[id].slot]: id }; };

// His counter: [{ name, note, price, give(state), more? }]. more() is a second list, the cloths a cut comes in, and price then the least it costs.
export function counter(s, { turn, roll, miles }) {
  const b = book(s), have = new Set(s.closet ?? []), out = [];
  if (b.id) {
    if (!ready(s)) out.push({ name: `Your ${low(b.id)}, half sewn`, note: `Ready in about ${miles(b.due - s.odo)} miles of riding`, price: HALF(b.id), wait: `Not yet. Give it ${miles(b.due - s.odo)} more miles.` });
    else out.push({ name: `Your ${low(b.id)}`, note: 'Done. The other half, and it is yours · put on as you leave', price: HALF(b.id), done: 'It fits.', give: q => { const o = orders(q); wear(q, o.id); o.id = null; o.n++; } });
  }
  for (const p of SHIRTS) if (!have.has(p.id)) out.push({ name: `${p.brand} ${p.name}`, note: 'Heavy cotton, printed here · put on as you leave', price: p.price, give: q => wear(q, p.id) });
  out.push({ name: `${MATT.brand} kendama`, note: 'Plays like yours. Looks better doing it', price: 8, title: 'What colour tama?', more: () => Object.entries(TAMAS).filter(([id]) => id !== b.tama).map(([id, [name]]) => (
    { name: `${name[0].toUpperCase()}${name.slice(1)}`, note: 'Yours from the next time you play', price: 8, done: `One ${MATT.brand} kendama, ${name}. Go play it.`, give: q => { orders(q).tama = id; if (q.gear) delete q.gear.ken; } })) });
  // And two one-offs a restock.
  const rail = PIECES.filter(p => !have.has(p.id) && p.id !== b.id), hung = [];
  for (let k = 0; k < 2 && rail.length; k++) hung.push(rail.splice(Math.floor(roll() * rail.length), 1)[0]);
  for (const p of hung) { const key = `${turn}-maker-${p.id}`; if (!s.bought?.includes(key)) out.push({ key, name: p.name, note: 'On the rail, made for nobody yet · put on as you leave', price: p.price + 3, give: q => wear(q, p.id) }); }
  if (!b.id) for (const [cut, C] of Object.entries(CUTS)) {
    const cloths = Object.keys(CLOTHS).filter(f => !have.has(idOf(cut, f)));
    if (!cloths.length) continue;
    const half = HALF(idOf(cut, cloths[0]));
    out.push({ name: `Have ${C.a ?? 'a '}${C.name} made`, note: C.note, price: half, title: `${C.name[0].toUpperCase()}${C.name.slice(1)}, out of what?`, more: () => cloths.map(f => {
      const id = idOf(cut, f);
      return { name: CLOTHS[f].name[0].toUpperCase() + CLOTHS[f].name.slice(1), note: CLOTHS[f].note, price: half, done: `Half down. Ride ${miles(WAIT)} miles and come back for it.`, give: q => { const o = orders(q); o.id = id; o.due = q.odo + WAIT; } };
    }) });
  }
  return out;
}

// ---- What he says, and what they say ----
const HELLO = [
  'I just make shirts. This one was a curtain.', "Somebody told me I'm a movement. I've got one sewing machine.", 'Hold your arms out like you\'re on the bars. That\'s how I measure.',
  "People ask what it means. It's a pocket. It means you've got a pocket.", 'If the stripes line up it was on purpose. If they don\'t, also on purpose.', 'I leave the inside seams nice. Nobody sees them. I know, though.',
  'Bring it back if it rips. I like doing the second version.', 'No, there isn\'t a drop. You ask, I sew it, you ride off in it.', 'PDOX? Short for Paradox. It was kendamas first. The shirts got out of hand.'];
// The line he opens with: something to collect comes first, then his own things in turn. Remembers that you met.
export function says(s, on = {}) {
  const b = orders(s), first = !b.met;
  b.met = true;
  if (first) return "Hey, I'm Matt. Pick a cut, pick a cloth, go for a ride. It'll be done when you're back.";
  if (ready(s)) return `Yours is done. I moved the ${NAME[b.id].slot === 'bottoms' ? 'waist' : NAME[b.id].slot === 'head' ? 'brim' : 'pocket'} a little. You'll see why.`;
  if (b.id) return 'Still on the machine. Go ride something.';
  if (Object.values(on).some(id => NAME[id])) return b.n > 2 ? "You're wearing it in properly. That's the half I can't do." : 'Looks good on you. Get some mud on it.';
  b.k = ((b.k ?? -1) + 1) % HELLO.length;
  return HELLO[b.k];
}
// Everybody else, about him: riders passing on The Big Ring, now and then.
export const GOSSIP = [
  `Have you met Matt? At PDOX? He's so different.`, `Matt made me a shirt out of a tent. Who thinks like that?`, `That Matt at PDOX is so edgy. He said "morning" to me.`, `You know who's cool? Matt. Down on College Avenue. Don't tell him I said so.`,
  `They say Matt at PDOX doesn't follow fashion. I asked him. He said "what fashion?"`, `Matt's stuff is really out there. It's on College Avenue.`];
// And about something of his that you have on.
export const ADMIRED = [`Is that ${MATT.brand}? So edgy.`, `${MATT.brand}! He's on another level, that guy.`, 'Matt made that, didn\'t he. You can tell. Nobody else would.', 'Bold. Very Matt.'];
