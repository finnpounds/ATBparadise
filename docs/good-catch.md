# Good Catch: the kendama story

- **What it is (2026-12-31).** Finn: "pull up to your friend's little sesh in a beautiful park"; day one is "cups, spike, kenflip big cup, chill cup flow, Around USA", then airplane and jumping stick,
  and it ends on a triple with everybody stoked. "Maybe this just like deserves its own project where I try to make the world like much more beautifully rendered." Asked how, Finn picked "Own world, same kendama".
  Only day one is built. It opens at `?catch` and from Tales on the start menu, a page and a world of its own.
- **The kendama is the game's.** `src/kendama.js` and the hand are used as they are, never changed from here. The friends are the kendama circle (`src/circle.js`), so they play on your beat and land what you land.
- **Hold to spin.** Finn: "just one jumping stick is just like tap once, and then to do a triple, you hold and then ... release to catch it". `holdSpin` in `day.js` adds the presses the rules already know: 0.1 s held for each turn more, up to three.
  Still held 0.05 s before it lands, it is missed. Only from a stall with the ball in your hand, and only on this page; in AltBike it is still press again.
- **The park is one small place**, which is what pays for the grass and the lens: about 820,000 triangles and 190 draw calls at 1280 by 720. `lens.js` lowers the resolution when frames average over 18.2 ms.
  Frame times are a row on the pause card. NOT timed on Finn's Mac.
- **The view (`VIEW` in main.js).** Finn, having played it: "the field of view is going to be a little bit back. Like you can't quite see the whole kendama that you're playing. But it's feeling better, feeling pretty good."
  So you are seen from a foot behind your eyes and looking further down: the ken and the hanging ball are both whole on the screen in every grip, wide or on a phone sideways, and speech sits to the left of them.
- **Its save** is `altbike.goodcatch` in the browser: which lesson, tries, frame times on or off. It is not in the cloud save or a save file. What you wear comes from your AltBike rider; nothing goes back.
- **Must not break.** A lesson is counted by what the kendama rules call the landing: `Jumping stick`, `Triple jumping stick`, `airplane`. Rename one in kendama.js and the day stops there; check.mjs lands the whole day to catch it.
  What was still to be said is dropped when a lesson is done, or the friends talk about the last one.
- **Guesses, not felt by Finn:** the hold's 0.1 and 0.05 s, the order after Around USA, every word said, the names, the camera, how fast the sun goes. Sound not heard. A real controller and a phone not tried.
- **Test:** `?catch&test` (a save of its own; `window.goodCatch`), `&hold` stops the clock so frames can be stepped, `&fps` shows frame times.
