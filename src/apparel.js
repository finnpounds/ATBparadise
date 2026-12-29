// What the rider wears, and what the rider looks like (Finn, 2026-12-19: "primarily ... t-shirts and jean shorts ...
// cut off jorts and some Patagonia baggies"; "change the rider too. Hair, beard, skin tone ... height correlating with
// frame size could be very cool"). Clothes are looks only, as paint is: nothing here changes how the bike rides. The one
// rule taken from real riding is that cleated shoes go with clipless pedals: the rider keeps a pair of each and wears
// the pair that suits the pedals on the bike. Real brand and product names, as text only. No rendering: riderMesh.js
// draws it, economy.js sells it, world.js hides some of it in the woods.
import { MAPS, MAP_ID } from './maps.js';
import { PIECES, SHIRTS, ADMIRED } from './bespoke.js';

// The places clothes go, in the order the Kit tab lists them.
export const KIT = { head: 'Head', eyes: 'Eyes', mouth: 'Mouth', top: 'Top', over: 'Over the top', hands: 'Hands', wrist: 'Wrist', bottoms: 'Bottoms', socks: 'Socks',
  shoes: 'Shoes for flat pedals', cleats: 'Shoes for clipless pedals', carry: 'Carried' };

// One piece of clothing: id, slot, brand, name, kind (how riderMesh.js draws it), color (and trim, a second colour),
// pattern (a cloth print, drawn in riderMesh.js), year when the piece has a known first year, price new in caps.
// Bottoms have len: how far down the thigh they reach (1 is the knee; past 1 they are long and cover the shin).
// Tops have sleeve: how far from the shoulder to the grip the sleeve reaches (0 for a tank, 0.95 for long sleeves).
const c = (slot, id, brand, name, kind, color, more = {}) => ({ id, slot, brand, name, kind, color, ...more });
// A piece's whole name: the maker first, unless it was thrifted or its name says so already ("Co-op shop tee", not "The co-op Co-op shop tee").
export const clothName = o => o.brand === 'Thrifted' || o.name.toLowerCase().includes(o.brand.replace(/^The /, '').toLowerCase()) ? o.name : `${o.brand} ${o.name}`;
// Words in up to three short lines, for the front and back of a shirt.
function lines(words) {
  const out = [''];
  for (const w of words.toUpperCase().split(' ')) if (out.at(-1) && (out.at(-1) + ' ' + w).length > 9) out.push(w); else out[out.length - 1] += (out.at(-1) ? ' ' : '') + w;
  return out;
}
export const CLOTHES = [
  // ---- Tops ----
  c('top', 'tee-rust', 'Hanes', 'Beefy-T, rust', 'tee', 0xd9603b, { sleeve: 0.32, price: 3 }),
  c('top', 'tee-forest', 'Hanes', 'Beefy-T, forest green', 'tee', 0x2f5a3a, { sleeve: 0.32, price: 3 }),
  c('top', 'tee-heather', 'Hanes', 'Beefy-T, heather grey', 'tee', 0x9a9c9e, { sleeve: 0.32, price: 3 }),
  c('top', 'tee-mustard', 'Fruit of the Loom', 'Tee, mustard', 'tee', 0xc99a2e, { sleeve: 0.32, price: 2 }),
  c('top', 'tee-faded-black', 'Fruit of the Loom', 'Tee, faded black', 'tee', 0x3a3a3f, { sleeve: 0.32, price: 2 }),
  c('top', 'tee-cream', 'Hanes', 'Beefy-T, natural', 'tee', 0xe8e0cc, { sleeve: 0.32, price: 3 }),
  c('top', 'tee-sky', 'Fruit of the Loom', 'Tee, sky blue', 'tee', 0x7fb0d6, { sleeve: 0.32, price: 2 }),
  c('top', 'pocket-tee-brown', 'Carhartt', 'K87 pocket tee, brown', 'pocket', 0x6b4a32, { trim: 0x5a3d29, sleeve: 0.34, year: 1990, price: 5 }),
  c('top', 'pocket-tee-navy', 'Carhartt', 'K87 pocket tee, navy', 'pocket', 0x2b3a55, { trim: 0x233047, sleeve: 0.34, year: 1990, price: 5 }),
  c('top', 'ringer-red', 'Thrifted', 'Ringer tee, red trim', 'ringer', 0xeae3d2, { trim: 0xb8322b, sleeve: 0.3, price: 2 }),
  c('top', 'ringer-blue', 'Thrifted', 'Ringer tee, blue trim', 'ringer', 0xeae3d2, { trim: 0x2f5fb0, sleeve: 0.3, price: 2 }),
  c('top', 'tie-dye', 'Thrifted', 'Tie-dye tee', 'tee', 0xffffff, { pattern: 'tiedye', sleeve: 0.32, price: 3 }),
  c('top', 'coop-tee', 'The co-op', 'Co-op shop tee', 'graphic', 0x3f6b4f, { art: 'bike', trim: 0xe8e0cc, sleeve: 0.32, price: 4 }),
  c('top', 'shop-tee', 'The bike shop', 'Bike shop tee', 'graphic', 0x22252b, { art: 'bike', trim: 0xe07a3a, sleeve: 0.32, year: 2010, price: 6 }),
  c('top', 'tank-white', 'Thrifted', 'Cut-off tank, white', 'tank', 0xeeeeea, { sleeve: 0, price: 1 }),
  c('top', 'tank-grey', 'Thrifted', 'Cut-off tank, grey', 'tank', 0x8f9193, { sleeve: 0, price: 1 }),
  c('top', 'flannel-red', 'L.L.Bean', 'Scotch plaid flannel', 'shirt', 0xffffff, { pattern: 'plaid-red', sleeve: 0.95, year: 1960, price: 8 }),
  c('top', 'flannel-green', 'Pendleton', 'Board shirt, green plaid', 'shirt', 0xffffff, { pattern: 'plaid-green', sleeve: 0.95, year: 1950, price: 10 }),
  c('top', 'aloha', 'Patagonia', 'Pataloha shirt', 'shirt', 0xffffff, { pattern: 'aloha', sleeve: 0.34, year: 1990, price: 9 }),
  c('top', 'thermal', 'Thrifted', 'Waffle thermal, oatmeal', 'tee', 0xd8ccb0, { sleeve: 0.95, price: 3 }),
  c('top', 'snap-t', 'Patagonia', 'Synchilla Snap-T, teal', 'fleece', 0x2b8a8a, { trim: 0x6b3fa0, sleeve: 0.95, year: 1985, price: 12 }),
  c('top', 'torrentshell', 'Patagonia', 'Torrentshell rain jacket, yellow', 'shell', 0xe3b52a, { trim: 0x3a3a3f, sleeve: 0.95, year: 2008, price: 15 }),
  // Finn, 2026-12-21: "add a blue klattermusen sköll jacket". The Skoll Zip in Cobolt Blue: high-loft recycled wool, stretch-Kevlar
  // panels on the shoulders and lower sleeves (trim), an off-centre zip, a tall collar, two hand pockets, a longer
  // back, Britta Marakatt-Labba's embroidery on the right shoulder (from klattermusen.com's photos). stock: always on that kind of shop's clothes rack until you own it, and in no
  // other picker (woods, thrift rack, other riders), so nothing placed or worn before it came has changed.
  c('top', 'skoll', 'Klättermusen', 'Sköll wool jacket, cobolt blue', 'pile', 0x1f6ba3, { pattern: 'pile-cobolt', trim: 0x26282c, sleeve: 0.95, price: 28, stock: 'shop' }),
  c('top', 'wool-jersey', 'Ibex', 'Wool jersey, charcoal', 'jersey', 0x45474c, { trim: 0xc23b2b, sleeve: 0.95, year: 2000, price: 12 }),
  c('top', 'smartwool-tee', 'Smartwool', 'Merino tee, olive', 'tee', 0x5d6b3a, { sleeve: 0.32, year: 2005, price: 9 }),
  c('top', 'team-jersey', 'Thrifted', 'Loud 90s team jersey', 'jersey', 0xffffff, { pattern: 'team', trim: 0x111111, sleeve: 0.28, year: 1993, price: 4 }),

  // ---- Bottoms ----
  c('bottoms', 'jorts-short', "Levi's", '501 cut-offs, short and frayed', 'denim', 0x56739a, { len: 0.42, trim: 0xc9d3df, year: 1873, price: 4 }),
  c('bottoms', 'jorts-knee', "Levi's", '501 cut-offs, to the knee', 'denim', 0x4a6690, { len: 0.95, trim: 0xb8c4d2, year: 1873, price: 4 }),
  c('bottoms', 'jorts-black', "Levi's", '505 cut-offs, black', 'denim', 0x2f3036, { len: 0.7, trim: 0x8a8c92, year: 1967, price: 4 }),
  c('bottoms', 'baggies-teal', 'Patagonia', 'Baggies 5", teal', 'baggies', 0x2a9d9a, { len: 0.45, year: 1982, price: 8 }),
  c('bottoms', 'baggies-orange', 'Patagonia', 'Baggies 5", orange', 'baggies', 0xe0742c, { len: 0.45, year: 1982, price: 8 }),
  c('bottoms', 'baggies-purple', 'Patagonia', 'Baggies 5", purple', 'baggies', 0x6b4fa0, { len: 0.45, year: 1982, price: 8 }),
  c('bottoms', 'baggies-navy', 'Patagonia', 'Baggies Longs 7", navy', 'baggies', 0x2d3a4f, { len: 0.6, year: 1982, price: 8 }),
  c('bottoms', 'g-shorts', 'Gramicci', 'G-Shorts, khaki', 'gshorts', 0xb9a57a, { len: 0.72, trim: 0x2b2b2e, year: 1982, price: 9 }),
  c('bottoms', 'g-shorts-olive', 'Gramicci', 'G-Shorts, olive', 'gshorts', 0x66704a, { len: 0.72, trim: 0x2b2b2e, year: 1982, price: 9 }),
  c('bottoms', 'carhartt-shorts', 'Carhartt', 'Double-knee shorts, brown duck', 'work', 0x8a6a3f, { len: 0.98, year: 1990, price: 9 }),
  c('bottoms', 'dickies-cutoffs', 'Dickies', '874 cut-offs, navy', 'work', 0x2b3550, { len: 0.8, trim: 0x5d6a85, year: 1967, price: 3 }),
  c('bottoms', 'dickies-khaki', 'Dickies', '874 cut-offs, khaki', 'work', 0xa99872, { len: 0.8, trim: 0xd1c4a2, year: 1967, price: 3 }),
  c('bottoms', 'cords', 'Thrifted', 'Corduroy shorts, mustard', 'work', 0xb9902e, { len: 0.6, price: 2 }),
  c('bottoms', 'cargo', 'Thrifted', 'Cargo shorts, olive', 'cargo', 0x5b6340, { len: 0.98, price: 2 }),
  c('bottoms', 'trunks', 'Thrifted', 'Swim trunks, Hawaiian', 'baggies', 0xffffff, { pattern: 'aloha', len: 0.5, price: 2 }),
  c('bottoms', 'musa', 'Thistledown', 'MUSA shorts, tan', 'work', 0xa88f64, { len: 0.85, year: 2004, price: 10 }),
  c('bottoms', 'lycra', 'Pearl Izumi', 'Lycra shorts, black', 'lycra', 0x1c1c1e, { len: 0.62, year: 1990, price: 7 }),
  c('bottoms', 'jeans-rolled', "Levi's", '501 jeans, drive side rolled', 'long', 0x3c5580, { len: 2, trim: 0x9aaac0, roll: true, year: 1873, price: 6 }),
  c('bottoms', 'work-pants', 'Carhartt', 'Double-knee work pants', 'long', 0x8a6a3f, { len: 2, roll: true, year: 1990, price: 10 }),

  // ---- Shoes for flat pedals ----
  c('shoes', 'vans-old-skool', 'Vans', 'Old Skool, black', 'skate', 0x1c1c1e, { trim: 0xf2f2ee, year: 1977, price: 7 }),
  c('shoes', 'vans-checker', 'Vans', 'Classic Slip-On, checkerboard', 'skate', 0xffffff, { pattern: 'checker', trim: 0xf2f2ee, year: 1977, price: 7 }),
  c('shoes', 'chucks-red', 'Converse', 'Chuck Taylor All Star hi, red', 'hitop', 0xb8322b, { trim: 0xf2f2ee, year: 1932, price: 6 }),
  c('shoes', 'chucks-black', 'Converse', 'Chuck Taylor All Star hi, black', 'hitop', 0x1c1c1e, { trim: 0xf2f2ee, year: 1932, price: 6 }),
  c('shoes', 'teva', 'Teva', 'Hurricane sandals', 'sandal', 0x3a6b8a, { trim: 0x2b2b2e, year: 1984, price: 6 }),
  c('shoes', 'chaco', 'Chaco', 'Z/1 sandals', 'sandal', 0x8a3b2b, { trim: 0x2b2b2e, year: 1989, price: 8 }),
  c('shoes', 'freerider', 'Five Ten', 'Freerider, black', 'skate', 0x2a2b2f, { trim: 0x6e7177, year: 2009, price: 11 }),
  c('shoes', 'boots', 'Merrell', 'Hiking boots, brown', 'boot', 0x5a3b28, { trim: 0x2b2b2e, price: 9 }),
  c('shoes', 'work-boots', 'Red Wing', 'Moc toe work boots', 'boot', 0x7a4a2a, { trim: 0xe8dcc0, year: 1952, price: 12 }),
  // ---- Shoes for clipless pedals ----
  c('cleats', 'spd-shoes', 'Kitamori', 'clip-in trail shoes', 'cleat', 0x2f3238, { trim: 0x8a8d93, year: 1990, price: 10 }),
  c('cleats', 'kestrel', 'Five Ten', 'Kestrel Lace, clipless', 'cleat', 0x3d4a3a, { trim: 0x1c1c1e, year: 2016, price: 14 }),
  // More of them (Finn, 2026-12-22: "SPD, like shoes and stuff"). late: added after the woods and the riders' outfits were dealt, so
  // neither picks them and nothing moved. close: 'lace', 'strap' or 'buckle' (straps with a ratchet on top) or 'sandal'; lace and sole are colours.
  // Closures and colours from shops' and reviewers' pages; the first SPD shoe was the M100 of 1990; most years and all prices are guesses.
  c('cleats', 'shimano-m100', 'Kitamori', 'clip-in shoes 90, grey', 'cleat', 0x7d8086, { late: true, trim: 0x34363c, lace: 0x3f6fb8, year: 1990, price: 8 }),
  c('cleats', 'sidi-dominator', 'Sidi', 'Dominator 5, black', 'cleat', 0x1e1e21, { late: true, trim: 0x55585e, close: 'buckle', year: 2009, price: 18 }),
  c('cleats', 'chrome-kursk', 'Chrome', 'clip-in sneakers, black', 'cleat', 0x26262a, { late: true, trim: 0x3a3a3f, lace: 0x1a1a1c, sole: 0xe8e4d8, year: 2014, price: 11 }),
  c('cleats', 'giro-rumble', 'Giro', 'Rumble VR, black and red', 'cleat', 0x2a2b2f, { late: true, trim: 0x3f4147, lace: 0xc0282e, sole: 0x1c1c1e, year: 2015, price: 12 }),
  c('cleats', 'quoc-gran-tourer', 'Quoc', 'Gran Tourer, sand', 'cleat', 0xc2ab84, { late: true, trim: 0xa38c66, lace: 0xe8dfc8, sole: 0x2b2620, year: 2019, price: 19 }),
  c('cleats', 'shimano-spd-sandals', 'Kitamori', 'clip-in sandals, black', 'cleat', 0x26262a, { late: true, trim: 0x3a3a3f, close: 'sandal', year: 1997, price: 10 }),

  // ---- Socks ----
  c('socks', 'tube-red', 'Thrifted', 'Tube socks, red stripes', 'tube', 0xf2f2ee, { trim: 0xb8322b, price: 1 }),
  c('socks', 'tube-blue', 'Thrifted', 'Tube socks, blue stripes', 'tube', 0xf2f2ee, { trim: 0x2f5fb0, price: 1 }),
  c('socks', 'crew-white', 'Hanes', 'Crew socks, white', 'crew', 0xf2f2ee, { price: 1 }),
  c('socks', 'crew-black', 'Hanes', 'Crew socks, black', 'crew', 0x222226, { price: 1 }),
  c('socks', 'darn-tough', 'Darn Tough', 'Wool hiker socks, grey', 'crew', 0x8a8c8e, { trim: 0x3f6b4f, year: 2004, price: 4 }),

  // ---- Head ----
  c('head', 'cap-green', 'Walz', 'Cotton cycling cap, green', 'cycling', 0x2f6b3c, { price: 4 }),
  c('head', 'cap-red', 'Walz', 'Cotton cycling cap, red', 'cycling', 0xa8322b, { price: 4 }),
  c('head', 'cap-flipped', 'Walz', 'Cotton cycling cap, brim up', 'flipped', 0x2b3a55, { trim: 0xe8e0cc, price: 4 }),
  c('head', 'five-panel', 'Thrifted', 'Five-panel camp hat', 'fivepanel', 0x8a6a3f, { trim: 0x2b2b2e, price: 3 }),
  c('head', 'trucker', 'Thrifted', 'Trucker cap', 'trucker', 0x2f5fb0, { trim: 0xf2f2ee, price: 2 }),
  c('head', 'bucket', 'Thrifted', 'Bucket hat, khaki', 'bucket', 0xb9a57a, { price: 2 }),
  c('head', 'bandana', 'Thrifted', 'Bandana, red', 'bandana', 0xb32a2a, { price: 1 }),
  c('head', 'beanie', 'Thrifted', 'Watch cap beanie, orange', 'beanie', 0xe0742c, { price: 2 }),
  c('head', 'bell-visor', 'Bell', 'Helmet with visor, 1990s', 'helmet', 0x2d7d4f, { trim: 0x1c1c1e, year: 1992, price: 9 }),
  c('head', 'giro-90s', 'Giro', 'Helmet, 1990s purple fade', 'helmet', 0x6b3fa0, { trim: 0x2a9d9a, year: 1995, price: 9 }),
  c('head', 'pro-tec', 'Pro-Tec', 'Classic skate helmet', 'skate', 0x1c1c1e, { year: 1973, price: 8 }),
  c('head', 'modern-helmet', 'Giro', 'Trail helmet, matte grey', 'helmet', 0x6a6e74, { trim: 0x1c1c1e, year: 2015, price: 14 }),

  // ---- Eyes ----
  c('eyes', 'frogskins', 'Oakley', 'Frogskins', 'shades', 0x1c1c1e, { trim: 0x2b5a3a, year: 1985, price: 8 }),
  c('eyes', 'm-frame', 'Oakley', 'M Frame', 'wrap', 0xf2f2ee, { trim: 0x7a3fb0, year: 1991, price: 9 }),
  c('eyes', 'gas-station', 'Gas station', 'Sunglasses, $9.99', 'shades', 0x1c1c1e, { trim: 0x111111, price: 1 }),
  c('eyes', 'wire-specs', 'Thrifted', 'Round wire glasses', 'specs', 0xb59a5a, { price: 2 }),
  // Polarized (Finn, 2026-12-20: "buy polarized sunglasses to see the fish under the water"): sold with the tackle
  // (workshop.js), not on the racks or in the woods (tackle: true keeps them out of every older picker, so nothing moved).
  // polar: how much of the water's glare they cut, so you see down into it (sky.js `clear`, angling.js's fish).
  c('eyes', 'flying-fisherman', 'Flying Fisherman', 'Polarized sunglasses, amber', 'shades', 0x2a2018, { trim: 0x8a5a20, price: 5, polar: 0.7, tackle: true }),
  c('eyes', 'costa-fantail', 'Costa Del Mar', 'Fantail, polarized, blue mirror', 'wrap', 0x2a2a2e, { trim: 0x2f6fb0, price: 12, polar: 1, tackle: true }),

  // ---- Hands ----
  c('hands', 'work-gloves', 'Kinco', 'Leather work gloves', 'gloves', 0xc9a36b, { price: 3 }),
  c('hands', 'fingerless', 'Thrifted', 'Fingerless gloves', 'fingerless', 0x2b2b2e, { price: 2 }),
  c('hands', 'trail-gloves', 'Fox', 'Trail gloves, black', 'gloves', 0x222226, { year: 2010, price: 6 }),

  // ---- Wrist ----
  c('wrist', 'casio', 'Casio', 'F-91W watch', 'watch', 0x1c1c1e, { year: 1989, price: 2 }),
  c('wrist', 'friendship', 'Homemade', 'Friendship bracelet', 'band', 0xd9603b, { trim: 0x2a9d9a, price: 1 }),

  // ---- Carried ----
  c('carry', 'hip-pack', 'Mountainsmith', 'Day lumbar pack', 'hippack', 0x2b6b6b, { trim: 0x1c1c1e, year: 1990, price: 8 }),
  c('carry', 'musette', 'Thrifted', 'Cotton musette', 'musette', 0xd8ccb0, { trim: 0x8a6a3f, price: 2 }),
  c('carry', 'neck-bandana', 'Thrifted', 'Bandana round the neck, blue', 'neckerchief', 0x2f5fb0, { price: 1 }),
  c('carry', 'daypack', 'JanSport', 'Daypack, maroon', 'daypack', 0x6b2a32, { trim: 0x2b2b2e, year: 1967, price: 6 }),

  // ---- Iced out (Finn, 2026-12-19: "Bussdown grill and rollie hidden as well. socks blinding with diamonds") ----
  // bling: 'gold' or 'ice' is the piece's main material, its trim the other (bling.js), and it glistens. Never on a rack
  // or on another rider: one of each is hidden on every map (world.js), with the iced-out frame.
  c('mouth', 'grill', 'Custom', 'Bust-down grill, gold and diamonds', 'grill', 0xd4af37, { bling: 'gold', trim: 0xeaf6ff, year: 2026, price: 60 }),
  c('wrist', 'rolex', 'Rolex', 'Day-Date "President", bust down', 'watch', 0xd4af37, { bling: 'gold', trim: 0xeaf6ff, year: 1956, price: 80 }),
  c('socks', 'diamond-socks', 'Custom', 'Crew socks, blinding with diamonds', 'crew', 0xeaf6ff, { bling: 'ice', trim: 0xd4af37, year: 2026, price: 50 }),

  // ---- More of everything (Finn, 2026-12-22: "a full run on the clothing system ... you can have like a jacket on your bike or
  // something, or like a hoodie ... lots more clothes. Fun options") ----
  // All late, so the woods, the older pickers and the other riders keep what they had. says: words printed on the front and,
  // bigger, on the back, in the trim's colour. isle: only that island's shops and drops have it. Bands, slogans and shop
  // tees are made up; the years are the makers' own where known, and prices are guesses.
  ...[
    // Over the top: worn, tied round the waist or packed on the bike (LAYER, below).
    c('over', 'hoodie-grey', 'Champion', 'Reverse Weave hoodie, grey', 'hoodie', 0x9fa1a4, { sleeve: 0.95, price: 7 }),
    c('over', 'hoodie-navy', 'Champion', 'Reverse Weave hoodie, navy', 'hoodie', 0x26324d, { sleeve: 0.95, price: 7 }),
    c('over', 'hoodie-orange', 'Thrifted', 'Hoodie, traffic orange', 'hoodie', 0xf06a1f, { sleeve: 0.95, price: 4 }),
    c('over', 'hoodie-tiedye', 'Thrifted', 'Tie-dye hoodie', 'hoodie', 0xffffff, { pattern: 'tiedye', sleeve: 0.95, price: 5 }),
    c('over', 'hoodie-spoke', 'Loose Spoke', 'World Tour 1994 hoodie, black', 'hoodie', 0x232327, { trim: 0xe2523a, says: ['LOOSE', 'SPOKE', 'TOUR 94'], sleeve: 0.95, year: 1994, price: 6 }),
    c('over', 'hoodie-bestday', 'Best Day Ever', 'Best Day Ever hoodie, forest', 'hoodie', 0x2c5040, { trim: 0xf0d9a0, says: ['BEST', 'DAY', 'EVER'], sleeve: 0.95, year: 2024, price: 10 }),
    c('over', 'trucker-jacket', "Levi's", 'Trucker jacket, blue denim', 'jacket', 0x4a6a96, { trim: 0xc58a3a, sleeve: 0.95, year: 1967, price: 9 }),
    c('over', 'sherpa-trucker', "Levi's", 'Sherpa trucker jacket', 'jacket', 0x3d5578, { trim: 0xe9dfc8, sleeve: 0.95, price: 12 }),
    c('over', 'detroit-jacket', 'Carhartt', 'Detroit jacket, brown duck', 'jacket', 0x8a6236, { trim: 0x4a3220, sleeve: 0.95, year: 1954, price: 13 }),
    c('over', 'chore-coat', 'Thrifted', 'French chore coat, blue', 'jacket', 0x2f56a8, { trim: 0x264684, sleeve: 0.95, price: 6 }),
    c('over', 'mackinaw', 'Filson', 'Mackinaw Cruiser, red and black', 'jacket', 0xffffff, { pattern: 'buffalo', trim: 0x1c1c1e, sleeve: 0.95, year: 1914, price: 18 }),
    c('over', 'nuptse', 'The North Face', '1996 Nuptse, yellow', 'puffer', 0xf0b81f, { trim: 0x1c1c1e, sleeve: 0.95, year: 1996, price: 16 }),
    c('over', 'puffer-vest', 'Thrifted', 'Puffer vest, burnt orange', 'puffer', 0xc2562a, { trim: 0x6b3a22, sleeve: 0, price: 5 }),
    c('over', 'varsity', 'Thrifted', 'Varsity jacket, somebody else\'s letter', 'varsity', 0x7a1f2b, { trim: 0xeee3c8, says: ['B'], sleeve: 0.95, price: 7 }),
    c('over', 'windbreaker', 'Thrifted', 'Swishy windbreaker, 1991', 'jacket', 0xffffff, { pattern: 'swish', trim: 0xe83f8a, sleeve: 0.95, year: 1991, price: 4 }),
    c('over', 'satin-bomber', 'Thrifted', 'Satin bowling jacket, "Doug"', 'varsity', 0x1f7a78, { trim: 0xe9b7c4, says: ['DOUG'], sleeve: 0.95, price: 5 }),
    c('over', 'cardigan', 'Thrifted', "Somebody's grandfather's cardigan", 'jacket', 0x7d6a45, { trim: 0x4f4128, sleeve: 0.95, price: 3 }),
    c('over', 'rain-cape', 'Thrupp & Moss', 'Duxback rain cape, olive', 'cape', 0x4d5236, { trim: 0x2d3020, sleeve: 0, price: 11 }),
    c('over', 'serape', 'Thrifted', 'Striped blanket poncho', 'cape', 0xffffff, { pattern: 'serape', trim: 0x7a2f2a, sleeve: 0, price: 5 }),
    c('over', 'hero-cape', 'Homemade', 'Cape. Just a cape', 'hero', 0xc4202c, { trim: 0xf0c22a, sleeve: 0, price: 3 }),
    c('over', 'bathrobe', 'Thrifted', 'Bathrobe, powder blue', 'robe', 0x9fc0d8, { trim: 0xe8eef2, sleeve: 0.9, price: 3 }),
    c('over', 'leopard-coat', 'Thrifted', 'Fake fur coat, leopard', 'robe', 0xffffff, { pattern: 'leopard', trim: 0x2b2018, sleeve: 0.95, price: 8 }),
    c('over', 'hi-vis', 'Thrifted', 'Hi-vis vest', 'vest', 0xd4f02a, { trim: 0xe6e8ea, sleeve: 0, price: 2 }),
    c('over', 'fishing-vest', 'Thrifted', 'Fishing vest, all the pockets', 'vest', 0xa8986a, { trim: 0x7d6f48, sleeve: 0, price: 3 }),

    // Tops
    ...[['steel', 'Steel is real', 0x3f5f7a, 0xf0e6cc], ['one-less', 'One less car', 0xe6dfcf, 0x2f5a3a], ['snacks', 'I brake for snacks', 0xe0b23a, 0x3a2a1a], ['slow', 'Slow is fast', 0x6a8f6a, 0xf4efdf],
      ['hubs', 'Ask me about my hubs', 0x22252b, 0xf0c22a], ['cats', 'The cats are behind it all', 0x3b2f4a, 0xb8e07a], ['nap', 'Nap at the top', 0xc9785a, 0xf6ead2], ['bestday', 'Best day ever', 0xf0e4c8, 0xc8502e]]
      .map(([id, words, color, trim]) => c('top', 'tee-' + id, 'Printed', `"${words}" tee`, 'words', color, { trim, says: lines(words), sleeve: 0.32, price: 4 })),
    ...[['derailleurs', 'The Derailleurs', 1983, 0x1f1f23, 0xe83f8a], ['cotterpin', 'Cotter Pin', 1978, 0x7a2f2a, 0xf0d9a0], ['bottombracket', 'Bottom Bracket', 1989, 0x26262a, 0x7fd0e0], ['chainsuck', 'Chainsuck', 1992, 0x1c1c1e, 0xd8e03a], ['softtail', 'Soft Tail', 1996, 0x4a3a6b, 0xf2a6c0]]
      .map(([id, band, year, color, trim]) => c('top', 'band-' + id, band, `band tee, ${year} tour`, 'words', color, { trim, says: [...lines(band), String(year)], sleeve: 0.34, year, price: 5 })),
    c('top', 'breton', 'Saint James', 'Striped sailor shirt', 'tee', 0xffffff, { pattern: 'breton', trim: 0x24365c, sleeve: 0.75, price: 7 }),
    c('top', 'rugby', 'Thrifted', 'Rugby shirt, green and gold', 'shirt', 0xffffff, { pattern: 'rugby', trim: 0xf2f2ee, sleeve: 0.95, price: 4 }),
    c('top', 'bowling', 'Thrifted', 'Bowling shirt, "Earl"', 'shirt', 0xffffff, { pattern: 'bowling', trim: 0xc23b2b, sleeve: 0.36, price: 4 }),
    c('top', 'xmas-sweater', 'Thrifted', 'Ugly Christmas sweater', 'sweater', 0xffffff, { pattern: 'xmas', trim: 0xb3262e, sleeve: 0.95, price: 4 }),
    c('top', 'wool-sweater', 'Thrifted', 'Shetland sweater, moss', 'sweater', 0x66704a, { trim: 0x535c3c, sleeve: 0.95, price: 6 }),
    c('top', 'argyle-sweater', 'Thrifted', 'Argyle golf sweater', 'sweater', 0xffffff, { pattern: 'argyle', trim: 0x2f4a6b, sleeve: 0.95, price: 5 }),
    c('top', 'galaxy-tee', 'Thrifted', 'Outer space tee', 'tee', 0xffffff, { pattern: 'galaxy', sleeve: 0.32, price: 4 }),
    c('top', 'tank-flame', 'Thrifted', 'Flame tank top', 'tank', 0xffffff, { pattern: 'flame', sleeve: 0, price: 3 }),
    c('top', 'union-suit', 'Thrifted', 'Union suit top, red', 'jersey', 0xa8262b, { trim: 0x8a1f24, sleeve: 0.95, price: 4 }),
    c('top', 'tuxedo-tee', 'Thrifted', 'Tuxedo tee', 'tuxedo', 0x17171a, { trim: 0xf2f2ee, sleeve: 0.32, price: 3 }),
    c('top', 'wool-celeste', 'Thrifted', 'Wool race jersey, celeste', 'jersey', 0x7fd0c0, { trim: 0x1c1c1e, sleeve: 0.3, year: 1974, price: 9 }),

    // Bottoms
    c('bottoms', 'overalls', 'Carhartt', 'Bib overalls, brown duck', 'overalls', 0x8a6236, { len: 2, trim: 0xc9a36b, price: 11 }),
    c('bottoms', 'shortalls', 'OshKosh', 'Hickory stripe shortalls', 'overalls', 0xffffff, { pattern: 'hickory', len: 0.9, trim: 0xc9ccd4, price: 7 }),
    c('bottoms', 'denim-overalls', "Levi's", 'Denim overalls, one leg rolled', 'overalls', 0x4a6690, { len: 2, roll: true, trim: 0xc9d3df, price: 8 }),
    c('bottoms', 'sweatpants', 'Champion', 'Grey sweatpants', 'long', 0x9fa1a4, { len: 2, price: 4 }),
    c('bottoms', 'cow-pants', 'Thrifted', 'Cow print pants', 'long', 0xffffff, { pattern: 'cow', len: 2, price: 4 }),
    c('bottoms', 'leopard-lycra', 'Thrifted', 'Leopard print bike shorts', 'lycra', 0xffffff, { pattern: 'leopard', len: 0.62, price: 4 }),
    c('bottoms', 'camo-cutoffs', 'Thrifted', 'Camo cut-offs', 'cargo', 0xffffff, { pattern: 'camo', len: 0.9, price: 3 }),
    c('bottoms', 'watermelon-trunks', 'Thrifted', 'Watermelon swim trunks', 'baggies', 0xffffff, { pattern: 'melon', len: 0.48, price: 3 }),
    c('bottoms', 'running-shorts', 'Thrifted', 'Very short running shorts, 1979', 'baggies', 0xc4202c, { trim: 0xf2f2ee, len: 0.26, year: 1979, price: 2 }),
    c('bottoms', 'baggies-pink', 'Patagonia', 'Baggies 5", hot pink', 'baggies', 0xe8528a, { len: 0.45, year: 1982, price: 8 }),
    c('bottoms', 'baggies-yellow', 'Patagonia', 'Baggies 5", sunshine', 'baggies', 0xf0c232, { len: 0.45, year: 1982, price: 8 }),
    c('bottoms', 'patched-jorts', "Levi's", '501 cut-offs, patched all over', 'denim', 0xffffff, { pattern: 'patched', len: 0.8, trim: 0xc9d3df, price: 5 }),

    // Shoes
    c('shoes', 'crocs', 'Crocs', 'Classic clogs, lime', 'clog', 0x8fd03a, { trim: 0x7aba2c, year: 2002, price: 4 }),
    c('shoes', 'boston-clogs', 'Birkenstock', 'Boston clogs, taupe', 'clog', 0x9a8468, { trim: 0x5a4632, price: 11 }),
    c('shoes', 'arizona', 'Birkenstock', 'Arizona sandals', 'sandal', 0x6b4a32, { trim: 0xb08a5a, year: 1973, price: 9 }),
    c('shoes', 'bean-boots', 'L.L.Bean', 'Bean Boots', 'boot', 0x8a5a34, { trim: 0x4a2f1e, year: 1912, price: 12 }),
    c('shoes', 'wellies', 'Thrifted', 'Rubber boots, yellow', 'tall', 0xf0c22a, { trim: 0x2b2b2e, price: 3 }),
    c('shoes', 'cowboy-boots', 'Thrifted', 'Cowboy boots', 'tall', 0x8a4a2a, { trim: 0x3a2418, price: 7 }),
    c('shoes', 'docs', 'Dr. Martens', '1460 boots, cherry red', 'boot', 0x7a1f24, { trim: 0x1c1c1e, year: 1960, price: 10 }),
    c('shoes', 'samba', 'Adidas', 'Samba, black', 'skate', 0x1c1c1e, { trim: 0xb08a5a, year: 1950, price: 8 }),
    c('shoes', 'bunny-slippers', 'Thrifted', 'Bunny slippers', 'bunny', 0xf2dfe4, { trim: 0xe8a0b4, price: 2 }),
    c('shoes', 'gold-chucks', 'Converse', 'Chuck Taylor All Star hi, gold', 'hitop', 0xd4a62a, { trim: 0xf2f2ee, price: 7 }),

    // Socks
    c('socks', 'tube-rainbow', 'Thrifted', 'Tube socks, rainbow', 'tube', 0xffffff, { pattern: 'rainbow', price: 2 }),
    c('socks', 'argyle-socks', 'Thrifted', 'Argyle socks', 'tube', 0xffffff, { pattern: 'argyle', price: 2 }),
    c('socks', 'leopard-socks', 'Thrifted', 'Leopard socks', 'crew', 0xffffff, { pattern: 'leopard', price: 2 }),
    c('socks', 'ragg-wool', 'Thrifted', 'Ragg wool socks, to the knee', 'tube', 0xc8bfa8, { trim: 0xb3262e, price: 2 }),
    c('socks', 'melon-socks', 'Thrifted', 'Watermelon socks', 'crew', 0xffffff, { pattern: 'melon', price: 2 }),
    c('socks', 'pink-crew', 'Thrifted', 'Crew socks, neon pink', 'crew', 0xff5fa8, { price: 1 }),

    // Head
    c('head', 'cowboy-hat', 'Stetson', 'Felt cowboy hat', 'cowboy', 0x7a5a3a, { trim: 0x3a2418, price: 9 }),
    c('head', 'propeller', 'Thrifted', 'Propeller beanie', 'propeller', 0xffffff, { pattern: 'pinwheel', trim: 0xf0c22a, price: 3 }),
    c('head', 'beret', 'Thrifted', 'Beret, black', 'beret', 0x1c1c1e, { price: 3 }),
    c('head', 'viking', 'Thrifted', 'Viking helmet, plastic', 'viking', 0x9aa0a6, { trim: 0xf0e6cc, price: 4 }),
    c('head', 'party-hat', 'Thrifted', 'Party hat', 'cone', 0xffffff, { pattern: 'rainbow', trim: 0xf0c22a, price: 1 }),
    c('head', 'traffic-cone', 'Found', 'Traffic cone', 'cone', 0xf0601f, { trim: 0xf2f2ee, price: 1 }),
    c('head', 'wizard-hat', 'Homemade', 'Wizard hat', 'wizard', 0xffffff, { pattern: 'galaxy', trim: 0xf0c22a, price: 3 }),
    c('head', 'chef-hat', 'Thrifted', "Chef's hat", 'chef', 0xf4f4f0, { price: 2 }),
    c('head', 'watermelon-hat', 'Homemade', 'Half a watermelon', 'melon', 0x3f8a3a, { trim: 0xe8485a, price: 2 }),
    c('head', 'straw-hat', 'Thrifted', 'Straw gardening hat', 'straw', 0xdcc07a, { trim: 0x8a3b2b, price: 2 }),
    c('head', 'pom-beanie', 'Homemade', 'Bobble hat, too big a bobble', 'bobble', 0xb3262e, { trim: 0xf4f0e4, price: 2 }),
    c('head', 'ushanka', 'Thrifted', 'Hat with ear flaps', 'flaps', 0x6b4a32, { trim: 0xd8c8a8, price: 5 }),
    c('head', 'sweatband', 'Thrifted', 'Terry headband, red white and blue', 'band', 0xf2f2ee, { trim: 0xc4202c, price: 1 }),
    c('head', 'hairnet', 'Thrifted', 'Leather hairnet helmet', 'hairnet', 0x5a3b28, { trim: 0x3a2418, year: 1970, price: 8 }),
    c('head', 'top-hat', 'Thrifted', 'Top hat, slightly sat on', 'tophat', 0x1c1c1e, { trim: 0x7a1f2b, price: 5 }),
    c('head', 'crown', 'Homemade', 'Paper crown', 'crown', 0xf0c22a, { trim: 0xc4202c, price: 1 }),

    // Eyes
    c('eyes', 'hearts', 'Thrifted', 'Heart sunglasses, red', 'hearts', 0xc4202c, { trim: 0x5a1420, price: 2 }),
    c('eyes', 'aviators', 'Ray-Ban', 'Aviators', 'aviator', 0xc9a24a, { trim: 0x2f3a2c, year: 1937, price: 10 }),
    c('eyes', 'ski-goggles', 'Smith', 'Ski goggles, sunset lens', 'goggles', 0x1c1c1e, { trim: 0xf08a3a, price: 8 }),
    c('eyes', 'groucho', 'Thrifted', 'Glasses with a nose and moustache', 'groucho', 0x1c1c1e, { trim: 0xe0b090, price: 1 }),
    c('eyes', 'three-d', 'Cinema', 'Paper 3D glasses', 'shades3d', 0xf2f2ee, { trim: 0xd8303a, price: 1 }),

    // Hands and wrist
    c('hands', 'dish-gloves', 'Thrifted', 'Dish gloves, yellow', 'gloves', 0xf0d02a, { price: 1 }),
    c('hands', 'mittens', 'Homemade', 'Wool mittens, red', 'gloves', 0xb3262e, { price: 2 }),
    c('hands', 'white-gloves', 'Thrifted', 'White gloves, for the parade', 'gloves', 0xf4f4f0, { price: 2 }),
    c('wrist', 'terry-wristband', 'Thrifted', 'Terry wristband', 'band', 0xf2f2ee, { trim: 0xc4202c, price: 1 }),
    c('wrist', 'calculator-watch', 'Casio', 'Calculator watch', 'watch', 0x2b2f36, { price: 3 }),

    // Carried
    c('carry', 'fanny-pack', 'Thrifted', 'Neon fanny pack', 'hippack', 0xf03f8a, { trim: 0x2ad0c0, price: 2 }),
    c('carry', 'boa', 'Thrifted', 'Feather boa, pink', 'boa', 0xf06aa8, { price: 3 }),
    c('carry', 'scarf', 'Homemade', 'Very long striped scarf', 'scarf', 0xffffff, { pattern: 'scarf', trim: 0x7a2f2a, price: 3 }),
    c('carry', 'bow-tie', 'Thrifted', 'Bow tie, red', 'bowtie', 0xc4202c, { price: 1 }),
    c('carry', 'cowbell', 'Thrifted', 'Cowbell on a strap', 'bell', 0xb8a04a, { trim: 0x6b2a2a, price: 3 }),

    // Only on one island: its shop tee, and a thing or two you can't get anywhere else.
    ...[['tutorial', 0x2f6b78, 0xf4e6c0], ['wheelhouse', 0xc8502e, 0xf8ecd0], ['fourwinds', 0x24365c, 0xf0c25a], ['highland', 0x5a3f6b, 0xd8e0c0], ['strade', 0xf0ead8, 0xa8442a], ['redwood', 0x5a2f24, 0xe8d8b0], ['bridges', 0x8a2f2a, 0xf4ecd8],
      ['ridgegap', 0x5f6a72, 0xf0e0b0], ['volcano', 0x1c1c1e, 0xf0622a], ['fattire', 0x2ab0b8, 0xfff0b0], ['driftless', 0x3f7a4a, 0xf4ecc8], ['fellsisland', 0x3a4a3a, 0xf0f0e4], ['paradise', 0xe09a3a, 0x3a2a4a], ['homespoke', 0x2f4a5a, 0xf2c879], ['harvard', 0x7a1f2b, 0xf3ead2], ['dropout', 0x1f1f24, 0xf2b63c], ['highflange', 0x2f6b5a, 0xf6e2b0]]
      .map(([isle, color, trim]) => c('top', 'isle-' + isle, MAPS[isle].name, 'shop tee', 'words', color, { trim, says: lines(MAPS[isle].name), sleeve: 0.32, price: 6, isle })),
    c('top', 'depot-shirt', 'The depot', 'Hardware depot work shirt, "Finch"', 'shirt', 0x7a8a96, { trim: 0xc23b2b, patch: true, sleeve: 0.36, price: 6, isle: 'tutorial' }),
    c('head', 'transit-cap', 'Transit Authority', "Conductor's cap", 'conductor', 0x24365c, { trim: 0xd4a62a, price: 7, isle: 'wheelhouse' }),
    c('over', 'transit-coat', 'Transit Authority', 'Track crew coat', 'jacket', 0xe0762a, { trim: 0xe6e8ea, says: ['TRACK', 'CREW'], sleeve: 0.95, price: 11, isle: 'wheelhouse' }),
    c('head', 'alpine-hat', 'Obergrat', 'Alpine hat with a feather', 'alpine', 0x3f5a3a, { trim: 0xc23b2b, price: 7, isle: 'fourwinds' }),
    c('over', 'happi-coat', 'Momiji', 'Festival happi coat', 'robe', 0x24468a, { trim: 0xf2f2ee, says: ['祭'], sleeve: 0.7, price: 9, isle: 'fourwinds' }),
    c('bottoms', 'kilt', 'Kilbrae', 'Kilt', 'kilt', 0xffffff, { pattern: 'tartan', len: 0.92, price: 12, isle: 'highland' }),
    c('top', 'fair-isle', 'Kilbrae', 'Fair Isle sweater', 'sweater', 0xffffff, { pattern: 'fairisle', trim: 0x6b4a32, sleeve: 0.95, price: 12, isle: 'highland' }),
    c('top', 'eroica-jersey', 'Cicli del Corso', 'Wool jersey, chain stitched', 'jersey', 0xb3262e, { trim: 0xf2ead8, says: ['CORSO'], sleeve: 0.3, price: 11, isle: 'strade' }),
    c('top', 'jersey-eight', 'Castelbianco', 'Number eight, wool', 'jersey', 0xe58fa6, { trim: 0xf2ead8, says: ['8'], sleeve: 0.3, price: 11, stock: 'story' }),   // off a scarecrow (montecassetta.js), and nowhere else
    c('head', 'slug-hat', 'Tanbark', 'Banana slug hat', 'slug', 0xf0c81f, { trim: 0x6b5a1a, price: 6, isle: 'redwood' }),
    c('head', 'moose-hat', 'Hartwell', 'Moose antler hat', 'antlers', 0x6b4a32, { trim: 0xc9a878, price: 6, isle: 'bridges' }),
    c('head', 'mill-cap', 'Gap Mills', 'Tweed mill cap', 'flatcap', 0x6e6552, { price: 6, isle: 'ridgegap' }),
    c('head', 'seventh-hat', 'Spoke Street', 'Knitted hat, made for a very small statue', 'beanie', 0xc8452e, { price: 5, isle: 'homespoke' }),
    c('head', 'thinking-cap', 'Square Taper', 'Thinking cap, tweed, one previous thinker', 'flatcap', 0x7a5a48, { price: 5, isle: 'harvard' }),
    c('head', 'wax-beanie', 'Kingpin', 'Beanie, waxed by accident', 'beanie', 0x2f9c95, { price: 5, isle: 'dropout' }),
    c('head', 'porter-cap', 'Axle Station', "Porter's cap, lost property, never claimed", 'conductor', 0x3f5a4a, { trim: 0xd4a62a, price: 6, isle: 'highflange' }),
    c('carry', 'lei', 'Port Ember', 'Flower lei', 'lei', 0xf06a8a, { trim: 0xfff0a0, price: 3, isle: 'volcano' }),
    c('bottoms', 'lava-shorts', 'Port Ember', 'Lava flow board shorts', 'baggies', 0xffffff, { pattern: 'flame', len: 0.8, price: 6, isle: 'volcano' }),
    c('head', 'shark-hat', 'Flotsam', 'Hat being eaten by a shark', 'shark', 0x7a8ea0, { trim: 0xf4f4f0, price: 6, isle: 'fattire' }),
    c('head', 'cheese-hat', 'Norskedal', 'Wedge of cheese', 'cheese', 0xf5b81f, { trim: 0xd8960f, price: 6, isle: 'driftless' }),
    c('head', 'souwester', 'Fells Harbour', "Sou'wester, yellow", 'souwester', 0xf0c22a, { trim: 0x3a3a3f, price: 5, isle: 'fellsisland' }),
    c('over', 'slicker', 'Fells Harbour', 'Oilskin slicker, yellow', 'robe', 0xf0c22a, { trim: 0x3a3a3f, sleeve: 0.95, price: 9, isle: 'fellsisland' }),
    c('over', 'fringe-jacket', 'Paradise', 'Suede jacket with fringe', 'fringe', 0xa8723a, { trim: 0x8a5a2a, sleeve: 0.95, price: 11, isle: 'paradise' }),
    // A downhill skater's full-face helmet (Finn, 2026-12-27, said yes to "helmet and gloves" for the longboard): worn down Kingpin Pass, and to be found like any hat. The year is from memory, a guess.
    c('head', 'tsg-pass', 'TSG', 'Pass full-face helmet, white', 'fullface', 0xf2f2ee, { trim: 0x17181c, year: 2013, price: 16 }),
    // Bunty the pilot's (skyjobs.js; Finn, 2026-12-29: "some like silly quest to find something"): given with the phone number; no shop is a 'bunty', so none has it and no stash does.
    c('head', 'bunty-hat', 'Bunty', "Pilot's hat, same number of blades", 'bunty', 0xd7263d, { trim: 0xf2c14e, stock: 'bunty', price: 5 }),
  ].map(p => ({ ...p, late: true })),
  ...PIECES, ...SHIRTS,                                               // what Matt makes, sold by him alone (bespoke.js)
];
export const BLING = CLOTHES.filter(c => c.bling).map(c => c.id);
// Nothing in a slot: bare head, no glasses, bare hands. Tops, bottoms and shoes are never empty.
export const NONE = { head: 'Bare head', eyes: 'No glasses', mouth: 'Own teeth', over: 'Nothing over it', hands: 'Bare hands', wrist: 'Nothing', socks: 'No-show socks', carry: 'Nothing', cleats: 'No clipless shoes' };
export const CLOTH = Object.fromEntries(CLOTHES.map(p => [p.id, p]));
// The jackets and fleeces that were always tops go on over another top as well.
const LAYERS = ['fleece', 'shell', 'pile'];
export const goesOn = (p, slot) => p?.slot === slot || (slot === 'over' && p?.slot === 'top' && LAYERS.includes(p.kind));
export const inKit = slot => CLOTHES.filter(p => goesOn(p, slot));
// Where the layer over the top is (kit.layer). Looks only: nobody gets cold (Finn: "it's just awesome that you could ride in
// shorts in the snow").
export const LAYER = { on: 'Wear it', waist: 'Tie it round your waist', bike: 'Pack it on the bike' };

