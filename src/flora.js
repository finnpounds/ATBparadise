// What grows where (Finn, 2026-12-24: "all sorts of different types of native plants to the spots ... lots of different types of kind of
// like low poly trees and bushes ... Like an awesome variety of them"). The botany as data, no rendering: every tree, shrub, fern, flower
// and toadstool there is, and which country each lives in. plants.js and treeshapes.js draw them, forage.js says what can be picked,
// herbarium.js keeps the list of those you have met.
//
// Nothing that was already placed moves: a tree in world.TREES or a plant in world.PLANTS stands where it always did, and `treeOf` and
// `plantOf` only say what it is, from its place (no dice), so it is the same one every time. Kinds grow in stands, by patchy noise.
// `layUndergrowth()` adds more low growth beside what is there (main.js and check.mjs, the first of the late layers, so that everything
// laid after it clears it as it clears the rest).
import * as world from './world.js';
import { MAP_ID } from './maps.js';
import { biomeAt, biomeOf, HOME } from './biomes.js';

const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = x - xi, v = z - zi, fu = u * u * (3 - 2 * u), fv = v * v * (3 - 2 * v);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * fu + (c - a) * fv + (a - b - c + d) * fu * fv;
}
// One of a list, the same one over a patch some `wide` metres across, with a few strays in it.
export const inStands = (list, x, z, wide, seed) => list[Math.floor((noise(x / wide + seed * 7.3, z / wide - seed * 3.1) * 2.6 + 0.3 * hash(x + seed, z)) % 1 * list.length)];

// ---- Trees ----
// form: the shape near by (treeshapes.js); bark: the trunk's colour, near and far; summer, autumn: leaves; needles: a conifer's; ever: keeps
// its leaves; larch: a conifer that turns gold and drops them; bloom: [colour, from, to] in months from March; note: what to look for.
const T = (name, latin, form, note, more = {}) => ({ name, latin, form, note, ...more });
export const TREES = {
  // New England and the Midwest
  whitepine: T('Eastern white pine', 'Pinus strobus', 'plates', 'Flat plates of soft blue-green needles, five to a bunch. The tallest thing in the woods.', { needles: [0x47785a, 0x528264, 0x3f6f54] }),
  hemlock: T('Eastern hemlock', 'Tsuga canadensis', 'hemlock', 'Lacy, drooping boughs right to the ground, and hardly any light under them.', { needles: [0x2c5a3c, 0x255036] }),
  redspruce: T('Red spruce', 'Picea rubens', 'spruce0', 'A dark, stiff spire, up where it is cold.', { needles: [0x2f6040, 0x2a5638] }),
  balsam: T('Balsam fir', 'Abies balsamea', 'spruce1', 'A neat dark spire that smells like December.', { needles: [0x2c6248, 0x35694c] }),
  pitchpine: T('Pitch pine', 'Pinus rigida', 'clouds', 'Crooked, tufted, happy in sand and fire. Needles sprout right out of the trunk.', { needles: [0x5a7a42, 0x647f48], bark: 0x6a4a38, parasol: true }),
  tamarack: T('Tamarack', 'Larix laricina', 'larch', 'A conifer that goes gold in October and then drops the lot.', { needles: [0x6f9a55, 0x7aa35c], larch: true }),
  redcedar: T('Eastern red cedar', 'Juniperus virginiana', 'flame', 'A narrow dark flame in an old field. The blue berries are what gin smells of.', { needles: [0x4a6844, 0x54704a], bark: 0x7a5240 }),
  sugarmaple: T('Sugar maple', 'Acer saccharum', 'round0', 'A dense egg of a crown. In October it goes orange from the top down.', { summer: [0x4b7d34, 0x55883a], autumn: [0xe8742c, 0xf0a035, 0xdd5a28, 0xefb53c], bark: 0x6e6256 }),
  redmaple: T('Red maple', 'Acer rubrum', 'round1', 'The first to turn, and the reddest, usually with wet feet.', { summer: [0x5a8a42, 0x64944a], autumn: [0xc8322a, 0xd9432b, 0xb82a30], bark: 0x7d756b }),
  redoak: T('Red oak', 'Quercus rubra', 'oak', 'Heavy limbs, pointed lobes, russet leaves that hang on till the snow.', { summer: [0x46702f, 0x4f7835], autumn: [0x9a4a28, 0xa85a2c, 0x8a4028], bark: 0x5c5048 }),
  whiteoak: T('White oak', 'Quercus alba', 'oak', 'Pale flaky bark and rounded lobes. Wide as it is tall, and older than the road.', { summer: [0x567f3c, 0x608843], autumn: [0x9c5a48, 0xa8744a, 0x8a4a42], bark: 0x8f867a }),
  beech: T('American beech', 'Fagus grandifolia', 'beech', 'Smooth grey bark like an elephant\'s leg. The young ones keep papery tan leaves all winter.', { summer: [0x5d8f3e, 0x689946], autumn: [0xc98f3c, 0xd6a24a, 0xb87a38], bark: 0xa09c94 }),
  paperbirch: T('Paper birch', 'Betula papyrifera', 'birch', 'White bark that peels in curls, and butter-yellow leaves.', { summer: [0x6d9c48, 0x78a650], autumn: [0xf0cc48, 0xe8c23a], bark: 'white' }),
  yellowbirch: T('Yellow birch', 'Betula alleghaniensis', 'round2', 'Bronze bark in shaggy curls. A snapped twig smells of wintergreen.', { summer: [0x5f9040, 0x6a9a48], autumn: [0xe6bc3c, 0xdcae38], bark: 0xa88a5a }),
  hickory: T('Shagbark hickory', 'Carya ovata', 'upright', 'Bark coming off in long plates. Clear gold in October.', { summer: [0x5f8c3a, 0x69963f], autumn: [0xe0ac2e, 0xd09a2a], bark: 0x7c746a }),
  basswood: T('Basswood', 'Tilia americana', 'round0', 'Heart-shaped leaves. Stand under one in June and listen to the bees.', { summer: [0x5c9040, 0x669a48], autumn: [0xd8bc48, 0xc9ae42], bark: 0x6b6054 }),
  elm: T('American elm', 'Ulmus americana', 'vase', 'A fountain: every limb goes up and then out.', { summer: [0x568a3a, 0x5f9340], autumn: [0xe0b83c, 0xd2a834], bark: 0x6a6056 }),
  blackwillow: T('Black willow', 'Salix nigra', 'willow', 'Leaning over the water with its hair in it.', { summer: [0x86a84e, 0x90b258], autumn: [0xd8c64e, 0xccba48], bark: 0x5c4e42 }),
  buroak: T('Bur oak', 'Quercus macrocarpa', 'oak', 'The prairie\'s oak: corky, wide, and unbothered by fire.', { summer: [0x557a35, 0x5f843c], autumn: [0xb08a3c, 0xa07a38], bark: 0x5a5048 }),
  walnut: T('Black walnut', 'Juglans nigra', 'upright', 'The first bare tree in autumn, with green tennis balls under it.', { summer: [0x6a9840, 0x74a248], autumn: [0xdcc044, 0xd0b43c], bark: 0x4c4038 }),
  shadtree: T('Wild black cherry', 'Prunus serotina', 'vase', 'Bark like burnt cornflakes, white tassels in May, and the birds get the cherries.', { summer: [0x4f7f38, 0x588a3e], autumn: [0xd88a3a, 0xc8602e], bark: 0x4a3c36 }),
  // The mountains
  bluespruce: T('Blue spruce', 'Picea pungens', 'spruce0', 'Frosted blue and very sharp. Shake hands once.', { needles: [0x5a8a88, 0x64948e, 0x4f7f7e] }),
  ponderosa: T('Ponderosa pine', 'Pinus ponderosa', 'ponderosa', 'Orange bark in jigsaw plates. Put your nose in a crack: vanilla.', { needles: [0x4c7446, 0x567e4c], bark: 0xb06a3c }),
  douglasfir: T('Douglas fir', 'Pseudotsuga menziesii', 'spruce1', 'Every cone has little mouse tails sticking out of it.', { needles: [0x2f5f42, 0x386849], bark: 0x5e4636 }),
  aspen: T('Quaking aspen', 'Populus tremuloides', 'birch', 'One root, a whole hillside of trunks, and leaves that never keep still.', { summer: [0x86ad50, 0x92b85a], autumn: [0xf5d040, 0xf0c434, 0xf8da58], bark: 'white' }),
  gambeloak: T('Gambel oak', 'Quercus gambelii', 'round2', 'Scrubby, in thickets, and full of jays.', { summer: [0x5e8040, 0x688a48], autumn: [0xb8602e, 0xc87a36], bark: 0x6b6056 }),
  norwayspruce: T('Norway spruce', 'Picea abies', 'spruce1', 'Branches that sweep down and let the snow slide off. Long hanging cones.', { needles: [0x26543a, 0x2c5c40], bark: 0x6a4a3a }),
  larch: T('European larch', 'Larix decidua', 'larch', 'Soft as a feather in June, and a whole mountain of gold in October.', { needles: [0x6fa052, 0x7aaa5a], larch: true, bark: 0x7a5a48 }),
  arolla: T('Arolla pine', 'Pinus cembra', 'plates', 'The highest tree on the hill. A nutcracker planted it and forgot.', { needles: [0x3f6a4a, 0x476f50], bark: 0x7a6a5c }),
  sycamoremaple: T('Sycamore maple', 'Acer pseudoplatanus', 'round0', 'The big shade tree by every alpine barn.', { summer: [0x4c7c3a, 0x558642], autumn: [0xe0b23e, 0xd09a36], bark: 0x8a7f74 }),
  rowan: T('Rowan', 'Sorbus aucuparia', 'round1', 'Bunches of orange-red berries. Planted by the door to keep witches off.', { summer: [0x5d8a40, 0x68944a], autumn: [0xd0552c, 0xe07a34, 0xc23c2a], bark: 0x8c857a }),
  europeanbeech: T('European beech', 'Fagus sylvatica', 'beech', 'Smooth and grey, a green so bright in May that it hums.', { summer: [0x5b9040, 0x669a48], autumn: [0xc87838, 0xd68c3e, 0xb4622e], bark: 0x9a968e }),
  // Momiji and the tea hills
  sugi: T('Sugi', 'Cryptomeria japonica', 'redwood', 'Dead straight, red-barked, and planted by monks.', { needles: [0x23523c, 0x2a5a42], bark: 0x7c4632 }),
  akamatsu: T('Japanese red pine', 'Pinus densiflora', 'clouds', 'A crooked red trunk with clouds sitting on it. Matsutake grow underneath.', { needles: [0x3f6d42, 0x48774a], bark: 0xa85a3c, parasol: true }),
  momiji: T('Japanese maple', 'Acer palmatum', 'layered', 'Leaves like small hands, in layers, going crimson.', { summer: [0x6a9a3e, 0x76a648], autumn: [0xd0282a, 0xe0402c, 0xb81f30, 0xea6430], bark: 0x7a6e60 }),
  ginkgo: T('Ginkgo', 'Ginkgo biloba', 'upright', 'Older than flowers. Little fans, all gold, all dropped in one night.', { summer: [0x86ae4c, 0x92b856], autumn: [0xf8d232, 0xf4c828, 0xfadc50], bark: 0x7c7266 }),
  keyaki: T('Keyaki', 'Zelkova serrata', 'vase', 'An upturned broom, rust-orange in November.', { summer: [0x5b8c3e, 0x669648], autumn: [0xc86a30, 0xd88438, 0xb04a2c], bark: 0x8a8076 }),
  bamboo: T('Moso bamboo', 'Phyllostachys edulis', 'bamboo', 'Not a tree but a grass, and it creaks. It can grow three feet in a day.', { summer: [0x86b04a, 0x92ba54, 0x7aa444], ever: true, bark: 0x7fa04a }),
  konara: T('Konara oak', 'Quercus serrata', 'round2', 'The village woodlot tree, cut and grown back for charcoal and for shiitake.', { summer: [0x5a8638, 0x649040], autumn: [0xc8803a, 0xb86a34], bark: 0x7a7066 }),
  sakura: T('Yoshino cherry', 'Prunus × yedoensis', 'vase', 'One week a year. Drop everything.', { summer: [0x558038, 0x5f8a40], autumn: [0xd8602e, 0xc84a30], bark: 0x5a4640 }),
  // The fog coast and the golden hills
  redwood: T('Coast redwood', 'Sequoia sempervirens', 'redwood', 'Look up. Keep looking up. It drinks the fog.', { needles: [0x2b5a3a, 0x336342], bark: 0x8a4a30 }),
  sitka: T('Sitka spruce', 'Picea sitchensis', 'spruce0', 'First row at the ocean, taking all the salt.', { needles: [0x3a6a5a, 0x447464], bark: 0x6e5a4c }),
  tanoak: T('Tanoak', 'Notholithocarpus densiflorus', 'round2', 'Leathery leaves with ribs like a washboard. Chanterelles like its company.', { summer: [0x46703c, 0x507a44], ever: true, bark: 0x6c6258 }),
  madrone: T('Pacific madrone', 'Arbutus menziesii', 'madrone', 'Peels itself down to smooth orange skin, cool to the hand on a hot day.', { summer: [0x5c8a48, 0x669450], ever: true, bark: 0xb8552e }),
  bigleaf: T('Bigleaf maple', 'Acer macrophyllum', 'round0', 'Leaves the size of a chainring, a big one, and moss up every limb.', { summer: [0x5f9444, 0x6a9e4c], autumn: [0xe2b43a, 0xd6a432], bark: 0x5f6644 }),
  redalder: T('Red alder', 'Alnus rubra', 'birch', 'White-blotched bark along every creek. It drops its leaves still green.', { summer: [0x5a8840, 0x649248], autumn: [0x8a9a48, 0x7c8c42], bark: 'white' }),
  coastoak: T('Coast live oak', 'Quercus agrifolia', 'oak', 'Dark, low, wide, evergreen: the shade on a gold hill.', { summer: [0x43602f, 0x4c6a36], ever: true, bark: 0x5c524a }),
  blueoak: T('Blue oak', 'Quercus douglasii', 'oak', 'A dusty blue crown, alone in the grass.', { summer: [0x6f8a62, 0x78946a], autumn: [0xb08a48, 0xa07a42], bark: 0x9a9084 }),
  graypine: T('Gray pine', 'Pinus sabiniana', 'clouds', 'So thin you can see through it, with cones as heavy as a crankset.', { needles: [0x7d9476, 0x869c7e], bark: 0x5a5048, parasol: true }),
  montereycypress: T('Monterey cypress', 'Hesperocyparis macrocarpa', 'windswept', 'Combed flat by the wind, and still leaning into it.', { needles: [0x35593a, 0x3e6342], bark: 0x8a8078, parasol: true }),
  buckeye: T('California buckeye', 'Aesculus californica', 'round1', 'Candles of white flower in May, bare by August, one shiny nut to a branch.', { summer: [0x6a9a48, 0x76a450], autumn: [0xb07a3a, 0xa06c36], bark: 0x9c968c, bloom: [0xf4ead8, 2, 3.4] }),
  // The desert
  pinyon: T('Two-needle pinyon', 'Pinus edulis', 'juniper', 'Round, slow, and full of pine nuts if you beat the jays.', { needles: [0x55704a, 0x5e7a52], bark: 0x6a5444 }),
  utahjuniper: T('Utah juniper', 'Juniperus osteosperma', 'juniper', 'Twisted like a wrung towel, stringy bark, dusty blue berries.', { needles: [0x71804f, 0x7a8a58], bark: 0x8a7262 }),
  joshua: T('Joshua tree', 'Yucca brevifolia', 'joshua', 'Not a tree, strictly. Shaggy arms, spiky fists, one moth to thank for all of them.', { needles: [0x7f9258, 0x889a60], bark: 0x7a6852, parasol: true }),
  cottonwood: T('Fremont cottonwood', 'Populus fremontii', 'vase', 'Green in a desert means water, and this is what the green is.', { summer: [0x7aa544, 0x86b04e], autumn: [0xf2c838, 0xf6d448, 0xe8b830], bark: 0x9a8a78 }),
  mesquite: T('Honey mesquite', 'Neltuma glandulosa', 'umbel', 'Feathery shade, sweet pods, thorns that go through a tyre. Ask anyone.', { summer: [0x7c9450, 0x88a05a], ever: true, bark: 0x5a4a3e }),
  paloverde: T('Palo verde', 'Parkinsonia microphylla', 'umbel', 'Green bark, because it can\'t wait for leaves. A yellow cloud in April.', { summer: [0x9aae52, 0xa6b85c], ever: true, bark: 0x8a9a4a, bloom: [0xf2d238, 0.8, 2.2] }),
  // Monte Cassetta
  stonepine: T('Italian stone pine', 'Pinus pinea', 'umbrella', 'The umbrella over every Roman road. Pine nuts come from the cones.', { needles: [0x416a38, 0x4a7440], bark: 0x9a6a4c, parasol: true }),
  italiancypress: T('Italian cypress', 'Cupressus sempervirens', 'flame', 'A dark exclamation mark at the end of a white road.', { needles: [0x2a4a30, 0x305234], bark: 0x7a6a5c }),
  holmoak: T('Holm oak', 'Quercus ilex', 'round2', 'Leccio. Evergreen, almost black from far off, silver under each leaf.', { summer: [0x40592f, 0x496436], ever: true, bark: 0x544a42 }),
  corkoak: T('Cork oak', 'Quercus suber', 'oak', 'Stripped to a raw red waist every nine years, for the wine.', { summer: [0x5a7040, 0x647a48], ever: true, bark: 0xa0583c }),
  downyoak: T('Downy oak', 'Quercus pubescens', 'round1', 'Roverella. Somebody\'s dog knows which ones have truffles.', { summer: [0x5c7c3c, 0x668644], autumn: [0xb07c42, 0xa06c3a], bark: 0x6a6056 }),
  olive: T('Olive', 'Olea europaea', 'olive', 'Silver when the wind turns it over. That trunk could be a thousand years old.', { summer: [0x8a9a78, 0x94a482, 0x7f9070], ever: true, bark: 0x8a8072 }),
  poplar: T('Lombardy poplar', 'Populus nigra', 'upright', 'A row of paintbrushes along the river.', { summer: [0x6c9a44, 0x78a64c], autumn: [0xe8c43c, 0xdab634], bark: 0x7c7266 }),
  chestnut: T('Sweet chestnut', 'Castanea sativa', 'oak', 'The bread tree. Spiny burrs, brown shiny nuts, a bark that spirals.', { summer: [0x608c3a, 0x6a9642], autumn: [0xd0a03a, 0xc08a34], bark: 0x6c5f54 }),
  // Loch Ring
  scotspine: T('Scots pine', 'Pinus sylvestris', 'clouds', 'Orange upstairs, grey downstairs, and flat on top: what is left of the old forest.', { needles: [0x3f6a50, 0x487458], bark: 0xb0643c, parasol: true }),
  silverbirch: T('Silver birch', 'Betula pendula', 'birch', 'White bark with black diamonds, and twigs that hang like rain.', { summer: [0x6f9c48, 0x7aa650], autumn: [0xe8c038, 0xdcae30], bark: 'white' }),
  hawthorn: T('Hawthorn', 'Crataegus monogyna', 'olive', 'Bent by the wind and never cut down, on account of the fairies.', { summer: [0x547c3a, 0x5e8642], autumn: [0xb0502e, 0xa03e2c], bark: 0x6c645a, bloom: [0xf5f0e8, 1.8, 3] }),
  sessileoak: T('Sessile oak', 'Quercus petraea', 'oak', 'Bearded with lichen, ankle deep in moss.', { summer: [0x57803c, 0x618a44], autumn: [0xb07a36, 0xa06a32], bark: 0x74745e }),
  // The islands in the warm
  ohia: T('ʻŌhiʻa lehua', 'Metrosideros polymorpha', 'ohia', 'First tree on new lava. Red pompoms: pick one and, they say, it rains.', { summer: [0x5a7f4a, 0x648a52], ever: true, bark: 0x8a7a6a, bloom: [0xd6382e, 0, 12, 0.4] }),
  koa: T('Koa', 'Acacia koa', 'umbel', 'Sickle leaves on silver limbs. The good canoes and the good ukuleles.', { summer: [0x6e9450, 0x789e58], ever: true, bark: 0x9a8c7c }),
  kukui: T('Kukui', 'Aleurites moluccanus', 'round0', 'The pale one in the gully. Its nuts burn like candles.', { summer: [0x9ab87a, 0xa6c286], ever: true, bark: 0x8a7e70 }),
  mango: T('Mango', 'Mangifera indica', 'round2', 'A dark round dome with the deepest shade on the island.', { summer: [0x2f6a30, 0x387438], ever: true, bark: 0x5a4a3e }),
  breadfruit: T('Breadfruit', 'Artocarpus altilis', 'round1', 'ʻUlu. Leaves like big green hands, and a loaf in each.', { summer: [0x3f8238, 0x488c40], ever: true, bark: 0x8a7a68 }),
  banyan: T('Banyan', 'Ficus benghalensis', 'banyan', 'It lets down roots and turns them into more trunks. One of these is a whole town square.', { summer: [0x35702f, 0x3e7a38], ever: true, bark: 0x9a8c7a }),
  monkeypod: T('Monkeypod', 'Samanea saman', 'umbel', 'A parasol a hundred feet across. It folds its leaves when rain is coming.', { summer: [0x5a8f3c, 0x659a45], ever: true, bark: 0x6e5e50 }),
  poinciana: T('Royal poinciana', 'Delonix regia', 'umbel', 'The flame tree: all summer it is simply on fire.', { summer: [0x6a9e44, 0x74a84c], ever: true, bark: 0x9a8a78, bloom: [0xf0451e, 2.5, 6.5, 0.8] }),
  cookpine: T('Cook pine', 'Araucaria columnaris', 'cookpine', 'A bottle brush, and every one in the world leans toward the equator.', { needles: [0x2f6440, 0x386e48], bark: 0x7c6a5a }),
  ironwood: T('Ironwood', 'Casuarina equisetifolia', 'larch', 'Not a pine, though it sighs like one. Along every windy beach.', { needles: [0x6a8260, 0x748c68], bark: 0x7a6656 }),
  kiawe: T('Kiawe', 'Neltuma pallida', 'umbel', 'Thorns on the dry side. Carry a patch kit.', { summer: [0x80904e, 0x8a9a58], ever: true, bark: 0x6a5a4a }),
  seagrape: T('Sea grape', 'Coccoloba uvifera', 'madrone', 'Round leather leaves you could write a postcard on.', { summer: [0x6a9a50, 0x769f50, 0xb0603c], ever: true, bark: 0xa09482 }),
  coconut: T('Coconut palm', 'Cocos nucifera', null, 'Don\'t park under it.'),
  saguaro: T('Saguaro', 'Carnegiea gigantea', null, 'It takes seventy-five years to grow the first arm.'),
  // Where the Alps meet the Sierra, a peat bog, and the oldest wood there is
  jeffreypine: T('Jeffrey pine', 'Pinus jeffreyi', 'ponderosa', 'Orange plates of bark that smell of butterscotch, a long bare trunk, and a cone too big for one hand.', { needles: [0x4f7a55, 0x5a855d], bark: 0xb8683a }),
  redfir: T('Red fir', 'Abies magnifica', 'spruce1', 'Blue-green tiers and a cinnamon trunk, with wolf lichen as high as the snow gets.', { needles: [0x3f6a62, 0x487469], bark: 0x7a4232 }),
  whitebark: T('Whitebark pine', 'Pinus albicaulis', 'windswept', 'Every one of these has been leaning into the same wind for four hundred years.', { needles: [0x5c7a4c, 0x678556], bark: 0xb8ab9a, parasol: true }),
  foxtailpine: T('Foxtail pine', 'Pinus balfouriana', 'clouds', 'Half of it died in the Middle Ages. The other half is doing very well.', { needles: [0x41704c, 0x4a7a54], bark: 0xb4703e, parasol: true }),
  blackspruce: T('Black spruce', 'Picea mariana', 'spruce0', 'Thin as a pipe cleaner with a tuft at the top, and older than your grandfather.', { needles: [0x33564a, 0x3b6052], bark: 0x5a4c44 }),
  camphor: T('Camphor tree', 'Cinnamomum camphora', 'banyan', 'Kusunoki. A tree the size of a hill, with somebody asleep inside it, probably.', { summer: [0x4f8a3a, 0x5a9642, 0x6aa24a], ever: true, bark: 0x6e6250 }),
  tuscancypress: T('Tall cypress', 'Cupressus sempervirens', null, 'In a row up to the farmhouse, one for each year somebody was proud.'),
};

