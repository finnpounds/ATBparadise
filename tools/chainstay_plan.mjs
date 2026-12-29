// Old Chainstay's second go (Finn, 2026-12-29: "mix old chainstay and the eyelets to retain story missions on old chainstay but move the best parts around", "an steep island with amazing downhill runs", "trails and roads that
// cross over each other", "a nice town square island and a few canals", "topcap for sure"; of the drawing: "new old chainstay looks amazing"). What build_bridges.mjs hands to chainstay.mjs to lay on the island it has made: data and
// the shape of the land only. Metres, in the game's own heights: the sea stands where the Wild Branch stood in Hartwell, so the town, the lakes and the story's places lie as they lay. No code that runs in the game.
import { noise, ss, mix, cl, ISLANDS, skyR, WAYS as PLAN } from './eyelets_plan.mjs';
export { noise, ss, mix, cl, skyR };
export const HALF = 1400, SEA = 2.55, D = 180 / Math.PI;
export const OLD = [
  { n: 'home', p: [[-560,-850],[-470,-925],[-395,-900],[-352,-790],[-318,-700],[-292,-790],[-262,-905],[-120,-945],[20,-915],[130,-955],[300,-915],[520,-915],[712,-862],[722,-815],[757,-792],[800,-775],[800,-720],[775,-610],[690,-530],[715,-440],[640,-350],[560,-290],[625,-190],[600,-120],[545,-30],[430,25],[300,20],[200,55],[95,110],[84,150],[80,190],[10,300],[-30,390],[-62,500],[-25,620],[-15,760],[-50,880],[-180,905],[-330,870],[-400,740],[-372,650],[-405,570],[-425,455],[-560,385],[-640,320],[-600,220],[-690,140],[-745,30],[-715,-60],[-755,-180],[-690,-250],[-715,-350],[-640,-430],[-655,-560],[-590,-660],[-640,-760]] },
  { n: 'Pinnacle', p: [[235,115],[330,100],[440,135],[560,200],[610,300],[555,390],[680,480],[690,640],[620,755],[500,770],[430,715],[350,790],[260,800],[130,720],[75,600],[45,470],[75,360],[105,265],[100,200],[106,165],[135,130]] },
  { n: 'Bald', p: [[-640,455],[-510,460],[-462,560],[-485,680],[-550,800],[-640,900],[-800,930],[-930,850],[-965,700],[-900,560],[-780,480]] },
  { n: 'Bench', p: [[680,700],[760,680],[850,710],[885,800],[850,885],[760,915],[670,890],[640,800]] },
];
export const inside = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = cl(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export const lineD = (x, z, v) => { let d = 1e9; for (let i = 1; i < v.length; i++) d = Math.min(d, seg(x, z, v[i - 1], v[i])); return d; };
export const curve = v => { const o = []; for (let i = 0; i + 1 < v.length; i++) { const [a, b, k, d] = [v[Math.max(0, i - 1)], v[i], v[i + 1], v[Math.min(v.length - 1, i + 2)]]; for (let q = 0; q < 10; q++) { const t = q / 10; o.push([0, 1].map(j => .5 * (2 * b[j] + (k[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * k[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * k[j] + d[j]) * t ** 3))); } } return [...o, v.at(-1)]; };
const edge = (x, z, p) => (inside(x, z, p) ? 1 : -1) * lineD(x, z, [...p, p[0]]);
// The islands that moved from the first drawing: Grommet, Long Reach; Topcap up in the sky; Crown Race, the steep one, and its cove.
export const G = { dx: 1195, dz: -330 }, R = { dx: 1805, dz: 590 }, T = { x: 1040, z: -1015, y: 262 }, C = { x: -1050, z: -765, top: 226 }, COVE = { x: -1105, z: -520, r: 66, m: [[-1105, -520], [-1120, -330]] };
export const crR = a => 345 * (1 + 0.1 * noise(((a % 360) + 360) % 360 / 24 + 3, 7) * Math.min(1, Math.min(((a % 360) + 360) % 360, 360 - ((a % 360) + 360) % 360) / 20)) * (1 + .12 * Math.cos((a - 100) / D) ** 2);
const isle = (I, x, z) => { const a = ((Math.atan2(z - I.z, x - I.x) * D) + 360) % 360; let i = 1; while (I.sh[i][0] < a) i++; const [a0, r0] = I.sh[i - 1], [a1, r1] = I.sh[i]; return mix(r0, r1, ss((a - a0) / (a1 - a0))) * (1 + .045 * noise(a / 11 + I.x, 3) * Math.min(1, Math.min(a, 360 - a) / 15)) - Math.hypot(x - I.x, z - I.z); };
const [GR, LR] = ISLANDS;
const BASIN = [975, -54, 1055, 3];                          // Grommet's harbor, cut square for its quays: x0, z0, x1, z1
// The quays' walls with gaps for the piers, and the piers: [name, half width, from, to, how high at each end].
export const QUAYS = [[975, -52, 975, 3], [975, 3, 994, 3], [1000, 3, 1030, 3], [1036, 3, 1055, 3], [1055, 3, 1055, -52]];
export const PIERS = [['West Pier', 1.5, [997, 6], [997, -36], 4.86, 3.7], ['East Pier', 1.5, [1033, 6], [1033, -36], 4.86, 3.7]];
export const CANALS = [
  { n: 'Rim Canal', w: 6, v: [[706,45],[800,62],[880,70],[905,112],[960,136],[1040,140],[1110,125],[1150,85],[1210,60],[1310,55]] },
  { n: 'Cable Canal', w: 5, v: [[1112,10],[1130,45],[1150,85]] },
  { n: 'Spoke Canal', w: 5, v: [[1010,138],[1015,190],[985,240],[1000,340]] },
];
export const SMALL = [{ n: 'Lantern Rock', x: -905, z: 90, r: 42, t: 13 }, { n: 'Shim', x: 20, z: 1080, r: 95, t: 3 }, { n: 'Spacer', x: 655, z: 60, r: 46, t: 9 }, { n: 'The Needle', x: 32, z: 430, r: 17, t: 14 }];
export const inSky = (x, z) => skyR(Math.atan2(z - T.z, x - T.x) * D) - Math.hypot(x - T.x, z - T.z);
// How high the ground is, and how far in from the shore (negative: out at sea). `o.h(x, z)`: the island as it was; `o.lake(x, z)`: is an old lake there; `o.river`: the Wild Branch's line, a passage of the sea now; `o.keep`: covered bridges' ends.
export function shape(x, z, o) {
  if (inSky(x, z) > 0) return [T.y + 1.4 * noise(x / 60, z / 60) * ss(inSky(x, z) / 40), inSky(x, z)];
  let b = -1e9, y = 0, canal = 1e9;
  for (const I of OLD) {
    const w = edge(x, z, I.p) + 13 * noise(x / 55, z / 55) + 6 * noise(x / 22, z / 22); if (w <= b) continue;
    b = w; if (w < 0) continue;
    const h = Math.max(o.h(x, z), SEA + .5), up = h - SEA; y = w > 60 || o.lake(x, z) && w > 20 ? h : SEA + mix(.4, up, ss(w / (up > 34 ? 26 : Math.min(46, 12 + up * .5))));
  }
  const put = (d, h) => { if (d > b) { b = d; y = SEA + h; } };
  { let d = isle(GR, x - G.dx, z - G.dz); if (d > 0 && x > 940 && x < 1090 && z > BASIN[1] && z < 110) { const e = Math.max(BASIN[0] - x, x - BASIN[2], z - BASIN[3]); if (e < 0) return [SEA - 3.4, e]; d = Math.max(d, Math.min(e, 40)); } if (d > 0) put(d, mix(.4, GR.y(x - G.dx, z - G.dz) + 2, ss((d - 4) / 36))); for (const c of CANALS) if (d > 0) { const e = lineD(x, z, c.v) - c.w; if (e < 0) return [SEA - 2, e]; canal = Math.min(canal, e); } if (d > 0 && d === b) y = SEA + mix(Math.min(y - SEA, 5), y - SEA, ss((canal - 4) / 75)); }   // a canal lies in a valley of its own
  { const d = isle(LR, x - R.dx, z - R.dz); if (d > 0) put(d, mix(.4, 8 + noise(x / 70, z / 70), ss((d - 4) / 30))); }
  for (const s of SMALL) { const d = s.r - Math.hypot(x - s.x, (z - s.z) * (s.n === 'Shim' ? 1.7 : 1)); if (d > 0) put(d, .4 + s.t * ss(d / s.r * 1.3)); }
  { const r = Math.hypot(x - C.x, z - C.z), a = Math.atan2(z - C.z, x - C.x) * D, E = crR(a), t = 1 - r / E, cv = Math.min(Math.hypot(x - COVE.x, z - COVE.z) - COVE.r, seg(x, z, ...COVE.m) - 26), d = Math.min(E - r, cv, x + HALF - 16);
    if (d > 0) { const rib = .5 + .5 * Math.cos((a * 5 + r * .5) / D), h = C.top * ss(t * 1.02) ** .92 * (1 - .13 * rib * Math.sin(Math.PI * cl(t, 0, 1))) + 9 * noise(x / 45, z / 45) * ss(t * 4) + 5; put(d, mix(.4, mix(C.top + 2, h, ss((r - 42) / 26)), ss(d / (cv < E - r ? 9 : 22)))); } }
  if (b > 0 && x > -790 && x < 240) {
    const p = lineD(x, z, o.river) - 7;
    if (p < 0) return [SEA - 2.2, p];
    const near = Math.min(...o.keep.map(q => Math.hypot(q[0] - x, q[1] - z))), town = x > -160 && x < 40, wide = town ? 3 : mix(3, 14, ss((near - 8) / 30));
    if (p < wide) y = mix(SEA + .6, y, ss(p / wide));
    b = Math.min(b, p);
  }
  if (b > 0) return [y, Math.min(b, canal)];
  let far = b; for (const s of [isle(GR, x - G.dx, z - G.dz), isle(LR, x - R.dx, z - R.dz), crR(Math.atan2(z - C.z, x - C.x) * D) - Math.hypot(x - C.x, z - C.z), ...SMALL.map(s => s.r - Math.hypot(x - s.x, z - s.z))]) if (s < 0) far = Math.max(far, s);
  return [SEA + Math.max(-8, far * .12 - .3), Math.min(far, -.01)];
}
// ---------- the ways ----------
const pol = v => v.map(([a, f]) => { const r = crR(a) * f; return [C.x + Math.cos(a / D) * r, C.z + Math.sin(a / D) * r]; });
const spiral = (a0, a1, r0, r1, n) => Array.from({ length: n + 1 }, (_, i) => [a0 + (a1 - a0) * i / n, r0 + (r1 - r0) * i / n + .02 * Math.sin(i * 1.9)]);
const sh = (v, d) => v.filter(p => typeof p != 'string').map(p => [p[0] + d.dx, p[1] + d.dz]), at = (n, d) => PLAN.filter(w => w.n === n).map(w => sh(w.v, d))[0];
// Ways of today that go: what they ran over is sea now.
export const GONE = /Ledge Loop|Gap Road|Corners|East Woods|Bench Quarry Road|East Upland/;
export const CROWN = [
  ['The Long Way Down','dirt',pol(spiral(215, -120, .12, .93, 24))],
];
export const TOWNWAYS = ['Quay Street', 'Brass Avenue', 'Ferrule Street', 'Bow Street', 'Arrow Street'].map(n => [n, 'road', n === 'Ferrule Street' ? [[1015, 90], [980, 90], [938, 90], [905, 96], [875, 102], [815, 80], [790, 72], [772, 76]] : at(n, G)]).concat([['Wicket Hill', 'gravel', at('Wicket Hill', G)], ['Quick Link', 'dirt', at('Quick Link', G)], ['Backing Plate', 'dirt', [...at('Backing Plate', G).slice(0, -1), [770, 90], [772, 76]]]]);
// Ground made level before anything is laid on it: [x0, z0, x1, z1, how high (null: as high as the middle is), how far it eases out]. Grommet's town; the two runways, each with a verge.
export const LEVELS = [[930, 3, 1088, 130, 4.8, 24], [945, -53, 975, 8, 4.8, 14], [1055, -53, 1085, 8, 4.8, 14], [1064, 478, 1096, 1082, 10.6, 26], [1108, 652, 1148, 738, 10.6, 16], [885, -1112, 1175, -1054, T.y, 20], [915, -1012, 1165, -964, T.y, 14]];
export const RUNWAYS = [['Long Reach Runway', [1080, 495], [1080, 1065], 9], ['Topcap Runway', [900, -1069], [1160, -1097], 9]];
// Where seaplanes tie up (heading: 0 looks toward -z, by the compass) and where a helicopter or a drone may set down: [name, x, z, radius].
export const MOORINGS = [{ n: 'Grommet Harbor', x: 1015, z: -28, heading: 0 }, { n: 'Cloud Tarn', x: 1058, z: -921, heading: 90 }];
export const PADS = [['Long Reach Apron', 1122, 660, 8], ['Topcap Green', 1000, -1140, 8]];
const rim = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, q = r ?? skyR(a) - 15; return [T.x + Math.cos(a / D) * q, T.z + Math.sin(a / D) * q]; });
export const SKYWAYS = [
  ['The Brim', 'road', rim(118, 167.3, 372.7, 24)], ['Updraft Street', 'road', [[924.9, -989], [960, -989], [1040, -989], [1120, -989], [1155.1, -989]]], ['Cloud Walk', 'dirt', rim(null, 0, 360, 40)],
  ['Lapse Lane', 'dirt', [[1040, -989], [1040, -968], [1000, -963], [955, -955], [930, -925], [915, -890], rim(null, 135, 135, 1)[0]]], ['Tarn Side', 'dirt', [[1040, -968], [1085, -962], [1140, -960], [1178, -935], rim(null, 27, 27, 1)[0]]],
];
// Between the islands: `span` is how it gets over the water (chainstay.mjs).
export const JOINS = [
  ['Runway Road','gravel',[[985,890],[1050,900],[1112,850],[1116,690],[1105,560]]],
  ['Eyelet Road','gravel',[[565,-100],[600,-20],[655,48],[700,95],[770,92],[811,78]],'planks'],
  ['Reach Road','gravel',[[1021,238],[1017,268],[1018,296],[1022,340],[1034,400],[1062,455],[1098,474],[1110,515],[1105,560]],'planks'],
  ['Steps Road','gravel',[[640,560],[690,650],[740,725],[830,770],[900,800],[985,890]],'planks'],
  ['Strait Road','gravel',[[-560,-215],[-660,-240],[-740,-330],[-830,-430],[-890,-478]],'planks'],
  ['South Road','gravel',[[-10,200],[60,193],[120,186],[165,180]],'cover'],
  ['Granite Spur','gravel',[[-155,330],[-110,300],[-60,292],[-20,292],[60,292],[125,292],[165,290],[190,260],[215,215]],'arch'],
  ['Needle Way','dirt',[[-75,450],[-55,440],[-10,428],[30,425],[70,432],[100,450]],'rope'],
  ['The Cassette','dirt',[[-90,575],[-40,585],[-15,598],[5,580],[28,600],[50,584],[75,600],[110,615],[150,640]],'hop'],
  ['South Woods','dirt',[[-110,775],[-50,800],[0,835],[60,840],[115,805],[150,765],[205,735],[330,715]],'trestle'],
  ['Spoke Bridge Road','road',[[430,196],[500,220],[570,245],[640,222],[715,188],[760,165],[800,150],[835,170],[866,184]],'spoke'],
  ['Bald Hill Boards','dirt',[[-365,612],[-395,610],[-425,622],[-450,600],[-480,612],[-520,600]],'planks'],
];
export const FILL = [
  ['Star Nut Rim','dirt',[[-1112,-634],[-1190,-600],[-1262,-560],[-1222,-500],[-1196,-452]]],
  // where the bridge from Grommet comes ashore
  ['Landing Road','gravel',[[565,-100],[545,-70],[500,-50],[480,-44]]],
  ['Lantern Lane','gravel',[[565,-100],[575,-150],[560,-195],[530,-230],[540,-280],[590,-340],[610,-390]]],
  ['Seven Falls','dirt',[[500,-520],[490,-470],[475,-420],[480,-370],[462,-330],[474,-280],[465,-230],[478,-180],[468,-130],[482,-85],[500,-50]]],
  ['Fern Stairs','dirt',[[610,-390],[570,-400],[540,-365],[560,-320],[515,-290],[530,-250],[490,-220],[510,-170],[545,-160],[520,-115],[545,-70]]],
  ['Heron Boards','plank',[[575,-150],[595,-170],[592,-200],[598,-216],[581,-228],[562,-240],[548,-252],[540,-262]]],
  ['Bay Loop','dirt',[[610,-390],[650,-420],[690,-470],[660,-510],[600,-500],[560,-470],[520,-480],[490,-470]]],
  // the Palisades' top
  ['The Gallery','dirt',[[-585,-425],[-520,-408],[-455,-402],[-380,-412],[-300,-404],[-220,-395],[-150,-405],[-90,-392],[-30,-398]]],
  ['Tarn Boards','plank',[[-530,-450],[-500,-478],[-472,-492],[-450,-508],[-452,-536],[-425,-540],[-405,-515],[-385,-490],[-350,-470]]],
  ['Farm Lane','gravel',[[-250,-606],[-255,-655],[-225,-700],[-170,-712],[-120,-690],[-95,-640],[-100,-602]]],
  ['Rope Bridge Way','dirt',[[-425,-760],[-400,-800],[-352,-806],[-290,-812],[-240,-800],[-200,-845]]],
  ['Tower Road','gravel',[[-190,-720],[-130,-760],[-60,-770],[0,-800],[60,-775],[105,-800]]],
  ['Sheep Drop','dirt',[[-210,-600],[-240,-560],[-200,-530],[-235,-495],[-190,-470],[-215,-430],[-195,-398],[-205,-372],[-240,-350]]],
  ['Tarn Drop','dirt',[[-395,-560],[-350,-530],[-385,-460],[-340,-430],[-318,-404],[-325,-375],[-300,-340]]],
  ['North Rim','dirt',[[-560,-790],[-500,-870],[-420,-880],[-398,-820]]],
  ['Stone Wall Loop','dirt',[[-470,-600],[-500,-650],[-470,-700],[-520,-745],[-560,-700],[-545,-640],[-570,-590]]],
  // from Hartwell to Quarry Hill
  ['Granite Line','rail',[[-60,150],[-110,200],[-150,270],[-155,350],[-150,440],[-170,520],[-215,570],[-235,610],[-215,680],[-190,735]]],
  ['Orchard Lane','gravel',[[-452,252],[-420,262],[-360,264],[-300,272],[-222,300]]],
  ['Cider Road','gravel',[[-222,300],[-170,300],[-100,290],[-50,250],[-30,200]]],
  ['Hay Bale Hop','dirt',[[-540,290],[-500,330],[-530,370],[-470,360],[-430,395],[-390,350],[-350,385],[-330,340],[-290,370],[-270,410],[-225,420]]],
  ['Mill Path','dirt',[[-358,162],[-356,215],[-322,260],[-363,305],[-360,338],[-326,364],[-364,405],[-366,450],[-350,500],[-320,550],[-270,585]]],
  ['Wall Weaver','dirt',[[-100,560],[-70,520],[-120,490],[-80,450],[-125,420],[-75,390],[-110,360],[-70,330],[-115,310],[-80,270],[-130,240],[-90,205]]],
  ['Milk Path','dirt',[[-625,165],[-585,195],[-545,182],[-520,220],[-470,190],[-420,215],[-380,180]]],
  // Hartwell's woods, under the cliff
  ['Boulder Caves','dirt',[[-190,-318],[-150,-300],[-110,-322],[-60,-300],[-20,-320],[30,-300],[75,-318],[120,-295],[165,-312],[220,-290]]],
  ['Sapline','dirt',[[-190,-318],[-205,-270],[-160,-240],[-200,-205],[-150,-180],[-185,-145],[-140,-120],[-122,-90],[-112,-60]]],
  ['Sugarbush','dirt',[[60,-302],[40,-260],[85,-235],[45,-205],[95,-180],[55,-150],[100,-125],[70,-95],[85,-62]]],
  ['Woodlot Road','gravel',[[-330,-200],[-260,-215],[-190,-190],[-110,-205],[-30,-185],[50,-200],[130,-180],[210,-195],[265,-150]]],
  ['Fair Lane','gravel',[[200,-60],[215,-100],[260,-120],[300,-100],[290,-58],[245,-45]]],
  ['River Boards','plank',[[-640,-60],[-590,-85],[-540,-90],[-490,-70],[-440,-68],[-390,-40],[-340,-20],[-290,10],[-240,40]]],
  ['Bank Line','dirt',[[-690,0],[-630,30],[-570,10],[-510,40],[-450,15],[-390,50],[-330,40],[-270,80],[-210,80]]],
  // Pinnacle
  ['Treetop Walk','plank',[[260,265],[300,250],[335,275],[370,255],[400,285],[385,325],[345,340]]],
  ['Fern Gully','dirt',[[420,196],[440,240],[480,265],[460,310],[510,340],[485,385],[520,420],[490,460],[540,500],[575,545]]],
  ['Beach Road','gravel',[[555,205],[580,270],[575,330],[545,390],[580,440],[640,480],[650,540]]],
  ['Pinnacle Slide','dirt',[[180,470],[215,430],[190,390],[150,370],[185,330],[230,320],[215,280],[250,240],[235,200]]],
  ['Loon Boards','plank',[[330,650],[350,690],[395,700],[440,690],[480,705],[530,690],[565,650]]],
  // Long Reach, Bench Quarry and Grommet
  ['Prop Wash','dirt',[[1050,905],[1010,860],[985,800],[1015,760],[975,710],[1010,660],[975,610],[1020,560],[1050,520]]],
  ['Boneyard Loop','dirt',[[1112,850],[1160,890],[1175,950],[1140,1000],[1165,1050],[1115,1090],[1085,1080]]],
  ['Bench Steps','dirt',[[740,725],[790,745],[815,790],[790,835],[740,845],[705,815],[715,770],[755,770],[770,800]]],
  ['Pier Road','gravel',[[1244,109],[1264,99],[1281,84]]],
  ['West Head','dirt',[[865,-115],[835,-118],[800,-95],[775,-60],[750,-20],[745,20],[790,28],[835,10],[880,25],[907,35]]],
  ['East Head','dirt',[[1163,-112],[1195,-118],[1225,-90],[1240,-50],[1275,-10],[1278,35],[1230,42],[1185,20],[1165,-20],[1140,-40],[1119,-42]]],
  ['Pier Walk','plank',[[1280,84],[1335,72],[1385,62]]],
  // Bald Hill
  ['Tow Road','gravel',[[-590,650],[-640,690],[-650,750],[-700,800],[-760,810],[-790,770],[-760,740]]],
  ['Baldy','dirt',[[-760,740],[-740,700],[-765,665],[-730,630],[-755,600],[-720,570],[-690,540],[-640,520]]],
  ['Blueberry Line','dirt',[[-775,780],[-820,800],[-790,840],[-840,850],[-800,875],[-750,862],[-705,868],[-655,852],[-690,825],[-640,810],[-600,780],[-580,730],[-560,690]]],
  ['Slab Dive','dirt',[[-790,745],[-830,730],[-850,690],[-820,650],[-860,620],[-840,570],[-790,540],[-740,520],[-690,500],[-620,495]]],
  ['West Shore Way','dirt',[[-620,495],[-700,482],[-780,500],[-860,560],[-915,620],[-930,700],[-912,780],[-880,836],[-845,858]]],
];
// What stood on land that is sea now, moved together: which buildings (a box), and about how far; chainstay.mjs finds the nearest ground that takes them.
export const MOVES = [
  { box: [840, -60, 900, 30], by: [105, 50], dominoes: true }, { by: [125, 32], sheds: ['Corners Store'] }, { box: [-840, -245, -800, -210], by: [130, 60] }, { by: [100, 175], sheds: ['West Branch Barn'] }, { by: [25, 0], sheds: ['Sugarhouse'] }, { by: [45, 45], sheds: ['Bench Quarry Shack'] },
];
export const LIFTS = [
  { n: 'Headset Chair', a: [-1337, -745], b: [-1075.4, -750] }, { n: 'Compression Chair', a: [-1219.3, -1016.9], b: [-1074.2, -791.5] }, { n: 'North Chair', a: pol([[288, .88]])[0], b: [-1028.1, -796.2] },
].map(l => Array.isArray(l.b) ? l : ({ ...l, b: [C.x + Math.cos(l.b / D) * 33, C.z + Math.sin(l.b / D) * 33] })).concat([{ n: 'Sunrise T-bar', a: pol([[8, .9]])[0], b: pol([[4, .45]])[0], kind: 'tbar' },
  // from the strait's bridge, from the head of the cove, over the strait from the Palisades, and the cog train back up from the end of Long Slide (Finn: "hella lifts on crown race", "maybe a little train")
  { n: 'Star Nut Chair', a: [-907, -468], b: [-981.5, -744] }, { n: 'Cove Chair', a: [-1028.6, -424.7], b: [-1067.2, -686.3] },
  { n: 'Strait Gondola', a: [-615, -450], b: [-1003.8, -770.8], kind: 'gondola', mid: null, span: 340 }, { n: 'Crown Railway', a: [-844, -1048], b: [-1008.8, -788], kind: 'gondola', look: 'rail' }]);
export const SEANAME = 'the Seven Eyelets';
export const PONDS = [['Ledge Tarn', -440, -500, 38, 25, 1.6], ['Dipper Pond', 118, -245, 32, 20, 1.4], ['Upper Millpond', -333, 178, 15, 19, 1.1], ['Middle Millpond', -334, 312, 13, 20, 1.1], ['Lower Millpond', -342, 440, 14, 22, 1.1], ['Cloud Tarn', 1058, -921, 104, 32, 2.6]];
const round = (x, z, rx, rz) => Array.from({ length: 40 }, (_, i) => { const a = i / 20 * Math.PI, r = 1 + .12 * noise(Math.cos(a) * 1.3 + x, Math.sin(a) * 1.3 + z); return [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r]; });
// Trees planted by hand: [x, z, size, kind], round the square, along the quay, about the valve.
export const PLANTED = [...[29, 46.5, 64].flatMap(z => [[989.5, z, 1.05, 1], [1042, z, 1.05, 1]]), ...[997, 1006, 1024, 1033].map(x => [x, 71.5, 1, 1]), ...[985, 1003, 1027, 1045].map(x => [x, 13, .9, 1]), ...[-1036, -1026, -1016].flatMap(z => [[1026, z, 1.1, 1], [1054, z, 1.1, 1]]),
  [1066, 30, 1.3, 1], [1074, 38, 1.5, 1], [1067, 47, 1.2, 1], [1079, 54, 1.4, 1], [1068, 62, 1.5, 1], [1077, 71, 1.2, 1], [1012, 112, 1.2, 1], [1026, 118, 1.3, 1], [1052, 100, 1.4, 1], [1062, 112, 1.3, 1]];
const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const GROUND = [
  ['residential', 'Grommet town', box(925, -55, 1092, 128)], ['parking', 'The square', box(982, 23, 1048, 75)], ['parking', 'South Quay', box(975, 3, 1055, 12)], ['parking', 'West Quay', box(965, -51, 975, 3)], ['parking', 'East Quay', box(1055, -51, 1065, 3)],
  ['parking', 'Valve Place', box(1029, -1040, 1051, -992)],
  ['meadow', 'Topcap', rim(null, 0, 355, 71).map(([x, z]) => [T.x + (x - T.x) * 1.15, T.z + (z - T.z) * 1.15])], ['meadow', 'Long Reach', round(1080, 800, 70, 250)], ['meadow', 'Long Reach strip', box(1056, 446, 1104, 1092)], ['meadow', 'Long Reach apron', box(1095, 636, 1156, 762)], ['meadow', 'Grommet', round(1015, 60, 150, 90)], ['slickrock', 'Crown Race', round(C.x, C.z, 62, 58)],
  ['slickrock', 'Bald Hill', round(-775, 750, 70, 52)], ['meadow', 'Hay fields', round(-420, 370, 110, 60)], ['meadow', 'The sheep farm', round(-190, -650, 90, 50)],
];

// The top of Crown Race: a level ring road that every way down leaves from, each its own side, so none crosses another up there and the chairs all set down outside it. What each road's found line
// (crownroads.json) starts with is swapped for these points, up to the point nearest the last of them.
export const RING = { x: -1050, z: -764, r: 22 };
const top = (...v) => v.map(([a, b]) => [+(-1200 + a / 4.3333).toFixed(1), +(-900 + b / 4.3333).toFixed(1)]);
export const STARTS = {
  'Press Fit': top([723, 651], [745, 672], [759, 700], [757, 740]),
  'Stack Height': top([615, 678], [592, 722], [560, 752], [520, 757], [482, 738], [450, 723]),
  'Pigtail': top([625, 498], [592, 448], [566, 398], [590, 345], [548, 292], [510, 232], [512, 168], [545, 125]),
  'Long Slide': top([743, 608], [778, 650], [815, 667], [850, 668]),
  'Ball and Cup': top([668, 684], [655, 725], [620, 775], [598, 815]),
  'Crush Washer': top([583, 657], [520, 690], [440, 682], [370, 694], [305, 700]),
  'Spiral Relief': top([570, 540], [505, 522], [452, 490], [437, 440]),
  'Knurled': top([690, 503], [708, 452], [712, 405]),
  'The Long Way Down': top([555, 592], [480, 602], [420, 596], [370, 620], [330, 665], [296, 700], [272, 750]),
};
// And how two of them end, long enough to come down to the shore road, not out over it: Long Slide's last bends, and Pigtail's big sweepers across the empty north slope.
const foot = (...v) => v.map(([a, b]) => [+(-1040 + a / 4.643).toFixed(1), +(-1160 + b / 4.643).toFixed(1)]);
export const ENDS = { 'Long Slide': foot([1003, 940], [990, 890], [968, 840], [956, 788], [972, 742], [1018, 726], [1062, 716], [1095, 700]),
  'Pigtail': [[895, 660], [830, 625], [780, 575], [700, 560], [640, 520], [650, 455], [730, 440], [830, 455], [910, 420], [905, 350], [830, 325], [730, 335], [640, 310], [630, 255], [690, 228], [760, 180], [820, 130], [850, 95]].map(([a, b]) => [+(-1360 + a / 2.9545).toFixed(1), +(-1140 + b / 2.9545).toFixed(1)]) };
