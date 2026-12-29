// What fills the empty stretches (Finn, 2026-12-21, picking "fill the dead stretches" on Four Winds, a few kept quiet on purpose): half a
// minute of riding with nothing to look at or do was common out on the fire roads and Alpine Road. Each gets one thing of its country's:
// humps, tables, berms and skinnies in the tread, two sprints, sights, and stops. The places are found offline (tools/fillspots.mjs, from
// the wishes in tools/fillwishes.mjs; tools/quiet.mjs counts what is still empty) and laid last of all by layFills (main.js, check.mjs),
// so nothing that was there moved. The west got a second helping (Finn, 2026-12-22: "Put more in it"). No rendering: sightMesh.js draws the sights.
// A stop is a sight you can use: `gives` something to eat or drink (snacks.js; one each restock, free), `fix` a pump and tools on
// cables: any breakdown put right and the chain lubed, free.
import { addFills, calmJumps, SIGHTS } from './world.js';
import { SNACKS, COFFEES, BEERS, addTo, addBeer } from './snacks.js';
import { restock, LUBE_LASTS } from './economy.js';
import { mended } from './breakdowns.js';
import { MAP_ID } from './maps.js';
import { ISLAND_FILLS } from './islandfills.js';

// jumps: [x, z, heading, length, height, kind, width]; berms: [side, height, x, z, x, z, ...]; the rest as addFills takes them.
export const FILLS = {
  ...ISLAND_FILLS,                                        // the story islands' (islandfills.js)
  fourwinds: {
    jumps: [
      [873.9, -666.3, 5.554, 7, 0.42, "roll", 1.5],
      [885.8, -683.5, 5.783, 7, 0.42, "roll", 1.5],
      [903, -692, 4.729, 7, 0.42, "roll", 1.5],
      [-428.8, 615.7, 4.151, 11, 0.8, "table", 1],
      [-747.7, -564.9, 4.296, 4.5, 0.42, "roll", 1],
      [-741.8, -562.3, 4.313, 4.5, 0.42, "roll", 1],
      [-745.4, 106.6, 0.9, 4.5, 0.42, "roll", 1],
      [-740.6, 110.9, 0.795, 4.5, 0.42, "roll", 1],
      [-736.2, 115.7, 0.754, 4.5, 0.42, "roll", 1],
      [-731.5, 120.2, 0.857, 4.5, 0.42, "roll", 1],
      [-947.2, -14.2, 0.493, 4.5, 0.42, "roll", 1],
      [-943.6, -8.8, 0.685, 4.5, 0.42, "roll", 1],
      [-939.2, -4, 0.724, 4.5, 0.42, "roll", 1],
      [-927.4, -65.9, 0.908, 4.5, 0.42, "roll", 1],
      [-922.2, -61.9, 0.808, 4.5, 0.42, "roll", 1],
      [-918.2, -56.9, 0.549, 4.5, 0.42, "roll", 1],
      [-915, -51.2, 0.589, 4.5, 0.42, "roll", 1],
      [-301.6, -731.1, 1.424, 7, 0.42, "roll", 1.5],
      [-281.5, -725.4, 1.124, 7, 0.42, "roll", 1.5],
      [-263.5, -714.7, 0.973, 7, 0.42, "roll", 1.5],
      [699.7, 698.7, 1.919, 4.5, 0.42, "roll", 1],
      [705.6, 696.1, 1.967, 4.5, 0.42, "roll", 1],
      [711.8, 694.1, 1.774, 4.5, 0.42, "roll", 1],
      [718.2, 693.4, 1.689, 4.5, 0.42, "roll", 1],
      [457.8, 899.2, 1.066, 7, 0.42, "roll", 1.5],
      [473.7, 912.6, 0.657, 7, 0.42, "roll", 1.5],
      [734, 790.9, 1.325, 9, 0.6, "roll", 1.3],
      [743.2, 793.4, 1.317, 9, 0.6, "roll", 1.3],
      [622.9, 1101.8, -0.238, 7, 0.42, "roll", 1.5],
      [616.3, 1121.7, -0.473, 7, 0.42, "roll", 1.5],
      [-363.1, 650.6, 4.19, 9, 0.6, "roll", 1.3],
      [-354.9, 655.2, 4.179, 9, 0.6, "roll", 1.3],
      [-346.8, 660.3, 4.129, 9, 0.6, "roll", 1.3],
      [-491.7, 911.9, -0.679, 8, 0.55, "drop", 1],
      [1078, 912.3, -2.418, 4.5, 0.42, "roll", 1],
      [1073.6, 907.5, -2.44, 4.5, 0.42, "roll", 1],
      [1069.8, 902.2, -2.643, 4.5, 0.42, "roll", 1],
      [1067.2, 896.3, -2.656, 4.5, 0.42, "roll", 1],
      [1063.7, 890.8, -2.533, 4.5, 0.42, "roll", 1],
    ],
    berms: [
      [-1, 0.9, -314.7, 691.7, -314.2, 693.6, -313.9, 695.6, -313.8, 697.6, -314.2, 699.5, -314.8, 701.5, -315.5, 703.3, -316.3, 705.1, -317.3, 706.9, -318.4, 708.5, -319.3, 710.3, -320.1, 712.1],
      [1, 0.9, -732.1, -557.7, -730.3, -556.7, -728.5, -555.8, -726.7, -554.9, -724.9, -554.1, -723, -553.4, -721.1, -552.9, -719.2, -552.5, -717.2, -552.4, -715.2, -552.7, -713.3, -553.2, -711.5, -554.1],
      [-1, 0.9, -775.6, 83.4, -773.7, 83.9, -771.8, 84.6, -770, 85.4, -768.3, 86.4, -766.6, 87.5, -765, 88.8, -763.6, 90.2, -762.2, 91.6, -760.8, 93.1, -759.5, 94.6, -758.2, 96.1],
      [1, 0.9, -949.1, 117.6, -949.2, 119.6, -949.1, 121.6, -948.6, 123.5, -947.9, 125.4, -947, 127.1, -945.5, 128.6, -944, 129.8, -942.3, 130.8, -940.4, 131.5, -938.5, 132.1, -936.6, 132.6],
      [-1, 0.9, -810.9, 11.3, -808.9, 11.3, -806.9, 11.3, -804.9, 11.3, -802.9, 11.3, -800.9, 11.3, -798.9, 11.4, -796.9, 11.6, -795, 12.1, -793.3, 13.2, -791.7, 14.4, -790.2, 15.7],
      [-1, 0.9, 571.2, 688.9, 573.2, 688.6, 575.2, 688.2, 577.1, 687.8, 579.1, 687.4, 581.1, 687.1, 583.1, 687, 585.1, 686.9, 587.1, 687.1, 589, 687.6, 590.9, 688.2, 592.7, 689],
      [-1, 0.9, 387.5, 871.4, 387.8, 869.4, 388.5, 867.6, 389.5, 865.9, 390.8, 864.4, 392.4, 863.1, 394.1, 862, 395.8, 861.1, 397.7, 860.5, 399.6, 859.9, 401.6, 859.4, 403.6, 859.3],
      [1, 0.9, 793.7, 836, 795.3, 837.3, 796.9, 838.5, 798.5, 839.6, 800.2, 840.7, 801.9, 841.7, 803.7, 842.6, 805.5, 843.4, 807.4, 844.1, 809.3, 844.6, 811.3, 845, 813.3, 845.2],
      [1, 0.9, 585.8, 1142.4, 583.9, 1142.8, 581.9, 1143.2, 580.1, 1144, 578.3, 1144.9, 576.5, 1145.9, 575, 1147.1, 573.5, 1148.5, 572.3, 1150, 571.2, 1151.7, 570.3, 1153.5, 569.6, 1155.4],
      [1, 0.9, 585.7, 1142.4, 583.7, 1142.8, 581.8, 1143.3, 579.9, 1144, 578.1, 1144.9, 576.4, 1145.9, 574.9, 1147.2, 573.4, 1148.6, 572.2, 1150.1, 571.2, 1151.8, 570.3, 1153.6, 569.5, 1155.5],
      [-1, 0.9, 286.7, 1209, 288.1, 1210.5, 289.1, 1212.2, 290.1, 1213.9, 291, 1215.7, 291.4, 1217.6, 291.8, 1219.6, 292.1, 1221.6, 292.2, 1223.6, 292.3, 1225.6, 292.4, 1227.6, 292.6, 1229.6],
    ],
    skinnies: [

    ],
    sprints: [
      { name: "East Road sprint", trail: "East Road", at: [298.1, 14.9], length: 320 },
      { name: "Coast Road sprint", trail: "Coast Road", at: [-582.7, 161.6], length: 400 },
    ],
    sights: [
      // Hoodoo Halt's yard (Finn, 2026-12-22: "it's so empty"), world.js YARDS: a drink, a tank to ring from the yard, a race to start on.
      { k: "stand", n: "The Thirst Depot", x: 425.6, z: 1356.4, a: 1.95, r: 7, c: 3, gives: "creamsoda", say: "An ice box with a solar panel for a hat. The sign says ONE EACH, and under it: IF YOU ARE STILL THIRSTY YOU ARE SOMEBODY ELSE." },
      { k: "watertower", n: "The Hoodoo Tank", x: 408, z: 1371, a: 2.2, r: 15, hold: 2.8, say: "It filled the engines, until the engines stopped being thirsty. Somebody has painted a target on it, and somebody has been hitting it." },
      { k: "handcar", n: "The Express", x: 442.6, z: 1360.6, a: 0.75, r: 8, hold: 2, say: "A pump trolley on nineteen feet of track. It has never been late." },
      { k: "library", n: "The Hairpin Library", x: -703.2, z: 479.8, a: -0.858, r: 10, hold: 1.5, say: "A little free library on a post at the foot of the climb: two thrillers, a bird guide and a chain-wear gauge. Take one, leave one." },
      { k: "koi", n: "The Climbers' Flags", x: -295.3, z: -1127, a: 3.061, r: 10, hold: 1.5, c: 1, say: "Old race numbers and jerseys strung up a pole by the sunflowers, one for everybody who said they would never ride this road again." },
      { k: "bigchair", n: "Der Grosse Stuhl", x: -438.3, z: -1127.6, a: 0.2, r: 10, hold: 2.6, say: "A chair ten feet tall, looking at the view. Built by a carpenter who was told to make a bench and had a point to make." },
      { k: "fixit", n: "The Pump at Kehre Zwölf", x: -205.8, z: -957.8, a: 0.206, r: 10, fix: 1, say: "A steel post with a pump and every tool on a cable. The tourist board put it in after counting the people walking down." },
      { k: "shelter", n: "The Postbus Stop", x: 582.1, z: -644, a: 1.375, r: 10, hold: 2.6, say: "A shingled shelter with a timetable. The yellow bus comes Tuesdays, or did. Somebody waters the geraniums." },
      { k: "skifence", n: "The Ski Fence", x: -351.9, z: -555, a: 3.054, r: 10, hold: 2.4, say: "A fence made of every pair of skis the Alm ever broke, tips up, in order of who did it." },
      { k: "bell", n: "The Big Bell", x: 505.2, z: -700.6, a: 1.455, r: 10, say: "A cowbell the size of a cow, hung in a frame. You are not supposed to ring it. The rope is worn smooth." },
      { k: "library", n: "The Birch Library", x: -798.6, z: 1183.3, a: 2.606, r: 10, hold: 1.5, say: "A book box in the birches, painted like a little house. It is all cookbooks and one repair manual for a tandem." },
      { k: "koi", n: "The Carp Streamers", x: 717.6, z: -250.6, a: 2.28, r: 10, say: "Three cloth carp on a tall bamboo pole, black, red and blue, swimming upstream into whatever wind there is." },
      { k: "vending", n: "The Last Vending Machine", x: 1132, z: 467.4, a: 0.878, r: 10, gives: "hotcan", say: "A vending machine lit up at the edge of the fields with nothing round it at all. Hot coffee in a can. It has never been out of order." },
      { k: "fixit", n: "The Tea Terrace Stand", x: 1336.6, z: 669.3, a: -1.552, r: 10, hold: 1.5, fix: 1, c: 1, say: "A repair stand in vermilion paint, with a pump, a chain tool and a small roof to keep the rain off your bearings." },
      { k: "boules", n: "The Boules Pitch", x: 474.2, z: -173.8, a: -1.178, r: 10, say: "A strip of gravel under the vines, eight steel balls and a chalkboard of scores going back to spring. Gaston is winning." },
      { k: "stand", n: "The Solar Freezer", x: -5.9, z: 312.2, a: 1.338, r: 10, c: 3, gives: "popsicle", say: "A chest freezer with a solar panel for a hat, a hundred yards from any shade. HELP YOURSELF, it says. PLEASE. THEY MELT." },
      { k: "petro", n: "Newspaper Rock", x: -767.5, z: 855.9, a: 2.524, r: 10, say: "A dark slab pecked with sheep, spirals and a man on what is, if you squint, a bicycle." },
      { k: "stand", n: "The Peach Stand", x: -437.4, z: 42.3, a: -0.529, r: 10, hold: 2, gives: "peach", say: "Crates of peaches under a striped awning and an honesty box with a bell on it. Eat over the handlebars, they run." },
      { k: "stand", n: "The Oyster Shack", x: -911.5, z: -262, a: -1.913, r: 10, hold: 2, c: 1, gives: "oysters", say: "A blue shack on the bluff, oysters on ice, lemons in a bucket, a knife on a chain. Whoever runs it is always out in the boat." },
      { k: "van", n: "The Fog Ridge Van", x: -766.5, z: -324.9, a: -0.475, r: 10, say: "A camper van the colour of a sunset, parked since 1979. There is a cat asleep on the dashboard and a surfboard growing moss." },
      { k: "fixit", n: "The Fire Road Pump", x: -733.4, z: 647.9, a: -1.316, r: 10, fix: 1, say: "A pump, a stand and tools on cables, bolted down by the rangers. Scratched in the paint: THANK YOU, about forty times." },
      { k: "tyrefence", n: "The Tyre Fence", x: -542, z: -908.5, a: -0.269, r: 10, hold: 2.4, say: "Dead tyres hung along a ranch fence, one for every flat anybody had on the fire road. You know at least two of these treads." },
      { k: "bigchair", n: "The Sunset Chair", x: -903.4, z: -629.8, a: 0.2, r: 10, hold: 2.6, c: 1, say: "A beach chair built for a giant, painted red, facing the last of the sun. There is room for four and a cooler." },
      { k: "stand", n: "The Alm Cheese Fridge", x: 586.2, z: -677.1, a: -2.372, r: 10, c: 2, gives: "cheese", say: "A little hut with a fridge in it, a tin for coins and nobody for a mile. Mountain cheese, bread, a knife on a string." },
      { k: "petro", n: "The Hand Slab", x: -78.4, z: 644.7, a: -1.845, r: 10, hold: 2, say: "Forty red handprints on a slab, all sizes. The newest one is wearing a glove with the fingers cut off." },
      { k: "tyrefence", n: "The Hubcap Fence", x: -335.8, z: 530.2, a: 0.128, r: 10, c: 1, say: "Hubcaps and chainrings wired to a fence at the end of the cottonwoods. At noon you can see it from the mesa." },
      { k: "spyglass", n: "The Coin Viewer", x: -936.8, z: 811.3, a: 1.462, r: 10, say: "A coin-operated viewer pointed at the islands. It takes bottle caps, if you hit it." },
      { k: "bell", n: "The Fog Bell", x: -630.8, z: -32.1, a: -1.508, r: 10, hold: 1.5, c: 1, say: "A ship's bell in a frame at the bottom of the ridge. Ring it on the way up on a grey day and somebody at the top rings back." },
      { k: "library", n: "The Tide Table Box", x: -934.3, z: 652.3, a: -0.932, r: 10, hold: 1.5, c: 1, say: "A book box with this year's tide tables, last year's tide tables, and every one of the others back to 1961." },
      { k: "mill", n: "The Headlands Mill", x: -940.2, z: 56.7, a: -1.933, r: 18, size: 1.4, say: "It ground barley for the whole coast until 1931. The sails are patched every spring by people who no longer remember why, and would not dream of stopping." },
      { k: "balloon", n: "The Marmalade", x: -384.3, z: 241.2, a: -0.236, r: 14, size: 1.5, say: "A hot air balloon on three ropes. The pilot has gone for sandwiches. The pilot went for sandwiches in August." },
      { k: "bigwheel", n: "The Big Wheel", x: -578.3, z: 152.5, a: 0.261, r: 14, hold: 3, say: "A bicycle wheel thirty-three feet across, thirty-two spokes short of true. It was meant to have a bicycle. The council saw the first invoice." },
      { k: "dome", n: "Fog Ridge Observatory", x: -755.3, z: -119.6, a: 2.692, r: 15, say: "The only observatory ever built on a hill named for its fog. On the forty clear nights a year it is the best place on the island." },
      { k: "sungate", n: "The Sun Gate", x: -941.9, z: 800.6, a: -1.571, r: 13, say: "A ring of cut stone stood on end, facing dead west. Ride out to it at the end of the day and see what it was built to hold." },
      { k: "lantern", n: "The First Lantern", x: -773.6, z: -578, a: 1.878, r: 10, hold: 1.3, say: "A stone lantern where the trees close over. Somebody keeps it swept." },
      { k: "piano", n: "The Wood's Piano", x: -692.5, z: -555.1, a: 2.755, r: 10, say: "An upright piano with ferns growing out of the lid. One key is missing. The rest are nearly in tune with each other." },
      { k: "bottletree", n: "The Bottle Tree", x: -802.4, z: 74.1, a: -0.287, r: 10, say: "A dead tree with a bottle on every branch. When the wind is in the west it hums, about a quarter tone flat." },
      { k: "stand", n: "The Honesty Bakery", x: -687.6, z: 142.6, a: -3.013, r: 10, gives: "bun", say: "A counter in the middle of the woods, a cloth over a tray, still warm. There is no house. There is no road. Best not to ask." },
      { k: "whalebone", n: "The Jawbones", x: -946.8, z: 66.5, a: 4.8, r: 10, say: "Two whale jawbones set up as an arch by sailors who came home, for the ones who were still out. The vertebrae are for sitting on." },
      { k: "hives", n: "The Night Shift", x: -947, z: -126.9, a: 1.234, r: 10, say: "Four hives painted black, for bees that prefer the evening. The honey is very dark and nobody can say why." },
      { k: "plantbike", n: "The Geranium Express", x: -530.6, z: 220.8, a: -2.586, r: 10, say: "A delivery bike painted white from bars to tyres, geraniums fore and aft. It has not moved in years and has never looked better." },
      { k: "koi", n: "The Laundry Line", x: -613.3, z: 232.2, a: 0.524, r: 10, c: 1, say: "Jerseys pegged out along a string in the oaks, every one of them clean and none of them claimed." },
      { k: "tyrefence", n: "Hubcap Corner", x: -878.5, z: -189.3, a: 1.871, r: 10, c: 1, say: "Every hubcap the bend has ever claimed, polished and hung up in order. There is an empty nail at the end." },
      { k: "windpump", n: "The Knob Windpump", x: -866.8, z: 729.6, a: -0.584, r: 10, say: "It pumps water up for cows that moved to the other hill years ago. They come back to visit it." },
      { k: "spyglass", n: "The Mill Glass", x: -880.3, z: 721.8, a: 0.07, r: 10, hold: 1.5, say: "A brass telescope on a post, set by somebody on the white mill across the valley." },
      { k: "anchor", n: "The Uphill Anchor", x: -955.4, z: 704.8, a: -1.652, r: 10, say: "An anchor, four hundred and sixty feet above the sea. Whoever dropped it was being very careful." },
      { k: "bench", n: "Second Breakfast", x: -968.2, z: 693.3, a: 5.4, r: 10, hold: 1.6, say: "A bench out of the wind with a view of the islands and crumbs from at least three kinds of pastry." },
      { k: "phonebox", n: "The Harbour Phone", x: -958.8, z: 365.8, a: 2.121, r: 10, hold: 1.4, say: "A red phone box. Pick it up and it plays the shipping forecast, and then the shipping forecast asks how you are." },
      { k: "bench", n: "The Halfway Bench", x: -496.5, z: -125.1, a: 1.6, r: 10, hold: 1.6, say: "Carved along the back: you are exactly as far from the top as you were from the bottom. Somebody has added: ish." },
      { k: "signpost", n: "The Optimist's Signpost", x: -697.6, z: 166.3, a: 0.582, r: 10, say: "Eleven boards, eleven places, and every distance crossed out and made shorter." },
      { k: "trough", n: "The Mill Trough", x: -692.3, z: 510.3, a: -1.585, r: 10, hold: 1.6, say: "Cold water from the hill into a hollow log. Good for bottles, faces and hot rims." },
      { k: "table", n: "The Long Lunch", x: -310.7, z: -305.4, a: -2.035, r: 10, say: "A picnic table in the sunflowers. A card says reserved, the ink so faded it may have been reserved for you." },
      { k: "hayhut", n: "The Shepherd's Nap", x: -731.8, z: -110.2, a: 2.892, r: 10, say: "A log hut, half full of hay. The shape of a sleeping person is still in it, and a second, smaller shape, probably the dog." },
      { k: "cairn", n: "The Warm Wind Cairn", x: -581.8, z: 24.5, a: -0.204, r: 10, hold: 1.6, say: "One stone for every hat the Föhn has taken off somebody on this corner." },
      { k: "fixit", n: "The Stairsteps Stand", x: -871.3, z: 45.9, a: 1.487, r: 10, hold: 1.5, fix: 1, say: "A pump and tools on cables at the place where, on average, things come loose." },
      { k: "bottletree", n: "The Other Bottle Tree", x: -720.9, z: 699.7, a: 1.876, r: 10, say: "Tuned, they say, to go with the one in the big wood. On a windy night you can nearly hear them agree." },
      { k: "shelter", n: "The Last Bus", x: -435.3, z: -589, a: -0.631, r: 10, hold: 2.2, say: "A bus shelter with a timetable for a route that was cancelled before the road was finished. People still wait. It is a good place to." },
      { k: "balanced", n: "The Undecided Rock", x: 441.2, z: 899, a: 2.76, r: 16, size: 1.5, say: "Three hundred tons on a stalk of stone. It has leaned both ways in living memory and will not be drawn on which it prefers." },
      { k: "dino", n: "Brenda", x: 639, z: 705.7, a: 2.557, r: 15, hold: 3.8, size: 1.3, say: "A concrete brontosaurus, built to sell petrol on a road that was never finished. The pink was meant to be temporary." },
      { k: "saucer", n: "The Weather Balloon", x: 850.8, z: 862.8, a: -0.941, r: 15, size: 1.25, say: "The official word is weather balloon. Most weather balloons do without a ladder." },
      { k: "redscreen", n: "The Red Rock Drive-In", x: 591.8, z: 1148.8, a: -2.999, r: 15, size: 1.2, say: "One screen, no cars. Tonight and every night: the sunset, in colour, two showings if you climb the mesa after the first." },
      { k: "tinaja", n: "The Lizard's Bath", x: 786.6, z: 683.8, a: 3.135, r: 10, hold: 2, say: "A pothole of old rain. The lizard on the rim was here first and does several press-ups to make the point." },
      { k: "arch", n: "The Letterbox", x: 560.8, z: 925.3, a: 1.214, r: 8, on: 1, w: 3.8, say: "A low arch over the trail, just wide enough for handlebars and good news." },
      { k: "tracks", n: "The Morning Commute", x: 475.7, z: 907.6, a: -0.867, r: 10, say: "Something with three toes walked across here when it was mud, in no hurry, and about a hundred and ninety million years later it still looks sure of the way." },
      { k: "hoodoo", n: "The Committee", x: 807.5, z: 849.8, a: 2.896, r: 10, say: "A ring of stone figures with flat hats, leaning in. Whatever they are deciding, they have not decided it yet." },
      { k: "tinaja", n: "Cloud Storage", x: 610.1, z: 1119.1, a: 1.101, r: 10, say: "A round pool in the bare slab. On a good day it has more sky in it than the sky does." },
      { k: "arch", n: "The Yawn", x: 551.5, z: 1176.4, a: -1.122, r: 8, on: 1, w: 3.8, big: 1.3, say: "It opened a little wider every winter for a million winters, and it is still not finished." },
      { k: "ribs", n: "The Late Gerald", x: 261.2, z: 1188.9, a: 0.736, r: 8, on: 1, w: 4.6, say: "Ribs taller than a house door, standing where he lay down. The trail goes straight through. He would probably have liked the company." },
      { k: "tracks", n: "The Turnaround", x: 292.3, z: 1294.2, a: -2.206, r: 10, say: "Big tracks going out along the slab, and the same big tracks coming back. It forgot something." },
      { k: "signpost", n: "Three Ways to Nowhere", x: -526, z: 524.3, a: 1.612, r: 10, hold: 1.5, say: "Three boards, three names, one of them spelled four different ways by four different people with four different knives." },
      { k: "windpump", n: "The Dry Pump", x: -323.5, z: 706.9, a: 1.072, r: 10, say: "It turns, it creaks, it brings up nothing at all. The man who dug the well moved to the coast and became a fisherman." },
      { k: "piano", n: "The Desert Upright", x: -472.8, z: 807.3, a: -3.024, r: 10, say: "Every string is a semitone sharp with the heat. It suits a slow tune." },
      { k: "cairn", n: "The Wrong Way Cairn", x: 213.2, z: 904.1, a: -0.102, r: 10, say: "It marks a turning that everybody agrees was a mistake. Everybody also agrees the view was good." },
      { k: "bigchair", n: "The Lifeguard's Mistake", x: 490.7, z: 1041.2, a: 6, r: 10, say: "A chair ten feet tall, looking out over a sea that left in the Jurassic. Still on duty." },
      { k: "wagon", n: "The Late Freight", x: 43.3, z: 476.4, a: -0.429, r: 10, say: "A freight wagon with one wheel off, due in Hollis in 1889. The driver walked on to get help and opened a bakery." },
      { k: "stand", n: "Melon Honesty", x: 74, z: 570.1, a: 0.069, r: 10, hold: 2, c: 4, gives: "melon", say: "Cold slices under a wet cloth and a box for coins with a pebble in it, so it always sounds like somebody paid." },
      { k: "phonebox", n: "The Collect Call", x: 94.1, z: 659, a: -0.683, r: 10, say: "It rings now and then. It is always for whoever picks it up." },
      { k: "skull", n: "The Doorman", x: -829.4, z: 838.5, a: 2.687, r: 10, say: "A steer's skull on a post at the edge of town. It has seen everybody go out and is keeping count of who comes back." },
      { k: "van", n: "The Permanent Camper", x: -757.7, z: 863.2, a: 2.425, r: 10, say: "Came for a weekend. The awning has been up so long that something has nested in it, twice." },
      { k: "library", n: "The Dry Read", x: -776.8, z: 835.5, a: -0.373, r: 10, hold: 1.4, say: "A book box. Three westerns, a bird guide and a manual for a boat." },
      { k: "bottletree", n: "The Cottonwood Choir", x: 131.5, z: 487.9, a: -2.178, r: 10, say: "Bottles on a dead cottonwood. They only know one note but they know it very well." },
      { k: "spyglass", n: "The Lizard Glass", x: -270.4, z: 695.5, a: 2.2, r: 10, say: "A brass telescope looking over the slabs. Somebody has worn the brass bright pointing it at something large and pink." },
      { k: "fixit", n: "The Pit Lane", x: 343.5, z: 900.9, a: -1.458, r: 10, hold: 1.5, fix: 1, say: "A stand, a pump and a tyre lever on a cable, at the mouth of the pipe. Convenient, and a little pointed." },
      { k: "bench", n: "Ledge Seats", x: 59.9, z: 1149.8, a: 0.4, r: 10, say: "A plank on two rocks at the lip of everything. Unreserved." },
      { k: "boules", n: "The Alley Court", x: 215.7, z: 1050.6, a: -0.653, r: 10, say: "Boules on red gravel, a chalk score on the rock behind. It is 11 to 12 and has been since spring." },
    ],
  },
};
export const layFills = () => { addFills(FILLS[MAP_ID] ?? {}); calmJumps(); };   // and then the jumps down every trail are given room