// ---- What grows low ----
// shape: [builder in plants.js, its numbers]. c, a: leaves in summer and autumn; ever: keeps them; w: stems; fl, ft: flowers and their
// months; fr, fm: fruit and its months; die: withers to the ground in winter; note: what to look for.
const P = (name, latin, shape, note, more) => ({ name, latin, shape, note, ...more });
const ALL = [0, 12];
export const LOW = {
  // --- ferns
  hayfern: P('Hay-scented fern', 'Dennstaedtia punctilobula', ['fern', { n: 9, len: 0.55, tall: 0.45, wid: 0.2 }], 'Yellow-green carpets of it. Crush a bit: cut hay.', { c: [0x86ad4a, 0x92b856], a: [0xc8ad62, 0xd6b257, 0xb8873f], die: true }),
  cinnamonfern: P('Cinnamon fern', 'Osmundastrum cinnamomeum', ['fern', { n: 8, len: 0.5, tall: 0.85, wid: 0.22, mid: 2 }], 'A tall vase with cinnamon sticks standing in the middle.', { c: [0x5f9440, 0x6a9e48], a: [0xd08a38, 0xc87a34], w: 0xa8602c, die: true }),
  christmasfern: P('Christmas fern', 'Polystichum acrostichoides', ['fern', { n: 7, len: 0.5, tall: 0.24, wid: 0.13 }], 'Still green under the snow. Each leaflet is a little stocking.', { c: [0x2f6536, 0x37703e], ever: true }),
  ladyfern: P('Lady fern', 'Athyrium filix-femina', ['fern', { n: 8, len: 0.6, tall: 0.6, wid: 0.26 }], 'All lace, in the damp.', { c: [0x6fa64c, 0x7ab056], a: [0xc8b058, 0xb89a48], die: true }),
  swordfern: P('Western sword fern', 'Polystichum munitum', ['fern', { n: 12, len: 0.72, tall: 0.72, wid: 0.13 }], 'Waist deep under the redwoods, a hundred blades to a clump.', { c: [0x2f6e36, 0x397a3e, 0x2a6432], ever: true }),
  bracken: P('Bracken', 'Pteridium aquilinum', ['fern', { n: 4, len: 0.75, tall: 0.95, wid: 0.5 }], 'One big flat triangle on a stalk, a whole hillside of them, rust in October.', { c: [0x6f9a40, 0x7aa448], a: [0xb06a2c, 0xc07a34, 0xa25c28], die: true }),
  zenmai: P('Zenmai', 'Osmunda japonica', ['fern', { n: 7, len: 0.42, tall: 0.6, wid: 0.24 }], 'Woolly fiddleheads in April, picked and dried on mats by every grandmother.', { c: [0x7fae4a, 0x8ab854], a: [0xd6b04a, 0xc89a40], die: true }),
  uluhe: P('Uluhe', 'Dicranopteris linearis', ['fern', { n: 10, len: 0.7, tall: 0.5, wid: 0.3 }], 'Holds the steep places together, forking and forking. There is no way through it.', { c: [0x8ab64e, 0x96c058], ever: true }),
  birdsnest: P('Bird\'s-nest fern', 'Asplenium nidus', ['leaves', { n: 9, len: 0.8, wid: 0.2, lift: 0.65 }], 'A big shuttlecock of shiny straps.', { c: [0x6fb04a, 0x7aba54], ever: true, w: 0x4a3a2a }),
  hapuu: P('Hāpuʻu tree fern', 'Cibotium glaucum', ['treefern', { h: 1.9, n: 9, len: 1.7 }], 'A furry trunk and a green fountain. Some of these were here before the boats.', { c: [0x4f9440, 0x5a9e4a, 0x458838], ever: true, w: 0x7a5230 }),
  deerfern: P('Deer fern', 'Blechnum spicant', ['fern', { n: 9, len: 0.42, tall: 0.3, wid: 0.09, mid: 3 }], 'A flat rosette with thin dark spears up the middle.', { c: [0x2f6a3a, 0x387544], ever: true, w: 0x2c5230 }),
  maidenhair: P('Maidenhair fern', 'Adiantum pedatum', ['umbrellas', { n: 5, h: 0.42, r: 0.24, sides: 6, tilt: 0.3 }], 'Green lace on black wire, by dripping rock.', { c: [0x86b85a, 0x92c264], a: [0xd0c060, 0xc4b454], w: 0x241c18, die: true }),
  // --- low mats and berry bushes
  blueberry: P('Lowbush blueberry', 'Vaccinium angustifolium', ['mat', { r: 0.55, h: 0.36, n: 5, dots: 14 }], 'Shin high, on every sunny ledge. Crimson in October, and nobody minds.', { c: [0x5a8a44, 0x64944c], a: [0xa3302a, 0xb4372e, 0x8a2a2c], fr: [0x4a5fae, 0x3f4f98], fm: [4, 5.8], fl: [0xf4ecec], ft: [1.8, 2.8] }),
  huckleberry: P('Black huckleberry', 'Gaylussacia baccata', ['shrub', { w: 0.42, h: 0.62, n: 4, dots: 12 }], 'Gold dots under the leaf. The whole wood\'s floor goes scarlet with it.', { c: [0x56803e, 0x608a46], a: [0xb8322a, 0xa42a2c, 0xc84a2e], fr: [0x1f2030], fm: [4.4, 6], w: 0x4a3a30 }),
  sweetfern: P('Sweet fern', 'Comptonia peregrina', ['grass', { n: 11, h: 0.62, lean: 0.35, wid: 0.12 }], 'Not a fern. Roll a leaf in your fingers and smell your whole hand.', { c: [0x64843e, 0x6e8e46], a: [0x8a5a34, 0x7a4e30], w: 0x5a4636 }),
  crowberry: P('Crowberry', 'Empetrum nigrum', ['mat', { r: 0.6, h: 0.16, n: 5, dots: 12 }], 'Tiny needles, black beads, flat to the ground where the wind is.', { c: [0x4c6a38, 0x567440], ever: true, fr: [0x1a1a22], fm: [4.5, 9] }),
  lingonberry: P('Lingonberry', 'Vaccinium vitis-idaea', ['mat', { r: 0.45, h: 0.17, n: 4, dots: 15 }], 'Preiselbeere. Glossy little leaves, sour red beads.', { c: [0x3f6a36, 0x48743e], ever: true, fr: [0xc8202a], fm: [5, 8], fl: [0xf6dede], ft: [2.5, 3.6] }),
  bilberry: P('Bilberry', 'Vaccinium myrtillus', ['mat', { r: 0.5, h: 0.3, n: 5, dots: 12 }], 'Blaeberry, Heidelbeere: one name a valley. Purple all the way through, and so are you after.', { c: [0x6a9a44, 0x74a44c], a: [0xb0432e, 0xa03530], fr: [0x34386c], fm: [4, 6] }),
  kinnikinnick: P('Kinnikinnick', 'Arctostaphylos uva-ursi', ['mat', { r: 0.7, h: 0.13, n: 5, dots: 12 }], 'Bearberry: a green mat over bare gravel with red beads in it.', { c: [0x4f7a3c, 0x598444], ever: true, fr: [0xc23a2c], fm: [5, 10] }),
  ohelo: P('ʻŌhelo ʻai', 'Vaccinium reticulatum', ['mat', { r: 0.5, h: 0.42, n: 5, dots: 14 }], 'Red and yellow berries on bare cinder. The first handful is Pele\'s, tossed to the crater.', { c: [0x7f9a5a, 0x8aa464, 0xb0735a], ever: true, fr: [0xd8432c, 0xe0a03a], fm: ALL, w: 0x5a4438 }),
  wildstrawberry: P('Wild strawberry', 'Fragaria virginiana', ['clover', { n: 9, r: 0.42, h: 0.14, dots: 6 }], 'The size of a pea, and it tastes like all of June.', { c: [0x5f9a42, 0x6aa44a], a: [0xb84a36, 0xa84034], fr: [0xd9202a], fm: [2.8, 4.2], fl: [0xf8f6ee], ft: [1.4, 2.8] }),
  cloudberry: P('Cloudberry', 'Rubus chamaemorus', ['clover', { n: 6, r: 0.34, h: 0.16, dots: 4 }], 'One amber berry to a stalk, out in the bog where you would rather not walk.', { c: [0x64903f, 0x6e9a48], a: [0xb0602e, 0xa05230], fr: [0xf0a030], fm: [4, 5.8], die: true }),
  bunchberry: P('Bunchberry', 'Cornus canadensis', ['clover', { n: 10, r: 0.42, h: 0.13, dots: 6 }], 'A dogwood three inches tall, with a bunch of red beads after.', { c: [0x4c8a3e, 0x569446], a: [0xa8384a, 0x9a3040], fr: [0xd8302a], fm: [4.5, 7.4], fl: [0xf8f6ee], ft: [2, 3.6], die: true }),
  wintergreen: P('Wintergreen', 'Gaultheria procumbens', ['clover', { n: 9, r: 0.36, h: 0.1, dots: 6 }], 'Checkerberry. Chew a leaf: that\'s the gum.', { c: [0x2f6a34, 0x38743c], ever: true, fr: [0xd8302a], fm: [6, 12] }),
  cranberry: P('Large cranberry', 'Vaccinium macrocarpon', ['mat', { r: 0.6, h: 0.12, n: 5, dots: 18 }], 'Flat red vines in the wet, and berries that bounce.', { c: [0x5a7e3c, 0x648844], a: [0x9a3434, 0x8a2c30], ever: true, fr: [0xb8182c], fm: [6, 9] }),
  thyme: P('Wild thyme', 'Thymus serpyllum', ['mat', { r: 0.42, h: 0.1, n: 5, dots: 16 }], 'You ride over it and then you smell dinner.', { c: [0x64844c, 0x6e8e54], ever: true, fl: [0xb86ac0, 0xa85cb8], ft: [2.8, 5.6] }),
  // --- evergreen thickets
  mtnlaurel: P('Mountain laurel', 'Kalmia latifolia', ['shrub', { w: 0.95, h: 1.55, n: 5, stems: 3, dots: 18, big: 1.7 }], 'Tunnels of it, and in June the whole tunnel is pink and white.', { c: [0x2e5530, 0x355e35, 0x3a5f37], ever: true, w: 0x5a4634, fl: [0xf6dfe4, 0xf0c4d0], ft: [2.7, 4] }),
  rosebay: P('Rosebay rhododendron', 'Rhododendron maximum', ['shrub', { w: 1.15, h: 2, n: 5, stems: 4, dots: 12, big: 2.6 }], 'Long leathery leaves that roll up like cigars when it is cold.', { c: [0x2f5a34, 0x37643c], ever: true, w: 0x5a4a3a, fl: [0xf2d8e6, 0xe8b8d4], ft: [3.2, 4.8] }),
  salal: P('Salal', 'Gaultheria shallon', ['shrub', { w: 0.85, h: 0.95, n: 5, dots: 12 }], 'A wall of leathery green, with dusty purple berries.', { c: [0x3a7038, 0x447a42], ever: true, w: 0x6a4438, fr: [0x3a2c4a], fm: [4.5, 7], fl: [0xf4dce0], ft: [2, 3.6] }),
  everhuckleberry: P('Evergreen huckleberry', 'Vaccinium ovatum', ['shrub', { w: 0.8, h: 1.25, n: 5, stems: 3, dots: 16 }], 'Bronze new leaves, black berries, and on into December.', { c: [0x35653a, 0x3f7042, 0x7a5a3c], ever: true, w: 0x6a4a3a, fr: [0x1c1c2c], fm: [5.5, 9.6] }),
  westrhody: P('Pacific rhododendron', 'Rhododendron macrophyllum', ['shrub', { w: 1, h: 1.9, n: 5, stems: 4, dots: 12, big: 2.8 }], 'Pink lanterns in the fog, in May.', { c: [0x35643a, 0x3e6e42], ever: true, w: 0x5a4a3a, fl: [0xe884b0, 0xdf6fa4], ft: [1.6, 3.4] }),
  alpenrose: P('Alpenrose', 'Rhododendron ferrugineum', ['shrub', { w: 0.7, h: 0.6, n: 5, dots: 16, big: 1.5 }], 'Whole slopes of it go pink in July, and everyone starts singing.', { c: [0x3c6a38, 0x467440, 0x6a6238], ever: true, fl: [0xd93a72, 0xe0527f], ft: [2.8, 4.8] }),
  dwarfpine: P('Mountain pine', 'Pinus mugo', ['cones', { n: 6, h: 0.9, r: 0.5, spread: 0.85 }], 'Latschen: a knee-high forest that sends you round the long way.', { c: [0x35603a, 0x3e6a42, 0x2f5634], ever: true, w: 0x5a4636 }),
  manzanita: P('Manzanita', 'Arctostaphylos manzanita', ['open', { w: 1, h: 1.6, stems: 5, n: 6, dots: 12 }], 'Polished red limbs, cool as a bottle, and grey-green coins for leaves.', { c: [0x7f9a72, 0x8aa47c], ever: true, w: 0x8a2f22, fr: [0xa84a32], fm: [3, 6], fl: [0xf6e2e4], ft: [10, 12.9] }),
  toyon: P('Toyon', 'Heteromeles arbutifolia', ['shrub', { w: 1, h: 2, n: 5, stems: 3, dots: 16, big: 1.5 }], 'California holly. Somebody may have named Hollywood after it.', { c: [0x3f6a36, 0x48743e], ever: true, w: 0x6a5a4a, fr: [0xd8321f], fm: [8, 11.5], fl: [0xf4f0e4], ft: [3, 4.4] }),
  coyotebrush: P('Coyote brush', 'Baccharis pilularis', ['shrub', { w: 0.95, h: 1.1, n: 5 }], 'What a California hillside wears when nobody is mowing.', { c: [0x6f8a4c, 0x7a9454], ever: true, w: 0x5a4a3a }),
  sagebrush: P('Big sagebrush', 'Artemisia tridentata', ['open', { w: 0.8, h: 1, stems: 5, n: 6 }], 'Silver, and after rain the whole desert smells of it.', { c: [0x9aa88e, 0xa4b298, 0x8e9c84], ever: true, w: 0x6a5a4c }),
  rabbitbrush: P('Rabbitbrush', 'Ericameria nauseosa', ['shrub', { w: 0.7, h: 0.85, n: 5, dots: 18, big: 1.6 }], 'Mustard yellow in September, when everything else has quit.', { c: [0x96a878, 0xa0b282], a: [0xb0a468], ever: true, fl: [0xf0c628, 0xe8b820], ft: [5, 8] }),
  mormontea: P('Mormon tea', 'Ephedra viridis', ['grass', { n: 16, h: 0.85, lean: 0.4, wid: 0.03 }], 'No leaves at all, just green wire. Boil it if you must.', { c: [0x86a04e, 0x90aa58], ever: true, w: 0x86a04e }),
  myrtle: P('Myrtle', 'Myrtus communis', ['shrub', { w: 0.85, h: 1.4, n: 5, stems: 3, dots: 16 }], 'Mirto. Small dark leaves, blue-black berries, and a very good digestivo.', { c: [0x35602f, 0x3e6a38], ever: true, w: 0x7a5a44, fr: [0x2a2c4a], fm: [7, 10.5], fl: [0xf8f6ee], ft: [3, 4.6] }),
  lentisk: P('Mastic', 'Pistacia lentiscus', ['shrub', { w: 1.05, h: 1.3, n: 5, dots: 14 }], 'Lentisco, the green hump in every bit of macchia. Resin and red berries.', { c: [0x4c6e36, 0x56783e], ever: true, w: 0x5a4a3a, fr: [0xb8322a, 0x3a2626], fm: [5, 9] }),
  strawberrytree: P('Strawberry tree', 'Arbutus unedo', ['small', { h: 2.4, r: 0.85, n: 5, stems: 3, dots: 18, big: 2 }], 'Corbezzolo: white flowers, green leaves and red fruit all at once, like the flag.', { c: [0x3f7036, 0x497a3e], ever: true, w: 0x8a4a34, fr: [0xe0451e, 0xf0a030], fm: [7, 10], fl: [0xf8f2e4], ft: [7, 9.5] }),
  heather: P('Heather', 'Calluna vulgaris', ['tufts', { n: 9, h: 0.42, r: 0.42 }], 'Ling. In August the hill turns purple and hums.', { c: [0x5f6a3c, 0x6a7444], ever: true, fl: [0xa85a9e, 0x9a4c92, 0xb86aac], ft: [4.6, 7], a: [0x7a5a42] }),
  bellheather: P('Bell heather', 'Erica cinerea', ['tufts', { n: 8, h: 0.3, r: 0.36 }], 'Earlier and louder than the ling, on the dry knolls.', { c: [0x4f6a38, 0x5a7440], ever: true, fl: [0xc03a8c, 0xb03080], ft: [3.2, 6] }),
  gorse: P('Gorse', 'Ulex europaeus', ['shrub', { w: 0.95, h: 1.3, n: 6, dots: 26, big: 1.4 }], 'Smells of coconut, bites like a cassette. When it\'s out of bloom, kissing\'s out of season.', { c: [0x3f5f30, 0x486838], ever: true, w: 0x5a4a34, fl: [0xf4c818, 0xf8d430], ft: [0, 12] }),
  juniperbush: P('Common juniper', 'Juniperus communis', ['cones', { n: 5, h: 0.85, r: 0.45, spread: 0.7, dots: 10 }], 'Prickly, blue-berried, and the point of gin.', { c: [0x567a5a, 0x608464], ever: true, w: 0x6a5444, fr: [0x3c4a78], fm: [6, 12] }),
  aokiba: P('Aucuba', 'Aucuba japonica', ['shrub', { w: 0.75, h: 1.2, n: 5, dots: 10, big: 1.4 }], 'Aoki. Glossy leaves in deep shade, red berries all winter.', { c: [0x35703a, 0x3f7a44], ever: true, fr: [0xd02a24], fm: [9, 13] }),
  tsubaki: P('Camellia', 'Camellia japonica', ['small', { h: 2.3, r: 0.85, n: 5, stems: 2, dots: 12, big: 3 }], 'Tsubaki. Red in the snow, and it drops its flowers whole, plop.', { c: [0x2a5a30, 0x336438], ever: true, w: 0x8a7c6c, fl: [0xd02438, 0xe04858], ft: [9, 13.4] }),
  teabush: P('Tea', 'Camellia sinensis', ['mat', { r: 0.7, h: 0.75, n: 6, dots: 10 }], 'Pick two leaves and a bud. The rest is patience.', { c: [0x3f7f34, 0x4a8a3c, 0x7fb04a], ever: true, fl: [0xf8f4e4], ft: [7, 9] }),
  naupaka: P('Beach naupaka', 'Scaevola taccada', ['shrub', { w: 1, h: 1, n: 6, dots: 14, big: 1.3 }], 'Every flower is half a flower. The other half is up the mountain; it is a love story.', { c: [0x7ab050, 0x86ba5a], ever: true, w: 0x7a6a54, fl: [0xf8f4ee], ft: [0, 12], fr: [0xf4f4f0], fm: [0, 12] }),
  hibiscusbush: P('Hibiscus', 'Hibiscus kokio', ['shrub', { w: 0.95, h: 1.8, n: 5, stems: 3, dots: 10, big: 3.6 }], 'Kokiʻo ʻulaʻula, the red one, wide open for a day.', { c: [0x3f8238, 0x498c40], ever: true, w: 0x6a5a48, fl: [0xe8322c, 0xf06a34], ft: [0, 12] }),
  akala: P('ʻĀkala', 'Rubus hawaiensis', ['canes', { n: 6, h: 1.1, reach: 0.9, dots: 10, big: 1.9 }], 'A raspberry that forgot how to grow thorns, with berries like golf balls.', { c: [0x64984a, 0x6ea252], ever: true, w: 0x9a6a44, fr: [0xb01c3c, 0xd87a2c], fm: [1, 5] }),
  // --- deciduous shrubs
  witchhazel: P('Witch hazel', 'Hamamelis virginiana', ['small', { h: 2.6, r: 0.9, n: 4, stems: 4, dots: 14, big: 1.6 }], 'It flowers in November, yellow ribbons on bare twigs, when it thinks nobody is looking.', { c: [0x6a9a40, 0x76a44a], a: [0xe2c24c, 0xd9b43a], w: 0x7a6652, fl: [0xf0c830], ft: [7, 9] }),
  spicebush: P('Spicebush', 'Lindera benzoin', ['small', { h: 2.1, r: 0.85, n: 4, stems: 4, dots: 12 }], 'A yellow haze in April before any leaf. Scratch a twig: allspice.', { c: [0x6fa04a, 0x7aaa52], a: [0xf0cf40, 0xe6c238], w: 0x6a5a48, fl: [0xe8d84a], ft: [0.8, 1.9], fr: [0xd0261f], fm: [5.5, 7.5] }),
  hobblebush: P('Hobblebush', 'Viburnum lantanoides', ['open', { w: 1.1, h: 1.3, stems: 4, n: 6, dots: 8, big: 3 }], 'Leaves like dinner plates, and branches that root where they touch and trip you.', { c: [0x5a8f40, 0x659a4a], a: [0xa84458, 0x9a3a4c, 0xc06a3c], w: 0x6a5444, fl: [0xf8f6f0], ft: [1.5, 2.7] }),
  highbush: P('Highbush blueberry', 'Vaccinium corymbosum', ['shrub', { w: 0.95, h: 1.8, n: 5, stems: 4, dots: 18, big: 1.1 }], 'Pick them from the canoe.', { c: [0x548640, 0x5e9048], a: [0xc8342a, 0xb82c2c, 0xd8542e], w: 0x6a4a3c, fr: [0x4a62b0, 0x3d5298], fm: [4.2, 6], fl: [0xf6eeee], ft: [1.7, 2.7] }),
  pepperbush: P('Sweet pepperbush', 'Clethra alnifolia', ['shrub', { w: 0.8, h: 1.7, n: 4, stems: 4, dots: 14, big: 1.7 }], 'You smell it from the boat in August.', { c: [0x5d8f3e, 0x689a48], a: [0xe6b838, 0xd8a832], w: 0x5a4838, fl: [0xf8f4ea, 0xf4dfe4], ft: [4.3, 6] }),
  buttonbush: P('Buttonbush', 'Cephalanthus occidentalis', ['open', { w: 0.95, h: 1.6, stems: 5, n: 6, dots: 9, big: 2.2 }], 'White pincushions standing in the water.', { c: [0x5a9042, 0x659a4c], a: [0xb8a44a, 0xa8943e], w: 0x5e4c3c, fl: [0xf6f2e6], ft: [3.6, 5.2], fr: [0xa04a34], fm: [5.6, 9] }),
  winterberry: P('Winterberry', 'Ilex verticillata', ['shrub', { w: 0.8, h: 1.8, n: 4, stems: 5, dots: 26 }], 'Drops its leaves so you can see the berries. Best against snow.', { c: [0x4c7f3a, 0x568a42], a: [0xc8b048, 0xb0983e], w: 0x4e4238, fr: [0xe0241c, 0xe8382a], fm: [6.5, 12] }),
  redosier: P('Red osier dogwood', 'Cornus sericea', ['open', { w: 0.95, h: 1.7, stems: 8, n: 6, dots: 8, big: 2 }], 'The stems go traffic-light red for the winter.', { c: [0x5a9044, 0x659a4e], a: [0x9a3a48, 0x8a3040], w: 0xb8232a, fl: [0xf8f6f0], ft: [2.2, 3.8], fr: [0xf0f2f2], fm: [4.6, 6.6] }),
  sumac: P('Staghorn sumac', 'Rhus typhina', ['small', { h: 2.4, r: 0.95, n: 5, stems: 3, flat: 0.45, dots: 7, big: 3.2 }], 'Velvet antlers, red torches. Soak a torch in cold water: pink lemonade.', { c: [0x5f963c, 0x6aa046], a: [0xe0341f, 0xf0632a, 0xd02a2a], w: 0x7a5a44, fr: [0x9a1f24], fm: [4, 11] }),
  hazelnut: P('American hazelnut', 'Corylus americana', ['shrub', { w: 0.95, h: 2, n: 5, stems: 5, dots: 9, big: 1.6 }], 'Nuts in ruffled collars, if the squirrels are slow.', { c: [0x64983f, 0x6fa248], a: [0xd88a38, 0xc8703a, 0xe0ac44], w: 0x6e5e4e, fr: [0xb08a50], fm: [5.4, 7.4], fl: [0xd8c060], ft: [0, 1.4] }),
  arrowwood: P('Arrowwood', 'Viburnum dentatum', ['shrub', { w: 0.9, h: 1.8, n: 5, stems: 5, dots: 12, big: 1.6 }], 'White plates in June, blue beads in September.', { c: [0x4f8a3c, 0x5a9446], a: [0x9a2f40, 0xb0423a], w: 0x6a5c4e, fl: [0xf8f6f0], ft: [2.6, 3.8], fr: [0x35456e], fm: [5.5, 7.6] }),
  scruboak: P('Scrub oak', 'Quercus ilicifolia', ['shrub', { w: 0.95, h: 1.05, n: 5 }], 'Head-high and armoured. The trail goes round, and so will you.', { c: [0x5f7f3e, 0x698946], a: [0x8a5a2e, 0x9a6a3a, 0x7a4a2a], w: 0x4e3e30, hold: true }),
  sheeplaurel: P('Sheep laurel', 'Kalmia angustifolia', ['shrub', { w: 0.45, h: 0.62, n: 4, dots: 12, big: 1.3 }], 'Mountain laurel\'s little sister, in deep pink.', { c: [0x5a7e4a, 0x648852], ever: true, w: 0x5a4638, fl: [0xd0447a, 0xc83a70], ft: [2.7, 4.2] }),
  bayberry: P('Bayberry', 'Morella pensylvanica', ['shrub', { w: 0.8, h: 1.1, n: 5, dots: 16 }], 'Grey wax berries. It takes a bushel to make a candle, and it is worth it.', { c: [0x5c8644, 0x66904c], a: [0x7a7a44], ever: true, w: 0x6a5c4e, fr: [0xb8bcc0], fm: [6, 12] }),
  beachrose: P('Beach rose', 'Rosa rugosa', ['canes', { n: 8, h: 0.75, reach: 0.6, dots: 9, big: 2.8 }], 'Pink, wrinkled, smelling of the whole summer. Hips like cherry tomatoes.', { c: [0x3f7a38, 0x498440], a: [0xe0a83a, 0xd89232], w: 0x7a6250, fl: [0xe0489a, 0xf2f0ee], ft: [2.6, 5.4], fr: [0xe0431e], fm: [5.4, 8.6] }),
  beachplum: P('Beach plum', 'Prunus maritima', ['shrub', { w: 0.95, h: 1.3, n: 5, stems: 4, dots: 14, big: 1.6 }], 'Dusty purple marbles in the dunes. Every family has a spot and will not tell you.', { c: [0x5a8644, 0x64904c], a: [0xc87a34, 0xb85c30], w: 0x4e4038, fl: [0xf8f4f2], ft: [1.4, 2.4], fr: [0x5a3468, 0x7a2c4a], fm: [5, 7] }),
  thimbleberry: P('Thimbleberry', 'Rubus parviflorus', ['canes', { n: 7, h: 1, reach: 0.6, dots: 8, big: 2, leafy: 1.7 }], 'Leaves as soft as felt (campers know), and a berry that falls apart in your hand.', { c: [0x6fa04a, 0x7aaa52], a: [0xd8b048, 0xc89c40], w: 0x8a6a4a, fl: [0xf8f6f2], ft: [2.2, 3.6], fr: [0xd62c36], fm: [4, 5.6] }),
  salmonberry: P('Salmonberry', 'Rubus spectabilis', ['canes', { n: 8, h: 1.4, reach: 0.8, dots: 10, big: 1.8 }], 'The first berry of the year: orange, watery, and still a thrill.', { c: [0x5f9a44, 0x6aa44c], a: [0xc8a040, 0xb88c3a], w: 0x9a6a40, fl: [0xe0408a], ft: [0.4, 2], fr: [0xf08a2e, 0xe0502a], fm: [2, 4.2] }),
  raspberry: P('Wild raspberry', 'Rubus idaeus', ['canes', { n: 8, h: 1.05, reach: 0.65, dots: 12, big: 1.5 }], 'Along every old logging road. Look under the leaves.', { c: [0x64984a, 0x6ea252], a: [0xc89040, 0xb0703a], w: 0xa07048, fr: [0xd22a48], fm: [3.8, 5.6], fl: [0xf6f4ee], ft: [2.4, 3.6] }),
  blackberry: P('Blackberry', 'Rubus allegheniensis', ['canes', { n: 9, h: 1.15, reach: 1, dots: 14, big: 1.5 }], 'You will bleed a little. It is a fair price.', { c: [0x4f8a3c, 0x5a9446], a: [0xa83a34, 0x983036], w: 0x7a3a3c, fr: [0x20182a, 0xa82436], fm: [4.8, 6.8], fl: [0xf8f6f2], ft: [2.4, 3.8] }),
  elderberry: P('Elderberry', 'Sambucus canadensis', ['small', { h: 2.2, r: 0.9, n: 5, stems: 5, dots: 8, big: 3.2 }], 'Cream umbrellas in June, purple ones in August. Cook them.', { c: [0x5f9840, 0x6aa24a], a: [0xc8b84a, 0xb8a844], w: 0x8a7a64, fl: [0xf6f0da], ft: [2.8, 4], fr: [0x2c1c34], fm: [5, 6.8] }),
  hawthornbush: P('Dog rose', 'Rosa canina', ['canes', { n: 8, h: 1.4, reach: 0.95, dots: 14, big: 1.8 }], 'Pale pink in June, and a thousand red hips after.', { c: [0x5a8a40, 0x64944a], a: [0xc8a040, 0xb07c38], w: 0x7a6a48, fl: [0xf4c4d0, 0xf8e4e8], ft: [2.8, 4.2], fr: [0xe0341c], fm: [5.8, 10] }),
  currant: P('Golden currant', 'Ribes aureum', ['shrub', { w: 0.8, h: 1.3, n: 4, stems: 5, dots: 14 }], 'Yellow trumpets that smell of cloves.', { c: [0x7aa24e, 0x86ac58], a: [0xc8603a, 0xb04c34], w: 0x7a6452, fl: [0xf2cc34], ft: [1, 2.4], fr: [0x2c1c20, 0xd88a2a], fm: [4, 5.6] }),
  serviceberry: P('Serviceberry', 'Amelanchier alnifolia', ['small', { h: 2.4, r: 0.85, n: 5, stems: 5, dots: 14, big: 1.4 }], 'Juneberry, saskatoon, shadblow: it blooms when the shad run.', { c: [0x64924a, 0x6e9c52], a: [0xe08a3a, 0xd8602e, 0xf0b048], w: 0x8a8278, fl: [0xf8f6f4], ft: [1, 2.2], fr: [0x4a2c5a, 0xa02c44], fm: [3, 4.8] }),
  scrubwillow: P('Mountain willow', 'Salix lapponum', ['shrub', { w: 0.9, h: 1.3, n: 5, stems: 5, dots: 12 }], 'Silver catkins by the burn, before anything else has woken up.', { c: [0x8aa47a, 0x94ae84], a: [0xd0bc5a, 0xc0ac50], w: 0x7a6a50, fl: [0xe8e8d8], ft: [0.4, 2] }),
  bogmyrtle: P('Bog myrtle', 'Myrica gale', ['shrub', { w: 0.6, h: 0.75, n: 4, dots: 10 }], 'Keeps the midges off, or so the midges have been told.', { c: [0x6f8a4c, 0x7a9454], a: [0xb08a40, 0xa07a38], w: 0x7a4a34, fl: [0xc87838], ft: [0.8, 2.2] }),
  broom: P('Spanish broom', 'Spartium junceum', ['grass', { n: 18, h: 1.5, lean: 0.6, wid: 0.03, dots: 22, big: 1.7 }], 'Ginestra: green rushes all year, and in May a yellow you can smell.', { c: [0x5f8a44, 0x69944c], ever: true, w: 0x5f8a44, fl: [0xf6cc1c, 0xf8d838], ft: [1.6, 4] }),
  rockrose: P('Rockrose', 'Cistus creticus', ['shrub', { w: 0.65, h: 0.75, n: 5, dots: 12, big: 2.8 }], 'Cisto. Crumpled pink paper, a new lot every morning.', { c: [0x7a9264, 0x849c6c], ever: true, w: 0x6a5444, fl: [0xe07ab0, 0xf8f4ee], ft: [1, 3.4] }),
  rosemary: P('Rosemary', 'Salvia rosmarinus', ['tufts', { n: 11, h: 0.85, r: 0.5 }], 'Brush past it and you are in a kitchen.', { c: [0x5f7f5e, 0x698968], ever: true, fl: [0x8a9ad8, 0x7c8ccc], ft: [0, 3] }),
  hagi: P('Bush clover', 'Lespedeza bicolor', ['open', { w: 0.95, h: 1.3, stems: 8, n: 6, dots: 18, big: 1.1 }], 'Hagi. One of the seven grasses of autumn, though it isn\'t one.', { c: [0x64984c, 0x6ea254], a: [0xd8bc4a, 0xc8aa42], w: 0x8a6a4a, fl: [0xc0509a, 0xd070b0], ft: [5, 7] }),
  murasaki: P('Beautyberry', 'Callicarpa japonica', ['open', { w: 0.85, h: 1.4, stems: 6, n: 6, dots: 22, big: 1.1 }], 'Murasaki shikibu, after the novelist. Yes, the berries are really that purple.', { c: [0x64963e, 0x6fa048], a: [0xe0c448, 0xd4b43e], w: 0x7c6854, fr: [0xa04cc0, 0x9040b4], fm: [6, 9.4] }),
  ajisai: P('Mountain hydrangea', 'Hydrangea serrata', ['shrub', { w: 0.85, h: 1.05, n: 5, dots: 9, big: 4 }], 'Ajisai. Blue on sour soil, pink on sweet, best in the rain.', { c: [0x4c8a3e, 0x569448], a: [0xa8864a, 0x98763e], w: 0x7c6850, fl: [0x6a8ee0, 0x9a7fd8, 0xd88ac0], ft: [2.8, 4.8] }),
  yamatsutsuji: P('Mountain azalea', 'Rhododendron kaempferi', ['shrub', { w: 0.85, h: 1.4, n: 5, stems: 4, dots: 22, big: 1.9 }], 'Yamatsutsuji: the hillside catches fire in May.', { c: [0x5a8c40, 0x64964a], a: [0xc04a30, 0xa83c30], w: 0x6a5444, fl: [0xf0552e, 0xe8683c], ft: [1.2, 3] }),
  // --- small trees under the big ones
  dogwood: P('Flowering dogwood', 'Cornus florida', ['small', { h: 3.2, r: 1.15, n: 5, stems: 1, flat: 0.38, dots: 20, big: 2.6 }], 'White saucers held out flat in May. Alligator bark.', { c: [0x5a9040, 0x659a4a], a: [0xb0303a, 0xa02a3c, 0xc84a3a], w: 0x6a5c50, fl: [0xfaf6f0, 0xf6d4da], ft: [1.4, 2.8], fr: [0xd8281e], fm: [6, 8] }),
  shadbush: P('Shadbush', 'Amelanchier canadensis', ['small', { h: 3.4, r: 0.95, n: 5, stems: 3, dots: 16, big: 1.8 }], 'White smoke in the grey woods, the week the shad come up the river.', { c: [0x5f8f42, 0x6a994c], a: [0xe0803a, 0xd0562e], w: 0x8a8480, fl: [0xfaf8f6], ft: [1, 2.1], fr: [0x5a2448, 0xb02c40], fm: [3, 4.6] }),
  stripedmaple: P('Striped maple', 'Acer pensylvanicum', ['small', { h: 3, r: 1.05, n: 4, stems: 2, flat: 0.42 }], 'Moosewood: green bark with white pinstripes, leaves like goose feet.', { c: [0x6fa844, 0x7ab24e], a: [0xf2dc50, 0xe8d046], w: 0x5f7a4a }),
  redbud: P('Redbud', 'Cercis canadensis', ['small', { h: 3, r: 1.05, n: 5, stems: 2, dots: 30, big: 1.2 }], 'Magenta straight out of the bark, before a single leaf.', { c: [0x5f9a44, 0x6aa44e], a: [0xe6cc48, 0xd8bc40], w: 0x5a4a44, fl: [0xd8489a, 0xc83c90], ft: [0.8, 2.2] }),
  wildplum: P('Wild plum', 'Prunus americana', ['small', { h: 2.7, r: 1, n: 5, stems: 4, dots: 18, big: 1.8 }], 'Thickets of white in April. Plums in August, if you\'re quick.', { c: [0x5c8c40, 0x66964a], a: [0xe0a03c, 0xd07c34], w: 0x4e443e, fl: [0xfaf8f6], ft: [0.9, 2], fr: [0xd8443a, 0xe08a3c], fm: [5, 6.6] }),
  crabapple: P('Wild crabapple', 'Malus coronaria', ['small', { h: 2.8, r: 1.05, n: 5, stems: 2, dots: 18, big: 2 }], 'Pink, then sour enough to turn your face inside out.', { c: [0x5f8c44, 0x69964c], a: [0xd8a03e, 0xc8743a], w: 0x6a5c52, fl: [0xf4bccc, 0xfae4ea], ft: [1.4, 2.5], fr: [0xb8b43a, 0xd0523a], fm: [6, 9] }),
  vinemaple: P('Vine maple', 'Acer circinatum', ['small', { h: 3, r: 1.2, n: 5, stems: 4, flat: 0.4 }], 'Sprawls about in the gloom and then goes off like a flare.', { c: [0x6fa446, 0x7aae50], a: [0xe8582a, 0xf0a03a, 0xd8382c], w: 0x7a8a4a }),
  greenalder: P('Green alder', 'Alnus alnobetula', ['shrub', { w: 1, h: 1.9, n: 5, stems: 6, dots: 8 }], 'Bends flat under an avalanche and stands up again.', { c: [0x4f8a40, 0x5a944a], a: [0x8a8440, 0x7c783a], w: 0x7a6e5e, fr: [0x4a3626], fm: [5, 12] }),
  hazelwood: P('Hazel', 'Corylus avellana', ['small', { h: 2.7, r: 1.05, n: 5, stems: 7, dots: 10, big: 1.6 }], 'Lamb\'s tails in February, nuts in September, walking sticks always.', { c: [0x64983f, 0x6fa24a], a: [0xe0bc46, 0xd0aa3e], w: 0x7a6a56, fl: [0xe0cc5a], ft: [-1.6, 0.8], fr: [0xb08a50], fm: [5.6, 7.6] }),
  fig: P('Wild fig', 'Ficus carica', ['small', { h: 2.3, r: 1.1, n: 5, stems: 4, dots: 12, big: 2.2 }], 'Growing out of the wall, as they do. Smells green and sweet from the road.', { c: [0x5a8f3e, 0x659948], a: [0xe0c848, 0xd0b640], w: 0x9a948a, fr: [0x5a3558, 0x7a9a44], fm: [4.5, 7] }),
  // --- wet ground and the water's edge
  cattail: P('Cattail', 'Typha latifolia', ['reeds', { n: 7, h: 1.7, wid: 0.07, heads: 2, head: 'sausage' }], 'Corn dogs. In March they explode.', { c: [0x6f9a4a, 0x7aa452], a: [0xb0a062, 0xa09258], w: 0x5a3a22 }),
  blueflag: P('Blue flag iris', 'Iris versicolor', ['reeds', { n: 8, h: 0.75, wid: 0.06, heads: 3, head: 'iris' }], 'Purple flags along the edge, veined like a map.', { c: [0x5f9a50, 0x6aa45a], a: [0xb0a058, 0xa09250], fl: [0x5a48c0, 0x6a58d0], ft: [2.4, 3.8], die: true }),
  yellowflag: P('Yellow flag iris', 'Iris pseudacorus', ['reeds', { n: 9, h: 1, wid: 0.07, heads: 3, head: 'iris' }], 'The fleur-de-lis, standing in a ditch.', { c: [0x5a9448, 0x659e52], a: [0xb0a058, 0xa09250], fl: [0xf2cc20], ft: [2.2, 4], die: true }),
  pickerel: P('Pickerelweed', 'Pontederia cordata', ['leaves', { n: 7, len: 0.4, wid: 0.2, lift: 0.9, stalk: 0.35, spikes: 3 }], 'Blue spikes in the shallows, and a pickerel under each.', { c: [0x4f9442, 0x5a9e4c], a: [0x9a8a4a], fl: [0x6a6ae0, 0x7c7cea], ft: [3, 6], die: true }),
  reed: P('Common reed', 'Phragmites australis', ['reeds', { n: 8, h: 2.1, wid: 0.06, heads: 3, head: 'plume' }], 'Hisses. Thatch for a roof.', { c: [0x7a9a52, 0x86a45c], a: [0xc8b478, 0xbaa66c], w: 0xa89a84 }),
  bulrush: P('Tule', 'Schoenoplectus acutus', ['grass', { n: 15, h: 1.8, lean: 0.25, wid: 0.035 }], 'Round green rods. People built boats out of these.', { c: [0x5a8f4a, 0x659954], a: [0xb0a466, 0xa0945a], w: 0x7a5a3a }),
  horsetail: P('Giant horsetail', 'Equisetum telmateia', ['bottlebrush', { n: 7, h: 0.8 }], 'Dinosaurs ate it. Good for scrubbing pots.', { c: [0x6fae52, 0x7ab85c], a: [0xa8a458], die: true }),
  skunkcabbage: P('Skunk cabbage', 'Symplocarpus foetidus', ['leaves', { n: 7, len: 0.55, wid: 0.34, lift: 0.75 }], 'Melts its own way up through the snow. The name is accurate.', { c: [0x5fa83e, 0x6ab248], a: [0x8a7a42], die: true }),
  westskunk: P('Yellow skunk cabbage', 'Lysichiton americanus', ['leaves', { n: 6, len: 0.8, wid: 0.36, lift: 0.8, hood: 2 }], 'Swamp lantern: a yellow hood glowing in the mud.', { c: [0x5aa442, 0x65ae4c], a: [0x8a8a44], fl: [0xf0d020], ft: [0, 2], die: true }),
  papyrus: P('ʻAhuʻawa sedge', 'Cyperus javanicus', ['umbrellas', { n: 7, h: 0.95, r: 0.26, sides: 7, tilt: 0.15 }], 'Green umbrellas in the taro ditch. They strained ʻawa through it.', { c: [0x7aac4c, 0x86b656], ever: true, w: 0x7aac4c }),
  taro: P('Taro', 'Colocasia esculenta', ['leaves', { n: 6, len: 0.5, wid: 0.42, lift: 0.5, stalk: 0.6 }], 'Kalo. Big hearts on stalks. The older brother, in the story.', { c: [0x4c9446, 0x579e50, 0x3f8440], ever: true, w: 0x6a8a4a }),
  bogcotton: P('Bog cotton', 'Eriophorum angustifolium', ['grass', { n: 9, h: 0.42, lean: 0.2, wid: 0.025, dots: 7, big: 2.4, top: true }], 'White tufts nodding. Where it grows, don\'t put your foot.', { c: [0x7a9050, 0x849a58], a: [0xb06a3a, 0xa05c34], fl: [0xf8f8f4], ft: [2.5, 5] }),
  yellowmonkey: P('Seep monkeyflower', 'Erythranthe guttata', ['stalks', { n: 6, h: 0.45, leaf: 3, head: 'bell', hs: 0.09 }], 'A small yellow face wherever rock leaks.', { c: [0x64a848, 0x6fb252], fl: [0xf6cc22], ft: [1, 5.5], a: [0xb0a452], die: true }),
  // --- grasses and sedges of the floor
  pasedge: P('Pennsylvania sedge', 'Carex pensylvanica', ['grass', { n: 11, h: 0.26, lean: 0.28, wid: 0.045 }], 'The oak woods\' own lawn.', { c: [0x7a9e44, 0x86a84e], a: [0xb3a868, 0xa9a35e] }),
  bluestem: P('Little bluestem', 'Schizachyrium scoparium', ['grass', { n: 12, h: 0.75, lean: 0.24, wid: 0.045 }], 'Copper in October, and lit from behind there is nothing better.', { c: [0x7f9e72, 0x8aa87c], a: [0xb8703c, 0xc48a4a, 0xa8643a], keep: true }),
  bigbluestem: P('Big bluestem', 'Andropogon gerardii', ['grass', { n: 12, h: 1.35, lean: 0.35, wid: 0.045, dots: 5, big: 1.1, top: true }], 'Turkey foot. It used to hide a horse.', { c: [0x7a9a58, 0x86a462], a: [0xb06a44, 0xa05c40], keep: true, fl: [0x8a4a4a], ft: [4.5, 9] }),
  marram: P('Beachgrass', 'Ammophila breviligulata', ['grass', { n: 13, h: 0.8, lean: 0.42, wid: 0.035 }], 'Draws a circle round itself in the sand when it blows. It is why there is a dune.', { c: [0x9aae6a, 0xa6b874], a: [0xc8b87c, 0xbcac70], keep: true }),
  purplemoor: P('Purple moor grass', 'Molinia caerulea', ['grass', { n: 13, h: 0.62, lean: 0.36, wid: 0.04 }], 'Tussocks. Twist an ankle, then admire the colour.', { c: [0x8a9a58, 0x94a462], a: [0xd8a050, 0xc88c44], keep: true }),
  deergrass: P('Deergrass', 'Muhlenbergia rigens', ['grass', { n: 16, h: 0.95, lean: 0.55, wid: 0.03 }], 'A fountain of gold wire.', { c: [0xb0b06a, 0xbcbc74], a: [0xd0bc78, 0xc4b06c], keep: true }),
  ricegrass: P('Indian ricegrass', 'Eriocoma hymenoides', ['grass', { n: 12, h: 0.5, lean: 0.35, wid: 0.025, dots: 10, big: 0.6, top: true }], 'So fine it looks like smoke on the sand.', { c: [0xb8b878, 0xc4c284], a: [0xd8c890], keep: true, fl: [0xe8dcb0], ft: [2, 7] }),
  bluegrama: P('Blue grama', 'Bouteloua gracilis', ['grass', { n: 10, h: 0.38, lean: 0.22, wid: 0.025, dots: 5, big: 1.1, top: true }], 'Eyelashes. Whole tables of eyelashes.', { c: [0xa0aa6c, 0xacb476], a: [0xd0ba7c], keep: true, fl: [0xc89a5a], ft: [3.5, 9] }),
  susuki: P('Susuki', 'Miscanthus sinensis', ['grass', { n: 14, h: 1.5, lean: 0.5, wid: 0.045, plumes: 4 }], 'Silver plumes for the harvest moon.', { c: [0x7a9e50, 0x86a85a], a: [0xd0b468, 0xc4a45c], keep: true, w: 0xe8e0cc }),
  sasa: P('Kumazasa', 'Sasa veitchii', ['leaves', { n: 11, len: 0.36, wid: 0.09, lift: 0.5, stalk: 0.18 }], 'Dwarf bamboo, each leaf edged white as if somebody had ruled it.', { c: [0x5a9440, 0x659e4a], ever: true, w: 0xa8a468 }),
  pili: P('Pili grass', 'Heteropogon contortus', ['grass', { n: 13, h: 0.7, lean: 0.4, wid: 0.03 }], 'Roofs were made of it. The seeds go through socks.', { c: [0xb0a860, 0xbcb46a, 0x98a052], ever: true }),
  // --- flowers that stand up
  goldenrod: P('Goldenrod', 'Solidago canadensis', ['stalks', { n: 5, h: 0.95, leaf: 5, head: 'plume', hs: 0.24 }], 'Not what makes you sneeze. That was the ragweed behind it.', { c: [0x5f8f42, 0x6a994c], a: [0x9a8248, 0x8a7440], fl: [0xf0c01c, 0xe8b416], ft: [5, 7.6], fr: [0xd8cfa8], fm: [7.6, 12], keep: true }),
  aster: P('New England aster', 'Symphyotrichum novae-angliae', ['stalks', { n: 6, h: 0.85, leaf: 5, head: 'daisy', hs: 0.1, per: 3 }], 'Purple with a gold middle, the last bar open for the bees.', { c: [0x5a8a44, 0x64944e], a: [0x8a7a48], fl: [0x7a3fb0, 0x8a50c4], ft: [5.6, 8], die: true }),
  milkweed: P('Common milkweed', 'Asclepias syriaca', ['stalks', { n: 4, h: 0.95, leaf: 6, head: 'ball', hs: 0.13, wide: 2 }], 'Pink globes, monarch caterpillars, then pods of silk.', { c: [0x6a9a58, 0x74a462], a: [0xc8b454, 0xb8a248], fl: [0xd88aa8, 0xc87898], ft: [3, 4.6], die: true }),
  joepye: P('Joe Pye weed', 'Eutrochium purpureum', ['stalks', { n: 5, h: 1.5, leaf: 6, head: 'flat', hs: 0.22 }], 'Taller than you, dusty rose, and covered in butterflies.', { c: [0x5a8e42, 0x64984c], a: [0x9a8248], fl: [0xc07a9c, 0xb06c90], ft: [4.4, 6.6], fr: [0xb8a48c], fm: [6.6, 10], die: true, w: 0x7a3f56 }),
  queenanne: P('Queen Anne\'s lace', 'Daucus carota', ['umbrellas', { n: 6, h: 0.75, r: 0.12, sides: 6, tilt: 0.1, bloom: true }], 'White lace with one dark drop in the middle.', { c: [0x6f9a4c], a: [0xa89a62], fl: [0xf8f6ee], ft: [3.4, 6.6], w: 0x6f9a4c, die: true }),
  fireweed: P('Fireweed', 'Chamaenerion angustifolium', ['stalks', { n: 6, h: 1.2, leaf: 5, head: 'spire', hs: 0.4 }], 'When the flowers reach the top, summer is over.', { c: [0x5f9248, 0x6a9c52], a: [0xc8482e, 0xb83c30], fl: [0xd8429a, 0xc83890], ft: [3.6, 6], die: true, w: 0xa04438 }),
  coneflower: P('Pale purple coneflower', 'Echinacea pallida', ['stalks', { n: 5, h: 0.85, leaf: 2, head: 'droop', hs: 0.13 }], 'Petals hanging like wet socks.', { c: [0x6a924a, 0x749c54], a: [0x8a7848], fl: [0xe0a0c4, 0xd890b8], ft: [3, 5], die: true }),
  compassplant: P('Compass plant', 'Silphium laciniatum', ['stalks', { n: 3, h: 2, leaf: 4, head: 'daisy', hs: 0.13, per: 4, base: 5 }], 'The leaves stand north and south. It can live a hundred years.', { c: [0x64904a, 0x6e9a54], a: [0xa8904c, 0x988244], fl: [0xf4c81e], ft: [3.6, 6], keep: true }),
  blazingstar: P('Blazing star', 'Liatris pycnostachya', ['stalks', { n: 5, h: 1, leaf: 4, head: 'spire', hs: 0.42 }], 'Purple candles that light from the top down.', { c: [0x6f9a4e, 0x7aa458], a: [0xa08a50], fl: [0xa84cc0, 0xb85ccc], ft: [4, 5.8], die: true }),
  bergamot: P('Wild bergamot', 'Monarda fistulosa', ['stalks', { n: 7, h: 0.8, leaf: 4, head: 'ball', hs: 0.1 }], 'A lavender firework that smells of pizza and tea.', { c: [0x6a9450, 0x749e5a], a: [0x9a8450], fl: [0xb48ad0, 0xa87ac8], ft: [3.6, 5.6], die: true }),
  foxglove: P('Foxglove', 'Digitalis purpurea', ['stalks', { n: 3, h: 1.15, leaf: 2, head: 'spire', hs: 0.5, base: 6 }], 'Bees go right in and shut the door. Look, don\'t taste: it stops hearts.', { c: [0x64904c, 0x6e9a56], a: [0x9a8a54], fl: [0xc85a9c, 0xd870ac, 0xf4e4ec], ft: [2.8, 4.6], die: true }),
  thistle: P('Thistle', 'Cirsium vulgare', ['stalks', { n: 4, h: 1, leaf: 6, head: 'thistle', hs: 0.1 }], 'The national flower of not being trodden on.', { c: [0x6a8a58, 0x749462], a: [0x9a8a62], fl: [0xb03fa0, 0xa038a0], ft: [3.8, 6.4], die: true }),
  gentianyellow: P('Great yellow gentian', 'Gentiana lutea', ['stalks', { n: 2, h: 1.1, leaf: 6, head: 'whorls', hs: 0.5, base: 5, wide: 2.2 }], 'The bitter in the bitters.', { c: [0x6a9c52, 0x74a65c], a: [0xc8a850, 0xb89844], fl: [0xf0d030], ft: [3.4, 5.2], die: true }),
  monkshood: P('Monkshood', 'Aconitum napellus', ['stalks', { n: 4, h: 1.1, leaf: 5, head: 'spire', hs: 0.36 }], 'Blue hoods by the stream. The most poisonous thing on the hill: hands in pockets.', { c: [0x4f8440, 0x598e4a], a: [0x9a8a48], fl: [0x4038b0, 0x5048c4], ft: [3.8, 6], die: true }),
  poppymat: P('Douglas iris', 'Iris douglasiana', ['reeds', { n: 9, h: 0.42, wid: 0.045, heads: 4, head: 'iris' }], 'Lilac flags on the headland.', { c: [0x5f9048, 0x6a9a52], ever: true, fl: [0x8a78d0, 0xa894e0], ft: [0.4, 2.8] }),
  mulesears: P('Mule\'s ears', 'Wyethia amplexicaulis', ['leaves', { n: 8, len: 0.42, wid: 0.13, lift: 0.8, suns: 3 }], 'Leaves the size and shape you\'d think, with sunflowers.', { c: [0x5f9a48, 0x6aa452], a: [0xb08a4a, 0xa07c40], fl: [0xf6c420], ft: [2, 4], die: true }),
  paintbrush: P('Indian paintbrush', 'Castilleja miniata', ['stalks', { n: 6, h: 0.4, leaf: 3, head: 'brush', hs: 0.1 }], 'Dipped in red paint. It borrows its dinner from next door\'s roots.', { c: [0x6a8f52, 0x74995c], a: [0x9a8450], fl: [0xe0391f, 0xf0602a], ft: [2.4, 5.4], die: true }),
  columbine: P('Columbine', 'Aquilegia coerulea', ['stalks', { n: 6, h: 0.5, leaf: 3, head: 'daisy', hs: 0.065 }], 'Blue and white, with spurs, like something off a hat.', { c: [0x6a9c62, 0x74a66c], a: [0xb8a058], fl: [0x7a92e0, 0xf4f4f8], ft: [2.6, 5], die: true }),
  bearGrass: P('Cow parsnip', 'Heracleum maximum', ['umbrellas', { n: 5, h: 1.3, r: 0.24, sides: 7, tilt: 0.1, bloom: true, base: 5 }], 'A plate of white on a hollow pole. The sap burns in sunlight.', { c: [0x5f9a44, 0x6aa44e], a: [0xb09c58], fl: [0xf6f4ea], ft: [2.6, 4.8], w: 0x6f9a4c, die: true }),
  asphodel: P('Asphodel', 'Asphodelus ramosus', ['stalks', { n: 3, h: 1, leaf: 0, head: 'spire', hs: 0.4, base: 9, thin: true }], 'What grows in the fields of the dead, and rather nicely.', { c: [0x6f9a64, 0x7aa46e], a: [0xb0a06a], fl: [0xf8f2ee], ft: [0, 2.4], die: true }),
  acanthus: P('Bear\'s breeches', 'Acanthus mollis', ['stalks', { n: 3, h: 1.05, leaf: 0, head: 'spire', hs: 0.5, base: 8, wide: 1.9 }], 'The leaf on top of every Corinthian column.', { c: [0x3f7f38, 0x498a42], fl: [0xe4d4e4, 0xd0b4cc], ft: [2, 4.4], a: [0x6a7a40], ever: true }),
  fennel: P('Wild fennel', 'Foeniculum vulgare', ['umbrellas', { n: 5, h: 1.35, r: 0.15, sides: 6, tilt: 0.12, bloom: true, base: 6, feather: true }], 'Liquorice on the breeze. The pollen is worth more than the bike.', { c: [0x86ac52, 0x92b65c], a: [0xb8a458], fl: [0xe6cc30], ft: [3, 6.4], w: 0x86ac52 }),
  higanbana: P('Red spider lily', 'Lycoris radiata', ['stalks', { n: 6, h: 0.5, leaf: 0, head: 'spider', hs: 0.16 }], 'Higanbana. Up on the equinox with no leaves at all, along the paddies and the graves.', { c: [0x5f9a48], a: [0x5f9a48], fl: [0xe0202c, 0xd01828], ft: [5.7, 7.2], die: true, w: 0x7a9a4c }),
  fukibutter: P('Fuki', 'Petasites japonicus', ['umbrellas', { n: 6, h: 0.5, r: 0.3, sides: 7, tilt: 0.12 }], 'Butterbur. A frog\'s umbrella, and a very bitter tempura.', { c: [0x6faa4a, 0x7ab454], a: [0xb0a852], w: 0x8ab05a, die: true }),
  ginger: P('Kāhili ginger', 'Hedychium gardnerianum', ['stalks', { n: 6, h: 1.4, leaf: 8, head: 'brush', hs: 0.3, wide: 1.9 }], 'Gorgeous, and a thug: somebody brought it for a garden.', { c: [0x4f9a42, 0x5aa44c], ever: true, fl: [0xf6d040, 0xf0a030], ft: [0, 12] }),
  heliconia: P('Lobster claw', 'Heliconia rostrata', ['leaves', { n: 6, len: 1, wid: 0.26, lift: 1.4, stalk: 0.5, claws: 3 }], 'Red and yellow claws hung on a string.', { c: [0x3f9040, 0x4a9a4a], ever: true, fl: [0xe0301f, 0xf0c02a], ft: [0, 12], w: 0x5a8a44 }),
  ti: P('Kī', 'Cordyline fruticosa', ['palmlet', { n: 11, h: 0.8, len: 0.6, wid: 0.13 }], 'Planted at the corners of a house for luck. Wraps dinner, too.', { c: [0x3f9040, 0x9a2f48, 0x4c9a48], ever: true, w: 0x8a7a66 }),
  banana: P('Banana', 'Musa', ['palmlet', { n: 8, h: 1.7, len: 1.5, wid: 0.42, bunch: true }], 'Maiʻa. The world\'s biggest herb, tattered by the trade winds.', { c: [0x6ab044, 0x76ba4e], ever: true, w: 0x9aa054, fr: [0xf0d040, 0xa0b848], fm: [0, 12] }),
  screwpine: P('Hala', 'Pandanus tectorius', ['palmlet', { n: 13, h: 1.6, len: 1, wid: 0.09, stilts: 5, bunch: true }], 'It stands on stilts. The leaves make mats and hats.', { c: [0x64984a, 0x6ea254], ever: true, w: 0x9a8c78, fr: [0xe08030], fm: [0, 12] }),
  // --- the spring floor
  trillium: P('Painted trillium', 'Trillium undulatum', ['clover', { n: 5, r: 0.3, h: 0.24, dots: 4, big: 2.6, three: true }], 'Three leaves, three petals, seven years to the first one. Leave it be.', { c: [0x4c8a42, 0x56944c], a: [0xa89a50], fl: [0xf8f4f4, 0xf2d6de], ft: [1.4, 2.8], die: true }),
  mayapple: P('Mayapple', 'Podophyllum peltatum', ['umbrellas', { n: 7, h: 0.34, r: 0.2, sides: 7, tilt: 0.1 }], 'A crowd of green umbrellas, up in one week in April.', { c: [0x5fa046, 0x6aaa50], a: [0xc8b850], w: 0x8ab068, die: true }),
  ramps: P('Ramps', 'Allium tricoccum', ['leaves', { n: 9, len: 0.24, wid: 0.09, lift: 0.7 }], 'Wild leeks. You smell the hillside before you see it.', { c: [0x5aa848, 0x65b252], a: [0xb8b050], w: 0xb04a5a, die: true }),
  ladyslipper: P('Pink lady\'s slipper', 'Cypripedium acaule', ['stalks', { n: 3, h: 0.34, leaf: 0, head: 'slipper', hs: 0.09, base: 4, wide: 1.6 }], 'An orchid in the pine needles. It needs its own fungus, so it can\'t be moved. Don\'t.', { c: [0x5a9446, 0x659e50], a: [0xb0a052], fl: [0xe08ab0, 0xd878a4], ft: [2, 3.4], die: true }),
  jackpulpit: P('Jack-in-the-pulpit', 'Arisaema triphyllum', ['umbrellas', { n: 4, h: 0.42, r: 0.2, sides: 3, tilt: 0.1 }], 'Jack is in there. Lift the lid and look.', { c: [0x5a9a44, 0x65a44e], a: [0xb8a850], w: 0x6a7a48, fr: [0xe0301e], fm: [5.5, 7.4], die: true }),
  clubmoss: P('Princess pine', 'Dendrolycopodium obscurum', ['cones', { n: 7, h: 0.2, r: 0.07, spread: 0.36 }], 'A forest for ants. Its great-grandparents were ninety feet tall and became coal.', { c: [0x35703a, 0x3f7a44], ever: true }),
  ghostpipe: P('Ghost pipe', 'Monotropa uniflora', ['toadstools', { n: 6, r: 0.03, h: 0.16, cap: 'pipe' }], 'White as wax: a flower with no green in it, living off a mushroom that lives off a tree.', { c: [0xf0ece6], a: [0x3a302c], fixed: true, seen: [3.4, 6.4], stem: 0xf4f0ea }),
  redwoodsorrel: P('Redwood sorrel', 'Oxalis oregana', ['clover', { n: 14, r: 0.5, h: 0.12, dots: 5, big: 1.4, three: true }], 'Shamrocks that fold up when the sun hits them.', { c: [0x5a9a48, 0x65a452, 0x4f8c40], ever: true, fl: [0xf4d8e4], ft: [0, 5] }),
  wildginger: P('Wild ginger', 'Asarum caudatum', ['clover', { n: 9, r: 0.38, h: 0.1 }], 'Hearts, flat on the ground, hiding a flower like a small brown bat.', { c: [0x3f7f3e, 0x498a48], ever: true }),
  bluebell: P('Bluebell', 'Hyacinthoides non-scripta', ['stalks', { n: 8, h: 0.32, leaf: 0, head: 'spire', hs: 0.14, base: 6, thin: true }], 'For two weeks in May the wood\'s floor is the sky.', { c: [0x5a9a4c, 0x65a456], a: [0xb0a860], fl: [0x4f5cd0, 0x5f6cdc], ft: [1.2, 3], die: true }),
  wildgarlic: P('Wild garlic', 'Allium ursinum', ['leaves', { n: 9, len: 0.24, wid: 0.08, lift: 0.6, puffs: 3 }], 'Ramsons. White stars, and the whole wood smells like lunch.', { c: [0x55a046, 0x60aa50], a: [0xb8b058], fl: [0xf8f8f4], ft: [1, 3], die: true }),
  edelweiss: P('Edelweiss', 'Leontopodium nivale', ['stalks', { n: 6, h: 0.17, leaf: 2, head: 'daisy', hs: 0.05 }], 'Fuzzy white stars in the rocks. Young men used to fall off cliffs for these.', { c: [0x9aa88a, 0xa4b294], a: [0xb0a888], fl: [0xf2f2e8], ft: [3.4, 6], die: true }),
  katakuri: P('Dogtooth violet', 'Erythronium japonicum', ['stalks', { n: 5, h: 0.2, leaf: 0, head: 'droop', hs: 0.09, base: 5, wide: 1.5 }], 'Katakuri: petals bent right back, gone in ten days.', { c: [0x6a9a5a, 0x74a464], a: [0xb0a860], fl: [0xc070c8, 0xb862c0], ft: [0.6, 2], die: true }),
  silversword: P('Silversword', 'Argyroxiphium sandwicense', ['rosette', { n: 26, len: 0.36, wid: 0.045, lift: 0.8 }], 'ʻĀhinahina. A silver ball on red cinder; it blooms once, after fifty years, and that is that.', { c: [0xc4d0d0, 0xd0dada], ever: true }),
  // --- the dry country
  pricklypear: P('Prickly pear', 'Opuntia engelmannii', ['pads', { n: 8, r: 0.2, dots: 9, big: 2 }], 'Flat pads, yellow flowers, magenta fruit. Use tongs.', { c: [0x6f9a58, 0x7aa462, 0x64904f], ever: true, fl: [0xf2d034, 0xf0a040], ft: [1.6, 3.2], fr: [0xb01f58, 0xc02c66], fm: [4.5, 7.5] }),
  barrelcactus: P('Barrel cactus', 'Ferocactus wislizeni', ['barrel', { h: 0.62, r: 0.27, dots: 8, big: 1.7 }], 'Leans south. A free compass, with hooks.', { c: [0x6a8f50, 0x74995a], ever: true, w: 0xc08a5a, fl: [0xf08a2a, 0xf0b030], ft: [4, 6.5], fr: [0xe8d040], fm: [6.5, 12] }),
  hedgehog: P('Claret cup', 'Echinocereus triglochidiatus', ['barrels', { n: 7, h: 0.22, r: 0.09, dots: 9, big: 2.4 }], 'A pile of hedgehogs, then one day in May a pile of scarlet cups.', { c: [0x6a8f58, 0x749962], ever: true, fl: [0xe0281e, 0xe83c24], ft: [1, 3] }),
  beavertail: P('Beavertail cactus', 'Opuntia basilaris', ['pads', { n: 7, r: 0.17, dots: 9, big: 2.6 }], 'Blue-grey pads with no spines to speak of, only a hundred thousand hairs. Flowers pinker than anything.', { c: [0x8a9c98, 0x94a6a2, 0x9a94a8], ever: true, fl: [0xe83a94, 0xf04aa0], ft: [0.4, 2.6] }),
  silvercholla: P('Silver cholla', 'Cylindropuntia echinocarpa', ['cholla', { h: 1.35, n: 9 }], 'Lit from behind it glows like a lamp. Admire it from there.', { c: [0xd8cf98, 0xc8c088], ever: true, w: 0x5a4c3c, fl: [0xd8d060], ft: [1.4, 2.8] }),
  organpipe: P('Organ pipe cactus', 'Stenocereus thurberi', ['barrels', { n: 11, h: 1.7, r: 0.13, dots: 8, big: 1.6 }], 'All the arms and none of the trunk. The bats play it at night.', { c: [0x5f8a4c, 0x6a9456], ever: true, fl: [0xf4e4ea], ft: [2, 4] }),
  creosote: P('Creosote bush', 'Larrea tridentata', ['open', { w: 0.95, h: 1.45, stems: 7, n: 7, dots: 14, big: 1.1 }], 'The smell of rain in the desert is this, and nothing else.', { c: [0x7a8a3c, 0x869646], ever: true, w: 0x4a4038, fl: [0xf2d23a], ft: [0.6, 3] }),
  blackbrush: P('Blackbrush', 'Coleogyne ramosissima', ['shrub', { w: 0.55, h: 0.55, n: 5 }], 'Grey and small and in no hurry. This one may have watched the first wagons.', { c: [0x7a7a66, 0x868672], ever: true, w: 0x3a342e }),
  mojaveyucca: P('Mojave yucca', 'Yucca schidigera', ['rosette', { n: 20, len: 0.8, wid: 0.06, lift: 0.8, mast: 1.4, bells: true }], 'Bayonets with curly threads. Someone made rope of those, and sandals of the rope.', { c: [0x8a9a4e, 0x96a65a], ever: true, w: 0x8a7a54, fl: [0xf6f0de], ft: [1, 2.8] }),
  cholla: P('Teddy bear cholla', 'Cylindropuntia bigelovii', ['cholla', { h: 1.25, n: 9 }], 'It looks huggable. It is not. It does not even need you to touch it.', { c: [0xd0c88a, 0xc4bc7c], ever: true, w: 0x5a4636 }),
  ocotillo: P('Ocotillo', 'Fouquieria splendens', ['wands', { n: 9, h: 2.6, lean: 0.75 }], 'Dead sticks, until it rains. Then leaves in two days, and a red flame on every tip.', { c: [0x7f9a4c, 0x8aa456], ever: true, w: 0x8a7a66, fl: [0xe0402a], ft: [0.4, 3] }),
  agave: P('Century plant', 'Agave parryi', ['rosette', { n: 17, len: 0.5, wid: 0.15, lift: 0.55, mast: 2.6 }], 'Waits twenty-five years, sends up a mast, and dies of it.', { c: [0x86a48e, 0x90ae98], ever: true, w: 0x8a8a54, fl: [0xf0c83a], ft: [2.4, 5] }),
  yucca: P('Banana yucca', 'Yucca baccata', ['rosette', { n: 19, len: 0.6, wid: 0.055, lift: 0.75, bells: true }], 'Bayonets round a candle of cream bells.', { c: [0x86a066, 0x90aa70], ever: true, w: 0xa8a070, fl: [0xf6f0dc], ft: [1, 3] }),
  brittlebush: P('Brittlebush', 'Encelia farinosa', ['shrub', { w: 0.6, h: 0.55, n: 5, dots: 18, big: 2, above: true }], 'A silver cushion holding a whole bunch of daisies over its head.', { c: [0xa8b69a, 0xb2c0a4], ever: true, w: 0x9a8a6a, fl: [0xf6cc20], ft: [0, 2.8] }),
  globemallow: P('Desert globemallow', 'Sphaeralcea ambigua', ['stalks', { n: 8, h: 0.7, leaf: 4, head: 'spire', hs: 0.24 }], 'Apricot. Exactly apricot.', { c: [0x94a47c, 0x9eae86], ever: true, fl: [0xf0743a, 0xf4844a], ft: [0.4, 4] }),
  fanpalm: P('California fan palm', 'Washingtonia filifera', ['fans', { h: 2.6, n: 11, r: 0.62 }], 'In a skirt of its own dead leaves. If you see one, there\'s water.', { c: [0x6a9a48, 0x76a452], ever: true, w: 0xa08a68 }),
  // --- Mango Cay, Pinch Flats and the lee shore
  palmetto: P('Saw palmetto', 'Serenoa repens', ['fans', { h: 0.25, n: 9, r: 0.42 }], 'A knee-high palm with a saw on every stalk.', { c: [0x6f9a50, 0x7aa45a], ever: true, w: 0x8a7a5a }),
  beachmorning: P('Beach morning glory', 'Ipomoea pes-caprae', ['clover', { n: 13, r: 0.7, h: 0.08, dots: 6, big: 2.6 }], 'Pōhuehue. Runs down to the tide and stops there with its flowers open.', { c: [0x5fa04a, 0x6aaa54], ever: true, fl: [0xd070c0, 0xe08acc], ft: [0, 12] }),
  bougainvillea: P('Bougainvillea', 'Bougainvillea spectabilis', ['shrub', { w: 1.1, h: 1.5, n: 5, dots: 34, big: 2 }], 'Paper flowers over any wall that will hold still. Thorns underneath.', { c: [0x4f8a40, 0x5a944a], ever: true, fl: [0xe0309a, 0xe85a30, 0xd838b0], ft: [0, 12] }),
  // --- the little islands of moss under a tree
  pitcherplant: P('Pitcher plant', 'Sarracenia purpurea', ['leaves', { n: 8, len: 0.24, wid: 0.12, lift: 0.55, hood: 1 }], 'A jug of rainwater with a landing strip. The fly thinks it was a good idea.', { c: [0x8a3a3e, 0x6f8a3c, 0x9a4644], ever: true, fl: [0x8a2430], ft: [2.8, 4.4] }),
  leatherleaf: P('Leatherleaf', 'Chamaedaphne calyculata', ['shrub', { w: 0.5, h: 0.6, n: 4, dots: 12 }], 'The brown-green edge of every bog. Step past it and the ground gives.', { c: [0x6a7a44, 0x74844c], a: [0x8a5a3a, 0x7e5036], ever: true, w: 0x5a4636, fl: [0xf8f4ee], ft: [1, 2.4] }),
  sundew: P('Round-leaved sundew', 'Drosera rotundifolia', ['clover', { n: 9, r: 0.2, h: 0.05, dots: 0 }], 'Red spoons with a drop of glue on every hair.', { c: [0xc83a34, 0xb8442e], die: true }),
  sphagnum: P('Sphagnum', 'Sphagnum', ['mat', { r: 0.75, h: 0.16, n: 6, dots: 0 }], 'Peat moss, lime and wine-red. Lie down on it: it is a wet mattress ten feet thick.', { c: [0x9ab84a, 0xa8443e, 0xb8c45a, 0x86a844], ever: true }),
  moss: P('Moss', 'Polytrichum', ['mat', { r: 0.5, h: 0.09, n: 5 }], 'Get your face right down to it. It is a forest.', { c: [0x5f9a3a, 0x6aa444, 0x548c34], ever: true }),
  reindeer: P('Reindeer lichen', 'Cladonia rangiferina', ['mat', { r: 0.42, h: 0.12, n: 6 }], 'Grey-green sponge. Crunches in August, squeaks after rain.', { c: [0xc4ccb4, 0xced6be], ever: true }),
  // --- toadstools to look at (what can be eaten is in forage.js)
  flyagaric: P('Fly agaric', 'Amanita muscaria', ['toadstools', { n: 3, r: 0.13, h: 0.2, cap: 'dome', spots: 6 }], 'The one from the storybook. Red, spotted, and not for you.', { c: [0xd8281c, 0xe03a20], fixed: true, seen: [5.4, 8.6], stem: 0xf4efe2, spot: 0xf8f4ea, poison: true }),
  destroyingangel: P('Destroying angel', 'Amanita bisporigera', ['toadstools', { n: 2, r: 0.09, h: 0.2, cap: 'dome' }], 'Pure white, very lovely, no second chances.', { c: [0xf8f6ee], fixed: true, seen: [4, 7.4], stem: 0xf8f6ee, poison: true }),
  jackolantern: P('Jack-o\'-lantern', 'Omphalotus illudens', ['toadstools', { n: 9, r: 0.1, h: 0.17, cap: 'funnel' }], 'A bunch of orange from one stump, with sharp gills: not a chanterelle. They say it glows.', { c: [0xf08a20, 0xe87c1c], fixed: true, seen: [5, 8], stem: 0xe09030, poison: true }),
  inkycap: P('Mica cap', 'Coprinellus micaceus', ['toadstools', { n: 11, r: 0.045, h: 0.11, cap: 'cone' }], 'A hundred bells round a stump that turn to ink by teatime.', { c: [0xc8a068, 0xb89058], fixed: true, seen: [1, 8.4], stem: 0xf0e8d8 }),
  turkeytail: P('Turkey tail', 'Trametes versicolor', ['fungalog', { r: 0.12, long: 1.1, n: 8, bands: [0x8a6a4a, 0xc8b090, 0x5a6a78] }], 'Stripes of brown, cream and blue up a dead log, all year.', { c: [0x8a6a4a], fixed: true, seen: ALL, stem: 0x5a4636 }),
  waxcap: P('Scarlet waxcap', 'Hygrocybe coccinea', ['toadstools', { n: 6, r: 0.045, h: 0.07, cap: 'dome' }], 'Wet red beads in short old grass, which is how you know it is old grass.', { c: [0xe02c1a, 0xf0581c], fixed: true, seen: [5.4, 9], stem: 0xf0a030 }),
  parasolcap: P('Blue milk cap', 'Lactarius indigo', ['toadstools', { n: 4, r: 0.09, h: 0.08, cap: 'funnel' }], 'Indigo. Cut it and it bleeds blue. Nobody made this up.', { c: [0x4a68a8, 0x5a78b8], fixed: true, seen: [4, 7.4], stem: 0x7088b8 }),
  redclub: P('Eyelash cup', 'Scutellinia scutellata', ['fungalog', { r: 0.1, long: 0.9, n: 9, bands: [0xe0381c, 0xe8502a, 0xd02a18], cups: true }], 'Little red saucers with black eyelashes, on something soggy.', { c: [0xe0381c], fixed: true, seen: [1, 9], stem: 0x4a3a2c }),
  veiled: P('Bridal veil stinkhorn', 'Phallus indusiatus', ['toadstools', { n: 2, r: 0.075, h: 0.24, cap: 'veil' }], 'A lace skirt. It smells like a drain, so stay upwind.', { c: [0x7a6a48], fixed: true, seen: ALL, stem: 0xf8f6f0, spot: 0xf6f4ec }),
};
// The wildflowers flowers.js draws, by its own names for them.
export const FLOWERS = {
  violet: ['Common blue violet', 'Viola sororia'], bluet: ['Bluets', 'Houstonia caerulea'], dandelion: ['Dandelion', 'Taraxacum officinale'], trillium: ['White trillium', 'Trillium grandiflorum'],
  daisy: ['Oxeye daisy', 'Leucanthemum vulgare'], susan: ['Black-eyed Susan', 'Rudbeckia hirta'], clover: ['Red clover', 'Trifolium pratense'], chicory: ['Chicory', 'Cichorium intybus'],
  buttercup: ['Meadow buttercup', 'Ranunculus acris'], gentian: ['Spring gentian', 'Gentiana verna'], edelweiss: ['Edelweiss', 'Leontopodium nivale'], alpenrose: ['Alpenrose', 'Rhododendron ferrugineum'],
  arnica: ['Arnica', 'Arnica montana'], poppy: ['California poppy', 'Eschscholzia californica'], lupine: ['Lupine', 'Lupinus'], mustard: ['Wild mustard', 'Sinapis arvensis'], redpoppy: ['Common poppy', 'Papaver rhoeas'],
  lavender: ['Lavender', 'Lavandula angustifolia'], sunflower: ['Sunflower', 'Helianthus annuus'], cornflower: ['Cornflower', 'Centaurea cyanus'], marigold: ['Desert marigold', 'Baileya multiradiata'],
  mallow: ['Globemallow', 'Sphaeralcea'], verbena: ['Sand verbena', 'Abronia villosa'], primrose: ['Evening primrose', 'Oenothera deltoides'], iris: ['Japanese iris', 'Iris ensata'], azalea: ['Azalea', 'Rhododendron indicum'],
  lily: ['Tiger lily', 'Lilium lancifolium'], cosmos: ['Cosmos', 'Cosmos bipinnatus'], hibiscus: ['Hibiscus', 'Hibiscus rosa-sinensis'], plumeria: ['Plumeria', 'Plumeria rubra'], seathrift: ['Sea thrift', 'Armeria maritima'], iceplant: ['Ice plant', 'Carpobrotus chilensis'],
};