// What the rider starts in: the tee and shorts the rider has always worn (rust tee, now with jorts), Vans and a cycling cap.
export const START = { head: 'cap-green', eyes: 'none', mouth: 'none', top: 'tee-rust', over: 'none', hands: 'none', wrist: 'none', bottoms: 'jorts-short', socks: 'tube-red',
  shoes: 'vans-old-skool', cleats: 'none', carry: 'none' };

// ---- The rider ----
export const SKIN = [0xf3d6c2, 0xeac3a0, 0xe0b090, 0xc99468, 0xa86b45, 0x8d5a3b, 0x6b4028, 0x4a2c1c];
export const HAIR = { bald: 'Bald', buzz: 'Buzzed', short: 'Short', shaggy: 'Shaggy', curly: 'Curly', afro: 'Afro', mullet: 'Mullet', long: 'Long', ponytail: 'Ponytail', bun: 'Bun' };
export const HAIR_COLOR = { black: 0x17140f, dark: 0x3b2618, brown: 0x6b4226, auburn: 0x8a3b1e, ginger: 0xc0622a, blond: 0xd8b56a, bleached: 0xece0b8,
  grey: 0x9a9a98, white: 0xe6e4de, teal: 0x2a9d9a, pink: 0xd96a9a };
export const BEARD = { none: 'Clean shaven', stubble: 'Stubble', moustache: 'Moustache', goatee: 'Goatee', chops: 'Mutton chops', full: 'Full beard', big: 'Big beard' };
export const HEIGHT = [152, 203];      // cm
export const START_LOOK = { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 178 };

