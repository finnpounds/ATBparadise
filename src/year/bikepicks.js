// The three things you pick for your first bike (docs/first-bike.md), and the bike each lot of picks makes: always the same old 26-inch Pronghorn on fat tires, every part one that goes with the rest. No browser in here: check.mjs builds all of them.
// Finn, 2026-12-29: "an old, decently fat tire 26 ... 2 different sweatback chill bars and then 2 different like drop bar styles ... you can choose the old 3x, or ... classic 1x setup ... Then after 3 by or 1 by, just like friction versus index".
import { normalise, frontOf } from '../catalogue.js';
import { buildFor } from '../completes.js';

export const PLAIN = normalise({ ...buildFor('antelope') });
export const PICKS = { bars: ['nitto-b352-albatross', 'nitto-b353-bosco', 'nitto-randonneur', 'crust-towel-rack'], rings: ['3x', '1x'], lever: ['friction', 'index'] };
const DROPS = { 'nitto-randonneur': 'kalloy-quill', 'crust-towel-rack': 'nitto-dirt-drop' };      // and the stem each is held by
const NINE = { hubs: 'shimano-fh-m525', cassette: 'shimano-hg-9-11-34', chain: 'shimano-hg-9-chain', rearMech: 'shimano-xt-m750-rd' };
// The one ring (Finn, the same night: "it should be a bigger range cassette. Like a 38, and then, yeah ... 11 to 42, or 11 to 46. Maybe 11 to 44"): an old silver crank with a 38 on it, and Goodenough's ten cogs, 11 to 46, the nearest there is, with the derailleur that reaches them.
const ONE = { hubs: 'shimano-fh-m525', cranks: 'single-ring-36', rings: 'wolf-tooth-dropstop-110-38', cassette: 'goodenough-plenty-11-46', chain: 'kmc-x10', rearMech: 'goodenough-plenty-rd', frontMech: 'none', frontShifter: 'none' };
// The only levers that click on drops with three rings are for nine, so those come with nine cogs, 11 to 34. The rest of the threes keep the seven it had.
export function bikeOf({ bars = PICKS.bars[0], rings = '3x', lever = 'index' } = {}) {
  const drop = DROPS[bars], one = rings === '1x', clicks = lever === 'index', shifters = !clicks ? drop ? 'rivendell-silver2-barend' : 'suntour-power-ratchet' : one ? drop ? 'goodenough-plenty-barend' : 'goodenough-plenty-trigger' : drop ? 'shimano-dura-ace-bs77' : 'shimano-stx-rc-shifters';
  return normalise({ ...PLAIN, bars, shifters, frontShifter: frontOf(shifters), ...drop && { stem: drop, levers: 'tektro-rl340', grips: 'cork' }, ...one ? ONE : drop && clicks && NINE });
}