// ---- Countries: what each kind of place grows ----
// pines, leafy: the trees that stand where the map has a conifer or a broadleaf; wet: the broadleaves by water. Then what each of world.js's
// kinds of low plant is here (ROLES). A name said twice is twice as common.
export const ROLES = ['fern', 'blueberry', 'laurel', 'witchhazel', 'swampshrub', 'cattail', 'sedge', 'goldenrod', 'scruboak', 'bush', 'under', 'floor', 'toadstool'];
const C = (pines, leafy, wet, low) => ({ pines, leafy, wet, low });
const NE = C(['whitepine', 'whitepine', 'hemlock', 'redspruce', 'balsam'], ['redoak', 'sugarmaple', 'redmaple', 'beech', 'whiteoak', 'yellowbirch', 'hickory', 'paperbirch', 'shadtree'], ['redmaple', 'blackwillow', 'elm', 'redmaple'], {
  fern: ['hayfern', 'cinnamonfern', 'christmasfern', 'ladyfern', 'hayfern', 'maidenhair'], blueberry: ['blueberry', 'huckleberry', 'blueberry', 'sweetfern', 'bunchberry', 'wintergreen'], laurel: ['mtnlaurel', 'mtnlaurel', 'rosebay'], witchhazel: ['witchhazel', 'spicebush', 'hobblebush', 'stripedmaple', 'dogwood'],
  swampshrub: ['highbush', 'pepperbush', 'buttonbush', 'winterberry', 'redosier'], cattail: ['cattail', 'cattail', 'blueflag', 'pickerel'], sedge: ['pasedge', 'pasedge', 'trillium', 'mayapple', 'bluestem'], goldenrod: ['goldenrod', 'aster', 'milkweed', 'bluestem', 'joepye', 'queenanne'], scruboak: ['scruboak', 'juniperbush', 'sheeplaurel', 'blueberry'],
  bush: ['arrowwood', 'hazelnut', 'sumac', 'raspberry', 'blackberry', 'elderberry'], under: ['dogwood', 'shadbush', 'stripedmaple', 'witchhazel', 'shadbush'], floor: ['ladyslipper', 'clubmoss', 'jackpulpit', 'moss', 'christmasfern', 'skunkcabbage', 'ghostpipe', 'reindeer'], toadstool: ['flyagaric', 'turkeytail', 'jackolantern', 'inkycap', 'destroyingangel', 'parasolcap', 'redclub'],
});
const like = (c, more) => C(more.pines ?? c.pines, more.leafy ?? c.leafy, more.wet ?? c.wet, { ...c.low, ...more.low });
const BARRENS = like(NE, { pines: ['pitchpine', 'pitchpine', 'whitepine', 'redcedar'], leafy: ['whiteoak', 'redoak', 'redmaple', 'shadtree', 'paperbirch'], wet: ['redmaple', 'blackwillow'], low: {
  fern: ['bracken', 'hayfern', 'cinnamonfern'], blueberry: ['blueberry', 'huckleberry', 'cranberry', 'sweetfern', 'kinnikinnick'], laurel: ['bayberry', 'sheeplaurel', 'mtnlaurel'], witchhazel: ['beachplum', 'shadbush', 'sumac'], sedge: ['pasedge', 'bluestem', 'marram'], goldenrod: ['goldenrod', 'bluestem', 'aster', 'marram', 'milkweed'],
  bush: ['beachrose', 'bayberry', 'beachplum', 'blackberry', 'arrowwood'], under: ['shadbush', 'crabapple', 'sumac'], floor: ['ladyslipper', 'reindeer', 'wintergreen', 'moss', 'wildstrawberry'], toadstool: ['flyagaric', 'turkeytail', 'parasolcap', 'inkycap'] } });
