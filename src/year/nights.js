// The book, read on: chapter two of Standing Water as Story mode has it (docs/story-mode.md). It is that story's own chapter (src/water/night.js), scenes and words as they stand there, but for its last scene,
// which looks back in daylight: here the train comes in before it. Don't rename the ids in night.js: they are asked for by name (check.mjs looks).
import * as NIGHT from '../water/night.js';

export const { rider, start } = NIGHT;
export function steps(D) {
  const all = NIGHT.steps(D), run = id => all.find(q => q.id === id).run, light = run('light'), shift = run('shift'), dig = run('dig'), bucket = run('bucket'), pour = run('pour'), sunrise = run('sunrise');
  return [{ id: 'light', run: light }, { id: 'shift', run: shift }, { id: 'dig', run: dig }, { id: 'bucket', run: bucket }, { id: 'pour', run: pour }, { id: 'sunrise', run: sunrise }];
}
