// The settings screen: whether a controller is connected, both sets of controls, and a few options.
// Keyboard and controller both work all the time; there is nothing to switch between.
import { state, save, freeze } from './game.js';
import { glide, inView } from './pad.js';
import { exportSaves, readSaveFile, importSaves } from './saves.js';
import * as cloud from './cloud.js';
import { MAPS, OPEN, MAP_ID, chooseMap, SAVE_TAG, SECOND } from './maps.js';
import { setUnlimited } from './unlimited.js';
import { sunTimes, hhmm } from './climate.js';
import { isOpen } from './isles.js';
import { story } from './loot.js';
import { MONTHS, DAY_MINUTES, MONTH_DAYS, dayMinutes, monthDays, monthDaysName } from './seasons.js';
import { pages as passport, total as stampTotal, actsHere, LOCAL_ACTS } from './locals.js';
import { INK, START_ISLE } from './localbook.js';
import { rideFirst, footFirst } from './views.js';
import { DIALS, LEAST, STEP, strengthOf, dialsOf, measure } from './strength.js';
import { feelLine } from './feel.js';
import { PLACES as RADIO } from './radio.js';
import { sayAt } from './subtitles.js';
import * as US from './units.js';
import { canFull, isFull, iPhone, fullscreen } from './screen.js';

const KEYS = [['W / ↑', 'Pedal'], ['S / ↓', 'Both brakes; held when stopped, back up'], ['C · X', 'Front brake · rear brake (held hard: skid)'], ['A D / ← →', 'Steer'], ['Enter', 'Talk to a shopkeeper; at a tee, the range or the kendama bench: a start card (Space or 1 · 2 · Esc); stopped anywhere else: hop off; in a race: give it up'], ['H', 'Hop off (rolling, too). On foot: W A S D move, Shift runs, Space jumps, the mouse or J L look round; E does whatever is in front of you; F or a click uses what is in hand as you walk (held, it draws a slingshot, charges a throw, or is a long sip or drag), the right mouse button or Q aims, the number keys (as numbered along the bottom) or the wheel change it, the same number again takes the next disc or slingshot you own; Tab or I the bag; C sits (sat down, C is first person and back, Space gets up); B the bike'],
  ['Shift', 'Stand; tap it as you drop into a dip to pump; held in the air, steer lays the bike over (tabletop). Steer in the air alone to whip it sideways; let go to land straight. Held when stopped: a track stand (A D to balance; let go and a foot goes down)'], ['Z', 'Lean back: a wheelie pedalling, a manual coasting'],
  ['Space', 'Hop (hold for a full one, tap for a small one). Held in the air off a big jump: with Z a backflip, with W pressed again a front flip'], ['F', 'Walk the bike; at speed, put a foot down to catch a slide'], ['Shift while walking', 'Shoulder the bike (quicker up steep banks, through mud and water, over boulders); again to put it down'],
  ['C held hard', 'Stoppie; steer while up on the front wheel to nose-pivot'],
  ['Q E · 1 2', 'Rear gears · front gears. In the air: Q a tailwhip, E a barspin'], ['F in the air', 'A foot off; with Z a no-hander, with W a superman, with A or D a can-can'], ['G', 'Automatic gears'], ['T', 'Ring the bell, if the bike has one'], ['N', 'Riding: light a cigarette and take a drag (the left hand comes up off the bar). Anywhere, held: R picks a smoke trick, and letting go blows it'], ['I · M · Esc', 'Parts · map · settings'], ['In the parts', 'Arrows or W A S D move, Enter picks · Q E change tab, Z C go along the strip under the tabs (part of the bike, then part to part) · T tune up, L look closer, P play the build, O owned only, U undo · Esc goes back, then rides it. The line along the bottom always says what each button does'], ['R', 'Stuck? Back to the nearest path'], ['P (on foot)', 'Photo mode: the world stops; Y in it replays the last 30 s. The camera is in the bag'], ['Esc (on foot)', 'Gets back on by the bike; away from it, the settings, where Back to the bike is'], ['Off the bike', 'A D aim · W S aim up and down · hold Space to throw · Esc back on the bike'], ['Disc golf', 'Drag the mouse down to pull back, sideways to curve, let go to throw · Z X step left, right · Q E release angle · R backhand or forehand · 2 changes disc'], ['Slingshot', 'Click the view to aim with the mouse · hold Space or a mouse button to draw all the way · Esc frees the mouse'], ['On skis', 'A D turn · W skates, then tucks · S stops (stopped, held: shuffle back) · Q butters on the tail, E on the nose: A D to spin, let go to come down, Space to pop out of it · Space held and let go jumps · in the air A D spin, Q a backflip, E a front flip, Shift grabs']];
