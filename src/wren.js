// Where Wren is (Finn, 2026-12-25, of three ways to end it: "Fishing, on your last island"): how the repairs' story ends. Once all four islands of
// chapter four are told she is fishing by the water on whichever was told last, with a second chair and a second rod. Nothing went wrong: she had a
// best day ever and it never ended. Sit down and she asks what you mended; then a bell, and one more letter from Hal. She stays there after.
// Nobody remarks on the glove by her chair. The place and the meeting are Finn's; every word is Claude's, and all of them are in this file.
// repairs.js runs it as the island's last step, wrenMesh.js draws it, scenes.js has its cutscene (`wren`). No rendering.
import * as world from './world.js';
import { MAPS, MAP_ID } from './maps.js';
import { quest } from './pay.js';
import { prize } from './loot.js';

// Where the bank meets the water, and the way out over it, on each: dry, level, open water in front, not far from a path.
const SPOTS = { highland: [-590, 85.6, 0], bridges: [87.7, 121.6, 1.18], strade: [259.3, -814, 0], redwood: [-849.2, -255.5, 4.32] };
const at = SPOTS[MAP_ID] && { x: SPOTS[MAP_ID][0], z: SPOTS[MAP_ID][1], yaw: SPOTS[MAP_ID][2] };
// A point `right` and `ahead` of there, facing the water.
export const off = (right, ahead) => [at.x - Math.cos(at.yaw) * right + Math.sin(at.yaw) * ahead, at.z + Math.sin(at.yaw) * right + Math.cos(at.yaw) * ahead];
const chair = right => { const [x, z] = off(right, -1.5); return { x, z, yaw: at.yaw }; };
export const SPOT = at, HERS = at && chair(-0.95), YOURS = at && chair(0.95), SEAT = 0.45;   // SEAT: how high the chairs are

// The island told last, once all four are, or null. state.late is in the order they were told, until a cloud save has been through the database,
// which sorts it: so the answer is written down (`keep`, from repairs.js tick) as soon as there is one.
const last = s => { if (SPOTS[s.lastIsle]) return s.lastIsle; const told = Object.keys(s.late ?? {}).filter(id => SPOTS[id]); return told.length === Object.keys(SPOTS).length ? told.at(-1) : null; };
export const keep = s => { if (!s.lastIsle && last(s)) s.lastIsle = last(s); };
export const here = s => !!at && last(s) === MAP_ID;
export const found = s => !!s.wren;
// The island to go back to for her, for a game that left it before she was there. null: none, or you are on it.
export const elsewhere = s => { const id = last(s); return id && !s.wren && id !== MAP_ID ? id : null; };
export const PICTURE = id => `The same picture is on the back of all four postcards. It’s ${MAPS[id].name}, by the water. There are two chairs.`;

const NOTE = 'P.S. That’s all four up on the wall now. Dana turned them over. It’s the same picture on the back of every one. It’s water, and two chairs. There’s only somebody in one.';
export const STEP = { id: 'wren', who: '', chapter: 'All four postcards', goal: 'Look for two chairs, by the water', where: () => YOURS, say: 'It’s the same picture on the back of all four. Water, and two chairs. There’s only somebody in one.' };
// How it is told: at the foot of the island's own last letter (`words`), or by itself in a game that has had that.
export const letter = words => words ? { ...words, goal: STEP.goal, say: words.say.replace(/ Hal\.”$/, ` Hal. ${NOTE}”`) } : { who: 'A letter from Hal', chapter: STEP.chapter, goal: STEP.goal, say: `“Dear Chief. Nothing's broken. It's just this. ${NOTE.slice(5)} Hal.”` };

// What she asks about, of what you mended here.
const ABOUT = {
  highland: 'She wants to hear the bus again. You do the bus again.', bridges: 'She asks what the bridge said. You tell her. She nods, as if it would.',
  strade: 'She asks how far up the hill you got. You tell her. “That’s further,” she says.', redwood: 'She hums the note. It’s the right one. You both leave it there a bit.',
};
// You have sat down: the scene, what is said, and what she gives you.
export function meet(s, ev) {
  const pay = quest(25);
  s.wren = true;
  s.caps += pay;
  ev.push({ kind: 'quiet' }, { kind: 'scene', id: 'wren' }, { kind: 'done', goal: 'Sat down', pay },
    { kind: 'say', who: 'Wren', chapter: '', goal: 'Go on, then', text: `“Go on, then. What did you mend?” It takes a while. She doesn't say anything till the end. ${ABOUT[MAP_ID]} “I only ever worried about one thing,” she says. “If whoever came next would have any fun.” She looks round at your bike, and the mud on it. “Right,” she says. “Good.”` },
    { kind: 'say', who: 'Wren', chapter: '', goal: 'Off her own bars', text: `“I went out for an hour. It was such a nice day. Then it was the next one, and that was nice too. Here, have the bell. Ring it and somebody turns up. I never found out why. You don't need me. But there's a chair.”` });
  prize(s, 'wren', ev);
}
// Hal's last letter, once you have ridden off: the end of it.
export const LAST = { who: 'A letter from Hal', chapter: 'The fifth postcard', goal: 'It had been posted', text: `“Dear Chief. Another card. This one's been through the post. It says, GOT COMPANY. TALKS MORE THAN THE FISH. NO HURRY. I don't know how it beat you here. Dana says the 4:10. I've put it up with the others and that's the wall full. So we're going to need another wall. Hal.”` };

// Whenever you come back: sat down beside her, or stood there.
const WORDS = [
  '“Anything?” you say. “No,” she says. “It’s been marvellous.”', '“There’s one in there that knows me,” says Wren. “We’ve an understanding. I don’t catch him.”',
  '“You mended the clock,” she says. “I heard it. I looked up, and it was four. It had been four for ages. It was nice to have it confirmed.”', 'She pours you a tea. It’s still hot. You don’t ask how long she’s been here.',
  '“I keep meaning to go back,” says Wren. She looks at the water. “I don’t keep meaning it very hard.”', 'A train goes by, somewhere behind you. There isn’t a line. “Ten past,” says Wren.',
  '“How’s Hal?” You say he’s got a chair. “Good,” she says. “He should sit down.”', 'Neither of you says anything. It’s one of the better talks you’ve had.',
];
export const words = s => { const k = (s.small ??= {}).wren?.[0] ?? 0; s.small.wren = [k + 1, s.day?.k ?? 0]; return WORDS[k % WORDS.length]; };
