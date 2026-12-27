// The legends (Finn, 2026-12-21: "a few special animals ... when you see the horse, you should know that horse has like aura. And if you
// take a photograph ... it puts a secondary objective to take that photo back and put it up in your house ... some kind of bonus or a
// trophy"). One to four on every island, each the only one of its kind: who they are, where each lives (searched for on the finished
// ground after everything else is placed, no dice of the world's, so nothing moves), and the rules: seen, photographed, hung at home.
// No rendering; legendMesh.js draws them, main.js runs them. A new island wants a line here (check.mjs says so).
import { MAP_ID } from './maps.js';
import { dice } from './herds.js';

// kind: which body legendMesh.js gives it. want: the ground it keeps to ('open', 'high', 'shore', 'woods', 'town', 'snow' on a glacier); biome: the country,
// where the map has it. h: how tall it stands (for the camera). aura: its glow's colour. rumour: what's said of it before you've met.
export const LEGENDS = [
  { id: 'crumb', map: 'tutorial', kind: 'tinycat', name: 'Crumb', what: 'the smallest cat in Little Ringham', want: 'town', h: 0.3, aura: 0xffd27a,
    rumour: 'Somebody saw a cat no bigger than a biscuit, sat on a stump near town.', say: 'A whole cat, and it would fit in a coffee mug. It looks at you as if it owns the island.' },
  { id: 'sundance', map: 'paradise', kind: 'mustang', name: 'Sundance', what: 'a golden mustang', want: 'open', h: 1.9, aura: 0xffc94d, coat: 'palomino',
    rumour: 'A gold mustang runs loose in Paradise Valley. Nobody has ever got a rope near her.', say: 'She shines like a new chainring. No brand, no halter, never has had.' },
  { id: 'button', map: 'paradise', kind: 'tinycat', name: 'Button', what: 'a tiny tuxedo cat', want: 'woods', h: 0.3, aura: 0xffd27a, coat: 'tuxedo',
    rumour: 'A tiny cat in a dinner jacket has been seen in the woods, dressed for something.', say: 'Black tie, white gloves, about as tall as a bottle cage.' },
  { id: 'moss', map: 'ridgegap', kind: 'moose', name: 'Old Moss', what: 'the biggest moose in the hills', want: 'shore', h: 2.6, aura: 0xd9ff9a,
    rumour: 'Old Moss has been wading the ponds since before the mill shut. Give him room.', say: 'Antlers as wide as a pair of handlebars end to end, and then again. He has seen you. He does not mind.' },
  { id: 'bigtom', map: 'ridgegap', kind: 'bigcat', name: 'Big Tom', what: 'an enormous tomcat', want: 'town', h: 1.25, aura: 0xffc46b, coat: 'tabby',
    rumour: 'The mill cat got big. Then it kept going.', say: 'He is the size of a Labrador and he is purring. You can feel it in your bottom bracket.' },
  { id: 'samson', map: 'bridges', kind: 'clydesdale', name: 'Samson', what: 'a Clydesdale', want: 'open', h: 2.4, aura: 0xffd27a, coat: 'bay',
    rumour: 'They say one horse hauled every beam of the covered bridges, and that he never left.', say: 'Eighteen hands and feet like dinner plates, every feather of them clean. The ground knows when he moves.' },
  { id: 'blizzard', map: 'bridges', kind: 'owl', name: 'Blizzard', what: 'a snowy owl', want: 'open', h: 1.5, aura: 0xcfeaff,
    rumour: 'A snowy owl came down from the north one winter and liked it here.', say: 'Yellow eyes, first one way, then all the way round the other.' },
  { id: 'zephyr', map: 'fourwinds', kind: 'mustang', name: 'Zephyr', what: 'a silver mustang stallion', want: 'open', biome: /Golden|Bluff/, h: 1.95, aura: 0xcfe6ff, coat: 'silver',
    rumour: 'A silver stallion runs the hills over the Headlands. The wind comes up when he does.', say: 'Silver, with a mane that moves when there is no wind. He looks straight at you, and he does not look away first.' },
  { id: 'kaiser', map: 'fourwinds', kind: 'ibex', name: 'Kaiser', what: 'a great old ibex', want: 'high', biome: /Hochalm|Krummholz|Lärchenwald/, h: 1.6, aura: 0xffe2a0,
    rumour: 'High on the Nordkette there is an ibex with horns longer than your top tube.', say: 'The lifts were built round him. He was here first and he will tell you so.' },
  { id: 'kumo', map: 'fourwinds', kind: 'crane', name: 'Kumo', what: 'a red-crowned crane', want: 'shore', biome: /Momiji|Birch|Tea|Sugi/, h: 1.6, aura: 0xffe0ea,
    rumour: 'A crane dances by the water in the east. Seeing it is worth a thousand years, or at least a good weekend.', say: 'White as paper, a red crown, and every so often, for nobody in particular, it dances.' },
  { id: 'colonel', map: 'fourwinds', kind: 'bigcat', name: 'The Colonel', what: 'the largest cat in Hollis', want: 'town', h: 1.3, aura: 0xffc46b, coat: 'ginger',
    rumour: 'The college has a cat. The cat, it is said, has the college.', say: 'Traffic goes round him. It always has.' },
  { id: 'bigole', map: 'driftless', kind: 'clydesdale', name: 'Big Ole', what: 'a Belgian draft horse', want: 'open', h: 2.4, aura: 0xffc94d, coat: 'belgian',
    rumour: 'Big Ole has not lost a pulling contest since the county fair began. Uff da.', say: 'A ton of blond horse. He would pull your bike, your trailer and the hill.' },
  { id: 'thunder', map: 'driftless', kind: 'bison', name: 'Thunder', what: 'the last bison of the coulees', want: 'open', h: 2.0, aura: 0xffb066,
    rumour: 'One bison is left on the ridges. On a still day you hear him before you see him.', say: 'The prairie used to be full of these. He carries himself as if it still is.' },
  { id: 'admiral', map: 'fellsisland', kind: 'bigcat', name: 'The Admiral', what: 'a very large harbour cat', want: 'town', h: 1.25, aura: 0xcfe6ff, coat: 'grey',
    rumour: 'The Admiral inspects every boat into Fells Harbour, and has turned some back.', say: 'Grey, vast and unimpressed. You find you have stood up straighter.' },
  { id: 'oldblue', map: 'fellsisland', kind: 'heron', name: 'Old Blue', what: 'a great blue heron', want: 'shore', h: 1.5, aura: 0x9fd0ff,
    rumour: 'There is a heron by the reservoirs that has not moved since spring. Or so it wants the fish to think.', say: 'Perfectly still, and somehow it is still the most stylish thing on the island.' },
  { id: 'ghost', map: 'fellsisland', kind: 'whitestag', name: 'The Ghost of the Fells', what: 'a white stag', want: 'woods', h: 2.1, aura: 0xbfe4ff,
    rumour: 'A white stag walks in the Fells. Most people who say so are not believed.', say: 'White from nose to tail, and not in any hurry. The woods go quiet round him.' },
  { id: 'biscuit', map: 'fellsisland', kind: 'tinycat', name: 'Biscuit', what: 'a very small ginger cat', want: 'town', h: 0.3, aura: 0xffc46b, coat: 'ginger',
    rumour: 'There is a ginger cat about town you could lose in a cycling cap.', say: 'Very small. Very ginger. Extremely sure of itself.' },
  { id: 'morag', map: 'highland', kind: 'highlandcow', name: 'Morag', what: 'a golden Highland cow', want: 'open', h: 1.9, aura: 0xffc04d,
    rumour: 'Morag has the finest fringe in the isles. There are postcards.', say: 'Under all that hair there is a cow, and she knows exactly how good it looks.' },
  { id: 'donner', map: 'highland', kind: 'reindeer', name: 'Donner', what: 'a reindeer', want: 'high', h: 2.0, aura: 0xffd9d0,
    rumour: 'A reindeer has been on the hill all year. Nobody asks what he does in December.', say: 'Snow-white ruff, and antlers like a candlestick. Is his nose red? It is a bit red.' },
  { id: 'iolaire', map: 'highland', kind: 'eagle', name: 'Iolaire', what: 'a white-tailed eagle', want: 'shore', h: 1.6, aura: 0xffe2a0,
    rumour: 'The sea eagles were gone for sixty years. One of them came home.', say: 'A barn door with a beak. She opens her wings and takes up most of the sky.' },
  { id: 'oldking', map: 'redwood', kind: 'elk', name: 'The Old King', what: 'a Roosevelt elk', want: 'open', h: 2.5, aura: 0xffd27a,
    rumour: 'The Old King holds the meadows below the big trees. The herd goes where he looks.', say: 'Seven points a side. The big trees are the only things here that do not look up to him.' },
  { id: 'nell', map: 'redwood', kind: 'condor', name: 'Nine-Foot Nell', what: 'a California condor', want: 'high', h: 1.6, aura: 0xffb066,
    rumour: 'Nine-Foot Nell sits up on the ridge in the fog, drying her wings.', say: 'Nine and a half feet, tip to tip. She would like you to know she was rounding down.' },
  { id: 'obsidian', map: 'volcano', kind: 'mustang', name: 'Obsidian', what: 'a black stallion', want: 'open', h: 1.95, aura: 0xff7a3a, coat: 'black',
    rumour: 'A black horse came down off Mount Ember one night, and there was no ash on him.', say: 'Black as the flows, and the edges of him look lit from inside.' },
  { id: 'rosa', map: 'volcano', kind: 'flamingo', name: 'Rosa', what: 'a flamingo', want: 'shore', h: 1.5, aura: 0xff9fc0,
    rumour: 'One flamingo, no flock. She says the sand suits her.', say: 'Pink against the black sand, on one leg, on purpose.' },
  { id: 'conte', map: 'strade', kind: 'peacock', name: 'Il Conte', what: 'a white peacock', want: 'open', h: 1.7, aura: 0xf4ecff,
    rumour: 'The Count wanders the vineyards in white. He has no title and no one has dared to ask.', say: 'He waits until you are looking. Then he opens the whole tail.' },
  { id: 'briciola', map: 'strade', kind: 'tinycat', name: 'Briciola', what: 'a crumb of a cat', want: 'town', h: 0.3, aura: 0xffd27a, coat: 'calico',
    rumour: 'A calico cat the size of an espresso cup runs Castelbianco.', say: 'Briciola means crumb. The crumb is washing one paw and will be with you shortly.' },
  { id: 'snowdrop', map: 'fattire', kind: 'whitereindeer', name: 'Snowdrop', what: 'a pure white reindeer', want: 'snow', h: 2.0, aura: 0xc4ecff,
    rumour: 'Something white walks about up on the ice, and it is not the wind.', say: 'White as the glacier and twice as calm. How she got to a tropical island is her business.' },
  { id: 'coconut', map: 'fattire', kind: 'tinycat', name: 'Coconut', what: 'a cat the size of a coconut', want: 'town', h: 0.3, aura: 0xffe0a0, coat: 'cream',
    rumour: 'One of the coconuts in town blinks.', say: 'You were about to step over it. It has whiskers.' },
  { id: 'lantern', map: 'wheelhouse', kind: 'whitestag', name: 'Lantern', what: 'a white stag', want: 'woods', h: 2.0, aura: 0xffd98a,
    rumour: 'On the south hill a white stag walks between the lamps. Some say the lamps came second.', say: 'Moss on one antler and a bell he never rings. He looks at the bike first, then at you.' },
  { id: 'fuse', map: 'wheelhouse', kind: 'bigcat', name: 'Fuse', what: 'the transit hall cat', want: 'town', h: 1.25, aura: 0xffc46b, coat: 'grey',
    rumour: 'Every machine in town has been switched off by the same cat, sitting on it.', say: 'As big as a gearbox and about as warm. Fuse has inspected your work and will allow it.' },
  { id: 'later', map: 'homespoke', kind: 'owl', name: 'Later', what: 'a snowy owl', want: 'woods', h: 1.5, aura: 0xf2dcae,
    rumour: 'There is an owl in the woods called Later. People say goodbye to her by name.', say: 'She looks at you, and then all the way round at what is behind her, and then at you again. You are still the more interesting one, just.' },
  { id: 'dorothy', map: 'homespoke', kind: 'moose', name: 'Dorothy', what: 'a moose', want: 'shore', h: 2.5, aura: 0xffd9a0,
    rumour: 'Dorothy stands in the water most evenings. She was asked to move once, and thought about it for a year.', say: 'Up to her knees, with a lily on one antler. She has the face of somebody trying to remember a word.' },
  { id: 'proctor', map: 'harvard', kind: 'heron', name: 'The Proctor', what: 'a great grey heron', want: 'shore', h: 1.5, aura: 0xbfd6ff,
    rumour: 'Something tall stands by the water and watches people. Nobody has ever been seen to cheat near it.', say: 'Quite still, one eye on you. You have the feeling there are five minutes left.' },
  { id: 'footnote', map: 'harvard', kind: 'tinycat', name: 'Footnote', what: 'a very small cat', want: 'town', h: 0.3, aura: 0xffd27a, coat: 'tuxedo',
    rumour: 'There is a cat in the Square so small that it is mostly found at the bottom of things.', say: 'Easily missed. She explains nearly everything, but not to you.' },
  { id: 'pebble', map: 'dropout', kind: 'tinycat', name: 'Pebble', what: 'a very small cat', want: 'town', h: 0.3, aura: 0xffd27a, coat: 'tuxedo',
    rumour: 'Pebble is about this big. She has stopped more skaters than the hospital has seen.', say: 'She sits exactly where the wheels go. You stop at once. Everybody does.' },
  { id: 'switch', map: 'dropout', kind: 'elk', name: 'Switch', what: 'a great golden elk', want: 'high', h: 2.3, aura: 0xffc46b,
    rumour: 'There is an elk up on the hills who only ever walks backwards. You see where it has been, mostly.', say: 'It looks at you over its shoulder, and goes backwards over the ridge with great style. Nobody claps. You nearly do.' },
  { id: 'ditto', map: 'highflange', kind: 'tinycat', name: 'Ditto', what: 'a very small cat', want: 'town', h: 0.3, aura: 0xffd27a, coat: 'ginger',
    rumour: 'A cat about this big rides the gondola up every morning. Nobody has ever seen her ride it down.', say: 'She looks at your bike, and then at the hill, and then at you. She has a point.' },
  { id: 'overture', map: 'highflange', kind: 'whitestag', name: 'Overture', what: 'a white stag', want: 'open', h: 2.0, aura: 0xffd98a,
    rumour: 'When the last train goes over the arches, something white runs along underneath. It wins.', say: 'He stands in the long grass with the sun going down in his antlers, as if it were his idea.' },
];
export const LEGEND = Object.fromEntries(LEGENDS.map(l => [l.id, l]));
export const HERE = LEGENDS.filter(l => l.map === MAP_ID);
const STILL = new Set(['tinycat', 'bigcat', 'owl', 'crane', 'heron', 'eagle', 'condor', 'flamingo', 'peacock']);
export const roams = l => !STILL.has(l.kind);     // the rest graze about their patch, and keep a little way off

