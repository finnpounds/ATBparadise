// What No Hurry's people and bikes are made with (leg.js, leg2.js): clothes, a face, a whole bike from a few parts.
import { STOCK, normalise, reframed } from '../catalogue.js';
export const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
export const rig = o => normalise({ ...reframed({ ...STOCK, ...o }, o.frame), ...o });