const SPRUCE = like(NE, { leafy: ['yellowbirch', 'beech', 'paperbirch', 'sugarmaple', 'redmaple'], pines: ['hemlock', 'hemlock', 'redspruce', 'whitepine', 'balsam'], low: { blueberry: ['bunchberry', 'wintergreen', 'lingonberry', 'blueberry'], laurel: ['rosebay', 'mtnlaurel'], witchhazel: ['hobblebush', 'stripedmaple', 'witchhazel'], floor: ['moss', 'clubmoss', 'ghostpipe', 'christmasfern', 'jackpulpit'] } });
const SWAMP = like(NE, { pines: ['tamarack', 'tamarack', 'hemlock', 'whitepine'], leafy: ['redmaple', 'redmaple', 'yellowbirch', 'elm'], low: { fern: ['cinnamonfern', 'ladyfern'], sedge: ['skunkcabbage', 'pasedge', 'blueflag'], floor: ['skunkcabbage', 'moss', 'jackpulpit'], bush: ['winterberry', 'highbush', 'redosier', 'elderberry'] } });
const MIDWEST = like(NE, { pines: ['whitepine', 'redcedar', 'whitepine'], leafy: ['sugarmaple', 'basswood', 'buroak', 'hickory', 'redoak', 'walnut', 'paperbirch', 'elm'], wet: ['blackwillow', 'cottonwood', 'elm', 'redmaple'], low: {
  fern: ['maidenhair', 'ladyfern', 'cinnamonfern'], blueberry: ['raspberry', 'wildstrawberry', 'mayapple'], laurel: ['hazelnut', 'arrowwood', 'juniperbush'], witchhazel: ['witchhazel', 'redbud', 'wildplum', 'dogwood'], swampshrub: ['redosier', 'buttonbush', 'elderberry', 'winterberry'], sedge: ['pasedge', 'mayapple', 'trillium', 'bluebell'],
  goldenrod: ['goldenrod', 'bergamot', 'milkweed', 'coneflower', 'aster', 'bigbluestem', 'joepye'], scruboak: ['juniperbush', 'sumac', 'hazelnut'], bush: ['hazelnut', 'blackberry', 'sumac', 'elderberry', 'raspberry'], under: ['redbud', 'wildplum', 'dogwood', 'shadbush'], floor: ['ramps', 'jackpulpit', 'trillium', 'moss', 'wildginger', 'skunkcabbage'], toadstool: ['turkeytail', 'inkycap', 'redclub', 'jackolantern', 'flyagaric'] } });
