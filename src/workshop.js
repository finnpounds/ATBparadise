// Your parts and your bike: the bike on a plain studio floor, everything you own, a list of real
// parts for each slot, and saved rigs. It opens anywhere; picking a part flies the old one off and
// the new one on. Tune-up kits can only be bought when it is opened at a workshop.
import * as THREE from 'three';
import { SLOTS, PARTS, PRESETS, options, resolve, withPart, normalise, title, detail } from './catalogue.js';
import { buildBike, disposeBike } from './bikeMesh.js';
import { rideStats } from './tune.js';
import { state, save, owns, conditions, keepToOwned } from './game.js';

const RIGS_KEY = 'altbike.rigs', KIT_PRICE = 8;
// Which way each slot's part flies, in metres from where it belongs.
// The order here is the order parts arrive in when a build is played back.
const FLY = { frame: [0, 1.8, 0], tyres: [-1.3, 0.5, 0], hubs: [-1.2, 0, 0], drivetrain: [-1.1, 0.2, 0], bars: [0, 0.9, 0.4], grips: [0, 0.6, 0.7],
  saddle: [0, 0.9, -0.3], brakes: [0, 0.8, 0], pedals: [-1, 0.3, 0.5], cargo: [0, 0.5, 1] };
const ease = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

// changed() is called when something other than the build changes how the bike rides (a tune-up,
// free build); sound is the game's sound maker.
export function createWorkshop(renderer, { getBuild, setBuild, changed, sound }) {
  const scene = new THREE.Scene();
  {                               // studio backdrop: light in the middle, darker towards the corners
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'), fade = g.createRadialGradient(128, 110, 20, 128, 128, 190);
    fade.addColorStop(0, '#f2f3f0');
    fade.addColorStop(1, '#c9ccc7');
    g.fillStyle = fade;
    g.fillRect(0, 0, 256, 256);
    scene.background = new THREE.CanvasTexture(c);
    scene.background.colorSpace = THREE.SRGBColorSpace;
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9bdb6, 2.2));
  const lamp = new THREE.DirectionalLight(0xffffff, 2.2);
  lamp.position.set(-2.5, 5, 3);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  Object.assign(lamp.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 12 });
  lamp.shadow.camera.updateProjectionMatrix();
  scene.add(lamp);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.receiveShadow = true;
  scene.add(floor);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);

  const ui = document.getElementById('workshop');
  ui.innerHTML = `
    <header><h1></h1><p></p></header>
    <aside>
      <div class="status"><span></span><label><input type="checkbox"> Free build</label></div>
      <button data-do="buy">Buy a tune-up kit (${KIT_PRICE} caps)</button>
      <div class="rigs">
        <select aria-label="My rigs"></select>
        <div><input placeholder="Name this rig" maxlength="30"><button data-do="save">Save</button><button data-do="delete">Delete</button></div>
      </div>
      <nav></nav>
      <ul></ul>
    </aside>
    <div class="chip"><span></span><strong></strong></div>
    <dl></dl>
    <button class="play" data-do="play">▶ Play build</button>
    <button class="ride" data-do="ride">Ride it</button>`;
  const $ = q => ui.querySelector(q);
  const el = { title: $('h1'), sub: $('header p'), rigs: $('select'), name: $('input'), slots: $('nav'), parts: $('ul'),
    chip: $('.chip'), stats: $('dl'), status: $('.status span'), free: $('.status input') };

  let open = false, where = '', shop = false, slot = 'mine', bike = null, fly = null, play = null, yaw = 0.55, drag = null;

  const savedRigs = () => JSON.parse(localStorage.getItem(RIGS_KEY) || '{}');
  const same = (a, b) => JSON.stringify(normalise(a)) === JSON.stringify(normalise(b));

  function rebuild() {
    if (bike) { scene.remove(bike); disposeBike(bike); }
    bike = buildBike(getBuild(), { rider: false });
    scene.add(bike);
  }

  // The groups that move when a slot changes, each with where it flies to.
  function movers(name) {
    if (name === 'frame') return [bike];
    return bike.userData.slots[name] || [];
  }
  function place(groups, name, amount) {
    const [x, y, z] = FLY[name];
    for (const g of groups) {
      g.position.set(x * amount, y * amount, z * amount);
      g.rotation.set(amount * 0.5, amount * 1.1, 0);
    }
  }

  function refresh() {
    const build = getBuild(), p = resolve(build), s = rideStats(build, conditions());
    el.title.textContent = [p.frame.year, title(p.frame)].filter(Boolean).join(' ');
    el.sub.textContent = `${p.frame.size} frame · ${p.tyres.size} · ${p.drivetrain.speeds}`;
    el.status.textContent = `${where} · ${state.kits} kit${state.kits === 1 ? '' : 's'} · ${state.caps} caps`;
    $('[data-do=buy]').disabled = !shop || state.caps < KIT_PRICE;
    $('[data-do=buy]').textContent = shop ? `Buy a tune-up kit (${KIT_PRICE} caps)` : 'Tune-up kits are sold at workshops';
    el.free.checked = state.free;
    el.slots.innerHTML = [['mine', 'My parts'], ...Object.entries(SLOTS)].map(([id, label]) =>
      `<button data-slot="${id}" class="${id === slot ? 'on' : ''}">${label}</button>`).join('');
    // One row of the list. Parts not found yet are greyed out; owned parts show their condition and
    // can be tuned up with a kit. In "My parts" each row also says which slot it goes in.
    const row = (of, part, fits = true) => {
      const have = owns(of, part.id), wear = state.free || of === 'paint' ? 1 : state.owned[of][part.id] ?? 1;
      const notes = [slot === 'mine' && SLOTS[of], detail(of, part, build), !fits ? 'needs a different wheel size' : !have ? 'not found yet' : wear < 1 ? `${Math.round(wear * 100)}% condition` : ''];
      return `
      <li data-part="${part.id}" data-in="${of}" class="${build[of] === part.id ? 'on' : ''} ${have && fits ? '' : 'locked'}">
        ${of === 'paint' ? `<i style="background:#${(part.color ?? p.frame.color).toString(16).padStart(6, '0')}"></i>` : ''}
        ${have && wear < 1 ? `<button data-tune="${part.id}" data-in="${of}" ${state.kits ? '' : 'disabled'}>Tune up</button>` : ''}
        <b>${title(part)}</b><small>${notes.filter(Boolean).join(' · ')}</small>
      </li>`;
    };
    el.parts.innerHTML = slot !== 'mine' ? options(slot, build).map(part => row(slot, part)).join('')
      : Object.keys(SLOTS).filter(of => of !== 'paint').flatMap(of => Object.keys(state.owned[of]).map(id => {
        const part = options(of, build).find(q => q.id === id) || PARTS[of].find(q => q.id === id);
        return row(of, part, options(of, build).includes(part));
      })).join('');
    el.stats.innerHTML = [
      ['Road', `${s.road.toFixed(0)} km/h`], ['Dirt', `${s.dirt.toFixed(0)} km/h`], ['Mud', `${s.mud.toFixed(0)} km/h`],
      ['Dirt grip', `${s.grip.toFixed(2)} g`], ['Steepest climb', `${s.climb.toFixed(0)}%`],
      ['Stop from 30', `${s.stop.toFixed(1)} m`], ['Shift', `${s.shift.toFixed(2)} s`], ['Comfort', `${s.comfort}/10`], ['Carries', `${s.carry}`],
    ].map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('');
    const rigs = { ...PRESETS, ...savedRigs() }, mine = savedRigs();
    const current = Object.keys(rigs).find(n => same(rigs[n], build));
    el.rigs.innerHTML = `<option value="">${current ? '' : 'Unsaved build'}</option>` + Object.keys(rigs).map(n =>
      `<option ${n === current ? 'selected' : ''} value="${n.replace(/"/g, '&quot;')}">${n in mine ? '' : '★ '}${n.replace(/</g, '&lt;')}</option>`).join('');
  }

  // Pop a message up where the part labels go.
  function say(small, big) {
    el.chip.querySelector('span').textContent = small;
    el.chip.querySelector('strong').textContent = big;
    el.chip.classList.remove('show');
    void el.chip.offsetWidth;           // restart the pop-in animation
    el.chip.classList.add('show');
  }
  const showChip = name => say(SLOTS[name], title(resolve(getBuild())[name]));

  function apply(next, name) {
    setBuild(next);
    rebuild();
    refresh();
    showChip(name);
  }

  // Swap to a new build: fly the old part off, change the bike, fly the new part on.
  // Paint has nothing to fly, so it just changes. edit takes the current build and returns the new one.
  function change(name, edit) {
    if (fly?.leaving) apply(fly.next, fly.name);        // a swap is mid-flight: finish it at once
    else if (fly) place(movers(fly.name), fly.name, 0);
    fly = null;
    const next = edit(getBuild());
    if (same(next, getBuild())) return;
    if (name === 'paint') apply(next, name);
    else fly = { name, next, t: 0, leaving: true };
  }

  // Play build: the bike comes apart, then its parts arrive one at a time with the camera side-on,
  // on a clean screen so it can be recorded and shared.
  function startPlay() {
    change('frame', build => build);        // finish any swap that is mid-flight
    play = { t: 0, shown: 0 };
    ui.classList.add('playing');
  }
  function stopPlay() {
    for (const name in bike.userData.slots) {
      place(movers(name), name, 0);
      for (const g of movers(name)) g.visible = true;
    }
    play = null;
    ui.classList.remove('playing');
  }

  ui.addEventListener('click', e => {
    if (play) return stopPlay();
    const t = e.target.closest('[data-tune], [data-slot], [data-part], [data-do]');
    if (!t) return;
    const of = t.dataset.in || slot;      // the slot the clicked part belongs to
    if (t.dataset.tune) {               // spend a kit to make this part as new
      state.owned[of][t.dataset.tune] = 1;
      state.kits--;
      sound.tuneUp();
      changed();
      refresh();
      say('Tuned up', title(PARTS[of].find(part => part.id === t.dataset.tune)));
      return;
    }
    if (t.dataset.do === 'play') startPlay();
    if (t.dataset.do === 'buy' && shop && state.caps >= KIT_PRICE) { state.caps -= KIT_PRICE; state.kits++; save(); sound.pickup(); refresh(); }
    if (t.dataset.slot) { slot = t.dataset.slot; refresh(); }
    if (t.dataset.part && !owns(of, t.dataset.part)) say('Not found yet', 'Look for it in the woods');
    else if (t.dataset.part && t.classList.contains('locked')) say('Does not fit', 'Needs a different wheel size');
    else if (t.dataset.part) change(of, build => withPart(build, of, t.dataset.part));
    if (t.dataset.do === 'ride') api.close();
    if (t.dataset.do === 'save' && el.name.value.trim()) {
      localStorage.setItem(RIGS_KEY, JSON.stringify({ ...savedRigs(), [el.name.value.trim()]: getBuild() }));
      el.name.value = '';
      refresh();
    }
    if (t.dataset.do === 'delete' && el.rigs.value in savedRigs()) {
      const rigs = savedRigs();
      delete rigs[el.rigs.value];
      localStorage.setItem(RIGS_KEY, JSON.stringify(rigs));
      refresh();
    }
  });
  el.rigs.addEventListener('change', () => {
    const rig = { ...PRESETS, ...savedRigs() }[el.rigs.value];
    if (!rig) return;
    const missing = Object.keys(SLOTS).filter(name => !owns(name, normalise(rig)[name]));
    if (missing.length) { say('Not all found yet', `Missing ${missing.length} part${missing.length === 1 ? '' : 's'} for this rig`); refresh(); }
    else change('frame', () => normalise(rig));
  });
  // Free build unlocks every part, as new. Switching it off puts back only what you own.
  el.free.addEventListener('change', () => {
    state.free = el.free.checked;
    if (!state.free) keepToOwned();
    changed();
    rebuild();
    refresh();
  });

  // Drag on the empty part of the screen to walk round the bike.
  ui.addEventListener('pointerdown', e => { if (e.target === ui) { drag = e.clientX; ui.setPointerCapture(e.pointerId); } });
  ui.addEventListener('pointermove', e => { if (drag !== null) { yaw -= (e.clientX - drag) * 0.008; drag = e.clientX; } });
  ui.addEventListener('pointerup', () => { drag = null; });

  const api = {
    isOpen: () => open,
    open(name, atWorkshop) {
      where = name;
      shop = atWorkshop;
      open = true;
      ui.hidden = false;
      document.body.classList.add('in-workshop');
      rebuild();
      refresh();
    },
    close() {
      if (play) stopPlay();
      if (fly?.next) setBuild(fly.next);   // don't lose a swap that was mid-flight
      fly = null;
      open = false;
      ui.hidden = true;
      document.body.classList.remove('in-workshop');
    },
    toggle() { open ? api.close() : api.open(); },
    frame(dt) {
      if (fly?.leaving) {
        fly.t = Math.min(1, fly.t + dt / 0.28);
        place(movers(fly.name), fly.name, fly.t * fly.t);
        if (fly.t === 1) {              // the old part is gone: swap, and start the new one far away
          apply(fly.next, fly.name);
          fly = { name: fly.name, t: 0 };
          place(movers(fly.name), fly.name, 1);
        }
      } else if (fly) {
        fly.t = Math.min(1, fly.t + dt / 0.5);
        place(movers(fly.name), fly.name, (1 - fly.t) ** 3);
        if (fly.t === 1) fly = null;
      }
      let view = yaw;
      if (play) {
        play.t += dt;
        const order = Object.keys(FLY).filter(name => name !== 'frame' && movers(name).length);
        order.forEach((name, i) => {
          const lands = 1.6 + i * 0.8;        // seconds in: when this part starts flying on
          const away = play.t < lands ? ease((play.t - 0.6) / 0.5) : 1 - ease((play.t - lands) / 0.5);
          place(movers(name), name, away * 2.2);
          for (const g of movers(name)) g.visible = away < 0.99;   // parts waiting their turn stay out of shot
          if (play.t >= lands && play.shown === i) { play.shown++; showChip(name); }
        });
        const built = 1.6 + order.length * 0.8;
        view = 0.55 * (1 - ease((play.t - 0.6) / 0.8) + ease((play.t - built) / 0.9));   // side-on while building
        if (play.t >= built + 0.4 && play.shown === order.length) { play.shown++; showChip('frame'); }
        if (play.t > built + 3) stopPlay();
      }
      const w = innerWidth, h = innerHeight, panel = w > 720 && !play ? 280 : 0;
      camera.aspect = w / h;
      camera.setViewOffset(w, h, -panel / 2, -h * 0.03, w, h);   // centre the bike in the space beside the panel
      const far = 4.3 * Math.max(1, 1.15 / camera.aspect);        // step back on narrow screens
      camera.position.set(-Math.cos(view) * far, 1.25, Math.sin(view) * far);
      camera.lookAt(0, 0.52, 0.05);
      renderer.render(scene, camera);
    },
  };
  return api;
}
