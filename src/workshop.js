// Your parts and your bike: the bike on a plain studio floor (up in the repair stand in your garage, at home), everything you own, a list of real
// parts for each slot, and saved rigs. It opens anywhere; picking a part flies the old one off and
// the new one on. Opened at a workshop it also has a Shop tab: parts for sale, a free bin, supplies,
// a notice board of delivery jobs, and trade-in.
import { onShelves } from './onshelves.js';
import { MAP_ID, MAPS, OPEN, SECOND, HURRY } from './maps.js';
import { caps, glide, inView, legend } from './pad.js';
import { EIGHTH, STRAINS, pantry, grams, addWeed, TREATS, SUGAR, BEERS, SMOKES, SNACKS, COFFEES, kinds, meals, strainOf, PAPERS, papersOf, BREWERS, brewerSays, hadCoffee } from './snacks.js';
import { ROSTER } from './riders.js';
import { profile, mate, level, LEVELS } from './sesh.js';
import * as THREE from 'three';
import { buildStand, CLAMP } from './itemMesh.js';
import { BOOK } from './buildbook.js';
import { TRICKS, kendamaDone } from './activities.js';
import { SLOTS, TABS, WHEEL, LACING, lacingOf, PARTS, PRESETS, FIT, fitOf, SPACER_COLOURS, psiFor, why, needs, gearing, resolve, withPart, normalise, title, detail, unpack, coloursOf, mostOn650, canDimple, dimpled, COAT, SCHEMES, DECALS, coatOf, BAGS, TWIN, placeOf, bagRoom } from './catalogue.js';
import { kept } from './resting.js';
import * as FB from './framebuild.js';
import { ROOM, spareBike, store, swap, worth, bikeName, hang, takeDown, WALL, spares, missing, whole, takeOff, putOn, fitsGap, onBike, REAL,
  WHEELSET, WHEELSETS, keepWheels, spareWheels, wheelsOn, wheelsApart, partIn, framePile, buildPlan, buildUp } from './garage.js';
import * as S from './stand.js';
import { AISLES, SHELF, PLAIN, staples, runFor, misfit, badly, boxed, plan, gotIn, buyFor, frameNeeds } from './partsrun.js';
import { bikes as bikesFor, buyBike } from './completes.js';
import { dupes, gain, lose } from './spares.js';
import { matchSays } from './gearmatch.js';
import { SIZED, sizesAt, sizeWord, sizeName, comesIn, sizedAs, wrongSize, misSized, reSized, settleSizes, wheelFor } from './sizes.js';
import { papers } from './provenance.js';
import { PEOPLE } from './people.js';
import { STORY, CHALLENGES, current, planAlleycat } from './story.js';
import { fixed, orderBook } from './repairs.js';
import { story, can as tooled, dealer, lean, tierOf, TIERS } from './loot.js';
import * as OB from './ownbars.js';
import { buildBike, bikeInSteps, disposeBike, poseBike } from './bikeMesh.js';
import { KIT, CLOTH, CLOTHES, clothName, inKit, NONE, SKIN, HAIR, HAIR_COLOR, BEARD, HEIGHT, hasCloth, wearing, clipless, setPost, riderScale, WASH_PRICE, LAYER, sameOutfit, outfitName, saveOutfit, wearOutfit, surprise } from './apparel.js';
import { createBenchHand } from './benchhand.js';
import { spotAt, apart, toward, SMALL } from './aroundbike.js';
import { createGlow } from './partglow.js';
import { pressedOf, pressing, PRESSED } from './pressed.js';
import { picture, want, drawSome, photoOf, pictureOf, useRenderer, alone } from './thumbs.js';
import { clothMaterial } from './riderMesh.js';
import { linkFor, cardFor } from './share.js';
import { rideStats, testLoop, LOOP, STOP_FROM, feelOf, tuneFor } from './tune.js';
import { lowestPost, layout, SPACERS_AT } from './geometry.js';
import { state, save, owns, conditions, keepToOwned, take } from './game.js';
import { TRICKS as RIDE_TRICKS } from './tricklist.js';
import { SMOKE_TRICKS } from './smoketricks.js';
import { roomOf } from './unlimited.js';
import { packed, placeName, summary, onYou } from './packing.js';
import { createPackView } from './packview.js';
import { outlook as forecast } from './outlook.js';
import { DARES, PAY, SIDE_PAY } from './dares.js';
import { courses, records, faultWords } from './runs.js';
import { untold, reveal } from './boxes.js';
import { madeIn, madeHere, seconds, tagged, orders, dyesOf, mark, markOf } from './making.js';
import { WORKSHOPS, STASHES, PLATES, PLATE_SET, GRAILS, LITTER, LITTER_EVERY, LITTER_SET, rarity, RARITY, SIGHTS, LIFTS, GLIDERS } from './world.js';
import { summary as daySummary, trophies, trophyList, DAILY, STEPS as DAY_STEPS, ACTS, CLIFFORD } from './awards.js';
import { DISCS, SLINGS, RIFLES, SHOTGUNS, locker, inUse, rifleNote, shotgunNote, sellsGear, slingIcon, slingNote, DISC_GROUPS, ARM_GROUPS, grouped, bySpeed } from './gear.js';
import { DROPS, EVERY } from './drops.js';
import { RODS, LURES, FISH, EVERYWHERE as FISH_IDS, SOME_IDS, sellsTackle, freshFishing, sayLen, fits as rodTakes } from './fishing.js';
import { ORU, hasOru } from './boats.js';
import { CAMERAS, camerasOf, BINOCULARS, glassesOf } from './gear.js';
import { VIDEO, videosOf, videoOf } from './filming.js';
import { yours } from './yours.js';
import { EDIBLE, GUIDE, GUIDE_KEYS, GUIDE_STEP, GUIDE_PAY, entry, known } from './forage.js';
import { KIT as FIELD_KIT, hasKit, giveKit, sketch, noteLine } from './fieldkit.js';
import { SPECIES as BIRD, IDS as BIRD_IDS, LIST_SET, listCount, LOCAL_IDS, LOCAL_SET, LOCAL_PAY, localCount, MORE_IDS, MORE_SET, MORE_PAY, moreCount } from './birds.js';
import { MONTHS as MONTH_NAMES } from './seasons.js';
import { TOOLS, JOBS, tally, buyTool } from './trailwork.js';
import { COURSES, TABLES, scoresOf } from './venues.js';
import { BACKROOMS, LOCALS } from './localbook.js';
import { REGULARS } from './routinebook.js';
import { LIKES } from './likes.js';
import { LEGENDS, HERE as LEGENDS_HERE, stage as legendStage, hungOnes } from './legends.js';
import { legendRoom } from './legendMesh.js';
import { COURSES as PAINT_COURSES, recKey } from './paintball.js';
import { roastOf, addBeans, ROAST_POTS, ISLAND_PRICE } from './roasts.js';
import { SHELTERS, SLEEPING, bagId, ownsBag, takeBag, CHAIRS, CAMPSITES, camp } from './camp.js';
import { jobs, roomFor, aboard, broughtIn, nameOf, nameIt } from './freight.js';
import { WIDE_SHOPS, shelf, bins, shy, known as seenBy, visit as dropIn, backRoom, backOf, groupsets, dealt, rack, RACKS, lightRack, brakeRack, forkRack, KINDS, BENTS, bentOf, freeBin, restock, tradeIn, LUBE_PRICE, LUBE_LASTS, COFFEE_PRICE, COFFEE_LASTS, MAP_PRICE, PAINT_PRICE, DECAL_PRICE, BUILD_PRICE, TRUE_PRICE, COLDSET_PRICE, BRAZE_PRICE, POSTS_PRICE, DIMPLE_PRICE, STOVE_PRICE, BEANS_PRICE, BEANS_POTS,
  BEER_PRICE, BEERS_IN, SMOKES_PRICE, SMOKES_IN, BUZZ_LASTS, STEADY_LASTS, LUNGS_PER } from './economy.js';
import { keeps } from './shopkinds.js';
import { spools, recable, clipIns, fridge, hello } from './shopkeep.js';
import { ROLL_PRICE, TUBE_PRICE, PATCH_PRICE, PATCHES_IN, LINK_PRICE, LINKS_IN, SPOKE_PRICE, SPOKES_IN, PLUG_PRICE, PLUGS_IN, TUBELESS_PRICE, SPLIT_PRICE, SEALANT_PRICE, VALVES_PRICE, TOPUP_PRICE, SEALANT_LASTS,
  TROUBLE, troubleName, shopFix, mended, kitOf, tubeless, tubelessKind, setupMissing, setUp, topUp, sellsValves } from './breakdowns.js';
import * as US from './units.js';
import { gradeWord } from './brands.js';
import { doing, comesWith, works, mark as clickMark } from './goeson.js';
const FRAMER = WORKSHOPS.find(w => w.kind === 'frames');   // the framebuilder, for pointing riders to it

const RIGS_KEY = 'altbike.rigs';
// Which way each slot's part flies, in metres from where it belongs.
// The order here is the order parts arrive in when a build is played back.
const FLY = { frame: [0, 1.8, 0], tyres: [-1.3, 0.5, 0], rims: [-1.4, 0.3, 0], spokes: [-1.3, 0.15, 0], hubs: [-1.2, 0, 0], cassette: [-1.3, 0, -0.2], cranks: [-1.1, 0.2, 0], chain: [-1, -0.3, 0],
  frontMech: [-0.9, 0.5, 0], rearMech: [-1.2, -0.2, -0.3], bars: [0, 0.9, 0.4], stem: [0, 1.1, 0.5], adapter: [0, 1.15, 0.4], grips: [0, 0.6, 0.7], levers: [0, 0.8, 0.6], shifters: [0, 1, 0.5], frontShifter: [0.3, 1, 0.5],
  saddle: [0, 0.9, -0.3], brakes: [0, 0.8, 0], brakeHousing: [0, 1.1, 0.2], shiftHousing: [-0.6, 1, 0], pedals: [-1, 0.3, 0.5], cargo: [0, 0.5, 1], rack: [0, 0.6, -1], seatbag: [0, 0.8, -0.8], framebag: [0.8, 0.4, 0], stembag: [0, 0.9, 0.6],
  rotors: [0, 0.6, -0.4], headset: [0, 1.2, 0.3], ringBolts: [-1.1, 0.4, 0.2], crankCaps: [-1.2, 0.1, 0.3], light: [0, 1, 0.8], post: [0, 1, -0.2], fenders: [0, 0.8, -0.8], bottle: [0.9, 0.4, 0], pump: [0.9, 0.5, 0], trailer: [0.9, 0.5, -1.1], fork: [0, -0.2, 1] };
const ease = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

// changed() is called when something other than the build changes how the bike rides (the wheels trued,
// free build); sound is the game's sound maker.
// onJob(job) is called when a delivery is taken, so the game can point the way.
// meetups: { race(), board() }: an alleycat against other riders, and what's on at the weekend (meetups.js).
// onAlleycat(race) is called when an alleycat is started from the co-op's Shop tab.
export function createWorkshop(renderer, { getBuild, setBuild: putBuild, told = () => {}, changed, reload = () => {}, sound, onJob, onAlleycat, meetups = null, friends = null, hand = null, gear: outside = () => [], tools = () => null, lesson = () => null }) {   // hand: a sip or a drag while you build (main.js): { frame(dt, pad, at), press(), word(), look(), done() }
  useRenderer(renderer);   // the tiles' pictures are drawn by the game's renderer (thumbs.js)
  // Undo (Finn, 2026-12-20: "an option to like undo ... undo step"): each change to the bike, the garage, the wheel rack
  // keeps how things were just before, while the parts screen is open. Undo puts the bike, the garage,
  // the wheelsets back, and where each part was. Buying, selling or
  // finding a part can't be undone, so steps from before one are dropped. Fit sliders dragged count as one step.
  const MOVED = ['build', 'off', 'aside', 'garage', 'wheelsets', 'dupes', 'true', 'tubeless'];
  const undos = [];
  let plans = { key: '', of: {} };   // what building up each pile frame would take (garage.js buildPlan), until the parts change
  let lastStep = { what: '', at: 0 };
  const partsNow = () => {                     // every part you have, wherever it is: slot|id -> condition
    const out = new Map(), add = (s, id, c) => out.set(`${s}|${id}`, c);
    for (const s in state.owned) for (const id in state.owned[s]) { add(s, id, state.owned[s][id]); out.set(`yours|${s}|${id}`, 1); }   // a second one bought counts, with the first on a kept bike
    for (const b of state.garage ?? []) for (const [s, id, c] of b.parts) add(s, id, c);
    for (const w of state.wheelsets ?? []) for (const [s, id, c] of w.parts) add(s, id, c);
    out.set('duplicates|' + (state.dupes ?? []).map(([s, id]) => `${s}|${id}`).sort(), 1);   // a duplicate sold or found is a part gone or come
    return out;
  };
  const sameParts = (a, b) => a.size === b.size && [...a.keys()].every(k => b.has(k));
  function remember(what) {
    const now = performance.now();
    if (what === lastStep.what && what.startsWith('fit') && now - lastStep.at < 800) { lastStep.at = now; return; }
    lastStep = { what, at: now };
    undos.push({ what, ...JSON.parse(JSON.stringify(Object.fromEntries(MOVED.map(k => [k, state[k] ?? null])))),
      owned: JSON.parse(JSON.stringify(state.owned)), parts: partsNow() });
    if (undos.length > 40) undos.shift();
    undoButton();
  }
  const undoButton = () => { const b = el.bar.querySelector('[data-do="undo"]'); b?.classList.toggle('off', !undos.length); };
  const step = (what, fn) => { remember(what); const r = fn(); if (r === false || (typeof r === 'string' && r)) { undos.pop(); undoButton(); } else if (undos.length) undos.at(-1).after = partsNow(); return r; };
  const setBuild = next => { if (!same(next, getBuild())) remember('build'); putBuild(next); };
  function undo() {
    if (guest) return;
    dropFind();
    const step = undos.pop();
    if (!step) return say('Undo', 'Nothing to undo');
    const now = partsNow();
    const left = step.after ?? step.parts;     // the parts as that change left them: it may itself have made a duplicate, or used one up
    if (!sameParts(left, now)) { undos.length = 0; return say('Undo', 'Not past buying, selling or finding a part'); }
    for (const k of MOVED) { if (step[k] === null) delete state[k]; else state[k] = step[k]; }
    for (const s in step.owned) {             // the same object for both housings (game.js): fill it, don't replace it
      for (const id in state.owned[s]) delete state.owned[s][id];
      Object.assign(state.owned[s], step.owned[s]);
    }
    const wear = (s, id) => { const k = `${s}|${id}`; return now.get(k) === left.get(k) ? undefined : now.get(k); };   // a part worn or mended since keeps the wear it has now
    for (const s in state.owned) for (const id in state.owned[s]) state.owned[s][id] = wear(s, id) ?? state.owned[s][id];
    for (const b of [...(state.garage ?? []), ...(state.wheelsets ?? [])]) for (const q of b.parts) q[2] = wear(q[0], q[1]) ?? q[2];
    peek = null;
    if (fly) { flyAway(movers(fly.name), fly.name, 0); fly = null; }
    putBuild(state.build);
    changed();
    rebuild();
    save();
    refresh();
    say('Undone', step.what.startsWith('fit') ? 'The fit as it was' : step.what === 'build' ? 'The bike as it was' : step.what);
  }
  const DIM = 0.34;   // of the backdrop. By eye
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
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb9bdb6, 2.2);
  scene.add(hemi);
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
  // Away from home the place is dimmed and the bike lit in front of it: a warm lamp from above and a cool one behind, for an edge on black parts.
  const edge = new THREE.DirectionalLight(0xbfd6ff, 1.6);
  edge.position.set(2.5, 2.2, -3);
  scene.add(edge);
  scene.backgroundIntensity = DIM;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
  // At home (Finn, 2026-12-20: "instead of the menu view, it should be on your stand and you can look around it and it's like
  // illuminated"): the inside of your garage, the bike up in the repair stand under a work lamp, the rest of the room dim.
  // Looks only.
  let stand = null, home = false;                          // stand: the repair stand, at home and for the bike in it at a shop
  // The view goes round a point on the bike (Finn, 2026-12-21: "zoom in ... look around at the bike more, look at certain
  // things a little closer"). yaw is round it, tip up over it (radians), zoom how far out (1 is the whole bike), off where the
  // point is from the bike's middle. `view` is what is asked for, `now` what is drawn, gliding after it. `look` is looking
  // closer: the list and the numbers put away, and the controller's sticks and triggers all on the view.
  const TIP = 0.168, MID = new THREE.Vector3(0, 0.52, 0.05), NEAREST = 0.32, TAN = Math.tan(Math.PI / 12);   // TAN: half the 30 degree view
  const view = { yaw: 0.55, tip: TIP, zoom: 1, off: new THREE.Vector3() }, now = { yaw: 0.55, tip: TIP, zoom: 1, off: new THREE.Vector3(), panel: 0 };
  let look = false, stop = -1, wide = 1, onRider = false;   // stop: the part stepped to with L1 and R1; wide: the zoom this visit opened at
  const across = new THREE.Vector3(), upward = new THREE.Vector3(), ray = new THREE.Raycaster(), aim = new THREE.Vector3();
  const room = new THREE.Group(), homeBg = new THREE.Color(0x15120f);
  room.visible = false;
  scene.add(room);
  {
    const box = (w, h, d, c, x, y, z, glow) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glow ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.receiveShadow = !glow; room.add(m); return m; };
    box(11, 0.02, 11, 0x6d6862, 0, -0.01, 0);                              // concrete floor
    box(2.6, 0.012, 1.6, 0x7a3434, 0.2, 0.004, 0.1);                         // a rubber mat under the stand
    box(11, 3.4, 0.1, 0x8a7458, 0, 1.7, -5.5); box(11, 3.4, 0.1, 0x8a7458, 0, 1.7, 5.5);   // plank walls
    box(0.1, 3.4, 11, 0x7f6b51, -5.5, 1.7, 0); box(0.1, 3.4, 11, 0x7f6b51, 5.5, 1.7, 0);
    box(11, 0.08, 11, 0x3a3029, 0, 3.4, 0);                                  // ceiling, and its joists
    for (let k = -4; k <= 4; k += 2) box(0.12, 0.2, 11, 0x5a4632, k, 3.28, 0);
    // The workbench along the back wall, the pegboard over it, its tools, a vise, a toolbox, a boombox.
    box(3.2, 0.07, 0.75, 0x9b7448, 0, 0.92, -5.05);
    for (const x of [-1.5, 1.5]) for (const z of [-5.35, -4.75]) box(0.08, 0.92, 0.08, 0x6b4f33, x, 0.46, z);
    box(3, 0.04, 0.65, 0x8a6a40, 0, 0.28, -5.05);
    box(3, 1.1, 0.03, 0xb58d5a, 0, 1.75, -5.43);
    for (let k = 0; k < 11; k++) box(0.04, 0.16 + (k % 3) * 0.08, 0.03, [0xd23b2a, 0x9ca3af, 0x2f5d8a, 0xe8b53a][k % 4], -1.25 + k * 0.25, 1.75, -5.38);
    box(0.2, 0.14, 0.18, 0x2f5d8a, 1.3, 1.02, -4.85); box(0.45, 0.16, 0.25, 0xd23b2a, -1.1, 1.03, -5.0); box(0.5, 0.22, 0.15, 0x26262b, 0.3, 1.06, -5.2);
    // Shelves of tyres and boxes on the left wall, wheels hung on the right, a fridge in the corner, a window.
    for (const y of [0.5, 1.2, 1.9]) box(0.5, 0.04, 2.4, 0x6b4f33, -5.2, y, -1.5);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 16), new THREE.MeshLambertMaterial({ color: 0x1c1c1e })); t.position.set(-5.2, 1.55, -2.5 + k * 0.45); t.rotation.y = Math.PI / 2; room.add(t); }
    for (let k = 0; k < 4; k++) box(0.4, 0.3, 0.4, [0xc8a46a, 0xb08a52, 0xd23b2a, 0xc8a46a][k], -5.2, 0.68, -2.4 + k * 0.6);
    for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 24), new THREE.MeshLambertMaterial({ color: 0x9ca3af })); w.position.set(5.35, 2.2, -1.2 + k * 0.9); w.rotation.y = Math.PI / 2; room.add(w); }
    box(0.7, 1.6, 0.7, 0xe8e2d0, 4.9, 0.8, -4.9);
    box(0.06, 1, 1.6, 0x9fc4e0, 5.46, 1.8, 2.2, true);                       // the window: the day outside
    box(1.6, 0.08, 0.6, 0x2f6fa8, -2.5, 0.38, 4.6); box(1.6, 0.5, 0.15, 0x2f6fa8, -2.5, 0.65, 4.85);   // a beat-up couch, for after
    for (const [x, z] of [[-4.6, 4.6], [4.4, 4.4]]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.35, 10), new THREE.MeshLambertMaterial({ color: 0xa8553a })); pot.position.set(x, 0.17, z); room.add(pot); box(0.4, 0.4, 0.4, 0x4f8a3c, x, 0.5, z).rotation.set(0.5, 0.6, 0.2); }
    // The work lamp: a shade on a cord over the stand, its bulb, and the light itself, which casts the bike's shadow.
    const cord = box(0.015, 0.9, 0.015, 0x1c1c1e, 0.6, 2.95, 0.9);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 14, 1, true), new THREE.MeshLambertMaterial({ color: 0x2f6b4a, side: THREE.DoubleSide }));
    shade.position.set(0.6, 2.4, 0.9); room.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1d0 }));
    bulb.position.set(0.6, 2.32, 0.9); room.add(bulb);
    const spot = new THREE.SpotLight(0xffe2b8, 60, 9, 0.7, 0.55, 1.6);
    spot.position.set(0.6, 2.3, 0.9);
    spot.target.position.set(0, 0.9, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    Object.assign(spot.shadow.camera, { near: 0.5, far: 6 });
    room.add(spot, spot.target);
    for (const x of [-3.2, 3.2]) box(1.4, 0.05, 0.12, 0xf4f6f0, x, 3.3, 0, true);   // two shop tubes on the joists, dimmer: the room's own light
    const fill = new THREE.PointLight(0xdfe6ee, 14, 12, 1.2);
    fill.position.set(0, 3, 0);
    room.add(fill);
    scene.add(stand = buildStand());
    stand.scale.z = -1;                         // its post on the far side from the drive side, where the work is
    room.traverse(o => { if (o.isMesh && o !== stand) { o.updateMatrix(); o.matrixAutoUpdate = false; } });
  }
  // The dresser and the clothes rail past the fridge: the shirts and coats that came home last, hung up (Finn, 2026-12-22).
  const rail = new THREE.Group();
  let hungUp = '';
  rail.rotation.y = -Math.PI / 2;                        // along the right-hand wall, under the hung wheels
  room.add(rail);
  function railUp() {
    const list = (state.closet ?? []).map(id => CLOTH[id]).filter(c => c && (c.slot === 'top' || c.slot === 'over') && c.id !== state.kit?.top && c.id !== state.kit?.over).slice(-9), key = list.map(c => c.id).join();
    if (key === hungUp && rail.children.length) return;
    hungUp = key;
    for (const o of [...rail.children]) { rail.remove(o); o.traverse(q => q.geometry?.dispose()); }
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); rail.add(m); return m; };
    box(1.3, 0.95, 0.55, 0x8a5a34, -1.2, 0.49, -5.12);
    for (let r = 0; r < 3; r++) for (const s of [-1, 1]) { box(0.58, 0.25, 0.02, 0xa06c40, -1.2 + s * 0.31, 0.2 + r * 0.29, -4.84); box(0.09, 0.025, 0.03, 0xd8b56a, -1.2 + s * 0.31, 0.2 + r * 0.29, -4.82); }
    box(0.8, 0.8, 0.03, 0x6b4f33, -1.2, 1.4, -5.4); box(0.7, 0.7, 0.02, 0xa9c0cc, -1.2, 1.4, -5.38);   // a mirror
    for (const x of [-4.2, -2.1]) { box(0.04, 1.75, 0.04, 0x3a3f44, x, 0.88, -5.1); box(0.04, 0.04, 0.5, 0x3a3f44, x, 0.02, -5.1); }
    box(2.14, 0.035, 0.035, 0x3a3f44, -3.15, 1.75, -5.1);
    list.forEach((c, k) => {                             // each on its hanger, turned enough to see the front of it
      const on = new THREE.Group(), m = clothMaterial(c), trim = clothMaterial(c, true), part = (geo, mat, x, y, z = 0, turn = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.z = turn; on.add(o); return o; };
      const long = c.kind === 'robe' || c.kind === 'cape' ? 0.8 : 0.56, arm = Math.min(1, c.sleeve ?? 0.3) * 0.5 + 0.05;
      part(new THREE.TorusGeometry(0.025, 0.004, 5, 10, Math.PI * 1.4), new THREE.MeshLambertMaterial({ color: 0x9ca3af }), 0, 0.01, 0, -0.6);
      part(new THREE.CylinderGeometry(0.1, 0.2, 0.09, 4, 1).rotateY(Math.PI / 4), m, 0, -0.07).scale.z = 0.35;
      part(new THREE.BoxGeometry(0.29, long, 0.09), m, 0, -0.11 - long / 2);
      part(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 10), trim, 0, -0.025);
      if (arm > 0.06) for (const s of [-1, 1]) part(new THREE.CylinderGeometry(0.045, 0.04, arm, 8), m, s * (0.15 + arm * 0.12), -0.1 - arm / 2, 0, s * 0.24);
      on.position.set(-4 + k * 0.215, 1.73, -5.1);
      on.rotation.y = 0.95;
      rail.add(on);
    });
  }
  const legendsUp = legendRoom(room, state);   // the photographs of legends you've hung (legends.js)
  function setHome(on) {
    home = on;
    if (on) { legendsUp(); railUp(); }
    ui.classList.toggle('home', on);
    room.visible = on;
    floor.visible = !on;
    scene.background = on ? homeBg : behind ?? studio;
    scene.backgroundIntensity = on ? 1 : DIM;
    edge.visible = !on;
    hemi.intensity = on ? 1.1 : 1.5;
    hemi.color.set(on ? 0xffe9cc : 0xffffff);
    hemi.groundColor.set(on ? 0x3a3029 : 0xb9bdb6);
    lamp.intensity = on ? 0.35 : 2.6;
    lamp.color.set(on ? 0xffffff : 0xfff0d8);
    lamp.castShadow = !on;
  }
  const studio = scene.background;
  let behind = null;   // where you paused, blurred (main.js pausedStill()): the backdrop instead of the studio's
  function setStill(canvas) {
    behind?.dispose();
    behind = canvas ? new THREE.CanvasTexture(canvas) : null;
    if (behind) behind.colorSpace = THREE.SRGBColorSpace;
    ui.classList.toggle('still', !!behind);
  }

  const ui = document.getElementById('workshop');
  ui.innerHTML = `
    <header><h1></h1><p></p></header>
    <div class="tabs"><span></span><nav></nav><span></span></div>
    <aside>
      <div class="status"><b></b><span class="purse"></span><span class="opts"><label title="Only the parts you have"><input type="checkbox" data-mine>Owned only</label><label hidden title="Every part, as new, to try"><input type="checkbox" data-free>Free build</label></span></div>
      <div class="rigs">
        <select aria-label="My rigs"></select>
        <div><input placeholder="Name this rig" maxlength="30"><button data-do="save">Save</button><button data-do="delete">Delete</button><button data-do="share" title="A link and a picture card of this build, for friends">Share</button></div>
      </div>
      <div class="sections"><span></span><div class="subs"></div><span></span></div>
      <ul></ul>
    </aside>
    <div class="card"></div>
    <div class="around"><div></div><span class="string"></span><span class="eye"></span><button data-do="open"></button></div>
    <div class="chip"><span></span><strong></strong></div>
    <dl></dl>
    <div class="guide" hidden></div>
    <footer class="legend"></footer>
    <div class="shutter" hidden><div><b></b><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="45"/><path d="M5.0 0.0L38.5 14.1M4.6 1.9L30.2 27.7M3.5 3.5L17.3 37.2M1.9 4.6L1.8 41.0M0.0 5.0L-14.1 38.5M-1.9 4.6L-27.7 30.2M-3.5 3.5L-37.2 17.3M-4.6 1.9L-41.0 1.8M-5.0 0.0L-38.5 -14.1M-4.6 -1.9L-30.2 -27.7M-3.5 -3.5L-17.3 -37.2M-1.9 -4.6L-1.8 -41.0M-0.0 -5.0L14.1 -38.5M1.9 -4.6L27.7 -30.2M3.5 -3.5L37.2 -17.3M4.6 -1.9L41.0 -1.8"/><circle r="5"/></svg></div></div>`;
  const $ = q => ui.querySelector(q);
  const el = { card: $('.card'), bar: $('.legend'), guide: $('.guide'), shutter: $('.shutter'), subs: $('.subs'), title: $('h1'), sub: $('header p'), rigs: $('select'), name: $('.rigs input'), slots: $('nav'), parts: $('ul'),
    chip: $('.chip'), stats: $('dl'), where: $('.status b'), purse: $('.purse'), free: $('[data-free]'), mine: $('[data-mine]') };

  // The tree (Finn, 2026-12-22: "a few trees of the inventory that are super deep and a few that are really shallow ... more balance and just
  // intuitivity of navigating"). The Bike tab is an area of the bike, then a place on it, then what you have for that place: each area
  // (the strip; AREAS) is a board with a tile a place, showing what is on, and a place (open) lists its parts alone. AREAS go as the
  // shop's aisles do. The long tabs in PAGED show one page at a time, by the same strip: a heading, or the few that share one (SHARED).
  const EXTRA = { frame: ['paint'], gears: ['shiftHousing'], brakes: ['brakeHousing'] };
  const AREAS = [['round', 'Around the bike', []], ['now', 'This bike', []], ['fit', 'Bike fit', []], ...AISLES.map(([id, name, of]) => [id, name, [...of.filter(q => q !== 'drivetrain'), ...(EXTRA[id] ?? [])]]), ['rigs', 'Saved builds', []]];
  // Bike fit is next to This bike and not under Frames (Finn, 2026-12-23: "bike fit should be easier to find in the menu").
  const PAGED = ['garage', 'kit', 'book'];
  // The Book's records (Finn, 2027-01-01, yes to "one Book, opened from pause"): no tab here any more. They are this screen with no bike tabs over it, opened from the Book on the pause menu (settings.js) and closed back to it.
  // Which headings share a page (Finn, 2027-01-01: "the whole thing could just be simpler"): the strip had 22 names on the Book, 15 on Rider and 8 in the garage. A heading named in none of these has a page to itself.
  const TOLD = SECOND || HURRY;      // a told story, Story mode or No Hurry: Explore's own story is not in its Book (its missions are on the pause menu)
  const SHARED = {
    garage: { Bikes: ['Your garage', 'Your builds', 'Test loop'], Duplicates: ['Duplicates'] },
    kit: { Outfits: ['Outfits', 'Newest'], You: ['The rider'], Head: ['Head', 'Eyes', 'Mouth'], Tops: ['Top', 'Over the top'], 'Legs and feet': ['Bottoms', 'Socks', 'Shoes for flat pedals', 'Shoes for clipless pedals'], 'Hands and bag': ['Hands', 'Wrist', 'Carried'] },
    book: { Today: ['Today', 'Ride journal'], Trophies: ['Trophies'], [TOLD ? 'Challenges' : 'Story']: ['Story', 'Challenges', 'People who want bikes'], Legends: ['Legends', 'Riders you know'], Bikes: ['Build book', 'Frame papers', 'Finds'], Riding: ['Trail times', 'Trail work', 'Tricks'],
      Games: ['Off the bike', 'Smoke tricks'], Birds: ['Birds', 'Birds of one island', 'Farther birds'], Plants: ['Field guide', 'Pressed'] },
  };
  const pageOf = (tab, name) => Object.entries(SHARED[tab] ?? {}).find(([, all]) => all.includes(name))?.[0] ?? name;
  let toAir = false;      // the cursor goes to the tire pressure, as the fit opens in that lesson
  let area = 'now', place = '', back = null;   // place: the one opened, or '' on the area's board; back: { area, focus } to go back to from it
  let leaves = [];                        // a paged tab's headings
  const pages = {};                       // the heading each paged tab is on
  // A page opened from a tile, in place of the list: what a frame needs ({ frame }), what can be done with a kept bike ({ bike }: its place in
  // the garage, -1 for the one here), or the test loop against one ({ loop }). Each has the row to go back to (focus) and the page it was opened from (from).
  let needing = null;
  function openPage(page) { needing = { ...page, focus, from: needing }; focus = 0; sub = -1; peek = null; rebuild(); refresh(); el.parts.scrollTop = 0; }
  const keptHere = () => needing?.bike >= 0 ? state.garage?.[needing.bike] : null;   // the kept bike whose page is open: it is the one on screen
  let listing = false;                    // the Pack tab: the list of all you carry, in place of the bags on the bike (packview.js)
  const packing = () => open && slot === 'carried' && !listing && !needing && !guest && !look && !play;
  const offBike = () => !guest && !needing && ['carried', 'book'].includes(slot);      // pages that are not about the bike: no ride numbers, and no buttons for it
  const placesIn = id => AREAS.find(([q]) => q === id)[2], areaOf = of => AREAS.find(([, , all]) => all.includes(of))?.[0];
  const placeLabel = of => of === 'bars' ? 'Handlebar' : SLOTS[of];
  // Somebody else's bike (Finn, 2026-12-23: "should totally be an option to check out other peoples builds too"): this screen with their
  // bike on it and its parts listed, to look at and no more: nothing in here changes them, you or your bike.
  // { build, whose, at, fresh }: at is the part being looked at up close, fresh the frames before a controller is listened to. Opened by api.checkOut, gone when the screen closes.
  let guest = null;
  const spot = () => [needing?.frame, needing?.bike, needing?.loop, slot, slot === 'bike' ? `${area}/${place}` : pages[slot]].join('|');
  // The Bike tab opens on the bike itself, up close ("Around the bike"); half built in the stand, on the list of what is still to fit.
  const front = () => standing() ? 'now' : 'round';
  // To a tab, or on the Bike tab to an area's board or a place.
  // The way through this screen to what somebody is teaching you: one line at the top, and what to press next lit up (Finn, 2026-12-29:
  // "I want more guidance on how to get to the fit menu"; 2026-12-30: "It just didn't really walk me through the process at all"). It is worked out
  // from where you are, so a wrong turn is put right. a: skills.js benchNow, or story.js sideBench.
  const LESSON = { air: 'Tire pressure', oil: 'Oil a chain', true: 'True a wheel', apart: 'Take a bike apart', bare: 'From a bare frame' };
  function showGuide() {
    ui.querySelectorAll('.next').forEach(b => b.classList.remove('next'));
    const a = !guest && !look && !play && lesson(), pad = by === 'pad', touch = by === 'touch', key = q => `<kbd>${pad ? q : KEY[q] ?? q}</kbd>`;
    el.guide.hidden = !a;
    if (!a) return;
    const go = (q, what) => touch ? `Tap <b>${what}</b>` : `${key(q)} to <b>${what}</b>`, row = q => el.parts.querySelector(q)?.closest('li'), hit = what => touch ? `Tap <b>${what}</b>` : `${key('↑ ↓')} to it, then ${key('✕')} <b>${what}</b>`;
    const back = () => [touch ? 'Tap <b>Back</b>' : `${key('◯')} back`, el.subs.querySelector('[data-do=up]')];
    const tab = (id, name) => slot !== id && !needing ? [go('L1 R1', name), el.slots.querySelector(`[data-slot=${id}]`)] : null;                       // the way to a tab,
    const board = (id, name) => needing ? back() : rounding() ? [go('△', touch ? 'List' : 'the list'), el.bar.querySelector('[data-do=list]')] : tab('bike', 'Bike') ?? (place ? back() : area !== id ? [go('L2 R2', name), el.subs.querySelector(`[data-area=${id}]`)] : null);      // to a board of the Bike tab,
    const page = (id, name, head, of = pageOf(id, head)) => needing ? back() : tab(id, name) ?? (pages[id] !== of ? [go('L2 R2', of), el.subs.querySelector(`[data-page="${of}"]`)] : null);      // and to a page of another
    const fitOn = () => slot === 'bike' && place && !needing && S.offOf(state).includes(place) ? [`${touch ? 'Tap the one you want' : `${key('✕')} on the one you want`}: <b>${a.out} to go</b>`] : board('now', 'This bike') ?? [`Now put them on: <b>${a.out} to go</b>. ${hit('Fit')}`, row('[data-fitgap]') ?? row('[data-gap]')];
    const step = a.done ? [`That’ll do. ${touch ? 'Close this' : `${key('◯')} out`}${a.id === 'air' ? ', and ride on it' : ''}`, el.bar.querySelector('.go')]
      : a.id === 'air' ? (needing || packing() || slot === 'book' ? board('fit', 'Bike fit') : slot !== 'bike' || area !== 'fit' || place ? [go('□', 'Bike fit'), el.bar.querySelector('[data-do=fit]')] : null) ?? [`${touch ? 'Slide it' : key('← →')} softer or firmer: <b>${a.clicks} of 3 clicks</b>`, row('[data-fit=psi]')]
      : a.id === 'oil' ? (needing ? back() : tab('carried', 'Pack')) ?? (packing() ? [go('□', touch ? 'List' : 'the list'), el.bar.querySelector('[data-do=packlist]')] : null) ?? [hit('Use'), row('[data-supply=uselube]')]
      : a.id === 'true' ? shop >= 0 ? (needing ? back() : tab('shop', 'Shop')) ?? (aisle !== 'counter' ? [go('L2 R2', 'Counter'), el.subs.querySelector('[data-aisle=counter]')] : [hit('True'), row('[data-service=true]')])
        : home && tooled(state, 'wheels') ? page('garage', 'Garage', 'Workbench') ?? [hit('True'), row('[data-home=true]')] : ['Any workshop can do it']
      : a.id === 'apart' ? a.n >= 3 ? fitOn() : !home ? ['Parts come off at home'] : slot === 'bike' && place && !needing ? [`Fit another one here, or ${back()[0]} to take one off: <b>${a.n} of 3</b>`, back()[1]] : board('now', 'This bike') ?? [`${hit('Take off')}: <b>${a.n} of 3</b>`, el.parts.querySelector('li.focus [data-off]') ?? el.parts.querySelector('[data-off]')]
      : a.building ? fitOn() : !home ? ['A bike is built up at home']
      : a.begun ? page('garage', 'Garage', 'Your builds') ?? ['Carry on with the one you started', row('[data-kept]')]
      : needing?.frame ? row('[data-garage^=bare]') ? [hit('Put it in'), row('[data-garage^=bare]')] : back()
      : page('garage', 'Garage', 'Frame pile') ?? [a.pile ? 'Pick a frame' : 'No spare frame yet: find one, or buy one at a workshop', row('[data-needs]')];
    step[1]?.classList.add('next');
    el.guide.innerHTML = `<small>${LESSON[a.id]}</small> <span>${step[0]}</span>`;
  }
  const untaken = () => { const a = lesson(); return a?.id === 'apart' && a.n < 3; };      // in that lesson ✕ on a part is Take off, not Change
  function visit(tab, to = front(), of = '', at = 0) {
    if (tab === 'tools') { api.close(); if (!open) tools()?.(); return; }      // Story mode's tool roll, a screen of its own (year/bag.js); not while the bike is in bits
    const page = needing;
    needing = null; dropFind();
    if (tab !== 'carried' || slot !== 'carried') listing = false;
    slot = tab; area = to; place = of; focus = at; sub = -1;
    if (rounding() && !at) focus = ROUND.indexOf('frame');      // the ring comes back to the frame, not to the first thing on the list
    if (to === 'fit' && tab === 'bike' && !of && !at && lesson()?.id === 'air') toAir = true;
    if (peek || page || sat !== seated()) { peek = null; rebuild(); }
    if (near) { near = false; wholeBike(); }
    ui.classList.toggle('round', rounding() || packing());   // before the list is scrolled: a hidden one can't be
    refresh();
    el.parts.scrollTop = 0;
    if (at) rows()[focus]?.scrollIntoView({ block: 'nearest' });
  }
  // What you have just found, on the bike (Finn, 2027-01-01, of a review that said "a find should open on the bike": "do it all. these all sound like good
  // changes"). The screen opens on the newest part that came since it was last open, tried on, its tag in place of that place's own. Cross keeps it, Circle
  // rides on without it, and going to another part puts it down. New parts wear a ribbon until you have rested on them (fresh: game.js take).
  // news: { of, part, stop (why it won't go on), shut (why not here) } or null.
  let news = null;
  const placed = (of, part) => (of === 'cargo' && placeOf(part)) || (of === 'brakeHousing' && part.kind === 'shift' && 'shiftHousing') || of;   // a rack or bag is shown in its own place on the bike, shift housing on the gears
  const freshOf = (of, id) => !state.free && state.got.find(g => g.fresh && g.id === id && g.slot === (TWIN[of] ?? of));
  const freshIn = of => state.free ? [] : state.got.filter(g => g.fresh && g.slot === (TWIN[of] ?? of) && g.id in state.owned[g.slot]).map(g => partAt(g.slot, g.id)).filter(q => q && placed(TWIN[of] ?? of, q) === of);
  function stopsIt(of, q, b = getBuild()) {
    const no = why(of, q, b) || (SIZED.includes(of) ? wrongSize(state, of, q.id, resolve(b).frame.wheel) : of === 'frame' && state.sized && misSized(state, swapFrame(b, q.id))?.join(': '));
    if (no) return no;
    const need = (of === 'frame' ? null : doing(b, of, q.id, owns)?.need) ?? needs(b, of, q.id, owns);
    return need.length ? `needs ${need.map(s => SLOTS[s].toLowerCase()).join(' and ')} you haven't found` : '';
  }
  function showFind() {
    const all = state.got.filter(g => g.fresh === 2), g = all.filter(q => q.id in state.owned[q.slot] && partAt(q.slot, q.id)).at(-1);
    for (const q of all) q.fresh = 1;
    if (!g || state.free || !rounding() || lesson()) return;
    const part = partAt(g.slot, g.id), of = placed(g.slot, part);
    if (!ROUND.includes(of) || getBuild()[of] === g.id) return;
    const stop = stopsIt(of, part);
    news = { of, part, stop, shut: !stop && WHEEL.includes(of) && shop < 0 && !ownWheels() ? 'A workshop builds it into your wheels' : '', fly: true };
    if (!stop) peek = { key: 'find', slot: of, id: g.id };
    focus = ROUND.indexOf(of);
  }
  function dropFind() {
    if (!news) return;
    const f = news; news = null;
    if (freshOf(f.of, f.part.id)) delete freshOf(f.of, f.part.id).fresh;
    unpeek();
  }
  function keepFind() {
    const { of, part, stop, shut } = news;
    if (stop || shut || WHEEL.includes(of)) {      // to its own list, on the part: what stops it, or the wheel builder's price, is there
      news = null;
      openPlace(of, part.id);
      rested = true;
      return preview();
    }
    news = null;
    peek.rest = true;
    change(of, build => of === 'frame' ? swapFrame(build, part.id) : withPart(build, of, part.id, owns));
    sound.fitted?.(of, of === 'grips' && /tape/i.test(part.name ?? ''));
  }
  // What a build does better and worse than the bike as it is, in words: the two biggest of each. The numbers they come from are showStats's.
  const GAIN = { Road: n => `${n} mph ~faster|slower~ on the road`, Dirt: n => `${n} mph ~faster|slower~ on dirt`, Mud: n => `${n} mph ~faster|slower~ in mud`, 'Loose sand': n => `${n} mph ~faster|slower~ in sand`, 'Deep snow': n => `${n} mph ~faster|slower~ in snow`,
    'Dirt grip': () => 'Grips dirt ~better|less~', 'Steepest climb': () => 'Climbs ~steeper|less steeply~', Stop: () => 'Stops ~shorter|longer~', Comfort: () => '~More|Less~ comfortable', Shift: () => 'Shifts ~quicker|slower~', Gears: () => '~More|Fewer~ gears', Carries: () => 'Carries ~more|less~' };
  function gains(build, is = getBuild()) {
    const was = numbers(is), out = [[], []];
    numbers(build).forEach(([k, n, , full, dp = 0], i) => {
      const by = +n.toFixed(dp) - +was[i][1].toFixed(dp), say = GAIN[k.replace(/ from .*/, '')];
      if (!by || !say) return;
      const good = by > 0 !== full < 0;
      out[good ? 0 : 1].push([Math.abs(by) / (Math.abs(full) || n || 1), say(Math.abs(by).toFixed(dp)).replace(/~(.*?)\|(.*?)~/, good ? '$1' : '$2')]);
    });
    return out.map(l => l.sort((a, b) => b[0] - a[0]).slice(0, 2).map(q => q[1]));
  }
  // From the bike to the list of everything on it, on the part the cursor was on.
  function toList() {
    const of = rounding() && spots?.[lit]?.of;
    visit('bike', 'now');
    const at = of ? rows().findIndex(li => li.dataset.place === of) : -1;
    if (at < 0) return;
    focus = at; sub = -1;
    showFocus(false);
    rows()[focus].scrollIntoView({ block: 'nearest' });
  }
  // A place's own list, on the part fitted there, or the first that would go on.
  // The bits you clip on (Finn, 2026-12-29: "Bike light should be easy to put on there too"): on a whole bike with nothing in that place and one of yours that fits, a press puts it on, the brightest first;
  // with something on, a press opens the list as for any other place. Bought or taken in a shop, they go straight on in the same way. A headlamp goes on you, so any bike will do.
  const CLIPS = ['light', 'headlamp', 'tail', 'bell', 'bottle', 'pump', 'kickstand'];
  function clipOn(of, ids = Object.keys(state.owned[of] ?? {})) {
    if (!CLIPS.includes(of) || state.free || guest || standing() || running() || (getBuild()[of] ?? 'none') !== 'none') return null;
    const b = getBuild(), fits = PARTS[of].filter(q => q.id !== 'none' && ids.includes(q.id) && owns(of, q.id) && !why(of, q, b) && !doing(b, of, q.id, owns)?.need.length);
    return fits.sort((x, y) => (y.lumens ?? 0) - (x.lumens ?? 0))[0] ?? null;
  }
  const swapFrame = (build, id) => reSized(state, withPart(build, 'frame', id, owns));   // onto another frame, with rims and tires of yours that are its size
  function clip(of, q) { change(of, build => withPart(build, of, q.id, owns)); sound.fitted?.(of); if (of === 'headlamp') state.lampOff = false; }
  function openPlace(of, id = '') {        // id: the part to open it on
    if (!id && news?.of === of && rounding()) return keepFind();
    const q = !id && clipOn(of);
    if (q) { clip(of, q); return say(of === 'headlamp' ? 'On your head' : 'On the bike', title(q)); }
    const from = rounding() && spots?.[lit];
    if (from) roundCam = { off: free || ptr ? null : view.off.clone(), zoom: view.zoom, tip: view.tip };
    if (slot !== 'bike' || !place) back = { area: slot === 'bike' ? area : areaOf(of), focus, aisle: slot === 'shop' ? aisle : '' };      // aisle: opened from the shop's page for your bike, and back to it
    visit('bike', areaOf(of), of);
    const list = rows(), tile = is => list.findIndex(li => li.classList.contains('tile') && is(li)), on = tile(li => li.classList.contains('on'));
    const at = id ? list.findIndex(li => li.dataset.part === id) : -1;
    focus = Math.max(0, at >= 0 ? at : on >= 0 && !S.offOf(state).includes(of) ? on : tile(li => !li.classList.contains('locked')));
    sub = -1;
    showFocus(false);
    list[focus]?.scrollIntoView({ block: 'nearest' });
    if (back?.area === 'round') closeUp(from?.of === of ? from : stops().find(q => q.of === of));
  }
  // Out of a page (a frame's needs, a kept bike's), or out of a place, to the board it was opened from, on its tile. False when there is none to go back to.
  function up() {
    if (needing) {
      focus = needing.focus; needing = needing.from; sub = -1;
      rebuild();
      refresh();
      rows()[focus]?.scrollIntoView({ block: 'nearest' });
      return true;
    }
    if (packing()) return pack.back();
    if (slot === 'carried' && listing) { listing = false; visit('carried'); return true; }      // from the list back to the bags
    if (slot === 'bike' && !place && !guest && area !== front()) { visit('bike'); return true; }   // from the list back to the bike
    if (slot !== 'bike' || !place) return false;
    const of = place, was = ['now', 'round'].includes(back?.area) ? back : null;
    if (back?.aisle && shop >= 0) { aisle = back.aisle; visit('shop', front(), '', back.focus); return true; }
    visit('bike', was ? was.area : areaOf(of), '', was?.focus ?? placesIn(areaOf(of)).indexOf(of));
    return true;
  }
  function turnTo(name) { pages[slot] = name; focus = 0; sub = -1; refresh(); el.parts.scrollTop = 0; }

  // What you are working the screen with: 'pad', 'keys' (and the mouse) or 'touch', whichever was used last. The legend, and the
  // buttons shown beside the tabs and the headings, are for that one.
  let by = '';
  function using(what) {
    if (by === what) return;
    by = what;
    ui.dataset.by = by;
    const ends = (box, a, b) => { const [l, r] = $(box).querySelectorAll(':scope > span'); l.innerHTML = caps(a); r.innerHTML = caps(b); };
    ends('.tabs', ...(by === 'pad' ? ['L1', 'R1'] : by === 'keys' ? ['Q', 'E'] : ['', '']));
    ends('.sections', ...(by === 'pad' ? ['L2', 'R2'] : by === 'keys' ? ['Z', 'C'] : ['', '']));
    showBar();
  }

  const partAt = (of, id) => PARTS[of].find(q => q.id === id);

  const loops = new Map();                // test loop times by build, as they take most of a second to ride
  const loopOf = b => { const k = JSON.stringify(b); if (!loops.has(k)) loops.set(k, testLoop(b)); return loops.get(k); };
  let open = false, where = '', shop = -1, garage = false, slot = 'bike', bike = null, fly = null, play = null, focus = 0;

  // A part's picture on its tile: drawn once by thumbs.js, filled in when ready (see wantPictures).
  // on: the frame it is on (as resolve() gives it), for a wheel part's size; has: the sizes it is to be had in (sizeMarks).
  const pic = (of, id, on, has) => { if (of === 'snap') return `<img alt="" src="${(state.wall ?? []).find(w => w.id === id)?.thumb ?? ''}" style="object-fit:cover">`;   // a picture from the camera (photo.js)
    const key = `${of}|${id}`, src = picture(key), img = `<img data-thumb="${key}" alt=""${src ? ` src="${src}"` : ''}>`;
    const far = { shifters: 'rearMech', rearMech: 'shifters' }[of], m = far && clickMark(of, partAt(of, id), S.offOf(state).includes(far) ? null : partAt(far, getBuild()[far]));   // which clicks with which (goeson.js)
    return ['rims', 'tyres', 'hubs'].includes(of) && partAt(of, id) ? `<span class="rim">${img}${sizeMarks(of, partAt(of, id), on, has)}</span>` : m ? `<span class="rim">${img}${m}</span>` : img; };
  // What a wheel part measures, small at the foot of its picture (Finn, 2026-12-23: "show their diameter, like 26, 650B, whatever"; 2027-01-01: "have the tire widths and stuff, like the same way the rims have their sizes"): a tire
  // as it is sold, a rim's wheel and how wide it is inside, a hub's width. One size, that of the bike on screen (or of `on`), not all it is made in ("4 different things on them. Like what that mean?"); red when it isn't to be had in it, and then the one size it is in, or that it has none for the bike.
  // has: the sizes it can be had in here, at a shop (sizes.js) or as you own it.
  const sizeMarks = (of, q, on = resolve(running()?.build ?? shown()).frame, has = (sizedAs(state, of, q.id) ?? comesIn(of, q))) => {
    if (of === 'hubs') return `<span class="sizes"><em>${q.width} mm</em></span>`;
    const w = on.wheel, front = on.wheelF, small = front && comesIn(of, q).includes(front) ? ` + ${sizeWord(of, q, front)}` : '';
    return `<span class="sizes">${has.includes(w) ? `<em>${sizeWord(of, q, w)}${small}</em>` : `<em class="no">${has.length === 1 ? sizeWord(of, q, has[0]) : `No ${sizeName(w)}`}</em>`}${of === 'rims' ? `<em>${q.inner} mm</em>` : ''}</span>`;
  };
  // A frame's papers (provenance.js): its serial, the people who had it before you, and what the years left on it.
  const paperOf = id => { const f = PARTS.frame.find(q => q.id === id), rec = state.papers?.[id];
    return f && rec && papers(f, rec, GRAILS.includes(id), state.free ? 1 : state.owned.frame[id] ?? 1); };
  // A whole bike's picture, by its build: the key for pic('whole', ...).
  // gaps: the places with nothing on them, left out of the picture.
  const wholePic = (build, gaps) => { const k = JSON.stringify(gaps?.length ? [build, gaps] : build); let h = 0; for (let i = 0; i < k.length; i++) h = h * 31 + k.charCodeAt(i) | 0; photoOf(`whole|${h}`, build, null, gaps?.length ? S.hidden(gaps) : null); return h; };
  // An outfit's picture: you in it, on the bike you have.
  const outfitPic = kit => { const who = { kit: { ...kit }, look: { ...state.look } }, k = JSON.stringify([who, getBuild()]); let h = 0; for (let i = 0; i < k.length; i++) h = h * 31 + k.charCodeAt(i) | 0; photoOf(`outfit|${h}`, getBuild(), who); return h; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const listed = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0];
  const paperLines = pp => [`Serial ${pp.serial}, stamped ${pp.where}.`, pp.lore, ...pp.lines, pp.marks.length ? `It wears ${listed(pp.marks)}.` : ''].filter(Boolean);
  // Ask for the pictures the list still lacks, those nearest the highlight first.
  function wantPictures() {
    const list = rows(), at = i => Math.abs(i - focus);
    want([...el.parts.querySelectorAll('img[data-thumb]:not([src])')].map(img => [img.dataset.thumb, list.indexOf(img.closest('li'))])
      .sort((a, b) => at(a[1]) - at(b[1])).map(([key]) => key));
  }

  const savedRigs = () => JSON.parse(localStorage.getItem(RIGS_KEY) || '{}');
  // A name for a rig saved without typing one: the bike's, numbered when that name is taken.
  const rigName = build => { const all = { ...PRESETS, ...savedRigs() }, base = bikeName(build); let name = base; for (let n = 2; name in all; n++) name = `${base} ${n}`; return name; };
  const same = (a, b) => JSON.stringify(normalise(a)) === JSON.stringify(normalise(b));

  // Somebody on the bike: on the Rider tab, and while you choose a headlamp, which you wear (Finn, 2026-12-30, of one hung on the bars in here: "bug?"). sat: as last built.
  const seated = () => slot === 'kit' || slot === 'bike' && place === 'headlamp' && !guest && !needing;
  let sat = false;
  // A part by itself where the bike stands, when it won't go on the bike (Finn, 2027-01-01: "Even if parts don't fit on your bike, you should be able to like
  // view them somehow ... see what they look like past the icon"). lone: thumbs.js alone(), with the view as it was before it (was). It is drawn a metre across whatever its
  // size, so the same turning and zooming do for a spoke nipple and a frame.
  let lone = null;
  const LONE = 3, LONE_UP = 2.3;   // how far off it is seen from, beside the list and looking closer. By eye
  function setLone(of, id) {
    const was = lone?.was ?? { yaw: view.yaw, tip: view.tip, zoom: view.zoom, off: view.off.clone() }, turned = lone?.of === of;   // the next part of its kind is seen from where you had turned to
    if (lone) { scene.remove(lone.obj); lone.free(); }
    lone = of ? alone(of, id) : null;
    if (lone) {
      Object.assign(lone, { of, was });
      lone.obj.traverse(o => { if (o.isMesh) o.castShadow = true; });
      scene.add(lone.obj);
      if (turned) return;
      view.yaw = lone.yaw; view.tip = lone.tip;
      frameLone();
    } else { view.off.copy(was.off); view.yaw = was.yaw; view.tip = was.tip; view.zoom = was.zoom; }
    now.yaw = view.yaw; now.tip = view.tip; now.zoom = view.zoom; now.off.copy(view.off);   // another thing altogether: no gliding from one to the other
  }
  const frameLone = () => { view.off.set(0, 0, 0); view.zoom = (look ? LONE_UP : LONE) / 4.36; };
  // What the bike on screen is built from, now.
  const plan3d = () => [running()?.build ?? shown(), { rider: seated(), who: { kit: state.kit, look: state.look } }];
  // ready: the bike, where it has been built already (a few pieces a frame, `making`).
  function rebuild(ready = null) {
    making = null;
    if (peek?.alone) setLone(peek.slot, peek.id); else if (lone) setLone();
    ui.classList.toggle('alone', !!lone);
    if (bike) { scene.remove(bike); disposeBike(bike); }
    const run = running();
    sat = seated();
    bike = ready ?? buildBike(...plan3d());
    const up = (home || run) && !sat;          // at home the bike hangs in the stand by its seat tube; the rider sits on it on the floor
    bike.position.y = up ? CLAMP.y : 0;
    stand.visible = !!up;
    hideBare();
    if (sat) {                                  // the rider sits on the bike, cranks level, feet on the pedals
      const still = { x: 0, y: 0, z: 0, heading: 0, pitch: 0, lean: 0, wheelie: 0, nose: 0, stand: 0, vx: 0, vz: 0, steer: 0, crank: 0, grounded: true, table: 0, drift: 0 };
      for (let i = 0; i < 3; i++) poseBike(bike, still, false, 1);
    }
    scene.add(bike);
    if (lone) bike.visible = stand.visible = false;
  }

  // Trying a part on in the shop: picking a part for sale (or in the free bin) puts it on the bike on
  // screen, and the ride numbers, without buying it. Picking it again, or its Buy button, buys it.
  // peek is { key, slot, id } of the part being tried, or null; a complete bike's (completes.js) or a recabling's (shopkeep.js, cables: true) has its whole build.
  // alone: it doesn't go on, so it is seen by itself in the bike's place, and the bike and its numbers stay as they are.
  // rest: only shown because the highlight rests on it (preview); picking it, or buying it, is still to come.
  let peek = null;
  // The paint booth: a workshop charges for a paint job once a visit (booth is the workshop paid at), so you can try
  // colours and schemes while you are in it. design: the frame on the framebuilder's drawing board.
  let booth = -1, design = { ...FB.DRAFT }, bent = { ...OB.BAR_DRAFT };   // bent: the bars on your bender at home
  // Whether wheels can be built here: at any workshop, or on your own bench (in a story game, once it has a truing stand).
  const NO_STAND = 'Your bench has no truing stand yet. Any workshop builds wheels';
  const ownWheels = () => garage && (tooled(state, 'wheels') || standing());
  // Who builds a frame here, and for what: at home you pay for the tubes alone.
  const HOME_SAVES = 30, builder = () => home ? 'Home-built' : WORKSHOPS[shop]?.name ?? 'Framebuilder', framePrice = d => FB.priceOf(d) - (home ? HOME_SAVES : 0);
  // A boxed groupset (at the bike shop) is tried on as its six parts.
  const tryOn = () => {
    if (peek.cables) return peek.build;
    if (peek.build) return { ...peek.build, fit: fitFor(peek.build) };
    if (peek.slot !== 'drivetrain') return withPart(getBuild(), peek.slot, peek.id, (of, id) => owns(of, id) || (of === peek.slot && id === peek.id));
    const box = unpack(peek.id);
    return normalise({ ...getBuild(), ...box }, (of, id) => owns(of, id) || box[of] === id);
  };
  // A complete bike is set up for whoever is trying it: the seatpost at the height your legs want.
  const fitFor = b => ({ ...fitOf(b), post: Math.max(lowestPost(resolve(b).frame), setPost(resolve(b).frame, state.look.height)) });
  // Shelves deal racks and bags as one list, 'cargo': each is shown, tried on and bought in its own place on the bike.
  const inPlace = o => o?.slot === 'cargo' ? { ...o, slot: placeOf(PARTS.cargo.find(q => q.id === o.id)) ?? o.slot } : o;
  // The wheel sizes a rim or tire for sale comes in here, or undefined for anything else: what lies in a bin, and a maker's seconds, is there in one.
  const sizesHere = o => SIZED.includes(o?.slot) ? sizesAt(o, WORKSHOPS[shop].name, /^bin-|-loose-|-second-|-tagged$/.test(o.key)) : undefined;
  // Who else on this island has one in a wheel size: that part, or another of its kind that goes on the bike. Not the hidden sheds: those are for finding. Kept until a shelf changes.
  let asked = { of: '', all: [] };
  const elsewhereIn = (o, wheel, b) => {
    const of = [restock(state), shop, state.bought.length, Object.keys(state.owned[o.slot]).length].join();
    if (asked.of !== of) asked = { of, all: WORKSHOPS.flatMap((W, i) => i === shop || W.hidden ? [] : [...staples(i, state), ...shelf(i, state)].filter(q => SIZED.includes(q.slot)).map(q => ({ q, at: W.name, has: sizesAt(q, W.name) }))) };
    const base = id => PARTS[o.slot].find(q => q.id === id).base ?? id, all = asked.all.filter(e => e.q.slot === o.slot && e.has.includes(wheel)), same = all.find(e => base(e.q.id) === base(o.id)), other = same || all.find(e => !why(o.slot, PARTS[o.slot].find(q => q.id === e.q.id), b));
    return same ? `. ${same.at} has it in ${sizeName(wheel)}` : other ? `. ${other.at} has others that are` : '';
  };
  // What shifts a cassette for sale, here or in another shop (gearmatch.js).
  let gearsOut = { of: '', all: [] };
  const matchNote = o => {
    if (o.slot !== 'cassette') return '';
    const of = [restock(state), shop, state.bought.length, Object.keys(state.owned.rearMech).length, Object.keys(state.owned.shifters).length].join(), gears = l => l.filter(q => q && (q.slot === 'rearMech' || q.slot === 'shifters')).map(q => [q.slot, PARTS[q.slot].find(p => p.id === q.id)]);
    if (gearsOut.of !== of) gearsOut = { of, here: gears(forSale()), all: WORKSHOPS.flatMap((W, i) => i === shop || W.hidden ? [] : [{ at: W.name, has: gears([...staples(i, state), ...shelf(i, state)]) }]) };
    return matchSays(PARTS.cassette.find(p => p.id === o.id), resolve(getBuild()), gearsOut.here, gearsOut.all);
  };
  const forSale = () => onShelves(shop, state).map(inPlace);
  const shown = () => guest ? guest.build : peek && !peek.alone ? tryOn() : getBuild();
  // The shop is laid out in aisles (Finn, 2026-12-22: "more clear sections of, like, oh, this is the headset section"), one shown at a time.
  // aisles: [id, name] of those this shop has; aisle: the one you are in. With a bike left half built in your stand (partsrun.js), the
  // aisles with parts in are walked for it: it is the bike on screen, and each part says whether it goes on it. forStand: that, or the bike you came on.
  // forBike: which of your builds, by its frame (several can be going at once); the last one worked on until you pick another.
  // One folded part of a long shop page open at a time (Finn, 2027-01-01: yes to "folded up by kind"): its name, or ''.
  let folded = '';
  const fold = (id, name, note, rows = () => '') => `<li class="lace" data-fold="${id}"><b>${name}</b><button>${folded === id ? 'Close' : 'Open'}</button><small>${note}</small></li>${folded === id ? rows() : ''}`;
  // What you sold stays on that shop's counter, for what you got for it, until you are at a shop on another island: state.onCounter = { at: map, list: [{ shop, caps, parts: [[slot, id, condition]] }] }, the last first.
  const soldHere = () => state.onCounter?.at === MAP_ID ? state.onCounter.list.filter(o => o.shop === shop) : [];
  function putOut(parts, caps) {
    if (state.onCounter?.at !== MAP_ID) state.onCounter = { at: MAP_ID, list: [] };
    state.onCounter.list.unshift({ shop, caps, parts });
    state.caps += caps;
    say(`Sold for ${caps} cap${caps === 1 ? '' : 's'}`, `${parts.length > 1 ? `${parts.length} duplicates` : title(partAt(parts[0][0], parts[0][1]))} · on the counter here till you leave the island`);
  }
  // Selling is held, not pressed (Finn, 2027-01-01: one Cross sold a frame, and Undo can't bring it back). holding: { li, by: 'pad', 'keys' or 'point', timer }; let go early and it only says so.
  const SELL_HOLD = 550;                       // ms, a guess: the fill in workshop.css takes as long
  let holding = null, sure = false, spent = false;   // sure: the click that sells is the hold's own; spent: the click after a pointer's finished hold is nothing
  const sells = li => !!li && ('sell' in li.dataset || 'selldupe' in li.dataset);
  function hold(li, by) {
    letGo();
    li.classList.add('holding');
    ui.classList.add('holding');
    holding = { li, by, timer: setTimeout(() => { letGo(); spent = by === 'point'; sure = true; li.click(); sure = false; }, SELL_HOLD) };
  }
  function letGo(early = false) {
    if (!holding) return;
    clearTimeout(holding.timer);
    holding.li.classList.remove('holding');
    ui.classList.remove('holding');
    holding = null;
    if (early) say('Hold it down to sell', 'A tap sells nothing');
  }
  let dye = null, aisle = 'counter', aisles = [], forStand = true, forBike = '';
  const runNow = () => runFor(state, S.builds(state).find(b => b.build.frame === forBike) ?? S.waiting(state));
  const WALKED = ['run', 'back', ...AISLES.map(([id]) => id)];
  const runHere = () => slot === 'shop' && shop >= 0 && forStand && WALKED.includes(aisle) ? runNow() : null;
  // The bike in your stand as the screen shows it, a picked part put on where it goes: { build, off }, or null when it is the bike you came on.
  function running() {
    if (keptHere()) return S.bench(keptHere());
    const at = runHere()?.at;
    if (!at || !peek?.slot || peek.alone) return at ?? null;
    return (peek.slot === 'drivetrain' ? boxed(at, peek.id) : peek.slot === 'frame' ? null : S.put(at, peek.slot, peek.id)) ?? at;
  }
  function unpeek() {
    if (!peek) return;
    peek = null;
    rebuild();
    showName();
    showStats(getBuild());
    el.parts.querySelector('.peek')?.classList.remove('peek');
  }

  // Piece by piece (Finn, 2026-12-21; the rules are stand.js): a bike in the stand at home may have empty places
  // (state.off), which are not drawn. standing(): whether the one here is unfinished.
  const standing = () => S.offOf(state).length > 0;
  function hideBare() { const off = running()?.off ?? S.offOf(state); if (off.length) for (const s of S.hidden(off)) for (const g of bike?.userData.slots[s] ?? []) g.visible = false; }
  const list = of => of.map(S.say).join(', ').replace(/, ([^,]*)$/, ' and $1');
  // The bike in the stand changed: draw it, keep it, and fly the part in that was just fitted.
  function stood(name) {
    if (fly) { flyAway(movers(fly.name), fly.name, 0); fly = null; }
    putBuild(state.build);
    rebuild();
    save();
    if (name && movers(name).length) { flyAway(movers(name), name, 1); fly = { name, t: 0 }; }
    refresh();
  }
  function fitPart(of, id) {
    const at = S.source(state, of, id), part = PARTS[of].find(q => q.id === id), off = at?.from === 'bike' && state.garage[at.i], from = off && off.name;
    const no = step(id === 'none' ? `Left the ${S.say(of)} off` : `Fitted the ${title(part)}`, () => S.fit(state, of, id));
    if (no) return say('Does not fit', no);
    if (WHEEL.includes(of)) state.true = 1;   // built on your own bench
    sound.fitted?.(of, of === 'grips' && /tape/i.test(part?.name ?? ''));
    stood(id === 'none' ? null : of);
    const left = S.toFit(state).length;
    if (!left) say('Finished', `The ${bikeName(state.build)} is whole. Ride it, or keep changing parts.`);
    else say(from ? `Off the ${from}` : SLOTS[of], `${title(part)} · ${left} to go${off?.rode ? '. That is the bike you came on: it gets this back, or a spare, when you leave' : ''}`);
  }
  function takeOffPart(of) {
    const id = getBuild()[of], part = PARTS[of].find(q => q.id === id);
    let gone = [];
    const done = step(`Took the ${title(part)} off`, () => { gone = S.unfit(state, of); return gone.length > 0; });
    if (!done) return;
    stood();
    say('Into your spares', title(part) + (gone.length > 1 ? `, and off with it: ${list(gone.slice(1))}` : ''));
  }
  // Out of the garage: only on a whole bike. False (and the list of what is missing) when there is none to go on.
  function leaveStand() {
    if (!home) return true;
    const r = S.leave(state);
    if (r.no) {
      slot = 'bike'; area = 'now'; place = ''; focus = 0; peek = null;
      rebuild();
      refresh();
      el.parts.scrollTop = 0;
      say('Not finished', `${r.no} Fit what is missing, or ride another bike from the Garage tab.`);
      return false;
    }
    putBuild(state.build);
    save();
    if (r.left) told(`The ${r.left} waits at home as you left it${r.back.length ? `, but its ${list(r.back)} went back on your own bike` : ''}. You're on the ${bikeName(state.build)}.`);
    return true;
  }

  // The groups that move when a slot changes, each with where it flies to.
  function movers(name) {
    if (name === 'frame') return [bike];
    return bike.userData.slots[name] || [];
  }
  function flyAway(groups, name, amount) {
    const [x, y, z] = FLY[name] ?? [0, 0.8, 0.6];   // small hardware with no way of its own comes in from above
    for (const g of groups) {
      g.position.set(x * amount, y * amount, z * amount);
      g.rotation.set(amount * 0.5, amount * 1.1, 0);
    }
  }

  // The ride numbers, measured on a build: a bar each, and against the bike as it is where this is another build (a part tried
  // on, or the one under the highlight): green where that is better, red where worse.
  function showStats(build) {
    const kept = keptHere(), run = kept && whole(kept) ? null : running(), is = getBuild();
    if (kept) build = kept.build;
    const next = !run && (kept || !standing()) && !same(build, is);
    el.stats.classList.toggle('next', next);
    if (run || standing() && !kept) {
      const at = run ?? state, on = onBike(at).length, left = S.toFit(at);
      el.stats.innerHTML = `<div class="ttl">${kept ? 'In your garage' : run ? 'In your stand' : 'In the stand'}</div><div><dt>Parts on</dt><dd>${on}</dd></div><div><dt>Places to fill</dt><dd>${left.length}</dd></div>`
        + (left.length ? `<div class="words"><dt>Still to fit</dt><dd>${left.length > 4 ? `${list(left.slice(0, 3))} and ${left.length - 3} more`.replace(' and ', ', ') : list(left)}</dd></div>` : '');
      return;
    }
    const every = !!state.settings?.allNumbers, now = numbers(build, kept ? { ...Object.fromEntries(kept.parts.map(([of, , c]) => [of, c])), true: 1 } : care()), was = next ? numbers(is) : now;
    el.stats.innerHTML = `<div class="ttl">${guest ? next ? 'Against yours' : 'Just like yours' : kept ? 'Against yours' : peek ? 'Preview' : 'Ride numbers'}<button data-do="numbers">${every ? 'Fewer' : 'All'}</button></div>` + now.map(([k, n, unit, full, dp = 0], i) => {
      const by = +n.toFixed(dp) - +was[i][1].toFixed(dp), less = full < 0;
      if (!every && !by && !MAIN_NUMBERS.includes(k)) return '';   // full: what fills the bar; under 0, less is better (and fills it)
      const bar = v => `${Math.round(100 * Math.max(0.03, Math.min(1, less ? 1.15 - v / -full : v / full)))}%`;
      return `<div class="${!by ? '' : (by > 0) !== less ? 'up' : 'down'}"><dt>${k}</dt><dd>${by ? `<em>${by > 0 ? '+' : '−'}${Math.abs(by).toFixed(dp)}</em>` : ''}${n.toFixed(dp)}${unit}</dd>${full ? `<i style="--v:${bar(n)};--was:${bar(was[i][1])}"></i>` : ''}</div>`;
    }).join('') + (every ? words(build) : []).map(([k, v]) => `<div class="words"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  }
  // Five numbers say what a bike is like, and trying a part on shows whichever others it changes; the rest and the words are a press away (All, or the last row of This bike).
  const MAIN_NUMBERS = ['Road', 'Dirt', 'Dirt grip', 'Steepest climb', 'Comfort'];
  // How true the wheels are: yours as they are; next to somebody else's bike both are taken as new, since it is the builds you are comparing.
  const care = () => guest ? { ...Object.fromEntries(Object.keys(SLOTS).map(of => [of, 1])), true: 1 } : conditions();
  const measured = new Map();             // a build's numbers, kept: it is ridden to get them
  function numbers(build, how = care()) {
    const key = JSON.stringify([build, how]);
    if (measured.has(key)) return measured.get(key);
    const s = rideStats(build, how), gear = gearing(resolve(build)), mph = kmh => kmh * 1000 / US.MI;
    const out = [['Road', mph(s.road), ' mph', 34], ['Dirt', mph(s.dirt), ' mph', 31], ['Mud', mph(s.mud), ' mph', 22],
      ...(WIDE_SHOPS ? [['Loose sand', mph(s.sand), ' mph', 25], ['Deep snow', mph(s.deep), ' mph', 22]] : []),   // where they matter: Fat Tire Island
      ['Dirt grip', s.grip, ' g', 1.1, 2], ['Steepest climb', s.climb, '%', 90], [`Stop from ${STOP_FROM} mph`, s.stop * US.FT, ' ft', -34, 1], ['Comfort', s.comfort, '/10', 10],
      ['Shift', s.shift, ' s', -0.7, 2], ['Gears', gear.rings.length * gear.cogs.length, '', 0], ['Carries', s.carry, '', 0]];
    if (measured.size > 300) measured.clear();
    measured.set(key, out);
    out.steering = `${s.steering > 1.08 ? 'Quick' : s.steering < 0.92 ? 'Calm' : 'Neutral'} · ${s.trail.toFixed(0)} mm trail`;
    return out;
  }
  const words = build => (f => [['Steering', numbers(build).steering], ['Frame', f.frame], ['At speed', f.speed], ['Climbing', f.climb]])(feelOf(resolve(build), tuneFor(build, care())));
  // The bike or part under the highlight goes on the stand by itself once you have stopped on it a moment, name, numbers and all
  // (Finn, 2026-12-22: "a preview option for the complete bikes ... as well as the parts"): a complete bike, a colour of housing, a part on
  // the shelf, or one of yours (or, looking at what is out there, not found yet) that would go on. It buys and fits nothing.
  // rested: whether you moved there; a list just opened, or redrawn after a change, shows the bike as it is.
  let pausing = 0, rested = false;
  // What stops a part for sale going on the bike it is for, or ''.
  const wont = (of, id, run = runHere()) => run && of !== 'frame' ? misfit(run.at, of, id) : of === 'drivetrain' ? '' : why(of, partAt(of, id), getBuild());
  // The part a row has the picture of, when it is not one on the bike on screen: to be seen by itself. Not on the pages that are about a bike, place by place.
  function loneOf(li) {
    if (!li || guest || offBike() || needing?.bike >= 0 || slot === 'bike' && !place && !needing) return;
    const [of, id] = li.querySelector('img[data-thumb]')?.dataset.thumb.split('|') ?? [];
    if (id && id !== 'none' && SLOTS[of] && partAt(of, id) && (running()?.build ?? getBuild())[of] !== id) return { key: `alone|${of}|${id}`, slot: of, id, alone: true };
  }
  function previewOf(li) {
    const d = li?.dataset ?? {};
    if (d.complete) return (o => o && { key: o.key, build: o.build })(bikesFor(shop, state).find(q => q.key === d.complete));
    if (d.spool) return (o => o && { key: o.key, cables: true, build: o.build })(spools(shop, state).find(q => q.key === d.spool));
    const offer = d.buy ? forSale().find(q => q.key === d.buy) : 'bin' in d ? inPlace(freeBin(shop, state)) : null;
    if (offer) return { key: d.buy ?? d.bin, slot: offer.slot, id: offer.id, alone: !!wont(offer.slot, offer.id) || !!runHere() && offer.slot === 'frame' };
    if (d.part && !d.why && (d.in === 'paint' || REAL.includes(d.in)) && getBuild()[d.in] !== d.part) return { key: `part|${d.in}|${d.part}`, slot: d.in, id: d.part };
    if (!d.part || d.why) return loneOf(li);
  }
  // making: the bike with the part on that the highlight rests on, built a few pieces a frame so that the list never stops for it: { to, steps }. Whatever redraws the bike, or moving on, drops it.
  let making = null, tell = 0;   // tell: frames till the numbers of the bike just put up are worked out (they are ridden for), 0 for none owed
  const MAKE_MS = 7;
  function makeSome() {
    if (tell && !--tell) showStats(shown());
    if (play || look || fly) making = null;
    if (!making) return false;
    const until = performance.now() + MAKE_MS;
    let s;
    do s = making.steps.next(); while (!s.done && performance.now() < until);
    if (s.done) putUp(making.to, s.value);
    return true;
  }
  function putUp(to, ready) {
    peek = to ? { ...to, rest: true } : null;
    el.parts.querySelector('.peek')?.classList.remove('peek');
    rebuild(ready);
    showName();
    showBar();
    tell = 2;
  }
  function preview() {
    clearTimeout(pausing);
    if (by === 'touch' && place) for (const q of freshIn(place)) delete freshOf(place, q.id).fresh;      // nothing to rest with: its list seen is enough
    making = null;
    if (!rested || by === 'touch') return;
    pausing = setTimeout(() => {
      if (!open || play || look) return;
      if (fly) return preview();              // a part is on its way to the bike: after it
      const d = rows()[focus]?.dataset, seenIt = d?.part && freshOf(d.in, d.part);
      if (seenIt) delete seenIt.fresh;            // seen: the ribbon is gone the next time the list is drawn
      const see = previewOf(rows()[focus]), to = standing() && !see?.alone ? undefined : see;   // in the stand nothing is tried on
      if (to?.key === peek?.key || peek && !peek.rest && (!to || peek.key === 'draft')) return;   // it is up already, or what you picked stays
      if (to?.alone) return putUp(to);
      const was = peek;                       // built as it will be with the part on, while the screen stays as it is
      peek = to ? { ...to, rest: true } : null;
      making = { to, steps: bikeInSteps(...plan3d()) };
      peek = was;
    }, 250);
  }

  // The book: kinds of bike built, best scores off the bike, and the ride journal.
  function bookRows(p) {
    const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
    const li = (name, note, done) => `<li class="${done ? 'on' : done === false ? 'locked' : ''}"><b>${done ? '✓ ' : ''}${name}</b><small>${note}</small></li>`;
    const head = text => `<li class="head">${text}</li>`;
    const story = current(state), done = STORY.slice(0, state.story?.step ?? 0).filter(q => q.chapter).map(q => q.chapter);
    const told = typeof story?.say === 'function' ? story.say([...(navigator.getGamepads?.() ?? [])].some(Boolean)) : story?.say;   // a first-ride lesson words itself for keys or a controller
    return (TOLD ? '' : head(story ? `Story · ${story.n < 0 ? story.chapter : STORY.slice(0, story.n + 1).filter(q => q.chapter).at(-1)?.chapter}` : 'Story · done')
      + (story ? li(story.goal + story.progress, `${story.who ? story.who + ': ' : ''}“${told}”`, null) : li('The story is done', 'Alleycats and the people who want bikes are still out there.', true))
      + (done.length ? li(`Chapters done: ${done.length}`, done.join(' · '), true) : '')
      + orderBook(state).map(o => li(o.name, o.done ? [o.on, o.page && `“${o.page}”`].filter(Boolean).join(' · ') : 'Still to do', o.done || null)).join(''))
      + (() => {                              // the legends (legends.js): the ones met anywhere, and what's said of this island's others
        const met = LEGENDS.filter(l => legendStage(state, l.id)), SAY = { seen: 'Seen: now get a photograph, off the bike with the camera', shot: 'Photographed: hang it at your garage', hung: 'Hung at home, in a gold frame' };
        return head(`Legends · ${hungOnes(state).length}/${LEGENDS.length} hung at home`)
          + met.map(l => li(l.name, `${l.what[0].toUpperCase() + l.what.slice(1)} · ${SAY[legendStage(state, l.id)]}`, legendStage(state, l.id) === 'hung' || null)).join('')
          + LEGENDS_HERE.filter(l => !legendStage(state, l.id)).map(l => li('A rumour', l.rumour, null)).join('')
          + (met.length < LEGENDS.length ? li('Every island has its own', 'An animal with an aura you can see from a long way off. Photograph it, and hang the picture at home.', null) : '');
      })()
      + head(`Challenges · ${(state.challenges ?? []).length}/${CHALLENGES.length}`)
      + CHALLENGES.map(c => li(c.name, `${c.pay} caps`, (state.challenges ?? []).includes(c.id))).join('')
      + (() => {                              // today's sheet and the trophy case (awards.js)
        const d = daySummary(state, { lifts: LIFTS.length > 0, gliders: (GLIDERS?.length ?? 0) > 0, jobs: Object.values(tally(state)).some(([done, of]) => done < of) });
        const T = trophies(state), list = trophyList(), mins = Math.round(d.mins);
        return head(`Today · day ${d.day} · ${d.n}/${d.all} things`)
          + li(DAY_STEPS.map(st => `${d.got.includes(st.id) ? st.medal : '·'} ${st.name}${st.need < Infinity ? ` ${st.need}` : ` (all ${d.all})`}`).join('  '),
            `${mins} min, ${US.miles(d.rode)} miles so far. The day runs till you sleep (a camp, a hammock, your own bed) or two hours on the go; ${Math.round(d.left / 60)} min of that left`, d.got.includes('true') || null)
          + li('The Matt Clifford Award', d.clifford === 'gone' ? 'Not today: a beer or a smoke was had. Tomorrow' : `${DAILY[0].how}. ${d.clifford === 'on' ? `Still clean: ${Math.max(0, CLIFFORD.mins - mins)} min and ${US.miles(Math.max(0, CLIFFORD.far - d.rode))} miles to go, then it's yours at bedtime` : 'Clean all day: it\'s yours when you sleep'}. ${CLIFFORD.pay} caps · ${T.clifford ?? 0} so far`, d.clifford === 'gone' ? false : null)
          + DAILY.slice(1).map(a => li(a.name, `${a.how}. ${a.pay} caps`, d.got.includes(a.id) || null)).join('')
          + d.acts.map(a => li(`${a.icon} ${a.name}${a.need > 1 && !a.done ? ` · ${Math.round(a.got * (a.per ?? 1))}/${Math.round(a.need * (a.per ?? 1))}` : ''}`, a.how, a.done || null)).join('')
          + head(`Trophies · ${T.got.length}/${list.length}`)
          + (T.past?.length ? li('Days gone', T.past.map(p => `Day ${p.k}: ${p.n}/${p.all}${p.step ? ' ' + DAY_STEPS.find(st => st.id === p.step).medal : ''}${p.clifford ? ' ✨Clifford' : ''}`).join(' · '), null) : '')
          // one row a thing to do: its three medals, and what the next one asks (each legend has its row under Legends)
          + ACTS.map(a => { const all = list.filter(t => t.act === a.id), next = all.find(t => !T.got.includes(t.id)), did = Math.floor(T.n[a.id] ?? 0), n = did.toLocaleString('en');
            return li(`${all.map(t => T.got.includes(t.id) ? t.medal : '○').join('')} ${a.icon} ${(next ?? all.at(-1)).name}`,
              next ? `${next.need === 1 ? a.name : `${next.how.replace(/^./, c => c.toUpperCase())} · ${a.say?.(did) ?? n} so far`} · ${next.pay} caps` : `All three · ${a.say?.(did) ?? `${n} ${a.unit}`}`, next ? (next === all[0] ? false : null) : true); }).join('')
          + list.filter(t => !t.act && !t.id.startsWith('legend:')).map(t => { const got = T.got.includes(t.id);
            return li(`${got ? t.medal : '○'} ${t.name}`, `${t.how}${t.pay ? ` · ${t.pay} caps` : ''}`, got || false); }).join('');
      })()
      + head('People who want bikes')
      + PEOPLE.filter(q => q.kind).map(q => li(`${q.name}: ${q.kind.name}`, state.sold?.[q.id] ? `Sold them a ${state.sold[q.id].name}.` : `${q.kind.blurb} By the ${q.segment.replace(/ sprint$/, '')}.`, !!state.sold?.[q.id])).join('')
      + head(`Build book · ${state.book.length}/${BOOK.length}`)
      + BOOK.map(e => li(e.name, e.blurb + (!state.book.includes(e.id) && e.test(p) ? (state.free ? ' · this build fits, but not in free build' : ' · this build fits') : ''), state.book.includes(e.id))).join('')
      + head(`Frame papers · ${Object.keys(state.owned.frame).length} frames`)
      + Object.keys(state.owned.frame).map(id => [PARTS.frame.find(q => q.id === id), paperOf(id)]).filter(([f, pp]) => f && pp)
        .map(([f, pp]) => li(`${f.year ?? ''} ${title(f)} · ${pp.owners ? `${pp.owners} owner${pp.owners > 1 ? 's' : ''} before you` : 'yours from new'}`.trim(),
          paperLines(pp).map(esc).join('<br>'), null)).join('')
      + head('Finds')
      + ['iced', 'legendary', 'heirloom', 'rare', 'common', 'bin'].filter(t => RARITY[t]).map(t => {
        const all = STASHES.map((st, i) => [st, i]).filter(([st]) => rarity(st) === t), got = all.filter(([, i]) => state.found.includes(i));
        return li(`${RARITY[t].name} finds · ${got.length}/${all.length}`, t === 'iced'
          ? 'An iced-out bike, a bust-down grill, a gold watch and diamond socks: one on the highest summit, one past the trail that ends farthest from town, one in the deepest woods, one on the farthest bank. No map shows them'
          + (got.length ? ': found ' + got.map(([st]) => st.spot).join(', ') : '') : t === 'legendary' ? RARITY.bin ? 'Long gone, or one of ten' : 'Grail frames, in boxes at the places farthest from town'
          + (got.length ? ': ' + got.map(([st]) => title(PARTS[st.slot].find(f => f.id === st.id))).join(', ') : '') : t === 'rare' && !RARITY.bin ? 'Frames, hubs, rims and lost gear' : 'Parts and kits, in boxes at the places you ride to', got.length === all.length);
      }).join('')
      + li(`Race plates · ${state.plates.length}/${PLATES.length}`, `Old number plates nailed to trees beside the trails. The whole set pays ${PLATE_SET} caps`
        + (state.plates.length ? ': ' + state.plates.map(i => `#${PLATES[i].n} ${PLATES[i].race}`).join(', ') : ''), state.plates.length === PLATES.length)
      + ((state.ruler ?? []).length ? li(`A mysterious ruler · ${OPEN.filter(m => state.ruler.includes(m)).length}/${OPEN.length} maps`, `A boxwood folding rule, thirteen inches to the foot. It stood at the very middle of ${state.ruler.map(m => MAPS[m]?.name ?? m).join(', ')}. There is only ever one in the bag`, OPEN.every(m => state.ruler.includes(m))) : '')
      + (SIGHTS.length ? li(`Sights · ${(state.sights ?? []).length}/${SIGHTS.length}`, 'Landmarks to come across: gates, shrines and lanterns, summit crosses and cairns, arches and hoodoos, a lighthouse, a wreck. A cap each, 15 more for them all'
        + ((state.sights ?? []).length ? ': ' + state.sights.join(', ') : ''), (state.sights ?? []).length === SIGHTS.length) : '')
      + ((DARES[MAP_ID] ?? []).length ? li(`Dares · ${Object.keys(state.dares ?? {}).length}/${DARES[MAP_ID].length}`, `Something to do at a landmark: go past it fast, jump by it, land a trick there, hit it with a disc or a slingshot, race on to the next. A sign by each says what it wants. ${PAY} caps each, ${SIDE_PAY} more for all of one side of the map`
        + (Object.keys(state.dares ?? {}).length ? ': ' + DARES[MAP_ID].filter(d => state.dares[d[0]]).map(d => d[2]).join(', ') : ''), Object.keys(state.dares ?? {}).length === DARES[MAP_ID].length) : '')
      + li(`Litter picked up · ${(state.litter ?? []).length}/${LITTER.length}`, `Cans, bottles and wrappers just off the trails. A cap for every ${LITTER_EVERY}th, ${LITTER_SET} more for the lot`
        + (state.empties ? ` · ${state.empties} empty can${state.empties > 1 ? 's' : ''} in the bag, to set up and shoot` : ''), (state.litter ?? []).length === LITTER.length)
      + li(`Cardboard boxes opened · ${state.dropsGot ?? 0}`, `Besides the boxes, ${DROPS} cardboard ones stand about the island at any time, with a part, a kit or a spare in each. Every ${US.feet(EVERY / DROPS)} you ride, one moves on to somewhere else with something else, so going back somewhere is always worth a look. A part you have already pays the worse copy's trade-in in caps`, null)
      + li(`Closet · ${(state.closet ?? []).length}/${CLOTHES.length}`, 'Clothes found in boxes, from the co-op\'s thrift rack and the bike shop. Wear them on the Rider tab.', (state.closet ?? []).length === CLOTHES.length)
      + head('Trail work')
      + Object.entries(tally(state)).filter(([k, [, of]]) => k !== 'draw' || of).map(([k, [done, of]]) => li(`${{ deadfall: 'Deadfall cleared', mud: 'Mud holes armoured', dig: 'Jumps dug', berm: 'Berms built', rollers: 'Rollers dug', bridge: 'Bridges mended', draw: 'Drawbridges freed', limb: 'Branches cut back' }[k]} · ${done}/${of}`,
        { deadfall: `Trees down across the trails. A ${TOOLS.saw.name} saws them out; ${JOBS.deadfall.pay} caps each`,
          mud: `Boggy holes in the singletrack. A ${TOOLS.mcleod.name} lays them with stone; ${JOBS.mud.pay} caps each`,
          dig: `Spots flagged for a jump. Dig a table with the ${TOOLS.mcleod.name}; ${JOBS.dig.pay} caps each`,
          berm: `Bends flagged for a banked turn. Build it with the ${TOOLS.mcleod.name} and rail it; ${JOBS.berm.pay} caps each`,
          rollers: `Straights flagged for three rollers to pump. Dig them with the ${TOOLS.mcleod.name}; ${JOBS.rollers.pay} caps each`,
          bridge: `Broken bridges over the gullies, boarded off at both ends. A ${TOOLS.hammer.name} mends them; ${JOBS.bridge.pay} caps each`,
          limb: `Branches hanging into the trails. A ${TOOLS.loppers.name.toLowerCase()} cuts them back; ${JOBS.limb.pay} caps each`,
          draw: `Bridges that open for the boats, stuck up or down. A ${TOOLS.wrench.name} frees their gears; ${JOBS.draw.pay} caps each` }[k], done === of)).join('')
      + (() => {                              // this map's trails, end to end, and how fast and how clean (runs.js)
        const list = courses(), done = list.map(c => [c, records(state, c.name)]).filter(([, r]) => r.length);
        return head(`Trail times · ${done.length}/${list.length} trails`)
          + li('How it works', 'Ride a named trail from one end to the other and you are timed, each way on its own. It keeps your fastest and your cleanest: the fewest pulls on the brakes and feet down. A tick is a trail ridden with none', null)
          + done.map(([c, rs]) => li(c.name, rs.map(r => `${r.word[0].toUpperCase()}${r.word.slice(1)}: ${clock(r.t)}${r.c ? `. Cleanest: ${faultWords(r.c)}, ${clock(r.c[2])}` : ''}`).join(' · '), rs.some(r => r.c && !r.c[0] && !r.c[1]) || null)).join('');
      })()
      + head('Tricks')
      + li(`Trick list · ${RIDE_TRICKS.filter(t => state.trickList?.[t[0]]).length}/${RIDE_TRICKS.length}`, `What you have landed, and how each is done. Longest line (tricks strung together with no foot down): ${state.trickLine || 0}`, RIDE_TRICKS.every(t => state.trickList?.[t[0]]))
      + RIDE_TRICKS.map(t => li(t[1] + (state.trickList?.[t[0]] ? ` · ${state.trickList[t[0]]}` : ''), t[2], !!state.trickList?.[t[0]])).join('')
      + head('Smoke tricks')
      + SMOKE_TRICKS.map(t => { const n = state.smokeTricks?.done?.[t.id]; return li(t.name + (n ? ` · ${n}` : ''), `${t.note}. Hold a drag (L3 or N), tap □ or R to pick it, let go`, !!n); }).join('')
      + li(`Discs thrown through a big O · ${state.smokeTricks?.through || 0}`, 'Blow one, then throw while it hangs there', !!state.smokeTricks?.through)
      + head('Off the bike')
      + COURSES.map((c, i) => { const best = scoresOf(state, i).discBest; return li(c.title ?? (i ? `${c.name} disc golf` : 'Disc golf'), best ? `Best full round: ${best} throws (par ${c.par})` : `No full round yet · ${c.holes.length} holes, par ${c.par}`, !!best); }).join('')
      + li('Biathlon', state.biathlonBest != null ? `Best: ${clock(state.biathlonBest)}` : 'Not ridden yet', state.biathlonBest != null)
      + li('Disc bag', (yours(state, 'discs').map(id => DISCS[id].name).join(', ') || 'None yet') + ` · ${Object.keys(DISCS).filter(id => !state.gear.discs.includes(id)).length} more to find or buy`, state.gear.discs.length > 1)
      + li('Slingshots, BB guns and bows', (yours(state, 'slings').map(id => SLINGS[id].name).join(', ') || 'None yet') + ` · ${Object.keys(SLINGS).length - state.gear.slings.length} more to find, win or buy`, state.gear.slings.length > 1)
      + li('Shooting club', state.club ? [Object.keys(state.club.long).length && `long range ${Math.max(...Object.values(state.club.long))} points${state.club.farthest ? `, farthest steel ${US.yd(state.club.farthest)} yards` : ''}`, state.club.archery && `archery ${state.club.archery}`, state.club.pops && `pop-ups ${state.club.pops}`, ...Object.entries(state.club.skeet).map(([n, v]) => `skeet ${v}/${n}`), state.club.run && `${state.club.run} clays in a row`].filter(Boolean).join(' · ') || 'Nothing hit yet' : 'Rifles, bows and skeet, out in the country on every map (🏹)', !!state.club)
      + li('Paintball', state.club?.paint ? Object.values(PAINT_COURSES).flatMap(c => [['ffa', 'free-for-all'], ['team', 'team deathmatch']].map(([m, n]) => [recKey(m, c), c.id === 'yard' ? n : `${c.name}, ${n}`])).filter(([k]) => state.club.paint[k]).map(([k, n]) => `${n}: won ${state.club.paint[k].won} of ${state.club.paint[k].played}, best ${state.club.paint[k].best} tags`).join(' · ') : 'Not played yet: 🎨 on the map', !!state.club?.paint)
      + li('Kendama', `${kendamaDone(state).length}/${TRICKS.length} learned: ${TRICKS.filter(t => state.kendamaDone.includes(t[0])).map(t => t[1]).join(', ') || 'none yet'}`
        + ` · best line ${state.kendamaBest?.line ?? 0} · best moshikame ${state.kendamaBest?.mosh ?? 0}`, state.kendama >= TRICKS.length)
      + (() => {                              // fishing: what has been caught, the biggest of each
        const fs = state.fishing ??= freshFishing(), kinds = Object.entries(fs.caught).filter(([id]) => FISH[id] && !FISH[id].isles);
        return li(`Fishing · ${kinds.length}/${FISH_IDS.length} kinds`, fs.total ? `${fs.total} caught: ` + kinds.map(([id, c]) => `${FISH[id].name} ${sayLen(c.best)}${c.trophy ? ' (trophy)' : ''}`).join(', ')
          + (fs.lunkers.length ? ` · and ${fs.lunkers.join(', ')}` : '') : 'Nothing yet. Stop by any water with a rod and press Enter', kinds.length === FISH_IDS.length)
          + (() => { const got = SOME_IDS.filter(id => fs.caught[id]), left = SOME_IDS.filter(id => FISH[id].here && !got.includes(id));
            return li(`Fish of some islands · ${got.length}/${SOME_IDS.length}`, (got.length ? got.map(id => `${FISH[id].name} ${sayLen(fs.caught[id].best)}${fs.caught[id].trophy ? ' (trophy)' : ''}`).join(', ') : 'None yet')
              + (left.length ? `. Still to catch on ${MAPS[MAP_ID].name}: ${left.map(id => `${FISH[id].name}${FISH[id].run ? ` (${MONTH_NAMES[FISH[id].run[0]]} to ${MONTH_NAMES[FISH[id].run[1]]})` : ''}`).join(', ')}` : ''), got.length === SOME_IDS.length); })()
          + li('Rods', (yours(state, 'rods').map(id => RODS[id].name).join(', ') || 'None yet') + ` · ${Object.keys(RODS).length - fs.rods.length} more to find or buy`, fs.rods.length > 1);
      })()
      + (() => {                              // birding: the life list, seen or heard (birds.js)
        const list = state.birds ?? {}, n = listCount(state), where = { woods: 'woods', edge: 'woods\' edges', meadow: 'meadows', town: 'town', water: 'water', big: 'big water', high: 'high ground', rock: 'rock' };
        const when = sp => sp.night ? 'after dark' : sp.months[0] === 0 && sp.months[1] === 11 ? 'all year' : `${MONTH_NAMES[sp.months[0]]} to ${MONTH_NAMES[sp.months[1]]}`;
        const drawn = hasKit(state, 'notebook') ? [...BIRD_IDS, ...LOCAL_IDS, ...MORE_IDS].filter(id => list[id]?.note) : null;   // the field notebook (fieldkit.js): a drawing each
        return (drawn ? head(`Field notebook · ${drawn.length} drawn`) + (drawn.length ? `<li style="display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;list-style:none">${drawn.map(id => `<figure style="margin:0;padding:8px;background:#f3ecd9;color:#3b342c;border-radius:4px;text-align:center;font-size:11px;line-height:1.3">${sketch(BIRD[id])}<b style="display:block;font-size:12px">${BIRD[id].name}</b>${noteLine(list[id].note, MONTH_NAMES)}</figure>`).join('')}</li>` : li('Empty so far', 'The next bird you name goes in it, with the place and the weather', false)) : '')
          + head(`Birds · ${n}/${BIRD_IDS.length} on the life list`)
          + li('Binoculars', `${yours(state, 'glass').map(id => BINOCULARS[id].name).join(', ') || 'None yet'}. From the bag on foot: hold a bird in the middle to name it. A bird in a photo counts too, and one heard singing close by while you are stopped. The whole list pays ${LIST_SET} caps`, n === BIRD_IDS.length)
          + BIRD_IDS.map(id => { const sp = BIRD[id], e = list[id];
            return li(`${sp.name}${e?.seen ? '' : e?.heard ? ' · heard' : ''}`, `${sp.marks}. Listen for ${sp.song}. ${Object.keys(sp.where).map(k => where[k]).join(', ').replace(/^./, c => c.toUpperCase())}; ${when(sp)}`, e?.seen ? true : e?.heard ? null : false); }).join('')
          + head(`Birds of one island · ${localCount(state)}/${LOCAL_IDS.length}`)
          + li('Each lives on one island and nowhere else', `${LOCAL_PAY} caps for each you see, ${LOCAL_SET} more for all of them`, localCount(state) === LOCAL_IDS.length)
          + LOCAL_IDS.map(id => { const sp = BIRD[id], e = list[id];
            return li(`${MAPS[sp.isle].name}: ${sp.name}${e?.seen ? '' : e?.heard ? ' · heard' : ''}`, `${sp.marks}. Listen for ${sp.song}. ${when(sp).replace(/^./, c => c.toUpperCase())}`, e?.seen ? true : e?.heard ? null : false); }).join('')
          + head(`Farther birds · ${moreCount(state)}/${MORE_IDS.length}`)
          + li('On the water, over it, after dark and in the snow; each on the islands it suits', `${MORE_PAY} caps for each you see, ${MORE_SET} more for all of them`, moreCount(state) === MORE_IDS.length)
          + MORE_IDS.map(id => { const sp = BIRD[id], e = list[id], isles = sp.isles.filter(m => OPEN.includes(m)).map(m => MAPS[m].name);
            return li(`${sp.name}${e?.seen ? '' : e?.heard ? ' · heard' : ''}`, `${sp.marks}. Listen for ${sp.song}. ${isles.length > 6 ? `${isles.length} islands` : isles.join(', ')}${isles.length > 6 ? isles.includes(MAPS[MAP_ID].name) ? ', this one too' : ', not this one' : ''}; ${when(sp)}`, e?.seen ? true : e?.heard ? null : false); }).join('');
      })()
      + (() => {                              // the field guide: every plant stood by or picked, and the larder (forage.js)
        const book = state.flora ?? {}, n = known(state), got = state.foraged ?? {}, kinds = Object.keys(EDIBLE).filter(k => !EDIBLE[k].as), found = kinds.filter(k => got[k]);
        return head(`Field guide · ${n}/${GUIDE_KEYS.length} plants and mushrooms`)
          + li('How it fills', `On foot, stand still by anything growing and you learn its name. Every ${GUIDE_STEP} kinds pays ${GUIDE_PAY} caps. This is a game's guide: never eat a real mushroom or berry on its word`, n === GUIDE_KEYS.length)
          + li(`Foraged · ${found.length}/${kinds.length} kinds`, found.length ? found.map(k => `${EDIBLE[k].one}${got[k] > 1 ? ` ×${got[k]}` : ''}`).join(', ') : 'Nothing yet. Berries, mushrooms, greens and nuts grow a step or two off the trails, each in its own months; what you pick is in the bag, under Food', found.length === kinds.length)
          + GUIDE.map(g => { const have = g.keys.filter(k => book[k]); return li(`${g.name} · ${have.length}/${g.keys.length}`, have.length ? '' : 'None yet', have.length === g.keys.length)
            + have.map(k => { const e = entry(k), pick = kinds.find(i => `p.${EDIBLE[i].plant}` === k), w = pick && EDIBLE[pick].when; return li(e.name, `${e.latin}. ${e.note}${e.poison ? ' Poisonous.' : ''}${w ? ` To pick ${w[1] - w[0] >= 12 ? 'all year' : `${MONTH_NAMES[(Math.floor(w[0]) % 12 + 12) % 12]} to ${MONTH_NAMES[(Math.ceil(w[1]) - 1) % 12]}`}.` : ''}`, true); }).join(''); }).join('');
      })()
      + (() => {                              // pressed flowers: the first of each thing picked, and each wildflower learned (pressed.js)
        const all = pressedOf(state), picked = all.filter(q => q.id).length;
        return head(`Pressed · ${picked}/${PRESSED} picked${all.length > picked ? `, ${all.length - picked} wildflowers` : ''}`)
          + (all.length ? '' : li('Nothing between these pages yet', 'The first of everything you pick is kept here, with where and when'))
          + all.map(q => { pictureOf(`pressed|${q.key}`, () => pressing(q));
            return `<li class="tile pressed">${pic('pressed', q.key)}<b>${esc(q.name)}</b><small>${esc([MAPS[q.map]?.name, MONTH_NAMES[q.month]].filter(Boolean).join(', '))}</small></li>`; }).join('');
      })()
      + li(`Dominoes with ${TABLES.map(t => t.rival).join(', ').replace(/, ([^,]*)$/, ' and $1')}`, state.dominoes ? `Won ${state.dominoes.won}, lost ${state.dominoes.lost}${state.dominoes.drawn ? `, drawn ${state.dominoes.drawn}` : ''}` : `Not played yet: the table outside the café${TABLES.length > 1 ? `, or ${TABLES.length - 1} porches round the hamlets` : ''}`, state.dominoes?.won > 0)
      + li(`Nights out · ${camp(state).nights}`, `Campsites slept at ${camp(state).sites.length}/${CAMPSITES.length}`
        + (camp(state).sites.length ? ': ' + CAMPSITES.filter(c => camp(state).sites.includes(c.key)).map(c => c.name).join(', ') : '') + (camp(state).wild ? ` · ${camp(state).wild} wild camps` : '')
        + (camp(state).shelter ? '' : ' · a shelter and a sleeping bag from a workshop with coffee, or the co-op'), camp(state).sites.length === CAMPSITES.length)
      + (() => {                              // the riders you've hung out with (sesh.js): who they are, and how well you know them
        const known = ROSTER.map((r, i) => [r, i]).filter(([r]) => state.mates?.[r.id]?.met > 0).sort(([a], [b]) => mate(state, b.id).n - mate(state, a.id).n);
        if (!known.length) return head('Riders you know') + li('Nobody yet', 'Stop by a rider going past, or walk up to one, and hang out: share a beer or a smoke, swap, pass one round, shoot cans', false);
        return head(`Riders you know · ${known.length}/${ROSTER.length}`) + known.map(([r, i]) => {
          const P = profile(r, i), m = mate(state, r.id), l = level(state, r.id), next = LEVELS[l + 1];
          return li(`${r.name} · ${LEVELS[l][1]}`, `From ${P.from}, into ${P.into}. ${P.beer ? `Drinks ${BEERS[P.beer].short}` : "Doesn't drink"}, ${P.smoke ? `smokes ${SMOKES[P.smoke].name}` : "doesn't smoke"}${P.weed ? ', tokes' : ''}.${l >= 2 || state.gifts?.[r.id]?.fave ? ` Loves: ${SNACKS[P.snack].name}.` : ''}${state.gifts?.[r.id]?.never ? ` Never: ${SNACKS[P.never].name}.` : ''}`
            + ` ${m.met} hang${m.met > 1 ? 's' : ''}, ${m.given} given, ${m.got} got, ${m.passed} passed round${m.shot ? `, cans ${m.won}/${m.shot}` : ''}${next ? ` · ${next[0] - m.n} more to ${next[1].toLowerCase()}` : ''}${P.keep ? (m.kept ? ' · gave you something of theirs' : ' · best mates get something of theirs') : ''}`, l >= 4 ? true : l >= 2 ? null : false);
        }).join('');
      })()
      + (() => {                              // anybody else you've given something: what you have noticed (likes.js)
        const all = Object.entries(state.gifts ?? {}).map(([key, g]) => {
          const [map, id] = key.split(':'), L = LIKES[key], who = id ? LOCALS[map]?.find(a => a.id === id)?.who : REGULARS.find(p => p.id === key)?.name;
          return L && who && [who, id ? MAPS[map].name : 'On every island', [g.fave && `Loves: ${SNACKS[L.snack].name}`, g.never && `Never: ${SNACKS[L.never].name}`, g.only && `Smokes only ${SMOKES[L.smoke].name}`, g.n && `${g.n} given`].filter(Boolean).join(' · '), !!g.fave];
        }).filter(Boolean);
        return all.length ? head('What people like') + all.map(([who, where, what, on]) => li(`${who} · ${where}`, what, on)).join('') : '';
      })()
      + head('Ride journal')
      + state.journal.filter(r => r.km >= 0.05).slice(0, 10).map((r, i) => li(`${i ? r.date : 'Today, this ride'} · ${US.miles(r.km * 1000)} miles`,
        `${US.feet(r.climb)} climbed · top ${US.kmhToMph(r.top)} mph · ${Math.round(r.mins)} min moving${r.trails.length ? ' · ' + r.trails.slice(0, 6).join(', ') + (r.trails.length > 6 ? ` and ${r.trails.length - 6} more` : '') : ''}`, null)).join('');
  }

  // The heading names the bike on screen, tried-on part and all.
  function showName() {
    if (lone && peek?.alone) {
      const q = partAt(peek.slot, peek.id);
      el.title.textContent = [q.year, title(q)].filter(Boolean).join(' ');
      return void (el.sub.textContent = `${placeLabel(peek.slot)} · by itself, not on your bike`);
    }
    const run = running(), on = resolve(run?.build ?? shown());
    el.title.textContent = [on.frame.year, title(on.frame)].filter(Boolean).join(' ');
    el.sub.textContent = run && !S.toFit(run).length ? `in your garage · ${on.frame.size} frame · ${on.tyres.size} · ${on.drivetrain.speeds}` : run ? `${peek ? 'Preview · ' : ''}in the stand at home · ${S.toFit(run).length} to fit` : `${peek ? 'Preview · ' : ''}${on.frame.size} frame · ${on.tyres.size} · ${on.drivetrain.speeds}`;
  }

  // Their bike's parts, by the areas yours are kept in.
  function theirs({ build, whose }) {
    const p = resolve(build), tile = of => {
      const part = partAt(of, build[of]);
      if (!part || part.id === 'none') return '';
      const notes = [placeLabel(of), detail(of, part, build), of !== 'paint' && !state.free && owns(of, part.id) && 'you have one'];
      return `<li class="tile" data-theirs="${of}">${of === 'paint' ? `<i style="background:#${(part.color ?? p.frame.color).toString(16).padStart(6, '0')}"></i>` : pic(of, part.id, p.frame)}<b>${title(part)}</b><small>${notes.filter(Boolean).join(' · ')}</small></li>`;
    };
    showName();
    el.where.textContent = 'Every part on it';
    el.slots.innerHTML = `<b>${esc(whose)}</b>`;
    ui.dataset.tab = 'guest';
    ui.dataset.page = '';
    el.parts.innerHTML = AREAS.map(([, name, places]) => [name, places.map(tile).join('')]).filter(([, tiles]) => tiles).map(([name, tiles]) => `<li class="head">${name}</li>${tiles}`).join('');
    drawnAt = '';
    showStats(build);
    showFocus(false);
    wantPictures();
  }
  // Up to one of those parts on the bike; picked again, or one that isn't drawn apart (the frame, the chain), the whole bike.
  function closer(of) {
    const at = guest.at !== of && stops().find(q => q.of === of);
    if (at) goTo(at); else { wholeBike(); say(placeLabel(of), title(resolve(guest.build)[of])); }
    showBar();
  }

  function refresh() {
    rested = false; settleSizes(state);
    if (guest) return theirs(guest);
    if (needing?.bike >= 0 && !keptHere() || needing?.loop >= 0 && !state.garage?.[needing.loop]) { needing = null; rebuild(); }   // undone from under it
    if (peek?.rest) { peek = null; rebuild(); }
    const build = getBuild(), p = resolve(build), gear = gearing(p);
    for (const g of state.got) if (g.fresh && partAt(g.slot, g.id) && build[placed(g.slot, partAt(g.slot, g.id))] === g.id) delete g.fresh;   // on the bike: no longer news
    showName();
    el.where.textContent = needing ? where : slot === 'bike' ? place ? placeLabel(place) : AREAS.find(([id]) => id === area)[1] : { kit: 'Rider', carried: 'Carried', book: 'Book' }[slot] ?? where;
    el.purse.innerHTML = `<span class="caps">${state.caps} caps</span>`;
    el.free.checked = state.free;
    if ((slot === 'shop' && shop < 0) || (slot === 'garage' && !garage)) slot = 'bike';
    // Fitting a part can reorder a list: the highlight stays on the part it was on.
    const held = drawnAt === spot() && rows()[focus]?.classList.contains('tile') ? rows()[focus].dataset : null;
    el.slots.innerHTML = (slot === 'book' ? [['book', 'Trophies and records']] : [['bike', 'Bike'], ...(shop >= 0 ? [['shop', 'Shop']] : []), ...(garage ? [['garage', 'Garage']] : []), ['kit', 'Rider'], ['carried', 'Pack'], ...(tools() ? [['tools', 'Tools']] : [])]).map(([id, label]) =>
      `<button data-slot="${id}" class="${id === slot ? 'on' : ''}">${label}</button>`).join('');
    ui.dataset.tab = slot;
    ui.dataset.page = slot === 'bike' ? area : '';
    ui.classList.toggle('offbike', offBike() || slot === 'kit' && !needing && !guest);      // clothes are looks only: no ride numbers there either
    ui.classList.toggle('placed', slot === 'bike' && !!place && !needing);
    ui.classList.toggle('unnamed', !guest && !needing && (slot === 'kit' || slot === 'bike' && place === 'frame'));      // the bike's name would lie on your head, or on the saddle over the frame's own card
    showTab();
    // One row of the list. Parts not found yet are greyed out, and so are parts that can't go on this
    // bike (wrong wheel size, hub fitting or bar) or would need another part you haven't found; the
    // row says why. Owned parts show their condition and can be tuned up with a kit.
    // Where a part stands: whether you have it (or it is in reach at home), and what stops it going on.
    const standOf = (of, part) => {
      const near = home && !state.free && of !== 'paint' && !owns(of, part.id) ? S.source(state, of, part.id) : null;   // at home the kept bikes are in reach
      const have = owns(of, part.id) || !!near, on = build[of] === part.id && !S.offOf(state).includes(of), stand = standing() && REAL.includes(of), wear = state.free || of === 'paint' ? 1 : state.owned[of][part.id] ?? (near ? state.garage[near.i].parts.find(([q]) => q === near.slot)[2] : 1);
      const size = have && !on && (SIZED.includes(of) ? wrongSize(state, of, part.id, p.frame.wheel) : of === 'frame' && !stand && state.sized && misSized(state, swapFrame(build, part.id))?.join(': '));
      const misfit = (stand && have && !on ? S.stops(state, of, part.id) : on ? null : why(of, part, build)) || size, how = !stand && !on && !misfit && of !== 'paint' && of !== 'frame' ? doing(build, of, part.id, owns) : null, lacking = have ? how?.need ?? (!stand && !misfit && build[of] !== part.id ? needs(build, of, part.id, owns) : []) : [];
      const stop = misfit || (lacking.length ? `needs ${lacking.map(q => SLOTS[q].toLowerCase()).join(' and ')} you haven't found` : '');
      return { near, have, on, wear, stop, but: how?.but };
    };
    // A spare that one of your builds is counting on says so.
    const aside = (of, id, frame = standing() ? build.frame : '') => { const n = !state.free && state.aside?.length && of !== 'paint' && of !== 'frame' && id !== 'none' ? S.asideFor(state, of, id, frame) : ''; return n && `set aside for the ${esc(n)}`; };
    const row = (of, part, when) => {
      const { near, have, on, wear, stop, but } = standOf(of, part);
      const pp = of === 'frame' && have && paperOf(part.id);
      const notes = [when, !stop && but && `<em class="but">Goes on, but not well.</em> ${esc(but)}`, near && `on the ${esc(state.garage[near.i].name)}${state.garage[near.i].rode ? ' you came on: it gets this back, or a spare, when you leave' : ': comes off that bike'}`, !near && aside(of, part.id), works(of, part), detail(of, part, build), stop || (!have ? ((state.wheelsets ?? []).some(w => w.parts.some(([s, id]) => s === of && id === part.id)) ? 'on a kept wheelset'
        : (state.garage ?? []).some(g => g.parts.some(([s, id]) => s === of && id === part.id)) ? 'on a bike in your garage' : 'not found yet') : wear < 1 ? 'used' : ''), pp && pp.short];
      return `
      <li data-part="${part.id}" data-in="${of}" data-why="${stop.replace(/"/g, '&quot;')}" data-spec="${esc([works(of, part), detail(of, part, build)].filter(Boolean).join(' · '))}"${!stop && but ? ` data-but="${esc(but)}"` : ''} data-notes="${esc(notes.filter((q, i) => q && ![1, 4, 5].includes(i)).join(' · '))}"${pp ? ` data-papers="${esc(paperLines(pp).slice(1).map(esc).join('<br>'))}"` : ''}${lore(part)} class="tile ${on ? 'on' : ''} ${have && !stop ? '' : 'locked'}">
        ${of === 'paint' ? `<i style="background:#${(part.color ?? p.frame.color).toString(16).padStart(6, '0')}"></i>` : pic(of, part.id)}
        ${on ? `<em class="stamp">${of === 'headlamp' ? 'On your head' : 'On the bike'}</em>` : freshOf(of, part.id) ? '<em class="stamp">New</em>' : ''}
        <b>${title(part)}</b><small>${notes.filter(Boolean).join(' · ')}</small>
      </li>`;
    };
    // The saddlebag: what is being carried. Parcels take room, set by the rack or basket.
    const carry = roomOf(state, bagRoom(p)), used = state.parcels.reduce((n, q) => n + q.size, 0), pct = c => c < 1 ? 'used' : 'new';
    const partOf = (of, id) => PARTS[of]?.find(q => q.id === id);
    // A row at the counter; one with a part (of, id) is a tile with its picture.
    const item = (attrs, button, can, name, note, of, id, cond, on, has) =>
      `<li ${attrs}${of ? lore(partOf(of, id)) : ''} class="${of ? 'tile' : ''} ${can ? '' : 'locked'}">${of ? pic(of, id, on, has) : ''}${button ? `<button ${/ · \d+$/.test(button) ? 'class="price" ' : ''}${can ? '' : 'disabled'}>${button}</button>` : ''}<b>${name}</b><small>${note}</small></li>`;
    const head = text => `<li class="head">${text}</li>`, none = text => `<li class="none"><small>${text}</small></li>`;
    // Parts that go on but don't work well together, shown on the tabs they concern.
    const warnings = () => gear.notes.length && !standing() ? head('Fits, but') + gear.notes.map(none).join('') : '';
    const trueNow = state.free ? 1 : state.true ?? 1;
    const toolNote = () => {
      const k = kitOf(state), tl = tubeless(state);
      return (k.roll ? `Tool roll: multitool, levers, pump, chain tool, spoke key · ${k.tubes} tubes, ${k.patches} patches, ${k.links} quick links, ${k.spokes} spokes, ${k.plugs} plugs` : `No tool roll: a breakdown out on the trail means a walk to a workshop. They sell them.${k.tubes ? ` ${k.tubes} spare tube${k.tubes > 1 ? 's' : ''} carried.` : ''}`)
        + (k.sealant || k.valves ? ` · ${k.sealant || 0} bottle${k.sealant === 1 ? '' : 's'} of sealant, ${k.valves || 0} pair${k.valves === 1 ? '' : 's'} of tubeless valves` : '')
        + (tl ? ` · Tubeless (${tl.kind === 'ready' ? 'tubeless-ready' : 'split tube'}), sealant ${tl.sealant > 0 ? `good for ${US.miles(tl.sealant, 0)} miles` : 'dried out: get it topped up'}` : '');
    };
    // Carried (Finn, 2026-12-21: "an option for just like on the person versus the bike. Like I should be able to look at my camera and
    // fishing rods and stuff"): everything you carry, on you (pockets, backpack) and on the bike (each rack and bag), each thing opened
    // out into what it holds. Where each rides is the Pack view's (packview.js), which opens first; picking a camera, binoculars, rod, lure, disc or
    // slingshot makes it the one you use.
    const carriedRows = () => {
      const list = packed(state, p), g = { ...state.gear, discs: yours(state, 'discs'), slings: yours(state, 'slings') }, fs = state.fishing ?? freshFishing(), vids = yours(state, 'vids'), r = x => +x.toFixed(2);
      const lb = f => US.pounds(list.filter(f).reduce((n, t) => n + t.kg, 0), 1);
      // A plain list (Finn, 2026-12-21: "just go for like list format ... keep some emojis, keep some stats for the disks"): each thing a
      // row, what it holds indented under it, the one in hand ticked.
      const row = (attrs, e, name, note, on) => `<li ${attrs} class="${on ? 'on' : ''}" style="padding-left:28px"><b>${e} ${esc(name)}${on ? ' ✓' : ''}</b><small>${esc(note)}</small></li>`;
      const group = (name, ids) => `<li class="none group">${name} · ${ids.length}</li>`;      // discs and things to shoot with, by kind (gear.js)
      const cap = s => s[0].toUpperCase() + s.slice(1);
      const cam = yours(state, 'cams'), glass = yours(state, 'glass');
      const camNow = cam.includes(g.cam) ? g.cam : cam.at(-1), glassNow = glass.includes(g.bino) ? g.bino : glass.at(-1);
      const slingNow = (g.slings ?? []).includes(g.sling) ? g.sling : (g.slings ?? []).at(-1);
      const L = locker(state), gun = L.rifles.length + L.shotguns.length === 1 ? RIFLES[L.rifles[0]] ?? SHOTGUNS[L.shotguns[0]] : null;   // a lone rifle or shotgun goes by its name
      const inside = t => {
        if (t.key === 'rod') return yours(state, 'rods').filter(id => RODS[id]).map(id => row(`data-carry="rod|${id}"`, '🎣', RODS[id].name, `${RODS[id].kind === 'spin' ? 'Spinning' : RODS[id].kind === 'fly' ? 'Fly rod' : 'Tenkara'}, ${RODS[id].line} lb line`, id === fs.rod)).join('')
          + Object.entries(fs.lures ?? {}).filter(([id, n]) => n > 0 && LURES[id]).map(([id, n]) => row(`data-carry="lure|${id}"`, LURES[id].bait ? '🪱' : LURES[id].on === 'spin' ? '🪝' : '🪰', `${LURES[id].name} ×${n}`,
            rodTakes(fs.rod, id) ? 'Fits the rod in hand' : `For a ${LURES[id].on === 'spin' ? 'spinning' : 'fly'} rod`, id === fs.lure)).join('');
        if (t.key === 'discs') return grouped(DISC_GROUPS, (g.discs ?? []).filter(id => DISCS[id]).sort(bySpeed)).map(([name, ids]) => group(name, ids) + ids.map(id => row(`data-carry="disc|${id}"`, '🥏', DISCS[id].name, `${cap(DISCS[id].kind)} · flight ${DISCS[id].flight}`, id === g.disc)).join('')).join('');
        if (t.key === 'slings' && (g.slings ?? []).length > 1) return grouped(ARM_GROUPS, (g.slings ?? []).filter(id => SLINGS[id])).map(([name, ids]) => group(name, ids) + ids.map(id => row(`data-carry="sling|${id}"`, slingIcon(SLINGS[id]), SLINGS[id].name, slingNote(SLINGS[id]), id === slingNow)).join('')).join('');
        if (t.key === 'longguns' && L.rifles.length + L.shotguns.length > 1) return (L.rifles.length ? group('Rifles', L.rifles) : '') + L.rifles.map(id => row(`data-carry="rifle|${id}"`, '🎯', RIFLES[id].name, rifleNote(RIFLES[id]), id === inUse(L.rifles, L.rifle))).join('')
          + (L.shotguns.length ? group('Shotguns', L.shotguns) : '') + L.shotguns.map(id => row(`data-carry="shotgun|${id}"`, '🟠', SHOTGUNS[id].name, shotgunNote(SHOTGUNS[id]), id === inUse(L.shotguns, L.shotgun))).join('');
        if (t.key === 'camera' && cam.length > 1) return cam.map(id => row(`data-carry="cam|${id}"`, '📷', CAMERAS[id].name, cap(CAMERAS[id].kind), id === camNow)).join('');
        if (t.key === 'video' && vids.length > 1) return vids.map(id => row(`data-carry="vid|${id}"`, '📹', VIDEO[id].name, cap(VIDEO[id].kind), id === videoOf(state))).join('');
        if (t.key === 'glass' && glass.length > 1) return glass.map(id => row(`data-carry="glass|${id}"`, '🔭', BINOCULARS[id].name, cap(BINOCULARS[id].kind), id === glassNow)).join('');
        return '';
      };
      // What a thing is called on its own row: a lone camera or pair of binoculars by its name.
      const label = t => t.key === 'camera' && cam.length === 1 ? CAMERAS[cam[0]].name : t.key === 'video' && vids.length === 1 ? VIDEO[vids[0]].name : t.key === 'glass' && glass.length === 1 ? BINOCULARS[glass[0]].name
        : t.key === 'slings' && g.slings?.length === 1 && SLINGS[g.slings[0]] ? SLINGS[g.slings[0]].name
        : t.key === 'longguns' && gun ? gun.name
        : t.key === 'trailtools' ? [['saw', 'Pocketboy saw'], ['mcleod', 'McLeod'], ['hammer', 'Hammer'], ['wrench', 'Wrench'], ['axe', 'Small Forest Axe'], ['loppers', 'Loppers'], ['spade', 'Spade'], ['hatchet', 'Hatchet']].filter(([id]) => state.tools?.[id]).map(([, n]) => n).join(', ') : t.name;
      const emoji = t => t.part ? t.part.slot === 'cloth' ? '👕' : '🔩' : ({ rod: '🎣', discs: '🥏', slings: '🪨', longguns: '🎯', camera: '📷', video: '📹', glass: '🔭', kendama: '🪀', trailtools: '🪓', tools: '🧰', beer: '🍺', smokes: '🚬', coffee: '☕', lube: '🧴', shelter: '⛺', bed: '🛏️', water: '🚰', food: '🍜', cooler: '🧊', chair: '🪑', oru: '🛶', parcel: '📦' })[t.key.split(':')[0]] ?? '🎒';
      const thing = t => {
        const here = t.at === 'back' ? 'Backpack' : t.at === 'pocket' ? 'Pocket' : cap(placeName(t.at));
        return item('', '', true, `${emoji(t)} ${esc(label(t))}`, `${here}${t.size ? ` · ${t.size} space${t.size > 1 ? 's' : ''}` : ''}${t.kg ? ` · ${US.pounds(t.kg, 1)}` : ''}${t.part ? ' · found: off the bike at the next workshop or home' : ''}`) + inside(t);
      };
      const mine = list.filter(t => onYou(t.at)), theirs = list.filter(t => !onYou(t.at) && t.at !== 'house'), away = list.filter(t => t.at === 'house');
      const out = outside();
      return (out.length ? head(out.some(o => o.id === 'steed') ? out.length > 1 ? 'Skis, boards and your steed' : 'Your steed' : out.every(o => o.id === 'whistle') ? 'In your pocket' : 'Skis and boards') + out.map((o, i) => item(`data-out="${i}"`, o.use ? o.use : o.id === 'steed' ? o.on ? 'Send home' : 'Whistle' : o.on ? 'Take off' : o.id === 'ski' ? 'Put on' : 'Get on', !!o.can, `${o.icon} ${esc(o.name)}`, o.note)).join('') : '')
        + head(`On you · ${lb(t => onYou(t.at))}`)
        + (mine.length ? mine.map(thing).join('') : none('Nothing but the phone: it all rides on the bike.'))
        + head(`On the bike · ${lb(t => !onYou(t.at) && t.at !== 'house')}`)
        + (theirs.map(thing).join('') || none('Nothing in the bags.'))
        + (away.length ? head('At your house') + away.map(t => item('', '', true, `${emoji(t)} ${esc(label(t))}`, 'No room on the bike, or left there by you')).join('') : '');
    };
    // Everything to drink, smoke or eat, a row a kind. Its button has it in your own hand here (benchhand.js), a sip or a drag at a
    // time as everywhere; what is cooked says where that is done.
    const larder = () => {
      const K = pantry(state), LIST = [['beer', '🍺', BEERS, 'Drink', 'can'], ['smoke', '🚬', SMOKES, 'Smoke', 'cig'], ['snack', '🍫', SNACKS, 'Eat', 'bite'], ['coffee', '🥤', COFFEES, 'Drink', 'cup']];
      const rows = LIST.flatMap(([what, e, all, verb, left]) => {
        const list = kinds(state, what), open = state[left] > 0 ? state.now?.[what] : null;
        if (open && !list.some(([id]) => id === open)) list.unshift([open, 0]);
        return list.map(([id, n]) => { const k = all[id] ?? {};
          return item(`data-have="${what}|${id}"`, verb, true, `${k.vape ? '💨' : k.weed ? '🌿' : e} ${esc(k.short ?? k.name ?? id)}${n ? ` ×${n}` : ''}`, `${id === open ? `Open now, ${Math.round(state[left] * 100)}% left · ` : ''}${k.weed ? 'Gets you high: snacks count double' : what === 'beer' ? `${k.abv}% · ${k.pour ? k.say : 'a bit of buzz, the aim wobbles'}` : what === 'smoke' ? 'A steadier aim, a little less sprint' : what === 'snack' ? `${k.bites} bites · sprint legs back` : `${k.sips} sips · more power for a few minutes`}`); });
      });
      const cooked = meals(state).map(([id, n]) => item('', '', true, `${id === 'fish' ? '🐟' : '🍜'} ${esc(SNACKS[id].name)}${n > 1 ? ` ×${n}` : ''}`, 'Cooked off the bike: your bag, Food and smokes'));
      // The weed and the rolling things: Roll goes to the card of what can be made, off the bike (activities.openRoll).
      const kit = [K.weed > 0 && [`🌿 ${grams(K.weed)} of ${esc(strainOf(state).name)}`, 'Roll a joint or a spliff, or pack a bowl'], K.tobacco > 0 && ['👝 Night Ferry tobacco', `Enough to roll about ${K.tobacco} more`],
        ...Object.keys(PAPERS).map(z => papersOf(state, z) > 0 && [`🧻 ${PAPERS[z].name} papers ×${papersOf(state, z)}`, `${PAPERS[z].mm} mm long`]), K.tips > 0 && [`🧷 Filter tips ×${K.tips}`, 'One goes in each thing you roll'],
        K.grinder && ['⚙️ Grinder', 'Joints and spliffs roll in about half the time'], K.pipe && ['🫧 Glass pipe', 'Packs a bowl']].filter(Boolean).map(([name, note]) => item('data-roll="1"', 'Roll', true, name, `${note} · off the bike`));
      const brew = Object.entries(BREWERS).filter(([id, k]) => k.price && K[id]).map(([, k]) => item('', '', true, `${k.icon} ${k.name}`, 'Makes coffee off the bike, sat down with the stove: your bag, Food and smokes'));
      return head('Food and smokes') + ([...rows, ...cooked, ...brew, ...kit].join('') || none('Nothing: the corner store has all of it.'));
    };
    const bag = () => head(`Bags ${used}/${carry === Infinity ? '∞' : carry} · ${state.lube} lube${summary(state, p) ? ' · ' + summary(state, p) : ''}`)
      + none(toolNote())
      + (state.trouble ? none(`⚠ ${troubleName(state.trouble)[0].toUpperCase() + troubleName(state.trouble).slice(1)}: stop by the trail and press Enter (Triangle) to fix it, or a workshop sorts it.`) : '')
      + (trueNow < 0.995 ? none(`Wheels ${Math.round(trueNow * 100)}% true${trueNow < 0.85 ? ': rubbing the brake pads. Any workshop can true them.' : '.'}`) : '')
      + (tubeless(state) && kitOf(state).sealant > 0 && tubeless(state).sealant < SEALANT_LASTS * 0.9
        ? item('data-supply="topup"', 'Use', kitOf(state).roll, 'Top up the sealant', kitOf(state).roll ? `A bottle from the bag: good for ${US.miles(SEALANT_LASTS, 0)} miles again · ${kitOf(state).sealant} carried` : 'You need a tool roll (the pump and a valve core tool)') : '')
      + (state.lubed > 0 ? none(`Chain lubed for another ${US.miles(state.lubed)} miles.`)
        : state.lube ? item('data-supply="uselube"', 'Use', true, 'Lube the chain', `A little easier to pedal for ${US.miles(LUBE_LASTS)} miles`) : '')
      + state.parcels.map(q => item('', '', true, `${nameIt(q)[0].toUpperCase()}${nameIt(q).slice(1)} for ${nameOf(q.to, state)}`, `size ${q.size} · pays ${q.pay} caps on delivery`)).join('');
    // Camping (overnighters): a shelter, a sleeping bag, a chair. In No Hurry what won't fit the bags now is still sold, and waits at your house until bigger ones go on.
    const campShop = () => {
      const c = camp(state), fits = (key, more) => packed({ ...state, pack: {}, camp: { ...c, ...more } }, p).find(t => t.key === key)?.at !== 'house', wait = ' · no room for it on the bike now: it would wait at your house';
      return Object.entries(SHELTERS).filter(([id]) => id !== c.shelter).map(([id, sh]) => item(`data-camp="${id}"`, `Buy · ${sh.price}`, state.caps >= sh.price, sh.name,
          `${sh.note} · takes ${sh.room} space${sh.room > 1 ? 's' : ''}${c.shelter ? `; your ${SHELTERS[c.shelter].name} goes back on the shelf` : ''}${fits('shelter', { shelter: id }) ? '' : wait}`)).join('')
        + Object.entries(SLEEPING).filter(([id]) => id !== bagId(state)).map(([id, b]) => item(`data-camp="bag:${id}"`, ownsBag(state, id) ? 'Pack it' : `Buy · ${b.price}`, ownsBag(state, id) || state.caps >= b.price, b.name,
          `${ownsBag(state, id) ? 'Yours, in place of the one you have with you' : b.note} · takes ${b.room || 'no'} space${b.room === 1 ? '' : 's'}${fits('bed', { bag: id }) ? '' : wait}`)).join('')
        + Object.entries(CHAIRS).filter(([id]) => id !== c.chair).map(([id, ch]) => item(`data-camp="chair:${id}"`, `Buy · ${ch.price}`, state.caps >= ch.price, ch.name,
          `${ch.note} · ${US.pounds(ch.kg, 1)}, packs small · sit down anywhere on foot (C or R3)${c.chair ? `; your ${CHAIRS[c.chair].name} goes back on the shelf` : ''}`)).join('')
        + none(`${CAMPSITES.length} campsites are marked on the map, far out by the water or up high. Anywhere flat off the trail will do too.`);
    };
    // The shop: this workshop's shelf, free bin, supplies, notice board and trade-in counter.
    // Tubeless: set up on the wheels as they are, with your own sealant and (on tubeless-ready rims and tyres) valves.
    // At home it costs nothing; a workshop charges a little for the work.
    const tubelessRows = (home = false) => {
      const tl = tubeless(state), k = kitOf(state), kind = tubelessKind(p.rims, p.tyres), at = home ? 'data-home="' : 'data-service="';
      const cost = home ? 0 : kind === 'ready' ? TUBELESS_PRICE : SPLIT_PRICE, top = home ? 0 : TOPUP_PRICE, label = (verb, c) => c ? `${verb} · ${c}` : verb;
      const where = home ? 'sold at the workshops, or lying about in the woods' : `sold under Supplies${kind === 'ready' && !sellsValves(WORKSHOPS[shop]?.kind) ? ' (valves at the co-op, the bike shop and the framebuilder)' : ''}, or found in the woods`;
      if (tl) return item(`${at}sealant"`, label('Top up', top), state.caps >= top && k.sealant > 0 && tl.sealant < SEALANT_LASTS * 0.9, 'Top up the sealant',
        `Tubeless (${tl.kind === 'ready' ? 'tubeless-ready' : 'split tube'}); the sealant is ${tl.sealant > 0 ? `good for another ${US.miles(tl.sealant, 0)} miles` : 'dried out and seals nothing'}`
        + (k.sealant > 0 ? ` · a bottle of yours (${k.sealant} carried)` : ` · you need a bottle of sealant: ${where}`));
      const miss = setupMissing(state, p.rims, p.tyres);
      return item(`${at}tubeless"`, label('Set up', cost), state.caps >= cost && !miss.length, kind === 'ready' ? 'Set the wheels up tubeless' : 'Split-tube tubeless',
        (kind === 'ready' ? `The ${p.rims.name} and ${p.tyres.name} are tubeless-ready: tape, your valves and your sealant. No pinch flats, most thorns seal themselves, a little faster off-road`
          : `The ${p.rims.name} and ${p.tyres.name} aren't ${p.rims.tubeless ? 'both ' : ''}tubeless-ready: a split 20" tube as rim strip (its own valve) and your sealant. It works, but it burps air on hard hits more readily`)
        + (miss.length ? ` · you need ${miss.join(' and ')}: ${where}` : ` · uses ${kind === 'ready' ? 'a bottle of sealant and a pair of valves' : 'a bottle of sealant'}`) + ' · goes if you change rims or tires');
    };
    // Complete bikes (completes.js): each a tile of the whole bike. Picking it tries it on; its buttons ride it out or send it home.
    const completeRows = () => {
      const list = bikesFor(shop, state);
      if (!list.length) return '';
      return head('Complete bikes, ready to ride') + list.map(o => {
        photoOf(`complete|${o.id}`, o.build);
        const can = !state.free && state.caps >= o.price, q = resolve(o.build), off = can ? '' : 'disabled';
        return `<li data-complete="${o.key}" class="tile ${can ? '' : 'locked'}">${pic('complete', o.id)}`
          + `<b>${esc(o.name)}</b><small>${o.full ? 'Full build · ' : ''}${esc(bikeName(o.build))} · ${pct(o.condition)} · ${esc(o.blurb)} ${[q.drivetrain.speeds, title(q.brakes), title(q.tyres)].map(esc).join(', ')}</small><button data-ride="1" ${off}>Ride it out · ${o.price}</button><button ${off}>Send it home</button></li>`;
      }).join('');
    };
    const shopList = () => {
      const W = WORKSHOPS[shop], bin = inPlace(freeBin(shop, state)), left = untold(state, 0, 0).length > 0;
      const waits = runNow(), going = S.builds(state), run = forStand ? waits : null, list = waits ? plan(state, waits.at, shop) : [], best = new Set(run ? list.filter(q => q.offer).map(q => q.offer.key) : []);
      // Whether a part goes on the bike you are shopping for, said first on its tile: ✓, or ✗ and why.
      const fits = o => {
        if (o.slot === 'frame') return '';
        const b = run ? run.at.build : build, has = sizesHere(o), wheel = has && wheelFor(b);
        if (has && !has.includes(wheel) && comesIn(o.slot, partOf(o.slot, o.id)).includes(wheel)) return `<em class="no">✗ None here in ${sizeName(wheel)}${esc(elsewhereIn(o, wheel, b))}</em> · `;
        if (!run && o.slot === 'drivetrain') return '';
        const no = run ? misfit(run.at, o.slot, o.id) : why(o.slot, partOf(o.slot, o.id), build), need = run && !no && run.at.off.includes(o.slot);
        const how = no || run && !run.at.off.includes(o.slot) ? null : run ? { need: [], but: badly(run.at, o.slot, o.id) } : doing(build, o.slot, o.id, owns);
        const but = how?.need.length ? `Goes on, but needs ${how.need.map(q => SLOTS[q].toLowerCase()).join(' and ')} you don't have</em>` : how?.but && `Goes on, but not well.</em> ${esc(how.but)}`;
        return no ? `<em class="no">✗ ${esc(no)}</em> · ` : but ? `<em class="but">${but} · ` : best.has(o.key) ? '<em class="yes">★ The one to get</em> · ' : `<em class="yes">✓ ${need ? 'Goes on, and it needs one' : 'Goes on'}</em> · `;
      };
      const common = staples(shop, state), extra = gotIn(state, shop), always = new Set(common.map(o => `${o.slot}|${o.id}`));
      const stockNote = o => { const q = partOf(o.slot, o.id), tier = story(state) && o.slot !== 'drivetrain' && tierOf(o.slot, o.id, o.condition);
        return [esc(matchNote(o)), tier === false && o.slot !== 'drivetrain' && gradeWord(o.id), tier !== false && `<span class="tier t${tier}">${TIERS[tier]}</span>`, o.gotIn ? `got in for your build${going.length > 1 ? 's' : ''}` : o.brought ? 'came in by bike' : o.always ? 'always in stock' : '', o.slot === 'drivetrain' ? `new in the box, with ${Object.keys(unpack(o.id)).map(t => SLOTS[t].toLowerCase()).join(', ')}` : pct(o.condition), q.lumens && `${q.lumens} lumens`, q.year ?? 'undated', o.slot !== 'drivetrain' && works(o.slot, q), { brakes: 'needs disc mounts, comes with its levers', frame: 'comes with a headset' }[comesWith(o.slot, o.id).some(([t]) => t === 'levers' || t === 'headset') ? o.slot : '']].filter(Boolean).join(' · '); };
      // A part for sale. A rim or tire, once picked, has a button for each size they have here, the bike's own first.
      const goods = (o, button, note) => {
        const has = sizesHere(o), can = state.caps >= o.price, mine = has && wheelFor(run ? run.at.build : build), html = item(`data-buy="${o.key}"`, button, can, title(partOf(o.slot, o.id)), note, o.slot, o.id, null, run && has ? resolve(run.at.build).frame : undefined, has);
        if (!(has?.length > 1 && picked(o.key))) return html;
        const each = [...has].sort((a, b) => (b === mine) - (a === mine)).map(w => `<button data-size="${w}" class="${w === mine ? 'on' : ''}" ${can ? '' : 'disabled'}>Buy ${sizeWord(o.slot, partOf(o.slot, o.id), w)} · ${o.price}</button>`).join('');
        return html.replace(/<button.*?<\/button>/, '').replace('<b>', `<div class="has">${each}</div><b>`);
      };
      const sell = o => shy(shop, state, o) ? item(`data-buy="${o.key}"`, 'Not for sale', false, title(partOf(o.slot, o.id)), `${fits(o)}Not to somebody he’s seen ${seenBy(shop, state) < 2 ? 'once' : 'twice'}`, o.slot, o.id) : goods(o, `Buy · ${o.price}`, fits(o) + stockNote(o)).replace('</button>', `</button>${o.slot === 'frame' && !state.free ? NEEDS(o.id) : ''}`);
      const shelfName = of => SHELF[of] ?? SLOTS[of];
      const stock = [...broughtIn(shop, state).map(inPlace), ...common, ...extra, ...groupsets(shop, state), ...[...shelf(shop, state), ...lightRack(shop, state), ...brakeRack(shop, state), ...forkRack(shop, state), ...dealt(shop, state)].map(inPlace).filter(o => !always.has(`${o.slot}|${o.id}`))];
      const board = (fixed(state, 'phone') ? jobs(shop, state) : []).map(j => item(`data-job="${j.key}"`, 'Take it', roomFor(state, j, carry - used + state.parcels.reduce((n, q) => n + q.size, 0)),
        `${nameIt(j)[0].toUpperCase()}${nameIt(j).slice(1)} for ${nameOf(j.to, state)}`, `size ${j.size} · pays ${j.pay} caps · ${US.miles(j.metres)} miles away`));
      // What you could sell: every spare of yours, what goes on no bike of yours first, as tiles, and the rest folded up by kind. A folded kind's rows are not
      // written at all: every tile of 900 spares took half a second.
      const spare = Object.keys(SLOTS).filter(of => of !== 'paint' && !TWIN[of]).flatMap(of => Object.keys(state.owned[of]).filter(id => !Object.keys(SLOTS).some(s => (TWIN[s] ?? s) === of && build[s] === id) && id !== 'none').map(id => [of, id]));
      const spareRow = ([of, id]) => item(`data-sell="${of}|${id}"`, `Sell · ${tradeIn(of, state.owned[of][id], id)}`, true, title(partOf(of, id)), [SLOTS[of], pct(state.owned[of][id]), aside(of, id)].filter(Boolean).join(' · '), of, id);
      const sellPage = () => {
        const bikes = [getBuild(), ...(state.garage ?? []).map(b => b.build)].map(b => [b, wheelFor(b)]), sold = soldHere();
        const useless = ([of, id]) => of !== 'frame' && !aside(of, id) && (q => !bikes.some(([b, w]) => !why(placed(of, q), q, b) && !wrongSize(state, of, id, w)))(partOf(of, id));
        const none_ = spare.filter(useless), out = new Set(none_), rest = spare.filter(q => !out.has(q)), kinds = [...AISLES.map(([id, name, slots]) => [id, name, rest.filter(([of]) => slots.includes(of))]), ['other', 'Cables and the rest', rest.filter(([of]) => !AISLES.some(([, , slots]) => slots.includes(of)))]].filter(([, , l]) => l.length);
        const twos = dupes(state).length;
        return (sold.length ? head('Sold here today') + sold.slice(0, folded === 'sold' ? undefined : 3).map((o, i) => item(`data-buyback="${i}"`, `Buy back · ${o.caps}`, state.caps >= o.caps, o.parts.length > 1 ? `${o.parts.length} duplicates` : title(partOf(o.parts[0][0], o.parts[0][1])),
            `${o.parts.length > 1 ? '' : `${SLOTS[o.parts[0][0]]} · `}sold for ${o.caps} cap${o.caps === 1 ? '' : 's'}, and still on the counter`)).join('') + (sold.length > 3 ? fold('sold', 'Sold before those', `${sold.length - 3} more`) : '') : '')
          + (none_.length ? head(`Goes on none of your bikes · ${none_.length}`) + none_.slice(0, folded === 'none' ? undefined : 15).map(spareRow).join('') + (none_.length > 15 ? fold('none', 'The rest of these', `${none_.length - 15} more`) : '') : '')
          + (rest.length || twos ? head(none_.length ? 'The rest, by kind' : 'Your spares, by kind') : none_.length ? '' : head('Trade in') + none('You have nothing spare to sell.'))
          + kinds.map(([id, name, l]) => fold(id, name, `${l.length} of yours`, () => l.map(spareRow).join(''))).join('')
          + (twos ? fold('twos', 'Duplicates', `${twos} second cop${twos === 1 ? 'y' : 'ies'} of parts you have`, () => dupeRows(true).replace(/^<li class="head">.*?<\/li>/, '')) : '');
      };
      // Cables and housing off the spool, and the clip-in corner (shopkeep.js).
      const reels = spools(shop, state), clips = clipIns(shop, state);
      const cables = reels.map(o => { const fit = o.on.length > 0, can = state.caps >= (fit ? o.price : o.loose), [of, id] = Object.entries(o.ids)[0];
        return `<li data-spool="${o.key}" class="tile ${can ? '' : 'locked'}">${pic(of, id)}<b>${o.name}</b><small>Full set: brake and shift</small>`
          + `${fit ? `<button data-recable="1" ${can ? '' : 'disabled'}>Recable · ${o.price}</button>` : ''}<button ${state.caps >= o.loose ? '' : 'disabled'}>Buy set · ${o.loose}</button></li>`; });
      const clipRows = clips.pedals.map(sell).concat(clips.shoes.map(o => item(`data-buycloth="${o.key}"`, `Buy · ${o.price}`, state.caps >= o.price, clothName(CLOTH[o.id]), 'Shoes with cleats, worn on clip-in pedals', 'kit', o.id)));
      // Every workshop has the forecast pinned up: the next half hour or so of rain and the wind (weather.js).
      const outlook = head(`Forecast at ${W.name}`) + none(forecast(state, W).join('<br>'));
      const alley = () => head('Alleycat') + item('data-alleycat="go"', 'Start', true, `Alleycat · ${state.alleycat?.won ?? 0} won`,
          'Four workshops as checkpoints, any order, then back here inside the time. The checkpoints are new each time.' + (state.alleycat?.best ? ` Best ${Math.floor(state.alleycat.best / 60)}:${String(Math.round(state.alleycat.best % 60)).padStart(2, '0')}.` : ''))
          + item('data-alleycat="field"', 'Start', true, `Alleycat against other riders${state.alleycat?.raced ? ` · ${state.alleycat.first ?? 0} won of ${state.alleycat.raced}` : ''}`,
          'Three checkpoints close by, any order, then back here before five of the riders you see about. Pays the first three home.')
          + (meetups?.board().length ? head("What's on") + none(meetups.board().join('<br>')) : '');
      const desk = head('Service')
        + (state.trouble ? item('data-supply="shopfix"', `Fix · ${Math.min(state.caps, TROUBLE[state.trouble.kind].shop)}`, true, `Sort out the ${troubleName(state.trouble)}`,
          state.caps >= TROUBLE[state.trouble.kind].shop ? 'Done while you wait' : 'You are short of caps: they do it for what you have') : '')
        + item('data-service="true"', `True · ${TRUE_PRICE}`, state.caps >= TRUE_PRICE && trueNow < 0.995, 'True the wheels', `They are ${Math.round(trueNow * 100)}% true`)
        + tubelessRows()
        + (state.dirt > 0.08 ? item('data-service="wash"', `Wash · ${WASH_PRICE}`, state.caps >= WASH_PRICE, 'Hose off and wash your kit', `Your clothes are ${Math.round(state.dirt * 100)}% muddy`) : '')
        + none(`Rims, spokes, hubs, lacing and wheel size are changed under Bike › Wheels and tires: ${BUILD_PRICE} caps a wheel build.`
          + (W.kind === 'frames' || !FRAMER ? '' : ` Frames are bent and brazed at ${FRAMER.name}.`));
      // Supplies on shelves, each folded to one row (Finn, 2027-01-01, yes to it: it was 90 rows, twelve screens). What gets you home stands open, and first.
      const shelf_ = (id, name, html) => { const at = [...html.matchAll(/· (\d+)<\/button>/g)].map(q => +q[1]), n = html.split('<button').length - 1; return n ? fold(id, name, `${n} thing${n === 1 ? '' : 's'}${at.length ? `, from ${Math.min(...at)} cap${Math.min(...at) === 1 ? '' : 's'}` : ''}`, () => html) : ''; };
      const supplies = head('For the road')
        + (kitOf(state).roll ? '' : item('data-supply="roll"', `Buy · ${ROLL_PRICE}`, state.caps >= ROLL_PRICE, 'Tool roll', 'Multitool, tire levers, a mini pump, a chain tool and a spoke key: fix breakdowns by the trail'))
        + item('data-supply="tube"', `Buy · ${TUBE_PRICE}`, state.caps >= TUBE_PRICE, 'Spare tube', `Fixes a flat in eight minutes, or helps a rider who has one · ${kitOf(state).tubes} carried`)
        + item('data-supply="patches"', `Buy · ${PATCH_PRICE}`, state.caps >= PATCH_PRICE, 'Patch kit', `${PATCHES_IN} patches and glue: slower than a tube · ${kitOf(state).patches} left`)
        + item('data-supply="links"', `Buy · ${LINK_PRICE}`, state.caps >= LINK_PRICE, 'Quick links', `${LINKS_IN} of them, for a snapped chain · ${kitOf(state).links} carried`)
        + item('data-supply="spokes"', `Buy · ${SPOKE_PRICE}`, state.caps >= SPOKE_PRICE, 'Spare spokes', `${SPOKES_IN}, taped to the chainstay · ${kitOf(state).spokes} carried`)
        + item('data-supply="sealant"', `Buy · ${SEALANT_PRICE}`, state.caps >= SEALANT_PRICE, 'Tubeless sealant', `A bottle: sets up both tires, or tops them up for another ${US.miles(SEALANT_LASTS, 0)} miles · ${kitOf(state).sealant || 0} carried`)
        + (sellsValves(W.kind) ? item('data-supply="valves"', `Buy · ${VALVES_PRICE}`, state.caps >= VALVES_PRICE, 'Tubeless valves', `A pair of valve stems, for tubeless-ready rims and tires · ${kitOf(state).valves || 0} carried`) : '')
        + (tubeless(state) ? item('data-supply="plugs"', `Buy · ${PLUG_PRICE}`, state.caps >= PLUG_PRICE, 'Tire plugs', `${PLUGS_IN} sticky strings for a hole the sealant can't close: stays tubeless · ${kitOf(state).plugs} left`) : '')
        + (W.kind === 'coop' || W.kind === 'shop' ? item('data-supply="stand"', `Buy · ${S.STAND_PRICE}`, state.caps >= S.STAND_PRICE, 'Repair stand', `For your garage: each holds one more bike you are building · you have ${S.stands(state)}, ${Math.min(S.standsUsed(state), S.stands(state))} in use`) : '')
        + item('data-supply="lube"', `Buy · ${LUBE_PRICE}`, state.caps >= LUBE_PRICE, 'Chain lube', `One use makes the bike a little easier to pedal for ${US.miles(LUBE_LASTS)} miles`)
        + (W.maps ? item('data-supply="map"', `Buy · ${MAP_PRICE}`, state.caps >= MAP_PRICE && left, 'Box map', 'Marks the five nearest boxes you have not opened') : '')
        + shelf_('coffee', 'Coffee', ''
        + (W.coffee ? item('data-supply="coffee"', `Buy · ${COFFEE_PRICE}`, state.caps >= COFFEE_PRICE, 'Coffee', `12% more power for ${COFFEE_LASTS / 60} minutes`) : '')
        + (W.coffee && !state.stove ? item('data-supply="stove"', `Buy · ${STOVE_PRICE}`, state.caps >= STOVE_PRICE, 'Camp stove, pot and moka pot', 'For coffee outside: stop anywhere and press Enter. Twice as long at a summit or by the water') : '')
        + (W.coffee ? item('data-supply="beans"', `Buy · ${BEANS_PRICE}`, state.caps >= BEANS_PRICE, 'Bag of coffee beans', `${BEANS_POTS} pots${state.stove ? '' : ', for a camp stove'} · ${state.beans} in the bag`) : '')
        + (W.coffee ? item('data-supply="islandbeans"', `Buy · ${ISLAND_PRICE}`, state.caps >= ISLAND_PRICE, `${roastOf(`from.${MAP_ID}`).name} beans`, `${ROAST_POTS} pots · ${roastOf(`from.${MAP_ID}`).note}`) : '')
        + (W.coffee ? Object.entries(BREWERS).filter(([id, k]) => k.price && !k.sand && !pantry(state)[id]).map(([id, k]) => item(`data-supply="${id}"`, `Buy · ${k.price}`, state.caps >= k.price, k.buy, brewerSays(id))).join('') : ''))
        + shelf_('camping', 'Camping', W.coffee || W.kind ? campShop() : '')
        + shelf_('treats', fridge(shop) ? 'Beer, smokes and treats' : 'Treats for animals', ''
        + (!fridge(shop) ? '' : item('data-supply="beer"', `Buy · ${BEER_PRICE}`, state.caps >= BEER_PRICE, 'Six-pack of Salt Marsh', `A bit of buzz for ${BUZZ_LASTS / 60} minutes a can; the aim wobbles · ${state.beers} carried`)
        + item('data-supply="cigs"', `Buy · ${SMOKES_PRICE}`, state.caps >= SMOKES_PRICE, 'Pack of Rodeo Reds', `A steadier aim at the range, the tee and the mini golf for ${STEADY_LASTS / 60} minutes; each costs ${Math.round(LUNGS_PER * 100)}% of the sprint reserve · ${state.smokes} carried`))
        + item('data-supply="treats"', `Buy · ${TREATS.price}`, state.caps >= TREATS.price, `Bag of ${TREATS.name}`, `${TREATS.n} treats: stopped, a cat that comes to say hello takes one and rides along, in the basket or on your shoulders · ${state.treats || 0} carried`)
        + item('data-supply="sugar"', `Buy · ${SUGAR.price}`, state.caps >= SUGAR.price, `Box of ${SUGAR.name}`, `${SUGAR.n} cubes: a horse given one is your friend for a while, comes along and lets you ride · ${state.sugar || 0} carried`)
        + (W.hidden ? item('data-supply="weed"', `Buy · ${EIGHTH.price}`, state.caps >= EIGHTH.price, `An eighth of ${STRAINS[(shop * 5 + restock(state) * 2 + 13) % STRAINS.length].name}`, `${EIGHTH.g} g, under the counter. Roll it with papers, or pack a pipe (the corner store has both) · ${grams(pantry(state).weed || 0)} carried`) : ''))
        + shelf_('discs', 'Discs and slingshots', (sellsGear(shop) ? [...Object.entries(DISCS).map(([id, g]) => ['disc', id, g, `Golf disc: ${g.kind}, flight ${g.flight}`, state.gear.discs.includes(id)]),
          ...Object.entries(SLINGS).map(([id, g]) => ['sling', id, g, slingNote(g), state.gear.slings.includes(id)])]
          .filter(([, , g, , owned]) => g.price && !g.shop && !owned).map(([kind, id, g, note]) => item(`data-gear="${kind}|${id}"`, `Buy · ${g.price}`, state.caps >= g.price, g.name, note)).join('') : ''))
        + shelf_('fishing', sellsTackle(shop) ? 'Fishing and the water' : 'Fishing', (() => {                            // tackle: nightcrawlers everywhere; rods, lures and flies at every other workshop
          const fs = state.fishing ??= freshFishing(), n = id => fs.lures[id] ?? 0;
          return item('data-tackle="lure|worm"', `Buy · ${LURES.worm.price}`, state.caps >= LURES.worm.price, `${LURES.worm.name}, a dozen`, `${LURES.worm.note} · ${n('worm')} in the can`)
            + (sellsTackle(shop) ? Object.entries(RODS).filter(([id, r]) => r.price && !fs.rods.includes(id)).map(([id, r]) => item(`data-tackle="rod|${id}"`, `Buy · ${r.price}`, state.caps >= r.price, r.name, `${{ spin: 'Spinning rod', fly: 'Fly rod', tenkara: 'Tenkara rod' }[r.kind]}: ${r.note}`)).join('')
              + (hasOru(state) ? '' : item('data-tackle="oru|oru"', `Buy · ${ORU.price}`, state.caps >= ORU.price, ORU.name, `${ORU.note}. Stopped by water, the action button offers to launch it · ${US.pounds(ORU.kg)}`))
              + CLOTHES.filter(c => c.polar && !hasCloth(state, c.id)).map(c => item(`data-tackle="shades|${c.id}"`, `Buy · ${c.price}`, state.caps >= c.price, `${c.brand} ${c.name}`, 'Polarized: they cut the glare off the water, so you can see the fish and watch them come to the lure. On they go')).join('')
              + Object.entries(LURES).filter(([id, l]) => id !== 'worm').map(([id, l]) => item(`data-tackle="lure|${id}"`, `Buy · ${l.price}`, state.caps >= l.price, `${l.name}${l.pack > 1 ? ` ×${l.pack}` : ''}`, `${l.on === 'fly' ? 'Fly' : 'Lure'}: ${l.note} · ${n(id)} carried`)).join('') : '');
        })())
        + shelf_('cameras', 'Cameras and binoculars', (sellsGear(shop) ? Object.entries(CAMERAS).filter(([id, c]) => c.price && !camerasOf(state).includes(id))
          .map(([id, c]) => item(`data-camera="${id}"`, `Buy · ${c.price}`, state.caps >= c.price, c.name, `Camera: ${c.kind}. Hop off and take pictures; it replaces the camera you carry`)).join('')
          + Object.entries(VIDEO).filter(([id, c]) => c.price && !videosOf(state).includes(id))
            .map(([id, c]) => item(`data-video="${id}"`, `Buy · ${c.price}`, state.caps >= c.price, c.name, `Video camera: ${c.kind}. For filming riders on the kendama: talk to one of them`)).join('')
          + Object.entries(BINOCULARS).filter(([id, g]) => g.price && !glassesOf(state).includes(id))
          .map(([id, g]) => item(`data-glass="${id}"`, `Buy · ${g.price}`, state.caps >= g.price, g.name, `Binoculars: ${g.kind}. From the bag on foot, hold a bird in the middle to name it for your life list`)).join('')
          + Object.entries(FIELD_KIT).filter(([id]) => !hasKit(state, id)).map(([id, k]) => item(`data-fieldkit="${id}"`, `Buy · ${k.price}`, state.caps >= k.price, k.name, k.note)).join('') : ''))
        + shelf_('tools', 'Trail tools', Object.entries(TOOLS).filter(([id]) => !state.tools?.[id]).map(([id, t]) => item(`data-supply="tool" data-tool="${id}"`, `Buy · ${t.price}`, state.caps >= t.price, t.name, `Trail tool, kept for good. ${t.note}`)).join(''));
      // The bike in your stand: what it still needs that is here, all of it at one press, and where the rest is.
      const runAisle = () => {
        const mine = wanted(waits), can = afford(mine), cost = l => l.reduce((n, o) => n + o.price, 0), name = esc(waits.bike.name), elsewhere = list.filter(q => q.offer && q.shop !== shop), have = list.filter(q => q.have), none_ = list.filter(q => !q.offer && !q.have);
        const about = o => `<em class="yes">${shelfName(o.slot)}</em> · ${PLAIN[o.slot]}`;
        // A shed keeps no common items: what it happens to have that goes on.
        const lucky = mine.length ? [] : stock.filter(o => list.some(q => q.slot === o.slot && !q.have) && !misfit(waits.at, o.slot, o.id) && sizesHere(o)?.includes(wheelFor(waits.at.build)) !== false);
        return forWhich() + head(`For the ${name}`) + none(!list.length || !mine.length && !elsewhere.length && !none_.length ? `You have every part it needs${have.length ? ', at home or bought' : ''}. Back to your garage to put it together.`
            : `Half built on its stand at home. ${mine.length ? `${mine.length} of the parts it needs ${mine.length === 1 ? 'is' : 'are'} here.` : lucky.length ? 'This shop has a few that would do.' : 'None of the parts it needs are kept here.'}`)
          + (mine.length ? `<li class="lace" data-grab="1"><b>${can.length < mine.length ? 'Grab what your caps cover' : 'Grab everything it needs here'}</b><button class="price" data-grab="1" ${can.length ? '' : 'disabled'}>Grab ${can.length || mine.length} · ${cost(can.length ? can : mine)}</button><small>${can.length < mine.length ? `All ${mine.length} come to ${cost(mine)} caps; you have ${state.caps}.` : 'They all go on it, and with each other.'}</small></li>` : '')
          + mine.map(o => goods(o, `Buy · ${o.price}`, about(o))).join('')
          + (lucky.length ? head('These would go on it') + lucky.map(sell).join('') : '')
          + (elsewhere.length ? head('At the other shops in town') + elsewhere.map(q => `<li class="none"><b>${shelfName(q.slot)}</b><small>${title(partOf(q.slot, q.offer.id))}, ${q.offer.price} caps at ${WORKSHOPS[q.shop].name}</small></li>`).join('') : '')
          + (have.length ? head('You have these already') + none(have.map(q => `${shelfName(q.slot)}: ${title(partOf(q.slot, q.have))}`).join('<br>')) : '')
          + (none_.length ? head('Nobody in town has') + none(none_.map(q => shelfName(q.slot)).join(', ')) : '')
          + (list.some(q => q.offer && S.WITHOUT.includes(q.slot)) ? none('Derailleurs and shifters can be left off: it rides in one gear without them.') : '');
      };
      // The bike you ride (Finn, 2026-12-23: "you should also be able to see your own bike that you're currently riding"): what is on it, and the way to what is sold here for each place.
      const rideAisle = () => {
        const b = getBuild(), on = AISLES.flatMap(([id, , slots]) => slots.filter(of => of !== 'frame' && b[of] && b[of] !== 'none').map(of => [id, of])), cond = of => state.free ? 1 : state.owned[of][b[of]] ?? 1;
        return forWhich() + head(`The ${esc(bikeName(b))}, the one you ride`) + none(`What you buy goes in your spares; Change fits it.`)
          + on.map(([id, of]) => { const n = stock.filter(o => o.slot === of && o.id !== b[of] && !why(of, partOf(of, o.id), b) && sizesHere(o)?.includes(p.frame.wheel) !== false).length;
            return `<li class="lace fitted">${pic(of, b[of], p.frame)}<b>${title(partOf(of, b[of]))}<small>${placeLabel(of)} · ${pct(cond(of))}</small></b>${n ? `<button data-aisle="${id}" data-shelf="${of}">${n} here go${n === 1 ? 'es' : ''} on</button>` : ''}<button data-place="${of}">Change</button></li>`; }).join('');
      };
      const forWhich = () => {
        if (!waits) return '';
        const all = [...going.map(b => [b.build.frame, `The ${esc(b.name)}`]), ['ride', `The ${esc(bikeName(getBuild()))} you ride`]], at = all.findIndex(([id]) => id === (run ? waits.bike.build.frame : 'ride'));
        return `<li class="lace" data-for="${all[(at + 1) % all.length][0]}"><b>Shopping for</b>${all.map(([id, name], i) => `<button data-for="${id}" class="${i === at ? 'on' : ''}">${name}</button>`).join('')}</li>`;
      };
      const stocked = slots => slots.map(of => [of, stock.filter(o => o.slot === of)]).filter(([, l]) => l.length);
      const partAisles = AISLES.map(([id, name, slots]) => { const l = stocked(slots), more = id === 'seat' && clipRows.length; return (l.length || more) && [id, name, () => forWhich()
        + l.map(([of, offers]) => head(shelfName(of)) + none(PLAIN[of]) + offers.map(sell).join('')).join('') + (more ? head('Clip-in pedals and shoes') + none('The pedal holds your shoe, by a cleat in its sole. You need both.') + clipRows.join('') : '')]; }).filter(Boolean);
      // A maker's own shed (making.js): what they make, the bin by the door, and one made while you watch.
      const shed = madeIn(shop), row = (o, note) => goods(o, o.price ? `Buy · ${o.price}` : 'Take it', `${fits(o)}${note}`), gift = shed && tagged(shop, state);
      const dyes = shed ? [...dyesOf(shed.by)] : []; if (dye && !dyes.some(([f]) => f === dye)) dye = null;
      const dyeRow = () => dyes.length ? `<li class="lace colours"><b>Color</b> <button data-dye="" class="${dye ? '' : 'on'}">As it comes</button> ${dyes.map(([f, c]) => `<button data-dye="${f}" class="${f === dye ? 'on' : ''}"><i style="background:#${c.toString(16).padStart(6, '0')}"></i>${f}</button>`).join(' ')}</li>` : '';
      const sheds = shed && [
        ['here', 'Made here', () => forWhich() + head('Made here') + none(esc(shed.maker.says)) + (madeHere(shop, state).map(inPlace).map(o => row(o, `${SLOTS[o.slot]} · ${gradeWord(o.id) || 'new'}`)).join('') || none('You have one of everything. That’s never happened.'))],
        ['seconds', 'Seconds', () => forWhich() + head('The bin by the door') + (gift ? row(inPlace(gift), 'It has a tag on it with your name') : '') + (seconds(shop, state).map(inPlace).map(o => row(o, `${SLOTS[o.slot]} · ${pct(o.condition)} · ${esc(o.flaw)}`)).join('') || none('Empty. There’ll be more. There are always more.'))],
        ['order', 'Have one made', () => head('Have one made') + none('Pick one and watch. It takes about a quarter of a minute, and your initials go inside.') + dyeRow() + orders(shop, state, dye).map(inPlace).map(o => item(`data-order="${o.key}"`, `Make it · ${o.price}`, state.caps >= o.price && !state.free, title(partOf(o.slot, o.id)), SLOTS[o.slot], o.slot, o.id)).join('')],
      ];
      const loose = bins(shop, state).map(inPlace);
      const ready = completeRows(), room = state.backs?.includes(shop) && backOf(shop);
      const all = [
        ['counter', 'Counter', () => head(W.name) + none(`“${hello(shop, state)}”`)
          + going.map(b => { const n = plan(state, runFor(state, b).at, shop).filter(q => !q.have).length;
            return `<li class="lace" data-aisle="run" data-build="${b.build.frame}"><b>The ${esc(b.name)}, half built at home</b><button data-aisle="run">See what it needs</button><small>${n ? `${n} part${n === 1 ? '' : 's'} still to get` : 'You have every part it needs'}</small></li>`; }).join('')
          + none(KINDS[keeps(W)]?.blurb ?? `${W.sells.map(of => TABS[of] ?? SLOTS[of]).join(', ')} · ${lean(state, shop)?.blurb ?? BENTS[bentOf(shop)].blurb}`)
          + (dealer(state, shop) ? none(dealer(state, shop).open(state) ? `The only place about that sells ${dealer(state, shop).brand} frames.` : dealer(state, shop).shut) : '')
          + desk + outlook + (shop === 0 ? alley() : '')
          + head('Free bin') + (bin ? item(`data-bin="bin-${shop}-${restock(state)}"`, 'Take', true, title(partOf(bin.slot, bin.id)), `${SLOTS[bin.slot]} · ${pct(bin.condition)} · free`, bin.slot, bin.id, null, undefined, sizesHere({ ...bin, key: `bin-${shop}-${restock(state)}` })) : none('Empty. It fills again after a couple of miles of riding.'))
          + head(`Notice board · saddlebag ${used}/${carry === Infinity ? '∞' : carry}`) + (board.join('') || none('Nothing needs carrying just now.'))],
        ['run', waits ? 'Your bikes' : 'Your bike', run ? runAisle : rideAisle],
        W.kind === 'frames' && ['bench', 'Frame building', frameWork],
        ready && ['ready', 'Complete bikes', () => ready],
        ...partAisles,
        ['cables', 'Cables', () => head('Cables and housing') + none('The outer sleeves the brake and gear cables run in. Worn ones drag. Sold in full sets: brake and shift housing together. ' + (!reels[0]?.on.length ? 'Nothing on this bike runs on a cable, so a set goes in your spares.' : 'Recable fits it to the bike you are on. Buy set is the housing alone, to fit yourself.'
          + (reels[0].on.length > 1 ? '' : ` This bike only takes the ${reels[0].on[0] === 'brakeHousing' ? 'brake' : 'shift'} half; the other goes in your spares.`))) + cables.join('')],
        room && ['back', 'Back room', () => head(`The back room: ${BACKROOMS[room].name.toLowerCase()}`) + forWhich() + (backRoom(shop, state).map(inPlace).map(o => goods(o, `Buy · ${o.price}`, `${fits(o)}${SLOTS[o.slot]} · ${stockNote(o)}`)).join('') || none('Nothing out the back until the next delivery.'))],
        RACKS[W.kind] && ['clothes', 'Clothes', () => head(RACKS[W.kind].blurb) + (rack(shop, state).map(o => item(`data-buycloth="${o.key}"`, `Buy · ${o.price}`, state.caps >= o.price,
          clothName(CLOTH[o.id]), `${KIT[CLOTH[o.id].slot]} · ${RACKS[W.kind].blurb === 'Thrift rack' ? 'used' : 'new'}`, 'kit', o.id)).join('') || none('Nothing your size until the next delivery.'))],
        loose.length && ['bins', 'The bins', () => forWhich() + head('The bins') + none('Loose parts, a third of the price, wipe your hands after.') + loose.map(o => goods(o, `Buy · ${o.price}`, `${fits(o)}${SLOTS[o.slot]} · ${pct(o.condition)}`)).join('')],
        ['supplies', 'Supplies', () => supplies],
        ['sell', 'Sell', sellPage],
      ].filter(Boolean).filter(([id]) => !shed || ['counter', 'run', 'sell'].includes(id));
      if (shed) all.splice(1, 0, ...sheds);
      aisles = all;
      const at = all.find(([id]) => id === aisle) ?? all[0];
      aisle = at[0];
      return at[2]();
    };
    // The framebuilder's bench: bending a steel rear end to a new width, brazing disc tabs on, moving the brake posts up
    // for 650b. Only steel: aluminium and titanium can't be cold-set or brazed. The work stays with the frame on this build.
    const frameWork = () => {
      const f = partOf('frame', build.frame), m = p.frame.mods, steel = f.metal === 'steel';
      return head('Framebuilder') + (!steel ? none(`The ${title(f)} is ${f.metal}: it can't be bent or brazed. A steel frame can.`) : ''
        + [126, 130, 135].filter(w => w !== p.frame.rear).map(w => item(`data-service="cold" data-width="${w}"`, `Bend · ${COLDSET_PRICE}`, state.caps >= COLDSET_PRICE,
          `Cold-set the frame to ${w} mm`, `Bends the steel rear stays from ${p.frame.rear} mm, to take a ${w} mm hub`)).join('')
        + (f.mounts !== 'rim' ? '' : m.disc ? none('Disc tabs brazed on: the frame and fork take disc brakes, and rim brakes still.')
          : item('data-service="disc"', `Braze · ${BRAZE_PRICE}`, state.caps >= BRAZE_PRICE, 'Braze on disc tabs',
            'An IS caliper tab and a brace on the left seat stay, another tab on the fork leg, and the paint touched up round them. The rim brake posts stay. Disc brakes then need a disc hub and a rotor'))
        + (f.wheel !== '26' || f.mounts === 'disc' ? '' : m.posts ? none('Brake posts moved up 12.5 mm: V-brakes reach 650b rims (not 26" ones); cantilevers reach either.')
          : item('data-service="posts"', `Braze · ${POSTS_PRICE}`, state.caps >= POSTS_PRICE, 'Move the brake posts up for 650b',
            'Cuts the brake posts off the seat stays and fork legs and brazes them back on 12.5 mm higher, so V-brakes reach a 650b rim and cantilever pads sit square. After that a V-brake can\'t reach a 26" rim'))
        + (!canDimple(f) ? '' : m.dimple ? none('Chainstays dimpled: it takes tires up to 2.8" wide.')
          : item('data-service="dimple"', `Dimple · ${DIMPLE_PRICE}`, state.caps >= DIMPLE_PRICE, 'Dimple the chainstays',
            'Squeezes the stays in beside the back tire, with the paint touched up. The fork already has the room, so tires up to 2.8" wide then go on, or about 2.1" on 650b wheels'))
        + none('650b wheels go in under Bike › Wheels and tires, at any wheel builder.'))
        + bench();
    };
    // The drawing board: a steel frame of your own, made to your choices. Picking a choice puts the drawing on the bike
    // on screen, with its ride numbers; Build it pays and makes it, and it goes on the bike.
    const bench = () => {
      if (!tooled(state, home ? 'frames' : 'draw')) return head('Build a frame') + none(`${home ? 'There is room on the bench for a drawing board. A frame wants an angle grinder to cut the tubes and a welder to join them.' : 'Bring an angle grinder and there is a bench here to cut your tubes at.'} The tubes come from the ironworks on ${MAPS.wheelhouse.name}, and so do people who know about grinders.`);
      if (!fixed(state, 'works')) return head('Build a frame') + none('No tubes. They were all drawn at the ironworks up the river, and the ironworks is cold. The drawing board is under the coffee cups till somebody lights it.');
      const d = FB.designOf(design), K = FB.baseOf(d), f = FB.makeFrame(d, { builder: builder() }), price = state.free ? 0 : framePrice(d);
      const choice = key => { const opts = Object.keys(FB.OPTIONS[key]), next = opts[(opts.indexOf(d[key]) + 1) % opts.length];
        return `<li class="lace look" data-design="${key}|${next}"><b>${FB.LABELS[key]}</b> ${opts.map(o => `<button data-design="${key}|${o}" class="${d[key] === o ? 'on' : ''}">${FB.OPTIONS[key][o]}</button>`).join('')}</li>`; };
      const paints = PARTS.paint.filter(q => q.color != null);
      return head(`Build a frame · ${price ? price + ' caps' : 'free'}`)
        + none(`${K.note}. ${f.size} ${K.wheel === '26' ? '26"' : K.wheel} · head ${f.headAngle}° · seat ${f.seatAngle}° · stays ${Math.round(f.chainstay * 1000)} mm · reach ${Math.round(f.reach * 1000)} · stack ${Math.round(f.stack * 1000)}. `
          + (home ? 'Steel, made by you, for the price of the tubes.' : 'Steel, made here by hand and yours from new.') + ' Thin-wall tubing is lively and springy, oversize stiff; a slack head and long stays are steady, a steep head and short stays quick. Bends and lugs are looks: they cost a little more and ride the same.')
        + Object.keys(FB.OPTIONS).filter(k => k !== 'lugs' || d.joins === 'lugs').map(choice).join('')
        + `<li class="lace look" data-design="color|${paints[(paints.findIndex(q => q.id === d.color) + 1) % paints.length].id}"><b>Colour</b> `
          + paints.map(q => `<button data-design="color|${q.id}" title="${q.name}" class="swatch ${d.color === q.id ? 'on' : ''}" style="background:${hex(q.color)}"></button>`).join('') + '</li>'
        + item('data-design="try"', 'Try it', !standing(), 'Put the drawing on the bike', 'See it on screen with its ride numbers before it is built')
        + item('data-design="make"', price ? `Build · ${price}` : 'Build', state.free || state.caps >= price, `${home ? 'Build it' : 'Have it built'}: ${title(f).replace(' No. 1', '')}`,
          `${state.caps >= price || state.free ? home ? 'It goes in the frame pile, to build up in the stand.' : 'It goes on the bike, and your old frame into your spares.' : `You have ${state.caps} caps.`} Paint it any way you like under Bike › Frames`);
    };
    // The bender on your bench at home (ownbars.js): bars of your own, once you have it.
    const barBench = () => {
      if (!tooled(state, 'bars')) return '';
      const d = OB.barsOf(bent), b = OB.makeBars(d);
      const choice = key => { const opts = Object.keys(OB.BAR_OPTIONS[key]), next = opts[(opts.indexOf(d[key]) + 1) % opts.length];
        return `<li class="lace look" data-bend="${key}|${next}"><b>${OB.BAR_LABELS[key]}</b> ${opts.map(o => `<button data-bend="${key}|${o}" class="${d[key] === o ? 'on' : ''}">${OB.BAR_OPTIONS[key][o]}</button>`).join('')}</li>`; };
      return head(`Bend some bars · ${OB.BAR_PRICE} caps`) + none('Straight tube in at one end, handlebars out of the other. Wide steers slow and steady, tall and swept back sits you up.')
        + Object.keys(OB.BAR_OPTIONS).map(choice).join('')
        + item('data-bend="try"', 'Try them', !standing(), 'Put them on the bike', 'See them on screen with the ride numbers before you bend anything')
        + item('data-bend="make"', `Bend · ${OB.BAR_PRICE}`, state.caps >= OB.BAR_PRICE, `Bend them: ${b.width} mm wide, ${b.rise} up, ${b.sweep}° back`, state.caps >= OB.BAR_PRICE ? 'They go in your spares, for a stem with a 25.4 mm clamp.' : `You have ${state.caps} caps.`);
    };
    // Bike fit: sliders that set the bike up for the rider. They move the bike as they are dragged (see the input listener).
    // The seatpost goes down only as far as this frame lets it: a tall frame stops it sooner.
    // A cantilever's straddles go as low as the tire and as high as the hanger lets them, on this bike as it was last drawn.
    const yokes = k => p.brakes?.type === 'canti' && bike?.userData.straddles?.[k];
    const low = k => k === 'post' ? Math.max(FIT.post[0], lowestPost(p.frame)) : Math.max(FIT[k][0], yokes(k)?.low ?? -Infinity), high = k => Math.max(low(k), Math.min(FIT[k][1], yokes(k)?.high ?? Infinity)), at = k => Math.max(low(k), Math.min(high(k), fitOf(build)[k]));
    const fitRows = () => head('Set the bike up') + FITS.filter(([k]) => !k.startsWith('straddle') || p.brakes?.type === 'canti').map(([k, label, unit, step]) =>
      `<li class="none"><b>${k === 'stem' && spaced(p) ? 'Headset spacers (10 mm)' : label} <i>${fitText(at(k), unit, build, k)}</i></b><input type="range" data-fit="${k}" min="${low(k)}" max="${high(k)}" step="${step}" value="${at(k)}"></li>`).join('')
      + stemRows() + spacerRow()
      + none('Seatpost and stem move from the standard position. The seatpost goes down until it meets the frame. The bars roll in the stem clamp: up and back, or down and forward. The saddle tilts in the post\'s clamp, and the brake levers turn round the bar, up or down.')
      + none('Tire pressure: firm is quick on pavement; soft grips, rolls better over roots and rocks and shakes you less, but a hard landing can bottom the rim out.')
      + head('For your height') + fitsYou();
    // Headset spacers, under a threadless stem on a threadless fork: their colour. How many is the stem height above.
    const spacerRow = () => {
      if (!spaced(p)) return '';
      const on = fitOf(build).spacer, hx = c => '#' + (c ?? p.headset?.color ?? 0xc4c8cf).toString(16).padStart(6, '0');
      return `<li class="lace look" data-spacer="${(on + 1) % SPACER_COLOURS.length}"><b>Spacer colour</b> `
        + SPACER_COLOURS.map(([name, c], i) => `<button data-spacer="${i}" title="${name}" class="swatch${i === on ? ' on' : ''}" style="background:${hx(c)}"></button>`).join('') + '</li>';
    };
    // A threadless stem's angle, of those it came in, and which way up it is (none for a quill, or a bar that is its own stem).
    const stemRows = () => {
      if (p.stem?.kind !== 'threadless' || p.bars.type === 'bullmoose') return '';
      const { flip } = fitOf(build), all = PARTS.stem.find(q => q.id === p.stem.id).angles, at = Math.abs(p.stem.rise), i = all.indexOf(at);
      const row = (k, label, on, list) => `<li class="lace look" data-${k}="${list[(on + 1) % list.length][0]}"><b>${label}</b> ${list.map(([v, name], j) => `<button data-${k}="${v}" class="${j === on ? 'on' : ''}">${name}</button>`).join('')}</li>`;
      return (all.length > 1 ? row('angle', 'Stem angle', i, all.map(a => [a, `${a}°`])) : '')
        + (all.some(a => a) ? row('flip', at ? 'Which way up' : 'Which way up (a 0° stem is the same both ways)', flip, [[0, 'Rises'], [1, 'Flipped: drops']]) : '');
    };
    // How this frame fits a rider of your height (set on the Rider tab): the seatpost your legs want, and how far you lean
    // to reach the bars. Taller riders want more post and sit more upright on the same bike.
    const fitsYou = () => {
      const h = state.look.height, want = setPost(p.frame, h), lo = low('post'), L = layout(p, riderScale(h));
      const saddle = want < lo ? `The frame is big for you: your legs want the seatpost at ${want} mm, but it only goes down to ${lo} mm.`
        : want > FIT.post[1] ? `The frame is small for you: your legs want the seatpost at +${want} mm, more than the ${FIT.post[1]} mm a post can show.`
        : `Your legs want the seatpost at ${want > 0 ? '+' : ''}${want} mm${at('post') === want ? ', where it is.' : ` (it is at ${at('post') > 0 ? '+' : ''}${at('post')} mm).`}`;
      const reach = L.lean <= 14 ? `Sitting bolt upright (${L.lean}° from upright) to reach the bars: the bike is short for you. A longer stem or lower bars would stretch you out.`
        : L.lean >= 55 ? `Leaning well forward (${L.lean}° from upright) to reach the bars: the bike is long for you. A shorter stem or higher bars would help.`
        : `Your back leans ${L.lean}° from upright to reach the bars: it fits.`;
      return none(`${US.tall(h)} · ${saddle} ${reach}`)
        + (want >= lo && want <= FIT.post[1] && at('post') !== want ? `<li data-postfit="${want}"><button>Set it</button><b>Set the seatpost for my legs</b></li>` : '');
    };
    // Kit: the rider (skin, hair, beard, height) and what they wear. Clothes are looks only. Shoes come in two pairs:
    // the rider wears the clipless ones on clipless pedals, if there are any, and the flat ones otherwise.
    const look = state.look, kit = state.kit, worn = wearing(kit, p.pedals);
    const choose = (key, opts, swatch) => `<li class="lace look" data-look="${key}|${opts[(opts.findIndex(([val]) => String(val) === String(look[key])) + 1) % opts.length][0]}"><b>${{ skin: 'Skin', hair: 'Hair', hairColor: 'Hair colour', beard: 'Beard' }[key]}</b> `
      + opts.map(([val, name]) => `<button data-look="${key}|${val}" title="${name}" class="${String(look[key]) === String(val) ? 'on' : ''}${swatch ? ' swatch' : ''}"${swatch ? ` style="background:#${swatch(val).toString(16).padStart(6, '0')}"` : ''}>${swatch ? '' : name}</button>`).join('') + '</li>';
    const clothRow = (of, c) => {
      const id = c?.id ?? 'none', have = hasCloth(state, id), wearingIt = kit[of] === id;
      const note = !c ? '' : [c.brand !== 'Thrifted' ? c.brand : 'thrifted', !have ? c.isle ? `only on ${MAPS[c.isle].name}` : 'not found yet' : of === 'shoes' && worn.cleats ? 'on flat pedals' : of === 'cleats' && !clipless(p.pedals) ? 'on clipless pedals' : ''].filter(Boolean).join(' · ');
      return `<li data-cloth="${id}" data-in="${of}" class="tile ${wearingIt ? 'on' : ''} ${have ? '' : 'locked'}">${c ? pic('kit', id) : '<i style="background:#e2e3de"></i>'}<b>${c ? c.name : NONE[of]}</b><small>${note}</small></li>`;
    };
    const dirty = state.dirt > 0.08 ? none(`Your clothes are ${state.dirt > 0.6 ? 'caked in mud' : state.dirt > 0.3 ? 'muddy' : 'a bit dusty'}. Any workshop washes them for ${WASH_PRICE} cap; rain rinses the worst off.`) : '';
    // Outfits (Finn, 2026-12-22: "you could just have your dresser at your house and like figure out outfits, and like as you accumulate stuff,
    // ship them back"): whole kits kept by name, each a picture of you in it. The one you have on can be renamed or let go. Then what came home last.
    const outfitRows = () => {
      const all = state.outfits ?? [], now = all.findIndex(o => sameOutfit(o.kit, kit)), newest = (state.closet ?? []).slice(-9).reverse().map(id => CLOTH[id]).filter(Boolean);
      return head(`Outfits · ${all.length}`)
        + (now < 0 ? item('data-outfit="save"', 'Keep it', true, 'Keep what you have on', `As “${esc(outfitName(kit, all.map(o => o.name)))}”. You can call it something else after.`)
          : `<li class="none" style="padding:8px 14px"><b>You have on</b><input data-outfitname maxlength="28" value="${esc(all[now].name)}"></li>` + item('data-outfit="drop"', 'Let it go', true, `Forget “${esc(all[now].name)}”`, 'The clothes stay in the dresser'))
        + item('data-outfit="surprise"', 'Go on', true, 'Surprise me', 'Something of everything you own, picked with your eyes shut')
        + all.map((o, i) => `<li data-outfit="${i}" class="tile ${i === now ? 'on' : ''}">${pic('outfit', outfitPic(o.kit))}<b>${esc(o.name)}</b><small>${[CLOTH[o.kit.over]?.name, CLOTH[o.kit.top]?.name].filter(Boolean).slice(0, 1).map(esc).join('')}</small></li>`).join('')
        + (all.length ? '' : none('Nothing kept yet. Dress on the pages after this one, then keep it here.'))
        + head('Newest') + newest.map(c => clothRow(c.slot, c)).join('')
        + none('Clothes you find ride along until you stop at a workshop or home. You can put them on any time.');
    };
    // Where the layer over your top is: on you, round your waist, or on the bike.
    const layerRow = () => { const ways = Object.keys(LAYER); return kit.over === 'none' ? '' : `<li class="lace look" data-layer="${ways[(ways.indexOf(kit.layer) + 1) % ways.length]}"><b>Where it is</b> ${ways.map(w => `<button data-layer="${w}" class="${kit.layer === w ? 'on' : ''}">${LAYER[w]}</button>`).join('')}</li>`; };
    const kitRows = () => outfitRows() + head('The rider')
      + choose('skin', SKIN.map((col, i) => [i, `Skin tone ${i + 1}`]), i => SKIN[i])
      + choose('hair', Object.entries(HAIR)) + choose('hairColor', Object.entries(HAIR_COLOR).map(([k]) => [k, k]), k => HAIR_COLOR[k]) + choose('beard', Object.entries(BEARD))
      + `<li class="none"><b>Height <i>${US.tall(look.height)}</i></b><input type="range" data-height min="${HEIGHT[0]}" max="${HEIGHT[1]}" step="1" value="${look.height}"></li>`
      + none('Height changes how the rider sits on this bike: Bike › Bike fit says whether the frame fits you. Everything on this tab is looks only.')
      + dirty
      + (clipless(p.pedals) ? none(kit.cleats === 'none' ? 'Clipless pedals on the bike and no clipless shoes: you are riding them in your flat shoes.' : `Clipless pedals on the bike, so you're in the ${CLOTH[kit.cleats].name}.`) : '')
      + Object.entries(KIT).map(([of, label]) => head(label) + (of === 'over' ? layerRow() : '') + (of in NONE ? clothRow(of, null) : '')
        + [...inKit(of)].sort((a, b) => !hasCloth(state, a.id) - !hasCloth(state, b.id)).filter(c => !mineOnly || hasCloth(state, c.id)).map(c => clothRow(of, c)).join('')
        + unfoundRow(inKit(of).filter(c => !hasCloth(state, c.id)).length, mineOnly)).join('');
    // Recently acquired: the last eight parts found, bought or taken from a free bin, newest first,
    // with how far back down the trail. Ones since sold are left out.
    const ago = at => { const far = (state.odo ?? 0) - at; return far < 160 ? 'just now' : `${US.miles(far)} miles ago`; };
    const recent = () => { const rows = state.got.filter(g => g.id in state.owned[g.slot]).slice(-8).reverse()
      .map(g => [g, PARTS[g.slot].find(q => q.id === g.id)]).filter(([, part]) => part).map(([g, part]) => row(placed(g.slot, part), part, `${placeLabel(placed(g.slot, part))} · ${ago(g.at)}`)).join('');
      return rows && head('Recently acquired') + rows; };
    // Wheels: lacing, front and rear, and a word on who builds them.
    // A click on the row itself (or Cross on the controller) moves on to the next lacing.
    const lacing = lacingOf(build), laceRows = () => sizeRows() + head('Lacing') + ['front', 'rear'].map(end => {
      const kinds = Object.keys(LACING).filter(k => end === 'front' || !LACING[k].front), next = kinds[(kinds.indexOf(lacing[end]) + 1) % kinds.length];
      return `<li class="lace" data-lace="${end}|${next}"><b>${end === 'front' ? 'Front' : 'Rear'}</b> ${kinds.map(k =>
        `<button data-lace="${end}|${k}" class="${lacing[end] === k ? 'on' : ''}">${LACING[k].name}</button>`).join(' ')}</li>`;
    }).join('')
      + none(`${p.holes} spokes a wheel. ${shop >= 0 || ownWheels() || state.free ? `Rims, spokes, hubs and lacing are built here: ${state.free ? 'free in free build' : garage && shop < 0 ? 'free, on your own bench' : BUILD_PRICE + ' caps a wheel build'}.` : 'Rims, spokes, hubs and lacing are changed by a wheel builder, at any workshop. Tires change anywhere.'}`);
    // Wheel size, for a 26" frame: 26" or 650b (a conversion; see wheelOf in catalogue.js). A wheel build, like a rim.
    const sizeRows = () => {
      const f = partOf('frame', build.frame), now = build.wheel === '650b' ? '650b' : '26';
      if (f.wheel !== '26' || f.fatTyres) return '';   // a fat bike's frame is built round its own fat wheels
      return head('Wheel size') + `<li class="lace" data-wheel="${now === '26' ? '650b' : '26'}"><b>Wheels</b> ${['26', '650b'].map(w =>
        `<button data-wheel="${w}" class="${now === w ? 'on' : ''}">${w === '26' ? '26"' : '650b'}</button>`).join(' ')}</li>`
        + none(`A 26" frame takes 650b wheels with tires up to ${mostOn650(dimpled(f, build))} mm (a 650b × 42 stands as tall as a 26 × 2.1). Cantilever pads slide up to reach the rims; V-brakes need a framebuilder to move the posts up; disc brakes don't mind.`);
    };
    // A place's parts, in the order you want them (Finn, 2026-12-22: "I love having a ton of items, but scrolling through all of them is a
    // little redundant"): what goes on this bike, the rest of yours, then what you have not found, folded away until asked for. A part
    // that comes in several colours (catalogue.js, COLOURWAYS) is one tile: the colour fitted, or one you have, or its first. Over the
    // tiles, a row of the fitted part's colours, picked like the lacing. Changing a hub's colour is a wheel build, as any hub change is.
    const hex = c => '#' + c.toString(16).padStart(6, '0'), WALLS = { tan: 0xb98a55, grey: 0x5c5f63, black: 0x1c1c1e };
    // A swatch: the part's colour, or a tyre's tread over its wall.
    const swatch = q => q.color != null ? hex(q.color) : `linear-gradient(${hex(q.tread ?? 0x1c1c1e)} 50%, ${hex(WALLS[q.wall] ?? 0x1c1c1e)} 50%)`;
    const isOn = (of, id) => S.isOn(state, of, id), reach = (of, id) => owns(of, id) || (home && !!S.source(state, of, id));
    const hiding = of => !state.free && (of === 'frame' ? state.settings.hideFrames !== false : mineOnly);
    // The row that shows what is folded away, or folds it away again.
    const unfoundRow = (n, hid) => n ? `<li class="lace unfound" data-do="unfound"><b>Not found yet: ${n}</b><small>${hid ? 'Out in the woods, the shops and fresh drops' : 'All of them are shown'}</small><button data-do="unfound">${hid ? 'Show them' : 'Hide them'}</button></li>` : '';
    const partsFor = of => PARTS[of].filter(q => q.id !== FB.DRAFT_ID && q.id !== OB.BAR_DRAFT_ID && (!BAGS.includes(of) || q.id === 'none' || placeOf(q) === of) && (of !== 'frame' || state.free || kept(q) || reach(of, q.id) || isOn(of, q.id)));   // (a resting frame: only yours)
    const slotRows = of => {
      const hid = hiding(of), models = new Map(), mine = q => !state.free && q.id in state.owned[of];
      for (const q of partsFor(of)) { const k = q.base ?? q.id; models.has(k) ? models.get(k).push(q) : models.set(k, [q]); }
      const list = [...models.values()].map(all => {
        const part = all.find(q => isOn(of, q.id)) ?? all.find(mine) ?? all.find(q => reach(of, q.id)) ?? all.find(q => !q.base) ?? all[0], q = standOf(of, part);
        const have = all.filter(c => reach(of, c.id)).length;
        return { part, n: q.on || (q.have && !q.stop) ? q.near?.from === 'bike' ? 3 : 0 : q.have ? 1 : 2, colours: part.id === 'none' || all.length < 2 ? '' : state.free ? `${all.length} colours` : have > 1 ? `yours in ${have} colours` : '' };
      });
      const fitted = PARTS[of].find(q => isOn(of, q.id)), all = (fitted ? coloursOf(of, fitted) : []).filter(q => !hid || reach(of, q.id) || isOn(of, q.id));
      const colours = all.length < 2 ? '' : `<li class="lace colours"><b>Colour</b> ${all.map(q =>
        `<button data-part="${q.id}" data-in="${of}" class="${q.id === build[of] ? 'on' : ''} ${reach(of, q.id) ? '' : 'locked'}"><i style="background:${swatch(q)}"></i>${q.finish}</button>`).join(' ')}</li>`;
      const group = (n, name) => { const some = list.filter(q => q.n === n); return some.length ? (name ? head(`${name} · ${some.length}`) : '') + some.map(q => row(of, q.part, q.colours)).join('') : ''; };
      const lost = list.filter(q => q.n === 2).length;
      const feel = q => q.part.speeds === 0 && q.part.friction, onNow = list.filter(q => q.n === 0), kinds = of === 'shifters' && onNow.some(feel) && !onNow.every(feel)
        ? [['That click into each gear', onNow.filter(q => !feel(q))], ['Friction: nearly any derailleur, found by feel', onNow.filter(feel)]].map(([name, some]) => head(`${name} · ${some.length}`) + some.map(q => row(of, q.part, q.colours)).join('')).join('') : group(0);
      return colours + (kinds + group(3, 'On your other bikes') + group(1, 'Yours, but not for this bike') || none('Nothing here yet.')) + (hid ? '' : group(2, 'Not found yet')) + (state.free ? '' : unfoundRow(lost, hid))
        + (of === 'frame' ? none('Your other frames are in the pile at your garage, to build up in the stand.') : '');
    };
    // A place on the bike as a tile: what is on it, and how many more of yours would go on. A press opens it.
    const placeTile = of => {
      const part = partOf(of, build[of]), off = away.has(of), on = !off && part && part.id !== 'none', c = state.free || of === 'paint' ? 1 : state.owned[of][build[of]] ?? 1;
      const fresh = freshIn(of).filter(q => q.id !== build[of]), clips = !on && clipOn(of), others = new Set(partsFor(of).filter(q => q.id !== 'none' && q.id !== build[of] && reach(of, q.id)).filter(q => !standOf(of, q).stop).map(q => q.base ?? q.id));
      if (part) others.delete(part.base ?? part.id);
      return `<li class="tile place ${on ? '' : 'empty'}" data-place="${of}" data-name="${esc(on ? title(part) : off ? 'Still to fit' : 'Nothing on')}" data-spec="${on ? esc(detail(of, part, build)) : ''}" data-more="${fresh.length && !clips ? `New: ${esc(title(fresh.at(-1)))}` : clips ? `Put on the ${esc(title(clips))}` : others.size ? `${others.size} more ${state.free ? '' : 'of yours '}fit${others.size > 1 ? '' : 's'}` : on ? 'The only one you have that fits' : 'See what goes here'}">${of === 'paint' ? `<i style="background:#${(part.color ?? p.frame.color).toString(16).padStart(6, '0')}"></i>` : pic(of, on ? part.id : (clips || PARTS[of].find(q => others.has(q.base ?? q.id)) || partsFor(of).find(q => q.id !== 'none') || { id: 'none' }).id, p.frame)}
        ${fresh.length ? '<em class="stamp">New</em>' : ''}${others.size || fresh.length ? `<em class="more">${others.size ? `+${others.size}` : ''}</em>` : ''}
        <b>${placeLabel(of)}</b><small>${on ? title(part) : off ? 'Still to fit' : 'Nothing on'}</small></li>`;
    };
    const away = S.hidden(S.offOf(state));
    // The paint job: how a second colour goes on, the lugs, the decals and their colour, over the base colour below.
    const coatRows = () => {
      const job = { ...COAT, ...coatOf(build) }, paints = PARTS.paint.filter(q => q.color != null);
      const words = (key, label, opts) => `<li class="lace look" data-coat="${key}|${opts[(opts.findIndex(([o]) => o === job[key]) + 1) % opts.length][0]}"><b>${label}</b> `
        + opts.map(([o, name]) => `<button data-coat="${key}|${o}" class="${job[key] === o ? 'on' : ''}">${name}</button>`).join('') + '</li>';
      const swatches = (key, label, first) => `<li class="lace look" data-coat="${key}|${[...first.map(([o]) => o), ...paints.map(q => q.id)][([...first.map(([o]) => o), ...paints.map(q => q.id)].indexOf(job[key]) + 1) % (first.length + paints.length)]}"><b>${label}</b> `
        + first.map(([o, name]) => `<button data-coat="${key}|${o}" class="${job[key] === o ? 'on' : ''}">${name}</button>`).join('')
        + paints.map(q => `<button data-coat="${key}|${q.id}" title="${q.name}" class="swatch ${job[key] === q.id ? 'on' : ''}" style="background:${hex(q.color)}"></button>`).join('') + '</li>';
      const cost = state.free ? 'free in free build' : booth === shop && shop >= 0 ? 'paid for this visit: change it all you like' : shop >= 0 ? `${PAINT_PRICE} caps a visit, decals alone ${DECAL_PRICE}` : 'done at a workshop';
      return head('Paint job') + none(`Fades, a second colour, lugs picked out and decals, over the base colour below · ${cost}.`)
        + words('scheme', 'Scheme', Object.entries(SCHEMES))
        + (['maker', 'solid'].includes(job.scheme) ? '' : swatches('second', 'Second colour', []))
        + swatches('accent', 'Lugs and joints', [['none', 'Painted']])
        + (p.frame.bed ? '' : swatches('fork', 'Fork', p.frame.forkPart ? [['maker', 'Its own color'], ['match', 'With the frame']] : p.frame.forkColor ? [['maker', 'As it came'], ['match', 'With the frame']] : [['maker', 'With the frame']]))
        + words('decals', 'Decals', Object.entries(DECALS))
        + (job.decals === 'none' || (job.decals === 'maker' && build.paint !== 'factory') ? '' : swatches('ink', 'Decal colour', [['auto', 'Auto']]))
        + (job.decals === 'own' ? `<li class="none"><b>Your words</b><input data-coattext maxlength="20" placeholder="${esc(p.frame.brand)}" value="${esc(job.text)}"></li>` : '')
        + head('Base colour');
    };
    // A stored bike's parts (Finn, 2026-12-20: "there's a few parts I need from that other bike"): each one taken off into
    // My parts with a press, and each gap filled again with the part it had, or another spare that goes on.
    const lookRows = (b, i) => {
      const held = [...b.parts].sort((x, y) => Object.keys(SLOTS).indexOf(x[0]) - Object.keys(SLOTS).indexOf(y[0]));
      const gaps = missing(b).flatMap(of => {
        const had = partOf(of, b.build[of]), others = Object.keys(state.owned[of]).filter(id => id !== b.build[of] && fitsGap(state, b, of, id));
        const back = fitsGap(state, b, of, had.id);
        return [item(`data-gput="${i}|${of}|${had.id}"`, 'Put back', back, title(had), `${SLOTS[of]} · taken off${back ? ': it is in your spares'
          : isOn(of, had.id) ? ': it is on the bike you ride' : ': you no longer have it'}${others.length ? '' : ' · or put it in the stand and fit another'}`, of, had.id),
          ...others.map(id => item(`data-gput="${i}|${of}|${id}"`, 'Put on', true, title(partOf(of, id)), `${SLOTS[of]} · a spare, into the gap · ${pct(state.owned[of][id])}`, of, id, state.owned[of][id]))];
      });
      return (gaps.length ? head(`Empty places · ${missing(b).length}`) + gaps.join('') : '') + head(`On it · ${b.parts.length} part${b.parts.length === 1 ? '' : 's'}`)
        + held.map(([of, id, c]) => item(`data-gtake="${i}|${of}"`, of === 'frame' ? '' : 'Take off', !state.free, title(partOf(of, id)),
          `${SLOTS[of]} · ${pct(c)}${of === 'frame' ? ' · the frame is the bike' : ' · into your spares'}`, of, id, c, resolve(b.build).frame)).join('');
    };
    // Duplicates (spares.js): second copies of parts. Any workshop buys them, one by one or the lot.
    const dupeRows = selling => {
      const d = dupes(state), free = S.toSell(state), all = free.reduce((n, [of, id, c]) => n + tradeIn(of, c, id), 0);
      return head(`Duplicates · ${d.length}`)
        + (d.length ? (selling && free.length ? item('data-selldupe="all"', `Sell all · ${all}`, true, `Sell ${free.length < d.length ? `the ${free.length} no build is counting on` : `all ${d.length} duplicates`}`, 'Second copies of parts you have.') : '')
          + d.map(([of, id, c], k) => [of, id, c, k]).sort((a, b) => Object.keys(SLOTS).indexOf(a[0]) - Object.keys(SLOTS).indexOf(b[0]))
            .map(([of, id, c, k]) => item(selling ? `data-selldupe="${k}"` : '', selling ? `Sell · ${tradeIn(of, c, id)}` : '', true, title(partOf(of, id)), `${SLOTS[of]} · ${pct(c)}${selling ? '' : ` · worth ${tradeIn(of, c, id)} caps at any workshop`}${(n => n && ` · ${n}`)(aside(of, id, ''))}`, of, id, c)).join('')
          : none(selling ? 'No duplicates. A second copy of a part you have is kept as one, and any workshop buys it.'
            : 'None. A second copy of a part you have comes here; when yours goes onto a kept bike, the duplicate takes its place. Any workshop buys them.'));
    };
    // The frame pile: every frame you own that isn't on the bike you ride. Build it up puts it in the stand (garage.js).
    const planFor = id => {
      const key = JSON.stringify(build) + '|' + Object.keys(SLOTS).map(q => Object.keys(state.owned[q]).length).join(',') + '|' + (state.garage ?? []).length;
      if (plans.key !== key) plans = { key, of: {} };
      return plans.of[id] ??= buildPlan(state, id);
    };
    // What a frame needs (Finn, 2026-12-22: "click into frames that you don't have the necessary components for and see which ones you
    // need, like what standards the bike requires"): what is missing first, each place with the size or kind the frame takes (partsrun.js).
    const needRows = id => {
      const f = partOf('frame', id), all = frameNeeds(state, id), lacks = all.filter(q => !q.have && !q.on), must = lacks.filter(q => !q.spare), have = all.filter(q => q.have);
      const line = (q, part, words) => `<li class="lace fitted">${part ? pic(q.slot, part, f) : ''}<b>${placeLabel(q.slot)}${q.takes ? ` · <span class="takes">${q.takes}</span>` : ''}<small>${words}</small></b></li>`;
      const shopOf = q => WORKSHOPS[q.shop].name, buys = q => (q.no ? `Yours won't go on: ${q.no}. ` : '')
        + (!q.offer ? 'No shop in town has one: look in the woods and at the other shops' : `${title(partOf(q.slot, q.offer.id))} fits, ${q.offer.price} caps: ${q.offer.gotIn ? `${shopOf(q)} gets one in once this frame is in your stand` : shopOf(q)}`);
      const group = (name, some, row) => some.length ? head(`${name} · ${some.length}`) + some.map(row).join('') : '';
      return head(`What the ${title(f)} needs`)
        + none(`${owns('frame', id) || framePile(state).includes(id) ? '' : 'You don\'t have this frame yet. '}${must.length ? `You are missing ${must.length} part${must.length > 1 ? 's' : ''} that go${must.length > 1 ? '' : 'es'} on it.` : all.some(q => q.on) ? 'You have a part for every place, some of them on another bike.' : 'You have a part for every place.'}`)
        + (home && !state.free && framePile(state).includes(id) ? item(`data-garage="bare|${id}"`, 'Put it in', !S.noStand(state), 'Into the stand, bare', S.noStand(state) || 'An empty frame, and you fit each part. It waits there for what you don\'t have, and the shops in town show what goes on it.') : '')
        + (framePile(state).includes(id) ? (plan => item(`data-garage="build|${id}"`, home && !state.free ? 'Built up' : 'Build it up', !plan.no, 'All on at once', plan.no ?? `Your spare parts${plan.borrowed.length ? `, with the ${plan.borrowed.map(of => SLOTS[of].toLowerCase()).join(', ')} off the ${esc(bikeName(build))},` : ''} are picked for it, and the ${esc(bikeName(build))} is kept here.`))(planFor(id)) : '')
        + group('Missing', must, q => line(q, q.offer?.id, buys(q)))
        + group('Missing, but it rides without', lacks.filter(q => q.spare), q => line(q, q.offer?.id, buys(q)))
        + group('On another bike', all.filter(q => q.on), q => line(q, q.on.id, `${title(partOf(q.slot, q.on.id))}, on the ${esc(q.on.bike)}: at the stand you can take it straight off`))
        + group('You have', have, q => line(q, q.have, title(partOf(q.slot, q.have))));
    };
    const NEEDS = id => `<button data-needs="${id}">What it needs</button>`;
    const pileRows = () => {
      const pile = framePile(state);
      return head(`Frame pile · ${pile.length}`)
        + (home && pile.length && S.noStand(state) ? none(S.noStand(state)) : '')
        + (pile.map(id => {
          const plan = planFor(id), f = partOf('frame', id);
          return `<li data-needs="${id}" class="tile">${pic('frame', id)}<b>${[f.year, title(f)].filter(Boolean).join(' ')}</b><small>${plan.no ?? 'You have a part for every place on it'}</small></li>`;
        }).join('') || none('Every frame you find, buy or have built that is not on the bike lies here. Pick one to put it in the stand and build it up from your parts.'));
    };
    // What can be done with a bike in the garage, and what is on it: b is one kept there, or the one here (i is -1).
    const bikePage = i => {
      const b = state.garage?.[i], name = esc(b ? b.name : bikeName(build)), spare = b ? null : spareBike(state);
      if (!b) return head(`The ${name}`)
        + item('data-do="here"', 'Open', true, standing() ? 'Carry on with it' : 'Its parts', standing() ? `Still to fit: ${list(S.toFit(state))}` : 'Everything on it, and what else you have for each place')
        + item('data-do="fit"', 'Set it up', true, 'Bike fit', 'Saddle height and tilt, bars, brake levers, tire pressure')
        + item('data-garage="store"', 'Store it', !state.free && !spare.lacking, 'Leave it here',
          state.free ? 'Not in free build.' : spare.lacking ? `Then ride out on your spare parts: you have no spare ${spare.lacking.map(q => SLOTS[q].toLowerCase()).join(', ')}.`
            : `And ride out on a bike made of your spare parts: the ${bikeName(spare.build)}. Its parts come out of your spares while it's stored.`);
      const gaps = missing(b), undone = home && gaps.length, fits = gaps.length ? [] : PEOPLE.filter(q => q.kind && !state.sold?.[q.id] && q.kind.test(resolve(b.build)));
      return head(`The ${name}`)
        + none(`${b.parts.length} part${b.parts.length === 1 ? '' : 's'} · worth ${worth(b)} caps${gaps.length ? ` · unfinished, still to fit: ${list(gaps)}` : ''}${fits.length ? ` · ${fits.map(q => q.name).join(' and ')} would buy it` : ''}`)
        + (undone ? item(`data-garage="stand|${i}"`, b.rode ? 'Into the stand' : 'Carry on', !state.free, b.rode ? 'Mend it' : 'Carry on with it', state.free ? 'Not in free build.' : 'Into the stand, to fit what is missing')
          : item(`data-garage="swap|${i}"`, 'Ride it', !state.free, 'Ride it', state.free ? 'Not in free build.' : `${gaps.length ? 'What is missing is made up from your spares, or off the bike you came on. ' : ''}The ${esc(bikeName(build))} takes its place here`))
        + item(`data-loop="${i}"`, 'Compare', true, 'Test loop', `Ride it and the ${esc(bikeName(build))} round the same loop, section by section`)
        + (undone && !b.rode && !state.free ? item(`data-garage="apart|${i}"`, 'Take apart', true, 'Take it apart', 'Its parts go in your spares, the frame on the pile, and its stand is free') : '')
        + lookRows(b, i);
    };
    const loopPage = i => {
      const b = state.garage[i], other = b.build, yours = loopOf(build), rival = loopOf(other);
      const fa = feelOf(resolve(build), tuneFor(build)), fb = feelOf(resolve(other), tuneFor(other)), sec = t => `${t.toFixed(t < 2 ? 2 : 1)} s`;
      let ta = 0, tb = 0;
      return head(`Test loop · yours vs the ${esc(b.name)}`) + LOOP.map(L => {
        const x = yours[L.id], y = rival[L.id], d = y.t - x.t;
        ta += x.t; tb += y.t;
        return none(`<b>${L.name}</b> · ${sec(x.t)} vs ${sec(y.t)} · ${Math.abs(d) < 0.005 ? 'level' : `yours ${d > 0 ? 'quicker' : 'slower'} by ${sec(Math.abs(d))}`}`
          + (L.id === 'descent' ? ` · yours shakes you ${x.shake < y.shake * 0.97 ? 'less' : x.shake > y.shake * 1.03 ? 'more' : 'about as much'}` : '') + `<br>${L.note}`);
      }).join('') + none(`<b>Whole loop</b> · ${sec(ta)} vs ${sec(tb)}`)
        + none(`<b>Yours</b>: ${fa.frame}; ${fa.speed}; ${fa.climb}<br><b>The ${esc(b.name)}</b>: ${fb.frame}; ${fb.speed}; ${fb.climb}`);
    };
    // The garage: the bikes kept here, and the frames, tools and spares.
    const garageList = () => {
      const kept = state.garage ?? [], half = b => home && !state.free && !whole(b) && !b.rode;
      // Bikes as every other list has them (Finn, 2026-12-23: "scrollable in the standard 3x grid with sub-options for each"): a tile each, the whole
      // bike as far as it has got, and what can be done with one on a page of its own (bikePage).
      const tile = (b, i, attr = 'kept') => { const gaps = missing(b);
        return `<li data-${attr}="${i}" class="tile">${pic('whole', wholePic(b.build, gaps))}<b>${esc(b.name)}</b><small>${gaps.length ? `${gaps.length} to fit: ${list(gaps)}` : `Whole · worth ${worth(b)} caps`}</small></li>`; };
      const tiles = (is, attr) => kept.map((b, i) => is(b) ? tile(b, i, attr) : '').join('');
      const going = S.builds(state), used = S.standsUsed(state), all = S.stands(state), others = kept.filter(b => !half(b)).length;
      const waiting = home && going.length ? head(`Your builds · ${going.length}`) + none(`${standing() ? `The ${esc(bikeName(build))} is in the stand in front of you. ` : ''}You have ${all} repair stand${all === 1 ? '' : 's'}${used >= all ? `, ${all === 1 ? 'taken' : 'all taken'}. Another is ${S.STAND_PRICE} caps at the co-op or the bike shop` : `, ${all - used} free: start another from the frame pile`}.`) + going.map(b => tile(b, kept.indexOf(b))).join('') : '';
      return waiting + head(`Your garage · ${others} bike${others === 1 ? '' : 's'} kept`)
        + `<li data-kept="-1" data-mark="${standing() ? 'In the stand' : 'Riding'}" class="tile on">${pic('whole', wholePic(build, S.offOf(state)))}<b>${esc(bikeName(build))}</b><small>${standing() ? `${S.toFit(state).length} to fit` : 'The one you are on'}</small></li>`
        + tiles(b => !half(b))
        + none('People who want a bike buy it from your garage: ride out to them and press Enter.')
        + pileRows()
        // The test loop: the same rider rides this bike and a kept one round the same made-up loop, section by section.
        + head('Test loop')
        + none(kept.length ? `Pick a bike to ride against the ${esc(bikeName(build))}: a sprint, a flick, a climb, a rough descent and a hairpin.` : 'Store a bike here to compare it with the one you ride, back to back.')
        + tiles(() => true, 'loop')
        // The workbench: your own truing stand, a bottle of lube, a spoke key and a pump. Wheel builds are free here too.
        + (story(state) ? bench() + barBench() : '')
        + head('Workbench')
        + item('data-home="true"', 'True', tooled(state, 'wheels') && !state.free && (state.true ?? 1) < 0.995, 'True the wheels', !tooled(state, 'wheels') ? `${NO_STAND}, and trues them · they are ${Math.round((state.true ?? 1) * 100)}% true` : `On your own truing stand: free · they are ${Math.round((state.free ? 1 : state.true ?? 1) * 100)}% true`)
        + item('data-home="lube"', 'Lube', !(state.lubed > 0), 'Lube the chain', state.lubed > 0 ? `Lubed for another ${US.miles(state.lubed)} miles` : `From the bottle on the bench: free · a little easier to pedal for ${US.miles(LUBE_LASTS)} miles`)
        + (state.trouble ? item('data-home="fix"', 'Fix', true, `Sort out the ${troubleName(state.trouble)}`, 'With the tools on the pegboard: free') : '')
        + tubelessRows(true)
        + (tooled(state, 'wheels') ? none('Rims, spokes, hubs and lacing are built here for nothing: pick them under Bike › Wheels and tires.') : '')
        // Riding with friends: the friends' bin, shared by everyone on the ride (party.js). First to take a part gets it.
        + (friends?.on() ? head(`Friends' bin · ${friends.list().length} in it`)
          + (friends.list().map(it => item(`data-home="fget|${it.key}"`, 'Take', true, title(partOf(it.slot, it.id)), `${SLOTS[it.slot]} · ${pct(it.cond ?? 1)} · put in by ${esc(it.from)}`, it.slot, it.id)).join('')
            || none('Empty. Share a spare below and your friends can take it from their own garage tab.'))
          + head(`Spares you could share · ${spares(state).length}`)
          + (spares(state).map(([of, id, c]) => item(`data-home="fput|${of}|${id}"`, 'Share', true, title(partOf(of, id)), `${SLOTS[of]} · ${pct(c)} · into the friends' bin`, of, id)).join('')
            || none('No spares: everything you own is on the bike.')) : '')
        + dupeRows(false)
        + head(`The wall · ${(state.wall ?? []).length}/${WALL} photos`)
        + item('data-wall="hang"', 'Hang it', !standing(), `Hang a photo of the ${bikeName(build)}`, (state.wall ?? []).length >= WALL ? 'The wall is full: the oldest photo comes down.'
          : 'Pinned up over the workbench. Builds that go in the build book, and bikes you sell, go up by themselves.')
        + [...(state.wall ?? [])].reverse().map(ph => { if (ph.build) photoOf(`wall|${ph.id}`, ph.build);
          return item(`data-wall="down|${ph.id}"`, 'Take down', true, esc(ph.name), `${esc(ph.caption)} · ${ph.date} · ${US.miles(ph.at)} miles on the clock`, ph.thumb ? 'snap' : 'wall', ph.id); }).join('');
    };
    // This bike (Finn, 2026-12-20: "a this bike tab where you can just see everything that's on a bike"): every part on
    // the bike being ridden, in slot order.
    const bikeRows = () => {
      const left = S.toFit(state);
      const on = Object.keys(SLOTS).filter(of => of !== 'paint' && build[of] && build[of] !== 'none' && !away.has(of) && partOf(of, build[of]));
      // An empty place: a press opens its parts, on its tab.
      const gap = of => {
        const have = PARTS[of].filter(q => q.id !== 'none' && S.source(state, of, q.id)), go = have.filter(q => !S.stops(state, of, q.id)).length;
        const wait = !go && have.length ? S.stops(state, of, have[0].id) : '';
        const other = go && !state.free ? have.filter(q => S.source(state, of, q.id).from === 'bike' && !S.stops(state, of, q.id)).map(q => [q, S.source(state, of, q.id)]).sort((a, b) => a[1].n - b[1].n)[0] : null;
        const next = home && !state.free ? plan(state, { build: state.build, off: S.offOf(state) }).find(q => q.slot === of) : null, ready = next?.have && !S.stops(state, of, next.have);
        const sold = !go && next?.offer ? ` · ${WORKSHOPS[next.shop].name} has the ${title(partOf(of, next.offer.id))}, ${next.offer.price} caps` : '';
        return `<li class="lace gap" data-gap="${of}"><b>${placeLabel(of)}</b>${ready ? `<button data-fitgap="${of}|${next.have}">Fit the ${title(partOf(of, next.have))}</button>` : other ? `<button data-fitgap="${of}|${other[0].id}">Take the ${title(other[0])} off the ${esc(state.garage[other[1].i].name)}</button>` : ''}<button data-gap="${of}">Pick one</button>${S.WITHOUT.includes(of) ? `<button data-without="${of}">Go without</button>` : ''}`
          + `<small>${PLAIN[of] ? PLAIN[of].split('. ')[0].replace(/\.$/, '') + '. ' : ''}${go ? `${go} of yours go${go === 1 ? 'es' : ''} on` : !have.length ? 'You have none, on this bike or another: find or buy one' : /^goes on/.test(wait) ? wait[0].toUpperCase() + wait.slice(1) : `None of your ${have.length} go on it as it is`}${sold}</small></li>`;
      };
      const fittedRow = of => {
        const id = build[of], c = state.owned[of][id] ?? 1;
        if (!home || state.free || of === 'frame' || !REAL.includes(of)) return placeTile(of);
        return `<li class="lace fitted">${pic(of, id, p.frame)}<b>${title(partOf(of, id))}<small>${placeLabel(of)} · ${pct(c)}${markOf(state, of, id) ? ` · ${esc(markOf(state, of, id))}` : ''}</small></b><button data-place="${of}">Change</button><button data-off="${of}">Take off</button></li>`;
      };
      return (left.length ? head(`In the stand · ${left.length} to fit`) + none(`Fit them in any order that works. ${S.came(state) ? `Stop whenever you like: it waits here as it is, and you ride out on your ${esc(S.came(state).name)}.` : 'You can only ride it once it is whole.'}`)
        + left.map(gap).join('') + `<li class="lace" data-do="fitall"><b>Fit the rest for me</b><small>From your spares</small><button data-do="fitall">Fit the rest</button></li>` : '')
        + '<li class="lace" data-do="fit"><b>Bike fit</b><small>Saddle height and tilt, bars, brake levers, tire pressure</small><button data-do="fit">Set it up</button></li>'
        + warnings() + recent()
        + head(`${left.length ? 'On it so far' : 'Everything on it'} · the ${esc(bikeName(build))}`)
        + none(`${on.length} parts on it · ${state.free ? 'free build · ' : ''}`
          + `wheels ${Math.round(trueNow * 100)}% true${state.lubed > 0 ? ` · chain lubed for ${US.miles(state.lubed)} miles` : ''}.`)
        + (home && !state.free ? none('Take off puts a part in your spares, and what hangs on it with it.') : '')
        + on.map(fittedRow).join('')
        + `<li class="lace" data-do="numbers"><b>Ride numbers</b><small>${state.settings?.allNumbers ? 'Every one, and how it feels in words' : 'The five main ones, and any a part would change'}</small><button data-do="numbers">${state.settings?.allNumbers ? 'Show fewer' : 'Show them all'}</button></li>`;
    };
    // Saved builds: this one to save under its own name (no typing; the box above takes another), yours, then the game's own.
    const rigRows = () => {
      const mine = savedRigs(), all = { ...PRESETS, ...mine }, is = Object.keys(all).find(n => same(all[n], build));
      const rig = n => `<li class="tile ${n === is ? 'on' : ''}" data-rig="${esc(n)}">${pic('whole', wholePic(all[n]))}<b>${esc(n)}</b><small>${title(resolve(normalise(all[n], () => true)).frame)}</small></li>`;
      return (standing() ? '' : '<li class="lace" data-do="play"><b>Play build</b><small>The bike comes apart, then goes together a part at a time, to watch or to film</small><button data-do="play">Play</button></li>')
        + (standing() ? '' : item('data-saverig', is ? '' : 'Save', !is, is ? `Saved: ${esc(is)}` : 'Save this build', is ? 'Any change to it makes a new build to save.' : `As "${esc(rigName(build))}"`))
        + (Object.keys(mine).length ? head('Yours') + Object.keys(mine).map(rig).join('') : '') + head('Ready-made') + Object.keys(PRESETS).filter(n => !(n in mine)).map(rig).join('');
    };
    // Wheelsets: the wheels on the bike kept whole, tyres on, and put back on later, anywhere (garage.js).
    const wheelsetRows = () => {
      const kept = state.wheelsets ?? [], spare = spareWheels(state), bench = shop >= 0 || ownWheels();
      const can = !state.free && !standing() && bench && kept.length < WHEELSETS && !spare.no;
      const worst = w => Math.min(...w.parts.map(([, , c]) => c));
      return head(`Wheelsets · ${kept.length} kept`)
        + item('data-wset="keep"', 'Keep them', can, 'Keep these wheels as a set', state.free ? 'Not in free build.' : standing() ? 'Finish the bike in the stand first.'
          : !bench ? garage ? `${NO_STAND}.` : 'Spare wheels are built at a workshop or in your garage. Kept wheels go on anywhere.' : kept.length >= WHEELSETS ? 'The wheel rack is full.' : spare.no ? spare.no
          : `Tires on, lacing and all. The bike gets wheels built from your spares: ${title(partOf('rims', spare.build.rims))} on ${title(partOf('hubs', spare.build.hubs))}, ${title(partOf('tyres', spare.build.tyres))} · ${garage && shop < 0 ? 'free on your own bench' : `${BUILD_PRICE} caps`}.`, 'rims', build.rims)
        + kept.map((w, i) => `<li class="lace wset"><b>${esc(w.name)}</b><small>${title(partIn(w, 'tyres'))} · ${title(partIn(w, 'spokes'))}${w.wheel === '650b' ? ' · 650b' : ''} · ${Math.round((w.true ?? 1) * 100)}% true${w.tubeless ? ' · tubeless' : ''}${w.parts.some(([, , c]) => c < 1) ? ` · most worn ${Math.round(worst(w) * 100)}%` : ''}</small>`
          + `<button data-wset="on|${i}" class="${state.free ? 'locked' : ''}">Put on</button> <button data-wset="apart|${i}">Take apart</button></li>`).join('')
        + (kept.length ? '' : none('Build a pair of wheels here, keep them, and put them back on whenever: a set for gravel, a set for the woods.'));
    };
    // The Bike tab: This bike, an area's board with what is set there besides parts, or one place.
    const board = () => placesIn(area).map(placeTile).join('') + (area === 'wheels' ? laceRows() + wheelsetRows() : area === 'gears' ? warnings() : area === 'extras' ? head('Packing') + item('data-do="pack"', 'Pack', true, 'Pack the bike', summary(state, p) || 'What goes in which bag') : '');
    const bikeTab = () => area === 'round' ? ROUND.map(placeTile).join('') : area === 'now' ? bikeRows() : area === 'fit' ? fitRows() : area === 'rigs' ? rigRows() : !place ? board()
      : (PLAIN[place] ? none(PLAIN[place]) : '') + (place === 'paint' ? coatRows() : place === 'stem' ? stemRows() + spacerRow() : '') + slotRows(place);
    el.parts.innerHTML = needing ? 'bike' in needing ? bikePage(needing.bike) : 'loop' in needing ? loopPage(needing.loop) : needRows(needing.frame) : slot === 'kit' ? kitRows() : slot === 'carried' ? carriedRows() + larder() + bag() : slot === 'shop' ? shopList() : slot === 'garage' ? garageList() : slot === 'book' ? bookRows(p) : bikeTab();
    if (!needing && PAGED.includes(slot)) leaf();
    drawnAt = spot();
    spots = null;
    showStats(build);
    const rigs = { ...PRESETS, ...savedRigs() }, mine = savedRigs();
    const current = Object.keys(rigs).find(n => same(rigs[n], build));
    el.rigs.innerHTML = `<option value="">${current ? '' : 'Unsaved build'}</option>` + Object.keys(rigs).map(n =>
      `<option ${n === current ? 'selected' : ''} value="${n.replace(/"/g, '&quot;')}">${n in mine ? '' : '★ '}${n.replace(/</g, '&lt;')}</option>`).join('');
    if (peek) { el.parts.querySelector(`[data-buy="${peek.key}"], [data-complete="${peek.key}"], [data-bin="${peek.key}"], [data-spool="${peek.key}"]`)?.classList.add('peek'); showStats(shown()); }
    if (held?.part) { const at = rows().findIndex(li => li.dataset.part === held.part && li.dataset.in === held.in); if (at >= 0) focus = at; }
    showFocus(false);
    wantPictures();
    ui.classList.toggle('round', rounding() || packing());
    pack.show(packing()); pack.draw();
  }

  // One heading of a long tab at a time: the rest leave the list, their names stay on the strip.
  let drawnAt = '';                       // the page the list was last drawn for (spot())
  function leaf() {
    const all = [], order = Object.values(SHARED[slot] ?? {}).flat(), place = q => order.indexOf(q.head) < 0 ? 99 : order.indexOf(q.head);
    let now = null;
    for (const li of [...el.parts.children]) {
      if (!now || (li.classList.contains('head') && !li.classList.contains('sub'))) {
        const head = li.textContent.replace(/ ·.*/, ''), name = pageOf(slot, head), page = all.find(q => q.name === name) ?? (all.push({ name, parts: [] }), all.at(-1));
        page.parts.push(now = { head, of: [] });
      }
      now.of.push(li);
    }
    const at = Math.max(0, all.findIndex(q => q.name === pages[slot]));
    el.parts.replaceChildren(...(all[at]?.parts ?? []).sort((a, b) => place(a) - place(b)).flatMap(q => q.of));
    pages[slot] = all[at]?.name;
    leaves = all.map(q => q.name);
  }

  // The controller's place in the list: every row you can pick or slide, not the headings or notes.
  const rows = () => [...el.parts.querySelectorAll('li')].filter(li => !li.classList.contains('head') && (!li.classList.contains('none') || li.querySelector('input')));
  // A row with several choices on it (the lacing for each wheel) has its own highlight, moved with
  // left and right: sub is its place among the row's choice buttons, starting on the one in use.
  let sub = -1, rigAt = -1, mineOnly = false;   // mineOnly: hide parts not found
  const picked = key => !peek?.rest && peek?.key === key;
  const untried = row => (q => q && !picked(q))(row?.dataset.complete ?? row?.dataset.spool ?? row?.dataset.buy);   // a complete bike, a recabling or a part is picked before Cross can buy it
  const choices = row => [...(row?.querySelectorAll('button') || [])];
  // Buttons one under the other (a complete bike's, a spool's, a bare frame's) are chosen between with up and down, going on to the
  // next row past the last one; ones side by side with left and right (Finn, 2026-12-22). Asked of the page, since a narrow list
  // can stack a row's too. Left and right leave a stacked row at once: such tiles stand side by side.
  const stacked = many => many.length > 1 && many.every((b, i) => !i || b.getBoundingClientRect().top >= many[i - 1].getBoundingClientRect().bottom - 2);
  const along = (row, many, dir) => many.length > 1 && !untried(row) && !!many[sub + dir];
  function showFocus(scroll) {
    const list = rows(), air = toAir ? list.findIndex(li => li.querySelector('[data-fit=psi]')) : -1; toAir = false;
    if (air >= 0) { focus = air; scroll = true; }
    focus = Math.max(0, Math.min(focus, list.length - 1));
    list.forEach((li, i) => li.classList.toggle('focus', i === focus));
    const many = choices(list[focus]);
    if (many.length < 2) sub = -1;
    else if (sub < 0 || sub >= many.length) sub = Math.max(0, many.findIndex(b => b.dataset.off && untaken() || b.classList.contains('on')));
    el.parts.querySelectorAll('.sub').forEach(b => b.classList.remove('sub'));
    if (sub >= 0 && !untried(list[focus])) many[sub].classList.add('sub');
    if (scroll && list[focus]) {            // glide the list so the highlight sits in the middle
      const box = el.parts.getBoundingClientRect(), at = list[focus].getBoundingClientRect();
      el.parts.scrollTo({ top: el.parts.scrollTop + at.top - box.top - el.parts.clientHeight / 2 + at.height / 2, behavior: 'smooth' });
    }
    showSubs(list);
    showBar(list[focus], many);
    showCard(by === 'touch' ? null : list[focus]);
    preview();
  }
  // The tab you are on in the middle of the strip, so the ones either side show.
  function showTab() {
    const on = el.slots.querySelector('.on');
    if (on) el.slots.scrollTo({ left: on.offsetLeft - el.slots.offsetLeft - (el.slots.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }
  const lore = part => part?.says ? ` data-lore="${esc(part.says)}"` : '';   // what is known about a part (makerparts.js), under its card
  // The card under the grid: the whole name and notes of the tile highlighted or under the pointer,
  // which a tile has only room to start.
  function showCard(li) {
    const tile = li?.classList.contains('tile');
    el.card.hidden = !tile;
    const all = tile && by !== 'touch' ? rows() : [], at = all.indexOf(li);
    if (!tile) return;
    const d = li.dataset, note = 'spec' in d && 'notes' in d ? d.notes : li.querySelector('small').innerHTML;
    el.card.innerHTML = `${at >= 0 ? `<em>${at + 1} / ${all.length}</em>` : ''}<b>${d.place ? d.name : li.querySelector('b').innerHTML}</b>${specs(d.spec)}<small>${d.why ? `<em class="no">✗ ${esc(d.why)}</em>` : d.but ? `<em class="but">Goes on, but not well.</em> ${esc(d.but)}` : d.place ? d.more : note}</small>`
      + (d.papers ? `<div class="papers">${d.papers}</div>` : '') + (d.lore && !`${d.spec} · ${note} · ${d.papers ?? ''}`.includes(d.lore) ? `<div class="papers">${d.lore}</div>` : '');   // not what is over it already
  }
  // What a part measures, each figure on its own: "580 mm · 5° sweep" as two.
  const specs = text => text ? `<span class="specs">${esc(text).split(' · ').map(q => `<i>${q}</i>`).join('')}</span>` : '';
  // The mouse moves the highlight too (only when it has moved: the list also scrolls under a mouse lying still).
  el.parts.addEventListener('mousemove', e => {
    if (!e.movementX && !e.movementY) return;
    const li = e.target.closest('li'), at = li && !li.classList.contains('focus') ? rows().indexOf(li) : -1;
    if (at < 0) return;
    using('keys');
    focus = at; sub = -1; rested = true;
    showFocus(false);
  });
  el.slots.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.slots.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  // Up and down in the grid: to the tile in the row above or below nearest across. Rows that span the
  // list (headings' notes, lacing, sliders) are stepped through one at a time. Measured by where the page lays them (offsetTop),
  // not by what shows: the tile you are on is drawn a little bigger, which once put its own neighbours in "another row".
  function gridStep(list, i, dir) {
    const from = list[i];
    if (!from?.classList.contains('tile')) return i + dir;
    const x = from.offsetLeft + from.offsetWidth / 2;
    let best = -1, top = null, gap = Infinity;
    for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
      const b = list[j];
      if (top === null) { if (b.offsetTop === from.offsetTop) continue; top = b.offsetTop; }
      else if (b.offsetTop !== top) break;
      const d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
      if (d < gap) { gap = d; best = j; }
    }
    return best < 0 ? i : best;
  }

  // Subcategories: the headings inside a tab (Drivetrain: crankset, derailleurs, cassette, chain...).
  // Each is { name, at }, at being the place of its first row in rows(). A strip under the tabs names
  // them, the one the highlight is in lit; left and right on the controller jump between them.
  function sections(list = rows()) {
    const out = [];
    for (const h of el.parts.querySelectorAll('li.head')) {
      let next = h.nextElementSibling;
      while (next && !list.includes(next) && !next.classList.contains('head')) next = next.nextElementSibling;
      if (next && list.includes(next)) out.push({ name: h.textContent.replace(/ ·.*/, ''), at: list.indexOf(next) });
    }
    return out;
  }
  const sectionAt = (secs, i) => secs.reduce((k, s, j) => s.at <= i ? j : k, 0);
  function showSubs(list) {
    if (needing || guest) {
      el.subs.hidden = false;
      const secs = sections(list), now = sectionAt(secs, focus);
      el.subs.innerHTML = '<button data-do="up">‹ Back</button>' + secs.map((s, j) => `<button data-sec="${s.at}" class="${j === now ? 'on' : ''}">${s.name}</button>`).join('');
      return centreSub();
    }
    if (slot === 'shop') {                 // the shop's aisles
      el.subs.hidden = false;
      el.subs.innerHTML = aisles.map(([id, name]) => `<button data-aisle="${id}" class="${id === aisle ? 'on' : ''}">${name}</button>`).join('');
      return centreSub();
    }
    const strip = slot === 'bike' ? place ? placesIn(area).map(of => ['place', of, placeLabel(of), of === place]) : AREAS.map(([id, name]) => ['area', id, name, id === area])
      : PAGED.includes(slot) ? leaves.map(name => ['page', name, name, name === pages[slot]]) : null;
    if (strip) {
      el.subs.hidden = false;
      el.subs.innerHTML = (place && slot === 'bike' ? `<button data-do="up">‹ ${back?.aisle ? 'Shop' : AREAS.find(([id]) => id === (['now', 'round'].includes(back?.area) ? back.area : area))[1]}</button>` : '')
        + strip.map(([kind, id, name, on]) => `<button data-${kind}="${esc(id)}" class="${on ? 'on' : ''}">${esc(name)}</button>`).join('');
      return centreSub();
    }
    const secs = sections(list), now = sectionAt(secs, focus);
    el.subs.hidden = secs.length < 2;
    el.subs.innerHTML = secs.length < 2 ? '' : secs.map((s, j) => `<button data-sec="${s.at}" class="${j === now ? 'on' : ''}">${s.name}</button>`).join('');
    centreSub();
  }
  function centreSub() {
    const on = el.subs.querySelector('.on');
    if (on) el.subs.scrollLeft = on.offsetLeft - el.subs.offsetLeft - (el.subs.clientWidth - on.offsetWidth) / 2;
  }
  // Over the counter: an offer paid for and yours. True if it goes on the bike in your stand, which then counts on it.
  // size: the wheel size of a rim or tire, else the bike's if it comes in it here (sizes.js).
  function buy(o, size) {
    const run = runHere(), has = sizesHere(o), mine = has && wheelFor((run?.at ?? state).build);
    if (has) size = has.includes(size) ? size : has.includes(mine) ? mine : has[0];
    state.caps -= o.price;
    take(o.slot, o.id, o.condition, true, `bought it ${WORKSHOPS[shop].kind === 'shop' ? 'new ' : ''}at ${WORKSHOPS[shop].name}`, size);
    if (o.flaw) mark(state, o.slot, o.id, `A second from ${WORKSHOPS[shop].name}. ${o.flaw}`);
    if (!o.always) state.bought.push(o.key);   // the common items never sell out
    return !!run && (!has || size === mine) && buyFor(state, o.slot, o.id, run.bike);
  }
  // Everything the bike in your stand still needs that this shop has, as far as your caps go.
  const wanted = run => plan(state, run.at, shop).filter(q => q.offer && q.shop === shop).map(q => q.offer);
  const afford = list => { let left = state.caps; const k = list.findIndex(o => (left -= o.price) < 0); return k < 0 ? list : list.slice(0, k); };
  function grab() {
    const run = runHere(), list = run ? afford(wanted(run)) : [];
    if (!list.length) return;
    list.forEach(buy);
    peek = null;
    sound.coin();
    changed();
    save();
    rebuild();
    refresh();
    const at = runNow().at, more = plan(state, at, shop).filter(q => !q.have).length;
    say(`Bought ${list.length} part${list.length > 1 ? 's' : ''} for the ${run.bike.name}`, more ? `${more} more to get` : 'That is all of it. Home to put it together');
  }
  function walk(to, of) {                  // to another aisle of the shop, and to the first of one kind of part there
    const was = peek || running();
    aisle = to; focus = 0; sub = -1; peek = null; needing = null; folded = '';
    if (was || running()) rebuild();         // else it is your own bike before and after
    refresh();
    if (rows()[0]?.dataset.for) { focus = 1; showFocus(false); }   // on the first part, past which bike it is for
    el.parts.scrollTop = 0;
    const at = of ? rows().findIndex(li => li.dataset.buy && forSale().find(o => o.key === li.dataset.buy)?.slot === of) : -1;
    if (at >= 0) { focus = at; showFocus(false); rows()[at].scrollIntoView({ block: 'center' }); }
  }
  function jumpSection(step) {
    if (!needing && slot === 'shop') { const to = aisles[aisles.findIndex(([id]) => id === aisle) + step]; if (to) walk(to[0]); return true; }
    if (!needing && !guest && (slot === 'bike' || PAGED.includes(slot))) {      // round the strip, end to end, past the bike itself: L2 and R2 zoom there, so it would be a dead end (Circle goes back to it)
      const all = slot !== 'bike' ? leaves : place ? placesIn(area) : AREAS.map(([id]) => id).filter(id => id !== 'round'), at = all.indexOf(slot !== 'bike' ? pages[slot] : place || area);
      const to = all[(at + step + all.length) % all.length];
      if (slot !== 'bike') turnTo(to); else if (place) openPlace(to); else visit('bike', to);
      return true;
    }
    const list = rows(), secs = sections(list);
    if (secs.length < 2) return false;
    const j = Math.max(0, Math.min(secs.length - 1, sectionAt(secs, focus) + step)), end = secs[j + 1]?.at ?? list.length;
    const fitted = list.slice(secs[j].at, end).findIndex(li => li.classList.contains('on'));
    focus = secs[j].at + Math.max(0, fitted);          // on the part fitted in that slot, if there is one
    sub = -1; rested = true;
    if (!peek?.rest) unpeek();
    showFocus(true);
    return true;
  }

  // The legend along the foot of the screen (Finn, 2026-12-22: "definitely have like a legend for buttons and controls"): first what
  // the buttons do to the row under the highlight, then what they always do, in the same places on every tab. Each can be clicked
  // or tapped as well. Written for a controller, the keys or a finger, whichever is in use.
  const KEY = { '✕': 'Enter', '△': 'T', '□': 'P', '◯': 'Esc', 'L1 R1': 'Q E', 'L2 R2': 'Z C', L3: 'O', R3: 'L', Touchpad: 'U' };
  let handWas = null;
  const FEW = 4, fewTimes = () => (state.settings?.ringSeen ?? 0) <= FEW;      // the visits to the bike that say how the sticks move about it
  function showBar(row, many) { drawBar(row, many); showGuide(); }
  function drawBar(row = rows()[focus], many = choices(row)) {
    const pad = by === 'pad', touch = by === 'touch', k = q => touch ? '' : pad ? q : KEY[q] ?? q;
    handWas = hand?.word();
    const sip = hand?.word() && { k: pad ? 'L3' : touch ? '' : 'V N', what: pad || touch ? hand.word() : 'Sip, drag', act: 'sip' }, own = !guest;   // own: your bike, not somebody else's
    if (play) return void (el.bar.innerHTML = legend(['|', { k: k('◯'), what: 'Stop', act: 'stop' }]));
    if (look) {
      const part = !!lone;   // a part by itself: nothing to step to, and no bike to build
      const how = pad ? [['R stick', 'Look round'], ['L stick', 'Move'], ['L2 R2', 'Zoom'], ['L1 R1', 'Next part']]
        : touch ? [['Drag', 'Look round'], ['Pinch', 'Zoom'], ['Tap', 'Go to a part'], ['Two-fingers', 'Move']] : [['Drag', 'Look round'], ['Wheel', 'Zoom'], ['Click', 'Go to a part'], ['Right-drag', 'Move'], ['Q E', 'Next part']];
      return void (el.bar.innerHTML = legend([...how.filter(([, what]) => !part || !/part/.test(what)).map(([q, what]) => ({ k: q, what })), '|', sip, own && !part && { k: k('△'), what: 'Next rig', act: 'rig' }, { k: k(pad ? 'R3' : '◯'), what: 'Back to the list', act: 'look', go: true }]));
    }
    const out = { k: k('◯'), what: standing() ? S.came(state) ? 'Pause, ride yours' : 'Leave it' : running() || news ? 'Ride on' : peek && !lone ? 'Ride yours' : slot === 'carried' && listing ? 'Back to the bags' : slot === 'book' ? 'Back to the Book' : 'Ride it', act: 'ride', go: true };
    if (packing()) return pack.bar();
    // Few entries (Finn, 2027-01-01, yes to "five is about what anyone reads"): how to move about is said the first few times only, the tabs' and headings' buttons stand beside them already, and Undo is there when there is something to undo.
    const undoing = { k: k('Touchpad'), what: 'Undo', act: 'undo', off: !undos.length, wide: !undos.length }, fitting = !(slot === 'bike' && area === 'fit' && !place) && { k: k('□'), what: 'Bike fit', act: 'fit', wide: true };
    if (rounding()) return void (el.bar.innerHTML = legend([!touch && { k: k('✕'), what: news ? keepWord() : clipOn(rows()[focus]?.dataset.place) ? 'Put on' : 'Open', act: 'open', main: true },
      ...(!fewTimes() ? [] : touch ? [['Tap', 'Pick a part, again to open'], ['Drag', 'Turn'], ['Pinch', 'Zoom']] : pad ? [['L stick', 'Move'], ['R stick', 'Turn'], ['L2 R2', 'Zoom']] : [['Point', 'Pick a part'], ['Drag', 'Turn'], ['Wheel', 'Zoom']]).map(([q, what]) => ({ k: q, what })),
      '|', sip, { k: k('△'), what: 'List', act: 'list' }, fitting, undos.length && undoing, out]));
    const d = row?.dataset ?? {}, slider = row?.querySelector('input[type=range]');
    const button = row?.querySelector('button');
    let cross = '';
    if (slider) cross = '';
    else if (untried(row)) cross = 'Pick it';
    else if (d.theirs) cross = guest?.at === d.theirs ? 'Whole bike' : 'Look at it';
    else if (d.place && clipOn(d.place)) cross = 'Put on';
    else if (d.place || d.kept || d.loop && !button || d.needs && !button) cross = 'Open';
    else if (d.rig) cross = 'Ride it';
    else if (many.length > 1 && sub >= 0) cross = many[sub].textContent.trim() || many[sub].title.replace(/^./, c => c.toUpperCase());
    else if (d.buy || 'bin' in d) cross = picked(d.buy ?? d.bin) ? (button?.textContent.trim() ?? 'Buy') : 'Pick it';
    else if (button) cross = button.textContent.trim().replace(/^Sell( all)?/, (q, all) => all ? 'Hold to sell all' : 'Hold to sell');
    else if (d.part && d.in === 'frame' && row.classList.contains('locked') && !standing()) cross = 'What it needs';
    else if (d.part) cross = row.classList.contains('on') ? '' : !row.classList.contains('locked') ? 'Fit it' : d.why ? 'Why not?' : 'Not found yet';
    else if (d.lace) cross = 'Next lacing';
    else if (d.carry) cross = row.classList.contains('on') ? '' : 'Use this one';
    el.bar.innerHTML = legend([
      !touch && cross && { k: k('✕'), what: cross, act: 'act', main: true, off: row?.classList.contains('locked') && !d.why && cross !== 'Pick it' && cross !== 'What it needs' },
      !touch && (slider || many.length > 1 && !untried(row)) && { k: !slider && stacked(many) ? '↑ ↓' : '← →', what: slider ? 'Adjust' : 'Choose', main: true },
      '|',
      sip,
      !pad && own && { k: k('L3'), what: 'Owned only', act: 'mine', lit: place === 'frame' && slot === 'bike' ? state.settings.hideFrames !== false : mineOnly }, !offBike() && { k: k('R3'), what: 'Look closer', act: 'look', lit: !!peek }, guest ? { k: k('□'), what: 'Play build', act: 'play' } : !offBike() && slot !== 'kit' && fitting,
      own && !offBike() && undos.length && undoing, guest ? { k: k('◯'), what: 'Back', act: 'ride', go: true } : !touch && (needing || slot === 'bike' && (place || area !== front())) ? { k: k('◯'), what: 'Back', act: 'up', go: true } : out,
    ]);
  }
  // How much there is to drink, smoke and eat, to the quarter: the Carried page is written again when it changes.
  const larderSays = () => ['beer', 'smoke', 'snack', 'coffee'].map(w => kinds(state, w).join()).join('|') + [state.can, state.cig, state.bite, state.cup].map(x => Math.ceil((x || 0) * 4));
  let larderWas = '';
  // The tabs, in order, for L1 and R1.
  function nextTab(step) {
    if (guest) return;
    const tabs = [...el.slots.querySelectorAll('[data-slot]')].map(b => b.dataset.slot);
    if (tabs.length < 2) return;
    visit(tabs[(tabs.indexOf(slot) + step + tabs.length) % tabs.length]);
  }
  // The controller, once a frame: d-pad or left stick moves round the grid of tiles (left and right
  // also move a slider, or along a row of choices), L1 and R1 change tab, L2 and R2 jump between a
  // tab's subcategories, Cross picks, Triangle tunes up, Square is the bike fit, R3 looks
  // closer (steerLook; the next rig is Triangle there), the right stick turns the bike (sideways) or scrolls the list (up and down),
  // Circle closes. Free build is on the settings screen. The button bar spells it out.
  function steer(pad, dt) {
    if (!by) using(pad ? 'pad' : document.body.classList.contains('touching') ? 'touch' : 'keys');
    if (!pad) { if (holding?.by === 'pad') letGo(); if (by === 'pad') using('keys'); return; }
    if (holding?.by === 'pad' && !(pad.pad?.buttons[0]?.value > 0.5)) letGo(true);
    const n = { ...pad.nav, l3: false, by: 'pad' };  // L3 is the sip or drag, as everywhere (main.js); Owned only is a row in the list
    if (Object.values(pad.nav).some(Boolean) || Math.abs(pad.lookX) + Math.abs(pad.lookY) > 0.3) using('pad');
    if (guest?.fresh > 0) { guest.fresh--; return; }   // the press that picked it off a card is not one in here too
    if (play) { if (n.cross || n.circle) stopPlay(); return; }
    if (look) return steerLook(pad, n, dt);
    if (rounding()) return steerRound(pad, n, dt);
    if (packing()) { turn(-pad.lookX * 2.4 * dt, pad.lookY * 1.8 * dt); return press(n); }
    view.yaw -= pad.lookX * 2.4 * dt;
    glide(el.parts, pad.lookY, dt);       // the right stick, up or down, scrolls the list; the highlight stays where it is
    press(n);
  }
  // The keys do all the buttons do (Finn, 2026-12-22: "really good control usability"): the arrows or W A S D move, Enter or Space
  // picks, Q E change tab, Z C jump between headings, T tunes up, P is the bike fit, L looks closer, O is Owned only. main.js
  // sends each press; true if it was one of these. U undoes and Esc closes there, as they do on every screen.
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'cross', NumpadEnter: 'cross', Space: 'cross',
    KeyQ: 'l1', KeyE: 'r1', KeyZ: 'l2', KeyC: 'r2', KeyT: 'triangle', KeyP: 'square', KeyL: 'r3', KeyO: 'l3' };
  function key(e) {
    const what = KEYS[e.code];
    if (!what || e.metaKey || e.ctrlKey || e.altKey) return false;
    using('keys');
    if (e.repeat && !['up', 'down', 'left', 'right'].includes(what)) return true;
    if (play) { if (what === 'cross') stopPlay(); return true; }
    if (look) steerLook({ lookX: 0, lookY: 0, steer: 0, lean: 0 }, { [what]: true }, 0); else press({ [what]: true, by: 'keys' });
    return true;
  }
  // One press, from the controller or the keys.
  function press(n) {
    if (n.circle) return void (up() || api.close());
    if (n.undo) undo();
    if (rounding()) return pressRound(n);
    if (packing()) return n.l1 || n.r1 ? nextTab(n.r1 ? 1 : -1) : pack.press(n);
    if (n.l3) return unfound();
    const list = rows(), row = list[focus], slider = row?.querySelector('input[type=range]');
    const many = choices(row);
    const move = to => { focus = to; sub = -1; rested = true; if (peek?.key !== 'draft' && !peek?.rest) unpeek(); showFocus(true); };   // a preview stays up until the next one is ready
    const choose = dir => { sub += dir; showFocus(false); }, pile = stacked(many), dir = n.down || n.right ? 1 : -1;
    if (n.up || n.down) {
      const at = inView(el.parts, list, focus);   // from what shows, if the list was scrolled off the highlight
      if (at === focus && pile && along(row, many, dir)) choose(dir); else move(gridStep(list, at, dir));
    }
    if (n.l1 || n.r1) nextTab(n.r1 ? 1 : -1);
    else if ((n.left || n.right) && slider) {
      slider.value = +slider.value + (n.right ? 1 : -1) * +slider.step;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    } else if ((n.left || n.right) && !pile && many.length > 1 && !row.classList.contains('tile')) {   // move along the row's choices; Cross picks one
      if (along(row, many, dir)) choose(dir);
    } else if (n.left || n.right) move(Math.max(0, Math.min(list.length - 1, inView(el.parts, list, focus) + (n.right ? 1 : -1))));   // along the grid
    if (n.cross && sells(row)) { if (n.by) hold(row, n.by); return; }
    if (n.cross && row && !slider) (many.length > 1 && sub >= 0 && !untried(row) ? many[sub] : many.length === 1 && !Object.keys(row.dataset).length ? many[0] : row).click();   // a row with nothing of its own to press is its one button
    // L2 and R2 jump between a tab's subcategories (or change tab where it has none).
    if ((n.l2 || n.r2) && !jumpSection(n.r2 ? 1 : -1)) nextTab(n.r2 ? 1 : -1);
    if (offBike()) return;
    if (n.r3) return setLook(true);
    if (n.square && slot !== 'kit') toFit();
  }
  // Square: the fit, and back (Finn, 2027-01-01; it was Play build, which is with Saved builds now). Somebody else's bike has no fit of yours: theirs is played.
  function toFit() { if (guest) return startPlay(); visit('bike', slot === 'bike' && area === 'fit' && !place && !needing ? front() : 'fit'); }

  // What you have not found yet, shown or folded away: frames by a setting of their own, since they are the prizes.
  function unfound() {
    if (guest) return;
    const frames = slot === 'bike' && place === 'frame', set = state.settings ??= {};
    if (frames) set.hideFrames = set.hideFrames === false; else mineOnly = el.mine.checked = set.ownedOnly = !mineOnly;
    save();
    refresh();
    showFocus(true);
    say('Showing', (frames ? set.hideFrames : mineOnly) ? 'What you have' : 'Everything, found or not');
  }

  // The Pack tab as it opens: the bike, its bags see-through (packview.js).
  const pack = createPackView({ ui, camera, state, sound, say, build: () => resolve(getBuild()), bike: () => bike, home: () => garage || shop >= 0, by: () => by, yaw: () => now.yaw,
    k: q => by === 'touch' ? '' : by === 'pad' ? q : KEY[q] ?? q, bar: html => { el.bar.innerHTML = html; }, changed: words => { save(); reload(); say(...words); },
    list: () => { listing = true; visit('carried'); }, racks: () => visit('bike', areaOf('rack')) });

  // The next rig, saved or stock.
  function nextRig() {
    if (guest) return;
    const opts = [...el.rigs.options].filter(o => o.value), at = opts.findIndex(o => o.selected) >= 0 ? opts.findIndex(o => o.selected) : rigAt;
    rigAt = (at + 1) % opts.length;     // kept, since a rig you can't build yet leaves nothing selected
    const to = opts[rigAt];
    if (to) { say('Rig', to.textContent); el.rigs.value = to.value; el.rigs.dispatchEvent(new Event('change')); }
  }

  // A row's part by itself at once, not after a rest: for a finger, which rests on nothing, and for looking closer.
  function seeLone(li) {
    const to = previewOf(li);
    if (!to?.alone || to.key === peek?.key) return;
    clearTimeout(pausing);
    peek = { ...to, rest: true };
    rebuild();
    showName();
    showBar();
  }

  // Looking closer: the list goes, and comes back as it was with the whole bike in view.
  function setLook(on) {
    look = on;
    if (on && (!peek || peek.rest)) seeLone(rows()[focus]);
    stop = -1;
    ui.classList.toggle('look', on);
    if (lone) frameLone();
    else if (!on) wholeBike();
    else if (peek?.slot) (at => at && goTo(at))(stops().find(q => q.of === peek.slot));   // straight to the part being previewed
    if (by) showBar();
  }

  // Around the bike (Finn, 2026-12-28: "you should be able to scroll around the frame and highlight different pieces to change out. Maybe that would be a
  // good menu option"): only the bike, a dot on each part, and the stick going from one to the next. Cross opens that place's own list, the bike beside
  // it, and Back is here again. The list is still written, unseen: a tile a place (ROUND), so the highlight, the names and a press are the list's own.
  // An empty place has a dot when you own something that goes there. aroundbike.js says where each dot is and which one is next; partglow.js draws the outline.
  const ROUND = AREAS.flatMap(([, , all]) => all);
  const glow = createGlow(renderer), roundBox = $('.around'), dotBox = roundBox.querySelector('div'), eye = roundBox.querySelector('.eye'), string = roundBox.querySelector('.string'), tag = roundBox.querySelector('button');
  // spots: { of, front, box, at (its point), row (its tile's place in the list) }; seen: where they are on the screen; lit: the one you are on; last: that one, kept while its list is open, so Back is on the same wheel; near: the view is up close to one.
  let spots = null, seen = [], lit = 0, near = false, spotsOf = null, beat = 0, last = null;
  const ROOMY = 0.76;   // with nothing beside it the bike can stand closer: fills the screen under its name. By eye
  // The cursor (Finn, 2026-12-28: "you use a cursor in the middle of the screen to select what part you want to examine, and then press x"). It stays in the
  // middle and the left stick moves the view under it; a mouse is its own cursor (ptr). free: it is being moved, so what is under it is picked; let go of, it
  // settles on the part it was on. roundCam: the view as it was when a part was opened, to come back to.
  let free = false, ptr = null, roundCam = null, lookedAt = 0, tagAt = null, tagSize = null, offIt = false, wasRound = false;
  const HOP = 0.62, SNAP = 0.12, FINE = 0.42;   // how close a hop on the d-pad comes; the share of the screen's height a part is found within off the metal; the zoom from which small hardware is found. By eye
  const rounding = () => slot === 'bike' && area === 'round' && !place && !needing && !guest && !look && !play;
  function findSpots() {
    const L = bike.userData.L, lift = bike.position.y, out = [], b3 = new THREE.Box3(), arr = v => [v.x, v.y - lift, v.z], was = last;
    rows().forEach((li, row) => {
      const of = li.dataset.place, add = (front, box) => { const p = spotAt(of, front, L, box && { min: arr(box.min), max: arr(box.max) }); if (p) out.push({ of, front, box, row, empty: li.classList.contains('empty'), at: new THREE.Vector3(p[0], p[1] + lift, p[2]) }); };
      const boxes = of === 'paint' ? [] : (bike.userData.slots[of] ?? []).map(g => b3.clone().setFromObject(g)).filter(b => !b.isEmpty()), z = b => (b.min.z + b.max.z) / 2;
      if (['pedals', 'grips', 'levers'].includes(of)) boxes.length = Math.min(1, boxes.length);   // one of the two: between them is only the crank, or the stem
      if (of === 'frame') boxes.splice(0, boxes.length, ...boxes.length ? [boxes.reduce((a, b) => a.union(b))] : []);   // and its fork
      if (!boxes.length) { if (of === 'paint' || of === 'headlamp' && !li.classList.contains('empty') || li.querySelector('.more') || news?.of === of) add(of === 'cargo', null); return; }   // a headlamp is on your head, and nobody is on the bike: its dot is where you would be
      const ends = [Math.min(...boxes.map(z)), Math.max(...boxes.map(z))], pair = ends[1] - ends[0] > 0.5, half = (ends[0] + ends[1]) / 2, all = list => list.reduce((a, b) => a.clone().union(b));
      if (!pair) add(z(all(boxes)) > 0.1, all(boxes));
      else if (/Housing$/.test(of)) add(true, all(boxes.filter(b => z(b) > half)));        // it runs the length of the bike: pointed at up front
      else { add(true, all(boxes.filter(b => z(b) > half))); add(false, all(boxes.filter(b => z(b) <= half))); }
    });
    spots = out.sort((a, b) => b.at.z - a.at.z);             // front to back, for L2 and R2
    const of = rows()[focus]?.dataset.place, same = spots.findIndex(q => q.of === of && was?.of === of && q.front === was.front);
    lit = Math.max(0, same >= 0 ? same : spots.findIndex(q => q.of === of));
    last = spots[lit] ?? null;
    dotBox.innerHTML = spots.map(q => `<i class="${q.empty ? 'empty' : ''} ${SMALL.includes(q.of) ? 'small' : ''}"></i>`).join('');
    seen = [];
  }
  function light(i) {
    if (!spots?.[i]) return;
    if (i !== lit) sound.tick?.();
    lit = i; last = spots[i]; focus = last.row;
    if (news && last.of !== news.of) dropFind();
    showFocus(false);
  }
  function pressRound(n) {
    const dx = (n.right ? 1 : 0) - (n.left ? 1 : 0), dy = (n.down ? 1 : 0) - (n.up ? 1 : 0), step = (n.r2 ? 1 : 0) - (n.l2 ? 1 : 0);
    if (n.l1 || n.r1) return nextTab(n.r1 ? 1 : -1);
    if (n.triangle) return toList();
    if (n.r3) { roundCam = null; free = false; ptr = null; return wholeBike(); }
    if (n.square) return toFit();
    if (!spots?.length) return;
    if ((dx || dy) && seen.length) hop(toward(seen, lit, dx, dy, i => !SMALL.includes(spots[i].of)));
    else if (step) hop((lit + step + spots.length) % spots.length);
    if (n.cross) rows()[focus]?.click();
  }
  // Straight to a part: it comes to the cursor, and the view a little closer if it was far out.
  function hop(i) {
    if (!spots?.[i]) return;
    free = offIt = false; ptr = null;
    light(i);
    settle(1);
    if (view.zoom > HOP) setZoom(HOP);
  }
  const settle = k => view.off.lerp(aim.copy(spots[lit].at).sub(middle(new THREE.Vector3())), k);
  // The controller on the bike: the left stick moves the cursor over it, slower on a part so that small ones are not run past, the right goes round, R2 and
  // L2 in and out, and the d-pad from part to part.
  function steerRound(pad, n, dt) {
    const B = i => pad.pad?.buttons[i]?.value ?? 0, pull = B(7) - B(6);
    turn(-pad.lookX * 2.4 * dt, pad.lookY * 1.8 * dt);
    if (Math.abs(pull) > 0.05) zoomBy(Math.exp(-pull * 1.6 * dt));
    if ((pad.steer || pad.lean) && ![12, 13, 14, 15].some(i => B(i) > 0.5)) {
      const q = seen[lit], on = q && Math.hypot(q.x - innerWidth / 2, q.y - innerHeight / 2) < 26, m = (on ? 0.4 : 0.72) * now.zoom * reach() * dt;
      free = true; ptr = null;
      slide(pad.steer * m, -pad.lean * m);
      const away = q ? Math.hypot(q.x - innerWidth / 2, q.y - innerHeight / 2) / (innerHeight * SNAP) - 1 : 0;
      if (offIt && away > 0) settle(1 - Math.exp(-dt * 9 * away));          // off the bike it is held on a stretchy leash to the nearest part, so the bike is never lost
      n.up = n.down = n.left = n.right = false;
    } else if (free && !ptr) free = false;
    if (!free && !ptr && spots?.[lit]) { const q = seen[lit]; if (q && Math.hypot(q.x - innerWidth / 2, q.y - innerHeight / 2) < innerHeight * SNAP || offIt) settle(1 - Math.exp(-dt * 9)); }
    press({ ...n, l2: false, r2: false });
  }
  // The part under the pointer: the dot by it, or whatever of the bike it is on. -1 off the bike.
  function under(x, y) {
    let at = -1, least = 20;
    seen.forEach((q, i) => { const d = Math.hypot(q.x - x, q.y - y); if (d < least && (now.zoom < FINE || !SMALL.includes(spots[i].of))) { least = d; at = i; } });
    if (at >= 0) return at;
    ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
    const hit = ray.intersectObject(bike, true).find(h => drawn(h.object)), slots = Object.entries(bike.userData.slots);
    for (let o = hit?.object; o && o !== bike; o = o.parent) {
      const of = slots.find(([, gs]) => gs.includes(o))?.[0];
      if (of) return spots.reduce((best, q, i) => q.of === of && (best < 0 || q.at.distanceTo(hit.point) < spots[best].at.distanceTo(hit.point)) ? i : best, -1);
    }
    return -1;
  }
  // What the cursor is on, or, over nothing, the part nearest it.
  function find(x, y) {
    const i = under(x, y);
    offIt = i < 0;
    if (i >= 0) return i;
    let at = -1, least = Infinity;
    seen.forEach((q, j) => { const d = Math.hypot(q.x - x, q.y - y); if (d < least && !SMALL.includes(spots[j].of)) { least = d; at = j; } });
    return at;
  }
  // Once a frame, the picture drawn: the outline, the dots over their parts, and what the lit one is.
  function drawRound(dt) {
    const on = rounding();
    if (on !== wasRound) {
      wasRound = on;
      ui.classList.toggle('round', on || packing());
      if (on && roundCam) { near = false; if (roundCam.off) view.off.copy(roundCam.off); else if (last) view.off.copy(last.at).sub(middle(new THREE.Vector3())); view.zoom = roundCam.zoom; view.tip = roundCam.tip; roundCam = null; }
      else if (on || !place && !look && !play) wholeBike();
      tagAt = null;
      if (!on) ui.style.cursor = '';
    }
    const bag = packing() && pack.glowing();
    if (bag) { const gs = bike.userData.slots[bag] ?? []; glow.of(gs, new Set(), `${bike.uuid}|pack|${bag}`); glow.draw(camera, beat += dt); }
    if (!on || fly) return;
    if (!spots || spotsOf !== bike) { spotsOf = bike; findSpots(); }
    if (news?.fly && spots[lit]) { news.fly = false; settle(1); setZoom(HOP); }      // straight to it
    const v = new THREE.Vector3();
    seen = apart(spots.map(q => (v.copy(q.at).project(camera), { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight })), Math.min(innerWidth, innerHeight) < 500 ? 18 : 24);
    const w = innerWidth, h = innerHeight, cx = ptr?.x ?? w / 2, cy = ptr?.y ?? h / 2;
    if (free && (beat - lookedAt > 0.05 || beat < lookedAt)) {           // twenty times a second is plenty, and finding it costs a little
      lookedAt = beat;
      const i = ptr ? under(cx, cy) : find(cx, cy);
      if (ptr) { free = false; ui.style.cursor = i >= 0 ? 'pointer' : ''; }
      if (i >= 0 && i !== lit) light(i);
    }
    const q = spots[lit], li = rows()[q?.row];
    if (!li) return;
    // Only the dots about the cursor show, so the bike is not covered in them; with a finger there is no cursor, and all of them do.
    const at = ptr ? seen[lit] : { x: cx, y: cy }, all = by === 'touch', reachPx = Math.min(w, h) * 0.24;
    [...dotBox.children].forEach((d, i) => {
      const far = Math.hypot(seen[i].x - at.x, seen[i].y - at.y), small = SMALL.includes(spots[i].of) && now.zoom >= FINE;
      d.style.transform = `translate(${seen[i].x.toFixed(1)}px, ${seen[i].y.toFixed(1)}px)`;
      d.style.opacity = i === lit || small || all && spots[i].empty && now.zoom >= FINE ? 0 : all ? 0.85 : Math.max(0, 0.95 - far / reachPx).toFixed(2);
    });
    const press = caps(by === 'touch' ? '' : by === 'pad' ? '✕' : ptr ? '' : 'Enter');
    const says = news ? findSays(press) : `<em>${li.querySelector('b').innerHTML}</em><b>${li.dataset.name}</b>${specs(li.dataset.spec)}<small>${press}${li.dataset.more}</small>`;
    if (tag.dataset.says !== says) { tag.dataset.says = says; tag.innerHTML = says; tagSize = null; }
    tagSize ??= [tag.offsetWidth, tag.offsetHeight];
    eye.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
    eye.classList.toggle('free', free && !ptr);
    // The tag hangs off the cursor on a string, to its right; on a small screen it lies at the foot (workshop.css).
    if (w > 720 && h > 480) {
      const x = Math.min(at.x + 150, w - 24 - tagSize[0]), over = x < at.x + 60, up = over ? at.y - 80 - tagSize[1] : at.y - 90 - tagSize[1] / 2;   // no room beside it: above it, or below
      const to = { x, y: over && up < 130 ? at.y + 80 : Math.max(130, Math.min(h - 90 - tagSize[1], up)) };
      const k = tagAt ? 1 - Math.exp(-dt * 16) : 1;
      tagAt = tagAt ? { x: tagAt.x + (to.x - tagAt.x) * k, y: tagAt.y + (to.y - tagAt.y) * k } : to;
      tag.style.transform = `translate(${tagAt.x.toFixed(1)}px, ${tagAt.y.toFixed(1)}px)`;
      const hx = tagAt.x + 13, hy = tagAt.y + tagSize[1] / 2, dx = hx - at.x, dy = hy - at.y, d = Math.hypot(dx, dy) || 1;
      string.style.width = `${Math.max(0, d - 24).toFixed(1)}px`;
      string.style.transform = `translate(${(at.x + dx / d * 24).toFixed(1)}px, ${(at.y + dy / d * 24).toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
    } else tag.style.transform = '';
    const gs = bike.userData.slots[q.of === 'paint' ? 'frame' : q.of] ?? [], others = new Set(Object.values(bike.userData.slots).flat().filter(g => !gs.includes(g)));
    glow.of(gs, others, `${bike.uuid}|${q.of}`);
    glow.draw(camera, beat += dt);
  }
  function findSays(press) {
    const { of, part, stop, shut } = news, [up, down] = news.gains ??= stop ? [[], []] : gains(shown()), line = (how, all) => all.length ? `<span class="specs ${how}">${all.map(q => `<i>${q}</i>`).join('')}</span>` : '';
    return `<em class="new">New · just found</em><b>${title(part)}</b>${specs([placeLabel(of), ...detail(of, part, shown()).split(' · ').filter(q => q && q.length < 26).slice(0, 3)].join(' · '))}${stop ? line('down', [`Won’t go on: ${esc(stop)}`]) : line('up', up) + line('down', down) || line('', ['Rides the same'])}${shut ? line('', [shut]) : ''}<small>${press}${keepWord()}</small>`;
  }
  const keepWord = () => news.stop ? 'Have a look at it' : news.shut || WHEEL.includes(news.of) ? 'See your others' : 'Keep it on';
  // Up to a part, as its list opens beside it: near enough to see it change, with the bike round it.
  function closeUp(q) {
    if (!q) return near && wholeBike();
    near = true;
    const big = ['frame', 'paint'].includes(q.of) ? 3.2 : Math.min(1.6, Math.max(1.05, q.box ? q.box.getSize(new THREE.Vector3()).length() * 2 : 0));
    view.off.copy(q.at ?? q.box.getCenter(new THREE.Vector3())).sub(middle(new THREE.Vector3()));
    if (['frame', 'paint'].includes(q.of)) view.off.multiplyScalar(0.2);
    setZoom(big / reach());
  }
  // The place on the bike whose part is at a point of the screen.
  function slotAt(x, y) {
    ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
    const slots = Object.entries(bike.userData.slots);
    for (const h of ray.intersectObject(bike, true)) for (let o = h.object; o && o !== bike; o = o.parent) { const of = slots.find(([, gs]) => gs.includes(o))?.[0]; if (of) return of; }
    return null;
  }
  function wholeBike() { if (lone) return frameLone(); if (guest) guest.at = ''; view.off.set(0, 0, 0); view.zoom = packing() ? wide * (tall() ? 1.1 : 0.86) : rounding() ? wide * ROOMY : wide; view.tip = Math.max(0, Math.min(0.6, view.tip)); }
  // How far out the camera is at zoom 1: farther on narrow screens, and for the rider.
  const reach = () => (onRider ? 4.94 : 4.36) * Math.max(1, 1.15 / (innerWidth / innerHeight));
  const setZoom = z => { view.zoom = Math.max(NEAREST / reach(), Math.min(1.25, z)); };
  const perPixel = () => 2 * TAN * now.zoom * reach() / innerHeight;   // metres a pixel at the point looked at
  // Slide the point looked at across the screen, in metres right and up, keeping it on or near the bike.
  function slide(right, up) {
    camera.matrixWorld.extractBasis(across, upward, ray.ray.direction);
    view.off.addScaledVector(across, right).addScaledVector(upward, up);
    view.off.set(Math.max(-0.45, Math.min(0.45, view.off.x)), Math.max(-0.55, Math.min(onRider ? 1.3 : 0.8, view.off.y)), Math.max(-1.05, Math.min(1.05, view.off.z)));
  }
  // In or out by k: in goes toward what is under the pointer (x, y in pixels), out drifts back to the whole bike.
  function zoomBy(k, x, y) {
    const was = view.zoom;
    setZoom(was * k);
    if (view.zoom < was && x !== undefined) {
      const m = 2 * TAN * was * reach() / innerHeight * (1 - view.zoom / was);
      slide((x - innerWidth / 2 - now.panel / 2) * m, -(y - innerHeight / 2 - innerHeight * drop()) * m);
    } else if (view.zoom > was) view.off.multiplyScalar(Math.max(0, 1 - (view.zoom - was) / Math.max(0.001, wide - was)));
  }
  const tall = () => innerWidth <= 720 && innerHeight > innerWidth;   // a phone held upright: the list under the bike
  const drop = () => packing() ? -pack.shelfTall() / innerHeight / (tall() ? 1 : 2) : look || rounding() ? 0 : tall() ? (play ? 0 : -0.17) : innerHeight <= 480 && innerWidth > innerHeight ? 0.02 : onRider ? -0.03 : place && slot === 'bike' ? -0.1 : -0.06;   // how far under the middle the bike sits (a phone on its side: under the numbers)
  const middle = to => to.copy(MID).setY((onRider ? 0.85 : MID.y) + bike.position.y);
  const drawn = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  // A tap or click on the bike goes to that spot, closer each time; off the bike, back to the whole of it.
  function tapped(x, y) {
    if (packing()) return pack.tapped(slotAt(x, y));
    if (rounding()) {                       // a finger lights a part, and opens it the second time; a click opens what the pointer has lit
      const i = spots ? under(x, y) : -1, again = i === lit || by !== 'touch';
      if (i < 0) return;
      if (again) light(i); else hop(i);
      return again ? void rows()[focus]?.click() : undefined;
    }
    ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
    const hit = ray.intersectObject(lone?.obj ?? bike, true).find(h => drawn(h.object));
    if (lone) {                          // closer to where you touched it, or off it back to all of it
      if (!hit) return frameLone();
      view.off.copy(hit.point).sub(middle(new THREE.Vector3()));
      return setZoom(Math.max(1.1 / reach(), view.zoom * 0.6));
    }
    if (!hit) {                          // between the spokes or just past a thin part: the smallest part whose box it goes through
      const size = q => q.box.getSize(new THREE.Vector3()).length();
      const near = stops().filter(q => ray.ray.intersectsBox(q.box.clone().expandByScalar(0.015))).sort((a, b) => size(a) - size(b))[0];
      return near ? goTo(near) : wholeBike();
    }
    view.off.copy(hit.point).sub(middle(new THREE.Vector3()));
    if (view.zoom * reach() > 0.55) setZoom(Math.max(0.55 / reach(), view.zoom * 0.4));
    const slots = Object.entries(bike.userData.slots);
    for (let o = hit.object; o && o !== bike; o = o.parent) { const of = slots.find(([, gs]) => gs.includes(o)); if (of) return named(of[0]); }
  }
  // It is named, and on the Bike tab its place opens.
  const named = of => {
    if (guest) {                            // theirs: the highlight goes to its row
      const at = rows().findIndex(li => li.dataset.theirs === of);
      guest.at = of;
      if (at >= 0) { focus = at; showFocus(true); }
      return void say(placeLabel(of), title(resolve(guest.build)[of]));
    }
    const p = resolve(running()?.build ?? shown())[of]; if (p && SLOTS[of]) say(placeLabel(of), title(p)); if (slot === 'bike' && place !== of && areaOf(of)) openPlace(of); };
  // The places L1 and R1 step through, front to back: each part drawn, front and back ones apart, as { of, box }.
  const STOPS = ['bars', 'levers', 'shifters', 'frontShifter', 'stem', 'adapter', 'headset', 'fork', 'stembag', 'light', 'cargo', 'brakes', 'rotors', 'hubs', 'tyres', 'framebag', 'cranks', 'pedals', 'frontMech', 'rearMech', 'cassette', 'kickstand', 'pump', 'bottle', 'saddle', 'post', 'collar', 'seatbag', 'rack', 'fenders', 'trailer', 'tail'];
  function stops() {
    const ends = [[], []];
    for (const of of STOPS) {
      const boxes = (bike.userData.slots[of] ?? []).filter(drawn).map(g => new THREE.Box3().setFromObject(g)).filter(b => !b.isEmpty());
      if (!boxes.length) continue;
      if (of === 'pedals') boxes.length = 1;   // one of the pair: between the two is only the crank
      const z = b => (b.min.z + b.max.z) / 2, split = Math.max(...boxes.map(z)) - Math.min(...boxes.map(z)) > 0.5;
      for (const list of split ? [boxes.filter(b => z(b) > 0), boxes.filter(b => z(b) <= 0)] : [boxes]) if (list.length) {
        const box = list.reduce((a, b) => a.union(b), new THREE.Box3());
        ends[z(box) > 0.1 ? 0 : 1].push({ of, box });
      }
    }
    return ends.flat();
  }
  function goTo({ of, box }) {
    const at = box.getCenter(new THREE.Vector3());
    view.off.copy(at).sub(middle(new THREE.Vector3()));
    setZoom(Math.max(0.5, box.getSize(new THREE.Vector3()).length() * 1.7 * Math.max(1, innerHeight / innerWidth)) / reach());
    if (Math.abs(at.x) > 0.035 && Math.sign(at.x) === Math.sign(Math.cos(view.yaw))) view.yaw = Math.PI - view.yaw;   // it is on the far side: go round
    view.yaw += Math.round((now.yaw - view.yaw) / (2 * Math.PI)) * 2 * Math.PI;   // the short way
    named(of);
  }
  // The controller while looking closer: the right stick goes round, the left moves across, R2 and L2 in and out.
  function steerLook(pad, n, dt) {
    if (n.circle || n.r3) return setLook(false);
    if (n.undo) undo();
    if (n.triangle && !lone) nextRig();
    const B = i => pad.pad?.buttons[i]?.value ?? 0;
    turn(-pad.lookX * 2.4 * dt, pad.lookY * 1.8 * dt);
    const pull = B(7) - B(6);
    if (Math.abs(pull) > 0.05) zoomBy(Math.exp(-pull * 1.6 * dt));
    if (pad.steer || pad.lean) { const m = 0.6 * now.zoom * reach() * dt; slide(pad.steer * m, -pad.lean * m); }
    const by = n.r1 || (n.right && !pad.steer) ? 1 : n.l1 || (n.left && !pad.steer) ? -1 : 0;
    const all = by && !lone ? stops() : [];           // none on a frame still bare in the stand
    if (all.length) { stop = stop < 0 ? (by > 0 ? 0 : all.length - 1) : (stop + by + all.length) % all.length; goTo(all[stop]); }
  }
  function turn(round, over) { view.yaw += round; view.tip = Math.max(-0.7, Math.min(1.45, view.tip + over)); }

  // Share: a link that loads this build into a friend's rigs (share.js), copied, and a picture card downloaded.
  async function shareBuild() {
    const build = getBuild(), p = resolve(build), name = el.name.value.trim() || el.rigs.value || bikeName(build);
    const link = linkFor(build, name, location.origin + location.pathname);
    navigator.clipboard?.writeText(link).catch(() => {});
    el.card.innerHTML = `<b>Share this build</b><small>Send the link: it puts the ${esc(name)} in a friend's rigs. The picture card is downloading.</small><input readonly value="${esc(link)}" style="width:100%;margin-top:6px">`;
    el.card.querySelector('input').addEventListener('focus', e => e.target.select());
    const key = `wall|share-${Date.now()}`;
    photoOf(key, build); want([key]);
    for (let i = 0; i < 40 && !picture(key); i++) { drawSome(30); await new Promise(ok => setTimeout(ok, 75)); }
    const s = rideStats(build, conditions()), f = feelOf(p, tuneFor(build));
    const line = (slot, label = SLOTS[slot]) => p[slot] && p[slot].id !== 'none' ? `${label}: ${title(p[slot])}` : null;
    const blob = await cardFor({ name, by: `${p.frame.size} ${p.frame.metal ?? 'steel'} frame · ${p.tyres.size ?? ''}`, picture: picture(key),
      lines: [line('frame'), line('tyres'), line('cranks', 'Cranks'), line('rearMech', 'Rear mech'), line('shifters'), line('frontShifter'), line('brakes'), line('bars'), line('stem'), line('saddle'), line('pedals'), line('cargo')].filter(Boolean),
      stats: [['Dirt', `${US.kmhToMph(s.dirt)} mph`], ['Climb', `${s.climb.toFixed(0)}%`], ['Grip', `${s.grip.toFixed(2)} g`], ['Comfort', `${s.comfort}/10`], ['Frame', f.frame.split(',')[0]], ['At speed', f.speed]] });
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${name.replace(/[^\w '-]+/g, '').trim() || 'build'}.png`;
    document.body.append(a); a.click(); a.remove();
    say('Shared', navigator.clipboard ? 'Link copied, card saved' : 'Card saved; copy the link below');
  }
  // Pop a message up where the part labels go.
  function say(small, big) {
    el.chip.querySelector('span').textContent = small;
    el.chip.querySelector('strong').textContent = big;
    el.chip.classList.remove('show');
    void el.chip.offsetWidth;           // restart the pop-in animation
    el.chip.classList.add('show');
  }
  // Dragging a fit slider re-builds the bike straight away, without redrawing the list under the pointer.
  const FITS = [['post', 'Seatpost', 'mm', 5], ['stem', 'Stem height', 'mm', 5], ['bars', 'Bar angle', '°', 2], ['tilt', 'Saddle tilt', 'tilt', 1], ['lever', 'Brake lever angle', 'lever', 5], ['psi', 'Tire pressure', 'psi', 1], ['slack', 'Cable slack', 'slack', 1], ['straddle', 'Front straddle height', 'mm', 5], ['straddleR', 'Rear straddle height', 'mm', 5]];
  // A threadless stem on a threadless fork stands on spacers, so its height is a stack of them (10 mm, and a 5 when it needs one).
  const spaced = p => p.stem?.kind === 'threadless' && !p.frame.threaded && p.bars.type !== 'bullmoose';
  const stack = mm => { const tens = Math.floor(mm / 10), five = mm % 10 >= 5; return mm < 5 ? 'none' : `${tens || ''}${five ? '½' : ''}`; };   // tens of mm: a ½ is a 5 mm spacer
  const fitText = (n, unit, build, k) => k === 'stem' && spaced(resolve(build)) ? stack(SPACERS_AT + n)
    : unit === 'psi' ? `${psiFor(resolve(build).tyres.width, n)} psi`
    : unit === 'tilt' ? (n ? `nose ${n > 0 ? 'up' : 'down'} ${Math.abs(n)}°` : 'level')
    : unit === 'slack' ? (n ? `${n > 0 ? 'longer' : 'shorter'} ${Math.abs(n)}` : 'as cut')
    : unit === 'lever' ? (n ? `${Math.abs(n)}° ${n > 0 ? 'down' : 'up'}` : 'as built')
    : `${n > 0 ? '+' : ''}${n}${unit === '°' ? '°' : ' mm'}`;
  el.parts.addEventListener('input', e => {
    if ('height' in e.target.dataset) {          // the rider's height, from the Rider tab
      state.look = { ...state.look, height: +e.target.value };
      rebuild();
      e.target.parentElement.querySelector('i').textContent = US.tall(state.look.height);
      clearTimeout(e.target.done);
      e.target.done = setTimeout(changed, 300);    // refit the bike on the trail once the slider settles
      return;
    }
    const k = e.target.dataset.fit;
    if (!k) return;
    remember(`fit ${k}`); if (k === 'psi') sound.pumpUp?.();
    putBuild({ ...getBuild(), fit: { ...fitOf(getBuild()), [k]: +e.target.value } });
    rebuild();
    showStats(getBuild());                 // pressure changes the ride numbers
    e.target.parentElement.querySelector('i').textContent = fitText(+e.target.value, FITS.find(f => f[0] === k)[2], getBuild(), k);
    if (k === 'psi') showGuide();
  });
  const showChip = name => say(SLOTS[name], title(resolve(shown())[name]));
  // The rider's clothes or looks changed: redraw the rider here and on the trail, and keep it.
  function dressed(small, big) {
    rebuild();
    refresh();
    changed();
    say(small, big);
  }

  // The paint booth takes its price once a visit to a workshop; free build and a visit already paid for cost nothing.
  function payBooth(price) {
    if (state.free || (booth === shop && shop >= 0)) return true;
    if (shop < 0) { say('Paint booth', 'Paint and decals are done at a workshop'); return false; }
    if (state.caps < price) { say('Paint booth', `It costs ${price} caps`); return false; }
    state.caps -= price;
    if (price === PAINT_PRICE) booth = shop;
    sound.coin?.();
    return true;
  }
  function recoat(job, what) {
    setBuild(normalise({ ...getBuild(), coat: job }, owns));
    rebuild();
    refresh();
    say('Paint booth', what);
  }
  const isOnNow = (of, id) => S.isOn(state, of, id);
  function apply(next, name) {
    setBuild(next);
    rebuild();
    refresh();
    showChip(name);
  }

  // Swap to a new build: fly the old part off, change the bike, fly the new part on.
  // Paint has nothing to fly, so it just changes. edit takes the current build and returns the new one.
  function change(name, edit) {
    if (peek?.rest) {                       // it is on the stand already: no swap to watch
      peek = null;
      const next = edit(getBuild());
      return same(next, getBuild()) ? rebuild() : apply(next, name);
    }
    if (fly?.leaving) apply(fly.next, fly.name);        // a swap is mid-flight: finish it at once
    else if (fly) flyAway(movers(fly.name), fly.name, 0);
    fly = null;
    const next = edit(getBuild());
    if (same(next, getBuild())) return;
    if (name === 'paint') apply(next, name);
    else fly = { name, next, t: 0, leaving: true };
  }

  // Play build: the bike comes apart, then its parts arrive one at a time with the camera side-on,
  // on a clean screen so it can be recorded and shared.
  function startPlay() {
    dropFind();
    if (lone) { unpeek(); showBar(); }
    if (standing() || running()) return say('Play build', keptHere() ? 'On the bike you ride: go back to the list first' : 'Once the bike is whole');
    change('frame', build => build);        // finish any swap that is mid-flight
    play = { t: 0, shown: 0 };
    ui.classList.add('playing');
    showBar();
  }
  function stopPlay() {
    for (const name in bike.userData.slots) {
      flyAway(movers(name), name, 0);
      for (const g of movers(name)) g.visible = true;
    }
    hideBare();
    play = null;
    ui.classList.remove('playing');
    showBar();
  }

  ui.addEventListener('click', e => {
    if (play) return stopPlay();
    if (packing() && pack.click(e)) return;
    if (e.target.closest('[data-do=pack]')) return visit('carried');
    if (e.target.closest('button')) document.activeElement?.blur?.();   // Enter and Space are the highlight's, not the last button clicked
    // On the legend: the highlighted row's own two, as ✕ and △ do them, and the rest by name.
    const said = e.target.closest('.legend [data-do]')?.dataset.do, does = { act: 'cross', mine: 'l3' }[said];
    if (does) return press({ [does]: true });
    if (guest && e.target.closest('[data-do=up]')) return api.close();
    const other = e.target.closest('[data-theirs]');
    if (other) { focus = rows().indexOf(other); showFocus(false); return closer(other.dataset.theirs); }
    if (e.target.closest('[data-do=up]')) return up();
    if (e.target.closest('[data-do=open]')) return void rows()[focus]?.click();
    if (said === 'list') return toList();
    if (said === 'whole') return pressRound({ r3: true });
    if (e.target.closest('[data-do=unfound]')) return unfound();
    if (said === 'rig') return nextRig();
    if (e.target.closest('[data-saverig]:not(.locked)')) {
      const name = rigName(getBuild());
      localStorage.setItem(RIGS_KEY, JSON.stringify({ ...savedRigs(), [name]: getBuild() }));
      say('Rig saved', name);
      return refresh();
    }
    // The garage: leave this bike and ride out on the spares, or on a bike kept here. The alleycat, from the co-op.
    const shut = e.target.closest('[data-kept], [data-loop]');
    if (shut) { focus = rows().indexOf(shut); return openPage(shut.dataset.kept ? { bike: +shut.dataset.kept } : { loop: +shut.dataset.loop }); }
    if (e.target.closest('[data-do=here]')) return visit('bike');
    // A part off a stored bike, or into its gap.
    const gt = e.target.closest('[data-gtake], [data-gput]');
    if (gt && !gt.classList.contains('locked')) {
      const [i, of, id] = (gt.dataset.gtake ?? gt.dataset.gput).split('|'), b = state.garage[+i];
      const part = partAt(of, id ?? b.parts.find(([q]) => q === of)?.[1]);
      const done = gt.dataset.gtake ? step(`Took the ${title(part)} off the ${b.name}`, () => takeOff(state, +i, of))
        : step(`Put the ${title(part)} on the ${b.name}`, () => putOn(state, +i, of, id));
      if (!done) return;
      save();
      rebuild();
      refresh();
      return say(gt.dataset.gtake ? 'Into your spares' : `On the ${b.name}`, title(part));
    }
    // Wheelsets: keep the wheels on the bike, put a kept pair on, or take one apart.
    const ws = e.target.closest('[data-wset]');
    if (ws && !ws.classList.contains('locked')) {
      const [what, i] = ws.dataset.wset.split('|'), set = state.wheelsets?.[+i];
      if (what === 'keep' && shop >= 0 && !garage && !state.free && state.caps < BUILD_PRICE) return say('Wheel builder', `Building the spare wheels costs ${BUILD_PRICE} caps`);
      const no = what === 'keep' ? step('Kept the wheels', () => keepWheels(state)) : what === 'on' ? step(`Put on the ${set.name}`, () => standing() ? S.wheelsIn(state, +i) : wheelsOn(state, +i))
        : step(`Took apart the ${set.name}`, () => wheelsApart(state, +i) ? '' : 'No such wheels.');
      if (no) return say('Wheelsets', no);
      if (what === 'keep' && shop >= 0 && !garage && !state.free) { state.caps -= BUILD_PRICE; sound.coin(); }
      setBuild(state.build);
      changed();
      rebuild();
      save();
      refresh();
      return say(what === 'keep' ? `Kept the ${state.wheelsets.at(-1).name}` : what === 'on' ? 'Wheels on' : 'Taken apart',
        what === 'apart' ? 'Rims, spokes, hub and tires back in your spares' : `Riding on ${title(partAt('rims', state.build.rims))} wheels`);
    }
    const nd = e.target.closest('button[data-needs]') ?? (e.target.closest('button') ? null : e.target.closest('li[data-needs]'));
    if (nd) { focus = Math.max(0, rows().indexOf(nd.closest('li'))); return openPage({ frame: nd.dataset.needs }); }
    const keep = e.target.closest('[data-garage]');
    if (keep && !keep.classList.contains('locked')) {
      const [what, i] = keep.dataset.garage.split('|'), before = bikeName(getBuild()), other = state.garage?.[+i]?.name;
      const no = what === 'build' || what === 'bare' ? step(`Put the ${title(PARTS.frame.find(q => q.id === i))} in the stand`, () => what === 'bare' ? S.startBare(state, i) : buildUp(state, i))
        : what === 'apart' ? step(`Took the ${state.garage[+i].name} apart`, () => S.apart(state, +i) ? '' : 'It is not here any more')
        : what === 'stand' ? step(`Put the ${state.garage[+i].name} in the stand`, () => S.toStand(state, +i))
        : what === 'store' ? step(`Left the ${before} in the garage`, () => store(state)) : step(`Rode out the ${state.garage[+i].name}`, () => swap(state, +i));
      if (no) return say('Garage', no);
      needing = null;
      setBuild(state.build);
      rebuild();
      save();
      if (what === 'build' || what === 'bare' || what === 'stand') { slot = 'bike'; area = 'now'; place = ''; focus = 0; }
      refresh();
      if (what === 'bare' || what === 'stand') { el.parts.scrollTop = 0; return say(`In the stand: ${what === 'bare' ? 'a bare' : 'the'} ${bikeName(state.build)}`, `${S.toFit(state).length} parts to fit, one at a time. The ${before} is kept in the garage.`); }
      if (what === 'apart') return say(`Took the ${other} apart`, 'Its parts are in your spares and the frame is on the pile. Undo puts it back.');
      if (what === 'build') { el.parts.scrollTop = 0; return say(`In the stand: the ${bikeName(state.build)}`, `Built up from your parts. The ${before} is kept in the garage. Change anything on the tabs.`); }
      return say(`Left the ${before} in the garage`, `Riding the ${bikeName(state.build)}`);
    }
    // The shed: the workbench (truing, lube, a fix, all free), and the friends' bin.
    const chore = e.target.closest('[data-home]');
    if (chore && !chore.classList.contains('locked')) {
      const [what, of, id] = chore.dataset.home.split('|');
      if (what === 'true') { state.true = 1; say('Workbench', 'Wheels trued on your own stand'); }
      if (what === 'lube') { state.lubed = LUBE_LASTS; say('Workbench', 'Chain lubed'); }
      if (what === 'tubeless') { const kind = setUp(state, resolve(getBuild()).rims, resolve(getBuild()).tyres); if (kind) say('Workbench', kind === 'ready' ? 'Set up tubeless' : 'Set up tubeless on a split tube'); }
      if (what === 'sealant' && topUp(state)) say('Workbench', 'Sealant topped up');
      if (what === 'fix' && state.trouble) { const t = state.trouble, said = troubleName(t); if (t.kind === 'spoke') state.true = Math.max(state.true ?? 1, 0.95); mended(state); say('Workbench', `Sorted the ${said}`); }
      if (what === 'fput' && friends?.put(of, id)) say('In the friends\' bin', title(PARTS[of].find(q => q.id === id)));
      if (what === 'fget') { friends?.take(of); setTimeout(() => { changed(); refresh(); }, 800); }
      save();
      changed();
      refresh();
      return;
    }
    // The Rider tab: the rider's looks and clothes. A tap on a look row itself moves on to its next choice.
    const lk = e.target.closest('[data-look]');
    if (lk) {
      const [key, val] = lk.dataset.look.split('|');
      state.look = { ...state.look, [key]: key === 'skin' ? +val : val };
      return dressed(`${{ skin: 'Skin', hair: 'Hair', hairColor: 'Hair colour', beard: 'Beard' }[key]}`, key === 'skin' ? `Tone ${+val + 1}` : key === 'hair' ? HAIR[val] : key === 'beard' ? BEARD[val] : val);
    }
    const ly = e.target.closest('[data-layer]');
    if (ly) { state.kit = { ...state.kit, layer: ly.dataset.layer }; return dressed(CLOTH[state.kit.over]?.name ?? 'Nothing', LAYER[ly.dataset.layer]); }
    const fit = e.target.closest('[data-outfit]')?.dataset.outfit;
    if (fit) {
      const all = state.outfits ??= [];
      if (fit === 'save') return dressed('Kept', saveOutfit(state).name);
      if (fit === 'surprise') { surprise(state); return dressed('Surprise', outfitName(state.kit)); }
      if (fit === 'drop') { const i = all.findIndex(o => sameOutfit(o.kit, state.kit)), [gone] = i < 0 ? [] : all.splice(i, 1); return dressed('Let go', gone?.name ?? 'Nothing'); }
      if (all[fit]) { wearOutfit(state, all[fit]); return dressed('You have on', all[fit].name); }
      return;
    }
    const cl = e.target.closest('[data-cloth]');
    if (cl) {
      const id = cl.dataset.cloth, of = cl.dataset.in;
      if (!hasCloth(state, id)) return say('Not found yet', of === 'cleats' ? 'Any workshop but the framebuilder has clip-in shoes' : CLOTH[id].stock === 'maker' ? 'Matt makes these, at PDOX on College Avenue in Hollis' : CLOTH[id].isle && CLOTH[id].isle !== MAP_ID ? `Only on ${MAPS[CLOTH[id].isle].name}` : 'Look in the woods, the co-op\'s thrift rack or the bike shop');
      state.kit = { ...state.kit, [of]: id };
      return dressed(KIT[of], id === 'none' ? NONE[of] : CLOTH[id].name);
    }
    const pf = e.target.closest('[data-postfit]');
    if (pf) { setBuild({ ...getBuild(), fit: { ...fitOf(getBuild()), post: +pf.dataset.postfit } }); rebuild(); refresh(); changed(); return say('Seatpost', `${pf.dataset.postfit} mm, for your legs`); }
    const bc = e.target.closest('[data-buycloth]');
    if (bc && !bc.classList.contains('locked')) {
      const o = [...rack(shop, state), ...clipIns(shop, state).shoes].find(q => q.key === bc.dataset.buycloth);
      state.caps -= o.price;
      state.closet.push(o.id);
      state.bought.push(o.key);
      sound.coin();
      save();
      refresh();
      return say('Bought · on the Rider tab', CLOTH[o.id].name);
    }
    // The list behind Pack: pick the camera, binoculars, rod, lure, disc or slingshot you use.
    const having = e.target.closest('[data-have]');
    if (having) {
      const [what, id] = having.dataset.have.split('|');
      if (!hand.take(what, id)) say('One is open already', 'Finish that first, and this one is next');
      return;
    }
    if (e.target.closest('[data-roll]')) { api.close(); if (!open) hand.roll(); return; }
    const wear = e.target.closest('[data-out]');           // skis or a board, out where you are
    if (wear) { const o = outside()[+wear.dataset.out]; if (o?.go) { api.close(); if (!open) o.go(); } else if (o) say(o.name, o.note); return; }
    const use = e.target.closest('[data-carry]');
    if (use) {
      const [what, id] = use.dataset.carry.split('|'), g = state.gear, fs = state.fishing ??= freshFishing();
      if (what === 'lure' && !rodTakes(fs.rod, id)) { const rod = fs.rods.find(r => rodTakes(r, id)); if (!rod) return say(LURES[id].name, `None of your rods take it: it's for a ${LURES[id].on === 'spin' ? 'spinning' : 'fly'} rod`); fs.rod = rod; }
      const set = { cam: () => { g.cam = id; return CAMERAS[id].name; }, vid: () => { g.vid = id; return VIDEO[id].name; }, glass: () => { g.bino = id; return BINOCULARS[id].name; }, disc: () => { g.disc = id; return DISCS[id].name; },
        sling: () => { g.sling = id; return SLINGS[id].name; }, rifle: () => { locker(state).rifle = id; return RIFLES[id].name; }, shotgun: () => { locker(state).shotgun = id; return SHOTGUNS[id].name; }, rod: () => { fs.rod = id; if (!rodTakes(id, fs.lure) || !(fs.lures[fs.lure] > 0)) fs.lure = Object.keys(fs.lures).find(l => fs.lures[l] > 0 && LURES[l] && rodTakes(id, l)) ?? null; return RODS[id].name; },
        lure: () => { fs.lure = id; return LURES[id].name; } }[what];
      if (!set) return;
      const name = set();
      save(); refresh();
      return say(name, what === 'lure' ? `Tied on, on the ${RODS[fs.rod].name}` : what === 'rod' ? `The rod you fish with${fs.lure ? `, a ${LURES[fs.lure].name} tied on` : ''}` : 'The one you take out off the bike');
    }
    // The photo wall: hang a photo of this bike, or take one down.
    const wall = e.target.closest('[data-wall]');
    if (wall) {
      const [what, id] = wall.dataset.wall.split('|');
      // A photo comes down from its button, or from a second press on it (so browsing the wall with the controller is safe).
      if (what === 'down' && !e.target.closest('button') && !wall.classList.contains('armed')) { wall.classList.add('armed'); return say('Take it down?', 'Press again to take the photo down'); }
      if (what === 'hang') hang(state, 'Hung by hand', getBuild()); else takeDown(state, id);
      save();
      refresh();
      return say(what === 'hang' ? 'On the wall' : 'Taken down', what === 'hang' ? `A photo of the ${bikeName(getBuild())}` : 'One photo fewer');
    }
    if (e.target.closest('[data-alleycat="field"]')) { api.close(); meetups?.race(); return; }
    if (e.target.closest('[data-alleycat]')) { api.close(); onAlleycat?.(planAlleycat(state)); return; }
    // A complete bike: its row tries it on; its buttons buy it, to ride out on or to be sent home to the garage.
    const bikeRow = e.target.closest('[data-complete]');
    if (bikeRow) {
      const o = bikesFor(shop, state).find(q => q.key === bikeRow.dataset.complete), b = e.target.closest('button');
      if (!o) return;
      if (!b) {
        if (!picked(o.key)) { peek = { key: o.key, build: o.build }; rebuild(); refresh(); }
        return say(`Picked · ${o.name}`, state.free ? 'Not for sale in free build' : state.caps < o.price ? `${o.price} caps: you have ${state.caps}` : `${o.price} caps · Ride it out, or Send it home`);
      }
      const W = WORKSHOPS[shop], ride = 'ride' in b.dataset, before = bikeName(state.build);
      const no = buyBike(state, o, ride, `bought it whole${W.kind === 'shop' ? ', new,' : ''} at ${W.name}`, fitFor(o.build));
      if (no) return say(o.name, no);
      peek = null;
      if (ride) putBuild(state.build);
      rebuild();
      sound.coin();
      changed();
      refresh();
      return say(`Yours · ${o.name}`, ride ? `Riding out on it. The ${before} is on its way to your garage` : 'It will be waiting in your garage');
    }
    // Having one made: paid for and yours at once, and then you see it done (trading.js).
    const order = e.target.closest('[data-order] button');
    if (order) {
      const o = orders(shop, state, dye).map(inPlace).find(q => q.key === order.closest('[data-order]').dataset.order); if (!o || state.caps < o.price) return;
      state.caps -= o.price; take(o.slot, o.id, 1, true, `had it made at ${WORKSHOPS[shop].name}`); mark(state, o.slot, o.id, `Made for you at ${WORKSHOPS[shop].name}. Your initials are inside, where nobody looks.`); sound.coin(); changed(); save();
      const at = shop; api.close(); return void window.trading?.make(at, o);
    }
    // Recabling: a spool's row tries its colour on, and again (or its first button) has the bike recabled; the second takes the housing home.
    const spool = e.target.closest('[data-spool]');
    if (spool) {
      const o = spools(shop, state).find(q => q.key === spool.dataset.spool), b = e.target.closest('button');
      if (!o) return;
      if (!b && !picked(o.key)) {
        peek = { key: o.key, cables: true, build: o.build };
        rebuild(); refresh();
        return say(`Picked · ${o.name}`, !o.on.length ? `Pick it again to buy the set, ${o.loose} caps` : state.caps < o.price ? `${o.price} caps to recable: you have ${state.caps}` : `Pick it again to recable the bike, ${o.price} caps`);
      }
      const home = !o.on.length || (b && !('recable' in b.dataset));
      if (state.caps < (home ? o.loose : o.price)) return say(o.name, `${home ? o.loose : o.price} caps: you have ${state.caps}`);
      peek = null;
      if (home) { state.caps -= o.loose; for (const [of, id] of Object.entries(o.ids)) if (of === 'brakeHousing' || id !== o.ids.brakeHousing) take(of, id, 1, true); }
      else { recable(state, o, owns); putBuild(state.build); sound.tuneUp(); }
      rebuild();
      sound.coin();
      changed();
      refresh();
      return say(home ? 'Bought · in your spares' : 'Recabled', home ? o.name : `${o.name}: new cables all round`);
    }
    const part_ = e.target.closest('[data-fold]');
    if (part_) {                         // a folded part of the page, opened or shut, at the top of what shows
      const id = part_.dataset.fold;
      folded = folded === id ? '' : id;
      refresh();
      const at = rows().findIndex(li => li.dataset.fold === id);
      if (at >= 0) { focus = at; showFocus(false); rows()[at].scrollIntoView({ block: folded ? 'start' : 'nearest' }); }
      return;
    }
    const again = e.target.closest('[data-buyback]');
    if (again) {
      const o = soldHere()[+again.dataset.buyback];
      if (!o || state.caps < o.caps) return;
      state.caps -= o.caps;
      state.onCounter.list.splice(state.onCounter.list.indexOf(o), 1);
      for (const [of, id, c] of o.parts) gain(state, of, id, c);
      say('Yours again', o.parts.length > 1 ? `${o.parts.length} duplicates` : title(partAt(o.parts[0][0], o.parts[0][1])));
      sound.coin();
      changed();
      return refresh();
    }
    // The shop counter: buying, the free bin, supplies, jobs and selling.
    const deal = e.target.closest('[data-buy], [data-bin], [data-supply], [data-job], [data-sell], [data-selldupe], [data-service], [data-gear], [data-tackle], [data-camera], [data-video], [data-glass], [data-fieldkit], [data-camp]');
    // A part for sale, picked on its row rather than its button, is tried on first.
    const offer = deal?.dataset.buy ? forSale().find(q => q.key === deal.dataset.buy) : deal && 'bin' in deal.dataset ? inPlace(freeBin(shop, state)) : null;
    const key = deal?.dataset.buy ?? (offer && deal.dataset.bin);
    const size = e.target.closest('[data-size]')?.dataset.size, several = offer && !size && sizesHere({ ...offer, key })?.length > 1;   // a part there in more sizes than one is picked first, and then its size
    if (offer && (!e.target.closest('button') || several) && !picked(key)) {
      peek = previewOf(deal);
      rebuild();
      refresh();
      const run = runHere(), no = wont(offer.slot, offer.id, run);
      return say(no ? `Picked · won't fit: ${no}` : `Picked · ${SHELF[offer.slot] ?? SLOTS[offer.slot]}`, deal.classList.contains('locked') ? `${title(PARTS[offer.slot].find(q => q.id === offer.id))} · not enough caps`
        : `${title(PARTS[offer.slot].find(q => q.id === offer.id))} · ${several ? `here in ${sizesHere({ ...offer, key }).map(w => sizeWord(offer.slot, PARTS[offer.slot].find(q => q.id === offer.id), w)).join(', ')}` : `pick it again to ${offer.price ? 'buy, ' + offer.price + ' caps' : 'take it'}`}`);
    }
    if (deal) {
      if (deal.classList.contains('locked')) return;
      if (sells(deal) && !sure) { if (spent) return; focus = rows().indexOf(deal); showFocus(false); return say('Hold it down to sell', 'A tap sells nothing'); }
      const next = sells(deal) && (l => l[l.indexOf(deal) + 1] ?? l[l.indexOf(deal) - 1])(rows())?.dataset;      // the highlight goes on to the one after
      if (several && !sizesHere(offer).includes(wheelFor((runHere()?.at ?? state).build))) return say('Which size?', 'None here are your bike’s: pick one of its sizes to have it anyway');
      if (offer) peek = null;               // bought: it is on the bike only if you fit it
      const d = deal.dataset; let sold = false;   // caps came in, not out
      const ours = d.buy && buy(offer, size) ? runNow() : null;   // set when it was bought for the bike in the stand
      if ('bin' in d) { const b = inPlace(freeBin(shop, state)); take(b.slot, b.id, b.condition, true, `took it from the free bin at ${WORKSHOPS[shop].name}`, sizesHere({ ...b, key })?.[0]); state.bins[shop] = restock(state); }
      if (d.supply === 'stand') { state.caps -= S.STAND_PRICE; state.stands = S.stands(state) + 1; say('Repair stand', `It will be in your garage. That makes ${state.stands}: room for ${state.stands} builds at once`); }
      const k = kitOf(state);
      if (d.supply === 'roll') { state.caps -= ROLL_PRICE; k.roll = true; }
      if (d.supply === 'tube') { state.caps -= TUBE_PRICE; k.tubes++; }
      if (d.supply === 'patches') { state.caps -= PATCH_PRICE; k.patches += PATCHES_IN; }
      if (d.supply === 'links') { state.caps -= LINK_PRICE; k.links += LINKS_IN; }
      if (d.supply === 'spokes') { state.caps -= SPOKE_PRICE; k.spokes += SPOKES_IN; }
      if (d.supply === 'plugs') { state.caps -= PLUG_PRICE; k.plugs += PLUGS_IN; }
      if (d.supply === 'shopfix') { const what = troubleName(state.trouble), paid = shopFix(state); say('Fixed', `The ${what}, for ${paid} cap${paid === 1 ? '' : 's'}`); }
      if (d.service === 'tubeless') { const q = resolve(getBuild()), kind = setUp(state, q.rims, q.tyres); if (kind) state.caps -= kind === 'ready' ? TUBELESS_PRICE : SPLIT_PRICE; }
      if (d.service === 'sealant' && topUp(state)) state.caps -= TOPUP_PRICE;
      if (d.supply === 'sealant') { state.caps -= SEALANT_PRICE; k.sealant = (k.sealant || 0) + 1; }
      if (d.supply === 'valves') { state.caps -= VALVES_PRICE; k.valves = (k.valves || 0) + 1; }
      if (d.supply === 'lube') { state.caps -= LUBE_PRICE; state.lube++; }
      if (d.supply === 'coffee') { state.caps -= COFFEE_PRICE; hadCoffee(state, COFFEE_LASTS); }
      if (d.supply === 'stove') { state.caps -= STOVE_PRICE; state.stove = true; }
      if (BREWERS[d.supply]?.price) { state.caps -= BREWERS[d.supply].price; pantry(state)[d.supply] = true; }
      if (d.supply === 'islandbeans') { state.caps -= ISLAND_PRICE; addBeans(state, `from.${MAP_ID}`); }
      if (d.supply === 'beans') { state.caps -= BEANS_PRICE; state.beans += BEANS_POTS; }
      if (d.camp) {                           // camping: a shelter, a bag or a chair bought; a new one goes where there is room
        const c = camp(state);
        if (SHELTERS[d.camp]) { state.caps -= SHELTERS[d.camp].price; c.shelter = d.camp; }
        if (d.camp.startsWith('bag:') && SLEEPING[d.camp.slice(4)]) { const id = d.camp.slice(4); if (!ownsBag(state, id)) state.caps -= SLEEPING[id].price; takeBag(state, id); }
        if (d.camp.startsWith('chair:') && CHAIRS[d.camp.slice(6)]) { const id = d.camp.slice(6); state.caps -= CHAIRS[id].price; c.chair = id; }
        if (state.pack) delete state.pack[SHELTERS[d.camp] ? 'shelter' : d.camp.startsWith('bag:') ? 'bed' : 'chair'];
      }
      if (d.gear) {                           // a disc goes in the bag and into your hand; a slingshot or BB gun into your hand at the range
        const [kind, id] = d.gear.split('|'), g = (kind === 'disc' ? DISCS : SLINGS)[id];
        state.caps -= g.price;
        if (kind === 'disc') { state.gear.discs.push(id); state.gear.disc = id; } else { state.gear.slings.push(id); state.gear.sling = id; }
      }
      if (d.tackle) {                         // a rod goes into your hands; lures and bait into the tackle box
        const [kind, id] = d.tackle.split('|'), fs = state.fishing ??= freshFishing(), g = kind === 'oru' ? ORU : kind === 'rod' ? RODS[id] : kind === 'shades' ? CLOTH[id] : LURES[id];
        state.caps -= g.price;
        if (kind === 'oru') { (state.boats ??= { oru: false, paddled: 0, sailed: 0 }).oru = true; say(ORU.name, 'Strapped on the bike, folded. Stop by any water and the action button offers to launch it.'); }
        else if (kind === 'shades') { (state.closet ??= []).push(id); state.kit = { ...state.kit, eyes: id }; }
        else if (kind === 'rod') { fs.rods.push(id); fs.rod = id; } else fs.lures[id] = (fs.lures[id] ?? 0) + g.pack;
      }
      if (d.video) { state.caps -= VIDEO[d.video].price; videosOf(state).push(d.video); state.gear.vid = d.video; }
      if (d.camera) { state.caps -= CAMERAS[d.camera].price; camerasOf(state).push(d.camera); state.gear.cam = d.camera; }   // the newest camera is the one carried
      if (d.glass) { state.caps -= BINOCULARS[d.glass].price; glassesOf(state).push(d.glass); state.gear.bino = d.glass; }   // and the newest binoculars
      if (d.fieldkit) { state.caps -= FIELD_KIT[d.fieldkit].price; giveKit(state, d.fieldkit); }
      if (d.supply === 'tool') buyTool(state, d.tool);
      if (d.supply === 'topup' && topUp(state)) say('Sealant', `Topped up by the trail: good for ${US.miles(SEALANT_LASTS, 0)} miles`);
      if (d.supply === 'uselube') { state.lube--; state.lubed = LUBE_LASTS; }
      if (d.supply === 'beer') { state.caps -= BEER_PRICE; state.beers = (state.beers || 0) + BEERS_IN; }
      if (d.supply === 'cigs') { state.caps -= SMOKES_PRICE; state.smokes = (state.smokes || 0) + SMOKES_IN; }
      if (d.supply === 'sugar') { state.caps -= SUGAR.price; state.sugar = (state.sugar || 0) + SUGAR.n; }
      if (d.supply === 'treats') { state.caps -= TREATS.price; state.treats = (state.treats || 0) + TREATS.n; }
      if (d.supply === 'weed') { state.caps -= EIGHTH.price; addWeed(state, EIGHTH.g, shop * 5 + restock(state) * 2 + 13); }   // the strain this shed has this restock
      if (d.supply === 'map') {             // the five nearest boxes not yet opened or shown
        state.caps -= MAP_PRICE;
        const W = WORKSHOPS[shop];
        for (const o of untold(state, W.x, W.z).slice(0, 5)) reveal(state, o.i);
      }
      if (d.job) { const j = jobs(shop, state).find(q => q.key === d.job); onJob(aboard(state, j)); }
      if (d.sell) { const [of, id] = d.sell.split('|'); const caps = tradeIn(of, state.owned[of][id], id); putOut([[of, id, lose(state, of, id)]], caps); sold = true; }
      if (d.selldupe) {                     // duplicates kept at home (spares.js): one, or the lot
        const list = dupes(state), gone = d.selldupe === 'all' ? S.toSell(state).map(q => list.splice(list.indexOf(q), 1)[0]) : list.splice(+d.selldupe, 1), got = gone.reduce((n, [of, id, c]) => n + tradeIn(of, c, id), 0);
        putOut(gone, got); sold = true;
      }
      if (d.service === 'true') { state.caps -= TRUE_PRICE; state.true = 1; sound.trued?.(); }
      if (d.service === 'wash') { state.caps -= WASH_PRICE; state.dirt = 0; }
      const on = offer && !ours && clipOn(offer.slot, [offer.id]); if (on) clip(offer.slot, on);
      if (on) say(offer.slot === 'headlamp' ? 'Yours, and on your head' : 'Yours, and on the bike', title(on)); else if (offer) { rebuild(); say(ours ? `Bought for the ${ours.bike.name} · ${S.toFit(ours.at).length} to go` : d.buy ? `Bought · ${offer.condition < 1 ? 'used' : 'new'} · in your spares` : 'Taken from the free bin', title(PARTS[offer.slot].find(q => q.id === offer.id))); }
      if (d.service === 'disc' || d.service === 'posts' || d.service === 'dimple') {   // brazing: the frame takes disc brakes, or its rim brakes reach 650b; or the stays squeezed in for a wider tire
        state.caps -= { disc: BRAZE_PRICE, posts: POSTS_PRICE, dimple: DIMPLE_PRICE }[d.service];
        const b = getBuild();
        setBuild(normalise({ ...b, mods: { ...b.mods, [b.frame]: { ...b.mods?.[b.frame], [d.service]: true } } }, owns));
        rebuild();
        d.service === 'dimple' ? say('Chainstays dimpled', 'Tires up to 2.8" wide go on now, under Bike › Wheels and tires') : say(d.service === 'disc' ? 'Disc tabs brazed on' : 'Brake posts moved up', d.service === 'disc' ? 'Fit disc brakes, a disc hub and a rotor under Bike › Brakes and Wheels and tires' : 'V-brakes now reach 650b rims');
      }
      if (d.service === 'cold') {           // bend the stays: the frame now takes hubs of the new width
        state.caps -= COLDSET_PRICE;
        const b = getBuild();
        setBuild(normalise({ ...b, cold: { ...b.cold, [b.frame]: +d.width } }, owns));
        rebuild();
      }
      sold ? sound.caps() : sound.coin();
      changed();
      refresh();
      if (next) { const at = rows().findIndex(li => next.sell ? li.dataset.sell === next.sell : next.fold ? li.dataset.fold === next.fold : false); if (at >= 0) focus = at; showFocus(true); }
      return;
    }
    const st = e.target.closest('[data-angle], [data-flip]');
    if (st) {
      const { angle, flip } = st.dataset, now = fitOf(getBuild());
      setBuild({ ...getBuild(), fit: { ...now, ...(angle ? { angle: +angle } : { flip: +flip }) } });
      rebuild();
      refresh();
      changed();
      return say('Stem', angle ? `${angle}°` : +flip ? 'Flipped: it drops now, and the bars with it.' : 'The right way up.');
    }
    const sp = e.target.closest('[data-spacer]');
    if (sp) {                            // a spacer colour (Bike fit): looks only, so free anywhere
      setBuild({ ...getBuild(), fit: { ...fitOf(getBuild()), spacer: +sp.dataset.spacer } });
      rebuild();
      refresh();
      changed();
      return say('Headset spacers', SPACER_COLOURS[+sp.dataset.spacer][0]);
    }
    // The paint job (Paint tab).
    const cj = e.target.closest('[data-coat]');
    if (cj) {
      const [key, val] = cj.dataset.coat.split('|'), b = getBuild(), job = { ...COAT, ...coatOf(b) };
      if (job[key] === val) return;
      if (!payBooth(['decals', 'ink', 'text'].includes(key) ? DECAL_PRICE : PAINT_PRICE)) return;
      return recoat({ ...job, [key]: val }, key === 'scheme' ? SCHEMES[val] : key === 'decals' ? `Decals: ${DECALS[val]}` : key === 'accent' ? (val === 'none' ? 'Lugs painted over' : `Lugs and joints: ${PARTS.paint.find(q => q.id === val).name}`)
        : key === 'fork' ? (val === 'match' ? 'Fork painted with the frame' : val === 'maker' ? 'Fork: as it came' : `Fork: ${PARTS.paint.find(q => q.id === val).name}`)
        : `${key === 'ink' ? 'Decals' : 'Second colour'}: ${val === 'auto' ? 'to suit the paint' : PARTS.paint.find(q => q.id === val).name}`);
    }
    // The framebuilder's drawing board (Shop tab, at the framebuilder).
    const dz = e.target.closest('[data-design]');
    if (dz) {
      const [key, val] = dz.dataset.design.split('|'), by = builder();
      if (key === 'make') {
        const d = FB.designOf(design), price = state.free ? 0 : framePrice(d);
        if (!state.free && state.caps < price) return say('Framebuilder', `A frame costs ${price} caps; you have ${state.caps}`);
        state.caps -= price;
        const f = FB.build(state, d, by);
        take('frame', f.id, 1, true, home ? 'built it yourself, in your own shed' : `had it built new at ${by}`);
        peek = null;
        sound.coin();
        if (home) { rebuild(); changed(); refresh(); return say('Built by you', `${title(f)} · in the frame pile, for the stand`); }
        change('frame', b => withPart(b, 'frame', f.id, owns));
        changed();
        refresh();
        return say('Built for you', `${title(f)} · on the bike, ${f.size}`);
      }
      if (key !== 'try') design = { ...design, [key]: val };
      FB.draft(design, by);
      if (!standing()) { peek = { key: 'draft', slot: 'frame', id: FB.DRAFT_ID }; rebuild(); }
      refresh();
      const f = PARTS.frame.find(q => q.id === FB.DRAFT_ID);
      return say(key === 'try' ? 'On the drawing board' : `${FB.LABELS[key]}: ${key === 'color' ? PARTS.paint.find(q => q.id === val).name : FB.OPTIONS[key][val]}`,
        `${f.size} · head ${f.headAngle}° · stays ${Math.round(f.chainstay * 1000)} mm · Build it for ${state.free ? 'nothing' : framePrice(FB.designOf(design)) + ' caps'}`);
    }
    const bd = e.target.closest('[data-bend]');
    if (bd) {
      const [key, val] = bd.dataset.bend.split('|');
      if (key === 'make') {
        if (state.caps < OB.BAR_PRICE) return say('Tube bender', `The tube costs ${OB.BAR_PRICE} caps; you have ${state.caps}`);
        state.caps -= OB.BAR_PRICE;
        const b = OB.bend(state, bent);
        take('bars', b.id, 1);
        peek = null;
        sound.clank?.();
        rebuild();
        changed();
        refresh();
        return say('Bent by you', `${title(b)} · in your spares`);
      }
      if (key !== 'try') bent = { ...bent, [key]: val };
      OB.draftBars(bent);
      if (!standing()) { peek = { key: 'bend', slot: 'bars', id: OB.BAR_DRAFT_ID }; rebuild(); }
      refresh();
      return say(key === 'try' ? 'On the bender' : `${OB.BAR_LABELS[key]}: ${OB.BAR_OPTIONS[key][val]}`, `Bend them for ${OB.BAR_PRICE} caps`);
    }
    const way = e.target.closest('[data-aisle]');
    if (way) { const b = way.closest('[data-build]')?.dataset.build; if (b) { forBike = b; forStand = true; } return walk(way.dataset.aisle, way.dataset.shelf); }
    const vat = e.target.closest('button[data-dye]'); if (vat) { dye = vat.dataset.dye || null; return walk(aisle); }
    const who = e.target.closest('[data-for]');
    if (who) { forStand = who.dataset.for !== 'ride'; if (forStand) forBike = who.dataset.for; return walk(aisle); }
    if (e.target.closest('[data-grab]')) return grab();
    const spare = e.target.closest('button[data-fitgap]');
    if (spare) { const [s, id] = spare.dataset.fitgap.split('|'); return fitPart(s, id); }
    const sec = e.target.closest('[data-sec]');
    if (sec) { focus = +sec.dataset.sec; sub = -1; showFocus(false); rows()[focus]?.scrollIntoView({ block: 'start' }); return; }
    // In the stand: a part off, an empty place's tab, a derailleur or shifters gone without.
    const offed = e.target.closest('[data-off]'), without = e.target.closest('[data-without]'), gapped = e.target.closest('[data-gap]');
    if (offed) return takeOffPart(offed.dataset.off);
    if (without) return fitPart(without.dataset.without, 'none');
    if (gapped) return openPlace(gapped.dataset.gap);
    // The tree: an area, a place, a heading, a saved build.

    const go = e.target.closest('[data-area], [data-place], [data-rig]')?.dataset;
    if (go?.area && !e.target.closest('ul')) return visit('bike', go.area);
    if (go?.place) return openPlace(go.place);
    if (go?.rig) { el.rigs.value = go.rig; return void el.rigs.dispatchEvent(new Event('change')); }
    const leafed = e.target.closest('.subs [data-page]');
    if (leafed) return turnTo(leafed.dataset.page);
    const t = e.target.closest('[data-slot], [data-part], [data-do], [data-lace], [data-wheel]');
    if (!t) return;
    const of = t.dataset.in || slot;      // the slot the clicked part belongs to
    // The wheel builder: rims, spokes, hubs and lacing change only at a workshop, and it charges for
    // the work. A freshly built wheel is true. Free build skips all that.
    if (t.dataset.wheel) {               // a new pair of wheels in the other size: rims and tyres for it, and brakes that reach
      const b = getBuild(), want = t.dataset.wheel;
      if ((b.wheel === '650b' ? '650b' : '26') === want) return;
      if (standing()) {
        const next = S.resize(state, want);
        if (!next) return say('Does not fit', `The parts that are on don't go with ${want === '650b' ? '650b' : '26"'} wheels: take the tires, rims or brakes off first`);
        remember('Changed the wheel size');
        state.build = next;
        return stood();
      }
      const next = reSized(state, normalise({ ...b, wheel: want === '650b' ? '650b' : undefined }, owns)), size = misSized(state, next);
      if (size) return say('Wheel builder', `Your ${SLOTS[size[0]].toLowerCase()}: ${size[1]}`);
      const swapped = Object.keys(SLOTS).filter(s => next[s] !== b[s]), lacking = swapped.filter(s => !owns(s, next[s]));
      if (lacking.length) return say('Wheel builder', `${want === '650b' ? '650b' : '26"'} wheels need ${lacking.map(q => SLOTS[q].toLowerCase()).join(' and ')} you haven't found${lacking.includes('tyres') && want === '650b' ? ` (a tire no wider than ${mostOn650(PARTS.frame.find(q => q.id === b.frame))} mm)` : ''}`);
      if (!state.free && shop < 0 && ownWheels()) state.true = 1;   // built on your own bench at home: free
      else if (!state.free) {
        if (shop < 0) return say('Wheel builder', garage ? NO_STAND : 'Wheels are built at a workshop or in your garage');
        if (state.caps < BUILD_PRICE) return say('Wheel builder', `A wheel build costs ${BUILD_PRICE} caps`);
        state.caps -= BUILD_PRICE;
        state.true = 1;
        sound.coin();
      }
      setBuild(next);
      changed();
      rebuild();
      refresh();
      return say(`${want === '650b' ? '650b' : '26"'} wheels built`, swapped.map(q => `${SLOTS[q]}: ${title(PARTS[q].find(x => x.id === next[q]))}`).join(' · '));
    }
    const lace = t.dataset.lace?.split('|');
    const rebuilding = lace ? lacingOf(getBuild())[lace[0]] !== lace[1]
      : !standing() && t.dataset.part && WHEEL.includes(of) && getBuild()[of] !== t.dataset.part && owns(of, t.dataset.part) && !t.classList.contains('locked');
    if (rebuilding && !state.free && shop < 0 && ownWheels()) state.true = 1;   // built on your own bench at home: free
    else if (rebuilding && !state.free) {
      if (shop < 0) return say('Wheel builder', garage ? NO_STAND : 'Wheels are built at a workshop or in your garage');
      if (state.caps < BUILD_PRICE) return say('Wheel builder', `A wheel build costs ${BUILD_PRICE} caps`);
      state.caps -= BUILD_PRICE;
      state.true = 1;
      sound.coin();
      changed();
    }
    if (lace) {
      const b = getBuild();
      setBuild({ ...b, lacing: { ...lacingOf(b), [lace[0]]: lace[1] } });
      rebuild();
      refresh();
      return say('Laced', `${lace[0] === 'front' ? 'Front' : 'Rear'} wheel, ${LACING[lace[1]].name.toLowerCase()}`);
    }
    if (t.dataset.do === 'play') startPlay();
    if (t.dataset.do === 'sip') return hand.press();
    if (t.dataset.do === 'look') return setLook(!look);
    if (t.dataset.do === 'undo') return undo();
    if (t.dataset.do === 'fit') return visit('bike', 'fit');
    if (t.dataset.do === 'numbers') { (state.settings ??= {}).allNumbers = !state.settings.allNumbers; save(); refresh(); return; }
    if (t.dataset.slot) return visit(t.dataset.slot);
    if (t.dataset.part && of === 'paint' && !state.free && getBuild().paint !== t.dataset.part) {   // the paint booth
      if (!payBooth(PAINT_PRICE)) return;
    }
    if (t.dataset.part && of === 'frame' && t.classList.contains('locked') && !state.free && !standing()) return openPage({ frame: t.dataset.part });
    if (t.dataset.part && t.dataset.why) { focus = Math.max(0, rows().indexOf(t.closest('li'))); sub = -1; showFocus(false); seeLone(t.closest('li')); }
    const near = home && !state.free && t.dataset.part && of !== 'paint' ? S.source(state, of, t.dataset.part) : null;
    if (t.dataset.part && t.classList.contains('locked') && (near || owns(of, t.dataset.part))) say('Does not fit', t.dataset.why || S.stops(state, of, t.dataset.part));
    else if (standing() && t.dataset.part && REAL.includes(of) && near) { if (!isOnNow(of, t.dataset.part)) fitPart(of, t.dataset.part); }
    else if (near && !owns(of, t.dataset.part)) {   // from a kept bike, onto a whole bike
      const off = near.from === 'bike' && state.garage[near.i].name;
      step(`Fetched the ${title(PARTS[of].find(q => q.id === t.dataset.part))}`, () => S.fetch(state, of, t.dataset.part));
      change(of, build => withPart(build, of, t.dataset.part, owns));
      if (off && getBuild()[of] === t.dataset.part) say(`Off the ${off}`, `${title(PARTS[of].find(q => q.id === t.dataset.part))} · that bike has a gap to fill now`);
    } else if (t.dataset.part && !owns(of, t.dataset.part)) say('Not found yet', 'Look for it in the woods or the shops');
    else if (t.dataset.part && t.classList.contains('locked')) say('Does not fit', t.dataset.why);
    else if (t.dataset.part) change(of, build => of === 'frame' ? swapFrame(build, t.dataset.part) : withPart(build, of, t.dataset.part, owns));
    if (t.dataset.do === 'fitall') {
      const no = step('Fitted the rest', () => S.fitRest(state));
      if (no) return say('Not enough parts', no);
      state.true = 1;
      stood();
      say('Finished', `The ${bikeName(getBuild())} is whole. Ride it, or keep changing parts.`);
    }
    if (t.dataset.do === 'ride') { if (slot === 'carried' && listing) { listing = false; visit('carried'); } else api.close(); }
    if ((t.dataset.do === 'save' || t.dataset.do === 'share') && standing()) return say('Not finished', 'Once the bike is whole');
    if (t.dataset.do === 'save' && el.name.value.trim()) {
      localStorage.setItem(RIGS_KEY, JSON.stringify({ ...savedRigs(), [el.name.value.trim()]: getBuild() }));
      el.name.value = '';
      refresh();
    }
    if (t.dataset.do === 'share') shareBuild();
    if (t.dataset.do === 'delete' && el.rigs.value in savedRigs()) {
      const rigs = savedRigs();
      delete rigs[el.rigs.value];
      localStorage.setItem(RIGS_KEY, JSON.stringify(rigs));
      refresh();
    }
  });
  el.rigs.addEventListener('change', () => {
    let rig = { ...PRESETS, ...savedRigs() }[el.rigs.value];
    if (!rig) return;
    if (standing() || running()) { refresh(); return say('Rigs', 'Finish the bike in the stand first'); }
    const now = getBuild();
    rig = { ...rig, cold: now.cold, mods: now.mods };   // a cold-set or brazed frame stays that way
    if (!state.free && shop < 0 && WHEEL.some(of => normalise(rig, owns)[of] !== now[of])) {   // away from a workshop the wheels stay as they are
      rig = { ...rig, ...Object.fromEntries(WHEEL.map(of => [of, now[of]])), lacing: now.lacing, wheel: now.wheel };
      say('Wheels kept', 'A wheel builder at a workshop can build this rig\'s wheels');
    }
    const missing = Object.keys(SLOTS).filter(name => !owns(name, normalise(rig, owns)[name]));
    if (missing.length) { say('Not all found yet', `Missing ${missing.length} part${missing.length === 1 ? '' : 's'} for this rig`); refresh(); }
    else change('frame', () => normalise(rig, owns));
  });
  // Free build unlocks every part, as new. Switching it off puts back only what you own.
  el.parts.addEventListener('change', e => {     // an outfit's name
    if (!('outfitname' in e.target.dataset)) return;
    const o = state.outfits?.find(q => sameOutfit(q.kit, state.kit)), name = e.target.value.trim();
    if (!o || !name || name === o.name) return void (o && (e.target.value = o.name));
    o.name = name;
    save(); refresh(); say('Outfit', name);
  });
  el.parts.addEventListener('change', e => {     // your own words for the decals, set when the box is left or Enter pressed
    if (!('coattext' in e.target.dataset)) return;
    const job = { ...COAT, ...coatOf(getBuild()) }, text = e.target.value.trim();
    if (text === job.text) return;
    if (!payBooth(DECAL_PRICE)) { e.target.value = job.text; return; }
    recoat({ ...job, text }, `Decals: ${text || 'the maker\'s name'}`);
  });
  // A slider, box or list let go of gives the keys back to the highlight.
  ui.addEventListener('change', e => { if (e.target.matches('select, [type=range], [type=checkbox]')) e.target.blur(); });
  ui.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') using('touch'); }, true);
  el.mine.addEventListener('change', () => { mineOnly = (state.settings ??= {}).ownedOnly = el.mine.checked; save(); refresh(); });
  el.free.addEventListener('change', () => {
    if (standing()) { el.free.checked = false; return say('Free build', 'Finish the bike in the stand first'); }
    undos.length = 0;
    state.free = el.free.checked;
    if (!state.free) keepToOwned();
    changed();
    rebuild();
    refresh();
  });

  // A tile to sell, or its name on the bar, held down by mouse or finger.
  let heldAt = null;
  ui.addEventListener('pointerdown', e => {
    spent = false;
    const li = e.target.closest('[data-do=act]') ? rows()[focus] : e.target.closest('li');
    if (e.button !== 0 || !sells(li)) return;
    heldAt = [e.clientX, e.clientY];
    hold(li, 'point');
  });
  ui.addEventListener('pointermove', e => { if (holding?.by === 'point' && Math.hypot(e.clientX - heldAt[0], e.clientY - heldAt[1]) > 10) letGo(); });
  for (const what of ['pointerup', 'pointercancel']) addEventListener(what, () => { if (holding?.by === 'point') letGo(); });
  addEventListener('keyup', () => { if (holding?.by === 'keys') letGo(true); });
  addEventListener('blur', () => letGo());

  // The view, by mouse or finger, on the empty part of the screen: drag goes round the bike and over it, the wheel or a pinch
  // zooms where it points, a right-drag or two fingers move across, a click or tap goes to that part.
  const down = new Map();              // the pointers held, by id: { x, y }
  let tap = null;                      // a press that has not moved yet: { x, y, t }
  ui.addEventListener('pointerdown', e => {
    if (e.target !== ui || play) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY });
    tap = down.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
    ui.setPointerCapture(e.pointerId);
  });
  ui.addEventListener('pointermove', e => {
    const p = down.get(e.pointerId);
    if (!p && e.pointerType === 'mouse' && rounding()) { if (e.movementX || e.movementY) { using('keys'); if (e.target === ui) { ptr = { x: e.clientX, y: e.clientY }; free = true; } } return; }
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (tap) { if (Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 6) return; tap = null; }   // a finger is never quite still
    if (down.size > 1) {
      const other = [...down.entries()].find(([id]) => id !== e.pointerId)[1];
      const was = Math.hypot(p.x - other.x, p.y - other.y), is = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (was > 10 && is > 10) zoomBy(was / is, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      slide(-dx / 2 * perPixel(), dy / 2 * perPixel());
    } else if (e.buttons & 6) slide(-dx * perPixel(), dy * perPixel());
    else turn(-dx * 0.008, dy * 0.006);
    p.x = e.clientX; p.y = e.clientY;
  });
  const lifted = e => {
    if (!down.delete(e.pointerId)) return;
    if (tap && e.type === 'pointerup' && performance.now() - tap.t < 400) tapped(tap.x, tap.y);
    tap = null;
  };
  ui.addEventListener('pointerup', lifted);
  ui.addEventListener('pointercancel', lifted);
  ui.addEventListener('contextmenu', e => { if (e.target === ui || holding) e.preventDefault(); });      // a finger held on a tile to sell would open the phone's own menu
  ui.addEventListener('wheel', e => {
    if (e.target !== ui) return;
    e.preventDefault();
    if (!play) zoomBy(Math.exp(Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX, e.clientY);   // ctrlKey: a trackpad's pinch
  }, { passive: false });

  ui.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && packing()) pack.over(e); });

  // A shop's shutter (Finn, 2027-01-01: "make a little animation that can play for opening shop, depending on how long it takes"). It is down for as long as the shop
  // takes to get ready behind it and no longer, and by the time it rolls up the shop can be used. opening: null, or { steps } while your bike is built, then { drawn } once
  // there is a picture behind it. Its wheel turns by CSS alone, so that it goes on while the page is busy.
  let opening = null, lifting = 0;
  const OPEN_MS = 24, LIFT_MS = 320;     // building a frame; the roll up (workshop.css .lift)
  function shut(name) {
    clearTimeout(lifting);
    el.shutter.querySelector('b').textContent = name;
    el.shutter.classList.remove('lift');
    el.shutter.hidden = false;
  }
  function lift() {
    el.shutter.classList.add('lift');
    lifting = setTimeout(() => { el.shutter.hidden = true; }, LIFT_MS + 60);
  }
  // True while there is nothing yet to draw behind it.
  function getReady(pad) {
    if (pad?.nav?.circle) { api.close(); return true; }
    if (opening.steps) {
      const until = performance.now() + OPEN_MS;
      let s;
      do s = opening.steps.next(); while (!s.done && performance.now() < until);
      if (!s.done) return true;
      opening = { drawn: 0 };
      rebuild(s.value);
      refresh();
      el.parts.scrollTop = 0;               // a shop opens at the counter, not where the last one was left
      return true;
    }
    if (opening.drawn++) { opening = null; lift(); }   // the first picture makes the shaders ready: that is waited for too
    return false;
  }

  const benchHand = hand && createBenchHand(renderer);
  let beside = 0;                                  // how much of the right the numbers take
  const api = {
    isOpen: () => open,
    carryOn(i) { openPage({ bike: i }); ui.querySelector(`[data-garage="stand|${i}"]`)?.click(); },   // at home: a half-built bike, back into the stand
    open(name, atWorkshop, tab, inGarage = false, still = null, theirBike = null) {  // atWorkshop: the workshop's number in world.WORKSHOPS, or -1 on the trail; tab: the tab to start on; inGarage: at your garage; still: a canvas of where you paused, for the backdrop; theirBike: see checkOut
      guest = theirBike;
      ui.classList.toggle('guest', !!guest);
      mineOnly = el.mine.checked = state.settings.ownedOnly !== false;   // the settings' "Hide parts not found yet", which the Owned only box and L3 also set
      where = name;
      benchHand?.clear();
      undos.length = 0;   // undo covers this visit to the parts screen
      booth = -1;   // a new visit: a new paint job is paid for again
      shop = atWorkshop; folded = ''; letGo(); if (shop >= 0) { dropIn(shop, state); if (state.onCounter && state.onCounter.at !== MAP_ID) delete state.onCounter; }
      garage = inGarage;
      wide = garage && atWorkshop < 0 ? 0.86 : 1;
      setLook(false);
      view.tip = wide < 1 ? 0.236 : TIP;
      Object.assign(now, { yaw: view.yaw, tip: view.tip, zoom: view.zoom });
      now.off.set(0, 0, 0);
      down.clear(); tap = null;
      setStill(still);
      setHome(garage && atWorkshop < 0);
      slot = !tab || tab === 'round' || tab === 'shop' && shop < 0 || tab === 'garage' && !garage ? 'bike' : tab;   // on the bike, unless what you pressed says otherwise: never the tab of the last visit
      area = guest ? 'now' : front(); place = ''; back = null; near = false; spots = last = null; lit = 0; roundCam = null; free = false; ptr = null;
      delete pages.garage; if (slot === 'book') pages.book = 'Today';
      if (shop >= 0) {                       // a shop with parts for the bike in your stand opens on those
        forStand = true;
        const b = S.builds(state).find(q => wanted(runFor(state, q)).length);
        forBike = b?.build.frame ?? '';
        aisle = b ? 'run' : 'counter';
      }
      open = true; listing = false;
      by = '';
      ui.hidden = false;
      document.body.classList.add('in-workshop');
      needing = null;
      focus = 0;
      if (rounding()) { focus = ROUND.indexOf('frame'); showFind(); if (fewTimes()) (state.settings ??= {}).ringSeen = (state.settings.ringSeen ?? 0) + 1; }
      if (shop >= 0) { shut(name); opening = { steps: bikeInSteps(...plan3d()) }; return; }   // got ready in frame(), behind its shutter
      rebuild();
      refresh();
    },
    // Somebody else's bike, to look at: whose says whose ("Kai's bike").
    checkOut(build, whose, still) { api.open(whose, -1, 'bike', false, still, { build: normalise(build), whose, at: '', fresh: 2 }); },
    close() {
      if (play) stopPlay();
      dropFind();
      guest = peek = null;
      if (lone) setLone();
      if (fly?.next) setBuild(fly.next);   // don't lose a swap that was mid-flight
      fly = null;
      if (open && !leaveStand()) return;     // only on a whole bike
      open = false;
      opening = null; el.shutter.hidden = true;
      ui.hidden = true;
      hand?.done();
      document.body.classList.remove('in-workshop');
    },
    back() { look && !play ? setLook(false) : up() || api.close(); },   // Esc and Options: from looking closer to the list, from a place to its board, else out
    toggle() { open ? api.close() : api.open(); },
    undo() { if (open && !play) undo(); },
    key: e => open && !opening && key(e),
    setFree(on) { el.free.checked = on; el.free.dispatchEvent(new Event('change')); },   // from the settings screen
    frame(dt, pad) {
      if (opening && getReady(pad)) return;
      if (!opening) steer(pad, dt);
      if (!open) return;
      if (!makeSome() && drawSome().length) for (const img of ui.querySelectorAll('img[data-thumb]:not([src])')) { const src = picture(img.dataset.thumb); if (src) img.src = src; }
      if (fly?.leaving) {
        fly.t = Math.min(1, fly.t + dt / 0.28);
        flyAway(movers(fly.name), fly.name, fly.t * fly.t);
        if (fly.t === 1) {              // the old part is gone: swap, and start the new one far away
          apply(fly.next, fly.name);
          fly = { name: fly.name, t: 0 };
          flyAway(movers(fly.name), fly.name, 1);
        }
      } else if (fly) {
        fly.t = Math.min(1, fly.t + dt / 0.5);
        flyAway(movers(fly.name), fly.name, (1 - fly.t) ** 3);
        if (fly.t === 1) fly = null;
      }
      let side = null;                    // where Play build has the camera, or null
      if (play) {
        play.t += dt;
        const order = Object.keys(FLY).filter(name => name !== 'frame' && movers(name).length);
        order.forEach((name, i) => {
          const lands = 1.6 + i * 0.8;        // seconds in: when this part starts flying on
          const away = play.t < lands ? ease((play.t - 0.6) / 0.5) : 1 - ease((play.t - lands) / 0.5);
          flyAway(movers(name), name, away * 2.2);
          for (const g of movers(name)) g.visible = away < 0.99;   // parts waiting their turn stay out of shot
          if (play.t >= lands && play.shown === i) { play.shown++; showChip(name); }
        });
        const built = 1.6 + order.length * 0.8;
        side = 0.55 * (1 - ease((play.t - 0.6) / 0.8) + ease((play.t - built) / 0.9));   // side-on while building
        if (play.t >= built + 0.4 && play.shown === order.length) { play.shown++; showChip('frame'); }
        if (play.t > built + 3) stopPlay();
      }
      const w = innerWidth, h = innerHeight, aside = ui.querySelector('aside'), panel = !play && aside.offsetHeight > h * 0.6 ? aside.offsetWidth : 0;   // the list beside the bike, not under it
      const rider = seated() && !play;
      if (rider !== onRider) { onRider = rider; if (!play && !rounding()) { wholeBike(); if (rider && slot === 'bike') { view.off.set(0, 0.62, 0.1); setZoom(1.5 / reach()); } } }   // up at your head, for a headlamp
      const k = 1 - Math.exp(-dt * 14);
      if (play) { now.yaw = side ?? view.yaw; now.tip = TIP; now.zoom = wide; now.off.set(0, 0, 0); now.panel = 0; }
      else {
        for (const q of ['yaw', 'tip', 'zoom']) now[q] += (view[q] - now[q]) * k;
        now.off.lerp(view.off, k);
        now.panel += (panel - now.panel) * k;
        if (Math.abs(panel - now.panel) < 0.5) now.panel = panel;
      }
      camera.aspect = w / h;
      camera.setViewOffset(w, h, -now.panel / 2, -h * drop(), w, h);   // centre the bike in the space beside the panel
      const far = now.zoom * reach(), at = middle(aim).add(now.off), flat = Math.cos(now.tip) * far;
      camera.position.set(at.x - Math.cos(now.yaw) * flat, at.y + Math.sin(now.tip) * far, at.z + Math.sin(now.yaw) * flat);
      if (lone) lone.obj.position.copy(middle(new THREE.Vector3()));
      if (!lone || home) camera.position.y = Math.max(0.06, camera.position.y);   // never under the floor, nor at home through the walls or the ceiling
      if (home) camera.position.set(Math.max(-5.3, Math.min(5.3, camera.position.x)), Math.min(3.1, camera.position.y), Math.max(-5.3, Math.min(5.3, camera.position.z)));
      camera.lookAt(at);
      renderer.render(scene, camera);
      drawRound(dt);
      pack.frame(dt);
      if (!benchHand) return;
      const has = hand.frame(dt, pad, benchHand.at);
      if (has) {                                     // clear of the numbers where they stand at the right, and the meter in the corner by the list
        const left = el.stats.getBoundingClientRect().left;
        beside = left > now.panel + (w - now.panel) / 2 ? w - left : 0;
        document.body.style.setProperty('--bikeside', `${Math.round((panel && aside.getBoundingClientRect().right) + 18)}px`);
      }
      benchHand.frame(dt, has, hand.look(), beside);
      if (slot === 'carried' && listing && larderWas !== (larderWas = larderSays())) refresh();
      if (by && hand.word() !== handWas) showBar();
    },
  };
  return api;
}