// How well the glasses worn cut the glare off the water: 0 none, 1 the best.
export const polarOf = state => CLOTH[state.kit?.eyes]?.polar ?? 0;
// How big the rider is drawn: 1 at 178 cm, the height the bike's drawing was first made for.
export const riderScale = height => (height ?? 178) / 178;

// The save's kit and look, filled in where an old save has none, with anything unknown put back to the start.
export function kitOf(state) {
  state.kit = { ...START, ...state.kit };
  for (const slot in KIT) if (state.kit[slot] !== 'none' && !goesOn(CLOTH[state.kit[slot]], slot)) state.kit[slot] = START[slot];
  if (state.kit.over === state.kit.top) state.kit.over = 'none';       // one jacket, one place
  if (!(state.kit.layer in LAYER)) state.kit.layer = 'on';
  state.closet ??= Object.values(START).filter(id => id !== 'none');
  state.look = { ...START_LOOK, ...state.look };
  return state.kit;
}
export const hasCloth = (state, id) => id === 'none' || state.free || state.closet?.includes(id);

// Clipless pedals have a cleat to clip into; every other pedal is a platform.
export const clipless = pedal => !!pedal?.clip || /SPD|clip-in|ATAC|H\.O\./.test(pedal?.name ?? '');
// What the rider has on: the kit, with the pair of shoes that suits the pedals (cleats on clipless pedals,
// if the rider has a pair; otherwise the flat shoes, as people do ride clipless pedals in trainers).
export function wearing(kit, pedal) {
  const on = { ...START, ...kit };
  if (!clipless(pedal) || on.cleats === 'none') on.cleats = null;
  else on.shoes = on.cleats;
  return on;
}

