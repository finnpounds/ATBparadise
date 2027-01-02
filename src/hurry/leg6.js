// No Hurry's last ride (docs/no-hurry.md, "The corner you know"; ?hurry only): after the trip is over, a train to Old Chainstay for no reason, a ride down Fern Gully, and the corner the road in the dreams begins at. Where, what is said and the rules;
// corner.js draws and runs it. Finn, 2027-01-02: "maybe a stop in old chainstay before that", and "yes" to riding the road for real, from memory. Every line, place and number is Claude's.
export const TRAIN = { goal: 'When you feel like it: see what Hank and Pinion are up to', label: 'go somewhere with them', talk: [['Hank', 'There’s a train to Old Chainstay. Nobody told us to. Is that all right?'], ['Pinion', 'That’s the best kind.']], sleep: 'The nine o’clock train, for no reason.' };
export const MORNING6 = { x: -10, z: -40, start: { x: -10, z: -41, heading: 0 }, tents: [], stand: { Hank: [4.6, 3.4], Pinion: [4.4, 6.4], Arvid: [-7.6, 5.4] } };
export const DOWN6 = [[-10, -40], [-10, 199], [399, 192], [501, 358]], ENDS6 = { x: 501, z: 358 }, TOWN6 = { x: -10, z: 20 }, ARRIVED6 = [[-24, -34], [-30, -33], [-36, -34]];
export const DOWN6_SAID = [
  ['Hank', 'Which way is it?'], ['Pinion', 'Which way is what?'], ['Hank', 'I don’t know. I just always say that.'], ['Pinion', 'Good river.'], ['Hank', 'I haven’t asked anybody about the Echelon all day.'], ['Pinion', 'Me neither.'], ['Hank', 'I’m having a really nice time, man.'], ['Arvid', 'Is it always like this?', 'arvid'], ['Pinion', 'Pretty much.'],
];
// The road, where it is real: its beginning, in the land as Fern Gully comes round the corner, which way it is turned, and how far along it the land stops (m).
export const CORNER = { x: 488.2, z: 391.2, turn: 1.06 }, LAND = 203;
export const KNOW = ['You', 'I know this corner.'], KNOWN = 'You know this corner';
// m along it, who, what. Each says the stretch they dreamed: nobody has the whole of it alone.
export const ROAD_SAID = [[34, 'Pinion', 'Left at the rock.'], [84, 'Hank', 'That’s the rock! That’s the actual rock, man!'], [142, 'Hank', 'And it’s only a little bridge.'], [196, 'Hank', 'Should there be a floor?'], [226, 'Pinion', 'There’s a road.'], [318, 'You', 'Don’t brake on this one.'], [396, 'Hank', 'Did anybody brake?'], [420, 'Pinion', 'Nope.']];
// Who goes in front, from where to where along it (m), and how far off your shoulder they are the rest of the way.
export const LEADS = { Pinion: [22, 118, -1.6], Hank: [122, 292, -2.6], Arvid: [0, 0, -7] };
export const OVER = 436;      // m along it: the fog goes white
export const CARD = ['The Echelon', 'It’s right there. It isn’t finished yet, so for now the road brings you back. The corner will still be here.'];
