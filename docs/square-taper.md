# Square Taper: Harvard Square as an island

- **Square Taper (id `harvard`, 2026-12-25).** Finn: "go full speed on building the rough rideable version of the square, but it honestly doesn't have to be that rough. Like, it could just be awesome. Or you could take inspiration from the square and put nature outside of it, like in these other maps, but think about making it fun and detailed."
  Then: "feel free to take a few strategic liberties reducing complexity, make it the style of my games already, not the full stunning detail", and "use open campridge as source data, don't just copy it in. keep stylistic charm the same". And: "Seasons would also work beautifully."
  So the streets, footprints, trees, lamps and river are where they really are, at real size, and everything is drawn as the rest of the game is. Outside the city is made-up country: the Charles, Observatory Hill and Shady Hill with a chairlift each, Fresh Pond, a bay to the east.
  Anybody can visit it since 2026-12-26 (below); open it with `?test&map=harvard`. The name and all names on it are Claude's.
- **Where the shapes come from.** The City of Cambridge's GIS open data, gathered by Open Cambridge: `tools/harvard_city.py` cuts it to the Square, `tools/harvard_ground.py` parts the ground into six kinds that never overlap. The credit on screen says so and must stay. Not used: Open Cambridge's own roof meshes and any photograph.
- **The ground (city.js, squareMesh.js).** The city's own sheet lies over the land, which is let down under it (`CITY.sunk`). `CITY.lie` is what the city adds to the land's height: streets 12 cm down with the kerb let down at crossings and drives, the Pit (a bowl by the kiosk), and `STEPS` (the library's and the church's), which are ridden as ramps.
  Lawns count as road until the very end of loading, so that no dice put anything on them; `openLawns()` then makes them grass. main.js and check.mjs both call it, last.
- **Houses.** Footprints with painted windows: the material paints them, no geometry. `manner` says what each is. Kinds: 1 wooden, 2 brick, 3 shops with rooms over, 4 concrete, 5 tall windows, 6 a shopfront alone. One mesh for each 130 m square of houses, of ground, of street paint and of fences.
  `CITY.fronts` parts every long wall that looks on a street into shops 7 to 11 m wide. The game's own shops are real doors in real buildings (`own: 'city'` on a BUILDINGS box, `door` and `face` given), so the plain building drawing skips them.
- **Liberties.** Fences in the middle of the Yard are left out, the kiosk has a copper roof, the houses in the blocks of shops have a colour each, and the shops' names are jokes.
- **Night.** `pools` paints lamplight and shop light on one picture of the city, which the ground and the feet of the walls look up; nothing is lit by real lights. Since 2026-12-26 each lit shop and ground-floor window also lays its own shape on the ground (`src/windowlight.js`, islands.md); if a window's size or dice change in `houseMaterial`, change them where `panes` are gathered in `buildSquare` too. `shopLit` says which shops are lit.
- **For the student's story.** `places.study`: places `{ x, z, face }` and ways `{ route }`, from `tools/harvard_places.mjs`. After the map changes run `tools/harvard_ways.mjs`, then the generator again.
- Not yet judged by Finn: everything. Claude's guesses: house heights are the City's, but storeys, window sizes, kerb height, the Pit's depth and the steps' slope are not measured.

## Shops, students and what is round the Square (2026-12-25)

- **Leavitt & Peirce.** Finn: "Levitt and Pierce needs to be in the correct spot in the map, and you have to be able to buy tobacco there. call it gold shag." It is at 1316 Massachusetts Avenue by the City's own address
  points (114, 72 on the map), and check.mjs holds it there. `SQUARE` in mainstreet.js is its counter: Gold Shag goes in the same pouch as the corner store's, and the bag shows the name of whichever was bought last.
  Its dark green front and the lines over the counter are Claude's.