// Riding dirties the clothes: mud and water splash them, a wet trail more slowly. dirt is 0 to 1; a wash at a
// workshop cleans them, and riding in the rain rinses the worst of the mud off (down to 30%).
export const WASH_PRICE = 1;
export function soil(state, metres, surface, wet, raining, keeps = 0) {     // keeps: how much of it the fenders catch
  const muck = (surface === 'mud' ? 0.1 : surface === 'water' ? 0.04 : 0.003 + 0.015 * wet) * (1 - 0.9 * keeps);   // per 100 m: a kilometre of mud cakes them
  state.dirt = Math.min(1, (state.dirt || 0) + muck * metres / 100);
  if (raining && state.dirt > 0.3) state.dirt = Math.max(0.3, state.dirt - 0.05 * metres / 100);   // the rain rinses off all but the last of it
}

// Frame fit for the rider's height. Saddle height comes from the legs (about 0.883 of the inseam, and an inseam is
// about 0.46 of the height); the seatpost has to reach it, no lower than the frame lets it go and no higher than
// 200 mm out. post is what the Fit tab's seatpost would need to be, in mm; SADDLE in geometry.js is the saddle's
// height above the bottom bracket at post 0, here 680 mm, set for a 178 cm rider's legs at +60 mm.
export function postFor(height) {
  return Math.round((740 * height / 178 - 680) / 5) * 5;   // 178 cm wants the saddle 740 mm up, as the drawn legs do
}

