// What the town does with its evenings and its air: the outdoor movie (filmlot.js) and the tiny radio (radioset.js), in one place, so that main.js
// asks one thing. Loaded only by a map with a library and a Rialto of our own (ownBuildings.js), a moment after the game is up and running.
//
// The story turns each off and on: window.movie.on(yes) and window.radio.on(yes). It is told they are there by an 'extras' event on window, once.
import * as THREE from 'three';
import { createRadio } from './radioset.js';
import { createFilmNight } from './filmlot.js';
import { summer } from './filmnight.js';
import { dateName } from './seasons.js';
import { CLOTH } from './apparel.js';

export function createNights({ scene, camera, world, town, state, activities, album, map, sound, bike, bikeMesh, crashed, daylight, busy, say }) {
  const radio = createRadio({ scene, world, town, state, say }), movie = createFilmNight({ scene, world, town, state, seats: activities.seats, album, map, say });
  if (radio) window.radio = radio; if (movie) window.movie = movie;
  window.dispatchEvent(new Event('extras'));
  const hut = town.of('tophut')[0]?.b, dir = new THREE.Vector3(), cloth = id => CLOTH[state.kit?.[id]]?.color, hex = c => c === undefined ? undefined : `#${new THREE.Color(c).getHexString()}`;
  // Everything either of them goes by, read once a frame.
  function sees() {
    const W = state.weather, { h: hour, day } = daylight(), you = activities.walker()?.position ?? bike, riding = !activities.busy() && !crashed(), v = riding ? Math.hypot(bike.vx, bike.vz) : 0, far = hut ? Math.hypot(you.x - hut.x, you.z - hut.z) : 1e9, winter = !summer(state.year) && (state.year >= 8 || state.year < 1);
    return { hour, year: state.year, night: 1 - day, sky: W.sky, raining: W.raining, rain: W.raining && !winter, snow: W.raining && winter, summer: summer(state.year), eye: camera.position, dir: camera.getWorldDirection(dir), you, bike, bikeMesh: bikeMesh(), sound,
      riding, speed: v, up: riding && !bike.grounded ? bike.y - world.height(bike.x, bike.z) : 0, water: riding && bike.surface === 'water', down: crashed(), top: far < 14 ? true : far > 60 ? false : null, sat: activities.sat(), push: bike.walking && riding && v > 0.4,
      miles: ((state.odo ?? 0) - (state.day?.odo ?? state.odo ?? 0)) / 1609.344, busy: busy() };
  }
  let look = null, dressed = null;
  return {
    frame(dt) {
      const w = sees(), kit = state.kit; w.date = dateName(state.year);
      if (kit?.top !== dressed || !look) { dressed = kit?.top; look = Object.fromEntries(Object.entries({ shirt: hex(cloth('top')), legs: hex(cloth('bottoms')) }).filter(e => e[1])); } w.look = look;
      movie?.frame(dt, w);
      w.film = !!movie && w.hour > 12 && w.hour < 21.5 && movie.tonight({ ...w, hour: 21 }); w.duck = movie?.near(w.you) ?? 0; radio?.frame(dt, w);
    },
    heard: () => radio?.heard() ?? 0,                      // how loud the nearest radio is, for the little tunes to keep out of its way (music.js)
    offered: (x, z) => radio?.offered(x, z) ?? null,
  };
}
