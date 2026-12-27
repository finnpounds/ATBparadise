// Everybody in Second Best Day Ever, in one place: the street as they are, who they are in the game, and the people his computer made.
// docs/second.md says who is who. Clothes and looks are apparel.js ids. Nothing in the story ever says who a player is at home.
import * as THREE from 'three';
import { normalise } from '../catalogue.js';
import { CLOTH } from '../apparel.js';
import { HIS_BIKE, HIS } from './home.js';

// The people of the first day. Every one of them turns up again.
const kit = o => ({ ...HIS.kit, head: 'none', socks: 'crew-white', shoes: 'boots', ...o }), look = o => ({ ...HIS.look, ...o });
// His best friend, who he lives with, one look for the whole story (Finn, 2026-12-24: "Your best friend in the game should wear the klattermusen jacket at all times. And
// Patagonia baggies in purple in the summer with a PDOX shirt. And he should have like a super sick crust romancier."). The jacket is always there: worn, or on a warm
// day round his waist. cold: fall, winter and thaw; warm: spring, summer and most of the game. The shoes are never right: that is his, clogs on a bike.
// Plain ones, with plain gray socks, since 2026-12-27: they were lime green over argyle to the knee, and Finn: "It's just ridiculous ... a little more chill and cool". PDOX: which shirt, once it is in apparel.js.
const PDOX = ['pdox-tee-spruce'].find(id => CLOTH[id]) ?? 'pocket-tee-navy';
export const FRIEND = {
  cold: kit({ top: 'skoll', bottoms: 'work-pants', socks: 'darn-tough', shoes: 'boston-clogs' }),
  warm: kit({ top: PDOX, over: 'skoll', layer: 'waist', bottoms: 'baggies-purple', socks: 'darn-tough', shoes: 'boston-clogs' }),
  look: look({ skin: 3, hair: 'curly', hairColor: 'dark', beard: 'stubble', height: 184 }),
  // In the game only (real life's bikes are middling): a Romanceür done properly.
  bike: normalise({ ...HIS_BIKE, frame: 'crust-romanceur', paint: 'factory', tyres: 'rene-herse-babyshoe-pass', rims: 'velocity-dyad', bars: 'crust-towel-rack', grips: 'newbaums-yellow', cranks: 'rene-herse-cranks', brakes: 'paul-neo-retro', levers: 'tektro-rl340',
    shifters: 'rivendell-silver2-barend', saddle: 'brooks-team-pro', pedals: 'mks-lambda', cargo: 'none' }),
};
export const TOWN = {
  driver: { kit: kit({ head: 'transit-cap', top: 'breton', over: 'transit-coat', bottoms: 'work-pants' }), look: look({ skin: 4, beard: 'moustache', hair: 'buzz', hairColor: 'grey' }) },
  pharmacist: { kit: kit({ top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 164 }) },
  kid: { kit: kit({ head: 'five-panel', top: 'ringer-red', bottoms: 'jeans-rolled', shoes: 'chucks-black' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', height: 150 }) },
  sweeper: { kit: kit({ head: 'mill-cap', top: 'flannel-green', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 2, hair: 'short', hairColor: 'white', beard: 'full', height: 172 }) },
  librarian: { kit: kit({ top: 'tee-cream', over: 'cardigan', bottoms: 'dickies-khaki', shoes: 'docs', eyes: 'wire-specs' }), look: look({ skin: 5, hair: 'afro', hairColor: 'black', height: 168 }) },
  friend: { kit: FRIEND.cold, look: FRIEND.look },
  shopper: { kit: kit({ head: 'bucket', top: 'thermal', bottoms: 'jeans-rolled' }), look: look({ skin: 1, hair: 'long', hairColor: 'auburn', height: 166 }) },
  uncle: { kit: kit({ head: 'beret', top: 'wool-sweater', bottoms: 'work-pants' }), look: look({ skin: 4, hair: 'short', hairColor: 'grey', beard: 'goatee', height: 175 }) },
};
// What they ride: city bikes, older ones, with a basket.
export const CITY = ['schwinn-crisscross-94', 'schwinn-high-sierra-86', 'ross-mt-hood-85'].map((frame, i) => normalise({ ...HIS_BIKE, frame, bars: 'nitto-b352-albatross', cargo: i === 1 ? 'none' : 'wald-137' }));

// In the game. A player comes in the plain starting clothes everybody gets (their first night: START_PLAIN with their own height), and by the
// second they look like this. name is what hangs over their head (D.folk(...).tag(name)); at: who they are on the street, for whoever writes a scene.
export const PLAIN = kit({ top: 'tee-cream', bottoms: 'jorts-knee', shoes: 'chucks-black' });
export const PLAYERS = {
  onTime_44: { name: 'onTime_44', at: 'driver', kit: kit({ head: 'cap-flipped', top: 'pocket-tee-brown', bottoms: 'baggies-navy', shoes: 'chucks-black' }), look: look({ skin: 4, beard: 'moustache', hair: 'buzz', hairColor: 'grey' }) },
  hedge: { name: 'hedge', at: 'pharmacist', kit: kit({ head: 'bucket', top: 'tee-mustard', bottoms: 'g-shorts-olive', shoes: 'chucks-black' }), look: look({ skin: 1, hair: 'bun', hairColor: 'grey', height: 164 }) },
  kenlord9000: { name: 'kenlord9000', at: 'kid', kit: kit({ head: 'five-panel', top: 'ringer-red', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 3, hair: 'shaggy', hairColor: 'dark', height: 150 }) },
  guest7: { name: 'Guest 7', at: 'sweeper', kit: PLAIN, look: look({ skin: 2, hair: 'short', hairColor: 'white', beard: 'full', height: 172 }) },
  quiet_please: { name: 'quiet_please', at: 'librarian', kit: kit({ top: 'flannel-green', bottoms: 'dickies-khaki', shoes: 'docs', eyes: 'wire-specs' }), look: look({ skin: 5, hair: 'afro', hairColor: 'black', height: 168 }) },
  wrongshoes: { name: 'wrongshoes', at: 'friend', kit: FRIEND.warm, look: FRIEND.look },
};

// The computer people. None of them was typed. Each lives at one place on the island and is in the middle of something.
export const MADE = {
  murph: { name: 'Murph', place: null, kit: kit({ head: 'beanie', top: 'wool-sweater', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 2, hair: 'short', hairColor: 'grey', height: 196 }) },
  pell: { name: 'Pell', place: 'mill', kit: kit({ top: 'thermal', over: 'none', bottoms: 'overalls', shoes: 'boston-clogs' }), look: look({ skin: 2, hair: 'bun', hairColor: 'auburn', height: 170 }) },
  captain: { name: 'The Captain', place: 'harbour', kit: kit({ head: 'mill-cap', top: 'breton', bottoms: 'work-pants', shoes: 'work-boots' }), look: look({ skin: 3, hair: 'short', hairColor: 'white', beard: 'full', height: 178 }) },
  clerk: { name: 'The clerk', place: 'station', kit: kit({ head: 'transit-cap', top: 'pocket-tee-navy', bottoms: 'dickies-khaki', shoes: 'docs' }), look: look({ skin: 1, hair: 'short', hairColor: 'black', height: 166 }) },
  bev: { name: 'Bev', place: 'landing', kit: kit({ head: 'bucket', top: 'tee-heather', bottoms: 'overalls', shoes: 'work-boots' }), look: look({ skin: 5, hair: 'long', hairColor: 'black', height: 168 }) },
  otto: { name: 'Otto', place: 'tophut', kit: kit({ head: 'beret', top: 'fair-isle', bottoms: 'jeans-rolled', shoes: 'work-boots' }), look: look({ skin: 1, hair: 'buzz', hairColor: 'white', beard: 'moustache', height: 182 }) },
  ida: { name: 'Ida', place: 'light', kit: kit({ top: 'wool-sweater', over: 'detroit-jacket', bottoms: 'jeans-rolled', shoes: 'docs', eyes: 'wire-specs' }), look: look({ skin: 4, hair: 'bun', hairColor: 'white', height: 160 }) },
  dot: { name: 'Dot', place: 'shack', kit: kit({ head: 'cap-red', top: 'ringer-red', bottoms: 'jorts-knee', shoes: 'chucks-black' }), look: look({ skin: 5, hair: 'curly', hairColor: 'black', height: 158 }) },
};
// The one he got forty of.
export const TRAVELER = { name: '', kit: kit({ top: 'tee-cream', bottoms: 'dickies-khaki' }), look: look({ skin: 3, hair: 'short', hairColor: 'dark', height: 176 }) };

// A name over a head: only ever for players, and only in the game.
const tags = new Map();
export function nameTag(words) {
  if (!tags.has(words)) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = '600 44px system-ui, sans-serif'; x.font = font;
    c.width = Math.ceil(x.measureText(words).width) + 40; c.height = 64; x.font = font; x.fillStyle = '#14161a99'; x.beginPath(); x.roundRect(0, 0, c.width, 64, 18); x.fill(); x.fillStyle = '#f7f1e3'; x.textBaseline = 'middle'; x.fillText(words, 20, 34);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; tags.set(words, { material: new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }), wide: c.width / 64 });
  }
  const { material, wide } = tags.get(words), s = new THREE.Sprite(material); s.scale.set(0.2 * wide, 0.2, 1); return s;
}
