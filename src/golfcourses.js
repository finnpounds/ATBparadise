// The mini golf courses: a different one in each place there is mini golf (Finn, 2026-12-21: "I want some variety of courses
// from place to place where you can find mini golf, and some maybe even, yeah, holes that are a little bigger or something.
// Cool little features, this and that"). Plain data; minigolf.js says what a hole can be made of and rolls the ball.
//
// The Fells keep the first nine. Every other map has a course of its own on the same plot (32 by 12 m, found in venues.js),
// and Four Winds has a small one more in each of its four countries (at: [x, z, yaw], found round `near` by tools/golfspots.mjs).
// Pars are what someone a little shaky (2 degrees, 6% of power) takes on average, from tools/golfpar.mjs.
import { prep } from './minigolf.js';

const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
// A box with its far corners cut off, so a ball isn't stuck in them.
const cut = (w, len, c = 0.6) => [[-w, 0], [w, 0], [w, len - c], [w - c, len], [c - w, len], [-w, len - c]];
// Points round a circle's rim, for round greens and curved lanes: from heading a0 to a1 (radians, 0 is up the hole).
const arc = (cu, cv, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cu + r * Math.sin(a), cv + r * Math.cos(a)]; });
const PI = Math.PI;
// Walls across a lane from u0 to u1 at v, with a gap in them (half wide) at u.
const gate = (u0, u1, v, u, gap) => [[[u0, v], [u - gap, v]], [[u + gap, v], [u1, v]]];
// A wall round part of a circle, in short rails.
const ring = (cu, cv, r, a0, a1, n = 10) => arc(cu, cv, r, a0, a1, n).slice(1).map((p, i, all) => [i ? all[i - 1] : arc(cu, cv, r, a0, a1, n)[0], p]);
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));

// A lane of n legs, p apart, up and down between b and top, its ends turned in half circles.
const snake = (n, p, top, b) => {
  const pts = [[0, 0]];
  for (let i = 0; i < n - 1; i++) pts.push(...(i % 2 ? arc((i + 0.5) * p, b, p / 2, -PI / 2, -PI * 1.5, 10) : arc((i + 0.5) * p, top, p / 2, -PI / 2, PI / 2, 10)));
  return [...pts, [(n - 1) * p, n % 2 ? top + 0.4 : b - 0.4]];
};
// A lane winding in clockwise round cu, cv from radius r0 to r1.
const spiral = (cu, cv, r0, r1, turns) => Array.from({ length: Math.round(turns * 20) + 1 }, (_, i) => { const t = i / Math.round(turns * 20), a = -PI / 2 + t * turns * 2 * PI, r = r0 + (r1 - r0) * t; return [cu + r * Math.sin(a), cv + r * Math.cos(a)]; });
// A lane's profile over n rollers, wl long and amp high, from s0.
const humps = (s0, n, wl, amp) => Array.from({ length: 2 * n + 1 }, (_, i) => [s0 + i * wl / 2, i % 2 ? amp : 0]);

// The first nine's pars are as they always were; the rest come from tools/golfpar.mjs.
const PARS = {
  fells: [2, 2, 3, 3, 2, 3, 3, 3, 3],
  fourwinds: [2, 3, 2, 3, 2, 3, 4, 3, 3],
  paradise: [2, 2, 3, 2, 2, 2, 2, 5, 3],
  ridgegap: [2, 4, 3, 5, 3, 3, 2, 4],
  bridges: [3, 2, 2, 3, 3, 2, 2, 2],
  tutorial: [2, 2, 3, 2, 3, 3],
  driftless: [2, 3, 2, 3, 3, 3, 2, 2],
  fellsisland: [2, 3, 2, 3, 3, 3, 2, 3],
  highland: [2, 2, 3, 3, 2, 3, 3, 3],
  redwood: [3, 4, 2, 3, 4, 2, 3, 2],
  volcano: [3, 4, 3, 2, 2, 2, 2, 2],
  strade: [3, 2, 3, 3, 4, 3, 3, 2],
  fattire: [2, 3, 2, 4, 2, 2, 3, 2],
  wheelhouse: [2, 3, 4, 3, 3, 3],
  homespoke: [2, 2, 3, 2, 3, 3],
  harvard: [3, 2, 3, 2, 3, 3],
  dropout: [2, 2, 3, 2, 2, 4],
  highflange: [2, 2, 2, 3, 4, 3],
  alm: [2, 2, 2, 3, 2],
  hoodoo: [2, 2, 2, 4, 3],
  momiji: [2, 3, 3, 3, 3],
  headlands: [4, 3, 5, 3, 2],
  arcade: [3, 3, 2, 3, 3, 3],
  bobrun: [2, 3, 2, 3, 3],
  dockside: [3, 3, 3, 3, 3],
  toybox: [3, 3, 2, 3, 3],
};

// How a course looks. felt, rail, deck, flag, water, sand: colours.
const GREEN = { felt: 0x2f8f4e, rail: 0xa07a4f, deck: 0x7a5a3a, flag: 0xfacc15, water: 0x3b82c4, sand: 0xd9c48a };

