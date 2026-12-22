// What fills the empty stretches (Finn, 2026-12-21, picking "fill the dead stretches" on Four Winds, a few kept quiet on purpose): half a
// minute of riding with nothing to look at or do was common out on the fire roads and Alpine Road. Each gets one thing of its country's:
// humps, tables, berms and skinnies in the tread, two sprints, sights, and stops. The places are found offline (tools/fillspots.mjs, from
// the wishes in tools/fillwishes.mjs; tools/quiet.mjs counts what is still empty) and laid last of all by layFills (main.js, check.mjs),
// so nothing that was there moved. The west got a second helping (Finn, 2026-12-22: "Put more in it"). No rendering: sightMesh.js draws the sights.
// A stop is a sight you can use: `gives` something to eat or drink (snacks.js; one each restock, free), `fix` a pump and tools on
// cables: any breakdown put right and the chain lubed, free.
import { addFills, SIGHTS } from './world.js';
import { SNACKS, COFFEES, addTo } from './snacks.js';
import { restock, LUBE_LASTS } from './economy.js';
import { MAP_ID } from './maps.js';

// jumps: [x, z, heading, length, height, kind, width]; berms: [side, height, x, z, x, z, ...]; the rest as addFills takes them.
export const FILLS = {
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
      // The west, filled again (tools/fillspots.mjs --more)
      [-727.4, -519.7, 0.704, 4.5, 0.42, "roll", 1],
      [-731.6, -524.6, 0.72, 4.5, 0.42, "roll", 1],
      [-738, 166.7, -1.776, 4.5, 0.42, "roll", 1],
      [-744.2, 164.9, -1.89, 4.5, 0.42, "roll", 1],
      [-750.4, 162.8, -1.868, 4.5, 0.42, "roll", 1],
      [-756.6, 161.1, -1.783, 4.5, 0.42, "roll", 1],
      [-943.2, -45.1, 0.67, 4.5, 0.42, "roll", 1],
      [-939.4, -39.8, 0.6, 4.5, 0.42, "roll", 1],
      [-935.8, -34.4, 0.584, 4.5, 0.42, "roll", 1],
      [-792.4, 1006.6, 0.783, 4.5, 0.42, "roll", 1],
      [-797.2, 1002.1, 0.796, 4.5, 0.42, "roll", 1],
      [-801.6, 997.4, 0.727, 4.5, 0.42, "roll", 1],
      [-805.9, 992.4, 0.698, 4.5, 0.42, "roll", 1],
      [-741.9, 479.2, 1.986, 9, 0.6, "roll", 1.3],
      [-750.6, 483.2, 2.011, 9, 0.6, "roll", 1.3],
      [-759.2, 487.2, 2.005, 9, 0.6, "roll", 1.3],
      [-871.8, 1215.4, 4.245, 8, 0.55, "drop", 1],
      [-707.5, 242.6, -1.981, 7, 0.42, "roll", 1.5],
      [-726.7, 234.1, -2.012, 7, 0.42, "roll", 1.5],
      [-519.5, -659.2, 2.094, 7, 0.42, "roll", 1.5],
      [-537.8, -648.9, 2.036, 7, 0.42, "roll", 1.5],
      [-540.6, -655.9, 5.722, 7, 0.42, "roll", 1.5],
    ],
    berms: [
      [-1, 0.9, -673.2, 960.4, -675.1, 961.1, -676.9, 961.9, -678.8, 962.6, -680.7, 963.1, -682.6, 963.7, -684.6, 964.1, -686.6, 964.4, -688.6, 964.5, -690.2, 963.4, -690.4, 961.5, -690, 959.5],
      // The west, filled again (tools/fillspots.mjs --more)
      [-1, 0.9, -766.7, -558.3, -768.4, -559.4, -770.1, -560.5, -771.7, -561.6, -773.4, -562.8, -775, -564, -776.4, -565.3, -777.9, -566.7, -779.1, -568.3, -780.2, -570, -781, -571.7, -781.8, -573.6],
      [-1, 0.9, -873.6, 125.3, -875.2, 126.5, -876.9, 127.6, -878.6, 128.7, -880.3, 129.6, -882.2, 130.4, -884.1, 131, -886, 131.5, -888, 131.8, -890, 132, -892, 132.2, -894, 132.4],
      [1, 0.9, -936.3, 38.1, -938.3, 38.2, -940.3, 38.5, -942.2, 39, -944.2, 39.6, -946, 40.3, -947.9, 41.1, -949.7, 42, -951.4, 43, -953.1, 44.1, -954.7, 45.2, -956.2, 46.6],
      [1, 0.9, -850.4, 962.9, -852.4, 963.1, -854.4, 963.4, -856.4, 963.7, -858.3, 964.2, -860.2, 964.8, -862.1, 965.4, -864, 966.2, -865.7, 967.2, -867.4, 968.2, -869.1, 969.4, -870.7, 970.6],
      [1, 0.9, -822, 826.7, -820, 827.3, -818.1, 827.9, -816.2, 828.5, -814.2, 828.7, -812.3, 828.7, -810.3, 828.6, -808.3, 828.2, -806.3, 827.8, -804.4, 827.3, -802.5, 826.8, -800.5, 826.2],
    ],
    skinnies: [
      { kind: "log", a: [-694.7, -986.8], b: [-686.4, -981.2], H: 0.38, trail: "Coastal Trail" },
      { kind: "ladder", a: [-1001.9, 773.9], b: [-999.5, 787.7], H: 0.6, trail: "Bluff Trail" },
      { kind: "log", a: [-976.2, -744.4], b: [-967.4, -749.2], H: 0.38, trail: "Coastal Trail" },
      // The west, filled again (tools/fillspots.mjs --more)
      { kind: "log", a: [-855.6, 114.5], b: [-864.4, 119.4], H: 0.38, trail: "The Dawdle" },
      { kind: "ladder", a: [-928.9, 927.3], b: [-932.2, 913.7], H: 0.6, trail: "Last Light" },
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
      // The west, filled again (tools/fillspots.mjs --more)
      { k: "mill", n: "The Headlands Mill", x: -973, z: -86.6, a: 1.29, r: 18, hold: 4.4, size: 1.4, say: "It ground barley for the whole coast until 1931. The sails are patched every spring by people who no longer remember why, and would not dream of stopping." },
      { k: "balloon", n: "The Marmalade", x: -382.3, z: 242.1, a: -0.244, r: 14, size: 1.5, say: "A hot air balloon on three ropes. The pilot has gone for sandwiches. The pilot went for sandwiches in August." },
      { k: "bigwheel", n: "The Big Wheel", x: -448.8, z: 62.5, a: 1.657, r: 14, hold: 3, say: "A bicycle wheel ten metres across, thirty-two spokes short of true. It was meant to have a bicycle. The council saw the first invoice." },
      { k: "dome", n: "Fog Ridge Observatory", x: -778.4, z: -328.6, a: -1.142, r: 15, say: "The only observatory ever built on a hill named for its fog. On the forty clear nights a year it is the best place on the island." },
      { k: "sungate", n: "The Sun Gate", x: -888.9, z: 741.3, a: -1.571, r: 13, hold: 3.4, say: "A ring of cut stone stood on end, facing dead west. Ride out to it at the end of the day and see what it was built to hold." },
      { k: "lantern", n: "The First Lantern", x: -711, z: -486.8, a: -1.909, r: 10, say: "A stone lantern where the trees close over. Somebody keeps it swept." },
      { k: "piano", n: "The Wood's Piano", x: -770.4, z: -566.6, a: -0.657, r: 10, hold: 1.5, say: "An upright piano with ferns growing out of the lid. One key is missing. The rest are nearly in tune with each other." },
      { k: "bottletree", n: "The Bottle Tree", x: -676.7, z: 160.9, a: 0.469, r: 10, say: "A dead tree with a bottle on every branch. When the wind is in the west it hums, about a quarter tone flat." },
      { k: "stand", n: "The Honesty Bakery", x: -764.7, z: 155.9, a: -0.025, r: 10, gives: "bun", say: "A counter in the middle of the woods, a cloth over a tray, still warm. There is no house. There is no road. Best not to ask." },
      { k: "whalebone", n: "The Jawbones", x: -906.3, z: 4.3, a: 5, r: 10, say: "Two whale jawbones set up as an arch by sailors who came home, for the ones who were still out. The vertebrae are for sitting on." },
      { k: "hives", n: "The Night Shift", x: -746.9, z: 1106.3, a: 3.054, r: 10, say: "Four hives painted black, for bees that prefer the evening. The honey is very dark and nobody can say why." },
      { k: "plantbike", n: "The Geranium Express", x: -593.3, z: 148, a: -0.34, r: 10, hold: 1.5, say: "A delivery bike painted white from bars to tyres, geraniums fore and aft. It has not moved in years and has never looked better." },
      { k: "koi", n: "The Laundry Line", x: -629.3, z: 217.7, a: 1.039, r: 10, c: 1, say: "Jerseys pegged out along a string in the oaks, every one of them clean and none of them claimed." },
      { k: "tyrefence", n: "Hubcap Corner", x: -964.4, z: 213.6, a: -1.259, r: 10, c: 1, say: "Every hubcap the bend has ever claimed, polished and hung up in order. There is an empty nail at the end." },
      { k: "windpump", n: "The Knob Windpump", x: -787.9, z: 864.7, a: -2.227, r: 10, say: "It pumps water up for cows that moved to the other hill years ago. They come back to visit it." },
      { k: "spyglass", n: "The Mill Glass", x: -938.6, z: 423, a: 0.07, r: 10, say: "A brass telescope on a post, set by somebody on the white mill across the valley." },
      { k: "anchor", n: "The Uphill Anchor", x: -1095, z: 933, a: 1.671, r: 10, hold: 1.8, say: "An anchor, a hundred and forty metres above the sea. Whoever dropped it was being very careful." },
      { k: "bench", n: "Second Breakfast", x: -1022.7, z: 1126.1, a: 4.4, r: 10, say: "A bench out of the wind with a view of the islands and crumbs from at least three kinds of pastry." },
      { k: "phonebox", n: "The Harbour Phone", x: -966.7, z: 288.7, a: -1.391, r: 10, say: "A red phone box. Pick it up and it plays the shipping forecast, and then the shipping forecast asks how you are." },
      { k: "bench", n: "The Halfway Bench", x: -509.5, z: 14.7, a: 1.2, r: 10, hold: 1.6, say: "Carved along the back: you are exactly as far from the top as you were from the bottom. Somebody has added: ish." },
      { k: "signpost", n: "The Optimist's Signpost", x: -463.5, z: -77.7, a: -0.277, r: 10, hold: 1.5, say: "Eleven boards, eleven places, and every distance crossed out and made shorter." },
      { k: "trough", n: "The Mill Trough", x: -489.8, z: 217.8, a: 0.15, r: 10, hold: 1.6, say: "Cold water from the hill into a hollow log. Good for bottles, faces and hot rims." },
      { k: "table", n: "The Long Lunch", x: -444.5, z: -83.1, a: -0.114, r: 10, hold: 2, say: "A picnic table in the sunflowers. A card says reserved, the ink so faded it may have been reserved for you." },
      { k: "hayhut", n: "The Shepherd's Nap", x: -776.5, z: 36.7, a: 2.209, r: 10, say: "A log hut, half full of hay. The shape of a sleeping person is still in it, and a second, smaller shape, probably the dog." },
      { k: "cairn", n: "The Warm Wind Cairn", x: -713.7, z: -657.5, a: -0.742, r: 10, say: "One stone for every hat the Föhn has taken off somebody on this corner." },
      { k: "fixit", n: "The Stairsteps Stand", x: -1015, z: -219.4, a: 2.602, r: 10, hold: 1.5, fix: 1, say: "A pump and tools on cables at the place where, on average, things come loose." },
      { k: "bottletree", n: "The Other Bottle Tree", x: -626.6, z: 639.3, a: 1.193, r: 10, hold: 1.6, say: "Tuned, they say, to go with the one in the big wood. On a windy night you can nearly hear them agree." },
      { k: "shelter", n: "The Last Bus", x: -651, z: -620.7, a: 2.296, r: 10, say: "A bus shelter with a timetable for a route that was cancelled before the road was finished. People still wait. It is a good place to." },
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
  state.trouble = null; state.lubed = LUBE_LASTS;
  if (t?.kind === 'spoke') state.true = Math.max(state.true ?? 1, 0.9);
  if (t) state.fixed = (state.fixed || 0) + 1;
  return t ? 'Fixed at the stand, and the chain lubed. Riding again.' : 'Chain lubed and tyres pumped.';
}
