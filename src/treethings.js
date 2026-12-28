// What hangs in the skill tree in place of apples (Finn, 2026-12-27, of a tree hung with real things from whoever taught you: "that beats apples"): one small thing for each skill (skills.js), on a string from its own spur.
// None yet: an empty loop of string. Done: it is there, bare and unpainted. Got down: in its colors, and a bit bigger. skilltree.js draws them into the tree's one mesh. Used where the tree is told to be
// (createSchool's `things`): Story mode so far. name: what it is called, with its a. Each is drawn hanging from 0, 0, 0 down, in meters.
import * as THREE from 'three';

const PI = Math.PI, cyl = (r, R, h, n = 10) => new THREE.CylinderGeometry(r, R, h, n, 1), ball = (r, n = 9) => new THREE.SphereGeometry(r, n, 7), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), tor = (R, r, n = 16, arc = PI * 2) => new THREE.TorusGeometry(R, r, 5, n, arc), cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), oct = r => new THREE.OctahedronGeometry(r, 0), dome = r => new THREE.SphereGeometry(r, 12, 5, 0, PI * 2, 0, PI / 2);
const STEEL = 0xbcc2c7, IRON = 0x3a3f44, BLACK = 0x26282b, WOOD = 0xb07b45, DARK = 0x7a5230, RED = 0xc4402f, BLUE = 0x3a78b0, GREEN = 0x3f8a5a, YELLOW = 0xe9b838, ORANGE = 0xe8782e, CREAM = 0xf4ecd6, BRASS = 0xd0a344, PINK = 0xd96a86;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * PI * 2)).flat();
const bar = (x0, y0, x1, y1, r, c, z = 0) => [cyl(r, r, Math.hypot(x1 - x0, y1 - y0), 6), c, (x0 + x1) / 2, (y0 + y1) / 2, z, 0, 0, Math.atan2(x0 - x1, y1 - y0)];
const wheel = (R, y, x = 0, c = BLACK) => [[tor(R, R * 0.13), c, x, y, 0], ...[0, 1, 2].map(i => [cyl(0.003, 0.003, R * 2, 4), STEEL, x, y, 0, 0, 0, i * PI / 3]), [cyl(0.01, 0.01, 0.024, 8), STEEL, x, y, 0, PI / 2]];
const kendama = (tama, wood = 0xd6a878) => [[cyl(0.01, 0.013, 0.13, 8), wood, 0, -0.075, 0], [cone(0.008, 0.035), wood, 0, 0.004, 0], [cyl(0.013, 0.013, 0.07, 8), wood, 0, -0.035, 0, 0, 0, PI / 2], [cyl(0.028, 0.016, 0.022), wood, -0.042, -0.035, 0, 0, 0, PI / 2], [cyl(0.016, 0.024, 0.02), wood, 0.042, -0.035, 0, 0, 0, PI / 2], [ball(0.036, 11), tama, 0.045, -0.155, 0.01], bar(0.004, -0.045, 0.045, -0.125, 0.002, CREAM, 0.012)];
const cat = (c, y) => [[ball(0.034).scale(0.85, 1.2, 0.8), c, 0, y + 0.04, 0], [ball(0.024), c, 0, y + 0.092, 0.008], ...[-1, 1].map(s => [cone(0.01, 0.022, 4), c, s * 0.014, y + 0.117, 0.006]), bar(0.03, y + 0.015, 0.065, y + 0.06, 0.006, c)];
const bird = (c, belly) => [[ball(0.034).scale(1.35, 0.9, 0.85), c, 0, -0.05, 0], [ball(0.025), c, 0.045, -0.026, 0], [ball(0.024).scale(1.3, 0.8, 0.9), belly, 0.012, -0.061, 0.006], [cone(0.007, 0.024, 5), YELLOW, 0.078, -0.027, 0, 0, 0, -PI / 2], [box(0.05, 0.007, 0.022), c, -0.06, -0.044, 0, 0, 0, -0.25]];
const disc = (c, rim, tilt) => [[cyl(0.066, 0.07, 0.014, 20), c, 0, -0.07, 0, PI / 2 - 0.25, 0, tilt], [cyl(0.034, 0.034, 0.016, 16), rim, 0, -0.07, 0.002, PI / 2 - 0.25, 0, tilt]];