// Where one lived before a map was given more (Loch Ring's late lifts and trails): it stays there, whatever would suit it better now.
const KEPT = { morag: [96.7, -745.8], donner: [341.2, 445.8] };
// Where this map's legends live: [{ ...legend, x, z, yaw, near }], near the trail each is seen from. keep: [x, z, metres] to stay clear of.
// Ground that is dry, open enough for the animal, fairly level, 6 to 34 m off a path so it is seen from the bike, and well apart.
export function layLegends(world, biomeAt = () => [null, 0], keep = []) {
  const { HALF } = world, snug = world.SNUG ?? 1, home = world.GARAGE, out = [];
  const wet = (x, z) => /water|ice/.test(world.surfaceAt(x, z)), dry = (x, z) => !wet(x, z) && !['road', 'mud'].includes(world.surfaceAt(x, z)) && !world.blocked(x, z, 0);
  const ring = (x, z, r, n, test) => { let k = 0; for (let i = 0; i < n; i++) if (test(x + r * Math.sin(i / n * 6.2832), z + r * Math.cos(i / n * 6.2832))) k++; return k; };
  const lowest = Math.min(...world.SUMMITS.map(s => world.height(s.x, s.z)), 0), top = Math.max(...world.SUMMITS.map(s => world.height(s.x, s.z)));
  const clear = new Map();                                     // what to keep clear of, by 64 m square
  for (const [x, z, r] of keep) for (let i = Math.floor((x - r) / 64); i <= Math.floor((x + r) / 64); i++) for (let j = Math.floor((z - r) / 64); j <= Math.floor((z + r) / 64); j++) {
    const k = `${i},${j}`; clear.has(k) ? clear.get(k).push([x, z, r]) : clear.set(k, [[x, z, r]]);
  }
  const free = (x, z, k = 1) => !(clear.get(`${Math.floor(x / 64)},${Math.floor(z / 64)}`) ?? []).some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] * k);
  const look = (l, biome) => {
    const small = !roams(l), town = l.want === 'town', step = town ? 6 : HALF > 1200 ? 30 : 22 * snug, reach = town ? 170 * Math.max(0.7, snug) : HALF - 40, cx = town ? home.x : 0, cz = town ? home.z : 0;
    let best = null;
    for (let gx = -reach; gx <= reach; gx += step) for (let gz = -reach; gz <= reach; gz += step) {
      const x = Math.round((cx + gx + (dice(gx, gz + 31) - 0.5) * step * 0.6) * 10) / 10, z = Math.round((cz + gz + (dice(gz, gx + 57) - 0.5) * step * 0.6) * 10) / 10;
      if (Math.max(Math.abs(x), Math.abs(z)) > HALF - 30 || !dry(x, z) || !free(x, z, town ? 0.4 : 1)) continue;
      const away = Math.hypot(x - home.x, z - home.z);
      if (town ? away < 45 : away < 420 * snug) continue;
      if (out.some(o => Math.hypot(o.x - x, o.z - z) < 420 * snug)) continue;
      const h = world.height(x, z);
      if (l.want === 'snow' && world.capAt(x, z) < 0.6) continue;
      if (l.want === 'high' && h < lowest + (top - lowest) * 0.5) continue;
      if (biome) { const [b, k] = biomeAt(x, z, h); if (!b || k < 0.6 || !biome.test(b.n)) continue; }
      if (ring(x, z, small ? 1.2 : 3, 8, dry) < 8) continue;
      let tilt = 0;
      for (let i = 0; i < 8; i++) tilt = Math.max(tilt, Math.abs(world.height(x + 3 * Math.sin(i * 0.7854), z + 3 * Math.cos(i * 0.7854)) - h));
      if (tilt > (small ? 0.9 : 0.75)) continue;
      const woods = world.woodsAt(x, z);
      if (l.want === 'woods' ? !woods : woods && !town && !(small && l.want === 'high')) continue;
      const water = l.want === 'shore' ? ring(x, z, 9, 12, wet) + ring(x, z, 16, 12, wet) : 0;
      if (l.want === 'shore' && !water) continue;
      const [d, p] = world.nearestPath(x, z), gap = d - p.half;
      if (gap < (small ? 4 : 7) || gap > (l.kind === 'tinycat' ? 9 : small ? 16 : 34)) continue;
      const open = ring(x, z, 8, 12, dry) + (woods ? 0 : ring(x, z, 16, 12, (a, b) => dry(a, b) && !world.woodsAt(a, b)));
      const score = open + Math.min(water, 8) - tilt * 6 - gap / 12 + (town ? -away / 40 : Math.min(away / HALF, 1) * 5) + (l.want === 'high' ? (h - lowest) / (top - lowest || 1) * 10 : 0) + dice(Math.round(x * 3), Math.round(z * 3)) * 3;
      if (!best || score > best.score) best = { x, z, score, near: p.name || world.nearestPath(x, z, q => !!q.name)[1]?.name };
    }
    return best;
  };
  for (const l of LEGENDS) if (l.map === MAP_ID) {
    const kept = KEPT[l.id];
    const at = (kept && { x: kept[0], z: kept[1], near: world.nearestPath(...kept, p => !!p.name)[1]?.name }) || (l.biome && look(l, l.biome)) || look(l) || look({ ...l, want: 'open' }) || look({ ...l, want: 'woods' });
    if (at) out.push({ ...l, x: at.x, z: at.z, near: at.near, yaw: dice(l.id.length, out.length + 3) * 6.283 });
  }
  return out;
}

