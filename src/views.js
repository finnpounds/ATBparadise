// First or third person, chosen apart for riding and for off the bike (Finn, 2026-12-21: "it would be nice in settings to be able to
// set your defaults ... someone might want first person on the bike, third person off the bike, or vice versa"). Both are third unless
// chosen; a save from when there was one box (settings.firstPerson) keeps it for both. Boats and the games go by the off-the-bike one.
const first = (s, key) => (s?.[key] ?? (s?.firstPerson ? 'first' : 'third')) === 'first';
export const rideFirst = s => first(s, 'viewRide');
export const footFirst = s => first(s, 'viewFoot');
// Sat down somewhere (a bench, a camp, a light room): as you last had it there, and until you have picked, as on foot.
export const seatFirst = s => s?.viewSeat ? s.viewSeat === 'first' : footFirst(s);