const PRAIRIE = like(MIDWEST, { pines: ['redcedar'], leafy: ['buroak', 'buroak', 'whiteoak', 'hickory'], low: { sedge: ['bluestem', 'coneflower', 'bluegrama'], goldenrod: ['bigbluestem', 'compassplant', 'blazingstar', 'coneflower', 'bluestem', 'bergamot', 'goldenrod'], bush: ['wildplum', 'sumac', 'hazelnut', 'blackberry'], under: ['wildplum', 'crabapple'], floor: ['wildstrawberry', 'bluestem', 'blazingstar'] } });
const ROCKIES = C(['bluespruce', 'douglasfir', 'ponderosa', 'ponderosa', 'bluespruce'], ['aspen', 'aspen', 'aspen', 'gambeloak', 'aspen'], ['cottonwood', 'aspen', 'blackwillow'], {
  fern: ['bracken', 'ladyfern', 'deerfern'], blueberry: ['kinnikinnick', 'bilberry', 'wildstrawberry', 'thimbleberry'], laurel: ['juniperbush', 'sagebrush', 'juniperbush'], witchhazel: ['serviceberry', 'currant', 'serviceberry'], swampshrub: ['redosier', 'scrubwillow', 'currant'], cattail: ['cattail', 'horsetail', 'bulrush'], sedge: ['bluegrama', 'columbine', 'wildstrawberry', 'pasedge'], goldenrod: ['paintbrush', 'mulesears', 'fireweed', 'bluegrama', 'bearGrass'],
  scruboak: ['kinnikinnick', 'juniperbush', 'rabbitbrush'], bush: ['serviceberry', 'thimbleberry', 'raspberry', 'currant', 'hawthornbush'], under: ['serviceberry', 'serviceberry', 'wildplum'], floor: ['columbine', 'kinnikinnick', 'moss', 'bunchberry', 'reindeer'], toadstool: ['flyagaric', 'inkycap', 'turkeytail', 'flyagaric'],
});
const ALPS = C(['norwayspruce', 'norwayspruce', 'norwayspruce', 'larch', 'arolla'], ['europeanbeech', 'sycamoremaple', 'rowan', 'silverbirch', 'sycamoremaple'], ['redalder', 'silverbirch', 'blackwillow'], {
  fern: ['ladyfern', 'bracken', 'deerfern'], blueberry: ['bilberry', 'lingonberry', 'bilberry', 'heather'], laurel: ['alpenrose', 'juniperbush', 'greenalder'], witchhazel: ['greenalder', 'hazelwood', 'elderberry'], swampshrub: ['greenalder', 'scrubwillow'], cattail: ['bulrush', 'yellowflag', 'horsetail', 'bogcotton'], sedge: ['pasedge', 'wildstrawberry', 'edelweiss', 'wildgarlic'], goldenrod: ['gentianyellow', 'monkshood', 'fireweed', 'thistle', 'columbine'],
  scruboak: ['dwarfpine', 'alpenrose', 'juniperbush'], bush: ['raspberry', 'elderberry', 'alpenrose', 'hawthornbush', 'greenalder'], under: ['hazelwood', 'greenalder', 'elderberry'], floor: ['moss', 'wildstrawberry', 'clubmoss', 'lingonberry', 'reindeer'], toadstool: ['flyagaric', 'flyagaric', 'inkycap', 'turkeytail', 'destroyingangel'],
});
const LARCHES = like(ALPS, { pines: ['larch', 'larch', 'larch', 'arolla'] });
const HIGH = like(ALPS, { pines: ['arolla', 'larch', 'norwayspruce'], leafy: ['rowan', 'silverbirch'], low: { fern: ['deerfern', 'ladyfern'], blueberry: ['lingonberry', 'crowberry', 'bilberry'], laurel: ['alpenrose', 'dwarfpine'], witchhazel: ['dwarfpine', 'greenalder'], sedge: ['edelweiss', 'purplemoor', 'thyme'], scruboak: ['dwarfpine', 'dwarfpine', 'alpenrose'], bush: ['dwarfpine', 'alpenrose', 'juniperbush'], under: ['dwarfpine', 'alpenrose'], floor: ['reindeer', 'thyme', 'edelweiss', 'crowberry'], toadstool: ['waxcap', 'flyagaric'] } });
const JAPAN = C(['akamatsu', 'sugi', 'akamatsu', 'akamatsu'], ['momiji', 'momiji', 'keyaki', 'konara', 'ginkgo', 'momiji', 'bamboo'], ['keyaki', 'blackwillow', 'momiji'], {
  fern: ['zenmai', 'bracken', 'ladyfern'], blueberry: ['yamatsutsuji', 'aokiba', 'sasa'], laurel: ['tsubaki', 'aokiba', 'yamatsutsuji'], witchhazel: ['murasaki', 'hagi', 'witchhazel'], swampshrub: ['ajisai', 'hagi', 'scrubwillow'], cattail: ['reed', 'yellowflag', 'cattail', 'blueflag'], sedge: ['sasa', 'katakuri', 'pasedge'], goldenrod: ['susuki', 'susuki', 'higanbana', 'thistle', 'hagi'],
  scruboak: ['yamatsutsuji', 'sasa', 'hagi'], bush: ['ajisai', 'murasaki', 'yamatsutsuji', 'tsubaki', 'sasa'], under: ['tsubaki', 'murasaki', 'dogwood'], floor: ['moss', 'fukibutter', 'sasa', 'higanbana', 'maidenhair'], toadstool: ['flyagaric', 'inkycap', 'turkeytail', 'veiled'],
});
const BIRCHES = like(JAPAN, { pines: ['larch', 'akamatsu'], leafy: ['silverbirch', 'silverbirch', 'silverbirch', 'momiji', 'konara'], low: { floor: ['moss', 'katakuri', 'sasa', 'bunchberry'], under: ['murasaki', 'hazelwood'] } });
const SUGI = like(JAPAN, { pines: ['sugi'], leafy: ['bamboo', 'momiji', 'bamboo'], low: { fern: ['zenmai', 'ladyfern', 'deerfern'], under: ['tsubaki', 'aokiba'], floor: ['moss', 'moss', 'fukibutter', 'maidenhair'] } });
const TEA = like(JAPAN, { pines: ['akamatsu', 'sugi'], leafy: ['bamboo', 'keyaki', 'bamboo', 'momiji'], low: { laurel: ['teabush'], blueberry: ['teabush', 'teabush', 'yamatsutsuji'], bush: ['teabush', 'teabush', 'ajisai'], scruboak: ['teabush'], sedge: ['sasa', 'higanbana', 'pasedge'], goldenrod: ['susuki', 'higanbana', 'hagi'] } });
const REDWOODS = C(['redwood', 'redwood', 'douglasfir', 'sitka'], ['tanoak', 'madrone', 'bigleaf', 'tanoak', 'madrone'], ['redalder', 'bigleaf', 'redalder'], {
  fern: ['swordfern', 'swordfern', 'deerfern', 'ladyfern', 'maidenhair'], blueberry: ['everhuckleberry', 'salal', 'redwoodsorrel'], laurel: ['westrhody', 'salal', 'everhuckleberry'], witchhazel: ['vinemaple', 'hazelwood', 'salmonberry'], swampshrub: ['salmonberry', 'elderberry', 'redosier'], cattail: ['horsetail', 'westskunk', 'bulrush'], sedge: ['redwoodsorrel', 'wildginger', 'trillium', 'redwoodsorrel'], goldenrod: ['foxglove', 'fireweed', 'poppymat', 'bearGrass'],
  scruboak: ['salal', 'manzanita', 'everhuckleberry'], bush: ['thimbleberry', 'salmonberry', 'salal', 'everhuckleberry', 'blackberry'], under: ['vinemaple', 'vinemaple', 'westrhody'], floor: ['redwoodsorrel', 'redwoodsorrel', 'moss', 'deerfern', 'wildginger', 'westskunk'], toadstool: ['turkeytail', 'flyagaric', 'inkycap', 'redclub', 'parasolcap'],
});
const HILLS = C(['graypine', 'douglasfir', 'graypine'], ['coastoak', 'coastoak', 'blueoak', 'buckeye', 'madrone'], ['redalder', 'cottonwood', 'blackwillow'], {
  fern: ['bracken', 'maidenhair', 'swordfern'], blueberry: ['coyotebrush', 'kinnikinnick', 'wildstrawberry'], laurel: ['manzanita', 'toyon', 'manzanita'], witchhazel: ['toyon', 'redbud', 'elderberry'], swampshrub: ['elderberry', 'redosier', 'blackberry'], cattail: ['bulrush', 'cattail', 'yellowmonkey'], sedge: ['deergrass', 'poppymat', 'bluegrama'], goldenrod: ['deergrass', 'fennel', 'thistle', 'deergrass', 'paintbrush'],
  scruboak: ['manzanita', 'coyotebrush', 'scruboak'], bush: ['coyotebrush', 'toyon', 'blackberry', 'manzanita'], under: ['toyon', 'redbud', 'manzanita'], floor: ['deergrass', 'poppymat', 'wildstrawberry', 'moss'], toadstool: ['inkycap', 'turkeytail', 'jackolantern', 'waxcap'],
});
const BLUFF = like(HILLS, { pines: ['montereycypress', 'montereycypress', 'sitka'], leafy: ['coastoak', 'madrone'], low: { blueberry: ['coyotebrush', 'thyme', 'wildstrawberry'], laurel: ['coyotebrush', 'manzanita'], sedge: ['marram', 'poppymat', 'beachmorning'], goldenrod: ['marram', 'poppymat', 'foxglove'], bush: ['coyotebrush', 'salal', 'beachrose'], under: ['toyon', 'manzanita'], floor: ['wildstrawberry', 'poppymat', 'thyme'] } });
const DESERT = C(['pinyon', 'utahjuniper', 'utahjuniper', 'joshua'], ['mesquite', 'paloverde', 'paloverde', 'gambeloak'], ['cottonwood', 'cottonwood', 'mesquite'], {
  fern: ['mormontea', 'brittlebush', 'agave'], blueberry: ['pricklypear', 'hedgehog', 'brittlebush'], laurel: ['sagebrush', 'manzanita', 'rabbitbrush'], witchhazel: ['ocotillo', 'cholla', 'currant'], swampshrub: ['scrubwillow', 'currant', 'rabbitbrush'], cattail: ['bulrush', 'cattail', 'horsetail'], sedge: ['ricegrass', 'bluegrama', 'hedgehog'], goldenrod: ['globemallow', 'ricegrass', 'yucca', 'paintbrush', 'bluegrama'],
  scruboak: ['cholla', 'sagebrush', 'yucca'], bush: ['sagebrush', 'rabbitbrush', 'brittlebush', 'pricklypear', 'mormontea'], under: ['ocotillo', 'cholla', 'agave'], floor: ['barrelcactus', 'hedgehog', 'pricklypear', 'agave', 'yucca'], toadstool: ['hedgehog', 'ricegrass'],
});
const WASH = like(DESERT, { leafy: ['cottonwood', 'cottonwood', 'mesquite'], low: { laurel: ['sagebrush', 'serviceberry'], witchhazel: ['currant', 'serviceberry'], under: ['currant', 'serviceberry'], goldenrod: ['globemallow', 'bluegrama', 'milkweed'] } });
const OASIS = like(DESERT, { pines: ['utahjuniper'], leafy: ['cottonwood', 'mesquite', 'cottonwood'], low: { fern: ['maidenhair', 'horsetail'], blueberry: ['yellowmonkey', 'maidenhair'], laurel: ['fanpalm'], witchhazel: ['fanpalm', 'redbud'], under: ['fanpalm', 'fanpalm', 'redbud'], floor: ['maidenhair', 'yellowmonkey', 'horsetail'], bush: ['fanpalm', 'currant', 'scrubwillow'] } });
const TUSCANY = C(['stonepine', 'italiancypress', 'italiancypress', 'stonepine'], ['holmoak', 'downyoak', 'corkoak', 'holmoak', 'chestnut', 'olive'], ['poplar', 'blackwillow', 'poplar'], {
  fern: ['bracken', 'maidenhair', 'fennel'], blueberry: ['rockrose', 'thyme', 'heather'], laurel: ['lentisk', 'myrtle', 'strawberrytree'], witchhazel: ['strawberrytree', 'broom', 'fig'], swampshrub: ['elderberry', 'blackberry', 'scrubwillow'], cattail: ['reed', 'yellowflag', 'cattail'], sedge: ['asphodel', 'thyme', 'pasedge'], goldenrod: ['fennel', 'asphodel', 'acanthus', 'thistle', 'marram'],
  scruboak: ['rockrose', 'rosemary', 'juniperbush'], bush: ['broom', 'lentisk', 'rosemary', 'myrtle', 'rockrose', 'blackberry'], under: ['strawberrytree', 'fig', 'broom', 'myrtle'], floor: ['acanthus', 'thyme', 'rosemary', 'wildstrawberry', 'moss'], toadstool: ['flyagaric', 'inkycap', 'turkeytail', 'jackolantern'],
});
const GROVES = like(TUSCANY, { pines: ['italiancypress'], leafy: ['olive'] });
const PINETA = like(TUSCANY, { pines: ['stonepine'], leafy: ['holmoak', 'corkoak'], low: { laurel: ['myrtle', 'lentisk'], sedge: ['marram', 'asphodel'], bush: ['myrtle', 'juniperbush', 'rosemary', 'rockrose'] } });
const MOOR = C(['scotspine', 'scotspine', 'redspruce'], ['silverbirch', 'rowan', 'hawthorn', 'silverbirch', 'sessileoak'], ['redalder', 'silverbirch', 'rowan'], {
  fern: ['bracken', 'bracken', 'deerfern'], blueberry: ['heather', 'heather', 'bilberry', 'crowberry', 'bellheather'], laurel: ['heather', 'gorse', 'bellheather'], witchhazel: ['gorse', 'scrubwillow', 'hawthornbush'], swampshrub: ['bogmyrtle', 'scrubwillow', 'bogmyrtle'], cattail: ['reed', 'yellowflag', 'bogcotton', 'bulrush'], sedge: ['purplemoor', 'heather', 'cloudberry', 'purplemoor'], goldenrod: ['purplemoor', 'thistle', 'foxglove', 'bogcotton', 'heather'],
  scruboak: ['heather', 'juniperbush', 'crowberry'], bush: ['gorse', 'heather', 'gorse', 'hawthornbush', 'bogmyrtle'], under: ['gorse', 'hazelwood', 'scrubwillow'], floor: ['bellheather', 'moss', 'reindeer', 'cloudberry', 'heather', 'thyme'], toadstool: ['waxcap', 'waxcap', 'flyagaric'],
});
const PINEWOOD = like(MOOR, { pines: ['scotspine', 'scotspine', 'scotspine', 'larch'], leafy: ['silverbirch', 'sessileoak', 'rowan'], low: { laurel: ['juniperbush', 'bilberry'], witchhazel: ['hazelwood', 'juniperbush'], sedge: ['bluebell', 'purplemoor', 'wildgarlic', 'pasedge'], floor: ['moss', 'moss', 'bluebell', 'lingonberry', 'reindeer'], bush: ['juniperbush', 'bilberry', 'hawthornbush', 'raspberry'], under: ['hazelwood', 'hawthornbush'], toadstool: ['flyagaric', 'inkycap', 'turkeytail', 'destroyingangel'] } });
const MACHAIR = like(MOOR, { low: { blueberry: ['thyme', 'crowberry'], sedge: ['marram', 'thyme'], goldenrod: ['marram', 'thistle', 'purplemoor'], floor: ['thyme', 'wildstrawberry'] } });
const TROPICS = C(['cookpine', 'cookpine', 'ironwood'], ['ohia', 'kukui', 'mango', 'breadfruit', 'monkeypod', 'poinciana', 'banyan', 'koa'], ['kukui', 'banyan', 'breadfruit'], {
  fern: ['uluhe', 'birdsnest', 'uluhe', 'ladyfern'], blueberry: ['ti', 'hibiscusbush', 'ginger'], laurel: ['hibiscusbush', 'screwpine', 'bougainvillea'], witchhazel: ['banana', 'hapuu', 'heliconia'], swampshrub: ['heliconia', 'taro', 'ginger'], cattail: ['papyrus', 'taro', 'papyrus'], sedge: ['pili', 'ti', 'beachmorning'], goldenrod: ['ginger', 'pili', 'heliconia'],
  scruboak: ['ohelo', 'naupaka', 'pili'], bush: ['naupaka', 'hibiscusbush', 'ti', 'heliconia', 'bougainvillea'], under: ['banana', 'screwpine', 'hapuu', 'banana'], floor: ['birdsnest', 'ti', 'taro', 'moss', 'ginger'], toadstool: ['veiled', 'redclub', 'turkeytail'],
});
const RAINFOREST = like(TROPICS, { pines: ['cookpine'], leafy: ['ohia', 'ohia', 'koa', 'kukui', 'banyan'], low: { fern: ['uluhe', 'hapuu', 'birdsnest'], blueberry: ['akala', 'ginger', 'birdsnest'], laurel: ['hapuu', 'hapuu', 'hibiscusbush'], under: ['hapuu', 'hapuu', 'banana'], bush: ['akala', 'ginger', 'heliconia', 'ti'], floor: ['moss', 'birdsnest', 'ginger', 'uluhe'] } });
const LEE = like(TROPICS, { pines: ['ironwood'], leafy: ['kiawe', 'kiawe', 'poinciana', 'seagrape', 'monkeypod'], low: { fern: ['pili', 'palmetto', 'agave'], blueberry: ['naupaka', 'pricklypear', 'beachmorning'], laurel: ['naupaka', 'bougainvillea', 'palmetto'], witchhazel: ['screwpine', 'bougainvillea'], goldenrod: ['pili', 'pili', 'beachmorning', 'marram'], sedge: ['pili', 'beachmorning'], bush: ['naupaka', 'palmetto', 'bougainvillea', 'pricklypear'], under: ['screwpine', 'palmetto'], floor: ['beachmorning', 'agave', 'palmetto'], scruboak: ['naupaka', 'pricklypear'] } });
const CINDER = like(TROPICS, { pines: ['cookpine'], leafy: ['ohia'], low: { fern: ['uluhe', 'deerfern'], blueberry: ['ohelo', 'ohelo', 'crowberry'], laurel: ['ohelo', 'hibiscusbush'], witchhazel: ['ohelo', 'hapuu'], sedge: ['silversword', 'pili', 'ohelo'], goldenrod: ['pili', 'silversword'], bush: ['ohelo', 'ohelo', 'naupaka'], under: ['hapuu', 'ohelo'], floor: ['silversword', 'ohelo', 'moss'], scruboak: ['ohelo', 'silversword'], toadstool: ['redclub'] } });
const SNOWLINE = like(HIGH, { pines: ['balsam', 'bluespruce', 'arolla'], leafy: ['ohia', 'rowan'], low: { fern: ['deerfern', 'uluhe'], witchhazel: ['alpenrose', 'hapuu'] } });
// The high country between the Alps and the Sierra, a peat bog, and an old wood with moss over everything (Homespoke, the second story's map; Finn, 2026-12-24:
// "something between Studio Ghibli and a Haruki Murakami novel ... the kind of intersection between the Alps and the mountains in California").
const SIERRA = like(ROCKIES, { pines: ['jeffreypine', 'jeffreypine', 'jeffreypine', 'redfir', 'larch'], leafy: ['aspen', 'aspen', 'silverbirch', 'rowan'], wet: ['aspen', 'redalder'], low: { fern: ['bracken', 'ladyfern'], blueberry: ['bilberry', 'kinnikinnick', 'thimbleberry'], laurel: ['manzanita', 'alpenrose', 'juniperbush'], witchhazel: ['greenalder', 'serviceberry'], scruboak: ['manzanita', 'dwarfpine'],
  sedge: ['columbine', 'edelweiss', 'pasedge', 'wildstrawberry'], goldenrod: ['mulesears', 'paintbrush', 'gentianyellow', 'fireweed', 'columbine'], bush: ['manzanita', 'thimbleberry', 'alpenrose', 'greenalder'], under: ['greenalder', 'serviceberry', 'hazelwood'], floor: ['columbine', 'moss', 'wildstrawberry', 'paintbrush', 'lingonberry'] } });
