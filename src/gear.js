// Gear for the games off the bike: golf discs and slingshots. Plain data, no rendering.
// Discs carry their real flight numbers (speed / glide / turn / fade, as printed on the disc) for
// show; what the game flies is the multipliers beside them, on the throw maths in throws.js:
// speed scales the release speed at full power, lift the glide, fade how hard it hooks left at the
// end, turn how far it drifts right while still fast. The stock putter is 1, 1, 1, 0: the disc the
// course was tuned with. Slingshots: speed scales the stone's speed, spread is how far a shot can
// wander off the aim (radians, either way). Real names, as text only.
export const DISCS = {
  aviar: { name: 'Innova Aviar', kind: 'putter', flight: '2 / 3 / 0 / 1', speed: 1, lift: 1, fade: 1, turn: 0 },
  buzzz: { name: 'Discraft Buzzz', kind: 'midrange', flight: '5 / 4 / -1 / 1', speed: 1.06, lift: 1.03, fade: 1, turn: 0.5 },
  leopard: { name: 'Innova Leopard', kind: 'fairway driver', flight: '6 / 5 / -2 / 1', speed: 1.11, lift: 1.06, fade: 0.9, turn: 1, price: 12 },
  destroyer: { name: 'Innova Destroyer', kind: 'distance driver', flight: '12 / 5 / -1 / 3', speed: 1.2, lift: 1.05, fade: 2.2, turn: 0.5, price: 25 },
};
export const SLINGS = {
  fork: { name: 'Forked stick and band', speed: 1, spread: 0.006 },
  b52: { name: 'Daisy B52', speed: 1.08, spread: 0.004 },
  rocket: { name: 'Saunders Wrist-Rocket', speed: 1.15, spread: 0.0025, price: 14 },
  widow: { name: 'Barnett Black Widow', speed: 1.25, spread: 0.0015, price: 24 },
};
// How you get each one that you don't start with. Lost discs lie in the rough by the course (LOST in
// venues.js); the B52 is the prize for the first clean five at the range; the rest are sold at every
// other workshop (sellsGear).
export const LOST_DISCS = ['buzzz', 'leopard'];
export const PRIZE_SLING = 'b52';
export const sellsGear = shop => shop % 2 === 0;
// What a new save holds: the disc in hand, the discs and slingshots owned (the best slingshot is always
// the one used), and which lost discs have been picked up (by place in LOST).
export const freshGear = () => ({ discs: ['aviar'], slings: ['fork'], disc: 'aviar', lost: [] });
