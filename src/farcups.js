// What the paraglider and the folding kayak are for in the story of the repairs (Finn, 2026-12-25: "the game uses that to strategically expand the world? like a ratchet and
// clank game with the different worlds"). Each is given to you on one of the first fork's two islands (lochring.js, oldchainstay.js), and then there is somewhere for it on every
// island, the ones you have finished too: a cup of Wren's on the tail of a kite, out where only a wing goes by, and one on a little float in the middle of the water. They can be
// seen from the first day. A line in pencil under each. Story games only: in Explore everybody has a paraglider from the start, and there are no cups. No rendering (farcupsMesh.js).
import { MAP_ID } from './maps.js';
import { story } from './loot.js';
import { quest } from './pay.js';

// The wing is in your bag in Explore, and in a story game once it is given; or in one that was past the first fork, or had flown it, before it was something to be given.
export const hasWing = s => !story(s) || !!s.wing || s.chapter >= 3 || (s.glides?.para ?? 0) > 0;

// kites: [x, y, z of the cup, x, z and heading of somewhere a wing can be opened that goes by it with your hands off]. floats: [x, z]. Written by tools/cups.mjs from the finished
// land; check.mjs flies to each. Kept in the save by island, kind and number: add to the end of a list, never take one out.
const SPOTS = {
  tutorial: { kites: [[394.7,21.4,-102.1,255.4,-44.5,1.963]], floats: [[-312,-252],[-156,348]] },
  wheelhouse: { kites: [[255.1,96.5,-358.4,155.4,-599.1,0.393],[270,69.3,814.7,270,644,0]], floats: [[576,-180],[-744,108]] },
  highland: { kites: [[534.1,163.3,245.9,349.9,430.1,2.356],[-492.2,54,-786.9,-576.3,-702.8,2.356]], floats: [[-840,504],[192,-180]] },
  bridges: { kites: [[-354,51.7,-794,-269.9,-709.9,3.927],[76.9,39.8,358.4,178.7,460.2,3.927]], floats: [[-864,-372],[12,888]] },
  fourwinds: { kites: [[284.9,217.2,-687.9,"Hollis Gondola",113.1,-859.7,0.785],[-501.9,224.2,-739.1,"Obergrat Chair",-387.9,-853.1,5.498]], floats: [[-1416,768],[-1404,-60]] },
  strade: { kites: [[294.2,87.9,-458.2,527.1,-554.6,5.105],[627.9,91.8,-328.7,544.9,-529.2,0.393]], floats: [[-228,732],[816,840]] },
  redwood: { kites: [[-205.9,127,614.1,-390.1,429.9,0.785],[-112.4,138.5,-231.1,-353.1,-131.4,1.963]], floats: [[-876,384],[-816,-612]] },
  paradise: { kites: [[-507.1,115,-186.4,-407.4,-427.1,5.89],[-115.8,113.3,-339.7,-356.5,-439.4,1.178]], floats: [[312,312],[-660,-48]] },
  driftless: { kites: [[414.4,56.1,138.1,414.4,-70.4,0],[-169.5,56.9,564.5,-387.1,654.6,1.963]], floats: [[120,-12],[-492,-480]] },
  fellsisland: { kites: [[-256.8,62.1,-780.9,-334.6,-592.9,2.749],[-581.6,64.9,-306.9,-340.9,-406.6,5.105]], floats: [[-108,276],[216,-540]] },
  volcano: { kites: [[180,139,-107,180,-226,0],[438.3,122.8,-352.5,197.6,-252.8,1.963]], floats: [[648,-636],[840,516]] },
  fattire: { kites: [[-517.8,61.9,44.6,-302.7,-44.5,5.105],[-67.9,52.7,293.2,-67.9,32.7,0]], floats: [[-108,540],[456,684]] },
  homespoke: { kites: [[-12,107.6,-244.5,-12,-505,0],[495.6,120.8,-296.1,407.4,-509.1,0.393]], floats: [[228,264],[-756,336]] },
  dropout: { kites: [[40,121,-391.3,40,-538,0],[605.1,211.6,-380.4,505.4,-621.1,0.393]], floats: [[-480,732],[-720,-672]] },
  highflange: { kites: [[-186.5, 163.8, -387.5, -5.9, -568.1, 5.498], [135.9, 114.5, -249.9, 320.1, -434.1, 5.498]], floats: [[216, 648], [-408, 252]] },
  harvard: { kites: [[-411,62.8,-860,-549.1,-721.9,2.356],[738.2,54.4,-838.2,609.9,-709.9,2.356]], floats: [[-72,516],[-504,348]] },
  ridgegap: { kites: [[-335.8,92.6,-342.2,-193.9,-484.1,5.498],[-171.7,56.4,378,-171.7,196.5,0]], floats: [[384,564],[-420,408]] },
};
let all = null;
export const cups = () => all ??= Object.entries(SPOTS[MAP_ID] ?? {}).flatMap(([kind, list]) => list.map((q, i) => kind === 'kites' ? { id: `${MAP_ID}.k${i}`, kite: true, x: q[0], y: q[1], z: q[2], from: q.slice(3) } : { id: `${MAP_ID}.f${i}`, x: q[0], z: q[1] }));
export const got = (s, id) => !!s.farCups?.includes(id);
export const REACH = { kite: 9, float: 4.5 };          // metres: a wing goes by at 23 mph, so near is near enough

