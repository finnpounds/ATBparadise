// Frames nobody hands out any more (Finn, 2026-12-29: "stop handing out the suggested 26ers. keep the high plains. stop handing out the suggested modern
// trail bikepacking bikes. same with gravel and all road ones"): each was the near twin of another. They stay in PARTS for good, so a bike somebody owns, a rider's
// and an old save load and ride as ever; free build has them too. No shop, stash, drop, box, prize or meet has one: `kept` is the question to ask of a list of frames.
// Each with the twin that lies in its place where one was hidden.
export const RESTING = {
  'diamondback-apex-89': 'specialized-stumpjumper-92', 'univega-alpina-pro-90': 'fuji-sundance', 'marin-bear-valley-93': 'marin-pine-mountain-90', 'marin-eldridge-grade-93': 'marin-pine-mountain-90',
  'kona-fire-mountain-95': 'kona-lava-dome-92', 'kona-cinder-cone-93': 'kona-lava-dome-92', 'breezer-lightning-91': 'ritchey-p23-91', 'bridgestone-mb2-91': 'bridgestone-mb1-93', 'bridgestone-mb3-92': 'bridgestone-mb1-93',
  'trek-8000-93': 'gt-zaskar-93', 'klein-adroit-95': 'klein-attitude-91', 'gary-fisher-tassajara-95': 'w-blurry-photo',
  'surly-ogre': 'surly-karate-monkey', 'surly-troll': 'surly-1x1', 'surly-grappler': 'all-city-log-lady',
  'crust-lightning-bolt': 'crust-romanceur', 'crust-dreamer': 'all-city-gorilla-monsoon', 'crust-bombora': 'ritchey-outback-20' };
export const kept = p => !RESTING[p.base ?? p.id];
// What lies there instead of a resting frame: its twin, or if that won't do (`fits`: not hidden here already, not a grail) the next frame of `list` that will. Anything else is left as it is.
export function instead(id, list, fits) {
  const twin = RESTING[id]; if (!twin) return id;
  const good = list.filter(f => kept(f) && fits(f)), at = list.findIndex(f => f.id === id);
  return (good.find(f => f.id === twin) ?? good.find(f => list.indexOf(f) > at) ?? good[0])?.id ?? twin;
}
