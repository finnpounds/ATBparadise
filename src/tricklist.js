// The trick list and lines (Finn, 2026-12-20: jibs and tricks as "a really natural extension of the controls"). No rendering.
// Every trick the riding counts is on the list with how it is done. None pays caps (Finn, 2027-01-01). Tricks strung
// together without a foot down are a line, as in kendama: each move after the first within GAP seconds of the last one
// (the clock stops while the bike is in the air, on one wheel, in a stall or rolling fakie) makes it longer.
// main.js calls landed() where a trick is landed and tick() every frame.
export const GAP = 3;

// [id, name, how it is done with a controller, what its card's words start with]
export const TRICKS = [
  ['wheelie', 'Wheelie', 'Stick back while pedalling, 80 ft', 'Wheelie'],
  ['manual', 'Manual', 'Stick back while coasting, 50 ft', 'Manual'],
  ['skid', 'Skid', 'Rear brake locked for 30 ft', 'Skid'],
  ['track', 'Track stand', 'Stopped, hold stand and balance with the stick for 5 s', 'Track stand'],
  ['air', 'Big air', '0.9 s off the ground', 'Big air'],
  ['whip', 'Whip', 'Off a jump with a second or more of air, steer, and let it come back before landing', 'Whip'],
  ['table', 'Tabletop', 'Hold stand in the air and steer', 'Tabletop'],
  ['footoff', 'Foot off', 'Triangle in the air, foot back on before landing', 'Foot off'],
  ['nosepivot', 'Nose-pivot', 'Front brake alone to a stop with the back wheel up, then steer: the back swings round', 'Nose-pivot'],
  ['rearpivot', 'Rear pivot', 'Front up at a crawl, steer round the back wheel', 'Rear pivot'],
  ['nosemanual', 'Nose manual', 'Roll 25 ft on the front wheel: stick forward in the air to land on it, or forward in a stoppie as you let the brake go', 'Nose manual'],
  ['180', '180', 'Hold hop with the stick right over: half a turn, landed backwards', '180'],
  ['fakie', 'Fakie', 'Roll backwards for 30 ft after a 180', 'Fakie!'],
  ['halfcab', 'Half cab', 'Rolling fakie, pull the back brake and swing round, or hold a hop with the stick over', 'Half cab'],
  ['turnout', 'Fakie turnout', 'Rolling fakie, stick back and to one side', 'Fakie turnout'],
  ['rollback', 'Rollback', 'Stop in a stoppie, let the brake go with the stick back', 'Rollback'],
  ['360', '360', 'A held hop with the stick over, off something with 1.4 s of air', '360'],
  ['540', '540', 'One and a half turns, landed backwards', '540'],
  ['backflip', 'Backflip', 'Hold hop with the stick right back, off something with a good second of air', 'Backflip'],
  ['frontflip', 'Front flip', 'Hold hop and push the stick right forward as you take off, off something with a good second of air', 'Front flip'],
  ['doubleback', 'Double backflip', 'Keep holding it, off something huge', 'Double backflip'],
  ['doublefront', 'Double front flip', 'Keep holding it, off something huge', 'Double front flip'],
  ['stall', 'Stall', 'Hop onto a log or rock and land with both brakes held', 'Stall'],
  ['frontstall', 'Front wheel stall', 'Land the front wheel on it, both brakes held', 'Front wheel stall'],
  ['rearstall', 'Rear wheel stall', 'Land the back wheel on it, both brakes held', 'Rear wheel stall'],
  ['nosepick', 'Nose pick', 'Front wheel on it with the stick forward: the back wheel hangs in the air', 'Nose pick'],
  ['backstall', 'Back wheel stall', 'Back wheel on it with the stick back: the front hangs in the air', 'Back wheel stall'],
  ['fakiedrop', 'Fakie drop', 'From a stall, hop with the stick back', 'Fakie drop'],
  ['skinny', 'Skinny', 'Ride a ladder bridge end to end', 'Skinny'],
  ['logride', 'Log ride', 'Ride a log skinny end to end', 'Log ride'],
  ['backwards', 'Backwards', 'On a fixed gear, pedal backwards 30 ft', 'Backwards'],
  ['barspin', 'Barspin', 'R1 in the air, or Triangle in a wheelie: the bars go right round', 'Barspin'],
  ['doublebar', 'Double barspin', 'R1 twice, with the air for it, or Triangle twice in a wheelie', 'Double barspin'],
  ['tailwhip', 'Tailwhip', 'L1 in the air: the bike goes right round under you', 'Tailwhip'],
  ['doubletail', 'Double tailwhip', 'L1 twice, off something big', 'Double tailwhip'],
  ['nohander', 'No-hander', 'Hold Triangle in the air with the stick back, let go before landing', 'No-hander'],
  ['superman', 'Superman', 'Hold Triangle in the air with the stick forward, let go before landing', 'Superman'],
  ['cancan', 'Can-can', 'Hold Triangle in the air with the stick to one side, let go before landing', 'Can-can'],
  ['bonk', 'Bonk', 'Hop at a tree or a wall and keep hop held: the wheels push off it', 'Bonk'],
  ['slash', 'Slash', 'Rolling, lock the rear brake and throw the stick over, then let go inside a second', 'Slash'],
  ['grind', 'Pedal grind', 'Hop onto a rail, log, ledge, wall or bridge rail, going its way', 'Pedal grind'],
  ['slide', 'Chainring slide', 'Land on it whipped across: steer in the air as you hop on', 'Chainring slide'],
  ['longgrind', 'Long grind', 'Slide 50 ft without coming off', 'Long grind'],
  ['fakiegrind', 'Fakie grind', 'Get on it backwards, out of a 180 or rolling fakie', 'Fakie grind'],
  ['railstall', 'Rail stall', 'Hold both brakes on a rail till you stop, and balance', 'Rail stall'],
  ['ringstall', 'Chainring stall', 'The same out of a chainring slide', 'Chainring stall'],
  ['wingover', 'Wingover', 'Under the paraglider, throw the stick from side to side in time: each swing goes higher', 'Wingover'],
  ['barrelroll', 'Barrel roll', 'Under the paraglider, well up, hold hop with the stick to one side; keep holding for another', 'Barrel roll'],
  ['jturn', 'J-turn', 'Rolling backwards, pull the front brake: the front tire slides round to the front', 'J-turn'],
  ['reversemanual', 'Reverse manual', 'Stick back as a 180 lands, or while rolling backwards: the front wheel stays up', 'Reverse manual'],
  ['poparound', 'Pop around', 'In a reverse manual, stick to one side: the bike pops round to forwards', 'Pop around'],
  ['wallride', 'Wall ride', 'Ride 3 ft up the steep side of a trail and turn back down onto it', 'Wall ride'],
  ['wingloop', 'Loop', 'Under the paraglider, high up, hold hop with the stick back: over the top of your own wing', 'Loop'],
  ['pivothop', 'Pivot hop', 'Stopped on the front wheel, hop with the stick to one side: round in little hops', 'Pivot hop'],
  ['stoppieturn', 'Stoppie turn', 'Rolling in a stoppie, ease the front brake to a light pull and steer: round the corner on the front wheel', 'Stoppie turn'],
  ['skid180', 'Skid 180', 'Skidding on the back brake, whip the stick half way round its rim, or flick it one way and across to the other: the back comes all the way round', 'Skid 180'],
  ['nollie', 'Nollie', 'Rolling on the front wheel, in a stoppie or a nose manual, tap hop: off the front wheel, and the stick to one side spins it', 'Nollie'],
];

