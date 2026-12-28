// Story mode on Old Chainstay in July (docs/story-mode.md). It hasn't rained since April, and the lake that Slack Line stands in has gone out from under it.
import * as THREE from 'three';
import { handy } from '../owners/scene.js';
import { set } from '../momentStage.js';
import { SLACK } from '../slackline.js';
import { people, yours as island, note, noted, COAT } from './kit.js';
import { lakebed, LEVELS, floorAt } from './lakebed.js';

const PI = Math.PI, JULY = 4.5;
export const rider = { who: COAT, mark: null };
export const start = D => D.P.gate;
export function steps(D) {
  const { S, V, state } = D, K = handy(D);
  const held = (hour, level = LEVELS.pool, sky = 'fair') => { D.dress(state.build, { who: COAT, mark: null }); D.host.month(JULY); D.clock(hour); D.sky(sky, { wind: 3 }); state.weather.wet = 0; D.host.lake(level); return lakebed(D); };
  function* stilts() { held(10); D.show('none'); S.dark = 0; S.wide(true); const [x, z] = SLACK.at(0, 27), y = SLACK.y; for (;;) { const q = window.LOOKAT ?? [[x - 30, y + 3, z + 30], [x, y - 1, z], 55]; S.look(V(...q[0]), V(...q[1]), q[2]); yield; } }
  return [{ id: 'stilts', run: stilts }];
}
