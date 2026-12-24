// Homespoke's weather adventures, together (homeWeather.js has the rules): the tide's road, the frozen lake, the snow day. main.js loads this on Homespoke only.
//   on(), scene(dt, input)   a scene has the frames            frame(dt, ...)   every frame it doesn't        offers(x, z, add)   the action button here
import { createStage } from './homeStage.js';
import { createHomeTide } from './homeTide.js';
import { createHomeLake } from './homeLake.js';
import { createHomeSnow } from './homeSnow.js';
import { createHomePools } from './homePools.js';
import * as W from './homeWeather.js';

export function createHomeDays(ctx) {
  const stage = createStage(ctx), all = { ...ctx, stage }, tide = createHomeTide(all), lake = createHomeLake(all), snow = createHomeSnow(all), pools = createHomePools({ ...ctx, water: ctx.water() });
  ctx.sky.seaTop = W.CLOUD_TOP;                          // on the mornings with a sea of cloud (main.js skyNow), it lies this high here
  let on = false, press = false, left = null;
  const api = {
    hold: W.hold, held: W.held, tide: W.tide,          // the story's (src/second/): window.homeWeather
    on: () => stage.on(), stage, parts: { tide, lake, snow, pools },
    press() { press = true; },
    abandon: () => stage.end(),
    scene(dt, input) { input.press = press; press = false; return stage.frame(dt, input); },
    // p: where you are. dark 0 to 1. snowed: how deep it lies in town; frozen: the lake; free: nothing else is going on, so the sea, the ice and the news may start something.
    frame(dt, { p, dark, snowed, frozen, free, daynight, raining = 0 }) {
      const t = performance.now() / 1000; on = W.snowDay(ctx.state.homeDays ??= {}, snowed, ctx.hour(), daynight);
      tide.frame(dt, p, dark, free); lake.frame(dt, p, dark, frozen, snowed, free, t); snow.frame(dt, p, dark, on, free, t); pools.frame(dt, { raining, day: 1 - dark, p, free, full: api.poolsHeld });
    },
    offers(x, z, add) { if (stage.on()) return; tide.offers(x, z, add); lake.offers(x, z, add); snow.offers(x, z, add); },
    snowOn: () => on,
  };
  return api;
}
