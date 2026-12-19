// Gear for the games off the bike: golf discs and slingshots. Plain data, no rendering.
// Discs carry their real flight numbers (speed / glide / turn / fade, as printed on the disc), and
// those are what the game flies (throws.js says how each number moves the disc). The stock putter, an
// Aviar, is the disc the course was tuned with. Slingshots: speed scales the stone's speed, spread is how far a shot can
// wander off the aim (radians, either way). Real names, as text only. A disc's colour is only how it looks.
export const DISCS = {
  aviar: { name: 'Innova Aviar', kind: 'putter', flight: '2 / 3 / 0 / 1', color: 0xf2c531 },
  buzzz: { name: 'Discraft Buzzz', kind: 'midrange', flight: '5 / 4 / -1 / 1', color: 0xe0399a },
  leopard: { name: 'Innova Leopard', kind: 'fairway driver', flight: '6 / 5 / -2 / 1', price: 12, color: 0x22b8cf },
  destroyer: { name: 'Innova Destroyer', kind: 'distance driver', flight: '12 / 5 / -1 / 3', price: 25, color: 0xf0612a },
  // Found only, lying in the woods (world.js finds): never sold.
  zone: { name: 'Discraft Zone', kind: 'putter', flight: '4 / 3 / 0 / 3', found: true, color: 0xeeeeea },
  roc3: { name: 'Innova Roc3', kind: 'midrange', flight: '5 / 4 / 0 / 3', found: true, color: 0x8b5cf6 },
  river: { name: 'Latitude 64 River', kind: 'fairway driver', flight: '7 / 7 / -1 / 1', found: true, color: 0x84cc16 },
};
export const SLINGS = {
  fork: { name: 'Forked stick and band', speed: 1, spread: 0.006 },
  b52: { name: 'Daisy B52', speed: 1.08, spread: 0.004 },
  rocket: { name: 'Saunders Wrist-Rocket', speed: 1.15, spread: 0.0025, price: 14 },
  scout: { name: 'SimpleShot Scout', speed: 1.2, spread: 0.002, found: true },   // found only, in the woods
  widow: { name: 'Barnett Black Widow', speed: 1.25, spread: 0.0015, price: 24 },
};
// How you get each one that you don't start with. Lost discs lie in the rough by the course (LOST in
// venues.js); the B52 is the prize for the first clean five at the range; the rest are sold at every
// other workshop (sellsGear). Those marked found lie in the woods on every map (world.js, after the stashes).
export const LOST_DISCS = ['buzzz', 'leopard'];
export const PRIZE_SLING = 'b52';
export const sellsGear = shop => shop % 2 === 0;
// What a new save holds: the disc in hand, the discs and slingshots owned (the best slingshot is always
// the one used), and which lost discs have been picked up (by place in LOST).
export const freshGear = () => ({ discs: ['aviar'], slings: ['fork'], disc: 'aviar', lost: [] });
// Cameras (Finn, 2026-12-19: "have a camera also and like set your bike up and take pictures ... of animals"): taken out
// off the bike like the other gear (photo.js). Real names, as text only. mm: the lens (two numbers for a zoom), on 35 mm film;
// look: the film's colour (photo.js's LOOKS). Everyone starts with the disposable; the rest are sold where discs are.
export const CAMERAS = {
  funsaver: { name: 'Kodak FunSaver', kind: 'disposable, 30 mm', mm: [30], look: 'disposable' },
  epic: { name: 'Olympus Stylus Epic', kind: 'point and shoot, 35 mm f/2.8, Portra 400', mm: [35], look: 'portra', price: 15 },
  k1000: { name: 'Pentax K1000', kind: 'SLR, 50 mm f/2, Tri-X black and white', mm: [50], look: 'trix', price: 22 },
  fm2: { name: 'Nikon FM2', kind: 'SLR, 70-210 mm zoom, Velvia slide film', mm: [70, 210], look: 'velvia', price: 40 },
};
export const camerasOf = state => (state.gear.cams ??= ['funsaver']);
