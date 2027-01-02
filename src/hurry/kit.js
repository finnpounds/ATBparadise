// What No Hurry's people and bikes are made with (leg.js, leg2.js): clothes, a face, a whole bike from a few parts.
import { STOCK, normalise, reframed } from '../catalogue.js';
export const kit = o => ({ head: 'none', socks: 'darn-tough', shoes: 'boots', ...o }), look = o => ({ skin: 2, hair: 'short', hairColor: 'brown', beard: 'none', height: 172, ...o });
// Hank and Pinion each have one bike the whole way. Hank has three rings and levers that don't click, never in doubt, and bars he can't settle on; Pinion's gears are what change.
// Finn, 2027-01-02: "they both love drivetrains, but Hank likes a 3x9 or a 3x7 like friction setup where you can like really decide very quickly, and then Pinion just loves like a 1x situation"; Pinion "at first, just rides a single speed and like gets gears",
// "a 2x1 ... for the big climbs pinion gets like a wide range cassette. we put not that many gears, and then like eventually is like, oh, like a 1x11 or 1x12 is awesome, because it's just like clicking one way for easier, clicking the other for harder."
export const FRICTION = { shifters: 'rivendell-silver2-thumb', frontShifter: 'rivendell-silver2-thumb-front' };
const ONE = { frontMech: 'none', frontShifter: 'none' };
export const GEARS = {
  one: { hubs: 'white-industries-eno-eccentric', cassette: 'acs-crossfire-18', cranks: 'single-ring-36', rearMech: 'none', shifters: 'none', ...ONE },
  two: { hubs: 'phil-wood-touring-135', cassette: 'single-cog-18', cranks: 'rivendell-silver1-double', rearMech: 'shimano-xt-m730-rd', shifters: 'none', frontMech: 'shimano-xt-m730-fd', frontShifter: FRICTION.frontShifter },      // the rear derailleur only keeps the chain tight
  wide: { hubs: 'shimano-deore-freewheel-hub', cassette: 'shimano-megarange-7', cranks: 'single-ring-36', rearMech: 'shimano-xt-m730-rd', shifters: FRICTION.shifters, ...ONE },
  twelve: { hubs: 'hope-pro-4', cassette: 'shimano-deore-m6100-10-51', cranks: 'middleburn-rs7', rearMech: 'shimano-deore-m6100-rd', shifters: 'shimano-deore-m6100-shifter', chain: 'shimano-m6100-chain', ...ONE },
};
// And his bars. Finn, 2027-01-02: "start with ... cruiser bars ... a little less sweep back and like a touch wider", "goes for drop bars for a little bit", "wide drop bars", "a like wider, bigger bar that's still like upright and swept back, and then it goes back to the normal cruiser bars".
// No tape on any of them: he isn't wrapping them till he's sure.
const UP = { ...FRICTION, levers: 'paul-love-lever-purple' }, ENDS = { shifters: 'rivendell-silver2-barend', frontShifter: 'rivendell-silver2-barend-front', levers: 'dia-compe-287v' };
export const BARS = { cruiser: { bars: 'velo-orange-granola', ...UP }, drops: { bars: 'nitto-noodle', ...ENDS }, wide: { bars: 'crust-towel-rack', ...ENDS }, big: { bars: 'crust-rons-ortho', ...UP } };
export const hanks = bars => ({ ...rig({ frame: 'kona-explosif-93', tyres: 'wtb-velociraptor', brakes: 'paul-motolite-purple', saddle: 'wtb-sst', cranks: 'shimano-xt-m737-cranks', hubs: 'shimano-fh-m950', cassette: 'shimano-hg-9-11-32', rearMech: 'shimano-xt-m739-rd', chain: 'kmc-x9', cargo: 'none', ...BARS[bars] }), bare: true });
export const pinions = gears => rig({ frame: 'w-long-acre', tyres: 'schwalbe-fat-frank', bars: 'tsuru-moon-viewing-bar', saddle: 'porch-glider-saddle', cargo: 'wald-137', bell: 'crane-suzu-riten-gold', grips: 'cork', ...GEARS[gears] });
export const rig = o => normalise({ ...reframed({ ...STOCK, ...o }, o.frame), ...o });
