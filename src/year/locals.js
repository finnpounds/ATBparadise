// The people of Old Chainstay's two towns, by the name they are called and as they are drawn there (slackfolk.js, halfstepfolk.js), for Story mode's scenes and the things to do besides.
import { WHO as SLACKERS } from '../slackfolk.js';
import { WHO as SQUARE } from '../halfstepfolk.js';

const called = w => w.n.replace('Mrs. ', '');
export const LOCALS = Object.fromEntries([...Object.values(SLACKERS), ...Object.values(SQUARE)].map(w => [called(w), { kit: w.kit, look: w.look }]));
// Whoever is wanted elsewhere isn't at home as well, till the step is over.
export function away(D, name) { const find = l => Object.keys(l).find(id => called(l[id]) === name), at = [[window.slack, find(SLACKERS)], [window.halfstep, find(SQUARE)]].filter(([t, id]) => t && id); for (const [t, id] of at) { t.hide(id); D.S.later(() => t.hide(id, false)); } }
