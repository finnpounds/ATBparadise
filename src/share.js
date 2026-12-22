// Sharing builds (2026-12-19, from the list of next adds: "Export your bike as a link or a picture card friends can load").
// A build goes into a link as the parts that differ from the stock bike, then the fit, in a short code after #bike= (the
// hash, so opening the link uses the friend's own save). Opening one puts the build in their rigs; the parts screen, or free
// build, rides it. cardFor draws a picture card: the bike side on, its name, its main parts and how it rides.
import { SLOTS, STOCK, normalise, resolve, title, addFrames, addBars } from './catalogue.js';
import { makeFrame } from './framebuild.js';
import { makeBars } from './ownbars.js';

const b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

// The code for a build: [version, { slot: id } for parts that aren't stock, fit, lacing, wheel, mods, cold, paint job, own frame].
export function encode(build, name = '') {
  const b = normalise(build), parts = {};
  for (const slot in SLOTS) if (b[slot] !== STOCK[slot]) parts[slot] = b[slot];
  const f = resolve(b).frame, own = f.custom ? { id: f.id, design: f.design, brand: f.brand, name: f.name } : undefined;   // a frame built for you goes along as its drawing
  const h = resolve(b).bars, ownBars = h.custom ? { id: h.id, design: h.design, name: h.name } : undefined;   // and so do bars you bent
  const extra = Object.fromEntries(Object.entries({ fit: b.fit, lacing: b.lacing, wheel: b.wheel, mods: b.mods, cold: b.cold, coat: b.coat, own, ownBars, name: name || undefined }).filter(([, v]) => v != null));
  return b64(JSON.stringify([1, parts, extra]));
}
// A build from a code, put right by the catalogue's rules (a part the game no longer has is the stock one), or null.
export function decode(code) {
  try {
    const [v, parts, extra = {}] = JSON.parse(unb64(code));
    if (v !== 1 || typeof parts !== 'object') return null;
    const { name, own, ownBars, ...rest } = extra;
    if (own && /^own-[\w-]+$/.test(own.id)) addFrames([makeFrame(own.design, { id: own.id, builder: String(own.brand).slice(0, 40), name: String(own.name).slice(0, 40) })]);
    if (ownBars && /^own-bars-[\w-]+$/.test(ownBars.id)) addBars([makeBars(ownBars.design, { id: ownBars.id, name: String(ownBars.name).slice(0, 40) })]);
    return { build: normalise({ ...STOCK, ...parts, ...rest }), name: typeof name === 'string' ? name.slice(0, 40) : '' };
  } catch { return null; }
}
export const linkFor = (build, name, base = 'https://finnpounds.github.io/ATBparadise/') => `${base}#bike=${encode(build, name)}`;
// The code in an address's hash, if there is one.
export const fromHash = hash => /[#&]bike=([\w-]+)/.exec(hash || '')?.[1] ?? null;
export const nameOf = build => { const f = resolve(build).frame; return [f.year, title(f)].filter(Boolean).join(' '); };

// The picture card, 1200 × 630 (the size link previews use): picture is an image URL of the bike side on (thumbs.js),
// lines the main parts, stats the ride numbers as [label, value].
export async function cardFor({ name, by, picture, lines, stats }) {
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 630;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 630);
  grad.addColorStop(0, '#f2f3f0'); grad.addColorStop(1, '#c9ccc7');
  g.fillStyle = grad; g.fillRect(0, 0, 1200, 630);
  if (picture) {
    const img = new Image();
    await new Promise(ok => { img.onload = ok; img.onerror = ok; img.src = picture; });
    if (img.width) g.drawImage(img, 20, 70, 560, 560);
  }
  g.fillStyle = '#1c1c1e';
  g.font = '700 46px system-ui, sans-serif'; g.fillText(name, 600, 110, 570);
  g.font = '500 22px system-ui, sans-serif'; g.fillStyle = '#55585c'; g.fillText(by || 'A build from AltBike', 600, 148, 570);
  g.font = '500 21px system-ui, sans-serif'; g.fillStyle = '#26282b';
  lines.slice(0, 11).forEach((t, i) => g.fillText(t, 600, 200 + i * 30, 570));
  g.font = '600 19px system-ui, sans-serif'; g.fillStyle = '#3a6b4a';
  stats.slice(0, 6).forEach(([k, val], i) => g.fillText(`${k}: ${val}`, 600 + (i % 2) * 290, 545 + Math.floor(i / 2) * 28, 280));
  g.font = '700 24px system-ui, sans-serif'; g.fillStyle = '#1c1c1e'; g.fillText('AltBike', 30, 50);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
