// The list of the story's scenes to watch again, a chapter at a time (save.js seen, watch): from the main menu, the story's own pause card and the settings.
import { choose } from '../cloud.js';
import { seen, watch } from './save.js';

// to: where you come out again after one (save.js watch). from: 'part.step' to open the list at. Resolves if nothing was picked.
export async function pickScene(to, from = '') {
  const all = seen(), chapters = [...new Set(all.map(q => q.chapter))];
  let was = all.find(q => `${q.part}.${q.step}` === from), chapter = was?.chapter ?? null;
  for (;;) {
    if (!chapter) {
      const pick = await choose('Watch a scene again', 'Nothing in it changes your story.', [...chapters.map(c => [c, `${all.filter(q => q.chapter === c).length} scenes`.replace(/^1 scenes/, '1 scene')]), ['Back']], '', { back: chapters.length, start: Math.max(0, chapters.indexOf(was?.chapter)) });
      if (pick === chapters.length) return;
      chapter = chapters[pick];
    }
    const list = all.filter(q => q.chapter === chapter), pick = await choose(chapter, '', [...list.map(q => [q.name]), ['Back']], '', { back: list.length, start: Math.max(0, list.indexOf(was)) });
    if (pick < list.length) return watch(list[pick], to);
    was = list[0]; chapter = null;
  }
}
