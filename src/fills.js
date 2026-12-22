// What fills the empty stretches (Finn, 2026-12-21, picking "fill the dead stretches" on Four Winds, a few kept quiet on purpose): half a
// minute of riding with nothing to look at or do was common out on the fire roads and Alpine Road. Each gets one thing of its country's:
// humps, tables, berms and skinnies in the tread, two sprints, sights, and stops. The places are found offline (tools/fillspots.mjs, from
// the wishes in tools/fillwishes.mjs; tools/quiet.mjs counts what is still empty) and laid last of all by layFills (main.js, check.mjs),
// so nothing that was there moved. No rendering: sightMesh.js draws the sights.
// A stop is a sight you can use: `gives` something to eat or drink (snacks.js; one each restock, free), `fix` a pump and tools on
// cables: any breakdown put right and the chain lubed, free.
import { addFills, SIGHTS } from './world.js';
import { SNACKS, COFFEES, addTo } from './snacks.js';
import { restock, LUBE_LASTS } from './economy.js';
import { mended } from './breakdowns.js';
import { MAP_ID } from './maps.js';
import { ISLAND_FILLS } from './islandfills.js';

// jumps: [x, z, heading, length, height, kind, width]; berms: [side, height, x, z, x, z, ...]; the rest as addFills takes them.
export const FILLS = {
  ...ISLAND_FILLS,                                        // the story islands' (islandfills.js)
  fourwinds: {
    jumps: [
      [-454.1, -501.8, -0.706, 4.5, 0.42, "roll", 1],
      [-458.5, -497, -0.763, 4.5, 0.42, "roll", 1],
      [-463.1, -492.4, -0.838, 4.5, 0.42, "roll", 1],
      [930.2, -704.3, 0.889, 7, 0.42, "roll", 1.5],
      [912.3, -715.1, 1.12, 7, 0.42, "roll", 1.5],
      [893.3, -724, 1.133, 7, 0.42, "roll", 1.5],
      [-517.8, 765.7, 2.649, 11, 0.8, "table", 1],
      [-975.6, 138.5, 3.615, 4.5, 0.42, "roll", 1],
      [-972.7, 144.3, 3.592, 4.5, 0.42, "roll", 1],
      [-969.9, 150.2, 3.609, 4.5, 0.42, "roll", 1],
      [-872.3, -104.7, 4.612, 7, 0.42, "roll", 1.5],
      [-851.4, -103.8, 4.654, 7, 0.42, "roll", 1.5],
      [-830.8, -99.8, 4.381, 7, 0.42, "roll", 1.5],
      [-807.6, -543.1, 0.419, 7, 0.42, "roll", 1.5],
      [-817, -561.9, 0.483, 7, 0.42, "roll", 1.5],
      [-826.9, -580.4, 0.526, 7, 0.42, "roll", 1.5],
      [-879.8, -962, 4.831, 8, 0.55, "drop", 1],
      [-946.8, 784.1, 3.936, 7, 0.42, "roll", 1.5],
      [-931, 798, 4.055, 7, 0.42, "roll", 1.5],
      [-913.4, 809.3, 4.24, 7, 0.42, "roll", 1.5],
      [-730.4, 1071.7, 0.061, 7, 0.42, "roll", 1.5],
      [-728.3, 1092.6, 0.14, 7, 0.42, "roll", 1.5],
      [-716.1, 1107.4, 1.127, 7, 0.42, "roll", 1.5],
    ],
    berms: [
      [-1, 0.9, -673.2, 960.4, -675.1, 961.1, -676.9, 961.9, -678.8, 962.6, -680.7, 963.1, -682.6, 963.7, -684.6, 964.1, -686.6, 964.4, -688.6, 964.5, -690.2, 963.4, -690.4, 961.5, -690, 959.5],
    ],
    skinnies: [
      { kind: "log", a: [-694.7, -986.8], b: [-686.4, -981.2], H: 0.38, trail: "Coastal Trail" },
      { kind: "ladder", a: [-1001.9, 773.9], b: [-999.5, 787.7], H: 0.6, trail: "Bluff Trail" },
      { kind: "log", a: [-976.2, -744.4], b: [-967.4, -749.2], H: 0.38, trail: "Coastal Trail" },
    ],
    sprints: [
      { name: "East Road sprint", trail: "East Road", at: [298.4, -13.7], length: 320 },
      { name: "Coast Road sprint", trail: "Coast Road", at: [-531.3, 159.8], length: 400 },
    ],
    sights: [
      { k: "library", n: "The Hairpin Library", x: -392.3, z: -364.1, a: -2.664, r: 10, say: "A little free library on a post at the foot of the climb: two thrillers, a bird guide and a chain-wear gauge. Take one, leave one." },
      { k: "koi", n: "The Climbers' Flags", x: -502.7, z: -162.4, a: -2.096, r: 10, hold: 1.5, c: 1, say: "Old race numbers and jerseys strung up a pole by the sunflowers, one for everybody who said they would never ride this road again." },
      { k: "bigchair", n: "Der Grosse Stuhl", x: -544.3, z: -426.1, a: 1.2, r: 10, hold: 2.6, say: "A chair three metres tall, looking at the view. Built by a carpenter who was told to make a bench and had a point to make." },
      { k: "fixit", n: "The Pump at Kehre Zwölf", x: -438.3, z: -719.9, a: -0.568, r: 10, hold: 1.5, fix: 1, say: "A steel post with a pump and every tool on a cable. The tourist board put it in after counting the people walking down." },
      { k: "shelter", n: "The Postbus Stop", x: -567.5, z: -703.4, a: -1.216, r: 10, say: "A shingled shelter with a timetable. The yellow bus comes Tuesdays, or did. Somebody waters the geraniums." },
      { k: "skifence", n: "The Ski Fence", x: -656.8, z: -703.6, a: 1.429, r: 10, say: "A fence made of every pair of skis the Alm ever broke, tips up, in order of who did it." },
      { k: "bell", n: "The Big Bell", x: 639.9, z: -639.3, a: -0.004, r: 10, hold: 1.5, say: "A cowbell the size of a cow, hung in a frame. You are not supposed to ring it. The rope is worn smooth." },
      { k: "library", n: "The Birch Library", x: 918.9, z: -492.4, a: -1.721, r: 10, hold: 1.5, say: "A book box in the birches, painted like a little house. It is all cookbooks and one repair manual for a tandem." },
      { k: "koi", n: "The Carp Streamers", x: 720.4, z: -253.5, a: 2.282, r: 10, say: "Three cloth carp on a tall bamboo pole, black, red and blue, swimming upstream into whatever wind there is." },
      { k: "vending", n: "The Last Vending Machine", x: 923.8, z: 620.3, a: 2.826, r: 10, hold: 1.5, gives: "hotcan", say: "A vending machine lit up at the edge of the fields with nothing round it at all. Hot coffee in a can. It has never been out of order." },
      { k: "fixit", n: "The Tea Terrace Stand", x: 1335.1, z: 762.7, a: 2.239, r: 10, hold: 1.5, fix: 1, c: 1, say: "A repair stand in vermilion paint, with a pump, a chain tool and a small roof to keep the rain off your bearings." },
      { k: "boules", n: "The Boules Pitch", x: 475.4, z: -176.8, a: -1.132, r: 10, say: "A strip of gravel under the vines, eight steel balls and a chalkboard of scores going back to spring. Gaston is winning." },
      { k: "stand", n: "The Solar Freezer", x: 119.8, z: 776.6, a: 2.535, r: 10, c: 3, gives: "popsicle", say: "A chest freezer with a solar panel for a hat, a hundred yards from any shade. HELP YOURSELF, it says. PLEASE. THEY MELT." },
      { k: "petro", n: "Newspaper Rock", x: -663.9, z: 1056.4, a: 2.976, r: 10, say: "A dark slab pecked with sheep, spirals and a man on what is, if you squint, a bicycle." },
      { k: "stand", n: "The Peach Stand", x: -461.1, z: 105.8, a: 2.56, r: 10, hold: 2, gives: "peach", say: "Crates of peaches under a striped awning and an honesty box with a bell on it. Eat over the handlebars, they run." },
      { k: "stand", n: "The Oyster Shack", x: -1068.9, z: -333.2, a: 0.483, r: 10, c: 1, gives: "oysters", say: "A blue shack on the bluff, oysters on ice, lemons in a bucket, a knife on a chain. Whoever runs it is always out in the boat." },
      { k: "van", n: "The Fog Ridge Van", x: -705.5, z: -46.6, a: -0.414, r: 10, hold: 3, say: "A camper van the colour of a sunset, parked since 1979. There is a cat asleep on the dashboard and a surfboard growing moss." },
      { k: "fixit", n: "The Fire Road Pump", x: -871.2, z: 533.1, a: -2.961, r: 10, hold: 1.5, fix: 1, say: "A pump, a stand and tools on cables, bolted down by the rangers. Scratched in the paint: THANK YOU, about forty times." },
      { k: "tyrefence", n: "The Tyre Fence", x: -725.7, z: 786.9, a: 0.389, r: 10, say: "Dead tyres hung along a ranch fence, one for every flat anybody had on the fire road. You know at least two of these treads." },
      { k: "bigchair", n: "The Sunset Chair", x: -688, z: 914.1, a: 0.6, r: 10, c: 1, say: "A beach chair built for a giant, painted red, facing the last of the sun. There is room for four and a cooler." },
      { k: "stand", n: "The Alm Cheese Fridge", x: 718.9, z: -781.2, a: -1.612, r: 10, c: 2, gives: "cheese", say: "A little hut with a fridge in it, a tin for coins and nobody for a mile. Mountain cheese, bread, a knife on a string." },
      { k: "petro", n: "The Hand Slab", x: -135, z: 694.4, a: -3.098, r: 10, say: "Forty red handprints on a slab, all sizes. The newest one is wearing a glove with the fingers cut off." },
      { k: "tyrefence", n: "The Hubcap Fence", x: -325.7, z: 656, a: -2.417, r: 10, c: 1, say: "Hubcaps and chainrings wired to a fence at the end of the cottonwoods. At noon you can see it from the mesa." },
      { k: "spyglass", n: "The Coin Viewer", x: -1107.1, z: 696, a: 1.171, r: 10, hold: 1.5, say: "A coin-operated viewer pointed at the islands. It takes bottle caps, if you hit it." },
      { k: "bell", n: "The Fog Bell", x: -719.8, z: 91.2, a: 2.527, r: 10, c: 1, say: "A ship's bell in a frame at the bottom of the ridge. Ring it on the way up on a grey day and somebody at the top rings back." },
      { k: "library", n: "The Tide Table Box", x: -823.4, z: 290.6, a: 1.238, r: 10, c: 1, say: "A book box with this year's tide tables, last year's tide tables, and every one of the others back to 1961." },
    ],
  },
};
export const layFills = () => addFills(FILLS[MAP_ID] ?? {});

