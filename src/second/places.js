// Where the story Second Best Day Ever happens: every spot by name, map by map (meters; face is a heading, 0 along +z). day.js and its
// scenes ask for a place by name and never know which island it is on. Heights are asked of the ground. What each place has to be:
// `/mnt/project-files/second-best-day/places.md` was the brief; docs/story.md has the short of it.
// from: where the ride up to it starts (left out: back along the nearest trail, toward the place before it).
export const PLACES = {
  // The Big Ring stands in until the story's own island is on: rough, but it all plays.
  fourwinds: {
    home: { x: -32, z: 12, face: Math.PI }, gate: { x: -32, z: 5.4, face: Math.PI },
    street: { route: [[-32, 0], [-70, 0], [-110, 0], [-150, 0], [-185, 0], [-215, 0]], half: 3.4 },
    busstop: { x: -60, z: -5, face: 0 }, sweeper: { x: -95, z: -7, face: 0 }, lasthouse: { x: -150, z: 5, face: Math.PI },
    disc: { x: -184, z: 9, face: 1.54, hedge: { x: -152, z: 14, face: 1.54 }, basket: { x: -148, z: 6 }, from: { x: -110, z: 1 } },
    kendama: { x: -232, z: -8, face: -2, from: { x: -150, z: 0 } },
    bird: { x: -190, z: 140, face: 0.6, tree: { x: -184.6, z: 147.8 }, ownTree: true },
    pond: { x: 143.6, z: 339.7, face: 0 }, cans: { x: 138, z: 382, face: 2.4 },
    launch: { x: -692, z: 614, face: 2.094, land: { x: -480, z: 500 }, from: { x: -712, z: 625 } },
    sandwich: { x: -528, z: 774, face: 0.8 }, fire: { x: -745, z: 1046, face: -1.88 },
    morning: { x: -731, z: 1056, face: 1.2 }, letout: { x: -664, z: 1097 },
    corner: { x: -598.9, z: 999.7, face: 2.6, out: { x: -597.6, z: 996.6 } },
  },
  // Homespoke, from its map's own list (/mnt/project-files/story-map/places.json). Not looked at on the land yet: `out` and every `face` may want a nudge.
  homespoke: {
    home: { x: 84, z: -23.3, face: Math.PI }, gate: { x: 84, z: -33.4, face: Math.PI },
    street: { route: [[82, -38], [46, -35], [10, -28], [-30, -18], [-70, -9], [-101, -4.5], [-114, 3], [-118, 12], [-126, 24], [-142, 36], [-140, 52], [-127, 65], [-110, 73.4], [-76, 72.9], [-44, 72], [-10, 72], [40.6, 77.5]], half: 3.4,
      bus: [[82, -38], [46, -35], [10, -28], [-30, -18], [-70, -9], [-101, -4.5], [-113, -2], [-117.5, 5], [-117.8, 16], [-117.5, 41], [-117.4, 62], [-114, 70], [-106, 73.6], [-76, 72.9], [-44, 72], [-10, 72], [40.6, 77.5]] },
    busstop: { x: -18, z: -25.7, face: 0 }, sweeper: { x: -46, z: -6, face: Math.PI }, lasthouse: { x: -44, z: 80.4, face: Math.PI },
    disc: { x: 52, z: 103, face: 1.57, hedge: { x: 72, z: 97, face: 1.57 }, basket: { x: 92, z: 107 }, from: { x: -10, z: 72 } },
    kendama: { x: 246, z: 110, face: 0 }, bird: { x: 399, z: 184, face: -1.57, tree: { x: 388, z: 187 }, ownTree: true },
    pond: { x: 358.5, z: 269, face: -1.77 }, cans: { x: -2, z: 404, face: Math.PI },
    launch: { x: -62, z: 554, face: 2.32, land: { x: 362, z: 168 } },
    sandwich: { x: 347, z: 160, face: -0.8 }, fire: { x: 590, z: -18, face: -1.57 },
    morning: { x: 654, z: -104.8, face: -2.37 }, letout: { x: 430.3, z: -103.5 },
    corner: { x: 355, z: -60, face: -1.05, out: { x: 352, z: -58.3 } },
    // for chapters 3 to 12; The Big Ring has no stand-ins for these (`D.P.lamp ?? D.P.gate` while testing there)
    kidhouse: { x: 25, z: -39.4, face: 0 }, driverhouse: { x: -60, z: -19.2, face: 0 }, pole: { x: 66, z: -41.8, face: 0 },
    backstep: { x: 87.9, z: -16.7, face: -1.57 }, pharmacy: { x: -212, z: 79.6, face: Math.PI }, library: { x: -96, z: 78.4, face: Math.PI },
    onlyhill: { x: -38, z: -112, face: 0 }, pile: { x: 118, z: 34, face: Math.PI }, square: { x: -148, z: 38, face: Math.PI },
    lamp: { x: -133, z: 22, face: 0 }, door: { x: -120.8, z: 63.5, face: Math.PI }, bench: { x: -112, z: 103, face: 0 },
    view5: { x: -147, z: 12, face: Math.PI }, top: { x: 36, z: -608, face: 0 }, course: { x: 52, z: 103, face: 1.57 },
    shop: { x: -190, z: 78, face: Math.PI }, glider: { x: -62, z: 554, face: 2.32 }, tent: { x: 452, z: -216, face: -1.57 },
    station: { x: -334, z: 46, face: 1.57 }, lifthill: { x: -62, z: -258, face: 0 }, ride10: { x: -62, z: -258, face: 0 },
    bridge: { x: -397.1, z: -40.3, face: -1.51 }, helipad: { x: 30, z: -168, face: 0 }, tophut: { x: 51, z: -621, face: -1.57 }, hutlift: { x: -29.5, z: -517.6, face: 1.57 },
    lake: { x: 162.8, z: 112.3, face: 0 },
    mill: { x: -179, z: 157.5, face: 0 }, quay: { x: -385.2, z: 446, face: -1.57 }, light: { x: -840, z: -163, face: -1.57 }, sundown: { x: -590, z: 14, face: -1.57 }, lanterns: { x: -612, z: -220, face: -1.57 },
    boathouse: { x: 122, z: 118.5, face: Math.PI }, landing: { x: -26.4, z: -376, face: Math.PI }, shack: { x: 690, z: 104, face: 1.57 },
    // chapter 10: where everybody is the night of the storm, and the way home from there, down through the town and up his own street
    crowd: { x: -119, z: -304.8, face: 1, route: [[-136.7, -306.5], [-119, -304.8], [-104.9, -296], [-110.3, -278.8], [-126.8, -272.5], [-144.6, -270.6], [-162.3, -268.3], [-177.7, -260.3], [-178.7, -243.2], [-162.9, -236.6], [-145, -235.9], [-127.1, -236.3], [-111.3, -230.7], [-111.1, -213.2], [-123.4, -200.9], [-131.3, -184.8], [-140.9, -168.6], [-144.7, -151], [-148.1, -133.3], [-150.1, -115.5], [-150.2, -97.5], [-149.7, -79.5], [-150.1, -61.5], [-152.2, -43.7], [-156.1, -26.1], [-163.6, -10.2], [-168.4, 2.2], [-151, -2.3], [-133.1, -2.9], [-118, 1.3], [-100.1, -4], [-82.3, -6.6], [-64.6, -10], [-47.1, -14], [-29.6, -18.2], [-12.1, -22.6], [5.4, -26.8], [22.9, -30.7], [40.6, -33.9], [58.5, -36.4], [76.4, -37.7]] },
  },
};
