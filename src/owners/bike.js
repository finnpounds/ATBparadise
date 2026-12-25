// The one bike in Seven Owners: a 1974 Raleigh Super Course, as each owner had it (docs/owners.md). What it was sold with is Raleigh's list
// (catalogue.js); what each owner changed is Claude's.
import { normalise } from '../catalogue.js';
import { START } from '../apparel.js';

// June 1974, as it stood in the shop window.
export const NEW = { frame: 'raleigh-super-course-74', paint: 'factory', tyres: 'raleigh-27-gumwall', rims: 'raleigh-27-alloy', hubs: 'normandy-high-flange', spokes: 'plain-14g', bars: 'raleigh-alloy-drop', stem: 'raleigh-alloy-stem',
  grips: 'raleigh-tape-black', headset: 'tange-levin', saddle: 'brooks-b17-narrow', cranks: 'raleigh-52-40-cranks', frontMech: 'simplex-prestige-fd', rearMech: 'simplex-prestige-rd', cassette: 'atom-5-freewheel',
  shifters: 'simplex-prestige-downtube', brakes: 'weinmann-999', levers: 'weinmann-road-levers', pedals: 'mks-sylvan-touring', cargo: 'none', fit: { post: 25 } };
export const BIKES = {
  shop: normalise(NEW),
  jo: normalise({ ...NEW, seatbag: 'carradice-camper' }),
  arlo: normalise({ ...NEW, paint: 'black', tyres: 'continental-gatorskin', rims: 'velocity-deep-v', hubs: 'formula-flip-flop', cranks: 'sugino-75-track', frontMech: 'none', rearMech: 'none', cassette: 'surly-track-cog-17', chain: 'izumi-standard-track', shifters: 'none' }),
};
// What somebody wears, slot by slot; whatever is not said is bare.
export const kit = o => ({ ...START, ...Object.fromEntries(Object.keys(START).map(k => [k, 'none'])), ...o });
