# Clothes and photos

What the rider wears and looks like; photo mode, replay, cameras.

- How people are drawn (Finn, 2026-12-25: "The shoulders look weird and joints come disconnected and the outfits look weird. Like, I want one small upgrade in terms of how the players themselves are rendered. Don't go all the way
  to realism. Preserve the kind of low poly aesthetic"; and "give me test subjects to pick between. to specify the level of detail. and do reports on how much this would tax the frame rate"). `src/figure.js` has the shapes, for you, other riders, everybody
  on foot and the figure thrown off in a crash (`buildRagdoll`, which now wears your own clothes). Before, the arms were open tubes that began beside the chest and never touched it. First a ball as thick as the limb sat in each shoulder, elbow and knee; since 2026-12-26 there are no balls: the two halves of a limb share one ring of corners at the elbow or knee (`mitre`, `weld`), and an arm starts in a dome (`sleeve`, figure.js). The body has
  shoulders and a waist, and clothes are laid on it by place (`S.wrap`, `S.patch`, `S.strap`), not as boxes. check.mjs fails if a top, coat or pair of trousers leaves a joint open. The limbs' joints and lengths did not move, so every pose is as it was.
  Finn was shown three levels of detail and picked the plainest on 2026-12-26: "Shape only", closed joints and a real body, a blank face with two eyes and blocky hands. Turned down: 2, with nose, ears, brows, shirt buttons, pockets and rounded
  hands, and 3, with whites of the eyes, a smile and folds in the cloth. So don't add those to people without asking. The code of all three is in git at be259e9.
  The hips (Finn, 2026-12-26: "the hip region of the new characters looks a little weird") were a bowl for a seat with two stiff tubes stuck in it. Now each leg of the shorts or trousers is one skin from the waist to the hem with half the seat on it (`trouser`, figure.js),
  the two halves meeting down the middle, and each corner turns with the thigh by its own share (`hipLevels`, 8 steps from none to all). Your own are worked out corner by corner (`bendHip`, riderMesh.js); other riders (onemesh.js) and people on foot (peopleMesh.js) have a bone a step, so nothing more is drawn.
  Whatever moves a thigh must set the body's matrix first, then call `bone(L.thigh, hip, knee)`. In first person on the bike only the legs' part is drawn (`bend.legs`). check.mjs bends the legs and fails if the halves part.
  Clothes, looked over piece by piece (Finn, 2026-12-26: "also full look-over on the clothes in the game. they're pretty good but could be a touch betteyy"), polish and not a redesign: tees have a real neck hole with skin in it; collars, hoods, scarves, belts and hems go round the body as loops (`S.loop`);
  prints are at the cloth's real size and carry on over the sleeves; graphic tees show their picture; overalls have a bib that lies on the shirt; a kilt or a robe's skirts (`skirt`, figure.js) go with the thighs and lie on your lap, the two halves lapped in front so pedalling can part them; a layer tied round the waist hangs over the seat.
  Shoes are one foot shape with side stripes, straps and soles on it (`last`, `swath`), boots have an ankle that goes with the shin, caps have a curved peak (`peak`), hats a brim (`rim`), glasses have arms. Still no folds or faces. Something laid across the hips and the chest takes `userData.chest` if it hangs from the shoulders, or it tears on people on foot.
  A piece of clothing laid over another must stand further off the skin than what is under it all the way down: a tee hangs 19 mm off at its hem. What each costs is in speed.md. The proportions are Claude's guesses. Seen in stills only, not felt by Finn.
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
- Matt and PDOX (Finn, 2026-12-24: add Matt "as like a character in the game, as the maker of all the PDOX stuff. And he's like super cool and edgy and different, or like at least other people call him that,
  and he's just, you know, making cool bespoke clothes in the game"; PDOX, short for Paradox, is the kendama brand the two of them started; "just like call him Matt, you know": no surname in his lines or anyone's; the older award keeps its name).
  `src/bespoke.js` has all of it: his name, looks and place, the cuts, cloths, prices, orders and words. His shop is on College Avenue in Hollis (a house's front changed in towns.js, nothing moved), he stands outside by a sewing table and a rail (`bespokeMesh.js`), and his counter
  is one of mainstreet.js's with `who`, `hello` and items that open a second list (`more`). Sold there: PDOX's four real shirts (colours read off a shop's photos, the three faces in caps drawn over again in `artMaterial`, riderMesh.js), a PDOX kendama whose tama is that colour in
  your hands (`tamaColour`; colours made up), two one-offs a restock, and bespoke: a cut (6) and a cloth (6), half down, 1.5 miles of riding, the other half (`state.bespoke`, rider save), one order at a time. All `late` with `stock: 'maker'`: nobody else sells, wears or drops them.
  Riders on The Big Ring now and then say how different he is (`GOSSIP`) and notice his things on you (`ADMIRED`); he only talks about shirts. Cuts, cloths, prices, the wait, his looks and all the words are Claude's. People standing about share seven cloth prints between them (peopleMesh.js):
  a print past that comes out plain. Seen headless; not felt by Finn.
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
