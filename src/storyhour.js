// The hour in a told story's free stretches (Finn, 2026-12-28, playing Story mode: "And time should pass when you're playing disc golf and things like that."). No drawing.
// A story says what hour it is and holds the sky there (D.clock, D.free in second/outdoors.js), since its scenes are lit for it. While the game is yours and you are at a hobby, the day goes on at
// its usual pace (clock.js) instead; riding and walking about still hold it. A scene is always played at the hour the story said, and afterwards your own hour is there again.
import { sunTimes } from './climate.js';
import { hoursIn } from './clock.js';

// Off the bike, by activities.game(). Not walking about, menus, benches or work by the trail: a story has things to say there.
export const HOBBIES = new Set(['disc', 'golf', 'kendama', 'film', 'shoot', 'club', 'paint', 'fish', 'dominoes', 'para', 'break', 'camp']);
export const LAST = 22.5, SHORT = 0.4;       // how late an evening may get, and how long before sunset a day stops: gold light, never dark before the story says so (guesses)
export const COMING = 0.022;                  // hours of sky a second while an evening comes on by itself: about a minute and a quarter from gold light to dark (a guess)
// The latest hour a stretch set at `said` may be played to, t months from 1 March. A night, or the small hours, stays as it is.
export function until(said, t, C) { const { set } = sunTimes(t, C); return said < 4 ? said : said < set - 1 ? set - SHORT : Math.max(said, LAST); }

export function createStoryHour() {
  let said = null, mine = null, due = null;  // what the story said; what you have played on to since
  return {
    // The story says an hour, or null when it gives the sky back: that wins over whatever was played to.
    say(h) { said = h; mine = null; },
    // dt seconds at a hobby. t: the time of year.
    pass(dt, t, settings, C) { if (said === null) return; const h = mine ?? said; if (h < until(said, t, C)) mine = Math.min(until(said, t, C), h + hoursIn(dt, h, t, settings, C ? { C } : {})); },
    // An evening that comes on by itself, wherever you are and whatever you do, up to hour h; null: no more of that. For when all that is left is to go to bed.
    // It outlives say(): a small scene on the way has its own hour, and the sky goes on from there after it.
    dusk(h) { due = h; },
    ease(dt) { if (due === null || said === null) return; const h = mine ?? said; if (h < due) mine = Math.min(due, h + dt * COMING); },
    // The hour to show. yours: the game is yours now, not a scene's.
    now: yours => yours ? mine ?? said : said,
  };
}