// Slickrock country: Moab with Joshua Tree let into it, and a little of the Badlands (Finn, 2026-12-24: "lots of cactuses, and like have that be almost like merged with Joshua Tree").
const SLABS = like(DESERT, { pines: ['joshua', 'joshua', 'joshua', 'utahjuniper', 'pinyon'], leafy: ['paloverde', 'paloverde', 'mesquite'], low: { fern: ['mormontea', 'agave', 'mojaveyucca'], blueberry: ['beavertail', 'hedgehog', 'pricklypear', 'barrelcactus'], laurel: ['creosote', 'blackbrush', 'sagebrush'], witchhazel: ['ocotillo', 'silvercholla', 'organpipe', 'cholla'], sedge: ['ricegrass', 'bluegrama', 'hedgehog', 'beavertail'],
  goldenrod: ['globemallow', 'brittlebush', 'ricegrass', 'paintbrush', 'yucca'], scruboak: ['cholla', 'silvercholla', 'blackbrush'], bush: ['creosote', 'silvercholla', 'brittlebush', 'mojaveyucca', 'pricklypear', 'organpipe'], under: ['ocotillo', 'organpipe', 'mojaveyucca', 'cholla'], floor: ['barrelcactus', 'hedgehog', 'beavertail', 'agave', 'globemallow', 'pricklypear'], toadstool: ['hedgehog', 'beavertail'] } });