// Someone else's outfit and looks, for the riders out on the trails: n is any whole number, the same one giving the same
// rider every time. Everyone wears something from the same racks the player shops from, less what is LOUD.
// Nobody but the player wears these (Finn, 2026-12-27: "the rainbow socks and checkerboard vans look is never to be done again. Go for
// something a little more chill and reasonable ... with the people and the outfits"). They are still sold. check.mjs reads the stories for them.
export const LOUD = ['vans-checker', 'tube-rainbow', 'argyle-socks', 'leopard-socks', 'melon-socks', 'pink-crew', 'crocs', 'tie-dye', 'hoodie-tiedye', 'team-jersey', 'argyle-sweater', 'aloha', 'bowling', 'galaxy-tee', 'tank-flame', 'windbreaker',
  'hoodie-orange', 'satin-bomber', 'leopard-coat', 'cow-pants', 'leopard-lycra', 'watermelon-trunks', 'baggies-pink', 'baggies-yellow', 'propeller', 'fanny-pack', 'boa', 'm-frame', 'giro-90s'];
// What is dealt instead. The first lot always; the second when they already have something bright on: one bright thing each is plenty.
const CALM = { 'vans-checker': 'vans-old-skool', 'tie-dye': 'tee-faded-black', 'team-jersey': 'pocket-tee-navy', aloha: 'tee-cream', trunks: 'jorts-black', lycra: 'dickies-cutoffs', 'm-frame': 'gas-station', 'giro-90s': 'modern-helmet', 'tube-red': 'crew-white', 'tube-blue': 'crew-white', 'neck-bandana': 'none' };
const PLAINER = { torrentshell: 'thermal', 'snap-t': 'wool-sweater', 'tee-mustard': 'tee-heather', 'tee-rust': 'pocket-tee-brown', 'flannel-red': 'tee-faded-black', 'flannel-green': 'smartwool-tee', 'baggies-teal': 'baggies-navy', 'baggies-orange': 'g-shorts', 'baggies-purple': 'jorts-black',
  cords: 'musa', beanie: 'five-panel', 'bell-visor': 'modern-helmet', 'cap-red': 'cap-flipped', 'cap-green': 'cap-flipped', trucker: 'five-panel', bandana: 'cap-flipped', 'chucks-red': 'chucks-black' };
