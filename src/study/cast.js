// Who is in Independent Study, and what they ride (docs/study.md). Everybody in it is invented.
import * as THREE from 'three';
import { person } from '../peopleMesh.js';
import { buildFor } from '../completes.js';
import { normalise } from '../catalogue.js';
import { kit } from '../owners/bike.js';

const wear = (k, l) => ({ kit: kit(k), look: { skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...l } }), PI = Math.PI;
// You, by the time of year. The pack goes everywhere.
const ME = { skin: 3, hair: 'shaggy', hairColor: 'brown', height: 172 };
export const YOU = {
  warm: wear({ top: 'tee-mustard', bottoms: 'jorts-knee', shoes: 'vans-old-skool', socks: 'tube-red', carry: 'daypack' }, ME),
  fall: wear({ top: 'thermal', over: 'chore-coat', bottoms: 'jeans-rolled', shoes: 'vans-old-skool', carry: 'daypack' }, ME),
  wet: wear({ top: 'thermal', over: 'slicker', bottoms: 'jeans-rolled', shoes: 'bean-boots' }, ME),
  cold: wear({ head: 'pom-beanie', top: 'wool-sweater', over: 'mackinaw', bottoms: 'jeans-rolled', shoes: 'bean-boots', hands: 'mittens', carry: 'scarf' }, ME),
};
export const SLEEVES = { warm: { sleeve: 0xd9a63a, skin: 0xc98f68, bare: true, tee: 0xd9a63a }, fall: { sleeve: 0x4a5f86, skin: 0xc98f68 }, wet: { sleeve: 0xe3b52e, skin: 0xc98f68 }, cold: { sleeve: 0x9c2f2b, skin: 0xc98f68 } };

