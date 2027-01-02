// What directs the story Second Best Day Ever: its scenes are written as generators, one line after another, and this runs them a frame
// at a time: waits, camera moves, words along the bottom, one button to press, the black between. A step can be skipped from the pause
// card, so each must set its own scene and not count on the one before having finished. The same stage directs his room (room.js), the
// little world his computer makes (toy.js) and the day outside in the game's own world (day.js). Nothing here loads the world.
import * as THREE from 'three';
import { choose } from '../cloud.js';
import { eyes } from '../ownarm.js';
import { AGAIN, VISIT } from '../maps.js';
import { fitTo } from '../subtitles.js';
import { seen } from './save.js';
import { title } from './story.js';
import { pickScene } from './pick.js';
import { openOptions } from './options.js';
import { fault } from '../faults.js';

const CSS = `
#second{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:inherit;color:#f7f1e3;text-align:center}
#second .bar{position:absolute;left:0;right:0;height:9vh;background:#000;transition:transform .8s ease}
#second .bar.t{top:0;transform:translateY(-101%)}#second .bar.b{bottom:0;transform:translateY(101%)}
#second.wide .bar{transform:none}
#second .black{position:absolute;inset:0;background:#000;opacity:0}
#second .say{position:absolute;left:50%;bottom:11vh;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(27em,92vw);padding:.26em .7em .32em;border-radius:12px;background:var(--behind);font-family:"Avenir Next","Helvetica Neue",Arial,sans-serif;font-size:var(--words);font-weight:600;line-height:1.26;text-wrap:balance;text-shadow:0 1px 4px #000b;opacity:0;transition:opacity .25s}
#second .say small{display:block;font-size:var(--name);font-weight:700;color:#ffd23a;letter-spacing:.02em}
#second .hint{position:absolute;left:50%;bottom:4.2vh;transform:translateX(-50%);font-size:clamp(14px,2vh,20px);background:#14161acc;font-family:"Avenir Next","Helvetica Neue",Arial,sans-serif;font-weight:600;border-radius:10px;padding:.5em .9em;opacity:0;transition:opacity .3s;white-space:nowrap}
#second .hint b{display:inline-block;min-width:1.5em;padding:.05em .4em;margin-right:.5em;border-radius:.45em;background:#f7f1e3;color:#17181b}
#second .hint i{display:block;height:3px;margin-top:.45em;background:#e8b64c;transform-origin:left;transform:scaleX(0);border-radius:2px}
#second .top{position:absolute;left:50%;top:5vh;transform:translateX(-50%);font-size:clamp(14px,2.1vh,21px);text-shadow:0 1px 3px #000,0 0 10px #000a;opacity:0;transition:opacity .4s;white-space:nowrap}
#second .title{position:absolute;left:0;right:0;top:36vh;font-size:clamp(34px,8.5vh,92px);font-weight:700;letter-spacing:.01em;opacity:0;transition:opacity 1.4s;text-shadow:0 2px 24px #0008}
#second .count{position:absolute;right:4vw;bottom:12vh;text-align:left;font-size:clamp(14px,2vh,20px);line-height:1.7;opacity:0;transition:opacity .4s;text-shadow:0 1px 3px #000}
#second .count s{opacity:.55}
body.second #hud,body.second #info,body.second #legs,body.second #power,body.second #goal,body.second #prompt,body.second #found,body.second #toast,body.second #minimap,body.second #trailsign,body.second #dare,body.second #credit,body.second .foot-ui,body.second #sipmeter{display:none!important}
body.second #shift{z-index:61;visibility:visible!important}body.second #shift:not(.now){opacity:0}
@media (max-height:480px){#second .hint{bottom:3vh}#second .say{bottom:14vh}}
@media (max-width:600px) and (orientation:portrait){#second .hint,#second .top{width:max-content;max-width:92vw;box-sizing:border-box;white-space:normal}#second .title{left:5vw;right:5vw;font-size:clamp(34px,11vw,48px)}
body:has(#touch.on:not([style*="display: none"])) #second .say{bottom:258px}body:has(#touch.on:not([style*="display: none"])) #second .hint{bottom:208px}}
body:not(.second) #second .say{bottom:max(29vh,205px)}
body.coached:not(.second) #second .say{top:max(12vh,64px);bottom:auto}`;   // out in the game: clear of its prompt; coached: over what you are aiming at, not on it (year/lenders.js, Mo's lesson)

