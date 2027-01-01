// Which derailleur, shifter and chain go with a cassette (Finn, 2026-12-31, playing No Hurry: "There also seem to be a lot of 12-speed cassettes, and then not a lot of derailleurs that fit them that are available").
// economy.js fills a shop's shelf out by it, so that a cassette can be finished where it is sold; the parts screen says what shifts it, or which shop has that. The same rules as gearing() in catalogue.js. No rendering, no dice.
import { title, samePull, PAST } from './catalogue.js';

// The derailleur reaches the biggest cog and takes up the chain between the biggest and the smallest, with one ring up front.
export const reaches = (cs, rd) => { const top = Math.max(...cs.cogs); return rd.id !== 'none' && rd.kind !== 'tensioner' && top <= rd.maxCog + PAST && top - Math.min(...cs.cogs) <= rd.capacity; };
// It clicks from cog to cog, or it is a friction lever (or has that mode), which shifts anything by feel.
export const clicks = (cs, rd, sh) => !!sh.speeds && sh.speeds === cs.cogs.length && samePull(sh.pull, rd.pull) && (sh.pull === 'cues') === (cs.spacing === 'linkglide');
export const shifts = (cs, rd, sh) => reaches(cs, rd) && (clicks(cs, rd, sh) || !!sh.friction);
const wide = s => s <= 8 ? 8 : s;
export const chained = (cs, ch) => ch.speeds > 1 && wide(ch.speeds) >= wide(cs.cogs.length);

// The best pair for it out of these derailleurs and shifters, or null. Clicking comes before friction, then what is out already (out: has(slot, part)), then the same pull before a mix of two, then the cassette's own maker, then the order given.
export function pairFor(cs, rds, shs, out = () => true) {
  let best = null, least = Infinity;
  for (const rd of rds) if (reaches(cs, rd)) for (const sh of shs) if (shifts(cs, rd, sh)) {
    const cost = (clicks(cs, rd, sh) ? 0 : 100) + (sh.pull === rd.pull ? 0 : 2) + (out('rearMech', rd) ? 0 : 10) + (out('shifters', sh) ? 0 : 10) + (rd.by === cs.by ? 0 : 1) + (sh.by === cs.by ? 0 : 1);
    if (cost < least) { least = cost; best = [rd, sh]; }
  }
  return best;
}

const named = sh => title(sh).replace(/, rear(?=,|$)/, '');   // the rear half of a pair, without saying so
// What the parts screen says of a cassette on sale: '' if the bike shifts it already or there is nothing to shift. here: [slot, part] on sale in this shop; others: [{ at, has: [[slot, part]...] }] for the rest of the island.
const of = (list, slot) => list.filter(([s]) => s === slot).map(([, p]) => p);
export function matchSays(cs, bike, here, others) {
  if (cs.cogs.length < 2 || reaches(cs, bike.rearMech) && clicks(cs, bike.rearMech, bike.shifters)) return '';
  const pair = has => pairFor(cs, of(has, 'rearMech'), of(has, 'shifters')), good = q => q && clicks(cs, ...q), mine = pair(here);
  if (good(mine)) return `Shifts with the ${title(mine[0])} and the ${named(mine[1])}, both here`;
  const there = others.find(q => good(pair(q.has)));
  if (there) return `${there.at} has the derailleur and shifter for it`;
  const all = pair([...here, ...others.flatMap(q => q.has)]), at = (slot, p) => here.some(q => q[1] === p) ? 'here' : `at ${others.find(q => q.has.some(([s, r]) => s === slot && r === p)).at}`;
  if (good(all)) return `The derailleur for it is ${at('rearMech', all[0])}, the shifter ${at('shifters', all[1])}`;
  return mine ? `Shifts by feel with the ${title(mine[0])} and the ${named(mine[1])}, both here` : all ? `Shifts by feel: a derailleur ${at('rearMech', all[0])}, a friction shifter ${at('shifters', all[1])}` : 'Nobody here has a derailleur and shifter for it just now';
}
