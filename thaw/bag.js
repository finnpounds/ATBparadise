// The loot screen: what you wear, what is in the bag, and the one you are looking at against the one you wear. Mouse, thumb, keyboard and controller all work.
import * as THREE from 'three';
import { GUNS } from './actors.js';
import { painted as P, merged } from './scenery.js';
import { GUN, RACK, PAIR } from './guns.js';
import { QUALITY, ELEMENT, STORY, SHIELDS, ROOM, worn, bag, score, worth, current, wear, scrap, spare } from './gear.js';
import { hex, el, steer } from './skills.js';

// A picture of each gun and of a shield, taken once with the game's own renderer, side on and lit the same for all.
function portraits(renderer) {
  const W = 384, H = 224, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }), scene = new THREE.Scene(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20), key = new THREE.DirectionalLight(0xfff0d8, 2.6), px = new Uint8Array(W * H * 4), out = {};
  key.position.set(3, 5, 1); scene.add(new THREE.HemisphereLight(0xe6eeff, 0xa08c7c, 2.3), key); cam.position.set(6, 2.4, -2.2); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(), box = new THREE.Box3(), v = new THREE.Vector3();
  const shield = () => merged([P(new THREE.TorusGeometry(0.34, 0.075, 8, 22).rotateY(Math.PI / 2), 0xf0ebdf), P(new THREE.IcosahedronGeometry(0.2, 1), [0.45, 1.3, 1.6]), ...[0, 1, 2].map(i => P(new THREE.BoxGeometry(0.12, 0.13, 0.2), 0x2f9c98, 0, Math.cos(i * 2.094) * 0.34, Math.sin(i * 2.094) * 0.34, 0, i * 2.094))]);
  renderer.setClearColor(0, 0);
  for (const n of [...RACK, 'shield']) {
    const o = new THREE.Group(), one = n === 'shield' ? shield() : GUNS[n](); o.add(one); if (PAIR.has(n)) { const two = one.clone(); two.position.set(-0.3, 0.17, 0.1); o.add(two); } o.traverse(m => { if (m.isMesh) m.material = mat; }); scene.add(o); o.updateMatrixWorld(true);
    // Fits it to the frame as the camera sees it. (The target is set again each time: reading it leaves the smoothed copy bound.)
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } });
    const h = Math.max((x1 - x0) / W * H, y1 - y0) * 0.57, w = h * W / H, x = (x0 + x1) / 2, y = (y0 + y1) / 2; Object.assign(cam, { left: x - w, right: x + w, top: y + h, bottom: y - h }); cam.updateProjectionMatrix(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); scene.remove(o); o.traverse(m => m.geometry?.dispose());
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H); for (let r = 0; r < H; r++) for (let q = 0; q < W; q++) { const i = ((H - 1 - r) * W + q) * 4, k = (r * W + q) * 4, a = px[i + 3]; d.data[k + 3] = a; for (let j = 0; j < 3; j++) d.data[k + j] = a ? 255 * Math.min(1, px[i + j] / a) ** 0.4545 : 0; } g.putImageData(d, 0, 0); out[n] = c.toDataURL();
  }
  renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha); rt.dispose(); mat.dispose(); return out;
}
const SORTS = ['newest', 'best', 'by gun'], pc = v => `+${Math.round(v * 100)}%`;
export function createBag({ box, renderer, sound, wallet, using, changed, close }) {
  const $ = q => box.querySelector(q), slots = $('.slots'), grid = $('.grid'), about = $('.about'), sortB = $('#bagSort'), clearB = $('#bagClear'); let open = false, pics = null, only = null, at = null, sort = 0, sure = null, was = {}, hold = 0;
  const slotOf = g => (g.shield ? 'shield' : g.n), wornIn = s => (s === 'shield' ? worn.shield : worn.guns[s]) ?? null, up = g => score(g) - score(current(g)) > 0.001, img = s => el('img', '', null, { src: pics[s], alt: '' }), tint = (e, g) => { if (g) e.style.setProperty('--tint', hex(QUALITY[g.q].tint)); };
  function shown() { const L = bag.filter(g => only === null || slotOf(g) === only); if (sort === 0) L.reverse(); else if (sort === 1) L.sort((a, b) => b.q - a.q || b.level - a.level || worth(b) - worth(a)); else { const k = g => (g.shield ? -1 : RACK.indexOf(g.n)); L.sort((a, b) => k(a) - k(b) || score(b) - score(a)); } return L; }
  const button = (cls, go) => { const b = el('button', cls, null, { type: 'button' }); b.addEventListener('click', go); return b; };
  function draw() {
    const had = document.activeElement, key = had?.g ?? had?.slot ?? had?.act; $('.purse b').textContent = Math.round(wallet.embers);
    slots.replaceChildren(...['shield', ...RACK].map(s => { const g = wornIn(s), b = button(`slot${g ? '' : ' bare'}${only === s ? ' at' : ''}`, () => { only = only === s ? null : s; at = null; sure = null; sound.play('catch', null, 0.4); draw(); }); b.slot = `s${s}`; tint(b, g); b.setAttribute('aria-pressed', only === s); b.append(img(s), el('span', '', g?.name ?? (s === 'shield' ? 'No shield yet' : GUN[s].name))); if (bag.some(q => slotOf(q) === s && up(q))) b.append(el('i', '', '▲', { title: 'Something better is in the bag' })); b.addEventListener('focus', () => { if (using() === 'pad' || b.matches(':focus-visible')) look(g); }); return b; }));
    const L = shown(); if (at && !L.includes(at) && at !== current(at)) at = null; at ??= L[0] ?? (only !== null ? wornIn(only) : null);
    grid.replaceChildren(...(L.length ? L.map(g => { const b = button(`find${g === at ? ' at' : ''}`, e => { if (e.detail === 0 || e.detail === 2) put(g); else look(g); }); b.g = g; tint(b, g); b.append(img(slotOf(g)), el('span', '', g.name)); b.append(el('i', up(g) ? '' : 'down', up(g) ? '▲' : '▼')); if (g.keep || g.fresh) b.append(el('em', '', g.keep ? 'Kept' : 'New')); b.addEventListener('focus', () => look(g)); return b; }) : [el('p', '', only !== null ? 'Nothing else for this one in the bag.' : 'The bag is empty. Gold robots, chests and probes always leave something.')]));
    $('.findhead b').textContent = `${only === null ? 'In the bag' : only === 'shield' ? 'Shields' : GUN[only].name}, ${only === null ? `${bag.length} of ${ROOM}` : L.length}`; sortB.textContent = `Sort: ${SORTS[sort]}`; sortB.act = 'sort'; const S = spare(); clearB.act = 'clear'; clearB.disabled = !S.length; clearB.textContent = !S.length ? 'Nothing worse to scrap' : sure === clearB ? `Really scrap ${S.length}? Press again` : `Scrap the ${S.length} worse, +${S.reduce((n, g) => n + worth(g), 0)} embers`;
    tell(); if (key !== undefined && !had.isConnected) [...box.querySelectorAll('button')].find(b => b.g === key && b.g || b.slot === key && b.slot || b.act === key && b.act)?.focus({ preventScroll: true });
  }
  function look(g) { if (g === at) return; at = g; if (sure) { sure = null; draw(); return; } for (const b of grid.children) b.classList.toggle('at', b.g === g); tell(); }
  // One line of numbers, as a bar; the mark on it is the one you wear.
  function stat(name, v, w, top, text, less) { const s = el('div', `stat${w === null ? ' solo' : ''}`), d = w === null ? 0 : (v - w) * (less ? -1 : 1), i = el('i'); s.append(el('span', '', name), el('span', Math.abs(d) < 0.005 ? '' : d > 0 ? 'up' : 'down', text(v))); i.style.setProperty('--v', Math.min(1, v / top)); i.style.setProperty('--w', Math.min(1, (w ?? 0) / top)); s.append(i); return s; }
  function tell() {
    const g = at; if (!g) { about.replaceChildren(); return; } const now = current(g), on = g === now, w = on ? null : now, lost = w && (w.el && w.el !== g.el || w.sp && w.sp !== g.sp), k = { keys: ['', ' (F)', ' (X)'], pad: [' ✕', ' □', ' △'], touch: ['', '', ''] }[using()], more = q => [q.el && ELEMENT[q.el][0], q.sp && (q.shield ? SHIELDS : STORY)[q.sp][1]].filter(Boolean).join('. '); tint(about, g);
    const act = (cls, text, go, name, off) => { const b = button(`plain ${cls}`, go); b.textContent = text; b.disabled = !!off; b.act = name; return b; }, top = f => Math.max(f(g), w ? f(w) : 0) * 1.15 || 1, had = document.activeElement?.act;
    about.replaceChildren(img(slotOf(g)), el('h3', '', g.name), el('small', '', `${QUALITY[g.q].name}, level ${g.level}${on ? ', you wear this' : ''}`), ...(g.shield ? [stat('Holds', g.cap, w && w.cap, top(q => q.cap), v => `${v}`), stat('Fills after', g.wait, w && w.wait, top(q => q.wait), v => `${v} s`, true)] : [['Harder', 'dmg'], ['Faster', 'rate'], ['Crits', 'crit']].map(([t, f]) => stat(t, g[f], w && w[f], Math.max(0.1, ...['dmg', 'rate', 'crit'].map(q => top(z => z[q]))), pc))), ...(more(g) ? [el('p', '', more(g))] : []), ...(w ? [el('p', 'vs', `The mark is what you wear, ${w.name}.${lost ? ` It has: ${more(w)}.` : ''}`)] : []),
      el('div', 'acts')); if (!on) about.lastChild.append(act('wear', `Wear it${k[0]}`, () => put(g), 'wear'), act('', `${g.keep ? 'Don’t keep' : 'Keep'}${k[1]}`, () => keep(g), 'keep'), act('', `${sure === g ? 'Really?' : `Scrap, +${worth(g)}`}${k[2]}`, () => bin(g), 'scrap', g.keep));
    if (had && !document.activeElement?.act) [...about.querySelectorAll('button')].find(b => b.act === had)?.focus({ preventScroll: true });
  }
  // What is next to look at once this one has left the grid.
  function after(g, go) { const L = shown(), i = L.indexOf(g), inGrid = document.activeElement?.g === g; sure = null; go(); const M = shown(); at = M[Math.min(i, M.length - 1)] ?? null; changed(); draw(); if (inGrid || using() === 'pad') ([...grid.children].find(b => b.g === at) ?? slots.children[0]).focus({ preventScroll: true }); }
  function put(g) { if (!bag.includes(g)) return; sound.play('catch'); sound.play('level', null, 0.5); after(g, () => wear(g)); }
  function keep(g) { if (!bag.includes(g)) return; if (g.keep) delete g.keep; else g.keep = true; sure = null; sound.play('catch', null, 0.5); draw(); }
  function bin(g) { if (!bag.includes(g)) return; if (g.keep) { sound.play('no'); return; } if (g.q > 2 && sure !== g) { sure = g; sound.play('catch', null, 0.5); tell(); return; } sound.play('buy'); after(g, () => { wallet.embers += scrap([g]); }); }
  sortB.addEventListener('click', () => { sort = (sort + 1) % SORTS.length; at = null; draw(); }); clearB.addEventListener('click', () => { const S = spare(); if (!S.length) return; if (sure !== clearB) { sure = clearB; sound.play('catch', null, 0.5); } else { sure = null; wallet.embers += scrap(S); sound.play('buy'); changed(); } draw(); }); $('#bagDone').addEventListener('click', () => close());
  return {
    get open() { return open; }, show() { pics ??= portraits(renderer); open = true; only = at = sure = null; was = { x: 1, y: 1, yes: true, no: true, keep: true, bin: true }; box.classList.add('on'); draw(); grid.scrollTop = 0; (grid.querySelector('button') ?? slots.children[0]).focus({ preventScroll: true }); },
    hide() { open = false; for (const g of bag) delete g.fresh; box.classList.remove('on'); document.activeElement?.blur?.(); },
    // True if the key was for this screen.
    key(e) { const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (k) { steer(box, ...k); return true; } if (e.repeat || !at || !bag.includes(at)) return false; if (e.code === 'KeyF') keep(at); else if (e.code === 'KeyX') bin(at); else return false; return true; },
    pad(c, dt) { const x = (c.padRight ? 1 : 0) - (c.padLeft ? 1 : 0) || (Math.abs(c.x) > 0.6 ? Math.sign(c.x) : 0), y = (c.padDown ? 1 : 0) - (c.padUp ? 1 : 0) || (Math.abs(c.y) > 0.6 ? -Math.sign(c.y) : 0), no = c.padNo || c.bagNew; hold = x || y ? hold + dt : 0; if ((x || y) && (!was.x && !was.y || hold > 0.35)) { if (hold > 0.35) hold = 0.22; if (y && Math.abs(c.y) > Math.abs(c.x) || !x) steer(box, 0, y); else steer(box, x, 0); } if (c.padYes && !was.yes) document.activeElement?.click?.(); if (at && c.padX && !was.keep) keep(at); if (at && c.padY && !was.bin) bin(at); const shut = no && !was.no; was = { x, y, yes: c.padYes, no, keep: c.padX, bin: c.padY }; return shut; },
  };
}