export const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const vec = p => p?.isVector3 ? p : new THREE.Vector3(...p);

// settings, bike, kept(name): what the settings card on the pause card changes, whose gears, and what is told of each change (options.js).
// guest: the name of a scene played in the middle of somebody's own game (moments.js): its pause card has only that scene to skip.
export function createStage({ renderer, scene, camera, sound, input, onMenu, guest = '', settings = {}, bike = null, kept = () => {} }) {
  document.getElementById('second')?.remove();
  const root = document.createElement('div');
  root.id = 'second';
  root.innerHTML = `<style>${CSS}</style><div class="title"></div><div class="black"></div><div class="bar t"></div><div class="bar b"></div><div class="top"></div><div class="count"></div><div class="say"></div><div class="hint"></div>`;
  document.body.append(root);
  document.body.classList.add('second');
  const el = Object.fromEntries(['title', 'black', 'top', 'say', 'hint', 'count'].map(c => [c, root.querySelector('.' + c)]));
  const at = new THREE.Vector3(), aim = new THREE.Vector3();
  const looked = new THREE.Vector3(), leant = new THREE.Vector3();   // where look() last put the camera, and where leaning took it from there
  let lineAt = 0, onAt = 0, side = [], props = [], dark = 0, saying = 0, sayT = 0, step = null, after = null, paused = false, skip = false, undo = [];
  const lines = [];

  const S = {
    renderer, scene, camera, sound, input, root, time: 0, el,
    // ---- things on the set ----
    add(o, parent = S.scene) { parent.add(o); props.push(o); return o; },   // taken away again when the step ends
    get lights() { return props.filter(p => p.isLight); },
    drop(o) { o?.removeFromParent(); props = props.filter(p => p !== o); },
    later(f) { undo.push(f); },                                              // run when the step ends, however it ends
    // ---- the camera ----
    look(from, to, fov = null) {
      camera.position.copy(vec(from)); aim.copy(vec(to));
      if (fov && camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      camera.up.set(0, 1, 0); camera.lookAt(aim); eyes.look(camera.position, aim); looked.copy(camera.position);
    },
    *shot([from, to, fov], [from2, to2, fov2 = fov] = [from, to, fov], secs = 3, soft = true) {
      const a = vec(from).clone(), b = vec(to).clone(), c = vec(from2).clone(), d = vec(to2).clone(), f = fov ?? camera.fov, g = fov2 ?? f;
      for (let t = 0; ;) {
        const k = soft ? ease(t / secs) : Math.min(1, t / secs);
        S.look(at.lerpVectors(a, c, k), b.clone().lerp(d, k), f + (g - f) * k);
        if (t >= secs) return;
        t += yield;
      }
    },
    // ---- time ----
    *wait(secs) { for (let t = 0; t < secs;) t += yield; },
    *linger(secs) { for (let t = 0; t < secs && !(t > 0.8 && input.press);) t += yield; },      // a picture to look at, for as long as that or until you press
    *until(f, most = Infinity) { for (let t = 0; t < most && !f();) t += yield; },
    par(gen) { const r = { gen, done: false }; gen.next(); side.push(r); return r; },   // goes on beside the step
    *join(...rs) { while (rs.some(r => !r.done)) yield; },
    // ---- words ----
    say(text, secs = 0) {
      // Somebody else's words come as "Murph: Where?": the name goes small over them, as people talk everywhere in the game.
      if (text) { const [, who, words] = /^([\w .]{2,16}): ([^]*)$/.exec(text) ?? [0, '', text], name = document.createElement('small'); name.textContent = who; el.say.replaceChildren(...(who ? [name] : []), words); fitTo(el.say, el.say); }
      el.say.style.opacity = text ? 1 : 0; saying = secs || (text ? 1.3 + text.length * 0.048 : 0); sayT = 0; if (text) lines.push(text); },
    // A press goes on to the next line, for whoever reads faster than it waits; not while a button is asked for something else, or out on the bike.
    // While the game is yours its action button does it too, and nothing else: it used to set off whatever stood by whoever was talking (main.js moreSaid).
    get saying() { return S.quiet && performance.now() - lineAt < 150; },      // a line is up, just now
    get talks() { return saying > 0; },      // any of the story's words along the bottom, S.say's too
    goOn() { onAt = performance.now(); },
    *line(text, secs) {
      S.say(text, secs); const from = performance.now(); lineAt = from;
      for (let t = 0, all = saying + 0.12; t < all;) { t += yield; lineAt = performance.now(); if (t > 0.35 && S.quiet && onAt > from) { lineAt = 0; if (lines.at(-1) === text) S.say(''); return; } if (t > 0.35 && input.press && !(+el.hint.style.opacity) && !S.fingers) { if (lines.at(-1) === text) S.say(''); return; } }
    },
    hint(html) { el.hint.style.opacity = html ? 1 : 0; if (html) el.hint.innerHTML = html + '<i></i>'; },
    fill(k) { const i = el.hint.querySelector('i'); if (i) i.style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; },
    top(text) { el.top.style.opacity = text ? 1 : 0; if (text) el.top.innerHTML = text; },
    count(html) { el.count.style.opacity = html ? 1 : 0; if (html) el.count.innerHTML = html; },
    btn: (what, words) => `<b>${input.word(what)}</b>${words}`,
    // One press, with the words for it. Whoever takes a long time over it is never hurried.
    *press(words, what = 'go') {
      S.hint(S.btn(what, words));
      yield;
      let u = input.using;
      while (!input.press) { yield; if (u !== input.using) { u = input.using; S.hint(S.btn(what, words)); } }
      S.hint();
    },
    // Held down for so long; each(k, dt) as it goes. Let go and it waits where it was, or runs back.
    // S.on: whether it is going on just now, for what sounds and shakes with it.
    *hold(words, secs, each = () => {}, back = 0) {
      S.hint(S.btn('go', words));
      yield;
      const held = S.tapped();
      for (let t = 0; t < secs;) {
        const dt = yield;
        S.on = held(dt); t = S.on ? t + dt : Math.max(0, t - dt * back);
        S.fill(t / secs); each(Math.min(1, t / secs), dt);
      }
      S.on = false; S.hint();
    },
    on: false,
    // Held down, or tapped again and again: held(dt) once a frame stays true for a moment after the button is let go.
    tapped(run = 0.6) { let left = 0; return dt => (left = input.held ? run : left - dt) > 0; },
    // ---- the black ----
    set dark(v) { dark = v; el.black.style.opacity = v; }, get dark() { return dark; },
    *fade(to, secs = 0.8) { if (to < 0.5 && dark > 0.95 && S.ready) yield* S.until(S.ready, 2.5); const from = dark; for (let t = 0; t < secs;) { t += yield; S.dark = from + (to - from) * Math.min(1, t / secs); } S.dark = to; },
    *cut(change, secs = 0.7) { yield* S.fade(1, secs); change?.(); yield* S.wait(0.12); yield* S.fade(0, secs); },
    wide(on) { root.classList.toggle('wide', !!on); },
    title(text) { el.title.textContent = text || el.title.textContent; el.title.style.opacity = text ? 1 : 0; },
    // ---- running ----
    lines,
    // steps: [{ id, *run(S) }], from the one called `from`. Resolves when the last is over.
    play(steps, from, { each = () => {}, playing = () => false } = {}) {
      S.playing = playing;
      const again = new Set(), list = steps.slice(Math.max(0, steps.findIndex(s => s.id === from)));
      const go = function* () {
        for (const s of list) {
          each(s.id);
          S.step = s.id;
          // A step that breaks is played again from its start, once; broken twice, it is left there, and the story goes on with the next one.
          for (let goes = 1; goes; goes--) try {
            const gen = s.run(S);
            gen.next();
            for (;;) {
              const dt = yield;
              if (skip) { skip = false; S.dark = 1; break; }
              if (gen.next(dt).done) break;
            }
          } catch (e) { fault(`scene ${s.id}`, e); S.dark = 1; if (!again.has(s.id)) { again.add(s.id); goes++; S.anyway?.(); S.clean(); each(s.id); } }
          S.anyway?.();                                    // skipped or broken, the frames are the story's again
          S.clean();
        }
      };
      step = go(); step.next();
      return new Promise(r => { after = r; });
    },
    skip() { skip = true; },
    clean() {
      side = [];
      for (const f of undo.splice(0).reverse()) try { f(); } catch (e) { console.warn(e); }
      for (const p of props.splice(0)) p.removeFromParent();
      S.say(''); S.hint(); S.top(); S.count(); S.wide(false); S.title('');
    },
    // Once a frame, before the picture is drawn. Paused, nothing moves.
    frame(dt) {
      input.poll(S.playing?.());
      if (input.pause && !paused && step && !S.quiet) S.pause();   // quiet: the game has the buttons, and a pause menu of its own
      if (!paused) {
        S.time += dt;
        if (saying && (sayT += dt) > saying) { el.say.style.opacity = 0; saying = 0; }
        for (const r of [...side]) if (!r.done) try { r.done = r.gen.next(dt).done; } catch (e) { console.error(`${S.step}: ${e.stack}`); r.done = true; }
        side = side.filter(r => !r.done);   // one of them may have started another meanwhile
        if (step?.next(dt).done) { step = null; after?.(); }
      }
      // Reaching for something further off than an arm, you lean (ownarm.js). Not when something else has the camera: a ride, a room of its own.
      if (!paused) { const p = camera.position, near = q => p.distanceToSquared(q) < 1e-8; if (near(looked) || near(leant)) leant.copy(p.copy(looked).add(eyes.step(dt))); else eyes.rest(); }
      input.done();
      return !paused;
    },
    // Its words and black back on the page, after another stage has been over it.
    back() { document.getElementById('second')?.remove(); document.body.append(root); document.body.classList.add('second'); },
    get paused() { return paused; },
    async pause() {
      paused = true;
      sound?.quiet?.();
      for (let at = 0; ;) {
        // Each row is what it does, then its words. A scene being watched again has nothing after it to skip to.
        const options = ['options', 'Settings', 'The controller, the view and the sound'];
        const rows = guest ? [['on', 'Carry on'], ['skip', 'Skip this scene', 'What you did stays done'], options]
          : AGAIN ? [['on', 'Carry on'], options, ['menu', 'Stop watching']]
          : [['on', 'Carry on'], ['skip', 'Skip this part'], ...(seen().length ? [['scenes', 'Watch a scene again', 'Any you have seen. You come back to the start of this part']] : []), options,
            VISIT ? ['menu', 'Home on the 4:10', 'It goes on from here next time'] : ['menu', 'Main menu', 'The story remembers where you are']];
        at = await choose(guest || title(), '', rows.map(r => r.slice(1)), '', { back: 0, start: at });
        const what = rows[at][0];
        if (what === 'menu') return onMenu();
        if (what === 'scenes') { await pickScene('story'); continue; }
        if (what === 'options') { await openOptions({ settings, bike: S.bike ?? bike, using: input.using, set: kept }); continue; }
        if (what === 'skip') skip = true;
        break;
      }
      paused = false;
    },
    dispose() { S.clean(); root.remove(); document.body.classList.remove('second'); },
  };
  return S;
}
