// Who is out doing what on The Big Ring in September (septjobs.js): how each is dressed (docs/rider-photos.md, "Calmer clothes"), as winders.js has the winds' people. No browser in here.
import { NONE, START } from '../apparel.js';

const kit = more => ({ ...START, ...Object.fromEntries(Object.keys(NONE).map(k => [k, 'none'])), socks: 'crew-white', ...more }), who = (k, skin, hair, hairColor, beard, height) => ({ kit: kit(k), look: { skin, hair, hairColor, beard, height } });
export const HARVESTERS = {
  Fenno: who({ top: 'tee-cream', bottoms: 'overalls', shoes: 'boots', head: 'straw-hat' }, 5, 'short', 'grey', 'short', 188),
  Ghislaine: who({ top: 'tee-mustard', bottoms: 'jeans-rolled', shoes: 'boots', head: 'bandana' }, 2, 'long', 'auburn', 'none', 165),
  Wilf: who({ top: 'flannel-red', bottoms: 'work-pants', shoes: 'boots', head: 'mill-cap' }, 1, 'short', 'white', 'moustache', 170),
  Nobu: who({ top: 'tee-cream', over: 'cardigan', bottoms: 'dickies-khaki', shoes: 'boston-clogs', head: 'straw-hat' }, 3, 'short', 'white', 'short', 166),
  Sverre: who({ top: 'thermal', bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, 1, 'long', 'blond', 'full', 192),
  Burgi: who({ top: 'flannel-green', bottoms: 'overalls', shoes: 'boots' }, 2, 'ponytail', 'brown', 'none', 172),
  Moira: who({ top: 'breton', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'boston-clogs' }, 4, 'bun', 'grey', 'none', 160),
  Kiyo: who({ top: 'tee-sky', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'boston-clogs', eyes: 'wire-specs' }, 3, 'bun', 'black', 'none', 157),
  Aki: who({ top: 'tee-rust', bottoms: 'dickies-khaki', shoes: 'chucks-red', head: 'bucket' }, 3, 'curly', 'black', 'none', 171),
};
