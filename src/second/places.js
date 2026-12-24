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
};