export const GOLF_COURSES = {
  fells: { name: 'The First Nine', blurb: 'Bike bits and old tyres', look: GREEN, holes: [
    { name: 'Spoke', outline: rect(-0.6, 0, 0.6, 8), tee: [0, 0.7], cup: [0.15, 7.1],
      hills: [{ u: -0.05, v: 4, r: 0.9, h: 0.05 }], blurb: 'A straight one with a hump in the middle' },
    { name: 'Dogleg', outline: [[-1.6, 0], [-0.4, 0], [-0.4, 6.4], [1.8, 6.4], [1.8, 8], [-1.6, 8]], tee: [-1, 0.7], cup: [1.25, 7.2], way: [[-1, 0.7], [-1, 7.2], [1.25, 7.2]],
      blurb: 'Bank it off the back rail round the corner' },
    { name: 'Old Tyres', outline: [[-1.5, 0], [1.5, 0], [1.5, 8.2], [0.8, 9], [-0.8, 9], [-1.5, 8.2]], tee: [0, 0.7], cup: [0, 8],
      tyres: [{ u: -0.75, v: 4.6, r: 0.24 }, { u: 0.75, v: 4.6, r: 0.24 }, { u: 0, v: 6.2, r: 0.24 }], blurb: 'Three old tyres, and they kick' },
    { name: 'The Crank', outline: rect(-0.7, 0, 0.7, 10.5), tee: [0, 0.7], cup: [0.3, 9.6],
      cranks: [{ u: 0, v: 5.2, len: 0.55, w: 1.6, hub: 0.06 }], blurb: 'Time it past the crank arms' },
    { name: 'Pump Track', outline: rect(-0.65, 0, 0.65, 10.5), tee: [0, 0.7], cup: [0, 9.6],
      rollers: [{ v0: 2, wl: 1.6, n: 4, amp: 0.08 }], blurb: 'Four rollers: too soft and it sits in a dip' },
    { name: 'The Pond', outline: rect(-1.8, 0, 1.8, 9.5), tee: [0.6, 0.7], cup: [0.1, 8.3],
      water: [{ u: -0.5, v: 4.6, r: 1.15 }], sand: [{ u: 0.95, v: 7.6, r: 0.45 }], blurb: 'Round the pond, short of the sand' },
    { name: 'Culvert', outline: rect(-1.75, 0, 1.75, 10), tee: [0, 0.7], cup: [-1, 8.6],
      walls: [[[-1.75, 5.2], [1, 5.2]]], pipes: [{ u: -1.1, v: 4.2, r: 0.11, out: [-1.1, 5.75], yaw: 0.05, speed: 1.55 }],
      blurb: 'The long way round, or down the pipe' },
    { name: 'Mesa', outline: rect(-1.2, 0, 1.2, 10), tee: [0, 0.7], cup: [0, 7],
      mesas: [{ u: 0, v: 7, r: 0.85, h: 0.2, edge: 0.7 }], hills: [{ u: 0, v: 7, r: 0.4, h: -0.025 }], blurb: 'Up onto the top and stop there' },
    { name: 'Switchback', outline: rect(-1.8, 0, 1.8, 11.5), tee: [-1, 0.7], cup: [-1.1, 10.3],
      walls: [[[-1.8, 3.6], [0.9, 3.6]], [[1.8, 7.4], [-0.9, 7.4]]], tyres: [{ u: 0, v: 5.5, r: 0.2 }], tilt: [0.012, 0], way: [[-1, 0.7], [1.35, 3.6], [-1.35, 7.4], [-1.1, 10.3]],
      blurb: 'Zigzag up a lane that leans right' },
  ] },

  fourwinds: { name: 'Hollis Square Putters', blurb: 'College town golf, with a long way round', look: { ...GREEN, rail: 0x8c2f39, deck: 0x6b4a3a, flag: 0xf4f4f4 }, holes: [
    { name: 'Orientation', lane: { pts: [[0, 0], [0, 5.6]], w: 0.55, round: 1.1 }, tee: [0, 0.7], cup: [0.4, 5.9], hills: [{ u: 0.1, v: 3.4, r: 0.8, h: 0.05 }], blurb: 'A bump, then a round green' },
    { name: 'The Clock Tower', outline: rect(-0.85, 0, 0.85, 9), tee: [0, 0.7], cup: [0.25, 8], walls: gate(-0.85, 0.85, 5, 0, 0.18),
      gates: [{ u: 0, v: 5, w: 0.85, gap: 0.18, look: 'clock' }], movers: [{ u: 0, v: 4.6, du: 0.45, r: 0.11, T: 2.6, look: 'pendulum' }], blurb: 'Past the pendulum and through the door' },
    { name: 'Hollis Gondola', lane: { pts: [[0, 0], [0, 10.4]], w: 1 }, climb: [[5, 0], [6, 0.6]], tee: [0.2, 0.7], cup: [0.4, 9.1],
      pipes: [{ u: -0.6, v: 4.2, r: 0.13, out: [-0.6, 6.6], yaw: 0.4, speed: 1.6, time: 3.2, lift: 0.35, look: 'cabin' }], blurb: 'Hit it hard up the bank, or roll it soft onto the gondola' },
    { name: 'Loop Line', outline: rect(-0.75, 0, 0.75, 9.6), tee: [0, 0.7], cup: [0.4, 8.4], walls: gate(-0.75, 0.75, 3.6, 0, 0.16), loops: [{ u: 0, v: 3.6, r: 0.2 }], blurb: 'Loop the loop: too soft and it comes back' },
    { name: 'Red Line', outline: cut(1.4, 9.4), tee: [0, 0.7], cup: [-0.3, 8.3],
      movers: [{ u: 0, v: 3.4, du: 1.05, r: 0.2, T: 5, look: 'trolley' }, { u: 0, v: 5.8, du: 1.05, r: 0.2, T: 4, phase: 2, look: 'trolley' }], blurb: 'Two trolleys, never on time' },
    { name: 'The Arcade', outline: cut(1.9, 10, 0.9), tee: [0, 0.7], cup: [0, 9],
      tyres: [[-1, 3.8], [1, 3.8], [0, 4.9], [-1.1, 6], [1.1, 6], [0, 7.4]].map(([u, v]) => ({ u, v, r: 0.22 })), posts: [[-0.5, 8.2], [0.5, 8.2]].map(([u, v]) => ({ u, v, r: 0.06, look: 'pin' })), blurb: 'A pinball table with a hole in it' },
    { name: 'The Grand Tour', lane: { pts: snake(4, 1.32, 10.8, 1.2), w: 0.51 }, climb: humps(2.4, 3, 1.5, 0.08), troughs: [[26, 33, 0.16]], tee: [0, 0.7], cup: [3.96, 1.5],
      kicks: [{ u0: 0.8, u1: 1.84, v: 7.4, h: 0.12, len: 0.6, dir: -1 }], water: [{ u0: 0.8, v0: 6.5, u1: 1.84, v1: 7.39 }],
      posts: [{ u: 2.45, v: 5, r: 0.09, look: 'tree' }, { u: 2.85, v: 6.6, r: 0.09, look: 'tree' }], blurb: 'A hundred and thirty feet of it: rollers, a jump, a slalom, a half pipe' },
    { name: 'The Quad', outline: cut(1.2, 8.4, 0.5), tee: [0, 0.7], cup: [0, 5.3], posts: [[-0.55, 4.6], [0.55, 4.6], [-0.55, 6], [0.55, 6]].map(([u, v]) => ({ u, v, r: 0.1, look: 'tree' })), mesas: [{ u: 0, v: 5.3, r: 0.35, h: 0.06, edge: 0.4 }], blurb: 'Between four elms, onto a rise' },
    { name: 'Commencement', outline: rect(-1.5, 0, 1.5, 9), tee: [0, 0.7], cup: [0.45, 8], walls: [[[-1.5, 4.4], [1.5, 4.4]]], way: [[0, 0.7], [0.95, 3.7], [0.7, 8]],
      pipes: [{ u: -0.95, v: 3.7, r: 0.13, out: [-1, 5], yaw: 0.1, speed: 1.5 }, { u: 0, v: 3.7, r: 0.13, out: [0, 5], yaw: -0.5, speed: 1.5 }, { u: 0.95, v: 3.7, r: 0.13, out: [0.7, 6.8], yaw: 0, speed: 1.3 }], hills: [{ u: 0.95, v: 2.8, r: 0.5, h: 0.07 }], blurb: 'Three pipes. The one on the left knows the way' },
  ] },

  paradise: { name: 'Paradise Putt Park', blurb: 'A bike park for a ball', look: { ...GREEN, felt: 0x2a9d6f, rail: 0x1f7a8c, deck: 0x8a6a45, flag: 0xff7a59 }, holes: [
    { name: 'Warm-up Berm', lane: { pts: snake(2, 1.8, 7.4, 0.4), w: 0.6 }, berms: [[6.6, 11, 0.22, -1]], tee: [0, 0.7], cup: [1.8, 2], blurb: 'One big berm and back down' },
    { name: 'Roller Derby', lane: { pts: [[0, 0], [0, 11.4]], w: 0.6 }, climb: humps(1.8, 5, 1.5, 0.08), tee: [0, 0.7], cup: [0, 10.5], blurb: 'Five rollers: keep it moving' },
    { name: 'Island Green', outline: cut(2, 9.4), tee: [0, 0.7], cup: [0.2, 6.4], water: [{ u: 0, v: 6.2, r: 1.65 }], dry: [{ u: 0, v: 6.2, r: 0.8 }, { u0: -0.2, v0: 4.3, u1: 0.2, v1: 6 }], blurb: 'Over the causeway to the island' },
    { name: 'Table Top', lane: { pts: [[0, 0], [0, 10.2]], w: 0.65 }, tee: [0, 0.7], cup: [0.1, 9.2], kicks: [{ u0: -0.65, u1: 0.65, v: 3.6, h: 0.17, len: 0.8 }], water: [{ u0: -0.65, v0: 3.61, u1: 0.65, v1: 4.5 }], sand: [{ u: -0.35, v: 7.6, r: 0.3 }], blurb: 'Send it' },
    { name: 'Baldy Road', lane: { pts: snake(3, 1.5, 10.6, 1.25), w: 0.55 }, climb: [[2.5, 0], [9, 0.25], [12.5, 0.25], [20, 0.5], [24, 0.5], [30, 0.75]], tee: [0, 0.7], cup: [3, 10.4],
      pipes: [{ u: -0.3, v: 2.4, r: 0.12, out: [3, 7.6], yaw: 0, speed: 1.5, time: 5, lift: 0.5, look: 'chair' }], blurb: 'Switchbacks to the summit, or a slow roll to the chairlift' },
    { name: 'The Mesa', outline: cut(1.6, 9), tee: [0, 0.7], cup: [0.25, 6.4], mesas: [{ u: 0, v: 6.2, r: 0.9, h: 0.3, edge: 0.6 }], hills: [{ u: 0.25, v: 6.4, r: 0.4, h: -0.025 }], blurb: 'Up the side and stop on top' },
    { name: 'Huckleberry', lane: { pts: Array.from({ length: 31 }, (_, i) => [0.85 * Math.sin(i / 30 * 9.4), i * 0.375]), w: 0.5 }, troughs: [[1.5, 13.5, 0.2]], tee: [0.15, 0.5], cup: [0.05, 10.8], blurb: 'Ride the walls down a flow trail' },
    { name: 'Creek Gap', outline: cut(1.6, 9.6), tee: [0, 0.7], cup: [0, 8.6], water: [{ u0: -1.6, v0: 4.2, u1: 1.6, v1: 4.9 }], dry: [{ u0: -1.25, v0: 4.1, u1: -0.7, v1: 5 }, { u0: 0.55, v0: 4.1, u1: 1.25, v1: 5 }],
      tyres: [{ u: 0, v: 6.6, r: 0.24 }, { u: -0.95, v: 7.3, r: 0.2 }], way: [[0, 0.7], [0.9, 4.1], [0.9, 5.2], [0, 8.6]], blurb: 'Two bridges, two tyres' },
    { name: 'Palm Row', outline: rect(-0.95, 0, 0.95, 8.4), tee: [0, 0.7], cup: [0, 7.6], posts: [[-0.35, 2.8], [0.35, 3.8], [-0.35, 4.8], [0.35, 5.8]].map(([u, v]) => ({ u, v, r: 0.1, look: 'palm' })), tilt: [0.01, 0], blurb: 'Thread the palms' },
  ] },

  ridgegap: { name: 'The Mill Yard', blurb: 'Belts, stacks and a water wheel', look: { ...GREEN, felt: 0x3b7d4f, rail: 0x8a4b38, deck: 0x5f5148, flag: 0xffd166 }, holes: [
    { name: 'Three Ridges', lane: { pts: [[0, 0], [0, 10.6]], w: 0.7 }, climb: [[1.8, 0], [2.8, 0.12], [3.8, 0], [5, 0.22], [6.2, 0], [7.2, 0.12], [8.2, 0]], tee: [0, 0.7], cup: [0.3, 9.7], blurb: 'Over all three, and the middle one is the tall one' },
    { name: 'The Water Wheel', outline: rect(-1, 0, 1, 9.2), tee: [0, 0.7], cup: [-0.3, 8.2], walls: gate(-1, 1, 4.8, 0.3, 0.2), mills: [{ u: 0.3, v: 4.8, gap: 0.2, w: 1.1, look: 'wheel' }], way: [[0, 0.7], [0.3, 4.6], [-0.3, 8.2]], blurb: 'Through between the paddles' },
    { name: 'Log Flume', lane: { pts: [[0, 0], [0, 7], [2.1, 7], [2.1, 0]], w: 0.6 }, tee: [0, 0.7], cup: [2.1, 1.2], belts: [{ u0: 0.6, v0: 6.4, u1: 1.8, v1: 7.6, vu: 1.6, look: 'flume' }, { u0: 1.5, v0: 4, u1: 2.7, v1: 6.4, vv: -1.7, look: 'flume' }], blurb: 'Reach the flume and it carries you round' },
    { name: 'Stone Walls', outline: rect(-1.4, 0, 1.4, 10.6), tee: [0, 0.7], cup: [0.5, 9.8], walls: [...gate(-1.4, 1.4, 3, -0.7, 0.34), ...gate(-1.4, 1.4, 5.4, 0.6, 0.34), ...gate(-1.4, 1.4, 7.8, -0.4, 0.34)], way: [[0, 0.7], [-0.7, 3.1], [0.6, 5.5], [-0.4, 7.9], [0.5, 9.8]], blurb: 'Three old walls, three gaps' },
    { name: 'The Rail Trail', lane: { pts: snake(3, 1.35, 10.7, 1.2), w: 0.52 }, climb: [[3, 0], [12, 0.2], [20, 0.2], [30, 0]], tee: [0, 0.7], cup: [2.7, 10.4],
      pipes: [{ u: 0.3, v: 8.2, r: 0.11, out: [2.7, 7], yaw: 0, speed: 1.6, look: 'tunnel' }], blurb: 'The long grade round, or the tunnel under it' },
    { name: 'Smokestacks', outline: cut(1.5, 9.2), tee: [0, 0.7], cup: [0, 8.4], posts: [[-0.7, 3], [0.55, 3.4], [-0.1, 4.7], [-0.95, 5.8], [0.8, 6.1], [0, 7.2]].map(([u, v]) => ({ u, v, r: 0.17, look: 'stack' })), blurb: 'Six chimneys, all in the way' },
    { name: 'The Blue Hole', outline: cut(2.1, 9.8, 0.9), tee: [0, 0.7], cup: [0, 8.8], hills: [{ u: 0, v: 5.2, r: 2, h: -0.3 }], water: [{ u: 0, v: 5.2, r: 0.7 }], blurb: 'Ride the quarry wall round the water' },
    { name: 'The Water Gap', outline: rect(-1.3, 0, 1.3, 9), tee: [0, 0.7], cup: [-0.5, 8], water: [{ u0: -1.3, v0: 4, u1: 1.3, v1: 5.2 }], dry: [{ u0: 0.1, v0: 3.9, u1: 0.6, v1: 5.3 }], hills: [{ u: -0.6, v: 3, r: 0.8, h: 0.12 }, { u: 1.1, v: 6.3, r: 0.8, h: 0.12 }], way: [[0, 0.7], [0.35, 5.4], [-0.5, 8]], blurb: 'One way through the ridge' },
  ] },

  bridges: { name: 'Kingpost Mini Golf', blurb: 'Covered bridges, a barn and a beaver', look: { ...GREEN, felt: 0x4a9147, rail: 0x9b2c2c, deck: 0x6e5338, flag: 0xffffff }, holes: [
    { name: 'Hartwell Bridge', outline: rect(-1.1, 0, 1.1, 9), tee: [0, 0.7], cup: [0.5, 8], water: [{ u0: -1.1, v0: 3.9, u1: 1.1, v1: 5.3 }], dry: [{ u0: -0.24, v0: 3.8, u1: 0.24, v1: 5.4 }],
      walls: [[[-0.27, 3.7], [-0.27, 5.5]], [[0.27, 3.7], [0.27, 5.5]]], gates: [{ u: 0, v: 4.6, gap: 0.27, len: 1.8, look: 'covered' }], blurb: 'Straight through the covered bridge' },
    { name: 'Falls Brook', lane: { pts: [[0, 0], [0, 10.4]], w: 0.7 }, climb: [[3, 0.6], [3.35, 0.4], [4.9, 0.4], [5.25, 0.2], [6.8, 0.2], [7.15, 0]], tee: [0, 0.7], cup: [-0.2, 8.9], blurb: 'Down three falls: a soft touch goes a long way' },
    { name: 'The Beaver Pond', outline: cut(2, 10, 0.9), tee: [0, 0.7], cup: [0, 9], water: [{ u: -0.2, v: 5, r: 1.1 }, { u: 0.7, v: 5.9, r: 0.8 }], posts: [{ u: -1.65, v: 6.9, r: 0.2, look: 'lodge' }], hills: [{ u: -1.5, v: 5, r: 0.7, h: 0.07 }], way: [[0, 0.7], [-1.6, 5], [-1.1, 7], [0, 9]], blurb: 'Someone has dammed the fairway' },
    { name: 'The Barn', outline: rect(-0.9, 0, 0.9, 8.6), tee: [0, 0.7], cup: [0, 7.7], walls: gate(-0.9, 0.9, 4.6, 0, 0.22), mills: [{ u: 0, v: 4.6, gap: 0.22, w: 0.8, shut: 0.4, look: 'barn' }], blurb: 'The door swings open, and shut' },
    { name: 'The Bench Quarry', lane: { pts: snake(3, 1.45, 10.6, 1.25), w: 0.56 }, climb: [[5, 0.8], [5.3, 0.6], [15, 0.6], [15.3, 0.4], [18, 0.4], [18.3, 0.2], [27, 0.2], [27.3, 0]], tee: [0, 0.7], cup: [2.9, 10.4], sand: [{ u: 1.45, v: 2.6, r: 0.3 }], blurb: 'Bench by bench to the bottom' },
    { name: 'Sugarbush', outline: cut(1.5, 9.4), tee: [0, 0.7], cup: [0.3, 8.5], posts: [[-0.5, 2.6, 'maple'], [0.6, 3.3, 'maple'], [-0.9, 4.5, 'bucket'], [0.1, 4.8, 'maple'], [1, 5.6, 'bucket'], [-0.4, 6.5, 'maple'], [0.6, 7.2, 'bucket']].map(([u, v, look]) => ({ u, v, r: look === 'maple' ? 0.12 : 0.1, look })), blurb: 'Maples, and buckets hung on none of them' },
    { name: 'Loon on the Loose', lane: { pts: [[0, 0], [0, 5.4], [2.3, 5.4], [2.3, 11]], w: 0.9 }, tee: [0, 0.7], cup: [2.6, 10.1], movers: [{ u: 1.15, v: 5.4, dv: 0.6, r: 0.16, T: 4, look: 'loon' }, { u: 2.3, v: 8, du: 0.6, r: 0.16, T: 3.4, look: 'loon' }], blurb: 'Two corners, two loons' },
    { name: 'The Palisades', lane: { pts: [[0, 0], [0, 10.4]], w: 0.95 }, climb: [[4.4, 0.8], [4.7, 0]], tee: [0, 0.7], cup: [0.3, 9], kicks: [{ u0: -0.95, u1: 0.95, v: 4.35, h: 0.05, len: 0.5 }], water: [{ u0: -0.95, v0: 4.7, u1: 0.95, v1: 5.3 }], blurb: 'Off the cliff and clear of the lake' },
  ] },

  tutorial: { name: 'Harbour Putting Green', blurb: 'Six easy ones to start on', look: { ...GREEN, felt: 0x3aa35a, rail: 0xe8e4d8, deck: 0x557a95, flag: 0xe63946 }, holes: [
    { name: 'First Putt', lane: { pts: [[0, 0], [0, 4.4]], w: 0.55, round: 1 }, tee: [0, 0.7], cup: [0, 4.6], blurb: 'Straight at it' },
    { name: 'Off the Wall', outline: [[-0.6, 0], [0.6, 0], [0.6, 5], [2.6, 5], [2.6, 6.4], [0.4, 6.4], [-0.6, 5.4]], tee: [0, 0.7], cup: [2, 5.7], way: [[0, 0.7], [0, 5.6], [2, 5.7]], blurb: 'Use the angled rail' },
    { name: 'Lookout Hill', outline: cut(1.1, 7.6), tee: [0, 0.7], cup: [0, 6.6], hills: [{ u: 0, v: 3.8, r: 1, h: 0.14 }], blurb: 'Over the hill, or bend it round' },
    { name: 'Fern Pond', outline: rect(-1.3, 0, 1.3, 7.8), tee: [0.6, 0.7], cup: [-0.5, 6.8], water: [{ u: -0.6, v: 4, r: 0.65 }], blurb: 'Keep left of the pond' },
    { name: 'The Buoys', outline: rect(-0.95, 0, 0.95, 8), tee: [0, 0.7], cup: [0, 7.1], movers: [{ u: 0, v: 3.2, du: 0.6, r: 0.13, T: 4.5, look: 'buoy' }, { u: 0, v: 5, du: 0.6, r: 0.13, T: 4.5, phase: PI, look: 'buoy' }], blurb: 'They bob about. Wait for it' },
    { name: 'Ringham Light', lane: { pts: snake(2, 2, 7.6, 0.4), w: 0.75 }, tee: [0, 0.7], cup: [2, 1.6], posts: [{ u: 2, v: 4.6, r: 0.22, look: 'lighthouse' }], berms: [[6.6, 11.6, 0.18, -1]], blurb: 'Round the point and past the light' },
  ] },

  driftless: { name: 'Uff Da Mini Golf', blurb: 'Cows, cheese and a ski jump', look: { ...GREEN, felt: 0x5a9e3e, rail: 0xf1efe6, deck: 0x8f2d2d, flag: 0xffc93c }, holes: [
    { name: 'Contour Strips', lane: { pts: [[0, 0], [0, 10]], w: 0.9 }, berms: [[1.6, 4.4, 0.2, 1], [4.2, 7.2, 0.2, -1]], tee: [0, 0.7], cup: [0.3, 8.9], blurb: 'It leans one way, then the other' },
    { name: 'Holstein Crossing', outline: rect(-1.25, 0, 1.25, 9.4), tee: [0, 0.7], cup: [0, 8.4], movers: [{ u: 0, v: 3, du: 0.85, r: 0.22, T: 7, look: 'cow' }, { u: 0, v: 4.7, du: 0.85, r: 0.22, T: 6, phase: 1.5, look: 'cow' }, { u: 0, v: 6.4, du: 0.85, r: 0.22, T: 8, phase: 3, look: 'cow' }], blurb: 'Milking time. They will not hurry' },
    { name: 'Tunnel No. 3', outline: rect(-1.4, 0, 1.4, 10), tee: [0, 0.7], cup: [-0.8, 9], hills: [{ u: -0.5, v: 5, r: 1.2, h: 0.3 }], walls: [[[-1.4, 5], [0.8, 5]]], pipes: [{ u: -0.8, v: 3.9, r: 0.12, out: [-0.8, 6.9], yaw: 0, speed: 1.7, look: 'tunnel' }], way: [[0, 0.7], [1.1, 5.1], [-0.8, 9]], blurb: 'Under the ridge or round the end' },
    { name: 'Swiss Cheese', outline: cut(1.7, 9.4), tee: [0, 0.7], cup: [0.2, 8.4], walls: [[[-1.7, 5.9], [1.7, 5.9]]], way: [[0, 0.7], [0.45, 5.1], [0.2, 8.4]], sand: [], cheese: { u0: -1.7, v0: 2.6, u1: 1.7, v1: 5.9 },
      pipes: [[-1.1, 3.4, -1.2, 6.5, 0.6], [0, 3.3, 0, 1.7, PI], [1.1, 3.6, 1.2, 6.5, -0.6], [-0.55, 4.3, -1.3, 7.6, 1.2], [0.45, 5.1, 0.2, 7.2, 0], [-1.2, 5.2, -0.5, 1.6, PI], [1.25, 4.9, 1.3, 7.6, -1.2]].map(([u, v, a, b, yaw]) => ({ u, v, r: 0.14, out: [a, b], yaw, speed: 1.3, look: 'hole' })), blurb: 'Seven holes. Two send you home, one is just right' },
    { name: 'Snowflake Jump', lane: { pts: [[0, 0], [0, 11.6]], w: 0.7 }, climb: [[1.2, 0.8], [4, 0]], tee: [0, 0.6], cup: [0, 10.6], kicks: [{ u0: -0.7, u1: 0.7, v: 4.9, h: 0.18, len: 0.8 }], water: [{ u0: -0.7, v0: 4.91, u1: 0.7, v1: 5.55 }], blurb: 'A ski jump. It does most of the work' },
    { name: 'Coulee Run', lane: { pts: snake(2, 1.8, 10, 0.4), w: 0.72 }, troughs: [[2, 21, 0.28]], tee: [0, 0.7], cup: [1.8, 1.4], blurb: 'Down the coulee, up its walls' },
    { name: 'Silo Row', outline: cut(1.3, 9.2), tee: [0, 0.7], cup: [-0.4, 8.3], posts: [[-0.6, 3], [0.6, 3], [0, 4.6], [-0.75, 6.2], [0.55, 6.4]].map(([u, v]) => ({ u, v, r: 0.24, look: 'silo' })), blurb: 'Five fat silos' },
    { name: 'Timber Coulee Creek', outline: rect(-1.6, 0, 1.6, 9.2), tee: [-0.8, 0.7], cup: [0.8, 8.2], belts: [{ u0: -1.6, v0: 3.6, u1: 1.6, v1: 5.4, vu: 0.9, vv: 0.5, look: 'creek' }], posts: [[0.2, 4.2], [1, 4.9], [-0.6, 5]].map(([u, v]) => ({ u, v, r: 0.12, look: 'boulder' })), blurb: 'The creek takes it downstream' },
  ] },

  fellsisland: { name: 'The Ledges', blurb: 'Puddingstone and a fire tower', look: { ...GREEN, felt: 0x3f8a55, rail: 0x7c7f86, deck: 0x5a5550, flag: 0xe63946 }, holes: [
    { name: 'White Blaze', lane: { pts: [[0, 0], [0, 2.6], [1.2, 4.4], [0, 6.2], [1.2, 8], [1.2, 10.6]], w: 0.55 }, tee: [0, 0.7], cup: [1.2, 9.7], blurb: 'Follow the blazes: zig, zag, zig' },
    { name: 'Bear Hill Fire Tower', lane: { pts: [[-2.3, 0], [-2.3, 4], ...spiral(0, 8.4 - 0.9, 2.3, 0.88, 1.5)], w: 0.4 }, climb: [[4, 0], [19, 0.8]], tee: [-2.3, 0.7], cup: [0.88, 7.79], blurb: 'Round and round to the top of the tower' },
    { name: 'Spot Pond', outline: cut(1.8, 9.6, 0.9), tee: [1.1, 0.7], cup: [-1, 8.4], water: [{ u: 0.3, v: 4.6, r: 1.1 }, { u: -0.9, v: 5.4, r: 0.75 }], dry: [{ u0: -0.55, v0: 3, u1: -0.2, v1: 7 }], way: [[1.1, 0.7], [-0.38, 2.9], [-0.38, 6.9], [-1, 8.4]], blurb: 'Along the dam, or round by the shore' },
    { name: 'Pudding Stones', outline: cut(1.5, 9.4), tee: [0, 0.7], cup: [-0.2, 8.5], posts: [[0, 2.7, 0.2], [-0.9, 3.5, 0.26], [0.8, 3.7, 0.24], [-0.1, 4.7, 0.2], [1, 5.7, 0.28], [-0.9, 6, 0.3], [0.1, 6.8, 0.22]].map(([u, v, r]) => ({ u, v, r, look: 'boulder' })), blurb: 'Glacial leftovers' },
    { name: 'Reservoir Road', outline: rect(-1.1, 0, 1.1, 9.6), tee: [0, 0.7], cup: [0.4, 8.6], sand: [{ u: 0.5, v: 4.2, r: 0.6 }, { u: -0.55, v: 6.6, r: 0.5 }], hills: [{ u: -0.6, v: 2.8, r: 0.8, h: 0.1 }, { u: 0.6, v: 6, r: 0.8, h: 0.1 }], blurb: 'Washed-out gravel on the bends' },
    { name: 'The Harbour Ferry', outline: rect(-1.2, 0, 1.2, 9), tee: [0, 0.7], cup: [0, 8], water: [{ u0: -1.2, v0: 4, u1: -0.4, v1: 5.6 }, { u0: 0.4, v0: 4, u1: 1.2, v1: 5.6 }], movers: [{ u: 0, v: 4.8, du: 0.85, r: 0.24, T: 5.5, look: 'boat' }], blurb: 'The ferry has right of way' },
    { name: 'Stepping Ledges', lane: { pts: [[0, 0], [0, 10.4]], w: 0.8 }, climb: [[2.2, 0], [2.6, 0.15], [4, 0.15], [4.4, 0.3], [5.8, 0.3], [6.2, 0.45], [7.6, 0.45], [8, 0.6]], tee: [0, 0.7], cup: [0.2, 9.3], blurb: 'Four ledges up. Short, and it rolls back one' },
    { name: 'Quarry Line', lane: { pts: [[0, 0], [0, 11.6]], w: 0.65 }, climb: [[0.9, 0.5], [2.4, 0]], tee: [0, 0.5], cup: [0, 10.6], kicks: [{ u0: -0.65, u1: 0.65, v: 3.4, h: 0.13, len: 0.7 }, { u0: -0.65, u1: 0.65, v: 6.4, h: 0.1, len: 0.6 }], water: [{ u0: -0.65, v0: 3.41, u1: 0.65, v1: 4.1 }], blurb: 'Two jumps in a row' },
  ] },

  highland: { name: 'Kilbrae Wee Links', blurb: 'Sheep, stones and pot bunkers', look: { ...GREEN, felt: 0x6f9a4a, rail: 0x6d6a78, deck: 0x5d5a55, flag: 0x7b4fa3 }, holes: [
    { name: 'The Burn', outline: rect(-1.1, 0, 1.1, 8.8), tee: [0, 0.7], cup: [0, 7.8], water: [{ u0: -1.1, v0: 3.8, u1: 1.1, v1: 4.6 }], dry: [{ u0: 0.3, v0: 3.7, u1: 0.8, v1: 4.7 }], walls: [[[0.27, 3.6], [0.27, 4.8]], [[0.83, 3.6], [0.83, 4.8]]], gates: [{ u: 0.55, v: 4.2, gap: 0.28, len: 1.2, look: 'stonebridge' }], way: [[0, 0.7], [0.55, 4.9], [0, 7.8]], blurb: 'Over the wee stone bridge' },
    { name: 'Sheep on the Road', outline: rect(-0.95, 0, 0.95, 10), tee: [0, 0.7], cup: [0.2, 9], movers: [2.8, 4.2, 5.6, 7].map((v, i) => ({ u: 0, v, du: 0.62, r: 0.16, T: 6 + i % 2 * 1.5, phase: i * 1.7, look: 'sheep' })), blurb: 'Four of them, and no hurry in any' },
    { name: 'The Standing Stones', outline: cut(1.7, 9, 0.8), tee: [0, 0.7], cup: [0, 6.6], posts: row(9, i => ({ u: 0.95 * Math.sin((i + 0.25) * PI / 4.5), v: 6.6 + 0.95 * Math.cos((i + 0.25) * PI / 4.5), r: 0.11, look: 'standing' })), hills: [{ u: 0, v: 6.6, r: 1.6, h: 0.04 }], blurb: 'Into the circle and stay there' },
    { name: 'The Broch', outline: cut(1.6, 9, 0.7), tee: [0, 0.7], cup: [0, 6], walls: ring(0, 6, 0.95, 0.75, 2 * PI - 0.25, 14), gates: [{ u: 0, v: 6, gap: 0.95, look: 'broch' }], way: [[0, 0.7], [1.3, 6], [0.3, 7.6], [0, 6]], blurb: 'The door is round the back' },
    { name: 'Pot Bunkers', outline: cut(1.3, 9.4), tee: [0, 0.7], cup: [0.1, 8.4], sand: [[-0.6, 3.2, 0.4], [0.6, 4.1, 0.42], [-0.35, 5.3, 0.4], [0.75, 6.4, 0.38], [-0.6, 7.2, 0.4]].map(([u, v, r]) => ({ u, v, r })), hills: [[-0.6, 3.2], [0.6, 4.1], [-0.35, 5.3], [0.75, 6.4], [-0.6, 7.2]].map(([u, v]) => ({ u, v, r: 0.5, h: -0.05 })), blurb: 'Proper links golf' },
    { name: 'The Still', outline: cut(1.5, 9.2), tee: [0, 0.7], cup: [0.8, 8.2], walls: [[[-1.5, 5.4], [0.9, 5.4]]], pipes: [{ u: -0.7, v: 4.4, r: 0.12, out: [0.8, 6.8], yaw: 0, speed: 1.5, time: 1.6, look: 'still' }], posts: [[-0.7, 3.5], [0.2, 4.3], [0.6, 3.1]].map(([u, v]) => ({ u, v, r: 0.16, look: 'barrel' })), way: [[0, 0.7], [1.2, 5.5], [0.8, 8.2]], blurb: 'Through the copper, or round the casks' },
    { name: 'Over the Bealach', lane: { pts: snake(3, 1.5, 10.6, 1.25), w: 0.56 }, climb: [[2, 0], [9.5, 0.4], [13, 0.4], [19, 0.7], [23.5, 0.7], [30, 0]], tee: [0, 0.7], cup: [3, 10.4], blurb: 'Up over the pass and down the far side' },
    { name: 'Loch Tarsuinn', outline: cut(1.8, 10, 0.8), tee: [-1, 0.7], cup: [1, 9], water: [{ u: 0.4, v: 4, r: 1.05 }, { u: -0.5, v: 6.4, r: 1 }], way: [[-1, 0.7], [-1.1, 4.2], [0.9, 6.2], [1, 9]], blurb: 'Between two lochs' },
  ] },

  redwood: { name: 'Big Tree Putt', blurb: 'Trees too big to go round', look: { ...GREEN, felt: 0x2c7a4b, rail: 0x7a3b2a, deck: 0x4f3226, flag: 0xffb703 }, holes: [
    { name: 'Drive-Thru Tree', outline: rect(-1, 0, 1, 8.8), tee: [0.3, 0.7], cup: [-0.3, 7.8], walls: [...gate(-1, 1, 4.2, 0, 0.2), ...gate(-1, 1, 4.8, 0, 0.2), [[-0.2, 4.2], [-0.2, 4.8]], [[0.2, 4.2], [0.2, 4.8]]], gates: [{ u: 0, v: 4.5, gap: 0.2, w: 1, len: 0.6, look: 'trunk' }], way: [[0.3, 0.7], [0, 4.9], [-0.3, 7.8]], blurb: 'Right through the Chandelier Tree' },
    { name: 'Old Growth', outline: cut(1.5, 9.2), tee: [0, 0.7], cup: [0, 7.9], posts: [[0, 3.6, 0.42], [-0.95, 5.2, 0.32], [0.8, 5.5, 0.36], [0, 6.9, 0.24]].map(([u, v, r]) => ({ u, v, r, look: 'redwood' })), blurb: 'Four giants. Bank it' },
    { name: 'The Hollow Log', outline: cut(1.2, 9.6), tee: [0, 0.7], cup: [0, 8.6], walls: [[[-0.2, 3], [-0.2, 6.2]], [[0.2, 3], [0.2, 6.2]]], gates: [{ u: 0, v: 4.6, gap: 0.2, len: 3.2, look: 'log' }], sand: [{ u: -0.7, v: 4.6, r: 0.45 }, { u: 0.7, v: 4.6, r: 0.45 }], blurb: 'In one end and out the other' },
    { name: 'Banana Slugs', outline: rect(-0.95, 0, 0.95, 9), tee: [0, 0.7], cup: [0, 8], movers: [[3, 9], [4.6, 11], [6.2, 10]].map(([v, T], i) => ({ u: 0, v, du: 0.6, r: 0.2, T, phase: i * 2, look: 'slug' })), blurb: 'Slow going' },
    { name: 'King Ridge Fire Road', lane: { pts: snake(4, 1.4, 10.7, 1.25), w: 0.53 }, climb: [[2, 0], [9.5, 0.3], [13, 0.3], [20, 0.55], [23, 0.55], [30, 0.8], [33, 0.8], [38, 0.95]], tee: [0, 0.7], cup: [4.2, 1.6], blurb: 'Four long legs up to the lookout' },
    { name: 'The Lost Coast', outline: rect(-1.6, 0, 1.6, 10), tee: [0.9, 0.7], cup: [0.9, 9], water: [{ u0: -1.6, v0: 2.4, u1: -0.8, v1: 8 }], belts: [{ u0: -0.8, v0: 2.8, u1: 0.4, v1: 7.6, vu: -0.7, vv: 0.2, look: 'surf' }], posts: [{ u: 0.95, v: 4.9, r: 0.24, look: 'boulder' }], blurb: 'The tide pulls it out to sea' },
    { name: 'Sea Stacks', outline: cut(1.6, 9.4), tee: [0, 0.7], cup: [0, 8.4], water: [{ u0: -1.6, v0: 3.6, u1: 1.6, v1: 6 }], dry: [{ u0: -0.22, v0: 3.5, u1: 0.22, v1: 6.1 }, { u0: 0.95, v0: 3.5, u1: 1.6, v1: 6.1 }], posts: [[-0.9, 4.6, 0.26], [0.55, 5, 0.2]].map(([u, v, r]) => ({ u, v, r, look: 'seastack' })), blurb: 'The narrow way or the wide way' },
    { name: 'Elk Meadow', outline: cut(1.7, 9.6, 0.8), tee: [0, 0.7], cup: [0.6, 8.2], hills: [[-0.7, 3, 1.1, 0.12], [0.9, 4.2, 1, 0.13], [-0.5, 5.6, 1.1, 0.12], [0.6, 6.7, 0.8, 0.08]].map(([u, v, r, h]) => ({ u, v, r, h })), blurb: 'Nothing in the way but the ground' },
  ] },

  volcano: { name: 'Crater Golf', blurb: 'The water is lava', look: { felt: 0x47705a, rail: 0x2b2b30, deck: 0x3d2f2c, flag: 0xff5a1f, water: 0xf2541b, sand: 0x35343a }, holes: [
    { name: 'Mount Ember', outline: cut(1.8, 9, 0.8), tee: [0, 0.7], cup: [0, 5.8], cones: [{ u: 0, v: 5.8, r: 1.6, rim: 0.55, h: 0.4, deep: 0.34 }], gates: [{ u: 0, v: 5.8, gap: 0.55, look: 'smoke' }], blurb: 'Up the side and into the crater' },
    { name: 'The Lava Flow', outline: rect(-1.3, 0, 1.3, 9.4), tee: [0.6, 0.7], cup: [-0.5, 8.4], water: [{ u0: -1.3, v0: 3, u1: 0.3, v1: 3.7 }, { u0: -0.3, v0: 5.6, u1: 1.3, v1: 6.3 }], way: [[0.6, 0.7], [0.8, 4.2], [-0.8, 6.5], [-0.5, 8.4]], blurb: 'Two tongues of it across the fairway' },
    { name: 'The Lava Tube', outline: rect(-1.2, 0, 1.2, 9.8), tee: [0, 0.7], cup: [0.3, 8.8], water: [{ u0: -1.2, v0: 4.6, u1: 1.2, v1: 5.8 }], dry: [{ u0: -1.2, v0: 4.5, u1: -0.85, v1: 5.9 }], pipes: [{ u: 0.4, v: 3.8, r: 0.12, out: [0.3, 6.5], yaw: 0, speed: 1.9, look: 'tunnel' }], hills: [{ u: 0.4, v: 3, r: 0.5, h: 0.07 }], way: [[0, 0.7], [0.4, 3.8], [0.3, 8.8]], blurb: 'Under the flow, or along the edge of it' },
    { name: 'The Rim Ride', lane: { pts: [[-1.7, 0], [-1.7, 3], ...arc(0, 6, 1.75, -PI / 2, PI * 0.9, 18)], w: 0.5 }, climb: [[2, 0], [4.5, 0.35]], berms: [[4, 12, 0.2, -1]], tee: [-1.7, 0.7], cup: [0.75, 4.42], blurb: 'Three quarters of the way round the caldera' },
    { name: 'Hot Springs', outline: cut(1.3, 9.2), tee: [0, 0.7], cup: [0, 8.2], movers: [{ u: -0.5, v: 3.4, dv: 0.5, r: 0.14, T: 3, look: 'geyser' }, { u: 0.5, v: 4.8, dv: 0.5, r: 0.14, T: 3.6, phase: 2, look: 'geyser' }, { u: -0.2, v: 6.4, du: 0.5, r: 0.14, T: 4, look: 'geyser' }], sand: [{ u: 0.7, v: 6.8, r: 0.35 }], blurb: 'They blow where they like' },
    { name: 'Cinder Cones', outline: cut(1.5, 9.6, 0.7), tee: [0, 0.7], cup: [0, 8.8], cones: [[-0.6, 3.2, 0.85, 0.3], [0.65, 4.7, 0.8, 0.26], [-0.5, 6.4, 0.9, 0.32]].map(([u, v, r, h]) => ({ u, v, r, rim: 0.16, h, deep: 0.05 })), blurb: 'Three little volcanoes, all throwing it off line' },
    { name: 'The Lava Chute', lane: { pts: [[0, 0], [0, 11.4]], w: 0.7 }, climb: [[1.2, 0.7], [3.4, 0]], tee: [0, 0.6], cup: [0.2, 10.2], kicks: [{ u0: -0.7, u1: 0.7, v: 4.6, h: 0.18, len: 0.9 }], water: [{ u0: -0.7, v0: 4.61, u1: 0.7, v1: 5.35 }], blurb: 'Clear the lava or feed it' },
    { name: 'Black Sand', outline: rect(-1.2, 0, 1.2, 9), tee: [0, 0.7], cup: [0.5, 8], sand: [{ u0: -1.2, v0: 3.4, u1: 0.5, v1: 4.4 }, { u0: -0.4, v0: 5.6, u1: 1.2, v1: 6.6 }], tilt: [-0.01, 0], way: [[0, 0.7], [0.85, 4.5], [-0.8, 6.6], [0.5, 8]], blurb: 'Plough through the beach or weave round it' },
  ] },

  strade: { name: 'Minigolf del Corso', blurb: 'White roads, a windmill and wine', look: { ...GREEN, felt: 0x6e9e45, rail: 0xefe7d6, deck: 0xb0603c, flag: 0xc1121f, sand: 0xf2ead8 }, holes: [
    { name: 'Viale dei Cipressi', outline: rect(-0.85, 0, 0.85, 9.6), tee: [0, 0.7], cup: [0, 8.8], posts: row(6, i => ({ u: i % 2 ? 0.38 : -0.38, v: 2.4 + i * 0.95, r: 0.1, look: 'cypress' })), blurb: 'Down the avenue' },
    { name: 'Il Campo', outline: cut(2.1, 9.4, 1), tee: [0, 0.7], cup: [0.75, 6.4], hills: [{ u: 0, v: 5.8, r: 2.1, h: -0.22 }], pipes: [{ u: 0, v: 5.8, r: 0.12, out: [-1.4, 2.4], yaw: 0.4, speed: 0.9, look: 'hole' }], blurb: 'A piazza like a shell. Mind the drain in the middle' },
    { name: 'Monte Sante Marie', outline: rect(-0.95, 0, 0.95, 10.4), tee: [0, 0.7], cup: [-0.3, 9.4], sand: [2.4, 4.6, 6.8].map(v => ({ u0: -0.95, v0: v, u1: 0.95, v1: v + 0.6 })), hills: [{ u: 0, v: 4, r: 0.9, h: 0.08 }], blurb: 'Three sectors of white gravel' },
    { name: 'Il Mulino', outline: rect(-0.95, 0, 0.95, 9), tee: [0, 0.7], cup: [0.2, 8], walls: gate(-0.95, 0.95, 4.8, 0, 0.2), mills: [{ u: 0, v: 4.8, gap: 0.2, w: 0.95, look: 'windmill' }], blurb: 'There has to be a windmill' },
    { name: 'I Tornanti', lane: { pts: snake(4, 1.4, 10.7, 1.25), w: 0.53 }, climb: [[2, 0], [9.5, 0.3], [13, 0.3], [20, 0.6], [23, 0.6], [30, 0.3], [33, 0.3], [38, 0]], posts: [{ u: 1.4, v: 6, r: 0.09, look: 'cypress' }, { u: 2.8, v: 6, r: 0.09, look: 'cypress' }], tee: [0, 0.7], cup: [4.2, 1.6], blurb: 'Hairpins over the hill to the next town' },
    { name: 'The Ape', outline: rect(-1.2, 0, 1.2, 9.2), tee: [0, 0.7], cup: [0, 8.2], movers: [{ u: 0, v: 3.4, du: 0.85, r: 0.2, T: 3.2, look: 'ape' }, { u: 0, v: 5.8, du: 0.85, r: 0.2, T: 4.4, phase: 2, look: 'ape' }], blurb: 'Three wheels, no brakes' },
    { name: 'La Cantina', outline: cut(1.5, 9.2), tee: [0, 0.7], cup: [0, 8.3], posts: [[-0.4, 3.2], [0.4, 3.2], [-1, 4.6], [0, 4.6], [1, 4.6], [-0.5, 6], [0.5, 6]].map(([u, v]) => ({ u, v, r: 0.17, look: 'barrel' })), blurb: 'Seven barrels, one of them corked' },
    { name: 'Le Balze', lane: { pts: [[0, 0], [0, 10.6]], w: 0.8 }, climb: [[3.3, 0.9], [3.5, 0.45], [5.6, 0.45], [5.8, 0]], tee: [0, 0.7], cup: [-0.2, 9.4], kicks: [{ u0: -0.8, u1: 0.8, v: 3.25, h: 0.03, len: 0.4 }], blurb: 'Off one white cliff, then another' },
  ] },

  fattire: { name: 'Low Tide Links', blurb: 'Eight holes of sand, snow and palm trees', look: { felt: 0x3fa07a, rail: 0xf4e3c1, deck: 0xc79a5b, flag: 0xff6f91, water: 0x35b6c9, sand: 0xeed9a2 }, holes: [
    { name: 'Palm Row', outline: rect(-0.95, 0, 0.95, 9.6), tee: [0, 0.7], cup: [0, 8.7], posts: row(5, i => ({ u: i % 2 ? 0.4 : -0.4, v: 2.5 + i * 1.1, r: 0.1, look: 'palm' })), blurb: 'Mind the coconuts' },
    { name: 'The Sandbar', outline: rect(-1.5, 0, 1.5, 9.8), tee: [0, 0.7], cup: [0.6, 8.8], water: [{ u0: -1.5, v0: 3.2, u1: 1.5, v1: 6.4 }], dry: [{ u0: -0.34, v0: 3.1, u1: 0.34, v1: 6.5 }], way: [[0, 0.7], [0, 6.6], [0.6, 8.8]], blurb: 'Straight down it, before the tide turns' },
    { name: 'Dune Field', outline: cut(1.6, 9.8), tee: [0, 0.7], cup: [0.4, 8.7], hills: [[-0.6, 3, 1, 0.12], [0.7, 4.2, 1, 0.13], [-0.5, 5.6, 1, 0.12], [0.5, 6.8, 0.8, 0.09]].map(([u, v, r, h]) => ({ u, v, r, h })), sand: [{ u: -1, v: 4.4, r: 0.4 }, { u: 1, v: 5.8, r: 0.4 }], blurb: 'Read it, then read it again' },
    { name: 'The Glacier', lane: { pts: snake(4, 1.4, 10.7, 1.25), w: 0.53 }, climb: [[2, 0], [9.5, 0.3], [13, 0.3], [20, 0.6], [23, 0.6], [30, 0.9], [38, 0.95]], tee: [0, 0.7], cup: [4.2, 1.6], blurb: 'Four legs up to the ice' },
    { name: 'Island Hopping', outline: rect(-1.3, 0, 1.3, 10), tee: [0.6, 0.7], cup: [-0.5, 9], water: [{ u0: -1.3, v0: 2.8, u1: 0.3, v1: 3.6 }, { u0: -0.3, v0: 5.6, u1: 1.3, v1: 6.4 }], way: [[0.6, 0.7], [0.8, 4.2], [-0.8, 6.6], [-0.5, 9]], blurb: 'One key, then the next' },
    { name: 'Low Tide', outline: rect(-1.6, 0, 1.6, 9.8), tee: [-0.9, 0.7], cup: [-0.9, 8.8], water: [{ u0: 0.8, v0: 2.4, u1: 1.6, v1: 8 }], belts: [{ u0: -0.4, v0: 2.8, u1: 0.8, v1: 7.6, vu: 0.7, vv: 0.2, look: 'surf' }], posts: [{ u: -0.95, v: 4.9, r: 0.22, look: 'palm' }], blurb: 'It pulls you out to sea' },
    { name: 'Five PSI', outline: cut(1.4, 9.2), tee: [0, 0.7], cup: [0, 8.3], posts: [[-0.45, 3.2], [0.45, 3.2], [-1, 4.7], [0, 4.7], [1, 4.7], [-0.5, 6.1], [0.5, 6.1]].map(([u, v]) => ({ u, v, r: 0.17, look: 'barrel' })), blurb: 'Bounce off everything' },
    { name: 'Turtle Key Light', outline: cut(1.7, 9.6, 0.8), tee: [0, 0.7], cup: [0, 8.7], posts: [{ u: 0, v: 5.2, r: 0.42, look: 'lighthouse' }], sand: [{ u: -1.1, v: 6.6, r: 0.4 }, { u: 1.1, v: 6.6, r: 0.4 }], blurb: 'Round the light and home' },
  ] },

  // ---- Four Winds, one more in each country. ----
  wheelhouse: { name: 'The Little Works', blurb: 'The island in miniature, and all of it runs', look: { ...GREEN, felt: 0x4d9a5a, rail: 0x3f7d78, deck: 0x9c4a34, flag: 0xf2b134 }, holes: [
    { name: 'The Mill', outline: rect(-1, 0, 1, 9), tee: [0, 0.7], cup: [0.2, 8], walls: gate(-1, 1, 4.6, 0, 0.3), mills: [{ u: 0, v: 4.6, gap: 0.3, w: 1, look: 'windmill' }], way: [[0, 0.7], [0, 4.7], [0.2, 8]], blurb: 'Between the sails' },
    { name: 'Corkscrew', lane: { pts: snake(3, 1.5, 10.4, 1.25), w: 0.55 }, climb: [[2.5, 0.7], [9, 0.45], [12.5, 0.45], [20, 0.2], [24, 0.2], [29, 0]], tee: [0, 0.7], cup: [3, 10.2], blurb: 'All downhill, and a bend before you want one' },
    { name: 'The Lake Gondola', outline: rect(-1.2, 0, 1.2, 10), tee: [0, 0.7], cup: [-0.3, 9], water: [{ u0: -1.2, v0: 3.8, u1: 1.2, v1: 6.4 }], pipes: [{ u: 0.3, v: 3.4, r: 0.18, out: [0.3, 6.9], yaw: -0.3, speed: 1.6, time: 4, lift: 0.8, look: 'cabin' }], way: [[0, 0.7], [0.3, 3.4], [-0.3, 9]], blurb: 'Roll it aboard. Mind the gap' },
    { name: 'Rollers', outline: rect(-0.65, 0, 0.65, 10.5), tee: [0, 0.7], cup: [0, 9.6], rollers: [{ v0: 2.2, wl: 1.5, n: 4, amp: 0.07 }], blurb: 'Pump it, in putter terms' },
    { name: 'Tarn Falls', lane: { pts: [[0, 0], [0, 11.2]], w: 0.85 }, climb: [[4.6, 0.9], [4.8, 0]], tee: [0, 0.7], cup: [0, 9.8], kicks: [{ u0: -0.85, u1: 0.85, v: 4.55, h: 0.05, len: 0.5 }], water: [{ u0: -0.85, v0: 4.8, u1: 0.85, v1: 5.6 }], blurb: 'Over the falls and clear of the pool' },
    { name: 'The Lighthouse', lane: { pts: [[-2.1, 0], [-2.1, 4], ...spiral(0, 7.3, 2.1, 0.85, 1.5)], w: 0.4 }, climb: [[4, 0], [18, 0.65]], tee: [-2.1, 0.7], cup: [0.85, 7.6], gates: [{ u: 0, v: 7.3, gap: 0.3, look: 'lamp' }], blurb: 'Last stop. Wind up to the lamp' },
  ] },
  homespoke: { name: 'The Long Way Home', blurb: 'Six holes, and you end up where you started', look: { ...GREEN, felt: 0x4f9550, rail: 0xb5653a, deck: 0x7a4a30, flag: 0xf2b134 }, holes: [
    { name: 'Front Gate', outline: rect(-0.8, 0, 0.8, 8.6), tee: [0, 0.7], cup: [0.1, 7.6], walls: gate(-0.8, 0.8, 4.2, 0, 0.34), way: [[0, 0.7], [0, 4.3], [0.1, 7.6]], blurb: 'It squeaks. Go through anyway' },
    { name: 'Quiet Road', outline: rect(-0.65, 0, 0.65, 10), tee: [0, 0.7], cup: [0, 9.1], rollers: [{ v0: 2.4, wl: 1.6, n: 3, amp: 0.06 }], blurb: 'Nobody about yet. Easy over the rises' },
    { name: 'The Long Look', outline: cut(1.7, 9.6, 0.8), tee: [0, 0.7], cup: [0, 8.6], water: [{ u: 0, v: 5, r: 0.95 }], hills: [{ u: -1.45, v: 5, r: 0.8, h: 0.12 }, { u: 1.45, v: 5, r: 0.8, h: 0.12 }], posts: [{ u: 0.6, v: 7.3, r: 0.1, look: 'pine' }], blurb: 'Round the lake, whichever way you like' },
    { name: 'Kettle Falls', lane: { pts: [[0, 0], [0, 11.2]], w: 0.8 }, climb: [[4.6, 0.8], [4.8, 0]], tee: [0, 0.7], cup: [0, 9.8], kicks: [{ u0: -0.8, u1: 0.8, v: 4.55, h: 0.05, len: 0.5 }], water: [{ u0: -0.8, v0: 4.6, u1: 0.8, v1: 5.6 }], blurb: 'Over the edge of the Bench and clear of the pool' },
    { name: 'Hairpins', lane: { pts: snake(3, 1.5, 10.4, 1.25), w: 0.55 }, climb: [[2.5, 0], [9, 0.3], [12.5, 0.3], [20, 0.6], [24, 0.6], [29, 0.85]], tee: [0, 0.7], cup: [3, 10.2], blurb: 'The road to the top, one bend at a time' },
    { name: 'Home', outline: cut(1.3, 9.2), tee: [0, 0.7], cup: [0.4, 8.2], posts: [[-0.45, 3], [0.45, 3], [0, 4.4], [-0.5, 5.8], [0.5, 5.8]].map(([u, v]) => ({ u, v, r: 0.16, look: 'barrel' })), blurb: 'Leave the light on' },
  ] },
  harvard: { name: 'The Core Curriculum', blurb: 'Six required holes', look: { ...GREEN, felt: 0x4f8f4a, rail: 0x9a4a3a, deck: 0x5a4a3c, flag: 0x9e1b32 }, holes: [
    { name: 'The Gate', outline: rect(-0.8, 0, 0.8, 8.8), tee: [0, 0.7], cup: [-0.1, 7.8], walls: gate(-0.8, 0.8, 4.4, 0, 0.34), way: [[0, 0.7], [0, 4.5], [-0.1, 7.8]], blurb: 'Enter to grow in wisdom. Aim for the middle' },
    { name: 'Library Steps', outline: rect(-0.65, 0, 0.65, 10), tee: [0, 0.7], cup: [0, 9.1], rollers: [{ v0: 2.4, wl: 1.5, n: 3, amp: 0.06 }], blurb: 'Quiet, please' },
    { name: 'The Bowl', outline: cut(1.7, 9.6, 0.8), tee: [0, 0.7], cup: [0, 8.6], water: [{ u: 0, v: 5, r: 0.95 }], hills: [{ u: -1.45, v: 5, r: 0.8, h: 0.12 }, { u: 1.45, v: 5, r: 0.8, h: 0.12 }], posts: [{ u: -0.6, v: 7.3, r: 0.1, look: 'pine' }], blurb: 'Two ways round and the committee likes neither' },
    { name: 'Over the Charles', lane: { pts: [[0, 0], [0, 11.2]], w: 0.8 }, climb: [[4.6, 0.8], [4.8, 0]], tee: [0, 0.7], cup: [0, 9.8], kicks: [{ u0: -0.8, u1: 0.8, v: 4.55, h: 0.05, len: 0.5 }], water: [{ u0: -0.8, v0: 4.6, u1: 0.8, v1: 5.6 }], blurb: 'Mind the rowers' },
    { name: 'Tenure Track', lane: { pts: snake(3, 1.5, 10.4, 1.25), w: 0.55 }, climb: [[2.5, 0], [9, 0.3], [12.5, 0.3], [20, 0.6], [24, 0.6], [29, 0.85]], tee: [0, 0.7], cup: [3, 10.2], blurb: 'Long, winding, and uphill the whole way' },
    { name: 'Commencement', outline: cut(1.3, 9.2), tee: [0, 0.7], cup: [-0.4, 8.2], posts: [[-0.45, 3], [0.45, 3], [0, 4.4], [-0.5, 5.8], [0.5, 5.8]].map(([u, v]) => ({ u, v, r: 0.16, look: 'barrel' })), blurb: 'Hats in the air' },
  ] },
  dropout: { name: 'Short Game', blurb: 'Six holes built by people who only know one shape', look: { ...GREEN, felt: 0x4f9c8c, rail: 0xc9c2b2, deck: 0x8d887c, flag: 0xe8543f }, holes: [
    { name: 'Drop In', lane: { pts: [[0, 0], [0, 11]], w: 0.75 }, climb: [[1.2, 0.8], [4, 0]], tee: [0, 0.6], cup: [0, 10], blurb: 'Weight forward. It is only scary once' },
    { name: 'The Halfpipe', lane: { pts: [[0, 0], [0, 11.4]], w: 0.95 }, troughs: [[1.6, 10, 0.5]], tee: [0, 0.6], cup: [-0.35, 10.6], posts: [{ u: 0, v: 5.4, r: 0.12, look: 'barrel' }], blurb: 'Wall to wall, round the trash can' },
    { name: 'Hip', outline: rect(-0.8, 0, 0.8, 9), tee: [0, 0.7], cup: [0.2, 8], walls: gate(-0.8, 0.8, 4.4, 0, 0.34), way: [[0, 0.7], [0, 4.5], [0.2, 8]], blurb: 'Through the gap in the fence everybody uses' },
    { name: 'Pump Track', outline: rect(-0.65, 0, 0.65, 10), tee: [0, 0.7], cup: [0, 9.1], rollers: [{ v0: 2.2, wl: 1.6, n: 3, amp: 0.065 }], blurb: 'No pedalling' },
    { name: 'Spine Gap', lane: { pts: [[0, 0], [0, 11.2]], w: 0.8 }, climb: [[4.6, 0.8], [4.8, 0]], tee: [0, 0.7], cup: [0, 9.8], kicks: [{ u0: -0.8, u1: 0.8, v: 4.55, h: 0.05, len: 0.5 }], water: [{ u0: -0.8, v0: 4.6, u1: 0.8, v1: 5.6 }], blurb: 'Somebody filled the pool. Clear it' },
    { name: 'Kingpin Pass', lane: { pts: snake(3, 1.5, 10.4, 1.25), w: 0.55 }, climb: [[2.5, 0.85], [9, 0.55], [12.5, 0.55], [20, 0.25], [24, 0.25], [29, 0]], tee: [0, 0.7], cup: [3, 10.2], blurb: 'Two hairpins, all downhill. Glove down' },
  ] },
  highflange: { name: 'The Bearing Race', blurb: 'Six holes, one of everything the island does', look: { ...GREEN, felt: 0x57a05a, rail: 0xb5533c, deck: 0x6a4e38, flag: 0xf2b134 }, holes: [
    { name: 'The Arches', outline: rect(-0.8, 0, 0.8, 9), tee: [0, 0.7], cup: [-0.2, 8], walls: gate(-0.8, 0.8, 4.4, 0, 0.34), way: [[0, 0.7], [0, 4.5], [-0.2, 8]], blurb: 'Mind the 4:10' },
    { name: 'The Rim', outline: rect(-0.65, 0, 0.65, 10), tee: [0, 0.7], cup: [0, 9.1], rollers: [{ v0: 2.3, wl: 1.55, n: 3, amp: 0.06 }], blurb: 'Over the rises and round again' },
    { name: 'First Tracks', lane: { pts: [[0, 0], [0, 11]], w: 0.75 }, climb: [[1.2, 0.8], [4, 0]], tee: [0, 0.6], cup: [0, 10], blurb: 'All downhill. Leave early' },
    { name: 'Tension Pond', outline: cut(1.7, 9.6, 0.8), tee: [0, 0.7], cup: [0, 8.6], water: [{ u: 0, v: 5, r: 0.95 }], hills: [{ u: -1.45, v: 5, r: 0.8, h: 0.12 }, { u: 1.45, v: 5, r: 0.8, h: 0.12 }], posts: [{ u: -0.6, v: 7.3, r: 0.1, look: 'pine' }], blurb: 'Relax. That is how you get over it' },
    { name: 'Long Spoke Road', lane: { pts: snake(3, 1.5, 10.4, 1.25), w: 0.55 }, climb: [[2.5, 0.85], [9, 0.55], [12.5, 0.55], [20, 0.25], [24, 0.25], [29, 0]], tee: [0, 0.7], cup: [3, 10.2], blurb: 'Glove down through the last one' },
    { name: 'The Hub', outline: cut(1.3, 9.2), tee: [0, 0.7], cup: [0.4, 8.2], posts: [[-0.45, 3], [0.45, 3], [0, 4.4], [-0.5, 5.8], [0.5, 5.8]].map(([u, v]) => ({ u, v, r: 0.16, look: 'barrel' })), blurb: 'Everything ends up here' },
  ] },
  alm: { map: 'fourwinds', name: 'Alm Minigolf', at: [-10, -940, 2.3562], near: [[-90, -900], [200, -980]], blurb: 'Five holes of mountain', look: { ...GREEN, felt: 0x5fa84d, rail: 0xc98b4b, deck: 0x6a4526, flag: 0xd62828 }, holes: [
    { name: 'Alpine Road', lane: { pts: snake(3, 1.5, 10.6, 1.25), w: 0.55 }, climb: [[2.5, 0], [9, 0.35], [12.5, 0.35], [20, 0.7], [24, 0.7], [29, 0.95]], tee: [0, 0.7], cup: [3, 10.4], pipes: [{ u: 0.3, v: 3, r: 0.12, out: [3, 6.4], yaw: 0, speed: 2.2, time: 5, lift: 0.4, look: 'chair' }], blurb: 'Hairpins up, or sneak onto the chairlift' },
    { name: 'Cowbells', outline: rect(-1.2, 0, 1.2, 9), tee: [0, 0.7], cup: [0.2, 8], movers: [{ u: 0, v: 3.3, du: 0.8, r: 0.22, T: 6, look: 'cow' }, { u: 0, v: 5.7, du: 0.8, r: 0.22, T: 7.5, phase: 2, look: 'cow' }], hills: [{ u: 0, v: 4.5, r: 0.9, h: 0.1 }], blurb: 'You hear them before you hit them' },
    { name: 'Skisprung', lane: { pts: [[0, 0], [0, 11.6]], w: 0.7 }, climb: [[1.1, 1], [4.2, 0]], tee: [0, 0.6], cup: [0, 10.8], kicks: [{ u0: -0.7, u1: 0.7, v: 5, h: 0.2, len: 0.9 }], water: [{ u0: -0.7, v0: 5.01, u1: 0.7, v1: 5.7 }], blurb: 'Style points not counted' },
    { name: 'Grünsee', outline: cut(1.9, 9.6, 0.9), tee: [0, 0.7], cup: [0, 8.6], water: [{ u: 0, v: 5.2, r: 1.25 }], hills: [{ u: -1.6, v: 5.2, r: 0.9, h: 0.16 }, { u: 1.6, v: 5.2, r: 0.9, h: 0.16 }], posts: [{ u: 0.7, v: 7.4, r: 0.1, look: 'pine' }, { u: -0.7, v: 7.4, r: 0.1, look: 'pine' }], blurb: 'Round the lake, along the foot of the mountains' },
    { name: 'The Grat', lane: { pts: [[0, 0], [0, 11]], w: 0.75 }, climb: [[2, 0], [3, 0.3], [8, 0.3], [9, 0.1]], troughs: [[2.8, 8.2, -0.14]], tee: [0, 0.7], cup: [0, 10.2], blurb: 'Along the ridge: it falls away on both sides' },
  ] },
  hoodoo: { map: 'fourwinds', name: 'Hoodoo Putt', at: [116, 900, 2.3562], near: [[60, 900], [-250, 850]], blurb: 'Red rock and gravity', look: { ...GREEN, felt: 0xc8743c, rail: 0x7d3b22, deck: 0x9a4f2c, flag: 0x2ec4b6, sand: 0xe9c48f }, holes: [
    { name: 'The Halfpipe', lane: { pts: [[0, 0], [0, 11.4]], w: 0.95 }, troughs: [[1.6, 10, 0.5]], tee: [0, 0.6], cup: [0.35, 10.6], posts: [{ u: 0, v: 5, r: 0.12, look: 'cactus' }], blurb: 'Carve it wall to wall round the saguaro' },
    { name: 'Hoodoo Alley', outline: cut(1.4, 9.2), tee: [0, 0.7], cup: [0.2, 8.3], posts: [[-0.6, 2.8], [0.5, 3.5], [-0.2, 4.6], [0.9, 5.2], [-0.9, 5.8], [0.2, 6.7]].map(([u, v]) => ({ u, v, r: 0.15, look: 'hoodoo' })), blurb: 'Six stacks of rock, balanced so far' },
    { name: 'The Toilet Bowl', outline: cut(2.1, 9.2, 1), tee: [-1.3, 0.7], cup: [0.3, 6.25], cones: [{ u: 0, v: 6, r: 2.2, rim: 1.9, h: 0.2, deep: 0.42 }], blurb: 'Round and round and down' },
    { name: 'Keyhole Arch', outline: rect(-1, 0, 1, 9), tee: [-0.4, 0.7], cup: [-0.4, 8], walls: [...gate(-1, 1, 4, 0.35, 0.17)], gates: [{ u: 0.35, v: 4, gap: 0.17, w: 1, look: 'rockarch' }], tyres: [{ u: 0.4, v: 6.4, r: 0.2 }], way: [[-0.4, 0.7], [0.35, 4.1], [-0.4, 8]], blurb: 'A small keyhole' },
    { name: 'Mesa Drop', lane: { pts: [[0, 0], [0, 11.2]], w: 0.85 }, climb: [[4.6, 0.9], [4.8, 0]], tee: [0, 0.7], cup: [0, 9.8], kicks: [{ u0: -0.85, u1: 0.85, v: 4.55, h: 0.05, len: 0.5 }], sand: [{ u0: -0.85, v0: 4.8, u1: 0.85, v1: 5.6 }], blurb: 'Clear the sand at the bottom' },
  ] },
  momiji: { map: 'fourwinds', name: 'Momiji Garden Golf', at: [920, 76, 4.7124], near: [[960, 60], [760, 180]], blurb: 'A stroll garden with a putter', look: { ...GREEN, felt: 0x5f8f3f, rail: 0xc8321f, deck: 0x4a3328, flag: 0xffffff, sand: 0xe8e2d0 }, holes: [
    { name: 'Senbon Torii', lane: { pts: [[0, 0], [0, 3], [0.7, 5.4], [0, 7.8], [0, 10.8]], w: 0.5 }, tee: [0, 0.6], cup: [0, 9.9], climb: [[2, 0], [9, 0.35]], gates: [[0, 2.2], [0.26, 3.9], [0.7, 5.4], [0.26, 6.9], [0, 8.4]].map(([u, v]) => ({ u, v, gap: 0.5, look: 'torii' })), blurb: 'Up through the gates' },
    { name: 'The Koi Pond', outline: cut(1.8, 9.6, 0.9), tee: [0, 0.7], cup: [0.3, 5.3], water: [{ u: 0, v: 5.2, r: 1.5 }], dry: [{ u: 0.15, v: 5.3, r: 0.65 }, { u0: -0.15, v0: 3.5, u1: 0.15, v1: 5 }, { u0: 0, v0: 5.5, u1: 0.3, v1: 6.9 }], blurb: 'Out to the island by the narrow bridge' },
    { name: 'The Dry Garden', outline: rect(-1.5, 0, 1.5, 9.2), tee: [0, 0.7], cup: [-0.9, 8.2], sand: [{ u0: -0.9, v0: 3, u1: 0.9, v1: 6.6 }], posts: [[-0.4, 3.8, 0.17], [0.4, 4.7, 0.22], [-0.2, 5.8, 0.14]].map(([u, v, r]) => ({ u, v, r, look: 'boulder' })), way: [[0, 0.7], [-1.2, 3], [-0.9, 8.2]], blurb: 'Someone just raked that. Go round' },
    { name: 'The Drum Bridge', outline: rect(-1, 0, 1, 9), tee: [0, 0.7], cup: [0, 8], water: [{ u0: -1, v0: 3.8, u1: 1, v1: 5.4 }], dry: [{ u0: -0.25, v0: 3.7, u1: 0.25, v1: 5.5 }], hills: [{ u: 0, v: 4.6, r: 1, h: 0.24 }], walls: [[[-0.28, 3.7], [-0.28, 5.5]], [[0.28, 3.7], [0.28, 5.5]]], gates: [{ u: 0, v: 4.6, gap: 0.28, len: 1.8, look: 'drum' }], blurb: 'Steep up, steep down, and a pond after neither' },
    { name: 'Lantern Walk', lane: { pts: snake(2, 1.9, 9.6, 0.4), w: 0.72 }, tee: [0, 0.7], cup: [1.9, 1.5], posts: [[-0.3, 3.4], [0.3, 5.2], [-0.3, 7], [2.2, 7.4], [1.6, 5.4], [2.2, 3.4]].map(([u, v]) => ({ u, v, r: 0.11, look: 'lantern' })), blurb: 'Six stone lanterns and a corner' },
  ] },
  headlands: { map: 'fourwinds', name: 'Point Hollis Putt', at: [-932, 220, 5.4978], near: [[-980, 180], [-900, 440]], blurb: 'Lighthouse, tide and ferry', look: { ...GREEN, felt: 0x4fa38a, rail: 0xf4f1e8, deck: 0x3e6a8a, flag: 0xe4572e }, holes: [
    { name: 'Point Hollis Light', lane: { pts: [[-2.3, 0], [-2.3, 4], ...spiral(0, 7.5, 2.3, 0.88, 1.5)], w: 0.4 }, climb: [[4, 0], [19, 0.7]], tee: [-2.3, 0.7], cup: [0.88, 7.79], gates: [{ u: 0, v: 7.5, gap: 0.3, look: 'lamp' }], blurb: 'Wind your way up to the lamp' },
    { name: 'The Tide', outline: rect(-1.4, 0, 1.4, 9.6), tee: [0, 0.7], cup: [0, 8.6], belts: [{ u0: -1.4, v0: 2.6, u1: 1.4, v1: 4, vu: 0.9, vv: 0.25, look: 'surf' }, { u0: -1.4, v0: 5.2, u1: 1.4, v1: 6.6, vu: -0.9, vv: 0.25, look: 'surf' }], blurb: 'In, and then out' },
    { name: 'The Headlands Bridge', outline: cut(1.1, 11, 0.5), tee: [0, 0.7], cup: [0, 9.9], water: [{ u0: -1.1, v0: 2.6, u1: 1.1, v1: 8 }], dry: [{ u0: -0.26, v0: 2.5, u1: 0.26, v1: 8.1 }], gates: [{ u: 0, v: 3.6, gap: 0.3, look: 'span' }, { u: 0, v: 7, gap: 0.3, look: 'span' }], blurb: 'Eighteen feet of bridge and no rails' },
    { name: 'The Driftwood Ferry', outline: rect(-1.2, 0, 1.2, 10), tee: [0, 0.7], cup: [-0.4, 9], water: [{ u0: -1.2, v0: 4, u1: 1.2, v1: 6.4 }], pipes: [{ u: 0.4, v: 3.6, r: 0.18, out: [0.4, 6.8], yaw: -0.36, speed: 1.6, time: 4, lift: 0.001, look: 'ferry' }], sand: [{ u: 0.7, v: 8.3, r: 0.4 }], way: [[0, 0.7], [0.4, 3.6], [-0.4, 9]], blurb: 'No bridge. Roll it gently aboard' },
    { name: 'Sea Lions', outline: cut(1.3, 9), tee: [0, 0.7], cup: [0, 8], movers: [{ u: -0.4, v: 3.4, du: 0.4, dv: 0.3, r: 0.2, T: 5, look: 'sealion' }, { u: 0.4, v: 5, du: 0.4, dv: -0.3, r: 0.2, T: 6, phase: 1, look: 'sealion' }, { u: 0, v: 6.6, du: 0.6, r: 0.2, T: 7, phase: 3, look: 'sealion' }], blurb: 'They were here first' },
  ] },

  // ---- The big four (Finn, 2027-01-01: "just more fun maps for the minigolf"): bigger holes than the rest, each built round something
  // that moves the ball about. late: laid after everything else there is (venues.js layGolfLate), so nothing that was there before has moved. ----
  arcade: { map: 'highflange', late: true, at: [90.7, 106.3, 0.5236], name: 'Extra Ball', blurb: 'Six holes of pinball, no quarters', look: { ...GREEN, felt: 0x3a4796, rail: 0xf2b134, deck: 0x2b2740, flag: 0xff5a5f }, holes: [
    { name: 'The Plunger', outline: [[-1.8, 0], [1.8, 0], ...arc(0, 9.2, 1.8, PI / 2, -PI / 2, 14)], walls: [[[1.15, 0], [1.15, 8.7]]], tee: [1.47, 0.7], cup: [-0.4, 3], tyres: [[-0.75, 7.9], [0.35, 7], [-0.85, 5.9]].map(([u, v]) => ({ u, v, r: 0.25, look: 'bumper' })), way: [[1.47, 0.7], [1.47, 9], [0, 10.4], [-1.3, 9], [0.2, 5], [-0.4, 3]], blurb: 'Up the chute, over the top, and then it is out of your hands' },
    { name: 'Spin City', outline: cut(1.35, 13), tee: [0, 0.7], cup: [0, 12.1], spins: [{ u: 0, v: 3.7, r: 1.15, w: 2.6 }, { u: 0, v: 6.6, r: 1.15, w: -2.6 }, { u: 0, v: 9.5, r: 1.15, w: 2.6 }], blurb: 'Three turntables, and they don’t agree' },
    { name: 'Cannonball', outline: cut(1.6, 13, 0.9), tee: [0, 0.7], cup: [0, 10.4], walls: [[[-1.6, 3.9], [1.6, 3.9]]], pipes: [{ u: 0, v: 3.2, r: 0.3, max: 12, out: [0, 4.35], yaw: 0, speed: 3.5, loft: 3.2, high: 0.5, time: 1.1, sway: [0.3, 3.4], look: 'cannon' }], water: [{ u0: -1.6, v0: 4.5, u1: 1.6, v1: 6.8 }], cones: [{ u: 0, v: 10.4, r: 1.06, rim: 1.05, h: 0, deep: 0.2 }], tyres: [[-1.1, 8.1], [1.1, 8.1]].map(([u, v]) => ({ u, v, r: 0.2, look: 'bumper' })), blurb: 'Feed it the ball. Cover your ears' },
    { name: 'Loop Shot', lane: { pts: [[0, 0], [0, 10]], w: 0.55, round: 1.8 }, tee: [0, 0.7], cup: [0, 10.4], loops: [{ u: 0, v: 4.2, r: 0.5 }], tyres: [[-0.85, 9.6], [0.85, 9.6]].map(([u, v]) => ({ u, v, r: 0.2, look: 'bumper' })), blurb: 'Hit it like you mean it' },
    { name: 'Flippers', outline: cut(1.7, 12.6, 0.8), tee: [0, 0.7], cup: [0, 11.6], cranks: [{ u: -0.85, v: 4.2, len: 0.75, hub: 0.12, w: 2.2 }, { u: 0.85, v: 4.2, len: 0.75, hub: 0.12, w: -2.2 }, { u: 0, v: 7.8, len: 1.1, hub: 0.12, w: 1.6 }], tyres: [[-1.25, 9.9], [1.25, 9.9]].map(([u, v]) => ({ u, v, r: 0.22, look: 'bumper' })), blurb: 'They never let go of the button' },
    { name: 'Jackpot', lane: { pts: [[0, 0], [0, 13.2]], w: 1.7 }, climb: [[1.5, 1.15], [10, 0]], tee: [0, 0.7], cup: [0, 12.3], posts: row(7, j => row(j % 2 ? 5 : 4, i => [(i - (j % 2 ? 2 : 1.5)) * 0.66, 3 + j * 0.95])).flat().map(([u, v]) => ({ u, v, r: 0.055, look: 'peg' })), walls: [[[-0.6, 10.9], [-0.6, 12.6]], [[0.6, 10.9], [0.6, 12.6]]], sand: [{ u0: -1.7, v0: 11.4, u1: -0.6, v1: 13.2 }, { u0: 0.6, v0: 11.4, u1: 1.7, v1: 13.2 }], way: [[0, 0.7], [0, 10.4], [0, 12.3]], blurb: 'Drop it in the top. Pray' },
  ] },
  bobrun: { map: 'wheelhouse', late: true, at: [-296.9, -56.7, 0.5236], name: 'The Ice Channel', blurb: 'An old bobsled run, now for one very small sled', look: { ...GREEN, felt: 0x5fa9cc, rail: 0xe9eef2, deck: 0x3d5a73, flag: 0xd62828, sand: 0xf4f7fa }, holes: [
    { name: 'Start House', lane: { pts: [[0, 0], [0, 2.4], [0.5, 3.6], [0.95, 4.8], [0.95, 6], [0.45, 7.4], [-0.45, 8.8], [-0.95, 10.2], [-0.95, 11.2], [-0.5, 12.4], [0, 13.4], [0, 15.4]], w: 0.5 }, climb: [[1.3, 1.5], [13.5, 0]], troughs: [[1.6, 14, 0.3]], tee: [0, 0.7], cup: [0, 14.7], blurb: 'Push, jump in, hold on' },
    { name: 'The Kreisel', lane: { pts: [[-2.5, 0], [-2.5, 5], ...spiral(0, 8, 2.5, 0.72, 1.75)], w: 0.36 }, climb: [[2, 1.5], [24, 0]], troughs: [[3, 24, 0.24]], tee: [-2.5, 0.7], cup: [0.23, 7.30], blurb: 'Round, and round, and nearly round again' },
    { name: 'Ski Flying', lane: { pts: [[0, 0], [0, 15.5]], w: 0.95 }, climb: [[1, 1.6], [5, 0.45], [5.75, 0.45], [5.95, 0]], tee: [0, 0.6], cup: [0, 13.6], kicks: [{ u0: -0.95, u1: 0.95, v: 5.7, h: 0.2, len: 0.9 }], water: [{ u0: -0.95, v0: 5.95, u1: 0.95, v1: 7.7 }], cones: [{ u: 0, v: 13.6, r: 1.31, rim: 1.3, h: 0, deep: 0.16 }], blurb: 'Lean out over your putter' },
    { name: 'Snowballs', outline: cut(1.6, 13, 0.7), tee: [0, 0.7], cup: [0.3, 12], movers: [{ u: 0, v: 3.6, du: 1.15, r: 0.36, T: 5, look: 'snowball' }, { u: 0, v: 6.2, du: 1.15, r: 0.36, T: 6.5, phase: 2, look: 'snowball' }, { u: 0, v: 8.8, du: 1.15, r: 0.36, T: 4.4, phase: 4, look: 'snowball' }], hills: [{ u: -0.7, v: 10.4, r: 0.8, h: 0.12 }, { u: 0.9, v: 10.6, r: 0.7, h: 0.1 }], blurb: 'They were smaller at the top' },
    { name: 'Cable Car Down', lane: { pts: snake(2, 2.3, 11.5, 1.5), w: 0.62 }, climb: [[3.3, 0], [5.3, 1.4], [9, 1.4], [22.5, 0]], troughs: [[9, 22.5, 0.26]], tee: [0, 0.7], cup: [2.3, 1.7], pipes: [{ u: 0, v: 2.7, r: 0.3, out: [0, 6.2], yaw: 0, speed: 1.7, time: 4, lift: 0.9, look: 'cabin' }], blurb: 'Ride up. Don’t ride down' },
  ] },
  dockside: { map: 'bridges', late: true, at: [-95, -124.9, 0.5236], name: 'Catch of the Day', blurb: 'Five holes off the back of a boat', look: { ...GREEN, felt: 0x3f9a8c, rail: 0xe0d8c4, deck: 0x35506b, flag: 0xffd23f }, holes: [
    { name: 'The Sorting Line', outline: rect(-1.6, 0, 1.6, 12), tee: [0, 0.7], cup: [-0.9, 11], belts: [{ u0: -1.6, v0: 2.4, u1: 1.6, v1: 3.8, vu: 1.3, vv: 0.35 }, { u0: -1.6, v0: 5.1, u1: 1.6, v1: 6.5, vu: -1.3, vv: 0.35 }, { u0: -1.6, v0: 7.8, u1: 1.6, v1: 9.2, vu: 1.3, vv: 0.35 }], posts: [[-0.6, 4.45], [0.6, 4.45], [0, 7.15], [-1.1, 7.15], [1.1, 7.15]].map(([u, v]) => ({ u, v, r: 0.19, look: 'crate' })), blurb: 'Haddock left, cod right, golf ball anywhere' },
    { name: 'The Whirlpool', outline: cut(2.3, 12, 1.1), tee: [1.3, 0.7], cup: [0, 7.6], cones: [{ u: 0, v: 7.6, r: 2.21, rim: 2.2, h: 0, deep: 0.5 }], spins: [{ u: 0, v: 7.6, r: 1.5, w: 1.25, look: 'whirl' }], posts: [{ u: 0, v: 3.4, r: 0.24, look: 'crate' }], blurb: 'Everything goes down in the end' },
    { name: 'The Net Loft', outline: rect(-1, 0, 1, 13.4), tee: [0, 0.7], cup: [0, 12.2], water: [{ u0: -1, v0: 3.7, u1: 1, v1: 4.9 }, { u0: -1, v0: 6.9, u1: 1, v1: 8.1 }], pads: [{ u: 0, v: 3, r: 0.62, up: 3.6, push: 1, look: 'net' }, { u: 0, v: 6.1, r: 0.72, up: 3.6, push: 1, look: 'net' }], blurb: 'Bounce off the nets and over the water' },
    { name: 'Lock and Ferry', outline: rect(-1.2, 0, 1.2, 13.2), tee: [0, 0.7], cup: [-0.5, 12.2], walls: gate(-1.2, 1.2, 3.5, 0, 0.38), mills: [{ u: 0, v: 3.5, gap: 0.38, w: 0.8, look: 'lock' }], water: [{ u0: -1.2, v0: 6.4, u1: 1.2, v1: 9 }], pipes: [{ u: 0.2, v: 5.85, r: 0.42, out: [0.2, 9.5], yaw: -0.26, speed: 1.7, time: 4, lift: 0.001, look: 'ferry' }], way: [[0, 0.7], [0, 3.6], [0.2, 5.85], [-0.5, 12.2]], blurb: 'Wait for the gate, then wait for the boat' },
    { name: 'The Long Pier', lane: { pts: [[0, 0], [0, 16]], w: 0.95 }, tee: [0, 0.7], cup: [0, 14.9], water: [{ u0: -0.95, v0: 3.9, u1: 0.95, v1: 12.2 }], dry: [{ u0: -0.44, v0: 3.8, u1: 0.44, v1: 12.3 }, { u: 0, v: 7.9, r: 0.85 }], movers: [{ u: 0, v: 7.9, du: 0.55, r: 0.17, T: 5, look: 'loon' }], blurb: 'Fifty feet of plank. Commit' },
  ] },
  toybox: { map: 'homespoke', late: true, at: [108.8, 25.4, 0.5236], name: 'The Toy Box', blurb: 'Five holes somebody never put away', look: { ...GREEN, felt: 0x58a84f, rail: 0xe5483b, deck: 0xf0bd3a, flag: 0x2f6fd0 }, holes: [
    { name: 'Building Blocks', outline: cut(1.6, 11.4, 0.7), tee: [0, 0.7], cup: [0, 10.4], posts: [[0, 3], [-0.62, 4.1], [0.62, 4.1], [-1.2, 5.2], [0, 5.2], [1.2, 5.2], [-0.62, 6.3], [0.62, 6.3], [0, 8.9]].map(([u, v]) => ({ u, v, r: 0.2, look: 'block' })), blurb: 'Nobody step on them' },
    { name: 'Marble Run', lane: { pts: snake(4, 1.3, 8.6, 1.25), w: 0.48 }, climb: [[1.3, 1.7], [32, 0]], troughs: [[1.6, 32, 0.2]], tee: [0, 0.7], cup: [3.9, 1.5], blurb: 'Let go and listen' },
    { name: 'Jack-in-the-Box', outline: cut(1.8, 12.4, 1), tee: [0, 0.7], cup: [0, 9.5], walls: [[[-1.8, 4.4], [1.8, 4.4]]], pipes: [[-1.1, -0.9, 9.9, 0.1], [0, 0, 8, 0], [1.1, 1.1, 7.4, -0.1]].map(([u, a, , yaw], k) => ({ u, v: 3.6, r: 0.26, max: 12, out: [a, 4.9], yaw, speed: [3.1, 2.9, 1.7][k], loft: 4.6, high: 0.3, time: 0.9, sway: [0.22, 2.6 + k * 0.7], look: 'jack' })), water: [{ u0: -1.8, v0: 5.2, u1: 1.8, v1: 6.4 }], cones: [{ u: 0, v: 9.5, r: 1.11, rim: 1.1, h: 0, deep: 0.2 }], blurb: 'Three boxes. Pick one' },
    { name: 'The Wind-Up Train', outline: rect(-1.5, 0, 1.5, 12.4), tee: [0, 0.7], cup: [0.6, 11.4], walls: [[[-1.5, 6], [1.5, 6]]], movers: [{ u: 0, v: 3.1, du: 1.05, r: 0.24, T: 5, look: 'trolley' }, { u: 0, v: 8.6, du: 1.05, r: 0.24, T: 6, phase: 2, look: 'trolley' }], pipes: [{ u: -0.8, v: 5.3, r: 0.22, max: 6, out: [-0.8, 6.5], yaw: 0.35, speed: 2.4, look: 'tunnel' }, { u: 0.8, v: 5.3, r: 0.22, max: 6, out: [0.8, 6.5], yaw: -0.1, speed: 3.6, look: 'tunnel' }], blurb: 'Mind the crossing. Both of them' },
    { name: 'Bouncy Castle', outline: cut(1.8, 13, 1), tee: [0, 0.7], cup: [0, 11.5], pads: [[0, 3.1], [-1, 4.7], [1, 4.7], [0, 6.3], [-1, 7.9], [1, 7.9]].map(([u, v]) => ({ u, v, r: 0.48, up: 2.3, push: 1 })), cones: [{ u: 0, v: 11.5, r: 1.41, rim: 1.4, h: 0, deep: 0.2 }], blurb: 'Shoes off' },
  ] },
};

// Every hole made ready, with its course's par.
for (const [id, c] of Object.entries(GOLF_COURSES)) {
  c.id = id; c.map ??= id;
  c.holes.forEach((h, i) => { h.par = PARS[id][i]; prep(h); });
  c.par = c.holes.reduce((n, h) => n + h.par, 0);
}
export const CLASSIC = GOLF_COURSES.fells.holes;