const REACH = 5.5;
export const stopAt = (x, z, r = REACH) => SIGHTS.find(s => (s.gives || s.fix) && Math.hypot(s.x - x, s.z - z) < r) ?? null;
export const treat = s => SNACKS[s.gives] ?? COFFEES[s.gives];
// What a stop has for you now, for the prompt, or null: nothing left till the next restock, or nothing to mend.
export function stopOffer(state, s) {
  if (s.gives) return state.stops?.n === restock(state) && state.stops.had.includes(s.n) ? null : `help yourself: ${treat(s).name[0].toLowerCase()}${treat(s).name.slice(1)}`;
  return state.trouble ? 'mend the bike at the stand' : (state.lubed || 0) < LUBE_LASTS * 0.75 ? 'lube the chain and pump up the tyres' : null;
}
// Take it: what happened, in words.
export function useStop(state, s) {
  if (!stopOffer(state, s)) return null;
  if (s.gives) {
    const n = restock(state);
    if (state.stops?.n !== n) state.stops = { n, had: [] };
    state.stops.had.push(s.n);
    addTo(state, s.gives in SNACKS ? 'snack' : 'coffee', s.gives, 1);
    return `${treat(s).name}, in the bag. There'll be more after ${s.k === 'vending' ? 'the van has been' : 'a while'}.`;
  }
  const t = state.trouble;
  if (state.trouble) mended(state);
  state.lubed = LUBE_LASTS;
  if (t?.kind === 'spoke') state.true = Math.max(state.true ?? 1, 0.9);
  if (t) state.fixed = (state.fixed || 0) + 1;
  return t ? 'Fixed at the stand, and the chain lubed. Riding again.' : 'Chain lubed and tyres pumped.';
}
