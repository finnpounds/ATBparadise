// What the rider wears, and what the rider looks like (Finn, 2026-12-19: "primarily ... t-shirts and jean shorts ...
// cut off jorts and some Patagonia baggies"; "change the rider too. Hair, beard, skin tone ... height correlating with
// frame size could be very cool"). Clothes are looks only, as paint is: nothing here changes how the bike rides. The one
// rule taken from real riding is that cleated shoes go with clipless pedals: the rider keeps a pair of each and wears
// the pair that suits the pedals on the bike. Real brand and product names, as text only. No rendering: riderMesh.js
// draws it, economy.js sells it, world.js hides some of it in the woods.

// The places clothes go, in the order the Kit tab lists them.
export const KIT = { head: 'Head', eyes: 'Eyes', mouth: 'Mouth', top: 'Top', hands: 'Hands', wrist: 'Wrist', bottoms: 'Bottoms', socks: 'Socks',
  shoes: 'Shoes for flat pedals', cleats: 'Shoes for clipless pedals', carry: 'Carried' };

// One piece of clothing: id, slot, brand, name, kind (how riderMesh.js draws it), color (and trim, a second colour),
// pattern (a cloth print, drawn in riderMesh.js), year when the piece has a known first year, price new in caps.
// Bottoms have len: how far down the thigh they reach (1 is the knee; past 1 they are long and cover the shin).
// Tops have sleeve: how far from the shoulder to the grip the sleeve reaches (0 for a tank, 0.95 for long sleeves).
const c = (slot, id, brand, name, kind, color, more = {}) => ({ id, slot, brand, name, kind, color, ...more });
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
  c('top', 'coop-tee', 'The co-op', 'Co-op shop tee', 'graphic', 0x3f6b4f, { trim: 0xe8e0cc, sleeve: 0.32, price: 4 }),
  c('top', 'shop-tee', 'The bike shop', 'Bike shop tee', 'graphic', 0x22252b, { trim: 0xe07a3a, sleeve: 0.32, year: 2010, price: 6 }),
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
  c('bottoms', 'musa', 'Rivendell', 'MUSA shorts, tan', 'work', 0xa88f64, { len: 0.85, year: 2004, price: 10 }),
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
  c('cleats', 'spd-shoes', 'Shimano', 'SPD trail shoes', 'cleat', 0x2f3238, { trim: 0x8a8d93, year: 1990, price: 10 }),
  c('cleats', 'kestrel', 'Five Ten', 'Kestrel Lace, clipless', 'cleat', 0x3d4a3a, { trim: 0x1c1c1e, year: 2016, price: 14 }),
  // More of them (Finn, 2026-12-22: "SPD, like shoes and stuff"). late: added after the woods and the riders' outfits were dealt, so
  // neither picks them and nothing moved. close: 'lace', 'strap' or 'buckle' (straps with a ratchet on top) or 'sandal'; lace and sole are colours.
  // Closures and colours from shops' and reviewers' pages; the first SPD shoe was the M100 of 1990; most years and all prices are guesses.
  c('cleats', 'shimano-m100', 'Shimano', 'SH-M100 SPD shoes, grey', 'cleat', 0x7d8086, { late: true, trim: 0x34363c, lace: 0x3f6fb8, year: 1990, price: 8 }),
  c('cleats', 'sidi-dominator', 'Sidi', 'Dominator 5, black', 'cleat', 0x1e1e21, { late: true, trim: 0x55585e, close: 'buckle', year: 2009, price: 18 }),
  c('cleats', 'chrome-kursk', 'Chrome', 'Kursk Pro SPD sneakers, black', 'cleat', 0x26262a, { late: true, trim: 0x3a3a3f, lace: 0x1a1a1c, sole: 0xe8e4d8, year: 2014, price: 11 }),
  c('cleats', 'giro-rumble', 'Giro', 'Rumble VR, black and red', 'cleat', 0x2a2b2f, { late: true, trim: 0x3f4147, lace: 0xc0282e, sole: 0x1c1c1e, year: 2015, price: 12 }),
  c('cleats', 'quoc-gran-tourer', 'Quoc', 'Gran Tourer, sand', 'cleat', 0xc2ab84, { late: true, trim: 0xa38c66, lace: 0xe8dfc8, sole: 0x2b2620, year: 2019, price: 19 }),
  c('cleats', 'shimano-spd-sandals', 'Shimano', 'SPD sandals, black', 'cleat', 0x26262a, { late: true, trim: 0x3a3a3f, close: 'sandal', year: 1997, price: 10 }),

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
];
export const BLING = CLOTHES.filter(c => c.bling).map(c => c.id);
// Nothing in a slot: bare head, no glasses, bare hands. Tops, bottoms and shoes are never empty.
export const NONE = { head: 'Bare head', eyes: 'No glasses', mouth: 'Own teeth', hands: 'Bare hands', wrist: 'Nothing', socks: 'No-show socks', carry: 'Nothing', cleats: 'No clipless shoes' };
export const CLOTH = Object.fromEntries(CLOTHES.map(p => [p.id, p]));
export const inKit = slot => CLOTHES.filter(p => p.slot === slot);

// What the rider starts in: the tee and shorts the rider has always worn (rust tee, now with jorts), Vans and a cycling cap.
export const START = { head: 'cap-green', eyes: 'none', mouth: 'none', top: 'tee-rust', hands: 'none', wrist: 'none', bottoms: 'jorts-short', socks: 'tube-red',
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
  for (const slot in KIT) if (state.kit[slot] !== 'none' && CLOTH[state.kit[slot]]?.slot !== slot) state.kit[slot] = START[slot];
  state.closet ??= Object.values(START).filter(id => id !== 'none');
  state.look = { ...START_LOOK, ...state.look };
  return state.kit;
}
export const hasCloth = (state, id) => id === 'none' || state.free || state.closet?.includes(id);

// Clipless pedals have a cleat to clip into; every other pedal is a platform.
export const clipless = pedal => !!pedal?.clip || /SPD|ATAC|H\.O\./.test(pedal?.name ?? '');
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
export function soil(state, metres, surface, wet, raining) {
  const muck = surface === 'mud' ? 0.1 : surface === 'water' ? 0.04 : 0.003 + 0.015 * wet;   // per 100 m: a kilometre of mud cakes them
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
// rider every time. Everyone wears something from the same racks the player shops from.
export function someone(n) {
  let s = n * 7919 + 17;
  const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const pick = list => list[Math.floor(roll() * list.length)];
  const kit = {};
  for (const slot in KIT) {
    if (slot === 'mouth') { kit[slot] = 'none'; continue; }    // no rolls, so everyone looks as they did before the grill came
    const list = inKit(slot).filter(p => !p.bling && !p.tackle && !p.stock && !p.late).map(p => p.id);
    kit[slot] = slot in NONE && roll() < (slot === 'head' ? 0.25 : slot === 'cleats' ? 0.6 : 0.55) ? 'none' : pick(list);
  }
  return { kit, look: { skin: Math.floor(roll() * SKIN.length), hair: pick(Object.keys(HAIR)), hairColor: pick(Object.keys(HAIR_COLOR).slice(0, 9)),
    beard: roll() < 0.5 ? 'none' : pick(Object.keys(BEARD)), height: Math.round(160 + roll() * 35) } };
}