const PAD = [['Cross', 'Pedal, full power (or push the left stick forward: further is harder)'], ['L2 · R2', 'Front brake · rear brake (all the way: skid)'], ['Left stick', 'Steer; forward to pedal, harder the further it goes; back to lean back (wheelie, or a manual when coasting; held with Cross it lifts the front over a log or rock), or to back up when stopped'],
  ['Right stick', 'Camera (with Legs on the right stick on: down pushes, up lets go, down then up hops)'], ['Square', 'Stand; tap it into a dip to pump, or as the back wheel meets a big rock; held in the air, steer for a tabletop (steer alone: a whip); held when stopped, a track stand: balance with the stick'], ['Circle', 'Hop (hold for a full one, tap for a small one). Held in the air: stick right over spins the bike; off a big jump, stick right back is a backflip, right forward a front flip'],
  ['Triangle', 'Going: a foot down, to catch a slide. Stopped or slow: tap to talk to a shopkeeper, open a start card at a minigame (Cross · Triangle · Circle) or hop off; hold to walk the bike'], ['Square while walking', 'Shoulder the bike (quicker up steep banks, through mud and water, over boulders); again to put it down'], ['L2 squeezed hard', 'Stoppie (stick forward tips it further); steer to nose-pivot'], ['D-pad left · right', 'The same as a Triangle tap; in a race: give it up'],
  ['L1 R1 · D-pad ↑ ↓', 'Rear gears · front gears. In the air: L1 a tailwhip, R1 a barspin'], ['Triangle in the air', 'A foot off; with the stick back a no-hander, forward a superman, to a side a can-can'], ['R3', 'Automatic gears; when they already are, rings the bell, if the bike has one'], ['L3', 'Riding: a drag, a sip or a bite of what is open, or light one (the left hand comes up off the bar). With two open, clicked twice it switches between them and takes nothing (D-pad ↑ ↓ too, in the air and afloat). Anywhere, while a drag is held: Square picks a smoke trick, and letting go blows it'], ['Create · Options', 'Create tapped: parts; held: the map (the touchpad opens the map too, in Chrome) · Options: pause and settings (it also closes them)'],
  ['In the parts', 'D-pad or left stick to move round the grid (left and right also go along a row of choices, like lacing), L1 R1 to change tab, L2 R2 to go along the strip under the tabs (part of the bike, then part to part), Cross to open or pick (in the shop: once to try on, again to buy), Triangle to tune up, Square to play the build, R3 to look closer (the right stick goes round the bike, the left moves across, R2 L2 zoom, L1 R1 go from part to part, Triangle puts on the next rig, R3 or Circle goes back), L3 a sip, a drag or a bite as you work (V, N and Y on the keys), right stick left/right to turn the bike and up/down to scroll fast, Circle to go back, then to ride it. Free build is on this screen'],
  ['On foot', 'Triangle hops off (tapped when stopped, tapped twice rolling), then does whatever is in front of you · left stick walks, L1 runs, right stick looks round · Cross jumps, held jumps higher · R2 uses what is in hand as you walk: held, it draws a slingshot, charges a throw, or is a long sip or drag; let go shoots or throws · L2 aims (with a disc, the careful throw), Triangle then takes the next one you own · d-pad left and right pick what is in hand, or hold R1 for all of it and point the right stick (the paraglider opens facing down a slope or off a jump; in the air Triangle lands on foot, Circle on the bike) · Square opens the bag · R1 tapped puts a can down · R3 sits (sat down, R3 is first person and back, Cross gets up) · L3 a sip or a drag, d-pad up and down pick which of the open ones · Circle gets on the bike, or brings it to you (Skate style, a setting) · Create, the touchpad and Options as on the bike'], ['Off the bike', 'Left stick or d-pad aim, up and down · hold Cross to throw · Circle or Options ends the game'], ['Slingshot', 'Hold Cross or R2, or pull the right stick down, to draw'],
  ['On skis', 'Left stick turns (stopped: steps round, back shuffles backwards) · Cross skates, then tucks · L2 or R2 stops, to the side you steer · L1 butters on the tail, R1 on the nose: steer to spin, let go to come down; Circle half way round pops you out of it into a 360 (the stick pulled straight back is the tail too) · Circle held and let go jumps · in the air steer to spin, L1 a backflip, R1 a front flip, Square and the right stick grab · Square on the snow soaks up bumps'],
  ['Flying', 'Left stick turns, forward dives, back swoops up or slows down · the helicopter: R2 climbs, L2 comes down, L2 with the stick forward dives, R2 with it back swoops up'],
  ['Disc golf', 'Right stick: pull down for power, tip to curve, flick back to throw · D-pad ◀ ▶ steps left, right · L1 R1 release angle · Square backhand or forehand · Triangle changes disc'],
  ['On the map', 'Left stick or d-pad moves the cursor, L1 R1 jump between places, Cross travels or sets a waypoint, Circle closes']];
const VIEWS = { near: 'Near', normal: 'Normal', far: 'Far', farther: 'Farther', farthest: 'Farthest' };
const EYES = { third: 'Third person', first: 'First person' };   // views.js
const SHARPS = { full: 'Full', balanced: 'Balanced', fast: 'Fast' };
const CALLS = { skate: 'Skate style (Circle anywhere)', hold: 'Held (L2 or B)', walk: 'Walk back to it' };   // activities.js callMode
const FOLLOWS = { loose: 'Loose', soft: 'Soft', firm: 'Firm' };   // how hard the chase camera swings back behind the bike (main.js FOLLOW)
const SEASONS = { turn: 'The year turns as you ride', spring: 'Always spring (mud season)', summer: 'Always summer', autumn: 'Always autumn', winter: 'Always winter (snow and ice)' };
const SLIDERS = /^(stickDead|stickCurve|cardSize|saySize|strength-\w+)$/;   // the plain sliders: left and right move them a step
const table = (title, rows) => `<table><caption>${title}</caption>${rows.map(([k, what]) => `<tr><th>${k}</th><td>${what}</td></tr>`).join('')}</table>`;

// bike is the physics bike (for its automatic gears); sound has setVolume(); actions has map(), parts(), free(on)
// and unstick(), for the buttons at the top that the controller can reach. Returns
// { isOpen, open, close, frame(pad) }: frame is called every frame while open, with the controller's
// state (or null), so the screen can be worked from the controller.
// How parts wear (Finn, 2026-12-20: "an explanation somewhere, like in a settings FAQ, about what happens when each part
// gets worn"). The numbers are economy.js's wear() and tune.js's tuneFor(), and breakdowns.js for chains and flats.
const WEAR_FAQ = [
  ['What wears', 'Riding wears the parts on the bike you ride, never below 15%. Stored bikes, wheelsets, the parts bin and spares don\'t wear. Nothing wears in free build. Frames, bars, stems, saddles, pedals, grips, hubs, spokes and the rest don\'t wear at all.'],
  ['Chain', 'Wears with every mile: three times as fast in mud and water, a bit slower on the road, and a lubed chain (nearly 4 miles a bottle) wears at under a third of the rate. A worn-out chain wastes up to 7% of your pedalling, makes shifts slower and the drivetrain noisier. Under 35% it can snap when you stand and stomp; under 20%, any time you pedal hard.'],
  ['Cassette, chainrings, rear derailleur', 'Wear slowly along with the chain (grit and lube count the same). A worn-out cassette wastes up to 3% of your pedalling; it and the rear derailleur make shifts slower. A worn crankset is only worth less.'],
  ['Shift housing', 'Grit gets in: wears fastest in mud and water, and sealed housing lasts about seven times as long. Gummed-up housing makes shifts slower. A tune-up does nothing for it: get the bike recabled.'],
  ['Brake pads (brakes)', 'Wear only while braking. Worn-out pads stop about a third weaker, and under 60% they squeal.'],
  ['Brake housing', 'Wears like shift housing. On cable brakes it costs up to 13% of the stopping power; hydraulic brakes don\'t mind.'],
  ['Rims and rotors', 'Rim brake pads grind the rims as they brake, nine times as fast with mud on them; disc pads grind the rotors instead, and grit hurts them less. Either way a worn-out one costs up to 13% of the stopping power.'],
  ['Tyres', 'Barely wear rolling, but a skid eats them about seventy times as fast. Worn-out tyres grip up to 13% less, and under 40% you get three times as many flats.'],
  ['Wheels out of true', 'Not wear, but close: landings over about 10 mph straight down knock the wheels out of true. Under 85% true a rim brake rubs once a turn: drag, a squeal and weaker brakes. Any workshop trues them, or your own stand at home, for free.'],
  ['Putting it right', 'A tune-up kit makes any part but cable housing as new (Triangle, or Tune up on its tile). Any shop recables the bike with new housing, in the colours it has in, and the co-op and the bike shop do a full service. Lube slows chain wear. Worn parts sell for less (a part at 15% fetches under half what it would new). Tick Wear % to see each part\'s condition on its tile, or open This bike in the parts screen to see the bike you ride.'],
];

