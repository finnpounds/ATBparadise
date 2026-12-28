// Who has the four winds of The Big Ring, and who has been arguing about them (winds.js): how each is dressed (docs/rider-photos.md, "Calmer clothes"). No browser in here.
import { NONE, START } from '../apparel.js';

const kit = more => ({ ...START, ...Object.fromEntries(Object.keys(NONE).map(k => [k, 'none'])), socks: 'crew-white', ...more }), look = (skin, hair, hairColor, beard, height) => ({ skin, hair, hairColor, beard, height });
const who = (k, l) => ({ kit: kit(k), look: l });
export const WINDERS = {
  Augusta: who({ top: 'tee-cream', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }, look(5, 'bun', 'white', 'none', 160)),
  Leopold: who({ top: 'thermal', over: 'puffer-vest', bottoms: 'work-pants', shoes: 'boots', head: 'mill-cap' }, look(1, 'short', 'white', 'moustache', 182)),
  Urs: who({ top: 'flannel-green', bottoms: 'work-pants', shoes: 'boots', head: 'beanie' }, look(2, 'short', 'grey', 'full', 186)),
  Hanae: who({ top: 'tee-heather', over: 'happi-coat', bottoms: 'jeans-rolled', shoes: 'boston-clogs', head: 'straw-hat' }, look(3, 'bun', 'grey', 'none', 154)),
  Maybelle: who({ top: 'tee-mustard', bottoms: 'jeans-rolled', shoes: 'cowboy-boots', head: 'cowboy-hat' }, look(4, 'long', 'grey', 'none', 168)),
  Purdy: who({ top: 'breton', over: 'slicker', bottoms: 'work-pants', shoes: 'boots', head: 'porter-cap' }, look(6, 'short', 'white', 'full', 176)),
  Ivo: who({ top: 'tee-rust', bottoms: 'work-pants', shoes: 'boots' }, look(2, 'short', 'brown', 'full', 184)), Bettina: who({ top: 'tee-sky', bottoms: 'overalls', shoes: 'boots', head: 'bandana' }, look(4, 'curly', 'black', 'none', 167)),
  Osric: who({ top: 'flannel-red', bottoms: 'jeans-rolled', shoes: 'boots' }, look(1, 'curly', 'ginger', 'short', 179)), Lale: who({ top: 'tee-cream', bottoms: 'dickies-khaki', shoes: 'chucks-red' }, look(5, 'long', 'black', 'none', 164)), Jory: who({ top: 'hoodie-grey', bottoms: 'jeans-rolled', shoes: 'boots', head: 'beanie' }, look(6, 'short', 'black', 'none', 172)),
};
