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
// Slingshots and BB guns ("slings" in the save, since slingshots came first). Each has a type, which says how it
// shoots on the range:
//   sling:  hold to draw (0.7 s to full), let go. A stone: slow and heavy, so it drops a lot; the aim drifts, more
//           as the arm tires at full draw. speed scales the stone's speed.
//   lever:  a lever-action BB gun. One press works the lever (cocks it), the next fires, always at full power.
//   pump:   a multi-pump gun. Hold to pump (pump s a stroke, up to pumps); let go to fire. More pumps, a faster BB;
//           sighted in at full pumps, so a short-pumped shot hits low.
//   pistol: a CO2 BB pistol. Each press fires; held out at arm's length, so it sways more.
// spread is how far the aim drifts (radians); scatter is a BB gun's random throw off the aim on each shot (a
// smooth bore and a round BB: they never group as tight as the drift alone would say). A BB gun's muzzle is the
// BB's speed in m/s at full power, from the maker's printed fps (Red Ryder 350, Buck 240, 760 Pumpmaster 625 at
// ten pumps, Powerline 15XT 480); drag is a 4.5 mm steel BB's (it loses a third of its speed over 30 m).
const BB = 0.0136;
export const SLINGS = {
  fork: { name: 'Forked stick and band', type: 'sling', speed: 1, spread: 0.006 },
  b52: { name: 'Daisy B52', type: 'sling', speed: 1.08, spread: 0.004 },
  rocket: { name: 'Saunders Wrist-Rocket', type: 'sling', speed: 1.15, spread: 0.0025, price: 14 },
  scout: { name: 'SimpleShot Scout', type: 'sling', speed: 1.2, spread: 0.002, found: true },   // found only, in the woods
  widow: { name: 'Barnett Black Widow', type: 'sling', speed: 1.25, spread: 0.0015, price: 24 },
  // BB guns (2026-12-18). Faster and flatter than any stone, but they throw wider and take their time between shots.
  buck: { name: 'Daisy Buck', type: 'lever', muzzle: 73, drag: BB, spread: 0.002, scatter: 0.004, cock: 0.45, found: true },
  ryder: { name: 'Daisy Red Ryder', type: 'lever', muzzle: 107, drag: BB, spread: 0.0018, scatter: 0.003, cock: 0.45, price: 20 },
  xt15: { name: 'Daisy Powerline 15XT', type: 'pistol', muzzle: 146, drag: BB, spread: 0.005, scatter: 0.0035, cock: 0.25, found: true },
  pump760: { name: 'Crosman 760 Pumpmaster', type: 'pump', muzzle: 190, drag: BB, spread: 0.0015, scatter: 0.0015, pump: 0.3, pumps: 10, price: 32 },
};
export const isGun = g => g.type !== 'sling';
// What it says on a shop shelf or a found card.
export const slingNote = g => g.type === 'sling' ? `Slingshot: ${Math.round((g.speed - 1) * 100)}% faster stones, ${g.spread < 0.002 ? 'very steady' : g.spread < 0.005 ? 'steadier' : 'a wobbly'} aim`
  : `${{ lever: 'Lever-action BB gun', pump: 'Pump BB gun', pistol: 'CO2 BB pistol' }[g.type]}: ${Math.round(g.muzzle * 3.281)} fps, `
    + { lever: 'work the lever between shots', pump: `pump it up to ${g.pumps} times, more for a flatter shot`, pistol: 'a shot each press, but it sways' }[g.type];
// How you get each one that you don't start with. Lost discs lie in the rough by the course (LOST in
// venues.js); the B52 is the prize for the first clean five at the range; the rest are sold at every
// other workshop (sellsGear). Those marked found lie in the woods on every map (world.js, after the stashes).
export const LOST_DISCS = ['buzzz', 'leopard'];
export const PRIZE_SLING = 'b52';
export const sellsGear = shop => shop % 2 === 0;
// What a new save holds: the disc in hand, the discs and slingshots owned, and which lost discs have been picked
// up (by place in LOST). gear.sling, once set, is the slingshot or gun in hand (△ or 2 changes it at the range);
// without one it is the best slingshot owned.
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
// Binoculars for birding (Finn, 2026-12-20: "You could put a little birding in the game as well"): taken out from the bag on foot
// like the camera (photo.js). fov: the view through them (degrees, up the screen); hold: seconds a bird must stay in the middle to
// be named; shake: how much the view sways in the hands. Everyone starts with an old pair; the rest are sold where cameras are.
export const BINOCULARS = {
  tasco: { name: 'Tasco 7x35', kind: 'an old pair, 7x', fov: 6.4, hold: 1.3, shake: 1.6 },
  bushnell: { name: 'Bushnell Legend 8x42', kind: '8x, sharp and bright', fov: 5.6, hold: 0.9, shake: 1.1, price: 12 },
  monarch: { name: 'Nikon Monarch 7 8x42', kind: '8x, a wide, crisp view', fov: 6, hold: 0.6, shake: 0.9, price: 25 },
  swaro: { name: 'Swarovski EL 10x42', kind: '10x, the best glass there is', fov: 4.6, hold: 0.45, shake: 0.8, price: 45 },
};
export const glassesOf = state => (state.gear.glass ??= ['tasco']);
export const glassOf = state => { const own = glassesOf(state); return BINOCULARS[own.includes(state.gear.bino) ? state.gear.bino : own.at(-1)]; };