- **Students.** Finn: "Density is fine. keep going with that. more student characters than bikes". 34 on foot, 22 of them walking the pavements and paths, the rest in twos and threes or on the grass when it is dry and there is no snow; fewer late at night. They step out of a bike's way and can't be hit. They turn up round you wherever you are in the city, so the cost is the same everywhere. A scene that wants the place empty sets `students.off`. How many and how near are guesses. They are built by peopleMesh.js, so they follow whatever look the riders get.
- **The stadium** (`STAND` in city.js) is a bank under concrete seats: ride up it, and down the field. Kickoff and Game Day are its trails. **The observatory** stands on its hill, where the students' hall door is. **Chess tables** by the bank.
- **From the hills** the town is drawn once more in big plain blocks where the near one stops (`away` in squareMesh.js), and the far land lies low and treeless under it.
- **The singletrack** bends tight for 90 m, then runs straight for 90 (`twisty` in tools/build_harvard.mjs): there were three real corners on the whole island before.
- **Bridges and feet** (Finn, 2026-12-26, riding the race: "bridge is wrong"; "There's a floating building in the square"). `bridge()` in squareLandmarks.js had every face the wrong way round, so the deck could be seen through to the arches and the water. What floated: the City's three overhead walkways, drawn as boxes 5 m up with an end in the air (now left out, `LEFT_OUT` in city.js), and a wing of the library 0.6 m off the ground (halls by hand now stand on a stone plinth that goes 1.6 m down). Which one Finn saw is a guess. `check.mjs` measures the foot of every house all round, what is built by hand, and that both bridges have a deck facing up where they are ridden.
- What the checks let by here only: shops in real houses stand on brick, trees stand in it, the helipad is out past the houses, and no bridge is broken.

## Life in the Square (2026-12-26)

Finn: "harvard square is looking solid! keep going", then "lets go. just go absolutely crazy and make it awesome".

- **Who is about (squareLife.js).** A trio in the Pit (guitar, double bass, cajon) plays `BUSK` in radiomusic.js, "Red Line Rag" and "Last Train to Alewife", in dry weather by day and evening; two eights row the `rowing` way; seven wild turkeys run from the bike, now and then at it; two people throw a disc on
  the lawn north of the Yard; a tour stands at the statue; four people play chess at the tables while a fifth looks on; the white church strikes the hours from 8 AM to 10 PM (`townBell`). In winter six people skate at the river's bend and snowmen stand in the Yard and the Pit. Nothing of it is solid or saved, and `students.off` hides it with the students. Tunes, titles, hours and numbers are Claude's, and nobody has heard the tunes yet.
- **Along the kerbs.** `C.things` and `C.banners`, placed by tools/build_harvard.mjs with a dice of their own: racks of bikes, benches, paper boxes, hydrants, mailboxes, bins, a banner on every third lamp by a street. Sizes are in `THINGS` (city.js), which makes them solid; `furniture` in squareMesh.js draws them in the
  houses' mesh, so they cost no draw call. They keep 1.7 m from every place and way of the student's story and leave room to walk behind; check.mjs holds that.
- **Front doors** with steps, and porches on wooden houses (`doors` in squareMesh.js). **Courtyards** have their lawns: the ground tool counted a house's courtyard as house before.
- **Frame times on Finn's M3**, everything above and the window light in, 2048x1536: 9 to 10 ms by day in the Pit, on Mass Ave and in the Yard, 12 by the river, 9 to 10 at night, 9 to 10 in snow, skaters included. The Big Ring's town: 11 to 13. The student story, before any of this: its September ride 8 to 8.5, its October river 8.5 to 10.

## To visit from Explore (2026-12-26)

- **Square Taper is on the departures board** (Finn, 2026-12-25: "Maybe that you can visit all the islands that you find in the small stories in the big Explore story"). Open from the start in Explore; in the long story it opens when the Hoodoo Line's trestle is mended on The Big Ring (`trestle` in `OPENS`), as the train goes that way. By train, from the town's station or
  Hoodoo Halt, to the depot east of the city. No chapter or repairs, so it is never Wren's last island.
- **For a visitor:** six locals (The Square, The Yard, The River, Observatory Hill, Shady Hill, The Port), two legends (The Proctor, a heron; Footnote, a small cat), a tee and a thinking cap, Ibid the shop dog, two kites and two floats of Wren's. A lead can name a bare spot now, `at:x,z,r`, since the Pit and the library steps are in none of the world's lists.
- **Must not be broken:** Independent Study keeps its own saves; no train leaves in it, the locals are not in it, and none of them says anything of what happens in it. Its places did not move (hashed on all 16 maps).
- **On the horizon** it lies off the far south (`at` in isles.js). It had the same place as Homespoke before, by default, which put Homespoke in the middle of its map, under the ground. No two islands may share one.
- When it opens, the locals, the legends and every word are Claude's; Finn has not judged them.
