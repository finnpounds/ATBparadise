// The second half of the fair on High Flange (fair.js), a part of its own because Old Chainstay is to come between the two: the ball wants a longer rope (docs/story-islands.md, "The new shape").
import { steps as fair } from './fair.js';

export { rider, start } from './fair.js';
export const steps = D => fair(D, true);
