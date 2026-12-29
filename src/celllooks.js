// Apiary's small parts (cellparts.js): six sides, like the barrels of their hubs, and nothing else on them, since the color is the point.
// This file only makes functions and numbers when it loads, for the reason setlooks.js gives.
import { cut, circle, poly } from './houses.js';

export const cells = () => ({
  cell: {
    collar(g, { m, R, h }) { cut(g, m, poly(6, R + 0.0062, Math.PI / 6), h * 0.72, 0.0016, 'xz', [0, -h / 2, 0], [circle(0, 0, R - 0.0008, 22)]); },
    // A slim lever that ends in a cell, open in the middle.
    handle(o, { m }) {
      const y = 0.052, r = 0.0106, end = poly(6, r, Math.PI / 6).map(([a, b]) => [a, b + y]).filter(([, b]) => b > y - r * 0.7);
      cut(o, m, [[-0.0062, 0], [-0.0044, -0.0058], [0.0044, -0.0058], [0.0062, 0], [0.0044, 0.016], [0.0044, y - r * 1.1], ...end, [-0.0044, y - r * 1.1], [-0.0044, 0.016]], 0.004, 0.0009, 'yz', [0.0128, 0, 0], [poly(6, 0.0056, Math.PI / 6).map(([a, b]) => [a, b + y])]);
    },
  },
});
