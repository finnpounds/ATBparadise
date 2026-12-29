// Where the places only a horse gets up stand on each island (horsecourse.js): kind, x, z, the way they face, and whether mirrored. Written by tools/horsespots.mjs: change that, not this.
export const PLACES = {
  paradise: [{ kind: 'hoist', x: 126, z: 698, a: 5.105, mirror: false }],
  ridgegap: [{ kind: 'stacks', x: -567, z: -57, a: 4.712, mirror: false }],
  bridges: [{ kind: 'hoist', x: 1113, z: -1041, a: 0.785, mirror: false }, { kind: 'stacks', x: -153, z: -633, a: 3.927, mirror: true }],
  fourwinds: [{ kind: 'hoist', x: 426, z: 405, a: 4.712, mirror: false }, { kind: 'stacks', x: 371, z: -319, a: 1.178, mirror: true }, { kind: 'tower', x: 839, z: 931, a: 4.32, mirror: false }],
  fellsisland: [{ kind: 'tower', x: 149, z: 546, a: 2.749, mirror: false }],
  highland: [{ kind: 'stacks', x: 253, z: -780, a: 5.498, mirror: false }],
  redwood: [{ kind: 'tower', x: -734, z: -580, a: 0, mirror: false }],
  volcano: [{ kind: 'hoist', x: -441, z: -680, a: 5.105, mirror: true }],
  strade: [{ kind: 'stacks', x: -133, z: -555, a: 2.356, mirror: false }, { kind: 'tower', x: 204, z: -36, a: 2.356, mirror: false }],
  fattire: [{ kind: 'tower', x: 410, z: 309, a: 3.927, mirror: false }, { kind: 'hoist', x: -42, z: 831, a: 4.712, mirror: true }],
  wheelhouse: [{ kind: 'hoist', x: -540, z: 190, a: 2.749, mirror: true }],
  homespoke: [{ kind: 'stacks', x: 401, z: 301, a: 2.356, mirror: true }],
  harvard: [{ kind: 'tower', x: 489, z: 229, a: 2.749, mirror: false }, { kind: 'hoist', x: -601, z: 531, a: 4.712, mirror: false }],
  dropout: [{ kind: 'hoist', x: -20, z: 201, a: 0, mirror: true }],
  highflange: [{ kind: 'tower', x: 38, z: 202, a: 4.32, mirror: false }],
};