const REACH = 5.5;
export const stopAt = (x, z, r = REACH) => SIGHTS.find(s => (s.gives || s.fix) && Math.hypot(s.x - x, s.z - z) < r) ?? null;
export const treat = s => SNACKS[s.gives] ?? COFFEES[s.gives] ?? BEERS[s.gives];
// What a stop has for you now, for the prompt, or null: nothing left till the next restock, or nothing to mend.
export function stopOffer(state, s) {
  if (s.gives) return state.stops?.n === restock(state) && state.stops.had.includes(s.n) ? null : `help yourself: ${treat(s).name[0].toLowerCase()}${treat(s).name.slice(1)}`;
  return state.trouble ? 'mend the bike at the stand' : (state.lubed || 0) < LUBE_LASTS * 0.75 ? 'lube the chain and pump up the tires' : null;
}
// Take it: what happened, in words.
export function useStop(state, s) {
  if (!stopOffer(state, s)) return null;
  if (s.gives) {
    const n = restock(state);
    if (state.stops?.n !== n) state.stops = { n, had: [] };
    state.stops.had.push(s.n);
    if (s.gives in BEERS) addBeer(state, s.gives, 1);
    else addTo(state, s.gives in SNACKS ? 'snack' : 'coffee', s.gives, 1);
    return `${treat(s).name}, in the bag. There'll be more after ${s.k === 'vending' ? 'the van has been' : 'a while'}.`;
  }
  const t = state.trouble;
  if (state.trouble) mended(state);
  state.lubed = LUBE_LASTS;
  if (t?.kind === 'spoke') state.true = Math.max(state.true ?? 1, 0.9);
  if (t) state.fixed = (state.fixed || 0) + 1;
  return t ? 'Fixed at the stand, and the chain lubed. Riding again.' : 'Chain lubed and tyres pumped.';
}
