// Saves made by older versions of the game, loaded by this one (Finn, 2026-12-28: "have a good save system for all the various stuff"). check.mjs runs it.
//   node tools/oldsaves.mjs                    loads every save in tools/oldsaves/ and says what did not come through
//   node tools/oldsaves.mjs make DIR NAME      makes one, with the version of the game in DIR (git archive COMMIT src | tar x -C DIR, and a package.json saying {"type":"module"})
// Make one with the live version before changing how anything is saved. They are never made again: an old file is what an old game wrote.
// Each game is loaded in a node of its own, since src/game.js reads the save as it is imported. There is no page: the browser's storage is a Map, and nothing is drawn.
import { spawn } from 'child_process';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { resolve } from 'path';
const HERE = fileURLToPath(new URL('.', import.meta.url)), DIR = HERE + 'oldsaves/', ON = 'altbike.second.on';
const SOLD_AS = { 'ultradynamico-mars-red': 'ultradynamico-mars-race' };       // parts taken out on purpose, and what game.js gives in their place
const store = map => ({ getItem: k => map.get(k) ?? null, setItem: (k, v) => { map.set(k, String(v)); }, removeItem: k => { map.delete(k); }, key: i => [...map.keys()][i] ?? null, get length() { return map.size; } });
const [mode, root, game, extra] = process.argv.slice(2);

