// What a quest pays (Finn, 2026-12-23: "make the quests give you way more caps"). A quest is anything the mission book lists: the story and
// its work orders, side quests, favours, errands, deliveries, locals' leads, tours, dares, challenges, trail jobs, the weekend's meets. Each keeps
// the size it was given beside the others (2 to 20 caps); this is what all of them are multiplied by, once, where the number is made, so what
// is shown and what is paid are the same. Tricks, games, finds, birds, photos for the guide and the daily awards aren't quests. No imports.
export const QUEST = 5;
export const quest = caps => Math.round(caps * QUEST);
// A list of steps, orders or challenges with their pay as it is paid.
export const paid = list => list.map(q => q.pay ? { ...q, pay: quest(q.pay) } : q);