function calm(kit) {
  let bright = false;
  for (const slot of ['top', 'bottoms', 'head', 'shoes', 'socks', 'eyes', 'carry']) {
    kit[slot] = CALM[kit[slot]] ?? kit[slot];
    if (kit[slot] in PLAINER) { if (bright) kit[slot] = PLAINER[kit[slot]]; bright = true; }
  }
  return kit;
}
export function someone(n) {
  let s = n * 7919 + 17;
  const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pick = list => list[Math.floor(roll() * list.length)];
  const kit = {};
  for (const slot in KIT) {
    if (slot === 'mouth' || slot === 'over') { kit[slot] = 'none'; continue; }    // no rolls, so everyone looks as they did before these came
    const list = inKit(slot).filter(p => !p.bling && !p.tackle && !p.stock && !p.late).map(p => p.id);
    kit[slot] = slot in NONE && roll() < (slot === 'head' ? 0.25 : slot === 'cleats' ? 0.6 : 0.55) ? 'none' : pick(list);
  }
  calm(kit);                                                              // after the dice, so faces and heights are who they were
  return { kit, look: { skin: Math.floor(roll() * SKIN.length), hair: pick(Object.keys(HAIR)), hairColor: pick(Object.keys(HAIR_COLOR).slice(0, 9)),
    beard: roll() < 0.5 ? 'none' : pick(Object.keys(BEARD)), height: Math.round(160 + roll() * 35) } };
}