export const NOOR = wear({ top: 'thermal', over: 'hoodie-navy', bottoms: 'running-shorts', shoes: 'samba', socks: 'ragg-wool' }, { skin: 4, hair: 'ponytail', hairColor: 'black', height: 157 });
export const NOOR_COX = wear({ head: 'cap-flipped', top: 'thermal', over: 'windbreaker', bottoms: 'lycra', shoes: 'samba' }, { skin: 4, hair: 'ponytail', hairColor: 'black', height: 157 });
export const TINY = wear({ top: 'tank-white', bottoms: 'lycra', shoes: 'arizona', socks: 'ragg-wool' }, { skin: 1, hair: 'shaggy', hairColor: 'blond', height: 203 });
export const FELIX = wear({ top: 'tuxedo-tee', over: 'cardigan', bottoms: 'jeans-rolled', shoes: 'docs', eyes: 'wire-specs', carry: 'bow-tie' }, { skin: 5, hair: 'curly', hairColor: 'black', height: 170 });
export const LIND = wear({ top: 'argyle-sweater', bottoms: 'work-pants', shoes: 'docs', eyes: 'wire-specs' }, { skin: 1, hair: 'short', hairColor: 'white', beard: 'full', height: 182 });
export const CLERK = wear({ top: 'tee-cream', over: 'cardigan', bottoms: 'work-pants', shoes: 'docs', eyes: 'wire-specs' }, { skin: 4, hair: 'bun', hairColor: 'grey', height: 166 });
export const GUIDE = wear({ head: 'straw-hat', top: 'rugby', bottoms: 'dickies-khaki', shoes: 'samba', carry: 'neck-bandana' }, { skin: 3, hair: 'short', hairColor: 'black', height: 179 });
export const GROUP = [
  wear({ head: 'bucket', top: 'bowling', over: 'none', bottoms: 'cargo', shoes: 'chaco', carry: 'fanny-pack' }, { skin: 1, hair: 'short', hairColor: 'grey', beard: 'moustache', height: 176 }),
  wear({ top: 'fair-isle', bottoms: 'work-pants', shoes: 'samba', carry: 'scarf' }, { skin: 1, hair: 'bun', hairColor: 'white', height: 158 }),
  wear({ top: 'flannel-green', bottoms: 'jeans-rolled', shoes: 'chucks-black', eyes: 'wire-specs' }, { skin: 5, hair: 'short', hairColor: 'black', beard: 'full', height: 185 }),
  wear({ head: 'cap-green', top: 'ringer-red', bottoms: 'jorts-knee', shoes: 'chucks-red' }, { skin: 5, hair: 'curly', hairColor: 'black', height: 124 }),
  wear({ top: 'tee-sky', over: 'hoodie-orange', bottoms: 'jeans-rolled', shoes: 'vans-old-skool' }, { skin: 2, hair: 'long', hairColor: 'black', height: 163 }),
  wear({ head: 'beret', top: 'breton', bottoms: 'jeans-rolled', shoes: 'docs' }, { skin: 2, hair: 'short', hairColor: 'black', height: 169 }),
  wear({ top: 'snap-t', bottoms: 'musa', shoes: 'boots', carry: 'daypack' }, { skin: 1, hair: 'ponytail', hairColor: 'blond', height: 172 }),
  wear({ head: 'mill-cap', top: 'wool-sweater', bottoms: 'work-pants', shoes: 'boots' }, { skin: 3, hair: 'short', hairColor: 'white', beard: 'stubble', height: 170 }),
];
// People with somewhere to be. n: which, any number. cold: dressed for it.
export function passer(n, cold = false) {
  const p = (l, k) => l[(n * k + (n >> 2)) % l.length];
  return wear({ top: p(['tee-cream', 'flannel-red', 'rugby', 'breton', 'thermal', 'tee-sky', 'wool-sweater', 'tee-mustard'], 3), over: cold ? p(['mackinaw', 'chore-coat', 'hoodie-grey', 'cardigan', 'hoodie-navy'], 2) : 'none', bottoms: cold ? p(['jeans-rolled', 'work-pants'], 1) : p(['jeans-rolled', 'dickies-khaki', 'running-shorts', 'jorts-knee', 'work-pants'], 3),
    shoes: p(['chucks-black', 'samba', 'docs', 'vans-old-skool', 'boots'], 2), head: cold ? p(['beanie', 'none', 'pom-beanie'], 1) : 'none', carry: p(['daypack', 'none', 'daypack', 'scarf', 'musette'], cold ? 3 : 1), eyes: n % 4 ? 'none' : 'wire-specs' },
  { skin: n * 5 % 7, hair: p(['short', 'long', 'curly', 'ponytail', 'shaggy', 'bun'], 5), hairColor: p(['black', 'brown', 'blond', 'brown'], 3), height: 158 + n * 7 % 28 });
}
// Staff. In an apron, whatever else: a person's group, for D.folk. The name tag is things.js, pinned on.
const STAFF_LOOK = { skin: 2, hair: 'bun', hairColor: 'white', height: 162 };
export function staff({ over = 'none', head = 'none', apron = true } = {}) {
  const w = { ...wear({ head, top: 'flannel-green', over, bottoms: 'work-pants', shoes: 'boots', eyes: 'wire-specs' }, STAFF_LOOK) };
  const me = person(w, { rest: 1, extra: apron ? add => {
    const put = (geo, c, bone, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.rotation.set(rx, 0, 0); add(m, bone); }, B = (...s) => new THREE.BoxGeometry(...s), k = 162 / 176;
    put(B(0.23, 0.3, 0.02), 0x3d4a5c, 1, 0, 1.2 * k, 0.132); put(B(0.33, 0.44, 0.02), 0x3d4a5c, 0, 0, 0.86 * k, 0.14); put(B(0.2, 0.12, 0.012), 0x34404f, 0, 0, 0.9 * k, 0.155);
    for (const s of [-1, 1]) put(B(0.02, 0.2, 0.012), 0x3d4a5c, 1, s * 0.085, 1.41 * k, 0.115, -0.5);
  } : null });
  return me;
}
export const STAFF_1971 = { ...wear({ top: 'flannel-green', bottoms: 'work-pants', shoes: 'boots' }, STAFF_LOOK) };

// ---- The three nobody came back for, as they come off the pile. Which one is yours is kept ('bike'). ----
const lamp = b => normalise({ ...b, light: 'cateye-hl-500' }), plain = b => normalise({ ...b, cargo: 'none', bell: 'none' });
export const PICKS = [
  { id: 'klunker', name: 'Ross Mt. Hood, 1985', words: 'The brown one. It weighs as much as the other two.', bike: plain(buildFor('klunker')) },
  { id: 'crisscross', name: 'Schwinn Crisscross, 1994', words: 'You sit up in that one. You can see over people.', bike: plain(buildFor('crisscross')) },
  { id: 'xo1', name: 'Bridgestone XO-1, 1992', words: 'Somebody graduated and left that. I know.', bike: plain(buildFor('xo1')) },
];
// Yours; and with a lamp on it, from October on.
export const bikeOf = (n, lit = false) => lit ? PICKS[n]?.lit ?? ((PICKS[n] ?? PICKS[0]).lit = lamp((PICKS[n] ?? PICKS[0]).bike)) : (PICKS[n] ?? PICKS[0]).bike;
export const LOANER = plain(buildFor('antelope'));   // what other people are put on
