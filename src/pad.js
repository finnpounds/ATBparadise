// Which kind of controller is in use, and its buttons' names on screen. The game reads every pad through
// the browser's standard layout, so an Xbox pad already plays the same as a DualSense or DualShock 4
// (A where Cross is, B Circle, X Square, Y Triangle, LB RB LT RT where L1 R1 L2 R2 are, View for Create,
// Menu for Options). The hints are written with PlayStation names; with an Xbox pad in use, this rewrites
// them as the screen shows them (Finn, 2026-12-20). No Xbox pad, nothing here runs.
//
// One rule keeps names of places and parts alone: a button's word name (Cross, Circle, ...) is only
// rewritten when it isn't followed by a hyphen or a capitalised word, so "Cross: travel" and "Cross or
// Circle" change but the Cross Fells Trail, Red Cross Path and the Surly Cross-Check don't.

let kind = 'ps', watching = null;

// Xbox pads name themselves (Chrome: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e ...)",
// Firefox: "045e-0b13-Xbox Wireless Controller"); 045e is Microsoft's USB vendor id. Anything else in
// the XInput style (an 8BitDo in X mode on Windows) says "XInput".
export const isXbox = id => /xbox|xinput|\b045e\b/i.test(id || '');
export const padKind = () => kind;

// Called each frame with the pad being read (or null): switches the names when the kind changes.
export function seen(pad) {
  const k = pad && isXbox(pad.id) ? 'xbox' : 'ps';
  if (k === kind) return;
  kind = k;
  if (typeof document === 'undefined') return;
  document.body.classList.toggle('xbox', k === 'xbox');
  if (k === 'xbox') watch(); else { watching?.disconnect(); watching = null; }
}

const GLYPH = { '✕': 'Ⓐ', '◯': 'Ⓑ', '□': 'Ⓧ', '△': 'Ⓨ' };
const WORD = { Cross: 'Ⓐ', Circle: 'Ⓑ', Square: 'Ⓧ', Triangle: 'Ⓨ', Options: 'Menu', Create: 'View', Touchpad: 'View held', touchpad: 'View held' };
const SHOULDER = { L1: 'LB', R1: 'RB', L2: 'LT', R2: 'RT', L3: 'LS', R3: 'RS' };

// A hint as an Xbox pad's owner should read it.
export function xboxText(s) {
  return s.replace(/[✕◯□△]/g, c => GLYPH[c])
    .replace(/\b([LR][123])\b/g, m => SHOULDER[m])
    .replace(/\b(Cross|Circle|Square|Triangle|Options|Create|Touchpad|touchpad)\b(?!-)(?!\s+[A-Z][a-z])/g, m => WORD[m]);
}
export const label = s => kind === 'xbox' ? xboxText(s) : s;

// Every hint ends up as text in the page, written by many screens: rewrite text as it lands.
function fix(node) {
  const t = xboxText(node.data);
  if (t !== node.data) node.data = t;      // the change this makes is seen again, and left as it is
}
function walk(root) {
  if (root.nodeType === 3) return fix(root);
  if (root.nodeType !== 1 || root.closest?.('script, style')) return;
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = it.nextNode(); n; n = it.nextNode()) if (!n.parentElement?.closest('script, style')) fix(n);
}
function watch() {
  walk(document.body);
  watching = new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'characterData') fix(r.target);
      else r.addedNodes.forEach(walk);
    }
  });
  watching.observe(document.body, { childList: true, characterData: true, subtree: true });
}

// One stick scrolls, the other picks (Finn, 2026-12-20: "one stick should just be to like clean scroll on the menus, and the
// other one should be to like move between items"). In every list that can run off its box, the right stick glides it
// (`glide`, up to SCROLL pixels a second by how far it is pushed) and the d-pad or left stick moves the highlight. A move
// after the list was glided away from the highlight starts from what shows (`inView`), so nothing is out of reach.
export const SCROLL = 1300;
const carry = new WeakMap();   // the part of a pixel not scrolled yet: Safari rounds scrollTop, so slow pushes would never move
const glided = new WeakSet();  // boxes the stick has scrolled since the highlight last moved
export function glide(box, y, dt) {
  if (!box || Math.abs(y) < 0.12) return false;
  const v = (carry.get(box) || 0) + y * SCROLL * dt, whole = Math.trunc(v);
  carry.set(box, v - whole);
  if (whole) { box.scrollTop += whole; glided.add(box); }
  return true;
}
// The index into rows of the one to start a move from: `at` if it shows in box, else the row nearest the box's middle.
// Only after the stick has scrolled the box: a list still gliding to the last move (a smooth scroll takes about 0.3 s,
// longer than a held d-pad's repeat) has its highlight half out of a small box, and taking the middle row then sent the
// highlight back where it was, over and over. On a phone on its side the list froze like that (Finn, 2026-12-21).
export function inView(box, rows, at) {
  if (!box || !rows.length || !glided.has(box)) return at;
  glided.delete(box);
  const b = box.getBoundingClientRect(), r = rows[at]?.getBoundingClientRect();
  if (r && r.bottom > b.top + 4 && r.top < b.bottom - 4) return at;
  const mid = (b.top + b.bottom) / 2;
  let best = at, gap = Infinity;
  rows.forEach((row, i) => { const q = row.getBoundingClientRect(), d = Math.abs((q.top + q.bottom) / 2 - mid); if (q.height && d < gap) { gap = d; best = i; } });
  return best;
}

// The legend along the foot of the parts screen and the bag (index.html .legend): what each button does now. An item is
// { k, what, act, main, off, lit, wide, go }: its buttons as written in hints ('✕', 'L1 R1', 'R stick', 'Enter'), what they do,
// the data-do a click or tap on it stands for (none: it only says), then its looks. A '|' in the list is the gap between its two ends; anything empty is left out.
const FACE = { '✕': 'x', '◯': 'o', '□': 's', '△': 't' };
export const caps = k => !k ? '' : (/^[LR] stick$/.test(k) ? [k] : k.split(' ')).map(c =>
  `<kbd class="cap ${FACE[c] ? `face ${FACE[c]}` : / stick$/.test(c) ? 'stick' : ''}">${c.replace(' stick', '')}</kbd>`).join('');
// A line with its buttons drawn: '[△] talk to Mo'. For the prompt, written 'Triangle: talk to Mo' everywhere it is made up, promptly().
const safe = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export const capped = s => safe(s).replace(/\[([^\]]+)\]/g, (_, k) => caps(k));
const SIGN = { Triangle: '△', Cross: '✕', Circle: '◯', Square: '□', 'D-pad ◀ ▶': 'D-pad' };
const BUTTON = /(^|[^\w])(Triangle|Cross|Circle|Square|D-pad ◀ ▶|[△✕◯□]|[LR][123]|Options|Create|Enter|Space|Act|[A-Z]): /g;
export const promptly = s => capped(s.replace(BUTTON, (_, a, k) => `${a}[${SIGN[k] ?? k}] `)).replace(/(<\/kbd>) (\p{Ll})/gu, (_, a, c) => `${a}${c.toUpperCase()}`);
export const legend = items => items.map(i => i === '|' ? '<span class="gap"></span>' : !i ? '' :
  `<button type="button" tabindex="-1" ${i.act ? `data-do="${i.act}"` : ''} class="${['main', 'off', 'lit', 'wide', 'go'].filter(c => i[c]).join(' ')}${i.act ? '' : ' idle'}">${caps(i.k)}${i.what}</button>`).join('');