// ---- Outfits (Finn, 2026-12-22: "you could just have your dresser at your house and like figure out outfits") ----
// state.outfits: [{ name, kit }], kit a whole one, with where the layer is. Shoes for both kinds of pedal go with it.
const TIDY = kit => JSON.stringify([...Object.keys(KIT), 'layer'].map(slot => kit[slot] ?? 'none'));
export const sameOutfit = (a, b) => TIDY(a) === TIDY(b);
// A name for a kit from its loudest piece: the silly hat, the coat or the shirt, whichever is there first.
export function outfitName(kit, taken = []) {
  const p = [kit.head, kit.over, kit.top].map(id => CLOTH[id]).filter(Boolean), lead = p.find(q => q.late) ?? p.at(-1);
  const base = (lead?.kind === 'words' ? /^"/.test(lead.name) ? lead.name : lead.brand + ' tee' : lead?.name ?? 'Outfit').split(',')[0].replace(/^"(.*)" tee$/, '$1').slice(0, 28);
  let name = base[0].toUpperCase() + base.slice(1), n = 2;
  while (taken.includes(name)) name = `${base[0].toUpperCase() + base.slice(1)} ${n++}`;
  return name;
}
export function saveOutfit(state, name) {
  const all = state.outfits ??= [], kit = { ...kitOf(state) }, same = all.find(o => sameOutfit(o.kit, kit));
  if (same) return same;
  all.push({ name: name || outfitName(kit, all.map(o => o.name)), kit });
  return all.at(-1);
}
// Put one on. Anything in it that you no longer have is left as it was.
export function wearOutfit(state, outfit) {
  const now = kitOf(state), next = { ...now, layer: outfit.kit.layer ?? 'on' };
  for (const slot in KIT) { const id = outfit.kit[slot] ?? START[slot]; if (hasCloth(state, id)) next[slot] = id; }
  state.kit = next;
  return kitOf(state);
}
// Something out of the closet at random: every place dealt again, the plain ones often left empty.
export function surprise(state, roll = Math.random) {
  const next = { ...kitOf(state) };
  for (const slot in KIT) {
    if (slot === 'mouth') continue;
    const mine = inKit(slot).filter(p => hasCloth(state, p.id));
    next[slot] = !mine.length || (slot in NONE && roll() < (slot === 'cleats' ? 0 : 0.4)) ? 'none' : mine[Math.floor(roll() * mine.length)].id;
  }
  next.layer = Object.keys(LAYER)[Math.floor(roll() * 3)];
  state.kit = next;
  return kitOf(state);
}

// ---- What people say about it ----
// The one thing about your clothes somebody would remark on, or null: a tee from another island first, then the silly
// things, then a kit caked in mud or shorts in the snow. n picks among a piece's lines.
const REMARKS = {
  'traffic-cone': ['Is that... somebody is looking for that cone.', 'Nice cone. Very visible.'], 'bunny-slippers': ['You rode here in bunny slippers.', "Can't argue with the slippers."],
  bathrobe: ["You're in a bathrobe. You know that? Good.", 'Long morning?'], 'hero-cape': ['The cape is working for you.', 'No capes, they said. They were wrong.'],
  'watermelon-hat': ['You have half a watermelon on your head.'], 'wizard-hat': ['A wizard. We never get wizards.', 'Do the weather next.'], viking: ['Hail.', 'They never had horns, you know. Looks great, though.'],
  propeller: ['Does it help on the climbs?', 'Give it a spin. Go on.'], 'cheese-hat': ['Is that a wedge of cheese?', 'Norskedal, right? I know that cheese.'], 'slug-hat': ['There is a slug on your head. Oh, it IS the hat.'],
  'thinking-cap': ['Is it working? Take your time.', 'Whoever had that before you got as far as Wednesday.'],
  'wax-beanie': ['Is that candle wax? It suits you. It would suit a ledge, too.', 'You could slide a long way on that hat.'],
  'seventh-hat': ['There are six of them up the hill in the same hat.', 'It was a size too big for him, so now it fits you.'],
  'moose-hat': ['Mind the doorway with those antlers.'], 'shark-hat': ["Don't move. Shark."], 'chef-hat': ["What's cooking?", 'So you are doing the pancakes?'], 'party-hat': ['Whose birthday is it?', 'Happy birthday, or whatever it is!'],
  crown: ['Your majesty.'], groucho: ["I almost didn't recognise you. Almost."], kilt: ['A kilt on a bike. Brave, and breezy.'], 'tuxedo-tee': ['Very formal.', "You didn't have to dress up."],
  'xmas-sweater': ["It's always Christmas somewhere."], boa: ['The boa. Yes.'], 'cow-pants': ['The cows are going to have questions.'], 'leopard-lycra': ['Bold shorts.', 'Those are some shorts.'], 'leopard-coat': ['Look at that coat!'],
  'union-suit': ['Is that your underwear? Fair enough.'], 'tee-cats': ['The cats ARE behind it all. Finally, someone.'], 'tee-snacks': ['I brake for snacks too.'], 'tee-hubs': ['All right. What about your hubs?'],
  'hoodie-spoke': ['You were on the Loose Spoke tour? I was there! I think I was there.'], overalls: ['Good overalls. Honest overalls.'], 'transit-coat': ['Oh good, are you here about the trains?'], 'transit-cap': ['Tickets, please? Ha.'],
  'three-d': ['How does everything look? Closer?'], cowbell: ['More cowbell.'], 'top-hat': ['How do you keep that on downhill?'], serape: ['That poncho has seen some things.'], hearts: ['Love the glasses.'], 'ski-goggles': ['Expecting snow?'],
};
export function remarkOn(state, n = 0, snow = false) {
  const kit = kitOf(state), on = Object.keys(KIT).filter(s => s !== 'cleats' && !(s === 'over' && kit.layer === 'bike')).map(s => CLOTH[kit[s]]).filter(Boolean);
  const covered = kit.over !== 'none' && kit.layer === 'on', out = [], add = list => out.push(...list);
  const tee = CLOTH[kit.top]?.id.startsWith('isle-') && !covered ? CLOTH[kit.top] : null;
  if (tee) add(tee.isle === MAP_ID ? [`Hey, one of ours! Suits you.`, `${tee.brand} tee. You're a local now.`]
    : tee.isle === 'tutorial' ? [`${tee.brand}! That's where everybody starts out, isn't it?`, `Is that a ${tee.brand} tee? I learned to ride there.`]
      : [`${tee.brand}? You've come a long way in that shirt.`, `My cousin has that ${tee.brand} tee. How is it over there?`]);
  if (on.some(p => p.stock === 'maker' && !(p.slot === 'top' && covered))) add(ADMIRED);
  for (const p of on) if (REMARKS[p.id] && !(p.slot === 'top' && covered)) add(REMARKS[p.id]);
  if (snow && (CLOTH[kit.bottoms]?.len ?? 0) < 1) add(['Shorts. In this. Respect.', "Shorts in the snow! That's the spirit."]);
  if ((state.dirt || 0) > 0.75) add(['You found the mud, then.', 'Good ride? You are wearing most of it.']);
  return out.length ? out[Math.abs(Math.floor(n)) % out.length] : null;
}