const TREELINE = like(HIGH, { pines: ['whitebark', 'whitebark', 'foxtailpine', 'larch', 'arolla'], leafy: ['rowan', 'silverbirch'], low: { scruboak: ['dwarfpine', 'alpenrose', 'juniperbush'], goldenrod: ['gentianyellow', 'paintbrush', 'monkshood', 'fireweed', 'purplemoor'], floor: ['edelweiss', 'columbine', 'thyme', 'reindeer', 'crowberry'] } });
const BOG = like(SWAMP, { pines: ['blackspruce', 'tamarack', 'blackspruce'], leafy: ['redmaple', 'paperbirch'], wet: ['redmaple', 'blackwillow'], low: { fern: ['cinnamonfern', 'sphagnum'], blueberry: ['cranberry', 'cranberry', 'leatherleaf', 'sheeplaurel'], laurel: ['sheeplaurel', 'leatherleaf', 'bogmyrtle'], witchhazel: ['winterberry', 'highbush'], swampshrub: ['highbush', 'leatherleaf', 'winterberry', 'buttonbush'], cattail: ['cattail', 'bogcotton', 'blueflag', 'pickerel'],
  sedge: ['bogcotton', 'pitcherplant', 'pasedge'], goldenrod: ['bogcotton', 'joepye', 'pasedge', 'purplemoor'], scruboak: ['leatherleaf', 'cranberry'], bush: ['leatherleaf', 'sheeplaurel', 'highbush', 'winterberry'], under: ['winterberry', 'highbush'], floor: ['sphagnum', 'sphagnum', 'pitcherplant', 'sundew', 'cranberry', 'cloudberry'] } });
