// The words while a hobby is being played (Finn, 2026-12-29: "any little mini menu ... anything that looks vibe coded, just like get rid
// of it ... the little, like, hole 5 of 6, par 3, then the controls and stuff"). No boxes: a line that comes up when there is something
// new to say, in the parts screen's letters, and goes; and how to play, one thing at a time, until you have been told it twice.
// Stand about doing nothing for a while and both come back. The rules are here without a page, for check.mjs; createWhisper draws them.
export const HOBBIES = new Set(['disc', 'golf', 'shoot', 'club', 'kendama', 'dominoes', 'fish', 'film', 'paint']);
export const FACT = 4.5, TIP = 5, GAP = 2.5, STUCK = 12, KNOWN = 2, A_GO = 4;   // seconds, but the last two: how often a tip is told by itself, and how many in one go (all guesses)

// How to play. told: { 'disc:L1 R1 tilt the disc': times }, kept in the save. words: 'one · two · three', the first the one that matters
// most and the last how to stop; ask: what to say instead to somebody stuck. Gives the tip up now, or ''.
// off(): the setting "Button hints" says no.
export function createTips(told, off = () => false) {
  let kind = null, now = null, gap = 0, given = 0, turn = 0, had = new Set();
  return (dt, k, words, idle, ask = words) => {
    if (k !== kind) { kind = k; now = null; gap = 0.8; given = turn = 0; had = new Set(); }
    if (!k || off()) return '';
    const cut = s => s.split(/ · |\n/).filter(Boolean), list = cut(words), more = cut(ask);
    if (now) {
      if (!list.includes(now.text) && !more.includes(now.text)) { now = null; gap = 0.3; }      // it no longer holds: another moment of the game
      else if ((now.t -= dt) <= 0) { now = null; gap = GAP; }
      else return now.text;
    }
    if ((gap -= dt) > 0) return '';
    let text = given < A_GO ? list.find(t => !had.has(t) && (told[`${k}:${t}`] ?? 0) < KNOWN) : null;
    if (text) { given++; had.add(text); told[`${k}:${text}`] = (told[`${k}:${text}`] ?? 0) + 1; }
    else if (idle > STUCK && more.length) { const n = turn++ % more.length; text = more[n < 2 ? (n ? more.length - 1 : 0) : n - 1]; }   // the first, how to stop, then the rest
    if (!text) return '';
    now = { text, t: Math.max(TIP, text.length * 0.07) };
    return text;
  };
}

// Whether the line at the top is up: for a while after `beat` changes, all the time it is to stay, and while you stand about.
export function createFact() {
  let was = null, t = 0;
  return (dt, beat, stay, idle) => {
    if (beat !== was) { was = beat; t = FACT; } else t -= dt;
    return !!stay || t > 0 || idle > STUCK;
  };
}

// Whether anything is being pressed, pushed or turned: every number and switch of the frame's aim but which kind of pad it is.
export const busy = aim => Object.entries(aim).some(([k, v]) => k !== 'pad' && (Array.isArray(v) ? v.some(Boolean) : typeof v === 'number' ? Math.abs(v) > 0.15 : v === true));

const CSS = `
  :root { --decal: Decal, "Avenir Next Condensed", "Arial Narrow", sans-serif; --print: Print, "Avenir Next", "Helvetica Neue", Arial, sans-serif; }
  body.hobby #offpanel, body.hobby #offhelp, body.hobby #toast, .plainwords { background: none !important; padding: 0 !important; border: 0; color: #fdf3da !important; font: 600 19px/1.3 var(--print) !important;
    text-shadow: 0 1px 2px rgba(24, 15, 9, .95), 0 0 10px rgba(24, 15, 9, .75), 0 0 22px rgba(24, 15, 9, .45); }
  body.hobby #offpanel, body.hobby #offhelp { transition: opacity .35s; opacity: 0; }
  body.hobby #offpanel { top: 26px; font-variant-numeric: tabular-nums; }
  body.in-game.hobby:not(.touching) #found { top: 100px; }   /* news goes under the line, not on it */
  body.hobby #offpanel::first-line, .plainwords:not(#satchel)::first-line { font: 900 italic 38px/1.1 var(--decal); text-transform: uppercase; }
  body.hobby #offhelp { bottom: 54px !important; font-size: 21px !important; }
  body.hobby :is(#offpanel, #offhelp).up { opacity: 1; }
  body.hobby #offcue, .hobbyword { font: 900 italic 38px/1.1 var(--decal) !important; text-transform: uppercase; }
  .hobbyword { font-size: 27px !important; }
  .plainwords:not(#satchel)[data-ring=tip]::first-line { font: 600 21px/1.3 var(--print); text-transform: none; }
  body.hobby.painting #offhelp { bottom: 92px !important; }   /* over the gun and what is in it */
  body.hobby #offpower { border-width: 0 !important; height: 6px !important; bottom: 100px !important; background: rgba(24, 15, 9, .45) !important; transition: opacity .25s; }
  @media (max-width: 760px) { body.hobby #offpanel::first-line { font-size: 28px; } body.hobby #offpanel { font-size: 16px !important; } body.hobby #offhelp { font-size: 17px !important; } }
  @media (max-height: 480px) { body.hobby #offpanel::first-line { font-size: 26px; } body.hobby #offpanel, body.hobby #offhelp { font-size: 15px !important; } }`;

// panel, help: the elements the games write to. bar, fill: the bar of how far a shot is drawn, which goes while nothing is.
export function createWhisper({ panel, help, bar, fill, state }) {
  const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  const tips = createTips(state.settings.told ??= {}, () => state.settings.hints === false), fact = createFact();
  let idle = 0, on = null;
  return {
    get idle() { return idle; },
    // Every frame, once the game has had its own. o: null off the bike's hobbies, or { kind, words, ask, aim, beat, stay, still, quiet }:
    // still: nothing is asked of you just now; quiet: somebody else is telling you (Mo's lesson).
    frame(dt, o) {
      const kind = o?.kind ?? null;
      if (kind !== on) {                           // another hobby, or none: nothing left over from the last
        if (kind) { panel.textContent = help.textContent = ''; delete panel.dataset.beat; delete panel.dataset.stay; }
        on = kind; document.body.classList.toggle('hobby', !!kind); bar.style.opacity = ''; panel.classList.remove('up'); help.classList.remove('up'); idle = 0;
        if (kind) return;
      }
      if (!o) { tips(dt, null, '', 0); fact(dt, null, false, 0); return; }
      idle = o.still || busy(o.aim) ? 0 : idle + dt;
      const text = o.quiet ? '' : tips(dt, o.kind, o.words, idle, o.ask), up = fact(dt, o.beat ?? panel.textContent, o.stay, idle) && !o.quiet && !!panel.textContent;
      const says = text && text[0].toUpperCase() + text.slice(1);
      if (says && help.textContent !== says) help.textContent = says;      // written only when it changes; left as it is while it fades
      if (says) help.style.display = 'block';
      help.classList.toggle('up', !!text); panel.classList.toggle('up', up);
      bar.style.opacity = parseFloat(fill.style.width) > 0 ? 1 : 0;
    },
  };
}