if (mode === 'child') {                      // the storage comes in, what was done and the storage go out
  const { keys, make } = JSON.parse(readFileSync(0, 'utf8')), map = new Map(Object.entries(keys)), told = game !== 'explore';
  globalThis.localStorage = store(map); globalThis.sessionStorage = store(new Map(told ? [[ON, game === 'second' ? '1' : game]] : []));
  globalThis.location = { search: '', hash: '', pathname: '/', href: 'http://localhost/' };
  const src = pathToFileURL(resolve(root) + '/src/').href, bad = [];
  if (make) {
    if (told) { const S = await import(src + 'second/save.js'); S.keep(...make); }
    const { state, save } = await import(src + 'game.js'), { PARTS } = await import(src + 'catalogue.js');
    for (const slot in state.owned) for (const id of (PARTS[slot] ?? []).map(p => p.id).filter((id, i) => i % 4 === 1)) state.owned[slot][id] ??= 0.8;
    Object.assign(state, { caps: 1234, odo: 51234, found: [0, 2, 5], known: [0, 1] });
    if (state.garage) state.garage.push({ name: 'The old one', build: { ...state.build }, parts: Object.entries(state.build).filter(([, id]) => id !== 'none').map(([s, id]) => [s, id, 0.7]) });
    save();
  } else {
    const was = Object.fromEntries(Object.entries(keys).map(([k, v]) => { try { return [k, JSON.parse(v)]; } catch { return [k, v]; } }));
    if (told) {
      const S = await import(src + 'second/save.js'), { partOf } = await import(src + 'second/story.js'), { stepIds } = await import(src + 'second/seen.js'), a = was[`altbike.${game}`], b = S.load(1);
      if (a.part !== b.part || a.step !== b.step) bad.push(`it was at ${a.part}.${a.step} and is at ${b.part}.${b.step}`);
      if (!partOf(b.part) || !stepIds(b.part).includes(b.step)) bad.push(`there is no ${b.part}.${b.step} any more`); else if (S.reached(1) !== partOf(b.part).name) bad.push(`the menu calls it ${S.reached(1)}`);
      for (const n in a.notes ?? {}) if (JSON.stringify(b.notes?.[n]) !== JSON.stringify(a.notes[n])) bad.push(`its note ${n}`);
    }
    const { state, save } = await import(src + 'game.js'), { PARTS, unpack } = await import(src + 'catalogue.js'), rider = was[Object.keys(was).find(k => k.startsWith('altbike.rider')) ?? 'altbike.save'];
    const { KIT_WORTH = 0 } = await import(src + 'economy.js'); rider.caps += ((rider.settings?.stockWas ?? rider).kits ?? 0) * KIT_WORTH;      // tune-up kits are paid back in caps
    for (const k of ['caps', 'odo']) if (state[k] !== rider[k]) bad.push(`${k} ${rider[k]} became ${state[k]}`);
    if ((state.garage?.length ?? 0) !== (rider.garage?.length ?? 0)) bad.push(`${rider.garage.length} bikes in the garage became ${state.garage?.length}`);
    for (const [slot, id] of [...Object.entries(state.build), ...(state.garage ?? []).flatMap(b => Object.entries(b.build))]) if (id !== 'none' && PARTS[slot] && !PARTS[slot].some(p => p.id === id)) bad.push(`${slot} ${id} on a bike is not a part`);
    const home = new Set(Object.values(state.owned).flatMap(Object.keys)); for (const [slot, list] of Object.entries(rider.owned)) for (const id in list) if (slot === 'drivetrain' ? !Object.values(unpack(id)).every(p => p === 'none' || home.has(p)) : !home.has(id) && !home.has(SOLD_AS[id])) bad.push(`${slot} ${id} is gone`);
    save();
    const now = Date.now, at = state.savedAt; Date.now = () => now() + 60e3; state.clock += 0.1; save(); if (state.savedAt !== at) bad.push('a tab left open counts as played');
    state.caps++; save(); if (state.savedAt === at) bad.push('playing doesn’t count as played'); state.caps--; Date.now = now; save();
  }
  console.log('\n' + JSON.stringify({ bad, keys: Object.fromEntries(map) }));
  process.exit(0);
}
const child = (dir, game, given) => new Promise(done => {
  const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'child', dir, game]); let out = '', err = '';
  p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { err += d; });
  p.on('close', () => { try { done(JSON.parse(out.trim().split('\n').at(-1))); } catch { done({ bad: [`it stopped: ${err.split('\n').find(l => /Error/.test(l)) ?? err.slice(0, 200)}`], keys: given.keys }); } });
  p.stdin.end(JSON.stringify(given));
});
// Where each story is left: in the middle of it, so that a step that is later renamed or taken out shows up here.
const AT = { second: ['day', 'disc'], owners: null, study: null, water: null, train: null, year: ['slope', 'lifts'] };
if (mode === 'make') {
  const games = { explore: {} }; let from = { ...(await child(root, 'explore', { keys: {}, make: [] })).keys };
  games.explore = from;
  if (existsSync(`${root}/src/second/save.js`)) for (const id in AT) {
    if (id !== 'second' && !existsSync(`${root}/src/${id}/story.js`)) continue;
    const text = readFileSync(`${root}/src/${id === 'second' ? 'second/seen' : id + '/story'}.js`, 'utf8'), at = AT[id] ?? (() => { const all = [...text.slice(text.search(/_STEPS = \{/)).matchAll(/^  (\w+): \[\[["'](\w+)["']/gm)]; return all[all.length >> 1]?.slice(1); })();
    const r = await child(root, id, { keys: {}, make: at }); if (r.bad.length) { console.error(id, at, r.bad); process.exitCode = 1; } else games[id] = r.keys;
  }
  writeFileSync(`${DIR}${game}.json`, JSON.stringify(games) + '\n'); console.log(game, Object.entries(games).map(([id, k]) => `${id}: ${Object.keys(k)}`).join('\n  '));
} else {
  const jobs = [], bad = [], files = readdirSync(DIR).filter(f => f.endsWith('.json')).sort(); let n = 0;
  for (const f of files) for (const [id, keys] of Object.entries(JSON.parse(readFileSync(DIR + f, 'utf8')))) jobs.push(async () => {
    const one = await child(HERE + '..', id, { keys }), two = one.bad.length || f !== files.at(-1) ? one : await child(HERE + '..', id, { keys: one.keys }); n++;     // the newest: saved by this version, it must load again too
    for (const b of two.bad) bad.push(`${f.slice(0, -5)}, ${id}: ${b}`);
  });
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) await jobs.shift()(); }));
  console.log(bad.length ? `${n} old saves, ${bad.length} wrong:\n  ${bad.slice(0, 30).join('\n  ')}` : `${n} saves from older versions load, with everything in them`);
  process.exitCode = bad.length ? 1 : 0;
}