// Told in the order you find them, whichever you find.
const UNDER = [
  'Under it, in pencil: “If you can read this you’re holding it upside down. Mind the tea.”', 'Under it: “I left this to see who’d come.” And then, smaller: “Hello.”', 'Under it: “Not lost. Left.”', 'Under it: “The view’s the saucer.”',
  'There’s a drawing of a bicycle under it. The bicycle looks pleased.', 'Under it: “1 of some.”', 'Under it: “I counted seven herons. One of them was a post.”', 'Under it: “Drank this one standing up.”',
  'Under it: “You took your time. Good.”', 'Under it: “Hal thinks this is in the drawer.”', 'It’s still warm. You look round. There’s only weather.', 'Under it: “Best seat on the island. No seat.”',
  'Under it: “Somebody asked what I was doing up here. I said, this.”', 'Under it: “Rinse me.”', 'Under it: “If it’s raining, it’ll be full. If it isn’t, it was.”', 'Under it there’s a shopping list: string, biscuits, string.',
  'Under it: “It was further than it looked. It’s always further than it looks. It’s one of the nice things about it.”', 'Under it: “Turn round. No, the other way. There.”', 'Under it: “I meant to come back for this. Then I thought, no.”', 'Under it: “Ten past four, or near enough.”',
  'Under it: “Whoever lent me this, sorry.”', 'Under it: “There was a duck. We didn’t discuss it.”', 'Under it: “Today I fixed nothing. It all went on working.”', 'Under it: “Half way. I don’t know what to.”',
  'Under it: “I dropped the spoon. It’s down there somewhere, stirring.”', 'Under it: “A cup’s only a very small harbour.”', 'Under it: “Don’t wave back. You’ll be here all day. I was.”', 'There’s nothing under it. You check twice. There’s nothing in very neat handwriting.',
  'Under it: “If you’ve got two of these you’re having somebody over.”', 'Under it: “The wind took the lid. It can have it.”', 'Under it: “I could see the shed from here. The light was on. I’d turned it off.”', 'Under it: “Went the long way. There was a longer one.”',
  'Under it: “Dana’s. Don’t tell Dana.”', 'Under it: “I had a think here. It’s still here if you want it.”', 'Under it: “This is the good one. I’ve said that about four of them.”', 'Under it: “Sat so still a bird sat on me. We were both surprised.”',
  'Under it: “What do you call an hour you don’t need back?”', 'Under it: “Bring a biscuit next time.” You think about next time.', 'Under it: “It isn’t a trail if you’re the first one. It’s just you. It’s a trail now.”', 'Under it: “I can hear a train and there isn’t one.”',
  'Under it: “Nearly didn’t bother. Glad I bothered.”', 'Under it: “Everything I mended, somebody broke by using it. That’s what it’s for.”', 'Under it: “Left-handed cup.” You try it. It is.', 'Under it: “If this is the last one, there’s one more.”',
  'Under it: “This one’s for whoever’s fishing.” Nobody’s fishing. Then you see you’ve sat down.', 'Under it: “I thought it would be quieter. It’s a different sort of loud.”', 'Under it: “There are three ways back and I’ve forgotten the best one.”', 'Under it: “Somebody’ll need this one day. Not for tea.”',
  'Under it: “I’m not hiding. I’m just out.”', 'Under it: “You’ll want to put the kettle on.”', 'Under it: “That’s the lot, I think. I never counted. You did, didn’t you.”',
];
// Near enough to one to have it: at is where you are, how is 'wing', 'boat' or ''. Says so, and pays, or null.
export function reach(s, at, how) {
  if (!story(s)) return null;
  const c = cups().find(q => !got(s, q.id) && Math.hypot(q.x - at.x, q.z - at.z) < (q.kite ? REACH.kite : REACH.float) && (!q.kite || how === 'wing' && Math.abs(q.y - at.y) < 11));
  if (!c) return null;
  const n = s.farCups?.length ?? 0, pay = quest(2);
  (s.farCups ??= []).push(c.id); s.caps += pay;
  return { cup: c, pay, head: 'A cup', text: UNDER[n % UNDER.length] };
}
