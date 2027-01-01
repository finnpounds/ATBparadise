// What went wrong, kept where it can be read afterwards: a fault in a scene used to be a line in a console nobody had open (Finn, 2027-01-01: "It might have just auto-skipped somehow").
// The last few stay in this browser, under `altbike.faults`. Nothing is sent anywhere.
const KEY = 'altbike.faults', MOST = 8, said = new Set();
export function fault(where, e) {
  const what = `${where}: ${e?.stack ?? e}`; if (said.has(what)) return; said.add(what);      // (once each: a fault in a frame is there sixty times a second)
  console.error(what);
  try { localStorage.setItem(KEY, JSON.stringify([...JSON.parse(localStorage.getItem(KEY) || '[]'), { at: new Date().toISOString(), what: what.slice(0, 900) }].slice(-MOST))); } catch { /* a private window */ }
}
