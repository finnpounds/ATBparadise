// Things to do off the bike: disc golf, mini golf, the biathlon range, and coffee outside. While one is going the
// bike waits (main.js stops riding it) and this file moves the camera, reads the aim and draws the HUD.
//
// Aiming is the same everywhere: left/right (A D, or the left stick) turns, up/down (W S, or the stick)
// raises and lowers the aim, and holding Space or Cross draws up the power, which rises to full and
// falls back, so let go near the top. Esc or Circle gives up and gets back on the bike.
import { HOBBIES, createWhisper, createTips } from './whisper.js';
import { lampOn, switchLamp } from './lamplight.js';
import { ROUND, clean, seeded, judgeLine } from './friendgames.js';
import { tallPhone } from './upright.js';
import * as THREE from 'three';
import { bakeFlat } from './partMesh.js';
import * as world from './world.js';
import { OPEN, MAPS, MAP_ID, BARE, SECOND } from './maps.js';
import { drawDiscs } from './discMesh.js';
import { drawDamas } from './damaMesh.js';
import { DAMA, standAt } from './damaspots.js';
import { drawShots } from './shotMesh.js';
import { drawBeach } from './beachMesh.js';
import { BEACH } from './beachspots.js';
import { drawCamps } from './campMesh.js';
import { CAMPS } from './campspots.js';
import { createPitching } from './pitching.js';
import { siteSeats, standing as campHere, strike as strikeCamp, woodBy } from './pitch.js';
import { SHOTS } from './shotspots.js';
import { HOLES, COURSE_PAR, COURSES, COURSE, useCourse, scoresOf, RANGE, WILD_RANGES, TARGETS, KENDAMA, TABLES, LOST, GOLF_SITES, viewAt, setUpCans } from './venues.js';
import { BALL_R, METER_SWEEP, heightAt, baseAt, inside, ballAt, ballY, moving, lookFrom, hit as putt, roll } from './minigolf.js';
import { createGolfLooks } from './golfMesh.js';
import { hobbyShelf } from './freight.js';
import { STANCE, STICK, backswing, createMates, holdClub, holdStick, putterMesh, puttAt } from './golfmate.js';
import { turnOf, dyeOf, stampOf, giveStamp, STAMPS, STAMP_NAMES, inksOf, PLASTICS, plasticsFor, threw, madeId, madeOf, MADE_COLORS, MADE_STAMPS, DISCS, SLINGS, LOST_DISCS, PRIZE_SLING, RIFLES, SHOTGUNS, freshGear, glassOf, cameraOf, isGun, isArrow, reloads, slingIcon, slingNote, rifleNote, shotgunNote, locker, longGuns, inUse, trigger, drift, shotSound, DISC_GROUPS, ARM_GROUPS, grouped, bySpeed } from './gear.js';
import { listCount, IDS as BIRD_IDS, LOCALS, LOCAL_IDS } from './birds.js';
import { ahead, reaches, strikes, lies, basketBy, EACH, REACH as ARM } from './baskets.js';
import { release, launch, step, stickPull, TICK, sightIn, holdover, passBy, basket, BASKET, shapeOf } from './throws.js';
import { COFFEE_LASTS, BUZZ_LASTS, STEADY_LASTS, LUNGS_PER, SIPS, DRAGS, open as openSupply, sip as takeSip, drag as takeDrag, burn, shake, drink, smokeKind, restock } from './economy.js';
import { owed, giftOf, plain, LIKES } from './likes.js';
import { treat, profile, mate, level, levelName, LEVELS, FRIEND, GOOD, BEST, bond, stock as carrying, word as said, bare, keen, yours, offer as offerTo, ask as askFor, trades, trade as doTrade, having, handRound, talk, MATCH_SHOTS, hitChance } from './sesh.js';
import { bringUp } from './skytalk.js';
import { week, onNow } from './weekend.js';
import { roomOf } from './unlimited.js';
import { caps, capped, glide, legend } from './pad.js';
import * as KD from './kendama.js';
import * as KS from './kenstats.js';
import { createFilmGame } from './filmgame.js';
import { createCircling } from './circling.js';
import { createPocketPlay } from './pocketPlay.js';
import { createWinterPlay, strap } from './winterPlay.js';
import { WINTER, SNOW, hasWinter, shoePace } from './winterKit.js';
import { WINGS, wingsOf, wingOf } from './flight.js';
import { CORN, freshCorn, cornCook, cornReady, cornTurn, cornAs, freshBuild, choices, put as putIn, makeIt, called, usualName, nameIt, dressMine, cutPie, PIE } from './makings.js';
import { TAPES, tapesOf, tapeIn } from './tapes.js';
import { music } from './music.js';
import { KICKERS, MOST as KICKERS_MOST, SIGN, noKicker, digOne, kickerBy, fillIn, kickers, signBy, putSign, takeSign, clean as cleanSign } from './ownTrail.js';
import { FUN, funOf, funBest } from './pockets.js';
import { VIDEO, videosOf, videoOf, theirVideo } from './filming.js';
import { yours as given, hasKendama, canPlay } from './yours.js';      // (sesh.js has a `yours` of its own: what you have to offer)
import { kenModel, dress, kenPose, kenEvent, poseKen, hangString, springTo } from './kenMesh.js';
import { PARTS } from './catalogue.js';
import { createFishing } from './angling.js';
import { createParaglide } from './paraglide.js';
import { landed as trickLanded, tick as lineTick } from './tricklist.js';
import { rollOn } from './flight.js';
import { middle } from './acro.js';
import { CLUB, LONG_SHOTS, ENDS, POP_TIME } from './clubs.js';
import { createClubGames, buildBow, buildArrow, aimArrow } from './clubgames.js';
import { createPaintGame } from './paintgame.js';
import { FIELDS, MODES as PAINT_MODES } from './paintball.js';
import { ROSTER } from './riders.js';
import { JOBS, TOOLS } from './trailwork.js';
import { resolve, bagRoom } from './catalogue.js';
import { shown as forFriends } from './showing.js';
import { dressRider, bone, bone2, joint, makeOwnHand, setHand } from './riderMesh.js';
import { makeHeld, makeLighter, layHand, openAs, propMesh, dressProp } from './handheld.js';
import { createSmoke } from './smoke.js';
import { SMOKE_TRICKS, createPicker, trickOf, tricksDone } from './smoketricks.js';
import { createWalker, stepWalker, gait, behind, drift as lookDrift } from './footwork.js';
import { makeArmParts, worn, bend, SHOULDER, PAST } from './ownarm.js';
import { gunShape } from './gunshapes.js';
import { aimGrip, makeAimHands, raise, kick, flick, atRest, sway } from './aimhands.js';
import { PET, hand as petHand, spine } from './petting.js';
import { idle, stance, inAir, swing as swingOff, stoop, STOOP, STOOPED, thrower, throwing, working, kneel, KNEEL, catching, lying, CHEW, biting, chewing, FLING, flinging, CALL, calling } from './bodywork.js';
import { footFirst, seatFirst } from './views.js';
import { hasTeleport, canSteer, steer, landAt, onLine, FLIES } from './teleport.js';
import { litCount, nextIn, soFar, treeOf, lit as leafLit, isOpen as treeOpen, unlocked, uses, onHold, isOn, price } from './thingtrees.js';
import { createKendamaMagic } from './kendamaMagic.js';
import { quickReach } from './brass.js';
import { armOf } from './thingtrees.js';
import { createPress } from './gearout.js';
import { leadOn, powerAt, loftAt, HOT, AIM, HOLD as WHEEL_HOLD, SWAP_SHOWN, nextInHand, slotsOf, slotAt, FULL, REACH, quickGun, crosshairOn, shotAt } from './quickhands.js';
import { after, back, createFlick } from './flick.js';
import { createPickWheel } from './pickwheel.js';
import { cutOut } from './thumbs.js';
import { onNow as skiPair } from './skishop.js';
import { setupOf } from './boardparts.js';
import { buildBoard } from './boardlook.js';
import { buildPair } from './skiMesh.js';
import { createDiscSign } from './discsign.js';
import { createDiscBench } from './discbench.js';
import { turnDial, fresh as freshDisc, pathNow, pathsAt, pathOf, PATHS, flightText } from './discbuild.js';
import { makeDisc } from './discModel.js';
import { PUTT, MARK, sight, powerOf, good, startAt } from './putting.js';
import { riderScale, remarkOn, clipless } from './apparel.js';
import { loadWords } from './packing.js';
import { MAKE as THINGS } from './caseThings.js';
import { lureMesh } from './tackleMesh.js';
import { LURES, freshFishing, pieceAt, tempOf, fits as fitsRod } from './fishing.js';
import { BARROW, pushing, woodMax, burnOf, gathered, CAMPSITES, SHELTERS, CHAIRS, SIT_GROUND, RAIN_CHANCE, RESTED_POWER, coldNight, nightLow, bagOf, SITE_PAY, FIRST_NIGHT_PAY, camp, hasKit, packed, campable, firewood, siteAt, tentSpot, sleepy, nightLength, sleep as sleepNight, sleepHome, sleepRoom, HANG, HANG_FT, hangable, STARS, shelterOf, WOOD_MAX, FIRE_WOOD, BURN, GATHER, fellStrokes, fellWood, fellable, fireable } from './camp.js';
import { windAt, exposure } from './wind.js';
import { nightHours, sunAt, sunHour, lightAt } from './climate.js';
import { createCell } from './cell.js';
import { wakeYear } from './clock.js';
import { buildSights } from './sightMesh.js';
import { millWorks } from './machines.js';
import { doorAt, isOpen, DOORS } from './mainstreet.js';
import { KENS, kenLook, owned as myKens, getKen } from './kendamas.js';
import { VIEWS } from './viewpoints.js';
import { STREET } from './towns.js';
import { DRAWS } from './drawbridges.js';
import { EDIBLE, cookable, needWords, recipeOf, recipesWith } from './forage.js';
import { patchIcon } from './foraging.js';
import { makeBrewKit } from './brewing.js';
import { MONTHS } from './seasons.js';
import { MUGS, CAFE_PRICE, millOf, roastOf, roastNext, beansIn, addBeans, useBeans, mugsOf, mugNow, mugLook, giveMug } from './roasts.js';
import { AMMO, STAKES, ammoLeft, inPouch, addAmmo, withAmmo, spent, stakeSpot } from './pouch.js';
import { createStakes } from './stakeMesh.js';
import { matches, takeOne as takeMatches, cover as matchCover } from './matchbooks.js';
import { STOVES, BOWLS, CARVINGS, TOAST, TUNES, HARP, CHORDS, LAMPS, JOIN, stovesOf, burnerOf, lights, stewOut, toastAt, alight, carve, carvedOf, hasCarved, tunesOf, toward, answer, lampsOf, lampOf } from './fireside.js';
import { makeFireside } from './firesideMesh.js';
import { countryAt } from './flora.js';
import { setCold, setWarm, setSand, setDesert, BEERS, SMOKES, SNACKS, COFFEES, HOUSE_BEER, HOUSE_SMOKE, sipsOf, lightWord, STORE as COUNTER, AISLES, BOWL_G, PAPERS, papersOf, weedFor, rolledAs, GROW_G, pantry, addBeer, addSmoke, kinds, count, pick as nextKind, openSnack, bite as takeBite, openCoffee, sipCoffee, hadCoffee, meals, canCook, cook, cookTime, canRoll, BREWERS, hasBrewer, brewStep, spliffTobacco, addWeed, strainOf, roll as rollUp, rollTime, grams } from './snacks.js';
import { did } from './awards.js';
import { hit as skill, kenHits } from './skills.js';
import * as US from './units.js';
import { fixed, smallFirst } from './repairs.js';
import { stopped } from './daybook.js';
import { hasWing } from './farcups.js';
import { decks, SLAB } from './viewroom.js';
import { workFeel, WORK_GOLD } from './workfeel.js';
import { holes as swimHoles, holeAt, deep, grab, swing as ropeStep, entry, score as scoreSwim, swum, HANDS as ROPE_HANDS, FLOAT } from './swim.js';

const MISS = 10;              // seconds added in the biathlon for each can left standing
const TURN = 7, FAR = 500;    // metres: round the flag post; how far from the range the biathlon is given up
const BREW = 7;               // seconds to brew a pot
// Kendama goals, in the order to learn them (kendama.js), as [id, name]. Each pays the first time.
export const TRICKS = KD.GOALS;
// The goals done: state.kendamaDone, made from the first kendama game's count of tricks in order for old saves.
export function kendamaDone(state) {
  if (!Array.isArray(state.kendamaDone)) state.kendamaDone = KD.OLD_TRICKS.slice(0, state.kendama ?? 0).filter(Boolean);
  state.kendama = state.kendamaDone.length;
  return state.kendamaDone;
}
// Each dominoes table has its regular (TABLES in venues.js): Dot at the café.

export function createActivities({ homeName = () => 'Your shed', ownTrail = () => {}, myGear = () => [], regear = () => null, boardUnder = () => false, horseUnder = () => false, cameDown = () => 0, thingTree = null, glowcap = null, bagIs = () => null, forage = null, heliCalls = () => false, renderer, talked = () => {}, speech, chat = () => null, sat = () => {}, dares, riderLook, scene, camera, bike, state, save, earn, toast, sound, setRider, park: parkAt, award, found = (name, note) => toast(`${name}: ${note}`, 8), parkPose = () => {}, takeCamera, photoMode, chart, take, openShed = () => {}, phone, calls = () => [], mail, boatOffer, snowAt = () => 0, fell = () => false, water = null, drawBike = () => {}, sky }) {
  // What can be in the hand (snacks.js): a beer, a smoke (a cigarette, a rollie, a joint or a bowl), a snack, a coffee to go.
  // Each has what is left of the open one (0 to 1) in its own place on the save.
  const HANDS = ['beer', 'smoke', 'snack', 'coffee'];
  const SLOT = { beer: 'can', smoke: 'cig', snack: 'bite', coffee: 'cup' };
  const going = what => state[SLOT[what]] > 0;
  // Opening one: a can cracked, a bottle's cap or a wine's cork off, a smoke lit. Off the bike the other hand comes over to do it
  // (openPose), if it is free, and the sound comes as it does (`at` seconds on); riding, or with that hand full, only the sound.
  const OPENING = { drink: { at: 0.24, secs: 0.6 }, light: { at: 0.52, lit: 0.72, secs: 0.95 } };
  const MUG_TOP = new THREE.Vector3(0, 0.045, 0);
  let opening = null;                              // { what, kind, t, sound }: one being opened now
  const openOne = (st, what, show = true) => {
    const was = st[SLOT[what]] > 0, ok = what === 'snack' ? openSnack(st) : what === 'coffee' ? openCoffee(st) : openSupply(st, what);
    if (!ok || was) return ok;
    // A sparkling wine pops its cork; a vape just clicks on.
    const smoke = what === 'smoke', vape = smoke && SMOKES[st.now.smoke]?.vape, drinks = what === 'beer' || (what === 'coffee' && COFFEES[st.now.coffee]?.cup === 'can');
    const noise = what === 'beer' && BEERS[st.now.beer]?.fizz ? sound.cork : drinks ? sound.can : smoke ? (vape ? sound.click : sound.lighter) : null;
    if (show && noise && !vape && !(smoke && holding !== 'smoke' && going(holding)) && !(drinks && second)) opening = { what, kind: smoke ? 'light' : 'drink', t: 0, sound: noise };
    else noise?.();
    return ok;
  };
  function openTick(dt) {
    if (!opening) return;
    const O = OPENING[opening.kind];
    opening.t += dt;
    if (opening.sound && opening.t >= O.at) { opening.sound(); opening.sound = null; }
    if (opening.t >= O.secs) { if (opening.kind === 'light' && !sipping && !mode?.take) breatheOut(0.6); opening = null; }   // lit with no drag asked for: the first little puff
  }
  // What a footstep on foot lands on: boards on a covered bridge or a skinny, snow, leaves under the trees, else the ground.
  const underfoot = (x, z) => {
    if (upAt !== null && world.towerFloor(x, z, upAt) !== null) return world.towerAt(x, z)?.k === 'stonetower' ? 'rock' : 'wood';
    const floor = world.onFloor(x, z);
    if (floor) return floor.stone ? 'road' : 'wood';
    for (const B of world.BRIDGES || []) {
      const ux = (B.b[0] - B.a[0]) / B.len, uz = (B.b[1] - B.a[1]) / B.len, u = (x - B.a[0]) * ux + (z - B.a[1]) * uz;
      if (u > 0 && u < B.len && Math.abs((x - B.a[0]) * uz - (z - B.a[1]) * ux) < B.w / 2) return 'wood';
    }
    if (world.onSkinny?.(x, z)) return 'wood';
    const s = world.surfaceAt(x, z);
    if (s === 'water' || s === 'ice' || s === 'mud') return s;
    if ((bike.snow || 0) > 0.3) return 'snow';
    if (s !== 'road' && s !== 'rock' && s !== 'gravel' && world.woodsAt(x, z)) return 'leaves';
    return s;
  };
  const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
  let props = null;   // while set, put() gathers props that never move here, to be baked into one mesh (partMesh.js bakeFlat)
  const put = (geo, color, x, y, z, parent = props ?? scene) => { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  let upAt = null;                                   // how high your feet are up a lookout tower (footFrame), so whatever you do up there is done up there
  // Off a harbor the bottom can be ten feet down: in water feet go no deeper than 0.6 m under it, where a swimmer is (swimming(), below).
  const bed = (x, z, y) => { if (world.surfaceAt(x, z) !== 'water') return y; const q = pieceAt(x, z); return q ? Math.max(y, q.y - 0.6) : y; };
  const ground = (x, z) => (upAt === null ? null : world.towerFloor(x, z, upAt)) ?? bed(x, z, world.height(x, z));

  const under = (x, z) => world.height(x, z, false);      // the ground under a floor (floors.js), which is what one is drawn from

  // ---- The disc golf courses: tees, signs and baskets, a mesh a course (discMesh.js). ----
  const discs = drawDiscs(COURSES, world, under);
  discs.push(...drawDamas(world));   // and the kendama spot, lit and snowed on with them (damaMesh.js)
  discs.push(...drawShots([...SHOTS.stands, SHOTS.range].filter(Boolean), world));               // and the shooting stands' scenes (shotMesh.js)
  const beach = drawBeach(world); if (beach) discs.push(beach);                                    // and the swimming beach (beachMesh.js)
  discs.push(...drawCamps(CAMPS.list));                                                            // and what stands at the camps (campMesh.js)
  for (const q of discs) scene.add(q.group);


  // ---- The biathlon range: a mat, five targets on posts, and a flag post round the trail. The shooting
  // stands in the woods (WILD_RANGES) have a mat and their own targets the same way. r.meshes: the targets. ----
  function buildTargets(r, into = scene) {
    const { mat, facing } = r, fx = Math.sin(facing), fz = Math.cos(facing), cans = [], fixed = into === scene ? new THREE.Group() : into;      // fixed: what stands in the woods for good, one mesh
    if (!r.free) put(new THREE.BoxGeometry(1.6, 0.05, 2.2), r.wild ? 0x5b4a32 : 0x3f7a4a, mat[0], under(...mat) + 0.03, mat[1], fixed).rotation.y = facing;
    // Each target on its own post, with its distance on a board at the foot: tin cans, a paint tin, steel plates.
    r.cans.forEach(([x, cy, z], i) => {
      const y = ground(x, z), top = r.post[i], kind = r.kind[i];
      if (!r.scene || r.posts) {                                 // (a drawn stand has its own things to stand them on: shotMesh.js)
        put(new THREE.BoxGeometry(0.07, top - y, 0.07), 0x6b4f33, x, (y + top) / 2, z, fixed);
        put(new THREE.BoxGeometry(0.22, 0.03, 0.22), 0x7a5a3a, x, top - 0.015, z, fixed);
      }
      const m = kind === 'plate' ? put(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), 0xf97316, x, cy, z, into)
        : kind === 'tin' ? put(new THREE.CylinderGeometry(0.08, 0.08, 0.11, 12), 0xc7ccd3, x, cy, z, into)
        : r.empties ? put(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 10), 0xc8ccd2, x, cy, z, into)   // one of your empty beer cans
        : put(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), 0xd8312b, x, cy, z, into);   // a bit fatter than a real can, to be seen
      if (kind === 'can' && r.empties) put(new THREE.CylinderGeometry(0.046, 0.046, 0.045, 10), [0x1d4ed8, 0xb91c1c, 0x15803d][i % 3], 0, 0, 0, m);   // its label band
      if (kind === 'plate') m.rotation.set(Math.PI / 2, 0, 0, 'YXZ'), m.rotation.y = facing;   // on edge, face to the mat
      m.userData.rot = m.rotation.clone();
      cans.push(m);
      if (r.scene && !r.posts) return;                            // its sign by the mat says how far they are
      // The distance, on a little board on the post, toward the mat.
      const c = document.createElement('canvas'); c.width = 128; c.height = 64;
      const g = c.getContext('2d'); g.fillStyle = '#f5f0e6'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#222'; g.font = 'bold 44px system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${US.yd(r.dist[i])} yd`, 64, 34);
      const board = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
      board.position.set(x - fx * 0.06, y + 0.45, z - fz * 0.06); board.rotation.y = facing + Math.PI;
      into.add(board);
    });
    // An earth bank behind the farthest plate stops the stones (not behind cans just set up on stakes).
    const far = r.cans[r.cans.length - 1];
    if (!r.free && !r.scene) put(new THREE.BoxGeometry(5, 2, 1.2), 0x6e5a3e, far[0] + fx * 3, ground(far[0], far[2]) + 0.7, far[2] + fz * 3, fixed).rotation.y = facing;
    if (fixed !== into) scene.add(bakeFlat(fixed));
    r.meshes = cans;
  }
  for (const r of WILD_RANGES) buildTargets(r);
  if (RANGE) {
    buildTargets(RANGE);
    const { turn } = RANGE, ty = ground(...turn);
    put(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), 0xdddddd, turn[0], ty + 1.6, turn[1]);
    put(new THREE.BoxGeometry(0.03, 0.5, 0.8), 0xdc2626, turn[0], ty + 2.9, turn[1] + 0.4);
  }
  // ---- Kendama by the lake: a bench at the water's edge. ----
  if (KENDAMA) {
    const { x, z, facing } = DAMA.old ?? KENDAMA, y = ground(x, z), cx = Math.cos(facing), cz = -Math.sin(facing);
    put(new THREE.BoxGeometry(1.6, 0.06, 0.4), 0x8a6a45, x - Math.sin(facing) * 0.6, y + 0.45, z - Math.cos(facing) * 0.6).rotation.y = facing;
    for (const k of [-0.65, 0.65]) put(new THREE.BoxGeometry(0.08, 0.45, 0.36), 0x6b4f33, x - Math.sin(facing) * 0.6 + cx * k, y + 0.22, z - Math.cos(facing) * 0.6 + cz * k).rotation.y = facing;
  }
  // ---- Dominoes outside the café (and on any porches the map has): a round table, a chair each end, and
  // the table's regular in the far one. Dot at the café wears a rust cardigan and a grey bun. ----
  const fwd = t => [Math.sin(t.facing), Math.cos(t.facing)];
  TABLES.forEach((table, n) => {
    const { x, z, facing } = table, y = ground(x, z), [fwdX, fwdZ] = fwd(table);
    const coat = [0xa0522d, 0x2f5d8a, 0x3f6b4f, 0x7a4b8a, 0x8a6a2f][n % 5], hair = [0xb8b8b8, 0x6b4a2e, 0xd8d0c0, 0x2b2b2b, 0x9a6a3a][n % 5];
    props = new THREE.Group();                    // table, chairs, tiles and the regular never move: one mesh a table (they were 37)
    put(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 16), 0xf2efe6, x, y + 0.74, z);
    put(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 6), 0x3b3b3b, x, y + 0.36, z);
    put(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 10), 0x3b3b3b, x, y + 0.015, z);
    for (const s of [-1, 1]) {                    // the chairs, backs away from the table
      const cx = x + fwdX * s * 0.8, cz = z + fwdZ * s * 0.8;
      put(new THREE.BoxGeometry(0.42, 0.04, 0.42), 0x2e5e8c, cx, y + 0.45, cz).rotation.y = facing;
      put(new THREE.BoxGeometry(0.42, 0.45, 0.04), 0x2e5e8c, cx + fwdX * s * 0.2, y + 0.7, cz + fwdZ * s * 0.2).rotation.y = facing;
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(new THREE.BoxGeometry(0.03, 0.45, 0.03), 0x3b3b3b, cx + fwdX * a * 0.18 + fwdZ * b * 0.18, y + 0.22, cz + fwdZ * a * 0.18 - fwdX * b * 0.18);
    }
    // The regular: sat in the far chair, facing you, in a cardigan.
    const dot = new THREE.Group();
    put(new THREE.CylinderGeometry(0.17, 0.19, 0.55, 8), coat, 0, 0.75, 0, dot);
    put(new THREE.SphereGeometry(0.115, 10, 8), 0xe0b48f, 0, 1.15, 0, dot);
    put(new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hair, 0, 1.18, -0.01, dot);
    put(new THREE.SphereGeometry(0.06, 8, 6), hair, 0, 1.22, -0.11, dot);
    for (const k of [-1, 1]) put(new THREE.SphereGeometry(0.014, 6, 4), 0x1c1c1c, k * 0.04, 1.16, 0.105, dot);   // eyes, so you can tell she faces you
    for (const k of [-1, 1]) {
      put(new THREE.BoxGeometry(0.11, 0.1, 0.4), 0x3b4252, k * 0.09, 0.5, 0.2, dot);           // thighs, forward
      put(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 6), 0x3b4252, k * 0.09, 0.25, 0.38, dot); // shins
      put(new THREE.CylinderGeometry(0.045, 0.04, 0.38, 6).rotateX(-1.1), coat, k * 0.2, 0.86, 0.13, dot);   // forearms to the table
    }
    dot.position.set(x + fwdX * 0.85, y, z + fwdZ * 0.85);
    dot.rotation.y = facing + Math.PI;
    props.add(dot);
    // A few tiles left face down on the table, and a short line of them.
    for (let k = 0; k < 6; k++) put(new THREE.BoxGeometry(0.05, 0.012, 0.1), 0xf4efe2, x - fwdX * 0.05 + fwdZ * (k - 2.5) * 0.06, y + 0.766, z - fwdZ * 0.05 - fwdX * (k - 2.5) * 0.06).rotation.y = facing;
    scene.add(bakeFlat(props)); props = null;
  });
  // ---- Mini golf: this map's courses (golfMesh.js draws them), and the one being played or last walked up to. The map's own is
  // built now; Four Winds' others when they come into sight. ----
  let site = GOLF_SITES[0] ?? null;
  const golfAt = (i, u, v, lift = 0) => { const [x, z] = site.toWorld(i, u, v); return new THREE.Vector3(x, site.holes[i].y + heightAt(site.course.holes[i], u, v) + lift, z); };
  const ballUp = (i, h, ball) => site.holes[i].y + BALL_R + (ball.state === 'cup' || ball.state === 'holed' ? heightAt(h, ...h.cup) + ball.up : ballY(h, ball));   // how high its middle is; down in the cup, ball.up is under the felt
  const golfLooks = createGolfLooks(scene, GOLF_SITES, ground);
  if (site) golfLooks.now(site);
  const mates = createMates({ scene, sites: GOLF_SITES, ground, sound, say: (name, words) => toast(`${name}: “${words}”`, 3.2) });
  let golfClock = 0;                                       // the courses' clock, which the ball's maths uses too
  // Your best at a course: { holes: { hole: strokes }, best }. Each course has its own; the Fells' first nine keep what they had.
  const golfRec = (c = site.course) => (state.golf ??= {})[c.id] ??= c.id === 'fells' ? { holes: { ...state.golfHoles }, best: state.golfBest ?? null } : { holes: {}, best: null };
  // The range being shot (the biathlon's, or a stand in the woods) and its targets.
  let R = RANGE, cans = RANGE?.meshes ?? [];
  const freeCans = new THREE.Group();            // cans set up anywhere off the bike (setUpCans), taken down after
  const setCans = up => cans.forEach((c, i) => { const [x, y, z] = R.cans[i]; c.position.set(x, y, z); c.rotation.copy(c.userData.rot); c.userData.down = !up; c.userData.fall = 0; c.userData.v = null; c.userData.rest = false; });

  // A beam of light over the basket being played, so it can be found from the tee.
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 40, 6), new THREE.MeshBasicMaterial({ color: 0xf2c531, transparent: true, opacity: 0.45, fog: false }));
  beam.visible = false;
  scene.add(beam);

  // ---- You, on foot: dressed as on the bike, in your own clothes and looks (riderMesh.js, rebuilt when they change), the
  // legs and arms set every frame by poseMe. The left arm (+x) throws: `arm` is its shoulder, a group the games swing, with
  // the disc and the tools in it. The right hand holds a can, a cigarette or a mug, and brings it up to the mouth. ----
  const me = new THREE.Group(), arm = new THREE.Group();
  arm.position.set(0.19, 1.4, 0);
  // Swimming and off the rope (below) the whole figure turns over, whatever it holds with it: meDo.tip rad forward about
  // meDo.tipAt metres up from the feet.
  const tipM = new THREE.Matrix4();
  me.updateMatrix = () => {
    THREE.Object3D.prototype.updateMatrix.call(me);
    if (meDo.tip) me.matrix.multiply(tipM.makeRotationX(meDo.tip).setPosition(0, meDo.tipAt * (1 - Math.cos(meDo.tip)), -meDo.tipAt * Math.sin(meDo.tip)));
  };
  const held = put(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), 0xf2c531, 0, -0.62, 0.05, arm);   // a disc (in its colour), or the slingshot's pouch
  me.add(arm);
  const grip = makeDisc('aviar'); me.add(grip);   // disc golf's disc, in the throwing hand (throwAt)
  grip.visible = false; forFriends(grip);
  let dressed = null;                               // { group, body, limbs, hide, mouth, k, key }
  function dressMe() {
    const pedal = resolve(state.build).pedals, key = JSON.stringify([state.kit, state.look, pedal?.name]);
    if (dressed?.key === key) return dressed;
    if (dressed) { me.remove(dressed.group); dressed.group.traverse(o => o.geometry?.dispose()); }
    const k = riderScale(state.look?.height), group = new THREE.Group();
    const r = dressRider(group, { hip: [0, HIP * k, 0], shoulder: [0.19 * k, (HIP + 0.48) * k, 0] }, { kit: state.kit, look: state.look, fingers: true }, pedal, k);
    for (const l of r.limbs) l.grip.visible = false;       // the fingers on the levers are the bike's
    r.body.matrixAutoUpdate = false;
    // The worn headlamp (main.js) goes on the head itself, so it follows it when you sit, crouch or look down.
    me.userData.head = r.face; me.userData.lampAt = r.lampAt.clone().sub(r.face.position);
    me.add(group);
    return (dressed = { ...r, group, k, key });
  }
  const HIP = 0.94, UPPER = 0.31, FORE = 0.34;
  // What the figure is doing, set by each frame's mode: the stride (step, moving 0 to 1), sat down, and the right hand
  // (what it holds, lift 0 at rest to 1 at the mouth). The games swing `arm` themselves.
  let meDo = { step: 0, moving: 0, sit: false, what: null, lift: 0 };
  const lifted = { t: null, k: 0, seat: null, stand: null };   // sitting down on a chairlift and getting up (liftSeat)
  const meIdle = () => { meDo = { step: 0, moving: 0, sit: false, what: null, lift: 0, full: null }; };
  // A putter for mini golf, held in both hands over the ball (golfmate.js), and whoever you play with.
  const putter = putterMesh(0x2f5a3a);
  putter.visible = false;
  me.add(forFriends(putter));
  const golfBall = put(new THREE.SphereGeometry(BALL_R, 12, 8), 0xffffff, 0, 0, 0);
  golfBall.visible = false; forFriends(golfBall);
  // The kendama (kenMesh.js).
  const kd = new THREE.Group(), { ken: kenG, tama: tamaG, string: stringLine, rope } = kenModel(undefined, true), kdModel = { ken: kenG, tama: tamaG };
  // A ring round the cup or spike being aimed at: faint while it is picked, bright green once the tama can be met.
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.034, 0.042, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthTest: false, side: THREE.DoubleSide }));
  ring.renderOrder = 5;
  // Wood dust thrown up by a catch.
  const dust = [...Array(10)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.006, 5, 4), new THREE.MeshBasicMaterial({ color: 0xe9dcc0, transparent: true })); m.visible = false; m.userData.v = new THREE.Vector3(); return m; });
  // Your right hand and arm (ownarm.js), in your own sleeve, seen from your own eyes while you play.
  let fist = null, forearm = null, sleeved = '';
  const dressArm = () => { const w = worn(state); if (w.key === sleeved) return; sleeved = w.key; if (fist) { fist.removeFromParent(); fist.traverse(o => o.geometry?.dispose()); forearm.dispose(); } fist = makeOwnHand(1, ...w.hand); kd.add(fist); forearm = makeArmParts(kd, { ...w.arm, shadow: true }); };
  kd.add(kenG, tamaG, stringLine, ring, ...dust);
  const kenMagic = createKendamaMagic(kd, camera); onHold(() => kenMagic.clear());        // a tail of light, moons, moon gravity
  kd.visible = false;
  scene.add(kd);
  forFriends(kenG); forFriends(tamaG); forFriends(stringLine, { line: () => rope.map(q => q.p) });
  me.visible = false;
  scene.add(me);

  // A disc or a stone in the air.
  // A disc: a rounded rim and a dark stamp off the middle, so the spin shows in flight. Its colour is the disc's (gear.js).
  function discLook(color, parent = scene) {
    const g = new THREE.Group(), spin = new THREE.Group();
    put(new THREE.CylinderGeometry(0.105, 0.11, 0.025, 16), color, 0, 0, 0, spin);
    put(new THREE.BoxGeometry(0.1, 0.004, 0.03), 0x1e1e1e, 0.035, 0.013, 0, spin).castShadow = false;
    g.add(spin); g.userData.spin = spin; parent.add(g);
    return g;
  }
  // The one you had dyed (gear.js): its inks turned round its top, over the plastic. n: its number, or nothing for a plain one.
  const dyed = (g, n) => {
    const spin = g.userData.spin; let m = g.userData.dye; if (!n) { if (m) m.visible = false; return; }
    if (!m) { m = g.userData.dye = new THREE.Mesh(new THREE.CircleGeometry(0.101, 40, 0).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ vertexColors: true })); m.position.y = 0.0135; spin.add(m); }
    m.visible = true; if (m.userData.n === n) return; m.userData.n = n;
    const { inks, turn, arms } = inksOf(n), geo = new THREE.RingGeometry(0.0005, 0.101, 44, 9).rotateX(-Math.PI / 2), P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color(), d = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getZ(i)) / 0.101, u = ((Math.atan2(P.getZ(i), P.getX(i)) / (2 * Math.PI) * arms + r * turn * 0.4 + 0.12 * Math.sin(r * 19 + n)) % 1 + 1) % 1 * inks.length, k = Math.floor(u) % inks.length; c.setHex(inks[k]).lerp(d.setHex(inks[(k + 1) % inks.length]), Math.max(0, (u % 1) * 2.4 - 1.4)); c.toArray(col, i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.geometry.dispose(); m.geometry = geo;
  };
  // The year's stamp on top (giveStamp): a ring and a sun, in the year's color.
  const stamped = (g, y) => {
    let m = g.userData.stamp; if (y == null) { if (m) m.visible = false; return; }
    if (!m) { const S = new THREE.Shape(); for (let i = 0; i < 24; i++) { const t = i / 24 * 6.2832, r = i % 2 ? 0.02 : 0.038; S[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); }
      m = g.userData.stamp = new THREE.Group(); const c = new THREE.MeshLambertMaterial({ color: 0xffffff }); m.add(new THREE.Mesh(new THREE.ShapeGeometry(S).rotateX(-Math.PI / 2), c), new THREE.Mesh(new THREE.RingGeometry(0.05, 0.057, 32).rotateX(-Math.PI / 2), c)); m.position.y = 0.0146; g.userData.spin.add(m); }
    m.visible = true; m.children[0].material.color.setHex(STAMPS[y % STAMPS.length]);
  };
  // Its colour; one in glow plastic lights itself as it gets dark.
  const tint = (g, color, glow = false) => { const m = g.userData.spin.children[0].material; m.color.setHex(color); m.emissive?.setHex(glow ? 0x9dff8a : 0).multiplyScalar(glow ? nightNow() : 1); };
  // A throw of your own counts on a soft disc (gear.js threw).
  const beatIn = () => { const g = threw(state); if (g) setTimeout(() => toast(`Your ${g.name.split(',')[0]} is beating in: ${g.flight}. ${flies(g, 1)}`, 5), 4500); };
  const discMesh = discLook(0xf2c531);
  const shotStuffs = {}, shotStuff = g => g.hue == null ? stoneMesh.material : shotStuffs[g.look] ??= new (g.bright ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ color: g.hue });   // what flies out of a toy is its own colour
  const stoneMesh = put(new THREE.IcosahedronGeometry(0.03, 0), 0x777777, 0, 0, 0);
  discMesh.visible = stoneMesh.visible = false; forFriends(discMesh, { game: false }); forFriends(stoneMesh);
  // Your discs and slingshots (gear.js): what you own and what is in your hand.
  state.gear ??= freshGear();
  const gear = state.gear, disc = () => DISCS[gear.disc] ?? DISCS.aviar;
  // The slingshot or BB gun in hand: the one picked with △ or 2 at the range, else the best slingshot you own.
  const owned = () => { const has = given(state, 'slings'); return Object.keys(SLINGS).filter(k => has.includes(k)); }, myDiscs = () => given(state, 'discs');
  let fg = null, club = null;        // a game with the friends on your ride (friendGame, at the end), and the line to them (party.js)
  const slingId = () => fg?.S.game === 'cans' && SLINGS[fg.S.sling] ? fg.S.sling : gear.slings.includes(gear.sling) ? gear.sling : owned().filter(k => SLINGS[k].type === 'sling').pop() ?? 'fork';
  const sling = () => SLINGS[slingId()];
  // Lost discs lying in the rough by the course, each a different colour from the stock yellow.
  const lostMesh = LOST.map((l, i) => {
    const m = discLook(DISCS[LOST_DISCS[i]]?.color ?? 0xe0399a); m.position.set(l.x, ground(l.x, l.z) + 0.03, l.z);
    m.rotation.set(0.25, 0, 0.2);
    m.visible = !gear.lost.includes(i);
    return m;
  });
  // The camp stove and what goes on it (brewing.js: the pot, a moka pot, a kettle and what it pours into). Its steam is smoke.js's.
  const stove = new THREE.Group(), brewKit = makeBrewKit(stove);
  const hotAt = new THREE.Vector3();
  let hotMug = 0;                                  // seconds yet that a mug off the stove steams in your hand
  stove.visible = false;
  scene.add(forFriends(stove));
  // A fish on a green stick, held out over a fire of your own (startCook with a fire).
  const spit = new THREE.Group();
  put(new THREE.CylinderGeometry(0.008, 0.01, 1.1, 5), 0x6b8a3a, 0, 0, -0.35, spit).rotation.x = Math.PI / 2 - 0.25;
  const spitFish = put(new THREE.SphereGeometry(1, 8, 5), 0xb8c4cc, 0, 0.06, 0.12, spit); spitFish.scale.set(0.035, 0.05, 0.16);
  spit.visible = false; scene.add(forFriends(spit));
  // Trail tools, in the hand: a folding saw (blade along the forearm's line), a McLeod (a long handle, a flat head).
  const saw = new THREE.Group(), mcleod = new THREE.Group(), hammer = new THREE.Group();   // and a hammer, for a broken bridge
  put(new THREE.CylinderGeometry(0.015, 0.018, 0.34, 6), 0x2f4f8a, 0, -0.62, 0.12, hammer).rotation.x = Math.PI / 2;
  put(new THREE.BoxGeometry(0.032, 0.14, 0.032), 0xb9bec5, 0, -0.64, 0.3, hammer);
  put(new THREE.BoxGeometry(0.035, 0.13, 0.04), 0x2b2b2b, 0, -0.64, 0, saw);
  put(new THREE.BoxGeometry(0.004, 0.32, 0.045), 0xc8ccd2, 0, -0.86, 0.01, saw);
  put(new THREE.CylinderGeometry(0.018, 0.018, 1.3, 6), 0x9a7a52, 0, -0.62, 0.35, mcleod).rotation.x = Math.PI / 2;
  put(new THREE.BoxGeometry(0.28, 0.2, 0.012), 0x5b6066, 0, -0.62, 1.0, mcleod);
  // The axe (Gränsfors Bruk's Small Forest Axe): a hickory handle out of the fist, a dark head with a bright bit.
  const axe = new THREE.Group();
  put(new THREE.CylinderGeometry(0.016, 0.019, 0.5, 6), 0x9a6b3a, 0, -0.62, 0.2, axe).rotation.x = Math.PI / 2;
  put(new THREE.BoxGeometry(0.03, 0.06, 0.13), 0x2b2b2b, 0, -0.62, 0.42, axe);
  put(new THREE.BoxGeometry(0.031, 0.075, 0.025), 0xc8ccd2, 0, -0.66, 0.42, axe);
  // Loppers: two long handles and a short curved bite. The spade: a long shaft, a T to hold, a narrow blade.
  const loppers = new THREE.Group(), spade = new THREE.Group();
  for (const x of [-0.035, 0.035]) { put(new THREE.CylinderGeometry(0.012, 0.015, 0.5, 6), 0xb3312f, x, -0.62, 0.2, loppers).rotation.set(Math.PI / 2, 0, x * 2.2); put(new THREE.BoxGeometry(0.014, 0.03, 0.12), 0xb9bec5, x * 0.4, -0.62, 0.5, loppers).rotation.y = x * 6; }
  put(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 6), 0x9a7a52, 0, -0.62, 0.2, spade).rotation.x = Math.PI / 2; put(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 6), 0x9a7a52, 0, -0.62, -0.28, spade).rotation.z = Math.PI / 2; put(new THREE.BoxGeometry(0.19, 0.02, 0.3), 0x5b6066, 0, -0.62, 0.8, spade);
  // The wrench, for a stuck drawbridge: a long bright handle and its jaws.
  const wrench = new THREE.Group();
  put(new THREE.BoxGeometry(0.022, 0.045, 0.42), 0xb9bec5, 0, -0.62, 0.16, wrench);
  put(new THREE.BoxGeometry(0.03, 0.12, 0.09), 0xb9bec5, 0, -0.62, 0.4, wrench);
  put(new THREE.BoxGeometry(0.028, 0.03, 0.08), 0x9aa0a6, 0, -0.565, 0.47, wrench);
  put(new THREE.BoxGeometry(0.028, 0.03, 0.08), 0x9aa0a6, 0, -0.665, 0.47, wrench);
  saw.visible = mcleod.visible = hammer.visible = wrench.visible = axe.visible = loppers.visible = spade.visible = false;
  arm.add(...[saw, mcleod, hammer, axe, wrench, loppers, spade].map(o => forFriends(o)));
  // Wood chips flying off the trunk at each blow of the axe.
  const chips = [...Array(6)].map(() => { const c = put(new THREE.BoxGeometry(0.05, 0.015, 0.03), 0xe8d5a8, 0, 0, 0); c.visible = false; c.castShadow = false; return c; });
  // What each hand holds to drink, smoke or eat (handheld.js, for everyone), a lighter for the other hand, and the smoke.
  const heldR = makeHeld(me), heldL = makeHeld(me), lighter = makeLighter(me), smoke = createSmoke(scene);
  forFriends(heldR.mesh); forFriends(heldL.mesh);
  // Rolling one (rollFrame; Finn, 2026-12-20: "rolling a spliff has to be a better animation"): a paper folded along its
  // middle, what goes in it in crumbs, the tip, the grinder, a cigarette split open, the rolled one and the pipe for a bowl,
  // all in front of the chest between the hands, posed by rollPose. Sizes are real: a paper 7 cm long, stretched for the longer ones (rollLong).
  const rollG = new THREE.Group(); rollG.visible = false; me.add(forFriends(rollG));
  // Your phone, its screen lit: on a call (bod.call), or out to look at (cellUI). Its back is -z, its top y.
  const cell = new THREE.Group(); cell.visible = false; me.add(forFriends(cell));
  const cellGlass = new THREE.MeshBasicMaterial({ color: 0xdfe8f2 });
  for (const [w, h, d, c, z] of [[0.07, 0.145, 0.009, 0x17191d, 0], [0.063, 0.134, 0.002, null, 0.0046]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), c == null ? cellGlass : new THREE.MeshLambertMaterial({ color: c })); m.position.set(0, 0.012, z); cell.add(m);
  }
  // Drawn half as big again as life, as the hands are: at real size the fists hid the paper.
  const ROLL_SIZE = 1.5; rollG.scale.setScalar(ROLL_SIZE);
  let rollLong = 1;                                // how much longer than a 7 cm paper the one being rolled is
  const tilt = (x, y, z) => new THREE.Vector3(x * rollLong, y, z).multiplyScalar(ROLL_SIZE).applyEuler(rollG.rotation);   // an offset in the tipped-up frame of the things
  const paperM = new THREE.MeshLambertMaterial({ color: 0xf3efe4, side: THREE.DoubleSide });
  const halves = [1, -1].map(s => {
    const h = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.0006, 0.019), paperM);
    m.position.z = s * 0.0095; h.add(m); rollG.add(h); return h;
  });
  const weedM = new THREE.MeshLambertMaterial({ color: 0x5a7d2a }), bacM = new THREE.MeshLambertMaterial({ color: 0x7a4a22 });
  const crumbs = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.006, 0.008), weedM); m.position.set(-0.03 + i * 0.0075, 0.003, 0); rollG.add(m); return m; });
  const falling = [...Array(4)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.003, 0.003), weedM); rollG.add(m); return m; });
  const rolled = {
    rollie: new THREE.CylinderGeometry(0.004, 0.004, 0.07, 10).rotateZ(Math.PI / 2),
    joint: new THREE.CylinderGeometry(0.0042, 0.0062, 0.072, 10).rotateZ(Math.PI / 2),
    spliff: new THREE.CylinderGeometry(0.0044, 0.0058, 0.072, 10).rotateZ(Math.PI / 2),
  };
  const tube = new THREE.Mesh(rolled.rollie, paperM); rollG.add(tube);
  const twist = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.012, 8).rotateZ(-Math.PI / 2), paperM); twist.position.x = 0.041; rollG.add(twist);
  const rollTip = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.013, 8).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xe6d9bd })); rollG.add(rollTip);
  const grinder = new THREE.Group();
  const grindLid = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 14), new THREE.MeshLambertMaterial({ color: 0x6b7280 }));
  grindLid.position.y = 0.009; grinder.add(grindLid, new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 14).translate(0, -0.009, 0), new THREE.MeshLambertMaterial({ color: 0x9ca3af })));
  for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.017, 0.006), grindLid.material); g.position.set(Math.sin(i * 1.57) * 0.028, 0, Math.cos(i * 1.57) * 0.028); grindLid.add(g); }   // the grip ridges
  rollG.add(grinder);
  const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.012), weedM); rollG.add(bud);
  const splitCig = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8).rotateZ(Math.PI / 2), paperM); rollG.add(splitCig);
  const bowlPipe = dressProp(propMesh(), 'smoke', 'bowl'); rollG.add(bowlPipe);
  let pipeAs = 'bowl';                             // whichever pipe is being packed
  // The steps of each, in shares of the time it takes (snacks.js rollTime), and what the panel says for each.
  const ROLL_SAY = { grind: 'Grinding it up', pick: 'Picking the bud apart', split: 'Splitting a cigarette open', paper: 'A paper out', fill: 'Filling the paper', tip: 'The tip in',
    roll: 'Rolling it up', lick: 'Licking the edge', twist: 'Twisting the end', pack: 'Packing the bowl', tamp: 'Pressing it down' };
  function rollSteps(what, size) {
    const p = pantry(state), weed = what !== 'rollie', steps = [];
    if (SMOKES[what]?.tobacco) return [['pack', 0.6], ['tamp', 0.4]];
    if (what === 'bowl') return [['grind', p.grinder ? 0.3 : 0], ['pick', p.grinder ? 0 : 0.3], ['pack', 0.45], ['tamp', 0.25]].filter(([, w]) => w);
    if (weed) steps.push(p.grinder ? ['grind', 0.18] : ['pick', 0.3]);
    if (what === 'spliff' && spliffTobacco(state, PAPERS[size]?.tobacco) !== 'pouch') steps.push(['split', 0.12]);
    steps.push(['paper', 0.08], ['fill', 0.22]);
    if (p.tips > 0) steps.push(['tip', 0.08]);
    steps.push(['roll', 0.24], ['lick', 0.1], ['twist', 0.08]);
    const all = steps.reduce((a, [, w]) => a + w, 0);
    return steps.map(([n, w]) => [n, w / all]);
  }
  // Where the step is: its name and how far through it (0-1).
  function rollStep(steps, k) {
    let at = 0;
    for (const [n, w] of steps) { if (k < at + w || n === steps[steps.length - 1][0]) return [n, Math.min(1, (k - at) / w)]; at += w; }
    return ['twist', 1];
  }
  // Pose the things and say where the hands go (in `me`'s frame), from o.roll = { what, steps, k, t }.
  function rollPose(o, k, on, mouth) {
    const r = o.roll, [step, f] = rollStep(r.steps, r.k), t = r.t, what = r.what;
    rollLong = step === 'grind' || step === 'pick' || step === 'split' ? 1 : r.long ?? 1;
    rollG.scale.x = ROLL_SIZE * rollLong;
    const C = on(0, 1.2 * k, 0.32 * k), ease = x => x * x * (3 - 2 * x);
    for (const m of rollG.children) m.visible = false;
    rollG.visible = true;
    rollG.position.copy(C); rollG.rotation.set(0.35, 0, 0);          // tipped up toward the face
    let L = C.clone().add(tilt(0.045, -0.01, 0)), R = C.clone().add(tilt(-0.045, -0.01, 0));
    const weedy = what !== 'rollie', spliff = what === 'spliff';
    for (const [i, c] of crumbs.entries()) c.material = spliff ? (i % 2 ? bacM : weedM) : weedy ? weedM : bacM;
    for (const [i, c] of falling.entries()) c.material = spliff ? (i % 2 ? bacM : weedM) : weedy ? weedM : bacM;
    const showPaper = fold => { for (const [i, h] of halves.entries()) { h.visible = true; h.rotation.x = -(i ? -1 : 1) * fold; } };
    const showFill = (n, bulk = 1) => crumbs.forEach((c, i) => { c.visible = i < n; c.scale.set(1, bulk, bulk); });
    const sprinkle = (fromR) => falling.forEach((c, i) => {
      const ph = (t * 1.8 + i / falling.length) % 1;
      c.visible = true; c.position.set(fromR.x + (i - 1.5) * 0.004, 0.05 * (1 - ph), 0.004 * Math.sin(i * 2));
    });
    if (SMOKES[what]?.pipe) {
      if (pipeAs !== what) dressProp(bowlPipe, 'smoke', pipeAs = what);
      bowlPipe.visible = true; bowlPipe.position.set(0.03, 0, -0.02); bowlPipe.rotation.set(0, -Math.PI / 2 - 0.3, 0);
      L = C.clone().add(tilt(0.04, -0.015, -0.015));
      if (step === 'grind' || step === 'pick') return rollPrep(step, f, t, C, L, R);
      const bowlAt = V(0.03 + 0.07 * Math.sin(-Math.PI / 2 - 0.3), 0, -0.02 + 0.07 * Math.cos(-Math.PI / 2 - 0.3));
      if (step === 'pack') { R = C.clone().add(tilt(bowlAt.x, 0.05 + 0.012 * Math.sin(t * 11), bowlAt.z + 0.02)); falling.forEach((c, i) => { const ph = (t * 1.8 + i / 4) % 1; c.visible = true; c.position.set(bowlAt.x + (i - 1.5) * 0.003, 0.045 * (1 - ph), bowlAt.z); }); }
      else R = C.clone().add(tilt(bowlAt.x, 0.03 - 0.012 * Math.abs(Math.sin(t * 7)), bowlAt.z + 0.01));   // the thumb presses it down
      return [L, R];
    }
    if (step === 'grind' || step === 'pick') return rollPrep(step, f, t, C, L, R);
    if (step === 'split') {                   // a cigarette pulled out of the pack, the paper torn down its length and the tobacco shaken out
      splitCig.visible = true; splitCig.position.set(0, 0.016, 0); splitCig.rotation.set(0, 0, 0.15 * Math.sin(t * 10) * f);
      splitCig.scale.set(1, 1 - 0.7 * f, 1 - 0.7 * f);
      L = C.clone().add(tilt(0.045, 0, 0)); R = C.clone().add(tilt(-0.045 - 0.02 * f, 0.006 * Math.sin(t * 12), 0));
      if (f > 0.4) sprinkle(V(0, 0, 0));
      return [L, R];
    }
    if (step === 'paper') {                   // a leaf out of the booklet, opened, a crease down its middle
      showPaper(0.5 * ease(f));
      rollG.position.y += 0.03 * (1 - f);
      L = C.clone().add(tilt(0.035, -0.008, 0)); R = C.clone().add(tilt(-0.06 + 0.025 * f, 0.02 * (1 - f), 0));
      return [L, R];
    }
    if (step === 'fill') {                    // a pinch at a time, crumbled in along the crease
      showPaper(0.55); showFill(Math.ceil(crumbs.length * f), 0.6 + 0.4 * f);
      const along = -0.03 + 0.06 * ((f * 3) % 1);
      sprinkle(V(along, 0, 0));
      L = C.clone().add(tilt(0.035, -0.012, 0)); R = C.clone().add(tilt(along, 0.06 + 0.01 * Math.sin(t * 13), 0.01));
      return [L, R];
    }
    showFill(crumbs.length);
    if (step === 'tip') {                     // the tip rolled tight and pushed in at one end
      showPaper(0.6);
      rollTip.visible = true; rollTip.position.set(-0.03 - 0.03 * (1 - f), 0.004 + 0.01 * (1 - f), 0);
      L = C.clone().add(tilt(0.035, -0.012, 0)); R = C.clone().add(tilt(-0.04 - 0.03 * (1 - f), 0.005, 0.005));
      return [L, R];
    }
    rollTip.visible = !!r.tip; rollTip.position.set(-0.0295, 0, 0);
    tube.geometry = rolled[what] ?? rolled.rollie;
    if (step === 'roll') {                    // both thumbs rolling it back and forth, the paper closing round it
      const g = ease(Math.min(1, f * 1.4));
      showPaper(0.6 + 1.0 * g); for (const h of halves) h.scale.set(1, 1, 1 - 0.75 * g);
      tube.visible = g > 0.5; tube.scale.setScalar(0.6 + 0.4 * g);
      crumbs.forEach(c => { c.visible = g < 0.6; });
      const roll = 0.006 * Math.sin(t * 12), lift = 0.004 * Math.cos(t * 12);
      L = C.clone().add(tilt(0.04, -0.01 + lift, roll)); R = C.clone().add(tilt(-0.04, -0.01 + lift, roll));
      rollG.position.z += roll * 0.5;
      return [L, R];
    }
    for (const h of halves) { h.visible = false; h.scale.set(1, 1, 1); }
    tube.visible = true; tube.scale.setScalar(1);
    if (step === 'lick') {                    // up to the lips and drawn along them
      const up = Math.sin(Math.PI * f) * (fp() ? 0.6 : 1), to = mouth.clone().add(V(0, -0.025, 0.06));   // in first person only up into the view: at the lips the arms fill it
      const at = C.clone().lerp(to, up).add(V(0.03 * Math.cos(Math.PI * f), 0, 0));
      rollG.position.copy(at); rollG.rotation.set(0.35 * (1 - up), 0, 0);
      L = at.clone().add(tilt(0.04, -0.008, 0)); R = at.clone().add(tilt(-0.04, -0.008, 0));
      return [L, R];
    }
    // twist: the far end screwed shut, then a tap on the palm to pack it
    twist.visible = what !== 'rollie' || f > 0.5; twist.rotation.x = t * 20 * (1 - f);
    L = C.clone().add(tilt(0.0, -0.012, 0)); R = C.clone().add(tilt(0.05, 0.004 * Math.sin(t * 16), 0.004 * Math.cos(t * 16)));
    if (f > 0.7) rollG.position.y += 0.01 * Math.abs(Math.sin((f - 0.7) * 30));
    return [L, R];
  }
  // Grinding (the lid turned back and forth over the bottom half) or picking a bud apart by hand.
  function rollPrep(step, f, t, C, L, R) {
    if (step === 'grind') {
      grinder.visible = true; grinder.position.set(0, 0.01, 0); grinder.rotation.set(-0.35, 0, 0);
      grindLid.rotation.y = 0.8 * Math.sin(t * 7);
      return [C.clone().add(tilt(0.022, -0.01, 0)), C.clone().add(tilt(-0.022 * Math.cos(0.8 * Math.sin(t * 7)), 0.02, 0.022 * Math.sin(0.8 * Math.sin(t * 7))))];
    }
    bud.visible = true; bud.position.set(0.01, 0.03, 0); bud.scale.setScalar(1 - 0.6 * f); bud.rotation.y = t * 2;
    falling.forEach((c, i) => { const ph = (t * 1.5 + i / 4) % 1; c.visible = true; c.position.set(-0.01 + (i - 1.5) * 0.004, 0.01 - 0.06 * ph, 0); });
    return [C.clone().add(tilt(0.04, 0.005, 0)), C.clone().add(tilt(-0.03, 0.035 + 0.006 * Math.sin(t * 15), 0.006 * Math.cos(t * 15)))];
  }
  // The figure posed for this frame (meDo): hips and legs, the throwing arm wherever `arm` swings it, the right hand
  // with what it holds. Where its smoke comes from goes in meSmoke (world space) for the wisps.
  let meSmoke = null, ownView = false;               // ownView: posed for your own eyes, the hands up in the view
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const meMouth = V(0, 0, 0), meFace = V(0, 0, 1), ease = [0, 0];   // your mouth and the way your face points, in the world; how far each hand has come from idle (right, left)
  let posedAt = 0;
  // What the body carries from one frame to the next, whatever the game (bodywork.js): t, the clock of standing about; sit, how far
  // down (0 to 1), and the seat's height; head, how far it is turned; slide, a body still on its way to where it has been put;
  // stoop, down to the ground for something; kneel, on one knee lighting a fire; lie, how far down on your back (0 to 1); sink, how much lower your own eyes and the hands in front of them are for either. pet: down with a cat (petNow), and ahead, how far your eyes lean over it.
  const bod = { t: 0, sit: 0, seatY: 0.46, sink: 0, head: 0, slide: null, stoop: null, kneel: null, pet: null, ahead: 0, lie: 0, bite: 0, chew: 9, fling: 9, call: 9 };
  // Drawn still coming from where it was (a walk of a step or two to a bench, up off a seat): call it before me is moved.
  const fromHere = (stroll = false) => { if (me.visible && dressed && (!fp() || mode?.kind === 'camp')) { const p = me.position.clone(), yaw = me.rotation.y; bod.slide = { p, yaw, t: 0, T: 0, stroll }; } };
  // Down for something by your feet: fn happens as the hand gets there.
  function reachDown(fn = null) {
    if (bod.stoop?.fn) { const f = bod.stoop.fn; bod.stoop.fn = null; f(); }
    if (mode?.kind !== 'foot' || mode.seat) { fn?.(); return; }
    bod.stoop = { t: 0, fn };
  }
  function stoopTick(dt) {
    const K = bod.kneel, was = K?.t;
    if (K) {                                      // lighting a fire: up again at once if you walk off, and a step back from it once it is going
      K.t += dt;
      if (K.t < KNEEL.up && K.t > KNEEL.down && (meDo.moving > 0.3 || meDo.air > 0.1)) K.t = KNEEL.up;
      if (was < KNEEL.flick && K.t >= KNEEL.flick) sound.lighter?.();
      if (was < KNEEL.takes && K.t >= KNEEL.takes) sound.stove?.();
      if (mode?.kind !== 'foot' || mode.seat || K.t >= KNEEL.T) bod.kneel = null;
      else if (K.back && was < KNEEL.up + 0.25 && K.t >= KNEEL.up + 0.25 && meDo.moving < 0.1) { fromHere(); me.position.set(K.back[0], ground(...K.back), K.back[1]); }
    }
    const b = bod.stoop;
    if (!b) return;
    b.t += dt;
    if (b.t >= STOOP.touch && b.fn) { const f = b.fn; b.fn = null; f(); }
    if (b.t >= STOOP.T) bod.stoop = null;
  }
  // Petting a cat (Finn, 2026-12-28: "you should be able to interact with the cats on foot"; petting.js has the hand's way and what the cat makes of it):
  // down on a knee beside it, your right hand down its back and between its ears, for as long as you like or until it has had enough. The stick, a jump, ◯ or △ gets
  // up again; △ gives it a treat instead if you have one. cat: what animals.js or catwalk.js lent, or the ones to ask (setCats).
  let cats = null;
  const petAt = V(0, 0, 0), petHead = V(0, 0, 0);
  function petNow(cat) {
    const p = me.position, from = Math.atan2(p.x - cat.x, p.z - cat.z), stand = (fp() ? PET.standEyes : PET.stand) * (dressed?.k ?? 1), at = a => [cat.x + Math.sin(from + a) * stand, cat.z + Math.cos(from + a) * stand];
    const round = [0, 0.5, -0.5, 1, -1].find(a => !world.walkBlocked(...at(a), p.y)), [x, z] = round === undefined ? [p.x, p.z] : at(round);   // beside it, or a little way round
    if (round === undefined) cat.come?.(p.x - Math.sin(from) * stand, p.z - Math.cos(from) * stand);                                         // no room by it: it comes to you
    handsRest();
    bod.pet = { cat, k: 0, purr: PET.purr, from: [p.x, p.z], to: [x, z], yaw: from + (round ?? 0) + Math.PI };
    Object.assign(meDo, { moving: 0, bank: 0, dance: false });
  }
  function petDone() { if (bod.pet) bod.pet.cat.on = false; }
  // A frame of it; true while it has the buttons.
  function petFrame(dt, aim) {
    const P = bod.pet, c = P.cat;
    P.k = Math.max(0, Math.min(1, P.k + (c.on ? dt : -dt * 1.3) / PET.down));
    if (!c.on) { if (!P.k) bod.pet = null; return false; }
    const e = soft(P.k), p = me.position, turn = Math.atan2(Math.sin(P.yaw - me.rotation.y), Math.cos(P.yaw - me.rotation.y)), near = 1 - Math.exp(-12 * dt);
    lookAbout(aim, dt);
    if (P.k < 1) { p.x = P.from[0] + (P.to[0] - P.from[0]) * e; p.z = P.from[1] + (P.to[1] - P.from[1]) * e; p.y = ground(p.x, p.z); Object.assign(walker, { x: p.x, y: p.y, z: p.z, vx: 0, vz: 0, speed: 0, up: 0 }); }
    me.rotation.y += turn * near;
    if (fp() && P.k < 1) { footCam += Math.atan2(Math.sin(P.yaw - footCam), Math.cos(P.yaw - footCam)) * near; footPitch += (-0.8 - footPitch) * near; }   // your eyes go down to it, and then look where you like
    Object.assign(meDo, { moving: 0, speed: 0, bank: 0, air: 0, thud: 0 });
    if (P.k === 1) {
      const was = c.t, h = petHand(c.t += dt);
      if ((P.purr -= dt) <= 0) { P.purr = PET.purr; sound.purr(); }
      if (h.on && aim.pad && Math.floor(was * 7) !== Math.floor(c.t * 7)) cats?.purr();   // and you feel it purr
      if (c.t > c.had) { toast(`That’s enough for ${c.name}.`, 2.5); petDone(); }
    }
    shoulderView(dt);
    const X = actKey(aim), b = caps, treat = c.treat && state.treats > 0;
    chip(`${b(X)} ${treat ? `Give ${c.name} a treat` : 'Get up'}`, fp());
    panel.style.display = 'none'; held.visible = false;
    const up = Math.hypot(aim.x, aim.y) > 0.35 || (aim.jump && !mode.wasJump) || (aim.b && !wasB) || (aim.bike && !mode.wasCall), act = aim.act && !wasAct && P.k > 0.6;
    if (act && treat) { const said = c.treat(); petDone(); toast(said, 3); } else if (up || act) petDone();
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = aim.style || aim.bag;
    Object.assign(mode, { wasJump: !!aim.jump, wasCall: !!aim.bike, wasR2: aim.r2, wasR3: aim.r3, wasMouse: mouseHeld, wasUse: aim.use, r1T: Infinity, asked: false, wait: Math.max(mode.wait || 0, 0.1) });
    return true;
  }
  // Where the hand goes now, in the figure's own space, a palm's thickness over the fur: whichever way up the cat is.
  function petHandAt(group) {
    const { cat } = bod.pet, h = petHand(cat.t), s = spine(h.along), { torso, head } = cat.body;
    torso.updateWorldMatrix(true, true);
    petAt.set(0, 0.03, s.z).applyMatrix4(torso.matrixWorld).y += s.r + 0.03 + h.up;
    if (h.head) { petHead.set(h.side, 0.05, 0.04).applyMatrix4(head.matrixWorld).y += 0.125; petAt.lerp(petHead, h.head); }
    group.updateWorldMatrix(true, false);
    return group.worldToLocal(petAt);
  }
  function pickNow(crop) { mode.picking = true; if (!bod.stoop) reachDown(() => { if (!forage.pick(crop)) mode.picking = false; }); }
  const soft = x => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
  // What a hand has to show (meDo.what, meDo.left), with its kind and what is left of it. A mug is the fire's or the café's.
  const mugged = id => COFFEES[id]?.brewed && mugNow(state) !== 'plain' ? `${id}@${mugNow(state)}` : id;   // what you brew goes in your own mug (roasts.js)
  const showing = what => what === 'coffee' ? { what, id: mugged(COFFEES[state.now?.coffee]?.cup === 'mug' ? state.now.coffee : 'stove'), left: meDo.full ?? state.cup ?? 1 }
    : { ...openAs(state, what === 'togo' ? 'coffee' : what), ...(what === 'beer' && meDo.full != null ? { left: meDo.full } : {}) };
  const onFootNow = () => mode?.kind === 'foot' && !mode.seat;
  function poseMe() {
    reachNow();
    const nowAt = performance.now(), gap = (nowAt - posedAt) / 1000, pdt = Math.min(0.1, gap), settle = gap > 0.5;   // settle: just come into view, so what is in hand is there already
    posedAt = nowAt;
    const opens = opening && opening.what === (meDo.what === 'togo' ? 'coffee' : meDo.what) && !meDo.left ? opening : null;
    const d = dressMe(), k = d.k, body = d.body, slid = slideNow(d, pdt, settle), o = slid ? { ...meDo, step: slid.step, moving: slid.moving, speed: 1.7, way: null } : meDo, G = gait(o.speed ?? 1.7), inEyes = fp() && mode?.kind === 'foot' && !o.sit && !o.swim && !o.rope && !o.wing;
    ownView = inEyes;
    // Down onto a seat and up again (a log or bench; a camp chair or the ground when sat down on foot): eased, unless whoever sits you
    // down eases it for you (sitK: a chairlift, the paraglider).
    if (o.sit) bod.seatY = o.seatY ?? 0.46;
    if (settle || o.sitK != null) bod.sit = o.sit ? o.sitK ?? 1 : 0;
    else if (!(o.sit && slid?.walking) && !(bod.lie && !o.sit)) bod.sit = Math.max(0, Math.min(1, bod.sit + (o.sit ? pdt / 0.45 : -pdt / 0.36)));
    bod.t += pdt;
    const wantsLie = o.lie && o.sit;               // back onto the ground once sat down, and sat up again before getting up
    bod.lie = settle ? +!!wantsLie : wantsLie ? (bod.sit > 0.97 ? Math.min(1, bod.lie + pdt / 1.25) : bod.lie) : Math.max(0, bod.lie - pdt / 1.0);
    const kneeling = Math.max(bod.kneel ? kneel(bod.kneel.t) : 0, mode?.pitch ? bod.crouch || 0 : 0), petting = bod.pet && onFootNow() ? soft(bod.pet.k) : 0;
    const seatY = bod.seatY, sat = o.sitK != null ? bod.sit : inEyes ? 0 : soft(bod.sit);
    bod.sink = inEyes ? (HIP * k - seatY) * soft(bod.sit) + (bod.stoop ? 0.3 * stoop(bod.stoop.t) : 0) + 0.5 * kneeling + PET.sink * petting : 0;
    bod.ahead = inEyes ? PET.ahead * petting : 0;
    d.group.position.y -= bod.sink; d.group.position.z += bod.ahead;
    // Walking, jogging, running (gait, footwork.js): the hips drop as the feet part, the body leans in, the shoulders turn
    // against the legs, and it tips into a turn. In first person none of that: the shoulders would come up into the view.
    const air = o.air || 0, go = o.moving * (1 - air), onFoot = mode?.kind === 'foot' && !o.wing && !o.rope, up1 = 1 - sat;
    const calm = onFoot && !o.swim && !inEyes && !vault && !mode.mount ? (1 - go) * (1 - air) * up1 : 0, I = idle(bod.t), breath = 0.004 * I.breath * (inEyes ? 0 : 1);
    body.position.set(I.x * calm, (-G.bob * go * Math.abs(Math.sin(o.step)) - 0.03 * (G.lift - 0.08) / 0.26 * go) * up1 + I.y * calm + breath, 0);
    body.rotation.set(inEyes ? 0 : (G.lean * go * (o.way?.[1] ?? 1) + 0.05 * air) * up1, inEyes ? 0 : -G.twist * Math.sin(o.step) * go * up1 + I.yaw * calm, inEyes ? 0 : (o.bank || 0) * up1 + I.roll * calm);
    if (sat) { body.position.y += (seatY - HIP * k) * sat; body.position.z -= 0.03 * sat; }
    // Bent at the hips by a, the knees giving by drop: the hips stay over the feet.
    const bow = (a, drop = 0, z = 0) => { body.rotation.x += a; body.position.y += HIP * k * (1 - Math.cos(a)) - drop * k; body.position.z += (z - HIP * Math.sin(a)) * k; };
    if (sat) bow((seatY < 0.2 ? -0.22 : -0.12) * sat * (1 - soft(bod.lie)) + lying(1, bod.lie).lean + 0.45 * Math.sin(Math.PI * sat) * (o.sitK != null ? 0 : 1));   // leaning out over the feet on the way down and up
    const brewed = mode?.seat?.cook?.hands || mode?.seat?.work || mode?.pitch ? o.brew : null;
    if (sat && brewed) bow((fp() ? 0.3 : 0.55) * brewed.lean * sat);     // over the coffee you are making
    if (brewed && !sat && !inEyes) bow(0.95 * brewed.lean, 0.26 * brewed.lean);     // stooped to the tent you are raising (pitching.js)
    // A bite of something: the head goes down to it, and it is chewed when the hand comes away (biting, chewing in bodywork.js).
    const bite = o.what === 'snack' ? o.lift || 0 : 0;
    if (bod.bite > 0.9 && bite <= 0.9 && !settle) bod.chew = 0; else bod.chew += pdt;
    bod.bite = bite;
    if (bite && !inEyes) body.rotation.x += biting(bite) * 0.6;
    const F = bod.fling < FLING.T ? flinging(bod.fling += pdt) : null;
    cellHeld += ((cellUI.up ? 1 : 0) - cellHeld) * Math.min(1, pdt * 7);     // out to look at: up it comes and stays, held as when dialling
    if (cellUI.up) cellGlass.color.setHex(cellUI.glow());
    const ring = bod.call < CALL.T && mode?.kind === 'foot' && !o.swim && !o.rope && !o.wing ? calling(bod.call += pdt) : cellHeld > 0.01 && onFoot && !fp() ? { w: cellHeld, ear: 0, look: 1, nod: 0.04 * cellUI.flick() } : null, ringS = o.what ? 1 : -1;   // on the phone, in whichever hand is free: the right, or the left if that has a drink
    cell.visible = false;
    if (F && !inEyes) { body.rotation.x += F.lean; body.rotation.y += F.turn; }
    const thud = o.thud || 0;
    if (thud) bow(inEyes ? 0 : 0.34 * thud, 0.24 * thud);
    // Off the bike and on again, and down to the ground for something.
    const off = inEyes || !onFoot ? null : vault ? swingOff(vault.t / vault.T, vault.side ?? 1, Math.hypot(vault.dx, vault.dz) * (1 - Math.min(1, vault.t / vault.T)) ** 2) : mode.mount ? swingOff(1 - mode.mount.t / mode.mount.T, mode.mount.side, mode.mount.gap ?? 0) : null;
    if (off) bow(off.lean * off.w, off.drop * off.w);
    const low = bod.stoop && onFoot && !o.sit && !inEyes ? stoop(bod.stoop.t) * (1 - 0.6 * go) * (1 - air) : 0;
    if (low) bow(STOOPED.lean * low, STOOPED.drop * low);
    const down = onFoot && !o.sit && !inEyes ? Math.max(kneeling, petting) : 0;
    if (down) bow(KNEEL.lean * down, KNEEL.drop * down);
    const W = mode?.kind === 'work' ? o.work : null;
    if (W) { bow(W.lean, W.drop, W.z); body.rotation.y += W.turn; }
    if (o.putt && !inEyes) bow(STANCE.lean * o.over, STANCE.drop * o.over);      // over a putt
    // Dancing at the party (hangouts.js): the knees give on every beat, the hips sway and the shoulders turn with the bar.
    const beatNow = (performance.now() / 1000 * 116 / 60) % 1, dancing = o.dance && !o.sit;
    if (dancing) { body.position.y -= 0.07 * Math.abs(Math.sin(Math.PI * beatNow)); body.rotation.z = 0.09 * Math.sin(Math.PI * (performance.now() / 1000 * 116 / 60) / 2); body.rotation.y = 0.25 * Math.sin(Math.PI * (performance.now() / 1000 * 116 / 60) / 4); }
    // Disc golf: side on for a backhand, the right shoulder to the target and further round as it is drawn back; open for a forehand.
    const T = (mode?.kind === 'disc' || onFoot) && !bod.sit ? o.throws : null, throwS = T && (o.what ? 1 : -1);   // which hand throws: the right one, unless it has a drink or a smoke
    if (T && !inEyes) body.rotation.y = (T.hand > 0 ? 0.6 + 0.6 * T.pull - 1.1 * T.thru : -0.25 - 0.35 * T.pull + 0.8 * T.thru) * (throwS < 0 ? 1 : 0.3);
    if (T && !inEyes) { const w = throwing(T.pull, T.thru); bow(w.lean, w.drop, w.z * (1 - go)); }
    grip.visible = !!T?.disc;
    body.updateMatrix();
    const on = (x, y, z) => V(x, y, z).applyMatrix4(body.matrix), mouth = d.mouth.clone().applyMatrix4(body.matrix);
    if (mode?.kind === 'foot' || o.sit) arm.rotation.set(dancing ? -2.3 - 0.45 * Math.sin(Math.PI * 2 * beatNow) : 0, 0, 0);   // dancing, it's up; walking, armAt (below) swings it
    const wet = o.swim || 0, rope = o.rope;        // swimming 0 to 1; 'hold' on the rope, 'air' off it (tuck 0 to 1)
    const rolling = mode?.kind === 'roll' && o.roll ? rollPose(o, k, on, mouth) : null;   // both hands at it (rollPose)
    if (!rolling) rollG.visible = false;
    // An arm swung on foot: `at` radians ahead of straight down at the shoulder, bent `bend` at the elbow. In the air both go out.
    // In first person the hands are set by the view instead: low and out of the way standing, pumping at its lower corners at a
    // run, up when you jump, and what the left one holds kept in sight.
    const tool = mode?.kind === 'foot' && !o.sit && !dancing && !wet && !rope && !o.wing && !opens && !(inEyes && kneeling > 0.05) && petting < 0.1 ? handTool() : null;
    const toolS = tool === 'kendama' && !o.what ? -1 : 1;   // which hand has it: the kendama is right-handed, unless that hand has a drink or a bite
    const armAt = (s, shoulder, full = tool && s === toolS) => {
      const pump = s * Math.sin(o.step) * go;
      if (inEyes) {
        const run = Math.max(0, Math.min(1, ((o.speed || 0) - 2) / 2.4)) * go, a = (footPitch - 0.12) * 0.75, u = Math.max(run, air, full ? 1 : 0);
        const x = s * (0.27 - 0.05 * u + 0.05 * air), y = -0.52 + 0.28 * u + 0.05 * air + 0.05 * run * pump - 0.02 * Math.abs(pump), z = 0.34 + 0.09 * u + (full ? 0.03 : 0.13) * pump;
        return V(x, 1.64 * k + y * Math.cos(a) + z * Math.sin(a) - 0.05 * (o.thud || 0), 0.12 + z * Math.cos(a) - y * Math.sin(a));
      }
      // Jogging and running, the elbows are bent square and it is the elbow that drives back; the hand comes up in front, not out.
      const quick = Math.max(0, Math.min(1, (G.arm - 0.4) / 0.3)) * go, at = (full ? 0.25 : pump > 0 ? 1 - 0.5 * quick : 1) * G.arm * pump + (full ? 0.12 : 0.04 - 0.16 * quick), bend = full ? 1.15 : (G.bend + 0.62 * quick) * go + 0.16 * (1 - go) + 0.25 * quick * pump;
      const h = shoulder.clone().add(V(s * 0.05 * k, -(UPPER * Math.cos(at) + FORE * Math.cos(at + bend)) * k, (UPPER * Math.sin(at) + FORE * Math.sin(at + bend)) * k));
      const fly = air && inAir(s, o.vy || 0).hand;
      if (air) h.lerp(shoulder.clone().add(full ? V(s * 0.12 * k, -0.3 * k, 0.2 * k) : V(s * fly[0] * k, fly[1] * k, fly[2] * k)), air * 0.9);
      return thud && !full ? h.add(V(s * 0.1 * thud * k, 0.1 * thud * k, 0.2 * thud * k)) : h;
    };
    // The throwing hand in disc golf: across you on the left for a backhand, out on the right for a forehand; back with the pull, and
    // through in front as it goes. No further than the arm reaches.
    const throwAt = shoulder => {
      const [rest, back, end] = inEyes ? [[0.06, 1.4, 0.5], [0.3, 1.42, 0.4], [-0.3, 1.5, 0.52]] : T.hand > 0 ? [[0.28, 1.14, 0.3], [0.44, 1.2, -0.2], [-0.35, 1.36, 0.5]] : [[-0.42, 1.06, 0.2], [-0.52, 1.2, -0.28], [-0.12, 1.12, 0.58]];
      const h = V(...rest).lerp(V(...back), T.pull).lerp(V(...end), T.thru).multiplyScalar(k).sub(shoulder);
      return h.clampLength(0, 0.97 * (UPPER + FORE) * k).add(shoulder);
    };
    const inEye = fp();     // seen from your own eyes: what is at the lips comes up into the view
    // Sat down in your own eyes, what you have in hand waits low at that side of the view, so a lit cigarette is seen burning between drags.
    const seatHand = s => { const a = seatTip * 0.9, x = s * 0.26, y = -0.225, z = 0.44; return V(seatAt.x + x * k, seatAt.y + (y * Math.cos(a) + z * Math.sin(a)) * k, seatAt.z + (z * Math.cos(a) - y * Math.sin(a)) * k); };
    // How far up your own eyes look (from where they do at rest): what is lifted, and the breath, go that way too.
    const tip = !inEye ? 0 : Math.max(-0.4, Math.min(1.3, 0.2 + (o.sit ? seatTip : inEyes ? footPitch - 0.2 : -0.2))), eyeAt = o.sit && seatAt ? seatAt : V(0, 1.64 * k, 0.12);
    let back = 0;                                   // how far the head tips back for a drink
    [-1, 1].forEach(s => {                          // the right first: the left opens or lights what is in it
      const i = s > 0 ? 1 : 0, L = d.limbs[i], hip = on(s * 0.09 * k, HIP * k, 0), p = o.step + (s > 0 ? Math.PI : 0);
      // Legs: standing, a stride (each foot pushes back, then lifts and swings through), or sat with the feet out in front.
      const foot = V(s * 0.1 * k, 0.07, 0), at = (q, w) => foot.lerp(V(q[0] * k, q[1] * k, q[2] * k), w);
      let toe = 0;
      const lift = Math.max(0, Math.cos(p + (G.lift - 0.08) * 3.2)), stride = G.reach * k * Math.sin(p) * go, [wx, wz] = o.way ?? [0, 1];   // a stride along the way you go: the heel comes up behind, then the foot swings through
      foot.set(s * (0.1 - 0.03 * go) * k + stride * wx, 0.07 + G.lift * lift * go, stride * wz);
      toe = (Math.sin(p) < 0 ? 0.9 * G.lift / 0.34 * lift + 0.35 * -Math.sin(p) : -0.3 * Math.sin(p)) * go * Math.max(0, wz);
      if (calm) at(stance(s), calm);
      if (air) { const A = inAir(s, o.vy || 0); at(A.foot, air); toe += (A.toe - toe) * air; }
      if (off) { at(off.feet[s], off.w); toe += (off.toe[s] - toe) * off.w; }
      if (low) { at(STOOPED.foot[s], low); toe += (s < 0 ? 0.5 : 0) * low; }
      if (down) { at(KNEEL.foot[s], down); toe += (s < 0 ? 1.1 : 0) * down; }
      if (T && go < 0.1 && !air && !inEyes) { const A = thrower(s, throwS < 0 ? T.hand : 1, T.pull, T.thru, body.rotation.y); foot.set(A.foot[0] * k, A.foot[1], A.foot[2] * k); toe = A.toe; }
      if (W) foot.set(s * 0.17 * k, 0.07, (s > 0 ? 0.14 : -0.12) * k);
      if (o.putt) foot.set(s * 0.17 * k, 0.07, 0);
      if (sat) { foot.lerp(V(s * 0.15 * k, 0.07, (0.5 + Math.max(0, 0.46 - seatY) * 0.6) * k), sat); toe *= 1 - sat; }   // sat with the feet out in front
      if (o.kick?.s === s) { foot.lerp(V(o.kick.at[0] * k, o.kick.at[1] * k, o.kick.at[2] * k), o.kick.w); toe *= 1 - o.kick.w; }   // the footbag (pocketPlay.js)
      const flat = bod.lie ? lying(s, bod.lie) : null;
      if (flat) { foot.lerp(V(flat.foot[0] * k, Math.max(0.07, seatY - 0.04), flat.foot[2] * k), flat.legs); toe = flat.toe; }
      if (wet) foot.lerp(V(s * (0.12 + 0.1 * Math.max(0, Math.sin(o.stroke))) * k, 0.1 + 0.12 * o.moving * Math.max(0, Math.sin(o.stroke)), (0.05 - 0.1 * o.moving) * k + 0.12 * k * Math.sin(o.stroke * 2 + (s > 0 ? Math.PI : 0)) * (1 - 0.5 * o.moving)), wet);   // a slow kick
      if (rope) foot.set(s * 0.07 * k, 0.07 + 0.62 * k * (o.tuck || 0), (0.06 + 0.26 * (o.tuck || 0)) * k);
      const knee = joint(hip, foot, 0.44 * k, 0.47 * k, V(s * (0.1 + (o.kick?.s === s ? 1.1 * o.kick.w : 0)), sat, 1));
      bone(L.thigh, hip, knee); bone(L.shin, knee, foot);
      L.knee.position.copy(knee);
      L.shoe.position.set(foot.x, foot.y - 0.05, foot.z + 0.04); L.shoe.rotation.x = toe; strap(L.shoe, o.feet);
      // Arms: the left one hangs from `arm` (the games swing it). idle is where the hand is with nothing to drink, smoke or eat in it;
      // hold, where it carries one between sips.
      const shoulder = on(s * 0.19 * k, (HIP + 0.48) * k, 0), H = s > 0 ? heldL : heldR, what = s > 0 ? o.left : petting ? null : o.what;   // the hand that pets puts away what it has
      L.from = shoulder; if (s > 0) { arm.position.copy(shoulder); arm.updateMatrix(); }
      const lap = () => knee.clone().add(V(s * 0.01, 0.07, -0.05));
      let hand = dancing && s < 0 ? on(-0.3 * k, (1.42 + 0.12 * Math.sin(Math.PI * 2 * beatNow + 1)) * k, 0.2 * k) : s < 0 || (mode?.kind === 'foot' && !dancing) ? armAt(s, shoulder) : V(0, -0.6 * k, 0.02).applyMatrix4(arm.matrix);
      if (o.wing) hand = brakeHand(s, k, on); else if (wet || rope) hand.lerp(waterHand(s, k, on), rope ? 1 : wet);
      if (off) { const H = off.hands(s); hand.lerp(V(...H.at).multiplyScalar(k), H.k); }
      if (inEyes && bod.stoop && s < 0) hand.lerp(V(-0.08, 1.36, 0.64).multiplyScalar(k), stoop(bod.stoop.t));   // your own hand, reaching down past the view
      if (low) hand.lerp(s < 0 ? V(...STOOPED.hand).multiplyScalar(k) : lap(), low);
      if (W && s < 0) hand = W.hand != null ? V(0.02, -0.62, W.hand).applyMatrix4(arm.matrix) : lap();   // the other hand along the handle, or on the knee
      if (W) hand.sub(shoulder).clampLength(0, 0.98 * (UPPER + FORE) * k).add(shoulder);
      if (sat) hand.lerp(lap(), sat);
      if (flat) hand.lerp(on(flat.belly[0] * k, (HIP + flat.belly[1]) * k, flat.belly[2] * k), flat.arms);
      if (petting) {                               // the right hand on the cat, as far as the arm goes; the other on your knee
        if (s < 0) hand.lerp(petHandAt(d.group).clone().sub(shoulder).clampLength(0, 0.98 * (UPPER + FORE) * k).add(shoulder), petting);
        else if (!inEyes) hand.lerp(lap(), petting);
      } else if (down) hand.lerp(V(...KNEEL.hand[s]).multiplyScalar(k), down);
      else if (inEyes && kneeling) hand.lerp(V(s < 0 ? -0.07 : 0.13, 1.34, 0.56).multiplyScalar(k), kneeling);
      if (F && s < 0) { hand.lerp(shoulder.clone().add(V(...F.at).multiplyScalar(k)), F.w); if (tossed.held) me.localToWorld(tossed.from.copy(hand)); }
      // A slingshot or gun up on foot (handsFirst): the left hand out along the aim with it, the right back at the bands or on the stock.
      if (o.barrow && !o.sit) hand.lerp(V(s * 0.27 * k, 0.8 * k, 0.4 * k), 1);
      if (o.box && !o.sit) hand.lerp(V(s * 0.16 * k, 1.04 * k, 0.4 * k), 1);      // a parcel in both arms (freightMesh.js)
      const G2 = o.aims && !inEyes && !o.sit && !(s > 0 ? o.left : o.what) ? o.aims : null;
      if (G2) {
        const u = Math.sin(G2.pitch), c = Math.cos(G2.pitch), out = s > 0 ? 0.56 : G2.sling ? 0.46 - 0.34 * G2.drawn : 0.2, drop = s > 0 ? 0.1 : G2.sling ? 0.05 : 0.17;
        hand.lerp(V((s > 0 ? 0.02 : G2.sling ? -0.05 : -0.1) * k, (1.52 + out * u - drop * c) * k, (0.06 + out * c + drop * u) * k), G2.up);
        if (G2.whirl != null && s < 0) hand.lerp(V((-0.12 + 0.05 * Math.sin(G2.whirl * 6.28)) * k, 1.93 * k, (0.08 + 0.05 * Math.cos(G2.whirl * 6.28)) * k), G2.up);
      }
      if (o.putt?.[s > 0 ? 1 : 0] && !(s > 0 ? o.left : o.what)) hand.set(...o.putt[s > 0 ? 1 : 0]).multiplyScalar(k);
      if (brewed?.[s].w) hand.lerp(brewed[s].at.clone().sub(shoulder).clampLength(0, 0.98 * (UPPER + FORE) * k).add(shoulder), brewed[s].w);   // making a coffee by hand (brewing.js)
      const busy = rolling || s === throwS || rope, meet = o.reach > 0.85 && s === o.reachS;   // meet: at the moment it changes hands, no pocket
      if (rolling) hand = rolling[s > 0 ? 0 : 1];
      else if (s === throwS) hand = throwAt(shoulder);
      const thing = busy || !what ? null : reach?.item && reach.mine === what && s === o.reachS ? reach.item : showing(what);
      if (busy) { H.clear(); ease[i] = 0; }
      else { H.want(thing, pdt, meet || settle); ease[i] = meet || settle ? (thing ? 1 : 0) : Math.max(0, Math.min(1, ease[i] + (H.what ? pdt : -pdt) / 0.2)); }
      const e = soft(ease[i]), pocket = e > 0 ? hand.clone().lerp(on(s * 0.22 * k, 0.95 * k, 0.05 * k), e) : hand;
      const out = o.reach && s === o.reachS ? shoulder.clone().add(V(Math.sin(o.reachTo) * 0.56 * k, (inEyes ? -0.1 : -0.22) * k, Math.cos(o.reachTo) * 0.56 * k)) : null;   // out to someone (handOver)
      if (s === toolS && (!tool || H.what)) showTool(null, L);
      if (H.what) {
        const inSight = inEye && o.sit && seatAt && (mode?.seat || mode?.play || mode?.kind === 'camp'), hold = inEyes ? armAt(s, shoulder, true) : inSight ? seatHand(s) : o.wing ? hand.clone() : s < 0 ? on(-0.19 * k, 1.0 * k, 0.24 * k) : on(0.27 * k, 0.94 * k, 0.17 * k).add(V(0, 0, 0.12 * Math.sin(o.step) * o.moving)).lerp(on(0.22 * k, 0.98 * k, 0.24 * k), sat);
        // Held in front of you, where the other hand can get at it, while it is opened. In your own eyes it is there already, and in sight.
        if (opens && opens.kind !== 'light' && s < 0 && !inEyes && !inSight) hold.lerp(on(-0.05 * k, 1.1 * k, 0.34 * k), soft(Math.min(opens.t / 0.2, (OPENING[opens.kind].secs - opens.t) / 0.2)));
        const rest = hand.clone().lerp(hold, e);
        if (out) { rest.lerp(out, o.reach); pocket.lerp(out, o.reach); }
        // A smoke being lit is held at the lips till it is (openTick), whether or not a drag was asked for.
        const light = opens?.kind === 'light' && s < 0 ? soft(Math.min(opens.t / UP, (OPENING.light.secs + 0.05 - opens.t) / 0.2, 1)) : 0;
        H.lit = !(light && opens.t < OPENING.light.lit);
        const at = H.pose({ s, k, shoulder, rest, pocket, mouth, lift: Math.max(s > 0 ? o.liftL || 0 : o.lift, light), eyes: inEye, tip, eye: eyeAt, upper: UPPER * k, fore: FORE * k, dt: pdt });
        bone2(L.arm, shoulder, at.elbow, at.wrist);
        L.elbow.position.copy(at.elbow);
        layHand(L.fist, at);
        back += at.back;
        return;
      }
      hand = pocket;
      if (out) hand.lerp(out, o.reach);
      // The other hand over to open it: a finger under the tab, a twist of the cap, or the lighter to the end of it.
      let work = 0, both = 0;
      if (s > 0) {
        const lights = opens?.kind === 'light', end = opens && heldR.what ? (lights ? heldR.tip() : heldR.top()) : null;
        if (end) {
          const O = OPENING[opens.kind];
          work = soft(Math.min(opens.t / (lights ? 0.42 : 0.2), (O.secs - opens.t) / 0.2));
          const to = end.clone().sub(shoulder).setY(0).normalize(), pull = lights ? 0 : 0.03 * soft((opens.t - O.at + 0.04) / 0.1);
          const at = lights ? end.clone().add(V(0, -0.05, 0.004)) : end;
          hand.lerp(at.clone().addScaledVector(to, lights ? -0.035 : -0.085).add(V(0, lights ? -0.012 : 0.03 + pull, 0)), work);
          lighter.show(lights && work > 0.3 ? at.lerp(hand.clone().addScaledVector(to, 0.035), 1 - work) : null, opens.t > O.at && opens.t < O.lit + 0.08, pdt);
        } else if (heldR.both && heldR.k > 0.5 && !what && !mode?.mount) {   // both hands to it: the left one takes the other side
          const R = heldR.out, c = heldR.top(), up2 = soft((o.lift || 0) * 1.5) * soft(heldR.k * 2 - 1);
          both = up2; hand.lerp(V(2 * c.x - R.at.x, R.at.y, R.at.z), up2);
          lighter.show(null);
        } else if (bod.kneel && kneeling > 0.4 && !what) {        // to the wood: in the right hand (KNEEL), out in front of the fingers
          const K = V(...KNEEL.hand[-1]).multiplyScalar(k); if (inEyes) K.set(-0.07 * k, 1.34 * k, 0.56 * k);
          lighter.show(K.add(V(0.015, 0.05, 0.05)), bod.kneel.t > KNEEL.flick && bod.kneel.t < KNEEL.shut, pdt);
        } else lighter.show(null);
      }
      if (s === throwS) {                          // the disc, held by its rim, tipped to its release angle
        const dip = swapT_ > 0 ? Math.sin(Math.PI * soft(1 - swapT_ / DIP)) : 0;                  // another one: the hand goes down to the bag and comes up with it
        if (dip) hand.lerp(inEyes ? V(-0.16, 1.02, 0.2).multiplyScalar(k) : on(s * 0.27 * k, (HIP + 0.06) * k, 0.1 * k), dip);
        grip.position.copy(hand).add(V(T.hand * 0.09, 0.015, 0.03));
        grip.rotation.set(0, 0, -T.bank * T.hand);
      }
      const rings = ring && s === ringS && ring.w > 0.01 && !busy ? ring : null;
      if (rings) {                                 // up in front to dial, then to the ear; in first person held out where you can see it all along
        const ahead = inEyes ? V(s * 0.12, 1.47, 0.44).multiplyScalar(k) : on(s * 0.1 * k, (HIP + 0.4) * k, 0.33 * k), ear = inEyes ? V(s * 0.17, 1.5, 0.36).multiplyScalar(k) : mouth.clone().add(V(s * 0.125 * k, -0.02 * k, -0.07 * k));
        hand.lerp(ahead.lerp(ear, rings.ear), rings.w);
        cell.visible = rings.w > 0.35;
        cell.position.copy(hand).add(V(s * (inEyes ? 0 : -0.012 * rings.ear), 0.045, inEyes ? 0.02 : 0.025 * (1 - rings.ear)));
        cell.rotation.set(-0.55 * rings.look, Math.PI + (inEyes ? s * 0.15 : s * 1.35 * rings.ear), 0);
      }
      if (o.hands?.[s > 0 ? 1 : 0]) hand = V(...o.hands[s > 0 ? 1 : 0]);       // where the film being watched has it (filmgame.js)
      const elbow = joint(shoulder, hand, UPPER * k, FORE * k, V(s * (0.6 + 0.6 * work), -0.5, -0.7 + 0.6 * work).lerp(V(s, 0.2, 0), flat ? flat.arms : 0).lerp(V(s * 0.45, -1, 0.35), rings ? rings.w : brewed?.down ? brewed[s].w : 0));   // on the phone the elbow hangs down in front
      bone2(L.arm, shoulder, elbow, hand);
      L.elbow.position.copy(elbow);
      // The hand (riderMesh.js): along the forearm, its back outward; the fingers round what it holds, half shut on the move, loose at rest.
      const has = s === toolS ? tool : null, fist = has || (F && s < 0 && F.w > 0.3) || s === throwS || rolling || o.wing || work > 0.3 || rings || brewed?.[s].w > 0.5;
      if (petting > 0.5 && s < 0) { setHand(L, hand, elbow, s, 0.12, 1); return; }   // flat, the palm down
      setHand(L, hand, elbow, s, fist ? 0.95 - 0.35 * (work > 0.3) : wet ? 0.1 : 0.4 + 0.45 * Math.min(1, (o.speed || 0) / 4) * o.moving, mode?.kind !== 'foot' || o.sit || work > 0.3 ? 0.9 : inEyes ? (has === 'sling' || has === 'axe' || has === 'kendama' ? 0.15 : 0.75) : G2 ? 0.05 : fist ? 0.5 : 0);
      if (has) showTool(tool, L);
    });
    // In first person what is lifted comes within a few centimetres of the eye: the camera's near end comes in for it (0.1 m would cut
    // it away), and goes back out once it is down (depth is finer far off then).
    nearFor(inEye && (Math.max(o.lift, o.liftL || 0) > 0.02 || opens) ? 0.025 : 0.1);
    d.face.rotation.x = -back + biting(bite) + chewing(bod.chew) + 0.35 * Math.max(low, down) + 0.2 * soft(bod.lie) + 0.3 * (brewed?.lean ?? 0) + (ring ? ring.w * (0.4 * ring.look + ring.nod) : 0);          // the head goes back with a drink, and looks down at what it is reaching for
    // Standing about or sat down, the head turns to what you are looking at (the way the view points), as far as a neck does.
    let look = onFoot && !inEyes ? footCam - me.rotation.y : 0; look = Math.atan2(Math.sin(look), Math.cos(look));
    look = Math.abs(look) > 2.2 ? 0 : Math.max(-0.95, Math.min(0.95, look)) * (1 - Math.max(o.lift || 0, o.liftL || 0)) * (1 - 0.6 * go);
    bod.head += (look - bod.head) * (settle ? 1 : 1 - Math.exp(-5 * pdt));
    d.face.rotation.y = bod.head;
    me.updateMatrixWorld();
    meMouth.copy(mouth).add(V(0, 0.02 * back, 0.05)); if (tip) meMouth.sub(eyeAt).applyAxisAngle(V(1, 0, 0), -tip).add(eyeAt); me.localToWorld(meMouth);
    meFace.set(0, 0.35 * back - 0.05, 1).applyAxisAngle(V(1, 0, 0), -tip).transformDirection(me.matrixWorld);
    const burning = heldR.smoking ? heldR : heldL.smoking ? heldL : null;
    meSmoke = burning && burning.k > 0.9 && (state.cig > 0 || reach) && !(opens && opens.t < OPENING.light.lit) ? { tip: me.localToWorld(burning.tip()) } : null;
    // In first person your own head is not drawn (the eye is in it); the rest of you is.
    const own = !fp();
    for (const m of d.hide) m.visible = own;
    d.limbs.forEach((L, i) => ownLimb(L, i ? 1 : -1, !own, d));
  }
  // And your arms and hands are the ones you see from there (ownarm.js), laid where the figure's have just gone.
  function ownLimb(L, s, on, d) {
    if (!!L.own !== on) {
      if (on) { const w = worn(state); L.own = makeArmParts(d.group, w.arm); L.own.hand = makeOwnHand(d.k, ...w.hand); d.group.add(L.own.hand); L.own.all.concat(L.own.hand.children).forEach(m => { m.frustumCulled = false; }); }
      else { L.own.dispose(); L.own.hand.removeFromParent(); L.own.hand.traverse(o => o.geometry?.dispose()); L.own = null; }
      for (const m of [...L.arm, L.elbow]) m.visible = !on;
      L.fist.traverse(o => { if (o.isMesh) o.visible = !on; });
    }
    if (!on) return;
    const h = L.own.hand, X = V(0, 0, 0).setFromMatrixColumn(L.fist.matrix, 0), Z = V(0, 0, 0).setFromMatrixColumn(L.fist.matrix, 2);
    h.matrix.copy(L.fist.matrix); h.matrixWorldNeedsUpdate = true; h.visible = L.fist.visible;
    for (const f of ['near', 'far', 'thumb']) h.userData[f].rotation.copy(L.fist.userData[f].rotation);
    L.own.lay(L.from, L.elbow.position, V(0, 0, 0).setFromMatrixPosition(h.matrix).addScaledVector(Z, -0.052 * d.k), X);
  }

  // Where the figure is drawn while it comes over from where it stood (fromHere): walked across if it is more than a step.
  function slideNow(d, dt, settle) {
    const S = bod.slide, g = d.group;
    if (!S || settle) { bod.slide = null; g.position.set(0, 0, 0); g.rotation.y = 0; return null; }
    const dx = S.p.x - me.position.x, dy = S.p.y - me.position.y, dz = S.p.z - me.position.z, far = Math.hypot(dx, dz);
    if (far > (S.stroll ? 7 : 4)) { bod.slide = null; return slideNow(d, dt, settle); }
    S.T ||= S.stroll ? 0.5 + 0.42 * far : 0.3 + 0.2 * far;
    const u = Math.min(1, (S.t += dt) / S.T), left = 1 - soft(u), c = Math.cos(me.rotation.y), sn = Math.sin(me.rotation.y), turn = S.yaw - me.rotation.y;
    g.position.set((dx * c - dz * sn) * left, dy * left, (dx * sn + dz * c) * left);
    // Turned from the way it faced to the way it will; over more than a couple of steps, it faces where it is walking in between.
    const near = a => Math.atan2(Math.sin(a), Math.cos(a)), t0 = near(turn), ahead = near(Math.atan2(-dx, -dz) - me.rotation.y);
    g.rotation.y = far > 1.3 ? u < 0.5 ? t0 + near(ahead - t0) * soft(u / 0.3) : ahead * (1 - soft((u - 0.7) / 0.3)) : t0 * left;
    if (u >= 1) bod.slide = null;
    return far > 0.6 ? { step: far * (1 - left) / 0.55 * Math.PI, moving: Math.sin(Math.PI * u), walking: u < 0.6 } : null;
  }

  // What is in hand on foot (the hotbar), drawn in the left hand (the kendama in the right): small shapes of our own, each lying along the hand (+z, away from
  // the wrist; +x the thumb's side). A smoke in that hand (a drink in the other) puts it away.
  const tools = new THREE.Group(), toolOf = {};
  scene.add(tools);
  tools.visible = false;
  const makeTool = {
    disc: g => { const m = makeDisc('aviar'); m.position.z = 0.13; m.rotation.z = 0.12; g.add(m); g.userData.disc = m; },
    sling: g => { put(new THREE.CylinderGeometry(0.013, 0.015, 0.14, 7).rotateZ(Math.PI / 2), 0x6b4423, 0, 0, 0.03, g); for (const y of [-1, 1]) { const f = put(new THREE.CylinderGeometry(0.009, 0.01, 0.1, 6).rotateZ(Math.PI / 2), 0x6b4423, 0.11, y * 0.03, 0.03, g); f.rotation.z = -y * 0.5; } put(new THREE.BoxGeometry(0.004, 0.09, 0.02), 0xd6a45c, 0.155, 0, 0.03, g); },
    gun: g => { put(new THREE.BoxGeometry(0.05, 0.035, 0.3), 0x6b4423, -0.01, 0, -0.12, g); put(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 8).rotateX(Math.PI / 2), 0x2b2d31, 0.015, 0, 0.32, g); put(new THREE.BoxGeometry(0.035, 0.03, 0.2), 0x6b4423, 0, 0, 0.14, g); },
    bow: g => { for (const e of [-1, 1]) { const l = put(new THREE.BoxGeometry(0.42, 0.03, 0.014), 0x7a4a24, e * 0.24, 0, 0.0, g); l.rotation.y = e * 0.3; } put(new THREE.BoxGeometry(0.14, 0.034, 0.03), 0x3b2a1c, 0, 0, 0.035, g); put(new THREE.BoxGeometry(0.88, 0.003, 0.003), 0xefe9da, 0, 0, -0.065, g); },
    cords: g => { for (const y of [-1, 1]) put(new THREE.CylinderGeometry(0.005, 0.005, 0.42, 5).rotateZ(Math.PI / 2), 0xb9925a, -0.2, y * 0.012, 0.03, g); put(new THREE.SphereGeometry(1, 8, 6).scale(0.06, 0.03, 0.03), 0x6b4423, -0.42, 0, 0.03, g); },
    axe: g => { put(new THREE.BoxGeometry(0.52, 0.022, 0.03), 0xb98a52, 0.12, 0, 0.035, g); put(new THREE.BoxGeometry(0.075, 0.024, 0.13), 0x8d949c, 0.35, 0, 0.07, g); },
    kendama: g => { const m = kenModel(); m.ken.add(m.tama); m.tama.position.set(...KD.SEATS.spike); m.ken.rotation.set(0, Math.PI / 2, -Math.PI / 2, 'ZYX'); m.ken.position.set(0.045, 0, 0.035); g.userData.ken = m; g.add(m.ken); },
    camera: g => { put(new THREE.BoxGeometry(0.085, 0.045, 0.13), 0x24262a, 0.02, 0, 0.07, g); put(new THREE.CylinderGeometry(0.028, 0.03, 0.05, 12).rotateX(0), 0x3b3f44, 0.02, 0.045, 0.07, g); },
    glass: g => { for (const e of [-1, 1]) put(new THREE.CylinderGeometry(0.026, 0.02, 0.13, 10).rotateZ(Math.PI / 2), 0x23262a, 0.02, 0, 0.055 + e * 0.032, g); },
    // The cameras and glasses with a shape of their own (gear.js shape): each a few pieces, lying along the hand as those two do.
    'camera.box': g => { put(new THREE.BoxGeometry(0.1, 0.075, 0.12), 0xa9814f, 0.02, 0, 0.07, g); put(new THREE.BoxGeometry(0.102, 0.02, 0.122), 0x1d1d1f, 0.02, 0.012, 0.07, g); put(new THREE.CylinderGeometry(0.012, 0.012, 0.004, 10), 0xc9a227, 0.02, 0.039, 0.07, g); },
    'camera.instant': g => { put(new THREE.BoxGeometry(0.1, 0.06, 0.125), 0xf1ede2, 0.03, 0, 0.07, g); put(new THREE.BoxGeometry(0.03, 0.09, 0.12), 0x2a2b2e, -0.025, 0.012, 0.07, g); put(new THREE.CylinderGeometry(0.026, 0.03, 0.035, 14), 0x1b1c1f, 0.04, 0.045, 0.06, g); put(new THREE.BoxGeometry(0.02, 0.012, 0.035), 0xfff6d8, 0.07, 0.034, 0.108, g);
      ['#d9483b', '#e98b2c', '#f0c93a', '#4f9d5a', '#3a78c2'].forEach((c, i) => put(new THREE.BoxGeometry(0.03, 0.002, 0.005), c, 0.05, 0.031, 0.012 + i * 0.005, g)); },
    'camera.wide': g => { put(new THREE.BoxGeometry(0.075, 0.04, 0.2), 0x24262a, 0.02, 0, 0.09, g); put(new THREE.BoxGeometry(0.022, 0.042, 0.2), 0xb9bdc2, 0.055, 0, 0.09, g); put(new THREE.CylinderGeometry(0.024, 0.027, 0.05, 14), 0x34373c, 0.02, 0.04, 0.09, g); },
    'camera.twin': g => { put(new THREE.BoxGeometry(0.14, 0.08, 0.085), 0x23252a, 0.05, 0, 0.07, g); for (const x of [0.03, 0.082]) { put(new THREE.CylinderGeometry(0.02, 0.022, 0.03, 14), 0xb9bdc2, x, 0.052, 0.07, g); put(new THREE.CylinderGeometry(0.014, 0.014, 0.032, 12), 0x14202c, x, 0.053, 0.07, g); }
      put(new THREE.BoxGeometry(0.04, 0.004, 0.08), 0x23252a, 0.14, 0.036, 0.07, g); put(new THREE.BoxGeometry(0.04, 0.004, 0.08), 0x23252a, 0.14, -0.036, 0.07, g); put(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10).rotateX(Math.PI / 2), 0xb9bdc2, 0.05, 0, 0.12, g); },
    'glass.opera': g => { for (const e of [-1, 1]) { put(new THREE.CylinderGeometry(0.021, 0.015, 0.06, 12).rotateZ(Math.PI / 2), 0xf0e6d8, 0.02, 0, 0.055 + e * 0.028, g); for (const x of [-0.009, 0.05]) put(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12).rotateZ(Math.PI / 2), 0xd4a93a, x, 0, 0.055 + e * 0.028, g); put(new THREE.CylinderGeometry(0.018, 0.018, 0.002, 12).rotateZ(Math.PI / 2), 0x1b2a3a, 0.054, 0, 0.055 + e * 0.028, g); } put(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8).rotateZ(Math.PI / 2), 0xd4a93a, 0.02, 0, 0.055, g); },
    'glass.mono': g => { put(new THREE.CylinderGeometry(0.021, 0.016, 0.1, 12).rotateZ(Math.PI / 2), 0x3c4a3a, 0.02, 0, 0.045, g); put(new THREE.CylinderGeometry(0.023, 0.023, 0.022, 12).rotateZ(Math.PI / 2), 0x1f2321, 0.045, 0, 0.045, g); },
    'glass.scope': g => { put(new THREE.CylinderGeometry(0.036, 0.024, 0.3, 14).rotateZ(Math.PI / 2), 0x5d6a5a, 0.06, 0, 0.06, g); put(new THREE.CylinderGeometry(0.017, 0.02, 0.07, 12).rotateZ(Math.PI / 2), 0x1f2321, -0.12, 0, 0.06, g); for (const e of [-1, 0, 1]) put(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6).rotateZ(Math.PI / 2), 0x23262a, 0.06, -0.045, 0.06 + e * 0.013, g); },
    can: g => { put(new THREE.CylinderGeometry(0.036, 0.036, 0.12, 10), 0xc8ccd2, 0.02, 0, 0.05, g); put(new THREE.CylinderGeometry(0.037, 0.037, 0.045, 10), 0x1d4ed8, 0.02, 0, 0.05, g); },
    rod: g => { put(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 7).rotateX(Math.PI / 2), 0xb98a52, 0, 0, 0.02, g); put(new THREE.CylinderGeometry(0.003, 0.007, 1.5, 6).rotateX(Math.PI / 2), 0x3a4a3c, 0, 0, 0.88, g); put(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 10), 0x4b5563, -0.035, 0, 0.0, g); },
  };
  const toolShape = h => { const s = (h === 'camera' ? cameraOf(state) : glassOf(state)).shape; return s ? `${h}.${s}` : null; };
  const handTool = () => {
    if (meDo.left || !handName() || meDo.throws || mode?.pitch) return null;
    const h = gear.hand;
    return h === 'sling' ? (sling().whirl ? (quick.armed ? null : 'cords') : sling().type === 'sling' ? 'sling' : sling().type === 'bow' ? 'bow' : 'gun') : h === 'rifle' || h === 'shotgun' ? 'gun' : (h === 'camera' || h === 'glass') && toolShape(h) || (makeTool[h] ? h : null);
  };
  function showTool(what, L) {
    tools.visible = !!what && me.visible;
    if (!what) return;
    if (!toolOf[what]) { const g = toolOf[what] = new THREE.Group(); makeTool[what](g); tools.add(forFriends(g)); }
    for (const [k, g] of Object.entries(toolOf)) g.visible = k === what;
    if (what === 'kendama') dress(toolOf.kendama.userData.ken, kenLook(state));
    if (what === 'disc') wearDisc(toolOf.disc.userData.disc);
    me.updateMatrix();
    tools.matrixAutoUpdate = false;
    tools.matrix.copy(me.matrix).multiply(L.fist.matrix);
    // Long things are carried level across the hand, pointing ahead and a little down.
    tools.matrixWorldNeedsUpdate = true;
  }

  // A hand in the water (breaststroke going, sculling when still), on the rope or off it. s: 1 left, -1 right.
  // Under the paraglider: a brake handle in each hand by the ears, pulled down on the side you turn to, both to slow (o.wing [turn, pull]).
  const brakeHand = (s, k, on) => { const [turn, pull] = meDo.wing, d = Math.max(0, -s * turn) * 0.32 + Math.max(0, pull) * 0.42; return on(s * 0.3 * k, (1.78 - d) * k, (0.14 + 0.08 * d) * k); };
  function waterHand(s, k, on) {
    const o = meDo;
    if (o.rope === 'hold') return V(-s * 0.02, ROPE_HANDS + s * 0.05, 0.06);
    if (o.rope) { const t = o.tuck || 0; return on(s * (0.5 - 0.32 * t) * k, (1.75 - 0.95 * t) * k, (0.1 + 0.3 * t) * k); }   // arms up and out, or round the shins
    const p = o.stroke, sweep = Math.max(0, Math.sin(p)), still = on(s * (0.5 + 0.08 * Math.sin(p)) * k, 1.22 * k, (0.3 + 0.14 * Math.cos(p)) * k);
    return still.lerp(on(s * (0.08 + 0.42 * sweep) * k, (1.5 + 0.42 * Math.cos(p)) * k, (0.16 - 0.05 * sweep) * k), o.moving);
  }

  // The HUD for off the bike: what is going on, a power bar and, for the slingshot, a crosshair.
  // A meter for what is left: a can that empties from the top, or a cigarette that burns down from its tip.
  const meter = document.createElement('div');
  meter.id = 'sipmeter';
  Object.assign(meter.style, { position: 'fixed', right: '28px', bottom: '230px', display: 'none', font: '600 13px var(--print)', color: '#fff',
    textAlign: 'center', textShadow: '0 1px 3px rgba(0,0,0,.6)', zIndex: 30, pointerEvents: 'none' });
  document.body.append(meter);
  const panel = document.createElement('div'), bar = document.createElement('div'), fill = document.createElement('div'), cross = document.createElement('div');
  Object.assign(panel.style, { position: 'fixed', left: '50%', top: '16px', transform: 'translateX(-50%)', padding: '8px 16px', borderRadius: '10px',
    background: 'rgba(30,30,32,.85)', color: '#fff', font: '600 15px var(--print)', display: 'none', textAlign: 'center', whiteSpace: 'pre-line' });
  Object.assign(bar.style, { position: 'fixed', left: '50%', bottom: '140px', width: '260px', height: '14px', transform: 'translateX(-50%)', borderRadius: '7px',
    background: 'rgba(30,30,32,.7)', border: '2px solid #fff', display: 'none', overflow: 'hidden' });
  Object.assign(fill.style, { height: '100%', width: '0%', background: 'linear-gradient(90deg, #4ade80, #facc15 70%, #ef4444)' });
  Object.assign(cross.style, { position: 'fixed', left: '50%', top: '50%', width: '22px', height: '22px', transform: 'translate(-50%, -50%)', display: 'none',
    background: 'linear-gradient(#fff,#fff) center/2px 100% no-repeat, linear-gradient(#fff,#fff) center/100% 2px no-repeat', filter: 'drop-shadow(0 0 2px #000)' });
  bar.appendChild(fill);
  // Over it, at a repair (workFrame): where the swing or the pull is, and the gold it is best on.
  const beat = document.createElement('div'), gold = document.createElement('div'), tick = document.createElement('div');
  Object.assign(beat.style, { position: 'fixed', left: '50%', bottom: '162px', width: '260px', height: '8px', transform: 'translateX(-50%)', borderRadius: '5px', background: 'rgba(30,30,32,.7)', border: '2px solid #fff', display: 'none' });
  Object.assign(gold.style, { position: 'absolute', top: 0, height: '100%', background: '#facc15', borderRadius: '3px' });
  Object.assign(tick.style, { position: 'absolute', top: '-5px', width: '4px', height: '18px', marginLeft: '-2px', borderRadius: '2px', background: '#fff', boxShadow: '0 0 0 1px #000' });
  beat.className = 'foot-ui'; beat.append(gold, tick); document.body.append(beat);   // foot-ui: the subtitles keep above it
  const cue = document.createElement('div');
  Object.assign(cue.style, { position: 'fixed', left: '50%', top: '30%', transform: 'translate(-50%, -50%)', color: '#fff', font: '800 30px var(--print)',
    textShadow: '0 2px 6px rgba(0,0,0,.7)', display: 'none', pointerEvents: 'none', textAlign: 'center', transition: 'transform .12s' });
  document.body.append(cue);
  // The controls for whatever is being played, keyboard or controller, along the bottom.
  const help = document.createElement('div');
  Object.assign(help.style, { position: 'fixed', left: '50%', bottom: '96px', transform: 'translateX(-50%)', padding: '7px 14px', borderRadius: '9px',
    background: 'rgba(30,30,32,.85)', color: '#fff', font: '600 14px var(--print)', display: 'none', maxWidth: 'min(640px, 62vw)', textAlign: 'center' });
  // In a hobby they come one at a time (whisper.js), in this order: what matters most first, how to stop last.
  const whisper = createWhisper({ panel, help, bar, fill, state });
  // What the line at the top says: its first line large. beat: what brings it up again when it changes; stay: for as long as it is so.
  const tell = (words, beat = words, stay = false) => { if (panel.textContent !== words) panel.textContent = words; mode.beat = String(beat); mode.stay = stay; };
  let helpOf = null, helpAge = 0, footSaid = '';
  const footTips = createTips(state.settings.told ??= {}, () => state.settings.hints === false);
  const CONTROLS = {
    disc: ['Drag the mouse down, then flick it back up to throw · A D W S aim · 2 the next disc · hold 2 to look in your bag · drag to a side as you pull, and it curves · R forehand or backhand · Z X step to the side · Q E tilt the disc · Esc puts the discs away',
      'Pull the right stick down, then flick it back up to throw · left stick aims · hold R1 to look in your bag · △ the next disc · tap R1: the one you had before · tip the right stick as you pull, and it curves · R2 held and let go throws too · □ forehand or backhand · d-pad ▲ ▼ tilt the disc, ◀ ▶ step to the side · L2 a closer look · L1 the hole from above · ◯ puts the discs away',
      'Drag down on the view and let go to throw · the stick aims · drag to a side as you pull, and it curves · Fore / back swaps hands · Step ◀ ▶ moves you over · Tilt tips the disc · Disc the next disc, held your bag · Menu puts the discs away'],
    kendama: ['Space throws, A D W S pick where it lands · J (or F) swaps, again juggles · K (or R) flips · I swings it out (held: 1, 2, 3 turns), turns it all over from a cup, taps in the air · X the other grip · Shift inward · L (or E) stalls · hold J puts it down · Esc puts it away',
      '✕ or R2 throws, the left stick picks where it lands · △ swaps, again juggles · □ flips · ◯ swings it out (held: 1, 2, 3 turns), turns it all over from a cup, taps in the air · L2 the other grip · L1 inward · R1 stalls · hold △ puts it down, then hold ◯: away · or the right stick: back, then flick up',
      'Toss throws, the stick picks where it lands · Grip swaps, again juggles; held puts it down · Kenflip flips · Turn over: swings it out, turns it all over from a cup, taps in the air · Regrip: the other grip · Inward, then a flip or swap · Stall stalls · Menu puts it away'],
    brew: ['Esc packs up the stove', '◯ packs up the stove'],
    foot: ['The mouse looks round · Hold Shift to run · Space jumps · B brings the bike · Tab opens your bag',
      'Right stick looks round · Hold L1 to run · ✕ Jump · ◯ Bring the bike · □ Open your bag',
      'Drag the view to look round · Hop jumps · Bag opens your bag'],
    camp: ['R has a beer by the fire, or coffee',
      '□ Have a beer by the fire, or coffee',
      'Sleep sleeps till morning · hold Wait to let the evening go by · Beer a beer by the fire, or coffee · the stick looks round · Menu packs up camp'],
    sit: ['Tab opens your bag · G is your phone',
      '□ Open your bag',
      'Bag opens your bag'],
    break: ['Space takes a sip (a drag), held for as long as you like · J L I K or the mouse looks round · 2 another when it is done · Esc back on the bike, keeping what is left', '✕ takes a sip (a drag), held for as long as you like · either stick looks round · △ another when it is done · ◯ back on the bike, keeping what is left',
      'Sip takes a sip (a drag), held for as long as you like · drag to look round · Another when it is done · Menu back on the bike, keeping what is left'],
    dominoes: ['A D pick a tile · Space lays it (then A D picks the end) · Esc gets up from the table', 'Left stick or d-pad picks a tile · ✕ lays it (then pick the end) · ◯ gets up from the table',
      'The stick picks a tile · Lay lays it (then pick the end) · Menu gets up from the table'],
  };
  // A job says what the button does there: "Tap ✕ to saw out the deadfall" (Finn, 2026-12-22: not "for each stroke").
  const jobName = m => m.job.label ?? m.J.verb ?? 'fix it';
  const workHelp = (pad, touch) => mode.J.feel && mode.J.tool === 'wrench' ? `Hold ${pad ? '✕' : touch ? 'Work' : 'Space'} to ${jobName(mode)}, let go on the gold · ${pad ? '◯' : touch ? 'Menu' : 'Esc'} stops` : `Tap ${pad ? '✕' : touch ? 'Work' : 'Space'} to ${jobName(mode)}${mode.J.feel && mode.J.tool !== 'wrench' ? ', on the gold for a good one' : ''} · ${pad ? '◯' : touch ? 'Menu' : 'Esc'} stops`;
  // Shooting's controls depend on what is in hand: a slingshot draws, a lever gun is cocked then fired, a pump gun
  // is pumped, a pistol just fires.
  const shootHelp = (pad, type, swap, touch) => {
    const fire = pad ? '✕ or R2' : touch ? 'Fire' : 'Space or a mouse button';
    const how = { sling: `hold ${fire}${pad ? ', or pull the right stick down,' : ''} to draw all the way, let go`,
      bow: `hold ${fire} to draw, let go to loose`,
      lever: `${fire} works the lever, again fires`, pump: `hold ${fire} to pump (it is sighted in at ten pumps; fewer shoot low), let go to fire`, pistol: `${fire} fires`,
      auto: `hold ${fire} to keep firing`, crossbow: `${fire} spans it, again looses`, blow: `hold ${fire} for a deep breath, let go to blow` }[type];
    return `${how} · ${pad ? 'left stick aims' : touch ? 'the stick or a finger on the view aims' : document.pointerLockElement ? 'the mouse aims' : 'click the view to aim with the mouse, or A D W S'} · dot on the nearest target, the matching mark on a farther one${swap ? ` · ${pad ? '△' : touch ? 'Change' : '2'} changes ${type === 'sling' ? 'slingshot' : type === 'bow' ? 'bow' : 'gun'}` : ''} · ${pad ? '◯' : touch ? 'Menu' : 'Esc'} gives up`;
  };
  bar.id = 'offpower'; cue.id = 'offcue'; help.id = 'offhelp';   // these too: a phone held upright moves them (index.html)
  panel.id = 'offpanel';   // touch.js moves it clear of its top row of buttons
  document.body.append(panel, bar, cross, help);
  if (globalThis.ResizeObserver) new ResizeObserver(() => document.body.style.setProperty('--panel', `${Math.round(panel.offsetHeight && panel.offsetTop + panel.offsetHeight)}px`)).observe(panel);   // a toast goes under it (index.html)

  // The bike set down by a game: beside the tee, the mat, the ball. On foot it stays where you left it (getting on puts it back there anyway).
  const park = (x, z) => { if (!afoot) parkAt(x, z); };
  let mode = null;      // what is going on off the bike: { kind: 'disc' | 'shoot' | 'brew', ... }
  let afoot = false;    // walking about with the bike parked: a game or break started now begins where you stand, and ends on foot
  let run = null;       // a biathlon being ridden: { t, turned }
  let charge = 0, rising = true, wasHeld = false, swing = 0;
  const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
  const speed = () => Math.hypot(bike.vx, bike.vz);
  const near = ([x, z], r, P = bike) => Math.hypot(x - P.x, z - P.z) < r;   // P: where you are (the bike, or you on foot)
  // The tee the bike is at, on any course: [course, hole], or null.
  const teeHere = (P = bike) => { for (let c = 0; c < COURSES.length; c++) { const t = COURSES[c].holes.findIndex(h => near(h.tee, 4, P)); if (t >= 0) return [c, t]; } return null; };
  // Best scores for the course being played (venues.js scoresOf).
  const rec = () => scoresOf(state, COURSE, true);
  const courseName = (c = COURSE) => COURSES[c].title ?? (COURSES[c].wild ? COURSES[c].name : COURSES[c].name ? `${COURSES[c].name} disc golf` : 'Disc golf');
  // A lone hole or shooting stand in the woods done: the part left there, the first time it is made.
  function wildDone(spot, made, said, how) {
    const done = state.wild ??= {};
    if (made && !done[spot.key] && spot.prize) {
      done[spot.key] = true;
      award(spot.prize, `Left at the ${spot.name.toLowerCase()}`);
      toast(`${said}. Whoever set this up left you a part.`, 6);
    } else toast(`${said}.${made ? done[spot.key] ? ' You have had the part from here.' : '' : ` ${how} for the part left here.`}`, 6);
    save();
  }
  const tableHere = (P = bike) => TABLES.find(t => near([t.x, t.z], 5, P));
  // The mini golf tee nearest the bike, within 3 m of it: { at (the course's site), hole }, or null.
  const golfTeeHere = (P = bike) => {
    let best = null, d = 3;
    for (const at of GOLF_SITES) if (near([at.x, at.z], 40, P)) at.course.holes.forEach((h, hole) => { const [x, z] = at.toWorld(hole, ...h.tee), e = Math.hypot(x - P.x, z - P.z); if (e < d) { d = e; best = { at, hole }; } });
    return best;
  };

  // Gets off the bike and stands at (x, z) facing yaw.
  // Where a game or a break starts: on foot, where you stand, facing the way you face; on the bike, beside it.
  function place(off = 0.9) {
    if (afoot) return { x: me.position.x, z: me.position.z, yaw: mode?.para?.heading ?? me.rotation.y };
    const side = bike.heading + Math.PI / 2;
    return { x: bike.x + Math.sin(side) * off, z: bike.z + Math.cos(side) * off, yaw: bike.heading };
  }
  function stand(x, z, yaw) {
    me.position.set(x, ground(x, z), z);
    me.rotation.y = yaw;
    me.visible = true;
    snap = true;                                  // the camera cuts straight to the new spot
  }
  // ---- Playing with another rider (riders.js) ----
  // A rival's round is made up when you start, from their skill: each hole par, a stroke better more often the better they
  // are, a stroke or two worse less often. The biathlon: their lap at their pace, a few seconds a target, and a miss or two.
  // Kendama: how many moshikame in a row they have, to beat. settle() says who won when your game ends.
  let versus = null;                 // { name, skill, kind, holes | time | mosh, done(result) }
  const rivalHoles = (pars, skill) => pars.map(par => { const u = Math.random(); return Math.max(1, par + (u < 0.08 + 0.22 * skill ? -1 : u < 0.55 + 0.25 * skill ? 0 : u < 0.9 + 0.08 * skill ? 1 : 2)); });
  const VS_KIND = { disc: 'disc', golf: 'golf', range: 'shoot', kendama: 'kendama', cans: 'shoot' };
  // A rider stopped beside you on the trail (riders.js hang), after Finn (2026-12-19: "It's fun when you find someone in the
  // woods ... just chill and smoke a cig with them, have a beer"): share a smoke or a beer (they hand you one if you've none and
  // they have some), or just talk. While you have it they chat; ◯ or Esc and they ride on. done('left' | 'chat').
  const has = what => what === 'beer' ? state.can > 0 || state.beers > 0 : state.cig > 0 || state.smokes > 0;
  function hangWith(rival, done, { coffee = false } = {}) {
    const P = prof(rival);
    versus = { name: rival.name, kind: 'hang', done, chat: chatFor(rival), next: 3, r: rival };
    meet(rival);
    rival.sesh = having(P); rival.gest = 'wave';
    const share = what => {
      const gift = !has(what);
      if (gift) { const a = askFor(state, rival, what, RS(), rival.i); if (!a.ok) { toast(`${rival.name}: “${a.line}”`, 4); return; } }
      startBreak(what);
      rival.sesh = having(P, { [what]: true });
      toast(gift ? `${rival.name} hands you ${what === 'beer' ? 'a cold one' : 'a cigarette'}. ✕ or Space for a ${what === 'beer' ? 'sip' : 'drag'}.`
        : `${rival.name} ${what === 'beer' ? (P.beer ? 'cracks one too' : "doesn't drink, but stands with you") : P.smoke ? 'lights one too' : "doesn't smoke, but stands with you"}.`, 4);
    };
    const opts = ['smoke', 'beer'].filter(w => P.carry.includes(w) || has(w)).map(what => ({
      label: what === 'smoke' ? `Share a smoke with ${rival.name}` : `Have a beer with ${rival.name}`,
      note: P.carry.includes(what) ? (has(what) ? `${rival.name} has one too` : `${rival.name} has one for you`) : `${rival.name} passes, but they'll stand with you`,
      go: () => share(what) }));
    if (coffee) opts.unshift({ label: `Coffee from ${rival.name}'s stove`, note: 'A pot brewed by the trail for everyone, on them', go: () => { const v = versus; versus = null; closeHang(v); state.beans = (state.beans || 0) + 1; startBrew(); v.done?.('coffee'); } });
    // Off the bike, the whole sesh: offer and trade, pass one round, shoot cans (sesh.js).
    if (!coffee) opts.unshift({ label: `Hop off and hang out with ${rival.name}`, note: 'On foot: offer, ask for and swap beers, smokes and spliffs, pass one round, shoot cans', go: () => {
      versus = null; hopDown(); hangOnFoot(rival, done, me.position.x, me.position.z, { quiet: true }); } });
    opts.push({ label: 'Just chat', note: `See what ${rival.name}'s been up to`, go: () => { const v = versus; versus = null; closeHang(v); v.done?.('chat'); } });
    openMenu(`${rival.name} stops to hang out · ${levelName(state, rival.id)}`, opts);
  }
  // On foot, walking up to a rider: no card. They stop where you stand, get theirs going (a beer, a smoke, a joint if you have one lit)
  // and chat; if they carry a smoke or a beer you're out of, they hand you one. ✕ by them opens the sesh card (seshCard). Walk off, or
  // get back on, and they ride on.
  let cored = null;                  // main.js: an apple eaten down to the core
  let parcelBy = null;                // a parcel to pick up or hand over at one of the hobby counters, in place of going in (main.js dealAt)
  let boxBy = null;                  // main.js: (x, z) => what opens the box at your feet (boxes.js), before anything else that is there
  let nearby = null;                 // main.js: (x, z) => { name, go(x, z, yaw) } for a rider you could hang out with here
  let crowd = null;                  // main.js: (x, z) => { name, folk } at a hangout here, the riders within a few metres, or null
  let askBike = () => null;          // main.js: r => the row that shows you their bike
  let comeWith = null;               // main.js: r => { say, note, go }, where they are off to and would like you to come (comealong.js), or null
  let askRides = () => [];           // main.js: r => the rides they're up for: their favourite trail (meetups.js), a game with them
  let hangEnds = () => null;         // main.js: r => what to do when you've hung out with them (hangDone)
  // A hangout you're standing at: where, when someone next holds something out (t) or says something (chat), what's held out (o).
  const round = { at: null, t: 4, chat: 9, o: null, seen: new Map() };
  let standPending = null;    // [x, z, facing, view]: where you are about to stand at a hangout (standSoon)
  function hangOnFoot(rival, done, x, z, { quiet = false } = {}) {
    const P = prof(rival);
    versus = { name: rival.name, kind: 'hang', foot: true, hub: !!rival.at?.hub, done, chat: chatFor(rival), t: 0, next: quiet ? 14 : 2, at: [x, z], r: rival, offerT: 15 + Math.random() * 15, pending: null, pass: null, lastDo: 0 };
    if (rival.sesh == null || !quiet) rival.sesh = having(P, goingNow());
    if (!quiet) rival.gest = 'wave';
    if (quiet) return;
    meetNow(rival);
    const gift = ['beer', 'smoke'].find(w => P.carry.includes(w) && !has(w)), a = gift && askFor(state, rival, gift, RS(), rival.i);
    toast(a?.ok ? `${rival.name} stops and hands you ${said(a.t)}. It's in the bag. ✕ or Space talks to them.`
      : `${rival.name} stops to hang out. ✕ or Space talks to them.`, 5);
  }

  // ---- Seshing (sesh.js; Finn, 2026-12-21: "smoking and drinking with npc's should have them smoking and drinking as well, and option
  // to pass and trade brews smokes spliffs etc ... offer spliff, offer cigarette, offer beer, etc. You know, compete at can shooting") ----
  const RS = () => restock(state);
  const prof = r => profile(r, r.i ?? 0);
  const goingNow = () => ({ beer: going('beer'), smoke: going('smoke') && !smokeKind(state).weed, weed: going('smoke') && !!smokeKind(state).weed });
  const PERKS = { Met: "They'll share what they carry when asked.", Friend: 'They hand things round unasked now, and may turn up at your fire.',
    'Good friend': "They'll bring you something now and then.", 'Best mates': '' };
  function chatFor(r) {
    return talk(state, r, r.i, { night: nightNow() > 0.6, rain: state.weather.raining, fire: !!round.at?.fire, wear: remarkOn(state, Math.random() * 9, (bike.snow || 0) > 0.3), sky: bringUp(state, week(state).n, r.id) });
  }
  function meet(r) { mate(state, r.id).met++; levelUp(r, bond(state, r.id, 1)); }
  // A level gone up: said, and at best mates one of the seven hands over something of their own (once).
  function levelUp(r, up) {
    if (!up) return;
    r.gest ??= 'cheer';
    const m = mate(state, r.id), keep = prof(r).keep;
    setTimeout(() => toast(`${r.name} and you: ${up.toLowerCase()}. ${PERKS[up] ?? ''}`, 5), 1800);
    // The carved cup is only ever given, by the first friend who gets to know you this well (roasts.js).
    if (up === LEVELS[BEST][1]) { pantry(state); if (giveMug(state, 'kuksa')) setTimeout(() => toast(`${r.name} made you a cup, carved out of birch. Your coffee goes in it from now on.`, 6), 9000); }
    if (up === LEVELS[BEST][1] && keep && !m.kept && PARTS[keep[0]]?.some(q => q.id === keep[1])) {
      m.kept = true;
      setTimeout(() => award({ slot: keep[0], id: keep[1], condition: 0.85 }, `${r.name} wants you to have it`), 4000);
    }
    save();
  }
  function closeHang(v) {
    if (!v || v.kind !== 'hang') return;
    if (v.pass) passBack(v, true);
    if (v.r) v.r.sesh = null;
  }
  // Something going from hand to hand: both reach, and it changes hands where they meet (GIVE seconds on). The save has it changed over
  // already; only what is drawn waits: `mine` is what your hand still shows till then (undefined: as it is), `theirs` what theirs does.
  const GIVE = 0.42;
  function handOver(r, giving, { mine, theirs = r.sesh } = {}) {
    const now = performance.now(), at = r.at?.walk;
    if (!afoot || !at || Math.hypot(at[0] - me.position.x, at[1] - me.position.z) > 5) { r.gest = giving ? 'take' : 'nod'; return; }
    const item = mine ? openAs(state, mine) : null;    // as it is now, before the save changes
    if (item && !(item.left > 0)) item.left = 1;
    reach = { r, t: now, mine, item, left: mine === 'smoke' && meDo.left === 'smoke' };
    r.show = { sesh: theirs, until: now + GIVE * 1000 };
    r.gest = giving ? 'take' : 'give';
  }
  let reach = null;
  // Your side of it, on what this frame's mode has set in meDo: how far out the hand is (0 to 1), and where to (your own frame).
  function reachNow() {
    const u = reach ? (performance.now() - reach.t) / 1000 : 9;
    meDo.reach = 0;
    if (u > 1 || !reach.r.at) { reach = null; return; }
    if (u < GIVE && reach.mine !== undefined && !reach.left) { meDo.what = reach.mine; meDo.lift = 0; }
    else if (u < GIVE && reach.left) { meDo.left = 'smoke'; meDo.liftL = 0; }
    const e = Math.max(0, Math.min(1, u / 0.32, (1 - u) / 0.42)), [x, z] = reach.r.at.walk, a = Math.atan2(x - me.position.x, z - me.position.z) - me.rotation.y;
    meDo.reach = e * e * (3 - 2 * e); meDo.reachS = reach.left ? 1 : -1; meDo.reachTo = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(a), Math.cos(a))));
  }
  // Puff, puff, pass: the joint (or spliff) you have going goes to them for a couple of hits, then comes back.
  // Passing round what you have going: a joint or a spliff (puff, puff, pass), a vape (a couple of hits), or a bottle of bubbly (a
  // couple of swigs). They have it a moment and hand it back (passBack), less what they had.
  function passJoint(v, what = 'smoke') {
    const r = v.r, beer = what === 'beer', id = beer ? state.now.beer : state.now.smoke, K = beer ? null : SMOKES[id];
    const hold = beer ? 'beer' : K?.weed ? 'joint' : 'smoke';
    handOver(r, true, { mine: what });
    v.pass = { what, hold, left: beer ? state.can : state.cig, id, was: r.sesh, until: v.t + 16 };
    r.sesh = { hold, id, left: beer ? state.can : state.cig, t: 0, next: 1.2, takes: 0 };
    v.pending = null; if (round.o?.r === r) round.o = null;   // whatever they were holding out to you, they put away
    if (beer) state.can = 0; else state.cig = 0;
    mate(state, r.id).passed++;
    toast(beer ? `You hand ${r.name} the ${BEERS[id]?.flask ? 'flask' : 'bottle'}.` : `You pass it to ${r.name}.`, 3);
    levelUp(r, bond(state, r.id, beer ? 2 : 1));
  }
  function passBack(v, quiet = false) {
    const r = v.r, p = v.pass, what = p.what ?? 'smoke', beer = what === 'beer';
    const had = beer ? (BEERS[p.id]?.flask ? 1 : 2) / sipsOf(p.id) : SMOKES[p.id]?.vape ? 2 / SMOKES[p.id].drags : 0.2;      // a couple of swigs or hits
    if (!quiet) handOver(r, false, { mine: null });
    const left = !beer && r.sesh?.hold === p.hold && SMOKES[p.id]?.weed ? r.sesh.left : p.left - had;
    v.pass = null; r.sesh = p.was;
    if (going(what)) { if (!quiet) toast(`${r.name} finishes it off for you.`, 3); return; }
    state.now[what] = p.id;
    if (beer) state.can = Math.max(0, left); else state.cig = Math.max(0, left);
    if ((beer ? state.can : state.cig) > 0.02) { inHand(what); if (!quiet) toast(`${r.name} passes it back. “${(beer ? ['Oh, fancy.', 'Bubbles! Cheers to that.', 'Best day ever, honestly.'] : SMOKES[p.id]?.vape ? [SMOKES[p.id].flavour === 'unflavoured' ? 'Smooth. No flavour at all.' : 'Ooh, that flavour.', 'Big cloud. Nice.', 'Sweet. Thanks.'] : ['Good stuff.', 'Oh, that is nice.', 'Whew. Thanks.'])[Math.floor(Math.random() * 3)]}”`, 4); }
    else if (!quiet) { if (beer && !BEERS[p.id]?.flask) state.empties = (state.empties || 0) + 1; toast(`${r.name} ${beer ? `killed the ${BEERS[p.id]?.flask ? 'flask' : 'bottle'}` : SMOKES[p.id]?.vape ? 'hit it till it was done' : 'cashed it'}. “Oops. My bad.”`, 4); }
  }
  // Something handed round to you (sesh.js handRound), taken with ✕.
  function takeRound(r, o, v) {
    meetNow(r);
    if (v) v.lastDo = v.t;
    const theirs = { hold: o.what === 'hit' ? 'joint' : o.what, id: o.what === 'hit' ? 'joint' : prof(r)[o.what], left: 1 };
    if (o.what === 'hit') {
      if (going('smoke')) { toast('You already have one going.', 2); return; }
      stock(state, r, RS(), r.i); const m = mate(state, r.id); m.out.weed = (m.out.weed || 0) + 0.15;
      state.now.smoke = 'joint'; state.cig = 0.35; inHand('smoke'); handOver(r, false, { mine: null, theirs });
      toast(`${r.name} passes you the joint. ${HAND_KEY.smoke} or L3 for a hit, hold for a long one.`, 4);
    } else {
      const a = askFor(state, r, o.what, RS(), r.i);
      if (!a.ok) { toast(`${r.name}: “${a.line}”`, 3); return; }
      if (o.what === 'beer' || o.what === 'smoke' || o.what === 'snack') startBreak(o.what);
      handOver(r, false, { mine: null, theirs });
      toast(`${r.name} hands you ${said(a.t)}.`, 3);
    }
    levelUp(r, bond(state, r.id, 1));
  }
  // Talking to someone (Finn, 2026-12-21: "maybe they just like offer you stuff when you're there. And then there's like an option for
  // things like going on rides ... maybe you could talk to the people"): a card down the left, them in view beside it, with
  // what they just said. Talk is the next thing they say; what you could offer, ask for and swap, and where to ride, are cards of
  // their own, a step back from each. Pass, when you have one going to pass.
  const metAt = new Map();           // rider id -> when you last said hello, so going round the fire isn't a hello each time
  function meetNow(r) { const t = performance.now(); if (t - (metAt.get(r.id) ?? -1e9) > 180e3) meet(r); metAt.set(r.id, t); }
  function talkWith(r) {
    if (versus && versus.kind !== 'hang') return;
    if (!afoot && !hopOff()) return;
    if (versus && versus.r !== r) dropHang();      // on to the next one, no goodbyes: you're all by the same fire
    if (!versus) hangOnFoot(r, hangEnds(r), me.position.x, me.position.z, { quiet: true });
    versus.at = [me.position.x, me.position.z];
    versus.say = null;
    seshCard(versus);
  }
  const nextLine = v => { if (!v.chat.length) v.chat = chatFor(v.r); return v.chat.shift(); };
  function seshCard(v) {
    const r = v.r, P = prof(r), rs = RS(), s = carrying(state, r, rs, r.i), l = level(state, r.id), opts = [];
    const off = comeWith?.(r);                        // off somewhere, and would like company (comealong.js): it is what they say first
    if (off && off.say !== v.off) { v.off = off.say; v.say = off.say; speech.say(r.name, v.say); }
    if (!v.say) { v.say = nextLine(v); speech.say(r.name, v.say); }   // along the bottom, by the card (main.js)
    meetNow(r);
    v.next = v.t + 14;
    const back = owed(state, r.id);
    if (back) { handOver(r, false, { theirs: { hold: 'snack', id: back.id, left: 1 } }); toast(`${r.name} kept you something: ${plain(back)}. It’s in the bag.`, 4); save(); }
    const done = () => { v.lastDo = v.t; }, again = () => seshCard(v), sub = (title, list) => openMenu(title, list, { back: `Back to ${r.name}`, up: again, talk: r });
    if (going('smoke') && smokeKind(state).weed && P.weed && !v.pass)
      opts.push({ label: `Pass the ${smokeKind(state).one.replace(/^an? /, '')}`, note: 'Puff, puff, pass: they take a couple of hits and hand it back', go: () => { done(); passJoint(v); } });
    if (going('smoke') && smokeKind(state).vape && P.smoke && !v.pass)
      opts.push({ label: `Pass ${smokeKind(state).one}`, note: `A couple of hits of ${smokeKind(state).flavour}, and they hand it back`, go: () => { done(); passJoint(v); } });
    if (going('beer') && (BEERS[state.now.beer]?.fizz || BEERS[state.now.beer]?.flask) && P.beer && !v.pass)
      opts.push({ label: `Pass the ${BEERS[state.now.beer].short}`, note: BEERS[state.now.beer].flask ? 'A small sip, and they hand it back' : 'A couple of swigs straight from the bottle, and they hand it back', go: () => { done(); passJoint(v, 'beer'); } });
    const talking = { label: 'Keep talking', note: `${r.name}, from ${P.from}. Into ${P.into}`, go: () => { done(); v.say = null; again(); } };
    const mine = yours(state).slice(0, 9).map(t => {
      const k = keen(P, t);
      return { label: said(t)[0].toUpperCase() + said(t).slice(1), note: k === 2 ? 'Just their thing' : k ? "They'd have one" : `${r.name} doesn't ${t.what === 'beer' ? 'drink' : 'smoke that'}`, go: () => {
        done();
        const res = offerTo(state, r, t, r.i);
        toast(`${r.name}: “${res.line}”`, 4);
        if (!res.ok) { r.gest = 'shrug'; return; }
        handOver(r, true, { mine: t.what === 'weed' ? 'smoke' : t.what });
        if (t.what === 'beer') { r.sesh = { hold: 'beer', id: t.id, left: 1 }; (BEERS[t.id]?.fizz ? sound.cork : sound.can)?.(); }
        else if (t.what === 'smoke') r.sesh = { hold: SMOKES[t.id]?.weed ? 'joint' : 'smoke', id: t.id, left: 1 };
        else if (t.what === 'snack') r.sesh = { hold: 'snack', id: t.id, left: 1 };
        levelUp(r, res.up);
      } };
    });
    const ASK = { beer: 'A beer', smoke: 'A smoke', weed: 'A bit of their weed', snack: 'A snack' }, theirs = [];
    for (const w of ['beer', 'smoke', 'weed', 'snack']) if (P.carry.includes(w))
      theirs.push({ label: ASK[w], note: !(s[w] > 0) ? "They're out" : l < 1 && has(w === 'weed' ? 'smoke' : w) ? 'Get to know them a little first' : `${w === 'weed' ? `${s.weed} g of ${STRAINS_NAME(P, r)}` : `${s[w]}`} on them`, go: () => {
        done();
        if (l < 1 && has(w === 'weed' ? 'smoke' : w)) { toast(`${r.name}: “Ha, you've got your own.”`, 3); return; }
        const a = askFor(state, r, w, rs, r.i);
        if (a.ok) handOver(r, false, { theirs: { hold: w === 'weed' ? 'joint' : w, id: a.t.id, left: 1 } }); else r.gest = 'shrug';
        toast(a.ok ? `${r.name} hands you ${said(a.t)}. “${a.line}”` : `${r.name}: “${a.line}”`, 4);
      } });
    for (const d of trades(state, r, rs, r.i))
      theirs.push({ label: `Swap your ${bare(d.give)} for their ${bare(d.get)}`, note: 'A fair trade, they reckon', go: () => { done(); handOver(r, true); levelUp(r, doTrade(state, r, d, r.i)); toast(`Swapped. ${r.name}: “Pleasure doing business.”`, 3); if (d.give.what === 'beer') r.sesh = { hold: 'beer', id: d.give.id, left: 1 }; } });
    const rides = askRides(r), list = (a, n = 3) => a.slice(0, n).join(', ') + (a.length > n ? ' and more' : '');
    if (rides.length) opts.push({ label: 'Go for a ride', note: rides.map(o => o.short ?? o.label).join(', '), go: () => sub(`Where to with ${r.name}?`, rides) });
    opts.push(askBike(r));
    if (canPlay(state, 'range')) opts.push({ label: 'Shoot cans', note: `${MATCH_SHOTS} shots each, ${r.name} first, most cans down wins · your ${sling().name}`, go: () => { done(); canMatch(v); } });
    if (hasKendama(state) && given(state, 'vids').length) opts.push({ label: 'Film some kendama', note: `You film ${r.name}, or they film you, and watch it back`, go: () => { done(); filmCard(r, null); } });
    if (mine.length) opts.push({ label: 'Offer them something', note: `You have ${list(yours(state).map(said))}`, go: () => sub(`Offer ${r.name}…`, mine) });
    if (theirs.length) opts.push({ label: 'Ask what they have', note: list(theirs.map(o => o.label.toLowerCase()), 4), go: () => sub(`Ask ${r.name} for…`, theirs) });
    opts.unshift(talking);
    if (off) opts.unshift({ label: `Go with ${r.name}`, note: off.note, go: off.go });
    openMenu(`${r.name} <span style="opacity:.6;font-size:14px">${levelName(state, r.id)}</span>`, opts, { back: 'Just hang out', talk: r });
  }
  // Something for a local, or for one who walks the island (likes.js): who: { name, key, took(t, ok), talk() }. false with nothing on you to give.
  const canGive = () => yours(state).some(t => t.what !== 'weed');
  function giveCard(who) {
    const g = giftOf(state, who.key), L = LIKES[who.key], fave = t => g?.fave && [L.snack, L.beer, L.smoke].includes(t.id), never = t => g?.never && t.id === L.never;
    const list = yours(state).filter(t => t.what !== 'weed').sort((a, b) => fave(b) - fave(a)).slice(0, 9);
    openMenu(`Something for ${who.name}?`, [...list.map(t => ({ label: plain(t), note: fave(t) ? 'A favorite' : never(t) ? `${who.name} never has one` : '', go: () => {
      const res = treat(state, who.key, t);
      who.took(t, res.ok);
      if (res.ok && t.what === 'beer') (BEERS[t.id]?.fizz ? sound.cork : sound.can)?.();
      who.says(res.line); save();
    } })), { label: 'Keep talking', note: '', go: who.talk }]);
  }
  const STRAINS_NAME = (P, r) => said({ what: 'weed', id: P.strain ?? (r.i % 34), n: 1 }).replace(/^1 g of /, '');
  // A can shooting match (Finn: "compete at can shooting"): cans set up where you stand, MATCH_SHOTS each, they shoot first (sesh.js
  // hitChance from their aim), then you; most down wins. After it you're still hanging out.
  function canMatch(v) {
    const r = v.r, P = prof(r), hang = v;
    if (r.at) r.at.left = Math.max(r.at.left, 300);   // they see the match out
    versus = { name: r.name, kind: 'cans', skill: P.shoot ?? 0.5, r, done: res => {
      versus = hang; hang.at = [me.position.x, me.position.z]; hang.lastDo = hang.t;
      const m = mate(state, r.id); m.shot++; if (res === 'won') m.won++;
      r.gest = { won: 'shrug', lost: 'cheer', tie: 'laugh' }[res] ?? 'nod';
      setTimeout(() => toast(`${r.name}: “${res === 'won' ? 'Rematch. Later. Definitely later.' : res === 'lost' ? 'Ha! Practice, my friend.' : res === 'tie' ? "A tie! Nobody's buying then." : 'Fair enough, another time.'}”`, 4), 2500);
      levelUp(r, bond(state, r.id, 1));
    } };
    startCans();
    if (mode?.kind !== 'shoot') { versus = hang; return; }       // no room for cans here
    Object.assign(mode, { left: MATCH_SHOTS, hits: 0, theirs: { left: MATCH_SHOTS, hit: 0, t: 2.2, p: hitChance(P) } });
    toast(`${r.name} shoots first: ${MATCH_SHOTS} shots each, most cans down wins.`, 5);
  }
  // from: the hole they're on, so you play the rest of the round together.
  function playWith(rival, kind, done, from = 0) {
    versus = { name: rival.name, skill: rival.skill, kind, done };
    if (kind === 'disc') { useCourse(0); versus.holes = rivalHoles(HOLES.map(h => h.par), rival.skill); startRound(Math.min(from, HOLES.length - 1)); }
    if (kind === 'golf') startGolf(Math.min(from, GOLF_SITES[0].course.holes.length - 1), GOLF_SITES[0], { name: rival.name, skill: rival.skill, ball: 0xffe14a, r: rival });
    if (kind === 'range') {
      const lap = 2.6 * Math.hypot(RANGE.turn[0] - RANGE.mat[0], RANGE.turn[1] - RANGE.mat[1]);
      versus.time = Math.round(lap / (rival.pace * 0.85) + 5 * (5 - 2 * rival.skill) + Math.round((1 - rival.skill) * 2.5 * Math.random()) * MISS);
      startRun();
      toast(`${rival.name} did it in ${clock(versus.time)}. Beat that! Round the red flag and back, then five targets.`, 6);
    }
    if (kind === 'kendama') {
      versus.mosh = 6 + Math.round(rival.skill * 16 + Math.random() * 4);
      startKendama();
      toast(`${rival.name}'s best moshikame today: ${versus.mosh} in a row. Beat it, then put it down (Esc or ◯).`, 6);
    }
  }
  // Your result against theirs (lower is better, unless more), with a line and caps for a win.
  function settle(mine, theirs, more = false, unit = '') {
    if (!versus) return;
    const v = versus, win = more ? mine > theirs : mine < theirs, tie = mine === theirs;
    versus = null;
    const pay = win ? 3 + Math.round(3 * v.skill) : 0, said = `${unit ? `${mine} ${unit} to ${theirs}` : `${clock(mine)} to ${clock(theirs)}`}`;
    if (win) earn(pay, `You beat ${v.name}, ${said}!`);
    else toast(tie ? `A tie with ${v.name}, ${said}.` : `${v.name} wins, ${said}.`, 6);
    v.done?.(win ? 'won' : tie ? 'tie' : 'lost');
  }
  // Left before the end: they shrug and head off.
  function dropHang() { const v = versus; versus = null; closeHang(v); }      // a hang ended with nothing said
  function forfeit() { if (!versus) return; const v = versus; versus = null; closeHang(v); v.done?.('left'); }

  function getOff(kind, extra) {
    Object.assign(bike, { vx: 0, vz: 0, vy: 0 });  // off the bike, it stays where it is left
    tools.visible = false;
    handsOff();
    if (mode?.pitch) pitchOver();
    if (kind !== 'foot') { me.rotation.x = 0; hideCard(); parkNow(); vault = null; chairG.visible = false; if (mode?.kind === 'foot') setFov(58); }
    setRider(false);
    charge = 0; rising = true; wasHeld = true;   // a button still held from getting off does not throw
    mode = { kind, ...extra };
    meIdle();
    firstStrap.visible = false;                  // a hammock strap tied but never hung is put away
    if (ride.lit) { holding = 'smoke'; ride.lit = false; }       // a cigarette smoked riding is still going on foot
    if (ride.shown) { ride.shown = false; meter.style.display = 'none'; }   // the riding meter (the game's own comes back)
    panel.style.display = 'block';
  }
  // The camera's near end (main.js makes it 0.1 m).
  function nearFor(n) { if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } }
  function getOn() {
    if (mode?.taught) { mode.taught = false; coach?.left(); }
    if (mode?.play) { mode.play.stop(); smallDone(); }   // called away off the swing or a kite
    if (bod.stoop?.fn) bod.stoop.fn();             // what you were bending down for is done
    if (mode?.pitch) pitchOver();
    petDone(); bod.stoop = bod.slide = bod.kneel = bod.pet = null; bod.lie = 0;
    if (fg && mode?.friends) { const id = fg.S.id; friendsDone(); club.send({ a: 'leave', id }); }   // walked out of a game with friends
    if (mode?.para) paraAway();                  // taken out of the air (back to the bike, fast travel): the wing is gone
    nearFor(0.1);
    handsOff();
    opening = null;
    footUI(false);
    firstStrap.visible = false;
    ride.lit = mode?.kind === 'foot' && holding === 'smoke' && state.cig > 0;   // a cigarette going as you walk rides on in the hand
    if (mode?.kind === 'foot') {                 // back on: the bike as it was left; the cans put down packed up; the mouse let go
      close = false; gearWas = null;
      if (bike.onStand) sound.kickstand?.(true); rolls = vault = null; setFov(58); bagShow(false); afoot = false; parkPose(null);
      if (ownFire) { ownFire = null; toast('You put the fire out before riding off.', 2.5); }
      packCans();
      if (document.pointerLockElement) document.exitPointerLock?.();
    }
    if (versus && mode?.kind === 'kendama' && versus.kind === 'kendama') settle(mode.moshMost ?? 0, versus.mosh, true, 'moshikame');
    if (versus && VS_KIND[versus.kind] === mode?.kind) forfeit();      // left the game before the end
    if (versus?.kind === 'hang' && (mode?.kind === 'foot' || (!versus.foot && (mode?.kind === 'menu' || mode?.kind === 'break')))) forfeit();   // done hanging out: they ride on (on foot, a card closed keeps the hang)
    const seatWas = afoot && mode?.kind === 'menu' ? mode.seat : null;
    if (mode?.kind === 'shoot') endShooting();
    if (mode?.kind === 'film' || mode?.filmed) film.stop();
    if (mode?.kind === 'kendama') { camera.fov = 58; camera.updateProjectionMatrix(); circleOver(jam.end()); }
    if (mode?.kind === 'fish') fishing.stop();
    if (mode?.kind === 'club') gunClub.stop();
    if (mode?.kind === 'paint') { paint.stop(); if (afoot) stand(...paintSpot()); }   // back by its sign
    held.material.color.setHex(0xf2c531);
    if (mode?.kind === 'golf') { mates.end(); putter.visible = golfBall.visible = golfArrow.visible = false; swingEl.style.display = 'none'; held.visible = true; arm.rotation.set(0, 0, 0); camera.fov = 58; camera.updateProjectionMatrix(); }
    chairG.visible = false;
    tools.visible = false;
    me.visible = discMesh.visible = stoneMesh.visible = beam.visible = spit.visible = stove.visible = kd.visible = saw.visible = mcleod.visible = hammer.visible = axe.visible = wrench.visible = loppers.visible = spade.visible = false;
    if (mode?.kind === 'work') { if (mode.aside) parkPose(null); arm.rotation.set(0, 0, 0); held.visible = true; bar.style.display = beat.style.display = 'none'; }
    for (const sh of Object.values(shelters)) sh.visible = false;
    bedroll.visible = leafBed.visible = false;
    fireG.visible = sitter.visible = false; dusk.style.display = 'none';
    hideDisc();
    if (!cardLast) hideCard();
    cue.style.display = 'none';
    menuEl.style.display = meter.style.display = 'none';
    panel.style.display = bar.style.display = cross.style.display = help.style.display = 'none'; whisper.frame(0, null);
    const boat = mode?.boat;
    mode = null;
    if (boat) { save(); return; }                // fished from the boat: still sitting in it
    if (afoot) { toFoot(me.position.x, me.position.z, me.rotation.y); if (seatWas) resit(seatWas); save(); return; }   // a game played on foot ends standing (a card opened sat down, sat)
    setRider(true);
    save();
  }

  // ---- Disc golf ----
  // A throw: pick a disc, a line (aim and loft), a release angle (hyzer or anhyzer) and backhand or forehand.
  // The gold line shows how that disc flies on that line in still air. Then the throw, Disc Golf Valley's way:
  // pull back (right stick down, or drag the mouse down) as far as the power you want, tip it left or right to
  // curve the throw that way (hyzer or anhyzer, on top of the release angle), and flick it back to throw. Easing
  // the stick back slowly, or dragging back to where you started, puts the throw away. Holding Space or Cross
  // also draws the power, straight. Within PUTT metres of a basket you face it is a putt, with a view, a pull and a sign of its own (putting.js). Wind is
  // new each hole. The basket catches a disc in the chains, spits out one that comes in fast and off the
  // middle, and knocks back one that hits the band, cage or pole.
  // Stepping aside (Finn, 2026-12-21: "you should be able to take steps like side to side a little bit, because sometimes it's easy to
  // get blocked by a tree"): up to ASIDE either side of the lie, square to the line to the basket, so no nearer to it.
  const ASIDE = 1.5, ASIDE_V = 1.2, NEAR_LINE = 10;   // m, m/s; and how much of the flight the dashes out of the hand show, m
  const TIP = 0.6, SCATTER = 0.012;                 // radians of release angle with the pull tipped all the way; aim scatter at full power
  const FLICK = 0.35;                               // s: a pull let go faster than this throws; slower puts it away
  // The mouse pull: press anywhere on the game, drag down for power and sideways to tip, let go to throw.
  const drag = { on: false, x: 0, y: 0, dx: 0, dy: 0 };
  addEventListener('pointerdown', e => { if (mode?.kind === 'disc' && e.button === 0 && !drag.on && !document.pointerLockElement && !e.target.closest?.('button, input, select, .stick')) Object.assign(drag, { on: true, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }); });
  addEventListener('pointermove', e => { if (drag.on && e.pointerId === drag.id) { drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; } });   // by finger: the other thumb may be on the stick
  const dragEnd = e => { if (e.pointerId === drag.id) drag.on = false; };
  addEventListener('pointerup', dragEnd); addEventListener('pointercancel', dragEnd);
  const TAP_IN = 1.5;                               // a disc this close to the basket is tapped in for one more throw
  function line(n, color, opacity, dashed) {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const l = new THREE.Line(g, dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.7, gapSize: 0.45, transparent: true, opacity }) : new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    l.visible = false; l.frustumCulled = false; l.userData.n = 0;
    scene.add(l);
    return l;
  }
  const setLine = (l, pts) => {
    const pos = l.geometry.attributes.position, n = Math.min(pts.length, pos.count);
    for (let i = 0; i < n; i++) pos.setXYZ(i, ...pts[i]);
    pos.needsUpdate = true; l.geometry.setDrawRange(0, n); l.userData.n = n;
    if (l.material.isLineDashedMaterial) l.computeLineDistances();
  };
  const trail = line(200, 0xffffff, 0.75), path = line(160, 0xfacc15, 0.95, true);
  // How hard, where the chains are and which way it bends are on the sign in the corner (discsign.js), for putts and lessons too (Finn, 2026-12-29: "I like the new shot speed thing in the upper right, and the one of the lower left is redundant"). A mouse drag also shows its own line on screen.
  const SVG = 'http://www.w3.org/2000/svg', el = (tag, at, parent) => { const e = document.createElementNS(SVG, tag); for (const k in at) e.setAttribute(k, at[k]); parent?.append(e); return e; };
  const dragSvg = el('svg', { width: '100%', height: '100%' });
  Object.assign(dragSvg.style, { position: 'fixed', inset: 0, pointerEvents: 'none', display: 'none' });
  const dragLine = el('line', { stroke: '#facc15', 'stroke-width': 3, 'stroke-dasharray': '8 5' }, dragSvg), dragStart = el('circle', { r: 6, fill: '#fff' }, dragSvg);
  function drawDrag() {
    dragSvg.style.display = drag.on && mode.pull?.how === 'mouse' ? 'block' : 'none';
    if (drag.on) { dragLine.setAttribute('x1', drag.x); dragLine.setAttribute('y1', drag.y); dragLine.setAttribute('x2', drag.x + drag.dx); dragLine.setAttribute('y2', drag.y + drag.dy); dragStart.setAttribute('cx', drag.x); dragStart.setAttribute('cy', drag.y); }
  }
  // Where the flight line comes down: a ring on the ground. Round the basket, a faint ring at 10 m (inside it, a putt is short).
  const landRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.8, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.85, depthWrite: false }));
  landRing.visible = false;
  scene.add(landRing);
  // The crosshair, in the close view (the setting's default; the settings' "Disc golf flight line" brings back the line):
  // fixed in the middle of the screen. The camera looks the way the disc will leave your hand, so aiming up and down
  // moves the view and the crosshair says where you throw, rather than jumping to where a throw would land.
  const crosshair = document.createElement('div');
  Object.assign(crosshair.style, { position: 'fixed', left: '50%', top: '50%', width: '44px', height: '44px', margin: '-22px 0 0 -22px', pointerEvents: 'none', display: 'none', zIndex: 5 });
  crosshair.innerHTML = '<svg viewBox="-22 -22 44 44" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.2" style="filter:drop-shadow(0 0 1.5px rgba(0,0,0,.8))">'
    + '<circle r="11"/><circle r="2" fill="currentColor" stroke="none"/><path d="M0-21V-14M0 21V14M-21 0H-14M21 0H14"/></svg>';
  const lineView = () => !!state.settings.discLine;
  // The first few metres out of the hand, in the close view (Finn, 2026-12-21: "a few dashed lines for where the disk is going to go
  // just out of the hand, not the full path ... so you can see if it's going to hit a tree or not"): dashes along the flight, red with
  // a red dot on the trunk when it hits something that soon.
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.012, 0.5), new THREE.MeshBasicMaterial({ color: 0xfacc15 }), 12);
  const dashHit = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  dashes.frustumCulled = false; dashes.visible = dashHit.visible = false;
  scene.add(dashes, dashHit);
  const dashAt = new THREE.Object3D();
  function setDashes(pts, hit) {                  // pts close together, from the hand on
    let n = 0, gone = 0, next = 0.6;               // one every 0.95 m
    for (let i = 1; i < pts.length && n < 12; i++) {
      const [x, y, z] = pts[i], [a, b, c] = pts[i - 1];
      gone += Math.hypot(x - a, y - b, z - c);
      if (gone < next) continue;
      next += 0.95;
      dashAt.position.set(x, y, z); dashAt.lookAt(2 * x - a, 2 * y - b, 2 * z - c); dashAt.updateMatrix();
      dashes.setMatrixAt(n++, dashAt.matrix);
    }
    dashes.count = n; dashes.instanceMatrix.needsUpdate = true;
    dashes.material.color.setHex(hit ? 0xef4444 : 0xfacc15);
    if (hit) dashHit.position.set(...hit);
  }
  const circle = line(65, 0xffffff, 0.45);
  function drawCircle(h) {
    setLine(circle, [...Array(65).keys()].map(i => { const a = i / 64 * Math.PI * 2, x = h.basket[0] + Math.sin(a) * 10, z = h.basket[1] + Math.cos(a) * 10; return [x, ground(x, z) + 0.06, z]; }));
    circle.visible = true;
  }
  // The scorecard: the round's own, on paper, at the end of it (with friends, after each hole too). Under par is ringed, over it boxed, as on a real one.
  const card = document.createElement('div');
  Object.assign(card.style, { position: 'fixed', left: '50%', top: '196px', transform: 'translateX(-50%)', padding: '14px 18px 12px', borderRadius: '3px',
    background: '#f4e9cd', color: '#2b1d14', font: '600 16px var(--print)', boxShadow: '0 6px 22px rgba(24,15,9,.4)', rotate: '-.6deg', display: 'none' });
  card.id = 'scorecard';
  document.body.append(dragSvg, card, crosshair);
  // A hobby's words and signs are only up while its frames come: a scene that takes over in the middle of one, or a screen opened on it, has them away, and they are back when it goes on.
  let framed = 0; crosshair.id = 'offaim';
  const awayCss = document.createElement('style'); awayCss.textContent = 'body.away :is(#discsign, #offaim, #offpanel, #offhelp, #offpower, #scorecard) { visibility: hidden !important; }'; document.head.append(awayCss);
  setInterval(() => { document.body.classList.toggle('away', !!mode && HOBBIES.has(mode.kind) && performance.now() - framed > 400); }, 200);
  // Between holes it stays up till you stand at the next tee. A round's last card (`cardLast`) goes by itself after a few seconds, over
  // whatever you do next; any other goes as the game is left, however it is left (getOn), and all of them as another begins (getOff).
  let cardTimer = 0, cardLast = false;
  const hideCard = () => { clearTimeout(cardTimer); cardTimer = 0; cardLast = false; card.style.display = 'none'; };
  const discBar = on => { if (!on) { landRing.visible = dashes.visible = dashHit.visible = false; crosshair.style.display = 'none'; dragSvg.style.display = 'none'; } };
  const hideDisc = () => { sign.hide(); trail.visible = path.visible = circle.visible = false; crosshair.style.display = 'none'; discBar(false); };

  // ---- Throwing in the field: off the bike anywhere, a disc from your bag, thrown from beside the bike for as long
  // as you like. Each throw says how far it went; the longest with each disc is kept (state.fieldBest). ----
  // quick: from walking about (R2 or a click with the disc in hand): the throw starts at once (the button still held draws the
  // power, let go to throw), and once it lands you are walking again.
  function startField(quick = false) {
    const { x, z, yaw } = place(1.2), p = me.position;
    const w = Math.random() ** 2 * 3, a = Math.random() * Math.PI * 2;   // a light breeze, now and then
    const wind = state.wind ? windAt(state.wind, p.x, p.z, exposure(world, p.x, p.z)) : [Math.sin(a) * w, Math.cos(a) * w];
    getOff('disc', { field: true, quick, lie: [x, z], strokes: [], throws: 0, disc: null, wait: 0, hand: 1, bank: 0, wind, said: '', pull: null, tip: 0, pullPower: 0,
      yaw: quick ? footCam : yaw, pitch: quick ? Math.max(0, Math.min(0.5, 0.15 + footPitch * 0.5)) : 0.15, key: null, lineKey: null, puttThrow: false });
    stand(x, z, quick ? footCam : yaw);
    mode.warp = warpOn();
    if (quick) { wasHeld = false; snap = false; }   // the press that raised it draws the power
    beam.visible = circle.visible = false;
  }
  // How far a disc went on after it first touched down, once that is worth saying.
  function ranOn(d) {
    const on = d.landed ? Math.hypot(d.x - d.landed[0], d.z - d.landed[1]) : 0;
    return on < 3 ? '' : `, ${d.rolled ? 'rolled' : 'ran'} on ${US.feet(on)}`;
  }
  // How a throw in the open ended, in words, and kept if it is the longest with that disc.
  function landed(d, far, id = gear.disc) {
    if (d.done === 'water') { sound.plop(1); return `${US.feet(far)}, into the water (you fish it out)`; }
    if (d.done === 'gone') return 'Off the map (another one from the bag)';
    const best = (state.fieldBest ??= {})[id] ?? 0, m = Math.round(far);
    if (m > best) { state.fieldBest[id] = m; if (best) toast(`${US.feet(m)}: your longest with the ${DISCS[id].name}.`, 3); }
    return `${US.feet(m)}${d.done === 'tree' ? ', off a tree' : ''}${ranOn(d)}`;
  }
  function fieldLanded(d, far) {
    mode.wait = 1.8;
    const said = landed(d, far);
    mode.said = d.done === 'water' || d.done === 'gone' ? said : `${said} · ${mode.release}`;
  }

  // ---- The teleport disc (teleport.js): R1 or X with a disc in hand on foot switches it. Normal, a throw is a scout and its line is
  // kept; teleport, you are where the disc stops, and from the scout's spot, looking the same way, it goes down that same line. ----
  const WARP = 0xa78bfa;                             // the disc's colour, and its trail's, while it is set to teleport
  let scout = null;                                  // the last throw on foot: { from, at, yaw, pitch, power, bank, hand, wind, disc, view, far }: from is where you stood, at where the disc left the hand
  const warpOn = () => hasTeleport(state) && !!gear.warp;
  const scouted = () => onLine(scout, me.position.x, me.position.z, footCam, footPitch, gear.disc) ? scout : null;
  function warpSwitch(on = !gear.warp) {
    if (on !== !!gear.warp) gear.lastDisc = on ? gear.disc : 'warp';
    gear.warp = on;
    sound.click?.();
    const same = on && scouted();
    toast(!on ? 'Teleport off: the disc is just a disc.' : same ? `Teleport on: the next throw goes down that same line, ${US.feet(same.far)}.` : 'Teleport on: throw it and you go where it stops. Scout first with a normal throw if you like.', 3);
    save();
  }
  // ---- Any basket, any time (baskets.js): it catches what you throw in the field or on foot, round or no round, and there it lies till you take it out: on foot with the button, on the bike by riding past it.
  let inBaskets = [];                                   // { at: the basket, mesh }
  const inBasket = b => inBaskets.filter(q => q.at === b);
  function strike(d, was) {                          // the basket a disc has just gone into, or null; off the rest of it, it clanks and flies on
    const s = strikes(d, was); if (!s) return null;
    if (s.hit === 'chains') return s.at;
    sound.clank(); if (s.hit === 'spit') sound.chains();
    return null;
  }
  // Caught, a disc is seen to hit the chains and slide down them into the tray.
  const DROP = 0.45, dropping = [];
  function dropIn(mesh, d) { const p = mesh.position, k = 0.35; dropping.push({ mesh, t: 0, to: p.clone(), x: p.x + (d.x - p.x) * k, y: d.y, z: p.z + (d.z - p.z) * k, bank: -(d.bank || 0) * (d.hand || 1) }); mesh.position.set(d.x, d.y, d.z); }
  function dropTick(dt) {
    for (let i = dropping.length; i--;) { const q = dropping[i]; q.t += dt; const u = Math.min(1, q.t / DROP), v = u * u; q.mesh.position.set(q.x + (q.to.x - q.x) * u + 0.02 * Math.sin(u * 22) * (1 - u), q.y + (q.to.y - q.y) * v, q.z + (q.to.z - q.z) * u); q.mesh.rotation.z = q.bank * (1 - u) + 0.35 * Math.sin(u * 14) * (1 - u); if (u >= 1) dropping.splice(i, 1); }
  }
  function chained(at, from, id, stays = true, d = null) {      // in it: the sound, the disc in the tray, and what to say
    const far = Math.hypot(at[0] - from[0], at[1] - from[1]), T = state.things ??= { said: [] };
    sound.chains(); flownOn(far); T.chains = (T.chains ?? 0) + 1; if (far >= 9.1) skill('putt');
    if (stays) {
      const mine = inBasket(at); if (mine.length >= EACH) { scene.remove(mine[0].mesh); inBaskets.splice(inBaskets.indexOf(mine[0]), 1); }
      const n = Math.min(mine.length, EACH - 1), mesh = discLook(DISCS[id].color), [x, y, z, a] = lies(at, n);
      tint(mesh, DISCS[id].color, DISCS[id].glow); mesh.position.set(x, y, z); mesh.rotation.set(0.08 * Math.sin(a), a, 0.08 * Math.cos(a)); inBaskets.push({ at, mesh });
      inBasket(at).forEach((q, i) => { q.mesh.position.y = lies(at, i)[1]; }); if (d) dropIn(mesh, d);
    }
    return `In the chains, from ${US.feet(far)}`;
  }
  function takeOut(b) {
    for (const q of inBasket(b)) { scene.remove(q.mesh); q.mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
    inBaskets = inBaskets.filter(q => q.at !== b); sound.pickup();
  }
  const discsAt = (x, z) => { const b = inBaskets.length ? basketBy(x, z, ARM) : null, n = b ? inBasket(b).length : 0; return n ? { name: 'The basket', label: n > 1 ? `take your ${n} discs` : 'take your disc', say: 'takes the disc out', small: true, go: () => takeOut(b) } : null; };
  // Lets go of the disc on a line { from, at, yaw, pitch, power, bank, hand, wind }.
  // Steps of arm speed (thingtrees.js): on your own throws; never in a game with or against anybody, nor on a putt.
  const armNow = (putt = false) => putt || versus || fg || mode?.friends ? 0 : armOf(state);
  const flownOn = d => { const T = state.things ??= { said: [] }; T.flown = (T.flown ?? 0) + d; };
  function sendOff(o) {
    mode.from = o.from;
    mode.disc = launch('disc', ...o.at, o.yaw, o.pitch, o.power, disc(), { bank: o.bank, hand: o.hand, wind: o.wind, arm: o.arm });
    if (mode.field) mode.disc.last = FLIES;
    discMesh.visible = trail.visible = true;
    tint(discMesh, mode.warp ? WARP : disc().color, !mode.warp && disc().glow); dyed(discMesh, mode.warp ? null : dyeOf(state)); stamped(discMesh, mode.warp ? null : stampOf(state)); beatIn();
    trail.material.color.setHex(mode.warp ? WARP : 0xffffff);
    setLine(trail, [o.at]);
    path.visible = false;
    sound.whoosh();
  }
  // Teleport down the scout's line, with nothing to draw or aim.
  function commitLine(o) {
    startField(true);
    mode.throws = 1; mode.yaw = o.yaw; me.rotation.y = o.yaw;
    sendOff(o);
  }
  // The disc has stopped: you are there, on foot, looking the way it flew.
  function warpTo(d) {
    const yaw = mode.yaw, from = mode.from;
    hideDisc();
    if (arrive(d.x, d.z, d.done, yaw, from, 'disc comes back')) scout = null;
  }
  // You, put down where a disc or a shot ended, walking. Off the map, past the bike's leash or with no room to stand, you stay where you are.
  let jumpHeld = false, warped = -1e9;
  const LEAP = 11;                                   // m/s along the line out of a teleport (a guess)
  function arrive(x, z, done, yaw, from, back) {
    const to = done === 'gone' ? null : landAt(world, x, z), far = Math.hypot(x - from[0], z - from[1]);
    const tied = to && Math.hypot(to.x - bike.x, to.z - bike.z) > leash();
    if (mode.kind === 'club') gunClub.stop();
    if (to && !tied) me.position.set(to.x, ground(to.x, to.z), to.z);
    me.rotation.y = yaw;
    if (mode.kind === 'foot') handsDown(); else getOn();   // walking, from where that is
    footCam = yaw;
    if (!to || tied) { toast(tied ? `Too far from the bike (Settings › Bike comes to you lets you roam). The ${back}.` : done === 'gone' ? `Off the map: the ${back}.` : `No room to stand there: the ${back}.`, 3.5); return false; }
    footPitch = Math.max(-0.25, Math.min(0.25, footPitch));
    sound.warp?.();
    if (done === 'water') sound.plop(1);
    warpRing.position.set(to.x, ground(to.x, to.z) + 0.08, to.z);
    warpT = 0.6;
    if (far >= 100) toast(`${US.feet(far)}.`, 1.5);
    warped = performance.now();
    // Its jump held as you come out: a running leap on along the line (thingtrees.js, the disc's `fore`).
    if (jumpHeld && mode?.kind === 'foot' && done !== 'water' && uses(state, 'disc', 'fore')) {
      walker = Object.assign(createWalker(to.x, me.position.y, to.z), { vx: Math.sin(yaw) * LEAP, vz: Math.cos(yaw) * LEAP, vy: 5.6, air: true, off: 0.2, hopped: true });
      mode.wasJump = true; mode.run = true; sound.whoosh?.();
    }
    return true;
  }
  // ---- Teleport shots (Finn, 2026-12-25: "also maybe teleport with guns"): the same with a rifle, a BB gun, a bow or a slingshot, a switch
  // of its own that stays off till you turn it on: R1 or X while you aim, or the bag. The next shot takes you to where it strikes. ----
  const hasShots = () => SECOND && !BARE && !treeOpen(state, 'sling') || uses(state, 'sling', 'warp');
  const shotWarp = () => hasShots() && !!gear.warpShot;
  // Hits, for the slingshot's small tree (thingtrees.js): how many, the farthest (m), the most in a row.
  function mark(at) {
    const k = gear.marks ??= { n: 0, far: 0, best: 0, row: 0 };
    if (at == null) { k.row = 0; return; }
    k.n++; k.far = Math.max(k.far, Math.round(at * 10) / 10); k.best = Math.max(k.best, ++k.row);
  }
  // Its top skill: over its last 20 yards a shot bends toward what it is going to pass close by (sooner, and it would dig into a rise in between). Only in its flight on foot, never in a match or a race.
  function curveIn(s, things, dt) {
    const v = Math.hypot(s.vx, s.vy, s.vz); if (v < 5) return; let to = null, most = 0.94;
    for (const o of things) { const x = o.x - s.x, y = o.y - s.y, z = o.z - s.z, d = Math.hypot(x, y, z), c = (x * s.vx + y * s.vy + z * s.vz) / (d * v); if (d < 18 && c > most) { most = c; to = [x / d, y / d, z / d]; } }
    if (!to) return; const k = 1 - Math.exp(-14 * dt), a = [s.vx / v + (to[0] - s.vx / v) * k, s.vy / v + (to[1] - s.vy / v) * k, s.vz / v + (to[2] - s.vz / v) * k], n = v / Math.hypot(...a);
    s.vx = a[0] * n; s.vy = a[1] * n; s.vz = a[2] * n;
  }
  function shotSwitch(on = !gear.warpShot) {
    gear.warpShot = on;
    sound.click?.();
    toast(on ? 'Teleport shots on: you go where the shot lands.' : 'Teleport shots off.', 2.5);
    save();
  }
  function shotLanded(s, yaw) {
    const v = Math.hypot(s.vx, s.vz) || 1, hit = s.done === 'hit' || s.done === 'can', short = hit ? 1.5 : 0;   // in front of what it rang, not in it
    arrive(s.x - s.vx / v * short, s.z - s.vz / v * short, s.done, yaw, s.from, 'shot takes you nowhere');
  }
  const warpRing = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: WARP, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  let warpT = 0, onPad = false;                      // onPad: a controller was used last, for the bag's words
  warpRing.visible = false;
  scene.add(warpRing);
  function warpGlow(dt) {                             // a ring opening out on the ground where you arrived
    if (warpT <= 0) return;
    warpT -= dt;
    const u = 1 - Math.max(0, warpT) / 0.6;
    warpRing.visible = warpT > 0;
    warpRing.scale.setScalar(0.5 + 2 * u);
    warpRing.material.opacity = 0.9 * (1 - u);
  }

  // Somebody teaching at hole 1's tee (year/disclesson.js, Story mode): the throws are practice, from the tee or a few steps off the basket, and nothing is counted till they are done.
  // coach: { wants(), begin(), threw(r), skip(), left(), from }. mode.taught: it is going on, and the round's own words keep quiet.
  let coach = null;
  function practise() {                             // stood where the next one is thrown from; when there is none, next to whoever taught you, or off on the round
    const h = HOLES[0], from = coach.from;
    discMesh.visible = trail.visible = false; mode.throws = 0;
    if (from === null) {
      mode.taught = false; mode.lie = [...h.tee];
      if (mode.skipped) return toHole(true);
      stand(...h.tee, mode.yaw); getOn(); return;
    }
    if (from === 'tee') mode.lie = [...h.tee];
    else {                                          // on the tee's side, or as near to it as there is open ground
      const back = Math.atan2(h.tee[0] - h.basket[0], h.tee[1] - h.basket[1]), at = a => [h.basket[0] + Math.sin(back + a) * from, h.basket[1] + Math.cos(back + a) * from];
      const open = p => !world.blocked(p[0], p[1], 0.4) && world.surfaceAt(p[0], p[1]) !== 'water';
      mode.lie = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1].map(at).find(open) ?? at(0);
    }
    toHole(false);
  }
  // The same for a lesson of the apple tree's (school.js): how a throw went, for whoever is teaching it.
  function told(chains, far, power = 1, m, d = null) {
    const h = m.kind === 'disc' && !m.field ? HOLES[m.hole] : null, a = m.from, b = h && [h.basket[0] - a[0], h.basket[1] - a[1]], out = b && Math.hypot(...b);
    window.school?.threw?.({ in: chains, far, power, hand: m.hand ?? 1, pitch: m.pitch, bank: m.tipped ?? 0, tree: d?.done === 'tree' || !!d?.hitTree, putt: !!m.puttThrow, out, past: d && b ? ((d.x - a[0]) * b[0] + (d.z - a[1]) * b[1]) / out - out : 0 });
  }
  const thrown = inside => {                        // what the last one was, for the teacher
    const h = HOLES[0], a = mode.from, d = [h.basket[0] - a[0], h.basket[1] - a[1]], far = Math.hypot(...d), w = mode.aimed - Math.atan2(d[0], d[1]), at = discMesh.position;
    coach.threw({ off: Math.atan2(Math.sin(w), Math.cos(w)), power: mode.threw.power, bank: mode.tipped, in: inside, past: ((at.x - a[0]) * d[0] + (at.z - a[1]) * d[1]) / far - far });
    mode.next = 'taught'; mode.wait = inside ? 2 : 1.3;
  };

  function startRound(first) {
    const h = HOLES[first], d = Math.hypot(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]) || 1, ux = (h.basket[0] - h.tee[0]) / d, uz = (h.basket[1] - h.tee[1]) / d;
    park(h.tee[0] - ux * 3 - uz * 1.5, h.tee[1] - uz * 3 + ux * 1.5);   // behind you and off to the side away from the camera
    getOff('disc', { first, hole: first, strokes: [], throws: 0, lie: [...h.tee], disc: null, wait: 0, hand: 1, bank: 0, wind: [0, 0], said: '', pull: null, tip: 0, pullPower: 0 });
    if (first === 0 && !versus && !COURSE && coach?.wants()) { mode.taught = true; coach.begin(); return practise(); }
    toHole(true);
  }
  // Stands at the lie, facing the basket. A new hole brings the wind as it is at that tee just then (the same breeze
  // the bike rides in, sheltered by the trees round the tee and caught at its gust), held for the hole.
  function toHole(fresh) {
    const h = HOLES[mode.hole];
    if (fresh) mode.wind = state.wind ? windAt(state.wind, h.tee[0], h.tee[1], exposure(world, h.tee[0], h.tee[1])) : [0, 0];
    // On each new hole, the camera flies from over the basket back to the tee while the hole's number, length and par show.
    mode.fly = fresh ? { t: 0, len: Math.min(3.6, 2 + h.length / 60) } : null;
    mode.yaw = fresh && h.via ? h.aim : Math.atan2(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]);   // off the tee of a hole that bends, down its fairway
    const putt = Math.hypot(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]) <= PUTT;
    mode.pitch = 0.15;
    if (putt) mode.bank = 0;
    mode.key = mode.lineKey = null;
    mode.puttThrow = false;
    stand(...mode.lie, mode.yaw);
    mode.putt = putt; mode.at = putt ? h.basket : null;
    aimAt(...h.basket);
    if (putt) atChains(h.basket);
    beam.position.set(h.basket[0], ground(...h.basket) + 20, h.basket[1]);
    beam.visible = true;
    trail.visible = false;
    drawCircle(h);
    if (!cardTimer) hideCard();
  }
  const word = (n, par) => n === 1 ? 'Ace' : ['Albatross', 'Eagle', 'Birdie', 'Par', 'Bogey', 'Double bogey'][n - par + 3] ?? `${n - par} over`;
  function holed(extra, how) {
    const h = HOLES[mode.hole], n = mode.throws + extra, diff = n - h.par;
    mode.strokes.push(n);
    for (const r of new Set(COURSE ? [rec()] : [rec(), state])) (r.discHoles ??= {})[mode.hole] = Math.min(r.discHoles[mode.hole] ?? Infinity, n);
    did('discgolf', 1, COURSES[COURSE].name || 'Disc golf');   // awards.js: today's sheet, trophies, the record by map
    if (how !== 'tap') sound.chains();
    holeSaid(n, h.par, how === 'tap' ? 'Tapped in' : (how ?? '').replace(/!$/, ''));
    if (diff < 0) earn(n === 1 ? 10 : 1 - diff, n === 1 ? 'An ace!' : 'Under par.');
    mode.wait = 2.6;
    if (mode.friends) return friendSend('in', { n });
    mode.next = mode.hole + 1 < HOLES.length ? 'hole' : 'done';
  }
  // A hole done, on the line at the top: how it went, and the round so far, against whoever is playing you too.
  function holeSaid(n, par, how) {
    const golf = mode.kind === 'golf', holes = golf ? site.course.holes : HOLES, to = mode.first + mode.strokes.length, sum = l => l.reduce((a, b) => a + b, 0), vs = sum(mode.strokes) - sum(holes.slice(mode.first, to).map(h => h.par));
    const them = versus?.holes && versus.kind === mode.kind ? golf && versus.holes[to - 1] == null ? `${versus.name} is still putting` : `you ${sum(mode.strokes)}, ${versus.name} ${sum(versus.holes.slice(mode.first, to))}` : '';
    mode.told = `${n === 1 && golf ? 'Hole in one' : word(n, par)}${n <= par ? '!' : ''}\n${[how, mode.strokes.length > 1 || them ? them || `${vs === 0 ? 'level' : vs > 0 ? `${vs} over` : `${-vs} under`} after ${mode.strokes.length}` : ''].filter(Boolean).join(' · ')}`.trimEnd();
    mode.toldT = 4;
  }
  function showCard(final) {
    const golf = mode.kind === 'golf', HOLES_ = golf ? site.course.holes : HOLES, bests = golf ? golfRec().holes : rec().discHoles, bestRound = golf ? golfRec().best : rec().discBest;
    const pals = mode.friends ? fg.S : null, holes = HOLES_.map((h, i) => i).slice(mode.first, pals ? pals.count : undefined), cell = 'padding:3px 7px;text-align:center;min-width:18px;';
    const colour = (n, par) => n == null ? '' : n < par ? `box-shadow:inset 0 0 0 ${n < par - 1 ? 3 : 1.5}px #c2412a;border-radius:50%;` : n === par ? '' : `box-shadow:inset 0 0 0 ${n > par + 1 ? 3 : 1.5}px #2b1d14;`;
    const row = (name, f, total) => `<tr><td style="${cell}text-align:left;opacity:.8">${name}</td>${holes.map(i => f(i)).join('')}<td style="${cell}border-left:1.5px solid #2b1d14">${total}</td></tr>`;
    const mine = mode.strokes, total = mine.reduce((a, b) => a + b, 0), par = holes.slice(0, mine.length).reduce((n, i) => n + HOLES_[i].par, 0), vs = total - par;
    card.innerHTML = `<table style="border-collapse:collapse">`
      + row('Hole', i => `<td style="${cell}opacity:.8">${i + 1}</td>`, 'Tot')
      + row('Par', i => `<td style="${cell}opacity:.8">${HOLES_[i].par}</td>`, holes.reduce((n, i) => n + HOLES_[i].par, 0))
      + (pals ? pals.players.map(p => { const got = pals.score[p.id] ?? [], sum = got.reduce((a, b) => a + b, 0);
          return row(p.id === club.me() ? 'You' : esc(p.name), i => `<td style="${cell}${colour(got[i], HOLES_[i].par)}">${got[i] ?? '·'}</td>`, sum); }).join('') : '')
      + (pals ? '' : row('You', i => { const n = mine[i - mode.first]; return `<td style="${cell}${colour(n, HOLES_[i].par)}">${n ?? '·'}</td>`; }, `${total} <span style="opacity:.75">(${vs === 0 ? 'E' : vs > 0 ? '+' + vs : vs})</span>`))
      + (versus?.holes && versus.kind === (golf ? 'golf' : 'disc') ? row(versus.name, i => { const k = i - mode.first, n = k < mine.length ? versus.holes[i] : null;
          return `<td style="${cell}${colour(n, HOLES_[i].par)}">${n ?? '·'}</td>`; }, versus.holes.slice(mode.first, mode.first + mine.length).reduce((a, b) => a + b, 0)) : '')
      + row('Best', i => `<td style="${cell}opacity:.6">${bests?.[i] ?? '·'}</td>`, bestRound ?? '·')
      + `</table>${final ? `<div style="text-align:center;margin-top:8px;font:900 italic 24px/1 var(--decal);text-transform:uppercase">${final}</div>` : ''}`;
    card.style.display = 'block';
    clearTimeout(cardTimer);
    cardLast = !!final;
    cardTimer = final || pals ? setTimeout(hideCard, final ? 7000 : 5000) : 0;
  }
  function finishRound() {
    const total = mode.strokes.reduce((a, b) => a + b, 0), par = HOLES.slice(mode.first).reduce((n, h) => n + h.par, 0), vs = total - par;
    const full = mode.first === 0, best = rec().discBest, wild = COURSES[COURSE].wild;
    const said = `${total} throws, ${vs === 0 ? 'level par' : vs > 0 ? `${vs} over par` : `${-vs} under par`}`;
    if (wild) { rec().discBest = Math.min(best ?? Infinity, total); wildDone(COURSES[COURSE], vs <= 0, said, 'Make par'); }
    else if (full) {
      rec().discBest = Math.min(best ?? Infinity, total);
      earn(best == null ? 5 : total < best ? 3 : 1, `Round done: ${said}.${best == null ? '' : total < best ? ' A new best.' : ` Your best is ${best}.`}`);
    } else toast(`Done: ${said}. Start from hole 1 for a round that counts.`, 6);
    showCard(wild ? (vs <= 0 ? 'Par made!' : 'Make par for the part left here.') : full ? (best == null || total < best ? 'A new best round!' : `Round done. Best ${rec().discBest}.`) : 'Start from hole 1 for a round that counts.');
    if (full && !wild && onNow(state)) { const y = giveStamp(state); if (y != null) setTimeout(() => toast(`The weekend round’s tour stamp, on your ${DISCS[state.gear.disc]?.name ?? 'disc'}: ${STAMP_NAMES[y % STAMPS.length]}, for this year only.`, 6), 6500); }
    if (versus?.kind === 'disc') settle(total, versus.holes.slice(mode.first).reduce((a, b) => a + b, 0), false, 'throws');
    park(mode.lie[0] + 1.5, mode.lie[1]);
    getOn();
  }
  // How a throw with the current line would fly in still air: the points of its flight, and, for short throws,
  // the power (0..1 of the bar) at which it reaches the basket's distance at the height of the middle of the chains.
  // The putt as it is aimed now, leant by `bank`: the line and loft that take it to where the target is (putting.js).
  const puttNow = bank => { const [x, z, up] = letGo(), from = [x, me.position.y + up, z], o = { bank, hand: mode.hand, wind: mode.wind }; return { from, o, s: sight(from, aimLook().toArray(), disc(), o) }; };
  function preview(putt, left, fresh) {
    const p = me.position, by = mode.field && !mode.warp ? ahead(p.x, p.z, mode.yaw, 40) : null, h = mode.field ? by && { basket: by.at } : HOLES[mode.hole], o = { bank: mode.bank + -mode.tip * TIP * mode.hand, hand: mode.hand, arm: armNow(putt) };
    const chains = h ? ground(...h.basket) + 1.05 : 0;
    if (by) left = by.d;                            // in the field, the gold mark is for the basket you face
    let landed = null, passes = null;
    if (putt && fresh) { mode.sight = puttNow(o.bank); const S = mode.sight; mode.zone = good(S.from, S.s, disc(), S.o, mode.at, ground(...mode.at), world); }
    const S = putt ? mode.sight : null, near = [], [rx, rz, up] = letGo(), short = Math.min(NEAR_LINE, left * 0.4);
    let hit = null;
    const go = (power, pts) => {
      const d = S ? launch('disc', ...S.from, S.s.yaw, S.s.pitch, powerOf(S.s, power), disc(), S.o) : launch('disc', rx, p.y + up, rz, mode.yaw, mode.pitch, power, disc(), o);
      let at = -Infinity;
      for (let k = 0, was = [d.x, d.y, d.z]; !step(d, 1 / 120, world) && !d.landed && k < 1500; k++) {
        if (S && basket(d, was, mode.at[0], ground(...mode.at), mode.at[1])) break;      // the putt as far as the basket
        was = [d.x, d.y, d.z];
        if (pts && k % 6 === 0) pts.push([d.x, d.y, d.z]);
        if (pts && !hit && Math.hypot(d.x - rx, d.z - rz) <= short) { near.push([d.x, d.y, d.z]); if (d.hitTree) hit = [d.x, d.y, d.z]; }
        if (at === -Infinity && Math.hypot(d.x - p.x, d.z - p.z) >= left) { at = d.y; if (pts) passes = [d.x, d.y, d.z]; else break; }
      }
      if (pts) { pts.push([d.x, d.y, d.z]); landed = d.landed ?? null; }
      return at;                                    // its height as it passes the basket's distance
    };
    let need = S ? MARK : mode.need;
    if (fresh && !S) {                                    // the chains power only changes with the line, not with the pull
      need = null;
      if (left <= 40 && go(1) >= chains) {
        let lo = 0, hi = 1;
        for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (go(mid) < chains) lo = mid; else hi = mid; }
        need = hi;
      }
    }
    const pts = [];
    go(mode.pull ? Math.max(0.02, mode.pullPower) : need ?? 1, pts);
    return { pts, need, near, hit, lands: landed && Math.hypot(landed[0] - p.x, landed[1] - p.z), at: landed, passes };
  }
  function drawDisc(d, dt, discMesh_ = discMesh, trail_ = trail) {   // the disc in the air, and the line it leaves
    const t = d.done ? 0 : d.owed, yaw = d.vx || d.vz ? Math.atan2(d.vx, d.vz) : discMesh_.rotation.y, up = Math.min(1, (d.edge || 0) / 0.3);   // up: rolling on its edge
    const s = Math.sin(yaw), c = Math.cos(yaw), tilt = (x, z) => d.slide ? Math.atan(ground(d.x + x * 0.2, d.z + z * 0.2) - ground(d.x - x * 0.2, d.z - z * 0.2)) * 1.2 : 0;   // down, it lies along the ground
    discMesh_.position.set(d.x + d.vx * t, d.y + d.vy * t + 0.02 + 0.1 * up, d.z + d.vz * t);
    discMesh_.rotation.set(-tilt(s, c), yaw, d.slide ? tilt(c, -s) * (1 - up) + (d.side ?? 0) * 1.35 * up : -d.bank * d.hand, 'YXZ');
    discMesh_.userData.spin.rotation.y -= d.hand * Math.min(40, 3 + Math.hypot(d.vx, d.vz) * 1.6) * dt;   // clockwise from above on a backhand; slower as it slows
    const n = trail_.userData.n, pos = trail_.geometry.attributes.position;
    if (!d.slide && n < pos.count) { pos.setXYZ(n, d.x, d.y, d.z); pos.needsUpdate = true; trail_.geometry.setDrawRange(0, n + 1); trail_.userData.n = n + 1; }
  }
  // A frame of a disc's flight, bounces and all, in steps of TICK; each(was) after every step, until it says true.
  function flyOn(d, dt, each) {
    for (d.owed = (d.owed ?? 0) + dt; d.owed >= TICK && !d.done; d.owed -= TICK) {
      const was = [d.x, d.y, d.z], hits = d.hits;
      step(d, TICK, world);
      if (!d.theirs) throughRing(d, was);
      if (d.hits !== hits && d.thump > 1) { const on = world.surfaceAt(d.x, d.z); sound.skip(Math.min(1, d.thump / 7), on === 'rock' || on === 'road'); }
      if (each(was)) { d.owed = 0; return; }
    }
  }
  function discFrame(dt, aim) {
    jumpHeld = !!aim.jump;
    const h = mode.field ? null : HOLES[mode.hole], by = h ? ground(...h.basket) : 0;   // in the field there is no basket
    if (mode.friends && friendDisc(dt)) return;     // somebody else's throw, or a moment after yours
    if (mode.taught && aim.b && !mode.wasB && !mode.disc && mode.wait <= 0) { mode.wasB = aim.b; mode.skipped = true; coach.skip(); return practise(); }   // the same button is off with the lesson
    const free = !mode.taught && !mode.disc && !(mode.wait > 0) && !mode.pull, turned = hotWheel; hotWheel = 0;
    if (free && (aim.b && !mode.wasB || turned)) takeDisc(after(discRow(), discNow(), turned < 0 ? -1 : 1));   // △, 2 or the mouse wheel: the next disc in the bag
    if (free && r1Tap) takeDisc(back(discRow(), discNow(), gear.lastDisc));                                       // R1 tapped: the one you had before (held: the bag, `dip`)
    mode.wasB = aim.b;
    if (mode.careful) {                              // L2 or the right button let go, with nothing drawn or in the air: walking again
      const on = !!(aim.l2 || mouseAim);
      if (!on && !mode.pull && !mode.disc && mode.wait <= 0 && !mode.throws) { const y = mode.yaw; getOn(); footCam = y; return; }
    }
    if (!mode.pull && swing > 0) swing = Math.max(0, swing - dt);
    // From walking about, a throw never holds you: walk, or let L2 go, and you are off, with the disc still on its way. L2 kept down, you watch it land and aim the next.
    if (mode.quick && !mode.warp && !(swing > 0.05) && (mode.disc || mode.wait > 0) && (Math.hypot(aim.x || 0, aim.y || 0) > 0.5 || mode.careful && !(aim.l2 || mouseAim))) return walkOff();
    // A basket within PUTT is putted at: the hole's, or thrown from anywhere the one you face (kept while you pull, and till you look well away).
    if (!mode.disc && mode.wait <= 0 && !mode.pull) { const near = !h && !mode.warp && ahead(me.position.x, me.position.z, mode.yaw, PUTT, mode.at ? 0.45 : 0.25), was = mode.at; mode.at = h ? Math.hypot(mode.lie[0] - h.basket[0], mode.lie[1] - h.basket[1]) <= PUTT ? h.basket : null : near ? near.at : null; if (mode.at !== was) { mode.key = mode.lineKey = null; if (!h) { mode.putt = !!mode.at; if (mode.at) atChains(mode.at); else mode.pitch = 0.15; } } }
    const at = mode.at, putt = !!at, left = h ? Math.hypot(mode.lie[0] - h.basket[0], mode.lie[1] - h.basket[1]) : at ? Math.hypot(me.position.x - at[0], me.position.z - at[1]) : Infinity;
    if (!mode.disc && mode.wait <= 0) mode.putt = putt;
    if (h && !mode.taught && aim.inward && aim.pad && !mode.wasL1 && !mode.disc && !(mode.wait > 0) && !mode.pull && !mode.fly) mode.fly = { t: 0, len: Math.min(3, 1.6 + h.length / 60) };   // L1: the hole from above once more
    mode.wasL1 = aim.inward;
    if (mode.fly) { sign.hide(); return flyover(dt, aim, h); }
    if (mode.wait > 0) {                          // a pause to see where it went
      discBar(false);
      if ((mode.wait -= dt) <= 0) {
        if (mode.careful && (aim.l2 || mouseAim) && !mode.warp) { discMesh.visible = trail.visible = false; mode.key = null; return; }
        if (mode.quick) { const y = mode.yaw; discMesh.visible = trail.visible = false; hideDisc(); getOn(); footCam = y; me.rotation.y = y; return; }   // walking about again
        if (mode.field) { discMesh.visible = trail.visible = false; mode.key = null; stand(me.position.x, me.position.z, mode.yaw); return; }   // the disc back in your hand, where you had stepped to
        if (mode.next === 'taught') { mode.next = null; return practise(); }
        if (mode.next === 'done') return finishRound();
        const fresh = mode.next === 'hole';
        if (fresh) { mode.hole++; mode.throws = 0; mode.lie = [...HOLES[mode.hole].tee]; }
        mode.next = null;
        discMesh.visible = false;
        toHole(fresh);
      }
    } else if (mode.disc) {
      const d = mode.disc;
      let inside = false, into = null;
      if (mode.warp && canSteer(state) && Math.hypot(aim.x || 0, aim.y || 0) > 0.12 && steer(d, aim.x || 0, aim.y || 0, dt)) {   // the camera behind it comes round with it
        const w = Math.atan2(d.vx, d.vz) - mode.yaw; mode.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 5);
      }
      flyOn(d, dt, was => {
        const at = mode.friends ? null : dares.flew(d, was, [d.x, d.y, d.z], mode.from, true);   // a dare's bell, screen or ring (dares.js)
        if (at) { sound.clank(); if (at.kind === 'hit') Object.assign(d, { hitTree: true, slide: false, edge: 0, vx: d.vx * -0.15, vy: Math.min(0, d.vy), vz: d.vz * -0.15 }); }
        if (!mode.friends && !d.done && !d.slide && small?.flew?.(d, was)) { Object.assign(d, { hitTree: true, done: 'ground' }); return true; }      // a town's own basket (hobbyTown.js)
        if (mode.field && (into = strike(d, was))) return true;
        const hit = !h || d.done || d.slide ? null : basket(d, was, h.basket[0], by, h.basket[1]);
        if (hit === 'chains') return inside = true;
        if (hit) {
          sound.clank();
          if (hit === 'spit') sound.chains();
          toast({ spit: 'Spit out of the chains!', band: 'Off the top band.', cage: 'Off the cage.', pole: 'Off the pole.' }[hit], 2);
        }
      });
      if (into) {
        const from = mode.from, warp = mode.warp, said = chained(into, from, gear.disc, !warp, d), far = Math.hypot(into[0] - from[0], into[1] - from[1]);
        mode.disc = null; discMesh.visible = false; mode.said = said.replace(', ', ' · '); if (scout) scout.far = Math.round(far);
        told(true, far, mode.threw?.power, mode);
        if (warp) return warpTo(Object.assign(d, { done: 'ground' }));
        mode.wait = 1.8; return;
      }
      if (inside) {
        mode.disc = null;
        discMesh.position.set(h.basket[0] + (d.x - h.basket[0]) * 0.5, by + BASKET.tray + 0.05, h.basket[1] + (d.z - h.basket[1]) * 0.5);
        discMesh.rotation.set(0, 0, 0); dropIn(discMesh, d);
        if (mode.taught) { sound.chains(); return thrown(true); }
        const far = Math.hypot(h.basket[0] - mode.from[0], h.basket[1] - mode.from[1]);
        if (far >= 9.1) skill('putt');
        told(true, far, mode.threw?.power, mode);
        return holed(0, far > PUTT ? `Chains from ${US.feet(far)}!` : far > 8 ? 'Chains!' : '');
      }
      drawDisc(d, dt);
      if (d.done) {
        mode.disc = null;
        const far = Math.hypot(d.x - mode.from[0], d.z - mode.from[1]);
        flownOn(far);
        if (d.done === 'ground') dares.rest(d.x, d.z, mode.from);
        if (mode.hand > 0 ? far >= 45.7 : far >= 36.6) skill(mode.hand > 0 ? 'back' : 'fore');   // 150 ft, 120 ft (skills.js)
        if (mode.taught) return thrown(false);
        told(false, far, mode.threw?.power, mode, d);
        if (mode.warp) return warpTo(d);
        if (mode.field) { if (scout) scout.far = Math.round(far); fieldLanded(d, far); }
        else if (d.done === 'water' || d.done === 'gone') {
          if (d.done === 'water') sound.plop(1);
          mode.throws++;
          mode.said = `${d.done === 'water' ? 'In the water' : 'Out of bounds'} · one throw penalty, again from where you were`;
        } else {
          mode.lie = [d.x, d.z];
          mode.said = `${US.feet(far)}${ranOn(d)} · ${mode.release}`;
          if (Math.hypot(d.x - h.basket[0], d.z - h.basket[1]) < TAP_IN) return holed(1, 'tap');
        }
        mode.wait = 1.3;
        if (mode.friends) friendSend('lie', { x: mode.lie[0], z: mode.lie[1], n: mode.throws });
      }
    } else if (discThrow(dt, aim, putt)) {
      const { power: pull, tip } = mode.threw, p = me.position, [rx, rz, up] = letGo(), bank = mode.bank - tip * TIP * mode.hand;
      const deg = Math.round(Math.abs(bank) * 57.3);
      mode.release = `${Math.round(pull * 100)}% power, ${deg < 2 ? 'flat' : `${bank > 0 ? 'hyzer' : 'anhyzer'} ${deg}°`}`;
      mode.throws++;
      mode.puttThrow = putt; mode.aimed = mode.yaw; mode.tipped = bank;
      // A little scatter off the aim, more the harder you throw.
      const off = (Math.random() + Math.random() - 1) * SCATTER * pull * (putt ? 0.5 : 1) * shake(state);   // steadier after a cigarette, wilder after a beer
      const S = putt ? puttNow(bank).s : null, o = { from: [p.x, p.z], at: [rx, p.y + up, rz], yaw: (S?.yaw ?? mode.yaw) + off, pitch: S?.pitch ?? mode.pitch, power: S ? powerOf(S, pull) : pull, bank, hand: mode.hand, wind: mode.wind, arm: armNow(putt) };
      sendOff(o); mode.bank = 0;                   // the next one starts flat: a tilt set on the d-pad is this throw's only
      if (mode.field) { scout = { ...o, disc: gear.disc, view: [mode.yaw, footPitch], far: 0 }; }
      if (mode.friends) club.send({ show: { k: 'disc', disc: gear.disc, p: [rx, p.y + up, rz, o.yaw, o.pitch, o.power, bank, mode.hand] } });
    }
    // The flight line for the current aim, worked out again when the aim changes (at most ten times a second).
    if (!mode.disc && mode.wait <= 0 && (!putt || mode.at)) {                          // (the next hole's tee is no putt, whatever this one was)
      // Worked out again when anything changes, at most 25 times a second; the chains power only when the line itself changes.
      const lineKey = [mode.yaw, mode.pitch, me.position.x, me.position.z, mode.bank, mode.hand, gear.disc, putt, Math.round(mode.tip * 25)].map(v => typeof v === 'number' ? v.toFixed(3) : v).join();
      const key = lineKey + (mode.pull ? Math.round(mode.pullPower * 60) : -1);
      mode.since = (mode.since ?? 0) + dt;
      if (key !== mode.key && mode.since > 0.04) {
        const fresh = lineKey !== mode.lineKey;
        mode.key = key; mode.lineKey = lineKey; mode.since = 0;
        const { pts, near, hit, need, lands, at } = preview(putt, h ? Math.hypot(h.basket[0] - me.position.x, h.basket[1] - me.position.z) : left, fresh); mode.arc = pts;
        setLine(path, pts); setDashes(near, hit);
        mode.hits = hit && Math.hypot(hit[0] - me.position.x, hit[2] - me.position.z);
        mode.need = need; mode.lands = lands;
        if (at) landRing.position.set(at[0], ground(...at) + 0.05, at[1]);
      }
      const line = lineView() && !putt, into = putt && mode.zone && (!mode.pull || mode.pullPower >= mode.zone[0] - 0.01 && mode.pullPower <= mode.zone[1] + 0.01);
      crosshair.style.color = into ? mode.pull ? '#7ee787' : '#facc15' : putt ? '#fdf3da' : '#facc15';
      path.visible = line;
      landRing.visible = line && !!mode.lands;
      crosshair.style.display = line ? 'none' : 'block';
      dashes.visible = !line && !putt; dashHit.visible = !line && mode.hits != null;
      drawDrag();
      signNow(dt, { hand: mode.hand, bank: mode.bank - (mode.tip || 0) * TIP * mode.hand, pull: mode.pull ? mode.pullPower : null, need: mode.need ?? null, goal: h ? left : null, putt: putt ? { arc: mode.arc, from: [me.position.x, me.position.z], at, y: ground(...at), left, zone: mode.zone, tip: mode.tip || 0, into } : null });
    } else { sign.hide(); path.visible = landRing.visible = dashes.visible = dashHit.visible = false; crosshair.style.display = 'none'; dragSvg.style.display = 'none'; }
    // The camera: behind your shoulder while you aim, then after the disc. Putting, it drops to your eyes and
    // zooms in on the basket (the basket about a quarter of the screen high), and stays there while the putt flies.
    const fx = Math.sin(mode.yaw), fz = Math.cos(mode.yaw), p = me.position;
    const gone = !!mode.disc || mode.wait > 0;       // thrown: the arm goes through, then waits
    if (gone) meDo.moving = 0;
    meDo.throws = { hand: mode.hand, pull: mode.pullPower || 0, thru: gone ? 1 - swing / 0.25 : 0, bank: mode.bank - (mode.tip || 0) * TIP * mode.hand, disc: !gone };
    wearDisc(grip);
    const view = (mode.disc || mode.wait > 0 ? mode.puttThrow : putt) && mode.next !== 'hole' && mode.next !== 'done' || mode.puttThrow && mode.wait > 0;
    me.visible = !view; beam.visible = !!h && !view;
    const fov = view ? Math.max(24, Math.min(58, 4 * Math.atan(1.5 / Math.max(1, left)) * 57.3)) : aim.l2 && !mode.careful && !gone ? 30 : 58;   // L2 at a tee: a closer look
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
    if (view) {
      const from = [p.x - fx * 0.3, p.y + 1.6, p.z - fz * 0.3];
      follow(...from, aimLook(), dt); puttHand(dt, left, gone);
    } else if (mode.warp && mode.disc) {            // teleport, in either view: along behind the disc, so you are already there when it stops
      const d = mode.disc, back = Math.min(5, 1.2 + 0.35 * Math.hypot(d.x - mode.from[0], d.z - mode.from[1]));
      if (fp()) me.visible = false;
      follow(d.x - fx * back, d.y + 0.4 + back * 0.35, d.z - fz * back, discMesh.position, dt * 2);
    } else if (fp()) {                             // first person: from your eyes, then watching the disc go from where you threw
      const e = eye();
      if (mode.disc) follow(e.x, e.y, e.z, discMesh.position, dt);
      else follow(e.x, e.y, e.z, aimLook(), dt);
    } else if (mode.disc) follow(mode.disc.x - Math.sin(mode.yaw) * 6, mode.disc.y + 3, mode.disc.z - Math.cos(mode.yaw) * 6, discMesh.position, dt);
    else if (lineView()) follow(p.x - fx * 3.6 + fz * 0.6, p.y + 2.1, p.z - fz * 3.6 - fx * 0.6, new THREE.Vector3(p.x + fx * 12, p.y + 1 + mode.pitch * 14, p.z + fz * 12), dt);
    else follow(...closeCam(p, fx, fz), aimLook(), dt);   // close over the shoulder the disc leaves by, looking where you aim
    if (!view) hideHand();
    const [wx, wz] = mode.wind, ws = Math.hypot(wx, wz), rel = Math.atan2(wx, wz) - mode.yaw;
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8];
    const windWords = ws < 0.5 ? 'calm' : `wind ${US.mph(ws)} mph ${arrow}`, best = state.fieldBest?.[gear.disc];
    if (mode.toldT > 0) mode.toldT -= dt;
    const [far, ...how] = (mode.said || '').split(' · '), air = `${mode.throws}|${mode.hole}|${gear.disc}|${mode.warp}`;
    if (mode.disc) tell('', 'air');
    else if (mode.toldT > 0) tell(mode.told);                       // the disc just picked, or how the hole went
    else if (mode.wait > 0) tell(mode.said ? `${far}\n${how.join(' · ')}` : '');
    else if (h) tell(`${US.feet(left)}\n${[mode.friends ? `your throw · ${scores()}` : mode.throws ? `throw ${mode.throws + 1}, par ${h.par}` : '', windWords === 'calm' ? 'no wind' : windWords].filter(Boolean).join(' · ')}`, air);
    else tell(`${windWords === 'calm' ? 'No wind' : windWords}${best && !mode.warp ? `\nyour longest with this one ${US.feet(best)}` : ''}`, air);      // which disc is on the sign
  }
  // Putting, you look from your own eyes: the disc is held up in the bottom of the view, comes back towards you as you pull and leans as you tip it, and flies from there.
  const puttDisc = makeDisc('aviar'), heldAt = new THREE.Vector3(), heldTo = new THREE.Vector3(), flownFrom = new THREE.Vector3(); puttDisc.visible = false; scene.add(puttDisc);
  let heldPull = 0, flownT = 1;
  const hideHand = () => { puttDisc.visible = false; };
  function puttHand(dt, left, gone) {
    const pull = mode.pullPower || 0, half = Math.tan(camera.fov / 114.6); heldPull += (pull - heldPull) * Math.min(1, dt * 18);
    puttDisc.visible = !gone; camera.updateMatrixWorld();
    if (gone) {                                    // off from where it was held, on to its own line within a few steps of a second
      if (mode.disc && flownT < 1) { flownT = Math.min(1, flownT + dt / 0.18); const k = 1 - flownT; discMesh.position.lerp(flownFrom, k * k); }
      return;
    }
    const far = 0.9 - 0.3 * heldPull; heldAt.set((0.1 * mode.hand + 0.12 * (mode.tip || 0)) * half * far * 2, -(0.5 + 0.1 * heldPull) * half * far, -far);
    puttDisc.position.copy(heldAt).applyMatrix4(camera.matrixWorld); flownFrom.copy(puttDisc.position); flownT = 0;
    puttDisc.scale.setScalar(Math.min(1, half * 1.9)); wearDisc(puttDisc);
    puttDisc.rotation.set(0.42 - Math.atan(0.55 * half), mode.yaw + Math.PI, (mode.bank - (mode.tip || 0) * TIP * mode.hand) * mode.hand, 'YXZ');   // its stamp towards you, as much of its face seen from far off as from close
  }
  // A disc's flight in words, as its flight chart would say it, for the hand you throw with (a forehand is the mirror).
  function flies(g, hand) {
    const { far, right, end } = shapeOf(g), [r, l] = hand > 0 ? ['right', 'left'] : ['left', 'right'];
    const turn = right >= 1.5 ? `turns ${r}, then ` : '';
    const fin = end >= 8 ? `hooks hard ${l}` : end >= 1.5 ? `fades ${l} at the end` : end > -1.5 ? 'finishes straight' : `finishes ${r}`;
    return `Thrown flat and full: ${turn}${fin}, about ${Math.round(far * US.FT / 10) * 10} ft.`;
  }
  // Where the disc leaves your hand (release in throws.js), and the close view: just behind and beside the shoulder on that side, so
  // you never stand in front of the dashes. Every aiming view looks at the point the throw sets off for, as far away as the
  // basket (aimLook), so the crosshair in the middle of the screen is on the disc's own line and not beside it.
  // A putt starts as high as the middle of the chains, up or down hill (it goes where you point: putting.js). Which way is yours.
  function atChains(at) {
    const [x, z, up] = letGo(), y = ground(...at), from = [x, me.position.y + up, z];
    mode.pitch = Math.atan2(y + startAt(from, disc(), { bank: 0, hand: mode.hand, wind: mode.wind }, at, y, world) - from[1], Math.max(0.6, Math.hypot(at[0] - x, at[1] - z)));
  }
  const floorOf = () => mode.putt ? -1.2 : -0.2;         // how far down you can point: at a basket close by and below you, all the way
  const letGo = () => release(me.position.x, me.position.z, mode.yaw, mode.hand, mode.putt, world);
  const closeCam = (p, fx, fz) => [p.x - fx * 1.8 + fz * 0.95 * mode.hand, p.y + 1.7, p.z - fz * 1.8 - fx * 0.95 * mode.hand];
  function aimLook() {
    const h = mode.field ? null : HOLES[mode.hole], D = h ? Math.max(3, Math.min(60, Math.hypot(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]))) : 25;
    const [x, z, up] = letGo(), c = mode.at && mode.putt ? Math.max(0.6, Math.hypot(mode.at[0] - x, mode.at[1] - z)) : Math.cos(mode.pitch) * D, rise = mode.at && mode.putt ? Math.tan(mode.pitch) * c : Math.sin(mode.pitch) * D;   // putting, the point is as far off as the pole
    return new THREE.Vector3(x + Math.sin(mode.yaw) * c, me.position.y + up + rise, z + Math.cos(mode.yaw) * c);
  }
  // Turned so the throw sets off for (x, z): the hand moves as you turn, so in a few goes.
  function aimAt(x, z) {
    for (let i = 0; i < 4; i++) { const [a, b] = letGo(); mode.yaw = Math.atan2(x - a, z - b); }
    me.rotation.y = mode.yaw;
  }
  // Moving over or changing hands keeps the crosshair on what it was on.
  function keepAim(change) { const t = aimLook(); change(); aimAt(t.x, t.z); }
  // A step to the side (side: 1 right, -1 left), as far as ASIDE from the lie and never into a trunk or the water.
  function sidestep(dt, side) {
    meDo.moving = side ? 1 : 0; meDo.speed = ASIDE_V; meDo.way = [-side, 0];
    if (!side) return;
    meDo.step += dt * 7;
    const p = me.position, h = mode.field ? null : HOLES[mode.hole], line = h ? Math.atan2(h.basket[0] - mode.lie[0], h.basket[1] - mode.lie[1]) : mode.yaw;
    const go = side * dt * ASIDE_V * (Math.cos(mode.yaw - line) < 0 ? -1 : 1);
    let x = p.x - Math.cos(line) * go - mode.lie[0], z = p.z + Math.sin(line) * go - mode.lie[1];
    const k = Math.min(1, ASIDE / Math.max(1e-6, Math.hypot(x, z)));
    x = mode.lie[0] + x * k; z = mode.lie[1] + z * k;
    const hit = world.walkBlocked(x, z, ground(x, z)), was = hit && world.walkBlocked(p.x, p.z, p.y);
    if (hit && !(was && was[2] >= hit[2]) || world.surfaceAt(x, z) === 'water' || Math.hypot(x - p.x, z - p.z) < 1e-4) { meDo.moving = 0; return; }
    keepAim(() => p.set(x, ground(x, z), z));
  }
  // The hole flyover: from high behind the basket, along the fairway and down to your shoulder at the tee. Any
  // aim, pull or button cuts it short (the press only skips; it does not throw).
  function flyover(dt, aim, h) {
    const f = mode.fly, p = me.position, fx = Math.sin(mode.yaw), fz = Math.cos(mode.yaw), [bx, bz] = h.basket, by = ground(bx, bz);
    const skip = f.t > 0.3 && (aim.held || aim.b || aim.style || aim.side || drag.on || Math.abs(aim.x) > 0.3 || Math.abs(aim.y) > 0.3 || (aim.ry || 0) > 0.3);
    f.t += dt;
    const u = Math.min(1, f.t / f.len), e = u * u * (3 - 2 * u), shoulder = lineView() ? [p.x - fx * 3.6 + fz * 0.6, p.y + 2.1, p.z - fz * 3.6 - fx * 0.6] : closeCam(p, fx, fz);
    const start = [bx - fx * 9, by + 5, bz - fz * 9], arc = Math.sin(e * Math.PI) * (4 + h.length * 0.1);   // just short of the basket, looking at it
    const cam = start.map((v, i) => v + (shoulder[i] - v) * e + (i === 1 ? arc : 0));
    const k = Math.max(0, (u - 0.7) / 0.3), want = lineView() ? [p.x + fx * 12, p.y + 1 + mode.pitch * 14, p.z + fz * 12] : aimLook().toArray();   // the last part turns to your aim
    const at = new THREE.Vector3(bx + (want[0] - bx) * k, by + 1 + (want[1] - by - 1) * k, bz + (want[2] - bz) * k);
    if (f.t <= dt) snap = true;
    follow(...cam, at, dt * 4);
    me.visible = true; path.visible = landRing.visible = false; discBar(false);
    meDo.throws = { hand: mode.hand, pull: 0, thru: 0, bank: mode.bank, disc: true };
    cue.style.display = 'block'; cue.style.color = '#fff'; cue.style.transform = 'translate(-50%, -50%) scale(1)';
    cue.innerHTML = `${h.n ?? `Hole ${mode.hole + 1}`}<div style="font:600 21px/1.3 var(--print);text-transform:none">${US.feet(h.length)} · par ${h.par}${h.say ? `<br>${h.say}` : ''}</div>`;
    tell('');
    if (u >= 1 || skip) {
      mode.fly = null; cue.style.display = 'none'; snap = true;
      wasHeld = true;                               // a button pressed to skip does not start a throw
      mode.wasB = aim.b; mode.wasStyle = aim.style;
    }
  }
  // Aims, sets the release, and draws the power while the button is held; true on the frame it is let go.
  // stickAt: how far over the right stick is, before anything else has had it (the bag's wheel points with it, and walking looks round with it).
  let stickAt = 0;
  function discThrow(dt, aim, putt) {
    const slow = putt ? 0.4 : 1, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    if (!aim.dpx) mode.yaw -= aim.x * dt * 0.9 * slow;   // the d-pad's left and right are steps
    sidestep(dt, mode.pull ? 0 : aim.side || 0);
    mode.pitch = clamp(mode.pitch + aim.y * dt * 0.45 * slow, floorOf(), 0.75);   // up and down: W S, the stick or the d-pad
    if (mode.quick) { mode.yaw -= mouseDX * 0.0014; mode.pitch = clamp(mode.pitch - mouseDY * 0.0011, floorOf(), 0.75); mouseDX = mouseDY = 0; }   // come to on foot, the mouse goes on aiming
    mode.bank = clamp(mode.bank + (aim.pad ? aim.dpy || 0 : aim.tilt || 0) * dt * 0.6, -0.7, 0.7);         // the d-pad up and down: L1 and R1 did it till R1 became the bag's
    if (aim.style && !mode.wasStyle && !putt) keepAim(() => { mode.hand = -mode.hand; });
    mode.wasStyle = aim.style;
    me.rotation.y = mode.yaw;
    // The pull this frame: the right stick pulled down, a mouse drag, or Space or Cross held (power only).
    let pull = null;
    if (!mode.pull && stickAt < 0.2) mode.centred = true;         // still over from the wheel, from looking round or from the last flick, it is no pull till it has been let go
    const button = aim.held || aim.r2 || mode.quick && mouseHeld, stick = mode.centred && !(button && mode.pull?.how === 'button') && stickPull(aim.rx || 0, aim.ry || 0, mode.pull?.how === 'stick');
    if (stick) pull = { ...stick, how: 'stick' };
    else if (drag.on) pull = drag.dy > 6 ? { power: clamp(drag.dy / 220, 0, 1), tip: clamp(drag.dx / 160, -1, 1), how: 'mouse' } : null;
    else if (button && (mode.pull?.how === 'button' || !wasHeld)) {
      charge = mode.pull?.how === 'button' ? Math.min(1, charge + dt) : 0;   // a second to full
      pull = { power: charge, tip: Math.abs(aim.rx || 0) > 0.15 ? clamp(aim.rx, -1, 1) : 0, how: 'button' };   // the stick to a side tips it here too
    }
    let threw = false;
    if (pull) {
      const now = performance.now();
      mode.hist = (mode.hist ?? []).filter(h => now - h.t < 300).concat({ ...pull, t: now });
      mode.pull = pull;
    } else if (mode.pull) {
      // Let go. Thrown with the strongest pull of the last 80 ms (the stick passes through weaker ones on its
      // way back); a stick eased back from its peak over more than FLICK seconds, or a drag back to the start,
      // puts the throw away instead.
      const now = performance.now(), hist = mode.hist ?? [], top = Math.max(0, ...hist.map(h => h.power));
      const recent = hist.filter(h => now - h.t < 80).reduce((a, h) => ((h.deep ?? h.power) >= (a.deep ?? a.power) ? h : a), mode.pull);   // as far down as it was, not on its way round to the top
      const lastFull = hist.filter(h => h.power >= top * 0.8).pop();   // the last moment the pull was near its strongest
      const eased = mode.pull.how === 'stick' && (!lastFull || now - lastFull.t > FLICK * 1000);
      const back = mode.pull.how === 'mouse' && !drag.on && drag.dy <= 6;
      mode.centred = false;
      if (!eased && !back && recent.power > 0.03) { threw = true; swing = 0.25; mode.threw = recent; }
      else toast('Throw put away.', 1.5);
      mode.pull = null; mode.hist = [];
    }
    mode.pullPower = mode.pull?.power ?? 0;
    mode.tip = mode.pull?.tip ?? 0;
    wasHeld = aim.held || !!aim.r2 || (mode.quick && mouseHeld);
    return threw;
  }

  // ---- The biathlon: ride round the flag and back, then five stones at five cans. ----
  function startRun() {
    run = { t: 0, turned: false };
    sound.go();
    toast(`Biathlon: ride round the red flag on ${RANGE.trail} and back, then knock down five targets, ${US.yd(RANGE.dist[0])} to ${US.yd(RANGE.dist.at(-1))} yards out. Each one left standing adds ${MISS} s. Enter or d-pad ◀ ▶ gives up.`, 7);
  }
  // Shooting, first person. The slingshot is sighted in for the cans: at full draw a stone crosses the
  // middle of the reticle at the rail. Hold to draw (DRAW s to full; the view closes in as you draw), let
  // go to shoot. The aim drifts a little all the time, less with a better slingshot and least just after
  // full draw; held at full past HOLD s the arm starts to shake. Half drawn, the stone falls short and low.
  // Mouse: click the view to aim with the mouse (Esc frees it), hold a button to draw. Controller: left
  // stick aims; ✕, R2 or the right stick pulled down draws.
  // Sighted in for the nearest target; the reticle has a mark under its middle for each farther one
  // (holdover in throws.js): put the 24 mark on the 24 m plate and a full-draw stone hits it.
  const ZERO = RANGE ? RANGE.dist[0] : 10;
  const HOLD = 1.5, EYE = 1.55;
  const zero = (pitch, g) => sightIn(pitch, g, ZERO);
  const along = (x, z) => (x - R.mat[0]) * Math.sin(R.facing) + (z - R.mat[1]) * Math.cos(R.facing);
  const across = (x, z) => (x - R.mat[0]) * Math.cos(R.facing) - (z - R.mat[1]) * Math.sin(R.facing);
  // The slingshot in your hands, in front of the camera: fork, bands and the pouch that comes back as you draw.
  const sightGroup = new THREE.Group();
  const forkMat = flat(0x6b4423);
  [[0, -0.125, 0.008, 0.07], [-0.017, -0.075, 0.005, 0.045], [0.017, -0.075, 0.005, 0.045]].forEach(([x, y, r, h], k) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), forkMat);
    m.position.set(x, y, -0.5); m.rotation.z = k ? -Math.sign(x) * 0.35 : 0; sightGroup.add(m);
  });
  const bandGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const bands = new THREE.Line(bandGeo, new THREE.LineBasicMaterial({ color: 0xd9a441 }));
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.006, 0.008), flat(0x3b2a1a));
  sightGroup.add(bands, pouch);
  sightGroup.visible = false;
  scene.add(forFriends(sightGroup)); forFriends(bands, { line: true }); forFriends(pouch);
  // A BB gun in your hands instead, under the line of sight: a rifle (barrel, wooden stock, and a lever loop or a pump
  // arm under it) or a pistol held out. Built when the shooting starts, for whatever is in hand.
  const gunGroup = new THREE.Group();
  gunGroup.visible = false;
  scene.add(forFriends(gunGroup));
  let gunMoving = null;           // the lever or pump arm, which moves as it is worked
  const gunMats = { steel: flat(0x2a2b2e), wood: flat(0x8a5a2b), gold: flat(0xb8893a), black: flat(0x161616) };
  const gunBox = (w, h, d, mat, x, y, z, parent = gunGroup) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
  function buildGun(g) {
    gunGroup.clear(); gunMoving = null;
    if (g.toy) {                                   // the toys and the flare gun are the same shapes as from outside, turned round to point away
      const q = new THREE.Group(), long = g.grip || g.type === 'auto'; gunShape(q, g.look, g.hue); q.rotation.y = Math.PI; if (long) q.scale.set(0.5, 0.5, 1.25); q.position.set(long ? 0.045 : 0.01, long ? -0.115 : -0.12, long ? -0.46 : -0.64); gunGroup.add(forFriends(q)); return;
    }
    if (g.look === 'revolver') {                   // the back of the frame and hammer, the cylinder, a long barrel past it
      gunBox(0.016, 0.018, 0.2, gunMats.steel, 0.01, -0.08, -0.82); gunBox(0.036, 0.036, 0.045, gunMats.steel, 0.01, -0.088, -0.69);
      gunBox(0.022, 0.04, 0.03, gunMats.steel, 0.01, -0.088, -0.65); gunBox(0.008, 0.016, 0.01, gunMats.steel, 0.01, -0.062, -0.635);
      gunBox(0.026, 0.08, 0.035, gunMats.wood, 0.01, -0.14, -0.635).rotation.x = -0.35; gunBox(0.004, 0.01, 0.006, gunMats.steel, 0.01, -0.066, -0.91);
      return;
    }
    if (g.look === 'blowgun') { gunBox(0.02, 0.02, 1.5, gunMats.black, 0, -0.075, -0.95); gunBox(0.034, 0.034, 0.05, gunMats.wood, 0, -0.075, -0.22); return; }
    if (g.look === 'crossbow') {                   // the rail and stock, the limbs across the front, a string back from their tips and the bolt
      gunBox(0.03, 0.035, 0.6, gunMats.black, 0.02, -0.095, -0.5); gunBox(0.034, 0.07, 0.2, gunMats.black, 0.02, -0.12, -0.22);
      for (const s of [-1, 1]) { gunBox(0.24, 0.022, 0.03, gunMats.steel, 0.02 + s * 0.12, -0.085, -0.76 + 0.03).rotation.y = -s * 0.28; gunBox(0.25, 0.003, 0.003, gunMats.wood, 0.02 + s * 0.12, -0.078, -0.63).rotation.y = s * 0.24; }
      gunBox(0.006, 0.006, 0.42, gunMats.gold, 0.02, -0.074, -0.72); gunBox(0.022, 0.03, 0.12, gunMats.steel, 0.02, -0.045, -0.4);
      return;
    }
    if (g.type === 'pistol') {                     // held out at arm's length, under the targets: the back of the slide and the grip
      gunBox(0.026, 0.03, 0.17, gunMats.black, 0.01, -0.085, -0.72);
      gunBox(0.024, 0.075, 0.035, gunMats.black, 0.01, -0.13, -0.66).rotation.x = -0.25;
      gunBox(0.004, 0.008, 0.004, gunMats.black, 0.01, -0.067, -0.8);   // the front sight
      return;
    }
    // A rifle, shouldered: the barrel and receiver low and to the right, the stock running off the bottom corner.
    const X = 0.045, Y = -0.075;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.62, 8), gunMats.steel);
    barrel.rotation.x = Math.PI / 2; barrel.position.set(X, Y, -0.75); gunGroup.add(barrel);
    gunBox(0.03, 0.045, 0.22, g.id === 'ryder' ? gunMats.gold : gunMats.steel, X, Y - 0.015, -0.42);   // the receiver
    gunBox(0.034, 0.06, 0.22, gunMats.wood, X, Y - 0.05, -0.22).rotation.x = 0.2;                       // the stock, to the shoulder
    if (g.look === 'tommy') { gunBox(0.022, 0.16, 0.04, gunMats.steel, X, Y - 0.11, -0.52); gunBox(0.03, 0.03, 0.2, gunMats.wood, X, Y - 0.018, -0.72); return; }   // its long straight magazine and the fore-end
    gunBox(0.003, 0.012, 0.003, gunMats.steel, X, Y + 0.013, -1.04);                                    // the front sight
    if (g.type === 'lever') {
      const pivot = new THREE.Group(); pivot.position.set(X, Y - 0.04, -0.48); gunGroup.add(pivot);
      gunBox(0.008, 0.008, 0.12, gunMats.steel, 0, -0.01, 0.06, pivot);
      gunBox(0.008, 0.035, 0.008, gunMats.steel, 0, -0.025, 0.12, pivot);
      gunMoving = forFriends(pivot);
    } else {                                        // the pump arm under the barrel, swinging down and back
      const pivot = new THREE.Group(); pivot.position.set(X, Y - 0.018, -1.0); gunGroup.add(pivot);
      gunBox(0.03, 0.026, 0.3, gunMats.wood, 0, -0.01, 0.17, pivot);
      gunMoving = forFriends(pivot);
    }
  }
  const aimHands = makeAimHands(scene);           // your own two hands on it (aimhands.js)
  // A bow instead (clubgames.js), and the arrow it looses.
  const bowView = buildBow(), arrow = buildArrow();
  arrow.visible = false; scene.add(bowView.group, forFriends(arrow));
  // A stoneTrail behind the stone in flight, so you can see where it went.
  const TRAIL = 24, trailGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
  const stoneTrail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  stoneTrail.frustumCulled = false; stoneTrail.visible = false; scene.add(stoneTrail);
  // Where a missed stone hit the bank or the ground: a puff of dust.
  const missPuff = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xc8b089, transparent: true, opacity: 0 }));
  scene.add(missPuff);
  // The reticle: a drawRing with a dot, and a drawRing that closes in as you draw. Five can marks under it.
  Object.assign(cross.style, { width: '44px', height: '44px', background: 'none', filter: 'none' });
  cross.innerHTML = '<div style="position:absolute;inset:0;border:2px solid rgba(255,255,255,.9);border-radius:50%;box-shadow:0 0 3px #000"></div>'
    + '<div data-r style="position:absolute;left:50%;top:50%;width:100%;height:100%;transform:translate(-50%,-50%);border:2px solid #facc15;border-radius:50%"></div>'
    + '<div style="position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;background:#fff;border-radius:50%;box-shadow:0 0 2px #000"></div>';
  const drawRing = cross.querySelector('[data-r]');
  // The holdover marks: a short line and the distance, under the middle, one per target beyond the zero. Made
  // for each range as it is started (the stands in the woods have their own distances).
  let ticks = [];
  const makeTicks = dists => ticks = dists.map(d => {
    const t = document.createElement('div');
    Object.assign(t.style, { position: 'absolute', left: '50%', width: '16px', height: '2px', marginLeft: '-8px', background: '#fff', boxShadow: '0 0 2px #000' });
    t.innerHTML = `<span style="position:absolute;left:20px;top:-8px;font:700 11px system-ui,sans-serif;color:#fff;text-shadow:0 0 3px #000">${US.yd(d)}</span>`;
    cross.append(t);
    return t;
  });
  let holds = [];
  const shotNote = document.createElement('div');
  Object.assign(shotNote.style, { position: 'fixed', left: '50%', top: 'calc(50% + 40px)', transform: 'translateX(-50%)', color: '#fff', font: '700 16px var(--print)',
    textShadow: '0 0 4px #000', display: 'none', whiteSpace: 'nowrap' });
  shotNote.className = 'hobbyword'; document.body.append(shotNote);
  const note = (text, color = '#fff') => { shotNote.textContent = text; shotNote.style.color = color; shotNote.style.display = 'block'; shotNote.style.top = mounting || mode?.kind === 'foot' ? 'calc(50% - 78px)' : 'calc(50% + 40px)'; (mode ?? quick).noteT = 1.8; };
  // The mouse: once the view is clicked it aims (pointer lock), and a held button draws.
  let mouseDX = 0, mouseDY = 0, mouseHeld = false, mouseAim = false;   // mouseAim: the right button, which aims
  // On foot too (2026-12-20, Finn: "just walk around like a third-person game"): click the view and the mouse looks round, as
  // in Minecraft; a click then uses what is in hand. Esc lets the mouse go (the browser's own).
  const mouseMode = () => !!mounting || ['shoot', 'club', 'paint', 'film', 'break', 'brew'].includes(mode?.kind) || (mode?.kind === 'camp' && !mode.home && !mode.sleep) || (mode?.kind === 'foot' && !mode.bag) || (mode?.kind === 'disc' && !!mode.quick && !!document.pointerLockElement);
  addEventListener('mousemove', e => {   // a jump of hundreds of pixels comes with taking the lock in some browsers: not a real move
    if (mouseMode() && document.pointerLockElement && Math.abs(e.movementX) + Math.abs(e.movementY) < 200) { mouseDX += e.movementX; mouseDY += e.movementY; }
  });
  addEventListener('mousedown', e => {
    if (!mouseMode() || cellUI.up || e.target.closest?.('button, input, select, #settings, #workshop, #bigmap')) return;
    if (!document.pointerLockElement) { if (!fingers()) document.body.requestPointerLock?.(); }   // a finger looks round by dragging: no lock on a touch screen
    else if (e.button === 2) mouseAim = true;
    else mouseHeld = true;
  });
  addEventListener('mouseup', e => { if (e.button === 2) mouseAim = false; else mouseHeld = false; });
  addEventListener('contextmenu', e => { if (document.pointerLockElement) e.preventDefault(); });
  // On a phone or tablet there is no mouse to lock: a finger dragged across the view looks round (the on-screen stick and
  // buttons, touch.js, take their own touches). `fingers()`: the on-screen controls are up, so hints name their buttons.
  const fingers = () => document.body.classList.contains('touching');
  const finger = { id: null, x: 0, y: 0 };
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || finger.id != null || !mouseMode() || e.target.closest?.('button, input, select, .stick, #settings, #workshop, #bigmap')) return;
    Object.assign(finger, { id: e.pointerId, x: e.clientX, y: e.clientY });
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== finger.id) return;
    if (mouseMode()) { mouseDX += (e.clientX - finger.x) * 2; mouseDY += (e.clientY - finger.y) * 2; }
    finger.x = e.clientX; finger.y = e.clientY;
  });
  for (const up of ['pointerup', 'pointercancel']) addEventListener(up, e => { if (e.pointerId === finger.id) finger.id = null; });

  function startShooting(practice = false, range = RANGE) {
    R = range; cans = R.meshes; downed.length = 0;
    for (const r of [RANGE, ...WILD_RANGES]) if (r?.meshes && r !== R) r.meshes.forEach((c, i) => { if (c.userData.down) { c.position.set(...r.cans[i]); c.rotation.copy(c.userData.rot); Object.assign(c.userData, { down: false, v: null, rest: false }); } });
    if (!R.free) park(...R.mat);                   // cans you set up are shot from beside the bike, where you got off
    setCans(true);
    const first = R.cans[0], eyeY = ground(...R.mat) + EYE, d = first ? Math.hypot(first[0] - R.mat[0], first[2] - R.mat[1]) : 1;
    getOff('shoot', { yaw: Math.atan2(first[0] - R.mat[0], first[2] - R.mat[1]), pitch: Math.atan2(first[1] - eyeY, d), stones: [], left: R.free ? Infinity : R.stones ?? cans.length, cleared: 0, wait: 0, practice, t: Math.random() * 9, draw: 0, full: 0, armed: false, slow: 0, noteT: 0, wasB: true });
    raised();
    stand(...R.mat, mode.yaw);
    me.visible = false;                            // first person
    cross.style.display = 'block';
    bar.style.display = 'block';
    mouseDX = mouseDY = 0;
    lampForIt();
  }
  // Shooting after dark (Finn, 2026-12-21: "the headlamp should factor into that somewhat"): with no headlamp the aim wanders
  // more, up to 1.6x at full night; a worn headlamp lights the cans (main.js shines it along the aim) and takes that away.
  const inTheDark = () => lampOn(state) ? 1 : 1 + 0.6 * nightNow();
  // Starting something you aim at in the dark, the headlamp goes on by itself: there the d-pad is the aim, not its switch (lamplight.js).
  const lampForIt = () => { if (inTheDark() <= 1.2) return; switchLamp(state, true); toast('Dark out. Headlamp on.', 2.5); };
  // Whatever is in hand: its holdover marks (each sights in differently), its model, and a fresh start: a lever gun
  // comes up uncocked, a pistol ready.
  function raised() {
    const g = sling(), farther = R.dist.filter(D => D !== ZERO);
    ticks.forEach(t => t.remove());
    makeTicks(farther);
    holds = farther.map(D => holdover(g, ZERO, D));
    if (isGun(g)) buildGun({ ...g, id: slingId() });
    Object.assign(mode, { draw: 0, full: 0, armed: false, cocked: reloads(g), cockT: 0, up: 0, shotT: 9, load: 1 });
    aimHands.dress(state.kit, state.look);
  }
  function endShooting() {
    if (R.free) { scene.remove(freeCans); freeCans.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); }); freeCans.clear(); }
    sightGroup.visible = gunGroup.visible = bowView.group.visible = arrow.visible = stoneTrail.visible = false;
    aimHands.hide();
    shotNote.style.display = 'none';
    if (document.pointerLockElement) document.exitPointerLock?.();
  }
  // Each can: on the rail until hit, then it flies off with the stone's push, tumbles and bounces to rest.
  function knock(i, s) {
    fling(cans[i], s);
    if (R.kind[i] === 'plate') sound.gong(); else sound.clank();
  }
  function fling(c, s, k = 1) {                  // k: how much of the shot's push it takes (a bullet goes through)
    const u = c.userData;
    u.down = true;
    u.v = [s.vx * 0.12 * k + (Math.random() - 0.5), 2.2 + Math.random(), s.vz * 0.12 * k + (Math.random() - 0.5)];
    u.spin = [8 + Math.random() * 10, Math.random() * 6, (Math.random() - 0.5) * 10];
    u.rest = false;
  }
  // What stands about that any shot can knock over, wherever you shoot from: cans you have put down, and the targets of the range and of the
  // stands in the woods, which stand themselves back up after a while. [{ x, y, z, r, name, hit(shot, k) }], hit saying what it did.
  const downed = [];
  // Things of your own staked out (pouch.js, stakeMesh.js), and the best you have done at them.
  const stakes = window.stakes = createStakes({ scene, ground, sound, note: (...a) => note(...a), cleared(kind, n) {
    if (n == null) return null;
    const B = gear.stakeBest ??= {}, was = B[kind], what = kind === 'stack' ? `All six ${n === 1 ? 'with one' : `in ${n} shots`}` : `All five in ${n.toFixed(1)} s`;
    if (was != null && n >= was) return `${what}. Your best is ${kind === 'stack' ? was : `${was.toFixed(1)} s`}`;
    B[kind] = n; save();
    return `${what}!${was != null ? ' Your best yet' : ''}`;
  } });
  function stakeOut(kind) {
    if (stakes.out(kind)) { stakes.packUp(kind); toast(`${STAKES[kind].name}: back in the bag.`, 2); return; }
    const at = stakeSpot(me.position.x, me.position.z, footCam ?? me.rotation.y, (x, z) => !world.blocked(x, z) && !/water|ice/.test(world.surfaceAt(x, z)) && stakes.clear(x, z), ground);
    if (!at) { toast('No room for it there: turn to somewhere more open.', 3); return; }
    stakes.setUp(kind, at); sound.tock?.(); if (owned().length && !['rifle', 'shotgun'].includes(gear.hand)) gear.hand = 'sling';
    toast(`${STAKES[kind].name}, ${US.yd(Math.hypot(at.x - me.position.x, at.z - me.position.z))} yards out. ${STAKES[kind].note}.`, 4);
  }
  function standing() {
    const p = me.position, yards = (c, s) => US.yd(Math.hypot(c.position.x - s.from[0], c.position.z - s.from[1])), out = [];
    for (const c of loose) if (!c.userData.down) out.push({ x: c.position.x, y: c.position.y, z: c.position.z, r: TARGETS.can.hit, name: 'can', hit(s, k) { const d = yards(c, s); fling(c, s, k); sound.clank(); did('shooting'); return `Got it, ${d} yards!`; } });
    for (const r of [RANGE, ...WILD_RANGES]) if (r?.meshes && Math.hypot(r.mat[0] - p.x, r.mat[1] - p.z) < 450) r.meshes.forEach((c, i) => {
      if (c.userData.down) return;
      const [x, y, z] = r.cans[i], kind = r.kind[i];
      out.push({ x, y, z, r: TARGETS[kind].hit, name: kind, hit(s, k) { const d = yards(c, s); fling(c, s, k); if (kind === 'plate') sound.gong(d / 375); else sound.clank(); did('shooting'); downed.push({ c, at: r.cans[i], t: 25 }); return `Hit the ${kind} at ${d} yards!`; } });
    });
    return out;
  }
  function rightTargets(dt) {
    stakes.frame(dt, me.position.x, me.position.z);
    if (!downed.length) return;
    tumble(dt, downed.map(o => o.c));
    for (let i = downed.length; i--;) if ((downed[i].t -= dt) <= 0) { const { c, at } = downed[i]; c.position.set(...at); c.rotation.copy(c.userData.rot); Object.assign(c.userData, { down: false, fall: 0, v: null, rest: false }); downed.splice(i, 1); }
  }
  const dareShot = (s, a, b) => { const at = dares.flew(s, a, b, s.from, false); if (!at) return null; sound.clank(); return `Hit ${at.id.replace(/^The /, 'the ')}!`; };
  function tumble(dt, list = cans) {
    list.forEach(c => {
      const u = c.userData;
      if (!u.down || u.rest || !u.v) return;
      u.v[1] -= 9.81 * dt;
      c.position.x += u.v[0] * dt; c.position.y += u.v[1] * dt; c.position.z += u.v[2] * dt;
      c.rotation.x += u.spin[0] * dt; c.rotation.y += u.spin[1] * dt; c.rotation.z += u.spin[2] * dt;
      const floor = ground(c.position.x, c.position.z) + 0.04;
      if (c.position.y < floor) {
        c.position.y = floor;
        if (Math.abs(u.v[1]) > 0.7) sound.clank();      // the tin rattling on the ground
        u.v = [u.v[0] * 0.55, -u.v[1] * 0.35, u.v[2] * 0.55];
        u.spin = u.spin.map(w => w * 0.5);
        if (Math.hypot(...u.v) < 0.25) { u.rest = true; c.rotation.x = Math.PI / 2; }   // lying on its side
      }
    });
  }
  function shootFrame(realDt, aim) {
    if (mode.friends && friendCans(realDt)) return;
    if (run) run.t += realDt;                      // the race clock never slows
    const dt = mode.slow > 0 ? realDt * 0.25 : realDt;
    mode.slow -= realDt;
    const g = sling();
    // Stones in flight: cans, and where a miss went.
    for (const s of mode.stones) if (!s.done) {
      for (let k = 0; k < 4 && !s.done; k++) {
        const a = [s.x, s.y, s.z];
        step(s, dt / 4, world);
        const at = !mode.friends && dares.flew(s, a, [s.x, s.y, s.z], [me.position.x, me.position.z], false);
        if (at) { s.done = 'can'; sound.clank(); note(`Hit ${at.id.replace(/^The /, 'the ')}!`, '#4ade80'); }
        cans.forEach((c, i) => {
          if (s.done || c.userData.down || passBy(a, [s.x, s.y, s.z], R.cans[i]) > TARGETS[R.kind[i]].hit) return;
          knock(i, s);
          did('shooting'); skill('sling'); mark(R.dist[i]);
          if (mode.hits != null) mode.hits++;      // a match against a rider (canMatch)
          s.done = 'can';
          const standing = cans.filter(q => !q.userData.down).length;
          if (mode.friends) club.send({ a: 'hit', id: fg.S.id, i, wave: fg.wave });
          else if (!standing) { mode.slow = 1.2; mode.lastCan = c; }   // the last one goes in slow motion
          note(standing ? `Hit the ${US.yd(R.dist[i])} yd ${R.kind[i]}!` : `All ${cans.length}!`, '#4ade80');
        });
        // Passing each standing target's distance: how far off it the stone went there.
        if (!s.done) R.cans.forEach((c, i) => {
          if (cans[i].userData.down || s.past?.[i] || along(s.x, s.z) < along(c[0], c[2])) return;
          (s.past ??= {})[i] = [s.y - c[1], across(c[0], c[2]) - across(s.x, s.z)];
        });
      }
      if (s.done && s.done !== 'can') {            // a miss: a puff where it landed, and how far off the target it came nearest
        mark(null); missPuff.position.set(s.x, s.y + 0.05, s.z); missPuff.material.opacity = 0.8; missPuff.scale.setScalar(0.5);
        const off = Object.entries(s.past ?? {}).sort((p, q) => Math.hypot(...p[1]) - Math.hypot(...q[1]))[0];
        if (off) {
          const [i, [up, side]] = off;
          const parts = [Math.abs(up) > 0.05 && `${US.gap(up)} ${up > 0 ? 'high' : 'low'}`, Math.abs(side) > 0.05 && `${US.gap(side)} ${side > 0 ? 'right' : 'left'}`].filter(Boolean);
          note(`Missed the ${US.yd(R.dist[i])} yd ${R.kind[i]}: ${parts.join(', ') || 'just past it'}`, '#fca5a5');
        } else note(s.drawn < 0.9 ? (g.type === 'pump' ? 'Low: pump it all the way' : 'Short: draw it all the way back') : 'Way off: nowhere near a target', '#fca5a5');
      }
    }
    if (missPuff.material.opacity > 0) { missPuff.material.opacity = Math.max(0, missPuff.material.opacity - dt * 1.2); missPuff.scale.multiplyScalar(1 + dt * 2); }
    tumble(dt);
    // A match (canMatch): their shots first, one every 1.7 s from beside you, each a can down or not by their aim.
    const th = mode.theirs;
    if (th?.left > 0 && (th.t -= realDt) <= 0) {
      th.left--; th.t = 1.7;
      const up = cans.map((c, i) => i).filter(i => !cans[i].userData.down);
      if (up.length && Math.random() < th.p) {
        const i = up[Math.floor(Math.random() * up.length)];
        knock(i, { vx: Math.sin(mode.yaw) * 30, vz: Math.cos(mode.yaw) * 30 });
        th.hit++; note(`${versus?.name}: the ${US.yd(R.dist[i])} yd can, down! (${th.hit})`, '#93c5fd');
      } else note(`${versus?.name} misses.`, '#cbd5e1');
      if (!th.left) setTimeout(() => { if (mode?.theirs === th) { setCans(true); toast(`${versus?.name ?? 'They'} knocked down ${th.hit} of ${MATCH_SHOTS}. Your go: ${MATCH_SHOTS} shots.`, 5); } }, 1400);
    }
    const live = mode.stones.find(s => !s.done);
    stoneMesh.visible = stoneTrail.visible = !!live;
    if (isArrow(g)) {                              // an arrow, which stays where it stuck until the next
      const s = live ?? mode.stones.at(-1);
      stoneMesh.visible = false; arrow.visible = !!s && s.done !== 'can' && s.done !== 'gone';
      if (arrow.visible) aimArrow(arrow, s);
    } else arrow.visible = false;
    if (live) {
      stoneMesh.position.set(live.x, live.y, live.z);
      stoneMesh.scale.setScalar(g.type === 'sling' ? 1.6 : 0.6);   // a BB is smaller than a stone
      const pts = live.stoneTrail ??= [];
      pts.unshift(live.x, live.y, live.z); pts.length = Math.min(pts.length, TRAIL * 3);
      const arr = trailGeo.attributes.position.array;
      for (let k = 0; k < TRAIL * 3; k++) arr[k] = pts[Math.min(k, pts.length - 3 + (k % 3))] ?? pts[k % 3];
      trailGeo.attributes.position.needsUpdate = true;
    }

    // Aim: stick or keys, or the mouse once the view is clicked. (Walking about, it is handsFirst that shoots.)
    mode.yaw -= aim.x * 0.35 * realDt + mouseDX * 0.0011;
    mode.pitch = Math.max(-0.25, Math.min(0.35, mode.pitch + aim.y * 0.25 * realDt - mouseDY * 0.0011));
    mouseDX = mouseDY = 0;
    // △ or 2: the next slingshot or gun you own, between shots.
    if (aim.b && !mode.wasB && !live && !mode.armed && !(mode.cockT > 0) && owned().length > 1 && !mode.friends) {
      const list = owned();
      gear.sling = list[(list.indexOf(slingId()) + 1) % list.length];
      raised();
      note(sling().name, '#facc15');
    }
    mode.wasB = aim.b;
    // Shooting. A slingshot: a fresh press of Space, ✕, R2 or a mouse button draws; let go to shoot. A pump gun:
    // held, it pumps; let go to fire. A lever gun: a press works the lever, the next fires. A pistol: a press fires.
    const type = g.type, pull = !!(aim.held || aim.r2 || mouseHeld || (aim.ry || 0) > 0.5);   // as in disc golf, pulling the right stick down draws
    const press = pull && !wasHeld, ready = mode.left > 0 && !live && !(mode.theirs?.left > 0) && !(mode.friends && !fg.open);   // in a match, not while they shoot
    const { fire, drawn } = trigger(g, mode, { pull, press, loose: !pull && wasHeld, ready }, realDt, sound);
    // The drift: always a little, less with a better slingshot, least just after full draw; it grows as the arm tires.
    // A gun is shouldered (or held out): its drift is steady.
    mode.t += realDt;
    const amp = drift(g, mode, drawn, HOLD) * shake(state) * inTheDark();   // a cigarette halves it, a beer adds to it
    const swayY = amp * (Math.sin(mode.t * 2.3) * 0.7 + Math.sin(mode.t * 3.7 + 1.3) * 0.3);
    const swayP = amp * (Math.sin(mode.t * 1.9 + 0.7) * 0.7 + Math.sin(mode.t * 4.1) * 0.3);
    const yaw = mode.yaw + swayY, pitch = mode.pitch + swayP;
    if (fire != null) {
      mode.left--; mode.shotT = 0;
      shotSound(g, sound);
      // A BB gun throws each BB a little off the aim, anywhere within its scatter.
      const r = (g.scatter ?? 0) * Math.sqrt(Math.random()), a = Math.random() * 6.283;
      const e = [me.position.x, me.position.y + EYE, me.position.z];
      const shot = [...e, yaw + mode.slip + r * Math.cos(a), zero(pitch + r * Math.sin(a), g), fire];
      mode.stones.push(Object.assign(launch('stone', ...shot, g), { drawn: fire }));
      if (mode.friends) club.send({ show: { k: 'cans', p: shot } });
      if (isGun(g)) { mode.cocked = false; if (reloads(g)) mode.cockT = g.cock; }
    }
    wasHeld = pull;
    fill.style.width = `${drawn * 100}%`;
    const tight = !isGun(g) || type === 'pump' || type === 'blow' ? drawn : mode.cocked ? 1 : 0;
    drawRing.style.width = drawRing.style.height = `${(1.9 - 0.9 * tight) * 100}%`;
    drawRing.style.borderColor = !isGun(g) && mode.full > (g.hold ?? HOLD) ? '#ef4444' : tight >= 1 ? '#4ade80' : '#facc15';
    if ((mode.noteT -= realDt) <= 0) shotNote.style.display = 'none';

    // Done: a moment to watch the last stone and cans, then the result.
    const settled = !live && cans.every(c => !c.userData.down || c.userData.rest || c.position.y < -50) && mode.slow <= 0;
    if (R === RANGE && mode.left === 0 && !live && mode.wait === 0 && cans.every(c => c.userData.down) && !gear.slings.includes(PRIZE_SLING)) {
      gear.slings.push(PRIZE_SLING);            // the prize for the first clean five
      setTimeout(() => toast(`Five for five! The range keeper hands you a ${SLINGS[PRIZE_SLING].name}: faster stones, straighter shots.`, 7), 3000);
    }
    const allDown = cans.every(c => c.userData.down);
    if (versus?.kind === 'cans' && th && !th.left && mode.left === 0 && !live && (mode.wait += realDt) > (settled ? 1.2 : 3)) {
      const mine = mode.hits, theirs = th.hit;
      endShooting();
      settle(mine, theirs, true, 'cans');
      getOn();
      return;
    }
    if (R.free && !mode.friends && cans.length && allDown && !live && (mode.wait += realDt) > (settled ? 1 : 3)) {   // cans you set up yourself: stood back up, as many times as you like
      mode.wait = 0; mode.cleared++;
      setCans(true);
      note(`All down. Set up again (${mode.cleared} cleared)`, '#facc15');
    }
    if (!R.free && (mode.left === 0 || (R.wild && allDown)) && !live && (mode.wait += realDt) > (settled ? 1 : 3)) {
      const hit = cans.filter(c => c.userData.down).length, missed = cans.length - hit;
      endShooting();
      if (R.wild) {
        getOn();
        wildDone(R, allDown, `${R.name}: ${hit}/${cans.length} down`, 'Knock them all down');
        return;
      }
      if (mode.practice) {
        getOn();
        toast(`${hit}/${cans.length} targets down.${hit < 5 ? ' Draw all the way, and put the mark for the target\'s distance on it.' : ' Clean!'} Ready for the race? Press again at the mat.`, 6);
        return;
      }
      const time = run.t + missed * MISS, best = state.biathlonBest;
      state.biathlonBest = Math.min(best ?? Infinity, time);
      did('biathlon');
      run = null;
      if (versus?.kind === 'range') settle(Math.round(time), versus.time);
      getOn();
      earn((best == null ? 5 : time < best ? 3 : 0) + hit + (hit === 5 ? 3 : 0),
        `Biathlon: ${clock(time)} (${hit}/5 targets${missed ? `, +${missed * MISS} s` : ', clean!'}).${best == null ? '' : time < best ? ' A new best.' : ` Your best is ${clock(best)}.`}`);
      return;
    }

    // First person, down the slingshot; the view closes in as you draw. In slow motion it watches the last can.
    const p = me.position, cp = Math.cos(pitch), ey = p.y + EYE;
    unglide();
    camera.position.set(p.x, ey, p.z);
    if (mode.slow > 0 && mode.lastCan) camera.lookAt(mode.lastCan.position);
    else camera.lookAt(p.x + Math.sin(yaw) * cp * 10, ey + Math.sin(pitch) * 10, p.z + Math.cos(yaw) * cp * 10);
    glided(realDt);
    const fov = mode.slow > 0 ? 16 : !isGun(g) ? 42 - 14 * drawn : type === 'pistol' ? 36 : 30;   // narrower than riding, to see the cans; closer still at full draw, or down a rifle's sights
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, realDt * 8); camera.updateProjectionMatrix(); }
    const perRad = innerHeight / 2 / Math.tan(camera.getEffectiveFOV() * Math.PI / 360);   // screen pixels per radian, near the middle
    let lastLabel = -99;                         // a flat-shooting gun bunches the marks: a label only where there is room for it
    ticks.forEach((t, k) => {
      const y = 22 + Math.tan(holds[k]) * perRad - 1;
      t.style.top = `${y}px`;
      t.firstChild.style.display = y - lastLabel >= 11 ? '' : 'none';
      if (y - lastLabel >= 11) lastLabel = y;
    });
    me.rotation.y = mode.yaw;
    if (g.whirl) whirling(mode, g, me.position, mode.yaw);
    drawArms(mode, g, drawn, realDt, !!live, mode.slow <= 0);
    const up = cans.filter(c => !c.userData.down).length, shots = type === 'sling' ? 'stone' : type === 'bow' ? 'arrow' : type === 'crossbow' ? 'bolt' : type === 'blow' ? 'dart' : 'BB', left = `${mode.left} ${shots}${mode.left === 1 ? '' : 's'} left`, pumps = type === 'pump' && mode.armed ? Math.round(drawn * g.pumps) : 0;
    if (mode.friends) tell(`${fg.open ? `${Math.ceil(fg.left)} s` : 'Cans'}\n${scores()} · ${g.name}, the same for everyone`, 'cans', true);
    else if (pumps) tell(`${pumps} pump${pumps === 1 ? '' : 's'}`, 'pumps', true);
    else if (run) tell(`${clock(run.t)}\n${left}`, 'run', true);
    else if (mode.theirs) tell(mode.theirs.left ? `${versus?.name}: ${mode.theirs.hit} down\n${mode.theirs.left} to go` : `${mode.hits} down\n${versus?.name} ${mode.theirs.hit} · ${left}`);
    else tell(`${up} standing\n${R.free ? mode.cleared ? `cleared ${mode.cleared} time${mode.cleared === 1 ? '' : 's'}` : g.name : `${left} · ${g.name}`}`);
  }

  // The shepherd's sling going round over your head: the cords and the stone, sweeping past the front once a turn, with a rush of air each time it does.
  const whirlG = new THREE.Group(); whirlG.visible = false; scene.add(whirlG);
  for (const y of [-0.006, 0.006]) put(new THREE.CylinderGeometry(0.0045, 0.0045, 0.78, 5).rotateX(Math.PI / 2).translate(0, y, 0.39), 0xb9925a, 0, 0, 0, whirlG);
  put(new THREE.SphereGeometry(1, 8, 6).scale(0.04, 0.022, 0.06), 0x6b4423, 0, -0.008, 0.8, whirlG); put(new THREE.IcosahedronGeometry(0.034, 0), 0x8a8a88, 0, 0.012, 0.8, whirlG);
  let whirled = 0;
  function whirling(m, g, p, yaw) {
    whirlG.userData.seen = 2; whirlG.visible = m.armed; if (!m.armed) { whirled = 0; return; }
    const t = (m.draw + m.full) / g.whirl; whirlG.position.set(p.x + Math.cos(yaw) * -0.1, p.y + 1.98, p.z + Math.sin(yaw) * 0.1);
    whirlG.rotation.set(0, yaw + t * 6.2832, 0); whirlG.rotateX(0.1 - 0.12 * Math.min(1, m.draw / g.draw));
    if (Math.floor(t + 0.08) > whirled) { whirled = Math.floor(t + 0.08); sound.castLine?.(0.8); }
  }

  // What you aim, in your hands before the camera, in first person: up from below, drawn, kicked back, reloaded. m: how it stands (shootFrame's
  // mode, or `quick` on foot: up, shotT, load, bob, armed, draw, cocked, cockT; left, if there are only so many shots).
  function drawArms(m, g, drawn, dt, live, seen) {
    const type = g.type, spent = m.left === 0;
    // The slingshot in front of the camera: bands from the prong tips back to the pouch.
    sightGroup.position.copy(camera.position); sightGroup.quaternion.copy(camera.quaternion);
    sightGroup.visible = type === 'sling' && !g.whirl && seen;
    gunGroup.visible = isGun(g) && seen;
    bowView.group.visible = type === 'bow' && seen;
    // Up from below as you raise it, riding with your step, kicking back as it goes off. The right hand goes down for the next stone
    // or arrow while the last is still in the air.
    m.up = Math.min(1, m.up + dt / 0.32); m.shotT += dt;
    const loads = type === 'sling' || type === 'bow';
    m.load = !loads || (!spent && !live && m.shotT > 0.3) ? Math.min(1, m.load + dt / 0.3) : m.shotT < 0.12 && m.left > 0 ? m.load : Math.max(0, m.load - dt / 0.22);
    m.bob = (m.bob ?? 0) + ((m === quick && walker.speed > 0.3 ? 1 : 0) - (m.bob ?? 0)) * Math.min(1, dt * 7);
    const held = type === 'bow' ? bowView.group : isGun(g) ? gunGroup : sightGroup, [back, tip] = isGun(g) ? kick(m.shotT, type === 'blow' ? 0 : type === 'auto' ? 0.5 : 1) : [0, 0], [sx, sy] = sway(walker.step, m.bob);
    if (type === 'bow') bowView.set(camera, drawn, m.load > 0.6);
    if (gunMoving) gunMoving.rotation.x = type === 'lever' ? (m.cockT > 0 ? Math.sin(Math.PI * (1 - m.cockT / g.cock)) * 0.9 : 0)
      : m.armed ? Math.sin(Math.PI * ((m.draw / g.pump) % 1)) * 0.5 : 0;
    if (gunGroup.visible) { gunGroup.position.copy(camera.position); gunGroup.quaternion.copy(camera.quaternion); }
    held.rotateX(raise(m.up) + tip);
    held.translateX(sx).translateY(sy).translateZ(back);
    // The bands from the prong tips to the pouch: drawn back to the cheek, below the line of sight; let go, they fly on past the fork.
    const slung = atRest(drawn), back0 = m.shotT < 0.4 && m.load < 1 || !m.load ? 0 : slung * m.load;
    const pz = -0.5 + 0.28 * back0 - flick(m.shotT), b = bandGeo.attributes.position.array, py = -0.05 - 0.05 * back0;
    b.set([-0.026, -0.055, -0.5, 0, py, pz, 0.026, -0.055, -0.5]);
    bandGeo.attributes.position.needsUpdate = true;
    pouch.position.set(0, py, pz);
    if (m.shotT > 0.3) m.pulled = type === 'bow' ? drawn : slung;   // let go, the hand stays back where it was
    aimHands.show(held.visible ? held : null, aimGrip(g.look === 'revolver' ? 'revolver' : g.grip ?? type, { drawn, load: m.load, work: type === 'lever' && m.cockT > 0 ? 1 - m.cockT / g.cock : 0, pump: type === 'pump' ? gunMoving?.rotation.x ?? 0 : 0,
      string: type === 'bow' ? [0.07, -0.045, -1.05 + m.pulled * 0.42] : [0, -0.05 - 0.05 * m.pulled, -0.5 + 0.28 * m.pulled] }));
  }

  // The mini golf meter runs a quarter slower after a cigarette, and a little faster after a beer.
  const meterPace = () => (state.steady > 0 ? 1.25 : 1) / (state.buzz > 0 ? 1.12 : 1);

  // ---- A break: a beer or a cigarette, stood by the bike ----
  // The meter for what is left in the can or the cigarette.
  function drawMeter(what) {
    drawLeft(what);
    // While a drag is held: the smoke trick picked, and the button that picks one. On a touch screen the meter is that button.
    const drag = what === 'smoke' && dragNow(), T = drag && trickOf(tricks.pick), key = onPad ? '□' : fingers() ? 'Tap here' : 'R';
    const more = !drag ? '' : T ? `<div style="margin-top:6px;font-size:16px">${T.name}</div>let go to blow it<br><span style="opacity:.75">${fingers() ? key : caps(key)} Another</span>` : `<div style="margin-top:6px;opacity:.85">${fingers() ? key : caps(key)} Smoke trick</div>`;
    if (more) meter.insertAdjacentHTML('beforeend', more);
    meter.style.pointerEvents = drag && fingers() ? 'auto' : 'none';
  }
  meter.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (dragNow()) tricks.next(); });
  function drawLeft(what) {
    const now = state[SLOT[what]] || 0, pct = Math.round(now * 100);
    if (what === 'beer' || what === 'coffee') {
      const B = BEERS[state.now?.beer] ?? BEERS[HOUSE_BEER], C = COFFEES[state.now?.coffee] ?? COFFEES.dunkin, n = what === 'beer' ? sipsOf(state.now?.beer) : C.sips, left = Math.ceil(now * n - 1e-6);
      meter.innerHTML = `<div style="width:34px;height:64px;margin:0 auto 6px;border:2px solid #d4d4d8;border-radius:6px 6px 4px 4px;background:rgba(0,0,0,.35);position:relative;overflow:hidden">
          <div style="position:absolute;left:0;right:0;bottom:0;height:${pct}%;background:${what === 'beer' ? 'linear-gradient(#fde68a,#f59e0b)' : 'linear-gradient(#c08a5a,#5b3a1e)'}"></div></div>`
        + `${what === 'beer' ? B.short : C.name}<br>${pct ? `${left} sip${left > 1 ? 's' : ''} left` : 'empty'}`;
    } else if (what === 'snack') {
      const N = SNACKS[state.now?.snack] ?? SNACKS.clif, left = Math.ceil(now * N.bites - 1e-6);
      meter.innerHTML = `<div style="display:flex;gap:3px;justify-content:center;margin:0 auto 6px">${[...Array(N.bites)].map((_, i) => `<div style="width:14px;height:14px;border-radius:4px;background:${i < left ? '#' + N.color.toString(16).padStart(6, '0') : 'rgba(0,0,0,.35)'};border:1px solid #d4d4d8"></div>`).join('')}</div>${N.name}<br>${left ? `${left} bite${left > 1 ? 's' : ''} left` : 'all gone'}`;
    } else {
      const K = smokeKind(state), hex = c => '#' + c.toString(16).padStart(6, '0');
      const hits = Math.max(1, Math.round(now * K.drags));
      meter.innerHTML = K.pipe ? `<div style="font-size:26px">${K.tobacco ? '💨' : '🫧'}</div>${K.tobacco ? K.one : 'a bowl'} · ${pct ? `about ${hits} hit${hits > 1 ? 's' : ''} left` : 'cashed'}`
        // A vape: the device, its mouthpiece and a charge bar for the session; a session's hits, then the next one.
        : K.vape ? `<div style="width:96px;height:16px;margin:0 auto 6px;display:flex;align-items:center">
          <div style="width:12px;height:10px;background:${hex(K.filter)};border-radius:3px 0 0 3px"></div>
          <div style="width:84px;height:16px;background:${hex(K.paper)};border-radius:4px;display:flex;align-items:center;padding:0 4px;box-sizing:border-box">
            <div style="width:${(100 * now).toFixed(0)}%;height:5px;background:${K.shape === 'slab' ? '#0ea5e9' : '#e0f2fe'};border-radius:2px;box-shadow:0 0 4px #7dd3fc"></div></div></div>${K.one[0].toUpperCase() + K.one.slice(1)}<br>${pct ? `about ${hits} hit${hits > 1 ? 's' : ''} this session` : 'session done'}`
        : `<div style="width:120px;height:12px;margin:0 auto 6px;display:flex;align-items:center">
          <div style="width:22px;height:10px;background:${hex(K.filter)};border-radius:2px 0 0 2px"></div>
          ${K.band ? `<div style="width:3px;height:10px;background:${hex(K.band)}"></div>` : ''}<div style="width:${((K.band ? 95 : 98) * now).toFixed(1)}px;height:10px;background:${hex(K.paper)}"></div>
          <div style="width:${now > 0 ? 4 : 0}px;height:10px;background:#ef6c2c;box-shadow:0 0 6px #f97316;border-radius:0 2px 2px 0"></div></div>${K.one[0].toUpperCase() + K.one.slice(1)}<br>${pct ? `about ${Math.max(1, Math.round(now * K.drags))} drag${Math.round(now * K.drags) > 1 ? 's' : ''} left` : 'just the filter'}`;
    }
  }
  // A sip, a drag or a bite in the middle of a game or walking about (Finn, 2026-12-19: "smoke and drink when you play dominoes
  // and golf and disc golf"; 2026-12-20: "anywhere where you should be able to smoke a cig, you could also like have a snack or
  // make coffee or drink a beer"): V a sip of beer, N a drag, Y a bite, T a sip of coffee; on a controller L3
  // uses what is in hand (handNow), and d-pad up and down pick which of the open ones that is. An open one is used first; else a
  // new one is opened. The meter shows in the corner.
  const SIDE_GAMES = ['disc', 'golf', 'dominoes', 'shoot', 'club', 'paint', 'foot'];
  const handsToo = () => SIDE_GAMES.includes(mode.kind) || mode.kind === 'camp' && !(mode.home || mode.room || mode.sleep || mode.turns);   // and by a night's fire
  // Seconds the hand takes up to the mouth, a moment there, and back: a sip held, a drag pulled in, a bite.
  // Held (Finn, 2026-12-20: "instead of tapping to take a drag, it should be hold on the thing. So you can like smoke the whole cig
  // in one drag or do the whole sip in one beer if you want to"): the hand comes up (UP s), and at the mouth it takes a sip's worth
  // every MOUTH[what] seconds for as long as the button is held, one at the least, so a tap is one sip as before; let go, or
  // finish it, and the hand comes back down (DOWN s). stepTake runs one frame of it; use(what, n) has n sips' worth.
  const UP = 0.4, DOWN = 0.45, MOUTH = { beer: 0.75, smoke: 0.95, snack: 0.3, coffee: 0.55 };
  const newTake = what => ({ what, t: 0, took: 0, down: -1 });
  // Pressed again on the way down, the hand goes straight back up. Nothing is taken till it is open, or lit (opening).
  function stepTake(k, dt, held, use) {
    if (k.down >= 0 && held && !k.was && going(k.what)) { k.t = Math.max(0, 1 - (k.t - k.down) / DOWN) * UP; k.down = -1; k.took = 0; }
    k.was = held;
    if (opening?.what === k.what && (k.what !== 'smoke' || k.t + dt > UP)) return true;
    k.t += dt;
    if (k.down < 0 && k.t > UP) {
      const n = Math.min(k.t - UP, dt) / MOUTH[k.what];
      use(k.what, n); k.took += n;
      if (!going(k.what) || (k.took >= 1 && !held)) { k.down = k.t; if (k.what === 'smoke') breatheOut(k.took); }
    }
    return k.down < 0 || k.t - k.down < DOWN;
  }
  // Smoke tricks (smoketricks.js): while a drag is held, □ or R picks one, and letting the drag go blows it. dragNow: the drag held now.
  const tricks = createPicker(state);
  const dragNow = () => { const k = ride.bench ? null : !mode ? ride.t >= 0 ? ride.take : null : mode.kind === 'break' ? mode.take : handsToo() ? sipping : null; return k?.what === 'smoke' && k.down < 0 ? k : null; };
  let hoopThrown = null;
  // A disc from a to b: through a big O hanging there, it breaks it up. One pay a ring.
  function throughRing(d, a) {
    const hit = smoke.through(a, [d.x, d.y, d.z]);
    if (!hit) return;
    sound.puff?.(0.5, 1.4);
    if (hit === 'clip') { toast('Clipped the ring.', 1.8); return; }
    const n = hoopThrown === d ? 2 : 1, b = state.smokeTricks ??= {};
    hoopThrown = d;
    b.through = (b.through || 0) + 1;
    earn(b.through === 1 ? 5 : n, n > 1 ? 'Through two rings with one disc!' : 'Through the smoke ring!');
  }
  const takeLift = k => { const u = k.down < 0 ? Math.min(1, k.t / UP) : Math.max(0, 1 - (k.t - k.down) / DOWN); return u * u * (3 - 2 * u); };
  // A drag breathed out, `took` drags' worth: a long one, a joint or a vape is a bigger cloud. First the trick picked, if any; stood
  // still with none picked, a long one goes out in little O's by itself, as it always did. From your own mouth, or on the bike, under a glider or in a boat from wherever that has it (ride.at).
  function breatheOut(took) {
    const K = smokeKind(state), riding = !mode && lifted.t == null, still = !riding && !(meDo.moving > 0.1);
    const at = ride.bench;
    if (at) return void at.smoke.breathe(b => { b.at.copy(at.mouth); b.dir.set(at.dir[0], 0.25, at.dir[1]); }, { big: Math.min(0.7, 0.3 + 0.1 * took), wait: 0.35 });   // building: its own air (benchhand.js)
    const did = tricks.blow(), T = did && trickOf(did.id), key = onPad ? '□' : 'R';
    if (T && did.first) { const n = tricksDone(state); toast(`${T.name}! ${T.note}. Smoke tricks: ${n} of ${SMOKE_TRICKS.length}${n < SMOKE_TRICKS.length ? `, ${key} during a drag goes through them` : ', the lot'}.`, 5); save(); }
    else if (!T && still && took >= 2.5 && !tricksDone(state) && !fingers()) toast(`Little O’s. Tap ${key} while you hold a drag to pick a smoke trick.`, 4);
    smoke.breathe(b => {
      if (riding) { if (mode || !ride.at?.mouth) return false; const v = ride.at.vel; if (v) b.vel.set(v[0], v.length > 2 ? v[1] : 0, v[v.length - 1]); b.at.copy(ride.at.mouth); b.dir.set(ride.at.dir?.[0] ?? Math.sin(bike.heading), -0.1, ride.at.dir?.[1] ?? Math.cos(bike.heading)); return true; }
      if (mode?.kind === 'paint') { const at = paint.smoke(); if (!at) return false; b.at.copy(at.mouth); camera.getWorldDirection(b.dir); return true; }
      if (!me.visible) return false;
      b.at.copy(meMouth); b.dir.copy(meFace);
      return true;
    }, { big: (K.weed ? 1.5 : K.vape ? 1.8 : 1) * Math.min(2.2, 0.8 + 0.25 * took), wait: 0.35, trick: did?.id ?? (still && took >= 2.5 ? 'rings' : null), n: did ? Math.max(1, Math.min(5, Math.round(took))) : 3 });
  }
  // The thread of smoke off a lit end at `tip` (the world), but for a vape.
  const wispAt = (who, tip, dt) => { if (tip && !smokeKind(state).vape) (ride.bench?.smoke ?? smoke).wisp(who, tip, dt); };
  let sipping = null, holding = 'beer', active = 'beer', upNext = null, was = { l3: true };
  // On foot a smoke can go in the left hand while the right holds a beer, a coffee or a bite (Finn, 2026-12-20: "start the cig
  // and then have the cig and have the beer, have them both at the same time"): `second` is what the left hand holds.
  let second = null;
  function inHand(what) {
    active = what; upNext = null;
    if (mode?.kind !== 'foot') { holding = what; second = null; return; }
    if (what === 'smoke' && holding !== 'smoke' && going(holding)) second = 'smoke';
    else { second = what !== 'smoke' && going('smoke') && (holding === 'smoke' || second === 'smoke') ? 'smoke' : null; holding = what; }
  }
  const ride = { bench: null, lit: false, t: -1, at: null, what: 'smoke', click: 0, up: 0 };   // something in hand riding (rideHand)
  // Riding, L3 clicked twice switches between what is open (Finn, 2026-12-21: "switching consumables while riding ... the double click on
  // L3"). So with two open a click waits to see if it is the first of two before it takes anything: HELD ms if kept down, TWICE if let go.
  const HELD = 260, TWICE = 400;
  function rideClick(press, hold) {
    const now = performance.now();
    if (ride.click && now - ride.click > 1000) ride.click = 0;      // left over from before a game or a menu
    if (press === 'hand') {
      if (ride.click) { ride.click = 0; nextHand(1); return null; }
      if (HANDS.filter(going).length < 2) return press;
      ride.click = now;
      return null;
    }
    if (!ride.click || now - ride.click < (hold ? HELD : TWICE)) return press;
    ride.click = 0;
    return press || 'hand';
  }
  const have = what => going(what) || count(state, what) > 0;
  const HAND_WORD = { beer: 'a beer', smoke: 'a smoke', snack: 'a snack', coffee: 'a coffee' };
  const HAND_KEY = { beer: 'V', smoke: 'N', snack: 'Y', coffee: 'T' };
  const NONE = { beer: 'No beer in the bag: six-packs at the co-op, the sheds or the corner store.', smoke: 'Nothing to smoke: packs at the co-op, the sheds or the corner store, or roll your own.',
    snack: 'No snacks: the corner store has them.', coffee: 'No coffee to go: the corner store has it.' };
  // What some beers are better for (snacks.js `pour`): a fire by you, the sun out, somebody there.
  const whereNow = () => ({ fire: !!mode?.fire || !!byFire(6), sun: !state.weather?.raining && nightNow() < 0.4, company: !!versus || !!crowd?.(me.position.x, me.position.z)?.folk?.length });
  // Takes one sip, drag or bite of what is open. A bite gives back some of the sprint legs at once.
  function useOne(what, n = 1) {
    if (mode?.kind === 'paint') paint.took(what, n);   // paintball: what it does for you there
    if (what === 'beer') { const got = takeSip(state, n, whereNow()); if (got.legs) bike.reserve = Math.min(100, (bike.reserve ?? 100) + got.legs * 100); }
    else if (what === 'smoke') takeDrag(state, n);
    else if (what === 'snack') { const back = takeBite(state, n); bike.reserve = Math.min(100, (bike.reserve ?? 100) + back * 100); }
    else sipCoffee(state, COFFEE_LASTS, n);
    if (what === 'snack' && !going(what) && state.now?.snack === 'apple') cored?.();   // what is left of it (appletree.js)
    if (what === 'snack' && SNACKS[state.now.snack]?.trip) { if (!going(what)) toast('It tastes like rain. Nothing happens. You could play some kendama.', 5); }
    else if (!going(what)) toast(what === 'beer' ? `Empty.${state.beers ? ` ${state.beers} more in the bag.` : ''}` : what === 'smoke' ? `Done.${state.smokes ? ` ${state.smokes} more to smoke.` : ''}`
      : what === 'snack' ? 'All gone.' : 'Empty cup.', 2);
  }
  // What L3 takes a sip, a drag or a bite of: what was just rolled or found, else of what is open the one last had or picked on
  // the d-pad, and with nothing open one more of the last. The bag gets out anything else.
  function handNow() {
    if (upNext && have(upNext)) return upNext;
    const open = [active, holding, ...HANDS].find(going);
    return open ?? [active, ...HANDS].find(have) ?? null;
  }
  // D-pad up and down (Finn, 2026-12-21: "up and down on the D-pad to change between consumables ... Active ones, at least. Like, you
  // have to go to square to ... select one that ... you're not using"): the next of what is open. It takes no sip and opens nothing.
  // False when there are not two open, so the press can do what it does otherwise (aim, or the front gears: main.js).
  const satNow = () => mode && (mode.seat || (mode.play?.words ? mode.play : mode.kind === 'camp' ? mode : null));
  function nextHand(dir) {
    const sat = satNow(), open = HANDS.filter(sat ? have : going);
    if (open.length < 2) return false;
    const to = open[(open.indexOf(handNow()) + dir + open.length) % open.length];
    if (sat) { if (going(to)) inHand(to); else upNext = to; sat.told = 0; return true; }      // sat down, anything you have on you, opened when you take some; the words there say which (seatWords)
    inHand(to);
    toast(`${HAND_WORD[to][0].toUpperCase() + HAND_WORD[to].slice(1)}: L3 takes a ${to === 'smoke' ? 'drag' : to === 'snack' ? 'bite' : 'sip'}.`, 1.8);
    return true;
  }
  // The same off the bike: on foot the d-pad up and down is only this (the stick walks); in a game it aims until two are open.
  let wasDpy = 0;
  function handPad(aim) {
    const press = aim.pad && aim.dpy && aim.dpy !== wasDpy ? aim.dpy : 0, foot = mode.kind === 'foot';
    wasDpy = aim.dpy;
    if (!aim.pad || !aim.dpy || mode.kind === 'disc' || !handsToo() || mode.bag || (!foot && !satNow() && HANDS.filter(going).length < 2)) return aim;
    if (press && !nextHand(-press) && !satNow() && HANDS.some(have)) {
      const one = HANDS.find(going);
      toast(`${one ? `Only ${HAND_WORD[one]} open` : 'Nothing open'}: □ is the bag, to get ${one ? 'another' : 'something'} out.`, 2.5);
    }
    return { ...aim, y: aim.sy || 0 };
  }
  // A drink, a smoke or a bite picked in the hotbar: R2, a click or F held is what V, N, Y or T is.
  const TAKE_KEY = { beer: 'sipBeer', smoke: 'sipSmoke', snack: 'eat', coffee: 'sipCoffee' };
  const discTilt = aim => mode.kind === 'disc' && aim.pad && aim.dpy ? { ...aim, y: aim.sy || 0 } : aim;   // in the stance the d-pad's up and down tilt the disc, only the stick aims
  const handTakes = aim => mode.kind === 'foot' && TAKE_KEY[gear.hand] && !(mode.bag || mode.para || mode.swing || mode.play && !mode.play.words || mode.mount) && (aim.r2 || mouseHeld || (aim.use && !mode.seat)) ? { ...aim, [TAKE_KEY[gear.hand]]: true } : aim;
  let nextTake = null, meterLeft = 0;
  function sideFrame(dt, aim) {
    const keys = { beer: !!aim.sipBeer, smoke: !!aim.sipSmoke, snack: !!aim.eat, coffee: !!aim.sipCoffee }, l3 = !!aim.l3;
    let want = null, byL3 = false;
    for (const w of HANDS) if (keys[w] && !was[w]) want = w;
    // L3 takes one of what is in hand, held for as long as it is held.
    if (l3 && !was.l3) { want = handNow(); byL3 = true; }
    const cup = mode.cup;                           // by the fire the beer or the mug goes up and down by itself (campFrame): a smoke goes in the other hand
    if (cup && want && want !== 'smoke') want = null;
    was = { ...keys, l3 };
    if (want && sipping) {                          // pressed mid-sip: kept, and done once this one is down; on its way down, back up it goes (stepTake)
      if (want === sipping.what && sipping.down >= 0) { sipping.byL3 = byL3; sipping.was = false; } else nextTake = want;
      want = null;
    }
    if (!want && !sipping && nextTake) { want = nextTake; nextTake = null; }
    if (want && !sipping) {
      if (!openOne(state, want)) toast(NONE[want], 2.5);
      else { sipping = { ...newTake(want), byL3, was: true }; inHand(want); }
    }
    let up = 0;
    if (sipping && !stepTake(sipping, dt, sipping.byL3 ? l3 : keys[sipping.what], useOne)) sipping = null;
    if (sipping) up = takeLift(sipping);
    if (second && (mode.kind !== 'foot' || !going(second) || !going(holding) || holding === second)) { if (!going(holding) && going(second)) holding = second; second = null; }
    if (state.cig > 0 && (holding === 'smoke' || second === 'smoke')) burn(state, dt);
    if (cup) { meDo.left = going('smoke') ? 'smoke' : null; meDo.liftL = up; if (going('smoke')) { burn(state, dt); drawMeter('smoke'); } meter.style.display = sipping ? 'block' : 'none'; return; }
    const right = going(holding) ? holding : HANDS.find(w => going(w) && w !== second) ?? null;
    const shown = sipping?.what ?? (going(active) ? active : right);
    meterLeft = sipping ? 3 : Math.max(0, meterLeft - dt);
    const sat = mode.seat || mode.play || mode.kind === 'camp', shows = shown && (!sat || meterLeft > 0);      // sat down, how much is left is said while you have some and a moment after
    meter.style.display = shows ? 'block' : 'none';
    if (shows) drawMeter(shown);
    // In the right hand, coming up to the mouth for each sip, drag or bite (poseMe draws it); a smoke beside it in the left.
    const rw = sipping && sipping.what !== second ? sipping.what : right;
    meDo.what = rw === 'coffee' ? (COFFEES[state.now?.coffee]?.cup === 'mug' ? 'coffee' : 'togo') : rw; meDo.lift = sipping && sipping.what === rw ? up : 0;
    meDo.left = cellUI.up && sipping?.what !== second ? null : second;   // a phone in that hand: the smoke is only seen going up for a drag
    meDo.liftL = second && sipping?.what === second ? up : 0;
    meDo.full = rw === 'coffee' ? state.cup : null;
  }
  // A break: stopped on the bike, the start card's beer, smoke, snack or coffee; on foot it is just opened and carried.
  function startBreak(what) {
    const had = going(what);
    if (!openOne(state, what)) return;
    if (afoot) {                                   // on foot, you walk about with it
      inHand(what);
      const B = BEERS[state.now.beer], S = smokeKind(state), tub = mode?.seat?.tub;
      const opened = had ? `Back to ${HAND_WORD[what]}` : what === 'beer' && B?.fizz ? `Pop! Opened the ${B.short}${tub ? ', in the hot tub. Best day ever' : ''}` : what === 'smoke' && S.vape ? `Took out ${S.one}` : `Opened ${HAND_WORD[what]}`;
      toast(`${opened}.${fingers() ? '' : ` ${onPad ? 'L3' : HAND_KEY[what]} takes a ${what === 'smoke' ? (S.vape ? 'hit' : 'drag') : what === 'snack' ? 'bite' : what === 'beer' && B?.fizz ? 'swig' : 'sip'}, held for more.`}`, 4);
      return;
    }
    const side = bike.heading + Math.PI / 2;
    getOff('break', { t: 0, what, yaw: bike.heading + Math.PI + 0.6, pitch: 0, take: null, done: false, wasA: true, wasB: true });
    stand(bike.x + Math.sin(side) * 0.9, bike.z + Math.cos(side) * 0.9, bike.heading + Math.PI);
    meter.style.display = 'block';
    const K = smokeKind(state);
    const B = BEERS[state.now.beer] ?? BEERS[HOUSE_BEER];
    toast(what === 'beer' ? (had ? 'Back to that beer.' : B.fizz ? `Pop! ${B.name}, the whole bottle: ${B.sips} sips, and every one a bit of buzz.` : `Cracked a ${B.short}. Each sip is a bit of buzz: tricks pay double, but the aim wobbles.`)
      : what === 'smoke' ? (had ? `${lightWord(K)} the rest of ${K.one}.` : K.vape ? `Took out ${K.one}. Each hit steadies the aim a little, and costs the legs less than a cigarette.` : K.weed ? `Lit ${K.one}. Each drag gets you a little higher: tricks pay more, the snacks count double.` : `Lit ${K.one}. Each drag steadies the aim, and costs the legs a little sprint.`)
      : what === 'snack' ? `${(SNACKS[state.now.snack] ?? SNACKS.clif).name}. Each bite gives the legs back a little.` : `${(COFFEES[state.now.coffee] ?? COFFEES.dunkin).name}. Each sip, a little more power for a while.`, 4);
  }
  // Either stick, J L I K, the mouse or a finger turns the view round you (mode.yaw, mode.pitch) and tips it.
  function lookRound(dt, aim) {
    const on = v => Math.abs(v || 0) > 0.15 ? v : 0;
    mode.yaw -= (on(aim.rx) + on(aim.x) + (aim.cam?.[0] || 0)) * dt * 2.2 + mouseDX * 0.0024;
    mode.pitch = Math.max(-0.7, Math.min(0.8, (mode.pitch ?? 0) + (-on(aim.ry) + (aim.cam?.[1] || 0)) * dt * 1.4 - mouseDY * 0.0018));
    mouseDX = mouseDY = 0;
  }
  function breakFrame(dt, aim) {
    mode.t += dt;
    const what = mode.what;
    if (what === 'smoke') burn(state, dt);         // a lit cigarette burns down by itself, more slowly than drags take it
    if (versus?.kind === 'hang' && mode.t > versus.next && versus.chat.length) { toast(`${versus.name}: “${versus.chat.shift()}”`, 6); versus.next = mode.t + 10; }
    // ✕ or Space: the hand comes up for a sip, a drag or a bite (one at a time); △ or 2, once it's finished, opens another.
    const pressA = aim.a && !mode.wasA, pressB = aim.b && !mode.wasB;
    mode.wasA = aim.a; mode.wasB = aim.b;
    if (pressA && !mode.take && going(what)) mode.take = { ...newTake(what), was: true };   // held, it goes on (stepTake)
    if (mode.take && !stepTake(mode.take, dt, aim.a, useOne)) mode.take = null;
    const now = state[SLOT[what]];
    if (!now && !mode.done && !mode.take) {
      mode.done = true;
      if (count(state, what)) toast(`△ or 2 opens another (${count(state, what)} left).`, 4);
    }
    if (mode.done && pressB && count(state, what) > 0) { openOne(state, what); mode.done = false; }
    const p = me.position, yaw = me.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw);
    meDo.what = now > 0 || mode.take ? (what === 'coffee' ? 'togo' : what) : null;      // the hand comes up for each one (poseMe)
    meDo.lift = mode.take ? takeLift(mode.take) : 0;
    // The view is yours (Finn, 2026-12-21: "camera control instead of it panning 360"): it stays where you leave it.
    const e = eye();
    lookRound(dt, aim);
    if (fp()) { me.rotation.y = mode.yaw + Math.PI - 0.6; follow(e.x, e.y, e.z, new THREE.Vector3(p.x + fx * 6, p.y + 1.2 + 6 * (headTilt() + mode.pitch), p.z + fz * 6), dt, true); }   // the view, and the can coming up
    else follow(p.x + Math.sin(mode.yaw) * 3.2, p.y + 1.7 - 1.5 * mode.pitch, p.z + Math.cos(mode.yaw) * 3.2, new THREE.Vector3(p.x, p.y + 1.2 + 0.8 * mode.pitch, p.z), dt);
    help.textContent = help.textContent.replace(/sip \(a drag\)/, what === 'smoke' ? 'drag' : what === 'snack' ? 'bite' : 'sip');
    drawMeter(what);
    panel.textContent = what === 'beer' ? `${state.buzz > 0 ? `Buzzed ${Math.ceil(state.buzz / 60)} min` : 'Not buzzed yet'} · ${state.beers} more in the bag`
      : what === 'smoke' ? (smokeKind(state).weed ? `${state.high > 0 ? `High ${Math.ceil(state.high / 60)} min` : 'Not high yet'} · ${state.smokes} more to smoke`
        : `${state.steady > 0 ? `Steady ${Math.ceil(state.steady / 60)} min` : 'Not steady yet'} · legs ${Math.round((1 - (state.lungs || 0)) * 100)}% · ${state.smokes} more to smoke`)
      : what === 'snack' ? `${state.fed > 0 ? `Fed ${Math.ceil(state.fed / 60)} min` : 'Hungry'} · ${count(state, 'snack')} more snacks`
      : `${state.boost > 0 ? `Coffee ${Math.ceil(state.boost / 60)} min` : 'No coffee in you yet'} · ${count(state, 'coffee')} more`;
  }
  // In first person the head goes with the hand (radians of look, up positive): back for a long pull on a can, down to see
  // the cigarette or the snack coming up.
  const headTilt = () => meDo.lift * ({ beer: 0.18, togo: -0.3, smoke: -0.22, snack: -0.25 }[meDo.what] ?? 0);

  // ---- Trail work (trailwork.js): stood by the job, a stroke for each press of the button (held, it keeps going at an
  // easy pace). The saw goes back and forth, the McLeod chops. Done, the rider gets back on; a dug jump is ridden from the top. ----
  function startWork(job, { progress, finished }) {
    const J = job.J ?? JOBS[job.kind], [jx, jz] = job.at;
    // Stand a metre and a bit off the job, on the side of it you came from, facing it.
    const from = afoot ? me.position : bike, away = Math.atan2(from.x - jx, from.z - jz), off = job.kind === 'deadfall' ? 1.2 : job.kind === 'mud' ? 0.6 : 1.4;
    getOff('work', { job, J, strokes: 0, t: 0, swing: 0, gap: 0, pull: 0, progress, finished });
    if (job.stand) stand(...job.stand); else stand(jx + Math.sin(away) * off, jz + Math.cos(away) * off, away + Math.PI);
    workView();
    held.visible = false;
    saw.visible = J.tool === 'saw'; mcleod.visible = J.tool === 'mcleod'; hammer.visible = J.tool === 'hammer'; axe.visible = J.tool === 'axe'; wrench.visible = J.tool === 'wrench'; loppers.visible = J.tool === 'loppers'; spade.visible = J.tool === 'spade';
    bar.style.display = 'block';
    fill.style.width = '0%';
    const g = J.feel && WORK_GOLD[J.tool === 'wrench' ? 'pull' : 'swing'];
    beat.style.display = g ? 'block' : 'none';
    if (g) { gold.style.left = `${g[0] * 100}%`; gold.style.width = `${(g[1] - g[0]) * 100}%`; tick.style.left = '0%'; }
  }
  // Where a job is seen from: over a shoulder, on whichever side has most room (walls, trunks and banks are kept out of the way), so the
  // work is in front of you both. A bike left where you have to stand goes to the other side, on its kickstand, till you get back on.
  function workView() {
    const tall = [2, 3, 4, 10], leafy = world.PLANTS.filter(q => tall.includes(q[3]) && Math.hypot(q[0] - me.position.x, q[1] - me.position.z) < 6);   // laurel, witch hazel, swamp shrubs: as tall as you
    mode.free = (x, y, z) => camFree(x, y, z) && !leafy.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.1 * q[2]);
    const p = me.position, yaw = me.rotation.y, at = { x: p.x, y: p.y + 1.3, z: p.z };
    const sides = [0.75, -0.75, 1.15, -1.15, 0.35, -0.35, 1.7, -1.7, 2.3, -2.3].map(a => [a, behind(at, yaw + a, -0.2, 4, mode.free).far]), room = Math.min(3.9, Math.max(...sides.map(q => q[1])));
    mode.side = sides.find(q => q[1] >= room)[0];
    if (afoot || Math.hypot(bike.x - p.x, bike.z - p.z) > 1.6) return;
    const s = Math.sin(yaw), c = Math.cos(yaw), k = -Math.sign(mode.side);     // k: which side of you (right is 1) the view isn't from
    for (const [side, back] of [[k * 1.5, 0.3], [k * 1.6, 1.2], [-k * 1.7, 0.2], [k * 0.6, 2.4], [-k * 0.6, 2.4]]) {
      const x = p.x - c * side - s * back, z = p.z + s * side - c * back;
      if (world.blocked(x, z) || Math.abs(ground(x, z) - p.y) > 0.35) continue;
      parkPose({ x, z, heading: yaw }); parkBike();
      mode.aside = true;
      return;
    }
  }
  function workFrame(dt, aim) {
    const m = mode, press = aim.a && !wasA;
    wasA = aim.a;
    m.t += dt; m.gap -= dt;
    const good = m.J.feel ? workFeel(m.J.tool, m, dt, press, aim.a) : (press && m.swing <= 0.12) || (aim.a && !press && m.gap <= 0 && m.swing <= 0) ? 1 : 0;   // a tap is a quick stroke; held, one every 0.45 s
    if (m.J.feel) tick.style.left = `${m.at * 100}%`;
    if (m.strokes < m.J.strokes && good) {
      m.strokes = Math.min(m.J.strokes, m.strokes + good); m.swing = 0.3; m.gap = 0.45;
      if (good > 1) { sound.ding?.(); beat.style.boxShadow = '0 0 12px #facc15'; setTimeout(() => { beat.style.boxShadow = 'none'; }, 160); }
      if (m.J.tool === 'saw') sound.saw?.(m.strokes % 2); else if (m.J.tool === 'axe' || m.J.tool === 'hammer') sound.axe?.(); else if (m.J.tool === 'wrench') sound.ratchet?.(); else if (m.J.tool === 'loppers') sound.shave?.(); else if (m.J.tool === 'hand') sound.footstep?.('leaves'); else if (m.job.kind === 'mud') sound.stone?.(); else sound.chop?.();
      m.progress?.(m.job, m.strokes / m.J.strokes);
    }
    m.swing = Math.max(0, m.swing - dt);
    const k = 1 - m.swing / 0.3;                  // 0 to 1 through a stroke
    if (m.J.tool === 'saw') arm.rotation.set(-0.55 + 0.3 * Math.sin(k * Math.PI) * (m.strokes % 2 ? 1 : -1), 0, 0);   // reaching down to the trunk, pushing and pulling
    else if (m.J.feel && m.J.tool === 'wrench') arm.rotation.set(-1.25 + 0.75 * (m.swing > 0 ? 1 - k : m.at), 0, 0);   // leaning on the wrench, and back for the next
    else if (m.J.tool === 'loppers') arm.rotation.set(-1.75 + 0.2 * Math.sin(k * Math.PI), 0, 0.1);   // up at it, and a squeeze
    else if (m.J.tool === 'hand') arm.rotation.set(-0.3 - 0.5 * Math.sin(k * Math.PI), 0, 0.2);   // stooping for sticks
    else if (m.J.tool === 'axe') arm.rotation.set(m.swing > 0 ? -2.6 + 1.25 * k * k : -1.1, 0, 0);   // up over the shoulder, then level into the trunk
    else arm.rotation.set(m.swing > 0 ? -2.3 + 2.0 * k * k : -0.6, 0, 0);   // up over the shoulder, then down into the ground
    meDo.work = working(m.J.tool, m.swing > 0 ? k : 1, m.strokes);   // the rest of the body at it
    fill.style.width = `${Math.min(1, m.strokes / m.J.strokes) * 100}%`;
    const p = me.position, yaw = me.rotation.y, q = behind({ x: p.x, y: p.y + 1.3, z: p.z }, yaw + m.side + 0.12 * Math.sin(m.t * 0.4), -0.2, 4, m.free);
    follow(q.x, q.y, q.z, new THREE.Vector3(p.x + Math.sin(yaw) * 0.9, p.y + 0.85, p.z + Math.cos(yaw) * 0.9), dt);
    if (m.J.tool === 'axe' && m.job.tree) {         // the tree shivers at each blow
      const shake = m.swing > 0.18 ? Math.sin(m.t * 60) * 0.004 : 0;
      chips.forEach((c, i) => { const u = Math.min(1, (0.3 - m.swing) / 0.3 + i * 0.05); c.visible = m.swing > 0 && u < 1; c.position.set(m.job.at[0] + Math.sin(i * 2.3) * u * 0.6 + shake, ground(...m.job.at) + 1 + u * 0.4 - u * u * 0.9, m.job.at[1] + Math.cos(i * 1.7) * u * 0.6); });
    }
    panel.textContent = `${m.J.doing}${m.job.trail ? ` · ${m.job.trail}` : ''}`;
    if (m.strokes >= m.J.strokes && m.swing <= 0) {
      const { job, finished } = m;
      chips.forEach(c => { c.visible = false; });
      getOn();
      finished(job);
    }
  }
  // The start card for a job: the tool's name and what it pays, or where to get the tool.
  function offerWork(job, has, hooks) {
    const J = job.J ?? JOBS[job.kind], T = TOOLS[J.tool], what = J.verb[0].toUpperCase() + J.verb.slice(1);
    openMenu(job.kind === 'bridge' ? `Mend the bridge: ${job.trail}` : job.kind === 'draw' ? `Free the drawbridge: ${job.trail}` : `${what}${job.trail ? ` on ${job.trail}` : ''}`, has
      ? [{ label: `${what} with the ${T.name.split(' ').slice(-2).join(' ')}`, note: `+${J.pay} caps`, go: () => startWork(job, hooks) }]
      : [{ label: `It needs a ${T.name}`, note: `${T.price} caps at any workshop, with the supplies. ${T.note}.`, go: getOn }]);
  }
  // A few cans staked out in front of you, the nearest at 10 m (setUpCans in venues.js), shot from beside the bike.
  function startCans() {
    const at = place(), r = setUpCans(at.x, at.z, at.yaw);
    if (!r) { if (!afoot) getOn(); toast('No room to set up cans here: trees or water all round. Try somewhere more open.', 4); return; }
    r.empties = state.empties > 0;                 // your empties from the bag, when you have some; they go back in it after
    buildTargets(r, freeCans);
    scene.add(freeCans);
    startShooting(true, r);
    toast(`Set up ${r.empties ? 'your empties' : `${r.cans.length} cans`}, ${r.dist.map(US.yd).join(', ')} yards out. Knock them down as often as you like. Esc or ◯ packs up.`, 5);
  }
  // A game's start card: with cigarettes and room, a smoke first is offered too; the card comes back after it.
  function openGame(title, options) {
    if ((state.smokes > 0 || state.cig > 0) && !(state.steady > 0) && options.length < 3) {
      options = [...options, { label: 'Have a smoke first', note: `${state.smokes} left · a steadier aim for ${STEADY_LASTS / 60} minutes of riding; ${Math.round(LUNGS_PER * 100)}% less sprint`,
        go: () => { startBreak('smoke'); mode.then = () => openMenu(title, options.slice(0, -1)); } }];
    }
    openMenu(title, options);
  }

  // ---- Coffee outside ----
  function startBrew() {
    const at = place(1.1), view = viewAt(at.x, at.z), side = afoot ? at.yaw + Math.PI : bike.heading + Math.PI / 2;
    const sx = at.x - Math.sin(side) * 0.6 * (afoot ? 1 : 0), sz = at.z - Math.cos(side) * 0.6 * (afoot ? 1 : 0);   // on foot, the stove goes down in front of you
    stove.position.set(sx, ground(sx, sz), sz); stove.rotation.y = side;
    stove.visible = true; brewKit.burner(burnerOf(state)); brewKit.show('coffee');
    getOff('brew', { t: 0, view, yaw: bike.heading, pitch: 0 });
    stand(sx + Math.sin(side) * 0.6, sz + Math.cos(side) * 0.6, side + Math.PI);
    mode.pot = useBeans(state);
    sound.stove();
    toast(view ? `Coffee outside, at ${view.name}.` : 'Brewing a pot by the trail.');
  }
  function brewFrame(dt, aim) {
    mode.t += dt;
    smoke.steam(stove, stove.localToWorld(hotAt.copy(brewKit.out.hot)), dt, 1.3 * Math.min(1, mode.t / 2));
    const p = stove.position, e = eye();
    lookRound(dt, aim);
    if (fp()) follow(e.x, e.y, e.z, new THREE.Vector3(p.x, p.y + 0.3, p.z), dt);   // looking down at the pot
    else follow(p.x + Math.sin(mode.yaw) * 4, p.y + 1.8 - 1.5 * mode.pitch, p.z + Math.cos(mode.yaw) * 4, new THREE.Vector3(p.x, p.y + 0.6, p.z), dt);
    panel.textContent = `Brewing… ${Math.max(0, BREW - mode.t).toFixed(0)} s`;
    if (mode.t < BREW) return;
    const view = mode.view, first = view?.summit != null && !(state.brewedAt ??= []).includes(view.summit);
    hadCoffee(state, COFFEE_LASTS * (view ? 2 : 1.25));
    getOn();
    if (first) { state.brewedAt.push(view.summit); earn(3, `Coffee outside at ${view.name}. Good for ${Math.round(state.boost / 60)} minutes.`); }
    else toast(`Coffee's good. ${Math.round(state.boost / 60)} minutes of it${view ? ', with a view' : ''}.`);
  }

  // ---- Overnighters (camp.js has the rules): a shelter pitched off the trail, a fire if there is wood, sitting by it as
  // the light goes, and a night slept through to the morning. The campsites have a stone ring, log benches and a woodpile.
  const tubeTo = (parent, color, r, a, b, sides = 7) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, sides), flat(color)), d = b.clone().sub(a);
    m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    m.castShadow = true; parent.add(m); return m;
  };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  // A ring of stones round a bed of ash, centred on the group.
  const fireRing = parent => {
    put(new THREE.CircleGeometry(0.5, 12).rotateX(-Math.PI / 2), 0x2b2622, 0, 0.02, 0, parent).receiveShadow = true;
    for (let i = 0; i < 9; i++) put(new THREE.DodecahedronGeometry(0.12 + (i % 3) * 0.02, 0), [0x8a877f, 0x6f6c66, 0x9b978d][i % 3], Math.sin(i * 0.698) * 0.6, 0.07, Math.cos(i * 0.698) * 0.6, parent).rotation.set(i, i * 2, 0);
  };
  const logAt = (parent, len, r, x, y, z, yaw) => { const m = put(new THREE.CylinderGeometry(r, r * 1.05, len, 8).rotateZ(Math.PI / 2), 0x6b4a2f, x, y, z, parent); m.rotation.y = yaw; return m; };
  for (const c of CAMPSITES) {
    const g = new THREE.Group(), y = ground(c.x, c.z);
    g.position.set(c.x, y, c.z); g.rotation.y = c.facing;
    fireRing(g);
    for (const s of [-1, 1]) logAt(g, 1.7, 0.17, s * 1.9, 0.17, 0.2, Math.PI / 2);                 // benches either side, looking at the view past the fire
    for (let i = 0; i < 5; i++) logAt(g, 0.7, 0.07, 1.6 + (i % 3) * 0.15, 0.07 + Math.floor(i / 3) * 0.13, -2 - (i % 3) * 0.02, 0.1 * i);   // the woodpile
    tubeTo(g, 0x6b4f33, 0.04, V3(-1.4, 0, -2.2), V3(-1.4, 1.1, -2.2));                                  // a signpost
    put(new THREE.BoxGeometry(0.5, 0.22, 0.04), 0x8b6a44, -1.4, 1.05, -2.18, g);
    scene.add(g);
  }
  // The fire: logs, flames that flicker, embers rising, smoke, and a warm light that matters only after dark.
  const fireG = new THREE.Group(), ownRing = new THREE.Group();
  fireRing(ownRing); fireG.add(ownRing);
  for (let i = 0; i < 4; i++) { const m = logAt(fireG, 0.7, 0.06, Math.sin(i * 1.57) * 0.12, 0.12, Math.cos(i * 1.57) * 0.12, i * 1.57 + 0.4); m.rotation.z = 0.5; m.material.color.setHex(0x3d2a1a); }
  const flameMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const flames = [[0xff7a1c, 0.22, 0.75], [0xffa531, 0.16, 0.6], [0xffd36b, 0.1, 0.45], [0xff6a14, 0.14, 0.5], [0xffb347, 0.12, 0.55]].map(([c, r, h], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0), flameMat(c));
    m.position.set(i ? Math.sin(i * 1.9) * 0.13 : 0, 0.12, i ? Math.cos(i * 1.9) * 0.13 : 0); fireG.add(m); return m;
  });
  const embers = [...Array(14)].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.025), flameMat(0xffb347)); fireG.add(m); return m; });
  const smokeP = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0x9a9a9a, transparent: true, opacity: 0, depthWrite: false })); fireG.add(m); return m; });
  let fireBurn = 0;                               // how high it burns: main.js hands it to hubMesh.js, which lights the woods round it
  fireG.visible = false;
  scene.add(forFriends(fireG)); flames.forEach(f => forFriends(f)); embers.forEach(e => forFriends(e, { when: () => false }));     // embers drift: left out of the fire's shape
  // Shelters, each built along +z with its door at +z, toward the fire.
  // They are the same shapes you put up by hand (pitching.js), and go up from the bundle while you watch.
  const pitching = createPitching({ scene, state, map: MAP_ID, sound, toast, save, me, get meDo() { return meDo; }, bod, ground, fromHere, reachDown, chip: t => chip(t, false), fp: () => fp(), glide: glideCam, buzz: (...a) => buzz(...a), walker: () => walker, mode: () => mode,
    blocked: (x, z, y) => world.walkBlocked(x, z, y, 0.28), yaw: () => footCam, idle: () => camAt.idle, mouse: () => mouseHeld,
    // Your eyes go to what your hands are doing, until you look elsewhere.
    turnTo(yaw, pitch, dt) { const k = 1 - Math.exp(-6 * dt); footCam += Math.atan2(Math.sin(yaw - footCam), Math.cos(yaw - footCam)) * k; footPitch += (pitch - footPitch) * k; },
    waits: dt => { const w = (mode.wait -= dt) > 0; return w; },
    words: aim => aim.pad ? { use: 'R2', act: '△', skip: 'R1', turn: 'L1 R1', done: '◯', pick: 'd-pad ← →' } : fingers() ? { use: 'Put', act: 'Move', skip: 'Turn ▶', turn: '', done: '', pick: 'Tap' } : { use: 'F or click', act: 'E', skip: 'X', turn: 'Z X', done: 'Esc', pick: 'The wheel or a number:' },
    flick(aim) { const step = (aim.pad && aim.dpx && aim.dpx !== mode.wasDpx ? aim.dpx : 0) + Math.sign(hotWheel), tap = pitchTap; mode.wasDpx = aim.dpx; hotWheel = 0; pitchTap = null; return { step, tap }; },
    look: (aim, dt) => lookAbout(aim, dt), view: dt => shoulderView(dt),
    still() { Object.assign(meDo, { moving: 0, speed: 0, bank: 0, air: 0, thud: 0 }); },
    walk(dt, aim) {
      lookAbout(aim, dt, true);
      if (aim.pad && aim.dpx && aim.x === aim.dpx) aim = { ...aim, x: 0 };
      const went = walkOn({ ...aim, tilt: 0 }, footCam, dt, 0.8);
      if (fp()) me.rotation.y = footCam; else if (went) { const t = Math.atan2(went.dx, went.dz) - me.rotation.y; me.rotation.y += Math.atan2(Math.sin(t), Math.cos(t)) * (1 - Math.exp(-13 * dt)); }
      swimming(dt, went);
      if (mode.sink > 0.3) pitchOver();
    },
    putOut: p => { if (ownFire && Math.hypot(ownFire.x - p.x, ownFire.z - p.z) < 1) putOutFire(); },
    kindle: p => kindle(p.x, p.z, { spend: true }), bedUp: T => { if (T.l !== 'roll' && T.l !== 'leaves') skill('pitch'); did('camp', 1, siteAt(T.p.x, T.p.z, 14)?.name); }, finish: () => pitchOver() });
  let pitchTap = null;                             // a number key pressed while setting up: which tile
  const shelters = Object.fromEntries(['tent', 'hot', 'tarp', 'bivy'].map(k => [k, pitching.shelter(k)]));
  shelters.hammock = new THREE.Group();          // made again for each pitch, between the two trees picked (hangHammock)
  // No shelter: the sleeping bag rolled out on its pad by the fire (no bag, nothing: you lie on the leaves).
  const bedroll = new THREE.Group();
  put(new THREE.BoxGeometry(0.6, 0.03, 1.9), 0x3b5b7a, 0, 0.015, 0, bedroll);
  { const b = put(new THREE.SphereGeometry(1, 10, 6), 0xb4532a, 0, 0.1, -0.05, bedroll); b.scale.set(0.3, 0.12, 0.9); bedroll.userData.bag = b; }
  bedroll.visible = false; scene.add(forFriends(bedroll));
  // No sleeping bag: leaves raked into a bed, a low heap of them as one mesh.
  const leafBed = (() => {
    const g = new THREE.BufferGeometry(), P = [], C = [], c = new THREE.Color(), rnd = n => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
    for (let i = 0; i < 420; i++) {
      const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 500)), x = Math.sin(a) * r * 0.55, z = Math.cos(a) * r * 1.1, y = 0.012 + 0.075 * (1 - r * r) * rnd(i + 900), s = 0.035 + 0.035 * rnd(i + 1300), w = rnd(i + 1700) * 6.28, tip = (rnd(i + 2100) - 0.5) * 0.06;
      const at = (u, v, h) => P.push(x + (u * Math.cos(w) - v * Math.sin(w)) * s, y + h, z + (u * Math.sin(w) + v * Math.cos(w)) * s);
      at(-1, 0, 0); at(0, 0.6, tip); at(1, 0, 0); at(-1, 0, 0); at(1, 0, 0); at(0, -0.6, -tip * 0.3);
      c.set([0xa8652c, 0x8a4f24, 0xc08a3a, 0x74502c][i % 4]); for (let k = 0; k < 6; k++) C.push(c.r, c.g, c.b);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.receiveShadow = true; m.visible = false; scene.add(forFriends(m));
    return m;
  })();
  for (const s of Object.values(shelters)) { s.visible = false; scene.add(forFriends(s)); }
  // A hammock between two trunks: a strap round each at head height, the cords down to the gathered ends, and the body sagging
  // between them, widest in the middle. a and b are trees ([x, z, size]); returns where you lie, the middle of it.
  const HAMMOCK = 0x2f7d6d, STRAP = 0x1f2937, TIE = 1.75;
  function hangHammock(a, b) {
    const g = shelters.hammock;
    for (const c of [...g.children]) { g.remove(c); c.geometry?.dispose(); }
    g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    const A = V3(a[0], ground(a[0], a[1]), a[1]), B = V3(b[0], ground(b[0], b[1]), b[1]);
    const d = B.clone().sub(A).setY(0), len = d.length(), dir = d.clone().normalize(), side = V3(-dir.z, 0, dir.x);
    const ra = world.treeRadius(a[2]), rb = world.treeRadius(b[2]);
    for (const [T, r, s] of [[A, ra, 1], [B, rb, -1]]) {      // the strap round the trunk, and the cord to the end of the hammock
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.015, 0.018, 4, 12).rotateX(Math.PI / 2), flat(STRAP));
      ring.position.set(T.x, T.y + TIE, T.z); g.add(ring);
      const from = V3(T.x, T.y + TIE, T.z).addScaledVector(dir, s * r), end = from.clone().addScaledVector(dir, s * 0.55);
      end.y = (A.y + B.y) / 2 + 1.25;
      tubeTo(g, STRAP, 0.012, from, end, 5);
    }
    // The body: 16 along, 7 across; it hangs 0.45 m in the middle below the ends, 1.2 m wide where you lie.
    const L0 = ra + 0.55, L1 = len - rb - 0.55, N = 16, M = 7, pos = [], idx = [];
    const y0 = (A.y + B.y) / 2 + 1.25;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
      const u = i / N, v = j / M * 2 - 1, along = L0 + (L1 - L0) * u, sag = Math.sin(Math.PI * u), w = 0.6 * Math.sqrt(sag);
      const p = A.clone().setY(y0).addScaledVector(dir, along).addScaledVector(side, v * w);
      p.y -= 0.45 * sag - 0.12 * v * v * sag;      // a cradle across, the edges up
      pos.push(p.x, p.y, p.z);
      if (i < N && j < M) { const k = i * (M + 1) + j; idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const body = new THREE.Mesh(geo, flat(HAMMOCK)); body.material.side = THREE.DoubleSide; body.castShadow = true; g.add(body);
    g.visible = true;
    const mid = A.clone().lerp(B, 0.5); mid.y = y0 - 0.45;
    g.position.copy(mid); for (const c of g.children) c.position.sub(mid);       // about its own middle, so it can be sent (showing.js)
    return { mid, dir, side };
  }
  // Picking the trees on foot: a strap shown round the first one tied, until the second is picked.
  const firstStrap = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 4, 12).rotateX(Math.PI / 2), flat(STRAP));
  firstStrap.visible = false; scene.add(firstStrap);
  // Where you sit by the fire: a log (at a campsite, its bench), and you on it, dressed as you are (poseMe, meDo.sit).
  const sitter = new THREE.Group(), seat = logAt(sitter, 1.2, 0.16, 0, 0.16, -0.05, 0);
  const sitDown = () => { me.position.copy(sitter.position); me.rotation.y = sitter.rotation.y; me.visible = true; meDo.sit = true; held.visible = false; };
  sitter.visible = false;
  scene.add(forFriends(sitter));
  const dusk = document.createElement('div');    // the dark of a night's sleep
  Object.assign(dusk.style, { position: 'fixed', inset: '0', background: '#000', opacity: '0', pointerEvents: 'none', display: 'none' });
  document.body.append(dusk);
  // The phone in your hand and what is on it (cell.js). It goes away with whatever you start doing.
  let cellHeld = 0;
  const cellAway = () => mode.kind !== 'foot' || !!(mode.bag || mode.para || mode.swing || mode.play || mode.mount);
  const cellUI = createCell({ renderer, sound, state, save, toast, calls, who: () => ({ kit: state.kit, look: state.look }), clock: () => hhmm(state.clock ?? 12).replace(/^0/, ''),
    dusk: () => { const h = sunHour(state.clock ?? 12, state.year); return !!state.settings.daynight && h > 16.8 && h < 18.7; } });
  const hhmm = h => { const m = Math.floor(h * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const nightNow = () => state.settings.daynight ? 1 - lightAt(sunAt(state.clock, state.year).up) : 0;
  // How much the bags carry, worked out again only when the build changes.
  let carryOf = { build: null, n: 1 };
  const carry = () => { if (carryOf.build !== state.build) carryOf = { build: state.build, n: bagRoom(resolve(state.build)) }; return roomOf(state, carryOf.n); };
  // Where a camp would go from here: at a campsite, its ring; otherwise beside the bike, on whichever side is flat and clear.
  // o: where from (the bike, or you on foot: { x, z, heading }). tent: false sleeps under the stars, with no shelter to pitch.
  // A fire of your own already lit near (ownFire) is the camp's fire.
  function campSpot(o = afoot ? { x: me.position.x, z: me.position.z, heading: me.rotation.y } : bike, tent = true) {
    const site = siteAt(o.x, o.z, 14);
    if (site) { const [tx, tz] = tentSpot(site); return { site, fire: [site.x, site.z], tent: [tx, tz], face: site.facing, wood: true }; }
    const lit = ownFire && Math.hypot(ownFire.x - o.x, ownFire.z - o.z) < 8 ? [ownFire.x, ownFire.z] : null;
    if (!tent) {                                  // under the stars: only the fire (yours, or one laid here if there's wood) and somewhere to lie
      if (lit) return { fire: lit, tent: null, face: Math.atan2(o.x - lit[0], o.z - lit[1]), wood: true, own: true };
      const f = [o.x + Math.sin(o.heading) * 1.6, o.z + Math.cos(o.heading) * 1.6], why = fireable(...f);
      if (why) return { why };
      return { fire: f, tent: null, face: o.heading + Math.PI, wood: firewood(...f) || (state.wood || 0) >= FIRE_WOOD };
    }
    const why = campable(o.x, o.z);
    if (why) return { why };
    if (lit) {                                    // the tent pitched by your fire, on whichever side is flat and clear
      for (let k = 0; k < 8; k++) {
        const a = Math.atan2(o.x - lit[0], o.z - lit[1]) + Math.PI / 2 + k * Math.PI / 4, t = [lit[0] + Math.sin(a) * 4, lit[1] + Math.cos(a) * 4];
        if (!campable(...t) && !world.blocked(...t, 0)) return { fire: lit, tent: t, face: a + Math.PI, wood: true, own: true };
      }
    }
    for (const s of [1, -1]) {
      const a = o.heading + s * Math.PI / 2, f = [o.x + Math.sin(a) * 3, o.z + Math.cos(a) * 3], t = [o.x + Math.sin(a) * 6.5, o.z + Math.cos(a) * 6.5];
      if (campable(...f) || campable(...t) || world.blocked(...f, 0) || world.blocked(...t, 0)) continue;
      return { fire: f, tent: t, face: a + Math.PI, wood: firewood(...f) || (state.wood || 0) >= FIRE_WOOD };
    }
    return { why: 'No room for a tent here: trees or rocks in the way. Try a more open spot.' };
  }
  // A shelter that can go up from here, or null for a night under the stars (no kit, or it doesn't fit the bags, or a hammock).
  const pitchable = () => hasKit(state) && !packed(state, carry()) && !SHELTERS[camp(state).shelter]?.hang ? camp(state).shelter : null;
  // Your standing camp somewhere else comes down when you make another.
  function strikeOld() { if (!camp(state).pitched) return; strikeCamp(state); pitching.clear(); }
  function startCamp({ stars = false, lent = null } = {}) {      // lent: a shelter somebody hands you there, whatever your bags hold
    const kit = stars ? null : lent ?? pitchable();
    const why = !stars && !kit ? packed(state, carry()) : '', spot = !why && campSpot(undefined, !!kit);
    if (why || spot.why) { toast(why || spot.why, 5); return; }
    if (kit) skill('pitch');
    if (!lent) strikeOld();
    if (spot.wood) skill('fire');
    did('camp', 1, siteAt(bike.x, bike.z, 14)?.name);   // awards.js
    // The camp's fire: dead wood about, or the wood you carry (FIRE_WOOD of it), or your own fire already going.
    if (spot.wood && !spot.own && !spot.site && !firewood(...spot.fire)) state.wood = Math.max(0, (state.wood || 0) - FIRE_WOOD);
    const fresh = !spot.own;                      // lit now, or yours already going
    ownFire = null;                               // your own fire becomes the camp's
    if (bod.sit < 0.1) fromHere(true);
    chairG.visible = stove.visible = spit.visible = false;
    const [fx, fz] = spot.fire, [tx, tz] = spot.tent ?? [fx - Math.sin(spot.face) * 2.6, fz - Math.cos(spot.face) * 2.6];
    getOff('camp', { t: 0, site: spot.site, fire: spot.wood, lit: fresh ? KNEEL.takes - 0.4 : 99, tent: [tx, tz], yaw: spot.face + 0.9, sleep: null, morning: false, shelter: kit, keys: { a: true, style: true } });
    me.visible = false;
    fireG.position.set(fx, ground(fx, fz), fz);
    fireG.visible = true; ownRing.visible = !spot.site;
    flames.forEach(f => { f.visible = spot.wood; });
    const sh = kit && shelters[kit];
    if (sh) {
      sh.userData.lie(tx, tz, Math.atan2(fx - tx, fz - tz));
      sh.userData.raise(); sh.visible = true;
      if (kit === 'tent' || kit === 'hot' || kit === 'bivy') sound.zip?.();
    } else if (camp(state).bag) { bedroll.position.set(tx, ground(tx, tz), tz); bedroll.rotation.y = Math.atan2(fx - tx, fz - tz); bedroll.visible = true; tuck(false); }
    else { leafBed.position.set(tx, ground(tx, tz), tz); leafBed.rotation.y = Math.atan2(fx - tx, fz - tz); leafBed.visible = true; }
    // Sat beside the fire, a quarter of the way round from the tent; on a bench at a campsite.
    const sa = Math.atan2(tx - fx, tz - fz) + Math.PI / 2, sx = fx + Math.sin(sa) * 1.9, sz = fz + Math.cos(sa) * 1.9;
    sitter.position.set(sx, ground(sx, sz), sz); sitter.rotation.y = sa + Math.PI; seat.visible = !spot.site; sitter.visible = true;
    sitDown();
    snap = true;
    sound.stove?.();
    toast(`${spot.site ? `Camp at ${spot.site.name}.` : 'Camp made.'} ${kit ? `${SHELTERS[kit].name} up` : camp(state).bag ? 'The sleeping bag rolled out under the stars' : 'A bed of leaves under the stars (a sleeping bag and a shelter sleep better)'}${spot.wood ? ', a fire going' : '; no dead wood about and none in the bag, so no fire tonight'}. ${tonight(kit, spot.wood)}`
      + (state.settings.daynight ? '' : ' Day and night is off in settings, so it stays just after noon.'), 6);
  }
  // Hammock camping: the hammock hung between the two trees picked on foot, a fire beside it if there's dead wood (there is
  // under trees, nearly always), and you sat by the fire; asleep, you lie in the hammock.
  function startHammock(a, b) {
    const why = packed(state, carry()) || hangable(a, b);
    if (why) { toast(why, 5); return; }
    strikeOld();
    did('camp', 1, 'hammock'); skill('hammock');
    const { mid, side, dir } = hangHammock(a, b);
    // The fire 2.6 m off the hammock's middle, on whichever side is clear and dry.
    let f = null;
    for (const s of [1, -1]) for (const r of [2.6, 3.4, 2]) {
      const x = mid.x + side.x * s * r, z = mid.z + side.z * s * r;
      if (!f && world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0)) f = [x, z];
    }
    f ??= [mid.x + side.x * 2.6, mid.z + side.z * 2.6];
    const [fx, fz] = f, wood = firewood(fx, fz) || true;   // under trees there is always wood
    ownFire = null;
    if (bod.sit < 0.1) fromHere(true);
    getOff('camp', { t: 0, site: null, fire: wood, lit: KNEEL.takes - 0.4, along: Math.atan2(dir.x, dir.z), yaw: Math.atan2(fx - mid.x, fz - mid.z) + 0.9, sleep: null, morning: false, hammock: true, shelter: 'hammock', bed: [mid.x, mid.z, mid.y + 0.25], keys: { a: true, style: true } });
    me.visible = false; firstStrap.visible = false;
    fireG.position.set(fx, ground(fx, fz), fz);
    fireG.visible = true; ownRing.visible = true;
    flames.forEach(fl => { fl.visible = wood; });
    const sa = Math.atan2(mid.x - fx, mid.z - fz) + Math.PI / 2, sx = fx + Math.sin(sa) * 1.9, sz = fz + Math.cos(sa) * 1.9;
    sitter.position.set(sx, ground(sx, sz), sz); sitter.rotation.y = sa + Math.PI; seat.visible = true; sitter.visible = true;
    sitDown();
    snap = true;
    sound.stove?.();
    toast(`The hammock's up between the two trees, a fire going beside it. ${tonight('hammock', true)}` + (state.settings.daynight ? '' : ' Day and night is off in settings, so it stays just after noon.'), 6);
  }
  // ---- Home: the couch in your shed yard, by the fire drum (world.GARAGE.shed; main.js draws the yard). Camp's evening,
  // without the tent: sit, drink, let the evening go, sleep in your own bed. Coffee is free at home. ----
  function startHome() {
    const S = world.GARAGE.shed, [fx, fz] = S.drum, [cx, cz] = S.couch;
    getOff('camp', { home: true, t: 0, site: null, fire: true, yaw: Math.atan2(world.GARAGE.face[0], world.GARAGE.face[1]) + 0.45, sleep: null, morning: false, keys: { a: true, style: true } });
    me.visible = false;
    fireG.position.set(fx, ground(fx, fz) + 0.8, fz);    // burning in the top of the drum
    fireG.visible = true; ownRing.visible = false;
    flames.forEach(f => { f.visible = true; });
    sitter.position.set(cx, ground(cx, cz), cz); sitter.rotation.y = Math.atan2(fx - cx, fz - cz); seat.visible = false; sitter.visible = true;
    sitDown();
    snap = true;
    toast(`Feet up on the couch, the fire drum going.${state.settings.daynight ? '' : ' Day and night is off in settings, so it stays just after noon.'}`, 4);
  }
  // ---- A bothy (Highland Isle; world.BOTHIES): camp's evening at an old stone cottage left open for anyone. A fire in the ring by
  // the door, sat on the doorstep's bench; you sleep inside, a full night whatever the weather, no kit needed; the first night at
  // each pays as a campsite does. ----
  function startBothy(b) {
    const [fx, fz] = [b.x + b.face[0] * 2.4, b.z + b.face[1] * 2.4];
    did('camp', 1, b.n);   // awards.js
    ownFire = null;
    chairG.visible = stove.visible = spit.visible = false;
    getOff('camp', { t: 0, site: { key: `${MAP_ID}:bothy:${b.n}`, name: b.n }, bothy: b, fire: true, lit: KNEEL.takes - 0.4, yaw: Math.atan2(b.face[0], b.face[1]) + 0.6, sleep: null, morning: false, shelter: 'bothy', keys: { a: true, style: true } });
    me.visible = false;
    fireG.position.set(fx, ground(fx, fz), fz);
    fireG.visible = true; ownRing.visible = true;
    flames.forEach(f => { f.visible = true; });
    const sx = b.x + b.face[1] * 1.6, sz = b.z - b.face[0] * 1.6;
    sitter.position.set(sx, ground(sx, sz), sz); sitter.rotation.y = Math.atan2(fx - sx, fz - sz); seat.visible = true; sitter.visible = true;
    sitDown();
    snap = true;
    sound.stove?.();
    toast(`${b.n}. A fire going by the door; the sleeping platform inside.${state.settings.daynight ? '' : ' Day and night is off in settings, so it stays just after noon.'}`, 5);
  }
  // ---- A room at an inn or a motel (motels.js), paid for on its card (main.js): the bike in with you, a hot shower and straight to
  // bed, whatever the hour; the night plays from the lot out front, and in the morning you are back where you stood. ----
  function startRoom(m) {
    const [bx, bz] = m.bed;
    getOff('camp', { room: m, t: 0, site: null, fire: false, yaw: Math.atan2(m.face[0], m.face[1]), sleep: null, morning: false, bed: [bx, bz, ground(bx, bz) + 0.65], keys: { a: true, style: true } });
    me.visible = false;
    ownFire = null;
    fireG.visible = sitter.visible = chairG.visible = stove.visible = spit.visible = false;
    toast(`${m.name}: a hot shower, the mud down the drain, and into a real bed.`, 4);
    goToSleep();
  }
  // Off to bed: the view comes in and up to the sky, and the night goes by (campFrame, sleepView).
  function goToSleep() {
    const hours = state.settings.daynight ? nightLength(state.clock, wakeYear(state)) : 0;
    mode.sleep = { t: 0, from: state.clock, hours, len: state.settings.daynight ? RISE + 5 + Math.min(hours, 14) * 0.5 : 2.5, rain: state.weather.raining || Math.random() < RAIN_CHANCE, yaw: mode.yaw + Math.PI, pitch: 0.1, lookX: 0, lookY: 0 };
    toBed(mode.sleep);
  }
  // Things done one after another by the fire (mode.turns): each is asked every frame until it says it is done.
  function inTurn(dt) {
    const T = mode.turns;
    if (!T) return;
    mode.turnT = (mode.turnT || 0) + dt;
    while (T.length && (T[0]() || mode.turnT > 9)) T.shift();
    if (!T.length) { mode.turns = null; mode.turnT = 0; }
  }
  const strollTo = (x, z, yaw) => { meDo.sit = false; fromHere(true); me.position.set(x, ground(x, z), z); me.rotation.y = yaw; return true; };
  const there = () => !bod.slide && bod.sit < 0.05;
  // To bed: up off the log and over to it. Under the stars, a tarp or in a bivy you lie down on your back with your feet to the fire,
  // and in the hammock along it; in a tent or a bothy you go in at the door. The night begins once you are down (abed).
  function toBed(s) {
    const p = fireG.position, B = mode.bothy, [tx, tz] = mode.tent ?? [];
    if (mode.home || mode.room || !me.visible) { s.abed = true; return; }
    mode.cup = null; meDo.what = null; meDo.lift = 0; mode.turnT = 0;
    const done = () => s.abed = true, down = y => [there, () => { meDo.seatY = y; return meDo.sit = true; }, () => bod.sit >= 0.98, () => { tuck(true); return meDo.lie = true; }, () => bod.lie >= 1, done];
    if (mode.hammock) {
      const [x, z, y] = mode.bed, a = mode.along + (Math.sin(mode.along) * (p.x - x) + Math.cos(mode.along) * (p.z - z) > 0 ? 0 : Math.PI);
      // Up to its side with your back to it, sat down into it, the legs swung round, and back.
      const out = Math.atan2(p.x - x, p.z - z), seatY = y - 0.25 - ground(x, z) + 0.1;
      const [bx, bz] = [x + Math.sin(out) * 0.6, z + Math.cos(out) * 0.6], swivel = (px, pz, yaw) => { fromHere(); me.position.set(px, ground(px, pz), pz); me.rotation.y = yaw; return true; };
      mode.hang = { bx, bz, x, z, out, swivel };
      mode.turns = [() => strollTo(bx, bz, out), there, () => { swivel(x, z, out); meDo.seatY = seatY; return meDo.sit = true; }, () => bod.sit >= 0.98 && !bod.slide,
        () => swivel(x - Math.sin(a) * 0.18, z - Math.cos(a) * 0.18, a), () => !bod.slide, () => meDo.lie = true, () => bod.lie >= 1, done];
    } else if (B || mode.shelter === 'tent' || mode.shelter === 'hot') {
      const yaw = B ? Math.atan2(-B.face[0], -B.face[1]) : mode.door != null ? mode.door + Math.PI : Math.atan2(tx - p.x, tz - p.z), [x, z] = B ? [B.x, B.z] : [tx - Math.sin(yaw) * 1.6, tz - Math.cos(yaw) * 1.6];
      mode.turns = [() => strollTo(x, z, yaw), () => there() && (B || mode.kept || shelters[mode.shelter].userData.up()), () => { me.visible = false; if (!B) { sound.zip?.(); pitching.glow(true); } return true; }, () => (mode.inside = (mode.inside || 0) + 1) > 50, done];
    } else {
      const yaw = mode.door ?? Math.atan2(p.x - tx, p.z - tz);
      s.bed = mode.shelter === 'tarp' ? null : [tx - Math.sin(yaw) * 0.75, tz - Math.cos(yaw) * 0.75];
      mode.turns = [() => strollTo(tx, tz, yaw), ...down(!mode.shelter && camp(state).bag ? 0.17 : 0.13)];
    }
  }
  // Up in the morning: sat up, over to the log by what is left of the fire, and down with the coffee if there is one.
  function outOfBed(coffee) {
    if (mode.home || mode.room) return;
    if (!me.visible) me.visible = true;
    meDo.lie = false; mode.turnT = 0;
    const G = mode.hammock && mode.hang;
    mode.turns = [() => bod.lie <= 0, ...(G ? [() => G.swivel(G.x, G.z, G.out), () => !bod.slide, () => G.swivel(G.bx, G.bz, G.out)] : []), () => { tuck(false); meDo.sit = false; return true; }, () => bod.sit < 0.05, () => { fromHere(true); me.position.copy(sitter.position); me.rotation.y = sitter.rotation.y; return true; }, there,
      () => { meDo.seatY = mode.up ?? null; meDo.sit = true; if (coffee && !mode.cup) mode.cup = { what: 'coffee', t: -0.8 }; return true; }];
  }
  // The sleeping bag over you up to the chest, or lying flat.
  function tuck(on) { if (on !== bagOn) sound.zip?.(); bagOn = on; }
  let bagOn = false, bagUp = 0;
  function bagTick(dt) {
    bagUp = Math.max(0, Math.min(1, bagUp + (bagOn ? 1 : -1) * dt / 0.7));
    const b = bedroll.userData.bag, k = bagUp * bagUp * (3 - 2 * bagUp), to = (a, c) => a + (c - a) * k;
    b.position.set(0, to(0.1, 0.17), to(-0.05, 0.33)); b.scale.set(to(0.3, 0.34), to(0.12, 0.23), to(0.9, 0.8));
  }
  // The fire: flames dance, embers float up and fade, smoke drifts; the light is a glow by day and the whole world by night.
  function fireTick(t, burn, fire, night) {
    flames.forEach((f, i) => { f.scale.set(burn * (0.9 + 0.15 * Math.sin(t * 9 + i)), burn * (0.75 + 0.3 * Math.sin(t * (11 + i * 2.3)) * Math.sin(t * 5.7 + i)), burn * (0.9 + 0.15 * Math.cos(t * 8 + i))); f.rotation.y = t * (0.5 + i * 0.2); });
    embers.forEach((e, i) => { const u = (t * (0.35 + (i % 4) * 0.08) + i / embers.length) % 1; e.visible = fire && burn > 0.2; e.position.set(Math.sin(i * 2.4 + t * 0.7) * 0.25 * u, 0.25 + u * 2.4, Math.cos(i * 1.7 + t * 0.6) * 0.25 * u); e.material.opacity = burn * (1 - u); });
    smokeP.forEach((s, i) => { const u = (t * 0.12 + i / smokeP.length) % 1; s.visible = fire && burn > 0.05; s.position.set(Math.sin(i * 2.1) * 0.2 + u * 0.6, 0.6 + u * 3.5, Math.cos(i * 1.3) * 0.2); s.scale.setScalar(1 + u * 4); s.material.opacity = 0.3 * (1 - u) * (0.4 + 0.6 * (1 - night)); });
    fireBurn = fire ? burn : 0;
  }
  function campFrame(dt, aim) {
    mode.t += dt;
    const t = mode.t, night = nightNow(), k = mode.keys, press = n => aim[n] && !k[n];
    bagTick(dt);
    if (mode.sleep && mode.sleep.t > 6 || mode.morning) pitching.glow(false);
    shelters[mode.shelter]?.userData.tick?.(dt);
    // The fire: flames dance, embers float up and fade, smoke drifts; the light is a glow by day and the whole world by night.
    fireTick(t, mode.morning ? 0.25 : catching(t + (mode.lit ?? 99)), mode.fire, night);
    // The stick turns the view round the fire, and it stays there. Asleep, it lifts to the sky.
    if (mode.home) {                     // at home the camera stays out in the yard, looking back at the couch and the shed
      const [fx, fz] = world.GARAGE.face, base = Math.atan2(fx, fz);
      mode.yaw = base + Math.max(-1, Math.min(1, ((mode.yaw - base + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI - (aim.x + (Math.abs(aim.rx) > 0.15 ? aim.rx : 0)) * 0.9 * dt));
    } else if (!mode.sleep?.abed) lookRound(dt, aim);
    if (aim.r3 && !k.r3 && !mode.home && !mode.room && !mode.sleep && !mode.turns) keepSeatView(mode.first = !fp());
    k.r3 = aim.r3;
    if (fp() !== !!mode.eyes) {                      // into your own eyes, looking as you sit, and back out to the view of the fire
      if ((mode.eyes = fp())) Object.assign(mode, { sat: me.rotation.y, out: [mode.yaw, mode.pitch], yaw: me.rotation.y - Math.PI, pitch: 0 });
      else { me.rotation.y = mode.sat; [mode.yaw, mode.pitch] = mode.out; }
      snap = true;
    }
    const p = fireG.position, lift = 0;
    const abed = mode.sleep && mode.sleep.abed;
    inTurn(dt);
    if (abed) sleepView(dt, aim, p);
    else if (mode.home) {
      const [cx, cz] = world.GARAGE.shed.couch;
      follow(p.x + Math.sin(mode.yaw) * 4.5, p.y + 1.2, p.z + Math.cos(mode.yaw) * 4.5, V3((p.x + cx) / 2, p.y + 0.2, (p.z + cz) / 2), dt);
    } else if (fp()) seatEyes(mode.yaw + Math.PI, (mode.pitch ?? 0) - 0.12, dt);
    else follow(p.x + Math.sin(mode.yaw) * 6.5, p.y + 2.3 - 2.4 * (mode.pitch ?? 0), p.z + Math.cos(mode.yaw) * 6.5, V3(p.x, p.y + 0.7, p.z), dt);
    const where = mode.room ? mode.room.name : mode.home ? homeName() : mode.site ? mode.site.name : mode.kept ? 'Your camp' : 'Wild camp', time = state.settings.daynight ? ` · ${hhmm(state.clock)}` : '';
    if (mode.sleep && !abed) {                    // on your way to bed; pressed again, you're there
      chip('', false);
      if (press('a')) { mode.turns = null; mode.sleep.abed = true; }
      k.a = aim.a; k.style = aim.style;
      panel.textContent = `${where}${time}\nOff to bed.`;
      return;
    }
    if (mode.sleep) {
      const s = mode.sleep;
      s.t += dt; chip('', false);
      const u = Math.min(1, s.t / s.len), run = Math.max(0, Math.min(1, (s.t - RISE) / (s.len - RISE)));
      // The night goes by once the view is up: slowly at first, then faster and faster, easing in to the sunrise.
      if (state.settings.daynight) state.clock = (s.from + s.hours * run * run * (3 - 2 * run) ** 0.6) % 24;
      // With day and night off the clock doesn't move, so the sleep is a fade to black and back instead.
      dusk.style.display = state.settings.daynight ? 'none' : 'block';
      dusk.style.opacity = String(0.95 * Math.sin(u * Math.PI));
      panel.textContent = `${where}${time}`;
      if (u >= 1) wake();
      return;
    }
    if (mode.morning && mode.kept !== undefined && !mode.turns && (press('a') || aim.act && !k.act)) { wasA = wasAct = true; leaveCamp(); return; }   // up, and the camp stands
    k.act = aim.act;
    if (press('a')) {
      if (mode.morning) toast(mode.home ? 'You have slept. ◯ or Esc gets up.' : 'You have slept. ◯ or Esc packs up camp.', 3);
      else if (sleepy(state.clock, state.settings.daynight, state.year)) goToSleep();
      else toast(`Too early to sleep at ${hhmm(state.clock)}. Bed is from ${hhmm(nightHours(state.year).bed)}: hold △ or 2 to let the evening go by.`, 4);
    }
    if (aim.b && state.settings.daynight && !mode.morning && !sleepy(state.clock, true, state.year)) state.clock = Math.min(nightHours(state.year).bed, state.clock + dt * 0.5);   // half an hour a second, up to bed time
    if (press('style') && !mode.cup) {
      const cup = (what, t = 0) => { mode.cup = { what, t }; };
      if (state.beers > 0 && drink(state)) { opening = { what: 'beer', kind: 'drink', t: 0, sound: BEERS[state.now?.beer]?.fizz ? sound.cork : sound.can }; cup('beer', -0.7); toast(`A beer by the fire. ${state.beers} left.`, 3); }
      else if (mode.home) { cup('coffee'); hadCoffee(state, COFFEE_LASTS * 1.25); toast(`Coffee from the kitchen. ${Math.round(state.boost / 60)} minutes of it.`, 3); }
      else if (state.stove && state.beans > 0) { cup('coffee'); hadCoffee(state, COFFEE_LASTS * 1.25, useBeans(state)); toast(`Coffee on the stove. ${Math.round(state.boost / 60)} minutes of it.`, 3); }
      else toast('Nothing to drink: beer and coffee beans are at the workshops.', 3);
    }
    // The beer or the mug in hand, brought up for a sip every few seconds, a slow pull at a time, until it is done.
    if (mode.cup) {
      const c = mode.cup, PULL = 1.8, EVERY = 4.2, SIPS_BY_FIRE = 5;
      c.t += dt;
      const now = Math.max(0, c.t), ph = now % EVERY, n = Math.floor(now / EVERY);
      meDo.what = c.what === 'beer' ? 'beer' : 'coffee';
      meDo.lift = soft(Math.min(ph / 0.5, (PULL - ph) / 0.5));
      meDo.full = 1 - (n + Math.min(1, ph / PULL)) / SIPS_BY_FIRE;     // tipped further as it empties
      if (n >= SIPS_BY_FIRE) { mode.cup = null; meDo.what = null; meDo.lift = 0; }
    }
    k.a = aim.a; k.style = aim.style;
    panel.textContent = mode.t < 6 ? where : '';     // where you are, and then only the fire
    const up = mode.kept !== undefined && mode.morning, bed = !mode.morning && sleepy(state.clock, state.settings.daynight, state.year);
    if (bed !== mode.wasBed || mode.morning !== mode.wasUp) { mode.wasBed = bed; mode.wasUp = mode.morning; mode.told = 0; }
    seatWords(dt, aim, mode, false, !mode.turns, null, mode.morning ? null : bed ? [aim.pad ? '✕' : 'Space', 'Sleep'] : [aim.pad ? '△' : 'F', 'Hold to pass the evening'],
      up ? [aim.pad ? '✕' : 'Space', 'Get up'] : [aim.pad ? '◯' : 'Esc', mode.home || mode.room ? 'Get up' : 'Pack up'], !mode.home && !mode.room, handsToo());
  }
  // Asleep (Finn, 2026-12-20: "it pans up to the sky and then just fast forwards to the morning, like to the sunrise. And
  // you should be able to look around in that as well"): the view comes in to where you lie and tips up to the stars over
  // RISE seconds, the night runs on fast, and as morning comes it turns east and down to the sunrise. The stick (or W A S D)
  // looks round all the while, on top of where it would look.
  const RISE = 1.8;
  function sleepView(dt, aim, p) {
    const s = mode.sleep, up = Math.min(1, s.t / RISE), e = up * up * (3 - 2 * up);
    const run = Math.max(0, (s.t - RISE) / (s.len - RISE)), dawn = Math.max(0, Math.min(1, (run - 0.72) / 0.28)), d = dawn * dawn * (3 - 2 * dawn);
    s.lookX = Math.max(-Math.PI, Math.min(Math.PI, s.lookX - (aim.x || 0) * 1.4 * dt));
    s.lookY = Math.max(-0.9, Math.min(0.6, s.lookY + (aim.y || 0) * 1.0 * dt));
    // Lying beside the fire (or on the couch, at home), a little off the ground.
    // At home the couch is against the wall, so the view goes out to the yard in front of it, facing away from the shed.
    // (So does a motel's, from its lot.)
    const S = sunAt(nightHours(state.year).wake, state.year), dawnAt = Math.atan2(S.east, S.south);   // where the sun comes up
    const F = mode.room?.face ?? world.GARAGE.face, out = Math.atan2(F[0], F[1]), wall = mode.home || mode.room;
    if (wall && !s.bed) s.yaw = out;
    if (mode.bed && !s.bed) s.bed = mode.bed.slice(0, 2);   // in the hammock, where it hangs
    const [bx, bz] = s.bed ??= mode.home ? [world.GARAGE.shed.couch[0] + F[0] * 3, world.GARAGE.shed.couch[1] + F[1] * 3] : [p.x + Math.sin(mode.yaw) * 2.2, p.z + Math.cos(mode.yaw) * 2.2];
    const by = mode.bed ? mode.bed[2] + 0.35 : ground(bx, bz) + 1.0;
    // The camera comes from where it was to where you lie.
    const from = s.from3 ??= camera.position.clone(), eye = V3(bx, by, bz);
    const pos = from.clone().lerp(eye, e);
    // Up to the sky, then round to where the sun rises and down to the horizon for the sunrise.
    const east = wall && Math.cos(dawnAt - out) < -0.2 ? out : dawnAt, turn = ((east - s.yaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const yaw = s.yaw + turn * d + s.lookX, pitch = (0.1 + 1.05 * e) * (1 - d) + 0.12 * d + s.lookY;
    const look = pos.clone().add(V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(8));
    follow(pos.x, pos.y, pos.z, look, dt, true);
  }
  // A matchbook off the counter, the first time at each place (matchbooks.js); later: once what else was said has been read.
  function matchbook(name, later = 0) { const said = takeMatches(state, name); if (!said) return; save(); if (later) setTimeout(() => toast(said, 4), later); else toast(said, 4); }
  const matchCard = () => openMenu(`Matchbooks · ${Object.keys(matches(state)).length}`, Object.entries(matches(state)).map(([name, m]) => ({ label: `${matchCover(name)}${name}`, note: `Picked up in ${MONTHS[m] ?? 'some month'}`, go: matchCard })), { back: 'Close' });
  // How cold tonight gets and whether what you have is enough for it (camp.js coldNight), before bed and in the morning.
  const tonight = (shelter, fire) => { const C = coldNight(state, { shelter, fire, t: state.year }), at = US.degF(C.low); return `Down to ${at} °F tonight${C.off <= 0 ? '' : C.hot ? ': warm for that bag' : bagOf(state) ? `: chilly in the ${bagOf(state).name.toLowerCase()}` : ': chilly without a sleeping bag'}.`; };
  const coldSaid = C => !C || C.off <= 0 ? '' : C.hot ? ` ${US.degF(C.low)} °F is too warm a night for a winter bag.` : ` It got down to ${US.degF(C.low)} °F, and you felt it.`;
  function wake() {
    const s = mode.sleep, W = state.weather;
    dusk.style.display = 'none';
    mode.sleep = null; mode.morning = true;
    const r = mode.room ? sleepRoom(state, mode.room.name) : mode.home ? sleepHome(state) : sleepNight(state, { shelter: mode.shelter, fire: mode.fire, rain: s.rain, site: mode.site, t: state.year });
    bike.reserve = 1e9;                          // the legs are fresh (physics holds it to what the lungs allow)
    if (s.rain) { W.wet = 1; W.raining = false; W.next = 480; }
    let coffee = '';
    if (mode.room) { hadCoffee(state, COFFEE_LASTS); coffee = ' Coffee in the lobby.'; }
    else if (state.stove && state.beans > 0) { hadCoffee(state, COFFEE_LASTS * 2, useBeans(state)); coffee = ` Coffee on the stove: ${Math.round(state.boost / 60)} minutes of it.`; }
    const said = mode.room ? `${state.settings.daynight ? 'Morning' : 'Up again'} at ${mode.room.name}, clean from top to toe. ${s.rain ? 'It rained in the night; the trails are wet.' : 'A clear night.'} ${Math.round((RESTED_POWER - 1) * 100)}% more power for ${Math.round(state.rested / 60)} minutes of riding.${coffee}`
      : mode.home ? `${state.settings.daynight ? 'Morning' : 'Up again'}, in your own bed. ${s.rain ? 'It rained in the night; the trails are wet.' : 'A clear night.'} Slept 100%: ${Math.round((RESTED_POWER - 1) * 100)}% more power for ${Math.round(state.rested / 60)} minutes of riding.${coffee}`
      : `${state.settings.daynight ? 'Morning' : 'Up again'}${mode.site ? ` at ${mode.site.name}` : ''}. ${s.rain ? `It rained in the night${mode.bothy ? ', drumming on the bothy\'s roof' : shelterOf(mode.shelter).wet >= 1 ? ', but the tent kept you dry' : mode.shelter ? ', and it got in' : ', and you got soaked'}; the trails are wet.` : mode.hammock ? 'A clear night, swinging in the trees.' : mode.shelter ? 'A clear night.' : 'A clear night under the stars.'}`
      + coldSaid(r.cold) + ` Slept ${Math.round(r.rest * 100)}%: ${Math.round((RESTED_POWER - 1) * 100)}% more power for ${Math.round(state.rested / 60)} minutes of riding.${coffee}`
      + (r.firstHere ? ` First night here: ${SITE_PAY} caps.` : '') + (r.firstEver ? ` Your first night out: ${FIRST_NIGHT_PAY} caps.` : '');
    if (r.pay) earn(r.pay, said); else toast(said, 8);
    if (mode.room) matchbook(mode.room.name, 8500);
    save();
    outOfBed(/Coffee on the stove/.test(coffee));
    if (mode.room) { getOn(); snap = true; }     // checked out: on the bike at the door, or on foot if you walked in
  }
  // A night in the camp you set up, or at a campsite's fire (turnIn): up in the morning, it still stands.
  function leaveCamp() {
    for (const s of Object.values(shelters)) s.visible = false;
    bedroll.visible = leafBed.visible = fireG.visible = sitter.visible = false; dusk.style.display = 'none';
    pitching.glow(false); if (mode.kept) pitching.hide(mode.kept, false);
    getOn();
  }
  function packUp() {
    if (mode.kept !== undefined) { leaveCamp(); return; }
    pitching.glow(false);
    for (const s of Object.values(shelters)) s.visible = false;
    bedroll.visible = leafBed.visible = false;
    fireG.visible = sitter.visible = false; dusk.style.display = 'none';
    toast(mode.home ? 'Up off the couch.' : mode.morning ? 'Camp packed up. Leave no trace.' : 'Camp packed up.', 3);
    getOn();
  }

  // ---- A fire of your own, on foot (Finn, 2026-12-21: "anytime it's the night, you should be able to go into your inventory and
  // access something like the tent to be able to sleep ... You can like make a fire. There could be an axe where you could like get
  // down a tree or something, like find firewood to make fires. Maybe even like cook some fish"). Wood is carried in the bag
  // (state.wood, armfuls): sticks picked up under the trees by hand, or a tree felled with the axe. A fire burns BURN seconds an
  // armful; sat by it (C), the bag cooks a fish you kept on a stick and sleeps by it at night. It goes out when it burns down, when
  // you walk 60 m off, or get back on the bike (put out, as you should). ----
  let ownFire = null;                             // { x, z, left (seconds of fire), t }
  const byFire = (r = 3.2) => ownFire && Math.hypot(ownFire.x - me.position.x, ownFire.z - me.position.z) < r;
  // Any fire going within r of you, to sit at and cook a fish over: { x, z, up } (up: how high it burns off the ground) or null. Your
  // own, one that riders are gathered round (main.js, by hangouts.js fireBy), or the drum at home while you are on the couch.
  let otherFire = () => null;
  const anyFire = (r = 3.2) => {
    if (byFire(r)) return { x: ownFire.x, z: ownFire.z, up: 0 };
    if (mode?.seat?.couch) { const [x, z] = world.GARAGE.shed.drum; return { x, z, up: 0.8 }; }
    const f = otherFire(me.position.x, me.position.z, r);
    return f && { x: f[0], z: f[1], up: 0 };
  };
  const woodSay = () => `${state.wood || 0} armful${state.wood === 1 ? '' : 's'} of wood`;
  function lightFire() {
    const p = me.position, y = me.rotation.y, x = p.x + Math.sin(y) * 1.5, z = p.z + Math.cos(y) * 1.5, why = fireable(x, z);
    if (why) { toast(why, 3); return; }
    if ((state.wood || 0) < FIRE_WOOD) { toast(`A fire takes ${FIRE_WOOD} armfuls of wood: you have ${state.wood || 0}. Pick up sticks under the trees (the bag), or fell a tree with an axe.`, 5); return; }
    state.wood -= FIRE_WOOD; skill('fire');
    ownFire = { x, z, left: FIRE_WOOD * burnOf(state), t: 0 };
    fireG.position.set(x, ground(x, z), z); fireG.visible = true; ownRing.visible = true;
    flames.forEach(f => { f.visible = true; });
    // On one knee by it with the lighter, then a step back; sat down already, you lean over and it is lit.
    if (mode?.kind === 'foot' && !mode.seat) {
      const sx = p.x + Math.sin(y) * 0.62, sz = p.z + Math.cos(y) * 0.62;
      bod.kneel = { t: 0, back: null };
      if (!fp() && !world.walkBlocked(sx, sz, ground(sx, sz), 0.28)) { bod.kneel.back = [p.x, p.z]; fromHere(); p.set(sx, ground(sx, sz), sz); }
    } else { ownFire.t = KNEEL.takes - 0.2; sound.lighter?.(); sound.stove?.(); }
    toast(`A fire going, ${Math.round(ownFire.left / 60)} minutes of it. Sit by it (${'C or R3'}): the bag cooks a fish you kept, and sleeps here at night.`, 5);
    save();
  }
  // A fire laid in a ring, yours or a campsite's: it burns as long as you are by it, with nothing to feed. spend: it takes wood from the bag if there is none about.
  function kindle(x, z, { spend = false, seated = false } = {}) {
    if (spend && !woodBy(x, z)) { if ((state.wood || 0) < FIRE_WOOD) { toast('No dead wood by here, and none in the bag. Sticks lie under the trees.', 3.5); return false; } state.wood -= FIRE_WOOD; }
    skill('fire');
    ownFire = { x, z, left: Infinity, kept: true, t: seated ? KNEEL.takes - 0.3 : 0 };
    fireG.position.set(x, ground(x, z), z); fireG.visible = true; ownRing.visible = false;
    flames.forEach(f => { f.visible = true; });
    if (seated) { sound.lighter?.(); sound.stove?.(); } else bod.kneel = { t: 0, back: null };
    save();
    return true;
  }
  const lit = (x, z) => ownFire && Math.hypot(ownFire.x - x, ownFire.z - z) < 1;
  function stokeFire() {
    if (!ownFire || ownFire.kept || !(state.wood > 0)) return;
    state.wood--; ownFire.left += burnOf(state);
    const f = ownFire, seated = !!mode?.seat;
    const toss = () => { const y = me.rotation.y; tossed.t = seated ? -FLING.go : 0; tossed.held = seated; tossed.to = f; tossed.from.copy(me.position).add(V(Math.sin(y) * 0.5, seated ? 0.62 : 0.45, Math.cos(y) * 0.5)); };
    if (seated) bod.fling = 0;
    if (!mode?.seat) { fromHere(); me.rotation.y = Math.atan2(f.x - me.position.x, f.z - me.position.z); }
    reachDown(toss);
    toast(`Another armful on: ${Math.round(ownFire.left / 60)} minutes of fire. ${woodSay()} left.`, 3);
  }
  // The wood on its way onto the fire; it flares up as it lands.
  const tossed = { t: 9, T: 0.5, to: null, held: false, from: V(0, 0, 0), wood: logAt(scene, 0.45, 0.045, 0, 0, 0, 0) };
  tossed.wood.visible = false; forFriends(tossed.wood);
  function tossFrame(dt) {
    const S = tossed, m = S.wood;
    if (!S.to) return;
    S.t += dt;
    if (S.held && S.t < 0) { m.visible = !fp() && S.t > -0.3; m.position.copy(S.from); m.rotation.set(0, me.rotation.y + Math.PI / 2, 0); return; }
    S.held = false;
    const u = Math.min(1, Math.max(0, S.t / S.T)), f = S.to;
    m.visible = u < 1 && f === ownFire;
    m.position.set(S.from.x + (f.x - S.from.x) * u, S.from.y + (ground(f.x, f.z) + 0.25 - S.from.y) * u + 1.6 * u * (1 - u) * 0.5, S.from.z + (f.z - S.from.z) * u);
    m.rotation.set(u * 5, me.rotation.y + Math.PI / 2, 0, 'YXZ');
    if (u >= 1) { f.flare = 1; S.to = null; sound.chop?.(); }
  }
  function putOutFire(said) {
    if (!ownFire) return;
    ownFire = null;
    if (mode?.kind !== 'camp' && !(mode?.seat?.couch)) { fireG.visible = false; }
    if (said) toast(said, 3);
  }
  // Every frame: the fire burns down; it is drawn while you are on foot, and put out when you leave it.
  function fireNow(dt) {
    tossFrame(dt);
    if (!ownFire) return;
    if (mode?.kind === 'camp') return;            // camp has made it its own
    if (!afoot) { putOutFire('You put the fire out before riding off.'); return; }
    const d = Math.hypot(ownFire.x - me.position.x, ownFire.z - me.position.z);
    if (d > 60) { putOutFire('Too far from the fire: you went back and put it out.'); return; }
    ownFire.left -= dt; ownFire.t += dt;
    if (ownFire.left <= 0) { putOutFire('The fire has burned down to ash.'); return; }
    fireG.visible = true;
    ownFire.flare = Math.max(0, (ownFire.flare || 0) - dt / 1.6);
    const burn = Math.min(1, 0.35 + ownFire.left / (FIRE_WOOD * burnOf(state))) * catching(ownFire.t) * (1 + 0.45 * ownFire.flare);
    fireTick(ownFire.t, burn, true, nightNow());
  }
  // ---- The camp you set up by hand, and the campsites (Finn, 2026-12-28: "the chill campsites should be chill"). Up to a fire, a seat or a
  // lantern of it, △ does what it is for. Sat there, there is nothing to manage: △ held lets the evening go by, and at bed time △ turns in. ----
  const setCamp = on => { if (mode?.kind !== 'foot') return; if (mode.seat) standUp(); handsRest(); mode.hang = null; firstStrap.visible = false; mode.pitch = true; mode.wait = 0.2; if (camAt.idle < 2) camAt.idle = 2; pitching.start(on); };
  function pitchOver() { if (mode) mode.pitch = false; pitching.stop(); hotEl.style.visibility = ''; }
  const bedtime = () => sleepy(state.clock, state.settings.daynight, state.year);
  // What of a camp is in reach: { say, go, d }, or null. near: how close counts, over what it reaches by itself.
  function campBy(x, z) {
    const b = pitching.near(), site = siteAt(x, z, 4), r = site && Math.hypot(site.x - x, site.z - z);
    if (b && (!site || b.d < r - 1)) {
      const { p, T, d } = b, name = p.k;
      if (!b.done) return { d, say: 'Go on setting up', go: () => setCamp(T) };
      if (name === 'lantern' || name === 'string') return { d, say: name === 'string' ? `Turn the lights ${p.off ? 'on' : 'off'}` : p.off ? 'Light the lantern' : 'Put the lantern out', go: () => pitching.toggle(T) };
      if (name === 'fire') return lit(p.x, p.z) ? { d, say: 'Sit by the fire', go: () => sitCamp(x, z) } : { d, say: 'Light the fire', go: () => kindle(p.x, p.z, { spend: true }) };
      if (name === 'bed') return bedtime() ? { d, say: 'Turn in for the night', go: () => turnIn() } : { d, say: 'Move camp about', go: () => setCamp() };
      return { d, say: 'Sit down', go: () => sitCamp(x, z) };
    }
    return site && r < 2.8 ? { d: r - 1.2, say: 'Sit by the fire', go: () => sitCamp(x, z) } : null;
  }
  // The nearest seat of the camp here, or the ground by its fire.
  function sitCamp(x, z) {
    const site = siteAt(x, z, 14), f = site ?? pitching.fire(), all = [...pitching.seats().filter(s => Math.hypot(s.x - x, s.z - z) < 14), ...(site ? siteSeats(site) : [])];
    all.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
    let s = all[0];
    if (!s || (f && !site && Math.hypot(s.x - x, s.z - z) > 5)) { const a = Math.atan2(x - f.x, z - f.z); s = { x: f.x + Math.sin(a) * 1.7, z: f.z + Math.cos(a) * 1.7, a: a + Math.PI, up: SIT_GROUND }; }
    if (mode?.kind !== 'foot' || mode.seat) return;
    if (site && !lit(site.x, site.z)) kindle(site.x, site.z, { seated: true });       // laid ready, from the woodpile
    fromHere(true);
    me.position.set(s.x, ground(s.x, s.z), s.z); me.rotation.y = footCam = s.a; footPitch = 0;
    resit({ bench: site?.name ?? 'Your camp', camp: true, seatY: s.up, chair: null, stove: false, cook: null, t: 0, held: 0 });
    mode.wait = 0.25; snap = true;
  }
  // From the bike at a campsite: off it, and down by the fire.
  function sitAtSite() { if (mode && mode.kind !== 'foot') return; if (!mode) hopDown(); vault = null; sitCamp(me.position.x, me.position.z); }
  // To bed: in your own camp, the bed you put down; at a campsite with none, the shelter you carry goes up behind the ring as you walk over to it.
  function turnIn() {
    const p = me.position, site = siteAt(p.x, p.z, 14), bed = pitching.bed(), mine = bed && Math.hypot(bed.x - p.x, bed.z - p.z) < 20 ? bed : null, seat = mode.seat ? { x: p.x, z: p.z, a: me.rotation.y, up: meDo.seatY } : null;
    const f = pitching.fire() ?? site, fire = f && lit(f.x, f.z), kit = mine ? { tent: 'tent', hot: 'hot', tarp: 'tarp', bivy: 'bivy' }[mine.s] ?? null : pitchable();
    if (!mine && !site) { startCamp({ stars: !pitchable() }); return; }
    if (mode.seat) { meDo.brew = null; mode.seat = null; stove.visible = spit.visible = chairG.visible = false; }
    const [tx, tz] = mine ? [mine.x, mine.z] : tentSpot(site), door = mine ? mine.a : site.facing, [fx, fz] = f ? [f.x, f.z] : [tx + Math.sin(door) * 2.4, tz + Math.cos(door) * 2.4];
    const from = seat ?? [...pitching.seats(), ...(site ? siteSeats(site) : [])][0] ?? { x: fx + Math.cos(door) * 1.7, z: fz - Math.sin(door) * 1.7, a: door - Math.PI / 2, up: SIT_GROUND };
    if (!mine) { if (kit) strikeOld(); did('camp', 1, site.name); if (kit) skill('pitch'); }
    const burning = ownFire;
    ownFire = null; chairG.visible = stove.visible = spit.visible = false;
    getOff('camp', { t: burning?.t ?? 0, site, fire: !!fire, lit: 99, tent: [tx, tz], door, yaw: door + 0.9, sleep: null, morning: false, shelter: kit, kept: mine, up: from.up, keys: { a: true, style: true } });
    fireG.position.set(fx, ground(fx, fz), fz); fireG.visible = !!fire; ownRing.visible = false; flames.forEach(q => { q.visible = !!fire; });
    if (mine && (kit === null)) pitching.hide(mine, true);                                     // the bag that is drawn with you in it
    if (kit && !mine) { const sh = shelters[kit]; sh.userData.lie(tx, tz, door); sh.userData.raise(); sh.visible = true; sound.zip?.(); }
    if (!kit) { const b = mine ? mine.s === 'roll' : camp(state).bag, bedG = b ? bedroll : leafBed; bedG.position.set(tx, ground(tx, tz), tz); bedG.rotation.y = door; bedG.visible = true; tuck(false); }
    sitter.position.set(from.x, ground(from.x, from.z), from.z); sitter.rotation.y = from.a; sitter.children.forEach(c => { c.visible = false; }); sitter.visible = true;
    held.visible = false; me.visible = true; meDo.sit = false; meDo.seatY = null;
    snap = true;
    goToSleep();
  }
  // Sticks picked up under the trees by hand: a few stoops, an armful or two.
  function gatherWood() {
    const p = me.position;
    if (!firewood(p.x, p.z)) { toast('No dead wood about: sticks lie under the trees.', 3); return; }
    if ((state.wood || 0) >= woodMax(state)) { toast(`The bag holds ${woodMax(state)} armfuls of wood already.`, 3); return; }
    startWork({ kind: 'gather', at: [p.x + Math.sin(me.rotation.y), p.z + Math.cos(me.rotation.y)], stand: [p.x, p.z, me.rotation.y],
      J: { tool: 'hand', strokes: GATHER.strokes, verb: 'gather sticks', doing: 'Picking up dead sticks' } }, {
      finished: () => { state.wood = Math.max(state.wood || 0, Math.min(woodMax(state), (state.wood || 0) + gathered(state))); toast(`An armful of dead sticks in the bag: ${woodSay()}.`, 3); save(); } });
  }
  // The axe: walk up to a tree with it in hand and chop. A tree goes over (main.js draws it falling, away from you) and gives
  // wood by its size. Felled trees lie until the next load; the woods grow back.
  function chopTree() {
    const p = me.position, t = treeInReach(p.x, p.z, 1.6);
    if (!t) { toast('Walk up to a tree to chop it.', 2.5); return; }
    if (!fellable(t)) { toast(t[3] >= 2 ? 'Not that one: try a pine or a broadleaf.' : t[4] ? 'Somebody planted that one: leave it be.' : 'Not in town: walk out into the woods.', 3); return; }
    if ((state.wood || 0) >= woodMax(state)) { toast(`The bag holds ${woodMax(state)} armfuls of wood already: light a fire first.`, 3); return; }
    const face = Math.atan2(t[0] - p.x, t[1] - p.z), off = world.treeRadius(t[2]) + 0.75;
    startWork({ kind: 'fell', tree: t, at: [t[0], t[1]], stand: [t[0] - Math.sin(face) * off, t[1] - Math.cos(face) * off, face],
      J: { tool: 'axe', strokes: fellStrokes(t[2]), verb: 'fell the tree', doing: 'Chopping' } }, {
      finished: () => {
        const n = fellWood(t[2]);
        sound.timber?.();
        fell(t, face, () => {});
        state.wood = Math.max(state.wood || 0, Math.min(woodMax(state), (state.wood || 0) + n));
        toast(`Timber! ${n} armfuls of firewood split and in the bag: ${woodSay()}.`, 4);
        save();
      } });
  }

  // ---- Kendama: the rules are in kendama.js; this draws them, reads the buttons and keeps the score. ----
  let kdm = null;
  // At the bench by the water, or anywhere you get off the bike (at: { x, z, facing }): you carry one.
  function startKendama(at = KENDAMA, filmed = null) {
    const { x, z, facing } = at;
    kendamaDone(state);
    state.kendamaBest ??= { line: 0, mosh: 0 };
    kdm = window.kendama = KD.createKendama();   // window: for poking at from the browser console
    round.o = null; if (versus?.kind === 'hang') versus.pending = null;   // whatever was being held out to you, they put away
    getOff('kendama', { ...kenPose(), said: '', saidT: 0, pause: 0, shake: 0, pop: '', popT: 0, camUp: 0, camUpV: 0, facing, filmed });
    stand(x, z, facing);
    me.visible = false; dressArm();                // first person: just your hand and arm
    kd.visible = true;
    cue.style.display = 'block';
    camera.fov = 55; camera.updateProjectionMatrix();
  }
  // What is felt in the hands: [strong, weak, ms]. A turn added while the grip button is held is a tick, so you can feel how many you have.
  const FELT = { land: [0.35, 0.25, 60], tap: [0.25, 0.3, 45], swap: [0, 0.25, 40], turn: [0, 0.5, 35] };
  const buzz = (strong, weak, ms) => { if (state.settings.rumble !== false) for (const p of navigator.getGamepads?.() ?? []) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); };
  const kSay = (what, long = 1.6) => { mode.said = what; mode.saidT = long; };
  function goal(id, name) {
    if (mode.watch) return;                         // a friend's catch, not yours
    const done = kendamaDone(state);
    if (done.includes(id) || !KD.GOALS.some(g => g[0] === id)) return;
    done.push(id);
    state.kendama = done.length;
    const next = KD.GOALS.find(g => !done.includes(g[0]));
    earn(done.length === KD.GOALS.length ? 8 : 2, `Kendama: ${name} for the first time.${next ? ` Next: ${next[1]}.` : ' That is every one.'}`);
  }
  const pop = (text, long, color = '#fff') => { mode.pop = text; mode.popT = long; cue.style.color = color; cue.style.transform = 'translate(-50%, -50%) scale(1.25)'; };
  function kendamaFrame(dt, aim) {
    if (!mode.friends && glowcap) dt *= glowcap.trip.pace(dt, kdm.phase !== 'rest');   // slow motion (glowcap.js); never in a game with friends, whose clocks have to agree
    const magic = id => !mode.friends && !mode.watch && uses(state, 'ken', id);
    dt *= kenMagic.pace(dt, kdm.phase === 'fly', magic('moon'));
    if (mode.friends && friendNext(dt, !mode.watch || !fg.q.length)) return;
    const k = kdm, best = state.kendamaBest;
    if (mode.asked && !k.line.length && k.phase === 'rest') { const c = mode.asked, at = { x: me.position.x, z: me.position.z, facing: mode.facing }; getOn(); return openMenu(c.title, [c.yes, { label: 'Not this time', note: 'Back to what you were doing', go() { c.no(); startKendama(at); } }], { up: () => startKendama(at), back: 'Not now' }); }
    let puff = false;
    // A catch holds everything still for a moment (the input is still read, so a press is not lost).
    const stepDt = mode.pause > 0 ? 0 : dt;
    mode.pause -= dt;
    const input = KD.hands(mode.hands ??= KD.newHands(), aim, k, dt);
    const events = mode.friends ? friendDama(dt, stepDt, input) : k.step(stepDt, input);
    if (aim.pad && !mode.watch) for (const e of events) if (FELT[e.type]) buzz(...FELT[e.type]);
    if (!mode.watch) { const st = KS.statsOf(state); st.secs += Math.min(dt, 0.1); for (const e of events) KS.count(st, e, !!KD.STATES[k.state].balance); }
    for (const e of events) {
      if (!mode.watch) kenHits(e, KD.STATES[k.state].spot ?? KD.STATES[k.state].pose).forEach(id => skill(id));   // skills.js
      kenEvent(e, k, mode);
      if (e.type === 'land') {
        const spot = KD.STATES[k.state].spot ?? KD.STATES[k.state].pose;
        if (['spike', 'sspike', 'airplane'].includes(spot)) sound.ken('spike'); else sound.ken('cup', (glowcap && !mode.friends ? 0.45 + 0.55 * glowcap.trip.slow : 1) * ({ big: 0.85, small: 1.25, base: 1, lighthouse: 0.9, lunar: 1.1, inward: 1.1, stilt: 1.2, instilt: 1.2, bird: 1.2, lbird: 1.3, handle: 1.05 }[spot] ?? 1));   // lower, slowed down
        mode.pause = 0.06; puff = true;
        if (e.called) { pop(`${e.name}! Called it, +${e.pts}`, 1.4, '#4ade80'); sound.go(); }
        else if (e.flips || e.juggles || e.swap || e.taps || /fast|regrip|pressure|downspike|flip|turn|whirlwind|jumping|barrel|shove|valley/i.test(e.name)) pop(e.name + '!', 1.2, '#facc15');
        else if (k.line.length > 1) pop(`${e.name} ×${k.line.length}`, 0.9);
        if (k.line.length > 1 && !mode.watch) state.kendamaFP = (state.kendamaFP ?? 0) + 1;
        kSay(e.name);
        goal(e.goal, e.name);
        if (!mode.watch) did('kendama');                             // awards.js
        for (const g of e.goals ?? []) goal(g, KD.GOALS.find(x => x[0] === g)?.[1] ?? g);
        if (e.kinds >= 5) goal('free5', 'Five different moves in one line');
      } else if (e.type === 'tap') { sound.ken('cup', 1.4); kSay(['', 'Tap', 'Double tap', 'Triple tap'][e.n], 0.8); }
      else if (e.type === 'turn') kSay(['', '', 'Double', 'Triple'][e.n], 0.8);
      else if (e.type === 'end') kSay(e.to === 'sara' ? 'Half more: caught in sara grip' : 'Half more: caught in ken grip', 0.8);
      else if (e.type === 'swap') {
        sound.tock();
        const juggles = e.n >> 1, what = e.n % 2 ? (!e.atRest || juggles ? 'swap' : e.to === 'tama' ? 'toss' : 'trade') : juggles > 1 ? `juggle ×${juggles}` : 'juggle';
        kSay(e.inward ? `Inward ${what}` : what[0].toUpperCase() + what.slice(1), 0.8);
      }
      else if (e.type === 'miss') { sound.ken('string'); kSay(`Missed: ${e.why}`, 1.6); mode.shake = 0.25; }
      else if (e.type === 'line') { sound.go(); kSay(`${e.name}!`, 2.2); pop(`${e.name}!`, 1.8, '#facc15'); goal(e.id, e.name); }
      else if (e.type === 'mosh') {
        mode.moshMost = Math.max(mode.moshMost ?? 0, e.n);
        if (versus?.kind === 'kendama' && e.n === versus.mosh + 1) kSay(`${e.n}! That beats ${versus.name}`);
        if (e.n >= 10) goal('mosh10', 'Moshikame ×10');
        if (e.n > best.mosh && !mode.watch) { best.mosh = e.n; if (e.n % 10 === 0) kSay(`Moshikame ${e.n}, a new best`); }
      } else if (e.type === 'lineEnd' && !mode.watch) {
        // Freestyle: any line scores (a point a move, two a kenflip or turn, one more for each move new to the line); a clean
        // end (put down, not dropped) keeps it, and the best is kept.
        if (e.clean && e.moves > best.line) { if (e.moves >= 3) toast(`Kendama: a ${e.moves}-move line, your longest.`); best.line = e.moves; }
        if (e.clean && e.score > (best.score ?? 0)) { if (e.score >= 8) toast(`Kendama: ${e.score} points in one line (${e.kinds} different moves), your best.`, 4); best.score = e.score; }
      } else if (e.type === 'grip') kSay(e.state === 'tama_grip' ? 'Tama grip: the stick picks the cup that lands. Centred big cup (lunar), forward base cup (lighthouse), left small cup (inward lunar), back spike (airplane), right stilt'
        : e.state === 'stunt_grip' ? 'Stuntplane grip: the tama held from above, hole down. Toss, and it is pressed onto the spike'
        : e.state === 'sara_grip' ? 'Sara grip: held by the sarado, spike down. The stick is the same: centred big cup, forward base cup, left small cup, back downspike' : 'Ken grip', 3);
    }

    // Whoever is about comes over and plays too, on your beat (circling.js): not while you are filmed, in a game with friends or against somebody's best.
    let ringed = null;
    if (!mode.friends && !mode.filmed && !mode.watch && versus?.kind !== 'kendama') {
      ringed = jam.frame(dt, { at: me.position, facing: mode.facing, k, events, input });
      if (ringed.pop) pop(ringed.pop, 1.6, '#facc15');
      if (ringed.facing != null) { const by = Math.atan2(Math.sin(ringed.facing - mode.facing), Math.cos(ringed.facing - mode.facing)); mode.facing += by * Math.min(1, 1.4 * dt); }   // you turn to them, easily
    }
    mode.withYou = (mode.withYou ?? 0) + ((ringed?.facing != null ? 1 : 0) - (mode.withYou ?? 0)) * Math.min(1, 1.2 * dt);

    // Your hand in front of your chest, and what is in it and over it.
    const f = mode.facing;
    me.position.y = ground(me.position.x, me.position.z);
    me.rotation.y = f;
    dress(kdModel, kenLook(state));                            // the one you picked (kendamas.js)
    const K = poseKen(k, mode, me.position, f, dt, { x: aim.x }), { R, U, hf, H0, H, st, flying, tamaHeld, kenAt, tamaAt, tie } = K;
    kenG.position.copy(kenAt); kenG.quaternion.copy(K.kenQ);
    tamaG.position.copy(tamaAt); tamaG.quaternion.copy(K.tamaQ);
    kenMagic.frame(dt, tamaAt, k.phase === 'fly', k.line.length, { comet: magic('comet'), moons: magic('moons'), fire: magic('fast3') });
    kenMagic.ghost(dt, kenG, tamaG, k.phase === 'fly', magic('bird'));
    if (puff && magic('spike')) kenMagic.caught(tamaAt, k.line.length);
    for (const e of events) if (e.type === 'lineEnd' && e.clean && e.moves >= 5 && magic('line')) for (let i = 0, n = kenMagic.party(me.position, f, e.moves); i < n; i++) setTimeout(() => sound.firework?.(), 500 + 240 * i);
    // Your fist, and the arm back to your shoulder.
    layHand(fist, K.palm);
    const mine = hf(me.position, [0, 1.62 + mode.eye, 0]), heel = K.palm.at.clone().addScaledVector(K.palm.z, -0.052), shoulder = hf(mine, [SHOULDER[0], SHOULDER[1], SHOULDER[2]]), pole = hf(heel, K.pole).sub(shoulder);
    forearm.lay(hf(mine, [SHOULDER[0] + PAST[0], SHOULDER[1] + PAST[1], SHOULDER[2] + PAST[2]]), bend(shoulder, heel, pole), heel, K.palm.x);

    hangString(stringLine, rope, tie, tamaAt, dt, mode, K);
    if (mode.filmed) film.rollYou(K, dt, k, events);

    // In the air, a ring on whatever will catch it: green once it is round and ready, amber while it is still turning.
    const judge = flying ? k.judge() : null;
    ring.visible = flying && k.timeLeft() < 0.6;
    if (ring.visible) {
      ring.position.copy(st.grip === 'stunt' ? tamaAt : tamaHeld ? hf(tamaAt, [0, 0.03, 0]) : kenAt.clone().add(new THREE.Vector3(...KD.POSES[k.pose].local).applyQuaternion(mode.q)));
      ring.quaternion.copy(camera.quaternion);
      ring.material.color.set(judge.ok ? 0x4ade80 : 0xf59e0b);
      ring.material.opacity = 0.9;
      ring.scale.setScalar(judge.ok ? 1.25 : 1);
    }
    // Dust off a catch.
    if (puff) dust.forEach(d => { d.visible = true; d.position.copy(tamaAt); d.userData.v.set((Math.random() - 0.5) * 0.6, Math.random() * 0.5 + 0.1, (Math.random() - 0.5) * 0.6); d.userData.life = 0.45; });
    for (const d of dust) if (d.visible) {
      d.userData.life -= dt;
      d.position.addScaledVector(d.userData.v, dt); d.userData.v.y -= 1.5 * dt;
      d.material.opacity = Math.max(0, d.userData.life / 0.45);
      if (d.userData.life <= 0) d.visible = false;
    }

    // Your eyes, looking down at your hand, and up a little after what flies: the higher of the two as drawn, so a change of hands never moves the picture.
    const up = K.look;
    [mode.camUp, mode.camUpV] = springTo(mode.camUp, mode.camUpV, up, 9, dt);
    const eye = hf(me.position, [0, 1.62 + mode.eye, 0]), focus = hf(H0, [-0.04 - 0.05 * mode.withYou, 0.1 + mode.camUp + mode.eye + 0.09 * mode.withYou, 0.05]);   // in a circle, up a little to have them in view
    if (mode.shake > 0) { mode.shake -= dt; eye.addScaledVector(R, (Math.random() - 0.5) * 0.012).addScaledVector(U, (Math.random() - 0.5) * 0.012); }
    if (mode.watch) { const c = hf(me.position, [0.75, 1.62, 1.75]); follow(c.x, c.y, c.z, hf(H0, [0, 0.1 + mode.camUp, 0]), dt); }   // a friend's go, from beside them
    else follow(eye.x, eye.y, eye.z, focus, dt);

    // The big cue: on the first visits, what to do now; after that, combo counts and called lines.
    const tut = (state.kendamaFP ?? 0) < 4 && !tamaHeld && !mode.watch;
    const tch = fingers() && !aim.pad, btn = aim.pad ? '✕' : tch ? 'Toss' : 'Space', stick = (pad, key) => tch ? (pad === '△' ? 'Grip' : pad) : aim.pad ? pad : key;   // on-screen: its stick, and Toss and Grip
    mode.tut = tut;                                  // the big cue says it: no tips along the bottom as well
    mode.popT -= dt;
    cue.style.transform = 'translate(-50%, -50%) scale(1)';
    if (mode.popT > 0) cue.textContent = mode.pop;
    else if (tut) {
      cue.style.color = '#fff';
      cue.textContent = flying ? (judge.ok ? '' : `${stick('Stick', 'Keys')} ${{ big: 'centred', small: 'left', spike: 'back', base: 'forward', bird: 'right', lbird: 'right and back', handle: 'right and forward', sbase: 'forward', sbig: 'centred', ssmall: 'left', sspike: 'back' }[k.aim]}…`)
        : k.phase !== 'rest' ? ''
        : k.state === 'ken_grip' ? `${btn} tosses it up`
        : k.state === 'on_big' ? `${btn}, and tip ${stick('the stick left', 'A')}: small cup`
        : k.state === 'on_small' ? `${btn}, and push ${stick('the stick forward', 'W')}: base cup`
        : k.state === 'on_base' ? `${btn}, and pull ${stick('the stick back', 'S')}: spike`
        : k.state === 'spiked' ? `${btn} off the spike: earth turn · hold ${stick('△', 'F')} to put it down` : '';
    } else cue.textContent = '';

    mode.saidT -= dt;
    const done = kendamaDone(state), next = KD.GOALS.find(g => !done.includes(g[0]));
    const lineNames = k.names;
    const gripKey = stick('△', 'F'), flipKey = aim.pad ? '□' : tch ? 'Kenflip' : 'R', reKey = aim.pad ? 'L2' : tch ? 'Regrip' : 'X', stallKey = aim.pad ? 'R1' : tch ? 'Stall' : 'E', inKey = aim.pad ? 'L1' : tch ? 'Inward' : 'Q', prKey = aim.pad ? '◯' : tch ? 'Turn over' : 'I';
    const stallOf = s => { const to = KD.STALLED[s] ?? KD.UNSTALLED[s]; return to ? ` · ${stallKey} ${(KD.STATES[to] ?? KD.POSES[to]).name.toLowerCase()}` : ''; };   // where the stall button goes from here
    const ways = [['lh_st', '▲', 'W', 'lighthouse'], ['inward_st', '◀', 'A', 'inward lunar'], ['planed', '▼', 'S', 'airplane'], ['stilt_st', '▶', 'D', 'stilt']].filter(w => w[0] !== k.state).map(w => `${stick(w[1], w[2])} ${w[3]}`).join(' · ');
    const GRIPS = { forward: ['▲', 'W', 'ken'], back: ['▼', 'S', 'sara'], right: ['▶', 'D', 'tama'], left: ['◀', 'A', 'stuntplane'] };
    const next1 = `${st.grip === 'stunt' ? '' : `${prKey} swings it out · `}${gripKey} ${st.grip === 'ken' || st.grip === 'sara' ? 'takes the tama' : 'takes the ken'} · ${reKey} ${{ ken: 'sara', sara: 'ken', tama: 'stuntplane', stunt: 'tama' }[st.grip]} grip, or with ${Object.entries(GRIPS).filter(([w]) => KD.GRIP_WAY[w] !== st.grip).map(([, [p, key, name]]) => `${stick(p, key)} ${name}`).join(', ')}`;   // hanging: where the grip button goes
    const re = KD.REGRIPS.filter(m => m.from === k.state).map((m, i) => `${reKey}${i ? ` and ${stick(...GRIPS[m.way])}` : ''} ${m.name.toLowerCase()}`).join(' · '), pr = KD.PRESSURES.filter(m => m.from === k.state).map((m, i) => `${i ? `${stick(...GRIPS[m.way])} ` : `${prKey} pressure: `}${KD.STATES[m.to].name.toLowerCase()}`).join(', or '), re1 = `${re ? ` · ${re}` : ''}${pr ? ` · ${pr}` : ''}`;          // and from here
    const map = k.state === 'stunted' ? `${flipKey} flips it · ${re} · ${pr} · hold ${gripKey} puts it down` : st.grip === 'stunt' ? `${btn} stuntplane · ${next1}`
      : st.spot ? `${btn} centred lunar${k.state === 'lunar_st' ? ' again' : ''}, or ${ways}\n${flipKey} flips it (again or held: double, triple), pressed as it lands an insta · ${stick('right stick ◀ ▶', 'Z, C')} barrel, tre flip${stallOf(k.state)} · tap ${gripKey} trades${re1}`
      : st.grip === 'tama' ? `centred lunar · ${ways} · ${flipKey} adds a turn${stallOf('lunar_st')}\n${next1}`
      : st.grip === 'sara' ? `centred big cup · ${stick('▲', 'W')} base cup · ${stick('◀', 'A')} small cup · ${stick('▼', 'S')} downspike${k.state === 'sara_grip' ? `\n${next1}` : `\ntap ${gripKey} swaps, hold puts it down${re1}`}`
      : `${stick('◀', 'A')} small cup · ${stick('▲', 'W')} base cup · ${stick('▼', 'S')} spike · centred big cup${stallOf(st.pose ?? 'big')}${k.state === 'ken_grip' ? `\n${next1}` : `\ntap ${gripKey} swaps, hold puts it down${re1}`}`;
    const doing = k.phase === 'swing' ? `Swinging out: ${flipKey} adds a turn · ${gripKey} swaps it on the way up · ${prKey} taps it · the stick picks what lands`
      : st.balance && k.phase === 'rest' && Math.abs(k.lean) > 0.3 ? `Tipping: ${stick('stick', 'A D')} toward the way it leans`
      : flying ? `${tamaHeld ? KD.STATES[k.dest].name : KD.POSES[k.pose].name}${k.flip > 0 && !k.hands.length ? ' · flipping' : ''}${st.grip === 'stunt' || k.locked ? '' : ` · ${gripKey} ${k.hands.length % 2 ? 'juggles' : 'swaps hands'}${tamaHeld || k.hands.length ? ` · ${prKey} taps` : ''}${!tamaHeld && k.hands.length ? ` · ${btn} ghosts it (${stick('◀', 'A')} stuntplane)` : ''} · ${reKey} catches the other end`}…` : `${st.name} · ${map}`;
    // The trick called out to try, with how it's done in the buttons in use.
    const how = h => h.replace(/\{(\w+)\}/g, (_, w) => ({ toss: btn, press: prKey, flip: flipKey, grip: gripKey, regrip: reKey, stall: stallKey, in: inKey, barrel: aim.pad ? 'right stick ◀' : 'Z', tre: aim.pad ? 'right stick ▶' : 'C', L: stick('◀', 'A'), R: stick('▶', 'D'), F: stick('▲', 'W'), B: stick('▼', 'S') })[w] ?? w);
    // Up when there is something new: what you just landed, the line you are on, then a trick to try. Every button from here is only for
    // somebody who has stopped (mode.ask, whisper.js).
    mode.ask = tamaHeld || flying ? undefined : doing;
    const withMe = jam.names(), said = mode.saidT > 0 && mode.said !== lineNames.at(-1) ? mode.said : '', tips = st.balance && k.phase === 'rest' && Math.abs(k.lean) > 0.3;
    const line = lineNames.length ? `${lineNames.slice(-4).join(' › ')}${k.mosh > 1 ? ` · moshikame ${k.mosh}` : ''}${k.score ? ` · ${k.score} pts` : ''}` : '';
    if (mode.friends) tell(damaSays(said), `${fg.S.seq}|${fg.S.step}|${lineNames.length}`, fg.S.step === 'choose');
    else if (tips) tell(`Tipping\n${stick('stick', 'A D')} toward the way it leans`, 'tips', true);
    else if (withMe.length) tell(`${said || line || 'In the circle'}\n${withMe.join(', ').replace(/, ([^,]*)$/, ' and $1')}${jam.together() > 3 ? ` · together ×${jam.together()}` : ''}${k.score ? ` · ${k.score} pts` : ''}`, `${said}|${lineNames.length}|${withMe.length}`);
    else if (said || line) tell(said ? `${said}\n${line}`.trimEnd() : line.replace(' · ', '\n'), `${said}|${lineNames.length}`);
    else if (k.call) tell(`Try: ${k.call.name}\n${how(k.call.how)}`, k.call.name);
    else tell(next ? `Next: ${next[1]}\n${done.length} of ${KD.GOALS.length} learned` : `Best line ${best.line}\nbest score ${best.score ?? 0} · best moshikame ${best.mosh}`, 'next');
  }

  // ---- Dominoes: sat at the café table across from Dot. The game itself (dominoTable.js) loads when you sit. ----
  function startDominoes(at) {
    getOff('dominoes', { table: null, at });
    panel.style.display = 'none';
    snap = true;
    const m = mode;
    import('./dominoTable.js').then(({ openTable }) => {
      if (mode !== m) return;                     // got up before it loaded
      m.table = openTable({ rival: at.rival, state, earn, toast, sound });
      const line = chat?.(at.rival);
      if (line) toast(`${at.rival}: “${line}”`, 7);
    }, () => { if (mode === m) { toast('The dominoes would not load.'); getOn(); } });
  }
  function dominoesFrame(dt, aim) {
    // From your chair, looking across the table at Dot.
    const { x, z } = mode.at, [fwdX, fwdZ] = fwd(mode.at), y = ground(x, z);
    const eye = new THREE.Vector3(x - fwdX * 1.2, y + 1.45, z - fwdZ * 1.2);
    if (snap) { camera.position.copy(eye); snap = false; } else camera.position.lerp(eye, 1 - Math.exp(-4 * dt));
    camera.lookAt(x + fwdX * 0.5, y + 0.85, z + fwdZ * 0.5);
    mode.table?.frame(dt, { x: aim.x, held: aim.a });
  }

  // ---- Mini golf (minigolf.js has the holes and the ball). Played as Madagascar's Tiki Mini Golf is (Finn, 2026-12-22: "exactly the
  // controls and functionality of the actual ... game", "but then still zoomed out to show the character"; its buttons and
  // numbers only, never its art): the stick turns a green arrow at the ball and the view stays put; the right stick moves the
  // view, and L2 (R3, C) swings it in behind the arrow. ✕ or Space starts the swing, the meter on the left filling and falling,
  // and ✕ again hits; ◯ or Esc puts the club down, △ or 2 previews the hole. A harder putt strays more. No line shows the way.
  // Water costs a stroke and the ball goes back where it was hit from; at par + 3 the ball is picked up.
  const swingEl = document.createElement('div'), swingBar = document.createElement('div'), swingFill = document.createElement('div'), notch = document.createElement('div'), swingSays = document.createElement('div');
  Object.assign(swingEl.style, { position: 'fixed', left: 'calc(32px + env(safe-area-inset-left))', top: '50%', transform: 'translateY(-50%)', width: '64px', textAlign: 'center', color: '#fff',
    font: '800 24px var(--print)', textShadow: '0 1px 4px rgba(0,0,0,.8)', display: 'none', pointerEvents: 'none', zIndex: 30 });
  Object.assign(swingBar.style, { position: 'relative', width: '26px', height: 'min(260px, 42vh)', margin: '0 auto 6px', borderRadius: '13px', overflow: 'hidden', background: 'rgba(30,30,32,.75)', border: '3px solid #fff' });
  Object.assign(swingFill.style, { position: 'absolute', left: 0, right: 0, bottom: 0, height: '100%', background: 'linear-gradient(0deg, #4ade80, #facc15 65%, #ef4444)' });
  Object.assign(notch.style, { position: 'absolute', left: 0, right: 0, height: '4px', marginBottom: '-2px', background: '#fff', boxShadow: '0 0 0 1px #000' });   // the last shot's power
  swingBar.append(swingFill, notch);
  swingEl.append(swingBar, swingSays);
  document.body.append(swingEl);
  // The arrow lies on the felt and follows its slopes: a shaft and a head, dark under green, [m along the aim, m across] a corner.
  const ARROW = [], arrowGeo = new THREE.BufferGeometry(), golfArrow = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, depthTest: false, transparent: true, fog: false }));
  {
    const colours = [], quad = (a0, w0, a1, w1, c) => { for (const q of [[a0, -w0], [a0, w0], [a1, w1], [a0, -w0], [a1, w1], [a1, -w1]]) { ARROW.push(q); colours.push(c.r, c.g, c.b); } };
    for (const [e, hex] of [[0.018, 0x0b3d17], [0, 0x4dff5a]]) {
      const c = new THREE.Color(hex);
      for (let k = 0; k < 6; k++) quad(0.1 - (k ? 0 : e) + k * 0.075, 0.028 + e, 0.175 + k * 0.075, 0.028 + e, c);
      for (let k = 0; k < 3; k++) quad(0.55 - (k ? 0 : e) + k * 0.08, (3 - k) * 0.035 + e * 1.4, 0.63 + k * 0.08 + (k === 2 ? e * 2 : 0), (2 - k) * 0.035 + (k === 2 ? 0 : e * 1.4), c);
    }
    arrowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARROW.length * 3), 3));
    arrowGeo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
    golfArrow.frustumCulled = golfArrow.visible = false;
    golfArrow.renderOrder = 5;
    scene.add(golfArrow);
  }
  function layArrow(i, ball, yaw) {
    const f = [Math.sin(yaw), Math.cos(yaw)], at = arrowGeo.attributes.position;
    ARROW.forEach(([a, b], k) => at.setXYZ(k, ...golfAt(i, ball.u + f[0] * a + f[1] * b, ball.v + f[1] * a - f[0] * b, 0.015).toArray()));
    at.needsUpdate = true;
    golfArrow.visible = true;
  }
  // What the buttons do now, along the bottom: only what works at this moment, as the original's prompts do.
  function golfHelp(pad, touch) {
    if (mode.wait > 0 && mates.on && !mates.on.done) return touch && !pad ? 'Hit: on to the next hole' : `${pad ? '✕' : 'Space'} on to the next hole`;
    if (mode.wait > 0 || mode.ball.state !== 'rest') return '';
    if (touch && !pad) return mode.over ? 'Preview again: back to the ball' : mode.meter ? 'Hit again to hit · Menu cancels' : 'Stick aims · drag to look round';   // the buttons say the rest
    const [hit, back, look, home, aim] = pad ? ['✕', '◯', '△', 'L2', 'Left stick'] : ['Space', 'Esc', '2', 'C', 'A D'];
    if (mode.over) return `${look} back to the ball`;
    if (mode.meter) return `${hit} hits · ${back} cancels`;
    return `${hit} starts the swing, again to hit · ${aim} aim${pad ? 's' : ''} (${pad ? 'L1' : 'Q'} fine) · ${pad ? 'the right stick looks' : 'drag to look'} round · ${look} shows the whole hole · ${home} looks along the arrow · ${back} gives up the round`;
  }
  // who: somebody to play it with, the course's regular or a rider ({ name, skill, ball }, golfmate.js), against you stroke for stroke.
  function startGolf(first, at = site, who = null) {
    site = at;
    golfLooks.now(site);
    const { course } = site, { holes } = course;
    getOff('golf', { first, hole: first, strokes: [], n: 0, wait: 0, next: null, said: '', meter: null, last: null, over: false, wasA: true, wasB: true, step: 0, turn: 0 });
    if (who) {
      if (versus && versus.kind !== 'golf') dropHang();
      versus ??= { name: who.name, skill: who.skill, kind: 'golf' };
      versus.holes = [];
      mates.begin(site, who, who.r ? { r: who.r, at: who.r.at?.walk } : null);
    }
    toGolfHole();
  }
  const golfAside = hole => park(...site.toWorld(hole, site.course.holes[hole].tee[0] + 2.3, -1.1));   // the bike, to one side of a tee, out of the way of the view up the hole
  // The camera round the ball: the way it looks (yaw, a heading on the hole), raised (rad), how far out (times), and whether it is
  // swinging in behind the arrow (home). The right stick, J L I K or a mouse drag move it; R1 with the stick, U O or the wheel zoom.
  const golfCam = { yaw: 0, up: 0, zoom: 1, drag: null, home: false };
  const camHome = () => { golfCam.home = true; };
  addEventListener('pointerdown', e => { if (mode?.kind === 'golf' && !golfCam.drag && !e.target.closest?.('button, input, select, .stick')) { golfCam.drag = [e.clientX, e.clientY]; golfCam.finger = e.pointerId; } });
  addEventListener('pointermove', e => {
    if (!golfCam.drag || mode?.kind !== 'golf' || e.pointerId !== golfCam.finger) return;   // by finger: the other thumb may be on the stick
    golfCam.yaw -= (e.clientX - golfCam.drag[0]) * 0.006;
    golfCam.home = false;
    golfCam.up = Math.max(-0.35, Math.min(1, golfCam.up + (e.clientY - golfCam.drag[1]) * 0.004));
    golfCam.drag = [e.clientX, e.clientY];
  });
  const golfUp = e => { if (e.pointerId === golfCam.finger) golfCam.drag = null; };
  addEventListener('pointerup', golfUp); addEventListener('pointercancel', golfUp);
  addEventListener('wheel', e => { if (mode?.kind === 'golf') golfCam.zoom = Math.max(0.5, Math.min(4, golfCam.zoom * Math.exp(e.deltaY * 0.001))); }, { passive: true });
  function toGolfHole() {
    const h = site.course.holes[mode.hole];
    golfAside(mode.hole);                          // the bike comes along
    mode.ball = ballAt(h, h.tee);
    mode.n = 0;
    mode.yaw = lookFrom(h, h.tee);
    Object.assign(golfCam, { yaw: mode.yaw, up: 0, zoom: 1, home: false });
    mode.meter = null;
    mode.said = '';
    golfBall.visible = me.visible = putter.visible = true;
    meDo.putt = puttAt(mode.a = 0); meDo.over = 1;
    if (mates.on) mates.hole(mode.hole);
    held.visible = false;
    snap = true;
    if (!cardTimer) hideCard();
  }
  function golfHoled(n, how) {
    const h = site.course.holes[mode.hole], diff = n - h.par, { holes } = golfRec();
    mode.strokes.push(n);
    holes[mode.hole] = Math.min(holes[mode.hole] ?? Infinity, n);
    did('minigolf', 1, h.name); skill('mini');
    holeSaid(n, h.par, (how ?? '').replace(/\.$/, ''));
    if (mates.on) mates.remark(n === 1 ? 'ace' : diff < 0 ? 'under' : how ? 'picked' : null);
    if (n === 1) earn(3, 'Hole in one!');
    else if (diff < 0) earn(1, 'Under par.');
    mode.wait = 2.4; mode.how = (how ?? '').replace(/\.$/, '');
    mode.next = mode.hole + 1 < site.course.holes.length ? 'hole' : 'done';
  }
  function finishGolf() {
    const total = mode.strokes.reduce((a, b) => a + b, 0), par = site.course.holes.slice(mode.first).reduce((n, h) => n + h.par, 0), vs = total - par;
    const full = mode.first === 0, rec = golfRec(), best = rec.best;
    const said = `${total} strokes, ${vs === 0 ? 'level par' : vs > 0 ? `${vs} over par` : `${-vs} under par`}`;
    if (full) {
      rec.best = Math.min(best ?? Infinity, total);
      earn(best == null ? 5 : total < best ? 3 : 1, `${site.course.name}: ${said}.${best == null ? '' : total < best ? ' A new best.' : ` Your best is ${best}.`}`);
    } else toast(`Done: ${said}. Start from hole 1 for a round that counts.`, 6);
    showCard(full ? (best == null || total < best ? 'A new best round!' : `Round done. Best ${rec.best}.`) : 'Start from hole 1 for a round that counts.');
    if (versus?.kind === 'golf') { const theirs = versus.holes.slice(mode.first).reduce((a, b) => a + b, 0); mates.final(total < theirs ? 'won' : total > theirs ? 'lost' : 'tie'); settle(total, theirs, false, 'strokes'); }
    golfAside(mode.hole);
    getOn();
  }
  const meterPower = m => { const u = (m.t / (METER_SWEEP * meterPace())) % 2; return u <= 1 ? u : 2 - u; };
  // How far a putt may stray, by its power: the strength by 2% either way, and the line by a few degrees when hit hard.
  const STRAY = [[0.9, 1.5], [0.75, 0.7], [0.5, 0.3]], either = () => Math.random() * 2 - 1;
  function golfFrame(dt, aim) {
    const i = mode.hole, h = site.course.holes[i], ball = mode.ball, deg = Math.PI / 180;
    golfClock += dt;
    const tap = (key, now) => { const was = mode[key]; mode[key] = now; return now && !was; };
    const pressA = tap('wasA', aim.held), pressB = tap('wasB', aim.b);
    if (pressB && !mode.meter) mode.over = !mode.over;
    const sounds = { rail: () => sound.rail(Math.hypot(ball.vu, ball.vv) / 2), crank: () => sound.clank(), tyre: () => sound.boing(), pipe: () => sound.whoosh(), out: () => sound.whoosh(),
      post: () => sound.tock(), mover: () => sound.tock(), mill: () => sound.tock(), lift: () => sound.clank(), kick: () => sound.whoosh(), land: () => sound.tock(), loop: () => sound.whoosh(), short: () => sound.tock(), water: () => sound.splash(), cup: () => sound.cup(),
      rim: () => sound.tock(0.5), pin: () => sound.clank(), pad: () => sound.boing(), fire: () => { sound.boomBeat(3); sound.whoosh(); }, lip: () => { mode.lipped = true; } };
    const out = mode.wait > 0;                     // you are in, and the hole is over once they are too
    if (mates.on) {
      const { knocked } = mates.round(dt, golfClock, ball, { n: mode.n, done: out, yaw: mode.yaw }, camera.position), M = mates.on;
      if (knocked) { mode.meter = null; mode.bumped = true; }
      if (M.done && versus?.holes && versus.holes[i] == null) { versus.holes[i] = M.n; if (out) holeSaid(mode.strokes.at(-1), h.par, mode.how); }
      if (out && !M.done) { mode.wait = Math.max(mode.wait, 1.4); if (pressA) mates.hurry(); }
    }
    if (out) {
      bar.style.display = 'none';
      if ((mode.wait -= dt) <= 0) {
        if (mode.next === 'done') return finishGolf();
        mode.hole++; mode.next = null;
        mode.over = false;
        toGolfHole();
        return;
      }
    } else if (moving(ball)) {
      let played = 0;
      for (const e of roll(ball, h, dt, golfClock)) if (sounds[e] && played++ < 3) sounds[e]();
      if (ball.state === 'holed') { golfHoled(mode.n); }
      else if (ball.state === 'water' && mode.bumped) Object.assign(ball, { u: ball.rest[0], v: ball.rest[1], vu: 0, vv: 0, up: 0, state: 'rest' });   // knocked in: no stroke of yours
      else if (ball.state === 'water') {
        mode.n++; if (mates.on) mates.remark('water');
        const wet = site.course.id === 'volcano' ? 'In the lava' : 'In the water';
        mode.said = `${wet.toLowerCase()}: one stroke penalty`;
        Object.assign(ball, { u: ball.rest[0], v: ball.rest[1], vu: 0, vv: 0, up: 0, state: 'rest' });
      }
      if (ball.state === 'rest') {
        const left = Math.hypot(h.cup[0] - ball.u, h.cup[1] - ball.v), lipped = mode.lipped; mode.lipped = mode.bumped = false;
        if (!mode.said.startsWith('in the ')) mode.said = `${US.feet(Math.hypot(ball.u - ball.rest[0], ball.v - ball.rest[1]))}, ${US.gap(left)} left`;
        if (lipped && left < 3) { mode.said = `Lipped out, ${US.gap(left)} left`; if (mates.on) mates.remark('lip'); }
        if (mode.n >= h.par + 3) golfHoled(h.par + 3, 'Picked up.');
        else { mode.yaw = lookFrom(h, [ball.u, ball.v]); camHome(); }   // a fresh aim, at the cup or up the lane to it, and the view in behind it
      }
    } else if (ball.state === 'rest') {
      // Aiming, or the meter running.
      if (mode.over) { if (pressA) mode.over = false; }     // looking over the hole: nothing but the way back
      else if (!mode.meter) {
        // Right on the stick turns it right, which is a smaller heading.
        const fine = aim.tilt > 0 ? 0.12 : 1;   // L1 or Q (R1 is the camera's zoom)
        if (aim.dpx) {                                // d-pad: a degree a press (finer with fine), repeating when held
          mode.step -= dt;
          if (mode.dpx !== aim.dpx) { mode.step = 0.35; mode.yaw -= aim.dpx * deg * fine; }
          else if (mode.step <= 0) { mode.step = 0.04; mode.yaw -= aim.dpx * deg * fine; }
          mode.turn = 0;
        } else {
          // The turning builds over half a second and stops at once, so a tap of a key is a nudge.
          const want = aim.x * 1.4, now = want * mode.turn > 0 ? mode.turn : 0;
          mode.turn = Math.abs(want) < Math.abs(now) ? want : now + Math.sign(want) * Math.min(Math.abs(want - now), 2.6 * dt);
          mode.yaw -= mode.turn * dt * fine;
        }
        mode.dpx = aim.dpx;
        if (pressA) mode.meter = { t: 0 };
      } else {
        mode.meter.t += dt;
        if (pressA) {
          const power = meterPower(mode.meter);
          mode.meter = null;
          mode.last = power;
          mode.n++;
          putt(ball, mode.yaw + either() * (STRAY.find(([p]) => power >= p)?.[1] ?? 0) * deg, power * (1 + either() * 0.02));
          if (aim.pad && state.settings.rumble !== false) for (const p of navigator.getGamepads?.() ?? []) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: 110, strongMagnitude: 0.3 + 0.6 * power, weakMagnitude: 0.4 })?.catch?.(() => {});
          mode.swing = 0.3;
          mode.said = '';
          sound.putt(power);
        }
      }
    }
    // The golfer at the ball, side on, the putter's head behind it; the backswing follows the meter.
    const W = site.yaw + mode.yaw, F = [Math.sin(W), Math.cos(W)], P = [-Math.cos(W), Math.sin(W)];
    const at = golfAt(i, ball.u, ball.v);
    if (!moving(ball) || !mode.base) mode.base = at.clone();
    const b = mode.base;
    const K = riderScale(state.look?.height);
    const watch = out && mode.wait > 0 && mates.on && !mates.on.done ? mates.on : null;   // in, and they aren't: you step off the felt and look on
    if (watch) {
      const [x, z] = site.toWorld(i, h.max[0] + 0.55, Math.max(0.3, h.cup[1] - 0.6)), to = golfAt(i, watch.ball.u, watch.ball.v);
      me.position.set(x, ground(x, z), z); me.rotation.y = Math.atan2(to.x - x, to.z - z);
    } else {
      me.position.set(b.x - STANCE.side * K * F[0] - STANCE.off * K * P[0], b.y, b.z - STANCE.side * K * F[1] - STANCE.off * K * P[1]);
      me.rotation.y = W - Math.PI / 2;
    }
    // Crouched behind the ball in first person, not stood beside it; and not seen when the view goes by right over them.
    me.visible = !fp() && Math.hypot(camera.position.x - me.position.x, camera.position.z - me.position.z) > 1.7;
    if (mode.meter) mode.a += (backswing(meterPower(mode.meter)) - mode.a) * (1 - Math.exp(-25 * dt));
    else if (mode.swing > 0) { mode.swing -= dt; mode.a = 0.5 * Math.sin((1 - Math.max(0, mode.swing) / 0.3) * Math.PI / 2); mode.held = 0.5; }
    else if (mode.held > 0) mode.held -= dt;
    else mode.a *= Math.exp(-6 * dt);
    meDo.putt = watch ? STICK : puttAt(mode.a); meDo.over = watch ? 0 : 1;
    if (watch) holdStick(putter, K); else holdClub(putter, mode.a, K);
    golfBall.visible = ball.state !== 'pipe' || !!ball.via.lift;   // out of sight in a pipe, but not on a lift
    golfBall.position.copy(at);
    golfBall.position.y = ballUp(i, h, ball);
    golfLooks.frame(golfClock, dt, camera.position, { site, hole: i, ball, other: mates.on?.ball }); mates.frame(dt, me.position);
    // The meter on the left, with a notch at the last shot's power, and the arrow.
    const aiming = ball.state === 'rest' && mode.wait <= 0 && !mode.over, power = mode.meter ? meterPower(mode.meter) : 0;
    swingEl.style.display = aiming ? 'block' : 'none'; swingEl.style.opacity = mode.meter ? 1 : 0;   // up for the swing
    swingEl.style.left = `calc(${fingers() && !aim.pad && !tallPhone() ? 180 : tallPhone() ? 12 : 32}px + env(safe-area-inset-left))`;   // on a touch screen, clear of the thumb stick (held upright, it is above it)
    swingFill.style.clipPath = `inset(${(1 - power) * 100}% 0 0 0)`;
    notch.style.display = mode.last != null ? 'block' : 'none';
    notch.style.bottom = `${(mode.last ?? 0) * 100}%`;
    swingSays.textContent = mode.meter ? Math.round(power * 100) : mode.last != null ? Math.round(mode.last * 100) : '';
    swingSays.style.opacity = mode.meter ? 1 : 0.6;
    if (aiming) layArrow(i, ball, mode.yaw); else golfArrow.visible = false;
    // The camera stays where it is put while the arrow turns, far enough out to see all of you, and goes along with the ball.
    const [cx, cy, cz] = aim.cam ?? [0, 0, 0], rx = Math.abs(aim.rx || 0) > 0.15 ? aim.rx : 0, ry = Math.abs(aim.ry || 0) > 0.15 ? aim.ry : 0;
    golfCam.yaw -= (rx + cx) * dt * 2.2;
    if (aim.tilt < 0) golfCam.zoom *= Math.exp(ry * dt * 1.5);
    else golfCam.up = Math.max(-0.3, Math.min(1, golfCam.up + (cy - ry) * dt * 1.2));
    golfCam.zoom = Math.max(0.4, Math.min(3, golfCam.zoom * Math.exp(-cz * dt * 1.5)));
    if (rx || cx) golfCam.home = false;
    if (tap('wasL2', aim.l2 || aim.r3) && !moving(ball)) { camHome(); mode.over = false; }
    if (golfCam.home) {
      const off = Math.atan2(Math.sin(mode.yaw - golfCam.yaw), Math.cos(mode.yaw - golfCam.yaw)), k = 1 - Math.exp(-7 * dt);
      golfCam.yaw += off * k; golfCam.up -= golfCam.up * k; golfCam.zoom += (1 - golfCam.zoom) * k;
      if (Math.abs(off) < 0.004 && Math.abs(golfCam.up) < 0.01 && Math.abs(golfCam.zoom - 1) < 0.01) golfCam.home = false;
    }
    const V = site.yaw + golfCam.yaw, vf = [Math.sin(golfCam.yaw), Math.cos(golfCam.yaw)];
    const orbit = (c, lookAt) => {
      const a = V + Math.PI, e = Math.max(0.12, Math.min(1.45, 0.42 + golfCam.up)), d = 3.6 * golfCam.zoom;
      // Up out of the way of a raised lane that would stand between it and the ball.
      const dx = Math.sin(a) * d * Math.cos(e), dz = Math.cos(a) * d * Math.cos(e), sy = Math.sin(site.yaw), cy = Math.cos(site.yaw);
      let y = d * Math.sin(e);
      for (const t of [0.25, 0.5, 0.75, 1]) {
        const x = c.x + dx * t - site.x, z = c.z + dz * t - site.z, u = x * cy - z * sy, v = x * sy + z * cy;
        site.holes.forEach((o, k) => { const q = site.course.holes[k]; if (inside(q, u - o.ox, v)) y = Math.max(y, (o.y + baseAt(q, u - o.ox, v) + 0.3 - c.y) / t); });
      }
      follow(c.x + dx, c.y + y, c.z + dz, lookAt, dt);
    };
    const before = (u, v, m, lift) => golfAt(i, u + vf[0] * m, v + vf[1] * m, lift);
    if (mode.over) {
      const mid = golfAt(i, (h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2), len = Math.max(h.max[1] - h.min[1], (h.max[0] - h.min[0]) * 1.6);
      const fx = Math.sin(site.yaw), fz = Math.cos(site.yaw);
      follow(mid.x - fx * len * 0.55, mid.y + len * 0.75, mid.z - fz * len * 0.55, mid, dt);
    } else if (fp()) {
      // First person: crouched behind the ball reading the line (standing over it, your own arm hid the line);
      // you stay there and watch it roll.
      const rolling = moving(ball);
      follow(b.x - Math.sin(V) * 1.6, b.y + 0.7, b.z - Math.cos(V) * 1.6, rolling ? golfBall.position : before(ball.u, ball.v, 1.1, 0), dt);
    } else if (watch) {                            // the view goes round behind them
      const to = golfAt(i, watch.ball.u, watch.ball.v), off = Math.atan2(Math.sin(watch.aim - golfCam.yaw), Math.cos(watch.aim - golfCam.yaw));
      if (watch.ball.state === 'rest') golfCam.yaw += off * (1 - Math.exp(-3 * dt));
      orbit(to, to.clone().add(new THREE.Vector3(Math.sin(V) * 0.6, 0.45, Math.cos(V) * 0.6)));
    } else if (moving(ball)) orbit(golfBall.position, golfBall.position.clone().add(new THREE.Vector3(Math.sin(V) * 0.6, 0.35, Math.cos(V) * 0.6)));
    else orbit(at, at.clone().add(new THREE.Vector3(Math.sin(V) * 0.6, 0.45, Math.cos(V) * 0.6)));
    if (mode.toldT > 0) mode.toldT -= dt;
    const wet = mode.said.startsWith('in the '), [ran, togo] = mode.said.split(', ');
    if (moving(ball)) tell('', 'roll');
    else if (mode.toldT > 0) tell(mode.told);
    else tell(!mode.n ? `${h.name}\nhole ${i + 1} of ${site.course.holes.length} · par ${h.par} · ${h.blurb}` : wet ? `${mode.said.split(':')[0]}\none stroke penalty, again from where you hit it` : `${togo ?? ran}\nputt ${mode.n + 1}, par ${h.par}`, `${i}|${mode.n}`);
  }

  // ---- On foot: off the bike and walking about. The bike is left leaning on the nearest tree, up on its kickstand,
  // or laid down on its left side. The bag (□, Tab or I) holds everything to do off the bike: coffee, a beer, a smoke,
  // each disc, each slingshot or gun, the kendama. Whatever you start, you start where you stand, and finish on foot. ----
  const FAR_FROM_BIKE = 150;                      // how far you can wander from the bike (with Walk back set)
  // How the bike comes back to you on foot (Finn, 2026-12-21: "when you're walking and you get far away from your bike ... you can
  // just teleport your bike back to you, like Skate 3 style ... something that you can turn on and off in settings"):
  // 'skate' (the default): ◯ or Esc anywhere puts you on it where you stand, and you can wander as far as you like;
  // 'hold': only L2 or B held half a second does; 'walk': you walk back to it, and no farther than FAR_FROM_BIKE.
  const callMode = () => state.settings.bikeCall ?? 'skate';
  const leash = () => callMode() === 'walk' ? FAR_FROM_BIKE : Infinity;
  let footCam = 0, footPitch = 0;                                // the way the camera looks while walking, kept between games
  // Off the bike (Finn, 2026-12-21: "the transition from on and off the bike to be like incredibly smooth"): you swing off beside it
  // and are walking (or running, if it was rolling) the way you were going, the camera gliding in behind you; the bike rolls on by
  // itself to a stop and settles onto its stand, a tree or its side (rolls, below).
  const HOP_OFF = 7.5;                             // m/s: the fastest you can step off at
  function hopDown() {
    const door = doorOut(bike), at = door ? { x: bike.x, z: bike.z } : place(), vx = bike.vx, vz = bike.vz, y = bike.y, h = bike.heading;
    footCam = h; footPitch = 0;
    glideCam(0.5);
    Object.assign(bike, { walking: false, carry: false });   // off the shoulder, or let go of the bars
    toFoot(at.x, at.z, h);
    if (door) {                                    // in a light room (lightworks.js): the bike waits out by its door, so that in there the button is only ever the seat's
      parkPose(null); Object.assign(bike, { ...door, y: world.height(door.x, door.z), vx: 0, vz: 0, vy: 0, lean: 0, pitch: 0 }); afoot = true; rolls = vault = null; parkBike(); mode.wait = 0.5;
      sound.footstep?.(underfoot(at.x, at.z), true); toast('Your bike is by the door. To bring it in and photograph it, look in the bag.', 4); return;
    }
    walker.vx = vx * 0.85; walker.vz = vz * 0.85;
    vault = { t: 0, T: 0.42, dx: bike.x - at.x, dy: y - me.position.y, dz: bike.z - at.z, hop: 0.06 };
    afoot = true;
    rolls = { v: Math.hypot(vx, vz), vx, vz, still: 0 };
    sound.footstep?.(underfoot(at.x, at.z), true);
  }
  // The bike left to itself: it rolls on, slowing, until it stops or meets something, then settles where parkBike puts it.
  let rolls = null, vault = null;
  function rollBike(dt) {
    const o = rolls;
    if (!o) return;
    if (o.to) {
      const u = Math.min(1, (o.t += dt) / 0.4), e = u * u * (3 - 2 * u);
      for (const k of ['x', 'z', 'lean']) bike[k] = o.from[k] + (o.to[k] - o.from[k]) * e;
      if (u >= 1) rolls = null;
      drawBike(dt);
      return;
    }
    o.v = Math.max(0, o.v - 4.5 * dt);
    const s = Math.hypot(o.vx, o.vz) || 1, nx = bike.x + o.vx / s * o.v * dt, nz = bike.z + o.vz / s * o.v * dt;
    const stopped = o.v < 0.3 || world.blocked(nx, nz, 0.3) || world.surfaceAt(nx, nz) === 'water' || Math.abs(world.height(nx, nz) - bike.y) > 0.6 * o.v * dt + 0.05;
    if (!stopped) { Object.assign(bike, { x: nx, z: nz, y: world.height(nx, nz), vx: o.vx / s * o.v, vz: o.vz / s * o.v }); drawBike(dt); return; }
    bike.vx = bike.vz = 0;
    if (vault) { drawBike(dt); return; }           // held up till you are off it
    const from = { x: bike.x, z: bike.z, lean: 0 }, how = parkBike();
    // Laid down it comes over to its left, the side you got off: a little away from you, not across your feet.
    if (how === 'down') { const h = bike.heading, x = bike.x - Math.cos(h) * 0.6, z = bike.z + Math.sin(h) * 0.6; if (toBike() < 1.5 && !world.blocked(x, z, 0.3) && Math.abs(world.height(x, z) - bike.y) < 0.25) parkPose({ x, z }); }
    Object.assign(o, { t: 0, from, to: { x: bike.x, z: bike.z, lean: bike.lean } });
    Object.assign(bike, from); drawBike(dt);
    if (how !== 'stand') sound.parked?.(how);
    if (clippedIn()) sound.clip?.(true);
  }
  const clippedIn = () => clipless(PARTS.pedals.find(p => p.id === state.build.pedals)) && (state.kit?.cleats ?? 'none') !== 'none';
  const parkNow = () => { if (!rolls) return; if (rolls.to) Object.assign(bike, rolls.to); else { bike.vx = bike.vz = 0; parkBike(); } rolls = null; drawBike(0.02); };   // settled at once: a game is starting
  // now: already standing beside it (put there by the map), with no swing off and no glide.
  function hopOff(now = false) {
    if (mode || run || !bike.grounded || (speed() > HOP_OFF && !afootOk())) return false;
    hopDown();
    if (now) { vault = gliding = null; snap = false; Object.assign(camAt, { x: Infinity }); parkNow(); }
    return true;
  }
  // Off a board or a pair of skis (main.js stepOff; Finn, 2026-12-30: "better controls to get on/off the board and skis"): on your feet where it was, running it out. The bike stays where you left it (`left`), or with "Walk back to it" set is
  // here. ◯ (B, H) puts you back on what you stepped off, held it is the bike; getting on the bike forgets it.
  let gearWas = null, gearSaid = 0; const gearPress = createPress();
  function stepDown(at, left, was) {
    footCam = at.heading; footPitch = 0; glideCam(0.5);
    toFoot(at.x, at.z, at.heading); walker.vx = at.vx * 0.85; walker.vz = at.vz * 0.85;
    if (Math.hypot(walker.vx, walker.vz) > 1.5) Object.assign(walker, { vy: 1.8, air: true, hopped: true, off: 0 });      // rolling, a hop off it that lands you running (a guess)
    parkPose(null); rolls = vault = null;
    if (!left || callMode() === 'walk' || Math.hypot(left.x - at.x, left.z - at.z) < 0.9) { const side = at.heading + Math.PI / 2; left = { x: at.x + Math.sin(side) * 0.9, z: at.z + Math.cos(side) * 0.9, heading: at.heading }; }
    Object.assign(bike, { x: left.x, z: left.z, heading: left.heading, y: world.height(left.x, left.z), vx: 0, vz: 0, vy: 0, lean: 0, pitch: 0, walking: false, carry: false });
    afoot = true; parkBike(); drawBike(0.02); mode.wait = 0.35;      // △ tapped twice, as off the bike: the second is nothing here
    gearWas = was; gearSaid = 6; gearPress(0, true, false);
    sound.footstep?.(underfoot(at.x, at.z), true);
  }
  const gearNext = () => gearWas && hotUp() && !wheelOn && !vault && !mode.pitch && !(mode.sink > 0.3) ? regear(gearWas) : null;      // how to get back on it from here, or null: nothing you stepped off, or it doesn't go here
  const hopRow = () => ({ label: bike.carry ? 'Put the bike down' : 'Hop off', note: 'Park the bike and walk about; the bag has the rest', go: hopDown, alt: true }), withHop = (l, row = hopRow()) => l.length > 2 ? [...l, row] : [l[0], row, ...l.slice(1)];   // second, or last in a long list
  function toFoot(x, z, yaw) {
    getOff('foot', { bag: false, sel: 0, wait: 0.2, wasY: 0, wasX: 0, wasJump: true, wasUse: true, wasR2: true, wasR3: true, wasMouse: true, wasLift: true, r1T: Infinity });
    stand(x, z, yaw);
    if (Math.hypot(walker.x - x, walker.z - z) > 0.3 || Math.abs(walker.y - me.position.y) > 2) walker = createWalker(x, me.position.y, z);
    else me.position.y = walker.y;                 // still where you stood (up on a rock, say)
    walker.vx = walker.vz = 0;
    wasA = wasB = wasC = wasBag = wasAct = true;
    for (const o of [me, smoke.mesh]) renderer?.compile?.(o, camera, scene);      // what a hand can hold and the smoke off it are ready to draw now, not at the first sip, which stood still for it
  }
  // Leans the bike on a tree within reach, else puts it on its kickstand, else lays it down. Says which.
  function parkBike() {
    let tree = null, best = 2.6;
    for (const t of world.TREES) {
      if (Math.abs(t[0] - bike.x) > 4 || Math.abs(t[1] - bike.z) > 4) continue;
      const d = Math.hypot(t[0] - bike.x, t[1] - bike.z) - world.treeRadius(t[2]);
      if (d < best) { best = d; tree = t; }
    }
    const h = bike.heading, fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h);   // forward, and the bike's right
    if (tree) {
      const [tx, tz, size] = tree, side = Math.sign((tx - bike.x) * rx + (tz - bike.z) * rz) || 1, off = world.treeRadius(size) + 0.3;
      parkPose({ x: tx - rx * side * off - fx * 0.15, z: tz - rz * side * off - fz * 0.15, lean: side * 0.27, onStand: false });   // the top tube rests on the trunk
      return 'tree';
    }
    const kick = PARTS.kickstand?.find(p => p.id === state.build.kickstand);
    if (kick && kick.id !== 'none') { parkPose({ lean: kick.mount === 'double' ? 0 : -0.12, onStand: true }); sound.kickstand?.(false, kick.mount === 'double'); return 'stand'; }
    parkPose({ lean: -1.45, onStand: false });   // drive side up
    return 'down';
  }
  // What you carry on foot (Finn, 2026-12-19: "equip it as your thing that you use when you're off the bike"): a disc, a
  // slingshot or gun, or the kendama, picked in the bag. R2, a click, △ or F uses it where you stand (2026-12-20, Finn: "if you
  // have your disc, you know, you can walk around and then hit a button to shoot, and then it like brings up the throw meter"):
  // the kendama is played where you stand. Discs, slingshots, BB guns, bows, a drink and a smoke work as you walk (Quick hands, below).
  const HAND = { para: () => 'Paraglider', disc: () => disc().name, sling: () => sling().name, kendama: () => 'Kendama', axe: () => 'Axe', camera: () => 'Camera', glass: () => 'Binoculars', rod: () => 'Fishing rod',
    phone: () => 'Phone', can: () => 'A can', beer: () => 'Beer', smoke: () => 'Smoke', snack: () => 'Snack', coffee: () => 'Coffee' };
  // Your own rifle or shotgun (gear.js locker): out where you stand, on steel plates and any cans you have put down, or on clays.
  const myRifle = () => RIFLES[inUse(longGuns(state, RIFLES), locker(state).rifle)], myShotgun = () => SHOTGUNS[inUse(longGuns(state, SHOTGUNS), locker(state).shotgun)];
  Object.assign(HAND, { rifle: () => myRifle()?.name, shotgun: () => myShotgun()?.name });
  // It comes up looking exactly where you were looking, at whatever is out there (Finn, 2026-12-25: "when you hit r2 with the sniper it points
  // you straight at a target-- I don't like the target range automatically popping up either"). Nothing is set up, nothing turns you.
  function takeAim(kind) {
    const { x, z } = me.position, { cam, dir, from } = sightLine(), to = crosshairOn(cam, dir, from, openAir, shotMarks({ muzzle: 300 })), off = Math.hypot(to[0] - cam[0], to[1] - cam[1], to[2] - cam[2]);
    const way = off < REACH - 0.01 || off > REACH + 0.01 ? [to[0] - x, to[1] - ground(x, z) - EYE, to[2] - z] : dir;   // at what the crosshair was on, or out along the same way
    let pitch = Math.atan2(way[1], Math.hypot(way[0], way[2])), yaw = Math.atan2(way[0], way[2]);
    // Walking about, the view tips down a little and its middle is on the ground just ahead. That is nobody's target: up level, the same way round.
    if (off < REACH && footPitch > -0.3 && to[1] - world.height(to[0], to[2]) < 0.05) { pitch = Math.max(pitch, footPitch); yaw = footCam; }
    getOff('club', {});
    gunClub.startField(kind, { x, z, yaw, pitch: Math.max(-1.1, Math.min(1, pitch)) });
    lampForIt();
  }
  // Put away, walking on with the view where the sights were.
  function lowerGun() { const g = gunClub.field() && gunClub.now(), look = g && [g.yaw, g.pitch]; getOn(); if (look) { footCam = look[0]; footPitch = Math.max(-0.6, Math.min(0.6, look[1])); } }
  const handName = () => HAND[gear.hand]?.();
  function useHand() {
    const p = me.position;
    if (gear.hand === 'para' && hasWing(state)) openPara();
    else if (gear.hand === 'disc') { const line = warpOn() && scouted(); if (line) commitLine(line); else startField(true); }
    else if (gear.hand === 'rifle' && myRifle()) takeAim('steel');
    else if (gear.hand === 'shotgun' && myShotgun()) takeAim('clays');
    else if (gear.hand === 'kendama') { const at = place(); startKendama({ x: at.x, z: at.z, facing: at.yaw }); }
    else if (gear.hand === 'phone') phone();
    else if (gear.hand === 'axe' && state.tools?.axe) chopTree();
    else if (gear.hand === 'can') putCan();
    else if (gear.hand === 'camera' && takeCamera) cameraOut();
    else if (gear.hand === 'glass' && takeCamera) cameraOut({ glass: true });
    else if (gear.hand === 'rod') { const f = fishing.offer(me.position.x, me.position.z); if (f) startFishing(f.spot); else toast('No water in reach to fish: walk down to a bank.', 3); }
    else return false;
    return true;
  }
  // ---- Quick hands (quickhands.js has the sums; Finn, 2026-12-24: "I also really like the first person shooter controls ... something
  // like that for just the third person or the first person off the map experience"). Walking about, the disc, slingshot, BB gun or
  // bow in hand works at once: R2, a click or F held draws or charges, let go shoots or throws, and you never stop walking. L2, the
  // right mouse button or Q held looks down the sights; with a disc it is the careful throw of disc golf, till it is let go. ----
  const AIMED = ['sling', 'disc'], LOOKS = ['camera', 'glass', 'rifle', 'shotgun'], AIMS = [...AIMED, ...LOOKS];   // L2: aimed as you walk; taken out and looked through; either
  const aimKey = aim => !!(aim.l2 || mouseAim || (!aim.pad && aim.tilt > 0));
  // draw to load are trigger's and drawArms's (as shootFrame's mode has them); t: how long a throw has been charging; go: how hard the one
  // just let go is; thru: the arm following it; hot: s the thing stays up; ads: 0 to 1 down the sights; sway, slow, pulled2: for the camera.
  let mounting = null;                                   // shooting from a mount (mounted.js): { x, y, z where your feet would be, speed, first, id, g }
  const quick = { on: false, want: false, was: true, wasWant: true, pull: false, press: false, loose: false, hot: 0, ads: 0, up3: 0, sway: [0, 0], slow: [1, 1], pulled2: 0, time: Math.random() * 9,
    t: null, go: null, thru: 1, since: 0, draw: 0, full: 0, armed: false, cocked: true, cockT: 0, up: 0, shotT: 9, load: 1, bob: 0, pulled: 0, id: null, work: null };
  const shots = [], loosed = [], stonePool = [], discPool = [];   // in the air: { s, mesh }, and discs { d, mesh, trail, from, t }
  let wheelOn = false, r1Tap = false;               // wheelOn: the wheel is up (pickwheel.js); r1Tap: R1 was tapped, this frame only
  // Works as you walk, so R2 is not a press that starts something. On a touch screen a disc still is: the throw needs the whole view.
  const byItself = () => !!TAKE_KEY[gear.hand] || gear.hand === 'sling' || (gear.hand === 'disc' && !quick.touch);
  // Whatever is up goes down again. A button still held does nothing till it is let go.
  function handsRest() {
    const q = quick;
    q.was = q.wasWant = true;
    if (mode) mode.r1T = Infinity;
    wheelShut();
    if (q.on) handsDown();
  }
  function handsDown() {
    const q = quick;
    if (q.id) { sightGroup.visible = gunGroup.visible = bowView.group.visible = false; aimHands.hide(); if (mode?.kind === 'foot') me.visible = true; }
    Object.assign(q, { on: false, want: false, pull: false, hot: 0, ads: 0, up3: 0, sway: [0, 0], slow: [1, 1], pulled2: 0, t: null, go: null, thru: 1, draw: 0, full: 0, armed: false, up: 0, id: null });
    meDo.aims = meDo.throws = null;
    cross.style.display = bar.style.display = 'none';
    path.visible = false; discBar(false);
  }
  function handsOff() {                              // off to something else: what is in the air goes too
    handsRest();
    for (const o of shots) o.mesh.visible = false;
    for (const L of loosed) { L.mesh.visible = L.trail.visible = false; discPool.push(L); }
    if (shots.length || loosed.length) { stonePool.push(...shots.map(o => o.mesh)); shots.length = loosed.length = 0; stoneTrail.visible = false; }
    arrow.visible = false;
    missPuff.material.opacity = 0;
    shotNote.style.display = 'none';
  }
  // The next disc, slingshot or gun you own of the kind in hand: △ while aiming, or its number again.
  function nextOf() {
    const h = gear.hand;
    if (h === 'disc') return takeDisc(after(discRow(), discNow()));
    else if (h === 'sling') gear.sling = after(owned(), slingId());
    else if (h === 'rifle') { const l = longGuns(state, RIFLES); locker(state).rifle = after(l, inUse(l, locker(state).rifle)); }
    else if (h === 'shotgun') { const l = longGuns(state, SHOTGUNS); locker(state).shotgun = after(l, inUse(l, locker(state).shotgun)); }
    else return;
    sound.click?.();
    save();
  }
  // R1, X on the keys, Swap on a touch screen. Tapped, it is back to what you held before, or with the disc the teleport switch (Finn, 2026-12-28: "make it so that on foot tapping r1 quick cycles between things",
  // "but when you have the disc r1 is teleport on/off"). Held, the wheel (pickwheel.js; Finn, 2026-12-29: "I think just like a nice-looking hot select wheel"): a slot for each kind of thing you have, pointed at with the
  // right stick while the left goes on walking, the d-pad for which one of that kind, and what you let go on is yours. □ from there is the whole bag, ◯ closes it with nothing changed. Where you aim a disc the slots are
  // your discs, and there a tap is the disc you had before. On the keys and a touch screen aiming, it is the disc button held.
  const pick = createPickWheel(), sign = createDiscSign();
  const wearDisc = g => { const w = discNow() === 'warp'; g.userData.wear(gear.disc, { plain: w ? WARP : null, lit: disc().glow || w ? 0.45 * nightNow() : 0 }); };
  const DIP = 0.3; let swapT_ = 0;                  // s the hand is away down at the bag for another disc (a guess)
  // The discs you can throw here, slowest first; last the teleport disc, where that is a thing you have: it flies as the one you had.
  const warpHere = () => hasTeleport(state) && (mode?.kind !== 'disc' || !!mode.field), discNow = () => warpHere() && gear.warp ? 'warp' : gear.disc, discRow = () => [...myDiscs().slice().sort(bySpeed), ...(warpHere() ? ['warp'] : [])];
  function takeDisc(id, dip = true) {
    const now = discNow(); if (!id || id === now) return;
    gear.lastDisc = now; if (id === 'warp') gear.warp = true; else { gear.disc = id; if (warpHere()) gear.warp = false; }
    if (mode?.kind === 'disc') { mode.warp = !!mode.field && warpOn(); mode.key = null; if (dip) swapT_ = DIP; }
    sound.click?.(); save();
  }
  function gearThing(kind, id) {
    const m = kind === 'ski' ? buildPair(skiPair(state)) : buildBoard(id, setupOf(state, id)); m.userData = {}; m.rotation.y = Math.PI;      // nose away from you
    const out = new THREE.Group(); out.add(m); return out;
  }
  function bagThing(kind, id) {
    if (kind === 'disc') { const m = makeDisc(); if (id === 'warp') m.userData.wear(gear.disc, { plain: WARP }); else { m.userData.wear(id); m.userData.spin = m; dyed(m, gear.dyes?.[id] ?? null); stamped(m, gear.stamps?.[id] ?? null); } return m; }
    if (kind === 'ski' || kind === 'skate') return gearThing(kind, id);
    if (kind === 'whistle' || kind === 'steed') { const g = new THREE.Group(), m = THINGS.whistle(); m.rotation.set(0.5, 0.9, 0); g.add(m); return g; }
    const g = new THREE.Group(), G2 = kind === 'sling' ? SLINGS[id] : kind === 'rifle' ? RIFLES[id] : kind === 'shotgun' ? SHOTGUNS[id] : null;
    if (kind === 'sling' && G2.type === 'sling' && !G2.whirl) {          // the forked stick and its band, whole
      put(new THREE.CylinderGeometry(0.012, 0.014, 0.13, 9), 0x6b4423, 0, -0.065, 0, g); for (const e of [-1, 1]) { put(new THREE.CylinderGeometry(0.009, 0.012, 0.1, 8), 0x6b4423, e * 0.026, 0.04, 0, g).rotation.z = -e * 0.55; const b = put(new THREE.BoxGeometry(0.075, 0.009, 0.003), G2.hue ?? 0xd8b46a, e * 0.027, 0.052, 0.012, g); b.rotation.z = e * 0.75; }
      put(new THREE.BoxGeometry(0.034, 0.02, 0.008), 0x4a3626, 0, 0.024, 0.02, g); g.rotation.x = -Math.PI / 2;
    } else if (kind === 'sling' || G2) { if (G2 && isGun(G2)) { gunShape(g, G2.look, G2.hue); g.rotation.y = Math.PI / 2; } else { makeTool[G2.whirl ? 'cords' : G2.type === 'bow' ? 'bow' : 'sling'](g); g.rotation.set(Math.PI / 2, 0, Math.PI / 2); } }
    else if (HANDS.includes(kind)) { const m = propMesh(); dressProp(m, kind, SHELF[kind][id] ? id : openAs(state, kind)?.id); g.add(m); if (kind === 'smoke') g.rotation.set(0.15, 1.1, 0); else g.rotation.set(-1.2, 0, 0.2); }
    else if (kind === 'kendama') { makeTool.kendama(g); dress(g.userData.ken, id === 'kendama' ? kenLook(state) : KENS[id] ?? kenLook({ gear: {} })); g.rotation.set(0, 0, Math.PI / 2); }
    else if (kind === 'rod' && LURES[id]) g.add(lureMesh(id));
    else if (kind === 'phone') { put(new THREE.BoxGeometry(0.07, 0.01, 0.14), 0x24262a, 0, 0, 0, g); put(new THREE.BoxGeometry(0.06, 0.002, 0.12), 0x9fc6d8, 0, 0.006, 0, g); }
    else if (kind === 'para') { put(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12).rotateZ(Math.PI / 2), 0xd9643a, 0, 0, 0, g); for (const x of [-0.08, 0.08]) put(new THREE.CylinderGeometry(0.073, 0.073, 0.025, 12).rotateZ(Math.PI / 2), 0x3a2f28, x, 0, 0, g); }
    else if (!kind) { const w = worn(state), h = makeOwnHand(1, ...w.hand); g.add(h); }
    else { const shape = (kind === 'camera' || kind === 'glass') && toolShape(kind) || kind; makeTool[shape]?.(g); if (kind === 'can') g.rotation.set(-1.15, 0, 0); else g.rotation.set(0, Math.PI / 2, 0);
      if (shape === 'camera') { put(new THREE.CylinderGeometry(0.031, 0.031, 0.006, 20), 0xb9bdc2, 0.02, 0.07, 0.07, g); put(new THREE.CylinderGeometry(0.023, 0.023, 0.008, 20), 0x2f5f86, 0.02, 0.07, 0.07, g); put(new THREE.BoxGeometry(0.018, 0.004, 0.034), 0xfff6d8, -0.008, 0.024, 0.026, g); put(new THREE.BoxGeometry(0.012, 0.014, 0.024), 0xc2412a, -0.028, 0.006, 0.112, g); }   // the picture is small: its glass, its flash and the button
      if (shape === 'glass') for (const e of [-1, 1]) for (const [x, r] of [[0.082, 0.029], [-0.05, 0.024]]) put(new THREE.CylinderGeometry(r, r, 0.014, 14).rotateZ(Math.PI / 2), 0x8d949a, x, 0, 0.055 + e * 0.032, g); }
    const out = new THREE.Group(); out.add(g); return out;
  }
  const bagKinds = () => hotbar().filter(h => mode.kind === 'foot' || h.id === 'disc' || mode.field).map(h => {
    const L = locker(state), row = h.id === 'disc' ? [discRow(), discNow()] : h.id === 'sling' ? [owned(), slingId()] : h.id === 'rifle' ? [longGuns(state, RIFLES), inUse(longGuns(state, RIFLES), L.rifle)] : h.id === 'shotgun' ? [longGuns(state, SHOTGUNS), inUse(longGuns(state, SHOTGUNS), L.shotgun)] : rowOf(h.id);
    return { id: h.id, name: h.name, items: row[0].length ? row[0] : [h.id], on: row[1] };
  }).concat(bagGear());
  // Skis and boards, last in it (Finn, 2026-12-29: "have skis and longboard equippable from r1 menu ... once you unlock them"): not held but stood on, so they are never what is in your hand. The rows are main.js's (myGear), the same as in the bag's own page.
  const GEAR = ['skate', 'ski', 'whistle', 'steed'];          // (the whistle: Story mode's horse, year/finn.js, and Explore's flaming steed. Let go on it and he comes)
  const gearRows = kind => myGear().filter(o => o.id === kind), gearRow = (kind, id) => gearRows(kind).find(o => o.kind ? o.kind === id : id === kind);
  const bagGear = () => mode.kind !== 'foot' ? [] : GEAR.map(kind => ({ kind, rows: gearRows(kind) })).filter(q => q.rows.length).map(({ kind, rows }) => { const items = rows.map(o => o.kind ?? kind), last = state.skate?.board; return { id: kind, name: rows[0].name, items, on: items.includes(last) ? last : items[0] }; });
  // What there is to flick through of the rest you hold: the kinds of beer, smoke, snack and coffee you carry, the lures and flies your rod throws, your kendamas. The one open now is `open`; another one picked is had after it.
  const SHELF = { beer: BEERS, smoke: SMOKES, snack: SNACKS, coffee: COFFEES }, FIRST_KEN = 'mine';
  const inOpen = kind => going(kind) ? openAs(state, kind).id : null;
  function rowOf(kind) {
    if (HANDS.includes(kind)) { const now = inOpen(kind), l = kinds(state, kind).map(([id]) => id).filter(id => SHELF[kind][id]); return [now && !l.includes(now) ? [now, ...l] : l, state.now?.want?.[kind] && l.includes(state.now.want[kind]) ? state.now.want[kind] : now ?? nextKind(state, kind)]; }
    if (kind === 'rod') { const f = state.fishing, l = Object.keys(LURES).filter(id => fitsRod(f.rod, id) && f.lures?.[id] > 0); return [l, f.lure]; }
    if (kind === 'kendama' && !state.kenTama && myKens(state).length) return [[FIRST_KEN, ...myKens(state)], KENS[gear.ken] ? gear.ken : FIRST_KEN];
    return [[kind], kind];
  }
  const short = g => g.mold;         // what its players call it
  function bagSays(kind, id) {                       // { name, more } for the middle of the wheel
    if (kind === 'disc') return id === 'warp' ? { name: 'Teleport', more: 'You go where it stops' } : { name: short(DISCS[id]), more: DISCS[id].made ? DISCS[id].flight : DISCS[id].kind };
    const gearIs = GEAR.includes(kind) && gearRow(kind, id); if (gearIs) return { name: gearIs.name, more: !gearIs.go ? gearIs.why : kind === 'whistle' || kind === 'steed' ? gearIs.note : '' };
    const h = hotbar().find(q => q.id === kind), name = kind === 'sling' ? SLINGS[id].name : kind === 'rifle' ? RIFLES[id]?.name : kind === 'shotgun' ? SHOTGUNS[id]?.name : kind === 'rod' && LURES[id] ? LURES[id].name : id === FIRST_KEN ? 'Your first kendama' : KENS[id]?.name ?? SHELF[kind]?.[id]?.name;
    const n = HANDS.includes(kind) ? kinds(state, kind).find(([q]) => q === id)?.[1] ?? 0 : kind === 'rod' && LURES[id] ? state.fishing.lures[id] : 0, now = HANDS.includes(kind) && inOpen(kind);
    return { name: name ?? h?.name ?? '', more: now === id ? n ? `Open, and ${n} more` : 'Open' : n ? `${n} left${now ? ', after the open one' : ''}` : '' };
  }
  // The pictures on the wheel: each thing's own model, drawn once (thumbs.js) as you walk about, one at a time, and again if you change how it looks.
  const pics = new Map(); let drawing = false;
  const picKey = (kind, id) => [kind, id, kind === 'disc' ? [gear.dyes?.[id], gear.stamps?.[id], id === 'warp' && gear.disc] : kind === 'kendama' ? kenLook(state) : kind === 'skate' ? setupOf(state, id) : kind === 'ski' ? skiPair(state)?.id : kind ? 0 : worn(state).key].map(v => JSON.stringify(v) ?? '').join('|');
  function picture(kind, id) {                       // { src } or { icon }; {} while it is still to be drawn, and asks for it
    const key = picKey(kind, id), src = pics.get(key); if (src) return { src };
    if (src === undefined && !drawing) { drawing = true; pics.set(key, ''); cutOut(bagThing(kind, id)).catch(() => null).then(url => { pics.set(key, url); drawing = false; }); }
    return src === null ? { icon: hotbar().find(h => h.id === kind)?.icon ?? gearRow(kind, id)?.icon } : {};
  }
  const NOTHING = { rx: 0, ry: 0, dpx: 0, dpy: 0, sy: 0, side: 0, tilt: 0, held: false, a: false, b: false, act: false, use: false, jump: false, style: false, r2: false, inward: false, run: false, bag: false, sipBeer: false, sipSmoke: false, eat: false, sipCoffee: false, l3: false, r3: false };
  let slots = [], slotNow = 0, slotLast = {}, mouseTo = null, mouseBy = [0, 0], wheelBag = false, picT = 0;      // slots: [{ id, row, flick }]; slotLast: the kind last taken from each; mouseTo, mouseBy: where the mouse points, let go and locked
  addEventListener('mousemove', e => { if (wheelOn && !document.pointerLockElement) mouseTo = [e.clientX, e.clientY]; });
  // Aiming at a basket the slots are your discs, one each, or with more than there is room for a slot for each kind.
  function slotsNow(aiming) {
    if (!aiming || mode.field) return slotsOf(bagKinds(), aiming ? 'disc' : gear.hand ?? '', slotLast);
    const row = discRow(), by = row.length <= 10 ? row.map(id => [id]) : grouped(DISC_GROUPS, row.filter(id => id !== 'warp')).map(([, ids]) => ids).filter(ids => ids.length).concat(row.includes('warp') ? [['warp']] : []);
    return by.map(ids => ({ id: ids[0], row: ids.map(id => ['disc', id]), i: Math.max(0, ids.indexOf(discNow())) }));
  }
  function wheelShut() { if (!wheelOn) return; wheelOn = false; pick.hide(); }
  function wheelShow() {
    const s = slots[slotNow], [kind, id] = s.flick.on, { name, more } = bagSays(kind, id), of = s.row.length, side = q => q ? picture(...q) : null, told = state.settings.told;
    const how = told.wheel <= 3 && !noHints() ? capped([onPad ? '[R stick] points' : fingers() ? 'Touch one' : 'The mouse points', of > 1 && (onPad ? '[◀ ▶] which one' : fingers() ? 'the middle for which one' : '[Q] [E] which one'), 'let go to take it', mode.kind === 'foot' && !fingers() && `${onPad ? '[□]' : '[I]'} the whole bag`].filter(Boolean).join(' · ')) : '';
    pick.show(slots.map(q => picture(...q.flick.on)), slotNow, { ...picture(kind, id), before: side(s.row[s.flick.i - 1]), after: side(s.row[s.flick.i + 1]), many: of > 1, name, more: [more, of > 1 && `<span>${s.flick.i + 1} of ${of}</span>`].filter(Boolean).join(' · ') }, how);
  }
  function wheelPoint(aim, aiming) {                 // the slot pointed at, -1 for none
    const n = slots.length;
    if (aim.pad) { const p = slotAt(n, aim.rx || 0, aim.ry || 0); return p < 0 && aiming ? slotAt(n, aim.x || 0, -(aim.sy || 0)) : p; }
    const at = finger.id != null ? [finger.x, finger.y] : mouseTo, to = at && pick.from(...at);
    if (to) return slotAt(n, to.x, to.y, 0.38);
    mouseBy = [mouseBy[0] + mouseDX * 0.012, mouseBy[1] + mouseDY * 0.012]; const l = Math.max(1, Math.hypot(...mouseBy)); mouseBy = mouseBy.map(v => v / l);
    return slotAt(n, ...mouseBy);
  }
  let poked = null;                                  // a finger put down on the middle, to its left or right: the one before or after
  function wheelPoke() { const was = poked; poked = finger.id; if (poked == null || was === poked) return 0; const p = pick.from(finger.x, finger.y); return p && Math.hypot(p.x, p.y) < 0.38 ? Math.sign(p.x) : 0; }
  function dip(dt, aim) {
    r1Tap = false; if (swapT_ > 0) swapT_ -= dt;
    const aiming = mode.kind === 'disc', can = aiming ? !mode.taught && !mode.disc && !(mode.wait > 0) && !mode.fly && !mode.pull : hotUp() && !vault && !mode.pitch && !bod.pet && quick.t == null;
    const down = !!(aim.r1 || (aiming ? !aim.pad && aim.b : aim.put));
    if (wheelOn) {
      // On foot you go on walking; only the sticks, though, for the d-pad is the wheel's.
      const rest = { ...aim, ...NOTHING, ...(aiming ? { x: 0, y: 0 } : { run: aim.run, inward: aim.inward, l1: aim.l1, x: aim.dpx && aim.x === aim.dpx ? 0 : aim.x, y: aim.dpy && aim.y === aim.dpy ? 0 : aim.y }) }, bag = !!(aim.style || aim.bag);
      if (!can || !down || bag && !wheelBag && !aiming) {
        const [kind, id] = slots[slotNow].flick.on; wheelShut(); mode.r1T = down ? Infinity : 0; mode.wasB = true;
        if (can && down) { openBag(); wasBag = true; } else if (can) { slotLast[slots[slotNow].id] = kind; bagTake(kind, id); }
        return rest;
      }
      wheelBag = bag;
      const p = wheelPoint(aim, aiming), wheel = Math.sign(hotWheel), s = v => Math.sign(v || 0); let moved = p >= 0 && p !== slotNow;
      hotWheel = mouseDX = mouseDY = 0; if (moved) slotNow = p;
      const f = slots[slotNow].flick; const poke = wheelPoke(); if (f.push(dt, aim.pad ? s(aim.dpx) : -s(aim.tilt)) || (wheel || poke) && f.go(f.i + (wheel || poke))) moved = true;
      if (moved) sound.click?.();
      wheelShow();
      return rest;
    }
    if (mode.kind === 'foot' && (picT -= dt) < 0) { picT = 0.4; for (const q of slotsNow(false)) picture(...q.row[q.i]); }      // so they are there when the wheel first opens
    if (!down || !can) { const t = mode.r1T; if (!down) mode.r1T = 0; else mode.r1T = Infinity; r1Tap = !down && can && t > 0 && t <= WHEEL_HOLD && !(aiming && !aim.pad); return aim; }
    mode.r1T = (mode.r1T || 0) + dt;
    if (mode.r1T > (aiming && !aim.pad ? 0.35 : WHEEL_HOLD) && mode.r1T < Infinity) {
      const told = state.settings.told ??= {}; slots = slotsNow(aiming).map(s => ({ ...s, flick: createFlick(s.row, s.row[s.i]) })); if (slots.length < 2 && !aiming) { mode.r1T = Infinity; toast('Nothing else to hold yet.', 2); return aim; }
      slotNow = Math.max(0, slots.findIndex(s => { const [k, id] = s.flick.on; return aiming ? k === 'disc' && (mode.field || id === discNow()) : k === (gear.hand ?? ''); }));
      wheelOn = wheelBag = true; mouseTo = null; poked = finger.id; mouseBy = [0, 0]; hotWheel = 0; told.wheel = (told.wheel ?? 0) + 1; sound.click?.(); wheelShow();
    }
    return aim;
  }
  function bagTake(kind, id) {
    learned();
    if (GEAR.includes(kind)) { const o = gearRow(kind, id); if (o?.go) o.go(); else if (o) toast(`${o.name}. ${o.why}.`, 2.5); return; }
    if (kind === 'disc') takeDisc(id, true); else if (kind === 'sling') gear.sling = id; else if (kind === 'rifle' || kind === 'shotgun') locker(state)[kind] = id;
    else if (HANDS.includes(kind) && SHELF[kind][id]) (state.now.want ??= {})[kind] = id; else if (kind === 'rod' && LURES[id]) state.fishing.lure = id; else if (kind === 'kendama' && (KENS[id] || id === FIRST_KEN)) { if (KENS[id]) gear.ken = id; else delete gear.ken; if (toolOf.kendama?.userData.ken) dress(toolOf.kendama.userData.ken, kenLook(state)); }
    if (kind !== (mode.kind === 'disc' ? 'disc' : gear.hand ?? '')) { hotPick(kind); if (mode.kind === 'disc') { const y = mode.yaw; hideDisc(); getOn(); footCam = y; me.rotation.y = y; } }
    else { sound.click?.(); save(); }
  }
  // What the sign in the corner shows (discsign.js): o the way you hold it now; id: another disc than the one in your hand, pointed at on the wheel.
  function signNow(dt, o = {}, id = discNow()) {
    const row = discRow(), i = row.indexOf(id), fly = q => q === 'warp' ? gear.disc : q, warp = id === 'warp';
    sign.show(dt, { hand: 1, bank: 0, pull: null, need: null, goal: null, full: 1, ...o, id: fly(id), key: id, plain: warp ? WARP : null, before: row[i - 1] ? { g: DISCS[fly(row[i - 1])] } : null, after: row[i + 1] ? { g: DISCS[fly(row[i + 1])], plain: row[i + 1] === 'warp' ? WARP : null } : null, name: warp ? 'Teleport' : short(DISCS[id] ?? disc()) });
  }
  const noHints = () => state.settings.hints === false;
  const discSwitch = () => gear.hand === 'disc' && hasTeleport(state);   // with the disc, a tap is this
  let handBefore = null;                             // the kind you held before this one
  const swapTo = (list, hand) => (handBefore !== hand && list.find(h => h.id === handBefore)) || list[nextInHand(list, hand)];
  function swapHand() {
    const list = hotbar(), h = swapTo(list, gear.hand ?? '');
    if (h.id === (gear.hand ?? '')) return toast('Nothing else to hold yet.', 2);
    hotPick(h.id); swapSay(); learned();
  }
  // What is in hand now, and small beside it what comes next: up for a moment after a swap. to: held on the keys, what letting go takes.
  let swapT = 0;
  function swapSay(to) {
    const list = hotbar(), h = to ?? list.find(o => o.id === (gear.hand ?? '')) ?? list[0], next = swapTo(list, h.id);
    const held = !to && discSwitch(), html = `<span style="font-size:30px;line-height:1">${h.icon}</span><span>${h.name}</span>${next.id === h.id ? '' : `<span style="opacity:.7;font-size:12px;border-left:1.5px solid #fdf3da88;padding-left:10px">${held ? 'hold for' : 'tap for'} <span style="font-size:18px;vertical-align:-2px">${next.icon}</span></span>`}`;
    if (swapEl.innerHTML !== html) swapEl.innerHTML = html;
    swapEl.style.top = innerHeight < 480 ? '80%' : '66%';   // on a phone on its side, under the help and between the thumbs
    swapEl.style.display = 'flex'; swapT = SWAP_SHOWN;
  }
  // Before the view and the feet: what the buttons ask of the hands. True when it went off into something else (the careful throw).
  function handsFirst(dt, aim) {
    const q = quick, sl = gear.hand === 'sling', d = gear.hand === 'disc', raw = !!(aim.r2 || mouseHeld || aim.use), look = aimKey(aim);
    q.touch = fingers() && !aim.pad;
    const able = (sl || (d && !q.touch)) && !(mode.sink > 0.3) && !vault && !wheelOn && !(mode.wait > 0) && !(Math.max(meDo.lift || 0, meDo.liftL || 0) > 0.15);
    const press = able && raw && !q.was, fresh = able && look && !q.wasWant, wasPull = q.pull;
    q.want = able && sl && look;
    q.was = raw; q.wasWant = look;
    if (!able) { if (q.on) handsDown(); return false; }
    if (sl) {
      q.t = null;
      q.press = press; q.pull = raw && (press || wasPull); q.loose = wasPull && !q.pull;
      q.hot = q.pull || q.want ? HOT : Math.max(0, q.hot - dt);
      q.on ||= q.hot > 0;
      return false;
    }
    if (press) {
      const line = warpOn() && scouted();
      if (line) { commitLine(line); return true; }
      q.t = 0; q.on = true;
    } else if (q.t != null && raw) q.t += dt;
    else if (q.t != null) { q.go = powerAt(q.t); q.held = q.t; q.t = null; }
    if (fresh) {
      const drawn = q.t != null ? powerAt(q.t) : 0;   // half way through a throw: it goes on being drawn as you come to aim it
      startField(true); mode.careful = !!(aim.l2 || mouseAim);    // by Q it stays till the throw, or Esc
      if (drawn) { charge = drawn; mode.pull = { power: drawn, tip: 0, how: 'button' }; mode.hist = []; mode.pitch = Math.max(-0.2, Math.min(0.75, loftAt(footPitch))); }
      return true;
    }
    q.hot = q.t != null || q.thru < 1 ? 0.35 : Math.max(0, q.hot - dt);
    return false;
  }
  // Where you are looking: the camera, its way, and how far out from it to start (past you, seen from behind).
  const viewing = new THREE.Vector3();
  function sightLine() {
    camera.getWorldDirection(viewing);
    const c = camera.position, dir = [viewing.x, viewing.y, viewing.z], p = mounting ?? me.position;
    return { cam: [c.x, c.y, c.z], dir, from: 0.6 + Math.max(0, (p.x - c.x) * dir[0] + (p.y + EYE - c.y) * dir[1] + (p.z - c.z) * dir[2]) };
  }
  const openAir = (x, y, z) => { const up = y - world.height(x, z); return up > 0.02 && !world.blocked(x, z, up, y, 0.05) && !world.inTowerSolid(x, y, z); };
  const targets = () => mounting?.marks ? [...mounting.marks(), ...gunClub.targets()] : gunClub.targets();   // what a run sets up (runs on a mount) counts first
  const shotMarks = (g, p = mounting ?? me.position) => [...targets().filter(o => Math.hypot(o.x - p.x, o.z - p.z) < quickReach(g)).map(o => [o.x, o.y, o.z, o.name === 'can' ? 0.15 : o.r + 0.04]), ...dares.marks(p.x, p.z)];
  // After the view: the slingshot or gun up, drawn and let off, or the disc charged and thrown. True when a teleport throw went off.
  function handsThen(dt, aim) {
    const q = quick;
    if (!q.on) return false;
    q.time += dt; camAt.idle = 0;
    if (gear.hand === 'disc' && !mounting) return discHand(dt);
    if ((gear.hand !== 'sling' && !mounting) || q.hot <= 0) { handsDown(); return false; }
    const g = mounting?.g ?? withAmmo(sling(), inPouch(gear)), G2 = quickGun(g), eyes = mounting ? mounting.first : fp(), arms = g.type === 'sling' || g.type === 'bow', id = mounting?.id ?? slingId();
    if (q.id !== id) {                               // up it comes, or another one in its place
      q.id = id;
      ticks.forEach(t => t.remove()); ticks = [];
      if (isGun(g)) buildGun({ ...g, id: q.id });
      aimHands.dress(state.kit, state.look);
      Object.assign(q, { draw: 0, full: 0, cocked: true, cockT: 0, up: 0, shotT: 9, load: 1, armed: false, work: null });
      cross.style.display = 'block'; bar.style.display = arms || g.type === 'blow' ? 'block' : 'none';
      if (!q.press) q.pull = false; else q.press = true;
    }
    q.shotT += dt;
    const { fire, drawn } = trigger(G2, q, { pull: q.pull, press: q.press, loose: q.loose, ready: shots.length < 8 && !(arms && q.shotT < 0.3) }, dt, sound);
    q.ads += ((q.want ? 1 : 0) - q.ads) * (1 - Math.exp(-14 * dt)); if (q.ads < 0.004) q.ads = 0;
    q.up3 = Math.min(1, q.up3 + dt / 0.15);
    q.pulled2 = arms ? drawn : 0;
    const amp = drift(G2, q, drawn, HOLD) * shake(state) * inTheDark(), t = q.time;
    q.sway = [amp * q.ads * (Math.sin(t * 2.3) * 0.7 + Math.sin(t * 3.7 + 1.3) * 0.3), amp * q.ads * (Math.sin(t * 1.9 + 0.7) * 0.7 + Math.sin(t * 4.1) * 0.3)];
    const { cam, dir, from } = sightLine(), marks = shotMarks(g);
    // Finer looking down the sights, and with a stick when something to hit is close by the crosshair.
    const by = marks.some(([x, y, z]) => { const v = [x - cam[0], y - cam[1], z - cam[2]], far = Math.hypot(...v); return far > from && (v[0] * dir[0] + v[1] * dir[1] + v[2] * dir[2]) / far > (far < REACH ? 0.9985 : 0.9998); });
    q.slow = [(1 - 0.6 * q.ads) * (by ? 0.55 : 1), 1 - 0.5 * q.ads];
    if (fire != null) {
      const p = mounting ?? me.position, e = [p.x, p.y + EYE, p.z], at = shotAt(e, leadOn(mounting?.marks?.(), cam, dir, e, g) ?? crosshairOn(cam, dir, from, openAir, marks), g);
      // From the hip a little wilder than down the sights, and wilder on the move (guesses).
      const r = ((g.scatter ?? 0) + (1 - q.ads) * (0.004 + amp) + 0.001 * (mounting ? Math.min(6, mounting.speed) : walker.speed)) * Math.sqrt(Math.random()), a = Math.random() * 6.283;
      const s = Object.assign(launch('stone', ...e, at.yaw + q.slip + r * Math.cos(a), at.pitch + r * Math.sin(a), fire, g), { drawn: fire, from: [p.x, p.z], warp: !mounting && shotWarp() && !shots.some(o => o.s.warp) });
      const mesh = stonePool.pop() ?? forFriends(stoneMesh.clone());
      if (!mesh.parent) scene.add(mesh);
      mesh.visible = false; mesh.scale.setScalar(g.type === 'sling' ? 1.6 : g.big ?? 0.6); mesh.material = shotStuff(g);
      shots.push({ s, mesh, arrow: isArrow(g), pts: [] });
      if (g.ammo && spent(gear, g.ammo)) note(`That was the last of the ${AMMO[g.ammo].name.toLowerCase()}: stones again`, '#facc15');
      q.shotT = 0;
      shotSound(g, sound);
      if (isGun(g)) { q.cocked = false; if (reloads(G2)) q.cockT = G2.cock ?? 0.5; }
      q.work = g.type === 'lever' ? 'lever' : g.type === 'crossbow' || g.type === 'pump' ? 'pumpStroke' : null;
    }
    if (g.whirl) { whirling(q, g, mounting ?? me.position, me.rotation.y); if (fire != null && Math.abs(q.slip) > 0.12) note(q.slip < 0 ? 'Early' : 'Late', '#facc15'); }
    if (q.work && q.shotT > 0.2) { sound[q.work]?.(); q.work = null; }   // worked by itself for the next one
    q.drawn = drawn;
    fill.style.width = `${drawn * 100}%`;
    const tight = !isGun(g) || g.type === 'blow' ? drawn : q.cocked ? 1 : 0;
    drawRing.style.width = drawRing.style.height = `${(1.9 - 0.9 * tight) * 100}%`;
    drawRing.style.borderColor = !isGun(g) && q.full > (g.hold ?? HOLD) ? '#ef4444' : tight >= 1 ? '#4ade80' : '#facc15';
    if (mounting) { if (eyes) drawArms(q, g, drawn, dt, false, true); else if (aimHands.group.visible) { sightGroup.visible = gunGroup.visible = bowView.group.visible = false; aimHands.hide(); } }
    else if (eyes) { if (me.visible) { me.visible = tools.visible = false; nearFor(0.1); } drawArms(q, g, drawn, dt, false, true); }
    else {
      if (aimHands.group.visible) { me.visible = true; sightGroup.visible = gunGroup.visible = bowView.group.visible = false; aimHands.hide(); }
      meDo.aims = { sling: arms, drawn, pitch: footPitch - 0.05, up: q.up3, whirl: g.whirl && q.armed ? turnOf(g, q) : null };
    }
    return false;
  }
  // The disc: a tap is a lob, held it is harder (powerAt), flat and straight where you look. Set to teleport, it takes you along.
  function discHand(dt) {
    const q = quick, p = me.position, charging = q.t != null, color = warpOn() ? WARP : disc().color;
    if (q.go == null && !charging && (q.thru += dt / 0.25) > 1.6) { handsDown(); return false; }
    const { cam, dir, from } = sightLine(), near = warpOn() ? null : ahead(p.x, p.z, footCam, PUTT);   // facing a basket, a tap is a putt that gets there, and held it is as hard as you like
    const k = near ? Math.hypot(cam[0] - near.at[0], cam[2] - near.at[1]) : from + 14;                    // (looked at from behind you, the hand and the crosshair meet at the chains)
    const putt = (o, t) => {
      if (!near) return o;
      const w = Math.atan2(near.at[0] - o.at[0], near.at[1] - o.at[2]) - o.yaw, side = Math.atan2(Math.sin(w), Math.cos(w));
      if (Math.abs(side) * near.d < 0.7) o.yaw += side * 0.65;                                            // looked at to within a couple of feet, most of the rest is made up: a toss as you walk by, not a round
      o.pitch = Math.atan2(ground(...near.at) + 1.05 - o.at[1], near.d) + 0.1; o.arm = 0;
      const need = reaches(power => launch('disc', ...o.at, o.yaw, o.pitch, power, disc(), { bank: 0, hand: 1, arm: 0, wind: o.wind }), near.at, Math.hypot(near.at[0] - o.at[0], near.at[1] - o.at[2]));
      if (need != null) o.power = need + (1 - need) * Math.max(0, Math.min(1, (t - 0.25) / FULL));
      return o;
    };
    const line = power => {
      const [rx, rz, up] = release(p.x, p.z, footCam, 1, false, world), O = smoke.ringOn(cam, dir), to = O ?? [0, 1, 2].map(i => cam[i] + dir[i] * k);   // through a smoke ring, if that is what you look at: it hangs far nearer than k
      return { from: [p.x, p.z], at: [rx, p.y + up, rz], yaw: Math.atan2(to[0] - rx, to[2] - rz), pitch: O ? Math.atan2(O[1] - p.y - up, Math.hypot(O[0] - rx, O[2] - rz)) : loftAt(footPitch), power, bank: 0, hand: 1, arm: armNow(),
        wind: state.wind ? windAt(state.wind, p.x, p.z, exposure(world, p.x, p.z)) : [0, 0] };
    };
    if (charging) {
      if (cross.style.display !== 'block') { ticks.forEach(t => t.remove()); ticks = []; cross.style.display = 'block'; bar.style.display = 'none'; q.since = 1; }   // how hard is on the sign in the corner
      const power = powerAt(q.t);
      fill.style.width = `${power * 100}%`;
      drawRing.style.width = drawRing.style.height = `${(1.9 - 0.9 * power) * 100}%`;
      drawRing.style.borderColor = power >= 1 ? '#4ade80' : '#facc15';
      if ((q.since += dt) > 0.05) { q.since = 0; showLine(putt(line(power), q.t)); }
      q.pulled = Math.min(1, q.t / FULL); q.thru = 0;
    } else if (q.go != null) {
      const o = putt(line(q.go), q.held), off = (Math.random() + Math.random() - 1) * SCATTER * q.go * shake(state);
      o.yaw += off; q.go = null; q.thru = 0;
      cross.style.display = bar.style.display = 'none'; path.visible = false; discBar(false);
      scout = { ...o, disc: gear.disc, view: [footCam, footPitch], far: 0 };
      if (warpOn()) { commitLine(o); return true; }
      let L = discPool.pop() ?? (loosed.length < 4 ? { mesh: forFriends(discLook(color)), trail: line3() } : loosed.shift());
      Object.assign(L, { d: launch('disc', ...o.at, o.yaw, o.pitch, o.power, disc(), { bank: 0, hand: 1, wind: o.wind, arm: o.arm }), from: o.from, id: gear.disc, scout, t: 2.5, over: false, power: o.power, pitch: o.pitch });
      L.d.last = FLIES;
      tint(L.mesh, color, disc().glow); dyed(L.mesh, dyeOf(state)); stamped(L.mesh, stampOf(state)); beatIn(); setLine(L.trail, [o.at]);
      L.mesh.visible = L.trail.visible = true;
      loosed.push(L);
      sound.whoosh();
    }
    meDo.throws = { hand: 1, pull: q.pulled, thru: charging ? 0 : Math.min(1, q.thru), bank: 0, disc: charging };
    wearDisc(grip);
    return false;
  }
  const line3 = () => line(200, 0xffffff, 0.75);
  function walkOff() {
    const y = mode.yaw, d = mode.disc, power = mode.threw?.power ?? 1, pitch = mode.pitch;
    if (d) {
      const L = discPool.pop() ?? (loosed.length < 4 ? { mesh: forFriends(discLook(disc().color)), trail: line3() } : loosed.shift());
      Object.assign(L, { d, from: mode.from, id: gear.disc, scout: scout ?? {}, t: 2.5, over: false, power, pitch });
      tint(L.mesh, disc().color, disc().glow); dyed(L.mesh, dyeOf(state)); stamped(L.mesh, stampOf(state)); setLine(L.trail, [[d.x, d.y, d.z]]); L.mesh.visible = L.trail.visible = true;
      mode.disc = null; hideDisc(); discMesh.visible = trail.visible = false; getOn(); loosed.push(L);
    } else { discMesh.visible = trail.visible = false; hideDisc(); getOn(); }
    footCam = y; me.rotation.y = y; footPitch = Math.max(-0.3, Math.min(0.5, (pitch - 0.12) / 0.9));
  }
  // The first of its flight as dashes, red at a trunk; the whole line and where it lands only with the settings' flight line on.
  function showLine(o) {
    const d = launch('disc', ...o.at, o.yaw, o.pitch, o.power, disc(), { bank: 0, hand: 1, arm: o.arm }), whole = lineView(), pts = [], near = [];
    let hit = null;
    for (let i = 0; i < 1500 && !step(d, 1 / 120, world) && !d.landed; i++) {
      const out = Math.hypot(d.x - o.at[0], d.z - o.at[2]);
      if (out <= NEAR_LINE && !hit) { near.push([d.x, d.y, d.z]); if (d.hitTree) hit = [d.x, d.y, d.z]; }
      else if (!whole) break;
      if (whole && i % 6 === 0) pts.push([d.x, d.y, d.z]);
    }
    setDashes(near, hit);
    dashes.visible = !whole; dashHit.visible = !whole && !!hit;
    path.visible = whole; if (whole) setLine(path, pts);
    landRing.visible = whole && !!d.landed;
    if (landRing.visible) landRing.position.set(d.landed[0], ground(...d.landed) + 0.05, d.landed[1]);
  }
  // Whatever you have thrown or shot, on its way while you do something else.
  function discsFly(dt) {
    const N = mode ?? quick;
    if (N.noteT > 0 && (N.noteT -= dt) <= 0) shotNote.style.display = 'none';
    if (missPuff.material.opacity > 0) { missPuff.material.opacity = Math.max(0, missPuff.material.opacity - dt * 1.2); missPuff.scale.multiplyScalar(1 + dt * 2); }
    const things = shots.length ? targets() : [], seek = things.length && uses(state, 'sling', 'seek');
    let there = null;
    const canIn = (a, b, r) => loose.find(c => !c.userData.down && passBy(a, b, [c.position.x, c.position.y, c.position.z]) < r);
    for (let i = shots.length - 1; i >= 0; i--) {
      const { s, mesh, arrow: shaft, pts } = shots[i];
      for (let k = 0; k < 4 && !s.done; k++) {
        const a = [s.x, s.y, s.z];
        if (seek && !s.warp) curveIn(s, things, dt / 4);
        const hops = s.hops; step(s, dt / 4, world); if (s.hops !== hops) { sound.plop(0.4); note(s.hops === 1 ? 'Skipped it!' : `${s.hops} skips!`, '#93c5fd'); }
        const b = [s.x, s.y, s.z], said = dareShot(s, a, b) ?? things.find(o => Math.abs(o.x - b[0]) < 20 && Math.abs(o.z - b[2]) < 20 && passBy(a, b, [o.x, o.y, o.z]) < o.r + (s.g?.open ? Math.min(0.8, s.g.open * Math.hypot(b[0] - s.from[0], b[2] - s.from[1])) : 0))?.hit(s);
        if (said) { s.done = 'can'; note(said, '#4ade80'); mark(Math.hypot(b[0] - s.from[0], b[2] - s.from[1])); }
        else if (s.warp && s.hitTree) s.done = 'tree';
      }
      if (shaft) { arrow.visible = s.done !== 'can' && s.done !== 'gone'; if (arrow.visible) aimArrow(arrow, s); }
      else { mesh.visible = !s.done; mesh.position.set(s.x, s.y, s.z); }
      if (i === shots.length - 1) {                  // the newest leaves a line
        stoneTrail.visible = !s.done; stoneTrail.material.color.setHex(s.warp ? WARP : s.g?.hue ?? 0xffffff);
        pts.unshift(s.x, s.y, s.z); pts.length = Math.min(pts.length, TRAIL * 3);
        const arr = trailGeo.attributes.position.array;
        for (let k = 0; k < TRAIL * 3; k++) arr[k] = pts[Math.min(k, pts.length - 3 + (k % 3))];
        trailGeo.attributes.position.needsUpdate = true;
      }
      if (!s.done) continue;
      if (s.warp) there = s; else if (s.done !== 'can') mark(null);
      if (s.g?.rings && s.done !== 'gone' && s.done !== 'water') sound.gong(0.02);
      if ((s.done !== 'can' || s.g?.burst) && s.done !== 'gone') { missPuff.material.color.setHex(s.g?.burst ?? 0xc8b089); missPuff.position.set(s.x, s.y + 0.05, s.z); missPuff.material.opacity = 0.8; missPuff.scale.setScalar(s.g?.burst ? 1 : 0.5); }
      mesh.visible = false; stonePool.push(mesh); shots.splice(i, 1);
    }
    if (there) shotLanded(there, footCam);
    for (let i = loosed.length - 1; i >= 0; i--) {
      const L = loosed[i], d = L.d;
      if (!L.over) {
        let into = null;
        flyOn(d, dt, was => {
          if ((into = strike(d, was))) { d.done = 'ground'; return true; }
          if (small?.flew?.(d, was)) { d.done = 'ground'; return true; }      // a town's own (hobbyTown.js)
          const b = [d.x, d.y, d.z], at = dares.flew(d, was, b, L.from, true), can = !at && canIn(was, b, 0.15);
          if (at) { sound.clank(); if (at.kind === 'hit') Object.assign(d, { hitTree: true, slide: false, edge: 0, vx: d.vx * -0.15, vy: Math.min(0, d.vy), vz: d.vz * -0.15 }); }
          if (can) { fling(can, d); sound.clank(); note('Got it with a disc!', '#4ade80'); }
        });
        drawDisc(d, dt, L.mesh, L.trail);
        if (into) { L.over = true; L.mesh.visible = false; L.scout.far = Math.round(Math.hypot(into[0] - L.from[0], into[1] - L.from[1])); note(`${chained(into, L.from, L.id, true, L.d)}!`, '#4ade80'); told(true, L.scout.far, L.power, L); }
        else if (d.done) {
          const far = Math.hypot(d.x - L.from[0], d.z - L.from[1]);
          flownOn(far); if (far >= 45.7) skill('back');
          L.over = true;
          if (d.done === 'ground') dares.rest(d.x, d.z, L.from);
          L.scout.far = Math.round(far);
          note(landed(d, far, L.id)); told(false, far, L.power, L, d);
        }
      } else if ((L.t -= dt) <= 0) { L.mesh.visible = L.trail.visible = false; loosed.splice(i, 1); discPool.push(L); }
    }
  }
  // Your own rifle or shotgun, out where you stand: the right stick or the mouse aims, L2 is the zoom, and pushing the left stick (once
  // you have let go of it) puts it away and walks on.
  function clubFrame(dt, aim) {
    if (gunClub.field() && afoot && (aim.pad || document.pointerLockElement)) {
      const push = Math.hypot(aim.x, aim.y) > 0.5, soft = v => Math.abs(v || 0) < 0.12 ? 0 : v;
      if (!push) mode.still = true;
      else if (mode.still) { lowerGun(); return; }
      aim = { ...aim, x: soft(aim.rx), y: -soft(aim.ry), ry: 0, style: aim.style || aimKey(aim) };
    }
    gunClub.frame(dt, aim);
    tumble(dt, loose);
    rightTargets(dt);
  }
  const afootOk = () => (bike.walking || bike.carry) && speed() < 2.5;   // pushing or carrying the bike, you can put it down as you go
  const toBike = () => Math.hypot(me.position.x - bike.x, me.position.z - bike.z);
  // Walking (footwork.js, footFrame, and with a slingshot raised): the left stick or W A S D, the way the camera looks (yaw).
  // Running is L1 pressed (on until you stop) or Shift held. Returns how you are going, { dx, dz, running }, or null standing still.
  let walker = createWalker();
  const footing = { stand: (x, z, y) => bed(x, z, world.standOn(x, z, y)), blocked: (x, z, y) => world.walkBlocked(x, z, y) || pitching.solid(x, z), water: false };
  function walkOn(aim, yaw, dt, pace = 1) {
    const p = me.position, w = walker, m = Math.min(1, Math.hypot(aim.x, aim.y));
    if (!vault && Math.hypot(w.x - p.x, w.z - p.z) > 0.02) { Object.assign(w, createWalker(p.x, ground(p.x, p.z), p.z), { step: w.step }); }   // put somewhere else since (a seat, the rope, a hangout)
    const runs = aim.pad && aim.tilt > 0;          // L1 (L3 is the sip or drag, as everywhere); on the keys that is Q, which aims
    if (runs && !mode.wasRun) mode.run = true;
    mode.wasRun = runs;
    if (m <= 0.05) mode.run = false;
    const running = !!(mode.run || aim.run), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -Math.cos(yaw), rz = Math.sin(yaw), k = Math.hypot(aim.x, aim.y) || 1;
    const wet = mode.sink > 0.3, x0 = w.x, z0 = w.z;
    footing.water = wet;
    stepWalker(w, { dx: (fx * aim.y + rx * aim.x) / k, dz: (fz * aim.y + rz * aim.x) / k, m: m > 0.05 ? m : 0, run: running, jump: !!aim.jump && !mode.wasJump && !wet, hold: !!aim.jump }, dt, footing,
      pace * (meDo.feet === 'shoes' ? shoePace(snowAt(p.x, p.z), world.surfaceAt(p.x, p.z)) : 1) * (1 + 0.9 * Math.min(1, mode.fleet || 0)) * (wet ? 0.4 : upAt === null && world.surfaceAt(p.x, p.z) === 'water' ? 0.5 : 1));
    mode.wasJump = !!aim.jump;
    const edge = world.HALF - 2;
    w.x = Math.max(-edge, Math.min(edge, w.x)); w.z = Math.max(-edge, Math.min(edge, w.z));
    const far = Math.hypot(w.x - bike.x, w.z - bike.z);
    if (far > leash() && far > Math.hypot(x0 - bike.x, z0 - bike.z)) { w.x = x0; w.z = z0; w.vx = w.vz = 0; mode.leashed = 2.5; }
    p.set(w.x, w.y + w.up, w.z);
    const over = underfoot(w.x, w.z), n = Math.floor(w.step / Math.PI);
    if (!w.air) w.step += Math.hypot(w.x - x0, w.z - z0) / gait(w.speed).stride * Math.PI;
    if (w.speed < 0.2) w.step += (Math.round(w.step / Math.PI) * Math.PI - w.step) * Math.min(1, dt * 8);   // feet together
    else if (Math.floor(w.step / Math.PI) !== n && !w.air && !wet) sound.footstep?.(over, w.speed > 3);
    mode.fleet = Math.max(0, (mode.fleet || 0) - dt); if (w.land > 6) { cameDown(w.land * w.land / 38, s => { if (mode?.kind === 'foot' && w.speed > 1.5) { mode.fleet = s; w.vx *= 1.6; w.vz *= 1.6; } }); }      // hit the ground running (tumble.js); 38: how fast you fall on foot, footwork.js DOWN
    if (w.land > 1.5) { sound.footstep?.(over, true); if (w.land > 7) sound.footstep?.(over, true); }
    // Snowshoes go on by themselves where there is snow to walk on, and come off where there isn't.
    meDo.feet = hasWinter(state, 'shoes') && !state.pantry.shoesOff && !wet && snowAt(p.x, p.z) >= SNOW && upAt === null && !/ice|water/.test(over) ? 'shoes' : null;
    winterPlay.tread(w.x, w.y, w.z, me.rotation.y, w.step, meDo.feet === 'shoes' && !w.air);
    // For poseMe: how fast, which way against the way the body faces, in the air or just down.
    const q = me.rotation.y, c = Math.cos(q), sn = Math.sin(q), v = Math.max(0.01, w.speed);
    Object.assign(meDo, { step: w.step, moving: w.moving, speed: w.speed, way: [(w.vx * c - w.vz * sn) / v, (w.vx * sn + w.vz * c) / v], vy: w.vy, thud: w.thud, air: (meDo.air || 0) + ((w.air ? 1 : 0) - (meDo.air || 0)) * Math.min(1, dt * 14) });
    return w.speed > 0.15 ? { dx: w.vx / v, dz: w.vz / v, running } : null;
  }

  // Cans put down on foot (Finn, 2026-12-20: "You should be able to walk around and just like put cans down"): with a can in hand, using it puts one
  // down in front of you (one of your empties if you have any, else an old tin can), picks up one you are standing by, or stands
  // a knocked-over one back up. They stay where they are, shot over or not, until you get back on the bike, when they are
  // packed up (your empties back in the bag).
  const looseG = new THREE.Group(), loose = [];
  scene.add(looseG);
  function canNear() {
    let near = null, d = 1.5;
    for (const c of loose) { const e = Math.hypot(c.position.x - me.position.x, c.position.z - me.position.z); if (e < d) { d = e; near = c; } }
    return near;
  }
  const canBy = () => { const c = canNear(); return c && (c.userData.down ? 'stand' : 'up'); };
  function putCan() {
    const p = me.position, yaw = me.rotation.y, near = canNear();
    if (near) {
      const u = near.userData;
      if (u.down) reachDown(() => {                    // stood back up where it lies
        Object.assign(u, { down: false, rest: false, v: null });
        near.rotation.set(0, 0, 0);
        near.position.y = ground(near.position.x, near.position.z) + 0.065;
        sound.clank?.();
        toast('Stood it back up.', 1.5);
      }); else reachDown(() => {
        if (!loose.includes(near)) return;
        looseG.remove(near); loose.splice(loose.indexOf(near), 1);
        if (u.empty) state.empties = (state.empties || 0) + 1;
        toast(`Picked it up${u.empty ? ': back in the bag' : ''}.`, 1.5);
      });
      return;
    }
    if (loose.length >= 12) { toast('That is plenty of cans out. Pick some up, or shoot them over.', 3); return; }
    const x = p.x + Math.sin(yaw) * 0.9, z = p.z + Math.cos(yaw) * 0.9;
    if (world.walkBlocked(x, z, ground(x, z), 0.1) || world.surfaceAt(x, z) === 'water') { toast('No room for a can there.', 2); return; }
    const empty = state.empties > 0;
    if (empty) state.empties--;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 10), flat(empty ? 0xc8ccd2 : 0xb04a32));
    put(new THREE.CylinderGeometry(0.046, 0.046, 0.045, 10), empty ? [0x1d4ed8, 0xb91c1c, 0x15803d][loose.length % 3] : 0xd8cfa8, 0, 0, 0, c);   // its label
    c.position.set(x, ground(x, z) + 0.065, z);
    c.castShadow = true;
    c.userData = { down: false, empty, rot: new THREE.Euler() };
    loose.push(c); looseG.add(forFriends(c));
    c.visible = false;
    reachDown(() => { c.visible = true; sound.clank?.(); });
    toast(`${empty ? 'One of your empties' : 'An old tin can'} set down.${loose.length === 1 ? ` R2 or a click with a slingshot or gun in hand shoots.` : ''}`, 2.5);
  }
  function packCans() {
    const back = loose.filter(c => c.userData.empty).length;
    for (const c of loose) { c.geometry.dispose(); looseG.remove(c); }
    loose.length = 0;
    if (back) state.empties = (state.empties || 0) + back;
  }

  // Weed growing wild (world.WEEDS): ride or walk up to a plant to pick it, once each restock.
  const weedMesh = world.WEEDS.map(([x, z]) => {
    const g = new THREE.Group(), y = ground(x, z), leaf = 0x3f7d2a;
    put(new THREE.CylinderGeometry(0.012, 0.018, 1.1, 5), 0x557a2e, 0, 0.55, 0, g);
    [[0.35, 0.32], [0.6, 0.26], [0.85, 0.18], [1.05, 0.1]].forEach(([h, r], i) => {
      const fan = put(new THREE.ConeGeometry(r, 0.16, 7), i === 3 ? 0x6b8f3a : leaf, 0, h, 0, g);
      fan.rotation.y = i * 0.45;
      fan.scale.y = 0.6;
    });
    g.position.set(x, y, z);
    scene.add(g);
    return g;
  });
  const picked = () => (state.weedPicked ??= {});
  let weedT = 0;
  function nearWeed(x, z, dt) {
    if ((weedT -= dt) > 0) return;
    weedT = 0.25;
    const now = Math.floor((state.odo || 0) / 4000);
    world.WEEDS.forEach(([wx, wz], i) => {
      const gone = picked()[i] === now;
      weedMesh[i].visible = !gone;
      if (gone || Math.abs(wx - x) > 1.8 || Math.abs(wz - z) > 1.8 || Math.hypot(wx - x, wz - z) > 1.8) return;
      picked()[i] = now;
      const t = addWeed(state, GROW_G, i * 7 + now * 3);   // each plant a strain of its own, a new one each restock
      weedMesh[i].visible = false;
      sound.pickup?.();
      toast(`A weed plant growing wild: picked ${grams(GROW_G)} of ${t.name}. ${Object.keys(PAPERS).some(z => papersOf(state, z) > 0) || pantry(state).pipe ? 'Roll it or pack a bowl from the bag.' : 'Papers or a pipe at the corner store.'}`, 5);
      save();
    });
  }

  // The glowcaps (glowcap.js): one clump, picked the same way.
  function nearCap(x, z, dt) {
    const say = glowcap?.pick(x, z, dt);
    if (say) { sound.pickup?.(); toast(say, 6); save(); }
  }

  // The mysterious ruler (world.RULER): a boxwood folding rule stood upright at the very middle of the map. It is the same ruler
  // on every map: found once, it turns up at the middle of the next one too, and the pencil on its back has more to say each time.
  // state.ruler lists the maps it was found on (rider save). No map shows it.
  const RULER = world.RULER, MAP_COUNT = OPEN.length, rulerAt = () => (state.ruler ??= []);
  const rulerMesh = RULER && (() => {
    const c = document.createElement('canvas'); c.width = 32; c.height = 512;
    const g = c.getContext('2d'); g.fillStyle = '#d9b877'; g.fillRect(0, 0, 32, 512); g.fillStyle = '#2a2116';
    for (let i = 0; i <= 104; i++) g.fillRect(0, 4 + i * 4.8, i % 8 === 0 ? 14 : i % 4 === 0 ? 9 : 5, 1);   // eighths of an inch
    g.font = 'bold 13px Georgia, serif';
    for (let n = 1; n <= 13; n++) g.fillText(n, 16, 4 + n * 38.4 + 5);                                      // thirteen to the foot
    const wood = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }), grp = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.33, 0.006), wood), top = leg.clone();
    leg.position.y = 0.12; top.position.set(0.012, 0.445, 0); top.rotation.z = -0.14;             // a hinge in the middle, bent a little
    const brass = put(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), 0xc9a43a, 0, 0.285, 0, grp); brass.rotation.x = Math.PI / 2;
    leg.castShadow = top.castShadow = true;
    grp.add(leg, top);
    grp.position.set(RULER.x, ground(RULER.x, RULER.z) - 0.04, RULER.z);
    grp.rotation.set(0.05, 0.6, 0.04);
    grp.visible = !rulerAt().includes(MAP_ID);
    scene.add(grp);
    return grp;
  })();
  const PENCIL = [
    'A boxwood folding rule, brass at the hinge, stood upright in the ground at the very middle of the map. Thirteen inches to the foot. Pencilled on the back: "the middle, give or take." It goes in the bag.',
    'The ruler again, at the middle again. Same nick by the 7, same pencil. You check the bag: yours is still in there. You put this one in with it. There is still only one.',
    'It was here before you. The pencil on the back has changed: "you again, give or take."',
    'The thirteenth inch is a little longer than it was. The pencil: "nearly."',
  ];
  function nearRuler(x, z) {
    if (!rulerMesh || !rulerMesh.visible || Math.abs(RULER.x - x) > 1.6 || Math.abs(RULER.z - z) > 1.6 || Math.hypot(RULER.x - x, RULER.z - z) > 1.6) return;
    rulerAt().push(MAP_ID);
    rulerMesh.visible = false;
    const n = OPEN.filter(id => rulerAt().includes(id)).length, last = n >= MAP_COUNT, pay = last ? 13 : 1;
    state.caps += pay;
    sound.pickup?.();
    found('A mysterious ruler', (last ? 'The middle of every map, measured. The pencil on the back: "that\'s all of them. thank you." Something drops out of the hinge'
      : PENCIL[Math.min(n, PENCIL.length) - 1]) + ` · +${pay} cap${pay > 1 ? 's' : ''}`);
    save();
  }

  // Sights (world.SIGHTS): a map's landmarks, each one mesh, found once by coming within its reach on the bike or on foot
  // (state.sights, this map's save, by name). A cap each, 15 more for the last.
  const SIGHTS = world.SIGHTS, SIGHT_SET = 15;
  const MILLS = [];
  for (const m of buildSights([...SIGHTS, ...VIEWS, ...DRAWS.flatMap(D => D.benches), ...world.TOWERS.filter(t => t.k === 'walltower').map(t => t.sight)], under, world.TOWERS)) {
    scene.add(m);
    if (m.userData.sails) MILLS.push({ sight: m.userData.sight, sails: m.userData.sails, x: m.position.x, z: m.position.z, open: Math.max(1, exposure(world, m.position.x, m.position.z)), rate: 0 });
  }
  // Windmills turn with the wind over the trees where they stand, gusts and all: still under 0.3 m/s, a turn in 10 s in a light breeze of 2,
  // never faster than one in 4 s. Big sails are slow to pick up and to run down.
  function turnMills(dt) {
    for (const m of MILLS) {
      const [wx, wz] = state.wind ? windAt(state.wind, m.x, m.z, m.open) : [0, 0];
      m.rate += ((m.sight && !millWorks(m.sight) ? 0 : Math.min(1.6, Math.max(0, Math.hypot(wx, wz) - 0.3) * 0.37)) - m.rate) * Math.min(1, dt / 4);
      m.sails.rotation.z -= m.rate * dt;
    }
  }
  function nearSight(x, z) {
    if (!SIGHTS.length) return;
    const seen = (state.sights ??= []);
    if (seen.length >= SIGHTS.length) return;
    const s = SIGHTS.find(s => Math.abs(s.x - x) < s.r && Math.abs(s.z - z) < s.r && Math.hypot(s.x - x, s.z - z) < s.r && !seen.includes(s.n));
    if (!s) return;
    seen.push(s.n);
    const all = seen.length >= SIGHTS.length, pay = 1 + (all ? SIGHT_SET : 0);
    state.caps += pay;
    sound.pickup?.();
    const dare = dares.at(s.n);
    found(s.n, `${s.say}${dare ? ` ${dare}.` : ''} · Sight ${seen.length} of ${SIGHTS.length}${all ? ': every one of them' : ''} · +${pay} cap${pay > 1 ? 's' : ''}`);
    save();
  }

  // The corner store (world.STORE): a sign over the door, an ice chest and a newspaper box. Enter at the door, or ✕ on foot,
  // opens the counter (snacks.js STORE).
  const SHOP = world.STORE;
  if (SHOP && !SHOP.box?.own) {
    const [fx, fz] = SHOP.face, [dx, dz] = SHOP.door, yaw = Math.atan2(fx, fz), y = ground(dx, dz);
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = '#1e3a2f'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#f5f0e6'; g.font = 'bold 44px Georgia, serif';
    g.textAlign = 'center'; g.fillText(SHOP.name, 256, 50); g.font = '600 20px system-ui, sans-serif'; g.fillStyle = '#facc15'; g.fillText('BEER · CIGARETTES · SNACKS · COFFEE', 256, 82);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    sign.position.set(dx + fx * 0.06, y + 2.75, dz + fz * 0.06); sign.rotation.y = yaw; scene.add(sign);
    put(new THREE.BoxGeometry(1.2, 2.1, 0.06), 0x3b2a1a, dx + fx * 0.03, y + 1.05, dz + fz * 0.03).rotation.y = yaw;   // the door
    const side = [fz, -fx];
    put(new THREE.BoxGeometry(1.1, 0.9, 0.6), 0xe8eef2, dx + fx * 0.4 + side[0] * 1.5, y + 0.45, dz + fz * 0.4 + side[1] * 1.5).rotation.y = yaw;   // the ice chest
    put(new THREE.BoxGeometry(0.45, 1, 0.4), 0x1d4ed8, dx + fx * 0.35 - side[0] * 1.3, y + 0.5, dz + fz * 0.35 - side[1] * 1.3).rotation.y = yaw;   // a newspaper box
  }
  const atStore = (x, z, r = 3.5) => SHOP && Math.hypot(SHOP.x - x, SHOP.z - z) < r;
  // The counter opens on its aisles (snacks.js AISLES); each aisle is a list of its own, and backing out of one is the aisles again.
  // The store's tackle (the Fishing aisle): bait, lures and flies, as the workshops sell them, into the tackle box.
  const TACKLE = ['Bait', 'Lures', 'Flies'].flatMap(g => Object.entries(LURES).filter(([, l]) => (l.bait ? 'Bait' : l.on === 'fly' ? 'Flies' : 'Lures') === g).map(([id, l]) => ({
    key: `lure.${id}`, group: g, name: `${l.name}${l.pack > 1 ? ` ×${l.pack}` : ''}`, note: `${l.bait ? '' : l.on === 'fly' ? 'For a fly rod: ' : 'For a spinning rod: '}${l.note}`, price: l.price,
    give: s => { const fs = s.fishing ??= freshFishing(); fs.lures[id] = (fs.lures[id] ?? 0) + l.pack; } })));
  // Two kendamas on a hook by the till; the rest are at Big Cup (kendamas.js).
  const HOOK = Object.entries(KENS).filter(([, k]) => k.where.includes('store')).map(([id, k]) => ({ key: `ken.${id}`, group: 'Kendamas', name: k.name, note: `${k.note} · plays like yours`, price: k.price, once: s => myKens(s).includes(id), give: s => getKen(s, id) }));
  // Discs and slingshots that somebody, you or a rider, has brought over from the shops that make a living of them (freight.js): a shelf each, while there are any.
  const broughtHere = () => hobbyShelf(state).map(([kind, id]) => kind === 'disc' ? { key: `in.disc.${id}`, group: 'Discs', name: DISCS[id].name, note: `${DISCS[id].flight ?? ''} · came in by bike`, price: DISCS[id].price, give: s => { s.gear.discs.push(id); } }
    : { key: `in.sling.${id}`, group: 'Slingshots', name: SLINGS[id].name, note: `${slingNote(SLINGS[id])} · came in by bike`, price: SLINGS[id].price, give: s => { s.gear.slings.push(id); } });
  // A brand of smokes says which island it comes from (snacks.js home); this island's own is first on the shelf.
  const from = o => !o.home ? o : { ...o, note: `${o.home === MAP_ID ? `From right here on ${MAPS[MAP_ID].name}` : `From ${MAPS[o.home].name}`} · ${o.note}` };
  const stock = a => [...COUNTER, ...TACKLE, ...HOOK, ...broughtHere()].filter(o => a.groups.includes(o.group) && !o.once?.(state)).sort((p, q) => (q.home === MAP_ID) - (p.home === MAP_ID)).map(from);
  // In at the door and you are looking at a shelf; L1 and R1 walk to the next one (it was a list of the aisles first, then the aisle, and back out again for another).
  let storeAt = 0;
  function openStore(k = storeAt, sel = 0, again = false) {
    if (!again) sound.door?.();
    const aisles = AISLES.map(a => ({ a, items: stock(a) })).filter(x => x.items.length); k = storeAt = Math.max(0, Math.min(k, aisles.length - 1));
    const { a, items } = aisles[k], mixed = a.groups.length > 1;
    openMenu(SHOP.name, items.map((o, i) => ({ label: o.name, note: `${mixed ? `${o.group}. ` : ''}${o.note}`, price: o.price, go: () => {
      if (state.caps < o.price) toast(`${o.price} caps: you have ${state.caps}.`, 2.5);
      else { state.caps -= o.price; o.give(state); sound.pickup?.(); toast(`Bought: ${o.name}.`, 2); save(); }
      openStore(k, i, true);
    } })), { shop: { tabs: aisles.map(x => x.a.name), at: k, turn: to => openStore(to, 0, true) }, sel: Math.min(sel, items.length - 1), back: 'Leave' });
  }

  // A counter on Main Street (mainstreet.js): one list, bought from until you back out of it.
  function openStreetShop(d, sel = 0, again = false) {
    if (!isOpen(d)) { toast(`${d.sign}: shut. ${d.shop.machine === 'brewery' ? 'The tanks have stopped, and so has the beer.' : 'The pump has stopped, and the plants are thirsty.'}`, 4); return; }
    if (!again && !sel) sound.door?.();
    const who = d.shop.who;
    // items: what is on this list; up: back to the list it came from (an item with `more` opens another).
    const list = (title, items, at, up) => openMenu(title, items.map((o, i) => ({ label: o.name, note: o.note, price: o.price, more: !!o.more, go: () => {
      if (o.more) return list(o.title, o.more(), 0, () => openStreetShop(d, i, true));
      if (o.wait) toast(o.wait, 3);
      else if (state.caps < o.price) toast(`${o.price} caps: you have ${state.caps}.`, 2.5);
      else {
        state.caps -= o.price;
        if (o.key) state.bought.push(o.key);
        if (o.part) take(...o.part, 1, true, `bought it at ${d.sign}`, o.size); else o.give(state);
        if (o.chart) chart?.();
        sound.pickup?.(); toast(o.part ? `Bought: ${o.title ? `${o.title}, ` : ''}${o.name}. In My parts.` : o.done ? o.done : o.note === 'Hop up, two minutes' ? 'Very nice.' : `Bought: ${o.name}.`, 2); save();
        if (d.shop.pours) matchbook(d.sign, 2200);
      }
      openStreetShop(d, up ? 0 : i, true);
    } })), { sel: Math.max(0, Math.min(at, items.length - 1)), back: up ? 'Back' : 'Leave', up, talk: afoot ? who : null, shop: { say: d.shop.say } });   // on the bike there is no walker for the view to come round from
    // A place that makes you a coffee in a mug sells the mug too, in its own color (roasts.js).
    const items = d.shop.stock(state), mug = `cafe.${d.sign}`, inMug = o => Object.values(COFFEES).some(k => k.cup === 'mug' && k.name === o.name);
    if (items.some(inMug) && !mugsOf(state).includes(mug)) items.push({ name: mugLook(mug).name, note: 'For the coffee you make yourself. Every cafe has a color of its own', price: CAFE_PRICE, give: s => { pantry(s); giveMug(s, mug); } });
    list(d.sign, items, sel);
    if (d.shop.hello && !again) { speech?.say(who.name, d.shop.hello(state)); save(); }
  }

  // The trunk within reach of (x, z), for a hammock strap: its side within a metre.
  function treeInReach(x, z, reach = 1.1) {
    let best = null, bd = reach;
    for (const t of world.TREES) {
      if (Math.abs(t[0] - x) > 3 || Math.abs(t[1] - z) > 3) continue;
      const d = Math.hypot(t[0] - x, t[1] - z) - world.treeRadius(t[2]);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }
  function tieStrap(t) {
    const h = mode.hang;
    if (!h.a) {
      h.a = t; sound.click?.();
      firstStrap.position.set(t[0], ground(t[0], t[1]) + TIE, t[1]); firstStrap.scale.setScalar(world.treeRadius(t[2]) + 0.015); firstStrap.visible = true;
      toast(`First strap tied. Now a tree ${HANG_FT} away.`, 3);
      return;
    }
    const why = hangable(h.a, t);
    if (why) { toast(why, 4); return; }
    mode.hang = null;
    startHammock(h.a, t);
  }
  // The bike brought to where you stand, facing the way you face, and you on it: unless you stand in the water or in a trunk.
  const callBike = () => { if (bikeHere()) (state.knows ??= {}).call = 1; };   // asked for with its own button: learnt (moves.js)
  function bikeHere() {
    if (!mode && afoot) toFoot(me.position.x, me.position.z, me.rotation.y);   // picked from a card opened on foot: standing again first, or getting on wouldn't take
    const p = me.position, door = doorOut(p), yaw = door?.heading ?? me.rotation.y, v = door ? 0 : Math.min(5, walker.speed);      // in a light room: outside, pointing away from it
    if (upAt === null && deep(p.x, p.z)) { toast('Swim ashore first.', 1.5); return false; }
    // Where you stand, or a step to one side when a trunk is too close for the bars.
    const tower = world.towerAt(p.x, p.z), foot = tower && p.y > world.height(p.x, p.z) + 0.5 && tower.foot;   // up a lookout tower: at the bottom of its stairs
    let at = null;
    for (const [r, a] of [[0, 0], ...[0.7, 1.3].flatMap(r => [0, 1, -1, 2, -2, 3, -3, 4].map(k => [r, yaw + k * Math.PI / 4]))]) {
      const x = (door ? door.x : foot ? foot[0] : p.x) + Math.sin(a) * r, z = (door ? door.z : foot ? foot[1] : p.z) + Math.cos(a) * r;
      if (!world.bikeBlocked(x, z, 0, world.height(x, z)) && world.surfaceAt(x, z) !== 'water') { at = [x, z]; break; }
    }
    if (!at) { toast('No room for the bike here: step out into the open.', 3); return false; }
    if (mode) mode.hang = null;
    firstStrap.visible = false;
    parkPose(null);                                 // off the tree or the stand, as it was left
    rolls = null;
    Object.assign(bike, { x: at[0], z: at[1], y: world.height(...at), heading: yaw, vx: 0, vz: 0, vy: 0, lean: 0 });
    getOn();
    bike.vx = Math.sin(yaw) * v; bike.vz = Math.cos(yaw) * v;   // called at a run, it comes under you rolling
    sound.whoosh?.();
    return true;
  }
  // Getting on the bike you walked up to: a hop into the saddle, and away; run at it and it rolls off with you.
  function mountUp() {
    const p = me.position, v = Math.max(0, walker.vx * Math.sin(bike.heading) + walker.vz * Math.cos(bike.heading)), was = { x: bike.x, z: bike.z, lean: bike.lean };
    vault = rolls = null;
    if (bike.onStand) sound.kickstand?.(true); else sound.parked?.('up');
    if (clippedIn()) sound.clip?.();
    parkPose(null);                                 // stood up off its side, the tree or the stand as you swing over
    const to = { x: bike.x, z: bike.z, lean: 0 }, side = (p.x - bike.x) * Math.cos(bike.heading) - (p.z - bike.z) * Math.sin(bike.heading) < 0 ? -1 : 1;
    Object.assign(bike, was);
    mode.mount = { t: 0, T: v > 2 ? 0.3 : 0.4, from: p.clone(), yaw: me.rotation.y, v, was, to, side };
    meDo.dance = false;
  }
  function mountFrame(dt) {
    const m = mode.mount, p = me.position, u = Math.min(1, (m.t += dt) / m.T), e = u * u * (3 - 2 * u), stood = Math.min(1, u / 0.6);
    for (const q of ['x', 'z', 'lean']) bike[q] = m.was[q] + (m.to[q] - m.was[q]) * stood * (2 - stood);
    bike.y = world.height(bike.x, bike.z);
    drawBike(dt);
    m.gap = Math.hypot(m.to.x - m.from.x, m.to.z - m.from.z) * (1 - e);
    p.set(m.from.x + (m.to.x - m.from.x) * e, m.from.y + (bike.y - m.from.y) * e + 0.06 * Math.sin(Math.PI * u), m.from.z + (m.to.z - m.from.z) * e);
    const turn = Math.atan2(Math.sin(bike.heading - m.yaw), Math.cos(bike.heading - m.yaw));
    me.rotation.y = m.yaw + turn * Math.min(1, e * 1.6);
    Object.assign(meDo, { air: 0, thud: 0, moving: 0, bank: 0 });
    footUI(false); held.visible = false;
    shoulderView(dt);
    if (u < 1) return;
    mode.mount = null;
    getOn();
    if (m.v > 1) { const v = Math.min(5, m.v); bike.vx = Math.sin(bike.heading) * v; bike.vz = Math.cos(bike.heading) * v; }
  }

  // ---- On foot, as a first-person game would have it (Finn, 2026-12-21: "for first person, it's kind of like Minecraft ... do like
  // another full comb over the first person interface"): a row of what you can hold along the bottom (the hotbar: d-pad left and
  // right, the mouse wheel, its number on the keys, or a tap picks; R2, F or a click uses it), a dot in the middle of the view in first person, and under
  // it what ✕ and the use button would do here, so the thing in front of you says what it is. ----
  const hotEl = document.createElement('div'), chipEl = document.createElement('div'), dotEl = document.createElement('div'), swapEl = document.createElement('div');
  Object.assign(hotEl.style, { position: 'fixed', left: '50%', bottom: '18px', transform: 'translateX(-50%)', display: 'none', gap: '4px', padding: '4px',
    borderRadius: '10px', background: '#1d1d20', border: '2px solid #3a3a40', zIndex: 20, font: '600 11px var(--print)', color: '#fff', transition: 'opacity .35s' });
  Object.assign(chipEl.style, { position: 'fixed', left: '50%', top: 'calc(50% + 34px)', transform: 'translateX(-50%)', display: 'none', padding: '5px 12px', borderRadius: '8px',
    background: 'none', textShadow: 'var(--shade)', color: '#fff', font: '700 17px var(--print)', whiteSpace: 'nowrap', textAlign: 'center', zIndex: 20, pointerEvents: 'none' });
  Object.assign(dotEl.style, { position: 'fixed', left: '50%', top: '50%', width: '6px', height: '6px', margin: '-3px 0 0 -3px', borderRadius: '50%', display: 'none',
    background: '#fff', boxShadow: '0 0 0 1.5px rgba(0,0,0,.55)', zIndex: 20, pointerEvents: 'none' });
  Object.assign(swapEl.style, { position: 'fixed', left: '50%', top: '66%', transform: 'translate(-50%,-50%)', display: 'none', alignItems: 'center', gap: '10px', padding: '6px 14px', borderRadius: '10px',
    background: 'none', textShadow: 'var(--shade)', color: '#fff', font: '700 17px var(--print)', whiteSpace: 'nowrap', zIndex: 20, pointerEvents: 'none' });
  hotEl.className = chipEl.className = dotEl.className = swapEl.className = help.className = 'foot-ui'; panel.classList.add('shoothelp');   // index.html hides them under a screen
  if (BARE) hotEl.className += ' bare';
  hotEl.id = 'holdbar'; dotEl.id = 'footdot'; chipEl.id = 'offchip';
  swapEl.id = 'swapsay';
  document.body.append(hotEl, chipEl, dotEl, swapEl);
  let hotHtml = '', hotWheel = 0, hotTap = null, chipText = '';
  addEventListener('wheel', e => { if (hotUp() || mode?.kind === 'disc') hotWheel += Math.sign(e.deltaY); }, { passive: true });
  hotEl.addEventListener('pointerup', e => { const t = e.target.closest?.('[data-h]'); if (t) hotTap = t.dataset.h; });
  // What can be held, in order: empty hands, then each kind of thing you own (the disc and slingshot or gun last picked).
  // Story mode starts you with nothing (Finn, 2026-12-26: "you shouldn't start with a lot of inventory"): a thing is there once you have got one there, over what every new save holds (yours.js).
  const got = { disc: () => myDiscs().length > 0, sling: () => owned().length > 0, rod: () => given(state, 'rods').length > 0 };
  const CAN_ITEM = { id: 'can', icon: '🥫', name: 'Cans' };
  function bareHands(out) {
    if (got.disc()) out.push({ id: 'disc', icon: '🥏', name: disc().name, set: () => { gear.hand = 'disc'; } });
    if (got.sling()) out.push({ id: 'sling', icon: slingIcon(sling()), name: sling().name, set: () => { gear.hand = 'sling'; } });
    if (got.rod()) out.push({ id: 'rod', icon: '🎣', name: 'Fishing rod' });
    if (hasKendama(state)) out.push({ id: 'kendama', icon: '🪀', name: 'Kendama' });
    if (takeCamera && given(state, 'cams').length) out.push({ id: 'camera', icon: '📷', name: 'Camera' });
    if (takeCamera && given(state, 'glass').length) out.push({ id: 'glass', icon: '🔭', name: 'Binoculars', short: 'Glasses' });
    for (const w of HANDS) if (have(w)) out.push({ id: w, icon: ICON[w], name: HAND[w]() });
    if (got.sling()) out.push(CAN_ITEM);
    return out;
  }
  function hotbar() {
    const out = [{ id: '', icon: '✋', name: 'Hands free' }];
    if (BARE) return bareHands(out);
    if (hasWing(state)) out.push({ id: 'para', icon: '🪂', name: 'Paraglider', short: 'Glider' });
    if (gear.discs.length) out.push({ id: 'disc', icon: warpOn() ? '🌀' : '🥏', name: warpOn() ? `Teleport: ${disc().name}` : disc().name, short: warpOn() ? 'Teleport' : short(disc()), set: () => { gear.hand = 'disc'; } });
    if (owned().length) out.push({ id: 'sling', icon: shotWarp() ? '🌀' : slingIcon(sling()), name: shotWarp() ? `Teleport: ${sling().name}` : sling().name, short: shotWarp() ? 'Teleport' : undefined, set: () => { gear.hand = 'sling'; } });
    if (myRifle()) out.push({ id: 'rifle', icon: shotWarp() ? '🌀' : '🎯', name: shotWarp() ? `Teleport: ${myRifle().name}` : myRifle().name, short: shotWarp() ? 'Teleport' : undefined });
    if (myShotgun()) out.push({ id: 'shotgun', icon: '🟠', name: myShotgun().name });
    out.push({ id: 'kendama', icon: '🪀', name: 'Kendama' });
    if (state.tools?.axe) out.push({ id: 'axe', icon: '🪓', name: 'Axe' });
    if (takeCamera) out.push({ id: 'camera', icon: '📷', name: 'Camera' }, { id: 'glass', icon: '🔭', name: 'Binoculars', short: 'Glasses' });
    if (state.fishing?.rods?.length) out.push({ id: 'rod', icon: '🎣', name: 'Fishing rod' });
    out.push({ id: 'phone', icon: '📱', name: 'Phone' });
    for (const w of HANDS) if (have(w)) out.push({ id: w, icon: ICON[w], name: HAND[w]() });   // last, so nothing before them changed its number
    if (owned().length || myRifle() || myShotgun()) out.push(CAN_ITEM);
    return out;
  }
  function hotPick(id) {
    if (id !== (gear.hand ?? '')) handBefore = gear.hand ?? '';
    if (!id) delete gear.hand; else gear.hand = id;
    sound.click?.();
    save();
  }
  // The number keys pick from it (Finn, 2026-12-23: "have off-bike hotbar mapped to 1-9 on the number keys or something like that for
  // no controller users"): 1 to 9, then 0 and - for the last two when you own everything. Sent by main.js, only with no screen open.
  const HOT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
  const hotUp = () => mode?.kind === 'foot' && !cellUI.up && !(mode.bag || mode.seat || mode.para || mode.swing || mode.play || mode.mount);   // walking about: the numbers are the hotbar's
  function hotKey(code) {
    if (!hotUp()) return;
    if (mode.pitch) { pitchTap = HOT_KEYS.indexOf(code.replace(/^(Digit|Numpad)(?=\d$)/, '')); return; }
    const h = hotbar()[HOT_KEYS.indexOf(code === 'Minus' ? '-' : code === 'Equal' ? '=' : code.replace(/^(Digit|Numpad)(?=\d$)/, ''))];
    if (h) { if (h.id && h.id === gear.hand) nextOf(); else { hotPick(h.id); learned(); } }   // its number again: the next disc or slingshot you own
  }
  // Story mode has no row of them (Finn, 2026-12-27: "I don't think we need this menu anymore. If we have R1 for the select thing, and just like maybe build in some lesson in the game where you have to learn that").
  // Where the row was is one line saying how, from the first time you walk about with something you could hold till you have picked something that way once.
  const unlearned = () => BARE && !state.wheelKnown && hotbar().length > 1;
  const lessonSays = aim => `Hold ${caps(aim.pad ? 'R1' : 'X')} to change what’s in your hands`;
  function learned() { if (!BARE || state.wheelKnown) return; state.wheelKnown = true; sound.pickup?.(); save(); }
  let handT = 0, handWas = null;                    // s the row and what the buttons do stay up after what is in your hand changes; HAND_SAID is a guess
  const HAND_SAID = 4;
  function hotFrame(aim, dt) {
    if (handWas !== (gear.hand ?? '')) { if (handWas !== null) handBefore = handWas; handWas = gear.hand ?? ''; handT = HAND_SAID; } else handT -= dt;
    hotEl.style.opacity = BARE ? unlearned() ? 1 : 0 : handT > 0 && !aim.pad ? 1 : 0;   // the row is for its number keys: with a controller the wheel is the menu
    const list = hotbar(), at = Math.max(0, list.findIndex(h => h.id === (gear.hand ?? '')));
    const step = (aim.pad && aim.dpx && aim.dpx !== mode.wasDpx ? aim.dpx : 0) + hotWheel;
    mode.wasDpx = aim.dpx; hotWheel = 0;
    if (step) { hotPick(list[(at + Math.sign(step) + list.length) % list.length].id); if (BARE || aim.pad) swapSay(); }
    if (hotTap != null) { hotPick(hotTap); hotTap = null; }
    const now = list.findIndex(h => h.id === (gear.hand ?? ''));
    const html = BARE ? unlearned() ? `<div style="padding:6px 12px;font-size:17px">${lessonSays(aim)}</div>` : '' : list.map((h, i) => `<div data-h="${h.id}" style="position:relative;width:50px;height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;`
      + `box-shadow:inset 0 -3px 0 ${i === now ? '#e8543a' : 'transparent'};opacity:${i === now ? 1 : .8}"><div style="font-size:${i === now ? 30 : 24}px;line-height:1;filter:drop-shadow(0 1px 3px rgba(24,15,9,.8))">${h.icon}</div>`
      + ''
      + `${aim.pad || !HOT_KEYS[i] ? '' : `<div style="position:absolute;left:4px;top:2px;font-size:10px;line-height:1">${HOT_KEYS[i]}</div>`}</div>`).join('')
      + (now >= 0 ? `<div style="align-self:center;padding:0 10px;font-size:17px;white-space:nowrap">${list[now].name}${aim.pad ? ` <span style="margin-left:8px">${caps('R1')}</span>` : ''}</div>` : '');
    if (html !== hotHtml) { hotEl.innerHTML = hotHtml = html; }
  }
  // Shows the on-foot HUD (hotbar, chip, dot) or hides it, as cheaply as can be: only on a change.
  let footUIOn = null;
  function footUI(on, aim, keep = false) {
    const touchOnly = fingers() && !aim?.pad;
    const show = on && !touchOnly && (!BARE || unlearned());
    if (show !== footUIOn) { footUIOn = show; hotEl.style.display = show ? 'flex' : 'none'; if (!show) { chipEl.style.display = dotEl.style.display = 'none'; chipText = ''; } }
    if (swapT && (!on || swapT < 0)) { swapT = 0; swapEl.style.display = 'none'; }
    if (!on && !keep && chipText) chip('', false);          // on touch the chip shows with no hotbar, so it is put away by itself
  }
  function chip(text, dot, mid = dot) {              // mid: under the middle of the view, not down over the hotbar
    if (text !== chipText) { chipText = text; chipEl.innerHTML = text; chipEl.style.display = text ? 'block' : 'none'; }
    const d = dot ? 'block' : 'none', at = mid ? 'calc(50% + 34px)' : 'auto', low = mid ? 'auto' : tallPhone() ? (fingers() ? '212px' : '114px') : help.style.display === 'none' ? BARE && !footUIOn ? '28px' : '92px' : `${Math.round(innerHeight - help.getBoundingClientRect().top) + 6}px`;   // over the help, however many lines it runs to
    if (dotEl.style.display !== d) dotEl.style.display = d;
    // In first person right under the dot; in third you stand there, so down over the hotbar.
    if (chipEl.style.top !== at) chipEl.style.top = at;
    if (chipEl.style.bottom !== low) chipEl.style.bottom = low;
  }

  // One frame of hanging out on foot (sesh.js): they chat, have theirs, hand things round, take their hits of what you passed. At a
  // hangout (Finn, 2026-12-21: "maybe they just like offer you stuff when you're there"), someone holds something out soon after you
  // come and every half minute or so after, and they talk among themselves. Returns { mateBy: the hang with whoever you'd talk to,
  // pressing ✕ (a rider, `r`; `sure`: looking right at them), offered: what's held out, at: the hangout you're at }.
  function seshTick(dt, aim) {
    const p = me.position, take = actKey(aim), at = crowd?.(p.x, p.z) ?? null, folk = at?.folk ?? [];
    let mateBy = null, offered = null;
    const v = versus?.kind === 'hang' && versus.foot ? versus : null;
    if (v) {
      const r = v.r, rw = r?.at?.walk ?? v.at;
      v.t += dt;
      if (!v.hub && v.t > v.next && v.chat.length) { toast(`${v.name}: “${v.chat.shift()}”`, 6); v.next = v.t + 12; }
      if (v.hub && r?.at) r.at.left = Math.max(r.at.left, 90);      // they don't wander off on you
      if (v.pass && ((r.sesh?.takes ?? 0) >= 2 || v.t > v.pass.until)) passBack(v);
      if (r && !r.sesh && !v.pass && v.t - (v.emptyAt ??= v.t) > 25) { r.sesh = having(prof(r), goingNow()); v.emptyAt = null; }   // another one
      if (r?.sesh) v.emptyAt = null;
      if (r && !v.hub && !v.pending && !v.pass && (v.offerT -= dt) <= 0) {
        v.offerT = 35 + Math.random() * 30;
        const o = handRound(state, r, RS(), r.i, { going: { beer: going('beer'), smoke: going('smoke') } });
        if (o) { v.pending = { ...o, until: v.t + 9 }; toast(`${o.label}: “${o.say}” · ${take} takes it`, 7); }
      }
      if (v.pending && v.t > v.pending.until) v.pending = null;
      offered = v.pending && { r, o: v.pending, v };
      if (!v.hub && r && Math.hypot(p.x - rw[0], p.z - rw[1]) < 3.2) mateBy = { r, sure: true };
      if (Math.hypot(p.x - v.at[0], p.z - v.at[1]) > 12 || (!v.hub && !v.chat.length && v.t > Math.max(v.next, v.lastDo) + 45)) forfeit();   // walked off, or talked out and nothing doing
    }
    if (!at) { round.at = round.o = null; return { mateBy, offered, at }; }
    if (versus && !versus.hub) return { mateBy, offered, at };
    const now = performance.now();
    if (round.at?.name !== at.name) {                // just come: someone has something for you in a few seconds (not each time you step out and in)
      round.t = now - (round.seen.get(at.name) ?? -1e9) < 90e3 ? 20 : 3 + Math.random() * 2;
      round.chat = round.t + 8; round.o = null;
    }
    round.at = at; round.seen.set(at.name, now);
    if (!round.o && (round.t -= dt) <= 0) {
      round.t = 25 + Math.random() * 20;
      for (const r of [...folk].sort(() => Math.random() - 0.5)) {
        if (versus?.pass && versus.r === r) continue;      // busy with what you passed them
        const o = handRound(state, r, RS(), r.i ?? 0, { going: { beer: going('beer'), smoke: going('smoke') }, hub: true });
        if (o) { round.o = { r, o, until: now + 10000 }; round.chat = Math.max(round.chat, 11); toast(`${o.label}: “${o.say}”`, 7); break; }
      }
    } else if (!round.o && (round.chat -= dt) <= 0 && folk.length) {
      round.chat = 14 + Math.random() * 10;
      const r = folk[Math.floor(Math.random() * folk.length)];
      toast(`${r.name}: “${chatFor(r)[0]}”`, 5);
    }
    if (round.o && now > round.o.until) round.o = null;
    if (round.o) offered = { r: round.o.r, o: round.o.o };
    // Who you're looking at, near enough to talk to.
    const looking = folk.map(r => { const dx = r.at.walk[0] - p.x, dz = r.at.walk[1] - p.z, off = Math.atan2(dx, dz) - footCam; return { r, d: Math.hypot(dx, dz), a: Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) }; })
      .filter(o => o.d < 4.8 && o.a < 1.2).sort((a, b) => a.a + a.d * 0.12 - b.a - b.d * 0.12)[0];
    if (looking) mateBy = { r: looking.r, sure: looking.a < 0.5 };
    round.look = mateBy?.r ?? null;
    return { mateBy, offered, at };
  }
  // ---- Swimming, and the rope swings (swim.js, swimMesh.js; Finn, 2026-12-21: swimming holes with a rope swing). Walk out of
  // your depth and you swim; at a hole △ or E takes the rope, ✕ or Space lets go, and the stick turns you over in the air. ----
  const waterTemp = (x, z) => tempOf(pieceAt(x, z)?.body.kind ?? 'lake', state.year);
  if (BEACH.spot) BEACH.spot.hub.warm = () => waterTemp(...BEACH.spot.at(0, 8)) >= 12;            // nobody lies about on the bank once the water is cold
  let swimT = 0, strokeWas = 0;
  function swimming(dt, walked) {
    const p = me.position, on = upAt === null && !walker.air && !vault && deep(p.x, p.z), o = meDo;      // (a boat's deck is over deep water, and so are you until you land in it)
    if (on && walker.land > 2.5 && !vault) fallIn(p, Math.min(1, walker.land / 11));
    if (!on && !mode.sink) { o.swim = 0; o.tip = 0; swimT = 0; return; }
    if (on && !mode.swam) {
      const c = Math.round(waterTemp(p.x, p.z));
      mode.swam = true;
      toast(c < 12 ? `${US.degF(c)}°F. That wakes you up.` : `In for a swim, ${US.degF(c)}°F.`, 3);
    }
    if (on) { if ((swimT += dt) > 1) state.dirt = 0; } else swimT = 0;
    const depth = FLOAT - 0.6;                                            // the ground under the water is 0.6 m down
    mode.sink = (mode.sink || 0) + ((on ? depth : 0) - (mode.sink || 0)) * Math.min(1, dt * 3.5);
    if (!on && mode.sink < 0.02) mode.sink = 0;
    o.swim = Math.min(1, mode.sink / depth);
    p.y -= mode.sink + 0.03 * Math.sin(swimT * 1.7) * o.swim;
    o.stroke = (o.stroke || 0) + dt * (walked ? (walked.running ? 6.4 : 4.4) : 2.2);
    o.tipAt = 0.95; o.tip = (fp() ? 0.35 : 1.05) * o.moving * o.swim;
    const n = Math.floor(o.stroke / Math.PI / 2);
    if (on && n !== strokeWas) { strokeWas = n; if (walked) { sound.paddle?.('catch', 0, 0.35); water?.ripple(p.x, p.y + FLOAT, p.z, 0.9); } }
  }
  // Into the water from something higher: a splash, and under for a moment before you come up.
  function fallIn(p, hard) {
    const wy = pieceAt(p.x, p.z)?.y ?? p.y + 0.6;
    water?.splash(p.x, wy, p.z, 0.4 + 0.6 * hard); sound.dip?.(0, 6, 1); sound.splash();
    mode.sink = Math.max(mode.sink || 0, FLOAT - 0.6 + 0.25 + 0.75 * hard); swimT = 0;
  }
  function takeRope(hole) {
    if (world.iced(hole.body.pieces[0].i)) { toast('The water is frozen hard. Come back when it opens up.', 3); return; }
    mode.swing = grab(hole); mode.wait = 0.25;
    stopped(state, 'the rope swing');
    mode.run = false;
    Object.assign(meDo, { dance: false, moving: 0, swim: 0 });
    me.rotation.y = hole.yaw;
    snap = true;
  }
  function swingFrame(dt, aim) {
    const s = mode.swing, h = s.hole, p = me.position, o = meDo, X = aim.pad ? '✕' : fingers() ? 'Hop' : 'Space';
    footUI(false); chip('', false);
    held.visible = false; meDo.air = 0;
    mouseDX = mouseDY = 0;
    mode.wait -= dt;
    const now = ropeStep(s, { y: aim.y || 0, go: ((aim.a && !wasA) || (aim.act && !wasAct)) && mode.wait <= 0 }, dt);
    wasA = aim.a; wasAct = aim.act; wasB = aim.b; wasBag = true;
    p.set(s.x, s.y, s.z);
    if (s.phase === 'rope') { o.rope = 'hold'; o.tuck = 0; o.tipAt = ROPE_HANDS; o.tip = -s.th; }
    else { o.rope = 'air'; o.tuck = Math.min(1, Math.abs(s.spin) / 6); o.tipAt = 0.95; o.tip = s.flip - (s.lean ?? 0) * Math.exp(-s.t * 5); }
    if (now === 'off') { s.lean = s.th; sound.whoosh?.(); }
    // The camera stands off to the side of the stand and watches you out and in.
    const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), mx = h.x + fx * 2, mz = h.z + fz * 2;
    follow(h.x + fx * 1.5 - fz * 6.2, h.wy + 2.6, h.z + fz * 1.5 + fx * 6.2, new THREE.Vector3((mx + p.x) / 2, p.y + 1.1, (mz + p.z) / 2), dt);
    panel.textContent = s.phase === 'rope' ? `${h.name} · ${X} lets go: the farther out and up, the longer the flight` : 'Stick forward a front flip, back a backflip · let it go to open out';
    if (now === 'splash') {
      skill('rope');
      const e = entry(s.flip), got = scoreSwim(state, h, e), notes = got.notes.join(', ');
      water?.splash(p.x, h.wy, p.z, e.clean ? 0.8 : 1);
      sound.dip?.(0, 6, 1);
      const said = `${e.name}${e.clean ? '!' : '. Ouch.'}${notes ? ` ${notes[0].toUpperCase()}${notes.slice(1)}.` : ''}`;
      if (got.pay) earn(got.pay, said); else toast(said, 3);
      save();
      mode.sink = FLOAT - 0.6 + 0.9; mode.swam = true;   // under, and up again
    }
    if (now === 'splash' || now === 'bank') {
      if (now === 'bank' && Math.hypot(p.x - h.x, p.z - h.z) < 3) p.set(h.x - fx * 1.6, 0, h.z - fz * 1.6);   // back down off the stand
      p.y = ground(p.x, p.z);
      mode.swing = null; mode.wait = 0.2;
      Object.assign(o, { rope: null, tuck: 0, tip: 0 });
      me.rotation.y = footCam = h.yaw + (now === 'splash' ? Math.PI : 0); footPitch = 0;   // in the water, facing the bank you came off
      snap = true;
    }
  }
  // ---- The small places (smallPlay.js: a swing, kites, paper boats, a music mill): what they need of you on foot, and the frame while one of them has you. ----
  let small = null;                  // main.js, where the map has any
  const smallKit = { me, get meDo() { return meDo; }, fingers, ground, follow, fromHere, reach: fn => reachDown(fn), look: (yaw, pitch) => { me.rotation.y = footCam = yaw; footPitch = pitch; }, say: t => { if (panel.textContent !== t) panel.textContent = t; panel.style.display = t ? 'block' : 'none'; },
    eyes: (at, yaw, up, dt) => seatEyes(yaw, up, dt, at), glide: () => glideCam(), get first() { return seatFirst(state.settings); }, set first(on) { keepSeatView(on); } };   // first: how you last looked out from a seat
  function startSmall(play) {
    if (mode && mode.kind !== 'foot') return;
    if (!mode) hopDown();
    if (mode.seat) standUp();
    vault = null; mode.hang = null; firstStrap.visible = false; mode.run = false;
    const p = play(smallKit);
    if (p) { mode.play = p; snap = true; }
    mode.wait = 0.25;
  }
  let close = false;                 // in a light room: there your own eyes are the view (fp), since one from behind you went in and out of the walls
  function closeIn(P) {              // in from just inside its walls, out from just beyond them, so that a doorway doesn't flicker
    const now = !!small?.room?.(P.x, P.z, P.y, close ? 1.7 : 0.1); if (now === close) return;
    close = now; if (!footFirst(state.settings)) { glideCam(0.5); snap = true; }
  }
  const inRoom = P => !!small?.room?.(P.x, P.z, P.y), doorOut = P => small?.door?.(P.x, P.z, P.y) ?? null;      // a light room (lightworks.js), and where the bike waits by its door
  // Your bike brought in on purpose, stood side on in front of you to look at and photograph; and out by the door again. Getting on, whichever, is outside (bikeHere).
  function bikeIn() {
    const p = me.position, room = small?.room?.(p.x, p.z, p.y), clear = (x, z) => small.room(x, z, p.y, -0.5) === room && !world.bikeBlocked(x, z, 0, p.y) && Math.abs(world.height(x, z) - p.y) < 0.3 && world.surfaceAt(x, z) !== 'water';
    if (!room) return;
    for (const r of [2.4, 2, 2.8, 1.6]) for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) {
      const x = p.x + Math.sin(footCam + a) * r, z = p.z + Math.cos(footCam + a) * r, h = footCam + a - Math.PI / 2, on = d => clear(x + Math.sin(h) * d, z + Math.cos(h) * d);
      if (!(on(0) && on(0.8) && on(-0.8))) continue;
      const kick = PARTS.kickstand?.find(k => k.id === state.build.kickstand), stands = !!kick && kick.id !== 'none';
      if (a) me.rotation.y = footCam += a;             // to one side of a bench: you turn to it
      rolls = null; parkPose(null); Object.assign(bike, { x, z, y: world.height(x, z), heading: h, vx: 0, vz: 0, vy: 0, pitch: 0 }); parkPose({ lean: kick?.mount === 'double' ? 0 : -0.12, onStand: stands }); sound.kickstand?.(false, kick?.mount === 'double');
      return;
    }
    toast('No room for it here: turn to where there is floor.', 3);
  }
  function bikeOut() { const door = doorOut(me.position); if (!door) return; rolls = null; parkPose(null); Object.assign(bike, { ...door, y: world.height(door.x, door.z), vx: 0, vz: 0, vy: 0, lean: 0, pitch: 0 }); parkBike(); toast('Your bike is by the door.', 2.5); }
  // Up off a light room's seat with the bike stood just where you would be: a step to its side.
  function clearOfBike() { const p = me.position; if (toBike() > 0.9 || !inRoom(bike)) return; for (const s of [1, -1]) { const x = bike.x + Math.cos(bike.heading) * s, z = bike.z - Math.sin(bike.heading) * s; if (inRoom({ x, z, y: p.y }) && !world.walkBlocked(x, z, p.y)) { p.set(x, ground(x, z), z); return; } } }
  const smallDone = () => { clearOfBike(); mode.play = null; panel.style.display = 'none'; Object.assign(panel.style, { top: panelTop, bottom: '' }); };
  const smallAt = (P, r) => discsAt(P.x, P.z) ?? smallPlayAt(P, r);
  const smallPlayAt = (P, r) => { const q = small?.here(P.x, P.z, r); return q && { name: q.name, say: q.say, label: q.label, small: true, afoot: q.afoot, go: q.play ? () => startSmall(q.play) : q.card ? () => { const c = q.card(startSmall); openGame(c.title, c.rows); } : q.go }; };
  function playFrame(dt, aim) {
    const light = mode.play.words; footUI(false, null, !!light); if (!light) chip('', false); held.visible = false; mouseDX = mouseDY = 0;
    if (!fingers() && !mode.play.high) Object.assign(panel.style, { top: 'auto', bottom: '64px' });     // the words low: what is worth looking at is up in the sky
    if (!mode.play.frame(smallKit, dt, aim)) { smallDone(); mode.wait = 0.25; footCam = me.rotation.y; footPitch = 0; me.position.y = ground(me.position.x, me.position.z); walker.vx = walker.vz = walker.vy = 0; snap = true; if (light) chip('', false); }
    else if (light) seatWords(dt, aim, mode.play, false, !cellUI.up, null, null, [actKey(aim), 'Get up'], mode.play.views);
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = true;
  }
  // ---- The paraglider (paraglide.js; Finn, 2026-12-21): in hand, R2, F or a click opens it. On the ground you run a few steps as it
  // comes up; off an edge or a jump it catches at once. In the air the stick turns it (forward faster, back the brakes); △ or E
  // is landing on your feet and ◯ or B on the bike, which comes under you there and then, so you can see which it will be.
  const paraglide = createParaglide({ scene, state, sound, sky });
  const paraFrom = () => ({ x: me.position.x, y: me.position.y, z: me.position.z, heading: fp() ? footCam : walker.speed > 1 ? Math.atan2(walker.vx, walker.vz) : footCam, air: walker.air, v: walker.speed, vy: walker.vy });
  // along: the bike comes with you (opened riding, or you walk back to your bike, the setting): landed on foot, it is put down by you.
  function openPara(from = paraFrom(), along = callMode() === 'walk') {
    const s = paraglide.open(from);
    if (typeof s === 'string') { toast(s, 4); return false; }
    mode.para = Object.assign(s, { along, bike: false });
    mode.run = false; mode.sink = 0;
    meDo.dance = false;
    if (ownFire) ownFire = null;
    if (mode.hang) { mode.hang = null; firstStrap.visible = false; }
    if (versus) dropHang();
    return true;
  }
  // Opened off a jump on the bike (main.js doAction): false, with nothing done, when there is too little air under it.
  function paraRiding() {
    if (mode || run || bike.grounded || bike.grind || !hasWing(state)) return false;
    const v = speed(), from = { x: bike.x, y: bike.y, z: bike.z, heading: v > 1 ? Math.atan2(bike.vx, bike.vz) : bike.heading, air: true, v, vy: bike.vy };
    if (!paraglide.say(from).ok) return false;
    footCam = from.heading; footPitch = 0;
    glideCam(0.5);
    toFoot(bike.x, bike.z, from.heading);
    me.position.y = from.y;
    afoot = true; rolls = vault = null;
    if (!openPara(from, true)) { getOn(); return false; }
    Object.assign(bike, { flipOver: 0, flipDir: 0, flipped: 0 });   // opened part way round a flip: the wing rights you
    paraBike(true);
    return true;
  }
  // The bike under you, or not. Not, it is where you left it, or (along) out of sight until you land.
  function paraBike(on) {
    const s = mode.para;
    if (s.bike === on || (on && s.phase !== 'fly')) return;
    s.bike = on;
    if (on) {
      parkPose(null);                              // off the tree or the stand, as it was left
      if (!s.along) s.left = { x: bike.x, z: bike.z, heading: bike.heading };
      rolls = null;
      if (s.g.t > 0.1) sound.whoosh?.();
    } else {
      if (s.left) { Object.assign(bike, s.left, { y: world.height(s.left.x, s.left.z), pitch: 0, lean: 0 }); parkBike(); }
      sound.click?.();
    }
    setRider(on);
    me.visible = !on;
  }
  const LOW = { top: 'auto', bottom: '18px' }, panelTop = panel.style.top;
  function paraOff(gone) {
    const s = mode.para;
    Object.assign(panel.style, { top: panelTop, bottom: '' });
    paraglide.done(s, gone);
    mode.para = null;
    bike.hung = null;
    meDo.wing = null; meDo.sit = false; meDo.sitK = meDo.seatY = undefined; meDo.air = 0;
    me.rotation.set(0, s.heading, 0);
    Object.assign(bike, { lean: 0, pitch: 0 });
    return s;
  }
  // Taken out of the air: the bike, if it was with you, on dry ground under you.
  function paraAway() {
    const s = paraOff(true);
    if (!s.bike && !s.along) return;
    const at = roomFor(me.position.x, me.position.z, true);
    Object.assign(bike, { x: at[0], z: at[1], vx: 0, vz: 0, vy: 0, heading: s.heading });
  }
  // Clear ground nearest (x, z), for the bike (dry) or for you; the nearest path if there is none within 12 m.
  function roomFor(x, z, forBike) {
    const ok = (a, b) => forBike ? !world.bikeBlocked(a, b, 0, world.height(a, b)) && world.surfaceAt(a, b) !== 'water' : !world.walkBlocked(a, b, world.height(a, b));
    for (let r = 0; r <= 12; r += 1.5) for (let k = 0; k < (r ? 12 : 1); k++) {
      const a = x + Math.sin(k * Math.PI / 6) * r, b = z + Math.cos(k * Math.PI / 6) * r;
      if (ok(a, b)) return [a, b];
    }
    const t = world.rescue(x, z);
    return t ? [t.x, t.z] : [x, z];
  }
  function paraFrame(dt, aim) {
    const s = mode.para, p = me.position, o = meDo, touchy = fingers() && !aim.pad;
    footUI(false); chip('', false); hotWheel = 0;
    held.visible = false; mode.hangout = false;
    lookAbout({ ...aim, x: 0 }, dt);
    if (s.phase === 'run') {                       // a few steps, the wing coming up behind
      walkOn({ x: 0, y: 1, run: true }, s.heading, dt);
      me.rotation.y = s.heading;
      footCam += Math.atan2(Math.sin(s.heading - footCam), Math.cos(s.heading - footCam)) * Math.min(1, dt * 5);
      shoulderView(dt);
      panel.style.display = 'none';
      if (paraglide.rise(s, dt, p, s.heading) || walker.air) { paraglide.lift(s, p.x, p.y, p.z); s.open = 1; sound.whoosh?.(); }
    } else {
      const sown = paraWatch?.seeds(!!(aim.style || aim.use)), g = paraglide.fly(s, dt, { pitch: aim.y || 0, roll: aim.x || 0, trick: aim.jump && s.armed, call: !sown && s.free && !!(aim.r2 || aim.use || mouseHeld) });
      if (!(aim.r2 || aim.use || mouseHeld)) s.free = true;   // nor is the button that opened it a whistle
      if (!aim.jump) s.armed = true;                // a jump still held from taking off is not asking for a roll
      paraTrick(g);
      const act = aim.act && !wasAct, call = aim.bike && !mode.wasCall;
      if (act) paraBike(false); else if (call) paraBike(true);
      mode.wasCall = !!aim.bike;
      footCam += Math.atan2(Math.sin(g.heading - s.heading), Math.cos(g.heading - s.heading));   // the view turns with you, and comes back behind when you leave it be
      s.heading = g.heading;
      if (camAt.idle > 0.8 && !document.pointerLockElement) { const h = 1 - Math.exp(-1.6 * dt); footCam += Math.atan2(Math.sin(s.heading - footCam), Math.cos(s.heading - footCam)) * h; footPitch -= footPitch * h; }
      p.set(g.x, g.y, g.z);
      Object.assign(walker, { x: g.x, z: g.z, y: g.y, vx: 0, vz: 0, vy: 0, speed: 0, up: 0 });
      me.rotation.order = 'YXZ';
      me.rotation.set(0, s.heading, g.bank);
      if (s.over) me.quaternion.premultiply(s.over);
      // Sat back in the harness, feet out, and up on your feet again to land.
      const sit = Math.max(0, Math.min(1, (s.agl - 1.5) / 3)) * Math.min(1, g.t / 1.2);
      Object.assign(o, { sit: true, sitK: sit, seatY: 0.62, wing: [aim.x || 0, -(aim.y || 0)], moving: 0, air: 0, thud: 0 });
      if (s.bike) { Object.assign(bike, { x: g.x, z: g.z, y: g.y, heading: s.heading, lean: g.bank, pitch: g.turn ? 0.5 * g.path * (1 - g.turn.w) : Math.atan2(g.vy, g.v) * 0.5, hung: s.over, wheelie: 0, nose: 0, vx: 0, vz: 0, vy: 0, onStand: false, foot: 0, steer: 0 }); drawBike(dt); }
      me.visible = !s.bike;
      paraView(s, dt);
      const feet = touchy ? 'On foot' : aim.pad ? '△' : 'E', ride = touchy ? 'On bike' : aim.pad ? '◯' : 'B', told = (state.glides?.para ?? 0) < 4;
      const words = `${s.words}\nLanding ${s.bike ? `on the bike · ${feet}: on foot` : `on your feet · ${ride}: on the bike`}${told ? `\n${touchy ? 'Stick' : aim.pad ? 'Left stick' : 'A D'} turns · ${touchy || aim.pad ? 'forward' : 'W'} dives · ${touchy || aim.pad ? 'back' : 'S'} swoops up, or brakes for a soft landing · circle under a ☁ to climb` : ''}${told || !state.trickList?.barrelroll ? `\nHold ${touchy ? 'Roll' : aim.pad ? '✕' : 'Space'} and ${touchy || aim.pad ? 'push the stick to a side' : 'A or D'}: barrel roll · ${touchy || aim.pad ? 'stick back' : 'S'}: loop` : ''}`;
      if (panel.textContent !== words) panel.textContent = words;
      Object.assign(panel.style, { display: 'block', ...(touchy ? {} : LOW) });   // along the bottom, clear of the wing
      if (g.landed) paraDown(s);
    }
    if (mode) { mode.wasR2 = aim.r2; mode.wasMouse = mouseHeld; mode.wasUse = aim.use; mode.wasR3 = aim.r3; mode.r1T = Infinity; mode.wasJump = !!aim.jump; mode.wait = 0.15; }
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = true;
  }
  // A roll, a loop or a first big wingover (acro.js): on the trick list and in the line, as the bike's are; the first of each pays more. One after another without letting go counts up.
  let paraWatch = null;                                // skyplay.js: told of each trick and each landing
  function paraTrick(g) {
    if (g.low) { g.low = false; toast('Too low to go over. Get some height first.', 2.5); }
    const d = g.done;
    if (!d) return;
    g.done = null;
    const words = { roll: 'Barrel roll', loop: 'Loop', wingover: 'Wingover' }[d.kind], more = trickLanded(state, words);
    paraWatch?.trick(d.kind);
    earn(1 + more.extra, `${words}${d.row > 1 ? ` ×${d.row}` : ''}!${more.say}`);
  }
  // Behind and a little over you, the wing in the top of the view; in first person, from your eyes (on the bike, always from behind).
  function paraView(s, dt) {
    // The view tips over with a dive and up with a swoop, a little behind the wing.
    s.tip = (s.tip ?? 0) + ((Math.abs(s.g.path) > 0.2 ? s.g.path - Math.sign(s.g.path) * 0.2 : 0) - (s.tip ?? 0)) * (1 - Math.exp(-3 * dt));
    const T = s.g.turn, p = me.position, g = footPitch + s.tip * 0.8;
    if (fp() && !s.bike) {
      // Your own eyes: over you go with the harness, the ground coming round overhead.
      const fx = Math.sin(footCam), fz = Math.cos(footCam), e = new THREE.Vector3(Math.sin(s.heading) * 0.12, 1.64 * (dressed?.k ?? 1), Math.cos(s.heading) * 0.12), at = new THREE.Vector3(fx * 6, 6 * Math.tan(g - 0.2 + headTilt()), fz * 6).add(e);
      if (s.over) { e.applyQuaternion(s.over); at.applyQuaternion(s.over); camera.up.applyQuaternion(s.over); }
      follow(p.x + e.x, p.y + e.y, p.z + e.z, at.add(p), dt, true);
      camera.up.set(0, 1, 0);
      setFov(72, dt * 6);
      return;
    }
    // Going over, it stands further off and a little to one side, and looks at the middle of the circle, not at you: you swing round it. Everything that moves it is eased in and
    // out (`calm`), its speed never jumping: it used to lurch up and back as each roll began and ended (Finn, 2026-12-28: "it's jarring").
    const calm = (k, to, rate, along = false) => {   // critically damped, worked out exactly, so any frame rate gives the same; along: the target moves and it goes with it
      const q = s[k] ??= { at: to, to, v: 0, fresh: along };
      if (dt <= 0) return q.at;
      const go = along ? (to - q.to) / dt : 0; if (q.fresh && go) { q.v = go; q.fresh = false; }
      const e = q.at - (along ? q.to : to), b = q.v - go + rate * e, x = Math.exp(-rate * dt);
      q.at = to + (e + b * dt) * x; q.v = go + (b - rate * (e + b * dt)) * x; q.to = to;
      return q.at;
    };
    const over = T ?? s.g.ask;
    s.wide ??= { at: 0, to: 0, v: 0 }; s.swung ??= { at: 0, to: 0, v: 0 };
    const wide = calm('wide', over ? 1 : 0, over ? 3.5 : 2.2), swung = calm('swung', over ? over.kind === 'loop' ? 0.75 : -0.3 * over.side : 0, over ? 2.8 : 2.2);
    const yaw = footCam + calm('yaw', s.heading, 6, true) - s.heading + swung, fx = Math.sin(yaw), fz = Math.cos(yaw), mid = [0, 3.1, 0];
    if (T) middle(T).forEach((q, i) => mid[i] += (q - mid[i]) * T.w);
    // It goes along with that point at that point's own speed.
    const [cx, cy, cz] = [p.x + mid[0], p.y + mid[1] - 3.1, p.z + mid[2]].map((to, i) => calm('mid' + i, to, 6, true));
    const back = (10.5 + 6 * wide) * Math.cos(g), at = new THREE.Vector3(cx, cy + 3.1, cz), y = cy + 4.2 - 10 * Math.sin(g);
    const x = cx - fx * back, z = cz - fz * back;
    unglide();
    // It keeps your speed (a camera that trails by a share of the gap falls metres behind at 40 km/h) and only eases in at the start.
    s.cam = Math.min(1, (s.cam ?? 0) + dt / 1.1);
    camera.position.lerp(new THREE.Vector3(x, Math.max(y, world.height(x, z) + 1.2), z), s.cam >= 1 ? 1 : 1 - Math.exp(-(2 + 14 * s.cam) * dt));
    look.lerp(at, s.cam >= 1 ? 1 : 1 - Math.exp(-(5 + 14 * s.cam) * dt));
    camera.lookAt(look);
    setFov(62, dt * 3);
    glided(dt);
  }
  function paraDown(s) {
    const g = s.g, far = Math.round(Math.hypot(g.x - g.from[0], g.z - g.from[1])), secs = Math.round(g.t), down = Math.round(g.top - g.y), soft = g.vy > -0.75;
    const L = state.glides ??= { n: 0, far: 0, long: 0, spot: 0 }, first = !L.para, best = far > (L.paraFar ?? 0);
    const wet = world.surfaceAt(g.x, g.z) === 'water';
    L.n++; L.para = (L.para ?? 0) + 1; skill('para'); L.paraFar = Math.max(L.paraFar ?? 0, far); L.long = Math.max(L.long, secs);
    const roll = rollOn(g), on = s.bike;
    paraOff(false);
    dares.touched(g.x, g.z);
    if (!on) lineTick(0, false, true);             // feet down: the line is over
    if (on) {
      const at = roomFor(g.x, g.z, true), v = Math.hypot(at[0] - g.x, at[1] - g.z) > 0.1 ? 0 : roll;
      Object.assign(bike, { x: at[0], z: at[1], y: world.height(...at), heading: g.heading, grounded: true, walking: false, carry: false });
      getOn();
      bike.vx = Math.sin(g.heading) * v; bike.vz = Math.cos(g.heading) * v;
    } else {
      const at = wet ? [g.x, g.z] : roomFor(g.x, g.z, false), v = Math.min(6, roll);
      stand(at[0], at[1], g.heading);
      walker = createWalker(at[0], me.position.y, at[1]);
      walker.vx = Math.sin(g.heading) * v; walker.vz = Math.cos(g.heading) * v;
      me.visible = true; snap = false; mode.wait = 0.2;
      Object.assign(camAt, { x: at[0], y: me.position.y, z: at[1], far: 3.6 });
      glideCam(0.7);
      if (s.along) {
        const b = roomFor(at[0] - Math.cos(g.heading) * 1.6, at[1] + Math.sin(g.heading) * 1.6, true);
        Object.assign(bike, { x: b[0], z: b[1], y: world.height(...b), heading: g.heading, vx: 0, vz: 0, vy: 0, grounded: true });
        parkBike();
      }
      sound.footstep?.(underfoot(...at), true);
    }
    const said = `${wet ? on ? 'Down in the water, and ashore with the bike' : 'Down in the water' : on ? `Touched down on the bike at ${US.mph(roll)} mph` : soft ? 'Landed light as a leaf' : 'Landed on your feet'}: ${US.far(far)}, ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} in the air, ${US.feet(down)} down${best && !first ? ', your longest flight' : ''}.`;
    if (first) earn(3, `First paraglider flight. ${said}`); else toast(said, 5);
    paraWatch?.land(g);
    save();
  }
  let wasBag = true, wasAct = true;
  // On foot the buttons are the bike's and an adventure game's (Finn, 2026-12-21): △ or E does what is here (as the action button
  // does riding), ✕ or Space always jumps, ◯ or B is the bike, R2 or a click uses what is in hand.
  const bid = say => { const s = say.replace(/^([a-z]+)s\b/, (_, v) => v === 'ha' ? 'have' : v.endsWith('ie') ? v.slice(0, -2) + 'y' : v.endsWith('oe') ? v.slice(0, -1) : v); return s[0].toUpperCase() + s.slice(1); };   // 'plays disc golf' on the bike's prompt: 'Play disc golf' here
  const actKey = aim => aim.pad ? '△' : fingers() ? 'Act' : 'E';
  // Behind you (footwork.js, behind): close, a little to the right, looking exactly where you look, its height easing over rocks and
  // steps, and pulled in by walls and banks (quickly) and let out again (slowly). In first person, from your eyes.
  const camAt = { x: 0, y: 0, z: 0, far: 3.6, idle: 0, camp: 0 };
  const camFree = (x, y, z) => y > world.height(x, z) + 0.3 && !world.blocked(x, z, Infinity, y, 0.25) && !world.inTowerSolid(x, y, z) && !decks(x, z).some(t => y < t + 0.1 && y > t - SLAB - 0.15);   // nor up into a deck overhead (viewroom.js)
  function shoulderView(dt) {
    const p = me.position, q = quick, c = footCam + q.sway[0], fx = Math.sin(c), fz = Math.cos(c), look0 = footPitch + q.sway[1], ads = q.ads;
    if (fp()) {
      const w = walker, k = Math.min(1, w.speed / 4.2) * (w.air ? 0 : 1), e = eye();
      e.x += fx * bod.ahead; e.z += fz * bod.ahead;                 // over the cat you are down with
      e.y -= bod.sink + 0.13 * w.thud + 0.028 * k * Math.abs(Math.sin(w.step));
      const sway = 0.018 * k * Math.sin(w.step), x = e.x - Math.cos(c) * sway, z = e.z + Math.sin(c) * sway;
      follow(x, e.y, z, new THREE.Vector3(x + fx * 6, e.y + 6 * Math.tan(look0 - 0.12 + headTilt()), z + fz * 6), dt, true);
      const wide = 72 + 5 * Math.max(0, Math.min(1, (w.speed - 4.4) / 2));
      setFov(wide + (AIM.first - 10 * q.pulled2 - wide) * ads, dt * (ads > 0.02 ? 14 : 6));
      return;
    }
    const fresh = snap || Math.hypot(camAt.x - p.x, camAt.z - p.z) > 4, k = dt * (Math.abs(p.y - camAt.y) > 1 ? 14 : 8), h = 1 - Math.exp(-20 * dt), run = Math.max(0, Math.min(1, (walker.speed - 3) / 3.4));
    if (snap && !gliding && camera.position.distanceTo(p) < 12) glideCam();
    if (fresh) {
      Object.assign(camAt, { x: p.x, y: p.y, z: p.z, far: 3.6 }); snap = false;
      // Set down with your back to a wall (up off the couch at home): the view starts from the nearest side with room behind you.
      const room = a => behind({ x: p.x, y: p.y + 1.5, z: p.z }, c + a, footPitch - 0.16, 3.5, camFree).far;
      if (room(0) < 1.6) { const a = [0.5, -0.5, 1, -1, 1.5, -1.5, 2.2, -2.2, Math.PI].find(a => room(a) > 2.4); if (a) { footCam += a; return shoulderView(dt); } }
    }
    camAt.x += (p.x - camAt.x) * h; camAt.z += (p.z - camAt.z) * h; camAt.y += (p.y - camAt.y) * (1 - Math.exp(-k));
    const low = bod.pet ? soft(bod.pet.k) : 0;       // down with a cat, the view comes in and down to it
    camAt.camp += ((mode?.pitch ? pitching.S.T ? 1 : 0.7 : 0) - camAt.camp) * (1 - Math.exp(-3 * dt));   // setting up camp, it stands back and up, to see the ground and your hands
    const wideC = camAt.camp, g = look0 - 0.16 - 0.14 * low - 0.2 * wideC, side = 0.42 + (AIM.side - 0.42) * ads + 0.3 * wideC, at = { x: camAt.x - Math.cos(c) * side, y: camAt.y + 1.5 - 0.55 * low - 0.1 * wideC, z: camAt.z + Math.sin(c) * side };
    if (!camFree(at.x, at.y, at.z)) { at.x = camAt.x; at.z = camAt.z; }   // no room at your shoulder: from over your head
    const spot = behind(at, c, g, (3.5 + 0.9 * run - 1.4 * low + 0.9 * wideC) * (1 - ads) + AIM.far * ads, camFree);
    camAt.far += Math.max(-20 * dt, (spot.far - camAt.far) * (1 - Math.exp(-(spot.far < camAt.far ? 30 : 3.5) * dt)));   // in fast, but over a tenth of a second and not in one frame (it came in up to 3 m at a time)
    const far = camAt.far, r = spot.far > 0.01 ? far / spot.far : 1;
    unglide();
    camera.position.set(at.x + (spot.x - at.x) * r, at.y + (spot.y - at.y) * r + Math.max(0, 1.4 - far) * 0.25, at.z + (spot.z - at.z) * r);
    look.set(camera.position.x + fx * Math.cos(g) * 6, camera.position.y + Math.sin(g) * 6, camera.position.z + fz * Math.cos(g) * 6);
    camera.lookAt(look);
    const wide = 60 + 4 * Math.max(0, Math.min(1, (walker.speed - 4.4) / 2));
    setFov(wide + (AIM.third - 8 * q.pulled2 - wide) * ads, dt * (ads > 0.02 ? 14 : 5));
    glided(dt);
    if (mode?.kind === 'foot') me.visible = far > 0.95 || !!gliding;     // backed right up against a wall, the view is through you
  }
  // Looking round on foot, the same everywhere: the right stick (gentle near the middle), J L I K, or the mouse once the view is
  // clicked. Left alone while you walk, the view comes round behind the way you are going.
  function lookAbout(aim, dt, walking = false) {
    const bend = v => Math.abs(v) < 0.1 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.1) / 0.9) ** 1.7;
    const lx = bend(aim.rx || 0) * 3.4 + (aim.cam?.[0] || 0) * 2.4, ly = -bend(aim.ry || 0) * 2.2 + (aim.cam?.[1] || 0) * 1.6;   // the stick back, or I, looks up
    const k = quick.slow;                            // finer aiming down the sights, and with a stick when a can is under the crosshair
    footCam -= lx * dt * k[0] + mouseDX * 0.0024 * k[1];   // right turns the view right, a smaller heading
    footPitch = Math.max(-0.95, Math.min(0.95, footPitch + ly * dt * k[0] - mouseDY * 0.0018 * k[1]));
    if (lx || ly || mouseDX || mouseDY) camAt.idle = 0; else camAt.idle += dt;
    mouseDX = mouseDY = 0;
    if (walking && !fp() && camAt.idle > 1 && !document.pointerLockElement && walker.speed > 1) {
      const k = Math.min(1, camAt.idle - 1);
      footCam += lookDrift(footCam, Math.atan2(walker.vx, walker.vz), walker.speed) * k * dt;
      footPitch += (0 - footPitch) * Math.min(1, dt * 0.5 * k);
    }
  }
  function footFrame(dt, aim) {
    const bagKey = aim.style || aim.bag;
    discsFly(dt);
    if (mode.para || mode.bag || mode.seat || mode.swing || mode.play || mode.mount) { if (!mounting) handsRest(); }
    if (mode.para) { paraFrame(dt, aim); return; }
    if (mode.bag) { footUI(false); bagFrame(dt, aim, bagKey); return; }
    bagShow(false);
    if (standPending) { standUp(); vault = null; stand(...standPending.slice(0, 3)); footCam = standPending[3] ?? standPending[2]; snap = true; footPitch = 0; standPending = null; }
    const { mateBy, offered, at: hangout } = seshTick(dt, aim);
    mode.hangout = !!hangout || versus?.kind === 'hang';
    if (mode.seat) { footUI(false, null, true); seatFrame(dt, aim, bagKey, mateBy, offered); return; }
    if (mode.swing) { swingFrame(dt, aim); return; }
    if (mode.play) { playFrame(dt, aim); return; }
    closeIn(me.position);
    footUI(true, aim);
    if (!mode.pitch) hotFrame(aim, dt);                // setting up camp, the d-pad and the wheel pick what to put down (pitching.js)
    if (aim.pad && aim.dpx && aim.x === aim.dpx) aim = { ...aim, x: 0 };   // the d-pad picks from the hotbar; the stick walks
    const p = me.position, fy = vault ? walker.y : p.y, floor = world.towerFloor(vault ? walker.x : p.x, vault ? walker.z : p.z, fy);      // climbing, it is where you will be that counts
    upAt = floor !== null && floor > world.height(p.x, p.z) + 0.3 ? fy : null;
    const high = p.y > world.height(p.x, p.z) + 2.2 && !!world.towerAt(p.x, p.z), near = !high && !inRoom(p) && toBike() < 2.2;   // up a tower, what is on the ground below is out of reach; and in a light room, the bike beyond its wall
    rollBike(dt);
    stoopTick(dt);
    if (!mode.seat && me.rotation.x) me.rotation.x = 0;
    if (chairG.visible && !mode.seat && bod.sit < 0.45) chairG.visible = false;   // the chair is folded away once you are up out of it
    if (mode.mount) { mountFrame(dt); return; }
    if (bod.pet && petFrame(dt, aim)) return;
    if (mode.pitch && !vault) { hotEl.style.visibility = 'hidden'; pitching.frame(dt, aim); return; }
    if (swapT && !wheelOn) swapT -= dt;
    const tapR1 = r1Tap;
    if (handsFirst(dt, aim)) return;
    lookAbout(aim, dt, true);
    jumpHeld = !!aim.jump;
    // In the air, ✕ again: the board under your feet, if you have that (main.js boardUnder).
    if (walker.air && walker.off > 0.12 && aim.jump && !mode.wasJump && !(mode.sink > 0.1) && !vault && upAt === null) {
      const w = walker, way = w.speed > 1 ? Math.atan2(w.vx, w.vz) : footCam;
      if (boardUnder({ x: w.x, y: w.y, z: w.z, vx: w.vx, vy: w.vy, vz: w.vz, heading: way })) return;
    }
    // And △ there, or at a run with nothing else in reach (below): a horse (main.js horseUnder).
    if (walker.air && walker.off > 0.12 && aim.act && !wasAct && !vault && upAt === null && horseUnder(true)) { wasAct = true; return; }
    const c = footCam, walked = walkOn(quick.want ? { ...aim, run: false, tilt: 0 } : aim, c, dt, quick.want ? 0.5 : 1);
    swimming(dt, walked);
    if (fp()) me.rotation.y = c;
    else if (quick.hot > 0) { const t = c - me.rotation.y; me.rotation.y += Math.atan2(Math.sin(t), Math.cos(t)) * (1 - Math.exp(-20 * dt)); }   // aiming, you face where you look and step sideways
    else if (walked && (Math.abs(aim.x) + Math.abs(aim.y) > 0.05)) {
      let turn = Math.atan2(walked.dx, walked.dz) - me.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const by = turn * (1 - Math.exp(-(walker.air ? 5 : 13) * dt));
      me.rotation.y += by;
      meDo.bank = (meDo.bank || 0) + (Math.max(-0.16, Math.min(0.16, -by / Math.max(dt, 0.004) * 0.03)) * Math.min(1, walker.speed / 4) - (meDo.bank || 0)) * Math.min(1, dt * 8);
    }
    if (!walked) meDo.bank = (meDo.bank || 0) * Math.exp(-dt * 8);
    if (vault) {                                   // swinging off the bike: from the saddle to the ground beside it
      const u = Math.min(1, (vault.t += dt) / vault.T), e = 1 - (1 - u) ** 2;
      p.x += vault.dx * (1 - e); p.z += vault.dz * (1 - e); p.y += vault.dy * (1 - e) + vault.hop * Math.sin(Math.PI * u);
      if (u >= 1) { const wet = vault.water; vault = null; if (wet) { fallIn(p, wet); mode.wait = 0.2; } }
    }
    tumble(dt, loose);
    rightTargets(dt);
    nearWeed(p.x, p.z, dt);
    nearCap(p.x, p.z, dt);
    nearRuler(p.x, p.z);
    nearSight(p.x, p.z);
    held.visible = false;                          // what is in hand is drawn in the hand (tools, poseMe)
    if (walked && meDo.dance) meDo.dance = false;   // walking off the floor stops the dancing
    shoulderView(dt);
    if (handsThen(dt, aim)) return;
    // Another rider here (main.js's nearby): ✕ calls them over to hang out where you stand; they chat while you're near.
    // A shop, a lift, the station and the like (main.js's placeOnFoot, `place`) come before the bike leant by them.
    const free = !high && (!versus || versus.hub); // with someone at a hangout, everything else there is still open to you
    // Right up to a small thing (the telescope, a depot's crate, Dot's crossword), it comes before the shop, the game or the person by it.
    const small = smallFirst(state, p.x, p.z), told = free && window.day?.offered?.(p.x, p.z).length ? nearby?.(p.x, p.z) : null;   // what a told story wants of you here comes first, at a tee or a range as well (on the bike it does: offersHere)
    const wanted = told && window.day.offered(p.x, p.z)[0]?.side;      // a side mission: before the bench you are right up to and the friend you are looking at, too
    const chest = free && !small && !told ? boxBy?.(p.x, p.z) : null, kitty = free && !bod.pet && !(mode.sink > 0.3) ? cats?.by(p.x, p.z, me.rotation.y) : null, puss = kitty?.looked && !small && !told && !chest ? { name: kitty.name, say: `pets ${kitty.name}`, place: true, go: () => petNow(kitty.take()) } : null,   // the cat you are looking at comes before the shop it lives by
      box = free && !small && !told && !chest && !puss ? parcelBy?.(p.x, p.z) : null, ven = free && !small && !told && !chest && !puss && !box && venueAt(p), spot = free && (told ? told : chest ? chest : puss ? puss : box ? box : ven ? { ...ven, place: true } : atStore(p.x, p.z, 3.2) && !small ? null : nearby?.(p.x, p.z)), pal = spot && (spot.place || !near) ? spot : null;
    // Your shed yard, walked into (2026-12-19): up to the workbench, the stand or the crates, △ works on your bikes; up to the
    // couch, the drum or the cooler, it sits you down by the fire.
    const S = fixed(state, 'shed') && world.GARAGE?.shed, shed = !near && !pal && S && [['work', S.bench], ['work', S.stand], ['work', S.crates], ['work', S.frames], ['couch', S.couch], ['couch', S.drum], ['couch', S.cooler]]
      .map(([what, at]) => [what, Math.hypot(p.x - at[0], p.z - at[1])]).filter(([, d]) => d < 1.6).sort((a, b) => a[1] - b[1])[0]?.[0];
    const tub = !near && !pal && !shed ? tubBy(p.x, p.z) : null, bench = benchBy(p.x, p.z);
    const upTo = bench && !chest && !wanted && pal?.name !== 'A work order' && Math.hypot(bench.x - p.x, bench.z - p.z) < 1;   // right up to a bench: it comes before whoever stands by it, and the bike
    const seatBy = upTo || (!near && !pal && !shed && !tub) ? bench : null;
    const tent = free && !pal?.place && !mode.hang ? campBy(p.x, p.z) : null, yours = tent && (tent.d < 0.9 || !(near || pal || upTo || seatBy || shed || tub)) ? tent : null;   // your camp, or a campsite's fire: right up to it, before the bike left by it
    const crop = !pal?.place && !yours && !shed && !high && !mode.sink ? forage?.near(p.x, p.z, 1.7) : null;   // something to pick at your feet (foraging.js): it comes before the bike left by it
    const inWater = mode.sink > 0.3, rope = !pal && !inWater ? holeAt(p.x, p.z) : null;   // by a swimming hole's stand: the rope comes before the bike left by it
    const store = !pal && !shed && atStore(p.x, p.z, 3.2);
    const post = !pal && !shed && !store && !near && mail?.at(p.x, p.z, 2.4);   // the store's door comes before the bike leant by it (Esc or ◯ still gets on)
    const by = kitty && !(pal || store || post || rope || crop || near || shed || tub || seatBy) ? kitty : null;      // one round your feet, with nothing else here
    const X = actKey(aim), USE = aim.pad ? 'R2' : fingers() ? 'Use' : 'F or a click', CAN = aim.pad ? 'R1' : fingers() ? 'Swap' : 'X';
    // Hanging the hammock: the tree in reach, its strap tied with ✕; the second tree has to be HANG apart from the first.
    const chat = mateBy && !wanted && (mateBy.sure || !(pal || store || post || rope || near || shed || tub || seatBy)) ? mateBy.r : null;   // looking right at them, or nothing else here
    const hang = mode.hang, tree = hang && treeInReach(p.x, p.z);
    if (hang?.a && Math.hypot(p.x - hang.a[0], p.z - hang.a[1]) > 40) { mode.hang = null; firstStrap.visible = false; toast('Straps put away: too far from the first tree.', 3); }
    const hangSay = !hang ? '' : tree && tree !== hang.a ? `${X} ties a strap round this tree${hang.a ? ` (${US.feet(Math.hypot(tree[0] - hang.a[0], tree[1] - hang.a[1]))} from the first)` : ''} · `
      : hang.a ? `Now a second tree ${HANG_FT} from the first · ` : 'Walk up to a tree for the first strap · ';
    // The bike brought to you (Finn, 2026-12-20: "when you're walking, there should be a button to teleport your bike to you. Like
    // keep riding from here"): L2 or B held half a second, from more than a few metres away.
    const again = gearNext(), pressed = gearPress(dt, !!(aim.o || aim.bike), !!again); gearSaid = Math.max(0, gearSaid - dt);
    if (pressed === 'tap') { again(); return; }
    if (pressed === 'hold') { if (near) mountUp(); else callBike(); return; }
    const callKey = (aim.l2 && !AIMS.includes(gear.hand)) || aim.bike && !again;   // with something to aim in hand, L2 aims it
    mode.callT = callKey && !near && callMode() !== 'walk' ? (mode.callT || 0) + dt : 0;
    if (mode.callT > 0.5 || (aim.bike && !mode.wasCall && !near && callMode() === 'skate')) { mode.callT = 0; mode.wasCall = true; callBike(); return; }   // B tapped on keys, Skate 3 style
    mode.wasCall = !!aim.bike;
    // Along the top only what the chip can't say: tying the hammock up, who is at a hangout, the end of the bike's leash.
    mode.leashed = Math.max(0, (mode.leashed || 0) - dt);
    const say = hangSay || (hangout ? `${hangout.name[0].toUpperCase()}${hangout.name.slice(1)} · ${hangout.folk.slice(0, 3).map(r => r.name).join(', ')}${hangout.folk.length > 3 ? ` and ${hangout.folk.length - 3} more` : ''}`
      : mode.leashed ? 'Better not leave the bike any farther (Settings › Bike comes to you lets you roam).' : '');
    if (panel.textContent !== say) panel.textContent = say;
    panel.style.display = say ? 'block' : 'none';
    const lifts = LOOKS.includes(gear.hand) && aimKey(aim), asks = (aim.r2 && !mode.wasR2) || (mouseHeld && !mode.wasMouse) || (aim.use && !mode.wasUse) || (lifts && !mode.wasLift);
    // A press that comes too soon (the moment after getting off, standing up or closing the bag, or with the wheel still up) waits its turn: it was lost, and R2 looked dead (Finn, 2026-12-27).
    if (asks) mode.asked = true;
    const use = mode.asked && !wheelOn && !(mode.wait - dt > 0) && (inWater || !byItself());
    if (!wheelOn && !(mode.wait - dt > 0)) mode.asked = false;
    mode.wasR2 = aim.r2; mode.wasMouse = mouseHeld; mode.wasUse = aim.use; mode.wasLift = lifts;
    if (quick.want && aim.act && !wasAct && gear.hand === 'sling') { wasAct = true; nextOf(); }   // aiming, △ is the next one you own, as in paintball
    const act = aim.act && !wasAct;
    const sitPress = aim.r3 && !mode.wasR3;
    mode.wasR3 = aim.r3;
    let nothing = true;                            // that ✕ would do here
    {                                              // the chip under the middle of the view: what ✕ does here, and what the hand does
      let aSay = offered ? `Take it · ${offered.o.label}` : chat && !(tree && tree !== hang?.a) ? `Talk to ${chat.name}` : tree && tree !== hang?.a ? 'Tie a strap round this tree' : yours ? yours.say : upTo ? 'Sit down and look' : pal?.place ? bid(pal.say) : store ? `Go into ${SHOP.name}` : post ? 'Mail your finds home'
        : rope ? 'Take the rope' : crop ? `Pick ${forage.words(crop)}` : near ? 'Get on the bike' : pal ? `Hang out with ${pal.name}` : shed === 'work' ? 'Work on your bikes' : shed === 'couch' ? 'Sit by the fire' : tub ? 'Get in for a soak' : seatBy ? 'Sit down and look' : by ? `Pet ${by.name}` : '';
      const reach = gear.hand === 'axe' ? treeInReach(p.x, p.z, 1.6) : null;
      const useSay = gear.hand === 'para' ? paraglide.say(paraFrom()).words : gear.hand === 'axe' ? (reach ? (fellable(reach) ? 'Fell this tree' : '') : '') : gear.hand === 'disc' ? (!warpOn() ? `Throw the ${disc().name}` : scouted() ? `Teleport down that line, ${US.feet(scouted().far)}` : 'Throw it and go there') : gear.hand === 'sling' ? `Shoot the ${sling().name}` : TAKE_KEY[gear.hand] ? (have(gear.hand) ? `${gear.hand === 'smoke' ? 'Take a drag' : gear.hand === 'snack' ? 'Take a bite' : 'Take a sip'}, held for more` : '') : gear.hand === 'rifle' && myRifle() ? `Raise the ${myRifle().name}` : gear.hand === 'shotgun' && myShotgun() ? `Raise the ${myShotgun().name}` : gear.hand === 'kendama' ? 'Play kendama'
        : gear.hand === 'camera' ? 'Raise the camera' : gear.hand === 'glass' ? 'Look through the binoculars' : gear.hand === 'rod' ? (fishing.offer(p.x, p.z) ? 'Cast from here' : '') : gear.hand === 'can' ? { up: 'Pick the can up', stand: 'Stand it back up' }[canBy()] ?? 'Put a can down' : '';
      const k = caps;
      const swap = discSwitch() ? `${k(CAN)} Teleport ${warpOn() ? 'off' : 'on'}` : '';
      nothing = !aSay;
      if (!offered && speech.more(nothing)) aSay = '';              // the button goes on with what is being said: its name is there
      const fresh = handT > 0 && !noHints();          // what the thing in your hand does is said as you pick it up, and then goes
      const back = again && gearSaid > 0 && !noHints() && `${k(aim.pad ? '◯' : fingers() ? 'Off bike' : 'B')} Back on the ${gearWas.name}${fingers() ? '' : ', held for the bike'}`;
      chip(quick.on ? '' : [aSay && `${k(X)} ${aSay}`, pal?.shop && `${k(aim.pad ? '□' : fingers() ? 'Bag' : 'I')} ${pal.shopSay ?? 'Shop'}`, useSay && (fresh || fingers()) && `${k(USE)} ${useSay}`, fresh && AIMED.includes(gear.hand) && !fingers() && `${k(aim.pad ? 'L2' : 'Q')} Aim`, swap, back, anyFire(2.5) && `${k(aim.pad ? 'R3' : 'C')} Sit by the fire`].filter(Boolean).join(' &nbsp;·&nbsp; '), fp() || AIMED.includes(gear.hand), fp());
    }
    const discs = discSwitch(), aiming = gear.hand === 'sling' && quick.want && hasShots();   // R1 or X is the disc's switch while one is in hand, a gun's while it is aimed, else the next thing,
    if (tapR1) discs ? warpSwitch() : aiming ? shotSwitch() : swapHand();                          // at once, even in the moment after a throw
    if ((mode.wait -= dt) > 0) { wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = bagKey; return; }
    if (!aim.act) mode.picking = false;
    else if (mode.picking && !bod.stoop && wasAct) { if (crop) pickNow(crop); else mode.picking = false; }   // held, one handful after another
    if (tapR1) { /* that was the press */ }
    else if (inWater && !(use && discs && warpOn()) && !(act && pal?.wet) && (act || sitPress || use || (bagKey && !wasBag))) toast('Swim ashore first.', 1.5);   // both hands are swimming
    else if (sitPress) bench ? sitOnBench(bench) : yours && /^Sit/.test(yours.say) ? yours.go() : sitHere();
    else if (act && !offered && speech.more(nothing)) speech.next();
    else if (act) {
      if (versus?.hub && !offered && !chat && (pal || store || post || rope || shed || tub || seatBy)) dropHang();   // on to something else here
      if (offered) { if (offered.v) offered.v.pending = null; else round.o = null; takeRound(offered.r, offered.o, offered.v); }
      else if (tree && tree !== hang.a) tieStrap(tree);
      else if (chat) talkWith(chat);
      else if (yours) yours.go();
      else if (upTo) sitOnBench(bench);
      else if (pal?.place) pal.go(p.x, p.z, me.rotation.y); else if (store) openStore(); else if (post) mail.open(post); else if (rope) takeRope(rope); else if (crop) pickNow(crop); else if (near) mountUp(); else if (pal) pal.go(p.x, p.z, me.rotation.y); else if (shed === 'work') openShed(); else if (shed === 'couch') sitOnCouch(); else if (tub) soak(tub); else if (seatBy) sitOnBench(seatBy); else if (by) petNow(by.take()); else if (walker.speed > 3.5) horseUnder(false);
    }
    else if (use) { if (!useHand()) toast(`Nothing in hand. ${aim.pad ? 'R1' : fingers() ? 'Swap' : 'X'} picks something to carry.`, 4); }
    else if (bagKey && !wasBag) { if (pal?.shop) { wasBag = true; return pal.shop(); } openBag(); }   // at a counter the bag's button is the shop's
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = bagKey;
  }

  // ---- Sitting (Finn, 2026-12-20: "when you are walking around, you should be able to just like sit. There should be packable
  // chairs and stuff too ... hit the menu and like pull out a few things ... have the cig and have the beer, have them both at the
  // same time. Put the camp stove out, cook food, make coffee ... sitting should be kind of chill"): on foot, C or R3 sits you
  // down where you stand, in your camp chair if you carry one (camp.js CHAIRS), else on the ground. The bag is the sitting menu:
  // the stove set out beside you, a pot of coffee brewed or camp food cooked on it (snacks.js cook), then had a sip or a bite at a
  // time like anything else in hand; a smoke goes in the other hand. Space or ✕ gets up; C or R3 is first person and back. It is a part of being on foot
  // (mode.seat), so sips, drags and bites, the bag and the riders going by all work as they do standing.
  const chairG = new THREE.Group();
  let chairOf = null;
  chairG.visible = false;
  scene.add(forFriends(chairG));
  function buildChair(id) {
    chairG.clear();
    chairOf = id;
    chairParts(id);
    for (const m of chairG.children) m.position.z -= id === 'hex' ? 0.13 : 0.04;   // its back rest behind yours, not through it
  }
  function chairParts(id) {
    const C = CHAIRS[id], h = C.seat, grey = 0x9aa0a6;
    if (id === 'hex') {                            // a pad on the ground and a padded back, strapped to the front
      put(new THREE.BoxGeometry(0.42, 0.04, 0.42), C.color, 0, 0.03, 0, chairG);
      put(new THREE.BoxGeometry(0.42, 0.46, 0.04), C.color, 0, 0.27, -0.24, chairG).rotation.x = -0.3;
      for (const x of [-0.2, 0.2]) tubeTo(chairG, 0x1c1917, 0.006, V3(x, 0.47, -0.3), V3(x, 0.05, 0.2), 5);
      return;
    }
    if (C.rocks) {                                 // wood: two bent runners, four legs, arms, and a woven seat and back
      const cord = 0xe2cfa4, run = s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.46, -0.24, 0, 0.24, 0.42].map(z => V3(s * 0.25, 0.018 + z * z * 0.42, z))), 14, 0.014, 6);
      for (const s of [-1, 1]) {
        put(run(s), C.color, 0, 0, 0, chairG);
        tubeTo(chairG, C.color, 0.014, V3(s * 0.25, 0.04, 0.2), V3(s * 0.25, h + 0.2, 0.19)); tubeTo(chairG, C.color, 0.014, V3(s * 0.25, 0.04, -0.2), V3(s * 0.24, h + 0.62, -0.36));
        put(new THREE.BoxGeometry(0.05, 0.018, 0.46), C.color, s * 0.26, h + 0.21, -0.02, chairG);
      }
      put(new THREE.BoxGeometry(0.47, 0.025, 0.42), cord, 0, h, 0, chairG); put(new THREE.BoxGeometry(0.45, 0.5, 0.02), cord, 0, h + 0.33, -0.27, chairG).rotation.x = -0.26;
      for (const y of [0.1, 0.61]) put(new THREE.BoxGeometry(0.5, 0.035, 0.025), C.color, 0, h + y, -0.215 - y * 0.24, chairG);
      return;
    }
    put(new THREE.BoxGeometry(0.48, 0.025, 0.4), C.color, 0, h, 0, chairG);                       // the sling seat
    put(new THREE.BoxGeometry(0.48, 0.42, 0.025), C.color, 0, h + 0.23, -0.25, chairG).rotation.x = -0.28;   // the back
    for (const x of [-0.24, 0.24]) {                // the poles: crossed legs each side, and a back pole
      tubeTo(chairG, grey, 0.009, V3(x * 1.1, 0, 0.27), V3(x, h - 0.01, -0.2));
      tubeTo(chairG, grey, 0.009, V3(x * 1.1, 0, -0.27), V3(x, h - 0.01, 0.2));
      tubeTo(chairG, grey, 0.009, V3(x, h - 0.01, -0.2), V3(x, h + 0.44, -0.32));
    }
  }
  function sitHere() {
    if (mode?.kind !== 'foot' || mode.seat) return;
    const p = me.position;
    if (world.surfaceAt(p.x, p.z) === 'water') { toast('Not in the water.', 2); return; }
    const id = CHAIRS[camp(state).chair] ? camp(state).chair : null;
    const by = anyFire(4);
    if (by) fromHere();
    if (by) me.rotation.y = footCam = Math.atan2(by.x - p.x, by.z - p.z);   // by a fire: sat facing it
    mode.seat = { chair: id, stove: false, cook: null, t: 0 };
    p.y = ground(p.x, p.z);
    if (id) {
      if (chairOf !== id) buildChair(id);
      chairG.position.copy(p); chairG.rotation.y = me.rotation.y; chairG.visible = true;
    }
    meDo.sit = true; meDo.seatY = id ? CHAIRS[id].seat : SIT_GROUND; meDo.moving = 0;
    mode.wait = 0.2;
    if (by && pantry(state).meal.fish) toast('The fire\'s right there for your fish. It\'s in the bag.', 4);
    if (fp() && !footFirst(state.settings)) snap = true;   // down into your own eyes, if that is how you last sat
  }
  // The couch in your shed yard (Finn, 2026-12-20: "you should be able to like do everything from the couch, like probably like roll
  // spliffs and have beers and all that"): sitting on foot, as anywhere (seatFrame), so the whole bag works from it: a beer and a
  // smoke at once, rolling, the stove, snacks. The fire drum burns; coffee from the kitchen is free; △ held lets the evening go by,
  // and the bag's Sleep in your own bed goes to bed (camp's night, startHome). From the bike (main.js's home card) you hop off first.
  const COUCH_Y = 0.42;                            // the cushion's top
  function sitOnCouch() {
    const S = world.GARAGE.shed, [cx, cz] = S.couch, [fx, fz] = S.drum;
    if (mode && mode.kind !== 'foot') getOn();
    if (!mode) hopDown();
    if (mode?.kind !== 'foot') return;
    if (mode.seat) standUp();
    mode.hang = null; firstStrap.visible = false;
    const yaw = Math.atan2(fx - cx, fz - cz);
    fromHere();
    me.position.set(cx, ground(cx, cz), cz); me.rotation.y = footCam = yaw; footPitch = 0;
    mode.seat = { couch: true, chair: null, stove: false, cook: null, t: 0 };
    resit(mode.seat);
    mode.wait = 0.2;
    snap = true;
    toast(`Feet up on the couch, the fire drum going.`, 4);
  }
  // Hot tubs (Finn, 2026-12-21: "You got to be able to chill in the hot tubs"): a sight of kind `tub` is a seat. Walked up to
  // on foot, ✕/Space gets you in: sat on its floor, the water to your chest, facing down its length away from the pipe. It is
  // sitting on foot like the couch, so the whole bag works from it (a beer and a smoke at once, rolling, snacks). The soak
  // rinses the mud out of your kit.
  const TUB_Y = 0.36;                              // the bench under the water: shoulders, arms and whatever is in hand stay out of it
  const tubBy = (x, z) => (world.SIGHTS || []).find(s => s.k === 'tub' && Math.hypot(s.x - x, s.z - z) < 2.6) || null;
  function soak(tub) {
    if (mode?.kind !== 'foot' || mode.seat) return;
    const x = tub.x - Math.cos(tub.a) * 0.3, z = tub.z + Math.sin(tub.a) * 0.3;
    fromHere();
    me.position.set(x, ground(x, z), z); me.rotation.y = footCam = tub.a + Math.PI / 2; footPitch = 0;
    resit({ tub: tub.n, chair: null, stove: false, cook: null, t: 0 });
    mode.wait = 0.2;
    snap = true;
    const muddy = (state.dirt || 0) > 0.08;
    state.dirt = 0;
    toast(`Into ${tub.n.replace(/^The /, 'the ')}. Exactly right.${muddy ? ' The mud soaks out of your kit.' : ''} The bag has it all from here: a beer, a smoke, rolling, a snack.`, 5);
  }
  // Benches: the ones at the summits' viewpoints (viewpoints.js) and any that is a sight. On foot, △ or E sits down on it, looking
  // where it looks.
  const BENCH_Y = 0.56, BENCH_OUT = 0.13, BENCHES = [...VIEWS, ...DRAWS.flatMap(D => D.benches), ...STREET.benches.map(([x, z, a]) => ({ x, z, a, n: 'the street' })), ...(world.SIGHTS || []).filter(s => s.k === 'bench' || s.k === 'liftchairs')];
  for (const S of [DAMA.spot, ...DAMA.more]) if (S) BENCHES.push(...S.seats.map(s => ({ x: s.x, z: s.z, a: s.a, y: s.y + 0.4, n: S.title })));      // the benches round the kendama rings, and the chairs on the beach
  if (BEACH.spot) BENCHES.push(...BEACH.spot.seats.map(s => ({ ...s, n: BEACH.spot.title })));
  BENCHES.push(...CAMPS.list.flatMap(c => c.seats));
  const benchBy = (x, z) => BENCHES.find(s => Math.hypot(s.x - x, s.z - z) < 2) || window.ownTown?.seatBy(x, z) || window.lastChair?.seatBy(x, z) || null;     // (or a seat of our own buildings: ownBuildings.js, with its height)
  function sitOnBench(b) {
    if (mode?.kind !== 'foot' || mode.seat) return;
    const own = b.y != null, out = own ? 0 : BENCH_OUT, x = b.x + Math.sin(b.a) * out, z = b.z + Math.cos(b.a) * out;   // forward of its middle, or your back goes through the back rest
    fromHere();
    me.position.set(x, ground(b.x, b.z), z); me.rotation.y = footCam = b.a; footPitch = 0;
    resit({ bench: b.n, ...(own && { seatY: b.y + 0.1 - ground(b.x, b.z) }), chair: null, stove: false, cook: null, t: 0 });
    stopped(state, 'the bench with the view');
    sat(b.x, b.z);
    mode.wait = 0.2;
    snap = true;
  }
  // A picnic (picnics.js): sat on the ground at one of its places, yours or one you came upon. The bag works from it, and there is bread and cheese on the cloth.
  let picnics = null;
  function sitAtPicnic(near) {
    if (mode?.kind !== 'foot' || mode.seat) return;
    const s = near.seat;
    fromHere();
    me.position.set(s.x, ground(s.x, s.z), s.z); me.rotation.y = footCam = s.face; footPitch = 0;
    resit({ picnic: true, chair: null, stove: false, cook: null, t: 0 });
    picnics.sitDown(near);
    mode.wait = 0.2;
    snap = true;
  }
  function layPicnicOut() {
    if (mode?.kind !== 'foot' || mode.seat) return;
    const p = me.position, no = picnics.layOut(p.x, p.z, me.rotation.y);
    if (no) { toast(`No picnic here: ${no}. Flat grass, a little off the trail.`, 3.5); return; }
    sitAtPicnic(picnics.near(p.x, p.z));
    toast('The blanket down, and everything out of the basket. The bag has bread and cheese from here.', 5);
  }
  // Sat down again as `seat` says (after rolling one, which you do sat where you are): the body, the chair or couch, the stove and the drum.
  function resit(seat) {
    if (mode?.kind !== 'foot') return;
    mode.seat = seat;
    meDo.sit = true; meDo.seatY = seat.couch ? COUCH_Y : seat.tub ? TUB_Y : (seat.seatY ?? (seat.bench ? BENCH_Y : seat.chair ? CHAIRS[seat.chair].seat : SIT_GROUND)); meDo.moving = 0;
    if (seat.chair) { if (chairOf !== seat.chair) buildChair(seat.chair); chairG.position.copy(me.position); chairG.rotation.y = me.rotation.y; chairG.visible = true; }
    if (seat.stove) stove.visible = true;
    if (seat.cook?.fire) spit.visible = true;
    if (seat.couch) {
      const [fx, fz] = world.GARAGE.shed.drum;
      fireG.position.set(fx, ground(fx, fz) + 0.8, fz);    // burning in the top of the drum
      fireG.visible = true; ownRing.visible = false;
      flames.forEach(f => { f.visible = true; });
    }
  }
  function standUp() {
    if (!mode?.seat) return;
    endWork();
    meDo.brew = null;
    if (mode.seat.couch) { fireG.visible = false; }
    if (mode.seat.picnic) picnics.getUp();
    if (!mode.seat.tub && !fp()) {                 // up onto your feet, which are out in front of the seat
      const p = me.position, y = me.rotation.y, x = p.x + Math.sin(y) * 0.42, z = p.z + Math.cos(y) * 0.42;
      if (!world.walkBlocked(x, z, ground(x, z), 0.28) && Math.abs(ground(x, z) - p.y) < 0.4) { fromHere(); p.set(x, ground(x, z), z); }
    }
    mode.seat = null;
    snap = !fp() || camera.position.distanceTo(eye()) > 1.5;   // the view comes back round behind you; from your own eyes it only comes up
    me.visible = true;
    meDo.sit = false; meDo.seatY = null;
    stove.visible = spit.visible = false;
    mode.wait = 0.2;
  }
  // The stove goes down in front of you and a little to the right.
  function stoveOut() {
    const p = me.position, y = me.rotation.y, x = p.x + Math.sin(y) * 0.6 - Math.cos(y) * 0.35, z = p.z + Math.cos(y) * 0.6 + Math.sin(y) * 0.35;
    stove.position.set(x, ground(x, z), z); stove.rotation.y = y; stove.visible = true; brewKit.pan = null; brewKit.burner(burnerHere() ?? burnerOf(state)); brewKit.show();
    mode.seat.stove = true;
  }
  function startCook(what) {
    const pan = panFor(what), fire = SNACKS[what]?.fire && !(pan && mode.seat.stove) && anyFire(), why = canCook(state, what, { fire }) || !fire && !BREWERS[what]?.sand && noBurner();
    if (why) { toast(why + '.', 3); return; }
    if (mode.seat.cook) { toast('Something is on the stove already.', 2); return; }
    brewKit.pan = pan;
    if (fire) {                                    // a fish on a green stick over the flames
      mode.seat.cook = { what, t: 0, T: cookTime(what), fire };
      if (pan) {                                    // the skillet or the stew pot, stood in the near edge of the fire
        const p = me.position, d = Math.hypot(p.x - fire.x, p.z - fire.z) || 1, x = fire.x + (p.x - fire.x) / d * 0.42, z = fire.z + (p.z - fire.z) / d * 0.42;
        stove.position.set(x, ground(x, z) + fire.up - 0.02, z); stove.rotation.y = me.rotation.y; brewKit.burner(null); brewKit.show(what); stove.visible = true;
        sound.sizzle?.(); toast(what === 'stew' ? 'The stew pot, in the edge of the fire.' : 'The fish in the skillet, in the edge of the fire.', 2.5);
        return;
      }
      spit.visible = what === 'fish' || what === 'trout';
      toast(spit.visible ? 'The fish on a stick over the fire.' : `${SNACKS[what].name}, in the edge of the fire.`, 2.5);
      return;
    }
    if (!mode.seat.stove) stoveOut();
    const sand = !!BREWERS[what]?.sand;
    brewKit.mug = mugged('stove');
    brewKit.show(what);
    const byHand = !!BREWERS[what]?.hands, mill = BREWERS[what] ? millOf(state) : null;
    const on = sand ? null : burnerHere(), slow = sand ? 1 : STOVES[on].time;
    brewKit.burner(on);
    mode.seat.cook = { what, t: 0, T: cookTime(what) * slow, slow, hands: byHand || !!mill, byHand, mill, grind: mill ? mill.takes : 0 };
    if (!sand) sound.stove?.(STOVES[on].roar);
    if (byHand && !mill && !sand) sound.kettle?.(BREWERS[what].time * slow * BREWERS[what].steps[0][1]);      // it comes to the boil, and off
    toast(mill ? `${roastOf(roastNext(state)).name}, ground by hand.` : what === 'coffee' ? 'The moka pot on the stove.' : sand ? 'The copper pot, down in the sand.' : BREWERS[what] ? `${BREWERS[what].name}: the kettle on the stove.` : pan ? `The ${pan === 'stew' ? 'stew pot' : 'skillet'} on the stove.` : `${(SNACKS[what] ?? COFFEES[what]).name} on the stove.`, 2.5);
  }
  // A pot of coffee, and each camp food or kept fish in the bag, on the Food and smokes page and among the sitting tiles. Picked
  // standing, you sit down to cook it.
  const onStove = () => mode.seat?.cook ? 'Something is on the stove' : '';
  // A tile for each way you have to make it (BREWERS in snacks.js), the moka pot first.
  function brewTile(id) {
    const why = onStove() || canCook(state, id), B = BREWERS[id];
    return { icon: B.icon, name: B.name, note: why || `${mode.seat ? '' : 'Sits you down: '}${B.time} s, ${COFFEES[B.makes].sips} sips of ${roastOf(roastNext(state)).name} · ${state.beans} pot${state.beans > 1 ? 's' : ''} of beans left`, go: !why && (() => { if (!mode.seat) sitHere(); if (mode.seat) startCook(id); }) };
  }
  const brewTiles = () => Object.keys(BREWERS).filter(id => hasBrewer(state, id)).map(brewTile);
  function mealTiles() {
    const sit = mode.seat ? '' : 'Sits you down: ', go = id => () => { if (!mode.seat) sitHere(); if (mode.seat) startCook(id); };
    // What can be made of what was picked (forage.js) with what is in the bag, and what is in it to cook with.
    const wild = cookable(state).map(([id, r]) => {
      const fire = r.fire && anyFire(), why = onStove() || canCook(state, id, { fire }), tea = !!r.sips;
      return { icon: tea ? '🍵' : '🍳', name: `${tea ? 'Brew' : 'Cook'} ${r.name[0].toLowerCase()}${r.name.slice(1)}`.replace('brick Ramen', 'Brick Ramen'), note: why || `${sit}${needWords(r.needs)} · ${cookTime(id)} s ${fire ? 'over the fire' : 'on the stove'}, then ${r.sips ? `${r.sips} sips` : `${r.bites} bites`}`, go: !why && go(id) };
    });
    const larder = Object.entries(pantry(state).forage ?? {}).filter(([id, n]) => n > 0 && EDIBLE[id]).map(([id, n]) => ({ icon: patchIcon(id), name: `${EDIBLE[id].one} ×${n}`, note: `For cooking: ${recipesWith(id).map(r => r.name[0].toLowerCase() + r.name.slice(1)).slice(0, 3).join(', ') || 'something'}`, go: null }));
    const stew = state.pantry?.stewpot && (() => { const fire = !mode.seat?.stove && anyFire(), why = onStove() || canCook(state, 'stew', { fire }) || !fire && noBurner(); return { icon: '🍲', name: 'Make a stew', note: why || `${sit}two things from the bag, ${cookTime('stew')} s ${fire ? 'over the fire' : 'on the stove'}: four bowls`, go: !why && go('stew') }; })();
    return [...wild, ...larder, ...(stew ? [stew] : []), ...meals(state).map(([id, n]) => {
      const K = SNACKS[id], fire = K.fire && anyFire(), why = onStove() || (K.fire && !fire && !state.stove ? 'It takes a fire that is going, yours or anyone\'s, or a camp stove' : canCook(state, id, { fire }) || !fire && noBurner());
      return { icon: id === 'fish' ? '🐟' : '🍜', name: `Cook ${id === 'fish' ? 'a fish' : K.name.replace(/, a can$/, '')}${n > 1 ? ` ×${n}` : ''}`,
        note: why || `${sit}${K.cook} s ${fire ? id === 'fish' && state.pantry?.skillet ? 'in the skillet over the fire' : 'on a stick over the fire' : id === 'fish' && state.pantry?.skillet ? 'in the skillet' : 'on the stove'}, then ${K.bites} bites`, go: !why && go(id) };
    })];
  }
  // The sitting menu's tiles, first in the bag: get up, the stove, coffee, each camp food in the bag. Standing, a tile to sit.
  function seatTiles() {
    const ch = CHAIRS[camp(state).chair];
    if (!mode?.seat) return [{ icon: '🪑', name: 'Sit down', note: ch ? `In your ${ch.name}, right here (C or R3 any time)` : 'On the ground, right here (C or R3 any time). Packable chairs: the workshops with camping gear', go: sitHere },
      ...(picnics ? [{ icon: '🧺', name: 'Have a picnic', note: picnics.mine() ? 'Moves yours here' : 'The blanket and the basket, right here. Somebody usually turns up', go: layPicnicOut }] : []), ...fireTiles()];
    const s = mode.seat, food = meals(state), cooking = onStove();
    const couch = s.couch ? [
      { icon: '🛏️', name: 'Sleep in your own bed', note: sleepy(state.clock, state.settings.daynight, state.year) ? 'A full night, then up at sunrise, rested' : `Too early at ${hhmm(state.clock)}: bed is from ${hhmm(nightHours(state.year).bed)} (hold △ or 2 to let the evening go by)`,
        go: sleepy(state.clock, state.settings.daynight, state.year) && (() => { standUp(); startHome(); goToSleep(); }) },
      { icon: '☕', name: 'Coffee from the kitchen', note: cooking || (going('coffee') ? 'You have one going' : 'A mug, free at home'), go: !cooking && !going('coffee') && (() => {
        state.now.coffee = 'stove'; state.cup = 1; inHand('coffee'); toast(`A mug from the kitchen. ${HAND_KEY.coffee} or L3 takes a sip.`, 3); }) },
    ] : [];
    const spread = s.picnic ? [{ icon: '🧀', name: 'Bread and cheese', note: going('snack') ? 'You have something going' : 'Off the blanket. There is plenty', go: !going('snack') && (() => { state.now.snack = 'cheese'; state.bite = 1; inHand('snack'); toast(`The good cheese. ${HAND_KEY.snack} or L3 takes a bite.`, 3); }) },
      picnics.mine()?.at.includes('you') && { icon: '🧺', name: 'Pack up the picnic', note: 'The blanket shaken out and the basket shut', go: () => { standUp(); picnics.pack(); } }] : [];
    return [
      ...couch, ...spread,
      { icon: '🧍', name: s.couch ? 'Get up off the couch' : 'Get up', note: 'Back on your feet (Space or ✕)', go: standUp },
      !state.stove ? { icon: '♨️', name: 'Camp stove', note: 'None: the corner store and the workshops with coffee sell one', go: null }
        : s.stove ? { icon: '🔥', name: 'Put the stove away', note: cooking || 'Packed back in the bag', go: !s.cook && (() => { stove.visible = false; s.stove = false; }) }
        : { icon: '🔥', name: 'Set out the stove', note: `Your ${STOVES[burnerOf(state)].name.toLowerCase()} and the moka pot, on the ground beside you`, go: () => { stoveOut(); sound.stove?.(STOVES[burnerHere() ?? burnerOf(state)].roar); } },
      ...(state.stove ? brewTiles() : []),
      ...mealTiles(),
      ...fireTiles(),
      state.stove && !food.some(([id]) => id !== 'fish') && { icon: '🍜', name: 'Camp food', note: 'None in the bag: ramen, oatmeal, chili and mac and cheese at the corner store', go: null },
      ...(s.couch ? [] : [!ownFire && { icon: '🔥', name: 'Make a fire', note: (state.wood || 0) >= FIRE_WOOD ? `${FIRE_WOOD} armfuls of your ${state.wood}` : `It takes ${FIRE_WOOD} armfuls of wood: you have ${state.wood || 0}`, go: (state.wood || 0) >= FIRE_WOOD && lightFire },
        ownFire && !ownFire.kept && byFire(6) && { icon: '🪵', name: 'Put wood on the fire', note: state.wood > 0 ? `${Math.round(ownFire.left / 60)} min of fire left · ${woodSay()}` : 'No wood in the bag', go: state.wood > 0 && stokeFire }]),
    ].filter(Boolean);
  }
  // Coffee made by hand, this frame: where the hands go, in your own frame; what they held is put by while they are at it.
  const brewing = { lean: 0, 1: { at: new THREE.Vector3(), w: 0 }, [-1]: { at: new THREE.Vector3(), w: 0 } };
  function handBrew(C, dt) {
    const o = C.grind > 0 ? brewKit.grind(C.mill, 1 - C.grind / C.mill.takes) : brewKit.pose(C.what, Math.min(1, C.t / C.T), C.t);
    if (C.grind > 0 && !((C.crunch ?? -1) > C.mill.takes - C.grind)) { sound.footstep?.('gravel'); C.crunch = C.mill.takes - C.grind + C.mill.takes / C.mill.turns; }
    me.updateMatrixWorld(); stove.updateMatrixWorld();
    for (const h of [1, -1]) { brewing[h].w = o[h].w; me.worldToLocal(stove.localToWorld(brewing[h].at.copy(o[h].at))); }
    brewing.lean = o.lean; brewing.down = false; meDo.brew = brewing;
    if (o.lean > 0.02) { meDo.what = meDo.left = null; meDo.lift = meDo.liftL = 0; sipping = nextTake = null; }
    if (o.pouring && !(C.sound > C.t)) { sound.trickle?.(); C.sound = C.t + 0.3; }
    if (o.pressing && !(C.sound > C.t)) { sound.hiss?.(); C.sound = C.t + 0.5; }
    // In first person the eyes go to it, unless you look elsewhere.
    if (fp() && C.t < 1.2 && camAt.idle > 0.1) { const k = 1 - Math.exp(-4 * dt), to = mode.seat.yaw - 0.15; footPitch += (-0.8 - footPitch) * k; footCam += Math.atan2(Math.sin(to - footCam), Math.cos(to - footCam)) * k; }
  }
  const SEAT_TOLD = 9;                             // s the seat's few buttons stay up
  // What the buttons do sat down (a bench, a light room, a night's camp): at most four, in plain words low in the view, for a while after you sit
  // down or press one of them. ask: what somebody by you wants, which stays; more: one of the place's own; out: how to get up.
  const TAKE_WORD = { smoke: 'Smoke', beer: 'Drink', snack: 'Eat', coffee: 'Coffee' };
  function seatWords(dt, aim, s, bagKey, on, ask, more, out, view = true, hands = true) {
    s.told = aim.act || aim.r3 || bagKey ? 0 : (s.told || 0) + dt;
    const what = hands ? handNow() : null, say = ([k, w]) => `<span style="white-space:nowrap">${caps(k)} ${w}</span>`;
    const list = !on ? [] : fingers() && !aim.pad ? (ask ? [ask] : []) : ask ? [ask] : s.told < SEAT_TOLD ? [what && [aim.pad ? 'L3' : HAND_KEY[what], TAKE_WORD[what]], more, view && [aim.pad ? 'R3' : 'C', `${fp() ? 'Third' : 'First'} person`], out].filter(Boolean) : [];      // on touch the buttons say so themselves
    chip(list.map(say).join(' &emsp; '), false);
  }
  const SEAT_BACK = 5.5, COUCH_BACK = 4.2;         // how far off the camera is while you sit, metres
  // ---- What your hands do by the fire, sat down (fireside.js, firesideMesh.js): play, toast a marshmallow, carve. mode.seat.work is the one going
  // on: { kind, what, t, w (how far the hands have come to it), view (the camera, as in seatFrame) }. ✕ or Space puts it away. ----
  dressMine(state, SNACKS.mine);                     // the sandwich you built last (makings.js)
  setCold(() => nightLow(state.year) < 2);           // cold enough out that hot food goes further (snacks.js)
  setDesert(() => MAP_ID === 'homespoke');
  setWarm(() => nightLow(state.year) > 8);           // and warm enough that a cold drink does (COOLER)
  setSand(() => MAP_ID !== 'homespoke' ? 'It wants hot sand: the Slabs, on Homespoke' : !['slabs', 'desert', 'wash'].includes(countryAt(me.position.x, me.position.z)) ? 'It wants hot sand: sit down out on the Slabs' : state.settings.daynight && (state.clock < 9.5 || state.clock > 19) ? 'The sand is cold at this hour. Late morning till evening' : nightLow(state.year) < -4 ? 'The sand never gets hot in the winter' : '');
  const fireKit = makeFireside(me), half = {};       // half: seconds a carving has had so far, by what it is
  const woodsHere = () => firewood(me.position.x, me.position.z) || (state.wood || 0) > 0;
  const burnerHere = () => lights(state, { woods: woodsHere(), rain: !!state.weather?.raining });
  const noBurner = () => !state.stove || burnerHere() ? '' : state.weather?.raining ? 'The twigs are too wet to burn' : 'No twigs here for the stove, and no wood in the bag';
  const panFor = what => what === 'stew' ? 'stew' : what === 'fish' && state.pantry?.skillet ? 'skillet' : null;
  // Whoever is there with you, near enough to hear.
  const byYou = () => { const p = me.position; return [...new Set([...(crowd?.(p.x, p.z)?.folk ?? []), versus?.kind === 'hang' ? versus.r : null])].filter(r => r?.at?.walk && Math.hypot(r.at.walk[0] - p.x, r.at.walk[1] - p.z) < 9); };
  const coals = () => mode?.seat?.stove && burnerHere() === 'twig' ? { x: stove.position.x, z: stove.position.z, up: -0.12 } : anyFire(4);
  const notesEl = document.createElement('div');
  notesEl.className = 'foot-ui';
  Object.assign(notesEl.style, { position: 'fixed', left: '50%', bottom: '18px', transform: 'translateX(-50%)', display: 'none', gap: '6px', padding: '6px', borderRadius: '12px', background: 'rgba(20,20,22,.82)', zIndex: 21, font: '700 15px var(--print)', color: '#fff', touchAction: 'none', userSelect: 'none' });
  document.body.append(notesEl);
  const noteAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-n]'); return t && notesEl.contains(t) ? +t.dataset.n : -1; };
  let noteTap = -1, noteKeys = [];                   // the tile under a finger, and the number keys down, last last
  notesEl.addEventListener('pointerdown', e => { noteTap = noteAt(e); e.preventDefault(); e.stopPropagation(); });
  notesEl.addEventListener('pointermove', e => { if (noteTap >= 0) { const n = noteAt(e); if (n >= 0) noteTap = n; } });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { noteTap = -1; });
  const noteOf = e => /^(Digit|Numpad)[1-8]$/.test(e.code) ? +e.code.slice(-1) - 1 : -1;
  addEventListener('keydown', e => { const n = /^(play|build)$/.test(mode?.seat?.work?.kind) ? noteOf(e) : -1; if (n >= 0 && !noteKeys.includes(n)) noteKeys.push(n); });
  addEventListener('keyup', e => { const n = noteOf(e); noteKeys = noteKeys.filter(k => k !== n); });
  addEventListener('blur', () => { noteKeys = []; noteTap = -1; });
  function takeUp(W) {
    if (!mode.seat) sitHere();
    if (!mode.seat) return;
    if (mode.seat.cook?.hands) { toast('Your hands are full with the coffee.', 2); return; }
    endWork();
    Object.assign(mode.seat, { work: { t: 0, w: 0, ...W } });
    meDo.what = meDo.left = null; mode.wait = 0.3; noteKeys = []; noteTap = -1;
    wasA = wasAct = true; mode.wasJump = true;
  }
  // The sandwich as built goes to your hand (makings.js makeIt).
  function sandwich(b) {
    const had = pantry(state).usual?.name; if (!makeIt(state, b)) return;
    dressMine(state, SNACKS.mine); inHand('snack'); sound.pickup?.(); save();
    const n = pantry(state).usual.name;
    toast(`${n || called(b)}. ${HAND_KEY.snack} or L3 takes a bite.${n || had ? '' : ' If you make it again it wants a name: the bag has that.'}`, 4.5);
  }
  function endWork() {
    const W = mode?.seat?.work;
    if (!W) return;
    W.stop?.(); mode.seat.work = null; meDo.brew = null; fireKit.hide(); notesEl.style.display = 'none'; snap = true;
    if (footPitch < -0.6) mode.seat.rise = 0.7;
  }
  // A trail of your own (ownTrail.js): the spade's kickers, dug ahead of you the way you face, and your signs. ownTrail(what, at, r) has main.js draw what changed.
  function trailTiles(p) {
    const q = me.position, a = me.rotation.y, out = [], near = kickerBy(state, q.x, q.z), sign = signBy(state, q.x, q.z);
    const middle = K => [q.x + Math.sin(a) * (K.len / 2 + 1.5), q.z + Math.cos(a) * (K.len / 2 + 1.5)];
    if (state.tools?.spade) {
      if (near) out.push({ icon: '⛏️', name: 'Fill the kicker in', note: 'One of yours. The ground goes back as it was', go: () => startWork({ kind: 'own', at: [near.x, near.z], J: { tool: 'spade', strokes: 8, pay: 0, doing: 'Filling it in' } }, { finished: () => { const r = KICKERS[near.k].len; fillIn(state, near); ownTrail('ground', [near.x, near.z], r); toast('As if nobody had been here.', 3); save(); } }) });
      out.push({ icon: '⛏️', name: 'Dig a kicker', note: `Straight ahead of you, the way you face · ${kickers(state).length} of ${KICKERS_MOST} on this island`, go: () => openMenu('A kicker of your own', Object.entries(KICKERS).map(([k, K]) => {
        const [x, z] = middle(K), why = noKicker(state, k, x, z, a);
        return { label: K.name, note: why || `${US.gap(K.h)} high, ${K.says}`, go: () => {
          if (why) { toast(`${why}.`, 3); getOn(); return; }
          startWork({ kind: 'own', at: [q.x + Math.sin(a) * 1.6, q.z + Math.cos(a) * 1.6], stand: [q.x, q.z, a], J: { tool: 'spade', strokes: K.strokes, pay: 0, doing: 'Digging' } }, { finished: () => {
            if (!digOne(state, k, x, z, a)) return; ownTrail('ground', [x, z], K.len); sound.pickup?.(); toast(`${K.name}, dug. Give yourself a run at it.`, 4); save(); } });
        } };
      })) });
    }
    if (p.boards > 0 && !sign) out.push({ icon: '🪧', name: `Put up a sign ×${p.boards}`, note: 'Your own words, right in front of you, facing you', go: () => {
      const t = cleanSign(prompt(`What does it say? (${SIGN.long} letters)`, '')); if (!t) return;
      const x = q.x + Math.sin(a) * 1.5, z = q.z + Math.cos(a) * 1.5;
      if (world.blocked(x, z) || /water|road/.test(world.surfaceAt(x, z))) { toast('Not there: somewhere with ground to put a post in.', 3); return; }
      if (!putSign(state, t, x, z, a + Math.PI)) { toast(`${SIGN.most} signs is plenty for one island. Take one down first.`, 3); return; }
      ownTrail('signs'); sound.axe?.(); toast(`“${t}”`, 3); save();
    } });
    if (sign) out.push({ icon: '🪧', name: 'Take the sign down', note: `“${sign.t}”. The board goes back in the bag`, go: () => { takeSign(state, sign); ownTrail('signs'); sound.click?.(); save(); } });
    return out;
  }
  // The wheelbarrow, out in front of you by its handles, loaded with what you have; let go of, it waits where it stands.
  const barrowG = new THREE.Group(), barrowWheel = new THREE.Group(), barrowWood = new THREE.Group(), barrowKit = new THREE.Group(); barrowG.visible = false; let squeak = 0;
  { const tray = put(new THREE.CylinderGeometry(0.46, 0.28, 0.27, 4, 1, true).rotateY(Math.PI / 4), 0x3f7a5a, 0, 0.56, 0.84, barrowG); tray.scale.set(0.95, 1, 1.25); tray.material = new THREE.MeshLambertMaterial({ color: 0x3f7a5a, side: THREE.DoubleSide, flatShading: true });
    put(new THREE.BoxGeometry(0.38, 0.02, 0.5), 0x35684c, 0, 0.43, 0.84, barrowG);
    for (const e of [-1, 1]) { const h = put(new THREE.BoxGeometry(0.035, 0.035, 1.16), 0xb98a52, e * 0.19, 0.5, 0.73, barrowG); h.rotation.set(0.54, e * -0.14, 0, 'YXZ'); const l = put(new THREE.BoxGeometry(0.03, 0.36, 0.03), 0x4b5055, e * 0.2, 0.2, 0.62, barrowG); l.rotation.z = e * 0.12; }
    put(new THREE.TorusGeometry(0.17, 0.045, 6, 16).rotateY(Math.PI / 2), 0x232427, 0, 0, 0, barrowWheel); for (let i = 0; i < 3; i++) { const s = put(new THREE.BoxGeometry(0.02, 0.32, 0.03), 0xd8b23a, 0, 0, 0, barrowWheel); s.rotation.x = i * 1.047; } barrowWheel.position.set(0, 0.21, 1.3); barrowG.add(barrowWheel);
    for (let i = 0; i < 9; i++) { const l = put(new THREE.CylinderGeometry(0.035, 0.04, 0.62, 6).rotateX(Math.PI / 2), i % 2 ? 0x6b4a2f : 0x7d5a38, ((i % 4) - 1.5) * 0.1, 0.56 + (i >> 2) * 0.075, 0.84, barrowWood); l.rotation.y = (i % 3 - 1) * 0.12; }
    const roll = put(new THREE.CylinderGeometry(0.12, 0.12, 0.56, 10).rotateZ(Math.PI / 2), 0xb4532a, 0, 0.74, 0.66, barrowKit), bag = put(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 10).rotateZ(Math.PI / 2), 0xd9a441, 0, 0.74, 0.96, barrowKit); roll.castShadow = bag.castShadow = true; barrowG.add(barrowWood, barrowKit); scene.add(forFriends(barrowG)); }
  function takeBarrow(on) { pantry(state).pushing = on; if (!on) delete state.pantry.pushing; meDo.barrow = on; if (on) { gear.hand = null; barrowG.visible = true; } else { const x = barrowG.position.x - Math.cos(me.rotation.y) * 1.15, z = barrowG.position.z + Math.sin(me.rotation.y) * 1.15; if (!world.walkBlocked(x, z, ground(x, z), 0.3)) barrowG.position.set(x, ground(x, z), z); }      // let go, it stands to one side
    sound.click?.(); save(); }
  function barrowTick(dt) {
    if (!pushing(state)) { meDo.barrow = false; return; }
    if (mode?.kind !== 'foot') { if (mode?.kind !== 'camp') takeBarrow(false); return; }
    if (mode.seat || mode.pitch || mode.work || mode.play) { meDo.barrow = false; return; }
    meDo.barrow = true; barrowG.visible = true;
    const p = me.position, y = me.rotation.y, x = p.x + Math.sin(y) * 0.18, z = p.z + Math.cos(y) * 0.18, fx = x + Math.sin(y) * 1.2, fz = z + Math.cos(y) * 1.2, h = ground(x, z), rise = Math.atan2(ground(fx, fz) - h, 1.2), v = walker.speed || 0;
    barrowG.position.set(x, h, z); barrowG.rotation.set(0, y, 0); barrowG.rotateX(-rise + (v > 0.2 ? 0.05 : 0)); barrowWheel.rotation.x += v * dt / 0.21;
    barrowWood.children.forEach((l, i) => { l.visible = (state.wood || 0) > i * 4; }); barrowKit.visible = hasKit(state); barrowKit.position.y = (state.wood || 0) > 16 ? 0.1 : 0;
    if ((squeak += v * dt) > 1.32) { squeak = 0; sound.creak?.(0.25); }
  }
  // Smoke from a hot tent's pipe while it stands.
  const pipeAt = new THREE.Vector3();
  function hotPipe(dt) {
    const T = pitching.things.find(T => T.l === 'hot' && !T.out && T.t >= 6.9), m = T?.mesh ?? (shelters.hot.visible && shelters.hot.userData.up() ? shelters.hot : null); if (!m) return;
    if (Math.hypot(m.position.x - camera.position.x, m.position.z - camera.position.z) < 80) smoke.steam(m, m.localToWorld(pipeAt.set(0.42, 2.62, -0.72)), dt, 2.5);
  }
  function fireTiles() {
    const p = pantry(state), sit = mode?.seat ? '' : 'Sits you down: ', c = p.carved ?? {}, out = [], after = (l, k) => l[(l.indexOf(k) + 1) % l.length];
    if (p.barrow && mode?.kind === 'foot' && !mode.seat) out.push({ icon: '🛞', name: BARROW.name, note: pushing(state) ? 'Let go of it. It waits here' : 'Take it by the handles: the whole camp goes in it, and 36 armfuls of wood', on: pushing(state), go: () => { takeBarrow(!pushing(state)); } });
    if (!mode?.seat?.cook) for (const id of funOf(state)) out.push({ icon: FUN[id].icon, name: FUN[id].name, note: `${FUN[id].note}${funBest(state, id) ? `. Your best: ${pocketPlay.best(id)}` : ''}`, go: () => startSmall(pocketPlay[id]) });
    if (!mode?.seat?.cook) for (const id of ['sled', 'skates']) if (hasWinter(state, id)) {
      const q = mode ? me.position : bike, no = id === 'sled' ? snowAt(q.x, q.z) < SNOW : !world.WATERS.some((_, i) => world.iced(i));
      out.push({ icon: WINTER[id].icon, name: WINTER[id].name, note: no ? id === 'sled' ? 'It wants snow' : 'Nothing is frozen just now' : WINTER[id].note, go: !no && (() => startSmall(winterPlay[id])) });
    }
    if (hasWinter(state, 'shoes')) out.push({ icon: WINTER.shoes.icon, name: WINTER.shoes.name, note: p.shoesOff ? 'In the bag. Pick them to wear them when there is snow' : 'On your feet whenever there is snow. Pick them to leave them off', go: () => { p.shoesOff = !p.shoesOff; toast(p.shoesOff ? 'The snowshoes stay in the bag.' : 'The snowshoes go on when there is snow.', 2.5); save(); } });
    if (wingsOf(state).length > 1) out.push({ icon: '🪂', name: WINGS[wingOf(state)].name, note: `The wing you carry. Pick it for the next one: ${WINGS[after(wingsOf(state), wingOf(state))].name.toLowerCase()}`, go: () => { p.wing = after(wingsOf(state), wingOf(state)); toast(`${WINGS[p.wing].name}: ${(WINGS[p.wing].note ?? 'the one you started with').toLowerCase()}.`, 3); save(); } });
    for (const id of tunesOf(state)) out.push({ icon: TUNES[id].icon, name: TUNES[id].name, note: `${sit}${TUNES[id].note}`, go: () => takeUp({ kind: 'play', what: id, i: 0, n: 0, stroke: 0, folk: [], view: [0.45, 0.16, 2.1, -0.1, 0.72, 0.1] }) });
    if (p.smores > 0) {
      const why = state.bite > 0 ? `Finish the ${(SNACKS[state.now.snack] ?? SNACKS.clif).name} first` : coals() ? '' : 'It takes a fire that is going, or a twig stove';
      out.push({ icon: '🍡', name: `Toast a marshmallow ×${p.smores}`, note: why || `${sit}over the coals, and off when it looks right to you`, go: !why && (() => takeUp({ kind: 'toast', back: 1, cook: 0, view: [-0.95, 0.2, 1.5, 0, 0.62, 1.05] })) });
    }
    if (mode?.kind === 'foot' && !mode.seat && !mode.para) out.push(...trailTiles(p));
    const full = state.bite > 0 ? `Finish the ${(SNACKS[state.now.snack] ?? SNACKS.clif).name} first` : '';
    if (p.corn > 0) {
      const why = full || (coals() ? '' : 'It takes a fire that is going, or a twig stove');
      out.push({ icon: '🌽', name: `Corn on the coals ×${p.corn}`, note: why || `${sit}four sides, and you turn it`, go: !why && (() => takeUp({ kind: 'corn', back: 1, corn: freshCorn(), view: [-0.95, 0.2, 1.5, 0, 0.62, 1.05] })) });
    }
    if (p.makings > 0) {
      out.push({ icon: '🥪', name: `Build a sandwich ×${p.makings}`, note: full || `${sit}pick the bread, what goes in, and up to three things on top`, go: !full && (() => takeUp({ kind: 'build', b: freshBuild(), i: 0, shut: 0, view: [0.35, 0.95, 1.0, 0, 0.72, 0.3] })) });
      if (p.usual) out.push({ icon: '🥪', name: `The usual: ${usualName(state)}`, note: full || called(p.usual), go: !full && (() => { endWork(); sandwich({ ...p.usual }); }) });
    }
    if (p.usual) out.push({ icon: '✏️', name: p.usual.name ? 'Rename your sandwich' : 'Name your sandwich', note: called(p.usual), go: () => { const n = prompt('What is this one called?', p.usual.name ?? ''); if (n !== null) { nameIt(state, n); dressMine(state, SNACKS.mine); toast(p.usual.name ? `From now on it is the ${p.usual.name}.` : 'No name, then.', 3); save(); } } });
    if (p.pie) out.push({ icon: '🥧', name: 'Cut the pie', note: full || `${p.pie.squashed ? 'It got squashed on the way. ' : ''}A slice for you and one each for whoever is here. The rest goes in the bag`, go: !full && (() => {
      const folk = byYou(), flat = p.pie.squashed, n = cutPie(state, folk.length); if (n < 0) return;
      endWork();
      for (const r of folk.slice(0, n)) r.gest = 'nod';
      const who = folk.slice(0, n).map(r => r.name).join(', ').replace(/, ([^,]*)$/, ' and $1'); sound.pickup?.(); inHand('snack'); save();
      toast(`${flat ? 'It’s more of a crumble now. ' : ''}${n ? `A slice for you, and one for ${who}.` : 'A slice for you.'} ${PIE.slices - 1 - n} more in the bag.`, 5);
    }) });
    const tapes = tapesOf(state);
    if (tapes.length) {
      const on = music.taping(), now = tapeIn(state);
      out.push({ icon: '📼', name: on ? 'Take the tape off' : `Play ${TAPES[now].name.replace(/^The /, 'the ')}`, note: on ? TAPES[now].name : 'In one ear. It goes on while you ride', go: () => { sound.click?.(); music.tape(on ? null : TAPES[now].side); if (!on) toast(`${TAPES[now].name}.`, 3); } });
      if (tapes.length > 1) out.push({ icon: '📼', name: 'Turn to another tape', note: `Next: ${TAPES[after(tapes, now)].name} · you have ${tapes.length} of ${Object.keys(TAPES).length}`, go: () => { p.tape = after(tapes, now); sound.click?.(); if (music.taping()) music.tape(TAPES[p.tape].side); toast(`${TAPES[p.tape].name}.`, 3); save(); } });
    }
    if (p.knife) for (const [id, K] of Object.entries(CARVINGS)) {
      const mine = LOCAL_IDS.find(k => LOCALS[k].isle === MAP_ID);
      if (id === 'bird' ? !mine || c.birds?.includes(MAP_ID) : c[id]) continue;
      out.push({ icon: K.icon, name: `Carve ${id === 'bird' ? 'a small bird' : K.one}`, note: !woodsHere() ? 'No sticks here, and no wood in the bag' : id === 'bird' ? `${sit}${LOCALS[mine].name}, which lives only here · ${c.birds?.length ?? 0} of ${LOCAL_IDS.length} islands' birds carved` : `${sit}${K.note}`,
        go: woodsHere() && (() => takeUp({ kind: 'carve', view: [0.4, 0.3, 1.05, 0, 0.56, 0.28], what: id, u: half[id + (id === 'bird' ? MAP_ID : '')] ?? 0, name: id === 'bird' ? LOCALS[mine].name : K.name })) });
    }
    const kinds = stovesOf(state), lamps = lampsOf(state);
    if (kinds.length > 1 && !mode?.seat?.cook) out.push({ icon: '♨️', name: STOVES[burnerOf(state)].name, note: `The stove you use. Pick it for the next one: ${STOVES[after(kinds, burnerOf(state))].name.toLowerCase()}`, go: () => { p.burner = after(kinds, burnerOf(state)); if (mode.seat?.stove) brewKit.burner(p.burner); sound.click?.(); toast(`${STOVES[p.burner].name}.`, 2); save(); } });
    if (lamps.length > 1) out.push({ icon: '🏮', name: LAMPS[lampOf(state)].name, note: `The one you put down in camp. Pick it for the next one: ${LAMPS[after(lamps, lampOf(state))].name.toLowerCase()}`, go: () => { p.lamp = after(lamps, lampOf(state)); sound.click?.(); toast(`${LAMPS[p.lamp].name}.`, 2); save(); } });
    return out;
  }
  const earOf = r => { const c = camera.position, dx = r.at.walk[0] - c.x, dz = r.at.walk[1] - c.z, d = Math.hypot(dx, dz) || 1, e = camera.matrixWorld.elements; return { pan: Math.max(-0.8, Math.min(0.8, (dx * e[0] + dz * e[2]) / d)), dist: d }; };
  const JOINS = ['Oh, keep going.', 'I know this one. I don’t, but I know it.', 'Go on, I’ll hum.', 'That one’s nice.', 'Wait, wait. Like this?'];
  // A note or a chord goes: the sound, and whoever has joined in.
  function noteOut(W) {
    const i = W.i;
    W.n++; buzz(0.04, 0.12, 40);
    if (W.what === 'harp') { W.stop?.(); W.stop = sound.reed?.(HARP[i]); }
    else { W.down = !W.down; W.stroke = 1; W.next = W.t + (W.down ? 0.72 : 0.48); sound.strings?.(W.down ? CHORDS[i].notes : [...CHORDS[i].notes].reverse(), { vol: W.down ? 1 : 0.6, gap: W.down ? 0.03 : 0.018 }); }
    const near = byYou();
    W.folk = W.folk.filter(r => near.includes(r));
    if (W.n >= JOIN * (W.folk.length + 1)) { const r = near.find(q => !W.folk.includes(q)); if (r) { W.folk.push(r); r.gest = 'nod'; toast(`${r.name}: “${JOINS[(r.i ?? 0) % JOINS.length]}”`, 4); } }
    W.folk.forEach((r, k) => { const a = answer(W.what, i, Math.random()); if (!a) return; const to = { ...earOf(r), at: a.at + 0.09 * k }; if (((r.i ?? 0) + k) % 3 === 1) sound.strings?.([a.hz], to); else sound.hum?.(a.hz > 520 ? a.hz / 2 : a.hz, 1, to); });
  }
  function handsFrame(dt, aim, bagKey) {
    const s = mode.seat, W = s.work, X = actKey(aim), P = pantry(state), away = `${aim.pad ? '✕' : 'Space'} puts it away`, fire = aim.r2 || mouseHeld || aim.use || aim.act;
    W.t += dt; W.w = Math.min(1, W.w + dt * 4); meDo.what = meDo.left = null; meDo.lift = meDo.liftL = 0;
    const ready = (mode.wait -= dt) <= 0, held = ready && fire, press = held && !W.was;
    if (ready) W.was = fire;
    let over = ready && aim.jump && !mode.wasJump, say = '', o = null;
    me.updateMatrixWorld();
    const mouth = dressed ? dressed.mouth.clone().applyMatrix4(dressed.body.matrix) : new THREE.Vector3(0, 1.1, 0), lap = new THREE.Vector3(-0.02, mouth.y - (fp() ? 0.34 : 0.27), mouth.z + (fp() ? 0.4 : 0.27));
    if (W.kind === 'play') {
      const to = toward(aim.x, aim.y), key = noteTap >= 0 ? noteTap : noteKeys.at(-1) ?? -1, on = ready && (key >= 0 || fire), was = W.i;
      if (key >= 0) W.i = key; else if (to >= 0) W.i = to;
      if (on && (!W.on || W.what === 'harp' && W.i !== was || W.what === 'uke' && (W.t > W.next || key >= 0 && W.i !== was))) noteOut(W);
      if (!on && W.on) { W.stop?.(); W.stop = null; if (W.what === 'uke') W.down = false; }
      W.on = on; W.blown = (W.blown || 0) + ((on ? 1 : 0) - (W.blown || 0)) * (1 - Math.exp(-10 * dt)); W.stroke = Math.max(0, W.stroke - dt * 5);
      W.at = (W.at ?? W.i) + (W.i - (W.at ?? W.i)) * (1 - Math.exp(-16 * dt));
      o = fireKit.play(W.what, { mouth, blown: W.blown, i: W.what === 'harp' ? W.at : W.i, stroke: W.stroke, down: W.down, w: W.w, t: W.t, eyes: fp() });
      const keys = TUNES[W.what].keys, html = keys.map((k, i) => `<div data-n="${i}" style="min-width:${W.what === 'uke' ? 50 : 40}px;height:44px;padding:0 4px;border-radius:9px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:${i === W.i ? on ? '#a16207' : '#4a3f12' : '#2b2b30'};border:2px solid ${i === W.i ? '#facc15' : '#45454c'}">${k}</div>`).join('');
      if (html !== W.html) notesEl.innerHTML = W.html = html;
      notesEl.style.display = 'flex';
      say = `${TUNES[W.what].name}${W.folk.length ? ` · with ${W.folk.map(r => r.name).join(' and ')}` : ''} · ${aim.pad ? `the left stick picks, R2 ${W.what === 'harp' ? 'blows' : 'strums'}` : fingers() ? 'tap one' : '1 to 8'} · ${away}`;
    } else if (W.kind === 'corn') {
      const at = coals(), C = W.corn;
      if (!at && !W.off) { over = true; toast('The fire has gone down.', 2.5); }
      if (press && !W.off && W.back < 0.3) { if (cornReady(C)) W.off = true; else { cornTurn(C); sound.shave?.(); buzz(0.05, 0.12, 50); } }
      W.back = Math.max(0, Math.min(1, W.back + dt * (W.off ? 2 : -1.3)));
      if (!W.off && W.back < 0.2 && cornCook(C, dt)) { sound.sizzle?.(); buzz(0.05, 0.2, 80); }
      const from = new THREE.Vector3(-0.2, mouth.y - 0.4, mouth.z + 0.36), to = at ? me.worldToLocal(new THREE.Vector3(at.x, ground(at.x, at.z) + at.up + 0.34, at.z)) : W.to;
      if (at) to.z -= 0.22;
      if (to) { W.to = to; const d = to.clone().sub(from); to.copy(from).add(d.clampLength(0.5, 2.3)); o = fireKit.corn({ from, to, corn: C, back: W.back, w: W.w }); }
      const side = C.sides[C.down], good = C.sides.filter(t => t >= CORN.gold).length, key = fingers() ? 'Act' : aim.pad ? 'R2' : 'F';
      say = `Corn: ${good} of 4 sides done · ${side < CORN.gold ? 'this one is cooking' : side < CORN.black ? 'this one is gold' : 'this one is going black'} · ${key} ${cornReady(C) ? 'takes it off' : 'turns it'} · ${away}`;
      if (W.off && W.back >= 1) {
        const id = cornAs(C); P.corn--; state.now.snack = id; state.bite = 1; endWork(); inHand('snack'); save();
        toast(`${id === 'corn' ? 'Corn, gold all the way round.' : 'Corn, a bit black. It still tastes like summer.'} ${HAND_KEY.snack} or L3 takes a bite.`, 4); return;
      }
    } else if (W.kind === 'build') {
      const list = choices(W.b), key = noteTap >= 0 ? noteTap : noteKeys.at(-1) ?? -1, to = toward(aim.x, aim.y);
      if (to >= 0 && to < list.length) W.i = to;
      W.i = Math.min(W.i, list.length - 1);
      if (!W.shut && ready && (key >= 0 && key < list.length && !W.keyed || press)) {
        if (key >= 0) W.i = key;
        const id = list[W.i][0], done = putIn(W.b, id); W.i = 0; W.html = null;
        if (id !== 'done') sound.shave?.(); buzz(0.04, 0.12, 40); if (done) W.shut = 0.01;
      }
      W.keyed = key >= 0;
      if (W.shut) { W.shut = Math.min(1, W.shut + dt * 2.2); notesEl.style.display = 'none'; if (W.shut >= 1 && (W.end = (W.end ?? 0.35) - dt) <= 0) { const b = W.b; endWork(); sandwich(b); return; } }
      else {
        const now = choices(W.b), html = now.map(([, n, c], i) => `<div data-n="${i}" style="min-width:58px;height:48px;padding:0 6px;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-size:12px;background:${i === W.i ? '#4a3f12' : '#2b2b30'};border:2px solid ${i === W.i ? '#facc15' : '#45454c'}"><i style="width:16px;height:10px;border-radius:3px;margin-bottom:3px;background:#${c.toString(16).padStart(6, '0')}"></i>${n}</div>`).join('');
        if (html !== W.html) notesEl.innerHTML = W.html = html;
        notesEl.style.display = 'flex';
      }
      o = fireKit.build(W.b, { lap, w: W.w, shut: W.shut });
      say = `${!W.b.bread ? 'Which bread?' : !W.b.fill ? 'What goes in it?' : W.shut ? called(W.b) : `${called(W.b)}. Anything on top?`}${W.shut ? '' : ` · ${aim.pad ? 'the left stick picks, R2 puts it on' : fingers() ? 'tap one' : `1 to ${choices(W.b).length}`} · ${away}`}`;
    } else if (W.kind === 'toast') {
      const fork = hasCarved(state, 'fork'), at = coals(), burning = alight(W.cook, fork);
      if (!at && !W.off) { over = true; toast('The fire has gone down.', 2.5); }
      if (!W.off && (press && W.cook > 0.5 || W.cook >= TOAST.burnt)) W.off = true;
      W.back = Math.max(0, Math.min(1, W.back + dt * (W.off ? 2 : -1.3)));
      if (!W.off && W.back < 0.2) { const was = W.cook; W.cook += dt; if (was < 4 && W.cook >= 4) sound.sizzle?.(); if (!alight(was, fork) && alight(W.cook, fork)) { sound.lighter?.(); buzz(0.2, 0.4, 160); } }
      const from = new THREE.Vector3(-0.2, mouth.y - 0.4, mouth.z + 0.36), to = at ? me.worldToLocal(new THREE.Vector3(at.x, ground(at.x, at.z) + at.up + 0.5, at.z)) : W.to;
      if (at) to.z -= 0.3;                             // over the near edge, out of the flames
      if (to) { W.to = to; const d = to.clone().sub(from); to.copy(from).add(d.clampLength(0.5, 2.3)); o = fireKit.toast({ from, to, t: W.cook, lit: burning && W.back < 0.7, back: W.back, w: W.w, now: W.t, fork }); }
      const look = burning ? 'it has caught fire' : W.cook < 3 ? 'still white' : W.cook < TOAST.gold ? 'going pale' : toastAt(W.cook, fork) === 'smore' ? W.cook > TOAST.brown ? 'gold, and holding' : 'gold' : 'going dark';
      say = `Marshmallow: ${look} · ${fingers() ? 'Act' : aim.pad ? 'R2' : 'F'} takes it off · ${away}`;
      if (W.off && W.back >= 1) {
        const id = toastAt(W.cook, fork); P.smores--; state.now.snack = id; state.bite = 1; endWork(); inHand('snack'); save();
        toast(`${id === 'smore' ? "A s'more, gold all round." : id === 'smorepale' ? "A s'more, a pale one. The chocolate is still cold." : "A s'more, black outside. Some people like them this way."} ${HAND_KEY.snack} or L3 takes a bite.`, 4); return;
      }
    } else {
      const K = CARVINGS[W.what], isle = W.what === 'bird' ? MAP_ID : '', done = W.u >= 1;
      const going = held && !done;
      if (going) {
        const was = W.cut || 0; W.cut = was + dt / 0.85; W.u = Math.min(1, W.u + dt / K.secs); half[W.what + isle] = W.u;
        if (Math.floor(W.cut) !== Math.floor(was)) { sound.shave?.(); buzz(0.03, 0.14, 60); }
        if (W.u >= 1) { delete half[W.what + isle]; carve(state, W.what, MAP_ID); W.end = 4; const n = carvedOf(state).birds?.length; sound.pickup?.(); toast(W.what === 'bird' ? `${W.name}, in wood. ${n} of ${LOCAL_IDS.length} islands' birds carved.` : `${K.one[0].toUpperCase()}${K.one.slice(1)}. ${K.note}.`, 4.5); save(); }
      }
      if (done && (W.end -= dt) <= 0) { endWork(); return; }
      o = fireKit.whittle(W.what, W.u, { lap, stroke: (W.cut || 0) % 1, going, w: W.w, t: W.t });
      say = done ? W.name : `Carving ${W.what === 'bird' ? `a bird: ${W.name}` : K.one} · ${Math.round(W.u * 100)}% · hold ${fingers() ? 'Act' : aim.pad ? 'R2' : 'F'} to carve · ${away}`;
    }
    if (o) { brewing.lean = o.lean; brewing.down = W.what === 'harp'; for (const h of [1, -1]) { brewing[h].at.copy(o[h].at); brewing[h].w = o[h].w; } meDo.brew = brewing; }
    if (fp() && !/toast|corn/.test(W.kind) && W.t < 1.2 && camAt.idle > 0.1) { const k = 1 - Math.exp(-4 * dt); footPitch += (-0.55 - footPitch) * k; }
    panel.textContent = say; panel.style.display = cellUI.up ? 'none' : 'block';
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = bagKey; mode.wasJump = !!aim.jump; mode.wasR2 = aim.r2; mode.wasUse = aim.use; mode.wasR3 = aim.r3; mode.wasDpx = aim.dpx;
    if (over) endWork();
  }
  function seatFrame(dt, aim, bagKey, mateBy = null, offered = null) {
    const s = mode.seat, p = me.position, k = dressed?.k ?? 1;
    s.t += dt;
    // Looking round: either stick, J L I K or the mouse; the body stays facing where you sat.
    lookAbout({ ...aim, rx: Math.max(-1, Math.min(1, (aim.rx || 0) + aim.x)), ry: Math.max(-1, Math.min(1, (aim.ry || 0) - (aim.pad ? aim.y : 0))) }, dt);
    if (!s.bench) p.y = ground(p.x, p.z);
    meDo.moving = 0;
    s.yaw ??= me.rotation.y;
    // A rocking chair rocks, and you with it: about the ground under you, slower in first person's eyes than it looks. Still while your hands are busy.
    if (CHAIRS[s.chair]?.rocks) { me.rotation.order = chairG.rotation.order = 'YXZ'; s.rock = (s.rock ?? 0) + ((s.work || s.cook?.hands ? 0 : 1) - (s.rock ?? 0)) * (1 - Math.exp(-1.5 * dt)); me.rotation.x = chairG.rotation.x = s.rock * (0.075 * Math.sin(s.t * 1.9) - 0.03); } else chairG.rotation.x = 0;
    // R3, C or the View button: first person and back, for as long as you sit here (it starts as the setting says). (Finn, 2026-12-22:
    // "more zoomed out from third person, and then have the option to pop into first person".)
    if (aim.r3 && !mode.wasR3 && !(mode.wait > 0)) {
      s.first = !fp(); snap = true; keepSeatView(s.first);
      if (!s.first) me.rotation.y = chairG.rotation.y = s.yaw;     // facing as you sat down
    }
    const c = footCam, fx = Math.sin(c), fz = Math.cos(c);
    if (fp()) {
      chairG.rotation.y = c;
      seatEyes(c, footPitch - 0.2, dt);
    } else {
      // Well back, so the place you sat down in is in the picture; nearer where a wall, a trunk or a bank is in the way (behind,
      // footwork.js). The couch is against the wall: the camera is out in the yard, looking back at you.
      let yaw = c, g = footPitch * 0.8 - 0.17, far = SEAT_BACK, side = 0.45, up = 1.45, ahead = 0;
      const H = s.cook?.hands ? s.cook : s.work;
      if (H) {                                       // close in front, looking at what your hands are doing; the stick still looks round
        const V = H.view ?? [0.12, 0.42, 1.3, -0.08, 0.46, 0.45];
        const first = H.from == null;
        if (first) { H.from = [c, footPitch]; snap = true; }
        // Round to whichever side nobody is stood in the way of, and round again when somebody comes to stand there.
        const near = byYou(), room = a => Math.min(9, ...near.map(r => { const dx = r.at.walk[0] - p.x, dz = r.at.walk[1] - p.z, x = Math.sin(s.yaw + a), z = Math.cos(s.yaw + a), l = Math.max(0, Math.min(V[2] + 0.5, dx * x + dz * z)); return Math.hypot(dx - l * x, dz - l * z); }));
        if (first || room(H.side) < 0.7) { const ways = [V[0], -V[0], V[0] + 0.7, -V[0] - 0.7, V[0] + 1.4, -V[0] - 1.4]; H.side = ways.find(a => room(a) > 0.85) ?? ways.reduce((m, a) => room(a) > room(m) ? a : m); }
        H.round = first ? H.side : H.round + (H.side - H.round) * Math.min(1, dt * 2.5);
        yaw = s.yaw + (c - H.from[0]) + H.round + Math.PI; g = (footPitch - H.from[1]) * 0.8 - (s.couch ? V[1] + 0.33 : V[1]); [far, side, up, ahead] = V.slice(2);
      } else if (s.couch) {
        const out = me.rotation.y;
        footCam = out + Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(footCam - out), Math.cos(footCam - out))));
        yaw = footCam + 0.45 + Math.PI; far = COUCH_BACK; side = 0; up = 1;      // off to one side of the fire drum, so the flames aren't in the way
      }
      const lx = Math.sin(yaw), lz = Math.cos(yaw), at = { x: p.x - lz * side + Math.sin(s.yaw) * ahead, y: p.y + up, z: p.z + lx * side + Math.cos(s.yaw) * ahead }, q = behind(at, yaw, g, far, camFree);
      follow(q.x, q.y, q.z, new THREE.Vector3(q.x + lx * Math.cos(g) * 6, q.y + Math.sin(g) * 6, q.z + lz * Math.cos(g) * 6), dt);
      me.visible = q.far > 0.95 || !!gliding;
    }
    if (s.couch) {                                   // the fire drum; △ held lets the evening go by, half an hour a second, up to bed time
      fireTick(s.t, 1, true, nightNow());
      if (aim.b && !s.work && state.settings.daynight && !sleepy(state.clock, true, state.year)) state.clock = Math.min(nightHours(state.year).bed, state.clock + dt * 0.5);
    }
    if (s.camp) {                                    // sat in camp: △ held lets the evening go by, and at bed time it turns in
      s.held = (aim.act && wasAct || aim.b) && !mateBy && !offered && !s.work ? (s.held || 0) + dt : 0;
      if (s.held > 0.35 && state.settings.daynight && !sleepy(state.clock, true, state.year)) state.clock = Math.min(nightHours(state.year).bed, state.clock + dt * 0.5);
    }
    // An AeroPress or a pour over: the kettle, the plunger and your hands, as far as it has got (brewing.js).
    if (s.cook?.hands) handBrew(s.cook, dt); else if (!s.work) meDo.brew = null;
    if (s.rise > 0) { s.rise -= dt; if (fp()) footPitch += (-0.05 - footPitch) * (1 - Math.exp(-6 * dt)); }
    // The stove: steam off whatever is hot (a pour over's cone once the water is on it), gone off down the wind, and done after its time.
    if (s.stove && s.cook && !s.cook.fire) smoke.steam(stove, stove.localToWorld(hotAt.copy(brewKit.out.hot)), dt, Math.min(1, s.cook.t / 2) * (s.cook.hands ? 0.8 : 1.3));
    if (s.cook?.fire) {                 // the stick held out over the fire, the fish browning
      const { x: fx, z: fz, up } = s.cook.fire, u = s.cook.t / s.cook.T;
      spit.position.set(fx + (p.x - fx) * 0.35, ground(fx, fz) + up + 0.55, fz + (p.z - fz) * 0.35);
      spit.rotation.y = Math.atan2(fx - p.x, fz - p.z);
      spitFish.material.color.setHex(u < 0.5 ? 0xb8c4cc : u < 0.9 ? 0xc79a5a : 0x8a5a2b);
    }
    // The beans are ground before anything goes on the stove; the moka pot then looks after itself.
    if (s.cook?.grind > 0) {
      if ((s.cook.grind -= dt) <= 0) {
        brewKit.show(s.cook.what);
        if (s.cook.byHand && !BREWERS[s.cook.what].sand) sound.kettle?.(BREWERS[s.cook.what].time * s.cook.slow * BREWERS[s.cook.what].steps[0][1]);
        else { s.cook.hands = false; meDo.brew = null; snap = true; if (footPitch < -0.6) s.rise = 0.7; }
      }
    } else if (s.cook && (s.cook.t += dt) >= s.cook.T) {
      const what = s.cook.what, fire = s.cook.fire;
      if (s.cook.hands) { snap = true; brewKit.done(); if (footPitch < -0.6) s.rise = 0.7; }   // the view back behind you, or up again
      s.cook = null; spit.visible = false; meDo.brew = null;
      if (cook(state, what, { fire })) {
        if (panFor(what) && fire && !s.stove) stove.visible = false;
        if (BREWERS[what]) skill('coffee'); else if (fire) skill('cook');
        inHand(BREWERS[what] || COFFEES[what] ? 'coffee' : 'snack');
        if (BREWERS[what] || COFFEES[what]) hotMug = 75;
        const wild = recipeOf(what), folk = what === 'stew' ? byYou() : [], given = what === 'stew' ? stewOut(state, folk.length) : 0;
        for (const r of folk.slice(0, given)) r.gest = 'nod';
        toast(what === 'stew' ? `Stew. ${given ? `A bowl for you, and one for ${folk.slice(0, given).map(r => r.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}${given < BOWLS - 1 ? '. The rest is in the bag' : ''}` : 'One bowl for you, and three in the bag for later'}. ${aim.pad ? 'L3' : 'Y'} takes a bite.` : wild ? `${wild.name}. ${wild.say} ${aim.pad ? 'L3' : wild.sips ? 'T' : 'Y'} takes a ${wild.sips ? 'sip' : 'bite'}.` : BREWERS[what] ? `${what === 'coffee' ? "Coffee's" : `${COFFEES[BREWERS[what].makes].name}'s`} ready, in the mug. ${aim.pad ? 'L3' : 'T'} takes a sip.` : what === 'fish' ? `The fish is done, crisp off the ${fire && !state.pantry?.skillet ? 'stick' : 'pan'}. ${aim.pad ? 'L3' : 'Y'} takes a bite.` : `${SNACKS[what].name}, hot from the pot. ${aim.pad ? 'L3' : 'Y'} takes a bite.`, 3.5);
        save();
      }
    }
    // The two buttons every seat has, down where the action button's words are: for a while after you sit down or change the view, and again
    // when you press something. (On touch the buttons say so themselves.)
    const X = actKey(aim), bed = s.camp && bedtime(), ask = offered ? [X, `Take ${offered.o.label[0].toLowerCase()}${offered.o.label.slice(1)}`] : mateBy ? [X, `Talk to ${mateBy.r.name}`] : null;
    if (bed !== s.bed) { s.bed = bed; s.told = 0; }
    seatWords(dt, aim, s, bagKey, !s.work && !s.cook?.hands && !cellUI.up, ask, (s.camp || s.couch) && !s.cook && state.settings.daynight ? [aim.pad || fingers() ? s.camp ? X : aim.pad ? '△' : 'Wait' : s.camp ? 'E' : 'F', bed ? 'Turn in' : 'Hold to pass the evening'] : null, [aim.pad ? '✕' : 'Space', 'Get up']);
    if (s.work) { handsFrame(dt, aim, bagKey); return; }
    // Words over it only while something cooks; the rest is what is in the picture.
    panel.textContent = !s.cook ? '' : `${s.cook.grind > 0 ? 'Grinding the beans' : BREWERS[s.cook.what] ? `${BREWERS[s.cook.what].name}: ${brewStep(s.cook.what, s.cook.t / s.cook.T) && BREWERS[s.cook.what].steps.find(q => q[0] === brewStep(s.cook.what, s.cook.t / s.cook.T)[0])[2]}` : `${(SNACKS[s.cook.what] ?? COFFEES[s.cook.what]).name} cooking`}… ${Math.ceil(s.cook.T - s.cook.t)} s`;
    panel.style.display = cellUI.up || !s.cook ? 'none' : 'block';
    const act = aim.act && !wasAct, up = aim.a && !wasA, play = gear.hand === 'kendama' && !s.cook && ((aim.r2 && !mode.wasR2) || (aim.use && !mode.wasUse));   // sat down with the kendama in hand: up you get, and play
    mode.wasR2 = aim.r2; mode.wasUse = aim.use;
    if (aim.pad && aim.dpx < 0 && !(mode.wasDpx < 0) && phone && !s.cook?.hands) { mode.wasDpx = aim.dpx; phone(); return; }
    mode.wasDpx = aim.dpx;
    mode.wasR3 = aim.r3;
    if (play) mode.asked = true;
    if ((mode.wait -= dt) > 0) { wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = bagKey; return; }
    if (mode.asked) { mode.asked = false; standUp(); useHand(); return; }
    if (act && offered) { if (offered.v) offered.v.pending = null; else round.o = null; takeRound(offered.r, offered.o, offered.v); }
    else if (act && speech.more(!mateBy)) speech.next();
    else if (act && mateBy) talkWith(mateBy.r);
    else if (act && s.camp && bedtime()) { if (s.cook) toast('Something is on the stove: it is done in a moment.', 2); else { wasA = wasAct = true; turnIn(); return; } }
    else if (up) { if (s.cook) toast('Something is on the stove: it is done in a moment.', 2); else standUp(); }
    else if (bagKey && !wasBag) openBag();
    wasA = aim.a; wasB = aim.b; wasAct = aim.act; wasBag = bagKey;
    mode.wasJump = !!aim.jump;
  }

  // Rolling one (from the bag): a cigarette from tobacco and a paper, a joint from weed (ground, or picked apart by hand), or
  // a bowl packed in the pipe. The hands work at it for a few seconds; then it goes in the bag, and you are on foot again.
  function startRoll(what, size) {
    const why = canRoll(state, what, size);
    if (why) { toast(why + '.', 3); return; }
    const at = me.position.clone(), yaw = me.rotation.y, seat = mode?.seat ?? null;
    getOff('roll', { t: 0, what, size, T: rollTime(state, what), seat });
    stand(at.x, at.z, yaw);
    if (seat) { meDo.sit = true; meDo.seatY = seat.couch ? COUCH_Y : seat.tub ? TUB_Y : (seat.seatY ?? (seat.bench ? BENCH_Y : seat.chair ? CHAIRS[seat.chair].seat : SIT_GROUND)); if (seat.chair) chairG.visible = true; if (seat.couch) fireG.visible = true; }   // rolled sat where you are
    bar.style.display = 'block'; fill.style.width = '0%';
  }
  function rollFrame(dt) {
    mode.t += dt;
    const k = Math.min(1, mode.t / mode.T), p = me.position, yaw = me.rotation.y, e = eye();
    meDo.what = null;
    mode.steps ??= rollSteps(mode.what, mode.size);
    meDo.roll = { what: mode.what, long: SMOKES[rolledAs(mode.what, mode.size)].long ?? 1, steps: mode.steps, k, t: mode.t, tip: mode.tip ??= pantry(state).tips > 0 };
    fill.style.width = `${k * 100}%`;
    const name = { rollie: 'Rolling a cigarette', joint: 'Rolling a joint', spliff: 'Rolling a spliff', bowl: 'Packing a bowl', cob: 'Packing the cob pipe', briar: 'Packing the briar' }[mode.what];
    panel.textContent = `${name}: ${ROLL_SAY[rollStep(mode.steps, k)[0]].toLowerCase()}…`;
    // Close in on the hands: from the eyes in first person, else over the shoulder a metre off.
    const kk = dressed?.k ?? 1, hands = rollG.visible ? rollG.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(p.x + Math.sin(yaw) * 0.32 * kk, p.y + 1.2 * kk, p.z + Math.cos(yaw) * 0.32 * kk);
    if (fp()) follow(e.x, e.y, e.z, hands, dt, true);
    else follow(p.x + Math.sin(yaw + 0.4) * 1.05, p.y + 1.5 * kk, p.z + Math.cos(yaw + 0.4) * 1.05, hands, dt);   // in front, a little to the side, looking down at the hands
    if (k >= 1) {
      const made = mode.what, what = rolledAs(made, mode.size);
      rollUp(state, made, mode.size);
      meDo.roll = null;
      (state.now.want ??= {}).smoke = what;              // the one just rolled is the one lit next
      if (state.cig > 0 && state.now.smoke !== what) { state.cig = 0; toast('Put out the other one.', 2); }
      const seat = mode.seat;
      getOn();
      if (seat) resit(seat);
      holding = upNext = 'smoke';
      toast(`${made === 'bowl' ? 'Packed a bowl' : SMOKES[made]?.tobacco ? `Packed ${SMOKES[made].one}` : made === 'rollie' ? 'Rolled a cigarette' : `Rolled ${SMOKES[what].one}`}${made === 'rollie' || SMOKES[made]?.tobacco ? '' : ` of ${strainOf(state).name}`}. ${aim0()} lights it.`, 4);
      save();
    }
  }
  const aim0 = () => 'N or L3';

  // The bag: a grid of tiles, four across. Things you have none of are greyed, with what it would take.
  const bagEl = document.createElement('div');
  const bagBar = document.createElement('footer');   // its legend, along the foot of the screen as the parts screen's is (index.html)
  bagEl.id = 'bag'; bagBar.id = 'baglegend'; bagBar.className = 'legend';
  document.body.append(bagEl, bagBar);
  const bagShow = on => { bagEl.style.display = bagBar.style.display = on ? 'flex' : 'none'; };
  // A tile can be tapped or clicked: once picks it (its note shows), again uses it. A drag still scrolls a full bag.
  let bagTap = null, bagPress = null, bagDo = null;   // bagDo: a button of the legend's, clicked or tapped: 'use', 'carry' or 'close'
  bagBar.addEventListener('click', e => { if (mode?.bag) bagDo = e.target.closest?.('[data-do]')?.dataset.do ?? null; });
  bagEl.addEventListener('click', e => { if (mode?.bag) bagDo = e.target.closest?.('[data-do]')?.dataset.do ?? bagDo; });
  bagEl.addEventListener('pointerdown', e => { const tile = e.target.closest?.('[data-i]'); bagPress = tile ? { id: e.pointerId, x: e.clientX, y: e.clientY, i: +tile.dataset.i } : null; });
  bagEl.addEventListener('pointerup', e => { if (bagPress && e.pointerId === bagPress.id && Math.hypot(e.clientX - bagPress.x, e.clientY - bagPress.y) < 10 && mode?.bag) bagTap = bagPress.i; bagPress = null; });
  // The camera from the bag: first person from where you stand (the walker hidden), and back on foot where you finish.
  function cameraOut(opts) {
    me.visible = false;
    const ok = takeCamera({ x: me.position.x, z: me.position.z, yaw: footCam }, at => {
      me.visible = true;
      if (mode?.kind !== 'foot') return;
      if (at) { me.position.set(at.x, ground(at.x, at.z), at.z); me.rotation.y = footCam = at.yaw; }
      mode.wait = 0.3;
    }, opts);
    if (!ok) me.visible = true;
  }
  // A tile for each kind of beer, smoke, snack and coffee in the bag (snacks.js), the open one first. Picking one opens it and
  // carries it (V, N, Y or T, or L3, takes a sip, a drag or a bite); a lit smoke of another kind is put out for it.
  const ICON = { beer: '🍺', smoke: '🚬', snack: '🍫', coffee: '🥤' }, KINDS = { beer: BEERS, smoke: SMOKES, snack: SNACKS, coffee: COFFEES };
  const SUB = { beer: 'Drinks', coffee: 'Drinks', snack: 'Food', smoke: 'Smokes' };   // the page's groups
  function kindTiles() {
    const out = [];
    for (const what of HANDS) {
      const list = kinds(state, what), open = going(what) ? state.now?.[what] : null;
      if (open && !list.some(([id]) => id === open)) list.unshift([open, 0]);
      for (const [id, n] of list) {
        const K = KINDS[what][id] ?? {}, isOpen = id === open, nm = K.short ?? K.name ?? id;
        const icon = what === 'beer' && K.flask ? '🥃' : what === 'beer' && K.fizz ? '🍾' : what === 'beer' && K.bottle ? '🍺' : what === 'smoke' && K.vape ? '💨' : what === 'smoke' && K.pipe ? (K.tobacco ? '💨' : '🫧') : what === 'smoke' && K.weed ? '🌿' : what === 'snack' && K.foraged ? patchIcon(id) : what === 'snack' && K.shape === 'banana' ? '🍌' : what === 'snack' && K.shape === 'ring' ? '🍩' : what === 'snack' && K.shape === 'slice' ? '🍕' : what === 'coffee' && K.cup === 'can' ? '🥫' : ICON[what];
        out.push({ sub: SUB[what], icon, name: `${nm}${n ? ` ×${n}` : ''}`, note: `${isOpen ? 'Open now · ' : ''}${K.name ?? nm}${what === 'beer' ? ` · ${K.abv}%${K.pour ? `, ${K.say}` : ''}` : ''}${K.weed ? ' · gets you high: tricks pay more, snacks count double' : ''}${K.vape ? ` · ${K.drags} hits a session` : ''}${K.fizz ? ` · ${K.sips} sips a bottle` : ''}`,
          go: () => {
            (state.now.want ??= {})[what] = id;
            if (going(what) && !isOpen) {
              if (what === 'smoke') { state.cig = 0; toast(SMOKES[state.now.smoke]?.vape ? 'Put the other one away.' : 'Put the other one out.', 2); }
              else { inHand(what); toast(`Your ${(KINDS[what][state.now[what]] ?? {}).name ?? 'other one'} is still open: finish it (${HAND_KEY[what]} or L3) and this one is next.`, 4); return; }
            }
            startBreak(what);
          } });
      }
    }
    if (beansIn(state).length > 1) out.push({ sub: 'Drinks', icon: '🫘', name: `Beans: ${roastOf(roastNext(state)).name}`, note: 'Which bag the next pot comes from', go: beanCard });
    if (mugsOf(state).length > 1) out.push({ sub: 'Drinks', icon: '☕', name: mugLook(mugNow(state)).name, note: `One of your ${mugsOf(state).length} mugs: pick another`, go: mugCard });
    if (Object.keys(matches(state)).length) out.push({ sub: 'Smokes', icon: '📕', name: `Matchbooks ×${Object.keys(matches(state)).length}`, note: 'One from each bar and inn you have stopped at', go: matchCard });
    if (!out.some(o => o.sub === 'Drinks')) out.push({ sub: 'Drinks', icon: '🍺', name: 'Beer', note: 'None: six-packs at the co-op, the sheds or the corner store', go: null });
    return [...out, ...rollTiles().map(o => ({ ...o, sub: 'Smokes' }))];
  }
  // Rolling, among the smokes (Finn, 2026-12-23: "in smokes, the options for roll a spliff and all that should be there if you have the
  // right items ... the pouch of tobacco and the filters and the grinder"): what can be made, then what there is to make it from.
  const ROLLS = [['joint', '🌿', 'Roll a joint'], ['spliff', '🌿', 'Roll a spliff'], ['bowl', '🫧', 'Pack a bowl'], ['rollie', '📜', 'Roll a cigarette'], ['cob', '🌽', 'Pack the cob pipe'], ['briar', '🟤', 'Pack the briar pipe']];
  const rollSays = what => canRoll(state, what) ?? ({
    joint: `Just weed, ${pantry(state).grinder ? 'ground first' : 'picked apart by hand'} · pick the papers next`,
    spliff: `Weed and tobacco, ${spliffTobacco(state) === 'pouch' ? 'from your pouch' : 'a cigarette split open'} · high and steady both · pick the papers next`,
    bowl: `${BOWL_G} g in the glass pipe: three hits`,
    cob: `A pinch from your pouch: ${SMOKES.cob.drags} slow draws`, briar: `A pinch from your pouch: ${SMOKES.briar.drags} slow draws, and the steadiest hands there are`,
    rollie: `Tobacco from your pouch and a paper${pantry(state).tips > 0 ? ', with a tip' : ''}` })[what];
  const doRoll = (what, up) => what === 'joint' || what === 'spliff' ? paperCard(what, up) : startRoll(what);
  function rollTiles() {
    const p = pantry(state), sizes = Object.keys(PAPERS).filter(z => papersOf(state, z) > 0), t = strainOf(state);
    if (!(p.weed > 0 || p.tobacco > 0 || sizes.length || p.tips > 0 || p.grinder || p.pipe || p.cob || p.briar)) return [{ icon: '📜', name: 'Roll your own', note: 'Nothing to roll with yet: papers, tobacco, tips and a grinder are at the corner store', go: null }];
    return [
      ...ROLLS.filter(([what]) => what === 'cob' || what === 'briar' ? p[what] : what !== 'bowl' || p.pipe).map(([what, icon, name]) => ({ icon, name, note: rollSays(what), go: !canRoll(state, what) && (() => doRoll(what, () => toBag(name))) })),
      p.weed > 0 && { icon: '🌿', name: `${grams(p.weed)} of ${t.name}`, note: `${t.kick >= 1.4 ? 'Heavy stuff. ' : t.kick < 0.7 ? 'Not much to it. ' : ''}Roll it or pack a bowl` },
      p.tobacco > 0 && { icon: '👝', name: p.shag ? 'Gold Shag tobacco' : 'Night Ferry tobacco', note: `Enough to roll about ${p.tobacco} more: cigarettes, or half of a spliff` },
      ...sizes.map(z => ({ icon: '🧻', name: `${PAPERS[z].name} papers ×${papersOf(state, z)}`, note: `${PAPERS[z].box}: ${PAPERS[z].mm} mm long` })),
      p.tips > 0 && { icon: '🧷', name: `Filter tips ×${p.tips}`, note: 'One goes in each thing you roll' },
      p.grinder && { icon: '⚙️', name: 'Grinder', note: 'Joints and spliffs roll in about half the time' },
      p.cob && { icon: '🌽', name: 'Cob pipe', note: 'Packed from the tobacco pouch, a pinch at a time' },
      p.briar && { icon: '🟤', name: 'Briar pipe', note: 'Packed from the tobacco pouch. Slower, and the steadiest hands there are' },
      p.pipe && { icon: '🫧', name: 'Glass pipe', note: `Packs a bowl from ${BOWL_G} g` },
    ].filter(Boolean).map(o => 'go' in o ? o : { ...o, go: () => rollCard(o.name) });
  }
  // Which beans go in next, and which mug (roasts.js).
  function beanCard() {
    const seat = mode?.seat ?? null;
    openMenu('Beans', beansIn(state).map(([id, n]) => ({ label: `${roastOf(id).name} · ${n} pot${n > 1 ? 's' : ''}`, note: `${roastOf(id).note}${id === roastNext(state) ? ' · next in the pot' : ''}`,
      go: () => { seated(seat); pantry(state).roast = id; save(); toast(`${roastOf(id).name} next.`, 2); } })), { back: 'Close', up: () => seated(seat) });
  }
  function mugCard() {
    const seat = mode?.seat ?? null, dot = c => `<i style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:9px;background:#${c.toString(16).padStart(6, '0')}"></i>`;
    openMenu('Mugs', mugsOf(state).map(id => ({ label: `${dot(mugLook(id).color)}${mugLook(id).name}`, note: id === mugNow(state) ? 'The one you use now' : MUGS[id]?.note ?? 'For what you brew yourself',
      go: () => { seated(seat); pantry(state).mug = id; save(); toast(`${mugLook(id).name}, for your next pot.`, 2); } })), { back: 'Close', up: () => seated(seat) });
  }
  // Back to the bag's smokes, on the tile called name. A card drops the seat you had, so `seated` puts it back first.
  function toBag(name) {
    openBag(1); if (bagIs()) return;
    bagSub[1] = 'Smokes';
    mode.sel = Math.max(0, mode.pages[1].filter(o => o.sub === 'Smokes').findIndex(o => o.name === name));
  }
  const seated = seat => { if (!mode) toFoot(me.position.x, me.position.z, me.rotation.y); if (seat && !mode.seat) resit(seat); };
  // The weed or any of the rolling things picked: all that can be made, each saying what it takes or what is missing (Finn,
  // 2026-12-23: "it doesn't give me options to actually like do the things with it").
  function rollCard(from) {
    const p = pantry(state), seat = mode?.seat ?? null;
    openMenu(p.weed > 0 ? `${grams(p.weed)} of ${strainOf(state).name}` : 'Roll your own', ROLLS.map(([what, , label]) => ({ label, note: rollSays(what),
      go: () => { seated(seat); const why = canRoll(state, what); if (why) { toast(`${why}.`, 3.5); rollCard(from); } else doRoll(what, () => { seated(seat); rollCard(from); }); } })),
    { back: 'Back to the bag', up: () => { seated(seat); toBag(from); } });
  }
  // Which papers: a longer one takes more and lasts longer (snacks.js PAPERS). All three are there, so you see what the store has.
  function paperCard(what, up) {
    const seat = mode?.seat ?? null;
    openMenu(`Roll a ${what}: which papers?`, Object.entries(PAPERS).map(([z, P]) => ({ label: `${P.name} · ${P.mm} mm`,
      note: canRoll(state, what, z) ?? `${weedFor(what, z)} g${what === 'spliff' ? ` and ${P.tobacco > 1 ? 'twice the' : 'a roll of'} tobacco` : ''}, ${SMOKES[rolledAs(what, z)].drags} drags · ${papersOf(state, z)} left`,
      go: () => { seated(seat); const why = canRoll(state, what, z); if (why) { toast(`${why}.`, 3.5); paperCard(what, up); } else startRoll(what, z); } })),
    { back: 'Back', up: () => { seated(seat); up(); } });
  }
  // Night out (Finn, 2026-12-21: "anytime it's the night, you should be able to go into your inventory and access something like
  // the tent to be able to sleep"): make camp where you stand with the tent, tarp or bivy; with none (or no room for it), sleep under
  // the stars by a fire. At night these come first in the bag. Then the fire: wood, lighting it, more on it, the axe.
  function nightTiles() {
    const p = me.position, kit = pitchable(), night = sleepy(state.clock, state.settings.daynight, state.year) && state.settings.daynight;
    const tent = kit && campSpot(), stars = campSpot(undefined, false), site = siteAt(p.x, p.z, 14);
    const own = campHere(state, MAP_ID), here = own && own.pieces.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 20);
    const out = [
      (here && pitching.bed() || (site && mode?.seat?.camp)) && night && { icon: '🌙', name: 'Turn in', note: 'To bed in your camp, till morning', go: turnIn },
      { icon: '🏕️', name: here ? 'Move camp about' : 'Set up camp', note: here ? 'Pick things up, put them down somewhere better, or add to it' : `By hand, where you like: ${pitching.pieces().length ? 'the camp you left standing is packed up when you put the first thing down' : 'tent, fire, log, blanket, lantern'}. It stays up till you pack it`, go: () => { if (own && !here) { strikeOld(); save(); } setCamp(); } },
      own && { icon: '🎒', name: 'Pack up camp', note: here ? 'All of it, back in the bags' : 'The camp you left standing on this island', go: () => pitching.packUp() },
      kit && { icon: '⛺', name: 'Quick camp', note: tent.why || `${site?.name ?? 'Right here'}: pitch the ${SHELTERS[kit].name}${tent.wood ? ', a fire going' : ''}, sleep till morning. ${tonight(kit, tent.wood)}`, go: !tent.why && (() => startCamp()) },
      !kit && hasKit(state) && packed(state, carry()) && { icon: '⛺', name: 'Quick camp', note: `${packed(state, carry())} By hand you can still set it up` },
      { icon: '🌌', name: 'Sleep under the stars', note: stars.why || `${camp(state).bag ? 'In your sleeping bag' : 'On a bed of leaves'} by ${stars.own ? 'your fire' : stars.wood ? 'a fire' : 'no fire (no wood)'}: a rougher night than a tent. ${tonight(null, stars.own || stars.wood)}`, go: !stars.why && (() => startCamp({ stars: true })) },
      !ownFire && { icon: '🔥', name: 'Make a fire', note: (state.wood || 0) >= FIRE_WOOD ? `${FIRE_WOOD} armfuls of your ${state.wood}, in front of you · ${fireable(p.x + Math.sin(me.rotation.y) * 1.5, p.z + Math.cos(me.rotation.y) * 1.5) || 'sit by it to cook a fish and sleep'}` : `It takes ${FIRE_WOOD} armfuls of wood: you have ${state.wood || 0}`, go: (state.wood || 0) >= FIRE_WOOD && lightFire },
      ownFire && !ownFire.kept && byFire(6) && { icon: '🪵', name: 'Put wood on the fire', note: state.wood > 0 ? `${Math.round(ownFire.left / 60)} min of fire left · ${woodSay()}` : 'No wood in the bag', go: state.wood > 0 && stokeFire },
      ownFire && byFire(6) && { icon: '💧', name: 'Put the fire out', note: 'Drowned and stirred: leave no trace', go: () => putOutFire('Fire out, drowned and stirred.') },
      { icon: '🌿', name: 'Pick up sticks', note: (state.wood || 0) >= woodMax(state) ? `The bag is full of wood (${woodMax(state)})` : firewood(p.x, p.z) ? `Dead wood under the trees: ${gathered(state)} armfuls · ${woodSay()} now` : 'None here: sticks lie under the trees', go: firewood(p.x, p.z) && (state.wood || 0) < WOOD_MAX && gatherWood },
      state.tools?.axe && { icon: '🪓', name: 'Axe', note: 'In hand, walk up to a tree and use it (R2, F or a click) to fell it for firewood', hand: () => { gear.hand = 'axe'; }, on: gear.hand === 'axe', go: () => { gear.hand = 'axe'; chopTree(); } },
    ].filter(Boolean);
    return out;
  }
  // The bag's five pages (Finn, 2026-12-22: "scrolling through all of them is a little redundant"), L1 R1 or Q E between them. It
  // opens on the one it was left on, but on Camp at night and while you sit, where what you want then is.
  // Discs and Shooting are in groups (Finn, the same day: "inventory subcategories for disks and shooting"; gear.js), a strip under the pages,
  // L2 R2 or Z C, as on the parts screen: a tile with a `sub` shows under that one only, a tile without under all of them.
  const BAG = ['Gear', 'Food and smokes', 'Discs', 'Shooting', 'Camp'], CAMP_PAGE = 4;
  let bagPage = 0;
  const bagSub = {};                                     // the group each page was left on, by name
  const subsOf = page => [...new Set(page.map(o => o.sub).filter(Boolean))];
  const subNow = () => { const subs = subsOf(mode.pages[bagPage]); return subs.includes(bagSub[bagPage]) ? bagSub[bagPage] : subs[0]; };
  function turnSub(by) {
    const subs = subsOf(mode.pages[bagPage]);
    if (subs.length < 2) return;
    bagSub[bagPage] = subs[(subs.indexOf(subNow()) + by + subs.length) % subs.length]; mode.sel = bagLeft[leftOn()] ?? 0; mode.shown = null;
  }
  function bagPages() {
    const pages = allPages();
    if (!BARE) return pages;
    return [pages[0].filter(o => o.here), pages[1], got.disc() ? pages[2] : [], got.sling() ? pages[3] : [], pages[4]];   // the first is its pockets (year/pockets.js), which shows the rest
  }
  // Which kendama is yours to play: your first (or PDOX's), and any since.
  function pickKen() {
    const g = state.gear, now = myKens(state).includes(g.ken) ? g.ken : null, all = [null, ...myKens(state)];
    mode.bag = false; bagShow(false); mode.wait = 0.3;
    openMenu('Which kendama?', all.map(id => ({ label: id ? KENS[id].name : 'Your first', note: id === now ? 'In hand' : id ? KENS[id].note : 'It has been everywhere you have', go: () => { g.ken = id; gear.hand = 'kendama'; sound.click?.(); save(); } })), { sel: all.indexOf(now), back: 'Back' });
  }
  function allPages() {
    const far = id => state.fieldBest?.[id], best = state.kendamaBest;
    const night = state.settings.daynight && sleepy(state.clock, true, state.year) && !mode.seat?.couch;
    return [[
      !mode.seat && afoot && inRoom(me.position) && (inRoom(bike) ? { icon: '🚲', here: true, name: 'Put your bike out', note: 'By the door again', go: () => { mode.bag = false; bagShow(false); bikeOut(); } }
        : { icon: '🚲', here: true, name: 'Bring your bike in', note: 'Stood in the light in front of you, to look at and photograph', go: () => { mode.bag = false; bagShow(false); bikeIn(); } }),
      !mode.seat && hasWing(state) && { icon: '🪂', name: 'Paraglider', note: 'Face down a slope or jump off something tall and use it (R2, F or a click): it pops up and goes. Riding, the action button in the air opens it too',
        hand: () => { gear.hand = 'para'; }, on: gear.hand === 'para', go: () => { gear.hand = 'para'; mode.bag = false; bagShow(false); openPara(); } },
      phone && { icon: '📱', name: 'Phone', hand: () => { gear.hand = 'phone'; }, on: gear.hand === 'phone', note: state.load?.length ? `Watch Wheels, order parts, or call a bike messenger to take ${loadWords(state)} home${heliCalls() ? ', or the helicopter to you' : ''}` : `${heliCalls() ? 'Watch Wheels, order parts, call the helicopter or a' : 'Watch Wheels, order parts, call a'} bike messenger`, go: () => { mode.wait = 0.3; phone(); } },
      takeCamera && { icon: '📷', name: 'Camera', note: 'Through the viewfinder from where you stand: the animals, the bike, the view', hand: () => { gear.hand = 'camera'; }, on: gear.hand === 'camera', go: () => cameraOut() },
      takeCamera && { icon: '🔭', name: 'Binoculars', hand: () => { gear.hand = 'glass'; }, on: gear.hand === 'glass', note: `Birding with the ${glassOf(state).shape ? glassOf(state).name.toLowerCase() : glassOf(state).name}: hold a bird in the middle to name it · ${listCount(state)}/${BIRD_IDS.length} on your life list`, go: () => cameraOut({ glass: true }) },
      photoMode && { icon: '🎞️', name: 'Photo mode', note: 'The world stops: fly the camera round, film looks, and the last 30 s of riding to replay', go: () => { mode.wait = 0.3; photoMode(); } },
      (() => { const f = fishing.offer(me.position.x, me.position.z); return f && { icon: '🎣', name: 'Fishing', note: `${f.where}: ${f.note}`, go: () => startFishing(f.spot) }; })(),
      cats?.aboard() && { icon: '🐈', name: `Let ${cats.aboard()} down`, note: 'Off your shoulders. It finds its own way home', go: () => toast(cats.letDown(), 3) },
      { icon: '🪀', name: 'Kendama', hand: () => { gear.hand = 'kendama'; }, on: gear.hand === 'kendama', note: `${kendamaDone(state).length}/${TRICKS.length} learned${best?.mosh ? ` · moshikame ${best.mosh}` : ''}`, go: () => { const at = place(); startKendama({ x: at.x, z: at.z, facing: at.yaw }); } },
      myKens(state).length && !state.kenTama && { icon: '🎨', name: 'Your kendamas', note: `${KENS[state.gear.ken]?.name ?? 'Your first'} in hand · ${myKens(state).length + 1} of them`, go: pickKen },
      ...(mode.seat ? [] : myGear()),                    // skis and boards, once you have been on them
    ], [
      !(mode.seat && state.stove) && { sub: 'Drinks', icon: '☕', name: state.stove ? BREWERS.coffee.name : 'Coffee', note: !state.stove ? 'No stove: the workshops sell them' : state.beans > 0 ? `${state.beans} pot${state.beans > 1 ? 's' : ''} of beans` : 'Out of beans', go: state.stove && state.beans > 0 && startBrew },
      ...(state.stove ? brewTiles().filter(o => mode.seat || o.name !== BREWERS.coffee.name) : brewTiles().filter(o => o.name === BREWERS.copper.name)).map(o => ({ ...o, sub: 'Drinks' })),
      ...kindTiles(),
      ...mealTiles().map(o => ({ ...o, sub: 'Food' })),
    ], [
      ...grouped(DISC_GROUPS, [...myDiscs()].sort(bySpeed)).flatMap(([sub, ids]) => ids.map(id => ({ sub, icon: '🥏', name: DISCS[id].name, note: `${DISCS[id].kind}${DISCS[id].made ? `, ${DISCS[id].flight}` : ''}${far(id) ? ` · longest ${US.feet(far(id))}` : ''}`, hand: () => { gear.hand = 'disc'; gear.disc = id; }, on: gear.hand === 'disc' && gear.disc === id, go: () => { gear.disc = id; startField(); } }))),
      thingTree && treeOpen(state, 'disc') && gear.discs.length && (() => { const t = treeOf('disc'), q = nextIn(state, t); return { icon: '🌱', name: `Disc skills · ${litCount(state, t)}/${t.skills.length}`, note: q ? `Next: ${q.say}${soFar(state, q) ? ` · ${soFar(state, q)}` : ''}` : 'All of it, done', go: () => thingTree('disc') }; })(),
      thingTree && treeOpen(state, 'disc') && gear.discs.length && unlocked(state, 'disc', 'warp') && !isOn(state, 'disc', 'warp') && { icon: '🌀', name: 'Teleport disc · off', note: 'Yours, and switched off. Its skill tree switches it on', go: () => thingTree('disc', 'warp') },
      thingTree && treeOpen(state, 'disc') && gear.discs.length && !unlocked(state, 'disc', 'warp') && { icon: '🔒', name: 'Teleport disc', note: `${leafLit(state, 'disc', 'throw') ? '' : 'First throw one 100 ft. '}Throw a disc 150 ft and it opens: then you are where it stops${price(state, treeOf('disc'), treeOf('disc').skills.find(q => q.id === 'warp')) ? '. Or buy it with caps' : ''}`, go: () => thingTree('disc', 'warp') },
      hasTeleport(state) && gear.discs.length && { icon: '🌀', name: 'Teleport disc', note: `Throw your ${disc().name} and you are where it stops. ${onPad ? 'R1' : fingers() ? 'Swap' : 'X'} switches it on and off with a disc in hand. A normal throw first is a scout: teleport then goes down the same line`,
        hand: () => { gear.hand = 'disc'; gear.warp = true; }, on: gear.hand === 'disc' && warpOn(), go: () => warpSwitch(true) },
    ], [
      ...grouped(ARM_GROUPS, owned()).flatMap(([sub, ids]) => ids.map(id => ({ sub, icon: slingIcon(SLINGS[id]), name: SLINGS[id].name, note: state.empties ? `set up your ${state.empties} empt${state.empties > 1 ? 'ies' : 'y'}` : 'set up some cans', hand: () => { gear.hand = 'sling'; gear.sling = id; }, on: gear.hand === 'sling' && slingId() === id, go: () => { gear.sling = id; startCans(); } }))),
      ...longGuns(state, RIFLES).map(id => { const pick = () => { gear.hand = 'rifle'; locker(state).rifle = id; }; return { sub: 'Rifles', icon: '🎯', name: RIFLES[id].name, note: 'Comes up where you are looking. Brass out in the country, ranges, cans: anything you can see', hand: pick, on: gear.hand === 'rifle' && myRifle() === RIFLES[id], go: () => { pick(); takeAim('steel'); } }; }),
      ...longGuns(state, SHOTGUNS).map(id => { const pick = () => { gear.hand = 'shotgun'; locker(state).shotgun = id; }; return { sub: 'Shotguns', icon: '🟠', name: SHOTGUNS[id].name, note: `Anything close by, and ${onPad ? 'L2' : fingers() ? 'Zoom' : 'the right button'} throws a clay${gunClub.best().run ? ` · best run ${gunClub.best().run}` : ''}`, hand: pick, on: gear.hand === 'shotgun' && myShotgun() === SHOTGUNS[id], go: () => { pick(); takeAim('clays'); } }; }),
      hasShots() && { icon: '🌀', name: `Teleport shots: ${shotWarp() ? 'on' : 'off'}`, note: `With a rifle, BB gun, bow or slingshot, you go where the shot lands.${fingers() ? '' : ` ${onPad ? 'R1' : 'X'} while you aim switches it too`}`, on: shotWarp(), go: () => shotSwitch() },
      { icon: '🥫', name: 'Empties', note: state.empties ? `${state.empties} · set up as targets to shoot at` : 'None yet: drink a beer, or pick up cans', hand: () => { gear.hand = 'can'; }, on: gear.hand === 'can', go: state.empties > 0 && startCans },
      // What is in the slingshot's pouch, and what you have to stake out (pouch.js).
      ...(Object.keys(AMMO).some(id => ammoLeft(gear, id)) && owned().some(id => SLINGS[id].type === 'sling') ? [{ icon: '🪨', name: 'Stones in the pouch', note: 'Off the ground, for ever', on: !inPouch(gear), go: () => { gear.pouch = null; save(); toast('Stones in the pouch.', 2); } },
        ...Object.keys(AMMO).filter(id => ammoLeft(gear, id)).map(id => ({ icon: '🔮', name: `${AMMO[id].name} in the pouch`, note: `${ammoLeft(gear, id)} left · ${AMMO[id].note}`, on: inPouch(gear) === id, go: () => { gear.pouch = id; save(); toast(`${AMMO[id].name} in the pouch.`, 2); } }))] : []),
      ...Object.entries(STAKES).filter(([id]) => gear.stakes?.includes(id)).map(([id, k]) => ({ icon: k.icon, name: stakes.out(id) ? `Pack up: ${k.name.toLowerCase()}` : k.name, note: stakes.out(id) ? 'Out where you put it' : k.note, on: stakes.out(id), go: () => stakeOut(id) })),
    ], [
      ...(night ? nightTiles() : []),
      ...seatTiles(),
      hasKit(state) && SHELTERS[camp(state).shelter]?.hang && { icon: '🪢', name: mode.hang ? 'Stop hanging the hammock' : 'Hang the hammock', note: packed(state, carry()) || (mode.hang ? 'Put the straps away' : `Walk up to a tree and press ${'✕ or Space'} to tie the first strap, then to a second tree ${HANG_FT} from it`),
        go: !packed(state, carry()) && (() => { if (mode.hang) { mode.hang = null; firstStrap.visible = false; } else mode.hang = { a: null }; }) },
      ...(night || mode.seat?.couch ? [] : nightTiles()),
    ]].map(page => page.filter(Boolean));
  }
  const bagLeft = {};      // the thing each page and group was left on: the bag opens where you were
  const leftOn = () => `${bagPage}.${subNow() ?? ''}`;
  function turnBag(to) { bagPage = (to + BAG.length) % BAG.length; mode.sel = bagLeft[leftOn()] ?? 0; mode.shown = null; }
  function openBag(page = null) {
    if (bagIs()) return bagIs().open();                  // Story mode has a screen of its own for it (year/bag.js)
    mode.bag = true; mode.pages = bagPages(); mode.wait = 0.2; mode.wasTurn = 0; mode.wasLeaf = null;
    mode.pages.forEach((page, i) => { const held = page.find(o => o.on && o.sub); if (held) bagSub[i] = held.sub; });   // on the group of what is in hand
    turnBag(page ?? (mode.seat || (state.settings.daynight && sleepy(state.clock, true, state.year)) ? CAMP_PAGE : bagPage));
    bagShow(true);
  }
  function bagFrame(dt, aim, bagKey) {
    const turn = Math.sign(aim.tilt || 0);               // L1 or Q is +1
    if (bagDo?.startsWith('page')) { turnBag(+bagDo.slice(4)); bagDo = null; } else if (turn && turn !== mode.wasTurn) turnBag(bagPage - turn);
    mode.wasTurn = turn;
    const leaf = Math.sign(aim.leaf || 0);               // R2 or C is +1; one still held from before the bag opened doesn't count
    if (bagDo?.startsWith('sub')) { turnSub(+bagDo.slice(3) - subsOf(mode.pages[bagPage]).indexOf(subNow())); bagDo = null; } else if (leaf && mode.wasLeaf === 0) turnSub(leaf);
    mode.wasLeaf = leaf;
    const subs = subsOf(mode.pages[bagPage]), sub = subNow();
    const items = mode.pages[bagPage].filter(o => !o.sub || o.sub === sub), n = items.length, COLS = 4;
    mode.sel = Math.min(mode.sel, n - 1);
    const x = Math.abs(aim.x) > 0.5 ? Math.sign(aim.x) : 0, y = Math.abs(aim.y) > 0.5 ? Math.sign(aim.y) : 0;   // up is +1
    if (x && x !== mode.wasX) mode.sel = (mode.sel + x + n) % n;
    if (y && y !== mode.wasY) { const to = mode.sel - y * COLS; if (to >= 0 && to < n) mode.sel = to; else if (y < 0) mode.sel = n - 1; }
    mode.wasX = x; mode.wasY = y;
    const tap = bagTap; bagTap = null;
    const said = bagDo; bagDo = null;
    const again = (said === 'use' || (tap != null && tap === mode.sel)) && mode.wait <= 0;   // the picked tile tapped again: use it
    if (said === 'close') { mode.bag = false; bagShow(false); wasA = aim.a; wasB = aim.b; wasBag = bagKey; return; }
    if (tap != null && tap < n) mode.sel = tap;
    bagLeft[leftOn()] = mode.sel;
    const tapping = fingers() && !aim.pad;
    const it = items[mode.sel], k = (pad, key) => tapping ? '' : aim.pad ? pad : key;
    const html = `<nav class="pages">${caps(k('L1', 'Q'))}${BAG.map((b, i) => `<button data-do="page${i}" class="${i === bagPage ? 'on' : ''}">${b}</button>`).join('')}${caps(k('R1', 'E'))}</nav>`
      + (subs.length > 1 ? `<nav class="subs">${caps(k('L2', 'Z'))}${subs.map((b, i) => `<button data-do="sub${i}" class="${b === sub ? 'on' : ''}">${b}</button>`).join('')}${caps(k('R2', 'C'))}</nav>` : '') + '<div class="grid">' + items.map((o, i) => `<div data-i="${i}" ${i === mode.sel ? 'data-sel ' : ''}class="${o.go || o.have ? '' : 'none'} ${o.on ? 'on' : ''}"><i>${o.icon}</i>${o.name}</div>`).join('')
      + `</div><div class="about"><b>${it.name}</b><small>${it.note}</small></div>`;
    const bar = legend([(it.go || !it.hand && !it.have) && { k: k('✕', 'Space'), what: 'Use it', act: 'use', main: true, off: !it.go }, it.hand && { k: k('△', 'F'), what: it.on ? 'Put it away' : 'Carry it', act: 'carry', main: true },
      !tapping && { k: k('L1 R1', 'Q E'), what: 'Pages' }, !tapping && subs.length > 1 && { k: k('L2 R2', 'Z C'), what: 'Groups' }, !tapping && { k: k('D-pad', 'Arrows'), what: 'Move' }, aim.pad && { k: 'R stick', what: 'Scroll' }, '|', { k: k('◯', 'Esc'), what: 'Close', act: 'close', go: true }]);
    if (bar !== mode.bagBar) bagBar.innerHTML = mode.bagBar = bar;
    if (html !== mode.bagHtml) { const down = bagEl.querySelector('.grid')?.scrollTop; bagEl.innerHTML = mode.bagHtml = html; if (down && mode.shown != null) bagEl.querySelector('.grid').scrollTop = down; }   // written only when it changes
    if (mode.shown !== mode.sel) { mode.shown = mode.sel; bagEl.querySelector('[data-sel]')?.scrollIntoView({ block: 'nearest' }); }   // a full bag scrolls:
    glide(bagEl.querySelector('.grid'), aim.ry, dt);                    // to the highlight when it moves, and with the right stick any time
    if ((mode.wait -= dt) > 0) { wasA = aim.a; wasB = aim.b; wasBag = bagKey; return; }
    if (((aim.b && !wasB) || said === 'carry') && it.hand) {             // carry it, or put it away
      if (it.on) delete gear.hand; else it.hand();
      toast(gear.hand ? `${handName()} in hand. ${aim.pad ? 'R2' : 'F or a click'} uses it.` : 'Put away.', 2.5);
      mode.pages = bagPages(); save();
    } else if (bagKey && !wasBag) { mode.bag = false; bagShow(false); }
    else if (((aim.a && !wasA) || again) && it.go) { mode.bag = false; bagShow(false); it.hand?.(); it.go(); }
    else if ((aim.a && !wasA) || again) toast(it.note, 3);              // it can't be used now: say why
    wasA = aim.a; wasB = aim.b; wasBag = bagKey;
  }

  // ---- The start card: what can be done at this spot, one button each, or back on the bike. ----
  const menuEl = document.createElement('div');
  Object.assign(menuEl.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', padding: '16px 22px', borderRadius: '14px',
    background: 'rgba(30,30,32,.97)', color: '#fff', font: '600 16px var(--print)', display: 'none', minWidth: '320px', maxWidth: 'min(560px, 86vw)', maxHeight: '82vh', overflowY: 'auto', border: '2px solid #facc15', zIndex: 6 });   // over the found card (5): this one waits for an answer
  menuEl.id = 'startcard';
  document.body.append(menuEl);
  // A row can be tapped or clicked too (on a phone there is no 2 or 3 to press): a press let go where it began, so a drag
  // still scrolls a long list. `tapped` is the option's number, or 'back'; menuFrame takes it.
  let tapped = null, press = null;
  function counterHtml(shop, aim, tap) {
    const o = mode.options[mode.sel], k = (pad, key) => tap ? '' : aim.pad ? pad : key, tabs = shop.tabs?.length > 1, dear = o?.price > state.caps;
    return `<h3>${mode.title}<em>${state.caps} cap${state.caps === 1 ? '' : 's'}</em></h3>` + (shop.say ? `<p>${shop.say}</p>` : '')
      + (tabs ? `<nav>${shop.tabs.map((t, i) => `<button data-tab="${i}" class="${i === shop.at ? 'on' : ''}">${t}</button>`).join('')}</nav>` : '')
      + `<div class="rows">${mode.options.map((o, i) => `<div class="row${i === mode.sel ? ' sel' : ''}${o.price > state.caps ? ' dear' : ''}" data-i="${i}" ${i === mode.sel ? 'data-sel ' : ''}><span>${o.label}${o.note ? `<small>${o.note}</small>` : ''}</span>${o.turn ? `<span class="dial"><button type="button" tabindex="-1" data-step="${i}:-1">◀</button><em>${o.chip ? `<i style="background:${o.chip}"></i>` : ''}${o.value}</em><button type="button" tabindex="-1" data-step="${i}:1">▶</button></span>` : o.price ? `<em>${o.price}</em>` : ''}</div>`).join('')}</div>`
      + `<div class="legend">${legend([o?.turn && !tap && { k: k('◀ ▶', 'A D'), what: 'Change', main: true }, shop.other && { k: k('△', '2'), what: shop.other, act: 'other' }, { k: k('✕', 'Space'), what: o?.turn ? 'Done' : o?.price ? dear ? `${o.price - state.caps} more cap${o.price - state.caps === 1 ? '' : 's'} needed` : 'Buy' : 'Choose', main: !o?.turn, off: dear, act: 'pick' }, tabs && !tap && { k: k('L1 R1', 'Q E'), what: 'Shelves' }, aim.pad && { k: 'R stick', what: 'Scroll' }, '|', { k: k('◯', 'Esc'), what: mode.back ?? 'Leave', act: 'back', go: true }])}</div>`;
  }
  menuEl.addEventListener('pointerdown', e => { const row = e.target.closest?.('[data-step], [data-i], [data-back], [data-tab], [data-do], [data-flip]'), d = row?.dataset; press = row ? { id: e.pointerId, x: e.clientX, y: e.clientY, pick: d.step ? `step${d.step}` : d.flip ? `flip${d.flip}` : d.do === 'other' ? 'other' : d.back != null || d.do === 'back' ? 'back' : d.tab != null ? `tab${d.tab}` : d.do ? mode?.sel : +d.i } : null; });
  menuEl.addEventListener('pointerup', e => { if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10 && mode?.kind === 'menu') tapped = press.pick; press = null; });
  // Up to three options: one button each (✕ △ □, or Space/1, 2, 3). More than three: a list, moved through with the
  // d-pad, the stick or W S, and the highlighted one picked with ✕ or Space.
  // The `alt` option (Hop off, placed by withHop) is on △ or 2 in a long list too.
  // `up`: where Esc, ◯ or the back row goes instead of closing the card (a store's aisle goes back to the aisles).
  // `shop`: a counter, down the whole left side: { say, tabs, at, turn(k) }, the tabs being its shelves, L1 and R1 the next one. An option's `price` stands in a column of its own, and what you
  // can't pay for is faint; `more` opens another list.
  // `pins`: the options are papers pinned on cork, as on a town's board (bountyCards.js draws each: `paper(on)`), in rows, moved through sideways too. An option's `verb` is what ✕ does to it; `other`: { what, go }, off the card to somewhere else, on △.
  // `flip`: one at a time along the bottom, left and right going through them, the thing itself shown over it by whoever opened it: { other (what △ does), turn(sel), swap() △, spin(x, dt) the right stick }.
  function flipHtml(F, aim, tap) {
    const o = mode.options[mode.sel], n = mode.options.length, k = (pad, key) => tap ? '' : aim.pad ? pad : key;
    return `<h3>${mode.title}<em>${mode.sel + 1} of ${n}</em></h3><div class="one"><button type="button" tabindex="-1" data-flip="-1">◀</button><div><b>${o.label}</b>${o.facts ? `<i>${o.facts}</i>` : ''}<small>${o.note ?? ''}</small></div><button type="button" tabindex="-1" data-flip="1">▶</button></div>`
      + `<div class="legend">${legend([{ k: k('✕', 'Space'), what: o.take ?? F.take ?? 'Pick this one', main: true, act: 'pick' }, !tap && { k: k('◀ ▶', 'A D'), what: 'The others' }, o.other !== null && (o.other ?? F.other) && { k: k('△', '2'), what: F.swapped() ? F.plain : o.other ?? F.other, act: 'other' }, '|', { k: k('◯', 'Esc'), what: mode.back ?? 'Not now', act: 'back', go: true }])}</div>`;
  }
  function openMenu(title, options, { sel = 0, back, up, talk: who = null, pins = null, shop = null, flip = null, other = null } = {}) {
    const foot = afoot, seat = mode?.kind === 'foot' ? mode.seat : null;
    getOff('menu', { options, wait: 0.25, sel, wasY: 0, wasX: 0, back, foot, seat, up, who, pins, shop, flip, other, wasTurn: null });
    menuEl.classList.toggle('pins', !!pins); menuEl.classList.toggle('shop', !!shop); menuEl.classList.remove('bench'); menuEl.classList.toggle('flip', !!flip);
    Object.assign(menuEl.style, who ? { left: '20px', top: 'auto', bottom: '20px', transform: 'none', maxHeight: '80vh', width: 'min(400px, 42vw)', boxSizing: 'border-box' } : { left: '50%', width: '', boxSizing: '', top: '50%', bottom: 'auto', transform: 'translate(-50%, -50%)', maxHeight: '82vh' });   // talking to someone: down the left, them on the right
    if (!foot) { me.visible = false; setRider(true); }   // still on the bike while choosing (on foot, still standing there)
    panel.style.display = 'none';
    menuEl.style.display = 'block';
    mode.title = title;
    wasB = true;                   // the press that opened this is not a pick
  }
  function menuFrame(dt, aim) {
    if (mode.who?.at && !fp()) {                    // the view comes round to who you're talking to
      const p = me.position, to = Math.atan2(mode.who.at.walk[0] - p.x, mode.who.at.walk[1] - p.z) + 0.3, ease = (from, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * Math.min(1, dt * k);
      footCam = ease(footCam, 4); footPitch += (-0.12 - footPitch) * Math.min(1, dt * 4);
      if (!mode.seat) me.rotation.y = ease(me.rotation.y, 6) - 0.3 * Math.min(1, dt * 6);
      shoulderView(dt);
    }
    if (mode.shop?.busy?.(dt)) { wasA = wasB = wasC = wasAct = true; tapped = null; if (!mode) return; mode.wait = Math.max(mode.wait, 0.1); return; }
    const shop = mode.shop, flip = mode.flip, list = !!mode.pins || !!shop || !!flip || mode.options.length > 3, back = aim.pad ? '◯' : 'Esc';
    const tap = fingers() && !aim.pad;   // on-screen controls: there is no 2 or 3, so the rows say Tap
    const alt = mode.options.findIndex(o => o.alt);
    const glyph = i => list && i === alt && !tap ? (aim.pad ? '△' : '2') : list ? (i === mode.sel ? '▶' : '') : (aim.pad ? ['✕', '△', '□'] : tap ? ['Tap', 'Tap', 'Tap'] : ['Space or 1', '2', '3'])[i];
    const key = g => g === '▶' || !g ? '' : g === 'Tap' ? '' : caps(g);
    const html = flip ? flipHtml(flip, aim, tap) : shop ? counterHtml(shop, aim, tap) : mode.pins ? mode.pins(mode.title, mode.options, mode.sel, `${tap ? '<b>Tap a card</b>' : caps(aim.pad ? '✕' : 'Space')} ${tap ? '' : mode.options[mode.sel]?.verb ?? 'picks'}`, `${tap ? '<b>Tap</b>' : caps(back)} ${mode.back ?? 'Not now'}`, mode.other && `${tap ? '<b>Tap</b>' : caps(aim.pad ? '△' : '2')} ${mode.other.what}`) : `<h3>${mode.title}</h3>`
      + mode.options.map((o, i) => `<div class="row${list && i === mode.sel ? ' sel' : ''}" data-i="${i}" ${list && i === mode.sel ? 'data-sel ' : ''}><b>${key(glyph(i))}</b><span>${o.label}${o.note ? `<small>${o.note}</small>` : ''}</span></div>`).join('')
      + `<div class="row out" data-back><b>${tap ? '' : caps(back)}</b><span>${mode.back ?? 'Not now'}</span></div>`;
    if (html !== mode.html) { const down = menuEl.querySelector('.rows')?.scrollTop; menuEl.innerHTML = mode.html = html; if (down && mode.shown != null) menuEl.querySelector('.rows').scrollTop = down; }   // written only when it changes: every frame was a layout every frame, and no row lived long enough to click
    // A long list (the corner store) scrolls: to the highlight when it moves, and with the right stick (or the mouse wheel) any time.
    if (list && mode.shown !== mode.sel) { mode.shown = mode.sel; menuEl.querySelector('[data-sel]')?.scrollIntoView({ block: 'nearest' }); }
    glide(menuEl.querySelector('.rows') ?? menuEl, aim.ry, dt);
    const turn = Math.sign(aim.tilt || 0), was = mode.wasTurn; mode.wasTurn = turn;       // L1 or Q is +1
    const hop = alt >= 0 && aim.b && !wasB;           // a second quick △ hops off, without waiting out the pause below
    if ((mode.wait -= dt) > 0 && !hop) { tapped = null; wasAct = true; wasA = aim.a; wasB = aim.b; wasC = aim.style; mode.wasY = Math.sign(Math.round(aim.y)); return; }   // a button still held from opening this does not pick
    const tap1 = tapped; tapped = null;
    if (tap1 === 'back') { menuUp(); return; }
    if (mode.other && (aim.b && !wasB || tap1 === 'other')) { const { go } = mode.other; wasB = wasAct = true; getOn(); go(); return; }
    if (shop?.tabs?.length > 1) { const n = shop.tabs.length, to = typeof tap1 === 'string' ? +tap1.slice(3) : turn && was === 0 ? (shop.at - turn + n) % n : null; if (to != null) { menuEl.style.display = 'none'; mode = null; shop.turn(to); return; } }
    let pick = -1;
    if (flip) {
      const x = (Math.abs(aim.x) > 0.5 ? Math.sign(aim.x) : 0) || (Math.abs(aim.y) > 0.5 ? -Math.sign(aim.y) : 0) || -turn, n = mode.options.length, by = typeof tap1 === 'string' && tap1.startsWith('flip') ? +tap1.slice(4) : x !== mode.wasX ? x : 0;
      mode.wasX = x; if (by) { mode.sel = (mode.sel + by + n) % n; flip.turn(mode.sel, by); }
      if ((aim.b && !wasB || tap1 === 'other') && (mode.options[mode.sel].other ?? flip.other)) flip.swap();
      flip.spin(aim.rx || 0, dt);
      if (aim.a && !wasA) pick = mode.sel;
    } else if (list) {
      const y = Math.abs(aim.y) > 0.5 ? Math.sign(aim.y) : 0, n = mode.options.length;           // up is +1
      if (mode.pins) {                                // rows of papers: up and down by a row, as many as fit across
        const x = Math.abs(aim.x) > 0.5 ? Math.sign(aim.x) : 0, all = [...menuEl.querySelectorAll('[data-i]')], row = all.filter(c => c.offsetTop === all[0].offsetTop).length || 1;
        if (x && x !== mode.wasX) mode.sel = (mode.sel + x + n) % n;
        if (y && y !== mode.wasY && row < n) mode.sel = Math.max(0, Math.min(n - 1, mode.sel - y * row));
        mode.wasX = x;
      } else if (y && y !== mode.wasY) mode.sel = (mode.sel - y + n) % n;
      mode.wasY = y;
      // A row with a dial: sideways turns it, and goes on turning while it is held.
      const step = typeof tap1 === 'string' && tap1.startsWith('step') ? tap1.slice(4).split(':').map(Number) : null; if (step) { mode.sel = step[0]; mode.options[step[0]].turn(step[1]); }
      const on = mode.options[mode.sel], side = on?.turn && Math.abs(aim.x) > 0.5 ? Math.sign(aim.x) : 0;
      if (side && (side !== mode.wasX || (mode.again -= dt) <= 0)) { mode.again = side !== mode.wasX ? 0.38 : 0.11; on.turn(side); }
      if (on?.turn || mode.wasX) mode.wasX = side;
      if (shop?.swap && (aim.b && !wasB || tap1 === 'other')) shop.swap();
      if (aim.a && !wasA) pick = mode.sel;
      if (hop) pick = alt;
    } else pick = aim.a && !wasA ? 0 : aim.b && !wasB ? 1 : aim.style && !wasC ? 2 : -1;
    wasA = aim.a; wasB = aim.b; wasC = aim.style; wasAct = true;
    if (typeof tap1 === 'number') pick = tap1;
    const o = mode.options[pick];
    if (!o) return;
    if (o.stay) { o.stay(pick, typeof tap1 === 'number'); return; }       // done without leaving the card
    menuEl.style.display = 'none';
    const foot = mode.foot, seat = mode.seat;
    mode = null;
    o.go();
    if (!mode && afoot) { toFoot(me.position.x, me.position.z, me.rotation.y); if (foot && seat) resit(seat); }   // on foot, a choice that started nothing leaves you there (sat, if you were)
  }
  let wasA = true, wasB = true, wasC = true;
  // Back out of a card: to the card it came from (`up`), else off it as before.
  function menuUp() {
    if (!mode.up) { getOn(); return; }
    const up = mode.up;
    menuEl.style.display = 'none';
    mode = null;
    up();
  }

  // ---- Shared ----
  // Turns and raises the aim, and draws the power while the button is held; true on the frame it is let go.
  function aimAndThrow(dt, aim, slow = 1) {
    mode.yaw -= aim.x * dt * 0.9 * slow;          // right on the stick turns right, which is a smaller heading
    mode.pitch = Math.max(-0.2, Math.min(0.7, mode.pitch + aim.y * dt * 0.45 * slow));
    me.rotation.y = mode.yaw;
    bar.style.display = 'block';
    let threw = false;
    if (aim.held) {
      if (!wasHeld) { charge = 0; rising = true; }
      charge += (rising ? 1 : -1) * dt / 1.1;
      if (charge >= 1) { charge = 1; rising = false; }
      if (charge <= 0) { charge = 0; rising = true; }
      arm.rotation.x = charge * 1.2;              // drawn back
    } else if (wasHeld && charge > 0.02) { threw = true; swing = 0.25; }
    if (!aim.held && swing > 0) { swing -= dt; arm.rotation.x = -1.4 * (1 - swing / 0.25); } else if (!aim.held) arm.rotation.x *= 0.9;
    held.visible = mode.kind !== 'disc';         // a disc is held by the hand that throws it (grip, in poseMe)
    wasHeld = aim.held;
    fill.style.width = `${(threw ? charge : aim.held ? charge : 0) * 100}%`;
    return threw;
  }
  // First person or third while you sit: R3, C or View, at any seat, and the next seat starts the way you left the last one (Finn, 2026-12-29:
  // "for sit down and look in the various benches and nice spots, there should be a button for going to first person"). A camp's fire
  // too, but not on your way to bed, asleep, or where the view stays out in front of a wall.
  const keepSeatView = on => { state.settings.viewSeat = on ? 'first' : 'third'; };
  const campEyes = () => !mode.home && !mode.room && !mode.sleep && !mode.turns && (mode.first ?? seatFirst(state.settings));
  // From the eyes as sat, looking along yaw c: the standing eye, moved as far as the head has gone down and back (poseMe placed the body).
  let seatAt = null, seatTip = 0;                  // your eye sat down, in your own space, and how far up it looks: what is held stays in its view (seatHand)
  function seatEyes(c, pitch, dt, at = null) {     // at: a light room's own place for the eye, and you are set under it
    me.visible = true; me.rotation.y = c;           // you turn in the seat with the view, so the hands stay in it
    const e = eye();
    if (dressed) e.add(me.localToWorld(dressed.mouth.clone().applyMatrix4(dressed.body.matrix)).sub(me.localToWorld(dressed.mouth.clone())));
    if (at) { me.position.add(at).sub(e); e.copy(at); me.updateMatrixWorld(); }
    seatAt = me.worldToLocal(e.clone()); seatTip = pitch;
    const up = Math.max(-1.5, Math.min(1.5, pitch + headTilt()));
    follow(e.x, e.y, e.z, new THREE.Vector3(e.x + Math.sin(c) * Math.cos(up) * 6, e.y + 6 * Math.sin(up), e.z + Math.cos(c) * Math.cos(up) * 6), dt, true);
  }

  const look = new THREE.Vector3();
  let snap = false;
  // First person (a setting): the camera is at your eyes, a little in front of where your head would be.
  const fp = () => (mode?.play ? !!mode.play.eyes : mode?.seat ? mode.seat.first ?? seatFirst(state.settings) : mode?.kind === 'camp' ? campEyes() : close || footFirst(state.settings)) && mode?.kind !== 'film' && !mode?.swing && !mode?.para?.bike && lifted.t == null;   // the rope swing is watched from the bank
  const eye = () => new THREE.Vector3(Math.sin(me.rotation.y) * 0.12, 1.64 * (dressed?.k ?? 1), Math.cos(me.rotation.y) * 0.12).add(me.position);
  // A change of view a short way off (on or off the bike, sitting down, a slingshot raised or put away) glides there instead of
  // cutting: glide(T) keeps where the camera is now, and glided(dt), after each frame has put the camera where it wants it, eases
  // from the one to the other over T seconds. A view more than 14 m off is still a cut. camera at `base` is the frame's own.
  let gliding = null;
  function glideCam(T = 0.4) { gliding = { t: 0, T, p: camera.position.clone(), q: camera.quaternion.clone(), base: null, q1: null, fov: camera.fov }; }
  function glided(dt) {
    const g = gliding;
    if (!g) return;
    if (!g.base) { if (g.p.distanceTo(camera.position) > 14) { gliding = null; return; } g.base = new THREE.Vector3(); g.q1 = new THREE.Quaternion(); }
    g.base.copy(camera.position); g.q1.copy(camera.quaternion);
    if ((g.t += dt) >= g.T) { gliding = null; return; }
    const u = g.t / g.T, e = u * u * (3 - 2 * u);
    camera.position.lerpVectors(g.p, g.base, e);
    camera.quaternion.slerpQuaternions(g.q, g.q1, e);
  }
  const unglide = () => { if (gliding?.base) camera.position.copy(gliding.base); };   // back to the frame's own camera, for one that eases from where it was
  function follow(x, y, z, at, dt, eyes = false) {        // eyes: the camera is your head, so it goes with you at once
    unglide();
    if (snap && !gliding && mode && camera.position.distanceTo(new THREE.Vector3(x, y, z)) < 9) glideCam();
    camera.position.lerp(new THREE.Vector3(x, eyes ? y : Math.max(y, ground(x, z) + 1), z), snap || eyes ? 1 : 1 - Math.exp(-4 * dt));
    look.lerp(at, snap || eyes ? 1 : 1 - Math.exp(-6 * dt));
    snap = false;
    camera.lookAt(look);
    glided(dt);
  }
  const setFov = (to, k = 1) => { if (Math.abs(camera.fov - to) > 0.02) { camera.fov += (to - camera.fov) * Math.min(1, k); camera.updateProjectionMatrix(); } };


  const standHere = (P = bike) => WILD_RANGES.find(r => near(r.mat, 5, P));
  // A place to play at P (the bike, or you on foot): a disc golf tee or a lone hole, a mini golf tee, the kendama bench, the
  // range, a shooting stand in the woods, a dominoes table. { name, say (for the on-foot panel), go (its start card) }, or null.
  // Walked up to on foot, the game starts where it is and ends with you on foot; the biathlon is ridden, so it brings the bike.
  function venueAt(P) {
    const bit = smallAt(P);
    if (bit) return bit;
    const shop = doorAt(P.x, P.z);
    if (shop && !(shop.folk && P !== bike)) return { name: shop.sign, say: isOpen(shop) ? 'opens the counter' : 'reads the note on the door', go: () => openStreetShop(shop) };
    const here = (!BARE || got.disc()) && teeHere(P);
    if (here) {
      const [c, t] = here;
      return { name: COURSES[c].wild ? COURSES[c].name : `${courseName(c)}, hole ${t + 1}`, say: 'plays disc golf', go() {
        useCourse(c);
        if (COURSES[c].wild) {
          const got = state.wild?.[COURSES[c].key];
          return openGame(`${COURSES[c].name} · ${US.feet(HOLES[0].length)}, par ${COURSE_PAR}`, [{ label: 'Play the hole', note: got ? `Made it already${rec().discBest ? `, best ${rec().discBest}` : ''}` : 'Make par and the part left here is yours', go: () => startRound(0) }]);
        }
        openGame(`${courseName(c)} · hole ${t + 1} of ${HOLES.length}`, [
          { label: t ? `Play from hole ${t + 1}` : `Play the course (par ${COURSE_PAR})`, note: rec().discBest ? `Best round ${rec().discBest}` : 'Pull back, tip to curve, flick to throw', go: () => startRound(t) },
          ...(t ? [{ label: 'Play the whole course from hole 1', note: 'Only a full round counts as a best', go: () => { const h = HOLES[0]; park(h.tee[0] + 1, h.tee[1]); startRound(0); } }] : []),
          ...(club?.riding() ? [{ label: 'Play with your friends', note: 'Everyone on your ride is asked', go: () => club.games('disc') }] : [])]);
      } };
    }
    const g = golfTeeHere(P);
    if (g) {
      const { at, hole } = g, { course } = at, n = course.holes.length, best = golfRec(course).best;
      return { name: `${course.name}, hole ${hole + 1}`, say: 'plays mini golf', go: () => openGame(`${course.name} · hole ${hole + 1} of ${n}, ${course.holes[hole].name}`, [
        { label: hole ? `Play from hole ${hole + 1}` : `Play the course (par ${course.par})`, note: best != null ? `Best round ${best}` : hole ? 'Aim the arrow, ✕ or Space starts the swing, again to hit' : course.blurb, go: () => startGolf(hole, at) },
        { label: `Play with ${mates.regular(at).name}`, note: 'A round against the regular here, stroke for stroke', go: () => startGolf(hole, at, mates.regular(at)) },
        ...(hole ? [{ label: `Play all ${n} from hole 1`, note: 'Only a full round counts as a best', go: () => startGolf(0, at) }] : [])]) };
    }
    const ring = BARE || !KENDAMA ? null : near([KENDAMA.x, KENDAMA.z], 5, P) ? { ...KENDAMA, title: DAMA.spot?.title } : DAMA.more.filter(q => near([q.x, q.z], 5, P)).map(q => ({ ...standAt(q), title: q.title }))[0];
    if (ring) return { name: ring.title ?? 'The kendama bench', say: 'plays kendama', go: () =>
      openMenu(ring.title ? `Kendama at ${ring.title.replace(/^The /, 'the ')}` : 'Kendama by the water', [{ label: 'Play', note: `${kendamaDone(state).length}/${TRICKS.length} learned · best line ${state.kendamaBest?.line ?? 0} · best moshikame ${state.kendamaBest?.mosh ?? 0}`, go: () => startKendama(ring) }, ...(club?.riding() ? [{ label: 'Play with your friends', note: 'Everyone on your ride is asked', go: () => club.games('dama') }] : [])]) };
    if (RANGE && canPlay(state, 'range') && near(RANGE.mat, 5, P)) return { name: 'The slingshot range', say: 'shoots', go: () => openGame('Slingshot range', [
      { label: 'Shoot the five targets now', note: 'Practice, no clock', go: () => startShooting(true) },
      { label: 'Biathlon race', note: `Ride round the red flag and back, then shoot. Each can left standing adds ${MISS} s.${state.biathlonBest != null ? ` Best ${clock(state.biathlonBest)}` : ''}`, go: () => { if (!afoot || bikeHere()) startRun(); } }, ...(club?.riding() ? [{ label: 'Play with your friends', note: 'Everyone on your ride is asked', go: () => club.games('cans') }] : [])]) };
    const stand = canPlay(state, 'range') && standHere(P);
    if (stand) return { name: stand.name, say: 'shoots', go() {
      const got = state.wild?.[stand.key];
      openGame(stand.name, [{ label: `Shoot the ${stand.cans.length} targets`, note: `${stand.dist.map(US.yd).join(', ')} yards · ${stand.stones} stones${got ? ' · made it already' : ' · all down and the part left here is yours'}`, go: () => startShooting(true, stand) }]);
    } };
    const at = gunClub.at(P);
    if (at) return clubCard(at);
    const field = paint.at(P);
    if (field) return { name: field.name, say: 'plays paintball', go: () => paintCard(field) };
    const table = tableHere(P);
    if (table) return { name: `Dominoes at ${table.name}`, say: `sits down with ${table.rival}`, table: true, go() {
      const r = state.dominoes;
      openMenu(`Dominoes at ${table.name}`, [{ label: `Play ${table.rival}`, note: r ? `Won ${r.won}, lost ${r.lost}${r.drawn ? `, drawn ${r.drawn}` : ''}` : `Draw seven tiles each. First out wins, or close the line.`, go: () => startDominoes(table) }]);
    } };
    return null;
  }
  // The mouse as the shooting club and paintball read it.
  const gameMouse = { take: () => { mouseDX = mouseDY = 0; mouseHeld = mouseAim = false; }, move: () => { const m = [mouseDX, mouseDY]; mouseDX = mouseDY = 0; return m; }, held: () => mouseHeld, free: () => { if (document.pointerLockElement) document.exitPointerLock?.(); } };
  // ---- The disc shop and the shooting club (clubs.js, clubgames.js): what each spot offers. ----
  const gunClub = window.club = createClubGames({ scene, camera, state, save, earn, toast, sound, panel, bar, fill, bow: bowView, did, slingsOwned: owned, slingId, sling,
    steadiness: () => shake(state) * inTheDark(), pickSling: id => { gear.sling = id; }, windAt: (x, z) => windAt(state.wind, x, z, exposure(world, x, z)), touching: fingers, end: () => getOn(),
    standAt: (x, z, yaw) => { stand(x, z, yaw); me.visible = false; }, mouse: gameMouse,
    night: nightNow, things: standing, dared: dareShot, warping: shotWarp, warpSwitch: shotSwitch, landed: shotLanded });
  // ---- Filming on the kendama (filming.js, filmgame.js): you film them, they film you, and you watch it back. ----
  const film = window.film = createFilmGame({ scene, camera, renderer, sound, talked, toast, touching: fingers, near: nearFor, mouse: gameMouse, ground, you: { me, get pose() { return meDo; } },
    walk: (aim, yaw, dt) => walkOn(aim, yaw, dt, 0.45), when: filmDate,
    ended(clip, played) {
      const r = mode?.r;
      getOn();                                     // on your feet again, wherever you filmed from
      if (versus?.kind === 'hang') versus.at = [me.position.x, me.position.z];
      if (r?.at && !r.at.leaving && clip) filmCard(r, clip, played);
    } });
  // The date a camcorder burns in: OCT 14, and the time.
  function filmDate() {
    const y = ((state.year % 12) + 12) % 12, h = state.settings.daynight ? state.clock : 12.5;
    return `${['MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB'][Math.floor(y)]} ${1 + Math.floor(y % 1 * 30)}  ${Math.floor(h + 11) % 12 + 1}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  let lent = null;                                 // { r, id }: a camera of theirs, while you're with them
  const camFor = r => lent?.r === r ? lent.id : videoOf(state);
  // ---- The kendama circle (circle.js, circling.js): whoever is about joins you while you play. ----
  let circleAbout = { riders: [], hang() {}, leave() {}, busy: () => true, fire: () => null, music: () => null };   // main.js: who is about, and what they are at
  const jam = window.circle = createCircling({ scene, camera, sound, toast, talked, film, about: () => circleAbout });
  const pocketPlay = createPocketPlay({ scene, state, sound, toast, earn, save, circle: jam }), winterPlay = window.winterPlay = createWinterPlay({ scene, state, sound, toast, earn, save, snowAt });
  function circleOver(was) {
    if (!was?.played.length) return;
    for (const { r, t } of was.played) if (r && t > 20) meetNow(r);              // a while playing together is time spent together
    const best = state.kendamaBest, first = !best.circle;
    if (was.top > (best.circle ?? 0)) best.circle = was.top;
    if (first && was.top >= 2) earn(3, `Your first kendama circle: you and ${was.top} others.`);
  }
  function filmThem(r) {
    getOff('film', { r });
    me.visible = false;
    film.begin(r, camFor(r));
  }
  function filmMe(r) { startKendama(film.roll(r, camFor(r)), r); }
  function filmCard(r, clip, played = false) {
    const say = (text, bad) => { r.gest = bad ? 'laugh' : 'nod'; talked(r.name, `“${text}”`); return `<div style="font-size:19px;margin-top:4px">${r.name}: “${text}”</div>`; };
    let line = '';
    if (clip && played) {
      const m = mate(state, r.id);
      if (!clip.shown) {
        clip.shown = true;
        if (!m.filmed) { m.filmed = 1; earn(2, `The first clip with ${r.name}.`); levelUp(r, bond(state, r.id, 1)); } else m.filmed++;
        save();
      }
      line = say(clip.you ? (clip.trick ? pickOne(['See? That is you. That is actually you.', 'Look how calm you are. Again!', 'That one goes in the video.']) : pickOne(['We will get it next time. Good knees, though.', 'I like the misses. Keep the misses.'])) : clip.verdict ?? 'Ha. Look at that.');
    } else if (clip) line = `<div style="font-size:15px;opacity:.9;margin-top:4px">${clip.trick ? `${clip.trick}, on tape` : 'No land in this one, but it is all on tape'}</div>`;
    const cam = camFor(r), again = () => filmCard(r, clip, played);
    openMenu(`Filming with ${r.name}${line}`, [
      ...(clip ? [{ label: played ? 'Watch it again' : 'Watch it back', note: `${clip.name === r.name && !clip.you ? r.name : 'You'}, on the ${VIDEO[clip.cam].name}`, go: () => { getOff('film', { r }); me.visible = held.visible = false; film.play(clip, r); } }] : []),
      { label: clip && !clip.you ? 'Film another' : `Film ${r.name}`, note: 'You on the camera: frame it, hold focus, follow the tama', go: () => filmThem(r) },
      { label: `${r.name} films you`, note: 'You on the kendama, and see how it looked after', go: () => filmMe(r) },
      { label: 'Another camera', note: `In hand: ${VIDEO[cam].name}`, go: () => {
        const theirs = theirVideo(r.i), own = videosOf(state);
        openMenu('Which camera?', [...own.map(id => ({ label: VIDEO[id].name, note: VIDEO[id].kind, go: () => { lent = null; state.gear.vid = id; again(); } })),
          ...(own.includes(theirs) ? [] : [{ label: `${r.name}'s ${VIDEO[theirs].name}`, note: `${VIDEO[theirs].kind}. Theirs, to borrow while you're here`, go: () => { lent = { r, id: theirs }; again(); } }])], { back: 'Back', up: again, talk: r });
      } }], { back: 'Put the camera away', talk: r });
  }
  const pickOne = list => list[Math.floor(Math.random() * list.length)];
  // ---- Paintball (paintball.js, paintgame.js). ----
  const paint = window.paint = createPaintGame({ scene, camera, state, toast, sound, panel, slingsOwned: owned, did, touching: fingers, near: nearFor, mouse: gameMouse,
    standAt: (x, z, yaw) => { stand(x, z, yaw); me.visible = false; },
    smoke,
    side: () => ({ lift: meDo.lift, held: meDo.what ? showing(meDo.what) : null }),
    bag: { weed: () => !!smokeKind(state).weed,
      give(kind) {                                 // found on the course: into the bag, and what V, N or L3 reaches for next
        const what = kind === 'beer' ? 'beer' : 'smoke', id = kind === 'beer' ? HOUSE_BEER : kind === 'smoke' ? HOUSE_SMOKE : kind;
        (what === 'beer' ? addBeer : addSmoke)(state, id, 1);
        pantry(state); (state.now.want ??= {})[what] = id;
        if (!sipping) holding = upNext = what;
      } },
    over(was, res) {
      const { M } = was, top = M.order.slice(0, 3).map((p, i) => `${i + 1}. ${p.name} ${p.tags}`).join(' · '), other = was.mode === 'ffa' ? 'team' : 'ffa', prize = M.won && winGun(was.field.c.prize);
      getOn();
      for (const r of was.riders) { mate(state, r.id).met++; levelUp(r, bond(state, r.id, 1)); }   // a match together is time spent together
      if (res.caps) earn(res.caps, M.won ? 'Paintball won' : 'Paintball'); else save();
      if (prize) toast(`First win at ${was.field.c.name}: the ${prize} is yours. Take it anywhere.`, 6);
      openMenu(M.won ? (M.teams ? 'Your team won!' : 'You won!') : M.drawn ? 'A draw' : M.teams ? `${M.score[1]} to ${M.score[0]}: next time` : `${ordinal(M.place)} of ${M.players.length}`, [
        { label: 'Again', note: `${top}${was.streak > 2 ? ` · best run ${was.streak}` : ''}${was.hits ? ` · ${was.hits} caps off the spliff` : ''}${res.best ? ' · your best yet' : ''}`, go: () => startPaint(was.field, was.mode, was.riders) },
        { label: PAINT_MODES[other], note: paintSays(other, was.field.c), go: () => startPaint(was.field, other) },
        ...elsewhere(was.field),
        { label: 'Done', note: '', go() {} }]);
    } });
  const ordinal = n => ['', '1st', '2nd', '3rd'][n] ?? `${n}th`;
  const paintSays = (mode, c) => mode === 'ffa' ? `Everyone for themselves, ${c.n} of you, first to ${c.to.ffa}` : `${['Three on three', 'Four on four', 'Five on five'][c.n / 2 - 3]}, first to ${c.to.team}`;
  const paintSpot = (F = paint.field()) => [F.sign.x, F.sign.z, Math.atan2(F.x - F.sign.x, F.z - F.sign.z)];
  // The gun a bigger course gives for the first win there, if you haven't it yet: its name.
  function winGun(id) { if (!id || gear.slings.includes(id)) return null; gear.slings.push(id); return SLINGS[id].name; }
  // Who turns up, n of them: riders you know best (or haven't met: a bit of luck in it) and the crowd, turn about.
  let cameWith = () => null;                 // whoever asked you along to it plays, for one
  function paintRiders(n) {
    const pal = cameWith();
    const by = r => mate(state, r.id).n / 10 + Math.random(), named = ROSTER.filter(r => !r.crowd).sort((a, b) => by(b) - by(a)), crowd = ROSTER.filter(r => r.crowd).sort((a, b) => by(b) - by(a));
    const all = Array.from({ length: n + 1 }, (_, i) => (i % 2 ? crowd : named)[i >> 1]).filter(r => r && r.id !== pal?.id).slice(0, n);
    if (pal) all[0] = ROSTER.find(r => r.id === pal.id) ?? all[0];
    return all;
  }
  function startPaint(F, kind, riders = paintRiders(F.c.n - 1)) {
    const [x, z] = paintSpot(F);
    if (!afoot) { if (!near([x, z], 5)) park(x, z); }
    else if (!near([x, z], 12, me.position)) { parkPose(null); parkAt(x, z); parkBike(); }   // off to another course: the bike comes along
    getOff('paint', {});
    paint.start(F, kind, riders, riders.map(riderLook));   // in the clothes they ride in
    lampForIt();
  }
  // The other courses on this map, from any of their signs: straight there, bike and all.
  const elsewhere = F => FIELDS.filter(o => o !== F).map(o => ({ label: `Play ${o.c.name}`, note: `${o.c.n} players: ${o.c.say}`, go: () => paintCard(o, F) }));
  function paintCard(F, from = null) {
    const gun = SLINGS[F.c.prize], more = gun && !gear.slings.includes(F.c.prize) ? ` · win here once and the ${gun.name} is yours` : '';
    openMenu(F.name, [...['ffa', 'team'].map(k => ({ label: PAINT_MODES[k], note: `${paintSays(k, F.c)}${k === 'ffa' ? ' · every sling, gun and bow you own, in paint' : more}${paint.note(k, F)}`, go: () => startPaint(F, k) })),
      ...(from ? [] : elsewhere(F))], from ? { back: 'Back', up: () => paintCard(from) } : {});
  }
  function startClub(kind, round) {
    const at = kind === 'skeet' ? CLUB.skeet.stations[3] : kind === 'long' ? CLUB.long.mat : CLUB.near.mat, a = (kind === 'skeet' ? CLUB.skeet : kind === 'long' ? CLUB.long : CLUB.near).facing;
    const back = kind === 'skeet' ? 6 : 2.5, x = at[0] - Math.sin(a) * back, z = at[1] - Math.cos(a) * back;
    if (!world.blocked(x, z)) park(x, z); else park(...at);
    getOff('club', {});
    gunClub.start(kind, round);
    lampForIt();
  }
  const bestOf = (v, unit = '') => v ? ` · best ${v}${unit}` : '';
  const clubOption = {
    long: () => ({ label: 'Long range', note: `${LONG_SHOTS} rounds through a scope at steel ${US.yd(CLUB.long.gongs[0].dist)} to ${US.yd(CLUB.long.gongs.at(-1).dist)} yards out. Mind the wind${bestOf(Math.max(0, ...Object.values(gunClub.best().long)))}`, go: () => startClub('long') }),
    archery: () => ({ label: 'Archery', note: `${ENDS} arrows at butts ${US.yd(18)}, ${US.yd(30)} and ${US.yd(45)} yards out${gear.slings.some(id => SLINGS[id]?.type === 'bow') ? '' : `, with the club's ${SLINGS.sage.name}`}${bestOf(gunClub.best().archery)}`, go: () => startClub('archery') }),
    pops: () => ({ label: 'Pop-up targets', note: `${POP_TIME} seconds with your ${sling().name}. Leave the blue ones${bestOf(gunClub.best().pops)}`, go: () => startClub('pops') }),
    skeet: () => ({ label: 'Skeet, a short round', note: `12 clays from three stations${bestOf(gunClub.best().skeet[12], '/12')}`, go: () => startClub('skeet', 12) }),
    full: () => ({ label: 'Skeet, the full round', note: `25 clays, all eight stations${bestOf(gunClub.best().skeet[25], '/25')}`, go: () => startClub('skeet', 25) }),
  };
  function clubCard(at) {
    const S = CLUB.shop;
    if (at === 'disc') return { name: CLUB.disc.name, say: 'looks at the discs', go: () => openDiscShop() };
    if (at === 'shop') return { name: S.name, say: 'goes in', go: () => openGunShop() };
    const [name, say, keys] = { long: ['The long range', 'shoots', ['long']], near: ['Archery and pop-up targets', 'shoots', ['archery', 'pops']], skeet: ['The skeet field', 'shoots skeet', ['skeet', 'full']] }[at];
    return { name, say, go: () => openGame(`${S.name} · ${name}`, keys.map(k => clubOption[k]())) };
  }
  // Something bought over a shop's counter; what: its name. Returns whether it was.
  function buy(price, what, give) {
    if (state.caps < price) { toast(`${price} caps: you have ${state.caps}.`, 2.5); return false; }
    state.caps -= price; give(); sound.pickup?.(); toast(`Bought: ${what}.`, 2.5); save();
    return true;
  }
  const outside = () => ({ back: afoot ? 'Back outside' : 'Back on the bike' });
  // A club's counter: its groups (gear.js) are the tabs along the top, as the corner store's aisles are.
  // goods: [[the group, what is left in it to buy]], asked afresh each time; tile(id) is { g, note, give, said }.
  function openGoods(title, goods, tile, none, out, k = 0, sel = 0) {
    const all = goods(); k = Math.max(0, Math.min(k, all.length - 1));
    const go = (to, at = 0) => openGoods(title, goods, tile, none, out, to, at);
    openMenu(title, all.length ? all[k][1].map((id, i) => {
      const { g, note, give, said } = tile(id);
      return { label: g.name, note, price: g.price, go: () => { if (buy(g.price, g.name, give) && said) toast(said, 3); go(k, i); } };
    }) : [none], { shop: { tabs: all.map(x => x[0]), at: k, turn: go }, sel: Math.max(0, Math.min(sel, (all[k]?.[1].length ?? 1) - 1)), ...out() });
  }
  function openDiscShop(sel = 0) {
    openMenu(`${CLUB.disc.name} · ${state.caps} caps`, [
      { label: 'The discs', note: 'Putters to drivers, and your own again in other plastics', go: () => openDiscWall() },
      { label: 'Build your own disc', note: 'Pick how far it goes and how it flies, and they press it while you wait', go: () => openDiscBench() }], { sel, ...outside() });
  }
  // The bench (Finn, 2027-01-01: "a disk builder"; docs/golf.md, "Building a disc"): a dial a row on the shop's card, the flights drawn beside it (discbench.js). The design stays on it while the game is open.
  const bench = createDiscBench(); let design = freshDisc(), benchHand = 1;
  function openDiscBench() {
    const arm = armOf(state), dial = (label, what, value, more = {}) => Object.defineProperties({ label, turn: by => { turnDial(design, what, by, arm); sound.tick?.(); }, stay: (i, tapped) => { mode.sel = tapped ? i : mode.options.length - 1; } },
      { value: { get: value }, ...Object.fromEntries(Object.entries(more).map(([k, get]) => [k, { get }])) });
    const far = () => { const [x, z] = pathOf(design, 0, arm).at(-1); return Math.hypot(x, z); }, owned = () => gear.discs.some(q => q.split('~')[0] === madeId(design)), made = () => madeOf(madeId(design));
    const line = () => { const p = PATHS.find(q => q.id === pathNow(design, arm)), [l, r] = benchHand > 0 ? ['left', 'right'] : ['right', 'left']; return { right: `Finishes ${r}`, bend: `Turns ${r} and back`, straight: 'Straight', fade: `Fades ${l}`, hook: `Hooks ${l}` }[p.id]; };
    const press = () => {
      const id = madeId(design), g = DISCS[id];
      if (owned()) { toast('You have that very disc already. Change something.', 3); return; }
      if (state.caps < g.price) { toast(`${g.price} caps: you have ${state.caps}.`, 2.5); return; }
      state.caps -= g.price; gear.discs.push(id); gear.disc = id; if (gear.warp) gear.warp = false; gear.hand = 'disc'; sound.thunk?.(); save();
      bench.press(() => { sound.pickup?.(); toast(`Your own disc: ${g.mold}, ${g.flight}. It's the one in your hand now.`, 5); getOn(); });
    };
    bench.clear();
    openMenu('Build a disc', [
      dial('How far', 'reach', () => US.feet(far()), { note: () => `Thrown flat and full${arm ? ', with your arm' : ''}` }),
      dial('Flight path', 'path', line, { note: () => Object.keys(pathsAt(design.speed, design.glide, arm)).length > 1 ? 'The numbers below follow' : 'Nobody here throws one this fast hard enough to turn it' }),
      dial('Speed', 'speed', () => design.speed, { note: () => 'How fast it wants to be thrown' }),
      dial('Glide', 'glide', () => design.glide, { note: () => 'How long it floats' }),
      dial('Turn', 'turn', () => design.turn, { note: () => `Early on, drifts ${benchHand > 0 ? 'right' : 'left'}` }),
      dial('Fade', 'fade', () => design.fade, { note: () => `At the end, hooks ${benchHand > 0 ? 'left' : 'right'}` }),
      dial('Color', 'color', () => MADE_COLORS[design.color][0], { chip: () => `#${MADE_COLORS[design.color][1].toString(16).padStart(6, '0')}` }),
      dial('Stamp', 'stamp', () => MADE_STAMPS[design.stamp][1]),
      Object.defineProperties({ label: 'Press it', stay: press }, { price: { get: () => made().price }, note: { get: () => owned() ? 'You have this one' : `A ${made().kind}, ${flightText(design)}` } }),
    ], { shop: { busy: dt => { bench.frame(dt, design, { arm, hand: benchHand }); return bench.busy(dt); }, get other() { return benchHand > 0 ? 'See it forehand' : 'See it backhand'; }, swap: () => { benchHand = -benchHand; } }, back: 'Back', up: () => openDiscShop(1) });
    menuEl.classList.add('bench');
  }
  function openDiscWall() {
    // The discs you haven't got, then the ones you have in the other plastics.
    const again = () => gear.discs.flatMap(id => plasticsFor(gear.discs, id));
    openGoods(CLUB.disc.name, () => [...grouped(DISC_GROUPS, Object.keys(DISCS).filter(id => DISCS[id].price && !gear.discs.includes(id)).sort(bySpeed)), ...Object.values(PLASTICS).map(P => [`Yours again, in ${P.name}`, again().filter(id => PLASTICS[DISCS[id].plastic] === P).sort(bySpeed)]).filter(([, l]) => l.length)],
      id => { const g = DISCS[id]; return { g, note: g.plastic ? `${PLASTICS[g.plastic].note}. ${g.flight}` : `${g.kind[0].toUpperCase()}${g.kind.slice(1)}, ${g.flight}. ${flies(g, 1)}`, give: () => { gear.discs.push(id); gear.disc = id; }, said: `Bought: ${g.name}. It's the one in your hand now.` }; },
      { label: 'You own every disc they sell', note: 'The rest lie lost in the rough and the woods', go: () => openDiscShop() }, () => ({ back: 'Back', up: () => openDiscShop() }));
  }
  function openGunShop(sel = 0) {
    openMenu(`${CLUB.shop.name} · ${state.caps} caps`, [
      { label: 'The counter', note: 'Slingshots, BB guns, bows, rifles and shotguns, all yours to take along', go: () => openCounter() },
      ...Object.values(clubOption).map(f => f())], { sel, ...outside() });
  }
  function openCounter() {
    const L = locker(state), mine = id => gear.slings.includes(id) || L.rifles.includes(id) || L.shotguns.includes(id);
    openGoods(`${CLUB.shop.name} · the counter`, () => [...grouped(ARM_GROUPS, Object.entries({ ...SLINGS, ...RIFLES, ...SHOTGUNS }).filter(([id, g]) => g.price && !mine(id)).map(([id]) => id)),
        ['For the slingshot', Object.keys(AMMO)], ['Things to stake out and shoot at', Object.keys(STAKES).filter(id => !gear.stakes?.includes(id))]].filter(([, l]) => l.length),
      id => id in AMMO ? { g: { ...AMMO[id], name: `${AMMO[id].name}, ${AMMO[id].n} in a pouch` }, note: AMMO[id].note, give: () => { addAmmo(gear, id); gear.pouch = id; } }
        : id in STAKES ? { g: STAKES[id], note: `${STAKES[id].note}. Set up from your bag, anywhere`, give: () => { (gear.stakes ??= []).push(id); } }
        : id in SLINGS ? { g: SLINGS[id], note: slingNote(SLINGS[id]), give: () => { gear.slings.push(id); gear.sling = id; } }
        : id in RIFLES ? { g: RIFLES[id], note: `${rifleNote(RIFLES[id])}. Shoots steel anywhere, on foot`, give: () => { L.rifles.push(id); L.rifle = id; gear.hand = 'rifle'; } }
        : { g: SHOTGUNS[id], note: `${shotgunNote(SHOTGUNS[id])}. Clays anywhere, on foot`, give: () => { L.shotguns.push(id); L.shotgun = id; gear.hand = 'shotgun'; } },
      { label: 'You own everything on the wall', note: 'Go and shoot it', go: () => openGunShop() }, () => ({ back: 'Back', up: () => openGunShop() }));
  }
  // ---- Fishing (angling.js): from the bank, in first person. ----
  const fishing = window.fishing = createFishing({ scene, camera, state, save, earn, toast, sound, panel });
  function startFishing(spot) {
    getOff('fish', { boat: !!spot.boat });   // from a boat (boating.js), done fishing is back in the boat
    me.visible = false;
    fishing.start(spot);
  }
  // The start card's fishing option, when stopped within reach of water with a rod.
  const fishHere = () => speed() < 1.5 && (!BARE || got.rod()) ? fishing.offer(bike.x, bike.z, bike.heading) : null;
  // ---- With the friends on your ride (Finn, 2026-12-21: "play the games with friends"). friendgames.js has the rules, and its
  // referee runs on the host's device; what it last said is fg.S, and fg.next is the next thing it said, waiting until what is
  // in the air here has come down. A throw, a shot, or the kendama in a friend's hand comes straight from them (friendSaw) and
  // is drawn here as it happened; what came of it is theirs to say. ----
  const esc = s => clean(s, 14);
  const palName = id => id === club.me() ? 'You' : fg.S.players.find(p => p.id === id)?.name ?? 'Someone';
  const scores = () => fg.S.players.map(p => `${palName(p.id)} ${fg.S.game === 'dama' ? (fg.S.word.slice(0, fg.S.letters[p.id]).split('').join('-') || '–') + (fg.S.left[p.id] ? ` (prove it${fg.S.left[p.id] > 1 ? ` ×${fg.S.left[p.id]}` : ''})` : '') : fg.S.game === 'cans' ? fg.S.hits[p.id] : fg.S.score[p.id].reduce((a, b) => a + b, 0)}`).join(' · ');
  function friendSend(a, more) { fg.sent = fg.S.seq; club.send({ a, id: fg.S.id, seq: fg.S.seq, ...more }); }
  function friendsDone() { for (const f of fg.stones) scene.remove(f.mesh); fg = null; cue.style.display = 'none'; }
  // From party.js, each time the referee speaks of a game you are in. False if you can't be brought to it.
  function friendGame(S, start, free) {
    const here = fg?.S.id === S.id;
    if (!here) {
      if (!start || !free || S.phase !== 'play') return S.phase === 'over';
      if (fg) { friendsDone(); if (mode?.friends) getOn(); }   // the last one, never shown its end (paused)
      startFriends(S);
      return true;
    }
    if (!mode?.friends) { friendsDone(); return false; }
    if (!S.players.some(p => p.id === club.me())) { friendsDone(); toast('Two of your turns went by, so they played on without you.', 5); getOn(); return true; }
    if (S.phase === 'over' || S.seq !== fg.S.seq) { fg.next = S; fg.hold = 1.2; return true; }
    const was = fg.S;
    fg.S = S;
    if (S.game === 'cans') syncCans(S, was);
    return true;
  }
  let stays = false;                               // the kendama mode (kenmode.js): a game put away leaves you standing there, not on the bike
  function startFriends(S) {
    if (mode?.kind === 'menu') { menuEl.style.display = 'none'; mode = null; if (afoot) toFoot(me.position.x, me.position.z, me.rotation.y); }
    if (mode) getOn();                             // walking about: the bike comes too
    const ids = S.players.map(p => p.id), i = ids.indexOf(club.me()), n = ids.length;
    fg = { S, next: null, hold: 0, sent: -1, ids, stones: [], streams: {}, q: [], out: [], outT: 0, play: 0, spot: null, spots: null };
    if (S.game === 'disc') {
      useCourse(S.course);
      const h = HOLES[0], a = Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), side = (i - (n - 1) / 2) * 1.6;
      park(h.tee[0] - Math.sin(a) * 5 + Math.cos(a) * side, h.tee[1] - Math.cos(a) * 5 - Math.sin(a) * side);
      getOff('disc', { friends: true, first: 0, hole: -1, strokes: [], throws: 0, lie: [...h.tee], disc: null, wait: 0, hand: 1, bank: 0, wind: [0, 0], said: '', pull: null, tip: 0, pullPower: 0 });
      discTurn(S);
    } else if (S.game === 'dama') {
      // Stood in a ring round where whoever asked was, facing in, the bikes behind.
      const [x, z, yaw] = S.at;
      fg.spots = Object.fromEntries(ids.map((id, k) => { const a = yaw + k / n * Math.PI * 2; return [id, { x: x + Math.sin(a) * 1.6, z: z + Math.cos(a) * 1.6, yaw: a + Math.PI }]; }));
      fg.spot = fg.spots[club.me()];
      park(x + (fg.spot.x - x) * 2.3, z + (fg.spot.z - z) * 2.3);
      if (stays) afoot = true;
      startKendama({ x: fg.spot.x, z: fg.spot.z, facing: fg.spot.yaw });
      mode.friends = true;
      damaTurn(S);
    } else {
      const r = S.range, fx = Math.sin(r.facing), fz = Math.cos(r.facing), side = [-0.9, 0.9, -1.8, 1.8][i];   // one mat for everyone's aim; stood side by side to each other's eyes
      park(r.mat[0] - fx * 3 + fz * side * 1.4, r.mat[1] - fz * 3 - fx * side * 1.4);
      buildTargets(r, freeCans);
      scene.add(freeCans);
      startShooting(true, r);
      mode.friends = true;
      Object.assign(fg, { wave: 0, end: performance.now() + S.t * 1000, left: S.t, open: false, spot: { x: r.mat[0] + fz * side, z: r.mat[1] - fx * side, yaw: r.facing } });
      toast(`Most cans down in ${ROUND} seconds. Everyone has the ${sling().name}, at the same cans.`, 4);
    }
  }
  // The next thing the referee said, once what is going on here is done with: a turn, or the end. True if the game is over.
  function friendNext(dt, ready) {
    if (!fg.next || !ready || (fg.hold -= dt) > 0) return false;
    const S = fg.next;
    fg.next = null;
    if (S.phase === 'over') { friendsOver(S); return true; }
    if (S.game === 'disc') discTurn(S); else damaTurn(S);
    return false;
  }
  function friendsOver(S) {
    fg.S = S;
    const id = club.me(), won = S.winners.includes(id), beat = S.players.length - S.winners.length, names = S.winners.filter(w => w !== id).map(palName).join(' and ');
    const said = S.why ? 'Everyone else has left the game.' : !beat ? 'A tie!' : won ? `You win${names ? `, level with ${names}` : ''}!` : `${names} win${S.winners.length > 1 ? '' : 's'}.`;
    const all = scores();
    if (S.game === 'disc') {
      showCard(said);
      // The whole course, every hole of it holed: a round like any other.
      if (!S.why && S.count === HOLES.length && !fg.up) rec().discBest = Math.min(rec().discBest ?? Infinity, S.score[id].reduce((a, b) => a + b, 0));
      park(mode.lie[0] + 1.5 + fg.ids.indexOf(id), mode.lie[1]);
    }
    friendsDone();
    KS.game(KS.statsOf(state), S, id);
    if (won && beat) { sound.go(); earn(3 + beat, `${said} ${all}.`); } else if (S.game !== 'disc') toast(`${said} ${all}`, 7);   // disc golf's card says it
    getOn();
  }
  // Straight from another player: x.k is the game it belongs to.
  function friendSaw(from, x) {
    if (!fg || !mode?.friends || x?.k !== fg.S.game || !fg.S.players.some(p => p.id === from)) return;
    const nums = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
    if (x.k === 'disc' && nums(x.p, 8)) {
      if (from !== (fg.next ?? fg.S).turn) return;
      if (fg.next?.phase === 'play') { fg.hold = 0; friendNext(0, true); }       // still looking at the last throw: on to this one
      if (mode.fly) { mode.fly = null; cue.style.display = 'none'; }
      const [px, py, pz, yaw, pitch, power, bank, hand] = x.p, g = DISCS[x.disc] ?? DISCS.aviar;
      mode.disc = launch('disc', px, py, pz, yaw, pitch, Math.max(0, Math.min(1.2, power)), g, { bank, hand: hand < 0 ? -1 : 1, wind: fg.S.wind });
      mode.theirYaw = yaw; mode.wait = 0;
      tint(discMesh, g.color, g.glow);
      discMesh.visible = trail.visible = true;
      setLine(trail, [[px, py, pz]]);
      sound.whoosh();
    } else if (x.k === 'cans' && nums(x.p, 6)) {
      if (fg.stones.length > 12) return;
      const mesh = stoneMesh.clone(); mesh.visible = true; mesh.scale.setScalar(1.6); scene.add(mesh);
      fg.stones.push({ mesh, s: launch('stone', ...x.p.slice(0, 5), Math.max(0, Math.min(1, x.p[5])), sling()) });
    } else if (x.k === 'dama' && Array.isArray(x.f) && Number.isInteger(x.seq) && x.seq >= fg.S.seq && x.seq < fg.S.seq + 20) {
      const q = x.seq === fg.S.seq ? fg.q : (fg.streams[x.seq] ??= []);
      if (q.length < 20000) q.push(...x.f.filter(f => nums(f, 4)));
    }
  }

  // Disc golf. A new turn: the lies, the scores and the wind are the referee's; on a new hole the flyover, and the card.
  function discTurn(S) {
    const id = club.me(), fresh = S.hole !== mode.hole, first = mode.hole < 0, mine = S.turn === id, h = HOLES[S.hole], D = S.did;
    fg.S = S;
    Object.assign(mode, { hole: S.hole, strokes: [...S.score[id]], throws: S.throws[id], lie: [...S.lie[id]], disc: null, wait: 0, pull: null });
    if (D?.id === id && D.what === 'up') fg.up = true;
    if (fresh && !first) showCard(false);
    if (fresh) mode.said = '';
    discMesh.visible = false;
    toHole(fresh);
    mode.wind = S.wind;
    wasHeld = true;                                // a button held from watching does not throw
    if (!mine) {                                   // out of the way: back from the lie, side by side
      const a = mode.yaw, side = -1.7 - fg.ids.filter(p => p !== S.turn).indexOf(id) * 0.9;   // the watching camera is on the other side
      stand(mode.lie[0] - Math.sin(a) * 2.2 + Math.cos(a) * side, mode.lie[1] - Math.cos(a) * 2.2 - Math.sin(a) * side, a);
    }
    const par = D && HOLES[D.hole]?.par, about = !D || D.id === id && D.what !== 'up' ? '' : D.what === 'in' ? `${palName(D.id)}: in the basket in ${D.n}. ${word(D.n, par)}. `
      : D.what === 'up' ? `${palName(D.id)}: picked up at ${D.n}. ` : '';
    if (first) toast(`${courseName()}, ${S.count} hole${S.count > 1 ? 's' : ''}, a throw at a time: farthest out goes next. ${mine ? 'You throw first' : `${palName(S.turn)} throws first`}.`, 6);
    else if (about || mine) toast(about + (mine ? 'Your throw.' : ''), 3.5);
    if (h) circle.visible = true;
  }
  // Every frame of the round that is not your own aim or your own disc in the air. True if it took the frame.
  function friendDisc(dt) {
    const S = fg.S, own = S.turn === club.me() && fg.sent !== S.seq;
    if (mode.fly) return false;
    if (own && (mode.disc || !fg.next)) return false;
    const h = HOLES[mode.hole], by = ground(...h.basket);
    discBar(false); path.visible = false;
    if (mode.disc) {                               // theirs, thrown again here
      const d = mode.disc;
      d.theirs = true;                              // breaks no ring of yours, and pays you nothing
      flyOn(d, dt, was => {
        const hit = d.done || d.slide ? null : basket(d, was, h.basket[0], by, h.basket[1]);
        if (hit === 'chains') { sound.chains(); d.x = h.basket[0]; d.z = h.basket[1]; d.y = by + BASKET.tray + 0.05; mode.disc = null; mode.wait = 2; return true; }
        if (hit) sound.clank();
      });
      drawDisc(d, dt);
      if (d.done) { if (d.done === 'water') sound.plop(1); mode.disc = null; mode.wait = 1.6; }
    } else if ((mode.wait -= dt) <= 0) {
      fg.hold = 0;
      if (friendNext(dt, true)) return true;
      if (fg.S !== S) return true;                 // the next turn: drawn from the next frame
    }
    // Behind whoever is up, looking where they look, then after the disc, then at where it lies.
    const lie = S.lie[S.turn] ?? h.tee, yaw = club.at(S.turn)?.yaw ?? Math.atan2(h.basket[0] - lie[0], h.basket[1] - lie[1]), fx = Math.sin(yaw), fz = Math.cos(yaw), y = ground(...lie);
    me.visible = true; held.visible = false; me.rotation.y = yaw;
    meDo.throws = { hand: 1, pull: 0, thru: 0, bank: 0, disc: false };
    if (camera.fov !== 58) { camera.fov = 58; camera.updateProjectionMatrix(); }
    if (mode.disc) { const d = mode.disc; follow(d.x - Math.sin(mode.theirYaw) * 6, d.y + 3, d.z - Math.cos(mode.theirYaw) * 6, discMesh.position, dt); }
    else if (mode.wait > 0) follow(camera.position.x, camera.position.y, camera.position.z, discMesh.position, dt);
    else follow(lie[0] - fx * 4.2 + fz * 1.5, y + 2.4, lie[1] - fz * 4.2 - fx * 1.5, new THREE.Vector3(lie[0] + fx * 10, y + 1.2, lie[1] + fz * 10), dt);
    tell(`${S.turn === club.me() ? 'Your disc is down' : `${palName(S.turn)} to throw`}\n${S.turn === club.me() ? '' : `${US.feet(Math.hypot(lie[0] - h.basket[0], lie[1] - h.basket[1]))} out · `}${scores()}`, `${mode.hole}|${S.turn}|${S.throws[S.turn]}`);
    return true;
  }

  // Kendama. Each go has a kendama of its own from the referee's seed. The player's stick and buttons go to the others frame
  // by frame, rounded the same at both ends, so theirs does just what this one did.
  const DAMA_BATCH = 0.1, DAMA_DELAY = 0.15;       // seconds of frames sent at a time; how far behind the others watch, so it runs smoothly
  function damaTurn(S) {
    const id = club.me(), mine = S.turn === id, at = fg.spots[S.turn], D = S.did, line = S.set?.join(' › ');
    fg.S = S;
    kdm = window.kendama = KD.createKendama({ rand: seeded(S.seed) });
    fg.q = fg.streams[S.seq] ?? []; fg.streams = Object.fromEntries(Object.entries(fg.streams).filter(([q]) => q > S.seq));
    Object.assign(fg, { out: [], outT: 0, play: -DAMA_DELAY });
    Object.assign(mode, { watch: !mine, facing: at.yaw, said: '', saidT: 0, pause: 0, popT: 0, pop: '', ...kenPose() });
    me.position.set(at.x, ground(at.x, at.z), at.z);
    snap = true;
    camera.fov = mine ? 55 : 42; camera.updateProjectionMatrix();
    const you = D?.id === id, n = D && palName(D.id), has = w => you || w === 'You' ? 'have' : 'has', up = palName(S.turn), spelled = p => S.word.slice(0, S.letters[p]).split('').join('-');
    const was = !D ? '' : { set: `${n} set ${line}. `, made: `${n} matched it. `, out: `${D.by ? `${palName(D.by)} proved it. ` : ''}${n} spelled ${S.word}: out. `, miss: `${D.by ? `${palName(D.by)} proved it. ` : ''}${n} ${has(n)} ${spelled(D.id)}. `,
      again: `${n} missed. `, spent: '', called: `${n} called it: prove it! `, unproven: `${n} missed it: no letter for ${D.by === id ? 'you' : palName(D.by)}. `, pass: `${n} missed the set. `, left: '' }[D.what] ?? '';
    const yours = { set: 'Your set, one try: land a line the others have to match, then hold the grip button to put it down.', try: `${S.tries > 1 ? `${S.tries} tries` : 'Last try'}: ${line}.`, choose: 'Out of tries. Call "prove it", or take the letter?', prove: `Land your own line once more: ${line}.` }[S.step];
    const theirs = { set: `${up} sets.`, try: `${up} tries it${S.tries > 1 ? `, ${S.tries} tries` : ', last try'}.`, choose: `${up} is out of tries. Prove it?`, prove: `${up} has to prove it.` }[S.step];
    if (D?.what === 'called' || D?.what === 'out') { pop(D.what === 'called' ? 'PROVE IT' : 'K-E-N', 1.6, D.what === 'called' ? '#facc15' : '#f87171'); sound.go(); }
    fg.choice = null;
    toast(was + (mine ? yours : theirs), mine ? 6 : 3.5);
  }
  // Out of tries, with a prove-it left: the toss button calls it, the grip button takes the letter. Only a fresh press counts.
  function proveOrTake(dt, i) {
    const c = fg.choice ??= { t: 0, toss: true, alt: true };
    c.t += dt;
    const toss = i.toss && !c.toss, alt = i.alt && !c.alt;
    c.toss = i.toss; c.alt = i.alt;
    if (c.t > 0.6 && fg.sent !== fg.S.seq && (toss || alt)) friendSend(toss ? 'prove' : 'miss');
  }
  function friendDama(dt, stepDt, i) {                 // i: KD.hands' input
    const S = fg.S, k = kdm, ev = [];
    if (S.step === 'choose') { if (!mode.watch) proveOrTake(dt, i); return ev; }
    if (mode.watch) {
      const q = fg.q, late = q.length > 400 ? 9 : q.reduce((n, f) => n + f[0], 0) / 1e4;
      if (!q.length) { fg.play = -DAMA_DELAY; return ev; }
      fg.play += dt * (late > 2 ? 4 : late > 0.5 ? 1.5 : 1);                   // behind: caught up without skipping any
      while (q.length && fg.play >= q[0][0] / 1e4) {
        const [ms, on, x, y] = q.shift();
        fg.play -= ms / 1e4;
        ev.push(...k.step(on & 8 ? 0 : ms / 1e4, { x: x / 20, y: y / 20, toss: !!(on & 1), flip: !!(on & 2), alt: !!(on & 4), inward: !!(on & 16), stall: !!(on & 32), down: !!(on & 64), press: !!(on & 512), trick: on & 128 ? 'barrel' : on & 256 ? 'tre' : null }));
      }
      return ev;
    }
    if (fg.sent === S.seq) return k.step(fg.dropped ? stepDt : 0, { x: 0, y: 0, toss: false, flip: false, alt: false });   // done: only a drop finishes falling
    const ms = Math.max(1, Math.round(dt * 1e4)), x = Math.round(i.x * 20), y = Math.round(i.y * 20), on = i.toss | i.flip << 1 | i.alt << 2 | (stepDt === 0) << 3 | i.inward << 4 | i.stall << 5 | i.down << 6 | (i.trick === 'barrel') << 7 | (i.trick === 'tre') << 8 | i.press << 9;
    fg.out.push([ms, on, x, y]);
    ev.push(...k.step(on & 8 ? 0 : ms / 1e4, { x: x / 20, y: y / 20, toss: !!(on & 1), flip: !!(on & 2), alt: !!(on & 4), inward: !!(on & 16), stall: !!(on & 32), down: !!(on & 64), press: !!(on & 512), trick: on & 128 ? 'barrel' : on & 256 ? 'tre' : null }));
    if ((fg.outT += dt) >= DAMA_BATCH) flushDama();
    const say = judgeLine(S, k.names, ev);
    if (say.busy) club.send({ a: 'busy', id: S.id, seq: S.seq });
    if (say.used) toast('That line has been set already this game: a different one.', 3);
    if (say.a) { fg.dropped = say.a === 'miss' && !say.wrong; flushDama(); friendSend(say.a, { names: say.names }); if (say.wrong) toast(say.wrong, 3); }
    return ev;
  }
  function flushDama() { if (fg.out.length) club.send({ show: { k: 'dama', seq: fg.S.seq, f: fg.out } }); fg.out = []; fg.outT = 0; }
  function damaSays(said) {
    const S = fg.S, got = kdm.names, mine = !mode.watch;
    const next = S.word[S.letters[S.turn]], gripKey = onPad ? '△' : fingers() ? 'Grip' : 'F', P = onPad ? ['✕', '△'] : fingers() ? ['Toss', 'Grip'] : ['Space', 'F'];
    if (S.step === 'choose') return [mine ? `${P[0]} prove it: ${palName(S.setter)} must land it again, or you keep your letter off\n${P[1]} take the ${next}` : `${palName(S.turn)}: prove it, or take the ${next}?`, S.set.join(' › '), scores()].join('\n');
    const top = S.set ? `${S.step === 'prove' ? mine ? 'Prove it' : `${palName(S.turn)} to prove it` : `${mine ? 'Match' : `${palName(S.turn)} to match`} (${S.tries > 1 ? `${S.tries} tries` : 'last try'})`}: ${S.set.map((s, i) => i < got.length ? `✓ ${s}` : s).join(' › ')}`
      : `${mine ? 'Your set' : `${palName(S.turn)} is setting`}${got.length ? `: ${got.join(' › ')}${mine ? ` (hold ${gripKey} to set it)` : ''}` : mine ? ': land a line, then put it down' : ''}`;
    return [said, top, scores()].filter(Boolean).join('\n');
  }

  // Cans. Every frame: the count, the friends' stones. True once it is over.
  function friendCans(dt) {
    if (fg.next) { friendsOver(fg.next); return true; }
    fg.left = Math.max(0, (fg.end - performance.now()) / 1000);
    const before = fg.left > ROUND;
    if (!before && !fg.open && fg.left > 0) sound.go();
    fg.open = !before && fg.left > 0;
    cue.style.display = before || !fg.left ? 'block' : 'none';
    cue.style.color = '#fff';
    cue.textContent = before ? `${Math.ceil(fg.left - ROUND)}` : 'Time!';
    fg.stones = fg.stones.filter(({ s, mesh }) => {
      for (let k = 0; k < 4 && !s.done; k++) step(s, dt / 4, world);
      mesh.position.set(s.x, s.y, s.z);
      if (s.done) scene.remove(mesh);
      return !s.done;
    });
    return false;
  }
  function syncCans(S, was) {
    fg.end = performance.now() + S.t * 1000;
    if (S.wave !== fg.wave) { fg.wave = S.wave; setCans(true); note('All down. Stood back up!', '#facc15'); }
    for (const [i, id] of Object.entries(S.down)) {
      if (was.wave === S.wave && was.down[i]) continue;
      if (id !== club.me()) note(cans[i].userData.down ? `${palName(id)} got that one first` : `${palName(id)}: the ${US.yd(R.dist[i])} yd ${R.kind[i]}`, '#93c5fd');
      if (!cans[i].userData.down) knock(+i, { vx: Math.sin(R.facing) * 30, vz: Math.cos(R.facing) * 30 });
    }
  }

  return {
    busy: () => !!mode,
    seats: BENCHES, sat: () => mode?.kind === 'foot' && !!mode.seat,   // places to sit, for whoever puts out more of them (filmlot.js); and whether you are
    fishFrom: spot => startFishing(spot),   // from a boat (boating.js)
    // What a scene of the story Second Best Day Ever hands you (second/ch6posts.js): the camera, held up on foot, and the tent, pitched where you are.
    takePicture() { if (!mode) this.hopOff(); if (mode?.kind === 'foot') cameraOut(); },
    // Something to eat, put in your hand and open (the second story).
    hand: id => { (state.now ??= {}).snack = id; state.bite = 1; inHand('snack'); toast(`${SNACKS[id].name}. ${HAND_KEY.snack} or L3 takes a bite.`, 3); },
    pitch: () => startCamp({ lent: 'tent' }),
    playCourse() { if (fg || !(mode?.kind === 'foot' || !mode && (afoot || hopOff(true)))) return false; startRound(0); return true; },   // the whole of the disc course, from hole 1's tee
    // Off the bike on foot (H, or the action button stopped with nothing else here).
    onFoot: () => mode?.kind === 'foot' && !mode.bag,
    strolling: () => mode?.kind === 'foot' && !mode.bag && !mode.seat && !mode.pitch && !mode.play && !mode.hang && !cellUI.up,   // walking about with nothing else on the d-pad: its left is the headlamp's after dark (main.js)
    camYaw: () => footCam,                         // the way the view looks on foot, for the maps and the camera on the bike
    // A screen over the game has just closed: whatever is still held down closed it, and does nothing here until let go.
    hush() {
      wasA = wasB = wasC = wasBag = wasAct = true;
      if (mode) Object.assign(mode, { wasJump: true, wasUse: true, wasR2: true, wasR3: true, wasMouse: true, wasCall: true, wasLift: true, r1T: Infinity });
      quick.was = quick.wasWant = true;
    },
    para: () => mode?.para ?? null, paraTick: dt => paraglide.tick(dt), paraRiding, watchPara: w => { paraWatch = w; },   // the paraglider (paraFrame)
    setSmall: s => { small = s; }, playing: () => mode?.play?.name ?? null,   // smallPlay.js
    rope: () => mode?.swing ?? null,   // the rope in hand, for swimMesh.js
    openShop: sign => { if (!sign) return openStore(); if (sign === 'discs') return openDiscShop(); if (sign === 'club') return openGunShop(); const d = DOORS.find(q => q.sign === sign); if (d) openStreetShop(d); },   // a counter of a street's, by its name (slackfolk.js); none is the corner store, 'discs' the disc shop, 'club' the slingshot and bow shop
    takeRope: h => { if (mode?.kind === 'foot') takeRope(h); },   // for poking at from the browser console
    teach: c => { coach = c; },   // whoever has a lesson to give at hole 1's tee, or null (year/lenders.js)
    discHole: () => mode?.kind === 'disc' ? mode.hole : null,   // which hole of the course is being played, from 0 (the second story's caddie, second/ch6posts.js)
    kenFriends: () => !!mode?.friends,
    kenHangs: () => mode?.kind === 'kendama' && (!!mode.watch || (kdm.phase === 'rest' && !kdm.line.length && !KD.STATES[kdm.state].pose && !KD.STATES[kdm.state].spot)),   // nothing going on: ◯ held puts it away (main.js)
    game: () => mode?.para ? 'para' : mode?.kind === 'foot' && (mode.seat || mode.play?.views) ? 'seat' : mode?.pitch === true ? 'pitch' : mode?.kind ?? null,   // touch.js: which game's buttons the on-screen grid shows
    rollOne: what => startRoll(what),   // for poking at from the browser console
    seat: b => { BENCHES.push(b); return () => { const i = BENCHES.indexOf(b); if (i >= 0) BENCHES.splice(i, 1); }; },   // one more bench to sit on, { x, z, a, n }, for as long as it is there (second/samebench.js); returns what takes it away
    hangOn: () => { if (mode?.kind === 'foot') mode.hang = { a: null }; },   // the same
    perch: () => mode?.kind === 'foot' && me.visible ? dressed?.perch ?? null : null,   // your shoulders on foot, for a cat (animals.js)
    // Where you stand when walking about off the bike (for friends to see), or null on the bike.
    hangs(how, tip = 0) { Object.assign(meDo, { rope: how, tuck: 0, tipAt: ROPE_HANDS, tip }); },      // both hands up on a line ('hold'), or null
    walks: () => mode?.kind === 'foot' && afoot && !mode.para && !mode.bag && !vault ? walker : null,      // what moves you walking about (footwork.js), for what throws you through the air (main.js, gripNow)
    // The paraglider open over you and warm air under it, from wherever you are, bike or no bike (a story hands it to you: year/keepers.js).
    wingUp(to, at) { if (run || mode?.para || mode && (mode.kind !== 'foot' || mode.seat) || !hasWing(state)) return false; if (!mode) { glideCam(0.5); toFoot(bike.x, bike.z, to); afoot = true; } else if (at) { stand(at.x, at.z, to); walker = createWalker(at.x, me.position.y, at.z); } gear.hand = 'para'; footCam = to; footPitch = 0; me.position.y += 0.6; return openPara({ ...paraFrom(), heading: to, air: true, v: 12, vy: 15 }, true); },
    warpedAt: () => warped, pace: () => mode?.para ? { v: mode.para.v ?? 12, y: me.position.y } : { v: walker.speed, y: me.position.y, vx: walker.vx, vy: walker.vy, vz: walker.vz, air: walker.air },      // for the line (flowline.js)
    rideAgain: () => getOn(),                       // called away to somewhere else on the bike (the next leg of a long race)
    standing: () => afoot ? { x: me.position.x, z: me.position.z, yaw: mode?.para?.heading ?? me.rotation.y } : null,
    // You off the bike for a lift (lifts.js): stood at (x, y, z) facing yaw, or sat (a chair's seat 0.46 m up), or put away (null).
    // On a lift (lifts.js): where you are, sat on the chair (p.sit) or stood at the load line. Sitting down and getting up
    // take a moment (Finn, 2026-12-21: "a slight animation for sitting down"): the knees bend and the hips go back and down
    // onto the seat over about half a second, and the other way at the top.
    liftSeat(p) {
      if (!p) { if (lifted.t != null) { meDo.what = meDo.left = null; meDo.lift = meDo.liftL = 0; } Object.assign(lifted, { t: null, k: 0, seat: null, stand: null }); meDo.sitK = undefined; if (!mode && me.visible) { me.visible = false; meIdle(); } return; }
      const now = performance.now(), dt = lifted.t == null ? 1 : Math.min(0.1, (now - lifted.t) / 1000);
      lifted.t = now;
      lifted.k = p.sit ? Math.min(1, lifted.k + dt / 0.55) : Math.max(0, lifted.k - dt / 0.4);
      if (p.sit) lifted.seat = p; else lifted.stand = p;
      const e = lifted.k * lifted.k * (3 - 2 * lifted.k), a = lifted.stand ?? p, b = lifted.seat ?? p;
      me.position.set(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, a.z + (b.z - a.z) * e); me.rotation.set(0, p.yaw, 0); me.visible = true; held.visible = false;
      meDo.sit = e > 0; meDo.sitK = e; meDo.seatY = 0.46; meDo.moving = 0;
      // A beer, a smoke, a snack or a coffee on the way (Finn, 2026-12-22: "Got to be able to drink and smoke on the chairlifts"; rideSmoke
      // counts them, as riding): the drink or the bite in the right hand, a smoke in it too or, beside a drink, in the left.
      const taking = ride.t >= 0 ? ride.what : null, right = taking && taking !== 'smoke' ? taking : going('beer') ? 'beer' : going('coffee') ? 'coffee' : ride.lit ? 'smoke' : null;
      meDo.what = right === 'coffee' ? (COFFEES[state.now?.coffee]?.cup === 'mug' ? 'coffee' : 'togo') : right; meDo.lift = taking === right ? ride.up : 0;
      meDo.left = ride.lit && right !== 'smoke' ? 'smoke' : null; meDo.liftL = meDo.left && taking === 'smoke' ? ride.up : 0;
      meDo.full = right === 'coffee' ? state.cup : null;
      poseMe();
      if (!p.sit && !lifted.k) meDo.sitK = undefined;
      return me.position;
    },
    liftSmoke: () => lifted.t != null ? meSmoke : null,   // where a smoke's lit end is on a lift, for rideSmoke
    // Games with the friends on your ride (party.js, friendgames.js).
    setClub: c => { club = c; }, friendGame, friendSaw, slingId, slingName: () => sling().name,
    friendsOn: id => !!fg && (!id || fg.S.id === id),
    friendsGone() { if (!fg) return; friendsDone(); if (mode?.friends) { toast('The ride is over, and the game with it.', 4); getOn(); } },
    ready: () => !fg && (!mode || mode.kind === 'foot' || mode.kind === 'menu' || mode.kind === 'kendama' && !versus && !mode.watch) && !run,      // free to be brought to a game
    shownAt() {                                    // where your friends see you: walking about, or in a game with them
      if (fg && mode?.friends) return mode.kind === 'disc' ? { x: me.position.x, z: me.position.z, yaw: me.rotation.y } : fg.spot;
      return this.standing() ?? (this.showBody() && mode ? { x: me.position.x, z: me.position.z, yaw: me.rotation.y } : null);
    },
    // What there is of you to see off the bike (showing.js): your figure as it is posed; or, from your own eyes, where you stand, the way you look, and
    // whether both hands are at it (all) or only the one with something in it (walking about). Null on the bike, or asleep in the tent.
    showBody() {
      if (mode?.sleep || mode?.room || mode?.kind === 'menu' && !mode.foot) return null;
      if (me.visible && dressed && !ownView) return { figure: dressed };
      if (!mode && !afoot) return null;
      const F = mode?.kind === 'fish' && fishing.now;       // fishing, you were never stood anywhere: in a boat, sat on its seat
      if (F) return { eyes: true, at: [F.x, F.seat ? F.seat - 0.98 : ground(F.x, F.z), F.z], yaw: F.look, pitch: 0, all: true, seat: F.seat ? 0.26 : 0 };
      const p = me.position, foot = mode?.kind === 'foot' || !mode, near = Math.hypot(camera.position.x - p.x, camera.position.z - p.z) < 1.6, d = camera.getWorldDirection(new THREE.Vector3());
      return { eyes: true, at: [p.x, p.y, p.z], yaw: near && !(foot && me.visible) ? Math.atan2(d.x, d.z) : me.rotation.y, pitch: near ? Math.asin(d.y) : 0, all: !foot || !me.visible };
    },
    angling: () => mode?.kind === 'fish',
    smokeEnd: () => me.visible ? meSmoke?.tip ?? null : (window.horseback?.smokeAt() ?? window.skiing?.smokeAt())?.tip ?? null,
    talkingTo: () => mode?.kind === 'menu' && !!mode.who,   // the card you talk to somebody with is up
    armful: on => { meDo.box = on; },
    walker: () => (afoot && me.visible ? me : null),   // you on foot, for the headlamp (main.js)
    body: () => (afoot ? me : null),          // the same, seen or not: from your own eyes there is nobody to see
    rising: () => !!mode?.turns?.length, asleep: () => !!mode?.sleep,                    // the night running by (sleepView moves the clock itself)
    // Where the worn headlamp shines from off the bike (main.js): you, drawn (on foot, or seen from behind in a game), with the
    // lamp on your head; 'eye' in first person (shooting, kendama, fishing, a break), from the camera along the look; 'off'
    // asleep; null on the bike (a start card picked from the saddle too).
    lampFrom: () => (!mode && !afoot || mode?.kind === 'menu' && !mode.foot ? null : me.visible ? me : mode?.sleep ? 'off' : 'eye'),
    // Settings › Back to the bike: on it from wherever you walked to.
    backToBike() { if (mode?.kind !== 'foot') return false; getOn(); return true; },
    hopOff, stepDown, gearNext,
    // Onto a horse (horseback.js): off the bike, or out of walking about, with the bike left parked where it is and drawn there. Returns how it stands, for fromHorse; or null.
    toHorse() {
      if (!(mode?.kind === 'foot' || !mode && (afoot || hopOff(true)))) return null;
      if (mode?.seat) standUp(); parkNow();
      const left = { x: bike.x, z: bike.z, heading: bike.heading, lean: bike.lean, onStand: bike.onStand };
      getOn(); parkPose(left); setRider(false); drawBike(0.02);
      return left;
    },
    // Down from it: on foot at { x, z, y, yaw, cam }, the bike where it was left; or, with no place given, on the bike.
    fromHorse(left, to) {
      if (to?.moved) parkPose(null);               // it has been somewhere since (a boat): it is not to go back to where it was parked
      Object.assign(bike, left, { y: world.height(left.x, left.z), vx: 0, vy: 0, vz: 0, grounded: true, pitch: 0 });
      if (!to) { parkPose(null); setRider(true); return; }
      footCam = to.cam; footPitch = 0; afoot = true; rolls = vault = null; glideCam(0.4); world.feetAt(to.y); toFoot(to.x, to.z, to.yaw); if (to.moved === 'park') parkBike(); drawBike(0.02);
    },
    // Up onto something, over a rail or in off a side (motoring.js), on foot: from where you are (or `from`) to { x, y, z, yaw } in T seconds, `hop` m over the straight line. water: it ends in it.
    climb(to, { from = null, T = 0.6, hop = 0.4, water: wet = false, hard = 0.5 } = {}) {
      if (mode?.kind !== 'foot') return false;
      if (mode.seat) standUp();
      const p = me.position, a = from ?? p.clone();
      mode.sink = 0; mode.swam = false; mode.run = false; Object.assign(meDo, { swim: 0, tip: 0, dance: false });
      p.set(to.x, to.y, to.z); walker = createWalker(to.x, to.y, to.z); if (to.yaw != null) me.rotation.y = to.yaw;
      vault = { t: 0, T, dx: a.x - to.x, dy: a.y - to.y, dz: a.z - to.z, hop, water: wet && Math.max(0.05, hard) }; mode.wait = T; upAt = null; snap = false;
      return true;
    },
    parkAt(at) { parkPose(null); Object.assign(bike, at, { y: world.height(at.x, at.z), vx: 0, vy: 0, vz: 0, pitch: 0 }); parkBike(); drawBike(0.02); },      // the bike put down there, while you are on foot
    lifted(y) { if (afoot) { me.position.y = y; walker.y = y; } },   // on the old hoist's platform as it moves
    // Dance where you stand (the party at the bar, hangouts.js): off the bike first if on it; walking off stops it.
    dance() { if (!(mode?.kind === 'foot') && !(this.hopOff())) return false; meDo.dance = true; return true; },
    dancing: () => !!meDo.dance && mode?.kind === 'foot',
    // Stood at [x, z, facing] with the others (a hangout's fire, main.js): off the bike first if on it; from a card picked on foot,
    // once back on foot.
    standSoon(at) { if (!mode && !afoot && !this.hopOff()) return false; standPending = at; return true; },
    menu: openMenu,                // a start card for something that isn't a game here (people.js's buyers)
    home: sitOnCouch,              // the couch in your shed yard (main.js's home card)
    bothy: b => { if (mode?.kind === 'foot') standUp(); else if (mode) getOn(); startBothy(b); },   // a night at a bothy (main.js)
    room: m => { if (mode?.kind === 'foot') standUp(); else if (mode) getOn(); startRoom(m); },   // a night in a room at a motel (main.js)
    setPicnics: q => { picnics = q; }, sitAtPicnic, hangOnFoot, setNearby: f => { nearby = f; }, setBox: f => { boxBy = f; }, setParcels: f => { parcelBy = f; }, setCats: c => { cats = c; }, petting: () => bod.pet?.cat ?? null, setCored: f => { cored = f; }, setCrowd: f => { crowd = f; }, setFires: f => { otherFire = f; }, setRides: f => { askRides = f; }, setAlong: (f, who) => { comeWith = f; cameWith = who; }, setBike: f => { askBike = f; }, setHang: f => { hangEnds = f; },
    hanging: () => (mode?.kind === 'foot' && (!!mode.hangout || !!mode.seat)) || !!mode?.who || mode?.kind === 'break' || mode?.kind === 'brew',
    circle: jam, setCircle: o => { circleAbout = o; },
    film, filming: () => mode?.kind === 'film' || !!mode?.filmed,   // with a rider, one of you behind the camera
    giveCard, canGive,
    talkWith,                      // the card for talking to a rider stood by you, off the bike first if on it
    endHang(r) { if (versus?.kind === 'hang' && versus.r === r) dropHang(); },   // they're off on a ride with you
    // What r is holding out to you (seshTick), as sesh.js has a thing in the hand; or null.
    holding(r) {
      const o = round.o?.r === r ? round.o.o : versus?.kind === 'hang' && versus.r === r ? versus.pending : null;
      if (!o) return null;
      const P = prof(r), hold = o.what === 'hit' ? 'joint' : o.what;
      return { hold, id: hold === 'joint' ? 'joint' : P[hold] ?? (hold === 'beer' ? HOUSE_BEER : HOUSE_SMOKE), left: 1 };
    },
    // Whether you and r have to do with each other just now, so they turn to you (at a fire the rest go on looking at it).
    // Their go in a can match: the can they are on, and how far drawn (peopleMesh.js draws them shooting). null when they aren't.
    shooting(r) {
      const th = mode?.theirs, c = th?.left > 0 && versus?.r === r ? cans.find(c => !c.userData.down) ?? cans[0] : null;
      return c && { at: [c.position.x, c.position.y, c.position.z], draw: Math.min(1, Math.max(0, 1.05 - th.t)) };
    },
    talking: r => (mode?.kind === 'menu' && mode.who === r) || round.o?.r === r || (!!versus?.pass && versus.r === r),   // on their card, they're holding something out, or they have what you passed them: looking on doesn't count
    eyeing: r => !!round.at && (versus?.r === r || round.o?.r === r || (mode?.kind === 'foot' && round.look === r)),
    // A fire of your own burning (yours, the camp's, the drum in your yard): [x, y, z, how high], for hubMesh.js to light.
    // What the rain is on, while you are in bed in it: 'tent', 'roof', or null out in the open.
    under: () => mode?.kind !== 'camp' || !mode.sleep?.abed ? null : mode.room || mode.bothy || mode.home ? 'roof' : ['tent', 'hot', 'bivy', 'tarp'].includes(mode.shelter) ? 'tent' : null,
    fireAt: () => fireG.visible && fireBurn > 0 ? [fireG.position.x, fireG.position.y + 0.7, fireG.position.z, fireBurn] : null,
    // Your camp's fire, for friends who turn up at it (main.js): { x, z, sleep } or null.
    lamps: () => pitching.lamps(),               // your lanterns, for their light (main.js firesNow)
    campFire: () => mode?.kind === 'foot' && mode.seat?.camp && ownFire ? { x: ownFire.x, z: ownFire.z, sleep: false, morning: false } : mode?.kind === 'camp' && !mode.home && !mode.room ? { x: fireG.position.x, z: fireG.position.z, sleep: !!mode.sleep, morning: mode.morning } : null,
    bring: () => !afoot || bikeHere(),   // on foot (or picked from a card opened on foot): the bike brought to where you stand and you on it (false if there's no room)
    matchbook,                     // one from here, if you haven't it: matchbook(place's name)
    hangWith,                      // hang out with a rider stopped beside you (riders.js): hangWith(rider, done(result))
    playKendama(at) { afoot = stays = true; startKendama(at); },   // straight into it at { x, z, facing }, and stood there on foot once it is put away (kenmode.js)
    // Asked while you are playing on your own: a card between two lines, so nothing in the air is spoiled. False when you aren't.
    askInKen(card) { if (mode?.kind !== 'kendama' || mode.friends || mode.watch || versus) return false; mode.asked = card; return true; },
    playWith,                      // play a game against another rider (riders.js): playWith(rider, 'disc' | 'golf' | 'range' | 'kendama', done(result))
    rival: () => versus,
    hole: () => (mode?.kind === 'disc' || mode?.kind === 'golf') ? mode.hole : -1,   // the hole being played, for a rider playing along
    fishAt(x, z, starry = false) { const f = fishing.offer(x, z); if (f) { startFishing(f.spot); if (starry && fishing.now) fishing.now.starry = true; } return !!f; },   // straight to it, from the bank by here (the story's Captain)
    toWork: startWork,             // straight to it, with no card (a work order's job, repairs.js): toWork({ at, stand, J }, { progress, finished })
    work: offerWork,               // trail work here (main.js finds the job): offerWork(job, has the tool, { progress, finished })
    // The games and places here for the action button (main.js offersHere): [{ label, note, go, card }]. The spots answer at up to
    // 6 m/s (their card stops the bike); fishing, the Oru and a campsite's sign only when stopped.
    // felt: only feeling out how far the button reaches (main.js pressAt, seven places a frame). A shore is no place, so no search for one.
    offers(felt = false) {
      if (mode || run || speed() > 6) return [];
      const out = [], v = venueAt(bike), m = mail?.at(bike.x, bike.z), c = gunClub.at(bike);
      if (v?.afoot) { /* a light room's seat is for whoever is on foot: from the bike the button gets you off it */ }
      else if (v?.small) out.push({ label: v.label, go: v.go, direct: true, where: v.name });
      else if (v) out.push({ label: teeHere() ? 'disc golf' : golfTeeHere() ? 'mini golf' : c === 'disc' ? CLUB.disc.name : c === 'shop' ? CLUB.shop.name : v.table ? 'dominoes' : v.name.replace(/^The /, ''), go: v.go, card: true });
      if (atStore(bike.x, bike.z)) out.push({ label: SHOP.name, note: 'The corner store', go: () => openStore(), card: true });
      if (m) out.push({ label: m.kind === 'post' ? m.name : 'mailbox', note: 'Mail your finds home', go: () => mail.open(m), card: true });
      const fish = felt ? null : fishHere(), oru = !felt && speed() < 1.5 ? boatOffer?.(bike.x, bike.z) : null;
      if (fish) out.push({ label: 'go fishing', note: fish.note, where: `Off the bike: ${fish.where}`, go: () => startFishing(fish.spot) });
      for (const o of oru ? [oru, ...(oru.more ?? [])] : []) out.push({ label: o.label[0].toLowerCase() + o.label.slice(1), note: o.note, where: `Off the bike: ${o.where}`, go: o.go });
      const site = speed() < 1 && siteAt(bike.x, bike.z, 14);
      if (site) out.push({ label: `sit by the fire at ${site.name}`, note: 'It is laid ready. Nothing to bring', where: 'Off the bike', go: sitAtSite });
      if (site && !hasKit(state)) out.push({ label: `read the sign at ${site.name}`, note: 'Campers welcome. Bring a shelter and a sleeping bag: the co-op and the workshops with coffee sell them', go: () => toast(`${site.name}: a fire ring, benches and a woodpile. Bring a tent, tarp or bivy and a sleeping bag, and room in your bags to carry them.`, 7) });
      return out;
    },
    // What △ would do for somebody on foot at (x, z): { name, say }, or null, in the order footFrame has them (main.js pressAt).
    pressAt(x, z) {
      const p = { x, z }, told = window.day?.offered?.(x, z).length ? nearby?.(x, z) : null, chest = !told && boxBy?.(x, z), of = told || chest || venueAt(p) || (atStore(x, z, 3.2) ? { name: SHOP.name, say: 'store' } : nearby?.(x, z));
      if (of) return of;
      const S = fixed(state, 'shed') && world.GARAGE?.shed; if (S) for (const at of [S.bench, S.stand, S.crates, S.frames, S.couch, S.drum, S.cooler]) if (Math.hypot(x - at[0], z - at[1]) < 1.6) return { name: 'shed', say: `${at}` };
      if (tubBy(x, z)) return { name: 'tub', say: '' };
      if (mail?.at(x, z, 2.4)) return { name: 'post', say: '' };
      const seat = benchBy(x, z); return seat ? { name: 'bench', say: `${seat.x},${seat.z}` } : holeAt(x, z) ? { name: 'rope', say: '' } : null;
    },
    // Hopping off, as words for the prompt ('' while rolling), as a card's row (always on Triangle or 2), and added to the
    // start card that is up.
    canHop: () => mode || run || (speed() >= 1 && !afootOk()) ? '' : bike.carry ? 'put the bike down' : 'hop off',
    withHop,
    addHop() { if (mode?.kind === 'menu' && !mode.foot && !mode.pins && !mode.options.some(o => o.alt)) mode.options = withHop(mode.options); },
    // The biathlon being ridden, if any: give it up (the action button does this mid-race).
    racing: () => !!run,
    giveUp() { if (!run) return false; run = null; toast('Biathlon given up.'); if (versus?.kind === 'range') forfeit(); return true; },
    // Esc or Circle: back on the bike. A round of disc golf or a biathlon is given up.
    quit({ call = false } = {}) {
      if (wheelOn) { wheelShut(); mode.r1T = Infinity; return true; }   // ◯ with the wheel up: nothing taken
      if (!mode) return false;
      if (cellUI.up) { cellUI.back(); return true; }
      if (mode.para) { if (call) paraBike(true); return call; }   // ◯ in the air: land on the bike (Esc is the pause menu)
      if (mode.kind === 'brew') addBeans(state, mode.pot.roast, 1);     // the beans were not used
      if (mode.friends) {                          // others are playing: only on a second press
        if (performance.now() - (mode.giveUpAt ?? -1e9) > 2500) { mode.giveUpAt = performance.now(); toast(`${mode.kind === 'kendama' ? 'Hold ◯ or press Esc' : 'Press ◯ or Esc'} again to leave the game.`, 2.5); return true; }
        if (performance.now() - mode.giveUpAt < 250) return true;
        toast('Left the game.'); getOn(); return true;
      }
      // Left in the moment after the last hole: the round is over, not given up, so it counts.
      if (mode.next === 'done' && (mode.kind === 'disc' || mode.kind === 'golf')) { if (mode.kind === 'golf') finishGolf(); else finishRound(); return true; }
      if (mode.kind === 'camp') { if (!mode.sleep) packUp(); return true; }   // asleep, you sleep on
      if (mode.kind === 'menu') { menuUp(); return true; }
      if (mode.kind === 'foot' && mode.bag) { mode.bag = false; bagShow(false); return true; }
      if (mode.kind === 'foot') {                // by the bike: on it. Away from it, Skate 3 style, it comes to you (a setting)
        if (mode.mount) return true;
        if (mode.pitch) { pitchOver(); return true; }
        if (mode.seat?.camp && !mode.seat.cook) { standUp(); return true; }
        if (mode.play?.up) { mode.play.up(); return true; }      // sat in a light room: up on your feet, no more
        if (toBike() < 2.2 && !inRoom(me.position)) { mountUp(); return true; }
        if (callMode() === 'skate' && call) return callBike(), true;   // ◯ on a controller (Esc stays the settings; B tapped does it on keys)
        toast(`Walk back to the bike to get on: it's ${US.far(toBike())} off.${callMode() === 'hold' ? ` Or hold B, or L2 with your hands free, to bring it here.` : ''} Or Settings › Back to the bike.`, 3);
        return false;
      }
      if (mode.kind === 'club') { toast(gunClub.field() ? 'Put away.' : 'Round given up.', 1.5); lowerGun(); return true; }
      if (mode.kind === 'film') { film.quit(); return true; }
      if (mode.filmed) { const r = mode.filmed, clip = film.wrap(); getOn(); filmCard(r, clip); return true; }   // the ken put away: see what they got
      if (mode.kind === 'paint') { if (paint.quit()) { toast('Left the match.', 1.5); getOn(); } return true; }
      if (mode.kind === 'fish') { if (!fishing.back()) { toast('Rod back on the bike.'); getOn(); } return true; }
      if (mode.kind === 'break') { const then = mode.then; getOn(); then?.(); return true; }   // what's left is kept for next time
      if (mode.kind === 'roll') { const seat = mode.seat; meDo.roll = null; toast('Put it away for now.', 1.5); getOn(); if (seat) resit(seat); return true; }
      if (mode.kind === 'work') { mode.progress?.(mode.job, 0); toast(`Left it for now: ${jobName(mode)}. It starts over next time.`); getOn(); return true; }
      if (mode.kind === 'dominoes') {
        if (mode.table?.back()) return true;      // only stepped back from choosing an end
        if (mode.table?.playing()) toast(`Left the game. ${mode.at.rival} shuffles the tiles back.`);
        mode.table?.close();
        getOn();
        return true;
      }
      if (mode.kind === 'golf') {
        // ◯ or Esc with the meter running cancels the shot (no stroke). Otherwise it gives up the round, but only on a
        // second press within 2.5 s, so a press meant to cancel that lands a moment late doesn't end the round.
        if (mode.over) { mode.over = false; mode.quitAt = performance.now(); return true; }
        if (mode.meter) { mode.meter = null; mode.quitAt = performance.now(); toast('Shot cancelled. No stroke counted.', 1.5); return true; }
        if (mode.ball.state === 'rest' && performance.now() - (mode.giveUpAt ?? -1e9) > 2500) {
          if (performance.now() - (mode.quitAt ?? -1e9) < 600) return true;   // the same press that cancelled, held or bounced
          mode.giveUpAt = performance.now();
          toast('Press ◯ or Esc again to give up the round.', 2.5);
          return true;
        }
        golfAside(mode.hole);
        toast('Mini golf round given up.');
        getOn();
        return true;
      }
      if (mode.kind === 'shoot') run = null;
      if (mode.kind === 'disc' && !mode.field) park(me.position.x + 1.5, me.position.z);
      toast(mode.kind === 'disc' ? (mode.field ? 'Disc back in the bag.' : 'Round given up.') : mode.kind === 'shoot' ? (run ? 'Biathlon given up.' : R.free ? 'Cans packed up.' : 'Practice over.') : mode.kind === 'kendama' ? 'Kendama back in the bag.' : 'Packed up the stove.');
      getOn();
      return true;
    },
    // Every frame while riding: the biathlon clock and the flag. Returns words for the HUD, or ''.
    golfLooks,                    // for poking at from the browser console
    golfer: mates,                 // the regulars at the mini golf, and a rider's figure while they play it with you
    golfTick(dt) { golfClock += dt; gunClub.tick(dt); golfLooks.frame(golfClock, dt, camera.position); mates.frame(dt, bike); turnMills(dt); },   // on a lift, in the air or afloat, where neither ride nor frame is called
    ride(dt) {
      if (state.pantry?.pushing) takeBarrow(false);            // nobody pushes a barrow from the saddle
      golfClock += dt; gunClub.tick(dt); rightTargets(dt);
      if (inBaskets.length) { const b = basketBy(bike.x, bike.z, ARM); if (b && inBasket(b).length) takeOut(b); }   // a hand out as you ride by
      if (versus?.kind === 'hang' && versus.foot && !afoot) forfeit();   // back on the bike some other way: they ride on
      nearWeed(bike.x, bike.z, dt);
      nearCap(bike.x, bike.z, dt);
      nearRuler(bike.x, bike.z);
      nearSight(bike.x, bike.z);
      golfLooks.frame(golfClock, dt, camera.position); mates.frame(dt, bike);
      turnMills(dt);
      LOST.forEach((l, i) => {                     // a lost disc in the rough: ride over it to pick it up
        if (gear.lost.includes(i) || !near([l.x, l.z], 1.8)) return;
        const id = LOST_DISCS[i];
        gear.lost.push(i);
        if (!gear.discs.includes(id)) gear.discs.push(id);
        lostMesh[i].visible = false;
        sound.pickup?.();
        toast(`Found a lost disc: ${DISCS[id].name}, a ${DISCS[id].kind} (${DISCS[id].flight}). In disc golf, ${'△ or 2'} changes disc.`, 7);
        save();
      });
      if (!run) return '';
      run.t += dt;
      if (!run.turned && near(RANGE.turn, TURN)) { run.turned = true; sound.go(); toast('Round the flag. Back to the range!'); }
      if (run.turned && near(RANGE.mat, 3.5) && speed() < 4) { startShooting(); return ''; }
      if (!near(RANGE.mat, FAR)) { run = null; toast('Biathlon given up: too far from the range.'); return ''; }
      return `biathlon ${clock(run.t)}${run.turned ? ' · back to the range' : ' · to the red flag'}`;
    },
    // Every frame while off the bike, with the aim: { x, y: -1..1, held: throw button }.
    frame(dt, aim) {
      framed = performance.now(); stickAt = Math.hypot(aim.rx || 0, aim.ry || 0); warpGlow(dt); gunClub.tick(dt); onPad = !!aim.pad;
      if (!mode) return false;
      if (cellUI.up && cellAway()) cellUI.hide();
      if (cellUI.up) { mouseHeld = mouseAim = false; aim = cellUI.frame(dt, aim); wasDpy = aim.dpy; } else { aim = dip(dt, aim); if (!mode) return false; aim = handTakes(discTilt(handPad(aim))); }      // (got on a board off the wheel: no longer on foot)
      if (tricks.step(!!aim.style, !!dragNow())) aim = { ...aim, style: false };   // during a drag, □ or R is the smoke tricks'
      let words = mode.room || mode.kept !== undefined ? '' : mode.kind === 'work' ? workHelp(aim.pad, fingers()) : mode.kind === 'golf' ? golfHelp(aim.pad, fingers()) : mode.kind === 'fish' ? fishing.help(aim.pad) : mode.kind === 'club' ? gunClub.help(aim.pad, fingers()) : mode.kind === 'paint' ? paint.help(aim.pad, fingers()) : mode.kind === 'film' ? film.help(aim.pad) : mode.kind === 'shoot' ? shootHelp(aim.pad, sling().type, owned().length > 1, fingers()) : (CONTROLS[mode.kind === 'foot' && mode.seat ? 'sit' : mode.kind]?.[aim.pad ? 1 : fingers() ? 2 : 0] ?? CONTROLS[mode.kind]?.[0] ?? '').replace('packs up camp', mode.home ? 'gets up' : 'packs up camp');
      if (mode.play?.words) words = mode.play.words(aim.pad, fingers());
      if (aim.pad && satNow() && handsToo() && HANDS.filter(have).length > 1) words += `${words ? ' · ' : ''}D-pad ↑ ↓ picks ${HANDS.filter(have).map(w => HAND_WORD[w]).join(', ').replace(/, ([^,]*)$/, ' or $1')}`;
      if (words && SIDE_GAMES.includes(mode.kind) && HANDS.some(have))
        words += aim.pad ? `${mode.seat || mode.play?.words ? '' : ` · L3 takes a ${handNow() === 'smoke' ? 'drag' : handNow() === 'snack' ? 'bite' : 'sip'}, held for more`}${HANDS.filter(going).length > 1 && !satNow() ? ' · d-pad ↑ ↓: the other one' : ''}` : fingers() ? `${have('beer') ? ' · Sip' : ''}${have('smoke') ? ' · Drag' : ''}${have('snack') ? ' · Bite' : ''} (held for more)` : `${HANDS.some(have) ? ' · held, a sip or drag goes on' : ''}${have('beer') ? ' · V sip' : ''}${have('smoke') ? ' · N drag' : ''}${have('snack') ? ' · Y bite' : ''}${have('coffee') ? ' · T coffee' : ''}`;
      const hobby = HOBBIES.has(mode.kind);        // whisper.js shows them, once the game has had its frame
      // On foot too, but for what it is only now and then: one thing at a time, twice each and then never (it was all of them in one line across the picture).
      const afoot = mode.kind === 'camp' || mode.kind === 'foot' && !(mode.seat?.camp || mode.seat?.work), walks = afoot && !(mode.bag || mode.hangout || mode.para || mode.play && !mode.play.words || mode.pitch) ? footTips(dt, mode.kind === 'camp' ? 'camp' : mode.play ? 'light' : mode.seat ? 'sit' : 'foot', words, 0) : '';
      if (afoot) { if (walks && walks !== footSaid) help.innerHTML = capped((footSaid = walks).replace(/([✕◯△□]|\b[LR][123]\b)/g, '[$1]')); }
      else if (!hobby && help.textContent !== words) { help.textContent = words; footSaid = ''; }
      // On foot, only for a few seconds, the first few times. On a touch screen the buttons say what they do and the line lies across a small view: it goes after twelve seconds.
      if (helpOf !== mode.kind) { if (afoot) { help.textContent = footSaid = ''; } if (mode.kind === 'foot' && helpOf !== 'work') state.settings.footTold = (state.settings.footTold || 0) + 1; helpAge = mode.kind === 'foot' && helpOf === 'work' ? 99 : 0; helpOf = mode.kind; } else helpAge += dt;
      if (afoot) help.style.display = walks ? 'block' : 'none';
      else if (!hobby) help.style.display = help.textContent && !(mode.kind === 'foot' && (mode.bag || mode.hangout || mode.para || mode.play || mode.pitch || mode.seat?.camp || mode.seat?.work)) && !((fingers() && !aim.pad || mode.kind === 'foot') && helpAge > (mode.kind === 'foot' ? ((state.settings.footTold || 0) > 5 ? 0 : 9) : 12)) ? 'block' : 'none';   // the open bag has its own keys
      turnMills(dt);
      if (mode.kind !== 'golf') { golfClock += dt; golfLooks.frame(golfClock, dt, camera.position); mates.frame(dt, mode.kind === 'foot' ? me.position : bike); }
      if (mode.kind !== 'foot') footUI(false, null, mode.kind === 'camp');
      if (mode.kind === 'menu') menuFrame(dt, aim);
      else if (mode.kind === 'foot') footFrame(dt, aim);
      else if (mode.kind === 'disc') discFrame(dt, aim);
      else if (mode.kind === 'golf') golfFrame(dt, aim);
      else if (mode.kind === 'shoot') shootFrame(dt, aim);
      else if (mode.kind === 'kendama') kendamaFrame(dt, aim);
      else if (mode.kind === 'dominoes') dominoesFrame(dt, aim);
      else if (mode.kind === 'break') breakFrame(dt, aim);
      else if (mode.kind === 'fish') fishing.frame(dt, aim);
      else if (mode.kind === 'club') clubFrame(dt, aim);
      else if (mode.kind === 'film') film.frame(dt, aim);
      else if (mode.kind === 'paint') { paint.frame(dt, mouseAim ? { ...aim, tilt: 1 } : aim); if (mode?.kind === 'paint') wispAt(paint, paint.smoke()?.tip, dt); }
      else if (mode.kind === 'work') workFrame(dt, aim);
      else if (mode.kind === 'camp') campFrame(dt, aim);
      else if (mode.kind === 'roll') rollFrame(dt);
      else brewFrame(dt, aim);
      openTick(dt); dropTick(dt);
      if (mode && HOBBIES.has(mode.kind)) whisper.frame(dt, { kind: mode.kind === 'club' ? gunClub.what() : mode.kind, words: mode.tut || mode.fly || (mode.kind === 'disc' && mode.disc) ? '' : words, ask: mode.ask, aim, beat: mode.beat ?? panel.dataset.beat, stay: mode.stay ?? panel.dataset.stay === '1', quiet: mode.taught || wheelOn, still: !!mode.disc || mode.wait > 0 || mode.watch || mode.kind === 'fish' && fishing.phase !== 'ready' || mode.kind === 'film' });
      else whisper.frame(dt, null);
      if (mode && handsToo()) sideFrame(dt, aim);   // L3 sips or drags everywhere; on foot L1 runs
      else if (mode?.kind !== 'break') meter.style.display = 'none';
      fireNow(dt);
      pitching.tick(dt, nightNow());
      if (whirlG.visible && !(whirlG.userData.seen-- > 0)) whirlG.visible = false;
      barrowTick(dt); hotPipe(dt);
      if (mode && me.visible) {
        poseMe(); wispAt(me, meSmoke?.tip, dt);
        if (hotMug > 0) {                          // a mug just off the stove steams for a while
          hotMug -= dt;
          if (!going('coffee')) hotMug = 0;
          else if (heldR.what === 'coffee' && heldR.k > 0.9 && heldR.shape === 'mug') smoke.steam(heldR, me.localToWorld(hotAt.setFromMatrixPosition(heldR.mesh.matrix)).add(MUG_TOP), dt, 0.45 * Math.min(1, hotMug / 30));
        }
      }
      const [onKind, onItem] = wheelOn ? slots[slotNow].flick.on : [];
      if (onKind === 'disc') signNow(dt, mode.kind === 'disc' ? { hand: mode.hand, bank: mode.bank } : {}, onItem); else if (wheelOn) sign.hide();
      if (mode?.kind !== 'disc' && !wheelOn) { if (mode?.kind === 'foot' && gear.hand === 'disc' && quick.t != null) signNow(dt, { pull: powerAt(quick.t) }); else sign.hide(); }
      return true;
    },
    // Markers for the maps, and places to travel to.
    marks(full) {
      const out = [];
      COURSES.forEach((c, i) => { const h = c.holes[0], best = scoresOf(state, i).discBest; if (h && c.wild) out.push({ x: h.tee[0], z: h.tee[1], color: '#65a30d', icon: '🥏', kind: 'woods', label: full && `${c.name}: ${US.feet(h.length)}, par ${c.par}${state.wild?.[c.key] ? ` · made${best ? `, best ${best}` : ''}` : ' · make par for a part'}` }); else if (h) out.push({ x: h.tee[0], z: h.tee[1], color: '#16a34a', icon: '🥏', kind: 'games', label: full && `${courseName(i)}, ${c.holes.length} holes, par ${c.par}${best ? ` (best ${best})` : ''}` }); });
      for (const { x, z, course } of GOLF_SITES) out.push({ x, z, color: '#0d9488', icon: '⛳', kind: 'games', label: full && `${course.name}: mini golf, ${course.holes.length} holes, par ${course.par}${golfRec(course).best != null ? ` (best ${golfRec(course).best})` : ''}` });
      if (RANGE) out.push({ x: RANGE.mat[0], z: RANGE.mat[1], color: '#dc2626', icon: '🎯', kind: 'games', label: full && `Slingshot range: practice or biathlon${state.biathlonBest != null ? ` (best ${clock(state.biathlonBest)})` : ''}` });
      for (const r of WILD_RANGES) out.push({ x: r.mat[0], z: r.mat[1], color: '#b45309', icon: '🎯', kind: 'woods', label: full && `${r.name}: ${r.cans.length} targets, ${US.yd(r.dist[0])} to ${US.yd(r.dist[r.dist.length - 1])} yards${state.wild?.[r.key] ? ' · cleaned' : ' · knock them all down for a part'}` });
      for (const h of swimHoles()) out.push({ x: h.x, z: h.z, color: '#0284c7', icon: '🏊', kind: 'games', label: full && `${h.name}${swum(state).holes.includes(h.name) ? '' : ' · not swung yet'}` });
      if (KENDAMA) out.push({ x: KENDAMA.x, z: KENDAMA.z, color: '#d97706', icon: '🪀', kind: 'games', label: full && `Kendama ${DAMA.spot ? `at ${DAMA.spot.title.replace(/^The /, 'the ')}` : 'by the water'} (${kendamaDone(state).length}/${TRICKS.length})` });
      for (const t of TABLES) out.push({ x: t.x, z: t.z, color: '#7c3aed', icon: '🎲', kind: 'games', label: full && `Dominoes with ${t.rival} at ${t.name}${state.dominoes ? ` (won ${state.dominoes.won}, lost ${state.dominoes.lost})` : ''}` });
      if (SHOP) out.push({ x: SHOP.x, z: SHOP.z, color: '#15803d', icon: '🏪', kind: 'shop', label: full && `${SHOP.name}: beer, cigarettes, snacks, coffee, papers and pipes` });
      { const own = pitching.where(); if (own) out.push({ x: own.x, z: own.z, color: '#d97706', icon: '🏕️', kind: 'camp', label: full && 'Your camp' }); }
      for (const c of CAMPSITES) out.push({ x: c.x, z: c.z, color: '#a16207', icon: '⛺', kind: 'camp', label: full && `${c.name}${camp(state).sites.includes(c.key) ? ' · slept here' : ` · first night pays ${SITE_PAY} caps`}` });
      out.push(...gunClub.marks(full), ...paint.marks(full));
            if (RANGE && run && !run.turned) out.push({ x: RANGE.turn[0], z: RANGE.turn[1], color: '#dc2626', guide: true, kind: 'goal', label: full && 'Flag' });
      return out;
    },
    spots() {
      const out = [];
      COURSES.forEach((c, i) => { const h = c.holes[0]; if (h && !c.wild) out.push({ ...(c.title ? { x: h.tee[0] - Math.sin(h.aim) * 4.5, z: h.tee[1] - Math.cos(h.aim) * 4.5 } : { x: h.tee[0] - 2, z: h.tee[1] }), heading: Math.atan2(h.basket[0] - h.tee[0], h.basket[1] - h.tee[1]), name: c.title ? `${c.title} disc golf` : i ? `the ${c.name} disc golf course` : 'the disc golf course' }); });
      for (const at of GOLF_SITES) { const [x, z] = at.toWorld(0, at.course.holes[0].tee[0], -2.5); out.push({ x, z, heading: at.yaw, name: at.course.name }); }
      if (RANGE) out.push({ x: RANGE.mat[0], z: RANGE.mat[1], heading: RANGE.facing + Math.PI / 2, name: 'the biathlon range' });
      for (const t of TABLES) { const [fx, fz] = fwd(t); out.push({ x: t.x - fx * 2.5, z: t.z - fz * 2.5, heading: t.facing, name: `the dominoes table at ${t.name}` }); }
      if (KENDAMA) out.push({ x: KENDAMA.x - Math.sin(KENDAMA.facing) * 2, z: KENDAMA.z - Math.cos(KENDAMA.facing) * 2, heading: KENDAMA.facing, name: 'the kendama bench' });
      out.push(...gunClub.spots(), ...paint.spots());
      return out;
    },
    cancelRun() { run = null; },
    // The disc golf courses as the weather, the night and the year have them. night 0 to 1; look(x, z): { snow, t (the month) }, main.js.
    dressDiscs(night, look, eye) {
      const dark = Math.round(night * 20) / 20;
      for (const q of discs) {
        const away = Math.hypot(q.x - eye.x, q.z - eye.z) - q.far; q.group.visible = away < 420; if (away > 460 && q.dark !== undefined) continue;
        const L = look(q.x, q.z), snow = Math.round(L.snow * 10) / 10, oak = q.group.userData.oak?.userData;
        if (dark !== q.dark) q.mesh.userData.night(q.dark = dark);
        if (snow !== q.snow) { q.mesh.userData.snow(q.snow = snow); oak?.snow(snow); }
        if (oak && L.t !== q.month) oak.season({ t: q.month = L.t });
      }
    },
    // Your phone out (main.js phone): off the bike first, if you can be. to: a page of it. False when it can't come out here.
    cellOut(to) {
      if (!(mode?.kind === 'foot' || !mode && (afoot || hopOff(true)))) return false;
      if (!mode) toFoot(me.position.x, me.position.z, me.rotation.y);   // picked from a card, on foot
      if (mode.para || mode.swing || mode.play || mode.mount) return false;
      mode.bag = false; bagShow(false); handsRest(); mouseHeld = mouseAim = false;
      cellUI.show(to);
      return true;
    },
    cell: cellUI,
    phoned: () => { if (mode?.kind === 'foot') { bod.call = 0; } sound.dial?.(); },   // your phone out, dialled and to your ear (main.js's phone)
    reachDown: () => { if (mode?.kind === 'foot') reachDown(); },   // picking something up off the ground as you walk by (main.js)
    poking: () => ({ pitching, setCamp, turnIn, sitCamp, sitAtSite, bod, me, meDo, dressed, mode, startBreak, ownFire, lightFire, gatherWood, chopTree, startCamp, sitHere, startCook, stokeFire, startHammock, hotbar, bikeHere, openBag, putCan, quick, shots, loosed, loose }),     // for poking at from the browser console
    hotKey, hotUp, bagTiles: () => { const was = mode; mode ??= {}; try { return bagPages(); } finally { mode = was; } },   // as in the bag, on the bike too
    inHand: () => gear.hand,
    // Smoking while riding (main.js, every riding frame): press is N or L3. The first lights one (the rest of the
    // last one if there is any), each press takes a drag: the left hand comes off the bar to the mouth and back (bikeMesh,
    // from what this returns: { lift, left } or null). It burns down as you ride; the meter shows what is left. at is
    // where bikeMesh last put the lit end and the mouth, in the world.
    nextHand,
    // Riding and everywhere else but on foot (main.js, before the bike has the buttons): □ or R this frame. True while it is the smoke tricks'.
    trickKey: down => tricks.step(down, !!dragNow()), dragging: () => !!dragNow(),
    // Rolling asked for on the parts screen (its Carried page), which has just closed: off the bike, and the card of what can be made.
    openRoll() {
      if (!(mode?.kind === 'foot' || !mode && (afoot || hopOff(true)))) { toast('Stop somewhere first, then roll one.', 3); return; }
      mode.bag = false; bagShow(false); rollCard();
    },
    // A kind picked on the parts screen (its Carried page): the one opened next. A different smoke is put out for it; false while a
    // different drink or snack is still open, which has to be finished first.
    want(what, id) {
      (state.now.want ??= {})[what] = id;
      if (what === 'beer' && going('coffee')) return false;            // the hand goes on with the coffee
      if (!going(what) || state.now[what] === id) return true;
      if (what !== 'smoke') return false;
      state.cig = 0; ride.lit = false;
      return true;
    },
    rideSmoke(dt, press, at, hold) {
      // Riding (2026-12-20, Finn: "anywhere where you should be able to smoke a cig, you could also like have a snack ... or
      // drink a beer"): V a sip of beer, Y a bite, T a sip of coffee, all in the left hand off the bar. press is which, or
      // 'hand' (L3): whatever is in hand.
      press = rideClick(press, hold);
      if (press === 'hand') press = handNow() ?? 'smoke';
      if (press && ride.t < 0) {
        if (press === 'smoke') {
          const had = state.cig > 0;
          if (!ride.lit && !openOne(state, 'smoke', false)) toast(NONE.smoke, 2.5);
          else {
            if (!ride.lit) toast(had ? `${lightWord(smokeKind(state))} the rest of ${smokeKind(state).one}.` : `${lightWord(smokeKind(state))} ${smokeKind(state).one}. ${state.smokes} more to smoke.`, 2.5);
            ride.lit = true; ride.t = 0; ride.what = 'smoke'; inHand('smoke');
          }
        } else if (!openOne(state, press, false)) toast(NONE[press], 2.5);
        else { ride.t = 0; ride.what = press; inHand(press); }
      }
      ride.at = at;
      if (ride.lit) burn(state, dt);
      let lift = 0;
      if (ride.t >= 0) {                           // held, the drag or sip goes on (stepTake)
        const k = ride.take ??= { ...newTake(ride.what), was: true };
        if (!stepTake(k, dt, !!hold && !ride.click, (w, n) => { if (w === 'smoke') takeDrag(state, n); else useOne(w, n); })) { ride.t = -1; ride.take = null; }
        else { ride.t = k.t; lift = takeLift(k); }
      }
      ride.up = lift;
      if (ride.lit && !(state.cig > 0) && !(ride.t >= 0 && ride.what === 'smoke')) {
        ride.lit = false;
        toast(`Done.${state.smokes ? ` N or L3 lights another (${state.smokes} left).` : ''}`, 3);
      }
      const other = ride.t >= 0 && ride.what !== 'smoke';
      if (!ride.lit && !other) { if (ride.shown) { ride.shown = false; meter.style.display = 'none'; } return null; }
      ride.shown = true;
      meter.style.display = 'block';
      drawMeter(other ? ride.what : going(active) ? active : 'smoke');
      if (ride.lit) wispAt(ride, at?.tip, dt);
      return { lift, ...openAs(state, other ? ride.what : 'smoke') };
    },
    // The same while you build (the parts screen, wherever it is open; benchhand.js draws the hand and gives at: { tip, mouth, dir, smoke }).
    // What was going on foot goes on here, and the other way round (benchDone). V is a coffee too (T was the tune-up there, while there was one).
    benchHand(dt, press, at, hold) {
      if (!ride.bench) { opening = null; if (mode?.kind === 'foot') ride.lit = going('smoke') && (holding === 'smoke' || second === 'smoke'); }
      ride.bench = at;
      if (press === 'beer' && !going('beer') && (going('coffee') || !have('beer') && have('coffee'))) press = 'coffee';
      return this.rideSmoke(dt, press, at, hold);
    },
    benchDone() {
      if (!ride.bench) return;
      ride.bench = ride.at = null; ride.click = 0;
      if (!mode) return;                           // on the bike the same hand goes on
      ride.t = -1; ride.take = null; ride.up = 0; ride.lit = ride.shown = false;
      meter.style.display = 'none';
    },
    // What L3 would do now, for a legend: 'Sip', 'Drag' or 'Bite', or null with nothing to have.
    handWord: () => ({ beer: 'Sip', coffee: 'Sip', smoke: 'Drag', snack: 'Bite' })[handNow()] ?? null,
    // The beer or coffee open now ({ what, id, left }, handheld.js), or null: riding, it sits in a stem bag between sips (bikeMesh.js,
    // from main.js's bike.bagCan).
    openDrink() {
      const what = going('beer') ? 'beer' : going('coffee') ? 'coffee' : null;
      return what && openAs(state, what);
    },
    // What you have in hand off the bike, for the friends on your ride (net.js): the one at your lips, else the right hand's.
    inHand() {
      if (!me.visible || !mode) return null;
      const what = meDo.liftL > meDo.lift || !meDo.what ? meDo.left : meDo.what;
      return what ? { ...showing(what), lift: Math.max(meDo.lift, meDo.liftL || 0) } : null;
    },
    // Shooting from a mount (mounted.js; Finn, 2026-12-26: "shoot while skiing, while riding a horse, while flying, all sorts of things"): the same hands as on
    // foot, sat somewhere else. o: { at: your eyes [x, y, z], id, g (mountaim.js mountGun), pull, steady (held), speed, first, marks: what else there is to
    // hit }, after the camera is where it looks from; null with nothing up, when only what is already in the air goes on. Returns { drawn, shotT, slow, sway }.
    mountHands(dt, o) {
      const q = quick;
      if (!o) { if (mounting) { mounting = null; handsRest(); mouseHeld = mouseAim = false; } if (shots.length && mode?.kind !== 'foot') discsFly(dt); else if (!mode && q.noteT > 0 && (q.noteT -= dt) <= 0) shotNote.style.display = 'none'; return null; }
      if (!mounting) { handsRest(); q.was = true; q.id = null; mouseDX = mouseDY = 0; mouseHeld = mouseAim = false; }
      mounting = { x: o.at[0], y: o.at[1] - EYE, z: o.at[2], speed: o.speed, first: o.first, id: o.id, g: o.g, marks: o.marks };
      const raw = !!(o.pull || mouseHeld), wasPull = q.pull;
      q.press = raw && !q.was; q.pull = raw && (q.press || wasPull); q.loose = wasPull && !q.pull; q.was = raw;
      q.want = !!(o.steady || mouseAim); q.hot = HOT; q.on = true;
      handsThen(dt, {});
      if (mode?.kind !== 'foot') discsFly(dt);
      return { drawn: q.drawn ?? 0, shotT: q.shotT, slow: q.slow, sway: q.sway, scoped: q.want };
    },
    // Under the paraglider (paraFrame), which is a walker's frame: your hands leave the brakes for what is up.
    paraMount: () => { const M = mode?.para; return M && M.phase !== 'run' ? { kind: 'para', bike: M.bike, facing: M.heading, speed: M.g?.v ?? 0, look: to => { footCam = to; camAt.idle = 0; }, eye: v => { const e = eye(); return v.set(e.x, e.y - (fp() ? 0 : 0.24), e.z); },   // hung in the harness, your eyes are that much lower than stood
      hold: H => { meDo.hands = H ? H.hands.map(h => me.worldToLocal(viewing.set(...h)).toArray()) : null; if (H?.first) me.visible = false; } } : null; },
    mountMouse: () => gameMouse.move(), shotsUp: () => shots.length,
    smoke,                                          // everybody's smoke (smoke.js), stepped once a frame by main.js
    // A line to light up on the minimap: the way to the flag and back in the biathlon, the line to the basket in disc golf.
    route() {
      if (run && !mode) return { pts: RANGE.route, color: '#ef4444' };
      if (mode?.kind === 'disc' && !mode.field) return { pts: [...mode.lie, ...HOLES[mode.hole].basket], color: '#facc15' };
      if (mode?.kind === 'golf') return { pts: [...site.toWorld(mode.hole, mode.ball.u, mode.ball.v), ...site.toWorld(mode.hole, ...site.course.holes[mode.hole].cup)], color: '#facc15' };
      return null;
    },
  };
}
