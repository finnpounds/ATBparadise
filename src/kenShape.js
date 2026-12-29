// The kendama's shape as numbers: what kenModel.js turns on the lathe, and where the tama comes to rest on it (SEATS), which kendama.js plays by. No drawing.
//
// Metres, in the ken's own frame: y up the ken with the hand at 0, x along the sarado, big cup at -x. The outside sizes are the makers': a ken 169 mm tall and a
// sarado 73 mm long (Cereal's Elevate page: 16.9 cm, 75 mm the most the KWC allows), a 60 mm tama (Cereal's list of sizes: 60 to 62). How that is shared out
// between handle, spike and cups, and every radius, is a guess by eye. Until 2026-12-25 the ken was 263 mm tall and 116 across, for the same tama.
export const TIE = 0.05;                          // the string is tied at the sarado, 5 cm up the ken
export const TAMA = 0.03, HOLE = 0.0112, BEVEL = 0.0135, DEEP = 0.048;   // the tama's radius, its hole's, the bevel's outer edge, and how deep the hole goes

// Turned about y, from the middle of the base cup out over its rim and up to the tip: [radius, y]. A point written twice is an edge.
export const KEN = [[0, -0.0515], [0.006, -0.0523], [0.0115, -0.0548], [0.0158, -0.0584], [0.0168, -0.059], [0.0178, -0.0586], [0.0186, -0.0572], [0.0186, -0.0552], [0.0174, -0.0525], [0.0146, -0.0485],
  [0.0121, -0.0435], [0.0109, -0.037], [0.0106, -0.028], [0.0109, -0.016], [0.0115, -0.002], [0.0122, 0.012], [0.0128, 0.023], [0.0128, 0.0285], [0.0121, 0.0315], [0.0112, 0.0325], [0.0112, 0.0325], [0.0094, 0.0325], [0.0094, 0.0325],
  [0.0092, 0.0365], [0.0089, 0.062], [0.0081, 0.076], [0.0068, 0.091], [0.0054, 0.103], [0.0045, 0.1075], [0.003, 0.1096], [0, 0.11]];
// Turned about x, from the middle of the big cup to the middle of the small one: [radius, x].
export const SARADO = [[0, -0.0288], [0.007, -0.0297], [0.013, -0.0323], [0.0183, -0.0368], [0.0195, -0.0379], [0.0207, -0.0378], [0.0216, -0.0366], [0.0217, -0.0348], [0.0209, -0.0308], [0.0188, -0.0255], [0.0163, -0.0205], [0.0163, -0.0205],
  [0.0152, -0.0195], [0.0146, -0.0165], [0.0142, -0.008], [0.0142, 0.007], [0.0145, 0.0145], [0.015, 0.0175], [0.0158, 0.0185], [0.0158, 0.0185], [0.0174, 0.0225], [0.0187, 0.0275], [0.0192, 0.0315], [0.0191, 0.0336], [0.0182, 0.0348], [0.0171, 0.0349],
  [0.016, 0.0339], [0.0115, 0.0306], [0.006, 0.0284], [0, 0.0277]];

const up = r => Math.sqrt(TAMA * TAMA - r * r);   // from a ring of that radius round the tama to its middle
const RIM = { big: [0.0195, -0.038], small: [0.0171, 0.035], base: [0.0168, -0.059] }, LIP = 0.002;   // where each cup's rim is highest; how far a rim goes into the hole's bevel
export const BASE_RIM = RIM.base;
export const SEATS = {
  big: [RIM.big[1] - up(RIM.big[0]), TIE, 0], small: [RIM.small[1] + up(RIM.small[0]), TIE, 0], base: [0, RIM.base[1] - up(RIM.base[0]), 0],
  spike: [0, TIE + 0.0142 + up(BEVEL), 0],        // the bevel down on the sarado
  bird: [-(TAMA + 0.0068), TIE + 0.0215 + up(BEVEL) - LIP, 0], lbird: [TAMA + 0.0068, TIE + 0.019 + up(BEVEL) - LIP, 0],   // against the spike, the rim in the hole
  handle: [-(0.0186 + up(BEVEL) - 0.005), -0.0555, 0],   // on the side of the base cup, its round edge well into the hole
};