// ---- What you have done about them: state.legends[id] = { seen, shot, photo, thumb, hung } (times in ms; the rider's save) ----
export const HANG_PAY = 25, SET_PAY = 250;
export const book = state => state.legends ??= {};
export const stage = (state, id) => { const b = state.legends?.[id]; return !b ? null : b.hung ? 'hung' : b.shot ? 'shot' : 'seen'; };
// First sight of one: true once.
export function see(state, id, now = Date.now()) { const b = book(state); if (b[id]) return false; b[id] = { seen: now }; return true; }
// A picture: the legends in it big enough to hang ({ kind: 'legend', id, fill }), newly photographed. good: how much of the frame it must fill.
export function snap(state, seen, thumb, photo, good, now = Date.now()) {
  const b = book(state), out = [];
  for (const s of seen) {
    if (s.kind !== 'legend' || s.fill < good) continue;
    const e = b[s.id] ??= { seen: now };
    if (e.hung) continue;
    const first = !e.shot;
    Object.assign(e, { shot: now, thumb, photo });          // a later picture, before it is hung, is the one that goes up
    if (first) out.push(LEGEND[s.id]);
  }
  return out;
}
export const toHang = state => LEGENDS.filter(l => stage(state, l.id) === 'shot');
export const hungOnes = state => LEGENDS.filter(l => stage(state, l.id) === 'hung');
// Hang every picture waiting. Returns { list, pay }: caps for each, and a lump for the whole set.
export function hang(state, now = Date.now()) {
  const list = toHang(state), before = hungOnes(state).length;
  for (const l of list) state.legends[l.id].hung = now;
  return { list, pay: list.length * HANG_PAY + (list.length && before + list.length === LEGENDS.length ? SET_PAY : 0) };
}
// The trophies (awards.js keeps them): one each, and four for how many hang at home.
export const LEGEND_TROPHIES = [
  ...LEGENDS.map(l => ({ id: `legend:${l.id}`, name: l.name, how: `Hang a photo of ${l.what} at home`, medal: '🏵️', pay: 0, test: (t, state) => stage(state, l.id) === 'hung' })),
  ...[[1, 'Believer', '🥉'], [5, 'Legend has it', '🥈'], [13, 'Keeper of the wall', '🥇'], [LEGENDS.length, 'Living legend', '💎']].map(([n, name, medal]) =>
    ({ id: `legends:${n}`, name, how: `${n === LEGENDS.length ? 'Every one of the' : n} legendary animal${n > 1 ? 's' : ''}${n === LEGENDS.length ? ` (${n})` : ''} hung at home`, medal, pay: 0, test: (t, state) => hungOnes(state).length >= n })),
];