const DEEPWOOD = like(JAPAN, { pines: ['sugi', 'sugi', 'akamatsu'], leafy: ['camphor', 'camphor', 'momiji', 'momiji', 'sugarmaple', 'keyaki'], wet: ['momiji', 'keyaki'], low: { fern: ['ladyfern', 'maidenhair', 'zenmai', 'christmasfern'], blueberry: ['moss', 'aokiba', 'bunchberry', 'moss'], laurel: ['tsubaki', 'aokiba', 'ajisai'], witchhazel: ['murasaki', 'dogwood', 'hagi'], sedge: ['moss', 'katakuri', 'wildgarlic', 'trillium'],
  bush: ['ajisai', 'yamatsutsuji', 'murasaki', 'aokiba'], under: ['tsubaki', 'dogwood', 'vinemaple'], floor: ['moss', 'moss', 'moss', 'ladyfern', 'fukibutter', 'maidenhair', 'ghostpipe'], toadstool: ['flyagaric', 'inkycap', 'turkeytail', 'parasolcap'] } });
export const COUNTRIES = { sierra: SIERRA, slabs: SLABS, treeline: TREELINE, bog: BOG, deepwood: DEEPWOOD,  newengland: NE, barrens: BARRENS, sprucewoods: SPRUCE, swamp: SWAMP, midwest: MIDWEST, prairie: PRAIRIE, rockies: ROCKIES, alps: ALPS, larches: LARCHES, high: HIGH, japan: JAPAN, birches: BIRCHES, sugi: SUGI, tea: TEA, redwoods: REDWOODS, hills: HILLS, bluff: BLUFF, desert: DESERT, wash: WASH, oasis: OASIS,
  tuscany: TUSCANY, groves: GROVES, pineta: PINETA, moor: MOOR, pinewood: PINEWOOD, machair: MACHAIR, tropics: TROPICS, rainforest: RAINFOREST, lee: LEE, cinder: CINDER, snowline: SNOWLINE };
// A biome says its country with `flora`, or it goes by its name; ground in no biome goes by the map.
const BY_NAME = [
  [/Pitch pine|Bluff heath/, 'barrens'], [/Hemlock/, 'sprucewoods'], [/Red maple swamp/, 'swamp'], [/Maple slopes|River bottoms/, 'midwest'], [/^Coon Prairie|Ridgetop/, 'prairie'],
  [/Fichtenwald/, 'alps'], [/Lärchenwald|High ground/, 'larches'], [/Krummholz|Hochalm/, 'high'], [/Snowline/, 'snowline'], [/Momiji|Lantern/, 'japan'], [/Birch flats/, 'birches'], [/Sugi/, 'sugi'], [/Tea terraces/, 'tea'],
  [/redwood|Fog |Fern |tanoak|Alder/i, 'redwoods'], [/Bluff scrub|Lighthouse moor|Pine Beach/, 'bluff'], [/Golden hills|Bald Hills|Coastal/, 'hills'], [/Juniper flats|Sunny Side/, 'desert'], [/Cottonwood/, 'wash'], [/Oasis/, 'oasis'],
  [/Olive/, 'groves'], [/pineta/, 'pineta'], [/Tuscan|Vineyards|Lavender|^Sunflowers/, 'tuscany'], [/Caledonian|Balnain|Birch burn/, 'pinewood'], [/Machair/, 'machair'], [/Heather|Hill grass/, 'moor'],
  [/Rainforest|Wet side/, 'rainforest'], [/Dry lee|Dune scrub|The Keys|Black sand|Driftwood/, 'lee'], [/Cinder|Cauldron/, 'cinder'], [/Lowland|jungle|Mango Cay/, 'tropics'],
];
const BY_MAP = { tutorial: 'barrens', paradise: 'rockies', driftless: 'midwest', highland: 'moor', redwood: 'redwoods', volcano: 'tropics', fattire: 'tropics', strade: 'tuscany' };
const named = new Map();
export function countryOf(bio) {
  const n = bio?.n ?? '';
  if (!named.has(n)) named.set(n, bio?.flora ?? BY_NAME.find(([re]) => n && re.test(n))?.[1] ?? BY_MAP[MAP_ID] ?? 'newengland');
  return named.get(n);
}
export const countryAt = (x, z, y = world.height(x, z)) => countryOf(biomeAt(x, z, y)[0]);

const wetAt = (x, z) => { const s = world.surfaceAt(x, z); return s === 'water' || s === 'ice' || s === 'mud'; };
const byWater = (x, z, r = 7) => wetAt(x + r, z) || wetAt(x - r, z) || wetAt(x, z + r) || wetAt(x, z - r);
// A map's planted cherries (a fifth field; a name there is a tree planted as what it is, so only 'sakura' is one), and one broadleaf in twenty anywhere there is a spring to flower in.
export const isCherry = t => t[3] === 1 && (typeof t[4] !== 'string' || t[4] === 'sakura') && !!(t[4] || hash(t[0] * 0.37 + 11, t[1] * 0.53) < 0.05);
// What a tree of world.TREES is: a name in TREES. Asked once a tree as the world is drawn, and by whoever walks up to one.
const known = new Map();
export function treeOf(t, bio = undefined) {
  let id = known.get(t);
  if (id) return id;
  const [x, z, , kind] = t;
  if (typeof t[4] === 'string' && TREES[t[4]]) id = t[4];                              // a tree placed as what it is
  else if (kind > 1) id = ['coconut', 'saguaro', 'tuscancypress'][kind - 2];
  else if (t[4]) id = 'sakura';
  else {
    const country = COUNTRIES[countryOf(bio === undefined ? HOME ? null : biomeOf(x, z, world.height(x, z)) : bio)];
    if (kind === 0) id = inStands(country.pines, x, z, 60, 1);
    else if (isCherry(t) && !country.leafy.some(k => TREES[k].ever)) id = 'shadtree';
    else id = byWater(x, z) ? inStands(country.wet, x, z, 40, 2) : inStands(country.leafy, x, z, 45, 3);
  }
  known.set(t, id);
  return id;
}
export const formOf = t => TREES[treeOf(t)].form;
// What a low plant of world.PLANTS is: a name in LOW. A bush of world.BUSHES is asked for as [x, z, size, BUSH].
export const BUSH = ROLES.indexOf('bush');
export const plantOf = (x, z, kind) => inStands(COUNTRIES[countryAt(x, z)].low[ROLES[kind]], x, z, kind === BUSH || kind > 9 ? 16 : 26, 5 + kind);

// ---- More undergrowth ----
// Beside the plants, bushes and trees that already stand (so wherever those were cleared from, these are not): small trees under the big
// ones, the flowers, mosses and cushions of the floor, and toadstools at the foot of a tree. By place, no dice, off the trails. Looks only.
const [UNDER, FLOOR, TOADSTOOL] = [10, 11, 12];
export function layUndergrowth() {
  const near = new Map(), key = (i, j) => i * 100003 + j, had = world.PLANTS.length;
  for (const p of world.PATHS) for (let i = 0; i + 3 < p.pts.length; i += 2) {        // the squares a path runs through, so most places need no closer look
    const [ax, az, bx, bz] = [p.pts[i], p.pts[i + 1], p.pts[i + 2], p.pts[i + 3]], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4) || 1;
    for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, q = key(Math.floor(x / 8), Math.floor(z / 8)); (near.get(q) ?? near.set(q, []).get(q)).push([x, z, p.half]); }
  }
  const off = (x, z, m) => {                                                          // at least m metres from any path's edge
    const i0 = Math.floor(x / 8), j0 = Math.floor(z / 8);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const q of near.get(key(i, j)) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + m) return false;
    return true;
  };
  const keep = world.LEFT_BARE;
  const add = (x, z, size, kind, gap, rock = false) => {
    if (keep.length && keep.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) return;
    x = Math.round(x * 100) / 100; z = Math.round(z * 100) / 100;
    const on = world.surfaceAt(x, z);
    if (on !== 'grass' && !(rock && on === 'rock') || world.capAt(x, z) > 0.2 || !off(x, z, gap)) return;
    world.PLANTS.push([x, z, Math.round(size * 100) / 100, kind]);
  };
  const from = (list, share, salt, go) => { const n = list.length; for (let i = 0; i < n; i++) { const [x, z] = list[i], r = hash(x * 1.31 + salt, z * 0.77 - salt); if (r < share) go(x, z, r / share, hash(z + salt, x)); } };
  from(world.BUSHES, 0.2, 3, (x, z, a, b) => add(x + Math.sin(a * 6.28) * 1.7, z + Math.cos(a * 6.28) * 1.7, 0.75 + 0.5 * b, UNDER, 2.6));
  // Drifts: a handful of one kind together, as ferns, moss and flowers really grow.
  const drift = (share, salt, kind, n, wide) => from(old, share, salt, (x, z, a, b) => { for (let k = 0; k < n; k++) { const t = a * 6.28 + k * 2.4, r = wide * Math.sqrt((k + 0.4 + 0.5 * b) / n); add(x + Math.sin(t) * r, z + Math.cos(t) * r, 0.65 + 0.6 * hash(x + k, z), kind, 0.5); } });
  const old = world.PLANTS.slice(0, had);
  drift(0.05, 7, FLOOR, 5, 2.4); drift(0.035, 17, 0, 5, 3); drift(0.02, 23, 1, 4, 2.2); drift(0.03, 29, 6, 5, 2);   // the floor's own, ferns, berries, and sedge and spring flowers
  // The desert has little of its own standing to grow beside, so there it is sown over the open ground, thinner on bare rock. A map can say
  // where instead: places.desert, circles of 'joshua' (an open grove), 'cactus' (a garden) or 'scrub'.
  const DRY = { desert: 1, slabs: 1, wash: 0.8 }, SOWN = [FLOOR, 8, FLOOR, 6, 9, 1, UNDER, 7], STEP = 8, BLOCK = 4, rows = Math.ceil(world.HALF / STEP / BLOCK);
  const sow = (x, z, r, kinds) => { const kind = kinds[Math.floor(hash(z * 1.3, x * 2.1) * kinds.length)]; for (let k = 0; k < (kind === 6 || kind === 7 ? 3 : 1 + (r < 0.1)); k++) add(x + 1.1 * k * Math.sin(r * 40 + k), z + 1.1 * k * Math.cos(r * 40 + k), 0.7 + 0.6 * hash(x + k, z), kind, 1.2, true); };
  if (world.GARDENS) for (const g of world.GARDENS) {
    const n = Math.round(g.r * g.r * (g.k === 'cactus' ? 0.16 : g.k === 'scrub' ? 0.13 : 0.06));
    for (let i = 0; i < n; i++) { const a = i * 2.39996, d = g.r * Math.sqrt((i + 0.5) / n); sow(g.x + Math.sin(a) * d + hash(i, g.x), g.z + Math.cos(a) * d + hash(g.z, i), hash(i, g.z), g.k === 'cactus' ? [1, 3, 9, 11, 11, 10, 8] : g.k === 'scrub' ? [2, 6, 7, 8, 9] : [2, 6, 11, 7]); }
    if (g.k === 'joshua') for (let i = 0, n = Math.max(2, Math.round(g.r * g.r / 70)); i < n; i++) {
      const a = i * 2.39996 + 1, d = g.r * Math.sqrt((i + 0.6) / n) * 0.92, x = +(g.x + Math.sin(a) * d).toFixed(1), z = +(g.z + Math.cos(a) * d).toFixed(1);
      if (['grass', 'rock'].includes(world.surfaceAt(x, z)) && off(x, z, 2.5)) world.TREES.push([x, z, +(0.5 + 0.45 * hash(x, z)).toFixed(2), 0, 'joshua']);
    }
  } else for (let I = -rows; I < rows; I++) for (let J = -rows; J < rows; J++) {
    const cx = (I + 0.5) * STEP * BLOCK, cz = (J + 0.5) * STEP * BLOCK, dry = DRY[countryAt(cx, cz)];
    if (dry) for (let i = I * BLOCK; i < (I + 1) * BLOCK; i++) for (let j = J * BLOCK; j < (J + 1) * BLOCK; j++) {
      const r = hash(i * 3.7, j * 1.9), x = (i + hash(j, i)) * STEP, z = (j + hash(i + 5, j)) * STEP;
      if (r > 0.55 * dry || r > 0.16 * dry && world.surfaceAt(x, z) === 'rock' || Math.abs(world.height(x + 1, z) - world.height(x - 1, z)) > 1.1) continue;
      sow(x, z, r, SOWN);
    }
  }
  from(world.TREES, 0.16, 11, (x, z, a, b) => add(x + Math.sin(a * 6.28) * (0.7 + 0.5 * b), z + Math.cos(a * 6.28) * (0.7 + 0.5 * b), 0.8 + 0.6 * b, TOADSTOOL, 0.4));
  return world.PLANTS.length - had;
}

// How far a form of tree reaches where it goes outside the plain cone or ball it is from far off: [height, metres from its middle], at
// size 1 (clearance.js keeps these off what is built; treeshapes.js draws them, and check.mjs sees that it stays inside).
const ROOF = [[0, 0.44], [2.6, 0.44], [3.4, 1.35], [5.4, 1.35], [5.8, 2.6], [8.6, 2.85], [9.3, 1.6], [9.6, 0]];
export const REACH = {
  clouds: ROOF, umbrella: ROOF, joshua: ROOF, windswept: ROOF, flame: [[0, 0.35], [1.4, 0.35], [1.9, 1], [3.4, 1.35], [4.9, 1.05], [9.3, 0]], juniper: [[0, 0.46], [1.9, 0.5], [2.3, 1.65], [6, 1.65], [9.3, 0]],
  willow: [[0, 0.5], [3.4, 0.5], [3.6, 2.7], [8.4, 2.75], [10, 0]], banyan: [[0, 1.2], [5, 1.4], [5.6, 2.6], [8.6, 2.75], [10, 0]], bamboo: [[0, 0.3], [4, 1.2], [6, 2], [8, 2.6], [10, 1.2], [10.2, 0]],
};
