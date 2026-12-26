// Bridges over the gaps (Finn, 2026-12-22, of a waterfall at the head of a deep gully: "there should be little rope bridges and various just cool
// types of bridges across any gap like this, where there's a trail that could cross it. Like a few of them"; "you should be able to repair bridges").
// Where each goes, found offline by a search over the finished map (level lips, a real drop between, a short dry way to a trail at each end),
// and laid last of all with no dice, so nothing placed moves. The ground
// under one stays what it was: you can ride or walk along the gully below. The rules are in world.js (layCrossings, mendCrossing), the repair is
// a trail job (trailwork.js, 'bridge'), and crossingMesh.js draws them. No rendering here.
//
// Each: { name, style, a, b (the two lips, [x, z]), w (the deck, metres; the style's own if unsaid), to: [from a, from b] (where a short new trail goes to
// from each lip, [x, z] and how far out in line with the bridge it bends, metres; null where the lip is on a trail already), broken }. A map's generated file can carry its own in the same shape (places.crossings), which
// come first. Saves know a bridge by its number, so add new ones at a list's end.
// Styles: rope (sags, rope sides), log (two felled trunks, slats across), trestle (planks on timber legs), cable (steel ropes between two towers),
// bow (an arched timber bridge). Up to 45 m, the lips within 12% of level.
import { layCrossings as lay } from './world.js';
import { MAP_ID } from './maps.js';
import { falls } from './falls.js';

