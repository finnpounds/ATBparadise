// Brake levers you can feel (Finn, 2026-12-20: "make R2 and L2 have some kind of like resistance? Like they feel like
// brakes"): the DualSense's adaptive triggers. The browser's Gamepad API can't reach them, so this talks to the controller
// itself over WebHID, which only Chrome, Edge and Opera have, and which needs the player's say-so once per controller
// (a click: `ask()`); after that `start()` finds it again by itself. No rendering; main.js calls `frame()`.
//
// What is sent is the controller's main output report with only the two trigger effects marked as valid, so the light
// bar, the rumble and the rest are left as they are. The layout is Sony's, as written down in the Linux driver
// (drivers/hid/hid-playstation.c: report 0x02 over USB, 0x31 over Bluetooth with a sequence byte, a tag and a CRC-32
// seeded with 0xA2) and the trigger effects as worked out in Nielk1's "DualSense Trigger Effect Documentation" gist
// (mode 0x21 resistance by zone, 0x26 vibration by zone, 0x05 off; ten zones along the pull, strength 1 to 8).
//
// The feel: a little free play, then the pads touch and the lever firms up the harder it is squeezed. A locked back
// wheel buzzes its lever. Off the bike, in the menus and in the games the triggers go slack again.

const SONY = 0x054c, PADS = [0x0ce6, 0x0df2];   // DualSense, DualSense Edge
// Strength in each of the ten zones of the pull, 0 (none) to 8. Free play, the bite, then firmer; never the full 8, which
// would tire the fingers on a long descent. `window.triggers.feel = [...]` to try others.
export const LEVER = [0, 0, 1, 2, 2, 3, 3, 4, 5, 6];
const BUZZ = [0, 0, 0, 0, 0, 0, 0, 4, 5, 5], BUZZ_HZ = 28;   // a skidding tyre, felt at the end of the pull

const zones = list => {                 // ten strengths -> the active-zone mask and three bits a zone
  let on = 0, bits = 0;
  list.forEach((s, i) => { if (s > 0) { on |= 1 << i; bits += ((Math.min(8, s) - 1) & 7) * 2 ** (3 * i); } });
  return [on & 0xff, on >> 8, bits & 0xff, (bits >>> 8) & 0xff, (bits >>> 16) & 0xff, Math.floor(bits / 2 ** 24) & 0xff];
};
// The eleven bytes of one trigger's effect.
export function effect(kind, feel = LEVER) {
  const out = new Uint8Array(11);
  if (kind === 'lever' && feel.some(s => s > 0)) { out[0] = 0x21; out.set(zones(feel), 1); }
  else if (kind === 'buzz') { out[0] = 0x26; out.set(zones(BUZZ), 1); out[9] = BUZZ_HZ; }
  else out[0] = 0x05;
  return out;
}
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(bytes) { let c = 0xffffffff; for (const b of bytes) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// The report to send: its id and the bytes after it. right and left are effect()s.
export function report(right, left, bluetooth, seq = 0) {
  const common = new Uint8Array(47);
  common[0] = 0x04 | 0x08;              // valid: the right trigger's effect, the left's. Nothing else is touched.
  common.set(right, 10); common.set(left, 21);
  if (!bluetooth) { const data = new Uint8Array(62); data.set(common); return { id: 0x02, data }; }
  const data = new Uint8Array(77);
  data[0] = (seq & 15) << 4; data[1] = 0x10; data.set(common, 2);
  const sum = crc32([0xa2, 0x31, ...data.subarray(0, 73)]);
  data[73] = sum & 0xff; data[74] = (sum >>> 8) & 0xff; data[75] = (sum >>> 16) & 0xff; data[76] = sum >>> 24;
  return { id: 0x31, data };
}

export function createTriggers() {
  const hid = typeof navigator !== 'undefined' && navigator.hid;
  let dev = null, sent = '', seq = 0, busy = false;
  const api = {
    supported: !!hid, feel: LEVER,
    connected: () => !!dev?.opened,
    async open(d) {
      if (!d) return false;
      try { if (!d.opened) await d.open(); dev = d; sent = ''; return true; } catch { return false; }
    },
    // Without a click: a controller the player has already said yes to.
    async start() { if (!hid) return false; const got = await hid.getDevices(); return api.open(got.find(d => d.vendorId === SONY && PADS.includes(d.productId))); },
    // From a click (the browser shows its list of controllers). False when there is none, or it was turned down.
    async ask() {
      if (!hid) return false;
      try { const got = await hid.requestDevice({ filters: PADS.map(productId => ({ vendorId: SONY, productId })) }); return api.open(got[0]); } catch { return false; }
    },
    // Each frame: what each trigger should feel like now ('lever', 'buzz' or 'off'). Sent only when it changes.
    frame(right, left) {
      if (!dev?.opened || busy) return;
      const key = `${right} ${left} ${api.feel}`;
      if (key === sent) return;
      const bluetooth = dev.collections?.some(c => c.outputReports?.some(r => r.reportId === 0x31));
      const { id, data } = report(effect(right, api.feel), effect(left, api.feel), bluetooth, seq++);
      busy = true;
      dev.sendReport(id, data).then(() => { sent = key; }, () => { dev = null; }).finally(() => { busy = false; });
    },
    off() { api.frame('off', 'off'); },
  };
  hid?.addEventListener?.('disconnect', e => { if (e.device === dev) dev = null; });
  hid?.addEventListener?.('connect', () => { if (!dev) api.start(); });
  return api;
}
