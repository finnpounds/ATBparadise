# Clothes and photos

What the rider wears and looks like; photo mode, replay, cameras.

- Clothes and the rider (Finn, 2026-12-19: "primarily ... t-shirts and jean shorts ... cut off jorts and some Patagonia baggies";
  "change the rider too. Hair, beard, skin tone ... height correlating with frame size could be very cool"): a Kit tab on the parts screen
  dresses the rider (`state.kit`, `state.closet`, `state.look`, all in the shared rider save). Clothes are looks only. The rider keeps a
  pair of flat shoes and a pair of clipless ones and wears the clipless pair on SPD, ATAC or H.O. pedals (`wearing`). Height scales
  the drawn rider (`riderScale`, `layout(parts, k)`); the ride numbers always use 178 cm. The Fit tab says what seatpost your legs
  want and whether the frame is big or small for you, with a button to set the post. Clothes come from the co-op's thrift rack (used,
  before 2000), the bike shop's rack (the dearer pieces), and 8 per map in the woods (appended stashes, seed 5900, after the BB guns).
  The Klättermusen Sköll jacket (Finn, 2026-12-21; `stock: 'shop'`)
  is always on the bike shop's clothes rack until you own it, and in no other picker, so nothing in the woods or on other riders moved. Mud and water dirty them (`state.dirt`), rain rinses them down to 30% and darkens them while it falls; a wash at any workshop is 1 cap.
- The dresser, a layer on the bike, and lots more clothes (Finn, 2026-12-22: "maybe you can have like a jacket on your bike or something, or like a hoodie ... I don't think you should be able to get cold. I
  think it's just awesome that you could ride in shorts in the snow"; "your dresser at your house and like figure out outfits, and like as you accumulate stuff, ship them back"; "lots more clothes. Fun options"). About 140 new pieces, all `late`,
  so nothing in the woods or on other riders moved. A new place, `over`: a hoodie, jacket, cape or robe over your top, worn, tied round your waist or packed on the bike (`LAYER`, `kit.layer`): in the basket or on a rack if there is one, else rolled on the bars.
  Looks only: nobody gets cold, and the packed layer weighs nothing. The Rider tab opens on Outfits (`outfitRows` in workshop.js; `state.outfits`, rider save): keep what you have on, name it, put one on, Surprise me; home's shed card has Your dresser, and
  the room inside has the dresser and a rail of what you own. Clothes can still be changed anywhere. Clothes found (stashes, and now one drop in nine, `dropped` in drops.js) ride along in `state.load` like parts until left at a workshop or home or mailed; put on, they are off the load.
  Racks hang eight pieces, plus this island's own until you have them: a piece with `isle` is sold and dropped only there, its tee (`isle-<map id>`) at the bike shop, the rest at the co-op. A new map needs a tee and a piece or two (check.mjs says so). People passing, people you talk to and
  shopkeepers now and then say something about what you have on (`REMARKS`; an island's tee anywhere else, shorts in the snow, mud). Which pieces, prices and words are Claude's. Seen headless; not felt by Finn.
- Photo mode, replay and a camera (Finn, 2026-12-19: "photo mode and replay is great. You should be able to have a camera also and like set
  your bike up and take pictures ... of animals", and "put up the pictures that you take with the camera in the garage"). P on foot, or Photo mode in the bag (Finn, 2026-12-19: photos only from walking; not while riding),
  stops the world for a free camera on a 25 m lead from the bike: fly, look, zoom, a film look (Portra, disposable with an orange
  date, Tri-X, Velvia, faded; a CSS filter on screen and in the saved picture), the sun moved an hour at a time (put back after). Y or △ in
  photo mode replays the last 30 s of riding (`createReplay` in lens.js keeps the bike's plain numbers each frame; fast travel and the lift cut
  it): a filmer by the trail who zooms to keep the rider a size, a chase camera or one circling, paused, stepped, ¼ to 2×, and any frame to
  photo mode. The camera is gear (`CAMERAS` in gear.js: Kodak FunSaver to start, then an Olympus Stylus Epic, Pentax K1000, Nikon FM2 with a
  70-210 zoom, sold where discs are): the Camera tile in the bag on foot gets it out where you stand (and you are left standing where you put it away); you walk about in first person (150 m from the bike),
  can lay the bike down drive side up, and the world goes on (animals react to the bike, not you; squirrels scurry across now and then). A 3:2
  viewfinder names what is in frame; a deer, rabbit, goose, squirrel or each cat by name big enough in the frame (`GOOD_FILL`) and not behind
  a trunk or the ground (`lineClear`) goes in the field guide once (`state.guide`) and pays caps. Every picture goes in the album (IndexedDB
  `altbike.photos`, not the save): look closer, save to the computer, delete, or hang it in the garage: an entry in `state.wall` (with
  `photo` and a small `thumb`) and the newest eight framed on the garage's front wall by the door.
