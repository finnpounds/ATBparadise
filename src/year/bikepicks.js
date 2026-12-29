// The three things you pick for your first bike (docs/first-bike.md), and the bike each lot of picks makes: always the same old 26-inch Pronghorn on fat tires, every part one that goes with the rest. No browser in here: check.mjs builds all of them.
// Finn, 2026-12-29: "an old, decently fat tire 26 ... 2 different sweatback chill bars and then 2 different like drop bar styles ... you can choose the old 3x, or ... classic 1x setup ... Then after 3 by or 1 by, just like friction versus index".
import { normalise, frontOf } from '../catalogue.js';
import { buildFor } from '../completes.js';

export const PLAIN = normalise({ ...buildFor('antelope') });
export const PICKS = { bars: ['nitto-b352-albatross', 'nitto-b353-bosco', 'nitto-randonneur', 'crust-towel-rack'], rings: ['3x', '1x'], lever: ['friction', 'index'] };
const DROPS = { 'nitto-randonneur': 'kalloy-quill', 'crust-towel-rack': 'nitto-dirt-drop' };      // and the stem each is held by
const NINE = { hubs: 'shimano-fh-m525', cassette: 'shimano-hg-9-11-34', chain: 'shimano-hg-9-chain', rearMech: 'shimano-xt-m750-rd' };
// One ring wants a big cog behind it, and the only levers that click on drops here are for nine: both of those come with nine cogs, 11 to 34. The rest keep the seven it had.
export function bikeOf({ bars = PICKS.bars[0], rings = '3x', lever = 'index' } = {}) {
  const drop = DROPS[bars], one = rings === '1x', nine = one || !!drop && lever === 'index', shifters = drop ? lever === 'index' ? 'shimano-dura-ace-bs77' : 'rivendell-silver2-barend' : lever !== 'index' ? 'suntour-power-ratchet' : nine ? 'shimano-xt-m750-shifters' : 'shimano-stx-rc-shifters';
  return normalise({ ...PLAIN, bars, shifters, frontShifter: one ? 'none' : frontOf(shifters), ...drop && { stem: drop, levers: 'tektro-rl340', grips: 'cork' }, ...nine && NINE, ...one && { cranks: 'surly-od-crankset', frontMech: 'none' } });
}