// Which trick a card's words name (the longest start that fits, so "Fakie turnout!" is not "Fakie!").
export function which(why) {
  let best = null;
  for (const t of TRICKS) if (why.startsWith(t[3]) && (!best || t[3].length > best[3].length)) best = t;
  return best;
}

const line = { n: 0, idle: 0, ids: [] };
export const lineNow = () => line.n;

// A trick was landed. Returns what to say after its name.
export function landed(state, why) {
  const t = which(why);
  let say = '';
  if (t) {
    const list = state.trickList ??= {};
    if (!list[t[0]]) say += ` New trick: ${t[1]}.`;
    list[t[0]] = (list[t[0]] || 0) + 1;
  }
  line.n++; line.idle = 0; if (t) line.ids.push(t[0]);
  if (line.n >= 2) {
    say += ` Line of ${line.n}.`;
    if (line.n > (state.trickLine || 0)) state.trickLine = line.n;
  }
  return say;
}

// Every frame: `busy` while a move is going on (in the air, on one wheel, stalled, fakie, skidding), `broke` for a foot
// down, walking or a crash. Returns the length of a line that just ended (2 or more), else 0.
export function tick(dt, busy, broke) {
  if (!line.n) return 0;
  if (!busy) line.idle += dt;
  if (!broke && line.idle < GAP) return 0;
  const n = line.n;
  line.n = 0; line.idle = 0; line.ids = [];
  return n >= 2 ? n : 0;
}