// One stamp, drawn: its shape, tilt and wear come from its place on the page, its ink from the island.
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function stampSVG({ id, name, who, at }, i, page) {
  const ink = INK[page.map] ?? '#8a4a12', shape = id === 'local' ? 3 : i % 3, tilt = at ? [-9, 6, -4, 11, -7, 4, -12][i % 7] : 0;
  const line = at ? `stroke="${ink}" stroke-width="3.5"` : 'stroke="#b9b2a0" stroke-width="2" stroke-dasharray="5 5"', body = at ? ink : '#9a927f';
  const ring = k => [`<circle cx="70" cy="60" r="${54 * k}"/>`, `<rect x="${70 - 64 * k}" y="${60 - 42 * k}" width="${128 * k}" height="${84 * k}" rx="8"/>`,
    `<ellipse cx="70" cy="60" rx="${66 * k}" ry="${46 * k}"/>`, `<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7].map(n => `${70 + 58 * k * Math.sin((n + 0.5) * Math.PI / 4)},${60 + 58 * k * Math.cos((n + 0.5) * Math.PI / 4)}`).join(' ')}"/>`][shape];
  const words = name.split(' '), half = words.length > 1 && name.length > 11 ? words.reduce((b, _, k) => Math.abs(words.slice(0, k).join(' ').length - name.length / 2) < Math.abs(words.slice(0, b).join(' ').length - name.length / 2) ? k : b, 1) : words.length;
  const rows = [words.slice(0, half).join(' '), words.slice(half).join(' ')].filter(Boolean), size = Math.min(17, 150 / Math.max(...rows.map(r => r.length)));
  const when = at ? new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase() : who ? `see ${who}` : id === 'local' ? `do ${LOCAL_ACTS} things here` : 'the story';
  return `<svg viewBox="0 0 140 120" class="${at ? 'got' : ''}" role="img" aria-label="${esc(name)}${at ? ', stamped' : ''}"><g transform="rotate(${tilt} 70 60)" fill="none" ${line}>${ring(1)}${at ? ring(0.88).replace('/>', ' stroke-width="1.2"/>') : ''}</g>`
    + `<g transform="rotate(${tilt} 70 60)" fill="${body}" text-anchor="middle">${at ? `<text x="70" y="36" font-size="8" letter-spacing="1.5">${id === 'local' ? '★ LOCAL ★' : 'ALTBIKE'}</text>` : ''}`
    + rows.map((r, k) => `<text x="70" y="${60 + size * 0.35 + (k - (rows.length - 1) / 2) * size * 1.1}" font-size="${size}" font-weight="800">${esc(at ? r.toUpperCase() : r)}</text>`).join('')
    + `<text x="70" y="${at ? 88 : 86}" font-size="${at ? 8.5 : 10}">${esc(when)}</text></g></svg>`;
}