export const THINGS = {
  // Riding
  keep: ['a pedal', () => [[box(0.1, 0.05, 0.022), IRON, 0, -0.05, 0], [box(0.1, 0.008, 0.028), YELLOW, 0, -0.028, 0], [box(0.1, 0.008, 0.028), YELLOW, 0, -0.072, 0], [cyl(0.007, 0.007, 0.05, 8), STEEL, 0.072, -0.05, 0, 0, 0, PI / 2]]],
  pump: ['a spring', () => [...each(5, i => [[tor(0.03, 0.006, 14), RED, 0, -0.03 - i * 0.022, 0, PI / 2 + 0.2]]), [cyl(0.034, 0.034, 0.008), STEEL, 0, -0.012, 0], [cyl(0.034, 0.034, 0.008), STEEL, 0, -0.138, 0]]],
  log: ['a very small log', () => [[cyl(0.032, 0.034, 0.13, 9), DARK, 0, -0.045, 0, 0, 0, PI / 2], ...[-1, 1].map(s => [cyl(0.027, 0.027, 0.004, 9), CREAM, s * 0.066, -0.045, 0, 0, 0, PI / 2]), [cyl(0.008, 0.01, 0.04, 6), DARK, 0.02, -0.012, 0.01, 0.3, 0, -0.4], [oct(0.016), GREEN, 0.028, 0.006, 0.014]]],
  skid: ['half a tire', () => [[tor(0.068, 0.016, 14, PI * 1.15), BLACK, 0, -0.075, 0, 0, 0, -0.2], ...each(9, i => { const a = -0.2 + i / 8 * PI * 1.15; return [[box(0.014, 0.01, 0.034), IRON, Math.cos(a) * 0.085, -0.075 + Math.sin(a) * 0.085, 0, 0, 0, a]]; })]],
  berm: ['a pinwheel', () => [...each(4, (i, a) => [[new THREE.TetrahedronGeometry(0.036, 0).scale(1, 1, 0.3), [RED, YELLOW, BLUE, GREEN][i], Math.cos(a) * 0.036, -0.045 + Math.sin(a) * 0.036, 0.006, 0, 0, a]]), [ball(0.009), CREAM, 0, -0.045, 0.022], bar(0, -0.045, 0, -0.16, 0.005, WOOD, -0.01)]],
  track: ['a traffic light', () => [[box(0.05, 0.12, 0.04), IRON, 0, -0.065, 0], ...[RED, YELLOW, GREEN].map((c, i) => [ball(0.0165), c, 0, -0.03 - i * 0.035, 0.018])]],
  skinny: ['a very thin plank', () => [[box(0.022, 0.17, 0.012), WOOD, 0, -0.09, 0, 0, 0, 0.12], ...each(5, i => [[box(0.012, 0.003, 0.014), DARK, 0.007 - i * 0.004, -0.03 - i * 0.03, 0, 0, 0, 0.12]])]],
  sprint: ['a stopwatch', () => [[cyl(0.05, 0.05, 0.02, 18), BRASS, 0, -0.075, 0, PI / 2], [cyl(0.042, 0.042, 0.022, 18), CREAM, 0, -0.075, 0.001, PI / 2], [cyl(0.009, 0.009, 0.024, 8), BRASS, 0, -0.014, 0], [box(0.005, 0.036, 0.004), RED, 0.008, -0.062, 0.014, 0, 0, -0.45]]],
  // Bikes
  air: ['a tire gauge', () => [[cyl(0.042, 0.042, 0.022, 16), RED, 0, -0.045, 0, PI / 2], [cyl(0.035, 0.035, 0.024, 16), CREAM, 0, -0.045, 0.001, PI / 2], [box(0.004, 0.03, 0.004), BLACK, -0.007, -0.036, 0.015, 0, 0, 0.6], [cyl(0.008, 0.008, 0.06, 8), BRASS, 0, -0.112, 0]]],
  oil: ['an oil can', () => [[cyl(0.036, 0.042, 0.06, 12), GREEN, 0, -0.1, 0], [cone(0.036, 0.03, 12), GREEN, 0, -0.055, 0], [cone(0.008, 0.07), BRASS, 0.012, -0.018, 0, 0, 0, -0.25], [cyl(0.037, 0.0385, 0.018, 12), CREAM, 0, -0.1, 0]]],
  flat: ['a tube with a patch on', () => [[tor(0.058, 0.0135, 18), IRON, 0, -0.07, 0], [box(0.036, 0.03, 0.03), ORANGE, 0.055, -0.088, 0, 0, 0, 0.3], [cyl(0.004, 0.004, 0.03, 6), BRASS, 0, -0.112, 0]]],
  apart: ['a hex key', () => [bar(0, -0.01, 0, -0.14, 0.0085, STEEL), bar(0, -0.14, 0.055, -0.14, 0.0085, STEEL), [cyl(0.0125, 0.0125, 0.06, 8), BLUE, 0, -0.05, 0]]],
  fit: ['two cogs', () => [[-0.024, -0.05, 0.04, STEEL], [0.036, -0.1, 0.028, BRASS]].flatMap(([x, y, r, c], j) => [[cyl(r, r, 0.012, 16), c, x, y, 0, PI / 2], [cyl(r * 0.35, r * 0.35, 0.015, 10), BLACK, x, y, 0, PI / 2], ...each(12, (i, a) => [[box(r * 0.24, r * 0.3, 0.01), c, x + Math.sin(a + j * 0.2) * r * 1.08, y + Math.cos(a + j * 0.2) * r * 1.08, 0, 0, 0, -a - j * 0.2]])])],
  brakes: ['a brake lever', () => [[tor(0.017, 0.007, 12), BLACK, -0.03, -0.025, 0], bar(-0.02, -0.04, 0.05, -0.06, 0.009, STEEL), bar(0.05, -0.06, 0.066, -0.13, 0.008, STEEL), [ball(0.012), STEEL, 0.067, -0.135, 0]]],
  true: ['a wheel', () => wheel(0.066, -0.075)],
  bare: ['a frame', () => [bar(-0.03, -0.03, 0.055, -0.035, 0.007, BLUE), bar(-0.03, -0.03, -0.012, -0.12, 0.007, BLUE), bar(-0.012, -0.12, 0.058, -0.05, 0.008, BLUE), bar(-0.03, -0.035, -0.082, -0.11, 0.005, BLUE), bar(-0.012, -0.12, -0.082, -0.11, 0.005, BLUE), bar(0.054, -0.022, 0.062, -0.062, 0.009, BLUE), bar(0.062, -0.062, 0.084, -0.13, 0.006, STEEL), bar(-0.03, -0.03, -0.034, -0.005, 0.005, STEEL)]],
  // Kendama: Bea's eight, a color each
  ...Object.fromEntries([['mosh', 'red', RED], ['spike', 'yellow', YELLOW], ['world', 'blue', BLUE], ['light', 'white', CREAM], ['bird', 'green', GREEN], ['kflip', 'orange', ORANGE], ['juggle', 'pink', PINK], ['stilt', 'black', BLACK]].map(([id, word, c], i) => [id, [`${/^[aeiou]/.test(word) ? 'an' : 'a'} ${word} kendama`, () => kendama(c, i % 2 ? 0x9a6238 : 0xd6a878)]])),
  // Tricks
  wheelie: ['a trophy from ’71', () => [[cyl(0.04, 0.02, 0.055, 12), BRASS, 0, -0.045, 0], ...[-1, 1].map(s => [tor(0.017, 0.005, 10), BRASS, s * 0.044, -0.04, 0]), [cyl(0.007, 0.007, 0.03, 8), BRASS, 0, -0.085, 0], [box(0.06, 0.03, 0.05), DARK, 0, -0.112, 0]]],
  manual: ['a unicycle', () => [...wheel(0.045, -0.12), bar(0, -0.12, 0, -0.03, 0.006, RED, 0.012), [box(0.06, 0.014, 0.028), BLACK, 0, -0.024, 0.01, 0, 0, 0.12]]],
  r180: ['a spinning top', () => [[cyl(0.048, 0.048, 0.016, 14), YELLOW, 0, -0.062, 0], [cone(0.048, 0.055, 14), RED, 0, -0.098, 0, PI], [cone(0.03, 0.03, 14), BLUE, 0, -0.04, 0], [cyl(0.006, 0.006, 0.03, 8), WOOD, 0, -0.014, 0]]],
  stall: ['a cat on a log', () => [...cat(ORANGE, -0.13), [cyl(0.017, 0.018, 0.13, 8), DARK, 0, -0.142, 0, 0, 0, PI / 2]]],
  whip: ['a swallow', () => [[ball(0.024).scale(2.1, 0.8, 0.8), 0x2f4a7a, 0, -0.05, 0], [box(0.026, 0.006, 0.16), 0x2f4a7a, 0.006, -0.043, 0, 0, 0.35, 0.1], ...[-1, 1].map(s => [box(0.06, 0.005, 0.012), 0x2f4a7a, -0.066, -0.052, s * 0.013, 0, s * 0.25, 0]), [ball(0.012), RED, 0.044, -0.052, 0]]],
  nose: ['a red nose', () => [[ball(0.034, 12), RED, 0, -0.1, 0.01], bar(-0.03, -0.092, 0, -0.005, 0.0025, CREAM), bar(0.03, -0.092, 0, -0.005, 0.0025, CREAM)]],
  backflip: ['an acrobat', () => [bar(-0.05, -0.02, 0.05, -0.02, 0.006, WOOD), bar(-0.045, -0.02, 0, 0, 0.002, CREAM), bar(0.045, -0.02, 0, 0, 0.002, CREAM), ...[-1, 1].map(s => bar(s * 0.012, -0.022, s * 0.01, -0.075, 0.008, BLUE)), [box(0.042, 0.045, 0.024), RED, 0, -0.095, 0], [ball(0.018), 0xd9a37c, 0, -0.136, 0], ...[-1, 1].map(s => bar(s * 0.02, -0.11, s * 0.05, -0.15, 0.006, 0xd9a37c))]],
  line5: ['five beads', () => each(5, i => [[ball(0.0185), [RED, YELLOW, BLUE, GREEN, ORANGE][i], 0, -0.02 - i * 0.033, 0]])],
  // Camp
  pack: ['a rucksack', () => [[box(0.075, 0.09, 0.045), GREEN, 0, -0.075, 0], [box(0.079, 0.03, 0.05), 0x2f6a45, 0, -0.035, 0.002], [box(0.05, 0.036, 0.02), 0x2f6a45, 0, -0.092, 0.028], [cyl(0.018, 0.018, 0.09, 9), ORANGE, 0, -0.008, 0, 0, 0, PI / 2]]],
  pitch: ['a tent', () => [[new THREE.CylinderGeometry(0.052, 0.052, 0.11, 3).rotateX(PI / 2).rotateZ(PI), ORANGE, 0, -0.075, 0, 0, 0.7], [box(0.12, 0.006, 0.12), GREEN, 0, -0.104, 0, 0, 0.7]]],
  hammock: ['a hammock', () => [[tor(0.06, 0.013, 14, PI).scale(1, 0.7, 2.2), PINK, 0, -0.045, 0, 0, 0, PI], bar(-0.06, -0.045, 0, 0, 0.002, CREAM), bar(0.06, -0.045, 0, 0, 0.002, CREAM)]],
  fire: ['a box of matches', () => [[box(0.09, 0.055, 0.026), YELLOW, 0, -0.055, 0, 0, 0, 0.08], [box(0.06, 0.03, 0.028), RED, 0, -0.055, 0, 0, 0, 0.08], ...[-1, 0, 1].map(i => bar(i * 0.02, -0.1, i * 0.026, -0.14, 0.003, WOOD)), ...[-1, 0, 1].map(i => [ball(0.0065), RED, i * 0.026, -0.142, 0])]],
  cook: ['a frying pan, with an egg', () => [bar(0, -0.005, 0, -0.07, 0.007, BLACK), [cyl(0.046, 0.04, 0.014, 16), IRON, 0, -0.112, 0, PI / 2], [cyl(0.03, 0.03, 0.006, 9), 0xffffff, 0.004, -0.114, 0.008, PI / 2], [ball(0.0115), YELLOW, 0.007, -0.112, 0.012]]],
  coffee: ['a coffee pot', () => [[cyl(0.026, 0.036, 0.05, 8), STEEL, 0, -0.115, 0], [cyl(0.036, 0.024, 0.05, 8), STEEL, 0, -0.064, 0], [cone(0.034, 0.018, 8), STEEL, 0, -0.03, 0], [ball(0.007), BLACK, 0, -0.018, 0], bar(-0.034, -0.045, -0.056, -0.09, 0.006, BLACK), [cyl(0.029, 0.029, 0.008, 8), BLACK, 0, -0.089, 0]]],
  night: ['a lantern', () => [[cyl(0.028, 0.028, 0.05, 10), 0xffd98a, 0, -0.08, 0], [cyl(0.036, 0.036, 0.012, 10), GREEN, 0, -0.112, 0], [cone(0.038, 0.028, 10), GREEN, 0, -0.042, 0], ...each(4, (i, a) => [[cyl(0.003, 0.003, 0.06, 4), GREEN, Math.cos(a) * 0.032, -0.08, Math.sin(a) * 0.032]]), [tor(0.014, 0.003, 10), IRON, 0, -0.018, 0]]],
  saw: ['a bow saw', () => [[tor(0.062, 0.007, 14, PI).scale(1, 0.75, 1), ORANGE, 0, -0.065, 0], [box(0.125, 0.012, 0.003), STEEL, 0, -0.068, 0], ...each(8, i => [[cone(0.006, 0.01, 3), STEEL, -0.052 + i * 0.015, -0.078, 0, PI]])]],
  // Aim
  back: ['a disc', () => disc(ORANGE, YELLOW, 0.1)], fore: ['a disc that bends the other way', () => disc(BLUE, CREAM, -0.4)],
  putt: ['a bit of chain', () => each(6, i => [[tor(0.0125, 0.0042, 9).scale(0.75, 1.15, 1), STEEL, 0, -0.018 - i * 0.022, 0, 0, i % 2 ? PI / 2 : 0]])],
  mini: ['a flag from the ninth', () => [bar(0, 0, 0, -0.14, 0.004, CREAM), [box(0.055, 0.036, 0.004), RED, 0.03, -0.026, 0], [ball(0.018), 0xffffff, 0.024, -0.136, 0], [cyl(0.04, 0.044, 0.01, 12), GREEN, 0.006, -0.156, 0]]],
  sling: ['a slingshot', () => [bar(0, -0.075, 0, -0.15, 0.01, WOOD), bar(0, -0.078, -0.036, -0.02, 0.0085, WOOD), bar(0, -0.078, 0.036, -0.02, 0.0085, WOOD), bar(-0.036, -0.024, 0, -0.05, 0.003, RED, 0.014), bar(0.036, -0.024, 0, -0.05, 0.003, RED, 0.014), [box(0.02, 0.014, 0.006), DARK, 0, -0.052, 0.014]]],
  long: ['a can with a hole in it', () => [[cyl(0.032, 0.032, 0.09, 12), STEEL, 0, -0.065, 0, 0.1, 0, 0.12], [cyl(0.0325, 0.0325, 0.055, 12), BLUE, 0, -0.065, 0, 0.1, 0, 0.12], [cyl(0.007, 0.007, 0.004, 8), BLACK, 0.004, -0.055, 0.033, PI / 2]]],
  bow: ['a bow', () => [[tor(0.07, 0.006, 14, PI).scale(0.62, 1, 1), DARK, -0.01, -0.08, 0, 0, 0, -PI / 2], bar(-0.01, -0.012, -0.01, -0.148, 0.002, CREAM), bar(-0.05, -0.08, 0.07, -0.08, 0.003, WOOD), [cone(0.008, 0.02, 5), STEEL, 0.076, -0.08, 0, 0, 0, -PI / 2], [box(0.022, 0.016, 0.003), RED, -0.048, -0.08, 0]]],
  skeet: ['a clay that got away', () => [[dome(0.052).scale(1, 0.45, 1), ORANGE, 0, -0.07, 0, 0.9], [tor(0.05, 0.005, 16), BLACK, 0, -0.07, 0, PI / 2 + 0.9]]],
  // Slow days
  cafe: ['a cup', () => [[cyl(0.04, 0.032, 0.06, 12), BLUE, 0, -0.06, 0], [cyl(0.035, 0.035, 0.004, 12), 0x4a2f1d, 0, -0.029, 0], [tor(0.018, 0.005, 10), BLUE, 0.046, -0.058, 0], [cyl(0.041, 0.041, 0.006, 12), CREAM, 0, -0.034, 0]]],
  cat: ['a ball of wool', () => [[ball(0.045, 10), PINK, 0, -0.06, 0], ...[0, 0.7, 1.5, 2.3].map(a => [tor(0.0455, 0.0035, 16), RED, 0, -0.06, 0, a, a * 0.7]), bar(0.02, -0.1, 0.05, -0.15, 0.0035, RED)]],
  name: ['a wooden robin', () => bird(0x7a5a3c, RED)],
  photo: ['a camera', () => [[box(0.09, 0.055, 0.034), BLACK, 0, -0.055, 0], [box(0.092, 0.014, 0.036), STEEL, 0, -0.028, 0], [cyl(0.02, 0.02, 0.026, 12), IRON, 0.004, -0.058, 0.026, PI / 2], [cyl(0.014, 0.014, 0.028, 12), 0x6d9cc4, 0.004, -0.058, 0.027, PI / 2], [box(0.012, 0.007, 0.01), RED, -0.03, -0.018, 0]]],
  plant: ['a pressed leaf', () => [[box(0.09, 0.115, 0.006), CREAM, 0, -0.07, 0], [oct(0.03).scale(0.75, 1.35, 0.15), GREEN, 0, -0.064, 0.005], bar(0, -0.095, 0, -0.112, 0.002, DARK, 0.006)]],
  wild: ['some berries', () => [...[[0, -0.05], [-0.022, -0.072], [0.022, -0.07], [0, -0.09], [-0.012, -0.112], [0.014, -0.11]].map(([x, y], i) => [ball(0.0165), i % 2 ? 0x5a2f72 : 0x3f2a5e, x, y, i % 3 * 0.006]), ...[-1, 1].map(s => [oct(0.022).scale(1.3, 0.6, 0.2), GREEN, s * 0.03, -0.028, 0, 0, 0, s * -0.4])]],
  domino: ['a double six', () => [[box(0.05, 0.1, 0.014), CREAM, 0, -0.06, 0], [box(0.042, 0.002, 0.016), BLACK, 0, -0.06, 0], ...[-1, 1].flatMap(h => [-1, 1].flatMap(a => [-1, 0, 1].map(i => [cyl(0.0045, 0.0045, 0.003, 7), BLACK, a * 0.0125, -0.06 + h * 0.025 + i * 0.0135, 0.008, PI / 2])))]],
  hang: ['a lawn chair', () => [[box(0.06, 0.008, 0.055), GREEN, 0, -0.09, 0.012], [box(0.06, 0.07, 0.007), GREEN, 0, -0.055, -0.024, -0.25], ...[-1, 1].flatMap(s => [[cyl(0.0035, 0.0035, 0.075, 5), STEEL, s * 0.031, -0.112, 0.01, 0.6], [cyl(0.0035, 0.0035, 0.075, 5), STEEL, s * 0.031, -0.112, 0.01, -0.6], [box(0.008, 0.006, 0.06), WOOD, s * 0.034, -0.068, 0.014]])]],
  // Water, air
  rope: ['a rope with a knot in it', () => [bar(0, 0, 0, -0.14, 0.009, 0xd8bf8a), [ball(0.021), 0xc9ab70, 0, -0.1, 0], [tor(0.014, 0.008, 9), 0xd8bf8a, 0, -0.1, 0, PI / 2 + 0.4], ...[-1, 0, 1].map(i => bar(0, -0.135, i * 0.012, -0.165, 0.004, 0xd8bf8a))]],
  canoe: ['a canoe', () => [[ball(0.03, 12).scale(2.7, 0.75, 0.8), RED, 0, -0.06, 0], [ball(0.0265, 12).scale(2.6, 0.6, 0.72), WOOD, 0, -0.05, 0.004], bar(-0.05, -0.02, 0.05, -0.09, 0.0035, CREAM, 0.028), [box(0.012, 0.032, 0.004), CREAM, 0.052, -0.092, 0.028, 0, 0, 0.95]]],
  fish: ['a float', () => [[dome(0.032), RED, 0, -0.075, 0], [dome(0.032), 0xffffff, 0, -0.075, 0, PI], [cyl(0.004, 0.004, 0.05, 6), WOOD, 0, -0.03, 0], [cyl(0.003, 0.003, 0.05, 6), WOOD, 0, -0.125, 0]]],
  fly: ['a fly', () => [[tor(0.02, 0.0035, 10, PI * 1.3), STEEL, 0.02, -0.09, 0, 0, 0, PI], bar(0, -0.02, 0, -0.09, 0.008, BLACK), ...[-1, 1].map(s => [oct(0.03).scale(0.45, 1.4, 0.12), s < 0 ? ORANGE : CREAM, s * 0.022, -0.055, 0, 0, 0, s * 0.6]), [ball(0.01), RED, 0, -0.025, 0]]],
  sail: ['a boat', () => [[box(0.09, 0.022, 0.034), BLUE, 0, -0.126, 0], [cone(0.017, 0.03, 4), BLUE, 0.058, -0.126, 0, 0, 0, -PI / 2], bar(0, -0.01, 0, -0.12, 0.003, WOOD), [new THREE.ConeGeometry(0.046, 0.095, 3).scale(1, 1, 0.12), CREAM, 0.004, -0.062, 0]]],
  glide: ['a paper plane', () => [[cone(0.05, 0.12, 3).scale(1, 1, 0.16), CREAM, 0, -0.055, 0, 0.5, 0, -1.1], [cone(0.02, 0.11, 3).scale(0.4, 1, 1), 0xdfe6ea, 0, -0.064, 0, 0.5, 0, -1.1]]],
  para: ['a parachute', () => [[dome(0.055).scale(1, 0.7, 1), YELLOW, 0, -0.05, 0], [tor(0.054, 0.004, 16), RED, 0, -0.05, 0, PI / 2], ...[-1, 1].flatMap(s => [bar(s * 0.05, -0.05, 0, -0.13, 0.0018, CREAM), bar(s * 0.02, -0.05, 0, -0.13, 0.0018, CREAM, 0.02)]), [box(0.018, 0.03, 0.014), BLUE, 0, -0.142, 0]]],
  heli: ['a sycamore seed', () => [...[-1, 1].map(s => [oct(0.034).scale(1.5, 0.55, 0.1), 0xc99a4a, s * 0.045, -0.045, 0, 0, 0, s * 0.45]), ...[-1, 1].map(s => [ball(0.0125), DARK, s * 0.01, -0.062, 0])]],
};
const PLAIN = new THREE.Color(0xcdb795);
// Hung on: with(add, id, state, x, y, z): add is skilltree.js's, y where the string leaves the wood. swing: which way it has turned.
export function hang(add, tube, id, state, x, y, z, turn) {
  const down = state === 2 ? 0.075 : 0.065, k = state === 2 ? 1.12 : 0.8;
  if (state !== 1 && state !== 2) { add(tor(0.0135, 0.0022, 8), 0xe8dfc8, x, y - 0.035, z); tube([[x, y, z - 0.02, 0.0018], [x, y - 0.024, z, 0.0018]], 3, 0xe8dfc8); return; }
  tube([[x, y, z - 0.02, 0.0024], [x, y - down, z, 0.0024]], 3, 0xe8dfc8);
  const m = new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(k, k, k)).setPosition(x, y - down, z), e = new THREE.Euler(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), c = new THREE.Color();
  for (const [g, color, a = 0, b = 0, d = 0, rx = 0, ry = 0, rz = 0] of THINGS[id][1]()) { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(a, b, d), q.setFromEuler(e.set(rx, ry, rz)), one).premultiply(m)); c.set(color); if (state === 1) c.lerp(PLAIN, 0.86); add(g, c, 0, 0, 0); }
}
export const thingName = id => THINGS[id][0];