export const SPOTS = {
  fourwinds: [
    { name: 'Grünbach Rope Bridge', style: 'rope', a: [-102.8, -655.8], b: [-85.4, -651.2], to: [[-118.5, -663.6, 12], [-38.5, -669, 8]] },
    { name: 'Kitsune Bridge', style: 'bow', a: [827.7, -371.7], b: [818.5, -362.5], to: [[832.5, -382.9, 12], [806, -370.1, 8]] },
    { name: 'Bald Knob Hanging Bridge', style: 'cable', a: [-819.0, 392.4], b: [-833.5, 417.5], to: [[-822.2, 388.1, 2.7], [-836.5, 416.9, 3]], broken: true },
    { name: 'Gooseneck Rope Bridge', style: 'rope', a: [953.2, 916.7], b: [942.3, 957.3], to: [[950.2, 914.4, 1.5], [940, 957.8, 1.5]], broken: true },
    { name: 'Riverwalk Trestle', style: 'trestle', a: [438.5, 326.5], b: [453.0, 351.6], to: [[442.1, 286.1, 12], [458, 356.6, 5]], broken: true },
  ],
  paradise: [
    { name: 'Rattlesnake Rope Bridge', style: 'rope', a: [-429.0, -174.0], b: [-394.0, -174.0], to: [[-432.5, -176.2, 5], [-392.5, -176.5, 5]], broken: true },
    { name: 'Kingfisher Trestle', style: 'trestle', a: [219.5, 272.5], b: [193.4, 298.6], to: [[220.5, 272, 3], [163.1, 257.3, 8]] },
  ],
  ridgegap: [
    { name: 'Kettle Brook Rope Bridge', style: 'rope', a: [133.5, -291.6], b: [103.6, -283.6], to: [[133.2, -298.4, 8], [101.8, -282.4, 1.5]] },
    { name: 'Fire Tower Hanging Bridge', style: 'cable', a: [601.0, 475.5], b: [580.0, 511.9], to: [[598.6, 470, 3], [578.1, 514.6, 3]], broken: true },
    { name: 'Bottom Road Trestle', style: 'trestle', a: [432.7, 287.3], b: [412.2, 307.8], to: [[432.9, 284.3, 5], [410.7, 309.4, 1.5]], broken: true },
  ],
  bridges: [
    { name: 'Blue Hole Rope Bridge', style: 'rope', a: [-155.7, 750.3], b: [-128.1, 777.9], to: [[-141.2, 734.6, 1.5], [-122.6, 777.7, 5]] },
    { name: 'Pinnacle Trestle', style: 'trestle', a: [317.7, 498.3], b: [292.2, 523.8], to: [[319.6, 497.6, 1.5], [288.4, 523.3, 3]], broken: true },
  ],
  driftless: [
    { name: 'Goat Prairie Log', style: 'log', a: [629.8, 484.4], b: [621.1, 486.8], to: [[652, 481.1, 12], [610.8, 510.2, 1.5]] },
    { name: 'Spring Creek Rope Bridge', style: 'rope', a: [650.5, -429.5], b: [659.3, -420.7], to: [[639.1, -439.3, 12], [670, -410.5, 1.5]], broken: true },
    { name: 'Timber Coulee Bow', style: 'bow', a: [-452.9, -402.8], b: [-444.2, -400.4], to: [[-455.6, -402.6, 1.4], [-427.2, -406.8, 12]] },
    { name: 'Timber Creek Log', style: 'log', a: [-523.2, -649.3], b: [-531.9, -647.0], to: [[-512.6, -648.2, 5.3], [-538.6, -646.2, 12]], broken: true },
  ],
  fellsisland: [
    { name: 'Silver Mine Rope Bridge', style: 'rope', a: [625.1, 287.6], b: [636.0, 328.2], to: [[630.3, 273.5, 1.5], [604.6, 337.2, 8]] },
    { name: 'Gerry Hill Trestle', style: 'trestle', a: [510.6, 27.7], b: [518.6, 57.7], to: [[524.2, 15.7, 1.5], [522.7, 64.6, 8]], broken: true },
    { name: 'Reservoir Hanging Bridge', style: 'cable', a: [-169.5, -355.0], b: [-200.7, -337.0], to: [[-163.3, -354, 5], [-181.4, -300.8, 1.5]], broken: true },
    { name: 'Brooks Road Bow', style: 'bow', a: [-20.5, 489.3], b: [-7.5, 511.8], to: [[-20.5, 487.2, 5], [-4.9, 514.4, 8]] },
  ],
  highland: [
    { name: 'Heather Rope Bridge', style: 'rope', a: [-219.4, -558.6], b: [-213.4, -536.3], to: [[-200.5, -589.2, 12], [-191.9, -527.8, 12]], broken: true },
    { name: 'Tarsuinn Log', style: 'log', a: [115.0, -146.7], b: [121.5, -135.4], to: [[81.6, -165.1, 12], [124.2, -111.8, 1.5]] },
  ],
  redwood: [
    { name: 'Tanoak Rope Bridge', style: 'rope', a: [4.6, -243.2], b: [0.8, -254.6], to: [[5.7, -229.1, 1.5], [-5.7, -269, 1.5]] },
    { name: 'Bear Creek Log', style: 'log', a: [-217.8, -307.8], b: [-208.6, -298.6], to: [[-220.5, -308.5, 5], [-209.9, -296.9, 1.5]] },
    { name: 'Cathedral Hanging Bridge', style: 'cable', a: [328.2, 552.0], b: [289.6, 562.4], to: [[345, 530, 8], [268.7, 552.7, 1.5]], broken: true },
    { name: 'Big Tree Log', style: 'log', a: [-178.4, 378.2], b: [-181.0, 387.9], to: [[-128.3, 384.2, 8], [-191.4, 400.4, 12]], broken: true },
    { name: 'Mill Creek Trestle', style: 'trestle', a: [372.7, 725.3], b: [348.0, 750.0], to: [[374.7, 724.2, 1.5], [333.7, 758, 1.5]] },
  ],
  volcano: [
    { name: 'Strand Line Rope Bridge', style: 'rope', a: [220.9, 757.0], b: [255.6, 777.0], to: [[218.1, 735.8, 5], [269.8, 737.7, 8]] },
    { name: 'Cauldron Rope Bridge', style: 'rope', a: [85.5, -171.6], b: [47.9, -161.5], to: [[90.5, -188.8, 12], [36.1, -175.1, 12]], broken: true },
  ],
  strade: [
    { name: 'Ponte del Vento', style: 'bow', a: [778.5, -337.0], b: [787.5, -321.4], to: [[785.6, -346.4, 12], [789.4, -319.2, 1.5]] },
    { name: 'Ponte Tibetano', style: 'rope', a: [-910.4, -263.8], b: [-914.1, -250.3], to: [[-930.2, -302.9, 12], [-930.1, -224.9, 5]], broken: true },
    { name: 'Ponte del Lago', style: 'trestle', a: [615.0, -273.6], b: [626.5, -253.7], to: [[627.3, -281.2, 1.5], [634.3, -244.3, 8]] },
    { name: 'Ponte dei Lecci', style: 'log', a: [-418.2, 52.2], b: [-429.5, 63.5], to: [[-405.7, 38.3, 1.5], [-454, 48.5, 1.5]], broken: true },
  ],
  fattire: [
    { name: 'Barchan Cable Bridge', style: 'cable', a: [-636.9, -206.5], b: [-596.3, -195.7], to: [[-640.1, -207.4, 1.5], [-594.3, -196.6, 1]] },
    { name: 'North Dune Trestle', style: 'trestle', a: [27.2, -692.8], b: [56.8, -663.2], to: [[37.8, -703.8, 1.5], [35.9, -650.1, 8]], broken: true },
  ],
  dropout: [
    { name: 'Flatground Hanging Bridge', style: 'cable', a: [8, -228], b: [29.1, -196.4], to: [[-23.3, -231.4, 8], [25.7, -192.9, 1.5]] },
    { name: 'Halfway Rope Bridge', style: 'rope', a: [-58, -570], b: [-34, -546], to: [[-84.8, -617.8, 8], [-11.6, -530.9, 8]], broken: true },
  ],
  highflange: [
    { name: 'Tarn Bow Bridge', style: 'bow', a: [-212.9, -349.4], b: [-187.1, -338.6], to: [[-215.3, -358.5, 3.8], [-181.7, -330.3, 4]] }, 
    { name: 'Paddock Trestle', style: 'trestle', a: [-492.9, 74.6], b: [-467.1, 85.4], to: [[-493.3, 60.9, 5.5], [-460.1, 88.2, 3]], broken: true }, 
  ],
};
export function layCrossings(broke) {
  falls();                       // found (and kept) before a deck hangs over one
  return lay(SPOTS[MAP_ID] ?? [], broke);
}
