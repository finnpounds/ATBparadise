// A town's board close up (bounties.js): its jobs as papers on cork, a picture of what you keep on each. Drawn into the start card (activities.js `pins`); the pictures are the parts screen's own (thumbs.js).
import { picture, want, drawSome } from './thumbs.js';
import { PAPERS, PINS } from './bountyMesh.js';
import { PARTS } from './catalogue.js';
import { GRADES } from './makers.js';
import { gradeOf, short } from './brands.js';

const style = `
  #startcard.pins { width: min(1080px, 95vw) !important; max-width: none !important; box-sizing: border-box !important; padding: 0 0 12px !important; border: 10px solid #6e5033 !important; border-radius: 6px !important; color: #2a2622 !important;
    background: radial-gradient(rgba(90,58,28,.22) 1.2px, transparent 1.6px) 0 0 / 9px 11px, #b98d5c !important; box-shadow: 0 14px 50px rgba(0,0,0,.5); }
  #startcard.pins h2 { margin: 0 0 16px; padding: 9px 16px; background: #2f3d38; color: #f6efd9; font: 800 24px/1.1 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; letter-spacing: .05em; text-transform: uppercase; text-align: center; }
  #startcard.pins .papers { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px 14px; padding: 4px 14px; }
  #startcard.pins .paper { position: relative; width: 184px; box-sizing: border-box; padding: 20px 12px 10px; cursor: pointer; box-shadow: 2px 4px 7px rgba(40,24,10,.4); display: flex; flex-direction: column; transition: transform .12s; }
  #startcard.pins .paper[data-sel] { outline: 4px solid #f07a24; transform: translateY(-4px) rotate(0deg) !important; z-index: 1; }
  #startcard.pins .paper::before { content: ''; position: absolute; left: 50%; top: 5px; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: var(--pin); box-shadow: 1px 2px 2px rgba(0,0,0,.4), inset -2px -2px 3px rgba(0,0,0,.25); }
  #startcard.pins .paper b { font: 800 19px/1.12 "Avenir Next Condensed", "Arial Narrow", Arial, sans-serif; }
  #startcard.pins .paper p { flex: 1; margin: 6px 0 8px; font: 500 15px/1.32 "Avenir Next", "Helvetica Neue", Arial, sans-serif; }
  #startcard.pins .paper img, #startcard.pins .paper .none { display: block; width: 124px; height: 92px; object-fit: contain; mix-blend-mode: multiply; margin: 0 auto 6px; }
  #startcard.pins .paper .keep { border-top: 2px dashed rgba(42,38,34,.25); padding-top: 6px; font: 600 13.5px/1.25 "Avenir Next", "Helvetica Neue", Arial, sans-serif; text-align: center; }
  #startcard.pins .paper .keep i { display: inline-block; font-style: normal; font-size: 11.5px; font-weight: 700; padding: 1px 7px; margin-top: 3px; border-radius: 8px; background: #2a2622; }
  #startcard.pins .paper .pay { margin-top: 5px; text-align: center; font: 700 13.5px system-ui; }
  #startcard.pins .paper .on { background: #f07a24; color: #fff; padding: 3px 7px; margin: 0 0 6px; font: 700 13px/1.25 system-ui; }
  #startcard.pins .paper.done { opacity: .5; } 
  #startcard.pins .foot { margin-top: 14px; display: flex; justify-content: center; gap: 28px; color: #2a1c0e; font: 600 15px system-ui; } #startcard.pins .foot :is([data-back], [data-do]) { cursor: pointer; }
  @media (max-height: 480px) { #startcard.pins h2 { font-size: 17px; padding: 5px; margin-bottom: 8px; } #startcard.pins .paper { width: 150px; padding: 16px 8px 6px; } #startcard.pins .paper b { font-size: 16px; } #startcard.pins .paper p { font-size: 12.5px; margin: 3px 0; } #startcard.pins .paper :is(img, .none) { width: 70px; height: 50px; } #startcard.pins .foot { margin-top: 8px; } }
  @media (max-width: 480px) { #startcard.pins .paper { width: 44%; } #startcard.pins .papers { gap: 14px 10px; padding: 4px 8px; } }`;
let styled = false;
export const keyFor = ([slot, id]) => `${slot}|${id}`;
// cards: [{ title, note, on, done, keep: [slot, id], pay, foot }]. Returns what activities.js calls each frame for the html.
export function pinned(cards) {
  if (!styled) { styled = true; document.head.appendChild(document.createElement('style')).textContent = style; }
  want(cards.filter(c => c.keep).map(c => keyFor(c.keep)));
  return (title, options, sel, pick, back, other) => {
    drawSome(4);
    return `<h2>${title}</h2><div class="papers">${options.map((o, i) => paper(cards[i], i, i === sel)).join('')}</div><div class="foot"><span>${pick}</span>${other ? `<span data-do="other">${other}</span>` : ''}<span data-back>${back}</span></div>`;
  };
}
function paper(c, i, sel) {
  const p = c.keep && PARTS[c.keep[0]].find(q => q.id === c.keep[1]), g = p && GRADES[gradeOf(p.id)], url = c.keep && picture(keyFor(c.keep));
  return `<div class="paper${c.done ? ' done' : ''}" data-i="${i}" ${sel ? 'data-sel' : ''} style="background:${PAPERS[i % 5]};--pin:${PINS[i % 5]};transform:rotate(${((i * 37) % 5 - 2) * 0.55}deg)">
    ${c.on ? `<div class="on">${c.on}</div>` : ''}<b>${c.title}</b><p>${c.note}</p>
    ${p ? `${url ? `<img src="${url}" alt="">` : '<div class="none"></div>'}<div class="keep">${c.done ? 'You kept' : 'Yours to keep:'} ${short(p.by)} ${p.name}<br><i style="color:${g.colour}">${g.name}</i></div>` : ''}${c.pay && !c.done ? `<div class="pay">${c.pay} caps</div>` : ''}${c.done ? '<div class="pay">Done</div>' : ''}</div>`;
}
