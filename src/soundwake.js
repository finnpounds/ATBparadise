// The one audio context of the page, and keeping it awake. Everything that makes a sound shares it (sound.js, one for the game and one for each
// of the second story's little sets; photo.js's shutter). Safari lets a context sound only once a key, a click or a touch has reached it, and a
// controller's buttons don't count: when each scene made a context of its own, a scene begun with the controller was silent to its end (Finn, 2026-12-24).
// So there is one, which stays allowed from scene to scene. A page loaded afresh has to be allowed again: with a controller in the hands and the
// sound still held back, a line along the top asks for a key. If the browser stops the sound (sleep, another app), it is started again.
let one = null, ran = false, line = null, mouth = null;

export const awake = () => one?.state === 'running';
export function context() {
  if (one) return one;
  if (navigator.audioSession) navigator.audioSession.type = 'ambient';   // an iPhone or iPad: play along with your music, never stop it
  one = new AudioContext();
  if (!(one instanceof OfflineAudioContext)) {                            // tools/soundride.html renders into one of those, and stops and starts it itself
    one.addEventListener('statechange', () => { if (awake()) { ran = true; tell(false); } else back(); });
    ran = awake();
  }
  return one;
}
// The way out to the speakers for all of it: the game, the longboard, the tunes, the shutter. LIFT is how much louder the whole game is than its parts are
// set against each other (Finn, 2027-01-01: "sound is just generally a little quiet in the game overall"). The limiter after it holds the loudest moments under
// full, so they cannot crackle; its own make-up gain (the Web Audio standard's, 0.6 of what it would take off a full-size sound) is taken back off.
export const LIFT = 3.16;                                                 // 10 dB, about twice as loud to the ear
const TOP = -6, RATIO = 20, MAKEUP = 10 ** (-TOP * (1 - 1 / RATIO) * 0.6 / 20);
export function speakers() {
  if (mouth) return mouth;
  const ctx = context(), top = ctx.createDynamicsCompressor();
  top.threshold.value = TOP; top.knee.value = 0; top.ratio.value = RATIO; top.attack.value = 0.001; top.release.value = 0.15;
  mouth = ctx.createGain(); mouth.gain.value = LIFT / MAKEUP; mouth.connect(top).connect(ctx.destination);
  return mouth;
}
// A volume that has to be asked for again and again, as a sound that goes on is, every frame it is wanted: `v` now, and if nothing asks for `last`
// seconds it fades out by itself, on the audio clock. So whatever takes the game over (a scene, a menu, an error), nothing is left sounding.
export function fed(param, v, now, ease = 0.1, last = 0.7, fall = 0.12) {
  param.cancelScheduledValues(now); param.setTargetAtTime(v, now, ease); param.setTargetAtTime(0, now + last, fall);
}
// Called in a key press or a click (one in the start menu counts, before anything has sounded): resume, and a sample of nothing, which is what Safari takes as the go-ahead.
function wake() {
  if (awake() || one instanceof OfflineAudioContext) return;
  context().resume().catch(() => { /* still interrupted: the next press or look tries again */ });
  const s = one.createBufferSource(); s.buffer = one.createBuffer(1, 1, one.sampleRate); s.connect(one.destination); s.start();
}
// It has played before and was stopped from outside: that needs no press.
function back() { if (ran && !awake() && !document.hidden) one.resume().catch(() => {}); }

function tell(on) {
  if (!on) { line?.remove(); line = null; return; }
  if (line) return;
  line = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'soundoff', textContent: 'The browser is holding the sound back. Press any key, or click, to turn it on.' }));
  line.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:80;padding:8px 16px;border-radius:10px;background:#000b;color:#f7f1e3;font:15px var(--print);pointer-events:none;white-space:nowrap';
}
let since = 0;
function look() {
  if (document.hidden || one instanceof OfflineAudioContext) return;
  if (awake()) { since = 0; return tell(false); }
  back();
  if (![...(navigator.getGamepads?.() ?? [])].some(p => p?.connected) || document.getElementById('choose')) { since = 0; return tell(false); }
  context();                                                              // some browsers let it play unasked
  if (++since > 2) tell(true);
}
if (typeof document !== 'undefined' && typeof AudioContext !== 'undefined') {
  for (const e of ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown']) addEventListener(e, wake, true);
  for (const e of ['focus', 'pageshow']) addEventListener(e, back);
  document.addEventListener('visibilitychange', back);
  setInterval(look, 1000);
}