const mayGo = id => id === MAP_ID || isOpen(state, id, story(state));   // in a story game, only the islands open by now
export function createSettings({ bike, sound, actions, triggers, feelCard }) {
  const el = document.getElementById('settings');
  // Two cards: the pause menu (Esc or Options: resume, the map, missions, parts, settings, out of trouble) and the settings.
  el.innerHTML = `<div class="paused">
    <h2>Paused</h2>
    <p class="now"></p>
    <div class="menu"><button data-do="close">Resume</button><button data-do="missions">Missions</button><button data-do="map">Map</button><button data-do="parts">Parts</button><button data-do="passport">Passport</button><button data-do="tree">Skill tree</button><button data-do="tricks">Learn tricks</button><button data-do="daybook">Day book</button>
      <button data-do="feel"></button><button data-do="phone">Phone</button><button data-do="friends">Ride with friends</button><button data-do="settings">Settings and controls</button><button data-do="fullscreen">Full screen</button><button data-do="unstick">Stuck? Back to a path</button><button data-do="mainMenu">Main menu</button><button data-do="skip">Skip the first-ride lessons</button></div>
    <small class="fulltip" hidden></small>
    <small class="tally"></small>
  </div><div class="passport" hidden>
    <div class="turn"><button data-do="pageBack" aria-label="The page before">‹</button><h2></h2><button data-do="pageOn" aria-label="The next page">›</button></div>
    <div class="stamps"></div>
    <small class="count"></small>
    <button data-do="pause">Back</button>
  </div><div class="full" hidden>
    <h2>Settings</h2>
    <p class="pad"></p>
    <div class="do"><button data-do="pause">Back</button></div>
    <h3>Riding</h3>
    <label><input type="checkbox" data-opt="auto"> Automatic gears</label>
    <label><input type="checkbox" data-opt="easyPedal"> Easy pedalling (Cross twice)
      <small>On the controller, tap Cross twice and the pedals keep turning, so there is nothing to hold down. Cross again, a brake or walking stops them. In the Oru it keeps you paddling the same way.</small></label>
    <label><input type="checkbox" data-opt="ragdoll"> Ragdoll crashes
      <small>Hit a tree, a rock or a wall hard and square on, go over the bars or wash out, and the rider is thrown off and tumbles. A clipped tree or a big landing is ridden out. Space or Circle gets up.</small></label>
    <label><input type="checkbox" data-opt="breakdowns"> Breakdowns
      <small>Now and then a flat, a snapped chain or a loose stem out on the trail: rare, and mostly earned. Fix it with a tool roll, or get to a workshop.</small></label>
    <label>Bike comes to you <select data-opt="bikeCall">${Object.entries(CALLS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>On foot, away from the bike. Skate style: Circle (or B on the keys) puts you on it right where you stand, and you can walk as far as you like. Held: B, or L2 with nothing in hand that aims, held half a second does it. Walk back: you go back to it, and it waits within 500 ft.</small></label>
    <h3>Cornering, berms and the speed camera</h3>
    <button data-do="feel"></button>
    <small>Nine sliders on a small card at the side while you ride, so you feel a change in the next corner. The d-pad works them.</small>
    <button data-do="feelCopy">Copy my settings as text</button>
    <button data-do="feelReset">Back to how it came</button>
    <small class="feelNow"></small>
    <h3>Rider strength</h3>
    <small class="legsNow"></small>
    ${DIALS.map(([id, name, most, says]) => `<label>${name} <input type="range" min="${LEAST}" max="${most}" step="${STEP}" data-opt="strength-${id}"> <b class="now-${id}"></b><small>${says}</small></label>`).join('')}
    <button data-do="legsReset">Back to how it came</button>
    <small>Only your own legs change. Sprint pars, other riders and the parts screen's numbers stay with the standard rider, and your gears still say how fast you can spin.</small>
    <h3>Controller</h3>
    <label><input type="checkbox" data-opt="rumble"> Controller rumble</label>
    <label><input type="checkbox" data-opt="leverFeel"> Brake lever feel (DualSense)
      <small class="leverNow"></small></label>
    <label><input type="checkbox" data-opt="legStick"> Legs on the right stick
      <small>While rolling, the right stick is your legs: down pushes into a dip (as Square held), letting it up sucks them up over a crest, and a flick from down to up is a hop (hold it up for a full one). Square and Circle still work. Left and right still turn the camera.</small></label>
    <label>Stick dead zone <input type="range" min="0.04" max="0.3" step="0.02" data-opt="stickDead"> <b class="deadNow"></b>
      <small>How far the left stick moves before the bike answers. Smaller is more direct; raise it if the bike drifts with your thumb off the stick.</small></label>
    <label>Stick response <input type="range" min="1" max="2.4" step="0.2" data-opt="stickCurve"> <b class="curveNow"></b>
      <small>Linear steers in step with the stick. Gentler gives fine control near the middle and saves the big leans for the end of the stick.</small></label>
    <label><input type="checkbox" data-opt="swapBrakes"> Swap brake levers
      <small>Front brake on R2 and rear on L2, as bikes are set up in Britain, Australia and Japan.</small></label>
    <h3>View and sound</h3>
    <label>Objective line <select data-opt="goalLine"><option value="on">Always there</option><option value="fade">Fades while you ride</option><option value="off">Off</option></select></label>
    <label>The tiny radio <select data-opt="radio">${Object.entries(RADIO).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>In Homespoke. The box on the library steps lends one for the bike.</small></label>
    <label>Card size <input type="range" min="0.6" max="1.6" step="0.1" data-opt="cardSize"> <b class="cardNow"></b>
      <small>The cards at the top of the screen: what you found, a mission added.</small>
      <div class="findcard"><i>You found</i><b>Paul Klamper</b><span>Brakes · in the woods · 80% · press I to fit it</span></div></label>
    <label>Subtitle size <input type="range" min="0.7" max="1.6" step="0.1" data-opt="saySize"> <b class="sayNow"></b>
      <small>What people say, along the bottom of the screen.</small>
      <div class="saysample">Nice bike. Is that the original paint?</div></label>
    <label>View on the bike <select data-opt="viewRide">${Object.entries(EYES).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>Third person rides behind you. First person is a helmet camera: the bars, your hands and the trail.</small></label>
    <label>View off the bike <select data-opt="viewFoot">${Object.entries(EYES).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>Walking about, and in a boat, at disc golf, mini golf and the rest. The two views are set apart: any mix works.</small></label>
    <label>Camera follow <select data-opt="follow">${Object.entries(FOLLOWS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>How hard the camera swings back behind you. Soft and Loose let it lag more when you ride slowly and tighten as you go faster; Firm is the old pull, the same at every speed.</small></label>
    <label><input type="checkbox" data-opt="speedCam"> Speed camera
      <small>As you ride faster the camera drops in close behind you and the view opens out. Off, it keeps its distance.</small></label>
    <label>View distance <select data-opt="view">${Object.entries(VIEWS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>How far off the trees, trails and buildings are drawn. Farther and Farthest are for strong computers. It eases in by itself in a crowd of bikes or when the frame rate drops, and back out after.</small></label>
    <label><input type="checkbox" data-opt="farViews"> Far views
      <small>On a clear day the whole island shows past the haze, with the sea and the other islands beyond it. Rain, fog and deep night still close in.</small></label>
    <label>Sharpness <select data-opt="sharp">${Object.entries(SHARPS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>On a sharp screen (a Retina Mac, a phone) the game draws four dots for each one of a plain screen. Balanced draws about half of them and Fast a quarter: softer edges, a much easier frame. On a plain screen all three look the same.</small></label>
    <label>Bike detail <select data-opt="bikeDetail">${Object.entries(SHARPS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>How finely bikes are drawn, yours and everybody's, and nothing else. Balanced draws your bike with about half the triangles and Fast with about a quarter: up close, rims, cables and spokes get a little rough. The parts screen always draws a bike in full.</small></label>
    <label><input type="checkbox" data-opt="reflections"> Pond reflections
      <small>Ponds mirror the trees on their shores. It draws the land a second time while a pond is near and in view: turn it off if the frame rate dips there.</small></label>
    <label><input type="checkbox" data-opt="bending"> Let the view bend
      <small>One or two things you can eat or smoke make the picture sway. Turn it off if that sort of motion bothers you: the rest of what they do stays.</small></label>
    <label><input type="checkbox" data-opt="discLine"> Disc golf flight line
      <small>Off: a close view over your shoulder with a crosshair, and dashes for the first few yards out of your hand. On: the view from farther back with the disc's whole flight drawn as a line.</small></label>
    <label>Volume <input type="range" min="0" max="1" step="0.05" data-opt="volume"></label>
    <h3>Time and seasons</h3>
    <label><input type="checkbox" data-opt="daynight"> Day and night
      <small>The sun goes down and comes up again: a day takes 30 minutes, the nights the quickest part of it. After dark you ride by moonlight and your bike light (Parts › Cockpit › Light).</small></label>
    <label>Time of day <input type="range" min="0" max="23.5" step="0.5" data-opt="clock"> <b class="clockNow"></b>
      <small>Sets the clock and turns Day and night on. Left and right on the controller move it half an hour.</small></label>
    <label>Day length <input type="range" min="0" max="${DAY_MINUTES.length - 1}" step="1" data-opt="dayMinutes"> <b class="dayNow"></b>
      <small>Real minutes for a day and night, when Day and night is on: most of it daylight, a sixth of it dark. The year goes by days too, so this speeds it up or slows it down.</small></label>
    <label>Seasons <select data-opt="seasons">${Object.entries(SEASONS).map(([id, name]) => `<option value="${id}">${name}</option>`).join('')}</select>
      <small>The year turns as you ride (as fast as the Month length below): snow and frozen ponds in winter, mud in April, green summers, autumn leaves. Each island has its own climate: deep snow on ${MAPS.driftless.name}, hardly any on ${MAPS.strade.name}, summer all year on ${MAPS.volcano.name}.</small></label>
    <label>Month <select data-opt="month">${MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('')}</select>
      <small>Jump to a month (mid-month). If the season is held, the year starts turning again from there.</small></label>
    <label>Month length <input type="range" min="0" max="${MONTH_DAYS.length - 1}" step="1" data-opt="monthDays"> <b class="monthNow"></b>
      <small>Days to a month. The month turns over at night, so you wake up to it. At its shortest every day is a new season.</small></label>
    <h3>Parts and inventory</h3>
    <label><input type="checkbox" data-opt="free"> Free build
      <small>Every part unlocked and as new, to try builds out. Off again, the bike keeps only parts you own.</small></label>
    <label><input type="checkbox" data-opt="unlimited"> Unlimited inventory
      <small>The bags hold everything, and beers, smokes, coffee, tune-up kits, lube, the tool roll's spares and worms never run out. Parts and caps are still found and earned. Off again, you have what you had before.</small></label>
    <label><input type="checkbox" data-opt="ownedOnly"> Hide parts not found yet
      <small>The parts screen lists what you have, and how many more are out there. On by default. Off, every part is there, greyed until found. The Owned only box on the parts screen does the same.</small></label>
    <label><input type="checkbox" data-opt="hideFrames"> Hide frames not found yet
      <small>The frames listed are only the ones you have, so the ones still out there stay a surprise. On by default. Off, every frame is there, greyed until found.</small></label>
    <label><input type="checkbox" data-opt="showWear"> Wear % on parts
      <small>Each part's tile in the parts screen shows how worn it is: green, amber under 70%, red under 40%. The Wear % box there does the same.</small></label>
    <button data-do="wear">How parts wear</button>
    <dl class="wearfaq" hidden>${WEAR_FAQ.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>
    <h3>Map and save</h3>
    <label>Map <select data-opt="map">${OPEN.map(id => `<option value="${id}"${id === MAP_ID ? ' selected' : ''}>${MAPS[id].name}</option>`).join('')}</select>
      <small>${MAPS[MAP_ID].blurb} Each map keeps its own progress; switching starts the game again there.</small></label>
    <div class="do"><button data-do="export">Export save</button><button data-do="import">Import save</button><button data-do="newGame">Start a new game</button></div>
    <small class="saves">Progress is kept in this browser, in up to three saves (Main menu, on the pause menu). Export writes this save's progress on every map and your saved rigs to a file, to back up or to load on another computer or browser.</small>
    <input type="file" accept=".json,application/json" hidden>
    <div class="do"><button data-do="cloudIn">Sign in with Google</button><button data-do="cloudSync">Save to the cloud now</button><button data-do="cloudOut">Sign out</button><button data-do="cloudDelete">Delete my account</button></div>
    <small class="cloudNote"></small>
    <h3>Story</h3>
    <button data-do="scenes">Watch a scene again</button>
    <small class="scenesNote"></small>
    <h3>Controls</h3>
    <div class="cols">${table('Keyboard', KEYS)}${table('Controller (PlayStation or Xbox)', PAD)}</div>
    <small>On the controller: D-pad up and down to move, L1 and R1 jump between the headings, Cross to choose, left and right for the rider strength and stick sliders, volume, view distance, seasons, month, time of day, day length and month length, Circle or Options to close.</small>
  </div>`;
  const status = el.querySelector('.pad'), pauseEl = el.querySelector('.paused'), fullEl = el.querySelector('.full'), passEl = el.querySelector('.passport');
  const all = { pause: [...pauseEl.querySelectorAll('button')], full: [...fullEl.querySelectorAll('[data-opt], button')], passport: [...passEl.querySelectorAll('button')] };
  const unstickBtns = el.querySelectorAll('[data-do="unstick"]');
  const opt = name => el.querySelector(`[data-opt=${name}]`);
  let open = false, focus = 0, view = 'pause', rows = all.pause, picking = false;   // picking: the list of scenes is over the settings, and has the buttons
  // The passport (Finn, 2026-12-21: "I do like the passport idea"): a page an island, a stamp for each of its locals and one for
  // the island itself (locals.js). A stamp not got yet is a dashed ring with who to see for it.
  let leaf = 0;
  const drawPage = () => {
    const all = passport(state), p = all[leaf = (leaf + all.length) % all.length], t = stampTotal(state), here = p.map === MAP_ID;
    passEl.querySelector('h2').textContent = p.name;
    passEl.querySelector('.stamps').innerHTML = p.stamps.map((q, i) => stampSVG(q, i, p)).join('');
    passEl.querySelector('.count').textContent = `Page ${leaf + 1} of ${all.length} · ${p.got} of ${p.stamps.length} here · ${t.got} of ${t.of} in the book`
      + (p.map !== START_ISLE && !p.stamps.at(-1).at ? ` · ${actsHere(state, p.map).length} of ${LOCAL_ACTS} different things done for the island's own stamp` : '') + (here ? ' · you are here' : '');
  };
  const showView = v => {
    cloudShow();
    const old = actions.scenes.any();
    el.querySelector('[data-do="scenes"]').hidden = !old;
    el.querySelector('.scenesNote').textContent = old ? 'The cutscenes and story scenes you have seen. Nothing in one changes your story.' : 'Once you have seen a cutscene, or a scene of Second Best Day Ever, it can be watched again from here.';
    el.querySelector('[data-do="newGame"]').hidden = SECOND;      // the story is started again from the main menu, under Stories
    const map = fullEl.querySelector('[data-opt="map"]'); map.hidden = map.closest('label').hidden = SECOND;   // and so are the other islands
    all.full = [...fullEl.querySelectorAll('[data-opt], button')].filter(b => !b.hidden);
    view = v; rows = all[v]; pauseEl.hidden = v !== 'pause'; fullEl.hidden = v !== 'full'; passEl.hidden = v !== 'passport';
    if (v === 'passport') { leaf = Math.max(0, passport(state).findIndex(p => p.map === MAP_ID)); drawPage(); }
    const skip = pauseEl.querySelector('[data-do="skip"]');
    skip.hidden = !actions.learning?.();
    pauseEl.querySelector('[data-do="tree"]').hidden = !actions.hasTree?.();
    pauseEl.querySelector('[data-do="passport"]').hidden = SECOND;   // Explore's, like the other islands (Finn, 2026-12-25)
    pauseEl.querySelector('[data-do="tricks"]').hidden = !actions.toLearn?.();
    pauseEl.querySelector('[data-do="fullscreen"]').hidden = isFull() || !canFull() && !iPhone();   // nothing to offer a page already filling the screen
    pauseEl.querySelector('.fulltip').hidden = true;
    all.pause = [...pauseEl.querySelectorAll('button')].filter(b => !b.hidden);
    if (v === 'pause') rows = all.pause;
    if (v === 'pause') {
      pauseEl.querySelector('.now').textContent = actions.objective?.() ?? '';
      pauseEl.querySelector('.tally').textContent = actions.tally?.() ?? '';
    }
  };

  const show = () => {
    opt('auto').checked = bike.auto;
    opt('rumble').checked = state.settings.rumble;
    opt('easyPedal').checked = state.settings.easyPedal !== false;
    opt('swapBrakes').checked = !!state.settings.swapBrakes;
    opt('legStick').checked = !!state.settings.legStick;
    opt('leverFeel').checked = !!state.settings.leverFeel;
    opt('leverFeel').disabled = !triggers?.supported;
    el.querySelector('.leverNow').textContent = !triggers?.supported ? 'L2 and R2 push back like brake levers: free play, then the pads bite and it firms up; a locked back wheel buzzes. This browser can\'t do it: it needs Chrome or Edge.'
      : state.settings.leverFeel && !triggers.connected() ? 'On, but no DualSense is allowed yet. Untick and tick this box with the mouse (not the controller) and pick the controller in the list the browser shows.'
      : 'L2 and R2 push back like brake levers: free play, then the pads bite and it firms up; a locked back wheel buzzes. Tick it with the mouse: the browser asks once which controller to allow.';
    opt('viewRide').value = rideFirst(state.settings) ? 'first' : 'third';
    opt('viewFoot').value = footFirst(state.settings) ? 'first' : 'third';
    opt('ragdoll').checked = !!state.settings.ragdoll;
    opt('breakdowns').checked = state.settings.breakdowns !== false;
    opt('free').checked = !!state.free;
    for (const o of opt('map').options) { o.disabled = !mayGo(o.value); o.textContent = `${MAPS[o.value].name}${o.disabled ? ' 🔒 opens as you play the story' : ''}`; }
    opt('ownedOnly').checked = state.settings.ownedOnly !== false;
    opt('hideFrames').checked = state.settings.hideFrames !== false;
    opt('unlimited').checked = !!state.settings.unlimited;
    opt('showWear').checked = !!state.settings.showWear;
    opt('daynight').checked = !!state.settings.daynight;
    opt('discLine').checked = !!state.settings.discLine;
    opt('farViews').checked = state.settings.farViews !== false;
    opt('speedCam').checked = state.settings.speedCam !== false;
    opt('bending').checked = state.settings.bending !== false;
    opt('reflections').checked = state.settings.reflections !== false;
    opt('volume').value = state.settings.volume;
    const sd = state.settings.stickDead ?? 0.12, sc = state.settings.stickCurve ?? 1.6;
    opt('stickDead').value = sd; opt('stickCurve').value = sc;
    el.querySelector('.deadNow').textContent = `${Math.round(sd * 100)}%${sd === 0.12 ? ' (as it came)' : ''}`;
    el.querySelector('.curveNow').textContent = `${sc <= 1 ? 'linear' : sc < 1.5 ? 'a little gentle' : sc < 1.9 ? 'gentle' : 'very gentle'}${sc === 1.6 ? ' (as it came)' : ''}`;
    for (const b of el.querySelectorAll('[data-do="feel"]')) b.textContent = feelCard.on() ? 'Put the feel sliders away' : 'Tune the feel as you ride';
    el.querySelector('.feelNow').textContent = feelLine(state.settings);
    const legs = dialsOf(state.settings);
    for (const [id] of DIALS) { opt(`strength-${id}`).value = legs[id]; el.querySelector(`.now-${id}`).textContent = `${Math.round(legs[id] * 100)}%${legs[id] === 1 ? ' (as it came)' : ''}`; }
    const cs = state.settings.cardSize ?? 1;
    opt('cardSize').value = cs;
    el.querySelector('.cardNow').textContent = `${Math.round(cs * 100)}%`;
    el.querySelector('.findcard').style.zoom = cs;
    const ss = state.settings.saySize ?? 1;
    opt('saySize').value = ss;
    el.querySelector('.sayNow').textContent = `${Math.round(ss * 100)}%`;
    sayAt(state.settings);
    opt('view').value = state.settings.view ?? 'normal';
    opt('sharp').value = state.settings.sharp ?? 'full';
    opt('bikeDetail').value = state.settings.bikeDetail ?? 'full';
    opt('follow').value = state.settings.follow ?? 'soft';
    opt('bikeCall').value = state.settings.bikeCall ?? 'skate';
    opt('goalLine').value = state.settings.goalLine ?? 'on';
    opt('radio').value = state.settings.radio ?? 'bike';
    opt('seasons').value = state.settings.seasons ?? 'turn';
    opt('month').value = String(Math.floor((((state.year ?? 7.5) % 12) + 12) % 12));
    opt('clock').value = state.clock ?? 9;
    const m = Math.round((state.clock ?? 9) * 60) % 1440;
    const dm = dayMinutes(state.settings), md = monthDays(state.settings);
    opt('dayMinutes').value = Math.max(0, DAY_MINUTES.indexOf(dm));
    opt('monthDays').value = Math.max(0, MONTH_DAYS.indexOf(md));
    el.querySelector('.dayNow').textContent = `${dm} min`;
    el.querySelector('.monthNow').textContent = `${monthDaysName(md)} (a year is ${+(dm * md / 5).toFixed(1)} hours)`;
    el.querySelector('.clockNow').textContent = state.settings.daynight ? `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')} (on ${MAPS[MAP_ID].name} the sun is up ${hhmm(sunTimes(state.year).rise)} to ${hhmm(sunTimes(state.year).set)})` : 'off (always just after noon)';
    for (const r of [...all.pause, ...all.full, ...all.passport]) (r.closest('label') || r).classList.toggle('focus', r === rows[focus]);
  };
  // What those legs do on the bike you are on, ridden for real (strength.js); a moment after the last change, so a drag stays smooth.
  let legsWait = 0;
  const legsShow = () => {
    clearTimeout(legsWait);
    legsWait = setTimeout(() => {
      const m = measure(strengthOf(state.settings), bike.tune), secs = t => t === null ? 'a few minutes' : `${Math.round(t)} seconds`;
      el.querySelector('.legsNow').textContent = `On the bike you're riding, on dirt: ${US.mph(m.flat)} mph flat out sitting down, ${US.mph(m.hill)} mph up a 10% hill, ${m.quick === null ? 'never quite 15 mph' : `15 mph in ${m.quick.toFixed(1)} seconds`}. `
        + `A standing sprint gets to ${US.mph(m.top)} mph, and the legs burn after ${secs(m.lasts)}; from empty they are back after ${secs(m.back)} of coasting. A full hop is ${US.inches(m.high * 100)} inches high.`;
    }, 150);
  };
  const set = (name, value) => {
    if (name.startsWith('strength-')) { state.settings.strength = { ...state.settings.strength, [name.slice(9)]: value }; save(); legsShow(); return show(); }
    if (name === 'free') return actions.free(value), show();
    if (name === 'leverFeel') { state.settings.leverFeel = value; save(); if (value) triggers?.start().then(ok => ok || triggers.ask()).then(show); else triggers?.off(); return show(); }
    if (name === 'auto') bike.auto = value;
    else if (name === 'unlimited') setUnlimited(state, value);
    else if (name === 'month') { state.year = Number(value) + 0.5; state.yearTo = null; if (state.settings.seasons && state.settings.seasons !== 'turn') state.settings.seasons = 'turn'; }
    else if (name === 'dayMinutes') state.settings.dayMinutes = DAY_MINUTES[Math.max(0, Math.min(DAY_MINUTES.length - 1, value))];
    else if (name === 'monthDays') state.settings.monthDays = MONTH_DAYS[Math.max(0, Math.min(MONTH_DAYS.length - 1, value))];
    else if (name === 'clock') { state.clock = ((Number(value) % 24) + 24) % 24; state.settings.daynight = true; }
    else state.settings[name] = value;
    if (name === 'volume') sound.setVolume(value);
    save();
    show();
  };
  el.addEventListener('input', e => {
    const name = e.target.dataset.opt;
    if (name === 'map') { save(); chooseMap(e.target.value); }
    else if (name === 'view' || name === 'sharp' || name === 'bikeDetail' || name === 'viewRide' || name === 'viewFoot' || name === 'follow' || name === 'bikeCall' || name === 'goalLine' || name === 'radio' || name === 'seasons' || name === 'month') set(name, e.target.value);
    else if (name) set(name, name === 'volume' || name === 'clock' || name === 'dayMinutes' || name === 'monthDays' || SLIDERS.test(name) ? Number(e.target.value) : e.target.checked);
  });

  const api = {
    isOpen: () => open,
    // v: 'pause' (the default, Esc or Options) or 'full' (the settings themselves).
    open(v = 'pause') {
      open = true; el.hidden = false;
      const foot = actions.onFoot?.();          // on foot, the last button takes you back to the bike instead
      for (const b of unstickBtns) b.textContent = foot ? 'Back to the bike' : 'Stuck? Back to a path';
      showView(v);
      if (v === 'full') legsShow();
      focus = foot ? rows.findIndex(r => r.dataset.do === 'unstick') : 0;
      show();
    },
    view: () => view,
    close() { open = false; el.hidden = true; },
    frame(pad, dt = 1 / 60) {
      status.textContent = pad ? `Controller connected: ${pad.pad.id.replace(/\s*\(.*\)/, '')}.`
        : 'No controller seen. Pair it in System Settings › Bluetooth (hold the PS button with Create on a DualSense or Share on a DualShock 4, or the pair button on top of an Xbox pad, until the light flashes), then press any button on it with this window in front.';
      if (!pad || picking) return;
      glide(el.querySelector(':scope > div:not([hidden])'), pad.lookY, dt);      // the right stick scrolls the card; the d-pad or left stick moves the highlight
      press(pad.nav);
    },
  };
  // One press, from the controller or the keyboard: n says which (up, down, left, right, cross, circle, l1, r1).
  function press(n) {
      const row = rows[focus], name = row.dataset.opt;
      if (view === 'passport') {      // L1 R1 or left and right turn the page; Circle or Cross goes back
        if (n.l1 || n.left) act('pageBack'); else if (n.r1 || n.right) act('pageOn'); else if (n.circle || n.cross) act('pause');
        return;
      }
      const box = el.querySelector(':scope > div:not([hidden])');
      if (n.up || n.down) {
        const from = inView(box, rows.map(r => r.closest('label') || r), focus);
        focus = from !== focus ? from : (focus + (n.down ? 1 : -1) + rows.length) % rows.length;
        show();
        (rows[focus].closest('label') || rows[focus]).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      if ((n.l1 || n.r1) && view === 'full') {   // L1 R1: to the first setting under the next heading, or the one before
        const heads = [...fullEl.querySelectorAll('h3')], firsts = heads.map(h => rows.findIndex(r => h.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING)).filter(i => i >= 0);
        const next = n.r1 ? firsts.find(i => i > focus) ?? firsts[0] : firsts.filter(i => i < focus).pop() ?? firsts[firsts.length - 1];
        if (next !== undefined) { focus = next; show(); (heads[firsts.indexOf(next)] ?? rows[focus]).scrollIntoView({ block: 'start', behavior: 'smooth' }); }
        return;
      }
      if (n.circle) { if (view === 'full') return act('pause'); return api.close(); }   // from the settings, back to the pause menu
      if (n.cross && row.dataset.do) return act(row.dataset.do);
      if (n.cross && name === 'map') { save(); const open = OPEN.filter(mayGo); chooseMap(open[(open.indexOf(MAP_ID) + 1) % open.length]); }
      else if ((n.cross || n.left || n.right) && name === 'view') {   // Cross or right steps on, left steps back
        const ids = Object.keys(VIEWS), at = ids.indexOf(state.settings.view ?? 'normal');
        set('view', ids[Math.max(0, Math.min(ids.length - 1, n.left ? at - 1 : n.cross && at === ids.length - 1 ? 0 : at + 1))]);
      }
      else if ((n.cross || n.left || n.right) && (name === 'viewRide' || name === 'viewFoot')) set(name, row.value === 'first' ? 'third' : 'first');
      else if ((n.cross || n.left || n.right) && (name === 'sharp' || name === 'bikeDetail')) {
        const ids = Object.keys(SHARPS), at = ids.indexOf(state.settings[name] ?? 'full');
        set(name, ids[Math.max(0, Math.min(ids.length - 1, n.left ? at - 1 : n.cross && at === ids.length - 1 ? 0 : at + 1))]);
      }
      else if ((n.cross || n.left || n.right) && name === 'follow') {
        const ids = Object.keys(FOLLOWS), at = ids.indexOf(state.settings.follow ?? 'soft');
        set('follow', ids[Math.max(0, Math.min(ids.length - 1, n.left ? at - 1 : n.cross && at === ids.length - 1 ? 0 : at + 1))]);
      }
      else if ((n.cross || n.left || n.right) && name === 'radio') {
        const ids = Object.keys(RADIO), at = ids.indexOf(state.settings.radio ?? 'bike');
        set('radio', ids[(at + (n.left ? -1 : 1) + ids.length) % ids.length]);
      }
      else if ((n.cross || n.left || n.right) && name === 'goalLine') {
        const ids = ['on', 'fade', 'off'], at = ids.indexOf(state.settings.goalLine ?? 'on');
        set('goalLine', ids[(at + (n.left ? -1 : 1) + ids.length) % ids.length]);
      }
      else if ((n.cross || n.left || n.right) && name === 'bikeCall') {
        const ids = Object.keys(CALLS), at = ids.indexOf(state.settings.bikeCall ?? 'skate');
        set('bikeCall', ids[(at + (n.left ? -1 : 1) + ids.length) % ids.length]);
      }
      else if ((n.cross || n.left || n.right) && name === 'seasons') {
        const ids = Object.keys(SEASONS), at = ids.indexOf(state.settings.seasons ?? 'turn');
        set('seasons', ids[(at + (n.left ? -1 : 1) + ids.length) % ids.length]);
      }
      else if ((n.cross || n.left || n.right) && name === 'month') set('month', (Math.floor((((state.year ?? 7.5) % 12) + 12) % 12) + (n.left ? -1 : 1) + 12) % 12);
      else if ((n.left || n.right) && (name === 'dayMinutes' || name === 'monthDays')) set(name, Number(row.value) + (n.right ? 1 : -1));
      else if ((n.left || n.right) && name === 'clock') set('clock', (state.clock ?? 9) + (n.right ? 0.5 : -0.5));
      else if ((n.left || n.right) && (SLIDERS.test(name))) set(name, Math.round(Math.max(Number(row.min), Math.min(Number(row.max), Number(row.value) + (n.right ? 1 : -1) * Number(row.step))) * 100) / 100);
      else if (n.cross && name && name !== 'volume' && name !== 'clock' && name !== 'dayMinutes' && name !== 'monthDays' && !SLIDERS.test(name)) set(name, !row.checked);
      if ((n.left || n.right) && name === 'volume') set('volume', Math.max(0, Math.min(1, state.settings.volume + (n.right ? 0.05 : -0.05))));
  }
  // Saves as a file. The file picker may not open from a controller press (browsers want a click or
  // a key for that), so the note says to use the mouse if nothing happens.
  const note = el.querySelector('.saves'), picker = el.querySelector('input[type=file]');
  const exportFile = () => {
    save();
    const blob = new Blob([JSON.stringify(exportSaves(localStorage, SAVE_TAG), null, 1)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `altbike-save-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    note.textContent = `Saved ${a.download} to your downloads.`;
  };
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    try {
      if (file.size > 5e6) throw new Error('That file is too big to be an AltBike save.');
      const read = readSaveFile(await file.text());
      if (!confirm(`Load this save? It replaces your progress here on:\n\n${read.summary.join('\n')}${read.rigs ? '\n\nand your saved rigs' : ''}.\n\nMaps not in the file keep their progress. Export first if you want to keep what you have.`)) return;
      freeze();
      importSaves(localStorage, read, SAVE_TAG);
      location.reload();
    } catch (e) { note.textContent = e.message; }
  });
  const importFile = () => { note.textContent = 'Pick the save file. (If no window opens, click Import save with the mouse.)'; picker.click(); };

  // Cloud saves (cloud.js): the buttons that fit, and a line saying where things stand.
  function cloudShow() {
    const st = cloud.status(), btn = what => el.querySelector(`[data-do="${what}"]`);
    btn('cloudIn').hidden = st.signedIn || !cloud.usable();
    for (const what of ['cloudSync', 'cloudOut', 'cloudDelete']) btn(what).hidden = !st.signedIn || !cloud.usable();
    const ago = st.at ? Math.round((Date.now() - st.at) / 60e3) : null;
    const privacy = `<a href="${cloud.PRIVACY}" target="_blank" rel="noopener">What is kept, and how to delete it</a>`;
    el.querySelector('.cloudNote').innerHTML = !cloud.usable()
      ? 'Cloud saves are for your real save: this tab has a test save of its own.'
      : (st.signedIn
        ? `Signed in as ${st.email.replace(/[&<>"']/g, '')}. ${ago === null ? 'Not saved to the cloud yet.' : `Saved to the cloud ${ago < 1 ? 'just now' : `${ago} min ago`}.`} It saves every minute while you play, and a newer save from another device is loaded when the game starts. ${privacy}.`
        : `Sign in with Google and your progress is kept online too, so it follows you to another computer or phone. Only your save and your Google sign-in are kept: no password, nothing else. For players 13 and older. ${privacy}.`)
      + ` <a href="${cloud.TERMS}" target="_blank" rel="noopener">Terms</a>.`
      + (st.problem ? ` <b>${st.problem.replace(/[&<>"']/g, '')}</b>` : '');
  }
  const cloudAct = async what => {
    const noteEl = el.querySelector('.cloudNote');
    try {
      if (what === 'cloudIn') { noteEl.textContent = 'Off to Google to sign in…'; return await cloud.signIn(); }
      if (what === 'cloudSync') { save(); noteEl.textContent = 'Saving…'; await cloud.push(true); }
      if (what === 'cloudOut') await cloud.signOut();
      if (what === 'cloudDelete') {
        if (!confirm('Delete your account and your cloud save for good? Your progress in this browser stays.')) return;
        await cloud.deleteAccount();
      }
      showView(view); focus = Math.min(focus, rows.length - 1); show();
      if (what === 'cloudDelete') noteEl.textContent = 'Your account and cloud save are deleted. Your progress in this browser is still here.';
    } catch (e) { noteEl.textContent = `That didn't work: ${e.message}`; }
  };

  // The buttons at the top: back to riding, the map, the parts, and out of a pond or a thicket.
  const act = what => {
    if (what.startsWith('cloud')) return cloudAct(what);
    if (what === 'export') return exportFile();
    if (what === 'newGame') {
      const signed = cloud.status().signedIn && cloud.usable();
      if (!confirm(`Start a new game? It replaces this save; to keep it, go to the Main menu and start one of your other saves instead. Your progress here is downloaded to you as a file first (Import save brings it back).${signed ? ' It is replaced on your Google account too.' : ''} Your settings and saved rigs stay.`)) return;
      save(); freeze(); cloud.newGame();
      return void setTimeout(() => { location.href = location.pathname + location.search; }, 600);
    }
    if (what === 'import') return importFile();
    if (what === 'scenes') { picking = true; save(); return void actions.scenes.pick().then(play => { picking = false; if (play) { api.close(); play(); } else show(); }); }   // play: what starts the one picked, if it is on this island
    if (what === 'passport') { showView('passport'); focus = 1; return show(); }
    if (what === 'pageBack' || what === 'pageOn') { leaf += what === 'pageOn' ? 1 : -1; focus = what === 'pageOn' ? 1 : 0; drawPage(); return show(); }
    if (what === 'pause') { const from = view === 'full' ? 'settings' : 'passport'; showView('pause'); focus = Math.max(0, rows.findIndex(b => b.dataset.do === from)); return show(); }
    if (what === 'settings') { showView('full'); focus = 0; legsShow(); return show(); }
    if (what === 'feel') { feelCard.open(!feelCard.on()); return api.close(); }
    if (what === 'feelReset') { feelCard.reset(); return show(); }
    if (what === 'feelCopy') {                       // (a browser copies on a click or a key, not always on a controller's press: the line is there to read)
      const say = t => { el.querySelector('.feelNow').textContent = t; }, line = feelLine(state.settings);
      return void Promise.resolve(navigator.clipboard?.writeText(line)).then(() => say(navigator.clipboard ? `Copied. ${line}` : line), () => say(`Click the button with the mouse to copy this. ${line}`));
    }
    if (what === 'legsReset') { delete state.settings.strength; save(); legsShow(); return show(); }
    if (what === 'wear') { const faq = el.querySelector('.wearfaq'); faq.hidden = !faq.hidden; if (!faq.hidden) faq.scrollIntoView({ block: 'nearest' }); return; }
    if (what === 'fullscreen') {
      const tip = el.querySelector('.fulltip');
      if (!canFull()) { tip.hidden = false; tip.textContent = 'On an iPhone, Safari can\'t fill the screen for a page. Tap Share, then Add to Home Screen, and open AltBike from there: no browser round it. It keeps a save of its own, so Export save here (Settings) and Import it there.'; return; }
      fullscreen().then(ok => { if (ok) return api.close(); tip.hidden = false; tip.textContent = 'Tap Full screen on the screen itself: the browser only allows it from a tap or a click, not a controller.'; });
      return;
    }
    if (what === 'unstick' && actions.onFoot?.()) what = 'bike';
    api.close(); if (what !== 'close') actions[what]();
  };
  el.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => act(b.dataset.do)));
  // The pause menu and the settings from the keyboard too: ↑ ↓ move, Enter picks, ← → change, PageUp and PageDown jump between headings, Esc goes back.
  addEventListener('keydown', e => {
    if (open && !picking && view === 'passport' && ['ArrowLeft', 'ArrowRight', 'Enter', 'Escape', 'Backspace'].includes(e.code)) {
      e.preventDefault(); e.stopImmediatePropagation();
      return void (e.repeat || act(e.code === 'ArrowLeft' ? 'pageBack' : e.code === 'ArrowRight' ? 'pageOn' : 'pause'));
    }
    if (!open || picking) return;
    if (view === 'full' && e.target.matches?.('select, input[type=range]') && e.code.startsWith('Arrow')) return;   // clicked with the mouse: its own keys
    const n = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'cross', NumpadEnter: 'cross', PageUp: 'l1', PageDown: 'r1' }[e.code] ?? (view === 'full' && e.code === 'Escape' && 'circle');
    if (!n) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat || n !== 'cross' && n !== 'circle') press({ [n]: true });
  }, true);
  return api;
}
