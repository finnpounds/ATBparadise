import './unspeckle.js';
import * as THREE from 'three';
import * as world from './world.js';
import { bikeDetail, CROWD } from './coarse.js';
import { inSight, inSquares } from './shadows.js';
import { createReach, VIEWS, UNIT, BASE } from './reach.js';
import { createGaps, groundMaterial, layersFor } from './groundlook.js';
import { rockShape, reflections, plainer, coarseIndex, MIRROR } from './looks.js';
import { foundAt, papers } from './provenance.js';
import { barsFree, createBike, RESERVE, SQUARE } from './physics.js';
import { createRiding, FP } from './riding.js';
import { createGearDial, hint, HARDER, EASIER } from './geardial.js';
import { createRideHands, createRumble } from './ridehands.js';
import { buildBike, seenByYou, poseBike, disposeBike, buildRagdoll, poseRagdoll, holdOnBike, packLoad, fuse, bikeInSteps, fuseInSteps } from './bikeMesh.js';
import { lamp, still, stillSteps, bakeFlat } from './partMesh.js';
import { newFrame, some, wholly } from './bits.js';
import { coveredBridge } from './coveredMesh.js';
import { buildTown } from './townMesh.js';
import { buildHarbour } from './harbourMesh.js';
import { packed, stow, drinkIn, lashed, weight, laden, carryHome, dropOff, settle, onTop } from './packing.js';
import { tick as postIn } from './mailorder.js';
import { tint } from './riderMesh.js';
import { soil, CLOTH, clothName, KIT, someone, SKIN, HAIR_COLOR, riderScale, polarOf, remarkOn } from './apparel.js';
// A rider's clothes and looks as the colours the simpler figures are drawn in (paintball, boats, gliders).
const personLook = ({ kit, look }) => [CLOTH[kit.top]?.pattern ? 0x777777 : CLOTH[kit.top]?.color ?? 0xd9603b, CLOTH[kit.bottoms]?.color ?? 0x2d3a4f,
  SKIN[look.skin], HAIR_COLOR[look.hairColor], kit.head !== 'none' ? CLOTH[kit.head]?.color ?? null : null];
import { shownBody } from './showing.js';
import { FALLS, bounceOff, runOut, createStomp } from './tumble.js';
import { LINE, holdFor, catchOn, swingOn } from './slingline.js';
import { createSlinglineMesh } from './slinglineMesh.js';
import { startCrash, stepCrash, joint, bikeFrame, getUp, CRASH, thrown } from './ragdoll.js';
import { createSideMarks } from './sidemarks.js';
import { createReachMesh } from './buttonring.js';
import { outAt } from './buttonreach.js';
import { createMinimap, LIFT_COLOR } from './minimap.js';
import { createWay, lines as wayLines } from './wayto.js';
import { freshQuiet, stepQuiet } from './quiet.js';
import { createBigMap } from './bigmap.js';
import { createShopGuide } from './shopguide.js';
import { shopsHere, lineOf as shopLine, goodFor, visited } from './hurry/guide.js';
import { createSettings } from './settings.js';
import { PARTS, SLOTS, PRESETS, WIDE, title, frontOf, bagRoom } from './catalogue.js';
import { buildItem, buildStand, CLAMP } from './itemMesh.js';
import { keyOf, plain } from './likes.js';
import { profile, having, sip, level, bond, mate, handRound, ask as askFor, word, FRIEND, levelName } from './sesh.js';
import { person, keeper as buildKeeper, live, act, letGo as putAway, doing, smokeAt } from './peopleMesh.js';
import { PEOPLE, TALK, BAG, BAG_PAY, offer } from './people.js';
import { REGULARS } from './golfmate.js';
import { createStudents } from './students.js';
import { createSquareLife } from './squareLife.js';
import * as tours from './tours.js';
import { locals, nearLocal, met as metLocal, stamped, want, next as nextLocal, actsHere, LOCAL_ACTS, talk as talkLocal, tick as localTick, pages as passportPages, total as passportTotal, passStamp } from './locals.js';
import { START_ISLE } from './localbook.js';
import { curioMesh, boardMesh } from './localMesh.js';
import { createMeetups } from './meetups.js';
import { week, named as W_named } from './weekend.js';
import { rideFirst, footFirst } from './views.js';
import { tick as storyTick, current as storyNow, learning, skipLessons, record, alleycatFrame, ALLEYCAT_PAY, CHECK, CHALLENGES, sideQuests, sideBench, ask as askSide, hasBench, bench, startJob, watchBench, answered } from './story.js';
import { answers } from './lessons.js';
import { picture, want as wantPictures, drawSome, cutOut } from './thumbs.js';
import { strengthOf } from './strength.js';
import { createFeelCard } from './feelcard.js';
import { createHold, createWayOut } from './wayout.js';
import { KEN_CARD } from './kenfeel.js';
import { tune as tuneKen } from './kendama.js';
import { worth, sell as sellBike, hang, whole, framePile } from './garage.js';
import { tuneFor } from './tune.js';
import { createWorkshop } from './workshop.js';
import { createSound } from './sound.js';
import { soundGate } from './soundgate.js';
import { awake } from './soundwake.js';
import { owns, state, save, freeze, conditions, take, dayTurnedOn } from './game.js';
import { start as cloudStart } from './cloud.js';
import { toMenu } from './menu.js';
import { landed as trickLanded, tick as lineTick, which as trickOf, TRICKS } from './tricklist.js';
import { createTrickBook } from './trickbook.js';
import { stockUp, roomOf } from './unlimited.js';
import { createBoardBench } from './boardbench.js';
import { rolled, LUBED_POWER, KIT_WORTH, knock, wearOff, COFFEE_LASTS, tradeIn } from './economy.js';
import * as drops from './drops.js';
import { take as tuckedIn } from './tucked.js';
import { FED_POWER, SMOKES, SUGAR, coffeeLift } from './snacks.js';
import { clearSights } from './sightlines.js';
import { MAP_ID, MAPS, OPEN, SAVE_TAG, TEST, CAME_FROM, mapKey, chooseMap, SECOND, STORY_ID, BARE, mayTravel, AGAIN, goVisit, JUST_KEN, HURRY } from './maps.js';
import * as suitcase from './suitcase.js';
import { choose } from './cloud.js';
import { seen as storySeen, load as storySave } from './second/save.js';
import { pickScene } from './second/pick.js';
import { remember as rememberSettings } from './second/prefs.js';
import { keyFor, settleShops } from './saves.js';
import { STATION, TRACK, PLATFORM, BOARD } from './venues.js';
import { found as keysFound, supper } from './keys.js';
import { FIVE, flight, apart, LAY } from './chart.js';
import { RING as NIGHT_CALLS, LEAVES as NIGHT_LEAVES, boardsAt, begin as nightFrom, ahead as nightStops, oclock } from './night/line.js';
import { departures, ticket, readTicket, grantPass, mayLeave, clockOn, PASS_NEEDED, isOpen, openIsles, shutLines, openedWords, bestFirst } from './isles.js';
import * as venues from './venues.js';
import { createActivities } from './activities.js';
import { RESTED_POWER, CAMPSITES } from './camp.js';
import { createGhost, recordRun, keepGhost } from './ghost.js';
import { createWatch, startSprint, stepSprint, gatesHere, sprintPosts, remember, records, wayOf, wayWord, faultWords } from './runs.js';
import { createCritters } from './critters.js';
import { createChickens } from './chickens.js';
import { createSongbirds } from './songbirds.js';
import { kindsAt, monthOf, treesNear } from './birds.js';
import { mix, cricketRate } from './ambience.js';
import { createAnimals } from './animals.js';
import { PET } from './petting.js';
import { createPondlife } from './pondlife.js';
import { createMeadow } from './meadow.js';
import { createNearTrees, NEAR } from './trees.js';
import { PARASOL, FISTS } from './treeshapes.js';
import { TREES as KINDS_OF_TREE, LOW, BUSH, treeOf, plantOf, isCherry, layUndergrowth } from './flora.js';
import { sinkWaters, SURFACE } from './sinkwater.js';
import { createMovingWater, roarAt } from './waterMesh.js';
import { isSea } from './shore.js';
import { createDog, DOG } from './dog.js';
import { createTrailFx, createStrips } from './trailfx.js';
import { layCrossings } from './crossings.js';
import * as repairs from './repairs.js';
import * as rides from './rides.js';
import { createRides } from './ridesMesh.js';
import { hasWing, reach as reachCup } from './farcups.js';
import { createFarCups } from './farcupsMesh.js';
import { can as canDo, dress, dressDrop, story as inStory, tierOf, TIERS } from './loot.js';
import { BRIDGE, FIRST_DAY } from './firstday.js';
import { createRepairMesh, createGhostTrain } from './repairMesh.js';
import { createCutscene } from './cutscene.js';
import { createMoments } from './moments.js';
import * as hobbies from './crews.js';
import { gearOut, firstBoards, mineOnly, BOARD_NOTE } from './gearout.js';
import { createHotSwap, landing, boardStops, KEY as SWAP_KEY } from './hotswap.js';
import { slotAt } from './quickhands.js';
import { createPickWheel } from './pickwheel.js';
import { buildBoard } from './boardlook.js';
import { setupOf } from './boardparts.js';
import { buildPair } from './skiMesh.js';
import { hasSkis, firstSkis, lent } from './skishop.js';
import { bringCups } from './cups.js';
import { createCrossingMesh } from './crossingMesh.js';
import { createBells } from './bells.js';
import { RUN as DOMINOES } from './dominoStreet.js';
import { DRAWS, layDraws, stepDraws, stageDraw, ask as askDraws } from './drawbridges.js';
import { createDrawbridgeMesh } from './drawbridgeMesh.js';
import { BOOK } from './buildbook.js';
import { DISCS, SLINGS, freshGear, slingNote } from './gear.js';
import { RODS, LURES, freshFishing, anglers, advice, pieceAt } from './fishing.js';
import { resolve } from './catalogue.js';
import { createSky, LIGHT } from './sky.js';
import { createGlowcap } from './glowcapView.js';
import { byCell, createGather } from './gather.js';
import { createCrags } from './crags.js';
import { createFarLand, bigWater, FAR as HORIZON, CULL } from './farland.js';
import { createSeasonPools } from './seasonPools.js';
import { seasonAt, dateName, news, HOLD, dayMinutes, monthMinutes } from './seasons.js';
import { during } from './routines.js';
import { createGoingAbout } from './goingabout.js';
import { createRounds } from './rounds.js';
import * as freight from './freight.js';
import { createFreightMesh } from './freightMesh.js';
import { createFreightCard } from './freightCard.js';
import { createCouriers } from './couriers.js';
import { createComeAlong, ringed } from './comealong.js';
import * as poses from './routineMesh.js';
import { createStoryHour, HOBBIES } from './storyhour.js';
import { hoursIn, minutesTo, turnYear, wakeYear, monthSays } from './clock.js';
import { ZONE, seasonHere, seasonsAt, frozenNow, endsSay } from './zones.js';
import { CLIMATE, auroraAt, moonAt, sunAt, sunTimes, sunHour, lightAt as skyLight, hhmm } from './climate.js';
import { ways as keptWays, keptAt, snowAt, stepFresh, createCrews, careWord, setLying, MACHINES, WORDS as CARE } from './plows.js';
import { buildMachine } from './crewMesh.js';
import { createPhoto, album } from './photo.js';
import { bikeName, missing } from './garage.js';
import { bikes as bikesFor } from './completes.js';
import { heal, hidden, say as placeName, builds, countStands } from './stand.js';
import { runFor, plan } from './partsrun.js';
import { housingSet, hello } from './shopkeep.js';
import { on as breakdownsOn, rideOn, landed, troubled, tubeless, fixes, fix, lacking, troubleName, TROUBLE, helps, help, NEEDS, kitOf } from './breakdowns.js';
import { createPicnics } from './picnics.js';
import { parts, heard as wordsIn, pieces, readFor, fitTo, sayAt } from './subtitles.js';
import { yours, canPlay } from './yours.js';
import { createRiders, replan, relink, VENUES, groupRoute, ROSTER } from './riders.js';
import { bikeBox } from './elbows.js';
import { fromHash, decode, nameOf } from './share.js';
import { createTouch } from './touch.js';
import { createParty } from './party.js';
import * as bestRide from './bestride.js';
import { clear } from './workorder.js';
import { PICTURE, YOURS, SEAT, here as wrenHere } from './wren.js';
import { gathering, nextRide, tick as groupTick, finish as groupFinish, RIDERS as GROUP_N } from './groupride.js';
import { applyTrailWork, trailState, jobHere, hasTool, finishJob, JOBS, tally as trailTally } from './trailwork.js';
import { createDares, asks } from './dares.js';
import { tick as awardsTick, tally, did, summary as daySummary, today, STEPS as AWARD_STEPS } from './awards.js';
import { mark as markPage, rode, photographed, gathered, mended as markMended, came as markCame, pageNow, closePage, worth as pageWorth } from './daybook.js';
import { createDayPage } from './daypage.js';
import { createJobBook } from './jobbook.js';
import { entry as jobEntry, finished, carryOn, overWith, openTabs } from './jobs.js';
import { GROUP as MOVES_GROUP, moves, toLearn, moveOf, known, jumpFor, logHint } from './moves.js';
import { layLimbs } from './ownTrail.js';
import { createTrailWorkMesh } from './trailworkMesh.js';
import { plantsFor, inMonths, thin } from './plants.js';
import { flowersFor } from './flowers.js';
import { createLivestock } from './livestock.js';
import { STEED, TREE as HORSE_TREE, ableOf, steedLit, steedOn } from './horsetree.js';
import { createEarshot } from './earshot.js';
import { findHerds, herdsKeepOff } from './herds.js';
import { layClubs } from './clubs.js';
import { layBrass } from './brass.js';
import { layMotels, motelAt, MOTELS, SHOWER_PRICE } from './motels.js';
import { createMotelLooks } from './motelMesh.js';
import { createWindowLight } from './windowlight.js';
import { seasonOf as hyggeSeason } from './hygge.js';
import { biomeAt, biomeOf, groundAt, strataAt, HOME } from './biomes.js';
import { sandstone } from './slickrock.js';
import { freshWind, stepWind, windAt, exposure, fromWord, blowing } from './wind.js';
import { stepWeather, rainHeavy, rainVeil, rainName, SKIES } from './weather.js';
import { when as whenItIs } from './outlook.js';
import { SUNSETS, sunsetFor, phaseAt, litOf, lowSun } from './evening.js';
import * as bigSky from './bigsky.js';
import { bringUp, pairSays, pairSpot, slept } from './skytalk.js';
import { stage, loaded } from './loading.js';
import { createHowto, MENUS } from './howto.js';
import { createCoach, coachSeeds, firstRide, marked } from './coach.js';
import { DARK, lampOn, lampInBag, switchLamp } from './lamplight.js';
import { seen as padKindSeen, padKind, promptly, capped } from './pad.js';
import { createTriggers } from './triggers.js';
import { createBoating } from './boating.js';
import { createFlying } from './flying.js';
import { settle as settlePilot, openPilot } from './helicall.js';
import { createSkyPlay } from './skyplay.js';
import { createNewFolk } from './newfolkPlay.js';
import { createPlanes } from './planes.js';
import { heliMesh } from './heliMesh.js';
import { callable as heliCallable, flownElsewhere, byHull } from './helicall.js';
import { createSwimHoles } from './swimMesh.js';
import { SMALL } from './smallPlaces.js';
import { thermalSun } from './flight.js';
import { drawLift, createLiftRide, LIFT_SPEED } from './lifts.js';
import { carsAt, step as stepped } from './liftlooks.js';
import * as busLine from './bus.js';
import { CARRIERS, carrierAt } from './carriers.js';
import { layWetlands } from './wetlands.js';
import { laySky, nearSky, float, SKY as SKYTOWN, turnBack } from './skytown.js';
import { FIELD, STRIP, layStrips, stripWays } from './airfield.js';
import * as dogTrials from './sheepdog.js';
import { fitLifts, inTheWay } from './liftlines.js';
import { createSkiing } from './skiing.js';
import { createSkating } from './skating.js';
import { createHorseback } from './horseback.js';
import { createMounted } from './mounted.js';
import { createMountGames } from './mountgames.js';
import { courses } from './mountruns.js';
import { pistes } from './pistes.js';
import { createHorseJobs, FINDER, PAY as HORSE_PAY } from './horsejobs.js';
import { createLetterbox } from './horsepost.js';
import { layHorsePlaces, COURSES as HORSE_PLACES } from './horsecourse.js';
import { layBoxes } from './boxspots.js';
import { layHobbyTowns, hobbyWays, HOBBY } from './hobbyTowns.js';
import { layOldLine, OLD } from './oldline.js';
import { layLeft, LEFT } from './leftThings.js';
import { drawLeft } from './leftMesh.js';
import { layHalfStep, halfStepWays, HALF } from './halfstep.js';
import { layCenters, centerWays, CENTERS } from './centers.js';
import { layDiscs } from './discholes.js';
import { layDama } from './damaspots.js';
import { layShots } from './shotspots.js';
import { layBeach } from './beachspots.js';
import { layCamps } from './campspots.js';
import { MODERN, layModern, modernWays } from './modern.js';
import { layTrade, TRADE } from './trade.js';
import { MOWN as HURRY_MOWN } from './hurry/shops.js';
import { FORKS, sawn } from './hurry/forks.js';
import { snowOn, monthOn } from './hurry/snow.js';
import { layBoards } from './bounties.js';
import { layArt, ART } from './art.js';
import { createKenMode } from './kenmode.js';
import { layTopRoads, topWays, TOP } from './toproads.js';
import * as boxes from './boxes.js';
import { createBoxMesh } from './boxMesh.js';
import { layHikes, treads, HIKES } from './hikes.js';
import { createHikes, saysHow } from './hikeMesh.js';
import { createHiking } from './hiking.js';
import { layLights, lightTreads, WORKS, roomAt, doorstep } from './lightworks.js';
import { createLightworks } from './lightworksMesh.js';
import { layGardens, gardenWays, GARDENS } from './gardens.js';
import { layWays, wayTreads, createWays, SHORT, IN_STORY } from './ways.js';
import { createWayBoards } from './wayMesh.js';
import { layOut } from './outPlaces.js';
import { cutRuns, onRun } from './pistes.js';
import { layMeadow } from './year/meadow.js';
import { layMarinas, MARINAS } from './marinas.js';
import { over as underWing } from './planeland.js';
import * as fleetRules from './year/fleet.js';
import { layLastChair } from './lastchair.js';
import { SLACK } from './slackline.js';
import { createMotoring } from './motoring.js';
import { layMetro, METRO, stationAt, legs as metroLegs } from './metro.js';
import { createMetro } from './metroMesh.js';
import { layMachines, liftWorks, ask as askMachines } from './machines.js';
import { laySwoops, PILES } from './swoops.js';
import { layMainStreet } from './mainstreet.js';
import { MATT, GOSSIP } from './bespoke.js';
import { tapeFrom, TAPES } from './tapes.js';
import { squash } from './makings.js';
import { music } from './music.js';
import { buildBench } from './bespokeMesh.js';
import { layTowns, STREET, TOWNS } from './towns.js';
import { buildStreet } from './cityMesh.js';
import { layTree, TREE } from './treespot.js';
import * as skills from './skills.js';
import { news as thingNews, litCount, pushLegs, uses, onHold, holding, isOpen as treeOpen, isOn as switchedOn, openTrees, lit as skillLit, story as TREES_HERE } from './thingtrees.js';
import { createLine, stepLine, lineShove } from './flowline.js';
import { createBikeMagic, legsOf } from './bikemagic.js';
import { createBikeMagicMesh } from './bikemagicMesh.js';
import { createSchool } from './school.js';
import { createTreeView } from './treeview.js';
import { layCozy } from './cozyPlots.js';
import { clearThings, plateAt } from './clearance.js';
import { layForage, EDIBLE, PATCHES } from './forage.js';
import { layBogs } from './bogland.js';
import { createBogs } from './bogs.js';
import { createForaging, patchIcon } from './foraging.js';
import { layRing, plant, grown } from './secrets.js';
import { createFairyRing } from './fairyring.js';
import { createAppleTree } from './appletree.js';
import { stranger, shown } from './stranger.js';
import { layFloors, ferryDock, farDock } from './floors.js';
import { tidyLand } from './boardwalks.js';
import { createMachineMesh } from './machineMesh.js';
import { layRail, RAIL, HOUSE } from './railway.js';
import { golfKeep, paintKeep, bigKeep } from './golfkeep.js';
import { trailKeep } from './trailkeep.js';
import { trailStill } from './trailstill.js';
import { layField, layBig, FIELDS, PAINT, toWorld } from './paintball.js';
import { openViews } from './viewpoints.js';
import { LEGENDS, LEGEND, HANG_PAY, SET_PAY, layLegends, stage as legendStage, see as seeLegend, snap as snapLegend, toHang, hungOnes, hang as hangLegends } from './legends.js';
import { createLegends, legendWall } from './legendMesh.js';
import { lineClear, GOOD_FILL } from './lens.js';
import { layFills, stopAt, stopOffer, useStop, treat } from './fills.js';
import { createTrains } from './trains.js';
import { createFog } from './fog.js';
import { PAY as HELI_PAY, settle as settleHeli } from './helifix.js';
import { HUBS, WOODS, PARTY, MEET, partyOn, beat, createHangouts, beside } from './hangouts.js';
import { createHubLooks } from './hubMesh.js';
import { book as questBook, onNow, ready, start as startQuest, end as endQuest, KINDS as QUEST_KINDS, barkeep, someoneFor, rumour, wantedPart, partName, spare as questSpare,
  PHOTO, photoWant, photoMatches, LOST, lostSpot, bonkTop, BONK_PAY, sunsetTop, RUNS, climb as climbOf, kaiWkg, CLIMB_PAY, LEND_KM, lend, lentBack } from './quests.js';
import { takeOne, pick as pickSnack, addBeer, HOUSE_BEER, SNACKS, hadCoffee } from './snacks.js';
import { lose as loseSpare } from './spares.js';
import { layRailbike } from './railbike.js';
import { buildPlateaus } from './plateauMesh.js';
import { layPlateaus } from './plateaus.js';
import { layLandings } from './landings.js';
import { layStations } from './stations.js';
import { layGrinds, layLogGrinds, railFor } from './grindspots.js';
import { buildGrinds, createSparks } from './grindMesh.js';
import * as US from './units.js';
import { tallView, tallPhone } from './upright.js';
import { gradeName, renamed } from './brands.js';
import { wholeSet, works } from './goeson.js';
layUndergrowth();         // more grows beside the plants, bushes and trees there are (flora.js): first, so that all that is laid after clears it as it clears the rest
world.clearLiftLines();   // every module has placed its things round the trees: now the late lifts' lines are cleared (world.js)
world.layLateTrails();    // trails routed after the map was made (the way down from the Kasumi Chair), before the benching so they get it too
await stage(0.37, 'Raking the trails');
world.openTrails(trailKeep(), trailStill());   // every tread wider and the sharp corners opened out, held off everything there is (world.js, trailkeep.js)
world.benchTrails(venues.rangeGround());   // the trails are benched into the hillsides, now that everything stands where it stood on the land as it was
layPlateaus(world);       // High Flange's plateaus, lakes and pools come up, before the lift that stands on one (plateaus.js)
await stage(0.42, 'Hanging the chairlifts');
world.layLifts(CAMPSITES.map(c => [c.x, c.z, 9]));   // the lifts' stations get their level pads (which leave the campsites' ground alone) and solid huts, posts and towers
await world.layFlow();     // and the flow zones by the lifts are laid where nothing is, clear of the stations and towers
world.layFootbridges();   // last, a footbridge wherever a trail stopped at a stream, and a link for a trail that joined nothing
world.levelStands([...venues.COURSES.flatMap(c => c.holes.flatMap(h => [[...h.tee, 2.2], [...h.basket, 1.6]])), ...world.SIGHTS.filter(s => !s.on && !s.afloat).map(s => [s.x, s.z, 2])]);   // and a level stand under each disc golf tee and basket, and each sight, left on a slope
await stage(0.48, 'Laying the rails');
layRail(STATION, true);   // and the Loop Line's railway, out from Hollis Central to each halt on viaducts and through tunnels (railway.js): solid piers, the trees under it gone
const HERDS = findHerds(world, biomeAt, herdsKeepOff(venues, CAMPSITES));   // where the horses and cows graze, found before the motels and the clubs so they stay where they were
layMotels(HERDS);         // an inn by every town and motels out along the roads (motels.js), clear of everything there is
layClubs(HERDS);          // then the disc shop and the shooting club, clear of all of it (clubs.js)
venues.layGolf(golfKeep());   // and after them Four Winds' extra mini golf courses, on level ground clear of everything (venues.js)
await stage(0.53, 'Opening up the views');
openViews(golfKeep());    // and each summit's best view is opened: the trees in its way thinned and a bench set facing it (viewpoints.js)
layField(paintKeep(HERDS));   // and the paintball field, at its stored spot, clear of everything above (paintball.js)
const LAIRS = layLegends(world, biomeAt, [...golfKeep(), ...HERDS.map(h => [h.x, h.z, 40]), ...(PAINT ? [[PAINT.x, PAINT.z, 40]] : [])]);   // and where the island's legendary animals live, on ground nothing else has (legends.js)
layFills();              // what fills Four Winds' empty stretches: humps, skinnies, two sprints, sights and stops (fills.js)
layBig(bigKeep(HERDS, LAIRS));   // last, the two bigger paintball courses, clear of every bit of it (paintball.js)
dogTrials.layTrials();   // the hurdles on Loch Ring's trials field (sheepdog.js): they stop a bike, and nothing is told of them
// Explore is open (repairs.js openUp) unless the long story is on, in Settings; ?test&long, or a test of a chapter, has it on.
const LONG = !SECOND && (!!state.settings.longStory || !!TEST && /[?&](long|chapter)\b/.test(location.search));
if (!SECOND) { if (LONG) repairs.closeUp(state); else { repairs.openUp(state); openTabs(); } }
{ const n = TEST && +new URLSearchParams(location.search).get('chapter'); if (n >= 2) { if (n === 3 && !state.chapter) sessionStorage.setItem('altbike.train', ticket('wheelhouse', MAP_ID)); state.chapter ??= n; skipLessons(state); state.pass = true; } }   // ?test&map=wheelhouse&chapter=2: straight to the second chapter; ?test&map=fourwinds&chapter=3 to the third
if (BARE) { delete state.work; if (state.tracked) delete state.tracked; } else if (SECOND || LONG) repairs.begin(state);    // (not in Story mode, whose Hal has a list of his own: Finn, 2026-12-26: "trying to talk to hal ... but it only lets me enter the shop")
// a brand new game on Starling Island is on the story's first chapter, its things broken (repairs.js)
layCrossings(repairs.fixed(state, 'bridge') ? null : BRIDGE);          // then the bridges over the gaps, whole and broken: a rope bridge, a log, a trestle (crossings.js)
layDraws();              // and the bridges that raise and lower are put to work: their boats, their barriers, a bench each side (drawbridges.js)
fitLifts();              // and on the finished ground, each lift's towers are fitted to it so no cable, chair or hung bike goes through a hill (liftlines.js)
world.sprintsOffLifts();  // and a sprint that started in a lift's station starts just down its trail instead
layRailbike(world);      // the old quarry railway's way through the woods is cleared (railbike.js)
layMetro();              // Wrenchberg's underground: its stations' ways down, and its lines (metro.js)
layMachines();           // and what can be stopped and mended there, with the places to work at (machines.js)
await stage(0.58, 'Filling in the towns');
layTowns({ clock: !repairs.on(state) });   // The Big Ring's towns filled in: brick blocks, sidewalks, a square (towns.js)
layMainStreet();         // the counters along its streets (mainstreet.js)
world.layTowers();       // the lookout towers' stairs, for feet (towers.js)
sinkWaters();            // the ponds and rivers that stood over their banks go down to them (sinkwater.js), before anything is built to their level
layCozy();               // Homespoke's cozy places: the sauna and its dock, the balloon's field, the bar's steps (cozyPlots.js)
laySwoops();             // Redrock's long lines of banked bends, carved into the slickrock (swoops.js)
if (!SECOND || BARE && MAP_ID === 'tutorial') layTree();  // (Story mode's is by its first shed only: year/learn.js) the skill tree in your yard, clear of all of it (treespot.js)
let school = null, treeView = null, bag = null, boardBench = null;   // bag: Story mode's tool roll and pockets (year/bag.js); its lessons (school.js), and the tree close up (treeview.js)
clearThings(LAIRS);      // then whatever tree, bush or fern grows through any of it comes out (clearance.js)
layFloors();             // and now that nothing more is to be placed, what is built over the ground is there to stand on (floors.js)
layBogs();               // the cranberry beds, on ground nothing else wanted (bogland.js)
layForage();             // and what there is to pick by the trails, on ground that is still open (forage.js)
layRing();               // the fairy ring's own ground (fairyring.js)
layBrass();              // the brass targets hung out in the country, at their stored spots (brass.js)
clearSights(MAP_ID, SECOND);   // and whatever still grows in front of a cutscene comes out (sightlines.js)
layGrinds(bigKeep(HERDS, LAIRS));   // and last of all the rails, logs and ledges to grind, on ground nothing has wanted (grindspots.js)
if (!SECOND || BARE && MAP_ID === 'wheelhouse') cutRuns(world);   // (Story mode skis there too: year/slope.js) and the ski runs' swaths through the woods beside the lifts are cut, after everything that looks for open ground has found its own (pistes.js)
if (BARE && MAP_ID === 'wheelhouse') layMeadow(world);         // the meadow Bo races you down in Story mode, clear (year/meadow.js)
if (!SECOND || IN_STORY) layHorsePlaces(world);   // then the places only a horse gets up, beside the fields the horses graze in (horsecourse.js)
if (!SECOND || IN_STORY) layHikes(world);   // and then the footpaths, stairs and boardwalks through the country between the trails (hikes.js)
layBoxes();              // and last of all what there is to find goes into boxes at the places you ride to (boxspots.js)
await stage(0.63, 'Paving the high roads');
layTopRoads(world);      // the roads round Topmount, over and under each other (toproads.js): last of all, for they grade the ground they lie on
layHobbyTowns(world);    // but for High Flange's three hobby towns, on ground all of that left empty, in every game there is (hobbyTowns.js)
if (!SECOND || BARE) layHalfStep(world);   // and Old Chainstay's town square, on the empty ground by its station (halfstep.js); the told stories were written without it
if (!SECOND || IN_STORY) layOut(world);   // the swings, kites, bells and paper boats of the islands made without them (outPlaces.js)
if (!SECOND || IN_STORY) layWays(world);   // and the new trails, short cuts and worn paths, through what is left (ways.js)
if (layDiscs(world, venues, SECOND && !BARE).drawn) replan();   // and the disc golf holes drawn by hand take the place of the ones the search found, which all of the above was laid round (discholes.js)
if (layDama(world, venues, HOBBY.cup?.stage, SECOND && !BARE).spot) replan();   // and the kendama bench's games go where people are, on a floor of their own (damaspots.js)
layShots(world, venues, SECOND && !BARE);   // and what there is to shoot at the stands in the woods is a scene of its own at each (shotspots.js)
layBeach(world, SECOND && !BARE);   // and the best of the rope swings is a swimming beach, with a dock (beachspots.js)
layCamps(world, SECOND && !BARE);   // and each camp has one thing somebody built there (campspots.js)
layModern(world, SECOND && !IN_STORY);   // and the glass houses, umbrellas, waterworks and turf houses, each by what it is for, on what ground is still open (modern.js)
layGardens(world, SECOND && !BARE);   // and the gardens (gardens.js)
layArt(world, SECOND && !IN_STORY);   // and the sculptures, out in the country and seen from the trails (art.js)
layTrade(SECOND && !BARE, undefined, BARE);        // the bike shops with a stock of their own and the makers' sheds, added to the end of WORKSHOPS (trade.js): in Explore, and in Story mode the one shed on an island whose maker you meet there (year/makerjobs.js)
if (!SECOND || BARE) layLights(world);   // and the rooms made for looking at light, and the paths to them (lightworks.js)
if (!SECOND || BARE) layOldLine(world);   // and Clearanceville's old railway gets back what was left of it: its signals, its stations, its viaduct (oldline.js)
if (!SECOND || BARE) layLeft(world);   // and last, what people left: a bench, a boot, a doorway (leftThings.js)
if (!SECOND || BARE) layCenters(world);   // and the new town centers, on what ground all of that left (centers.js); the told stories were written without them
if (SECOND) boxes.fill(boxes.BOXES.filter(b => !b.lock));   // (no locked ones in a told story or Story mode, which have no favors to earn a key by)
if (HURRY) boxes.fill(boxes.BOXES.filter(b => b.lock?.by !== 'local'));   // (nor, in No Hurry, those a local has the key of: nobody there keeps count of what you do for the locals)
dress(state);            // and what lies in them is what a story has by now (loot.js)
const hurryLoot = HURRY ? await import('./hurry/loot.js') : null;
if (hurryLoot) { const { HOME, DAWNS } = await import('./hurry/leg.js'); hurryLoot.deal(MAP_ID, world.STASHES, MAP_ID === 'ridgegap' ? HOME.pile : DAWNS[MAP_ID]?.ends ?? world.GARAGE); }   // each of No Hurry's islands has parts of its own
const calmer = BARE && MAP_ID === 'tutorial' ? await import('./year/boxes.js') : null;
calmer?.calm(world.STASHES);   // and on Story mode's first island there is no frame but the one Dana gives you
layStrips(world, SECOND && !BARE);   // and the small airstrips out of town, where the planes wait (airfield.js)
layStations(world, STATION, SECOND && !BARE);   // and each island's railway goes on from its station, over the sea or into a hill (stations.js)
if (!SECOND) layBoards();   // and the towns' boards of small jobs (bounties.js)
layLogGrinds();          // and every log bridge can be ground along: the logs beside the trails, the timber bridges' rails (grindspots.js)
const TROD = [...treads(), ...wayTreads(), ...lightTreads(), ...hobbyWays(), ...halfStepWays(), ...centerWays(), ...topWays(), ...modernWays(), ...gardenWays(), ...(!SECOND || BARE ? stripWays() : [])];   // the lines drawn as trodden that are no paths of the map's
await stage(0.69, 'Sweeping up');
tidyLand(TROD);          // and no trail is left painted down the rock under a bridge, nor a tree on a cliff (boardwalks.js)
layLimbs();              // and the branches that hang into the trails, where the trails lie now (ownTrail.js)
relink();                // the trails are where they stay: where they meet is looked for again (riders.js)
world.openLawns();       // and a city's lawns, paved till now so that nothing was put on them, are grass (city.js)
if (!SECOND || BARE) venues.layGolfLate();   // and last of all the big mini golf courses, on ground nothing else has wanted (golfcourses.js)
layLandings(world);      // and the land round the lifts' landings is eased, with everything where it stands (landings.js)

const bareAt = (x, z) => world.height(x, z, false);   // the ground under any floor: what a platform, a porch or a dock is drawn from

await stage(0.72, 'Building the town');

document.getElementById('credit').textContent = world.CITY ? 'City of Cambridge GIS · Open Cambridge' : world.CREDIT.includes('OpenStreetMap') ? document.getElementById('credit').textContent : '';   // only the maps made from real data owe a credit
const SKY = 0xa8d4e6;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
// three works out every object's place every frame, shown or not, and nearly half of the things that move here are hidden
// at any time (cats, keepers, riders and stashes far off, the games not being played). A hidden thing's place is worked out
// when it is next shown, before that frame is drawn. Anything that reads a hidden thing's matrixWorld must update it itself.
scene.updateMatrixWorld = function (force) { for (const c of this.children) if (c.visible) c.updateMatrixWorld(force); };
scene.background = new THREE.Color(SKY);
// How far you can see, from the settings screen and what the game can manage just now (reach.js): the fog, the far end of the
// camera, the trees and the ground all scale with it.
const seeing = window.seeing = createReach(VIEWS[state.settings.view] ?? VIEWS.normal);
let groundTo = Infinity;               // how far off the nearest ground not made yet is (updateTiles)
const view = () => seeing.at(groundTo);
scene.fog = new THREE.Fog(SKY, 90 * view(), 280 * view());
const camera = tallView(new THREE.PerspectiveCamera(60, 1, 0.1, 320 * view()));   // nothing past the fog gets drawn

const hemi = new THREE.HemisphereLight(0xffffff, 0x667755, 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.4);
// Rain: streaks that fall in a box around the camera, shown as the shower comes in.
const RAIN_N = 700, rainPos = new Float32Array(RAIN_N * 6);
for (let i = 0; i < RAIN_N; i++) { const x = (Math.random() - 0.5) * 40, y = Math.random() * 20, z = (Math.random() - 0.5) * 40; rainPos.set([x, y, z, x + 0.05, y - 0.5, z], i * 6); }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const ROOFS = world.BRIDGES.filter(b => !b.high && !b.draw && !b.style);   // the covered bridges: no rain falls in one
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc8d4dc, transparent: true, opacity: 0 }));
rain.frustumCulled = false; rain.visible = false;
scene.add(rain);
// Snow: flakes that drift down in the same box when a winter shower comes in (seasons.js).
const SNOW_N = 900, snowPos = new Float32Array(SNOW_N * 3), snowSway = new Float32Array(SNOW_N);
for (let i = 0; i < SNOW_N; i++) { snowPos.set([(Math.random() - 0.5) * 40, Math.random() * 20, (Math.random() - 0.5) * 40], i * 3); snowSway[i] = Math.random() * 6.28; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const flake = document.createElement('canvas'); flake.width = flake.height = 32;   // round: up close a bare point is a white square
{ const c = flake.getContext('2d'), g = c.createRadialGradient(16, 16, 6, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
const snowfall = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, map: new THREE.CanvasTexture(flake), size: 0.14, transparent: true, opacity: 0, depthWrite: false }));
snowfall.frustumCulled = false; snowfall.visible = false;
scene.add(snowfall);
const SKY_RAIN = new THREE.Color(0x8c979e), SKY_CLEAR = new THREE.Color(SKY);
// The sky of each kind of weather (weather.js SKIES; 2026-12-20, Finn: "different cloud types and fog ... just better weather"):
// [cover (a grey deck over everything), heaps (how many of the cumulus are up), high (cirrus; past 1 a veil and a halo), fog].
// Fair is the sky as it always was. Each eases into the next over a minute or so, and clouds build as rain comes in.
// Then, since 2026-12-24, broken cloud, mackerel sky (how much of each), and gloom: how dark a storm makes it.
const SKY_LOOKS = { clear: [0, 0.18, 0.3, 0, 0, 0, 0], fair: [0, 1, 1, 0, 0, 0, 0], high: [0, 0.3, 1.6, 0, 0, 0, 0], grey: [0.9, 0.45, 0, 0.18, 0, 0, 0], fog: [0.1, 0.25, 0.6, 0, 0, 0, 0], rain: [1, 0.55, 0, 0, 0, 0, 0],
  broken: [0, 0.75, 0.4, 0, 1, 0, 0], mackerel: [0, 0.12, 0.7, 0, 0, 1, 0], towers: [0, 1, 0.6, 0, 0.25, 0, 0],
  drizzle: [1, 0, 0, 0.42, 0, 0, 0], sun: [0.05, 1, 0.4, 0, 0.35, 0, 0], thunder: [1, 0.9, 0, 0, 0, 0, 1], steady: [1, 0.35, 0, 0.12, 0, 0, 0.25] };
// How long before a rain its sky begins to come over, in seconds: high cloud thickens slowly ahead of steady rain, a storm stands up on the horizon.
const COMES = { passing: 90, shower: 150, steady: 330, drizzle: 210, sun: 40, thunder: 200 };
const OVERCAST = new THREE.Color(0xa7acb0), FOG_DAY = new THREE.Color(0xc6cbcf), SEA_DAY = new THREE.Color(0xe9eef4), SEA_NIGHT = new THREE.Color(0x18202e), skyLook = [0, 1, 1, 0, 0, 0.5, 0, 0, 0], skyGoal = [0, 0, 0, 0, 0, 0.5, 0, 0, 0], evening = { ...SUNSETS.plain }, STORMY = new THREE.Color(0x5b6570), ROSY = new THREE.Color(0xffa6a0);
let sunsetIs = null;                   // a sunset asked for by name (the second story, D.sunset), or null for the evening's own
let skyFresh = true;
// Fog lies in the valleys as a sea of cloud with a top (Finn, 2026-12-21: "having some fog sometimes ... maybe even be able to pop
// above the clouds"): in a foggy spell, and on the mornings that have mist. Down in it the view closes in as fog always did; climb out
// of the top and the sky is clear, the hills standing out of the cloud (sky.js wlSeaAt). SEA: the low land's height and how far it
// is from there to the highest top, so there is always somewhere to get above it.
const SEA = (() => {
  const low = [];
  for (let x = -world.HALF + 30; x < world.HALF; x += 60) for (let z = -world.HALF + 30; z < world.HALF; z += 60) if (world.surfaceAt(x, z) !== 'water') low.push(world.height(x, z));
  low.sort((a, b) => a - b);
  const from = low[low.length >> 2], top = Math.max(...world.SUMMITS.map(s => world.height(s.x, s.z)));
  return { from, rise: Math.max(20, top - from) };
})();
// Fair weather for ten minutes at least, and with the hours going by, late morning unless it is broad daylight already: for a view that is worth it.
function clearDay() {
  const W = state.weather, sun = sunHour(state.clock, state.year);
  Object.assign(W, { raining: false, kind: null, sky: 'fair', see: Math.max(W.see ?? 0.5, 0.7), next: Math.max(W.raining ? 0 : W.next ?? 0, 600) });
  if (state.settings.daynight && (sun < 10.5 || sun > 15.5)) state.clock = 10.75;
  skyFresh = true;
}
window.weatherSky = k => { if (SKIES[k]) { state.weather.sky = k; skyFresh = true; } return state.weather.sky; };   // for testing
let falling = 0, shower = 0;           // how hard the rain comes down, and how much of the sky it has taken, 0 to 1, eased in and out
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun, sun.target);
// Neutral tone mapping (the Khronos one): highlights roll off instead of clipping, colours keep their hue. 1.15 brings the midtones back up.
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.15;

// Day and night (a setting, on unless turned off). A day takes 30 minutes (clock.js says how they go by), and runs only
// while you ride or play. The sun climbs and sets across the sky; after dusk the moon gives a faint blue
// light, the stars come out and the bike's light (the Light slot) lights the trail. With it off it is
// always just after noon, as it always was. ?night starts at ten at night with it on (for testing).
const WEEK = /[?&](swap|show|dig)\b/.exec(location.search)?.[1];   // ?swap, ?show or ?dig: that weekend meet is on now (meetups.js)
if (/night/.test(location.search)) { state.settings.daynight = true; state.clock = 22; }
if (/party/.test(location.search)) { state.settings.daynight = true; state.clock = 22; state.partyTonight = true; }   // a party at the bar tonight (hangouts.js)
if (/[?&]ski\b/.test(location.search)) state.clock = 10;       // a winter morning
if (/[?&]noon\b/.test(location.search)) state.clock = 12;      // broad daylight, for a picture (a new save begins in the morning fog)
state.clock ??= 9;
const SKY_NIGHT = new THREE.Color(0x0a1124), SKY_DUSK = new THREE.Color(0xa07f98), sky = new THREE.Color();
const HEMI_DAY = new THREE.Color(0xd3e1ff), HEMI_NIGHT = new THREE.Color(0x7d8fc4), GROUND_DAY = new THREE.Color(0x7d7a62), GROUND_NIGHT = new THREE.Color(0x1d2530);
const SUN_DAY = new THREE.Color(0xffedc8), SUN_LOW = new THREE.Color(0xffb070), MOON = new THREE.Color(0x9fb4ff);
const FLASH = new THREE.Color(0xd8d4ff), NOON = new THREE.Vector3(50, 80, 30), MOON_AT = new THREE.Vector3(-60, 45, -80), sunLight = new THREE.Color();
let movingWater = null, plainly = null, mirrors = null, meadow = null, nearTrees = null;   // made below: the first with the water, the grass with the ground, the last with the trees
const skyThings = createSky(scene, { thunder: (delay, near) => sound.thunder(delay, near) }), sunDir = new THREE.Vector3(), moonDir = MOON_AT.clone().normalize();
// The bike's light: a spot from the lamp's lens (bikeMesh's userData.beam), aimed to meet the ground about
// a dozen metres ahead (further from a headlamp, which sits higher). Its strength grows with the lamp's
// lumens, though not in proportion, so a 3000-lumen Betty is not a floodlit stadium; a dynamo lights only
// as the wheel turns it. It casts shadows (trees, rocks, your own front tyre), and is switched on only after
// dark, so the day costs nothing.
const headlamp = new THREE.SpotLight(0xffffff, 0, 40, 0.3, 0.85, 0.8);
headlamp.shadow.mapSize.set(1024, 1024);
headlamp.shadow.camera.near = 0.2;
headlamp.shadow.bias = -0.0008;
headlamp.position.set(0, 0, 0);   // a SpotLight starts a metre up; this one sits on the lens
headlamp.visible = false;
window.headlamp = headlamp;
// The worn headlamp (its own slot since 2026-12-20; Finn: "wear the headlamp on your guy and then have the headlamp point in the
// direction your camera is facing. And then the bike light goes on the bike"): a second spot, from the lamp on your head, riding or
// on foot, aimed along the camera's look. No shadow of its own (a second shadow map is the dearer part), so both together cost
// little more than one.
const wornLamp = new THREE.SpotLight(0xffffff, 0, 40, 0.4, 0.85, 0.8);
wornLamp.visible = false;
scene.add(wornLamp, wornLamp.target);
window.wornLamp = wornLamp;
const lookDir = new THREE.Vector3(), lampPos = new THREE.Vector3();
window.sky = skyThings;   // sky.wonder('aurora' | 'bow' | 'strike' | 'meteor') from the console   // for poking at from the browser console
let stormFar = 0;
const farStorm = [0, 1, 0], venusDir = new THREE.Vector3(0, -1, 0);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How light it is now, 0 (night) to 1 (day), and the sun's height (elev, about 0.94 of a radian to 1): the island's own sun for
// the month (climate.js). With day and night off, always just after noon.
let sunWrong = null, snowFalls = null;   // the second story's (outdoors.js D.sky, D.sun): a sun that isn't where it should be; snow or rain falling whatever the month
const sunIs = (h, t) => { const q = sunAt(h, t); return sunWrong ? { ...q, ...sunWrong(h, q) } : q; };
let sceneTide = null;                  // how far out the sea is in a scene that has it go out, 0 to 1 (moments.js)
let sceneClock = null;                 // the hour a cutscene is played at (cutscene.js), whatever the clock says
const storyHour = createStoryHour();   // and a told story's, which moves on while you are at a hobby in a stretch that is yours (storyhour.js)
function daylight() {
  const on = sceneClock !== null || state.settings.daynight, h = sceneClock ?? (on ? state.clock : 12.5), elev = on ? sunIs(h, state.year).up / 0.94 : 0.99;
  return { h, elev, day: skyLight(elev * 0.94), dusk: Math.max(0, 1 - Math.abs(elev + 0.05) / 0.25) };
}
const timeOfDay = () => { const m = Math.floor(state.clock * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
// The tide (Fat Tire Island): two highs and two lows a day, low at 7:00 and 19:00, high at 1:00 and 13:00; with day and night off
// it keeps the same pace by itself. Everything is laid out at high water, so what is found on first asking is asked for before
// the first ebb.
let tideHour = null, tideWas = 0, homeDays = null;      // homeDays: Homespoke's weather adventures (homeDays.js), once they are made
const homeRules = MAP_ID === 'homespoke' ? await import('./homeWeather.js') : null;
function tideNow(dt) {
  if (tideHour === null) { locals(); tideHour = state.clock; }
  tideHour = homeDays && sceneClock !== null ? sceneClock : state.settings.daynight ? state.clock : (tideHour + dt * 24 / (dayMinutes(state.settings) * 60)) % 24;
  const drop = sceneTide !== null ? world.TIDE * sceneTide : homeRules ? homeRules.dropNow(tideHour) : world.TIDE * 0.5 * (1 - Math.cos(2 * Math.PI * (tideHour - 1) / 12));
  world.setTide(drop); farLand?.level(drop);
  world.WATERS.forEach((w, i) => { if (w.tidal && waterSheets[i]) waterSheets[i].position.y = w.y - SURFACE; });
  movingWater?.ebb(drop);
  if (homeRules || sceneTide !== null) return;       // Homespoke says it in its own words (homeTide.js)
  const k = drop / world.TIDE;                       // said once each way, and only while riding or walking about
  if (k > 0.7 && tideWas <= 0.7 && tideWas > 0) toast('The tide is out: the sandbars are up. Wet sand is firm and fast.', 5);
  if (k < 0.45 && tideWas >= 0.45) toast('The tide is coming in: the sandbars are going under. The bridges and the canoes stay.', 5);
  tideWas = k;
}
var lightworks, LIGHT_ROOFS;           // the light rooms (lightworksMesh.js), made further down: the sky's first frames come before them
const artSky = {};
let nightNow = 0;                      // how dark it is, 0 to 1, for the metro's lamps
let partyNow = false;                  // a party at the bar (hubFrame)
const atParty = () => partyNow && Math.hypot(world.BAR.yard[0] - bike.x, world.BAR.yard[1] - bike.z) < 200;
let townLights = [];                 // a town's windows and street lamps (townMesh.js), set where the buildings are drawn
let windowLight = null;              // what all of their windows lay on the street (windowlight.js)
let harbour = [];                    // and its harbour (harbourMesh.js)
const GOLD = new THREE.Color(0xffb058), EMBER = new THREE.Color(0xff8848), VIOLET = new THREE.Color(0x9f9ce4), MAUVE = new THREE.Color(0x86706e);   // low sun, and the shade under it (skyNow)
function skyNow(dt, going) {
  awardsNow(dt);
  seeing.frame(dt, { setting: state.settings.view, crowd: CROWD.now, ready: groundTo });
  if (dt) smokeNow(dt);
  if (dt) glowcap.frame(dt);
  firesNow();
  (window.cozy ?? window.slack)?.glow();
  window.hurry?.glow(); window.livestock?.glow(nightNow, performance.now()); window.magicMesh?.glow(nightNow, performance.now());
  if (state.settings.daynight && !activities.asleep()) {
    // A day of the settings' length, slow while the sun is low and quick in the small hours (clock.js); a party you're at goes on longer.
    const c = state.clock + hoursIn(dt, state.clock, state.year, state.settings, { party: atParty(), grand: SECOND ? 0 : bigSky.amount(state, week(state).n) });
    state.clock = clockOn(state, MAP_ID, c);     // a new rider's first morning waits until they have a light (isles.js)
  }
  if (second && !second.holds && sceneClock !== null) {
    if (HOBBIES.has(activities.game()) || boating.on() || skating.on() || skiing.on() || flying.on()) storyHour.pass(dt, state.year, state.settings);
    storyHour.ease(dt); sceneClock = storyHour.now(true);
  }
  if (world.TIDE) tideNow(dt);
  const { h, elev, day, dusk } = daylight(), night = 1 - day, sunUp = elev * 0.94 * 180 / Math.PI;
  // The moon goes round in eight days, comes up and sets (evening.js, climate.js). In the second story, a cutscene or with day and night off it is where it always was, full.
  const dayN = week(state).n, oldMoon = SECOND || sceneClock !== null || !state.settings.daynight, grand = oldMoon ? 0 : bigSky.amount(state, dayN), big = grand > 0 ? state.bigsky.kind : null;
  const phase = oldMoon ? null : big && sunUp < 6 ? { winter: 0.4, autumn: 0.485, summer: 0.11, spring: 0.09 }[big] : phaseAt(dayN, h);
  const pointTo = (v, q) => v.set(Math.cos(q.up) * q.east / Math.hypot(q.east, q.south), Math.sin(q.up), Math.cos(q.up) * q.south / Math.hypot(q.east, q.south));
  if (oldMoon) moonDir.copy(MOON_AT).normalize(); else pointTo(moonDir, moonAt(h, state.year, phase));
  const moonlight = oldMoon ? 1 : litOf(phase) * smooth(0.12, 0.35, moonDir.y);
  // The sky: blue by day, a warm glow at sunrise and sunset, deep blue-black at night; grey in the rain.
  // (This is the horizon's colour and the fog's; sky.js darkens the dome overhead and adds the sun's glow on top.)
  sky.copy(SKY_NIGHT).lerp(SKY_CLEAR, day).lerp(SKY_DUSK, dusk * 0.4);
  sky.multiplyScalar(1 - 0.42 * dusk * smooth(4, -5, sunUp));     // the rest of the sky goes down as the west lights up
  scene.background.copy(sky).lerp(SKY_RAIN.clone().lerp(SKY_NIGHT, night * 0.9), shower * 0.8);
  scene.fog.color.copy(scene.background);
  // Deep in the night the dark closes in (Finn, 2026-12-19: "at the darkest of night, maybe make render distance a little
  // shorter, for the sake of the light"): from early night to midnight the fog and the far end come in to 55% and 60%.
  const deep = smooth(0.3, 1, -elev), closeIn = 1 - 0.45 * deep;
  // The weather's sky, eased toward its goal; in the last two and a half minutes before rain the clouds build and the
  // grey comes over. With day and night on, mornings are misty, more so after rain.
  {
    const W = state.weather, kind = W.raining ? (SKY_LOOKS[W.kind] ? W.kind : 'rain') : SKIES[W.sky] ? W.sky : 'fair', comes = W.raining ? null : W.plan?.[0]?.kind ?? 'shower', pre = comes ? smooth(COMES[comes] ?? 150, 20, W.next ?? 999) : 0;
    const L = SKY_LOOKS[kind], to = comes === 'sun' ? SKY_LOOKS.sun : null;
    skyGoal.splice(0, 4, ...L); skyGoal.splice(6, 3, L[4], L[5], L[6]);
    if (to) { for (const [i, j] of [[0, 0], [1, 1], [2, 2], [6, 4]]) skyGoal[i] += (to[j] - skyGoal[i]) * pre; }
    else {
      const late = comes === 'thunder' ? smooth(70, 15, W.next ?? 999) : pre;      // a storm stands on the horizon first, then it is over you all at once
      skyGoal[0] = Math.max(skyGoal[0], (comes === 'passing' ? 0.6 : 0.85) * late); skyGoal[1] = Math.max(skyGoal[1], comes === 'steady' || comes === 'drizzle' ? 0 : 0.8 * pre); skyGoal[3] *= 1 - pre; skyGoal[7] *= 1 - pre; skyGoal[8] = Math.max(skyGoal[8], comes === 'thunder' ? late : 0);
      skyGoal[2] = comes === 'steady' ? Math.max(skyGoal[2], 1.6 * smooth(0, 0.3, pre)) * (1 - smooth(0.6, 1, pre)) : skyGoal[2] * (1 - pre);   // ahead of steady rain, thin high cloud and a halo, then grey
    }
    // Tonight's sunset, or this morning's sunrise, from the sky there is (evening.js).
    const E = SUNSETS[sunsetIs ?? (grand > 0 ? 'grand' : sunsetFor(dayN, W.raining ? 'rain' : kind, h < 12))] ?? SUNSETS.plain, ek = skyFresh ? 1 : Math.min(1, dt / 40);
    for (const k of ['fire', 'hue', 'bank', 'slit']) evening[k] += (E[k] - evening[k]) * ek;
    // Mornings: a thin mist, thicker after rain, and about two in five a proper sea of cloud that burns off by ten.
    const n = Math.abs(Math.sin((state.week?.n ?? 0) * 12.99 + 4.1) * 43758.5) % 1, thick = n < 0.4;
    skyGoal[4] = kind === 'fog' ? 1 - pre : 0;
    const newHere = PASS_NEEDED.has(MAP_ID) && !state.pass;   // a new rider's first morning is clear: the clock waits (isles.js), so mist would never burn off
    if (newHere) skyGoal[3] = skyGoal[4] = 0;
    else if (state.settings.daynight) skyGoal[4] = Math.max(skyGoal[4], smooth(4, 5.5, sunHour(h, state.year)) * (1 - smooth(thick ? 8.5 : 7.5, thick ? 10.5 : 9.5, sunHour(h, state.year))) * (thick ? 1 : 0.35 + 0.4 * Math.max(W.wet || 0, W.puddles || 0)));
    if (window.cozy) skyGoal[4] = Math.min(skyGoal[4], window.cozy.mist());   // the balloon's morning: a thin mist to rise out of (cozy.js)
    skyGoal[5] = W.see ?? 0.5;
    if (grand > 0) {                                 // a big night: a clear sky with streaks of high cloud for the colour
      const goal = big === 'autumn' ? [0, 0, 0.8, 0, 0, 1, 0, 0.75, 0] : [0, 0, 1, 0, 0, 1, 0, 0, 0], k = smooth(0, 0.4, grand);
      if (sunUp < -5) goal[7] *= smooth(-14, -6, sunUp);
      for (let i = 0; i < 9; i++) skyGoal[i] += (goal[i] - skyGoal[i]) * k;
    }
    for (let i = 0; i < 9; i++) skyLook[i] = skyFresh ? skyGoal[i] : skyLook[i] + (skyGoal[i] - skyLook[i]) * Math.min(1, dt / (skyIn ?? 45));
    skyFresh = false;
  }
  // The sea of cloud: its top a third to a bit over half of the way up the island, lower as it thins. Under the top the fog closes in.
  const thin = hurry?.airy?.() ? 0.2 : 1;             // No Hurry's first look at an island sees it through its mist (hurry/films.js)
  const dreamt = hurry?.dreaming?.() ?? null;          // and its dream road is over the clouds, whatever the night is like (hurry/dreaming.js)
  const seaAmt = dreamt !== null ? 1 : Math.min(thin, skyLook[4]) * (1 - shower), seaTop = dreamt ?? skyThings.seaTop ?? SEA.from + SEA.rise * (0.18 + 0.27 * seaAmt), lump = Math.min(12, SEA.rise * 0.1);
  const cover = skyLook[0], under = seaAmt * smooth(seaTop + 3, seaTop - 14, camera.position.y), fogAmt = Math.max(Math.min(thin, skyLook[3]) * (W => W.raining && W.kind === 'drizzle' ? 1 : 1 - 0.5 * shower)(state.weather), under), gloom = skyLook[8];   // under: down in the sea of cloud
  scene.background.lerp(OVERCAST.clone().lerp(SKY_NIGHT, night * 0.9), cover * 0.85 * (1 - shower));
  scene.background.lerp(STORMY.clone().lerp(SKY_NIGHT, night * 0.9), 0.62 * gloom);
  scene.background.lerp(FOG_DAY.clone().lerp(SKY_NIGHT, night * 0.85), 0.85 * fogAmt);
  scene.fog.color.copy(scene.background);
  // Fog closes the view right in (to about 100 m in thick fog, halfway in a morning mist, by the same ratio on every view
  // setting), and the camera's far end comes in with it, so a foggy day draws less.
  const fogNear = (90 - 40 * shower) * view() * closeIn, fogFar = (280 - 90 * shower) * view() * closeIn;
  scene.fog.near = fogNear * (6 / fogNear) ** fogAmt; scene.fog.far = fogFar * (100 / fogFar) ** fogAmt;
  // Every frame that draws the world comes through here (riding, on foot, the games, lifts, flights, boats, sleeping), and
  // the sky is scaled to the far end: if the camera's matrix kept an older, nearer far end, the dome, sun and stars were cut
  // off and the sky went flat (waking at sunrise, or fog lifting in a game, after the far end had come in).
  // Far views (farland.js): on a clear day the haze is only the blue of distance and the whole island shows past the near land. Fog,
  // rain and deep night close in as they always did; closed right in, the camera's far end is what it was.
  const reach = UNIT * view() * (1 - 0.4 * deep) * scene.fog.far / fogFar, open = state.settings.farViews === false ? 0 : (1 - smooth(0.02, 0.35, fogAmt)) * (1 - smooth(0, 0.7, shower)) * (1 - smooth(0.1, 0.9, deep));
  const far = open > 0.02 ? HORIZON : reach;
  CULL.far = open > 0.02 ? HORIZON : 0; CULL.reach = reach; CULL.eye = camera.position;
  LIGHT.wlFar.value.set(open > 0.02 ? open : 0, 1 / ((1100 + 3400 * skyLook[5] ** 1.3) * (1 - 0.5 * cover)), reach, 0);   // some days hazy, some crisp to the horizon
  LIGHT.wlSea.value.set(seaTop, lump, seaAmt > 0.01 ? 0.035 * seaAmt : 0);
  if (state.wind) LIGHT.wlWind.value.set(...blowing(state.wind), state.wind.speed, state.wind.t % 36000);
  farLand?.show(open);
  if (Math.abs(far - camera.far) > 0.01) { camera.far = far; camera.updateProjectionMatrix(); }
  hemi.intensity = 2.1 * (0.06 + 0.94 * day) * (1 + 0.2 * skyLook[0]) * (1 - 0.22 * gloom);   // a little blue: shade (and cloud shadow) is cool, sunlight warm Under a grey deck more of the light is from the sky.
  hemi.color.copy(HEMI_NIGHT).lerp(HEMI_DAY, day).lerp(OVERCAST, 0.45 * under * day);   // down in the cloud, or under a deck, the light is grey and from everywhere
  hemi.groundColor.copy(GROUND_NIGHT).lerp(GROUND_DAY, day);
  // The sun rises toward the east (+x), is in the south (+z) at noon and sets toward the west, as high and as far round as
  // the island's latitude and the month have it (climate.js). With day and night off it stays where the light always came from. sunDir is where it really is, below the horizon at night;
  // the light is held a little above the horizon until the moon (low in the north-west, faint) takes over.
  const daynight = sceneClock !== null || state.settings.daynight, S = daynight && sunIs(h, state.year), a = S ? Math.atan2(S.south, S.east) : Math.atan2(NOON.z, NOON.x);
  const up = daynight ? elev * 0.94 : Math.atan2(NOON.y, Math.hypot(NOON.x, NOON.z));
  sunDir.set(Math.cos(up) * Math.cos(a), Math.sin(up), Math.cos(up) * Math.sin(a));
  if (day > 0.3) {
    const lift = daynight ? Math.max(0.12, elev) * 0.94 : up;
    sun.position.set(Math.cos(lift) * Math.cos(a), Math.sin(lift), Math.cos(lift) * Math.sin(a)).multiplyScalar(NOON.length()).add(bike);
    sun.color.copy(SUN_DAY).lerp(SUN_LOW, Math.min(1, dusk * 1.3));
    sun.intensity = (2.4 - 1.2 * shower) * day * day * (1 - 0.75 * cover) * (1 - Math.max(0.4 * fogAmt, 0.8 * under)) * (1 - 0.15 * skyLook[7]);
  } else {
    if (oldMoon || moonlight < 0.02) sun.position.copy(MOON_AT).add(bike); else sun.position.copy(moonDir).multiplyScalar(NOON.length()).add(bike);   // no moon: starlight, faint, from where it always came
    sun.color.copy(MOON);
    sun.intensity = 0.3 * night * (oldMoon ? 1 : 0.4 + 0.95 * moonlight) * (1 - 0.6 * shower) * (1 - 0.7 * cover) * (1 - 0.8 * under);
  }
  if (dusk > 0) {
    // Golden hour: gold on what faces a low sun, ember as it goes down, and the shade filled from a violet sky.
    const low = smooth(0.42, 0.12, elev) * smooth(0.3, 0.45, day) * (1 - cover) * (1 - fogAmt), dim = dusk * (1 - 0.6 * cover);
    sun.color.lerp(GOLD, 0.75 * low * smooth(-0.1, 0.15, elev)).lerp(EMBER, 0.6 * smooth(0.12, -0.05, elev) * low);
    sun.intensity = Math.max(sun.intensity, 3.1 * low * smooth(-0.12, 0.08, elev) * (1 - shower));
    hemi.color.lerp(VIOLET, 0.75 * dim); hemi.groundColor.lerp(MAUVE, 0.6 * dim);
    hemi.intensity *= 1 + 0.4 * dim - 0.2 * low;
    // When the clouds overhead are alight the land goes pink with them, for the few minutes it lasts.
    const lit = evening.fire * Math.max(evening.slit * cover, (1 - cover) * Math.min(1, 0.6 * skyLook[6] + 0.9 * skyLook[7] + 0.5 * skyLook[2])) * smooth(3, -1, sunUp) * smooth(-8, -4, sunUp) * (1 - shower);
    hemi.color.lerp(ROSY, 0.55 * lit); hemi.intensity *= 1 + 0.2 * lit;
  }
  if (grand > 0) { const g = grand * smooth(1, -6, sunUp); hemi.color.lerp(big === 'winter' ? VIOLET : ROSY, 0.3 * g); hemi.intensity *= 1 + 0.45 * g; }
  const moonlit = smooth(0.3, 0.1, day);             // nights a little brighter, so the land shows under the stars
  if (lightworks?.gloom > 0.01) hemi.intensity *= 1 - 0.85 * lightworks.gloom;   // your eyes in the dark: among the lamps over water, and where the sun comes in by coloured glass
  sun.intensity *= 1 + 1.3 * moonlit; hemi.intensity *= 1 + (oldMoon ? 0.6 : 0.8 - 0.1 * moonlight) * moonlit;
  sun.target.position.set(bike.x, bike.y, bike.z);
  // The sea of cloud's colour: white in the sun, pink and gold low, deep blue by the moon, and the fog's own once you are down in it.
  // (The fog's colours reach the shader as the screen shows them, so this one is turned the same way.)
  if (seaAmt > 0.01) {
    const c = LIGHT.wlSeaCol.value.copy(SEA_DAY).lerp(EMBER, dusk * 0.12).lerp(VIOLET, dusk * 0.4).lerp(OVERCAST, cover * 0.5).lerp(SEA_NIGHT, night * 0.95).lerp(scene.fog.color, smooth(seaTop + 3, seaTop - 14, camera.position.y));
    c.convertLinearToSRGB();
  }
  // A thunderstorm on the horizon: upwind as it comes, downwind once it has gone over.
  const blow = state.wind ? blowing(state.wind) : [1, 0], Y = state.weather, tall = smooth(0, 1, skyLook[1]);
  const coming = Y.raining ? 0 : Math.max(Y.plan?.[0]?.kind === 'thunder' ? smooth(COMES.thunder, 60, Y.next ?? 999) : 0, Y.sky === 'towers' ? 0.45 * tall : 0), gone = !Y.raining && Y.after === 'thunder' ? smooth(0.05, 0.8, Y.wet || 0) : 0;
  stormFar += (Math.max(coming, gone) * (1 - cover * 0.7) * (1 - fogAmt) - stormFar) * (skyFresh || dt === 0 ? 1 : Math.min(1, dt / 15));
  if (stormFar > 0.004) { const k = gone > coming ? 1 : -1; farStorm[0] = blow[0] * k; farStorm[1] = blow[1] * k; } farStorm[2] = stormFar > 0.004 ? stormFar : 0;
  if (!oldMoon) pointTo(venusDir, sunAt(h + (Math.floor(dayN / 5) % 2 ? 2.5 : -2.5), state.year));   // the evening star for five days, then the morning star
  // Wonders (Finn, 2026-12-20: "Aurora Borealis in the winter time, shooting stars in the sky in the summertime ... rainbows ...
  // lightning, all that thunder"): the northern lights from mid-November to February, shooting stars on every clear night (one a
  // minute or so in summer, five a minute round mid-August, the Perseids; one in five minutes otherwise), a rainbow as a shower
  // clears with the sun out, and lightning in steady rain and in summer showers. Drawn by sky.js; the flash lights the world here.
  const t = year.t, W = state.weather;
  meadow?.frame(camera.position, lookHere, lookKey);          // grass round the camera (meadow.js)
  movingWater?.frame(dt);                                   // falls, foam and shallows (waterMesh.js)
  skyThings.water.uniforms.polar.value = polarOf(state);   // polarized glasses: see into the water near you
  const flash = skyThings.update({ camera, sunDir, moonDir, day, dusk, shower, dt, horizon: scene.background, light: sunLight.copy(sun.color).multiplyScalar(sun.intensity),
    wind: state.wind?.speed, blowing: state.wind ? blowing(state.wind) : undefined,
    aurora: Math.max(auroraAt(t), window.cozy?.lights() ?? 0),
    stars: 0.2 + 0.8 * smooth(2.8, 3.3, t) * (1 - smooth(5.8, 6.3, t)) + 4 * Math.exp(-(((t - 5.4) / 0.12) ** 2)),
    storm: W.raining && !year.snowing ? shower * (W.kind === 'steady' ? 1 : W.kind === 'thunder' ? 2.2 : W.kind === 'shower' && t > 2.5 && t < 6.5 ? 0.5 : 0) : 0,
    snowing: year.snowing, cover, heaps: skyLook[1] * (1 - Math.min(1, fogAmt)) * (1 - (window.cozy?.lights() ?? 0)), high: skyLook[2], fog: fogAmt,
    falling, broken: skyLook[6], cells: skyLook[7], evening, dayN, grand, kind: big, phase, venusDir: oldMoon ? null : venusDir, far: farStorm[2] ? farStorm : null });
  if (flash > 0.001) {
    scene.background.lerp(FLASH, Math.min(0.8, flash * 0.7));
    scene.fog.color.copy(scene.background);
    hemi.intensity += 3 * flash;
  }
  // The bike's light (on the bike), on once it is getting dark.
  const light = PARTS.light.find(p => p.id === state.build.light) ?? PARTS.light[0];
  const beam = bikeMesh.userData.beam;
  const on = !!beam && light.lumens > 0 && night > 0.35 && !!bikeMesh.parent && !window.activities?.lampFrom?.();   // off the bike, it's off
  if (beam && headlamp.parent !== beam) beam.add(headlamp, headlamp.target);
  const output = light.power === 'dynamo' ? Math.min(1, going / 4) : 1;
  headlamp.visible = headlamp.castShadow = on;
  const spot = (L, lm, p) => {
    L.color.setHex(p.tint);
    L.intensity = 8 * (lm / 100) ** 0.45 * Math.min(1, (night - 0.35) / 0.3);
    L.distance = 20 + 60 * Math.sqrt(lm / 1000);
    L.angle = Math.min(0.6, p.beam * Math.PI / 180 * 0.75);   // 40° (the Lupine) is a 30° half-angle flood, 12° a pencil spot
  };
  if (on) {
    spot(headlamp, light.lumens, light);
    headlamp.intensity *= output;
    headlamp.shadow.camera.far = headlamp.distance;
    headlamp.target.position.set(0, -0.25, 9);
  }
  for (const o of bikeMesh.userData.lenses) o.material.color.setHex(on && output > 0.2 ? light.tint : 0xdfe3e8);
  // The worn headlamp: from your head on the bike, or off it (on foot and in every game and break, Finn 2026-12-21: "the headlamp
  // should be on your character when you're doing all mini games and activities") from your head as drawn, or from the eye in
  // first person, shining along the camera's look.
  const worn = PARTS.headlamp.find(p => p.id === state.build.headlamp) ?? PARTS.headlamp[0], offBike = window.activities?.lampFrom?.() ?? null;
  const walker = offBike && typeof offBike === 'object' ? offBike : null, eye = offBike === 'eye';
  // The lamp drawn on your head on foot: on the head itself (activities.js dressMe), so it sits, crouches and nods with it;
  // put on again when the lamp changes or you are dressed anew (a new head).
  if (walker && (walker.userData.lampId !== worn.id || walker.userData.lampMesh && walker.userData.lampMesh.parent !== walker.userData.head)) {
    walker.userData.lampMesh?.removeFromParent();
    walker.userData.lampMesh = worn.id === 'none' || !walker.userData.head ? null : lamp(worn, c => new THREE.MeshLambertMaterial({ color: c }));
    if (walker.userData.lampMesh) { walker.userData.lampMesh.position.copy(walker.userData.lampAt); walker.userData.head.add(walker.userData.lampMesh); }
    walker.userData.lampId = worn.id;
  }
  if (walker?.userData.lampMesh) walker.userData.lampMesh.visible = !footFirst(state.settings);
  const from = eye ? camera : walker ? walker.userData.lampMesh : offBike ? null : bikeMesh.parent ? bikeMesh.userData.headBeam : null;
  const wornOn = !!from && lampOn(state) && night > 0.35 && (!walker || walker.visible);
  wornLamp.visible = wornOn;
  if (wornOn) {
    spot(wornLamp, worn.lumens, worn);
    // On a kendama, in your hand under your eyes: a narrow lamp has its spill reach that far down, and a strong one is dimmed, or it bleaches it (Finn, 2026-12-26: "if you wear a headlamp it should illuminate kendama at night").
    if (eye && activities.game() === 'kendama') { wornLamp.angle = Math.max(wornLamp.angle, 0.5); wornLamp.intensity = Math.min(wornLamp.intensity, 9); }
    from.getWorldPosition(lampPos);
    camera.getWorldDirection(lookDir);
    if (eye) lampPos.y += 0.08;   // a little over the eyes
    wornLamp.position.copy(lampPos).addScaledVector(lookDir, 0.05);
    wornLamp.target.position.copy(lampPos).addScaledVector(lookDir, 10);
  }
  for (const o of bikeMesh.userData.headLenses ?? []) o.material.color.setHex(wornOn ? worn.tint : 0xdfe3e8);
  hyggeSeason(state.year);
  for (const t of townLights) t.light(night, state.clock);
  window.parks?.see(camera);
  nightNow = night;
  lightworks?.frame(dt, { eye: camera.position, you: activities.body()?.position ?? bike, up: sceneClock !== null || state.settings.daynight ? sunUp : null, dark: smooth(0.75, 0.15, day), sun: sun.intensity });
  Object.assign(artSky, { low: smooth(0.5, 0.2, elev) * smooth(-0.12, 0, elev) * (1 - cover) * (1 - fogAmt) * (1 - shower), dusk: dusk * smooth(0.3, 0.02, elev), rain: shower, wet: Math.max(shower, state.weather.wet || 0) * (year.snowing ? 0 : 1), moon: phase ?? 0.5, sky: scene.background });
  piles?.frame((x, z) => look.at(x, z).snow, camera.position);
  houses?.frame(night, (x, z) => look.at(x, z).snow, camera.position);
  ourTown?.frame(night, sceneClock ?? state.clock, (x, z) => look.at(x, z).snow, camera.position, performance.now() / 1000, (x, z) => look.at(x, z), state.weather.wet || 0, scene.fog);
  windowLight?.frame(night, look.at(camera.position.x, camera.position.z).snow, state.weather.wet || 0, camera.position, scene.fog);
  if (dt) trading?.frame(dt, { eye: camera.position, you: activities.walker()?.position ?? bike, dark: night, snow: (x, z) => look.at(x, z).snow });
  if (dt) lastChair?.frame(dt, { eye: camera.position, you: activities.walker()?.position ?? bike, dark: night, snow: look.at(66, -428).snow });
  if (homeDays && dt) homeDays.frame(dt, { p: activities.standing() ?? bike, dark: night, snowed: look.at(-90, 0).snow, frozen: world.iced(0), free: !homeDays.on() && !activities.standing() && sceneFree() && !second?.holds, daynight: state.settings.daynight, raining: year.snowing ? 0 : shower });
  for (const h of harbour) h.frame(performance.now() / 1000);
  // The rear light glows after dark (and a flashing one flashes: twice a second, mostly on).
  for (const m of bikeMesh.userData.tails ?? []) m.emissiveIntensity = night > 0.3 ? (m.userData.tailLens.blink && (performance.now() % 500) > 330 ? 0.15 : 2.2) * Math.min(1, (night - 0.3) / 0.2) : 0;
}

// Seasons (seasons.js): the time of year turns while you ride or play, a month a day, at night (clock.js), unless the
// settings hold it at one season. year is what the calendar says now; look is the same rounded to a quarter
// of a month, and the land (ground colours, snow, trees) is redrawn only when that changes, a tile a frame.
// On a map in zones.js the season differs from place to place: year is what it is where you are, look.at(x, z) the look of a place
// (look itself is the island's own), lookHere the look where you are.
// ?season=winter (or spring, summer, autumn) or ?month=10.5 (months from 1 March) hold it there, for testing.
const heldYear = () => {
  const m = /[?&]month=([\d.]+)/.exec(location.search)?.[1], name = /[?&]season=(\w+)/.exec(location.search)?.[1];
  return m ? +m : name in HOLD ? HOLD[name] : /[?&]ski\b/.test(location.search) ? HOLD.winter : state.settings.seasons === 'still' ? state.year ?? null : HOLD[state.settings.seasons ?? 'turn'] ?? (HURRY ? monthOn(state.hurry?.step) : null);      // (No Hurry's goes on with the trip.) 'still': a story's, whose month stays where it put it (`month`, playWorld)
};
state.year = heldYear() ?? state.year ?? 7.5;
if (HURRY) world.setSnowline(snowOn(MAP_ID, state.hurry?.step));
let year = seasonAt(state.year, CLIMATE), lookKey = Math.round(state.year * 4) / 4, look = seasonsAt(lookKey), lookHere = look;   // as this island has it (climate.js)
window.setMonth = t => { state.year = t; };   // for poking at from the browser console (months from 1 March)
let crags = null;       // a map's rock faces (crags.js)
let farLand = null;   // the whole island seen from afar (farland.js), once the trees are made
const waterSheets = [], seasonals = [];   // the ponds' surfaces; things to redraw when the look changes (fn(look), or a generator that does it a piece at a time)
setLying((x, z) => look.at(x, z).snow > 0.3);
world.setFrozen(frozenNow(look));   // with the look, so the ponds freeze as the ground is redrawn at the ice's level
// The month turns over in half a minute of the night, maybe with you riding: the redrawing is spread over frames, REDRAW ms in each,
// so none of them waits for the whole island's trees. The first thing in `seasonals` (the ground's colours) is done at once.
const REDRAW = 3;
// In the black of a story that has gone to another month, all of it as fast as it goes, the ground too (updateTiles): it is that month when the light comes up, which waits for turned().
const inBlack = () => (SECOND ? window.second : window.moments?.stage?.S)?.dark > 0.95;
let sceneMonth = null;                  // the month a scene of the repairs is played in, whatever the calendar says (moments.js, `months`); never saved
const turned = () => !redraw && Math.round((sceneMonth ?? state.year) * 4) / 4 === lookKey && ![...tiles].some(([key, t]) => t.look !== lookKey && offTile(...key.split(',').map(Number), bike.x, bike.z) < 150);
let redraw = null, mapSeason = null, mapOld = false;   // the maps are painted once the night's change is done, not at every step of it
function* redrawing(L) { for (const f of seasonals) { const more = f(L); if (more?.next) yield* more; yield; } }
let crossed = false, monthFrom = null, monthNews = null;   // the time of year tonight's change began from; what the morning has to say of it
function seasonNow(dt) {
  const held = heldYear();
  if (state.settings.daynight) {
    const from = monthFrom ?? state.year, turned = turnYear(state);   // every frame, so it knows the hour last seen
    if (held != null) { state.year = held; state.yearTo = monthFrom = null; }
    else if (turned) { monthNews = [monthSays(from, state.year), endsSay(state.year)].filter(Boolean).join(' '); monthFrom = null; }
    else monthFrom = state.yearTo == null ? null : from;
  } else { state.yearTo = monthFrom = null; state.year = held ?? (state.year + dt / (monthMinutes(state.settings) * 60)) % 12; }
  const at = activities.standing() ?? bike, now = sceneMonth ?? state.year;
  year = seasonHere(now, at.x, at.z); if (snowFalls !== null) year = { ...year, snowing: snowFalls };
  const key = Math.round(now * 4) / 4;
  if (key !== lookKey) {
    let said = news(look, seasonAt(key, CLIMATE), CLIMATE);
    if (said?.startsWith('Snow is lying') && skiing.runs().length) said += ' And the lifts have skis out.';
    if (said && !SECOND && !crossed && !(state.settings.daynight && (state.yearTo != null || monthNews))) toast(said, 8);
    crossed = false; lookKey = key; look = seasonsAt(key);
    world.setFrozen(frozenNow(look));
    waterSheets.forEach((w, i) => { w.visible = !world.iced(i); });
    movingWater?.freeze();
    redraw = redrawing(look); redraw.next(); mapOld = true;
  } else if (redraw) {
    const most = inBlack() ? 50 : REDRAW;
    for (const t = performance.now(); redraw && performance.now() - t < most;) if (redraw.next().done) redraw = null;
  } else if (mapOld && state.yearTo == null) { mapOld = false; mapSeason?.(); }
  lookHere = ZONE ? seasonHere(lookKey, at.x, at.z) : look;
  const by = snowYear === null ? 6 : Math.abs(now - snowYear); snowYear = now;
  skiing.standing(at, camera.position, dt, Math.min(by, 12 - by) > 0.3);      // the ski runs' snow and what is built of it; all of it at once where a story or the start of the game has put you in its month
}
let snowYear = null;
// The ski runs' snow has come or gone: what lies about to be found on them is on top of it.
function snowMoved() {
  const o = new THREE.Object3D();
  world.CAPS.forEach(([x, z], i) => { if (!capAt[i] || state.capsGot.includes(i)) return; const [mesh, k] = capAt[i]; o.position.set(x, world.height(x, z) + 0.7, z); o.rotation.y = x; o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); mesh.instanceMatrix.needsUpdate = true; });
  litter.forEach((g, i) => { const l = world.LITTER[i]; g.position.y = world.height(l.x, l.z); });
  boxMesh.show([]); dropSig = '';
}

const flat = color => new THREE.MeshLambertMaterial({ color, flatShading: true });
const box = (w, h, d, color, x, y, z) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  scene.add(m);
  return m;
};

// Ground: 100 m tiles lifted to the terrain height and coloured by surface. The world is too big to
// build at once, so tiles are made as the bike gets near and dropped behind it. Near tiles have 1 m
// cells; far ones 4 m cells (a sixteenth of the triangles) and a skirt hanging 6 m down round the
// edge, so where a coarse tile meets a fine one there is ground, not sky, in the crack.
if (HURRY) sawn(FORKS[MAP_ID], world.DEADFALL, trailState(state).cleared);
applyTrailWork(state);   // the save's trail work into the world (trailwork.js), before any ground is drawn
const TILE = 100, FINE = 200, tiles = new Map();
const groundMat = Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { defines: { WL_GROUND: '' } }), nearGround = groundMaterial();
// How open a spot is to the sky, 0 to 1, from the crowns over it. The sun's shadows only reach a little way round you; this goes in the
// ground's colours (their fourth channel, sky.js WL_GROUND), so woods are shady at any distance and it costs nothing a frame.
const CROWN = [2.6, 3.6, 2.6, 0, 1.3];   // how far out a tree's shade goes, by its kind, a tree of size 1
let crownsBy = null;                     // the trees by 8 m square
function openness(x, z, leaves) {
  const key = (i, j) => i * 8192 + j, i0 = Math.floor(x / 8), j0 = Math.floor(z / 8);
  if (!crownsBy) {
    crownsBy = new Map();
    for (const t of world.TREES) { const k = key(Math.floor(t[0] / 8), Math.floor(t[1] / 8)); if (crownsBy.has(k)) crownsBy.get(k).push(t); else crownsBy.set(k, [t]); }
  }
  let open = 1;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const t of crownsBy.get(key(i, j)) ?? []) {
    const u = ((t[0] - x) ** 2 + (t[1] - z) ** 2) / (CROWN[t[3]] * t[2]) ** 2;
    if (u < 1) open *= 1 - 0.85 * (1 - u) * (t[3] === 1 ? 0.3 + 0.7 * leaves : 1);   // bare branches shade little
  }
  return open;
}
const palette = Object.fromEntries(Object.entries(world.SURFACES).map(([name, s]) => [name, new THREE.Color(s.color)]));
const speckle = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const sum = new THREE.Color();
const LITTER = new THREE.Color(0x7d5a36), MOSS = new THREE.Color(0x5d7a3c), LEDGE = new THREE.Color(0x8c8e89);
// The ground through the year. Grass: green in summer, as it always was in autumn, pale and new in May, straw
// and brown while dormant. Leaf litter: fresh and bright once the leaves come down, dark and matted in spring,
// dull under a summer canopy. Snow lies white on the open ground, packed and greyer on trails, grey slush on
// roads; it comes and goes in patches. Mud season darkens the dirt.
const GRASS = { summer: new THREE.Color(0x5f9a42), autumn: new THREE.Color(world.SURFACES.grass.color), spring: new THREE.Color(0x86b552), parched: new THREE.Color(0xc4ab62), dormant: new THREE.Color(0x9a8f62) };
const OLD_LITTER = new THREE.Color(0x5e4630), SHADE_LITTER = new THREE.Color(0x6a5a38);
const SNOW = new THREE.Color(0xe2e8ef), PACKED = new THREE.Color(0xc9d0d8), SLUSH = new THREE.Color(0x9a9ea4);
const SNOW_ON = { grass: [SNOW, 1], dirt: [PACKED, 0.85], gravel: [PACKED, 0.8], mud: [PACKED, 0.85], rock: [SNOW, 0.7], road: [SLUSH, 0.2], ice: [SNOW, 0.12], water: [SNOW, 0], sand: [SNOW, 0.95], wetsand: [SNOW, 0] };
// Where the winter crews have been (plows.js): gravel shows through on a plowed road, and the ground through what is left on a
// groomed trail, cut out between low banks.
const KEPT_ON = { gravel: [PACKED, 0.25], trail: [PACKED, 0.4] };
const PARCHED = BARE && MAP_ID === 'bridges';      // Old Chainstay in Story mode, where it hasn't rained since April (docs/story-mode.md)
const OWN = PARCHED ? 0.2 : 1;      // how much of a country's own grass shows (biomes.js): parched, it is all one straw
const cellColor = new THREE.Color(), bioGrass = new THREE.Color(), bioFloor = new THREE.Color(), bioGround = new THREE.Color();
function groundLook(look) {
  for (const L of look.all) {
    L.grass = new THREE.Color().copy(GRASS.summer).lerp(GRASS.autumn, L.turn).lerp(GRASS.dormant, 1 - L.leaves).lerp(GRASS.spring, L.fresh * L.leaves);
    if (PARCHED) L.grass.lerp(GRASS.parched, 0.72);
    L.litter = new THREE.Color().copy(SHADE_LITTER).lerp(LITTER, Math.max(L.turn, 1 - L.leaves)).lerp(OLD_LITTER, L.fresh * 0.7);
  }
}
groundLook(look);
seasonals.push(groundLook);

// How far (x, z) is from the edge of the nearest road or gravel road, and of the nearest trail (groundlook.js).
const DITCH = new THREE.Color(0x4f3d2b);
const gapsTo = createGaps([...world.PATHS, ...TROD]), GAPS = {}, NO_GAP = { road: 9, gravel: 9, trail: 9, rock: 9 };
const gapsAt = (x, z, out) => world.untrod(x, z) ? Object.assign(out ?? {}, NO_GAP) : gapsTo(x, z, out);   // no tread on the ground under a bridge
const roadGap = (x, z) => { gapsAt(x, z, GAPS); return Math.min(GAPS.road, GAPS.gravel); };
const trailGap = (x, z) => { gapsAt(x, z, GAPS); return Math.min(GAPS.trail, GAPS.rock); };
// Rock in layers (biomes.js `strata`): `tone` is what shows at a spot, and slickrock wears it faintly. A line carved in it (world.js carveRock)
// is worn pale down its middle, and its banks are striped along the bend, so you read the next one as you come to it.
const layer = [0, 0, 0], tone = new THREE.Color(), toneUp = new THREE.Color(), WORN = new THREE.Color(0xe3b08a);
const strataTone = (bio, x, y, z, thick) => { strataAt(bio, x, y, z, thick, layer); return tone.setHex(layer[0]).lerp(toneUp.setHex(layer[1]), layer[2]); };
function slickrock(bio, much, x, y, z, out) {
  out.lerp(strataTone(bio, x, y, z, 1.5), 0.45 * much);
  const cut = world.CUTS.length && world.carvedAt(x, z);
  if (!cut) return;
  const [d, up] = cut, bank = Math.min(1, up * 1.5);
  // (the ground is drawn from a point a metre: a stripe under two metres wide, or with a hard edge, would come out as a saw)
  const band = (at, wide) => Math.max(0, 1 - Math.abs(d - at) / wide);
  out.lerp(WORN, 0.8 * Math.min(1, Math.max(0, 2.6 - d)));
  if (bank > 0.05) out.lerp(tone.setHex(bio.strata[2]), 0.95 * bank * Math.min(1, band(3.7, 2.2) * 1.5)).lerp(tone.setHex(bio.strata[3]), 0.9 * bank * Math.min(1, band(6.4, 2) * 1.5)).lerp(tone.setHex(bio.strata[6]), 0.7 * bank * band(9, 2));
}
// The far land's ground at (x, z) (farland.js), as tileSteps colours it but by what lies round about, so a trail or a road is not a
// dot of its own there.
const farTint = new THREE.Color(), NARROW = new Set(['dirt', 'mud', 'gravel', 'road']);
function landTint(x, z, y, out, steep = 0) {
  let name = world.surfaceAt(x, z);
  if (NARROW.has(name) && !(world.surfaceAt(x + 9, z + 4) === name && world.surfaceAt(x - 9, z - 4) === name && world.surfaceAt(x - 4, z + 9) === name)) name = 'grass';
  const [bio, much] = groundAt(x, z, y), L = look.at(x, z), m = much * (0.9 - 0.25 * (1 - L.leaves));
  const wall = steep > 0.6 && much > 0.5 && !!bio?.strata;
  if (wall) out.copy(strataTone(bio, x, y, z, 9));
  else if (name === 'grass') {
    const open = !world.woodsAt(x, z);
    out.copy(open ? L.grass : L.litter);
    const own = open ? bio?.grass : bio?.floor;
    if (own != null) out.lerp(farTint.setHex(own), open ? m * OWN : m);
  } else {
    out.copy(palette[name]);
    if (bio && bio[name] != null) out.lerp(farTint.setHex(bio[name]), much);
    if (bio?.slick && name === 'rock') sandstone(x, z, y, 9, out, much);
    if (name === 'rock' && bio?.strata) slickrock(bio, much, x, y, z, out);
  }
  const drift = Math.max(0, Math.min(1, Math.max(L.snow, world.capAt(x, z)) * 1.6 - 0.6 * speckle(x * 0.21, z * 0.19)));
  if (drift > 0) { const [white, k] = SNOW_ON[name]; out.lerp(white, drift * k); }
  return wall;
}
const PAVING = 0xb9b2a0;               // a square's stone (world.js PLAZAS)
// A step at a time (a row of its corners, its plants, its flowers), so a tile can be made over a few frames (workOn, below).
function* tileSteps(tx, tz, cell) {
  if (cell === 1) return yield* nearSteps(tx, tz);
  const skirt = cell, n = TILE / cell + 2, size = TILE + 2 * skirt;
  const geo = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2).translate(tx + TILE / 2, 0, tz + TILE / 2);
  geo.deleteAttribute('uv');
  const pos = geo.attributes.position, colors = new Float32Array(pos.count * 4), d = cell / 4;
  for (let i = 0; i < pos.count; i++) {
    if (i % (n + 1) === 0) yield;
    let x = pos.getX(i), z = pos.getZ(i);
    let edge = x < tx || x > tx + TILE || z < tz || z > tz + TILE;   // a skirt vertex: under the tile's edge
    // Out on a frozen pond the skirt's dark wall showed through as lines along the tile edges: there, where the
    // ice is flat and goes on past the edge, the skirt lies out flat over the next tile's ice instead.
    if (edge && world.isFrozen() && world.surfaceAt(x, z) === 'ice' && world.surfaceAt(Math.min(tx + TILE, Math.max(tx, x)), Math.min(tz + TILE, Math.max(tz, z))) === 'ice') edge = false;
    else if (edge) { x = Math.min(tx + TILE, Math.max(tx, x)); z = Math.min(tz + TILE, Math.max(tz, z)); pos.setX(i, x); pos.setZ(i, z); }
    pos.setY(i, world.height(x, z, false) - (edge ? 6 : 0) - (world.CITY ? world.CITY.sunk(x, z) * 2 : 0) - (world.PARKS ? world.PARKS.sunk(x, z, cell) : 0) - world.roadSunk(x, z, cell));   // the ground, under any bridge deck
    // Average the four surface cells around each corner so path edges blend instead of zigzagging.
    // Plain ground is green only in meadows; in the woods it is leaf litter with patches of moss.
    sum.setRGB(0, 0, 0);
    const L = look.at(x, z);
    let floor = speckle(x * 0.31, z * 0.27) > 0.82 ? MOSS : L.litter, grass = L.grass;
    // A biome's own ground (biomes.js): its meadow and forest-floor colours come in toward its middle. Dormant grass still shows a little.
    const [bio, much] = groundAt(x, z, pos.getY(i));
    if (bio) {
      const m = much * (0.9 - 0.25 * (1 - L.leaves));
      if (bio.grass != null) grass = bioGrass.setHex(bio.grass).lerp(L.grass, 1 - m * OWN);
      if (bio.floor != null) floor = bioFloor.setHex(bio.floor).lerp(floor, 1 - m * 0.9);
    }
    const drift = Math.max(0, Math.min(1, Math.max(L.snow, world.capAt(x, z)) * 1.6 - 0.6 * speckle(x * 0.21, z * 0.19)));   // patchy as it comes and goes
    for (const ox of [-d, d]) for (const oz of [-d, d]) {
      const on = world.surfaceAt(x + ox, z + oz), name = world.TIDE && on === 'water' ? 'wetsand' : world.lakeBed(x + ox, z + oz) ? 'dirt' : on;   // the tide leaves the sea floor bare
      cellColor.copy(name === 'grass' ? (world.openAt(x + ox, z + oz) ? grass : floor) : palette[name]);
      if (name === 'road' && world.PLAZAS.length && world.pavedAt(x + ox, z + oz)) cellColor.setHex(PAVING);
      if (bio && name !== 'grass' && bio[name] != null) cellColor.lerp(bioGround.setHex(bio[name]), much);   // a biome's own sand, lava or cinder (Volcano Isle)
      if ((name === 'dirt' || name === 'mud') && L.mud > 0) cellColor.multiplyScalar(1 - 0.25 * L.mud);
      if (drift > 0) { const [white, k] = (name === 'gravel' || name === 'dirt' || name === 'mud' || name === 'rock') && KEPT_ON[keptAt(x + ox, z + oz)] || SNOW_ON[name]; cellColor.lerp(white, drift * k); }
      sum.add(cellColor);
    }
    if (bio?.slick && !drift && world.surfaceAt(x, z) === 'rock') { sum.multiplyScalar(0.25); sandstone(x, z, pos.getY(i) + (edge ? 6 : 0), trailGap(x, z), sum, much).multiplyScalar(4); }   // bare sandstone, in its beds (slickrock.js)
    sum.multiplyScalar(0.25);
    if (bio?.strata && drift < 0.5 && world.surfaceAt(x, z) === 'rock') slickrock(bio, much, x, pos.getY(i), z, sum);
    sum.multiplyScalar(0.85 + 0.3 * speckle(x, z)).toArray(colors, i * 4);
    colors[i * 4 + 3] = openness(x, z, L.leaves);
  }
  // Where the ground is steep, bare rock shows through: the Fells is all ledges. (Not on a bike park's berms: they are dirt.)
  const row = n + 1;
  yield;
  for (let i = 0; i < pos.count - row - 1; i++) {
    const steep = Math.max(Math.abs(pos.getY(i + 1) - pos.getY(i)), Math.abs(pos.getY(i + row) - pos.getY(i))) / cell;
    const own = HOME?.ledge ?? world.LEDGE, bare = own ? own.from + (own.to - own.from) * speckle(pos.getX(i) * 0.13, pos.getZ(i) * 0.13) : 0.42;
    const striped = !own && steep > 0.34 && i % row < n && groundAt(pos.getX(i), pos.getZ(i), pos.getY(i))[0];
    if (striped && striped.strata) { sum.fromArray(colors, i * 4).lerp(strataTone(striped, pos.getX(i), pos.getY(i), pos.getZ(i), 3).multiplyScalar(0.9 + 0.2 * speckle(pos.getX(i), pos.getZ(i))), Math.min(1, (steep - 0.34) * 5)).toArray(colors, i * 4); continue; }
    if (steep <= bare || i % row >= n || (world.BERMS.length && world.bermLift(pos.getX(i), pos.getZ(i)) > 0.05)) continue;
    const slick = groundAt(pos.getX(i), pos.getZ(i), pos.getY(i))[0]?.slick;   // (sandstone shows its beds on a cliff too)
    sum.fromArray(colors, i * 4).lerp(slick ? bioGround.setHex(0x9c5f48) : own ? bioGround.setHex(own.hex) : LEDGE, Math.min(slick ? 0.45 : 1, (steep - bare) * 6)).toArray(colors, i * 4);
  }
  if (nearSky(tx, tz, tx + TILE, tz + TILE)) geo.setIndex(float(geo.index.array, pos.array));   // Topcap hangs in the air
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  const tile = new THREE.Mesh(geo, groundMat);
  tile.receiveShadow = true;
  tile.layers.enable(MIRROR);   // seen in a pond's reflection (looks.js); its plants are not
  tile.cell = cell;
  tile.look = lookKey;
  scene.add(tile);
  return tile;
}
// A near tile: 1 m squares, its colours in layers with sharp edges between them (groundlook.js).
const pick = new THREE.Color(), hue = new THREE.Color(), stony = new THREE.Color();
const LOOSE = new Set(['sand', 'wetsand', 'water', 'ice']);
// Does surface s at a point with gaps g lie there by itself (a beach, a car park, slickrock), or is it the path's own?
const lies = (s, g) => s !== 'grass' && (s === 'road' ? g.road : s === 'gravel' ? g.gravel : s === 'dirt' || s === 'mud' ? g.trail : 9) >= 1.5;
// A path over a beach or slickrock was laid with a strip of grass down each side (world.js): what lies past the strip is drawn there.
const besideAt = (x, z, name) => {
  for (const r of [2, 3.5]) for (let a = 0; a < 8; a++) {
    const px = x + r * Math.cos(a * 0.785), pz = z + r * Math.sin(a * 0.785), s = world.surfaceAt(px, pz);
    if (s !== 'sand' && s !== 'gravel' && s !== 'rock' && s !== name) continue;
    const g = gapsAt(px, pz);
    if (lies(s, g) && (s !== 'rock' || g.rock > 0.5)) return s;
  }
  return null;
};
function* nearSteps(tx, tz) {
  const n = TILE, row = n + 1, W = n + 5, count = row * row, at = (i, j) => (j + 2) * W + i + 2;   // points, and two more all round to look over the edge
  const geo = new THREE.PlaneGeometry(TILE, TILE, n, n).rotateX(-Math.PI / 2).translate(tx + TILE / 2, 0, tz + TILE / 2);
  geo.deleteAttribute('uv');
  const pos = geo.attributes.position, normal = geo.attributes.normal, colors = new Float32Array(count * 4), layers = layersFor(count);
  // What lies at each point: its height, its surface, how far it is from each kind of path; then how much of each thing lies round about it.
  const high = new Float32Array(W * W), what = new Array(W * W), gaps = new Array(W * W), open = new Uint8Array(W * W), bare = new Uint8Array(W * W), steep = new Float32Array(W * W);
  for (let j = -2; j <= n + 2; j++) {
    for (let i = -2; i <= n + 2; i++) {
      const x = tx + i, z = tz + j, k = at(i, j);
      high[k] = world.height(x, z, false);   // the ground, under any bridge deck
      if (Math.min(i, j) < -1 || Math.max(i, j) > n + 1) continue;
      const on = world.surfaceAt(x, z), name = world.TIDE && on === 'water' ? 'wetsand' : world.lakeBed(x, z) ? 'dirt' : on, g = gaps[k] = gapsAt(x, z);   // the tide leaves the sea floor bare
      what[k] = name;
      const rim = !lies(name, g) && Math.min(g.road, g.gravel, g.trail), past = rim > -1.2 && rim < 3 ? besideAt(x, z, name) : null;
      if (past) what[k] = past;
      if (LOOSE.has(name)) g.trail = Math.max(g.trail, 0.6);                                                 // a trail over sand is sand
      if (name === 'water' || name === 'ice') { g.gravel = Math.max(g.gravel, 0.6); g.road = Math.max(g.road, 0.6); }
      if (name === 'road' && world.PLAZAS.length && world.pavedAt(x, z)) { what[k] = 'paving'; g.road = g.gravel = g.trail = 9; }
      open[k] = world.openAt(x, z) ? 1 : 0;
      // Bare ground: rock, sand, a square's stone, a yard: whatever is neither growing nor the path that is drawn by its distance.
      bare[k] = past || lies(what[k], g) ? 1 : 0;
    }
    if (j % 2) yield;
  }
  const own = HOME?.ledge ?? world.LEDGE;
  for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) {
    const k = at(i, j);
    // The rim of a path over rock laid in grass is drawn by its distance too. (Where all is rock there is no rim.)
    if (what[k] === 'rock' && gaps[k].rock <= 0) for (const o of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) if (what[k + o] === 'grass') bare[k] = 0;
    steep[k] = Math.max(Math.abs(high[k + 1] - high[k - 1]), Math.abs(high[k + W] - high[k - W])) / 2;
  }
  yield;
  const round = (f, k) => (4 * f[k] + 2 * (f[k - 1] + f[k + 1] + f[k - W] + f[k + W]) + f[k - W - 1] + f[k - W + 1] + f[k + W - 1] + f[k + W + 1]) / 16;
  for (let j = 0; j <= n; j++) {
    yield;
    for (let i = 0; i <= n; i++) {
      const x = tx + i, z = tz + j, k = at(i, j), v = j * row + i, y = high[k], g = gaps[k], name = what[k], L = look.at(x, z);
      const [bio, much] = groundAt(x, z, y), tone = 0.95 + 0.1 * speckle(x, z);
      const drift = Math.max(0, Math.min(1, Math.max(L.snow, world.capAt(x, z)) * 1.6 - 0.6 * speckle(x * 0.21, z * 0.19)));   // patchy as it comes and goes
      const kept = drift > 0 ? KEPT_ON[keptAt(x, z)] : null;
      // A surface's colour here, as the country and the season have it.
      const dye = (kind, out) => {
        if (kind === 'paving') return out.setHex(PAVING).lerp(SLUSH, drift * 0.2);
        out.copy(palette[kind]);
        if (bio && bio[kind] != null) out.lerp(bioGround.setHex(bio[kind]), much);   // a biome's own sand, lava or cinder (Volcano Isle)
        if ((kind === 'dirt' || kind === 'mud') && L.mud > 0) out.multiplyScalar(1 - 0.25 * L.mud);
        if (drift > 0) { const [white, m] = (kind === 'gravel' || kind === 'dirt' || kind === 'mud' || kind === 'rock') && kept || SNOW_ON[kind]; out.lerp(white, drift * m); }
        return out;
      };
      // The woods' floor under everything: leaf litter with patches of moss; and the meadow over it where the sky is open.
      // A biome's own ground (biomes.js) comes in toward its middle. Dormant grass still shows a little.
      const m = much * (0.9 - 0.25 * (1 - L.leaves));
      sum.copy(speckle(x * 0.31, z * 0.27) > 0.82 ? MOSS : L.litter); hue.copy(L.grass);
      if (bio?.floor != null) sum.lerp(bioFloor.setHex(bio.floor), m * 0.9);
      if (bio?.grass != null) hue.lerp(bioGrass.setHex(bio.grass), m * OWN);
      if (drift > 0) { sum.lerp(SNOW, drift); hue.lerp(SNOW, drift); }
      // A road's edge (Finn, 2026-12-20: "a clear edge to it could be kind of cool"): beside a road or a gravel road the grass dips
      // into a shallow ditch. Looks only: the bike rides world.height, 20 cm over its bottom. In winter the plow has filled it: a low
      // bank of thrown-up snow (plows.js), and beside a groomed trail the snow the groomer has thrown to the side.
      const gap = Math.min(g.road, g.gravel), dip = name === 'grass' && gap > 0.2 && gap < 2 ? Math.min(1, (gap - 0.2) / 0.6, (2 - gap) / 0.7) : 0;
      let up = y;
      const combed = drift > 0 && (dip || g.trail < 1.4) && onRun(x, z);   // a ski run goes over it: smoothed off
      if (dip && !combed) up += dip * (0.5 * Math.min(1, drift) - 0.27 * world.VERGE);
      if (dip) { const cut = 0.55 * dip * world.VERGE; sum.lerp(DITCH, cut * (1 - drift)); hue.lerp(DITCH, cut * (1 - drift)); }
      else if (drift > 0 && !combed && name === 'grass' && g.trail > 0.2 && g.trail < 1.4 && keptAt(x, z, 1) === 'trail') up += 0.16 * drift;
      if (world.PARKS) up -= world.PARKS.sunk(x, z, 1);                  // and under a skatepark's (parkMesh.js)
      up -= world.roadSunk(x, z, 1);                                     // and under the roads round Topmount (toproadMesh.js)
      if (world.CITY) up -= world.CITY.sunk(x, z);                       // under a city's own sheet (squareMesh.js)
      pos.setY(v, up);
      sum.multiplyScalar(tone).toArray(colors, v * 4);
      colors[v * 4 + 3] = openness(x, z, L.leaves);
      layers.set('meadow', v, hue.multiplyScalar(tone), 4 * round(open, k) - 2);
      // Bare ground, its colour carried a point past its edge so that the edge has it on both sides.
      let much4 = 4 * round(bare, k) - 2;
      if (g.rock < 2) much4 = Math.max(much4, -g.rock);
      if (much4 > -2) {
        let kind = bare[k] ? name : null;
        for (let b = -1; !kind && b <= 1; b++) for (let a = -1; !kind && a <= 1; a++) if (bare[k + b * W + a]) kind = what[k + b * W + a];
        dye(kind ??= 'rock', pick);
        if (kind === 'rock' && bio?.slick && !drift) sandstone(x, z, y, Math.min(g.trail, g.rock), pick, much);   // bare sandstone, in its beds (slickrock.js)
        if (kind === 'rock' && bio?.strata && drift < 0.5) slickrock(bio, much, x, y, z, pick);
        layers.set('bare', v, pick.multiplyScalar(tone), much4);
      } else layers.set('bare', v, sum, -2);
      // Where the ground is steep, bare rock shows through: the Fells is all ledges. (Not on a bike park's berms: they are dirt.)
      const from = own ? own.from + (own.to - own.from) * speckle(x * 0.13, z * 0.13) : bio?.strata ? 0.38 : 0.44, sheer = round(steep, k);
      let inside = Math.max(-2, Math.min(2, (sheer - from) * 12));
      if (inside > -2 && world.BERMS.length && world.bermLift(x, z) > 0.05) inside = -2;
      if (inside > -2) {
        if (!own && bio?.strata) stony.copy(strataTone(bio, x, y, z, 3));
        else if (bio?.slick) stony.copy(much4 > 0 ? pick : hue).lerp(bioGround.setHex(0x9c5f48), 0.45);   // (sandstone shows its beds on a cliff too)
        else stony.copy(own ? bioGround.setHex(own.hex) : LEDGE);
      } else stony.copy(sum);
      layers.set('ledge', v, stony, inside);
      layers.set('trail', v, g.trail < 3 ? dye(name === 'mud' ? 'mud' : 'dirt', pick).multiplyScalar(tone) : sum, -g.trail);
      layers.set('gravel', v, g.gravel < 3 ? dye('gravel', pick).multiplyScalar(tone) : sum, -g.gravel);
      layers.set('road', v, g.road < 3 ? dye('road', pick) : sum, -g.road);
      // The way the land leans, smoothed: roads and trails are lit by it, so they aren't quilted (everything else is lit by its flat faces).
      const nx = high[k - 1] - high[k + 1], nz = high[k - W] - high[k + W], long = Math.hypot(nx, 2, nz);
      normal.setXYZ(v, nx / long, 2 / long, nz / long);
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
  layers.onto(geo);
  plainer(geo, coarseIndex(n));   // for a pond's reflection
  if (nearSky(tx, tz, tx + TILE, tz + TILE)) geo.setIndex(float(geo.index.array, pos.array));
  const tile = new THREE.Mesh(geo, nearGround);
  tile.receiveShadow = true;
  tile.layers.enable(MIRROR);   // seen in a pond's reflection (looks.js); its plants are not
  tile.cell = 1;
  tile.look = lookKey;
  yield;
  const plants = (yield* plantsFor(tx, tz, TILE, look));   // ferns, shrubs, flowers, cacti, toadstools: on near tiles only, as the season has them
  if (plants) tile.add(plants);
  yield;
  const flowers = flowersFor(tx, tz, TILE, look.at(tx + TILE / 2, tz + TILE / 2), biomeAt);   // and the season's wildflowers, by the country they grow in (flowers.js)
  if (flowers) tile.add(flowers);
  scene.add(tile);
  return tile;
}
// Works on a tile until it is made (returned) or `ms` have gone by (null).
function workOn(steps, ms) {
  const until = performance.now() + ms, up = world.feetAt(-1e9);   // drawn as the ground is under a bridge over a gap (world.js feetAt), wherever you are
  let s;
  do s = steps.next(); while (!s.done && performance.now() < until);
  world.feetAt(up);
  return s.done ? s.value : null;
}

// Makes every missing tile within 60 m at once (the bike needs ground under it), and the fine one where you are or within 20 m, and works on one other for `TILE_MS` a frame,
// the old one showing until it is ready: a fine tile at one go was the longest hitch there was while riding. Fine cells go out to
// FINE, and FINE + 40 for a tile that has them already, so one on the line is not made back and forth; from the air that is
// measured from the camera's height, so flying over a wood makes none of its ferns. Past MID the cells are coarser still.
// Tiles are made AHEAD of where the view ends, and the view waits for them (`groundTo`, reach.js), the far land (farland.js)
// showing till then: nothing is seen to appear. What to do is worked out again only after 4 m or a change.
const TILE_MS = 3, MID = 700, AHEAD = 70;
let making = null;                     // the tile being made: { key, cell, look, steps }
let tileJobs = [], scanned = null;        // tiles to make, the most wanted first, and what that was worked out for
function scanTiles(x, z, up, R) {
  tileJobs = [];
  let nearest = Infinity;
  const out = UNIT * view() + 40;
  for (const [key, tile] of tiles) {
    const [tx, tz] = key.split(',').map(Number);
    if (offTile(tx, tz, x, z) > R + 100) { dropTile(tile); tiles.delete(key); }
  }
  // (Whole hundreds always. Counted from the map's edge, on maps 50 m off a hundred, they shifted half a tile as the edge came in range,
  // and coarse ground lay over the near ground.)
  for (let tz = Math.floor(Math.max(-world.HALF, z - R) / TILE) * TILE; tz <= z + R && tz < world.HALF; tz += TILE) {
    for (let tx = Math.floor(Math.max(-world.HALF, x - R) / TILE) * TILE; tx <= x + R && tx < world.HALF; tx += TILE) {
      const off = offTile(tx, tz, x, z);
      if (off > R) continue;
      const key = `${tx},${tz}`, old = tiles.get(key), have = old?.cell, far = Math.hypot(tx + TILE / 2 - x, tz + TILE / 2 - z, up);
      const cell = far < FINE || (have === 1 && far < FINE + 40) ? 1 : far < MID || (have === 4 && far < MID + 80) ? 4 : 10;
      if (old) for (const c of old.children) { c.visible = far < 175; thin(c, far); }   // the plants are small: past this the fog has them anyway
      if (!have) nearest = Math.min(nearest, off);
      if (have !== cell || old.look !== lookKey) tileJobs.push({ key, tx, tz, cell, have, now: off < (have ? 20 : 60) && (!have || cell === 1 && have !== 1), soon: far < 160 && cell === 1 && have !== 1, rank: have || off > out ? far : far - 1e5 });   // or drawn for another time of year
    }
  }
  tileJobs.sort((a, b) => a.rank - b.rank);
  groundTo = nearest;
}
const offTile = (tx, tz, x, z) => Math.hypot(Math.max(tx - x, 0, x - tx - TILE), Math.max(tz - z, 0, z - tz - TILE));
function dropTile(tile) { scene.remove(tile); tile.geometry.dispose(); for (const c of tile.children) c.geometry.dispose(); }
// ms: how long it may work on what isn't wanted at once. True while some of what is wanted in view, or some of the fine ground, isn't made.
function updateTiles(x, z, ms = 0) {
  const R = UNIT * seeing.most + AHEAD, by = Math.hypot(camera.position.x - x, camera.position.z - z), high = by < 40 ? camera.position.y - world.height(x, z) : 0, up = high > 25 ? high : 0;
  const S = scanned;
  if (!S || Math.hypot(x - S.x, z - S.z) > 4 || Math.abs(up - S.up) > 10 || S.R !== R || S.look !== lookKey) { scanTiles(x, z, up, R); scanned = { x, z, up, R, look: lookKey }; }
  if (!tileJobs.length) return false;
  const build = (j, ms) => {
    if (making?.key !== j.key || making.cell !== j.cell || making.look !== lookKey) making = { key: j.key, cell: j.cell, look: lookKey, steps: tileSteps(j.tx, j.tz, j.cell) };
    const tile = workOn(making.steps, ms);
    if (!tile) return false;
    making = null;
    const old = tiles.get(j.key);
    if (old) dropTile(old);
    tiles.set(j.key, tile);
    return true;
  };
  let made = false;
  for (const j of tileJobs) if (j.now) made = build(j, Infinity) || made;
  // The one begun is finished first; then as many more as there is time for. A new place, with little round it yet, gets more.
  const until = performance.now() + (ms || (inBlack() ? 50 : (groundTo < UNIT * BASE || tileJobs.some(j => j.soon) ? 3 : 1) * TILE_MS));
  for (let rest = tileJobs.filter(j => !j.now), left; rest.length && (left = until - performance.now()) > 0;) {
    const j = rest.find(j => j.key === making?.key) ?? rest[0];
    if (!build(j, left)) break;
    made = true; rest = rest.filter(o => o !== j);
  }
  if (made) scanned = null;
  return groundTo < UNIT * seeing.most || tileJobs.some(j => j.cell === 1 && tiles.get(j.key)?.cell !== 1);
}

// Drops the tiles within r of (x, z), after the ground there has changed (trail work); updateTiles makes them again.
function retile(x, z, r) {
  making = scanned = null;
  for (const [key, tile] of tiles) {
    const [tx, tz] = key.split(',').map(Number);
    if (x + r < tx || x - r > tx + TILE || z + r < tz || z - r > tz + TILE) continue;
    dropTile(tile); tiles.delete(key);
  }
  updateTiles(bike.x, bike.z);
}

// Meadow grass near the camera (meadow.js), clear of everything built, played or lying about to be found.
{
  const wide = (cx, cz, w, d, m) => [cx, cz, Math.hypot(w, d) / 2 + m], keep = golfKeep().map(([x, z, r]) => [x, z, r === 16 ? 8 : r]);
  for (const b of world.BUILDINGS) keep.push(wide(b.x, b.z, b.w, b.d, 2.5));
  keep.push([world.GARAGE.x, world.GARAGE.z, 14], [world.RULER.x, world.RULER.z, 2]);
  for (const p of PATCHES) keep.push([p.x, p.z, 0.9]);   // nothing worth picking is lost in tall grass (forage.js)
  for (const B of world.BOGS) for (let u = B.d / 2 - B.w / 2; u <= B.w / 2 - B.d / 2 + 4; u += 4) keep.push([B.x + Math.sin(B.a ?? 0) * u, B.z + Math.cos(B.a ?? 0) * u, B.d / 2 + 2]);   // the cranberry beds
  for (const F of FIELDS) for (let u = -F.c.hx; u <= F.c.hx; u += 6) for (let v = -F.c.hz; v <= F.c.hz; v += 5) keep.push([...toWorld(F, u, v), 5]);   // the paintball fields are mown
  keep.push(...world.MOWN); if (HURRY) keep.push(...HURRY_MOWN[MAP_ID] ?? []);
  keep.push(...ART.mown);
  meadow = createMeadow(scene, { keep, gap: (x, z) => Math.min(roadGap(x, z), trailGap(x, z)), tint: landTint });
}

// Water: each pond and reservoir is a flat sheet in the shape of its real shoreline.
{
  const mat = skyThings.water;   // mirrors the sky, ripples in the wind, glitters under the sun (sky.js)
  for (const w of world.WATERS) {
    const shape = new THREE.Shape();
    for (let i = 0; i < w.p.length; i += 2) i ? shape.lineTo(w.p[i], w.p[i + 1]) : shape.moveTo(w.p[i], w.p[i + 1]);
    const sheet = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(Math.PI / 2), mat);
    sheet.position.y = w.y - SURFACE;
    sheet.userData.far = bigWater(w);   // lakes and the sea show from afar
    sheet.visible = !world.iced(waterSheets.length);   // frozen, the ground is drawn at the ice's level in its colour instead
    waterSheets.push(sheet);
    scene.add(sheet);
  }
  movingWater = createMovingWater(scene);
  movingWater.freeze();
  plainly = renderer.render.bind(renderer);   // with no pond's picture drawn first: for the mirrors (artMirror.js)
  mirrors = reflections(renderer, scene, camera, waterSheets, mat, () => state.settings.reflections !== false, () => farLand, [hemi, sun, headlamp, wornLamp], world.height, world.BUILDINGS);   // ponds mirror their shores (looks.js)
  for (const light of [hemi, sun, headlamp, wornLamp]) light.layers.enable(MIRROR);   // three lights only what a camera's layers see
}

// Trees and undergrowth, in 250 m blocks so that blocks out of view are skipped. Pines are a trunk
// and a tall cone; broadleaf trees a trunk, a few bare branches and a round crown; bushes a low blob.
// Through the year (seasons.js) the crowns change: pale new green in May, deep green in summer, gold, rust
// and some green still in October, shrinking away to bare branches in November and back in May. Each tree
// turns and drops its leaves at its own time. Snow dusts the pines and buries the bushes.
let fellTreeMesh = () => false;   // set in the block below: a tree felled with the axe (activities.js)
{
  const BLOCK = 250, blocks = new Map();
  const blockOf = (x, z) => {
    const key = `${Math.floor(x / BLOCK)},${Math.floor(z / BLOCK)}`;
    if (!blocks.has(key)) blocks.set(key, { pines: [], leafy: [], bushes: [], palms: [], cacti: [], cypress: [], parasols: [], joshuas: [] });
    return blocks.get(key);
  };
  for (const t of world.TREES) blockOf(t[0], t[1])[t[3] === 4 ? 'cypress' : t[3] === 3 ? 'cacti' : t[3] === 2 ? 'palms' : KINDS_OF_TREE[treeOf(t)].form === 'joshua' ? 'joshuas' : t[3] ? 'leafy' : KINDS_OF_TREE[treeOf(t)].parasol ? 'parasols' : 'pines'].push(t);
  for (const b of world.BUSHES) blockOf(b[0], b[1]).bushes.push(b);
  // Bare branches: five limbs out and up from high on the trunk, and a short leader, all inside the crown.
  const limbs = [], blades = [];   // blades: the same limbs as flat slivers, for trees far off
  const blade = len => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.09, 0, 0, 0.09, 0, 0, 0, len, 0, 0.09, 0, 0, -0.09, 0, 0, 0, len, 0], 3));
  for (let k = 0; k < 5; k++) {
    const a = k * 1.257 + 0.3, tilt = 0.75 + 0.12 * (k % 3), len = 2.1 + 0.25 * (k % 2), y0 = 4.6 + 0.35 * k;
    limbs.push(new THREE.CylinderGeometry(0.03, 0.07, len, 4, 1, true).translate(0, len / 2, 0).rotateZ(tilt).rotateY(a).translate(0, y0, 0).toNonIndexed());
    blades.push(blade(len).rotateZ(tilt).rotateY(a).translate(0, y0, 0));
  }
  limbs.push(new THREE.CylinderGeometry(0.02, 0.06, 2.2, 4, 1, true).translate(0, 7.6, 0).toNonIndexed());
  const branchShape = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) branchShape.setAttribute(name, new THREE.Float32BufferAttribute(limbs.flatMap(g => [...g.attributes[name].array]), 3));
  // A palm (Four Winds' islands and beaches): a leaning trunk and eight fronds drooping from its top.
  const lean = 0.12, palmTop = [Math.sin(lean) * 7.2, Math.cos(lean) * 7.2];
  const fronds = [];
  for (let k = 0; k < 8; k++) fronds.push(new THREE.BoxGeometry(0.55, 0.05, 3.1).translate(0, 0, 1.55).rotateX(0.32 + 0.12 * (k % 3)).rotateY(k * 0.785 + 0.2).translate(palmTop[0], palmTop[1], 0).toNonIndexed());
  fronds.push(new THREE.IcosahedronGeometry(0.35, 0).translate(palmTop[0], palmTop[1] - 0.1, 0).toNonIndexed());
  const frondShape = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) frondShape.setAttribute(name, new THREE.Float32BufferAttribute(fronds.flatMap(g => [...g.attributes[name].array]), 3));
  // A saguaro (Four Winds' Slickrock): a ribbed column with two arms that go out and then up. All crown, no bark.
  const cactus = [new THREE.CylinderGeometry(0.3, 0.34, 5.2, 7).translate(0, 2.6, 0), new THREE.SphereGeometry(0.3, 7, 3, 0, 6.283, 0, 1.571).translate(0, 5.2, 0)];
  for (const [side, y, up] of [[1, 2.3, 1.9], [-1, 3.0, 1.4]]) cactus.push(
    new THREE.CylinderGeometry(0.19, 0.19, 0.9, 6).rotateZ(1.571).translate(side * 0.6, y, 0),
    new THREE.CylinderGeometry(0.19, 0.2, up, 6).translate(side * 1.0, y + up / 2 - 0.1, 0),
    new THREE.SphereGeometry(0.19, 6, 3, 0, 6.283, 0, 1.571).translate(side * 1.0, y + up - 0.1, 0));
  const cactusShape = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) cactusShape.setAttribute(name, new THREE.Float32BufferAttribute(cactus.flatMap(g => [...g.toNonIndexed().attributes[name].array]), 3));
  const faced = g => (g.computeVertexNormals(), g);
  const shapes = {
    cacti: [null, cactusShape],
    palms: [new THREE.CylinderGeometry(0.13, 0.22, 7.4, 6).translate(0, 3.7, 0).rotateZ(-lean), frondShape],
    pines: [new THREE.CylinderGeometry(0.15, 0.27, 3.4, 5, 1, true).translate(0, 1.7, 0), new THREE.ConeGeometry(1.5, 6.4, 7).translate(0, 5.9, 0)],
    leafy: [new THREE.CylinderGeometry(0.1, 0.2, 6.6, 5, 1, true).translate(0, 3.3, 0), new THREE.IcosahedronGeometry(1, 0).scale(2.5, 2.1, 2.5).translate(0, 7.7, 0)],   // tall thin trunks, canopy overhead
    joshuas: [new THREE.CylinderGeometry(0.17, 0.3, 6.4, 5, 1, true).translate(0, 3.2, 0), faced(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(FISTS.flatMap(([x, y, z, r]) => [...new THREE.OctahedronGeometry(r, 0).scale(1, 1.15, 1).rotateY(x).translate(x, y, z).attributes.position.array]), 3)))],
    parasols: [new THREE.CylinderGeometry(0.13, 0.26, PARASOL.stem, 5, 1, true).translate(0, PARASOL.stem / 2, 0), new THREE.IcosahedronGeometry(1, 0).scale(PARASOL.wide, PARASOL.tall, PARASOL.wide).translate(0, PARASOL.y, 0)],   // pines with a flat top (flora.js)
    bushes: [null, new THREE.IcosahedronGeometry(0.6, 0).scale(1, 0.7, 1).translate(0, 0.3, 0)],
    // A cypress (planted tree kind 4, Strade Bianche): a short trunk and a tall, narrow flame of a crown, fattest a third of the way up.
    cypress: [new THREE.CylinderGeometry(0.1, 0.18, 1.6, 5).translate(0, 0.8, 0), new THREE.LatheGeometry([[0, 0.9], [0.62, 1.6], [0.82, 3.6], [0.7, 6.4], [0.38, 8.8], [0, 10.2]].map(([r, y]) => new THREE.Vector2(r, y)), 7)],
  };
  for (const [trunk] of Object.values(shapes)) if (trunk) plainer(trunk, new THREE.BufferAttribute(trunk.index.array.slice(0, trunk.groups[0].count), 1));   // a trunk's sides alone, for a pond's reflection
  const bark = Object.assign(flat(0x5f4630), { defines: { WL_SWAY: '', WL_TREE: '' } }), white = Object.assign(flat(0xffffff), { defines: { LEAFY: '', WL_SWAY: '', WL_TREE: '' } });   // LEAFY: crowns let the sun through from behind (sky.js)
  const lod = { WL_LOD: NEAR.toFixed(1) }, barkFar = Object.assign(bark.clone(), { defines: { ...bark.defines, ...lod } }), whiteFar = Object.assign(white.clone(), { defines: { ...white.defines, ...lod } });   // the kinds with a fuller shape near by (trees.js)
  const lowFar = Object.assign(white.clone(), { defines: { ...white.defines, WL_LOD: '58.0', WL_LOW: '' } });   // a bush: near by a real shrub in its place (plants.js)
  const m = new THREE.Object3D(), tint = new THREE.Color(), other = new THREE.Color();
  const spring = [0x93c45e, 0x9fca6a, 0x86b852, 0x93c45e, 0xa8cf72, 0x86b852], BLOSSOM = [0xf5b8cc, 0xf7c9d7, 0xf2a9c0];   // new leaves; a planted cherry's flowers
  const CYPRESS = [0x2a4528, 0x2f4c2c, 0x263f25], LARCH = [0xe0b040, 0xd9a02e, 0xe8c050], PALM = [0x4f8a3a, 0x5c9440, 0x46803a], CACTUS = [0x5a8a4a, 0x4f7f45, 0x668f52];
  const TWIGS = new THREE.Color(0x7a6650), SNOWY = new THREE.Color(0xeef2f5), BARK = new THREE.Color(0x5f4630), WHITE_BARK = new THREE.Color(0xe2ddd0);
  const at = (list, x, z) => Math.floor(speckle(x, z) * list.length);
  const sets = [];
  for (const block of blocks.values()) {
    for (const kind of ['pines', 'leafy', 'parasols', 'joshuas', 'bushes', 'palms', 'cacti', 'cypress']) {
      const list = byCell(block[kind]), [trunkShape, crownShape] = shapes[kind];
      if (!list.length) continue;
      const wood = kind === 'pines' || kind === 'leafy' || kind === 'parasols' || kind === 'joshuas';
      const trunks = trunkShape && new THREE.InstancedMesh(trunkShape, wood ? barkFar : bark, list.length), crowns = new THREE.InstancedMesh(crownShape, wood ? whiteFar : kind === 'bushes' ? lowFar : white, list.length);
      const branches = kind === 'leafy' ? new THREE.InstancedMesh(branchShape, barkFar, list.length) : null;
      if (branches) branches.userData.slot = [];                   // where each tree's branches are in it, -1 for none (dress, below)
      const bios = [];                                             // each tree's biome (biomes.js), which shapes and colours it
      const base = list.map(([x, z, size], i) => {
        const y = world.height(x, z), bio = bios[i] = kind === 'palms' || kind === 'cacti' || kind === 'cypress' ? null : HOME ?? biomeOf(x, z, y), wide = size * (bio?.wide ?? 1);
        m.position.set(x, y - 0.15, z);
        m.rotation.y = kind === 'parasols' && KINDS_OF_TREE[treeOf(list[i])].form === 'windswept' ? 0.9 : x + z;   // the wind has leaned them all one way
        m.scale.set(wide, size * (0.85 + 0.4 * speckle(z, x)) * (bio?.tall ?? 1), wide);
        m.updateMatrix();
        trunks?.setMatrixAt(i, m.matrix);
        return m.matrix.clone();
      });
      const kinds = kind === 'bushes' ? list.map(b => LOW[plantOf(b[0], b[1], BUSH)]) : list.map((t, i) => KINDS_OF_TREE[treeOf(t, bios[i] ?? undefined)]);   // what each is (flora.js)
      const forms = wood ? kinds.map(k => k.form) : null, barks = wood ? kinds.map(k => k.bark === 'white' ? WHITE_BARK : k.bark ? new THREE.Color(k.bark) : BARK) : null;
      barks?.forEach((c, i) => trunks.setColorAt(i, tint.setRGB(c.r / BARK.r, c.g / BARK.g, c.b / BARK.b)));   // over the plain trunk's own brown
      sets.push({ kind, list, base, crowns, branches, bios, trunks, forms, barks, kinds, bareAt: [], leafAt: branches && [] });
    }
  }
  let trees = null, least = 1;                           // what draws them: only those in view (gather.js); the leaves on the barest broadleaf there is
  const lift = new THREE.Matrix4(), shrink = new THREE.Matrix4(), drop = new THREE.Matrix4(), mat = new THREE.Matrix4();
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const mirrored = () => trees?.pools.leafybranches?.layers[least < 0.5 ? 'enable' : 'disable'](MIRROR);   // trunks and crowns show in a pond (looks.js), and bare branches once the leaves are down
  // Colours (and, for broadleaf trees, how much crown there is) for a time of year.
  const dress = function* (look) {
    least = 1;
    for (const set of sets) {
      const { kind, list, base, crowns, branches, bios, kinds, bareAt, leafAt } = set;
      let bare = 0, leafy = 0;                           // how many show branches, and leaves
      list.forEach(([x, z], i) => {
        const L = look.at(x, z);
        const late = speckle(z * 0.7, x * 1.3), bio = bios[i], own = kinds[i];   // late: when this tree turns and drops, against the rest
        // Its own kind's colours, with something of the country's (biomes.js) in them.
        const mix = (list, land, k) => { tint.setHex(list[at(list, x, z)]); if (land) tint.lerp(other.setHex(land[at(land, x, z)]), k); return tint; };
        if (kind === 'pines' || kind === 'parasols' || kind === 'joshuas') {
          mix(own.needles, bio?.needles, 0.3);
          if (own.larch) tint.lerp(other.setHex(LARCH[at(LARCH, x, z)]), clamp01(L.turn * 1.5 - 0.5 * late)).lerp(TWIGS, 0.75 * (1 - L.leaves)).lerp(other.setHex(0x9fca6a), 0.6 * L.fresh * L.leaves);   // larches: gold, then bare, then new green
          tint.lerp(SNOWY, 0.4 * L.snow);
        }
        else if (kind === 'palms') tint.setHex(PALM[at(PALM, x, z)]).lerp(SNOWY, 0.15 * L.snow);
        else if (kind === 'cacti') tint.setHex(CACTUS[at(CACTUS, x, z)]).lerp(SNOWY, 0.25 * L.snow);
        else if (kind === 'cypress') tint.setHex(CYPRESS[at(CYPRESS, x, z)]).lerp(SNOWY, 0.3 * L.snow);
        else if (kind === 'bushes') {
          mix(own.c);
          if (own.ever) tint.multiplyScalar(0.9); else tint.lerp(other.setHex([].concat(own.a ?? own.c)[0]), L.turn).lerp(TWIGS, 1 - L.leaves).lerp(other.setHex(0x8ab85a), 0.6 * L.fresh * L.leaves);
          if (inMonths(L.t, own.ft)) tint.lerp(other.setHex([].concat(own.fl)[0]), 0.35);
          if (bio?.bush) tint.lerp(other.setHex(bio.bush), 0.25);
          tint.lerp(SNOWY, 0.7 * L.snow);
        } else {
          const green = own.ever || bio?.evergreen, turned = green ? 0 : clamp01(L.turn * 1.5 - 0.5 * late), leafed = green ? 1 : clamp01(L.leaves * 1.5 - 0.5 * late);
          const fall = own.autumn ?? own.summer;
          mix(own.summer, bio?.summer, 0.4).lerp(other.setHex(fall[at(fall, z, x)]), turned).lerp(other.setHex(spring[at(spring, x, z)]), green ? 0 : L.fresh);
          if (green) tint.lerp(SNOWY, 0.3 * L.snow);
          if (own.bloom && speckle(x * 3.1, z) < (own.bloom[3] ?? 1) && inMonths(L.t, own.bloom.slice(1, 3))) tint.lerp(other.setHex(own.bloom[0]), 0.7);
          // Cherries flower before their leaves are full: a planted one pink, a wild one white (blossom time, seasons.js).
          if (isCherry(list[i])) tint.lerp(other.setHex(list[i][4] ? BLOSSOM[at(BLOSSOM, x, z)] : 0xf3eef0), (L.bloom ?? 0) * 0.92);
          const r = isCherry(list[i]) && (L.bloom ?? 0) > 0.05 ? Math.max(0.75, leafed) : leafed < 0.05 ? 0 : 0.35 + 0.65 * leafed;   // the crown shrinks about its middle
          bareAt[i] = bare; leafAt[i] = leafy; if (r) leafy++; least = Math.min(least, leafed);
          crowns.setMatrixAt(i, mat.copy(base[i]).multiply(lift.makeTranslation(0, 7.7, 0)).multiply(shrink.makeScale(r, r, r)).multiply(drop.makeTranslation(0, -7.7, 0)));
          const open = leafed < 0.97;
          branches.userData.slot[i] = open ? bare : -1;   // in full leaf the crown hides them, so they aren't drawn
          if (open) branches.setMatrixAt(bare++, base[i]);
        }
        if (kind !== 'leafy') crowns.setMatrixAt(i, base[i]);
        // No two trees quite the same green: a little warmer or cooler, lighter or darker (Finn, 2026-12-21: more natural beauty).
        tint.offsetHSL(0.03 * (speckle(x * 2.3, z) - 0.5), 0.1 * (speckle(z * 1.9, x) - 0.5), 0).multiplyScalar(0.84 + 0.36 * speckle(x, z * 3.1));
        tint.r = Math.min(tint.r, 1.99) + 2 * Math.round(8 * Math.min(1, 1.2 * L.snow));   // and the snow on this one, for its shader (sky.js wlSnowy)
        crowns.setColorAt(i, tint);
      });
      if (branches) { bareAt[list.length] = bare; leafAt[list.length] = leafy; }
      trees?.changed(set);
      yield;
    }
    mirrored();
  };
  for (const _ of dress(look));
  // The shapes past 230 m (gather.js), where a tree is a few dots wide: 8 to 13 triangles in place of 24 to 30, and thin blades for limbs.
  const farTrunk = (r, h) => new THREE.ConeGeometry(r, h, 3, 1, true).translate(0, h / 2, 0);
  const farLimbs = new THREE.BufferGeometry();
  farLimbs.setAttribute('position', new THREE.Float32BufferAttribute(blades.flatMap(g => [...g.attributes.position.array]), 3)); farLimbs.computeVertexNormals();
  // A crown: four corners low down and four higher and narrower, turned an eighth, with a lid. No underside.
  const lump = [], ring = (k, turn, w, y) => [w * Math.cos((k + turn) * Math.PI / 2), y, w * Math.sin((k + turn) * Math.PI / 2)];
  for (let k = 0; k < 4; k++) lump.push(ring(k, 0, 1, -0.45), ring(k, 0.5, 0.72, 0.62), ring(k + 1, 0, 1, -0.45), ring(k, 0.5, 0.72, 0.62), ring(k + 1, 0.5, 0.72, 0.62), ring(k + 1, 0, 1, -0.45));
  for (const [a, b] of [[1, 2], [2, 3]]) lump.push(ring(0, 0.5, 0.72, 0.62), ring(b, 0.5, 0.72, 0.62), ring(a, 0.5, 0.72, 0.62));
  const farCrown = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lump.flat(), 3)).scale(2.7, 2.3, 2.7).translate(0, 7.7, 0);
  farCrown.computeVertexNormals();
  trees = createGather(scene, sets, [sun, headlamp], {
    bushes: { crowns: new THREE.ConeGeometry(0.62, 0.7, 4, 1, true).translate(0, 0.35, 0) },
    pines: { trunks: farTrunk(0.32, 5), crowns: new THREE.ConeGeometry(1.55, 6.4, 5, 1, true).translate(0, 5.9, 0) },
    leafy: { trunks: farTrunk(0.24, 9), branches: farLimbs, crowns: farCrown },
  });
  mirrored();
  nearTrees = createNearTrees(scene, sets);
  const shade = inSight(sun, world.height);
  scene.onBeforeRender = (r, s, cam) => { shade(cam); const by = cam.userData.gathers ? cam : camera; trees.frame(by); if (cam === by) nearTrees.frame(by); };   // as it is drawn, wherever the camera has been put
  seasonals.push(function* (look) { yield* dress(look); nearTrees.refresh(); });
  farLand = createFarLand(scene, { sets, landTint, water: skyThings.water, ice: palette.ice.clone().lerp(SNOW, 0.12) });
  crags = createCrags(scene, world.CRAGS);
  if (crags) { crags.mesh.layers.enable(MIRROR); crags.dress(look); seasonals.push(crags.dress); }
  farLand.mesh.layers.enable(MIRROR);   // mountains in a lake (looks.js)
  for (const _ of farLand.dress(look));
  seasonals.push(farLand.dress);
  // Felling (Finn, 2026-12-21: "an axe where you could like get down a tree"): the standing tree's instances are scaled away (its
  // crown's base too, so the seasons keep it gone), and a copy of it, crown coloured as it was, goes over away from you, slowly
  // and then fast, and lies there until the next load. Out of the collision buckets too (world.fellTree). away: the way it falls.
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  fellTreeMesh = (t, away, done) => {
    const set = sets.find(s => s.list.includes(t));
    if (!set || set.kind === 'palms' || set.kind === 'cacti') return false;
    const i = set.list.indexOf(t), full = set.forms && nearTrees.shapes[set.forms[i]], [trunkShape, crownShape] = full ?? shapes[set.kind];
    const crownColor = new THREE.Color(), crownM = new THREE.Matrix4(), baseInv = set.base[i].clone().invert();
    set.crowns.getColorAt(i, crownColor); set.crowns.getMatrixAt(i, crownM);
    const crownLocal = baseInv.multiply(crownM), crownSize = new THREE.Vector3().setFromMatrixScale(crownLocal).x;   // a bare broadleaf's crown is scaled away
    set.base[i].decompose(ps, q, sc);
    set.base[i] = ZERO.clone();
    for (const m of [set.trunks, set.branches, set.crowns]) { const k = m === set.branches ? m?.userData.slot[i] ?? -1 : i; if (!m || k < 0) continue; m.setMatrixAt(k, ZERO); }
    trees.changed(set);
    world.fellTree(t);
    nearTrees.refresh();
    const pivot = new THREE.Group(), tree = new THREE.Group();
    pivot.position.copy(ps);
    tree.scale.copy(sc); tree.rotation.y = new THREE.Euler().setFromQuaternion(q).y - away;
    const piece = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; tree.add(m); return m; };
    if (trunkShape) piece(trunkShape, full ? new THREE.MeshLambertMaterial({ color: set.barks[i], vertexColors: true, flatShading: true }) : bark);
    if (crownSize > 0.01) { const c = piece(crownShape, new THREE.MeshLambertMaterial({ color: crownColor, vertexColors: !!full, flatShading: true })); c.matrixAutoUpdate = false; c.matrix.copy(crownLocal); }
    pivot.add(tree); scene.add(pivot);
    const t0 = performance.now(), FALL = 1.9, LIE = Math.PI / 2 - 0.06;
    const tick = () => {
      const u = Math.min(1, (performance.now() - t0) / 1000 / FALL);
      pivot.rotation.set(0, away, 0); pivot.rotateX(LIE * u * u * u);     // slow at first, then all at once
      if (u < 1) requestAnimationFrame(tick); else done?.();
    };
    tick();
    return true;
  };
}

// A town of our own (ownBuildings.js): its makers are only loaded by a map that has any.
const ourKinds = world.PIECES.length || world.BUILDINGS.some(b => b.own) ? await import('./ownBuildings.js').catch(e => (console.warn(e), null)) : null;
const ourTown = ourKinds?.buildOwn({ mirror: MIRROR }) ?? null;
const piles = PILES.length ? (await import('./piles.js')).buildPiles(PILES) : null;   // Redrock's boulders
if (piles) scene.add(piles.group);
if (ourTown) { for (const g of ourTown.groups) scene.add(g); window.ownTown = ourTown; if (!SECOND) for (const h of ourTown.houses.values()) h.g.userData.open?.(1); }   // (its outposts start shut, for the second story to open one by one; for whoever only visits somebody is home)
// The plain buildings of some islands are real houses, in the same boxes (dressed.js).
const dressedAs = !['homespoke', 'harvard', 'fells'].includes(MAP_ID) ? await import('./dressed.js') : null;
const houses = dressedAs?.buildDressed({ height: bareAt, mirror: MIRROR }) ?? null;
if (houses) { scene.add(houses.group); window.houses = houses; }
// Buildings: a box with a pyramid roof. Workshops fly an orange flag.
{
  const roofShape = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4);   // 1 x 1 base, 1 tall
  // They never move, so every wall on the map is one mesh and every roof and flag another (bakeFlat): two draw calls for
  // the lot, where a town in view was a hundred and more, and as many again for its shadows.
  const walls = new THREE.Group(), tops = new THREE.Group();
  for (const b of world.BUILDINGS) {
    if (b.city || b.own === 'observatory') continue;                                    // a shop in a real house of a city's (squareMesh.js)
    if (b.own && ourKinds?.has(b.own)) continue;             // one of our own draws itself (ownBuildings.js)
    if (dressedAs?.dressed(b)) continue;                     // or is dressed as a real house (dressed.js)
    const y = world.height(b.x, b.z);
    let roof;
    if (b.round) {                 // round (Driftless): a silo with a domed cap, or a round barn with a cone roof and a cupola
      const r = b.w / 2, sides = b.round === 'silo' ? 12 : 16, wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, b.h, sides), flat(b.color));
      wall.position.set(b.x, y + b.h / 2, b.z);
      walls.add(wall);
      if (b.round === 'silo') {
        roof = new THREE.Mesh(new THREE.SphereGeometry(r * 1.02, sides, 4, 0, Math.PI * 2, 0, Math.PI / 2), flat(b.color === 0x2f4f7a ? 0x2f4f7a : 0x9aa0a6));
        roof.position.set(b.x, y + b.h, b.z);
        for (let k = 0; k * 2.2 < b.h - 1; k++) walls.add(box(0.5, 0.06, 0.06, 0x6a6a66, b.x, y + 1 + k * 2.2, b.z + r + 0.02));   // the hoops up the chute side
      } else {
        roof = new THREE.Mesh(new THREE.ConeGeometry(r + 0.8, b.h * 0.8, sides), flat(0x5a4a40));
        roof.position.set(b.x, y + b.h + b.h * 0.4, b.z);
        tops.add(box(1.6, 1.6, 1.6, 0xf2efe6, b.x, y + b.h * 1.8 + 0.6, b.z));
      }
      tops.add(roof);
      continue;
    }
    walls.add(box(b.w, b.h, b.d, b.color, b.x, y + b.h / 2, b.z));
    if (b.roof === 'gable') {      // a pitched roof with its ridge along the long side, gable ends on the short ones
      const span = Math.min(b.w, b.d) + 1.2, long = Math.max(b.w, b.d) + 1.2;
      const tri = new THREE.Shape([new THREE.Vector2(-span / 2, 0), new THREE.Vector2(span / 2, 0), new THREE.Vector2(0, b.h * 0.55)]);
      const geo = new THREE.ExtrudeGeometry(tri, { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2);
      if (b.w > b.d) geo.rotateY(Math.PI / 2);
      roof = new THREE.Mesh(geo, flat(b.tiles ?? 0x5a4a40));   // tiles: a roof colour of its own (Strade Bianche's terracotta)
      roof.position.set(b.x, y + b.h, b.z);
    } else if (b.roof === 'flat') {   // a town block's (cityMesh.js): tar and gravel, with the walls up past it to a coping
      roof = box(b.w - 0.3, 0.12, b.d - 0.3, b.tiles ?? 0x5b5a56, b.x, y + b.h + 0.06, b.z);
      for (const e of [-1, 1]) {
        walls.add(box(b.w, 0.7, 0.24, b.color, b.x, y + b.h + 0.35, b.z + e * (b.d / 2 - 0.12)), box(0.24, 0.7, b.d - 0.48, b.color, b.x + e * (b.w / 2 - 0.12), y + b.h + 0.35, b.z));
        walls.add(box(b.w + 0.12, 0.1, 0.36, b.trim ?? 0xc2bba9, b.x, y + b.h + 0.75, b.z + e * (b.d / 2 - 0.12)), box(0.36, 0.1, b.d - 0.6, b.trim ?? 0xc2bba9, b.x + e * (b.w / 2 - 0.12), y + b.h + 0.75, b.z));
      }
    } else {
      const rh = b.roof === 'low' ? 1.3 : b.h * 0.5;          // 'low': a tower's shallow pyramid, not a spire
      roof = new THREE.Mesh(roofShape, flat(b.tiles ?? 0x6e4a3a));
      roof.scale.set(b.w + 1.2, rh, b.d + 1.2);
      roof.position.set(b.x, y + b.h + rh / 2, b.z);
    }
    tops.add(roof);
    // A porch (a building's `porch`; Finn, 2026-12-20: "the downtown will be cooler with ... the porches"): on the side toward
    // the nearest path, a deck with a step, posts, a lean-to roof and a bench by the wall. Looks only; baked with the walls.
    if (b.porch) {
      const [alongX, s] = world.facing(b);                                                              // the porch runs along x (on a z side) or along z
      const len = (alongX ? b.w : b.d) - 1.2, D = 2.2, out = (alongX ? b.d : b.w) / 2, wood = 0x8b6d47, white = 0xe9e4d8;
      const at = (u, v, up, w, h, d, color, to = walls) => {                                            // u along the wall, v out from it
        const m = box(alongX ? w : d, h, alongX ? d : w, color, b.x + (alongX ? u : s * (out + v)), y + up, b.z + (alongX ? s * (out + v) : u));
        to.add(m);
        return m;
      };
      at(0, D / 2, 0.14, len, 0.28, D, wood);
      at(0, D + 0.25, 0.07, 1.6, 0.14, 0.5, wood);                                                      // the step
      for (let k = 0, n = Math.max(2, Math.round(len / 3)); k <= n; k++) at(-len / 2 + 0.1 + (len - 0.2) * k / n, D - 0.1, 1.35, 0.12, 2.15, 0.12, white);
      at(-len / 2 + 1.6, 0.35, 0.5, 1.6, 0.08, 0.45, 0x6e4a3a); at(-len / 2 + 1.6, 0.12, 0.75, 1.6, 0.45, 0.06, 0x6e4a3a);   // the bench
      const top = at(0, D / 2 + 0.1, 2.62, len + 0.4, 0.1, D + 0.5, 0x5a4a40, tops);
      top.rotation[alongX ? 'x' : 'z'] = (alongX ? 1 : -1) * s * 0.16;                                  // falling away from the wall
    }
  }
  for (const w of world.WORKSHOPS) if (!w.late) {
    const y = world.height(w.x, w.z);
    tops.add(box(0.12, 6, 0.12, 0xdddddd, w.x + 4, y + 3, w.z), box(1.1, 0.6, 0.05, 0xe8742c, w.x + 4.6, y + 5.6, w.z));
  }
  scene.add(bakeFlat(walls), bakeFlat(tops));
  for (const g of [walls, tops]) for (const m of [...g.children]) if (m.isMesh) inSquares(m);            // a corner of the map at a time (shadows.js)
  walls.children.forEach(m => { m.receiveShadow = true; });
  for (const g of [walls, tops]) g.traverse(o => o.layers.enable(MIRROR));   // in a pond's reflection (looks.js)
  // A town at a time, so that one out of sight costs nothing: most maps have just the one, the whole of the map; The Big Ring has eight (towns.js).
  const mirrored = m => { m.traverse(o => o.layers.enable(MIRROR)); scene.add(m); };
  for (const t of TOWNS.length ? TOWNS : [null]) {
    const here = t ? { ...world, BUILDINGS: t.buildings, LAMPS: t.street.lamps, HARBOUR: t.street, QUAYS: t.street.sea == null ? [] : world.QUAYS, ...(t !== TOWNS[0] && { STORE: null, POST: null }) } : world;
    if (here.BUILDINGS.some(b => b.front)) { const town = buildTown({ ...here, height: bareAt, whole: dressedAs?.whole }); townLights.push(town); mirrored(town.mesh); }
    if (t) { const street = buildStreet({ STREET: t.street, height: bareAt }); townLights.push(street); mirrored(street.mesh); }
    if (t || world.QUAYS.length) { const h = buildHarbour(here); harbour.push(h); mirrored(h.mesh); }     // a harbour with a quay, and what stands about a square (harbourMesh.js)
  }
}

// A real city in the middle of the map (Harvard Square; city.js, squareMesh.js).
if (world.CITY) {
  const city = (await import('./squareMesh.js')).buildSquare({ ...world, mirror: MIRROR });
  scene.add(city.group); townLights.push(city); city.dress(look); seasonals.push(city.dress); window.city = city;
}

// Skateparks, a ditch and paved downhill roads (Dropout; parks.js, parkMesh.js).
if (world.PARKS) {
  const parks = window.parks = (await import('./parkMesh.js')).buildParks({ world, mirror: MIRROR });
  scene.add(parks.group); townLights.push(parks); seasonals.push(parks.dress);
}

// The boards over bogs and lakes (boardwalks.js).
if (world.BOARDWALKS.length) { const B = (await import('./boardwalkMesh.js')).buildBoards({ world }); B.group.traverse(o => { if (o.isMesh) o.layers.enable(MIRROR); }); scene.add(B.group); seasonals.push(B.dress); B.dress(look); }
// The drowned village, the beavers' dams, the cabin in the swamp (wetlands.js).
const wetlands = !layWetlands() ? null : (await import('./wetlandsMesh.js')).buildWetlands({ world });
const skytown = !laySky() ? null : (await import('./skytownMesh.js')).buildSkytown({ water: skyThings.water });   // Topcap's rock, its storm, gates and valve
if (skytown) scene.add(skytown.group);
const airfield = !FIELD && !(STRIP && (!SECOND || BARE)) ? null : (await import('./airfieldMesh.js')).buildAirfield();   // Long Reach's hangars, tower and old planes, and the runways' paint; or a small airstrip's
if (airfield) scene.add(airfield.group);
if (wetlands) { wetlands.group.traverse(o => { if (o.isMesh) o.layers.enable(MIRROR); }); scene.add(wetlands.group); seasonals.push(wetlands.dress); wetlands.dress(look); }
// The roads round Topmount (toproads.js).
if (TOP.ways.length) {
  const roads = window.topRoads = (await import('./toproadMesh.js')).buildTopRoads({ world });
  for (const m of buildPlateaus(world)) { roads.group.add(m); seasonals.push(l => m.userData.snow(Math.round(l.at(0, -450).snow * 10) / 10)); }   // and the arches and landing pads of the plateaus (plateauMesh.js)
  roads.group.traverse(o => { if (o.isMesh) o.layers.enable(MIRROR); }); scene.add(roads.group); townLights.push(roads); seasonals.push(roads.dress); roads.dress(look);
}

// Outside each workshop: the shopkeeper, a bike up in the repair stand and one leaning on the wall.
// A yard is built when the rider first comes near, since each bike is a few hundred pieces.
const RIGS = Object.values(MAP_ID === 'fattire' ? WIDE : PRESETS), APRONS = [0x3f6b4f, 0x7a4b8a, 0x2f5d8a, 0x8a6a2f, 0x8a3b3b];
const yards = world.WORKSHOPS.map(() => null);
// Made a little a frame (bits.js) from 160 m off; all at once if you turn up right beside it.
function* buildYard(i) {
  const w = world.WORKSHOPS[i], along = Math.atan2(w.face[1], -w.face[0]), g = new THREE.Group();   // along: the heading that runs along the wall
  const put = (thing, [x, z], turn) => { thing.position.set(x, world.height(x, z), z); thing.rotation.y = turn; g.add(thing); return thing; };
  const sale = bikesFor(i, state).map(o => o.build);   // the complete bikes it has for sale now, where it sells them
  const stand = put(buildStand(), w.stand, along), hung = yield* bikeInSteps(sale[0] ?? RIGS[i % RIGS.length], { rider: false, lite: true });
  hung.position.y = CLAMP.y;
  stand.add(hung);
  yield;
  const parked = put(yield* bikeInSteps(sale[1] ?? RIGS[(i + 3) % RIGS.length], { rider: false, lite: true }), w.parked, along);
  parked.rotation.order = 'YXZ';
  parked.rotation.z = -0.2;                             // leaning on the wall
  yield;
  yield* stillSteps(g, true);                           // none of that moves again: one mesh a material (partMesh.js)
  yield;
  const keeper = put(buildKeeper(APRONS[i % APRONS.length]), w.keeper, Math.atan2(w.face[0], w.face[1]));
  scene.add(g);
  const [x, z] = w.keeper;
  return { g, keeper, bikes: [[sale[0] ?? RIGS[i % RIGS.length], w.stand, 'in the stand'], [sale[1] ?? RIGS[(i + 3) % RIGS.length], w.parked, 'by the wall']], who: { me: keeper, name: w.name, x, z, shop: true, facing: keeper.rotation.y } };
}
// Your shed yard, along the garage's front wall (world.GARAGE.shed): a workbench with a vise and a pegboard, milk crates
// holding your second copies of parts, a repair stand with the bike you stored last, a couch, a cooler and a fire drum, and
// string lights under the eaves that glow from dusk. Built as the rider nears, and again when those or the garage change.
let shed = null;
// The yard and the house behind it are the co-op house (Finn, 2026-12-30: "like the co-op house where you can stay or sleep. And there's all the bikes and the fire
// and the chilling space on like all the islands"): one on every island, told and named the same everywhere, but in the long story and the told ones, where it is your own shed.
// (Not repairs.on: open Explore counts as on, with every order done, wherever an island has a chapter, and the house was "your shed" on those until 2027-01-01.)
const coop = () => BARE || !SECOND && !LONG, homeName = () => coop() ? 'the co-op house' : 'your garage';
const HOUSE_BIKES = 3, houseRow = kept => coop() ? Math.max(kept, HOUSE_BIKES) : kept;      // with few of your own in the row, the house's own bikes fill it up to this many
let coopBoard = null;
function coopSign() {
  if (!coopBoard) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 768; c.height = 128;
    x.fillStyle = '#27483a'; x.fillRect(0, 0, 768, 128); x.strokeStyle = '#efe6cf'; x.lineWidth = 6; x.strokeRect(9, 9, 750, 110);
    x.fillStyle = '#efe6cf'; x.font = '800 74px "Barlow Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE CO-OP HOUSE', 384, 68);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; coopBoard = new THREE.MeshBasicMaterial({ map });
  }
  return new THREE.Mesh(new THREE.PlaneGeometry(2.76, 0.46), coopBoard);
}
function buildShed() {
  const G = world.GARAGE, S = G.shed, g = new THREE.Group(), [fx, fz] = G.face, along = Math.atan2(fz, -fx), out = Math.atan2(fx, fz);
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  // Every box and drum here is flat-coloured and never moves, so at the end they are all baked into one mesh with vertex colours.
  const box = (w, h, d, c, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.userData.flat = true; parent.add(m); return m; };
  const cyl = (r, h, c, x, y, z, parent, n = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), mat(c)); m.position.set(x, y, z); m.userData.flat = true; parent.add(m); return m; };
  const place = ([x, z], turn, lift = 0) => { const p = new THREE.Group(); p.position.set(x, world.height(x, z) + lift, z); p.rotation.y = turn; g.add(p); return p; };
  // The workbench: a top on four legs, a shelf under, a vise at one end, a pegboard of tools on the wall behind (x runs along the wall).
  const bench = place(S.bench, out);
  box(2, 0.06, 0.62, 0x9b7448, 0, 0.9, 0, bench);
  for (const [x, z] of [[-0.95, -0.26], [0.95, -0.26], [-0.95, 0.26], [0.95, 0.26]]) box(0.07, 0.9, 0.07, 0x6b4f33, x, 0.45, z, bench);
  box(1.9, 0.03, 0.55, 0x8a6a40, 0, 0.25, 0, bench);
  box(0.16, 0.12, 0.14, 0x2f5d8a, 0.82, 0.99, 0.18, bench);
  box(1.6, 0.8, 0.02, 0xb58d5a, 0, 1.45, -0.3, bench);                                   // pegboard
  for (let k = 0; k < 7; k++) box(0.03, 0.18 + (k % 3) * 0.06, 0.02, [0xd23b2a, 0x9ca3af, 0x2f5d8a, 0xe8b53a][k % 4], -0.66 + k * 0.22, 1.42, -0.28, bench);
  box(0.3, 0.12, 0.2, 0xd23b2a, -0.6, 0.99, 0.05, bench);                                // a toolbox
  // Milk crates, the last few duplicates (spares.js) in and on them.
  const crates = place(S.crates, out), spare = state.dupes ?? [];
  [[-0.2, 0.17], [0.2, 0.17], [0, 0.51]].forEach(([x, y], k) => box(0.36, 0.32, 0.36, [0x2f6fa8, 0xd23b2a, 0x2f6fa8][k], x, y, 0, crates));
  spare.slice(-4).forEach(([slot, id], k) => {
    const m = buildItem(slot, PARTS[slot].find(q => q.id === id) ?? {});
    m.scale.setScalar(0.45);
    m.position.set([-0.2, 0.2, 0, -0.05][k], [0.36, 0.36, 0.69, 0.75][k], [0, 0, 0, 0.05][k]);
    crates.add(m);
  });
  // The frame pile (garage.js framePile): a low rack out in the yard, up to five of your spare frames stood in it.
  const rack = place(S.frames, out);
  box(1.1, 0.05, 0.05, 0x6b4f33, 0, 0.03, -0.3, rack); box(1.1, 0.05, 0.05, 0x6b4f33, 0, 0.03, 0.3, rack);
  for (const x of [-0.5, 0.5]) { box(0.05, 0.75, 0.05, 0x6b4f33, x, 0.4, -0.3, rack); }
  box(1.1, 0.04, 0.04, 0x6b4f33, 0, 0.76, -0.3, rack);
  framePile(state).slice(-5).forEach((id, k) => {
    const m = buildItem('frame', PARTS.frame.find(q => q.id === id) ?? {}), f = m.children[0];
    f.rotation.z = 0.1; f.position.set(0, 0.06, 0);    // stood up, leaning a little on the next one
    m.position.set(-0.36 + k * 0.18, 0, -0.02);
    rack.add(m);
  });
  let couchAt = null;
  const couch0 = () => couchAt ??= place(S.couch, out);
  // The repair stand, with the bike you stored last (if any) up in it; the seven kept before it stand in a row beside the
  // building, leant on their stands, newest nearest (Finn, 2026-12-20: "they should all be like nicely sort of there, displayed").
  const stand = place(S.stand, along), bikes = (state.garage ?? []).slice(-SHOWN).reverse(), kept = bikes[0];
  stand.add(buildStand());
  // Each bike is tens of milliseconds to make, so they are made a little a frame (bits.js) and wheeled out one by one after the yard is up (updateShed), newest first.
  const todo = [], wheelOut = (q, parent, set) => todo.push(function* () { const b = yield* bikeInSteps(q.build, { rider: false, lite: true }); for (const s of q.parts ? hidden(missing(q)) : []) for (const p of b.userData.slots[s] ?? []) p.removeFromParent(); yield* stillSteps(b, true); set(b); b.updateMatrix(); if (!parent.parent) g.add(parent); parent.add(b); });   // (a spot left empty by the baking was taken out of the yard)
  if (kept) wheelOut(kept, stand, b => { b.position.y = CLAMP.y; });
  const row = bikes.slice(1); while (row.length < houseRow(0)) row.push({ build: RIGS[(OPEN.indexOf(MAP_ID) + 2 + row.length * 3) % RIGS.length], parts: null });
  row.forEach((q, k) => {
    const spot = place(S.park(k), out);
    wheelOut(q, spot, b => { b.rotation.z = 0.1; });
    box(0.5, 0.04, 0.06, 0x6b4f33, 0, 0.02, 0.62, spot);          // a wheel stop under the front tyre
  });
  for (let r = 0; r * 4 < row.length; r++) { const n = Math.min(4, row.length - r * 4), [x0, z0] = S.park(r * 4), [x1, z1] = S.park(r * 4 + n - 1), rail = place([(x0 + x1) / 2, (z0 + z1) / 2], out);   // a rail along each row's front wheels
    box(0.75 * n + 0.3, 0.05, 0.05, 0x8a8f98, 0, 0.5, 0.95, rail); for (const e of [-1, 1]) box(0.05, 0.5, 0.05, 0x8a8f98, e * (0.375 * n + 0.12), 0.25, 0.95, rail); }
  // Making it home (Finn, 2026-12-20: "make the home shop like way chiller ... pretty cool and fun"): a rug and a cable-spool
  // table by the couch, a camp chair across the fire, a boombox on the bench, plants by the door, a dartboard, bunting out
  // to a pole, a stack of old tyres, a bird house and a pink flamingo. Looks only.
  box(2.6, 0.02, 1.7, 0x8a3b3b, 0, 0.01, 1.35, couch0());
  for (const z of [0.75, 1.35, 1.95]) box(2.6, 0.022, 0.12, 0xe0c890, 0, 0.012, z, couch0());
  cyl(0.38, 0.05, 0xb58d5a, 0, 0.44, 1.3, couch0()); cyl(0.14, 0.4, 0x9b7448, 0, 0.21, 1.3, couch0()); cyl(0.38, 0.05, 0xb58d5a, 0, 0.03, 1.3, couch0());
  for (const [x, z, c] of [[-0.12, 1.25, 0xd23b2a], [0.1, 1.38, 0xe8e2d0], [0.18, 1.18, 0x2f6fa8]]) cyl(0.033, 0.12, c, x, 0.53, z, couch0(), 8);
  const chair = place(S.at(-0.9, 3.4), out + 2.3);
  box(0.5, 0.04, 0.45, 0x2f6fa8, 0, 0.36, 0, chair); box(0.5, 0.45, 0.04, 0x2f6fa8, 0, 0.6, -0.24, chair).rotation.x = -0.2;
  for (const [x, z] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]]) box(0.03, 0.36, 0.03, 0x8a8f98, x, 0.18, z, chair);
  box(0.46, 0.2, 0.13, 0x26262b, 0.15, 1.03, -0.12, bench); for (const x of [0.02, 0.28]) cyl(0.07, 0.02, 0x9ca3af, x, 1.03, -0.05, bench).rotation.x = Math.PI / 2;
  box(0.3, 0.02, 0.02, 0x9ca3af, 0.15, 1.16, -0.12, bench);
  for (const [a, z] of [[-1.15, 0.3], [1.3, 0.6]]) { const pot = place(S.at(a, z), out); cyl(0.17, 0.3, 0xa8553a, 0, 0.15, 0, pot, 10); for (const [x, y, z, r] of [[0, 0.5, 0, 0.2], [0.1, 0.68, 0.04, 0.14], [-0.08, 0.74, -0.05, 0.12]]) box(r * 1.6, r * 1.6, r * 1.6, 0x4f8a3c, x, y, z, pot).rotation.set(0.5, 0.6, 0.2); }
  const board = place(S.at(-1.2, 0.05), out, 1.55);
  for (const [r, c, z] of [[0.24, 0x26262b, 0], [0.19, 0xe8e2d0, 0.006], [0.12, 0xd23b2a, 0.012], [0.04, 0x2e8b57, 0.018]]) cyl(r, 0.03, c, 0, 0, z, board, 16).rotation.x = Math.PI / 2;
  const pole = place(S.at(-2.7, 5), out); box(0.07, 2.7, 0.07, 0x6b4f33, 0, 1.35, 0, pole);
  { const [ax, az] = S.at(-2.7, 0.15), [bx, bz] = S.at(-2.7, 5), ya = world.height(ax, az) + 2.75, yb = world.height(bx, bz) + 2.65;
    for (let k = 1; k < 14; k++) { const u = k / 14, f = new THREE.Group(); f.position.set(ax + (bx - ax) * u, ya + (yb - ya) * u - 0.3 * Math.sin(u * Math.PI), az + (bz - az) * u); f.rotation.y = along; g.add(f);
      box(0.2, 0.24, 0.012, [0x2e7dd1, 0xf1f1f1, 0xd23b2a, 0x2e8b57, 0xe8b53a][k % 5], 0, -0.12, 0, f); } }
  const tyres = place(S.at(5.3, 0.5), out); for (let k = 0; k < 4; k++) cyl(0.33, 0.1, 0x1c1c1e, (k % 2) * 0.03, 0.05 + k * 0.1, 0, tyres, 14);
  const birds = place(S.at(4.9, 3.6), out); box(0.05, 1.7, 0.05, 0x6b4f33, 0, 0.85, 0, birds); box(0.24, 0.22, 0.2, 0xe8b53a, 0, 1.8, 0, birds); box(0.32, 0.04, 0.28, 0xa8553a, 0, 1.93, 0, birds);
  const bird = place(S.at(-4.9, 2.4), out + 0.5); box(0.02, 0.5, 0.02, 0x26262b, 0, 0.25, 0, bird); box(0.14, 0.14, 0.3, 0xf06a9b, 0, 0.56, 0, bird); box(0.04, 0.26, 0.04, 0xf06a9b, 0, 0.76, 0.14, bird).rotation.x = 0.3; box(0.06, 0.06, 0.12, 0xf06a9b, 0, 0.9, 0.22, bird);
  // The couch, facing out to the fire drum, a cooler at its end.
  const couch = couch0();
  box(1.8, 0.4, 0.8, 0x6b7a4a, 0, 0.2, 0, couch);
  box(1.8, 0.5, 0.2, 0x5d6b40, 0, 0.62, -0.32, couch);
  for (const x of [-0.95, 0.95]) box(0.2, 0.55, 0.8, 0x5d6b40, x, 0.3, 0, couch);
  const cooler = place(S.cooler, out);
  box(0.55, 0.36, 0.36, 0x2e7dd1, 0, 0.18, 0, cooler); box(0.57, 0.06, 0.38, 0xf1f1f1, 0, 0.39, 0, cooler);
  const drum = place(S.drum, 0);
  const steel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.8, 14, 1, true), mat(0x5a3b2a));
  steel.material.side = THREE.DoubleSide; steel.position.y = 0.4; drum.add(steel);
  const embers = new THREE.MeshBasicMaterial({ color: 0x2a2320 }), coals = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 12), embers);   // glowing after dark, like the bulbs
  coals.position.y = 0.66; drum.add(coals);
  // String lights: two sagging runs under the eaves, bulbs that glow after dark.
  const bulbs = new THREE.MeshBasicMaterial({ color: 0x55504a });   // no light of their own: a point light would cost every material in the scene
  const y0 = world.height(G.door[0], G.door[1]) + 2.6;
  const string = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 4), bulbs, 21), put = new THREE.Matrix4();      // one draw call, not 21
  for (let k = 0; k <= 20; k++) {
    const u = k / 20, a = -4.6 + 9.2 * u, sag = 0.35 * Math.sin((u * 2 % 1) * Math.PI), [x, z] = S.at(a, 0.25);
    string.setMatrixAt(k, put.makeTranslation(x, y0 - sag, z));
  }
  g.add(string);
  if (coop()) {                                                          // the name over the door, on a board above the lights
    const v = world.BUILDINGS[3].porch ? 2.42 : 0.1, up = y0 + (v > 1 ? 0.28 : 0.34), [x, z] = S.at(0, v + 0.04), sign = place(S.at(0, v), out); sign.position.y = up; box(2.9, 0.58, 0.06, 0x6b4f33, 0, 0, 0, sign);      // (stood on the edge of a porch's roof, which would hide it)
    if (MAP_ID === 'highflange') { const door = place(S.at(0, 0.05), out); box(1.3, 2.15, 0.08, 0xe8e2d0, 0, 1.08, 0, door); box(1.06, 2, 0.1, 0x2f5d62, 0, 1, 0.01, door); box(0.6, 0.6, 0.11, 0x9fb8c0, 0, 1.5, 0.012, door); box(0.05, 0.12, 0.14, 0xc99a3a, 0.42, 1, 0.02, door); }   // the only one whose front had no door in it
    const face = coopSign(); face.position.set(x + fx * 0.01, up, z + fz * 0.01); face.rotation.y = out; g.add(face);
  }
  bakeFlat(g, o => o.userData.flat);   // the boxes and drums: one mesh (the bikes, frames, bulbs and embers stay as they are)
  g.traverse(o => { o.updateMatrix?.(); o.matrixAutoUpdate = false; });
  scene.add(g);
  return { g, bulbs, embers, todo, key: shedKey() };
}
const SHOWN = 8;   // kept bikes drawn at home: one in the stand, seven in the row
const shedKey = () => `${coop()}|${(state.dupes ?? []).slice(-4).join()}|${state.garage?.length ?? 0}|${(state.garage ?? []).slice(-SHOWN).map(q => q.build.frame + (q.build.paint ?? '') + q.parts.length).join()}|${framePile(state).slice(-5).join()}`;
function updateShed(H = here()) {
  const far = Math.hypot(world.GARAGE.x - H.x, world.GARAGE.z - H.z);
  if (shed) shed.g.visible = far < 200;      // from the far side of town it is a few dots
  if (far > 200) return;
  if (shed && shed.key !== shedKey()) { scene.remove(shed.g); shed.g.traverse(o => { o.geometry?.dispose(); }); shed = null; }
  if (!shed && far < 160) shed = buildShed();
  legendPics();
  if (!shed) return;
  if (shed.todo.length) { shed.wheeling ??= shed.todo[0](); if (far < 30 ? (wholly(shed.wheeling), true) : some(shed.wheeling)) { shed.wheeling = null; shed.todo.shift(); } }
  const glow = Math.max(0, Math.min(1, (0.75 - daylight().day) / 0.4));
  shed.bulbs.color.setRGB(0.33 + 0.67 * glow, 0.31 + 0.55 * glow, 0.29 + 0.2 * glow);
  coopBoard?.color.setScalar(0.62 + 0.38 * daylight().day);
  shed.embers.color.setRGB(0.16 + 0.84 * glow, 0.14 + 0.3 * glow, 0.12);
}

// The workshop whose shopkeeper is within talking distance, or -1.
const talkTo = (x = bike.x, z = bike.z) => world.WORKSHOPS.findIndex(w => Math.hypot(w.keeper[0] - x, w.keeper[1] - z) < 4.5);
// People by the trails (people.js), each beside a parked bike, built as the rider nears, as the yards are. Someone you
// sold a bike to stands by that bike from then on.
const folks = [], folkJobs = [], bikeOf = k => state.sold?.[PEOPLE[k].id]?.build ?? RIGS[(k + 2) % RIGS.length];   // what each of them rides
function buildFolk(k) { folkJobs[k] = null; return folks[k] = wholly(folkSteps(k)); }
function* folkSteps(k) {
  const p = PEOPLE[k], g = new THREE.Group(), me = person(p.look), who = { me, name: p.name, x: p.x, z: p.z, facing: p.facing, moved: !!p.moved };
  g.add(me);
  const up = () => { if (folks[k]) { scene.remove(folks[k].g); folks[k].g.traverse(o => o.geometry?.dispose()); } scene.add(g); return { g, who }; };
  if (!p.bikeAt) return up();                             // came by train
  yield;
  const parked = yield* bikeInSteps(bikeOf(k), { rider: false, lite: true });
  parked.position.set(p.bikeAt[0], world.height(...p.bikeAt), p.bikeAt[1]);
  parked.rotation.order = 'YXZ';
  parked.rotation.set(0, p.along, -0.12);         // on its kickstand
  yield* stillSteps(parked, true);                      // it stands there for good: a few meshes, not a hundred
  g.add(parked);
  return up();
}
// Anglers on the banks (fishing.js anglers; Finn, 2026-12-20: "NPCs tell you advice on like what lures to use by the
// river"): someone with a rod, facing the water, who tells you what's biting and what to throw. Talked to as people are.
const ANGLERS = anglers().map(a => Object.assign(a, { role: 'angler' })), anglerMesh = [];
function buildAngler(k) {
  const a = ANGLERS[k], me = person(a.look);
  me.userData.arms = [[-0.2, 1.0, 0.25], [-0.17, 1.1, 0.42]];   // both hands on the rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 2.2, 5).translate(0, 1.1, 0), flat(0x2a2a2a));
  rod.position.set(-0.22, 1.0, 0.25); rod.rotation.x = 1.05;   // held out over the water
  if (!a.moved || a.moved.order === 'bridge') me.add(rod);   // Dee, gone up the hill for the view, left hers at home
  scene.add(me);
  anglerMesh[k] = me;
  me.userData.who = { me, name: a.name, x: a.x, z: a.z, facing: a.facing, still: true };
}
// Anyone who stands in one place by the trail, one frame (peopleMesh.js live): they look up as you come, give you a wave from about 12 m
// (once in two minutes), turn to you when you are close (`still`: only their head does), and use their hands while they talk.
let standDt = 0, standAt = 0;
function standing(who, px, pz) {
  const far = Math.hypot(px - who.x, pz - who.z), now = performance.now();
  if (far > 60 && who.posed) return;                   // too far to see them breathe
  who.posed = true;
  const to = Math.atan2(px - who.x, pz - who.z);
  if (far < 13 && far > 2 && !who.still && now - (who.waved ?? -1e9) > 120e3) { who.waved = now; act(who.me, 'wave'); }
  const want = { x: who.x, y: who.y ??= world.height(who.x, who.z), z: who.z, face: far < (who.moved ? 5 : 9) && !who.still ? to : who.facing, look: far < 22 ? [px, eyeY(px, pz), pz] : null, talk: talks(who.name) };
  if (!activities.circle.stand(who, want, standDt)) goingAbout.habit(who, want, standDt, far);         // or come over to play kendama with you (circling.js)
  live(who.me, standDt, want); goingAbout.habitDone(who, far);
}
const eyeY = (x, z) => world.height(x, z) + 1.6;
// Who is talking just now, by name: whoever the words on screen are from ("Kai: “...”", a card with a quote on it), for as long as they take to say.
const talkers = new Map(), talks = name => (talkers.get(name) ?? 0) > performance.now();
// Whoever has a tape for you gives it to you a little after they have spoken (tapes.js), once.
function tapeOf(name) { const id = !SECOND && tapeFrom(state, name); if (id) setTimeout(() => { toast(`${name} gives you a tape: ${TAPES[id].name}. It’s in the bag, with the player.`, 5); sound.pickup?.(); save(); }, 3500); }
function talked(name, text) { tapeOf(name); const said = /“(.+)”/s.exec(text)?.[1]; if (name && said) talkers.set(name, performance.now() + Math.max(1300, Math.min(6500, said.length * 62))); }
// The locals (locals.js): each stands by the trail in their part of the map, some beside a board with their collection on it, and
// what they send you to find lies hidden in the woods. Built as you come near, one thing a frame.
// Everybody on a round of their own (goingabout.js, routines.js): the locals between a few places, the walkers over the island. With day and night off they keep hours all the same.
const goingYou = { x: 0, z: 0, v: 0 }; let idleHour = 8;
let heldAt = 0, heldHour = null;                      // (Story mode holds the sky at an hour: theirs goes on from it)
const goingHour = () => {
  const t = performance.now() / 1000 / 75;
  if (state.settings.daynight) return state.clock;
  if (!BARE || sceneClock === null) return idleHour = 6.5 + ((t + 1.5) % 14.5);
  if (heldHour !== storyHour.now(false)) { heldHour = storyHour.now(false); heldAt = t; }
  return during(heldHour, t - heldAt);
};
// In Story mode they keep off its places, and High Flange's own stay in till the fair is up in their square.
const yearKeep = BARE ? (await import('./year/keepclear.js')).keepClear(MAP_ID) : [], yearNoted = BARE ? (await import('./second/save.js')).noted : null;
const goingAbout = window.goingAbout = createGoingAbout({ scene, state, world, hour: goingHour, stand: (who, want, dt) => activities.circle.stand(who, want, dt), talks: name => talks(name), eyeY: (x, z) => eyeY(x, z), toast: (...a) => toast(...a),
  say: (name, heading, words, at) => speak(name, heading, `“${words}”`, 8, at), earn: (...a) => earn(...a), save: () => save(), quiet: () => !speech && !speaking && !lines.length && !learning(state) && !sprint && !alleycat && !(+window.second?.el?.say.style.opacity > 0),
  hidden: () => !!sceneNames || cutscene.on() || !!moments?.on(), keep: yearKeep,
  still: p => !!p.area && (repairs.on(state) || !!p.area.moved || BARE && MAP_ID === 'highflange' && !yearNoted('fair-chains')) });
const localMade = new Map(); let sceneNames = null;      // sceneNames: who is in the scene that is on (hideFolk)
function buildLocal(px, pz) {
  let built = false;
  const show = (key, x, z, reach, make) => {
    const far = Math.hypot(x - px, z - pz);
    let g = localMade.get(key);
    if (!g && far < reach && !built) {
      built = true;
      g = make();
      g.position.set(x, world.height(x, z), z);
      scene.add(g); localMade.set(key, g); g.userData.away = !!(sceneNames?.includes(g.userData.who?.name) || sceneNames?.includes(key));
    }
    if (g) g.visible = far < reach + 40 && !g.userData.away;
    return far;
  };
  if (TOWNS.length && MAP_ID === 'fourwinds') {           // Matt at his sewing table, outside his shop (bespoke.js)
    const far = show('matt', MATT.x, MATT.z, 160, () => { const g = person(MATT.who); g.userData.who = { me: g, name: MATT.name, x: MATT.x, z: MATT.z, facing: MATT.facing }; return g; });
    if (far < 160 && localMade.has('matt')) standing(localMade.get('matt').userData.who, px, pz);
    const off = ([x, z]) => [MATT.x - x, MATT.z - z];      // the drawing looks down its own +z, turned about to face the street
    show('matt:bench', MATT.x, MATT.z, 120, () => { const g = buildBench({ table: off(MATT.table), rail: off(MATT.rail) }); g.rotation.y = MATT.facing; return g; });
  }
  for (const a of locals()) {
    const far = show(a.id, a.x, a.z, 160, () => { const g = person(a.look); g.userData.who = { me: g, name: a.who, x: a.x, z: a.z, facing: a.facing }; return g; });
    if (far < 160 && localMade.has(a.id) && !goingAbout.draw(a, localMade.get(a.id).userData.who, goingYou, standDt)) { const w = localMade.get(a.id).userData.who; if (w.x !== a.x || w.z !== a.z) Object.assign(w, { x: a.x, z: a.z, y: undefined }); standing(w, px, pz); }
    if (a.board) show(a.id + ':board', a.board.x, a.board.z, 90, () => { const g = boardMesh(a.show); g.rotation.y = a.board.facing; return g; });
    for (const { curio: c } of a.leads) if (c) show(a.id + ':curio', c.x, c.z, 110, () => { const g = curioMesh(c.kind); g.rotation.y = c.turn; return g; });
  }
}
const asFolk = a => a && { role: 'local', likes: keyOf(a.id, true), id: a.id, name: a.who, x: a.x, z: a.z, moved: a.moved, area: a };
const nearFolk = (x = bike.x, z = bike.z) => PEOPLE.find(p => Math.hypot(p.x - x, p.z - z) < TALK) ?? ANGLERS.find(a => Math.hypot(a.x - x, a.z - z) < TALK + 1) ?? asFolk(nearLocal(x, z)) ?? asWalker(goingAbout.near(x, z, TALK));
const asWalker = p => p && { role: 'visitor', likes: p.id, id: p.id, name: p.name, x: p.x, z: p.z, line: () => `“${goingAbout.tell(p)}”` };
const nearGarage = (r = 4.5, x = bike.x, z = bike.z) => Math.hypot(world.GARAGE.x - x, world.GARAGE.z - z) < r;
// Pete's saddlebag, lying by the trail until it is picked up.
const bagMesh = BAG && !state.pete ? buildItem('kit') : null;
if (bagMesh) { bagMesh.position.set(BAG.x, world.height(BAG.x, BAG.z), BAG.z); scene.add(bagMesh); }

// Things sorted into 250 m squares, a mesh for each, so that squares out of view or past the haze are not drawn.
const squares = (things, where) => {
  const out = new Map();
  for (const t of things) { const [x, z] = where(t), k = `${Math.floor(x / 250)},${Math.floor(z / 250)}`; out.has(k) ? out.get(k).push(t) : out.set(k, [t]); }
  return [...out.values()];
};
// Rocks and fallen logs on the trails.
{
  const m = new THREE.Object3D();
  // A mesh a square. As one mesh for the whole map every rock was drawn every frame and again for the shadows: on Four Winds
  // 9,000 rocks, 660,000 of a frame's 2.9 million triangles.
  const rockGeo = rockShape(), rockMat = flat(0x8b8d88), rocks = squares(world.ROCKS, r => r).map(list => {
    const mesh = new THREE.InstancedMesh(rockGeo, rockMat, list.length);
    list.forEach(([x, z, r, h], i) => {
      m.position.set(x, world.height(x, z) + h * 0.3, z);
      m.rotation.set(x, z, x + z);
      m.scale.set(r * 1.15, h, r * 1.15);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    });
    return mesh;
  });
  const logGeo = new THREE.CylinderGeometry(0.19, 0.22, 1, 7).rotateX(Math.PI / 2), logMat = flat(0x5e452f), logs = squares(world.LOGS, l => l).map(list => {
    const mesh = new THREE.InstancedMesh(logGeo, logMat, list.length);
    list.forEach(([x, z, angle, len], i) => {
      m.position.set(x, world.height(x, z) + 0.17, z);
      m.rotation.set(0, angle, 0);
      m.scale.set(1, 1, len);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    });
    return mesh;
  });
  // Roots across the trail: each a tapered pair of sticks, high in the middle and dipping into the ground at the ends.
  const rootGeo = new THREE.CylinderGeometry(0.6, 1, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5), rootMat = flat(0x6b4a2e);
  const roots = squares(world.ROOTS, r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]).map(list => {
    const mesh = new THREE.InstancedMesh(rootGeo, rootMat, list.length * 2);
    list.forEach(([x1, z1, x2, z2, tall, thick], i) => {
      const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, top = world.height(mx, mz) + tall - thick;
      [[x1, z1], [x2, z2]].forEach(([ex, ez], j) => {
        const end = world.height(ex, ez) - thick, run = Math.hypot(ex - mx, ez - mz);
        m.position.set(mx, top, mz);
        m.rotation.set(Math.atan2(top - end, run), Math.atan2(ex - mx, ez - mz), 0, 'YXZ');
        m.scale.set(thick, thick, Math.hypot(run, top - end));
        m.updateMatrix();
        mesh.setMatrixAt(i * 2 + j, m.matrix);
      });
    });
    return mesh;
  });
  for (const mesh of [...rocks, ...logs, ...roots]) { mesh.userData.low = mesh.castShadow = true; mesh.matrixAutoUpdate = false; scene.add(mesh); }
  // A trail over bare slickrock wears no line into it, so it is marked with painted white dashes.
  const dashes = [];
  for (const p of world.PATHS) if (p.surface === 'rock') {
    for (let i = 0, since = 0; i < p.pts.length - 2; i += 2) {
      const [x, z] = [p.pts[i], p.pts[i + 1]], dx = p.pts[i + 2] - x, dz = p.pts[i + 3] - z;
      if ((since -= Math.hypot(dx, dz)) > 0) continue;
      dashes.push([x, z, Math.atan2(dx, dz)]);
      since = 6;
    }
  }
  const dashGeo = new THREE.BoxGeometry(0.22, 0.05, 0.9), dashMat = flat(0xf4f1e8);
  for (const list of squares(dashes, d => d)) {
    const paint = new THREE.InstancedMesh(dashGeo, dashMat, list.length);
    list.forEach(([x, z, angle], i) => {
      m.position.set(x, world.height(x, z) + 0.02, z);
      m.rotation.set(0, angle, 0);
      m.scale.set(1, 1, 1);
      m.updateMatrix();
      paint.setMatrixAt(i, m.matrix);
    });
    scene.add(paint);
  }
}

// Trail work: deadfall, mud holes and flagged jump spots (trailworkMesh.js).
const gapBridges = createCrossingMesh(scene);       // the bridges over the gaps, whole or broken (crossingMesh.js)
const drawbridges = createDrawbridgeMesh(scene);   // the ones that raise and lower (drawbridgeMesh.js)
const trailWork = createTrailWorkMesh({ scene, state, retile, crossings: gapBridges });
// The story's work orders (repairs.js): what is broken and mended as drawn, the 4:10, and a thing to do where you stand.
askMachines(id => repairs.machineWorks(state, id));
askDraws(id => repairs.fixed(state, id));   // and the two bridges a work order frees (drawbridges.js)
repairs.settle(state);   // those a repair has let move on, where they went
const farCups = window.farCups = SECOND ? null : createFarCups({ scene, state });   // Wren's cups on kites and floats, in a story game
const repairMesh = createRepairMesh({ scene, state, litterMesh: l => litterMesh(l) }), ghostTrain = createGhostTrain({ scene });
const bridgeOrder = world.CROSSINGS.findIndex(c => c.order), bridgeShare = () => (repairs.partOf(state, 'bridge').laid ?? 0) / world.REPAIRS.planks.length;
if (bridgeOrder >= 0) gapBridges.show(bridgeOrder, bridgeShare() * 0.99);   // its last boards come away when it is whole
// The spot is a place for the action button, on the bike or on foot; planks are for hands, so not from the bike.
const orderHere = (x, z, onFoot) => { const q = repairs.spotAt(state, x, z); return q && (onFoot || !q.foot) ? q : null; };
// What Triangle does with a sprint running: the lift you are in the station of, or the work order you have stopped at.
const overSprint = () => !!second?.offered(bike.x, bike.z)?.some(o => o.side) || liftsNear(bike.x, bike.z).length > 0 || (Math.hypot(bike.vx, bike.vz) < 1.5 && !!orderHere(bike.x, bike.z));
function doOrder(q) {
  endRace();
  const done = () => { storyEvents(repairs.act(state, q)); sound.pickup(); if (bridgeOrder >= 0 && !world.CROSSINGS[bridgeOrder].open) gapBridges.show(bridgeOrder, bridgeShare() * 0.99); };
  if (q.job) activities.toWork({ at: [q.x, q.z], stand: q.stand, J: { ...q.job, feel: true }, label: q.label }, { finished: done });
  else done();
}
// Bev's van back to where an order has already had you (repairs.js vanAt): bike and all, a dip to black, and what she says as you get out.
const dip = document.createElement('div');
Object.assign(dip.style, { position: 'fixed', inset: '0', background: '#000', opacity: '0', transition: 'opacity .45s', pointerEvents: 'none', zIndex: 6 });
document.body.append(dip);
function rideVan(v) {
  if (dip.style.opacity !== '0' || !activities.bring()) return;
  dip.style.opacity = 1;
  setTimeout(() => {
    const [head, words] = v.go(), r = world.rescue(v.x, v.z), by = r && Math.hypot(r.x - v.x, r.z - v.z) < 22 ? r : { x: v.x + 2.5, z: v.z + 2.5, heading: Math.atan2(-1, -1) };
    putBike(by.x, by.z, by.heading);
    save();
    setTimeout(() => { dip.style.opacity = 0; answer('Bev', head, `“${words}”`, 7, { x: by.x, z: by.z }); }, 350);
  }, 480);
}
// A small thing nobody asks for (repairs.js smalls), on foot.
function smallThing(q) {
  const [head, text] = repairs.doSmall(state, q);
  if (q.scene) { save(); return moments?.play(q.scene, sceneOver); }   // the evening at the table (keys.js)
  if (q.ring) sound.bell(q.ring);
  if (q.sound) sound[q.sound]?.();
  answer('', head, text, 7, { x: q.at.x, z: q.at.z }, false, { spoken: true });   // read as speech is: big, along the bottom
  save();
}
const murphHere = (x, z) => { const m = repairs.murph(state); return m && Math.hypot(m.at[0] - x, m.at[1] - z) < 4 ? m : null; };
function hearMurph() {
  const m = repairs.murph(state), says = repairs.murphSays(state), tract = repairs.orderBook(state).find(o => o.id === m?.id)?.tract;
  if (says) { answer('Murph', `Pamphlet: ${tract.title}`, `“${says}”`, 14, { x: m.at[0], z: m.at[1] }); sound.coin(); save(); }
}
// The order wall in the shed: every order, the logbook's page and Murph's pamphlet once you have them, and, picked, an open one is told again and followed.
function orderWall() {
  activities.menu('The order wall', repairs.orderBook(state).map(o => ({ label: `${o.done ? '✓' : o.state === 'shut' ? '…' : '·'} ${o.name}`,
    note: [o.wall && `“${o.wall}”`, o.done ? `Working: ${o.on}` : o.state === 'shut' ? 'Goes up on the wall once a few more are done' : 'Still to do, whenever you like', o.page && '📄', o.tract && '📢'].filter(Boolean).join(' · '),
    go() {
      if (o.page) answer('From the logbook', o.name, `“${o.page}”`, 12, null, true);
      if (o.tract) (o.page ? speak : answer)('Murph’s pamphlet', o.tract.title, `“${o.tract.text}”`, 14, null, true);
      if (o.done && !o.page && !o.tract) answer('The order wall', o.name, o.on, 7, null, true);
      if (o.done || o.state === 'shut' || !o.say) return;
      const text = typeof o.say === 'function' ? o.say(padSeen, touch.active, state) : o.say, m = missions().find(q => q.id === `work:${o.id}`);
      answer(o.who, o.name, `“${text}”`, 12);
      if (m && state.tracked !== m.id) pickMission(m);
    } })));
}
// The trail work to hand, if stopped or nearly by a job not yet done (and not busy off the bike).
const trailJob = (x = bike.x, z = bike.z, onFoot = false) => (onFoot || Math.hypot(bike.vx, bike.vz) < 3 && !activities.busy()) ? jobHere(state, x, z) : null;
function workHere(job) {
  const crew = meetups.crewJob(job);              // the Friday dig: half the strokes, their tools, beers after
  activities.work(crew ? { ...job, J: crew } : job, !!crew || hasTool(state, job.kind), {
    progress: (j, share) => trailWork.progress(j, share),
    finished(j) {
      const pay = finishJob(state, j) + (crew ? meetups.dug() : 0), J = JOBS[j.kind];
      trailWork.finished(j);
      if (j.kind === 'dig') {                   // back on the bike at the top of the run-in, to try it
        const d = world.DIGS[j.i], back = d.len / 2 + 14;
        park(d.x - Math.sin(d.angle) * back, d.z - Math.cos(d.angle) * back);
        bike.heading = d.angle;
      }
      sound.pickup();
      if (j.kind === 'bridge') minimap.bridges();
      if (j.kind === 'draw') { replan(); setTimeout(() => toast(DRAWS[j.i].after ?? 'It works.', 9), 5000); }
      if (j.kind === 'berm') { const [x, z, heading] = world.BERM_SPOTS[j.i].from; park(x, z); bike.heading = heading; }   // set down before the bend, to rail it
      if (j.kind === 'rollers') { const d = world.ROLL_SPOTS[j.i]; park(d.x - Math.sin(d.angle) * 14, d.z - Math.cos(d.angle) * 14); bike.heading = d.angle; }
      earn(pay, `${J.done}${j.trail ? ` on ${j.trail}` : ''}${j.kind === 'deadfall' || j.kind === 'mud' ? '.' : j.kind === 'bridge' ? '. Ride it.' : j.kind === 'draw' ? '. Listen for the bell.' : j.kind === 'rollers' ? '. Pump them: press into each dip, let go over the top.' : '. Give it a go!'}`);
    },
  });
}

// What there is to find is in boxes (boxes.js, boxMesh.js); a thing taken out of one is drawn by itself for a moment.
const boxMesh = window.boxMesh = createBoxMesh({ scene, world, state, itemFor(s) {
  const item = s.cloth ? buildItem('cloth', CLOTH[s.cloth]) : s.supply ? buildItem('supply', { kind: s.supply })
    : buildItem(s.kits ? 'kit' : s.gear ?? s.slot, s.kits ? {} : s.gear ? (s.gear === 'sling' ? SLINGS[s.id] : s.gear === 'rod' ? { id: s.id, ...RODS[s.id] } : {}) : PARTS[s.slot].find(q => q.id === s.id));
  if (item.userData.stump) item.remove(...item.userData.stump);
  return item;
} });

// Fresh drops (drops.js) lie in cardboard boxes (never called parcels where you can read it: those are what you carry for the shops), and are drawn anew when one moves on. One you have opened stays till you have gone. Returns those out now, as boxes.
let dropSig = '', dropsNow = [], parcels = [];
function showDrops() {
  const at = activities.standing() ?? bike, sig = Math.floor((state.odo ?? 0) * drops.DROPS / drops.EVERY) + '|' + (state.drops?.length ?? 0), gone = parcels.some(p => p.taken && Math.hypot(p.x - at.x, p.z - at.z) > 60);   // a drop moves every EVERY / DROPS metres
  if (sig === dropSig && !gone) return dropsNow;
  dropSig = sig;
  state.drops = drops.prune(state.odo, state.drops ?? []);
  parcels = parcels.filter(p => p.taken && Math.hypot(p.x - at.x, p.z - at.z) <= 60);
  dropsNow = drops.live(state.odo, state.drops).map(d => dressDrop(state, state.free ? d : drops.suited(d, [state.build, ...(state.garage ?? []).map(b => b.build)], owns))).map(d => calmer?.plain(d, d.k * 31 + d.g) ?? d).map(d => ({ id: `drop:${d.key}`, no: d.k * 7 + d.g, style: 'parcel', x: d.x, z: d.z, a: d.a ?? 0, spot: `in a cardboard box ${d.spot}`, drop: d, tint: '#' + world.RARITY[world.rarity(d)].color.toString(16).padStart(6, '0') }));
  boxMesh.show([...boxes.BOXES, ...dropsNow, ...parcels]);
  return dropsNow;
}

// Bottle caps on the trails: one shape drawn once per cap, shrunk to nothing when collected.
const capAt = [];   // [mesh, place in it] a cap
{
  const m = new THREE.Object3D(), geo = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10).rotateX(Math.PI / 2), gold = flat(0xf2c531);
  for (const list of squares(world.CAPS.map(([x, z], i) => [x, z, i]), c => c)) {
    const mesh = new THREE.InstancedMesh(geo, gold, list.length);
    list.forEach(([x, z, i], k) => {
      m.position.set(x, world.height(x, z) + 0.7, z);
      m.rotation.y = x;
      m.scale.setScalar(1);
      m.updateMatrix();
      mesh.setMatrixAt(k, m.matrix);
      capAt[i] = [mesh, k];
    });
    mesh.computeBoundingSphere();      // round all of them, found or not
    scene.add(mesh);
  }
}
// Race plates: an old number plate nailed to a tree beside the trail, its number painted on.
const plates = world.PLATES.map((p, i) => {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 128, 96);
  x.fillStyle = ['#c23a3a', '#2a5bd8', '#2e9e5b'][i % 3]; x.fillRect(0, 0, 128, 18);
  x.fillStyle = '#1c1c1e'; x.font = 'bold 56px sans-serif'; x.textAlign = 'center'; x.fillText(p.n, 64, 76);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }));
  const [up, out] = plateAt(p), px = p.x + Math.sin(p.facing) * out, pz = p.z + Math.cos(p.facing) * out; m.position.set(px, world.height(px, pz) + up, pz);
  m.rotation.set(0, p.facing, 0.08);
  m.visible = !state.plates.includes(i);
  scene.add(m);
  return m;
});
// Litter just off the trails: a crushed can, a soda can, a bottle or a wrapper, lying in the grass.
const litterMesh = l => {
  const g = new THREE.Group();
  if (l.kind === 'can' || l.kind === 'soda') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.09, 8).scale(1, 1, 0.6), flat(l.kind === 'can' ? 0xc8ccd2 : 0xc2342b));
    c.rotation.z = Math.PI / 2; c.position.y = 0.025; g.add(c);
  } else if (l.kind === 'bottle') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.2, 8), new THREE.MeshLambertMaterial({ color: 0x3f7a3a, transparent: true, opacity: 0.85 }));
    c.rotation.z = Math.PI / 2; c.position.y = 0.035; g.add(c);
  } else {
    const c = new THREE.Mesh(new THREE.BoxGeometry(l.kind === 'gel' ? 0.06 : 0.13, 0.01, l.kind === 'gel' ? 0.11 : 0.05), flat(l.kind === 'gel' ? 0xf59e0b : 0x2563eb));
    c.position.y = 0.01; g.add(c);
  }
  g.position.set(l.x, world.height(l.x, l.z), l.z);
  g.rotation.y = l.yaw;
  scene.add(g);
  return g;
};
const litter = world.LITTER.map((l, i) => { const g = litterMesh(l); g.visible = !state.litter.includes(i); return g; });
const hideCap = i => { const [mesh, k] = capAt[i]; mesh.setMatrixAt(k, new THREE.Matrix4().makeScale(0, 0, 0)); mesh.instanceMatrix.needsUpdate = true; };
state.capsGot.forEach(i => capAt[i] && hideCap(i));

// Sprints: a short wooden post beside the trail at each end (runs.js, sprintPosts). They never move, so all of them are one mesh (bakeFlat).
{
  const posts = new THREE.Group();
  for (const { x, z, bands } of sprintPosts()) {
    const y = world.height(x, z);
    posts.add(box(0.15, 1.5, 0.15, 0x7a5c3e, x, y + 0.4, z), box(0.19, 0.05, 0.19, 0x5f462f, x, y + 1.17, z));
    for (let i = 0; i < bands; i++) posts.add(box(0.165, 0.09, 0.165, 0xf0ebdf, x, y + 1.0 - i * 0.17, z));
  }
  scene.add(bakeFlat(posts));
}

// Summits: a cairn on each high point.
for (const s of world.SUMMITS) {
  const y = world.height(s.x, s.z);
  [[0.5, 0.3], [0.36, 0.85], [0.24, 1.25]].forEach(([r, up]) => {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), flat(0x9a9c96));
    rock.position.set(s.x, y + up, s.z);
    rock.castShadow = true;
    scene.add(rock);
  });
}

// Lifts (lifts.js draws them, from where world.js's layLifts put their stations, pads and towers): chairs, gondolas, T-bars and
// bike elevators, ridden from the bottom or a mid station (Enter or d-pad left/right). A ferry (world.FERRIES) is a lift with no
// line: a dock at each end and a boat going back and forth, taken from either dock.
const LIFT_ICON = { chair: '🚡', gondola: '🚠', tbar: '🎿', cable: '⏫', rail: '🚞', cask: '🛢️', tractor: '🚜' };
const FERRY_LIFTS = world.FERRIES.flatMap(f => [{ name: f.name, from: f.a, to: f.b, kind: 'boat', dest: f.to }, { name: f.name, from: f.b, to: f.a, kind: 'boat', dest: f.back, twin: true }]);
const lifts = [...world.LIFTS.map(l => drawLift(scene, l, flat)), ...FERRY_LIFTS.map(ferryOf)];
// A ferry's docks and boat. The boat rides the water between the two docks (out from each about 14 m), and waits a little at each.
function ferryOf(l) {
  const [ax, az] = l.from, [bx, bz] = l.to, len = Math.hypot(bx - ax, bz - az), heading = Math.atan2(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
  const sea = world.WATERS.find(w => { let c = false; const p = w.p, x = ax + ux * len / 2, z = az + uz * len / 2; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) c = !c; return c; });
  const y = sea ? sea.y : world.height(ax, az);
  const chairs = [];
  if (!l.twin) {
    for (const [ex, ez, s] of [[ax, az, 1], [bx, bz, -1]]) {                    // a plank dock on posts, out over the water
      const { y: top, parts } = s > 0 ? ferryDock(ax, az, bx, bz) : ferryDock(bx, bz, ax, az), from = parts[0][0];
      for (const [v0, v1, y0, y1] of parts) {                                    // the first one a gangway, where the land lies lower
        const m = box(2.6, 0.18, Math.hypot(v1 - v0, y1 - y0), 0x8a6a45, ex + ux * s * (v0 + v1) / 2, (y0 + y1) / 2, ez + uz * s * (v0 + v1) / 2);
        m.rotation.set(-Math.atan2(y1 - y0, v1 - v0), s > 0 ? heading : heading + Math.PI, 0, 'YXZ');
      }
      for (const d of parts.length > 1 ? [from + 7, 15.5] : [Math.max(5, from + 0.5), 10, 15.5]) for (const side of [-1, 1]) box(0.18, top - y + 1.2, 0.18, 0x5a4a40, ex + ux * s * d + uz * side * 1.2, (top + y - 1.2) / 2, ez + uz * s * d - ux * side * 1.2);
    }
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 8), flat(0xf2efe6)); hull.position.y = 0.3; hull.castShadow = true; boat.add(hull);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.25, 8.05), flat(0x2f5d8a)); stripe.position.y = 0.55; boat.add(stripe);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 2.8), flat(0xe8dcc0)); cabin.position.set(0, 1.6, -0.6); cabin.castShadow = true; boat.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.15, 3.2), flat(0xc0362c)); roof.position.set(0, 2.45, -0.6); boat.add(roof);
    scene.add(boat);
    chairs.push(boat);
  }
  const at = t => [ax + ux * (14 + (len - 28) * t), y, az + uz * (14 + (len - 28) * t)];
  return { ...l, len, heading, at, chairs, boat: true };
}
// Covered bridges are coveredMesh.js's, on the deck the bike rides (world.height); their walls are solid. The other styles are here.
const beforeBridges = scene.children.length;
for (const br of world.BRIDGES) {
  if (br.high || br.draw) continue;  // over a gap: drawn by crossingMesh.js; or one that raises and lowers: by drawbridgeMesh.js
  const g = new THREE.Group(), W = br.w, L = br.len;
  const part = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  if (br.style === 'foot') {         // a footbridge (world.js layFootbridges): planks on two stringers, post and rail sides, trestle legs to the stream bed
    const red = MAP_ID === 'fourwinds' && br.a[0] > 550, TIMBER = 0x8b6b46, DARK = red ? 0xb7382a : 0x5e4631, RAIL = 1.05;   // vermilion rails in Momiji
    for (let u = 0.11; u < L; u += 0.22) part(W, 0.06, 0.19, (Math.round(u / 0.22) * 7) % 3 ? TIMBER : 0x7d5f3e, 0, -0.03, u);
    for (const sd of [-1, 1]) {
      part(0.16, 0.3, L, 0x4a3828, sd * (W / 2 - 0.3), -0.21, L / 2);
      part(0.09, 0.09, L, DARK, sd * (W / 2 - 0.05), RAIL, L / 2);
      part(0.05, 0.07, L, DARK, sd * (W / 2 - 0.05), RAIL * 0.52, L / 2);
      const n = Math.max(1, Math.round(L / 2.2));
      for (let i = 0; i <= n; i++) part(0.11, RAIL + 0.3, 0.11, DARK, sd * (W / 2 - 0.05), RAIL / 2 - 0.12, Math.min(L - 0.06, Math.max(0.06, L * i / n)));
    }
    const legs = Math.max(0, Math.round((br.wet[1] - br.wet[0]) / 6));   // a bent of two legs and a cross beam every 6 m or so of water
    for (let i = 0; i < legs; i++) {
      const u = br.wet[0] + (br.wet[1] - br.wet[0]) * (i + 0.5) / legs, down = br.ya + (br.yb - br.ya) * u / L - br.bed + 0.3;
      for (const sd of [-1, 1]) part(0.18, down, 0.18, 0x4a3828, sd * (W / 2 - 0.3), -down / 2 - 0.3, u);
      part(W - 0.3, 0.14, 0.14, 0x4a3828, 0, -0.45, u);
    }
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    g.traverse(o => { if (o.isMesh && o.geometry.parameters.width * o.geometry.parameters.height * o.geometry.parameters.depth < 0.004) o.castShadow = false; });
    scene.add(bakeFlat(g));
    continue;
  }
  if (br.style === 'boardwalk') {   // out over the shallows between the keys (Fat Tire Island): planks on beams, a white rope rail on posts, piles down to the sea bed
    const n = Math.round(L / 0.9), bays = Math.max(2, Math.round(L / 7)), WOOD = [0xc2a878, 0xb59a6a, 0xcdb58a], AT = u => [br.a[0] + Math.sin(br.heading) * u, br.a[1] + Math.cos(br.heading) * u];
    for (let i = 0; i < n; i++) part(W, 0.08, L / n - 0.05, WOOD[i * 7 % 3], 0, -0.04, (i + 0.5) * L / n);   // three planks to a piece: the gaps read the same and a long bridge stays light
    for (const sd of [-1, 1]) part(0.18, 0.32, L, 0x7a6244, sd * (W / 2 - 0.35), -0.24, L / 2);
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(L - 0.1, Math.max(0.1, L * i / bays)), [x, z] = AT(u), top = br.ya + (br.yb - br.ya) * u / L, down = Math.min(14, Math.max(0.6, top - world.bedAt(x, z) + 0.8));
      for (const sd of [-1, 1]) { part(0.24, down, 0.24, 0x6b563c, sd * (W / 2 - 0.1), -down / 2, u); part(0.13, 1.15, 0.13, 0xf2efe6, sd * (W / 2 - 0.02), 0.55, u); }
      part(W, 0.2, 0.2, 0x6b563c, 0, -0.45, u);
      if (i < bays) for (const sd of [-1, 1]) for (const h of [0.98, 0.55]) part(0.05, 0.05, L / bays, 0xe9dcc0, sd * (W / 2 - 0.02), h, L * (i + 0.5) / bays);
    }
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    g.traverse(o => { if (o.isMesh && o.geometry.parameters.width * o.geometry.parameters.height * o.geometry.parameters.depth < 0.03) o.castShadow = false; });
    scene.add(bakeFlat(g));
    continue;
  }
  if (br.style === 'arch') {        // a stone arch (Strade Bianche's roads): a deck between low parapets, spandrel walls round one arch, abutments
    const STONE = 0xb9a888, CAP = 0xd6cab0, n = Math.max(6, Math.round(L / 1.5)), RISE = 3.2;
    part(W + 0.3, 0.4, L, 0xcfc3a4, 0, -0.2, L / 2);
    for (const sd of [-1, 1]) { part(0.45, 0.85, L, STONE, sd * (W / 2 + 0.08), 0.42, L / 2); part(0.56, 0.12, L, CAP, sd * (W / 2 + 0.08), 0.9, L / 2); }
    for (let i = 0; i < n; i++) {                                     // the arch's opening falls away from its crown to the springing at each end
      const u = (i + 0.5) / n, t = 2 * u - 1, open = -0.95 - RISE * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
      part(W + 0.5, -0.4 - open, L / n + 0.02, i % 2 ? STONE : 0xb1a080, 0, (-0.4 + open) / 2, u * L);
      part(W + 0.52, 0.2, L / n + 0.03, 0x8f826a, 0, open + 0.1, u * L);   // the ring of voussoirs, a shade darker
    }
    for (const z of [0.7, L - 0.7]) part(W + 1.2, 5, 1.6, 0x9e9076, 0, -2.6, z);
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    scene.add(bakeFlat(g));
    continue;
  }
  if (br.style === 'truss') {        // an iron pony truss (Driftless's town roads): a plank deck, a steel truss down each side, stone abutments
    const IRON = 0x4f6a5a, H = 2.6;
    part(W + 0.4, 0.3, L, 0x6b5a48, 0, -0.14, L / 2);
    for (const sd of [-1, 1]) {
      const [lo, hi] = br.sides?.[sd] ?? [0, L], N = hi - lo, bay = Math.max(3, N / Math.max(2, Math.round(N / 4))), x = sd * (W / 2 + 0.15);   // a side starts further on where another way crosses the deck's end (world.js openTrusses)
      part(0.22, 0.35, N, IRON, x, 0.1, (lo + hi) / 2);            // bottom chord
      part(0.22, 0.25, N - 2 * bay * 0.5, IRON, x, H, (lo + hi) / 2);   // top chord, short of the ends
      for (const u of [0.1, N - 0.1]) { const m = part(0.2, Math.hypot(bay * 0.5, H), 0.2, IRON, x, H / 2, lo + (u < N / 2 ? bay * 0.25 : N - bay * 0.25)); m.rotation.x = (u < N / 2 ? 1 : -1) * Math.atan2(bay * 0.5, H); }   // end posts, leaning in
      for (let u = bay * 0.5; u < N - bay * 0.49; u += bay) {
        part(0.14, H, 0.14, IRON, x, H / 2, lo + u);               // verticals
        if (u + bay < N - bay * 0.49) { const m = part(0.08, Math.hypot(bay, H), 0.08, IRON, x, H / 2, lo + u + bay / 2); m.rotation.x = (u + bay / 2 < N / 2 ? -1 : 1) * Math.atan2(bay, H); }   // diagonals, down toward the middle
      }
    }
    for (const z of [0.9, L - 0.9]) part(W + 1.2, 4, 1.8, 0x8c8e89, 0, -2.3, z);
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    scene.add(bakeFlat(g));
    continue;
  }
  if (br.style === 'stone') {        // a Highland stone bridge (Highland Isle): one rubble arch, the deck between low parapets, abutments
    const STONE = 0x8a8780, DARK = 0x6f6c66, CAP = 0x9d9a92, n = Math.max(6, Math.round(L / 1.2));
    const mx = br.a[0] + Math.sin(br.heading) * L / 2, mz = br.a[1] + Math.cos(br.heading) * L / 2;
    const rise = Math.max(1.2, (br.ya + br.yb) / 2 - world.height(mx, mz, false) - 0.4);   // deck to the burn's bed
    part(W, 0.12, L, 0x77736b, 0, -0.06, L / 2);                    // the road over it, gravelled
    for (let i = 0; i < n; i++) {                                    // the spandrels: deck down to the arch's curve, in slices
      const u = (i + 0.5) / n, under = 0.5 + rise * (2 * u - 1) ** 2 * 1.1, d = L / n + 0.02;
      part(W + 0.9, under, d, i % 2 ? STONE : DARK, 0, -under / 2 - 0.1, u * L);
    }
    for (const sd of [-1, 1]) {
      part(0.45, 0.85, L + 0.6, STONE, sd * (W / 2 + 0.22), 0.42, L / 2);   // parapets
      part(0.55, 0.12, L + 0.6, CAP, sd * (W / 2 + 0.22), 0.9, L / 2);      // cope stones
    }
    for (const z of [0.8, L - 0.8]) part(W + 1.4, rise + 2.5, 2, DARK, 0, -(rise + 2.5) / 2, z);   // abutments, down into the banks
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    scene.add(bakeFlat(g));
    continue;
  }
  if (br.style === 'span') {         // an open span (Four Winds' Headlands Bridge): a red deck and rails, two towers, the cables between
    const RED = 0xc0452f;
    part(W + 0.4, 0.5, L, 0x4b4f54, 0, -0.25, L / 2);
    part(W + 0.8, 0.8, L, RED, 0, -0.9, L / 2);
    for (const sd of [-1, 1]) {
      part(0.12, 1.1, L, RED, sd * (W / 2 + 0.06), 0.55, L / 2);
    }
    const TOWER = 24, towers = [L * 0.22, L * 0.78];
    for (const u of towers) {
      for (const sd of [-1, 1]) {   // each leg to the sea bed or the rock under it: the lowest there is a few metres about, as a cliff falls away and a long deck leans
        const v = sd * (W / 2 + 0.9), sx = Math.sin(br.heading), cz = Math.cos(br.heading), under = Math.min(...[-6, -3, 0, 3, 6].map(d => world.height(br.a[0] + sx * (u + d) + cz * v, br.a[1] + cz * (u + d) - sx * v, false)));
        const down = br.ya + (br.yb - br.ya) * u / L - under + 1;
        part(1.1, TOWER + down, 1.4, RED, v, (TOWER - down) / 2, u);
      }
      for (const y of [TOWER - 1, TOWER * 0.55]) part(W + 3, 1.2, 1.2, RED, 0, y, u);
    }
    // Main cables: towers to the deck's middle and out to the ends, with hangers every 6 m.
    const cable = u => u < towers[0] ? 1.6 + (TOWER - 1.6) * (u / towers[0]) ** 1.6 : u > towers[1] ? 1.6 + (TOWER - 1.6) * ((L - u) / (L - towers[1])) ** 1.6
      : 3 + (TOWER - 3) * (((u - L / 2) / (towers[1] - L / 2)) ** 2);
    for (const sd of [-1, 1]) {
      const pts = [];
      for (let u = 0; u <= L; u += 2) pts.push(new THREE.Vector3(sd * (W / 2 + 0.9), cable(u), u));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: RED })));
      const hang = [];                // the hangers, all in one set of lines
      for (let u = 3; u < L; u += 6) hang.push(new THREE.Vector3(sd * (W / 2 + 0.9), 1, u), new THREE.Vector3(sd * (W / 2 + 0.9), cable(u), u));
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(hang), new THREE.LineBasicMaterial({ color: RED })));
    }
    for (const u of [0.9, L - 0.9]) part(W + 1.2, 6, 2.2, 0x8c8e89, 0, -3.6, u);
    g.position.set(br.a[0], br.ya, br.a[1]);
    g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
    scene.add(g);
    continue;
  }
  if (br.own) continue;                                 // a street in itself (centersExtra.js)
  coveredBridge(g, br);
  g.position.set(br.a[0], br.ya, br.a[1]);
  g.rotation.set(-Math.asin((br.yb - br.ya) / L), br.heading, 0, 'YXZ');
  scene.add(g);
}
for (const g of scene.children.slice(beforeBridges)) g.traverse(o => o.layers.enable(MIRROR));   // bridges in the water under them (looks.js)
// The train station (venues.js STATION): a timber platform, a shelter with a bench, a sign with the station's name, and
// a length of track with a buffer stop at each end and a coach waiting. Ridge and Gap's is its old depot on the rail
// trail, so there it is only the sign and a bench. Looks only: Enter (d-pad left/right) beside the sign boards.
let coach = null;       // the one waiting at the platform
const railStation = STATION && (!SECOND || BARE) ? (await import('./stationMesh.js')).buildStation(world, STATION, MAP_ID) : null;   // an island's own, and its railway (stationMesh.js); the told stories have the one they were written at
if (railStation) {
  scene.add(railStation.group);
  for (const p of railStation.parts) if (p.userData.over) p.traverse(o => o.layers.enable(MIRROR));   // what stands in the water, in the water under it
  scene.add(coach = (await import('./stationMesh.js')).buildCoach(world, STATION, MAP_ID));
} else if (STATION) {
  const { x: sx, z: sz, facing: f } = STATION, fx = Math.sin(f), fz = Math.cos(f), rx = fz, rz = -fx;
  const at = (a, b) => [sx + rx * a + fx * b, sz + rz * a + fz * b];
  const part = (w, h, d, color, a, b, up, ground, into = built) => { // a box in the station's frame, up metres over the ground at (a, b)
    const [x, z] = at(a, b), m = box(w, h, d, color, x, (ground ?? bareAt(x, z)) + up, z);
    m.rotation.y = f;
    into.add(m);
    return m;
  };
  const built = new THREE.Group();                                 // every box of it, made one mesh once they are all in
  if (!STATION.depot) {
    for (let a = -PLATFORM / 2 + 1; a < PLATFORM / 2; a += 2) {     // the platform, in 2 m lengths that follow the ground
      const [x, z] = at(a, 2.75), y = Math.max(...[[a - 1, 1], [a + 1, 1], [a - 1, 4.5], [a + 1, 4.5]].map(p => bareAt(...at(...p))));
      part(2.02, 0.4, 3.5, 0x8d8577, a, 2.75, 0.05, y);
      part(2.02, 0.03, 0.25, 0xe8c547, a, 4.3, 0.26, y);
    }
    const roofY = bareAt(...at(4, 2.7)) + 2.8;               // the shelter: four posts, a roof, a bench under it
    for (const [a, b] of [[1.5, 1.5], [6.5, 1.5], [1.5, 3.9], [6.5, 3.9]]) { const h = roofY - bareAt(...at(a, b)); part(0.15, h, 0.15, 0x5a4a40, a, b, h / 2); }
    part(6, 0.15, 3.2, 0x7a3b2c, 4, 2.7, 0.05, roofY);
    part(3, 0.1, 0.5, 0x8b5a2b, 4, 3.6, 0.75, roofY - 2.8);
    // The track: sleepers, two rails, a red buffer stop at each end, and a green coach on it.
    const west = world.REPAIRS ? -44 : -TRACK / 2;                  // where the story's trains come in from (scenes.js) the line goes on, and has no stop
    for (let a = west; a <= TRACK / 2; a += 0.75) part(0.22, 0.12, 2.5, 0x5b4636, a, 6.4, 0.02);
    for (let a = west + 2; a < TRACK / 2; a += 4) for (const s of [-0.72, 0.72]) part(4.02, 0.12, 0.08, 0x7c7f84, a, 6.4 + s, 0.14);
    for (const a of [-TRACK / 2 - 0.4, TRACK / 2 + 0.4]) if (a > west) part(0.4, 0.9, 2.2, 0xb83a2e, a, 6.4, 0.45);
    const cy = bareAt(...at(-4, 6.4));
    coach = new THREE.Group();
    part(13, 2.5, 2.8, 0x2f5d3a, -4, 6.4, 2.1, cy, coach);          // the coach
    part(13.2, 0.25, 3, 0x4b4f54, -4, 6.4, 3.45, cy, coach);
    for (const b of [6.4 - 1.41, 6.4 + 1.41]) part(11, 0.75, 0.02, 0x1d2730, -4, b, 2.5, cy, coach);
    for (const a of [-8.5, 0.5]) part(2.2, 0.6, 1.9, 0x222222, a, 6.4, 0.55, cy, coach);
    scene.add(coach = bakeFlat(coach));
  } else part(3, 0.1, 0.5, 0x8b5a2b, -4, 0.8, 0.5);                // at the depot, a bench by the door
  // The sign: two posts and a board with the station's name on it, both sides.
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#1f3b5a'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#f4f1e6'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(STATION.name, 256, 50);
  const [bx, bz] = at(-PLATFORM / 2 + 2.5, 0.4), by = bareAt(bx, bz);
  for (const a of [-PLATFORM / 2 + 0.7, -PLATFORM / 2 + 4.3]) part(0.12, 2.6, 0.12, 0x3a3a3a, a, 0.4, 1.3, by);
  const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
  for (const turn of [0, Math.PI]) {                               // one face toward the track, one toward the way in
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.68), face);
    board.position.set(bx + Math.sin(f + turn) * 0.03, by + 2.3, bz + Math.cos(f + turn) * 0.03);
    board.rotation.y = f + turn;
    scene.add(board);
  }
  part(3.6, 0.68, 0.04, 0x1f3b5a, -PLATFORM / 2 + 2.5, 0.4, 2.3, by);
  scene.add(bakeFlat(built));
  built.children.forEach(m => { m.receiveShadow = true; });
}
// Standing by the station, slow enough to get off.
// No train leaves it in the story Second Best Day Ever: the other islands are Explore's (Finn, 2026-12-25).
const TRAINS = STATION && !SECOND;
const atStation = () => TRAINS && Math.hypot(STATION.x - bike.x, STATION.z - bike.z) < BOARD && Math.hypot(bike.vx, bike.vz) < 3;
// The start card for the train: one line to each other map. Everything you carry comes along; this map keeps what you
// found here (main.js reads the arrival back in on the next page load).
function trainCard() {
  activities.menu(`${STATION.name}: trains and ferries`, withNight([...loopStops(-1), ...crossings(null)].sort((a, b) => a.label.startsWith('🔒') - b.label.startsWith('🔒'))));   // what goes nowhere yet comes last
}
// The night train (night/line.js), in Explore, at an island with a line: second on the card while it is dark, last by day. One line of its own; whoever is in a hurry has the others as they were.
function withNight(list) {
  if (!state.roam || !NIGHT_CALLS.includes(MAP_ID) || !mayLeave(state, MAP_ID)) return list;
  const clock = state.settings.daynight ? state.clock : NIGHT_LEAVES, dark = boardsAt(clock) === clock, stops = nightStops(nightFrom(MAP_ID, clock));
  list.splice(dark ? Math.min(1, list.length) : list.length, 0, { label: 'The night train', note: `${dark ? 'It’s in.' : `Leaves at ${oclock(NIGHT_LEAVES)}. You’d wait on the platform.`} Sleepers, a dining car, ${stops.length} stops till morning. Get off at any of them`,
    go() { save(); sessionStorage.setItem('altbike.night' + TEST, JSON.stringify({ from: MAP_ID, clock: boardsAt(clock) })); castOff(MAP_ID, 'night'); } });
  return list;
}
// In a story game the islands open as it goes (isles.js OPENS); a shut one's line says what it waits for.
const isleOpen = id => isOpen(state, id, inStory(state), MAP_ID === 'fourwinds' ? state.work?.done : []);
// Where a halt or a far station's own boat or train goes. In a story, nowhere: only its trains leave the island, from the town (Finn, 2026-12-30, of Fog Cove Landing in Story mode: "It's fine for not story mode, but you know").
const goesTo = port => SECOND ? [] : departures(MAP_ID, port).map(d => MAPS[d.id].name);
// For the map: a far station with nowhere open yet, what its shut islands wait for, and a halt whose line stands still.
const shutAt = port => departures(MAP_ID, port).map(d => d.id).filter(id => !isleOpen(id));
const farShut = port => shutAt(port).length === departures(MAP_ID, port).length;
const waitsFor = port => shutLines(state, shutAt(port)).map(q => `. ${q.label}: ${q.note.charAt(0).toLowerCase()}${q.note.slice(1)}`).join('');
const haltStill = h => { const l = RAIL.lines.find(q => q.halt === h.name); return l && repairs.lineStopped(state, l) ? l : null; };
// The lines off this island (isles.js): every other island from the station, or from a far station on Four Winds the ones
// whose line comes in there. Everything you carry comes along; this island keeps what you found here (main.js reads the
// ticket back in on the next page load, and index.html draws the crossing while the next island is made).
// Where on Four Winds this trip off it began (sessionStorage 'altbike.back': { isle, port }), so the way back lands you there.
function readBack() { try { return JSON.parse(sessionStorage.getItem('altbike.back')); } catch { return null; } }
// The page goes, and comes back on the other island.
function castOff(id, by) {
  document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;background:#f6e7c4;color:#7a5a3a;display:flex;align-items:center;justify-content:center;font:600 15px 'Avenir Next','Helvetica Neue',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;z-index:99">${by === 'heli' ? 'Lifting off' : by === 'ferry' ? 'Casting off' : 'All aboard'} for ${by === 'night' ? 'the night train' : MAPS[id].name}…</div>`);
  setTimeout(() => chooseMap(id), 400);
}
// From the chart past the edge of the full map (bigmap.js), in Explore: the helicopter, to any island there is, from wherever you are.
function flyTo(id) {
  if (!mayLeave(state, MAP_ID)) return toast('Rail pass needed. Finish the first rides and the jobs here to earn a pass off the island.', 5);
  save();
  sessionStorage.setItem('altbike.train', flight(MAP_ID, id));
  castOff(id, 'heli');
}
function crossings(port) {
  if (!mayLeave(state, MAP_ID)) return [{ label: 'Rail pass needed', note: 'Finish the first rides and the jobs here to earn a pass off the island', go() {} }];
  const back = readBack();
  const wren = !state.roam && repairs.lookFor(state), next = state.roam ? [] : wren ? [wren] : repairs.headedFor(state), all = departures(MAP_ID, port, back), lines = all.filter(d => isleOpen(d.id)), shut = shutLines(state, all.filter(d => !isleOpen(d.id)).map(d => d.id));
  const high = repairs.CHAPTERS.find(c => c.arrive), first = id => id === high.map && state.chapter === high.n && next.includes(id) && !JSON.parse(localStorage.getItem(keyFor(id, SAVE_TAG)) || '{}').work?.arrived;   // the first time in the story it comes in high up, whichever island you come from
  if (state.roam) { const at = bestFirst(lines.map(d => d.id)); lines.sort((a, b) => at.indexOf(a.id) - at.indexOf(b.id)); }
  return [...lines.filter(d => next.includes(d.id)), ...lines.filter(d => !next.includes(d.id))].map(d => ({   // where the next work orders are comes first
    label: first(d.id) ? `The mountain railway to ${MAPS[d.id].name}` : d.label, note: first(d.id) ? 'Your next work orders are there. Over the water and in through the Nordkette' : next.includes(d.id) ? `${wren ? 'It’s the picture on the postcards.' : 'Your next work orders are there.'} ${d.note}` : d.note,
    go() {
      save();
      const t = ticket(MAP_ID, d.id, port, back);
      sessionStorage.setItem('altbike.train', first(d.id) ? JSON.stringify({ ...JSON.parse(t), by: 'tunnel', port: high.arrive.port }) : t);
      if (MAP_ID === 'fourwinds') sessionStorage.setItem('altbike.back', JSON.stringify({ isle: d.id, port: port ?? null }));
      castOff(d.id, d.by);
    },
  })).concat(shut.map(q => ({ ...q, go() {} })));
}
// ---- The Loop Line (world.LOOP): a railcar that goes round the edge of the map, calling at a halt in each country and at the
// town's station. A halt is a short platform with a sign and a cream and red railcar waiting on a length of track, set back
// from its path; all its boxes are one mesh. Enter there (or at the station) rides to any other stop, bike and all. ----
const LOOP = world.LOOP;
for (const h of LOOP) {
  const g = new THREE.Group(), fx = Math.sin(h.face), fz = Math.cos(h.face), rx = fz, rz = -fx;
  const at = (a, b) => [h.x + rx * a - fx * b, h.z + rz * a - fz * b];           // a along the platform, b back from the path
  const lam = {}, part = (w, ht, d, color, a, b, up, ground) => {
    const [x, z] = at(a, b), m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), lam[color] ??= new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, (ground ?? bareAt(x, z)) + up, z);
    m.rotation.y = h.face;
    g.add(m);
  };
  if (h.end) { stationYard(h); continue; }
  if (h.shelter) { shadeYard(h); stationYard(h); continue; }
  const y = Math.max(...[[-4, 2], [4, 2], [-4, 6.5], [4, 6.5]].map(q => bareAt(...at(...q))));
  part(9, 0.6, 2.4, 0x8d8577, 0, 2.6, -0.1, y);                                  // the platform and its yellow edge
  part(9, 0.03, 0.2, 0xe8c547, 0, 3.65, 0.21, y);
  if (!RAIL.lines.some(l => l.halt === h.name)) {                              // a railcar waiting on its track, where no railway runs over the halt (trains.js)
    part(13, 0.5, 2.6, 0x6b6257, 0, 5.4, -0.2, y);                               // ballast, two rails, buffer stops
    for (const b of [4.68, 6.12]) part(13, 0.1, 0.08, 0x7c7f84, 0, b, 0.1, y);
    for (const a of [-6.7, 6.7]) part(0.35, 0.8, 2, 0xb83a2e, a, 5.4, 0.45, y);
    part(8, 1.1, 2.5, 0xa8322a, 0, 5.4, 1.0, y);                                 // the railcar: red below, cream above, a grey roof
    part(8, 1.2, 2.5, 0xf1e7cf, 0, 5.4, 2.15, y);
    part(8.3, 0.18, 2.7, 0x4b4f54, 0, 5.4, 2.84, y);
    for (const b of [5.4 - 1.26, 5.4 + 1.26]) part(6.6, 0.7, 0.02, 0x1d2730, 0, b, 2.2, y);
    for (const a of [-2.6, 2.6]) part(1.6, 0.5, 1.8, 0x222222, a, 5.4, 0.3, y);
  }
  for (const a of [-3.6, -1.6]) part(0.1, 2.5, 0.1, 0x3a3a3a, a, 1.6, 1.45, y);  // the sign's posts
  scene.add(bakeFlat(g));
  g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const q = c.getContext('2d');
  q.fillStyle = '#7a1f1a'; q.fillRect(0, 0, 512, 128);
  q.fillStyle = '#f4f1e6'; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.font = 'bold 50px sans-serif'; q.fillText(h.name, 256, 46);
  q.font = '26px sans-serif'; q.fillText(goesTo(h.name).length ? 'Loop Line · Far station' : 'The Loop Line', 256, 100);
  const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }), [bx, bz] = at(-2.6, 1.6);
  for (const turn of [0, Math.PI]) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), face);
    board.position.set(bx + Math.sin(h.face + turn) * 0.03, y + 2.5, bz + Math.cos(h.face + turn) * 0.03);
    board.rotation.y = h.face + turn;
    board.matrixAutoUpdate = false; board.updateMatrix();
    scene.add(board);
  }
}
// A yard with no station house (Hoodoo Halt): a shade roof with benches and luggage under it, bike stands, a microphone, tubs of cactus round
// the edge and flags strung from the roof to two poles. One mesh; the middle is clear to ride.
function shadeYard(h) {
  const g = new THREE.Group(), [cx, cz, a] = h.shelter, s = Math.sin(a), c = Math.cos(a), y = bareAt(cx, cz), lam = {};
  // u to the right of the way the roof faces, v out in front of it, up from the yard.
  const add = (w, ht, d, color, u, v, up, rx = 0, rz = 0, turn = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), lam[color] ??= new THREE.MeshLambertMaterial({ color }));
    m.position.set(cx + c * u + s * v, y + up, cz - s * u + c * v);
    m.rotation.set(rx, a + turn, rz, 'YXZ');
    g.add(m);
  };
  const WOOD = 0x7a5638, RED = 0xa8322a, CREAM = 0xf1e7cf, IRON = 0x4b4f54;
  add(8.6, 0.14, 3.6, 0x9a7650, 0, 0, 0.03);                                     // the boards underfoot
  for (const u of [-3.9, 0, 3.9]) for (const v of [-1.4, 1.5]) add(0.16, v > 0 ? 3.0 : 2.6, 0.16, WOOD, u, v, v > 0 ? 1.5 : 1.3);
  for (let i = 0; i < 12; i++) add(0.76, 0.07, 4.2, i % 2 ? RED : CREAM, -4.18 + i * 0.76, 0, 2.84 + (i % 2) * 0.02, -0.13);   // the roof, in stripes
  for (let i = 0; i < 6; i++) add(8, 0.36, 0.07, i % 2 ? 0x8a6242 : WOOD, 0, -1.35, 0.3 + i * 0.38);   // the back wall
  add(1.5, 0.95, 0.05, 0x2b3a34, -2.4, -1.29, 1.55); add(1.62, 1.07, 0.03, CREAM, -2.4, -1.31, 1.55);   // the timetable: a blackboard, one line on it
  add(0.7, 0.05, 0.02, CREAM, -2.5, -1.25, 1.7);
  add(0.5, 0.5, 0.05, CREAM, 0.4, -1.29, 1.7); add(0.03, 0.2, 0.03, IRON, 0.4, -1.25, 1.78); add(0.14, 0.03, 0.03, IRON, 0.46, -1.25, 1.7);   // the clock
  for (const u of [-2.6, 1.2]) { add(2.1, 0.08, 0.5, CREAM, u, -0.85, 0.5); add(2.1, 0.4, 0.07, CREAM, u, -1.12, 0.85, -0.15); for (const o of [-0.85, 0.85]) add(0.1, 0.5, 0.45, IRON, u + o, -0.87, 0.25); }
  add(0.9, 0.5, 0.5, 0x6b3f2a, 3.1, -0.8, 0.35, 0, 0, 0.2); add(0.7, 0.4, 0.45, 0x3f6f7a, 3.1, -0.8, 0.8, 0, 0, -0.15); add(0.4, 0.55, 0.3, 0xd9a03a, 3.75, -0.5, 0.38, 0, 0, 0.5);   // luggage nobody came back for
  add(0.07, 1.3, 0.07, IRON, 4.9, 1.7, 0.65); add(0.4, 0.06, 0.4, IRON, 4.9, 1.7, 0.03); add(0.14, 0.2, 0.14, 0x1d2422, 4.9, 1.7, 1.38, 0.4);   // the microphone
  for (let i = 0; i < 4; i++) for (const [w, ht, o, up] of [[0.05, 0.85, -0.35, 0.42], [0.05, 0.85, 0.35, 0.42], [0.75, 0.05, 0, 0.85]]) add(w, ht, 0.05, 0x2f7a8c, -8.4, 5.6 + i * 0.75 , up, 0, 0, Math.PI / 2), g.children.at(-1).position.add(new THREE.Vector3(s * o, 0, c * o));   // bike stands
  for (const [u, v, tall] of [[-5.6, 0.6, 1.1], [5.9, 0.2, 1.5], [-7.4, 2.4, 0.8], [7.6, 3, 1.0], [8.3, 11.6, 1.3]]) {   // half barrels of cactus
    add(0.8, 0.55, 0.8, WOOD, u, v, 0.27); add(0.86, 0.07, 0.86, IRON, u, v, 0.4); add(0.3, tall, 0.3, 0x5f8a4e, u, v, 0.5 + tall / 2, 0, 0, 0.6);
    add(0.55, 0.16, 0.16, 0x5f8a4e, u + 0.2, v, 0.6 + tall * 0.45); add(0.16, 0.4, 0.16, 0x5f8a4e, u + 0.45, v, 0.8 + tall * 0.45); add(0.14, 0.1, 0.14, 0xe05a8a, u, v, 0.54 + tall);
  }
  const FLAG = [0xd7263d, 0xf2c531, 0x2f7a8c, 0xf1e7cf];
  for (const u of [-4.2, 4.2]) {                                                 // the flags, out to a pole each side
    const to = [Math.sign(u) * 8.8, 8];
    add(0.12, 4, 0.12, WOOD, ...to, 1.9);
    for (let i = 1; i < 12; i++) { const t = i / 12; add(0.3, 0.32, 0.02, FLAG[i % 4], u + (to[0] - u) * t, 1.9 + (to[1] - 1.9) * t, 2.95 + 0.85 * t - Math.sin(t * Math.PI) * 0.55, 0, 0, Math.sign(u) * -0.92); }
  }
  g.updateMatrixWorld(true);
  const all = bakeFlat(g);
  all.castShadow = true;
  scene.add(all);
}
// A halt with a yard (world.js YARDS): its name over the station house's doors (trains.js draws the house), and a post of yellow
// walkers' signs, each arm pointing down the way it names.
function stationYard(h) {
  const l = RAIL.lines.find(o => o.halt === h.name), c = document.createElement('canvas'), q = c.getContext('2d');
  if (!l) return;
  const arms = h.signs.arms, ROW = 72;
  c.width = 512; c.height = 128 + ROW * 2 * arms.length;
  const flat = [], face = (w, ht, x, y, z, turn, top, tall) => {                // a flat board showing the canvas from `top`, `tall` rows of it
    const geo = new THREE.PlaneGeometry(w, ht), uv = geo.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setY(i, 1 - (top + tall * (1 - uv.getY(i))) / c.height);
    flat.push(geo.rotateY(turn).translate(x, y, z).toNonIndexed());
  };
  q.textAlign = 'center'; q.textBaseline = 'middle';
  q.fillStyle = '#7a1f1a'; q.fillRect(0, 0, 512, 128); q.fillStyle = '#f4f1e6';
  q.font = 'bold 62px sans-serif'; q.fillText(h.name, 256, 48);
  q.font = '28px sans-serif'; q.fillText(goesTo(h.name).length ? 'Loop Line · Far station' : 'The Loop Line', 256, 102);
  if (h.end) {
    const out = HOUSE.out + 2.62;                                                // hung from the eave, clear of the roof
    face(3, 0.75, h.end[0] + l.ux * out, h.deck + 2.84, h.end[1] + l.uz * out, l.heading, 0, 128);
  } else {
    const [x, z, a] = h.shelter;                                                 // along the front of the shade roof
    face(3.4, 0.85, x + Math.sin(a) * 2.24, bareAt(x, z) + 2.98, z + Math.cos(a) * 2.24, a, 0, 128);
  }
  const [px, pz] = h.signs.at, py = bareAt(px, pz);
  arms.forEach(([text, x, z], i) => {
    const to = Math.atan2(x - px, z - pz), y = py + 2.75 - i * 0.36;
    for (const back of [0, 1]) {                                                 // each side reads the right way round, its point toward the place
      const top = 128 + ROW * (2 * i + back);
      q.save(); q.beginPath();
      if (back) { q.moveTo(512, top + 2); q.lineTo(44, top + 2); q.lineTo(2, top + ROW / 2); q.lineTo(44, top + ROW - 2); q.lineTo(512, top + ROW - 2); }
      else { q.moveTo(0, top + 2); q.lineTo(468, top + 2); q.lineTo(510, top + ROW / 2); q.lineTo(468, top + ROW - 2); q.lineTo(0, top + ROW - 2); }
      q.closePath(); q.fillStyle = '#f2c21a'; q.fill(); q.fillStyle = '#1c1a14'; q.font = 'bold 38px sans-serif'; q.fillText(text, back ? 274 : 238, top + ROW / 2 + 2, 420); q.restore();
      const turn = to - Math.PI / 2 + back * Math.PI, d = 0.02;
      face(2.2, 0.31, px + Math.sin(to) * 0.95 + Math.sin(turn) * d, y, pz + Math.cos(to) * 0.95 + Math.cos(turn) * d, turn, top, ROW);
    }
  });
  const all = new THREE.BufferGeometry();                                         // every board in one mesh
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) all.setAttribute(k, new THREE.Float32BufferAttribute(flat.flatMap(g => [...g.attributes[k].array]), n));
  const boards = new THREE.Mesh(all, new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), alphaTest: 0.5 }));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.1, 8), new THREE.MeshLambertMaterial({ color: 0x5f646b }));
  post.position.set(px, py + 1.55, pz);
  for (const m of [boards, post]) { m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); }
}
const haltHere = () => Math.hypot(bike.vx, bike.vz) < 3 ? LOOP.findIndex(h => Math.hypot(h.x - bike.x, h.z - bike.z) < 6) : -1;
// The stops but the one you are at (-1 is the town's station), as lines for a start card. loopNote: what a story says of a stop, instead of where it is.
let loopNote = null;
function loopStops(from) {
  // Ridden on the railway where there is one (trains.js: in to Hollis Central and out, sped up), else a jump as before.
  const go = (to, x, z, heading, words) => () => {
    const off = () => { putBike(x, z, heading); save(); setTimeout(() => toast(words, 6), 300); };
    if (!trains.start(from, to, off)) off();
  };
  // A line a work order has standing still takes nobody (repairs.js): from its own halt, nowhere; from another, not there.
  const line = i => RAIL.lines.find(l => l.i === i), still = i => !!line(i) && repairs.lineStopped(state, line(i));
  if (from >= 0 && still(from)) return [{ label: `The ${line(from).name}`, note: 'Not running. It would like to be. Mend it and it goes to town again', go() {} }];
  const out = LOOP.map((h, i) => i !== from && (still(i) ? { label: `🔒 The Loop Line to ${h.name}`, note: `The ${line(i).name} isn't running. Mend it and it goes there again`, go() {} } : {
    label: `The Loop Line to ${h.name}`, note: loopNote?.(h.name) ?? `Out in ${h.area}, with the bike in the luggage end${RAIL.lines.length ? `, by ${from >= 0 ? 'Hollis Central and ' : ''}the ${RAIL.lines.find(l => l.i === i)?.name ?? 'railway'}` : ''}`,
    go: go(i, h.x, h.z, h.face + Math.PI / 2, `Off the train at ${h.name}, in ${h.area}.`),
  })).filter(Boolean);
  if (from >= 0 && STATION) out.unshift({ label: `The Loop Line to ${STATION.name}`, note: RAIL.lines.length ? 'Back to town, in to Hollis Central over the station' : 'Back to town', go: go(-1, ...STATION.arrive, `Off the train at ${STATION.name}.`) });
  return out;
}
// ---- The metro (metro.js, metroMesh.js): from a station's stairs to any other that runs, bike and all. ----
const metroHere = (x = bike.x, z = bike.z) => { const s = stationAt(x, z); return s && metro.isOpen(s.id) ? s : null; };
const metroCard = s => activities.menu(`${s.name}: the metro`, metro.stops(s.id).map(to => ({
  label: to.name, note: `${metroLegs(s.id, to.id).map(g => g.line.name).join(', then ')}, with the bike in the car`,
  go() { metro.start(s.id, to.id, () => { putBike(...to.stand, to.yaw); save(); setTimeout(() => toast(`Up the stairs at ${to.name}.`, 4), 300); }); },
})));
const seaward = i => MAP_ID === 'fourwinds' && goesTo(LOOP[i].name).length > 0;
const loopCard = i => { const sea = seaward(i) ? crossings(LOOP[i].name) : []; activities.menu(`${LOOP[i].name}: the Loop Line${sea.length ? ' and the far station' : ''}`, [...loopStops(i), ...sea]); };
// ---- Far stations that are not halts (world.FAR, isles.js FAR_PADS): the Murmelsee Helipad, a pad with a white H, a parked
// helicopter and a sign, whose helicopter flies to Highland Isle. Looks only, like the town's helipad; Enter there is its card. ----
const FAR = world.FAR;
const farBoat = h => ({ ferry: 'harbour ferry', trawler: 'fishing boat', launch: 'island launch' })[h.boat] ?? 'sternwheeler';   // a dock's boat, as the prompts say it
const farHelis = [];                                       // where each stands: solid, and its card anywhere round it (flying.js, helicall.js)
for (const h of FAR) {
  const g = new THREE.Group(), back = h.face + Math.PI;
  const at = (a, b) => [h.x + Math.sin(back) * b + Math.cos(back) * a, h.z + Math.cos(back) * b - Math.sin(back) * a];
  const y = Math.max(...[[0, 8], [5, 8], [-5, 8], [0, 13], [0, 3]].map(q => bareAt(...at(...q))));
  const lam = {}, part = (w, ht, d, color, a, b, up) => {
    const [x, z] = at(a, b), m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), lam[color] ??= new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y + up, z); m.rotation.y = back; g.add(m);
  };
  const posts = () => { for (const a of [-2.2]) { part(0.1, 2.4, 0.1, 0x3a3a3a, a, 1.2, 1.2); part(0.1, 2.4, 0.1, 0x3a3a3a, a + 1.4, 1.2, 1.2); } };
  if (h.kind === 'dock') { dock(h); posts(); scene.add(bakeFlat(g)); } else {
    part(11, 0.5, 11, 0x6d7278, 0, 8, -0.2);                                        // the pad, its H and a ring of lights
    for (const a of [-1.1, 1.1]) part(0.4, 0.04, 3, 0xf2efe6, a, 8, 0.07);
    part(2.2, 0.04, 0.4, 0xf2efe6, 0, 8, 0.07);
    for (let k = 0; k < 8; k++) part(0.25, 0.15, 0.25, 0xf0c040, 5.2 * Math.cos(k * Math.PI / 4), 8 + 5.2 * Math.sin(k * Math.PI / 4), 0.1);
    posts();
    part(0.08, 4, 0.08, 0xdddddd, 5.4, 3, 2); part(0.3, 0.3, 1.1, 0xf08a24, 5.4, 3.55, 3.8);   // a windsock
    scene.add(bakeFlat(g));
    g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    const { body } = heliMesh(), [px, pz] = at(0, 8);
    body.position.set(px, y + 0.05, pz); body.rotation.y = back + 0.5; scene.add(body); farHelis.push({ x: px, y, z: pz, heading: back + 0.5, far: FAR.indexOf(h) });
    body.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
  }
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const q = c.getContext('2d');
  q.fillStyle = '#1f3b5a'; q.fillRect(0, 0, 512, 128);
  q.fillStyle = '#f4f1e6'; q.textAlign = 'center'; q.textBaseline = 'middle';
  q.font = 'bold 46px sans-serif'; q.fillText(h.name, 256, SECOND ? 66 : 46);
  if (!SECOND) { q.font = '26px sans-serif'; q.fillText(`Far station · ${goesTo(h.name).join(' · ')}`, 256, 100); }
  const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }), [bx, bz] = at(-1.5, 1.2);
  for (const turn of [0, Math.PI]) {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48), face);
    board.position.set(bx + Math.sin(back + turn) * 0.03, y + 2.2, bz + Math.cos(back + turn) * 0.03);
    board.rotation.y = back + turn;
    board.matrixAutoUpdate = false; board.updateMatrix();
    scene.add(board);
  }
}
// A far station by the water (kind 'dock': the Steamboat Landing, the Driftless' way off Four Winds, and Long Wharf, Fells
// Island's): a ticket booth and its sign where you stand, a landing stage on piles out over the water the nearest way, and the
// boat moored along its end: a white sternwheeler (two decks, a pilot house, twin stacks, a red paddle wheel) or, with
// `boat: 'ferry'`, a harbour commuter ferry, or with `boat: 'trawler'` (Fog Cove Landing, the Redwood Coast's) a crab boat, or with `boat: 'launch'` (Pine Beach Pier,
// Volcano Isle's) an open island launch under a striped awning. Looks only, like the helipad; Enter by the booth is its card.
function dock(h) {
  const { dir, end, y: yd, parts } = farDock(h), g2 = new THREE.Group(), lam = {}, sx = Math.sin(dir), sz = Math.cos(dir);
  const put = (w, ht, d, color, a, b, up, turn = 0) => {     // a across the stage, b out along it, from the booth
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), lam[color] ??= new THREE.MeshLambertMaterial({ color }));
    m.position.set(h.x + sx * b + sz * a, up, h.z + sz * b - sx * a); m.rotation.y = dir + turn; g2.add(m);
  };
  put(2.2, 2.4, 1.6, 0x7a4b2a, -2.4, 0, yd + 1.2); put(2.6, 0.2, 2, 0x3b2a1e, -2.4, 0, yd + 2.5);   // the booth
  const plank = (w, thick, color, a, up) => { for (const [v0, v1, y0, y1] of parts) { put(w, thick, Math.hypot(v1 - v0, y1 - y0), color, a, (v0 + v1) / 2, (y0 + y1) / 2 + up); g2.children.at(-1).rotation.set(-Math.atan2(y1 - y0, v1 - v0), dir, 0, 'YXZ'); } };
  const boards = v => { const [v0, v1, y0, y1] = parts.find(p => v <= p[1]) ?? [0, 1, yd, yd]; return y0 + (y1 - y0) * (v - v0) / (v1 - v0); };   // their height, v out
  plank(3.2, 0.18, 0x9c7a52, 0, 0);                                                                   // the stage, up its gangway if it has one
  put(10, 0.18, 5, 0x9c7a52, 0, end + 2.5, yd);                                                       // its head
  for (let b = parts[0][0] + 0.1; b <= end + 4; b += 3.5) for (const a of b > end ? [-4.8, -1.6, 1.6, 4.8] : [-1.5, 1.5]) {
    const [px, pz] = [h.x + sx * b + sz * a, h.z + sz * b - sx * a], up = boards(b), foot = Math.min(bareAt(px, pz), up) - 2;
    put(0.3, up - foot, 0.3, 0x5a4330, a, b, (up + foot) / 2);
    put(0.1, 1, 0.1, 0x5a4330, a, b, up + 0.5);                                                       // rail posts
  }
  for (const a of [-1.55, 1.55]) plank(0.08, 0.08, 0xe8e2d4, a, 1);
  // The boat, moored along the head's far side, bow to the right.
  // (w is along the head, as a is: turned a quarter, as it was, every piece lay crossways where it stood, till Finn, 2026-12-30: "unfinished boat here".)
  const off = end + ({ trawler: 7.6, launch: 7.3 }[h.boat] ?? 9);                                    // close in by its beam: any farther and the crab boat is up the far bank
  const wy = world.height(h.x + sx * off, h.z + sz * off), boat = (w, ht, d, color, a, b, up) => put(w, ht, d, color, a, off + b, wy + up);
  // The front of a hull, len forward of a to a point; and a bike stood on the deck, nose to the bow.
  const bow = (len, ht, beam, color, a, b, up) => { boat(1, 1, 1, color, a, b, up); const m = g2.children.at(-1); m.geometry = new THREE.ExtrudeGeometry(new THREE.Shape([[0, -beam / 2], [len * 0.55, -beam * 0.33], [len, 0], [len * 0.55, beam * 0.33], [0, beam / 2]].map(q => new THREE.Vector2(...q))), { depth: ht, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -ht / 2, 0); };
  const bikeOn = (a, b, up, color = 0xc0392b) => {
    for (const q of [-0.52, 0.52]) { boat(1, 1, 1, 0x26282a, a + q, b, up + 0.35); g2.children.at(-1).geometry = new THREE.TorusGeometry(0.32, 0.035, 5, 14); }
    for (const [x0, y0, x1, y1] of [[-0.52, 0.35, -0.08, 0.3], [-0.52, 0.35, -0.2, 0.78], [-0.08, 0.3, -0.24, 0.92], [-0.08, 0.3, 0.36, 0.74], [-0.2, 0.8, 0.33, 0.84], [0.32, 0.95, 0.52, 0.35]]) { boat(Math.hypot(x1 - x0, y1 - y0), 0.045, 0.045, color, a + (x0 + x1) / 2, b, up + (y0 + y1) / 2); g2.children.at(-1).rotation.set(0, dir, Math.atan2(y1 - y0, x1 - x0), 'YXZ'); }
    boat(0.24, 0.05, 0.12, 0x26282a, a - 0.25, b, up + 0.95); boat(0.05, 0.05, 0.5, 0x26282a, a + 0.34, b, up + 0.97);
  };
  if (h.boat === 'ferry') {
    // A harbour commuter ferry (Long Wharf, Fells Island's way): a catamaran's two hulls, a blue band, an enclosed main cabin with
    // a row of windows, an open upper deck with rails, the wheelhouse forward on it, a short mast, and a bike rack astern.
    for (const b of [-2.6, 2.6]) { boat(20, 1.4, 2.2, 0xf4f1e6, 0, b, 0.4); boat(20.2, 0.3, 2.3, 0x1f4f8f, 0, b, 1.15); bow(2.6, 1.4, 2.2, 0xf4f1e6, 10, b, 0.4); bow(2.7, 0.3, 2.3, 0x1f4f8f, 10.1, b, 1.15); }
    boat(19, 0.3, 7.2, 0xe8e2d4, 0, 0, 1.45);                                                          // the main deck
    boat(13, 2.2, 6.6, 0xf4f1e6, 1, 0, 2.7); boat(13.2, 0.2, 6.8, 0x1f4f8f, 1, 0, 3.9);
    for (const side of [-3.31, 3.31]) for (let k = 0; k < 6; k++) boat(1.6, 1, 0.08, 0x1d2730, -4 + k * 2.1, side, 2.9);
    for (const side of [-3.3, 3.3]) boat(13, 0.08, 0.08, 0xe8e2d4, 1, side, 4.9);                     // the upper deck's rails
    for (const a of [-5.4, 7.4]) boat(0.08, 0.08, 6.6, 0xe8e2d4, a, 0, 4.9);
    boat(3.4, 1.7, 4.4, 0xf4f1e6, 5.6, 0, 4.85); boat(3.6, 0.2, 4.6, 0x1f4f8f, 5.6, 0, 5.8);         // the wheelhouse
    boat(0.4, 0.9, 4.2, 0x1d2730, 7.32, 0, 5.1);
    boat(0.12, 3, 0.12, 0xd1d5db, 4.6, 0, 7.4);                                                         // the mast and its light
    boat(0.25, 0.25, 0.25, 0xf0c040, 4.6, 0, 8.9);
    for (const [b, tone] of [[-2, 0xc0392b], [-0.7, 0x2f6f94], [0.7, 0xe3b23c], [2, 0x3f7a44]]) bikeOn(-7.6, b, 1.6, tone);                  // the bike rack astern
  } else if (h.boat === 'launch') {
    // An island launch: a white hull with a teal band, an open deck of benches under a red and white striped awning on posts,
    // the helm forward, a flag astern and the bike on the stern.
    boat(12, 1.4, 4, 0xf4f1e6, 0, 0, 0.4); boat(12.2, 0.3, 4.1, 0x1f7f7a, 0, 0, 0.95); boat(12.3, 0.2, 4.2, 0x9c7a52, 0, 0, 1.2);
    bow(3, 1.4, 4, 0xf4f1e6, 6, 0, 0.4); bow(3.1, 0.3, 4.1, 0x1f7f7a, 6.1, 0, 0.95); bow(3.2, 0.2, 4.2, 0x9c7a52, 6.15, 0, 1.2); boat(1.4, 0.4, 2.4, 0xf4f1e6, 5.4, 0, 1.5);      // the bow, and a locker on it
    for (const a of [-4, -1.3, 1.3, 4]) for (const b of [-1.85, 1.85]) boat(0.12, 2, 0.12, 0xd1d5db, a, b, 2.3);   // awning posts
    for (let k = 0; k < 6; k++) boat(9, 0.12, 0.66, k % 2 ? 0xf4f1e6 : 0xc0392b, 0, -1.65 + k * 0.66, 3.35);       // the awning
    for (const a of [-3, -1, 1]) for (const b of [-1.3, 1.3]) boat(1.4, 0.45, 0.6, 0x7a4b2a, a, b, 1.55);   // benches
    boat(0.9, 1, 1, 0xe8e2d4, 3.2, 0, 1.8); boat(0.1, 0.4, 0.6, 0x1d2730, 3.66, 0, 2.4);               // the helm
    boat(0.08, 2.4, 0.08, 0xd1d5db, -5.6, 0, 2.4); boat(0.06, 0.6, 0.9, 0xf0c040, -5.6, 0.45, 3.3);    // the flag
    bikeOn(-4.8, 1.2, 1.3);                                                       // the bike
  } else if (h.boat === 'trawler') {
    // A North Coast crab boat: a dark green hull with a red bottom stripe, a white wheelhouse forward, a mast and boom aft of it,
    // crab pots stacked on the open deck astern, orange buoys, and the bike lashed among them.
    boat(14, 1.8, 4.6, 0x24483a, 0, 0, 0.5); boat(14.2, 0.3, 4.7, 0x9a2a22, 0, 0, -0.25);
    boat(14.3, 0.2, 4.8, 0xe8e2d4, 0, 0, 1.45);                                                          // the gunwale
    bow(3, 1.8, 4.6, 0x24483a, 7, 0, 0.5); bow(3.1, 0.3, 4.7, 0x9a2a22, 7.1, 0, -0.25); boat(1.6, 0.7, 4.6, 0x24483a, 6.35, 0, 1.75); bow(3.2, 0.7, 4.6, 0x24483a, 7.15, 0, 1.75); bow(3.3, 0.14, 4.8, 0xe8e2d4, 7.15, 0, 2.15);                                                            // the raised bow
    boat(4, 2.2, 3.6, 0xf4f1e6, 3.2, 0, 2.6); boat(4.3, 0.2, 3.9, 0x24483a, 3.2, 0, 3.8);              // the wheelhouse
    for (const side of [-1.81, 1.81]) for (let k = 0; k < 2; k++) boat(1.3, 0.8, 0.08, 0x1d2730, 2.4 + k * 1.6, side, 3);
    boat(0.08, 0.8, 3.2, 0x1d2730, 5.21, 0, 3);
    boat(0.18, 6, 0.18, 0xd1d5db, 0.8, 0, 4.8); boat(6, 0.12, 0.12, 0xd1d5db, -1.8, 0, 4.4);            // the mast and boom
    boat(0.25, 0.25, 0.25, 0xf0c040, 0.8, 0, 7.9);
    for (let k = 0; k < 6; k++) for (const lay of [0, 1]) boat(1.1, 0.7, 1.1, 0x4a4a3e, -6 + (k % 3) * 1.25, (k < 3 ? -1 : 1) * 0.8, 1.95 + lay * 0.72);   // crab pots
    for (const b of [-1.9, 1.9]) for (let k = 0; k < 3; k++) boat(0.45, 0.45, 0.45, 0xf07a20, -4 + k * 2, b * 1.18, 1.3);   // buoys over the side
    bikeOn(-1.6, 0, 1.55);                                                        // the bike, lashed
  } else {
    boat(22, 1.6, 7, 0xf4f1e6, 0, 0, 0.5);                // the hull, its rubbing strake and the main deck
    boat(22.4, 0.25, 7.3, 0x7a2420, 0, 0, 0.1);
    boat(16, 2.4, 5.6, 0xf4f1e6, 1, 0, 2.5); boat(16.2, 0.2, 5.9, 0x7a2420, 1, 0, 3.8);
    boat(10, 2, 4.6, 0xf4f1e6, 2, 0, 4.9); boat(10.2, 0.2, 4.9, 0x2f5d7a, 2, 0, 6);
    boat(3, 1.6, 3, 0xf4f1e6, 5, 0, 6.9); boat(3.4, 0.25, 3.4, 0x7a2420, 5, 0, 7.8);          // the pilot house
    for (const b of [-1.4, 1.4]) { boat(0.9, 6, 0.9, 0x1c1c1c, 7.5, b, 9); boat(1.4, 0.5, 1.4, 0x1c1c1c, 7.5, b, 12.1); }   // twin stacks
    for (let k = 0; k < 8; k++) boat(0.5, 0.3, 6.2, 0xa8322a, -12.2 + 2 * Math.cos(k * Math.PI / 4), 0, 2 + 2 * Math.sin(k * Math.PI / 4));   // the wheel's paddles
    boat(0.4, 4.4, 6.4, 0x7a2420, -12.2, 0, 2);
    for (let k = 0; k < 7; k++) boat(1.4, 0.9, 0.08, 0x1d2730, -5 + k * 2.2, 2.81, 2.6);     // windows down her side
  }
  scene.add(bakeFlat(g2));
}
const farAt = (x, z) => { if (SECOND) return -1; const i = FAR.findIndex(h => Math.hypot(h.x - x, h.z - z) < 7); return i >= 0 ? i : farHelis.find(h => byHull(h, x, z))?.far ?? -1; };
const farHere = () => Math.hypot(bike.vx, bike.vz) < 3 ? farAt(bike.x, bike.z) : -1;
const farCard = i => activities.menu(`${FAR[i].name}: the far station`, crossings(FAR[i].name));
// ---- The post office in town (parcels and errands start there) and the blue mailboxes by the trails, which are looks only but for Linnet's job (newfolk.js). Finds
// were mailed home from them, or went with a bike messenger, until 2027-01-01. ----
{
  const mat = c => new THREE.MeshLambertMaterial({ color: c });
  const box = (w, h, d, c, x, y, z, yaw = 0, g = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.rotation.y = yaw; m.castShadow = true; g.add(m); return m; };
  // A blue collection box on four short legs, its rounded top a half cylinder; looks only.
  const BLUE = 0x1d3f8f;
  const mailbox = (x, z, yaw) => {
    const g = new THREE.Group(), y = world.height(x, z);
    g.position.set(x, y, z); g.rotation.y = yaw;
    box(0.5, 0.75, 0.5, BLUE, 0, 0.62, 0, 0, g);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 10, 1, false, 0, Math.PI), mat(BLUE));
    top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 1; g.add(top);
    for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(0.05, 0.26, 0.05, 0x222222, a, 0.12, b, 0, g);
    box(0.32, 0.05, 0.02, 0xd1d5db, 0, 0.9, 0.26, 0, g);   // the slot's pull-down
    box(0.3, 0.16, 0.01, 0xffffff, 0, 0.6, 0.255, 0, g);   // a white label
    scene.add(g);
    return g;
  };
  for (const m of world.MAILBOXES) mailbox(m.x, m.z, m.yaw);
  const P = world.POST;
  if (P && !P.box.own) {
    const [fx, fz] = P.face, [dx, dz] = P.door, yaw = Math.atan2(fx, fz), y = world.height(dx, dz);
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const g = c.getContext('2d'); g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = 'bold 40px Georgia, serif';
    g.textAlign = 'center'; g.fillText(P.name.toUpperCase().replace(' POST OFFICE', ''), 256, 46); g.font = 'bold 26px Georgia, serif'; g.fillStyle = '#facc15'; g.fillText('POST OFFICE', 256, 82);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    sign.position.set(dx + fx * 0.06, y + 2.55, dz + fz * 0.06); sign.rotation.y = yaw; scene.add(sign);
    box(1.2, 2.1, 0.06, 0x3b2a1a, dx + fx * 0.03, y + 1.05, dz + fz * 0.03, yaw);   // the door
    const side = [fz, -fx];
    mailbox(dx + fx * 0.6 + side[0] * 1.7, dz + fz * 0.6 + side[1] * 1.7, yaw);
  }
}
// Off the bike it comes out in your hand (cell.js); from the saddle it is a card, and Wheels and the parts shop get you off first.
function phone() {
  if (Math.hypot(bike.vx, bike.vz) > 2 && !activities.standing()) { toast('Stop to use the phone.', 2.5); return; }
  if (activities.standing() && (activities.cellOut() || activities.onFoot())) return;   // with both hands on a kite or the swing's ropes it stays in the pocket
  const out = to => () => { if (!activities.cellOut(to)) toast('Stop somewhere you can get off first.', 3); };
  activities.menu(`📱 Phone · ${state.caps} caps`, [{ label: 'Watch Wheels', note: 'Silly little videos', go: out('wheels') }, { label: 'Order parts', note: 'Long Tail Parts, by post', go: out('shop') }, ...calls()]);
}
// Who can be rung. dead: a row that only says why not.
function calls() {
  if (!repairs.fixed(state, 'phone')) return [{ label: 'No signal for calls', note: 'The line goes through the phone box, and it has no handset.', dead: true, go() { toast('No answer. The line goes through the phone box, and it has no handset.', 4); } }];
  return BARE && !state.settings.storyTravel ? [] : flying.phoneRows(activities.standing() ?? bike, () => activities.phoned());   // in Story it comes with "fast travel", which is off till you ask for it (Finn, 2026-12-28)
}
// Parts ordered on the phone, as they come (mailorder.js).
function postFrame(dt) {
  for (const p of postIn(state, dt)) { take(p.slot, p.id, p.condition, true, 'came in the post from Long Tail Parts'); sound.pickup?.(); toast(`Post: ${p.name}, from Long Tail Parts. It's with your parts.`, 6); save(); }
}
// The bridges that raise and lower (drawbridges.js), wherever you are and whatever you're doing: a span opens only with nobody on it (you, your bike,
// other riders, friends, the winter crews), and never while you race. Its bell, its gears and the boats' horns are heard from 260 m.
const belled = new Set(), drawBeat = [];
function drawbridgeFrame(dt, now) {
  if (!DRAWS.length) return;
  const at = activities.walker()?.position ?? bike, near = o => DRAWS.some(D => Math.abs(o.x - D.x) < D.br.len && Math.abs(o.z - D.z) < D.br.len);
  const bodies = [bike, at, ...riders.riders, ...crews.out, ...party.marks(false)].filter(o => o && near(o)).map(o => [o.x, o.z, o.y]);
  const events = stepDraws(dt, { bodies, you: { x: at.x, z: at.z, sail: boating.on() && boating.sailing() }, hush: !!(sprint || alleycat || activities.racing() || meetups.racing() || dares.run()) });
  for (const { kind, D } of events) {
    if (kind === 'freed' || kind === 'stuck') { replan(); continue; }   // the story's doing: other riders think again
    const far = Math.hypot(D.x - at.x, D.z - at.z), vol = Math.max(0, 1 - far / 260);
    if (kind === 'open' && vol) sound.horn(vol, D.boat === 'schooner' ? 1.6 : 1);
    if (kind === 'bell' && far < 120 && !belled.has(D.name)) { belled.add(D.name); toast(`That's the bell: the ${D.name} is opening for ${boating.sailing() && far < 50 ? 'you' : D.crew}. It'll be down again in a minute.`, 6); }
  }
  DRAWS.forEach((D, i) => {
    const vol = Math.max(0, 1 - Math.hypot(D.x - at.x, D.z - at.z) / 260), moving = (D.phase === 'opening' || D.phase === 'closing') && D.rise > 0 && D.rise < 1;
    if (!vol || (drawBeat[i] = (drawBeat[i] ?? 0) - dt) > 0 || !(moving || D.phase === 'bell' || D.phase === 'gates')) return;
    if (moving) { sound.bridgeMotor(vol); drawBeat[i] = 1.05; } else { sound.bridgeBell(vol); drawBeat[i] = 0.62; }
  });
  drawbridges.frame(now / 1000, at.x, at.z, Math.hypot(...(bike.wind ?? [0, 0])));
}
// Your bell (T, or R3 with the gears already automatic), and on a quiet street the one that answers it (bells.js), heard from where it is.
const bells = createBells();
window.bells = bells;
function ringBell(say = true) {
  const b = PARTS.bell.find(p => p.id === state.build.bell), t = performance.now() / 1000, at = here();
  if (!b || b.id === 'none') { if (railbiking?.on()) railbiking.ring(); else if (say) toast('No bell on this bike: Parts › Bike › Accessories.', 3); return; }
  sound.ring(b.id, b.pitch); hurry?.rang(); railbiking?.rang(b.pitch); trials?.bell(at.x, at.z);
  bells.ring(t, at.x, at.z, b.pitch, !(sprint || alleycat || activities.racing() || meetups.racing() || dares.run() || atParty() || shower > 0.6 || Math.hypot(bike.vx, bike.vz) > 7));
}
function bellFrame() {
  const at = here(), e = camera.matrixWorld.elements;
  for (const s of bells.step(performance.now() / 1000, at.x, at.z)) {
    const dx = s.x - camera.position.x, dz = s.z - camera.position.z, d = Math.hypot(dx, dz) || 1;
    sound.farBell(s.pitch, Math.max(-0.85, Math.min(0.85, (dx * e[0] + dz * e[2]) / d)), d, s.soft);
  }
}
// The winter crews' machines (plows.js), while snow lies: a plow on the roads, a groomer on the main trails, drawn while they are out.
const crews = createCrews(), machines = new Map(), crewMet = new Set();
window.crews = crews;   // crews.send('plow', bike.x, bike.z) for poking at
function crewFrame(dt, now) {
  const met = crews.step(dt, activities.standing() ?? bike, year.snow, state.weather);
  if (met && !crewMet.has(met.kind)) {
    crewMet.add(met.kind);
    const M = MACHINES[met.kind];
    speak(M.who, M.what, met.kind === 'plow' ? '“Roads are salted and the gravel\'s plowed. Tuck in behind me if it\'s coming down.”' : '“The trails are groomed, any tire will do. A few we leave deep, for the fat bikes.”', 6);
  }
  for (const m of crews.out) {
    if (!machines.has(m)) { const mesh = buildMachine(m.kind); scene.add(mesh.g); machines.set(m, mesh); }
    machines.get(m).frame(m, now);
  }
  for (const [m, mesh] of machines) if (!crews.out.includes(m)) { scene.remove(mesh.g); mesh.dispose(); machines.delete(m); }
}
// Skinnies: a plank bridge on posts, or a felled log with its top flattened, each with a ramp at both ends.
// The deck follows world.onSkinny, which is what the bike rides.
{
  const plank = new THREE.BoxGeometry(1, 1, 1), postGeo = new THREE.CylinderGeometry(0.06, 0.07, 1, 6), logGeo = new THREE.CylinderGeometry(1, 1, 1, 9).rotateX(Math.PI / 2);
  const wood = flat(0xc9b089), dark = flat(0x4a3a2a), bark = flat(0x7a5c3e);   // weathered planks stand out from the trail
  for (const s of world.SKINNIES) {
    const g = new THREE.Group(), sx = Math.sin(s.heading), cz = Math.cos(s.heading), at = u => [s.a[0] + sx * u, s.a[1] + cz * u];
    const deckAt = u => { const [x, z] = at(Math.min(s.len - 0.01, Math.max(0.01, u))); return world.onSkinny(x, z)?.y ?? world.height(x, z, false); };
    const stops = [];
    for (let u = 0; u < s.ramp; u += 0.4) stops.push(u);
    for (let u = s.ramp; u < s.len - s.ramp; u += 1) stops.push(u);
    for (let u = s.len - s.ramp; u < s.len; u += 0.4) stops.push(u);
    stops.push(s.len);
    for (let i = 0; i < stops.length - 1; i++) {
      const u0 = stops[i], u1 = stops[i + 1], y0 = deckAt(u0), y1 = deckAt(u1), L = Math.hypot(u1 - u0, y1 - y0);
      const m = new THREE.Mesh(s.kind === 'log' ? logGeo : plank, s.kind === 'log' ? bark : wood);
      const r = s.w / 2 + 0.06;
      if (s.kind === 'log') { m.scale.set(r, r, L + 0.02); m.position.set(0, (y0 + y1) / 2 - r * 0.85, (u0 + u1) / 2); }
      else { m.scale.set(s.w, 0.07, L + 0.02); m.position.set(0, (y0 + y1) / 2 - 0.035, (u0 + u1) / 2); }
      m.rotation.x = -Math.atan2(y1 - y0, u1 - u0);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    // Posts under a ladder's deck, in pairs; a log rests on two short stumps.
    for (let u = s.kind === 'log' ? s.ramp + 0.5 : s.ramp; u <= s.len - s.ramp + 0.01; u += s.kind === 'log' ? Math.max(1, s.len - 2 * s.ramp - 1) : 1.5) {
      const [x, z] = at(u), top = deckAt(u) - 0.05, low = world.height(x, z, false) - 0.2;
      for (const side of s.kind === 'log' ? [0] : [-1, 1]) {
        const p = new THREE.Mesh(postGeo, dark);
        p.scale.set(s.kind === 'log' ? 2.5 : 1, top - low, s.kind === 'log' ? 2.5 : 1);
        p.position.set(side * (s.w / 2 - 0.05), (top + low) / 2, u);
        p.castShadow = true;
        g.add(p);
      }
    }
    g.position.set(s.a[0], 0, s.a[1]);
    g.rotation.y = s.heading;
    scene.add(bakeFlat(g));   // planks, posts and ramps: one mesh a skinny
  }
}
const viaduct = world.VIADUCT ? await import('./viaductMesh.js') : null;   // High Flange's railway on arches, and the one train on it
if (viaduct) scene.add(viaduct.buildViaduct());
const dead = viaduct && (await import('./deadPlatform.js')).buildDead();   // the platform with no number, up beside it
if (dead) scene.add(dead.root);
scene.add(buildGrinds(world.GRINDS, (x, z) => world.height(x, z, false)));   // the rails, logs and ledges to grind (grindspots.js): one mesh each
const sparks = createSparks(scene);
let skinnyRun = null;   // the skinny being ridden, and how much of its deck
const chairAt = new THREE.Object3D();
// Every frame: the trains along their lines (trains.js) and each lift's chairs, cabins or boat.
let movedAt = 0, fourTen = null;
const moveChairs = now => {
  trains.step(now, nightNow); metro.step(now, nightNow);
  if (viaduct && now > movedAt) (fourTen ??= window.fourTen = viaduct.createFourTen(scene, sound)).frame(Math.min(0.1, (now - movedAt) / 1000), state.clock, activities.standing() ?? bike, hobbies.lamps(state).length);
  if (dead) dead.hang(hobbies.lamps(state), nightNow);
  machineThings.frame(Math.min(0.1, (now - movedAt) / 1000), camera.position, nightNow, state.wind ? blowing(state.wind) : undefined);
  wetlands?.frame(now, Math.max(nightNow, newfolk?.light() ?? 0));
  skytown?.frame(now / 1000, true);
  airfield?.frame(now / 1000, nightNow, state.wind && Math.atan2(...blowing(state.wind)));
  carriers?.idle(Math.min(0.1, (now - movedAt) / 1000));
  movedAt = now;
  for (const l of lifts) moveLift(l, now);
  theBus?.signs();
};
// Stood still for want of mending: Wrenchberg's machines (machines.js), or a lift a story order has yet to mend (repairs.js).
const running = l => l.boat || (liftWorks(l) && !repairs.liftStopped(state, l) && !second?.stopped?.has(l.name));   // (second: the other story has them stopped, src/second/ch9.js)
function moveLift(l, now) {
  // The rope goes round while the lift works, and runs down or picks up over a few seconds when it is stopped or mended (machines.js).
  const dt = Math.min(0.1, (now - (l.seen ?? now)) / 1000), runs = running(l) ? 1 : 0, afoot = activities.standing();
  l.seen = now; l.going = l.going === undefined ? runs : l.going + Math.max(-dt / 3, Math.min(dt / 5, runs - l.going));
  // While you ride it lifts.js winds the rope, and you go round in your place on it. Somebody stood where a chair or a cabin is coming in stops it (l.clear) till they are out of the way.
  const mine = liftRide.riding(l); l.wound ??= now / 1000;
  if (mine === null) { l.clear = Math.max(0, Math.min(1, (l.clear ?? 1) + (l.held ? -dt / 0.3 : dt / 2))); l.wound += dt * l.going * l.clear; }
  l.held = false;
  if (l.look === 'rail' && mine === null && l.stops.some(s => Math.hypot(s.x - bike.x, s.z - bike.z) < 40)) l.wound = Math.max(0, carsAt(l, l.wound * LIFT_SPEED)[0] - 7.5 * dt * l.going * l.clear) / LIFT_SPEED;   // with somebody at a station a hill railway's cars come for them, and wait
  if (l.look === 'rail') {                                                         // a hill railway's two cars, one up as the other comes down
    const yours = liftRide.beside(l), at = carsAt(l, l.wound * LIFT_SPEED, yours), down = l.rope.down(0) - l.rope.run;
    at.forEach((m, i) => {
      const p = l.rope.at(i ? down + l.rope.run - m : m);
      chairAt.position.set(p.x, p.y, p.z); chairAt.rotation.y = p.heading; chairAt.scale.setScalar(mine === i ? 0 : 1);
      chairAt.updateMatrix();
      l.hung.setMatrixAt(i, stepped(l, p, chairAt.matrix));
    });
  } else for (let i = 0; i < (l.count || 0); i++) {
    const p = l.rope.at((mine !== null ? l.wound * LIFT_SPEED : l.name === FIRST_DAY.lift ? repairMesh.show.lift ?? l.wound * LIFT_SPEED : second?.turned?.[l.name] ?? l.wound * LIFT_SPEED) + i * l.gap);   // a cutscene turns the little lift itself
    chairAt.position.set(p.x, p.y, p.z);
    chairAt.rotation.y = p.heading;
    chairAt.scale.setScalar(mine === i ? 0 : 1);   // the one you ride is drawn by lifts.js
    if (mine === null && !l.held) l.held = inTheWay(l, p, bike.x, bike.y, bike.z) || !!afoot && inTheWay(l, p, afoot.x, afoot.y ?? world.height(afoot.x, afoot.z), afoot.z);
    chairAt.updateMatrix();
    l.hung.setMatrixAt(i, chairAt.matrix);
  }
  if (l.hung) l.hung.instanceMatrix.needsUpdate = true;
  l.chairs.forEach(c => {                                                          // a ferry's boat: over and back in 3 minutes, waiting 20 s at each dock
    const T = 180, u = (now / 1000 % T) / T, leg = u < 0.5 ? u * 2 : (1 - u) * 2, t = Math.min(1, Math.max(0, (leg - 0.11) / 0.78)), e = t * t * (3 - 2 * t);
    const [x, y, z] = l.at(e);
    c.position.set(x, y + 0.05 * Math.sin(now / 700), z);
    c.rotation.set(0.02 * Math.sin(now / 900), l.heading + (u < 0.5 ? 0 : Math.PI), 0.03 * Math.sin(now / 800));
  });
}
// Where a lift can be got on: a load line at either end, one each way at a mid station, a ferry's dock (it is a lift each way of its own).
const boardsOf = l => l.boat ? [{ x: l.from[0], z: l.from[1] }] : l.boards;
// Every ride from where you are standing, one for each station you could get off at (Finn, 2026-12-22: "select which station you want to go
// to"): [{ l (the lift), i, j (its board), stop, way, note }], the way up first at a mid station and the end of the line before its middle.
const liftWay = (l, up, s) => s.at === 'mid' ? `${up ? 'up' : 'down'} to the middle station` : up ? `up to ${l.top || 'the top'}` : 'down to the bottom';
// What a station is by, and how far up or down it is: "By Alpine Road · 250 ft up".
const liftNote = (l, q, s) => {
  const [d, p] = world.nearestPath(s.x, s.z, o => !!o.name), rise = s.y - q.stop.y;
  return `${p && d < 40 ? `By ${p.name.replace(/^The /, 'the ')} · ` : ''}${US.feet(Math.abs(rise))} ${rise < 0 ? 'down' : 'up'}`;
};
const liftsNear = (x, z) => lifts.flatMap((l, i) => (running(l) ? boardsOf(l) : []).flatMap((q, j) => {
  if (l.boat) return Math.hypot(q.x - x, q.z - z) < 7 ? [{ l, i, j, way: `to ${l.dest}` }] : [];
  const shut = repairs.middleShut(state, l);
  if (q.at === 'mid' && shut || !world.atStop(l, q.stop, x, z)) return [];
  return world.stopsFrom(l, q).filter(s => s.at !== 'mid' || !shut).map(stop => ({ l, i, j, stop, way: liftWay(l, q.up, stop), get note() { return liftNote(l, q, stop); } }));
}));
// How the rides here read on a card: just the way they go when they are all the one lift's, whose name is the card's title.
const liftRow = (o, lines) => lines.some(q => q.i !== o.i) ? `${o.l.name}, ${o.way}` : o.way[0].toUpperCase() + o.way.slice(1);
function rideLift({ i, j, stop, way }) {
  const l = lifts[i];
  if (!l.boat) { activities.cancelRun(); if (skiing.on()) skiing.boards(); if (horseback.on()) horseback.lift.boards(world.liftKind(l)); return liftRide.start(l, j, stop, way); }   // ridden up, sped up, in a frame of its own (liftFrame)
  const x = l.to[0] + Math.sin(l.heading) * 6, z = l.to[1] + Math.cos(l.heading) * 6;
  Object.assign(bike, { x, z, y: world.height(x, z), vx: 0, vz: 0, vy: 0, heading: l.heading, wheelie: 0 });
  endRace();
  photo.cut();
  firstFrame = true;
  toast(`Took the ${l.name} over to ${l.dest}, the bike lashed to the rail.`);
}

// The story's next place (Finn, 2026-12-19: "for story objectives, like a little map marker that you go towards"): a gold
// map pin floating over it, bobbing and turning, drawn through the fog and kept a readable size however far off it is.
// Within 25 m it goes (the goal line counts the last metres), but in a story game a small one stays over the thing itself (Finn, 2026-12-26: the lift's
// breaker "should be more obvious").
const storyPin = new THREE.Group();
{
  const gold = new THREE.MeshBasicMaterial({ color: 0xfacc15, fog: false, depthTest: false, transparent: true }), dark = new THREE.MeshBasicMaterial({ color: 0x7c5a05, fog: false, depthTest: false, transparent: true });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), gold), tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 16).rotateX(Math.PI), gold);
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), dark);
  head.position.y = 1.15; tip.position.y = 0.55; hole.position.set(0, 1.15, 0.42);
  storyPin.add(tip, head, hole);
  storyPin.traverse(o => { o.renderOrder = 10; });
  storyPin.visible = false;
  scene.add(storyPin);
}
const reachRing = createReachMesh(scene, world, pressAt); let reachBy = '', reachWas = 0, asIf = null;
const sideMarks = BARE ? createSideMarks(scene, world) : null;      // over each side mission of Story mode
// Missions (Finn, 2026-12-19: "a menu where you can view missions and highlight them and get map waypoints"): everything there
// is to do for someone, listed on the full map's Missions tab: the story's next step, Pete's saddlebag, Mo's sprint, the people
// who want a bike, riders broken down near by, and the challenges. Picking one tracks it (state.tracked): its place becomes the
// waypoint, and the goal line and the gold pin follow it instead of the story. [{ id, group, title, note, at: { x, z } | null }]
let trickBook = null;                // the Tricks page and a go at any one of them (trickbook.js), made below: in Explore and No Hurry
let missionsAt = -1, missionsWere = []; const missionsSeen = {};
const aKind = p => `${/^[aeiou]/i.test(p.kind.name) ? 'an' : 'a'} ${p.kind.name.toLowerCase()}`;   // "an early '90s period piece"
// The parcels you carry, each a mission to the shed it is for.
const parcelMissions = () => (state.parcels ?? []).filter(q => freight.placeOf(q.to)).map(q => {
  const w = freight.placeOf(q.to), what = freight.nameIt(q);   // marked exactly, found or not
  return { id: `parcel:${q.key}`, group: 'Deliveries', title: `${what[0].toUpperCase()}${what.slice(1)} to ${freight.nameOf(q.to, state)}`, note: `${q.pay} caps on delivery`, at: { x: w.x, z: w.z } };
});
function missions(now = performance.now()) {
  if (now - missionsAt < 500) return missionsWere;
  missionsAt = now;
  if (hurry) return missionsWere = [...hurry.missions(), ...parcelMissions(), ...troubleMission(), ...bountyTown?.missions() ?? []];      // No Hurry's own, and the job boards
  if (JUST_KEN) return missionsWere = [];      // nobody asks anything of you in the kendama mode
  if (BARE) {      // Story mode's own (year/dusk.js), and what you are carrying for a shed: nothing of the older story or the locals can be done in it. What the story wants next is first, as in Explore
    const g = second?.goalNow(), year = window.yearMissions?.() ?? [], told = m => m.group === 'Story', all = [...year.filter(told), ...parcelMissions(), ...year.filter(m => !told(m)), ...school?.missions() ?? [], ...troubleMission(), ...window.day?.apart ? [] : [...newfolk?.missions() ?? [], ...[...skyplay.missions(), ...horseJobs?.missions(here(), horseback.on()) ?? []].filter(m => m.id === state.tracked || m.at && Math.hypot(m.at.x - here().x, m.at.z - here().z) < 200)], ...along.line() ? [{ id: 'along', group: 'If you like', ...along.line() }] : []];
    const same = g && all.find(m => told(m) && (m.title === g.goal || g.target && m.at && Math.hypot(m.at.x - g.target.x, m.at.z - g.target.z) < 2));      // on the list as well, with a note: once is enough
    const list = yearGrow.tidy([...g ? [{ id: 'story', group: 'Story', title: `${g.goal}${g.progress ?? ''}`, note: same?.note ?? '', at: g.target ?? null }] : [], ...all.filter(m => m !== same)]), was = state.waypoint?.for, go = overWith(state.waypoint, state.tracked, list, missionsSeen, now / 1000);
    const off = go.tracked !== state.tracked; state.tracked = go.tracked;
    if (go.waypoint !== state.waypoint) setWaypoint(go.waypoint); else if (off || state.waypoint?.for !== was) save();
    return missionsWere = list;
  }
  const out = [], g = storyNow(state, activities.standing() ?? bike) ?? onward() ?? (state.roam ? nextPage() : null);
  out.push(...meetups.missions());
  if (alleycat) {
    const left = alleycat.stops.filter(i => !alleycat.got.includes(i)), i = left.length ? left[0] : 0;
    out.push({ id: 'alleycat', group: 'Racing now', title: 'The alleycat', note: left.length ? `${left.length} checkpoint${left.length > 1 ? 's' : ''} to go` : 'Back to the co-op', at: { x: world.WORKSHOPS[i].x, z: world.WORKSHOPS[i].z } });
  }
  if (g) out.push({ id: 'story', group: !state.roam ? 'Story' : learning(state) ? 'Side quests' : 'Passport', title: `${g.goal}${g.progress}`, note: [g.chapter, g.who && `with ${g.who}`].filter(Boolean).join(' · '), at: g.target, who: g.who, say: g.say, repair: repairs.isOpen(state, g.id) ? g.id : undefined });
  if (!learning(state)) out.push(...repairs.missions(state));
  const club = state.roam && crewsHere() && hobbies.goal(state, MAP_ID); if (club) out.push({ id: `crew:${club.crew.id}`, group: 'Side quests', title: club.goal, note: club.crew.name, at: club.target });
  if (school) out.push(...school.missions());
  out.push(...troubleMission());
  out.push(...sideQuests(state));
  if (bountyTown) out.push(...bountyTown.missions().filter(m => !learning(state) || !m.id.startsWith('bounty:board:')));      // a job you took is listed from the first
  for (const a of locals()) {              // the locals: someone to meet, the lead they have you on, or back to them for the stamp
    const w = want(state, a);
    if (w && !(state.roam && w.goal === g?.goal)) out.push({ id: `local:${a.id}`, group: 'Locals', title: w.goal, note: w.lead ? `${a.who} in ${a.name} · ${a.leads.indexOf(w.lead) + 1} of ${a.leads.length}` : w.back ? 'A passport stamp' : 'They know what there is round there',
      at: w.x === undefined ? null : { x: w.x, z: w.z } });
  }
  const pete = PEOPLE.find(p => p.role === 'lost');
  if (pete && BAG && state.pete !== 'returned')
    out.push(state.pete === 'carried' ? { id: 'pete', group: 'Errands', title: 'Take the saddlebag back to Pete', note: `By the start of the ${pete.segment.replace(/^The /, '')} · ${BAG_PAY} caps`, at: { x: pete.x, z: pete.z } }
      : state.peteAsked ? { id: 'pete', group: 'Errands', title: "Find Pete's saddlebag", note: `Beside the ${pete.segment}, past its start · ${BAG_PAY} caps`, at: { x: BAG.x, z: BAG.z } }
      : { id: 'pete', group: 'Errands', title: 'Pete looks lost', note: `By the start of the ${pete.segment.replace(/^The /, '')}: go and talk to him`, at: { x: pete.x, z: pete.z } });
  if (gang && !gang.dud) out.push({ id: 'group', group: 'Errands', title: gang.riding ? `Ride the ${gang.ride.name} with ${gang.names}` : nextRide(state), note: gang.riding ? 'Stay with the group' : 'Ride to the co-op and press Enter', at: gang.riding ? { x: gang.members[0].x, z: gang.members[0].z } : { x: gang.start[0], z: gang.start[1] } });
  for (const t of state.tips ?? []) if (!state.found.includes(t.i)) {
    const st = world.STASHES[t.i];
    out.push({ id: `tip:${t.i}`, group: 'Tips', title: t.title ?? `${t.who}'s box`, note: `${t.who} marked it: ${st.spot || 'where the ? is'}`, at: { x: st.x, z: st.z } });
  }
  for (const r of riders.riders) if (r.broken) out.push({ id: `rider:${r.name}`, group: 'Errands', title: `Help ${r.name}`, note: 'Broken down by the trail', at: { x: r.x, z: r.z } });
  for (const [k, b] of builds(state).filter((b, k) => !k || b.stand).entries()) {   // each bike on a stand at home: the shop with the most of what it needs, then home to finish it
    const run = runFor(state, b), id = k ? `partsrun:${b.build.frame}` : 'partsrun';
    const get = plan(state, run.at).filter(q => q.offer), n = i => get.filter(q => q.shop === i).length, i = get.map(q => q.shop).sort((a, b) => n(b) - n(a))[0], w = world.WORKSHOPS[i], home = world.GARAGE;
    out.push(w ? { id, group: 'Errands', title: `Get parts for the ${run.bike.name}`, note: `${get.length} to get · ${w.name} has ${n(i)}`, at: { x: w.x, z: w.z } }
      : { id, group: 'Errands', title: `Finish the ${run.bike.name}`, note: 'Half built on its stand at your garage, and you have the parts', at: { x: home.x, z: home.z } });
  }
  const mo = PEOPLE.find(p => p.role === 'racer');
  if (mo && !state.golds.includes(mo.segment)) {
    const s = world.SEGMENTS.find(q => q.name === mo.segment);
    out.push({ id: 'mo', group: 'Errands', title: `Beat par on the ${mo.segment}`, note: `${mo.name}'s sprint · par ${clock(s.par).slice(0, -2)}${state.best[s.name] ? ` · your best ${clock(state.best[s.name]).slice(0, -2)}` : ''}`, at: { x: s.pts[0], z: s.pts[1] } });
  }
  if (outing && (performance.now() > outing.until || outing.who.every(r => !r.goal && !(r.at && r.at.venue === outing.venue) && !r.at?.leaving))) outing = null;   // they've moved on
  const off = along.line(); if (off) out.push({ id: 'along', group: 'Errands', ...off });
  if (outing) out.push({ id: 'outing', group: 'Errands', title: `Meet ${outing.names} at ${OUTING_GAMES[outing.venue]}`, note: `Ride over and press ${padSeen ? 'Triangle' : 'Enter'} by them to play`, at: outing.at });
  if (!BARE) for (const o of tours.open(state, world.TOURS))
    out.push({ id: `tour:${o.tour.id}`, group: 'Round the map', title: o.step.go, note: `${o.tour.name} · ${o.n} of ${o.of} · ${o.tour.from} sent you`, at: { x: o.step.x, z: o.step.z } });
  const chopper = flying.toFix();           // the helicopter, once you have looked it over or it can be mended
  if (chopper) out.push({ id: 'helicopter', group: 'Round the map', title: chopper.ready ? 'Fix the helicopter' : "Fill in the helicopter's chart", note: chopper.ready ? `At the ${flying.pad().name} · ${HELI_PAY} caps, and it's yours to fly` : `Get about: ${chopper.got}% of the island seen, and it takes ${chopper.need}% to fly by`,
    count: chopper.ready ? null : [chopper.got, chopper.need, '%'], at: chopper.ready ? { x: flying.pad().x, z: flying.pad().z } : null });
  const near = dares.nearest(here().x, here().z), kept = dares.list.find(d => [state.tracked, state.waypoint?.for].includes(`dare:${d.id}`));   // one you're after stays, however far off you ride
  if (kept && dares.open(kept) && !near.includes(kept)) near.push(kept);
  for (const d of near) out.push({ id: `dare:${d.id}`, group: 'Dares near you', title: d.title, note: asks(d), at: { x: d.x, z: d.z } });
  out.push(...questMissions(), ...legendMissions());
  out.push(...parcelMissions());
  for (const p of PEOPLE) if (p.kind && !state.sold?.[p.id]) {
    const fit = (state.garage ?? []).find(b => whole(b) && p.kind.test(resolve(b.build)));
    out.push({ id: `buyer:${p.id}`, group: 'People who want a bike', title: `${p.name} wants ${aKind(p)}`, note: fit ? `Your ${fit.name} would do: ride it over` : `${p.kind.blurb} Build one and keep it in your garage`, at: { x: p.x, z: p.z }, later: !fit });
  }
  for (const c of CHALLENGES) if (!state.challenges?.includes(c.id)) out.push({ id: `challenge:${c.id}`, group: 'Challenges', title: c.name, note: `Anywhere · ${c.pay} caps`, at: null });
  if (horseJobs && !learning(state)) out.push(...horseJobs.missions(here(), horseback.on()));
  if (!learning(state)) out.push(...skyplay.missions(), ...newfolk.missions());
  // The moves to learn (moves.js). Only the one you picked has a place, so its jump is on the map and nobody else's waypoint goes there.
  for (const m of moves(state, padSeen, touch.active)) {
    const id = `move:${m.id}`, on = state.tracked === id;    // one just done stays till moveOn() has gone on from it
    if (on || !known(state, m)) out.push({ id, group: MOVES_GROUP, title: m.name, note: m.jump ? 'Any big tabletop: follow it and the star goes to one' : m.rail ? 'Any rail, log or ledge: follow it and the star goes to one' : 'Anywhere', at: !on ? null : m.jump ? jumpFor(world.JUMPS, here().x, here().z) : m.rail ? railFor(here().x, here().z) : null, later: true });
  }
  // The waypoint goes with its mission, and on to the next when that is done (jobs.js).
  const go = carryOn(state.waypoint, state.tracked, out, missionsWere, here()), w = state.waypoint;
  state.tracked = go.tracked;
  if (go.waypoint !== w) {
    const next = go.waypoint?.for !== w.for;
    pointTo(go.waypoint);
    if (next) save();                                  // not every step of a mission that moves
  }
  return missionsWere = out;
}
// What the goal line and the pin follow: a sprint's end while racing (Finn, 2026-12-21: "the objective should be the end
// of the course"), else the mission picked, else the story's next step.
// A chapter told, and the next one waiting on another island: that is the story's next step, until you go.
function onward() {
  if (state.roam) return null;
  const club = crewsHere() && hobbies.goal(state, MAP_ID);
  if (club) return { goal: club.goal, progress: '', target: club.target, who: '', chapter: club.crew.name, say: club.mission.name };
  if (gang?.riding && gang.ride.id === 'best') return { goal: `Ride with ${gang.names}`, progress: '', target: { x: gang.members[0].x, z: gang.members[0].z }, who: '', chapter: bestRide.RIDE.name, say: bestRide.RIDE.says };
  if (bestRide.due(state) && !gang?.riding) { const W = world.WORKSHOPS[0]; return { goal: `Join the ${bestRide.RIDE.name}, at ${W.name}`, progress: '', target: { x: W.door[0] + W.face[0] * 9, z: W.door[1] + W.face[1] * 9 }, who: '', chapter: 'Everybody’s in the yard', say: bestRide.call(state).text }; }
  const wren = STATION && repairs.lookFor(state);
  if (wren) return { goal: `Back to ${MAPS[wren].name}, from ${STATION.name}`, progress: '', target: { x: STATION.x, z: STATION.z }, who: '', chapter: 'All four postcards', say: PICTURE(wren) };
  const table = repairs.on(state) && supper(state);
  if (table?.at) return { goal: table.goal, progress: '', target: table.at, who: '', chapter: 'Six chairs', say: table.say };
  const ids = repairs.on(state) && STATION ? repairs.headedFor(state) : [], name = ids.map(q => MAPS[q].name), to = state.chapter === 3 || ids.length > 2 ? name[0] : name.join(' or ');   // a fork names both
  return ids.length ? { goal: `On to ${to}, from ${STATION.name}`, progress: '', target: { x: STATION.x, z: STATION.z }, who: '', chapter: 'The next chapter', say: `${name[0]} has the next work orders.${ids.length === 2 && to !== name[0] ? ` So has ${name[1]}. Either first.` : ids.length > 1 ? ' So have the other islands. Any of them, any order.' : ''} It goes when you do.` } : table && STATION ? { goal: `Home to ${MAPS.tutorial.name}, from ${STATION.name}`, progress: '', target: { x: STATION.x, z: STATION.z }, who: '', chapter: 'Six chairs', say: 'That’s all six. They’ll be in the yard by now.' } : null;
}
// Everybody here has stamped you: the island's own stamp, then the next island with a page to fill.
function nextPage() {
  const pages = passportPages(state), here = pages.find(p => p.map === MAP_ID), left = LOCAL_ACTS - actsHere(state).length;
  if (here && !here.stamps.at(-1).at && left > 0) return { goal: `Do ${left}${left < LOCAL_ACTS ? ' more' : ''} different thing${left > 1 ? 's' : ''} on ${here.name}, for its own stamp`, progress: '', target: null };
  const next = pages.find(p => p.map !== MAP_ID && !p.full && !MAPS[p.map].retired);
  return next && STATION ? { goal: `${next.name} next, from ${STATION.name}`, progress: '', target: { x: STATION.x, z: STATION.z } } : null;
}
function followed() {
  if (sprint) { const p = sprint.s.pts; return { goal: `Finish the ${sprint.s.name.replace(/^The /, '')}`, progress: '', target: { x: p[p.length - 2], z: p[p.length - 1] }, race: true }; }
  if (dares.run()) { const { to } = dares.run().d; return { goal: `Race to ${to.n.replace(/^The /, 'the ')}`, progress: '', target: { x: to.x, z: to.z }, race: true }; }
  if (trials?.run()) return trials.goal();
  if (hurry) { const m = state.tracked && missions().find(q => q.id === state.tracked); return m && m.id !== 'hurry' ? { goal: m.title, progress: '', target: m.at } : hurry.goal(); }
  const aloft = skyplay.goal();
  if (aloft) return aloft;
  const m = state.tracked && missions().find(q => q.id === state.tracked);
  if (BARE && m && m.id !== 'story') return { goal: m.title, progress: '', target: m.at };      // what you picked goes before what the story would like
  if (second?.goalNow()) return second.goalNow();
  if (m) return { goal: m.title, progress: '', target: m.at };
  if (second || skiing.on() || skating.on()) return null;               // on skis the day is your own: only what you chose to follow
  const at = activities.standing() ?? bike, g = storyNow(state, at) ?? onward();
  if (g) return g;
  const n = nextLocal(state, at.x, at.z);                        // the story is told: on to the next stamp
  return n ? { goal: n.goal, progress: '', target: { x: n.x, z: n.z } } : state.roam ? nextPage() : null;
}
// Off the bike with it still rolling: one of the moves to learn, known once done.
function stepOff() {
  if (railbiking?.on()) { railbiking.choices().find(o => /off/.test(o.label))?.go(); return false; }
  if (skiing.on() || skating.on()) return gearOff();
  if (horseback.on()) { getDown(); return false; }
  if (liftRide.on() || trains.on() || metro.on() || flying.on() || boating.on() || motoring.on() || cozy?.on() || homeDays?.on()) { doAction(); return false; }   // carried by something there is no bike under you to get off: whatever the action button does there
  const rolling = !activities.busy() && Math.hypot(bike.vx, bike.vz) > 2, off = activities.hopOff();
  if (off && rolling) (state.knows ??= {}).stepoff = 1;
  return off;
}
function pickMission(m) {
  if (BARE && m.id === 'story') m = missions().find(q => q.id === state.tracked) ?? null;      // the star is the story's whenever nothing else is followed: picking it lets go of what was
  if (!m) return;
  if (m.lesson) return learnSkill(yearGrow.lessonOf(m));      // somebody will teach you that: picked, they are on the way there (year/growing.js)
  state.tracked = state.tracked === m.id ? null : m.id;     // picked again, it is let go
  if (state.tracked && m.at) setWaypoint({ x: m.at.x, z: m.at.z });
  else if (state.tracked && state.waypoint?.for) setWaypoint(null);   // nowhere to point to, and you've left the one it was for
  else if (!state.tracked && m.at && state.waypoint && Math.hypot(state.waypoint.x - m.at.x, state.waypoint.z - m.at.z) < 1) setWaypoint(null);
  missionsAt = -1;
  save();
  const move = state.tracked && moveOf(state.tracked);
  if (move) lesson({ chapter: 'How to', goal: move.name, text: move.say(padSeen, touch.active, state) });
}
// The move you were learning is done: on to the next one still to learn.
function moveOn() {
  const m = moveOf(state.tracked);
  if (!m || !known(state, m)) return;
  const left = toLearn(state, padSeen, touch.active), all = moves(state, padSeen, touch.active), next = left.find(q => all.indexOf(q) > all.indexOf(m)) ?? left[0];
  state.tracked = null;
  if (next) pickMission({ id: `move:${next.id}`, at: null });
  else { missionsAt = -1; save(); lesson({ chapter: 'How to', goal: 'That is every one of them', text: 'The whole trick list, with the harder ones, is in the Book, on the pause menu.' }); }
}
function placeStoryPin(now) {
  const H = here(), g = !alleycat && followed()?.target, y = g && world.height(g.x, g.z), d = g ? Math.hypot(g.x - H.x, y - (H.y ?? y), g.z - H.z) : 0;
  const close = !!g && d <= 25 && repairs.on(state) && activities.game() !== 'work';
  storyPin.visible = !!g && (d > 25 || close && d > 2.2);   // from high over it, it still shows
  if (!storyPin.visible) return;
  if (close) {                                       // close to, a small one stays over the thing itself: a breaker box, a sign in the grass, a plank
    const [x, z, up = 0] = g.mark ?? [g.x, g.z];
    storyPin.scale.setScalar(0.4);
    storyPin.position.set(x, Math.max(world.height(x, z), y - 1) + 2.75 + up + Math.sin(now / 400) * 0.1, z);
    storyPin.rotation.y = now / 900;
    return;
  }
  // Grows with its distance from the camera (up as well as along), so it stays about the same size on screen however far off.
  const size = Math.max(1, Math.hypot(g.x - camera.position.x, y - camera.position.y, g.z - camera.position.z) / 25);
  storyPin.scale.setScalar(size);
  storyPin.position.set(g.x, y + 2.5 + size * 0.6 + Math.sin(now / 400) * 0.25 * size, g.z);
  storyPin.rotation.y = now / 900;
}
// The objective line and its pin, from where you are now. Every way of getting about calls this each frame, once its camera is
// placed: one that doesn't leaves the pin at the size it had when you set off, huge by the time you get there.
function goalFrame(now) {
  if (BARE) missions();                              // so a mission done takes its waypoint with it, whatever is followed
  const g = followed(), H = here(); horseWork(H, now);
  objectiveLine(g, g?.target && Math.round(Math.hypot(g.target.x - H.x, g.target.z - H.z)));
  placeStoryPin(now);
  if (BARE) sideMarks.frame(now, camera.position, H, window.yearSides?.() ?? [], g?.target, second?.S.quiet && !sprint && !photo.busy());
  { // The circle round what the button would do here (buttonring.js): while it is yours to press.
    const how = activities.onFoot() ? 'foot' : upOn() ? 'up' : 'bike', mine = (how === 'foot' || !activities.busy()) && !sprint && !alleycat && !crash && !meetups.racing() && !dares.run() && !activities.racing() && !photo.busy() && (!second || second.S.quiet)
      && !(liftRide.on() || trains.on() || metro.on() || flying.on() || boating.on() || motoring.on() || cozy?.on() || homeDays?.on() || railbiking?.on()) && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen();
    if (how !== reachBy) { reachBy = how; reachRing.reach.clear(); }
    reachRing.frame(now, Math.min(0.1, Math.max(0, (now - reachWas) / 1000)), { x: H.x, y: H.y ?? bike.y, z: H.z }, mine, s => BARE && (window.yearSides?.() ?? []).some(m => outAt(s, m.at.x, m.at.z) < 0.5)); reachWas = now;
  }
  const w = state.waypoint;                          // the beam of a lesson goes out as you reach the one who waits there
  if (school && w?.for?.startsWith('skill:')) beam.visible = Math.hypot(w.x - H.x, w.z - H.z) > 14 && !school.watching();
}
// The waypoint set on the full map shows in the world as a tall beam of light.
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 90, 6), new THREE.MeshBasicMaterial({ color: 0xd946ef, transparent: true, opacity: 0.5, fog: false }));
scene.add(beam);
function setWaypoint(p) { pointTo(p); save(); }
function pointTo(p) {
  state.waypoint = p;
  beam.visible = !!p;
  if (p) beam.position.set(p.x, world.height(p.x, p.z) + 45, p.z);
}

// How the bike rides right now: its parts, how true its wheels are, oil on the chain, and a coffee if one is still working.
function tuneNow() {
  const tune = tuneFor(trickBook?.lends() && resolve(state.build).brakes.id === 'none' ? { ...state.build, brakes: 'mafac-cantilever' } : state.build, conditions());      // a front brake on loan, for a trick that wants one
  tune.eff *= 1 + coffeeLift(state);
  if (state.lubed > 0) tune.eff *= LUBED_POWER;     // an oiled chain
  if (state.fed > 0) tune.eff *= FED_POWER;          // a snack (snacks.js)
  if (state.rested > 0) tune.eff *= RESTED_POWER;   // a night out under the stars
  tune.drink ||= drinkIn(state, resolve(state.build));   // a bottle in a bag, where a frame bag has its place
  return laden(troubled(tune, state.trouble, tubeless(state)), weight(state, resolve(state.build)));   // a flat, a snapped chain, a loose stem; tubeless rolls a little easier; what you carry weighs
}
// What rides on the bike, drawn on its racks and in a backpack (packing.js, bikeMesh.js packLoad). Checked twice a second; drawn and
// weighed again only when it changes.
let loadKey = '', loadCheck = 0, handing = null;   // handing: parcels on their way from hand to hand (freightMesh.js), not on the bike yet
function stackLoad(force) {
  const p = resolve(state.build), list = [...stow(state, p).filter(t => t.kind === 'parcel' ? !handing?.flying(t.key.slice(7)) : !state.free), ...lashed(state, p)], key = list.map(t => `${t.key}@${t.at}`).join('|');
  if (!force && key === loadKey) return;
  loadKey = key;
  packLoad(bikeMesh, p.rack?.type === 'panniers' ? list.filter(t => t.at !== 'rack' || onTop(t)) : list);      // the rest is inside the panniers
  if (!force) bike.tune = tuneNow();
}
world.WORKSHOPS.forEach((w, i) => { if (!w.hidden && !state.known.includes(i)) state.known.push(i); });   // shops that are on the map from the start
const bike = createBike(world.SPAWN.x, world.SPAWN.z, world.SPAWN.heading, world, tuneNow());
const who = () => ({ kit: state.kit, look: state.look });   // the rider's clothes and looks (apparel.js)
countStands(state); heal(state);   // a save left with a bike in bits in the stand (stand.js): out on a whole one
let bikeMesh = fuse(buildBike(state.build, { who: who() })), bikeKey = JSON.stringify([state.build, who()]);   // bikeKey: the build and clothes it was drawn from
scene.add(bikeMesh);
updateTiles(bike.x, bike.z);
// The full map's fog of war (fog.js). A save from before it starts with what it has plainly been near: the town, the workshops on
// the map, the stashes found and the summits reached.
const fog = createFog(world, state);
settleShops(state, world.WORKSHOPS, fog.seen);
settleHeli(state);
flownElsewhere(state, () => OPEN.map(id => JSON.parse(localStorage.getItem(keyFor(id, SAVE_TAG)) || 'null')));
// A map made over can have fewer boxes than a save was told of (High Flange, 119 finds to 117, 2026-12-29): what is no longer there is not marked.
if (state.revealed?.some(i => !world.STASHES[i])) state.revealed = state.revealed.filter(i => world.STASHES[i]);
if (state.tips?.some(t => !world.STASHES[t.i])) state.tips = state.tips.filter(t => world.STASHES[t.i]);
if (!state.seen) {
  fog.reveal(world.SPAWN.x, world.SPAWN.z, 260);
  for (const i of state.known) fog.reveal(world.WORKSHOPS[i].x, world.WORKSHOPS[i].z);
  for (const i of state.found) if (world.STASHES[i]) fog.reveal(world.STASHES[i].x, world.STASHES[i].z);
  for (const i of state.summits) if (world.SUMMITS[i]) fog.reveal(world.SUMMITS[i].x, world.SUMMITS[i].z);
}
const quiet = freshQuiet();                            // the minimap's, while you roll
const looked = what => { (state.knows ??= {})[what] = 1; };      // a screen looked at once is a screen you know (howto.js)
const minimap = createMinimap(), bigmap = createBigMap(minimap.map, mapClick, () => state.settings, { list: () => missions(), pick: pickMission, tracked: () => state.tracked, book: () => jobs.open(), opened: () => looked('map'), ...(HURRY && { shops: () => shopsHere(state, here()).map(q => ({ id: `shop:${q.shop}`, shop: q.shop, group: q.group, title: q.name, note: q.line, at: q.at })), look: m => lookIn(m.shop, true) }) }, () => fog.canvas(),
  name => records(state, name).map(r => ` · ${r.word} ${clock(r.t)}${r.c ? ` (cleanest: ${faultWords(r.c)})` : ''}`).join(''),
  { on: () => BARE ? FIVE.includes(MAP_ID) : !SECOND && !inStory(state) && !MAPS[MAP_ID].alone, five: BARE, go: flyTo, opened: () => looked('isles') });
// Every island, from anywhere (Finn, 2026-12-29, on Loch Ring: "I literally can't get off"): the full map, already out at all of them.
const openChart = () => { if (SECOND || inStory(state)) return bigmap.open(here()); bigmap.open(here()); bigmap.chart(); mapCursor = null; };
// The minimap and the full map follow the season (seasons.js): the grass as the ground has it, snow over the land
// (packed on trails, slush on roads), the ponds iced over, the woods' dots brown once the leaves are down.
// Mid-October paints exactly the old map.
{
  const c = new THREE.Color(), WOODS = new THREE.Color(0x3f7a44), BARE_WOODS = new THREE.Color(0x6e6252), ICE = world.SURFACES.ice.color;
  const mapLook = look => minimap.paint((name, level) => {
    const L = look.all[level];
    if (name === 'water') return world.SURFACES.water.color;
    if (name === 'ice') return c.setHex(ICE).lerp(SNOW, 0.5 * L.snow).getHex();
    if (name === 'cap') return SNOW.getHex();             // a glacier
    if (name === 'grass') c.copy(L.grass); else c.setHex(world.SURFACES[name].color);
    if (SNOW_ON[name]) c.lerp(SNOW_ON[name][0], L.snow * SNOW_ON[name][1] * 0.9);
    return c.getHex();
  }, level => { const L = look.all[level]; return c.copy(WOODS).lerp(BARE_WOODS, 1 - L.leaves).lerp(SNOW, 0.35 * L.snow).getHex(); });
  if (ZONE || look.snow || look.frozen || look.turn < 1 || Math.abs(lookKey - 7.5) > 0.01) mapLook(look);
  mapSeason = () => mapLook(look);
}
// Story mode kept every mission's waypoint for good till 2026-12-28, with nothing on it to say whose it was: one with no name goes, unless it is where a parcel you have is going.
if (BARE && state.waypoint && !state.waypoint.for && !state.waypoint.mine) {
  const { x, z } = state.waypoint, q = (state.parcels ?? []).find(q => freight.placeOf(q.to)?.x === x && freight.placeOf(q.to).z === z);
  state.waypoint = q ? { x, z, for: `parcel:${q.key}` } : null;
}
setWaypoint(state.waypoint);
const sound = createSound();
window.bike = bike;    // for poking at from the browser console
sound.setVolume(state.settings.volume);
// The little tunes (music.js). None in the told stories, which keep their quiet on purpose (docs/second.md), but in Story mode, nor over other music or a race.
music.use(state.settings, () => (!SECOND || BARE) && !partyNow && !sprint && !alleycat && !activities.racing() && !meetups.racing() && !dares.run() && !(townNights?.heard() > 0.004));
const HIGH = world.SUMMITS.length ? 0.7 * Math.max(...world.SUMMITS.map(s => world.height(s.x, s.z))) : Infinity;      // up here you can see a long way
const goingOn = () => {
  if (sungFor !== MAP_ID && !cutscene.on()) music.cue(MAP_ID).then(played => { if (played) sessionStorage.setItem('altbike.sung', sungFor = MAP_ID); });   // the island's own, till it is once heard: there is no sound before a key is pressed
  return { lift: liftRide.aboard?.() ?? false, train: trains.on() || metro.on(), horse: horseback.on(), glide: flying.gliding(), boat: boating.on(), ski: skiing.on(), sun: state.settings.daynight && sceneClock === null ? daylight().elev : null,
    raining: !!state.weather.raining, snowing: year.snowing, fog: state.weather.sky === 'fog', high: bike.y > HIGH };
};
let sungFor = sessionStorage.getItem('altbike.sung');      // kept through a reload, so it is heard as you come to an island or open the game, and not again each time the page is fetched afresh
const triggers = createTriggers();   // the DualSense's adaptive triggers as brake levers (a setting; Chrome and Edge only)
if (state.settings.leverFeel) triggers.start();
window.triggers = triggers;
addEventListener('pagehide', () => triggers.off());
if (!SECOND) cloudStart(save, freeze);
// The mission book (jobbook.js, jobs.js): every mission with a page of its own. `orders` is for the story's repairs.
const orders = () => repairs.orderBook(state);
const jobs = createJobBook({ jobs: () => missions().map(m => jobEntry(m, { state, ride, pad: padSeen, touch: document.body.classList.contains('touching'), orders: orders() })), done: () => finished(state, orders()), orders,
  followed: () => state.tracked ?? (missions().some(m => m.id === 'story') ? 'story' : null), here: () => ({ ...here(), heading: bike.heading }),
  // With nothing picked the story is what is followed, so picking the story lets go of whatever else was.
  follow: m => { reading = ''; const p = m.id === 'story' ? missions().find(q => q.id === state.tracked) : m; if (p) pickMission(p); },
  opened: () => looked('jobs'), map: m => { reading = ''; bigmap.open(here()); bigmap.look(m.at.x, m.at.z); mapCursor = { x: m.at.x, z: m.at.z }; } });
window.jobs = jobs;
// No Hurry's shops, each with a page to look over its parts from anywhere (shopguide.js). Opened off the map, closing it is back to the map.
let offMap = false;
const shopSpot = i => travelSpots().find(s => s.shop === i);
const shopGuide = HURRY ? window.shopGuide = createShopGuide({ state, here, canGo: i => { const s = shopSpot(i); return !!s && mayTravel(state.settings) && canJump(s); }, go: i => travelTo(shopSpot(i)),
  point: i => { const W = world.WORKSHOPS[i]; setWaypoint({ x: W.x, z: W.z, mine: true }); toast(`The pink light is at ${W.name}.`, 4); }, shut: () => { if (offMap) bigmap.open(); } }) : null;
function lookIn(i, fromMap = false) { offMap = fromMap; bigmap.close(); shopGuide.open(i); }
let outOfIt = null;                    // you and your bike, out of the picture while the tree is looked at close up
function treeAside(on) {
  school?.aside(on);
  if (on) { outOfIt = [bikeMesh, activities.walker()].filter(m => m?.visible); outOfIt.forEach(m => { m.visible = false; }); } else { outOfIt?.forEach(m => { m.visible = true; }); outOfIt = null; }
}
function openTree(near = false) {
  if (!treeView || workshop.isOpen() || bigmap.isOpen()) return;
  treeView.open(near);
}
// Picked off the tree: its teacher heads there, and the star with them.
function learnSkill(q) {
  reading = '';
  school.learn(q); missionsAt = -1;
  const m = missions().find(o => o.id === `skill:${q.id}`);
  state.tracked = null;
  if (m) pickMission(m);
  toast(m?.at ? `${skills.TEACHER[q.bough.who]} is on the way there. Follow the star, in your own time.` : m?.note ?? '', 5);
}
function skillsNow(dt) {
  if (!school) return;
  const odo = state.odo ?? 0, out = skills.tick(state, dt, { dark: daylight().day < 0.12, metres: Math.max(0, odo - (skillsNow.odo ?? odo)) });
  skillsNow.odo = odo;
  if (!out.length) return;
  school.events(out);
  if (out.some(e => e.kind === 'learnt') && state.tracked?.startsWith('skill:')) pickMission({ id: state.tracked, at: null });   // done: whatever you were on before that is followed again
  missionsAt = -1;
}
// The small trees of the things you use (thingtrees.js): what has just been lit on one. What unlocks something gets a card.
const whereTrees = () => TREES_HERE.small ? 'Pause, then Skill tree' : `Pause, Skill tree, then ${padSeen ? '△' : touch.active ? 'Your things’ own trees' : 'T'}`;
function thingsNow() {
  const T = state.things ??= { said: [] };
  if (!T.fire) { T.fire = 1; if (T.said.includes('bike.light')) speak('Bike', '✦ Fire sprint', `Riding on light is gone, and this is yours in its place. The sprint, in flames: ${padSeen ? '□' : touch.active ? 'Pump' : 'Shift'} twice, and hold the second.`, 10); }      // 2026-12-29: the same place on the tree (thingtrees.js)
  const out = SECOND && !BARE ? [] : thingNews(state), had = out.filter(o => o.had && !o.found);
  for (const { tree, had: lit } of out.filter(o => o.found)) { const got = lit.filter(q => q.gives).map(q => q.name); speak('A find', `${tree.icon} ${tree.name}: there’s a skill tree for this`, `${got.length ? `You have ${got.join(' and ')} already. ` : ''}${whereTrees()}`, 9); sound.coin(); }
  // Trees this save had never met, with skills it had earned already: one card for all of them.
  if (had.length) { const got = had.flatMap(o => o.had.filter(q => q.gives).map(q => q.name)); speak('Your things have skill trees', had.map(o => `${o.tree.icon} ${o.tree.name} ${litCount(state, o.tree)}/${o.tree.skills.length}`).join(' · '), `${got.length ? `You’ve already unlocked ${got.join(', ').replace(/, ([^,]*)$/, ' and $1')}. ` : ''}${TREES_HERE.pick ? `Everything is off till you switch it on, and you can buy the rest with caps: ${whereTrees()}` : `${whereTrees()} shows them all`}`, 12); if (state.things) state.things.told = 1; }
  // A save from before, whose abilities were on by themselves (2026-12-28): told once that they are off now.
  else if (TREES_HERE.pick && !state.things.told) { state.things.told = 1; if (openTrees(state).some(t => t.skills.some(q => q.gives && skillLit(state, t, q.id)))) speak('Skill trees', 'Your abilities are switched off', `They’re all still yours. Switch on the ones you want, or buy more with caps: ${whereTrees()}`, 12); save(); }
  for (const { tree, skill: q } of out.filter(o => o.skill)) if (q.gives) { speak(tree.name, `✦ ${q.name}`, `${q.gives}.${!switchedOn(state, tree.id, q.id) ? ` It’s yours. Switch it on: ${whereTrees()}` : q.how ? ` ${q.how(padSeen, touch.active)}` : ''}`, 9); sound.coin(); } else { const w = `${tree.icon} ${q.name} ✓ · ${tree.name} ${litCount(state, tree)}/${tree.skills.length}`; if (BARE) toast(w, 3.5); else awardLines.push(w); }
  if (out.length) save();
}
// Dana's questions, for the two skills that are asked and not done (the bench's own, lessons.js).
function askSkill(no = '') {
  const l = skills.asking(state);
  if (!l) return;
  const list = answers(l);
  if (l.slot) wantPictures(list.map(a => `${a.slot}|${a.id}`));
  activities.menu(benchCard(l.q, no && `<span style="color:#fdba74">${no}</span>`), list.map(a => ({
    label: `${a.slot ? `<img data-bench="${a.slot}|${a.id}" alt="" style="width:64px;height:64px;border-radius:8px;vertical-align:middle;margin-right:10px;background:#e4e5e0">` : ''}${a.label}`, go() {
      if (!a.right) return askSkill(`Not that one. ${a.label}: ${a.no.replace(/^./, c => c.toLowerCase())}.`);
      skills.answered(state); skillsNow(0);
    } })), { back: 'Later' });
}
// What riding itself teaches: seconds kept pedaling, dips pumped, logs hopped, berms railed.
const rideWas = { kept: 0, gain: 0, legs: false, log: false, since: 9, air: false, turn: 0, bank: 0, heading: 0 };
function rideSkills(dt, v) {
  const W = rideWas;
  W.since += dt;
  W.kept = bike.pedalling && v > 2 && !bike.walking ? W.kept + dt : Math.max(0, W.kept - dt * 4);
  if (W.kept > 15) { W.kept = 0; skills.hit('keep'); }
  if (bike.standWas && !W.legs) W.gain = 0;           // each press of the legs is a pump of its own, and counts once it has given you half a mile an hour
  W.legs = bike.standWas;
  if (bike.pumping > 0 && (bike.pump > 0 || bike.suck > 0) && W.gain < 0.25 && (W.gain += bike.pumping * dt) >= 0.25) skills.hit('pump');
  if (!bike.grounded) { W.air = true; if (!W.log && world.LOGS.some(l => { const a = bike.x - l[0], b = bike.z - l[1]; if (a * a + b * b > 36) return false; const u = a * Math.sin(l[2]) + b * Math.cos(l[2]), w = a * Math.cos(l[2]) - b * Math.sin(l[2]); return Math.min(Math.abs(w), Math.abs(u)) < 0.35 && Math.max(Math.abs(w), Math.abs(u)) < l[3] / 2; })) W.log = true; }
  else if (W.air) { W.air = false; if (W.log && !bike.crashed && !bike.looped && v > 0.5 && W.since > 1) { W.since = 0; skills.hit('log'); } W.log = false; }   // the bounce you land with is not another
  const by = Math.atan2(Math.sin(bike.heading - W.heading), Math.cos(bike.heading - W.heading)); W.heading = bike.heading;
  if (v > 4 && bike.grounded && !bike.skid && world.bermLift(bike.x, bike.z) > 0.08) { W.turn += by; W.bank += dt; }
  else if (W.bank && (W.off = (W.off ?? 0) + dt) > 0.5) { if (Math.abs(W.turn) > 0.9) skills.hit('berm'); W.turn = W.bank = W.off = 0; }
}
const kept = () => { if (SECOND) rememberSettings(state.settings); };   // what you set in a story is kept in your own save too
const feelCard = createFeelCard({ state, save: () => { save(); kept(); }, pad: () => padSeen });   // tuning the feel as you ride
sayAt(state.settings);
const tryLanded = new Set(), tryBike = Object.create(bike);      // what was landed since it last looked, and the bike as it reads it
let hurry = null;                    // No Hurry (?hurry, hurry/play.js), made there too
let kenMode = null;                  // the start menu's Kendama (kenmode.js), made at the end of this file
const kenCard = createFeelCard({ state, save: () => save(), pad: () => padSeen, of: KEN_CARD });      // and the kendama's, as you play
let reading = '';                    // the page of the Book that is open (settings.js): closed, the Book comes back, unless what was picked in it takes you somewhere
const settings = createSettings({ bike, sound, triggers, feelCard, kenCard, actions: { kept,
  map: () => bigmap.open(here()), parts: () => openParts(), hasMissions: () => missions().length > 0, unstick, free: on => workshop.setFree(on),
  onFoot: () => activities.onFoot(), bike: () => activities.backToBike(), friends: () => party.open(), phone: () => phone(), daybook: () => dayPage.open(),
  mainMenu: () => { party.leave(); save(); toMenu(); }, ...(JUST_KEN && { ken: () => kenMode?.open() }),
  scenes: { any: () => !AGAIN && (scenesHere().length > 0 || storySeen().length > 0), pick: watchAgain },
  records: () => workshop.open('The Book', -1, 'book', false, pausedStill()), reading: page => { reading = page; },
  missions: () => jobs.open(), tree: () => openTree(), hasTree: () => HURRY || !!school?.shows(), tricks: () => jobs.open(MOVES_GROUP), trickbook: () => trickBook.open(), hasTricks: () => !!trickBook && !learning(state) && !hurry?.still(), toLearn: () => toLearn(state, padSeen, touch.active).length,
  objective: () => { const g = !alleycat && followed(); return g ? `★ ${g.goal}${g.progress ?? ''}${g.target ? ` · ${US.far(Math.hypot(g.target.x - here().x, g.target.z - here().z))} ${compass(g.target.x - here().x, g.target.z - here().z)}` : ''}` : alleycat ? 'Racing the alleycat' : 'Ride wherever you like.'; },
  learning: () => learning(state), skip: () => { skipLessons(state); save(); toast(`Lessons skipped. ${state.roam ? 'Every island is open: the passport, in the Book on the pause menu, goes to any of them.' : 'The story starts at the co-op.'} Tricks, on the pause menu, has the rest whenever you like.`, 6); },
  tally: () => SECOND ? `${state.caps} caps · ${US.miles(state.odo ?? 0)} miles ridden` : `${state.caps} caps · ${(t => `${t.got}/${t.of} passport stamps`)(passportTotal(state))} · ${state.found.length}/${world.STASHES.length} finds · ${US.miles(state.odo ?? 0)} miles ridden`
    + (d => ` · Today ${d.n}/${d.all}${d.next ? ` (${d.next.name} at ${d.nextNeed})` : ' 💎'}${d.clifford === 'gone' ? '' : ' · Matt Clifford on'}`)(daySummary(state, awardCan())) } });
window.sound = sound;

// Refit the bike after anything changes: a part, its condition, free build.
function refit() {
  dropSpare();
  scene.remove(bikeMesh);
  disposeBike(bikeMesh);
  bikeMesh = fuse(buildBike(asDrawn().build, { rider: ridden, who: asDrawn().who }));   // on foot in a shop, the bike stands with nobody on it
  bikeKey = meshKey();
  scene.add(bikeMesh);
  settle(state);                                   // a found part now on the bike is off the pile
  stackLoad(true);
  if (ragdoll) { scene.remove(ragdoll); ragdoll.traverse(o => o.geometry?.dispose()); ragdoll = null; }   // dressed again when next needed
  bike.tune = tuneNow();
  bike.ring = Math.min(bike.ring, bike.tune.rings.length - 1);
  bike.cog = Math.min(bike.cog, bike.tune.cogs.length - 1);
  checkBook();
  save();
}
// The build book: the first time the bike fits an entry (with parts you own, not in free build), it goes in.
function checkBook() {
  if (state.free || state.off?.length) return;   // not a bike still in bits in the stand
  const p = resolve(state.build);
  for (const e of BOOK) if (!state.book.includes(e.id) && e.test(p)) { state.book.push(e.id); hang(state, `Build book: ${e.name}`); earn(4, `Build book: ${e.name}. ${state.book.length}/${BOOK.length} built.`); }
}
// This ride, for the journal: started when the page opens, kept as the first entry.
const ride = { date: new Date().toISOString().slice(0, 10), km: 0, climb: 0, top: 0, mins: 0, trails: [] };
state.journal = state.journal.filter(r => r.km >= 0.1).slice(0, 19);
state.journal.unshift(ride);
// Off the bike (disc golf, the biathlon, coffee): the rider gets off and the bike is left standing;
// park moves it, as if wheeled there.
// Both meshes are kept, the bike with its rider and the bike alone, so getting off and on swaps one for the other with nothing to
// build (it used to build a whole bike each time, a hitch just as you stepped off).
const asDrawn = () => hurry?.as?.() ?? { build: state.build, who: who() };      // (No Hurry: in a friend's dream you are them, on their bike)
const meshKey = () => (q => JSON.stringify([q.build, q.who]))(asDrawn());
let ridden = true, spareMesh = null;   // whether the mesh shown has its rider; the other one, { key, mesh }, if it has been made
function makeSpare() { spareMesh = { key: meshKey(), mesh: fuse(buildBike(asDrawn().build, { rider: !ridden, who: asDrawn().who })) }; }
function dropSpare() { if (spareMesh) disposeBike(spareMesh.mesh); spareMesh = null; }
function setRider(on) {
  endCrash();                                         // the rider thrown off is hidden on this mesh: never put it away like that
  const key = meshKey();
  if (on !== ridden) {
    if (spareMesh?.key !== key) { dropSpare(); makeSpare(); }
    const was = bikeMesh;
    scene.remove(was);
    bikeMesh = spareMesh.mesh;
    spareMesh = { key: bikeKey, mesh: was };
    bikeKey = key; ridden = on;
    bikeMesh.visible = true;
    scene.add(bikeMesh);
  } else if (key !== bikeKey) {
    scene.remove(bikeMesh); disposeBike(bikeMesh);
    bikeMesh = fuse(buildBike(asDrawn().build, { rider: on, who: asDrawn().who })); bikeKey = key;
    scene.add(bikeMesh);
  }
  stackLoad(true);
  poseBike(bikeMesh, bike, false, 0.02);
}
// First person, on the bike and off it (a setting): the rider's own head is not drawn.
// What the small tree called You has (tumble.js, thingtrees.js), and what it counts. Never against a clock or anybody.
const fallCan = () => { const plain = !sprint && !alleycat && !activities.racing() && !meetups.racing() && !dares.run(), can = id => plain && uses(state, 'you', id); return { up: can('up'), sure: can('bones') && FALLS, bounce: can('bounce'), run: can('run'), back: can('back') }; };
const took = (k, n = 1) => { const T = state.things ??= { said: [] }; T[k] = (T[k] ?? 0) + n; }, stomped = () => { sound.surge(true); rumble(padNow, 0.6, 0.3, 120); };
const magic = createBikeMagic(bike, world), magicMesh = createBikeMagicMesh({ scene, world, bike, magic });      // what the bike's small tree unlocks
window.bikeMagic = magic;
window.magicMesh = magicMesh;
onHold(() => { magic.off(); magicMesh.clear(); skiing?.clear(); });
const riding = createRiding({ bike, camera, world: magic.world, sound, settings: () => state.settings, feel: () => feelCard.feel(), rumble: (...a) => rumble(...a), dial: createGearDial() });   // the same riding everywhere (riding.js)
const firstPerson = () => rideFirst(state.settings);   // off the bike, activities.js asks views.js for itself
window.fp = FP;                           // for poking at from the browser console
const setHead = (on, mesh = bikeMesh, who = state) => seenByYou(mesh, !on, who);   // mesh and who: another bike of yours, in a story
function park(x, z) {
  for (let r = 0; world.blocked(x, z) && r < 8; r += 1) x += 1;
  Object.assign(bike, { x, z, y: world.height(x, z), vx: 0, vz: 0, vy: 0, wheelie: 0 });
  poseBike(bikeMesh, bike, false, 0.02);
  updateTiles(x, z);
}
const workshop = createWorkshop(renderer, {
  gear: () => myGear(), tools: () => bag && openRoll,
  lesson: () => { skills.atStand(state); return skills.benchNow(state) ?? sideBench(state); },
  friends: { on: () => party.riding(), list: () => party.friendsBin.list(), put: (...a) => party.friendsBin.put(...a), take: k => party.friendsBin.take(k) },
  getBuild: () => state.build,
  setBuild(next) { state.build = next; refit(); },
  changed: refit, reload: () => stackLoad(),
  told: text => toast(text, 6),
  sound,
  // A delivery taken: it is tracked at once (the ★ on the minimap, the objective line and the pin over the workshop) and the
  // waypoint goes there (Finn, 2026-12-20: "Parcel delivery missions should actually send you somewhere").
  onJob: q => onParcel(q),
  // A sip, a drag or a bite while you build, on the buttons it has everywhere (benchhand.js draws it).
  hand: {
    frame(dt, pad, at) {
      const press = tap.drag || pad?.drag || null;
      tap.drag = 0;
      return activities.benchHand(dt, press, at, held('KeyN', 'KeyV', 'KeyY') || !!pad?.l3Held);
    },
    press() { tap.drag = 'hand'; }, take(what, id) { const ok = activities.want(what, id); tap.drag = what; return ok; }, roll: () => activities.openRoll(), word: () => activities.handWord(), look: () => personLook(state), done: () => activities.benchDone(),
  },
  meetups: { race: () => meetups.startRace(), board: () => meetups.board() },
  // An alleycat, started from the co-op's Shop tab: the clock starts now.
  onAlleycat(race) {
    alleycat = race;
    toast(`Alleycat! Checkpoints: ${race.stops.map(i => world.WORKSHOPS[i].name).join(', ')}, any order, then back here inside ${clock(race.par).slice(0, -2)}. Enter or d-pad ◀ ▶ gives up.`, 8);
    sound.go();
  },
});

// A part won off the bike (a lone hole's par, a shooting stand cleaned): into your parts, with the found card.
function award(p, where) {
  take(p.slot, p.id, p.condition, true, `won it: ${where.toLowerCase()}`);
  carryHome(state, p.slot, p.id);
  withSet(p.slot, p.id, p.condition, `won it: ${where.toLowerCase()}`);
  found(title(PARTS[p.slot].find(q => q.id === p.id)), `${SLOTS[p.slot]} · ${where} · press I to fit it`);
  sound.pickup();
  save();
}
// On foot, the bike is left leaning on a tree, on its kickstand or laid down; getting back on puts it back as it was.
let parked = null;
function parkPose(p) {
  if (p) { parked ??= { x: bike.x, z: bike.z, heading: bike.heading }; Object.assign(bike, p); }
  else if (parked) { Object.assign(bike, parked, { lean: 0, onStand: false }); parked = null; }
  bike.y = world.height(bike.x, bike.z);
  poseBike(bikeMesh, bike, false, 0.02);
}
const swimHoles = createSwimHoles({ scene });   // the rope swings by the water, and the splashes (swimMesh.js)
window.swimHoles = swimHoles;   // for poking at from the browser console
const glowcap = window.glowcap = createGlowcap({ state, renderer, scene, camera, world, map: MAP_ID, still: () => cutscene.on() });   // the mushroom, and what it does to the sky and the picture (glowcapView.js)
const forage = createForaging({ scene, state, look: () => look, map: MAP_ID, sound, toast: (...a) => toast(...a), save: () => save(), size: TILE, biomeAt });   // berries, mushrooms and the rest, and the field guide (foraging.js)
window.forage = forage;
const bogs = createBogs({ scene, look: () => look }), fairyRing = createFairyRing({ scene, sound, look: () => look });
const appletree = window.appletree = createAppleTree({ scene, sound });   // the story's too: throwCore, on
// The mushroom stranger (stranger.js): what they do with what you hold out.
let strangerMesh = null;
function offerStranger() {
  const o = shown(state), me = strangerMesh;
  if (!o) { toast('They look at your empty hands, and wait.', 3); return; }
  act(me, 'nod');
  speak('', '', `“${o.word}.”`, 3, stranger());
  save();
}
const stomp = createStomp();
const activities = createActivities({ homeName: () => coop() ? 'The co-op house' : 'Your shed', ownTrail: (what, at, r) => what === 'signs' ? trailWork.own.signs() : (trailWork.retile(...at, r), trailWork.own.kickers()), myGear: () => myGear(), regear: was => regear(was), boardUnder: w => boardUnder(w), horseUnder: air => horseUnder(air), cameDown: (drop, go) => { if (drop > FALLS.drop) took('drops'); if (fallCan().run) stomp.land(() => { go(Math.min(3, drop * 0.5)); stomped(); }); }, thingTree: SECOND && !BARE ? null : (id, skill) => { if (school && !workshop.isOpen() && !bigmap.isOpen()) treeView.things(id, skill); }, glowcap, bagIs: () => bag, forage, heliCalls: () => heliCallable(state), renderer, talked, speech: { more: free => !!second?.S.saying || moreSaid(free), next: () => goOn(), say: (...a) => talkCard(...a) }, chat: name => repairs.chat(state, name), sat: (x, z) => storyEvents(repairs.sat(state, x, z)), dares: { flew: (...a) => dares.flew(...a), rest: (...a) => dares.rest(...a), touched: (...a) => dares.touched(...a), at: id => { const d = dares.list.find(q => q.id === id); return d && dares.open(d) && asks(d); },
    marks: (x, z) => dares.list.filter(d => d.kind === 'hit' && Math.hypot(d.at[0] - x, d.at[2] - z) < 90).map(d => [...d.at, 0.6]) }, riderLook: r => personLook(someone(ROSTER.indexOf(r) + 1)), scene, camera, bike, state, save, earn: (...a) => earn(...a), toast: (...a) => toast(...a), sound, setRider: on => { if (!horseback.on()) setRider(on); }, park, drawBike: dt => poseBike(bikeMesh, bike, false, dt), award: (...a) => award(...a), found: (...a) => found(...a), parkPose, takeCamera: (...a) => photo.camera(...a), photoMode: () => photo.photo(), take, chart: () => fog.reveal(0, 0, world.HALF * 1.5), openShed: () => openParts('garage', true), phone: () => phone(), calls: () => calls(), boatOffer: (x, z) => boating.offer(x, z), snowAt: (x, z) => Math.max(year.snow ?? 0, world.capAt?.(x, z) ?? 0), fell: (t, away, done) => fellTreeMesh(t, away, done), water: swimHoles, sky: () => flying.sky });
window.activities = activities;   // the same
// The small places with something to do at them (smallPlay.js): only a map that has any loads it.
const smallPlay = ourTown && world.PIECES.some(p => SMALL[p[0]]) ? (await import('./smallPlay.js')).createSmallPlay({ scene, state, sound, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(), pieces: ourTown.pieces }) : null;
// And what there is to do on the footpaths: a register to sign, a cairn, a bell, a slide (hiking.js).
const hikeMesh = HIKES.length ? createHikes({ scene, world, stones: h => state.hikes?.stones?.[h.id] ?? 0 }) : null;
const hiking = hikeMesh && createHiking({ state, sound, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(), mesh: hikeMesh });
if (hiking) { activities.seats.push(...HIKES.filter(h => h.deck).map(h => ({ ...h.deck.bench, n: h.n }))); window.hiking = { hiking, mesh: hikeMesh, HIKES }; }
if (smallPlay) window.smallPlay = smallPlay;
// High Flange's hobby towns (hobbyTown.js): the people in them, what moves, what there is to do.
const hobbyTowns = HOBBY.cup ? (await import('./hobbyTown.js')).createHobbyTown({ scene, bike, state, sound, activities, mirror: MIRROR, toast: (...a) => toast(...a), save: () => save(), fed: () => activities.fed?.(), say: (name, words) => toast(`${name}: “${words}”`, 1.6 + words.length * 0.05),
  me: () => activities.walker()?.position ?? { x: bike.x, y: bike.y, z: bike.z }, riding: () => !activities.standing() && !activities.busy(), way: () => state.waypoint }) : null;
if (hobbyTowns) window.hobbyTowns = hobbyTowns;
// The boards in the towns, with small jobs that have you meet what is made on the islands (bountyTown.js).
const bountyTown = SECOND ? null : (await import('./bountyTown.js')).createBountyTown({ scene, state, sound, station: STATION, menu: (...a) => activities.menu(...a), award: (...a) => award(...a), speak: (...a) => speak(...a), toast: (...a) => toast(...a), save: () => save(),
  track: (id, again, ifFree) => { missionsAt = -1; const all = missions(), m = all.find(q => q.id === id); if (!m || ifFree && all.some(q => q.id === state.tracked && q.id !== 'hurry')) return; if (again) state.tracked = null; if (state.tracked !== id) pickMission(m); },
  letGo: (id, at) => { missionsAt = -1; if (hurry && state.tracked === id) pickMission({ id, at }); },      // elsewhere the waypoint goes on by itself (carryOn)
  book: group => jobs.open(group) });
if (bountyTown) window.bountyTown = bountyTown;
// The concrete, glass and turf buildings, and who lives in one (modernLife.js).
const modern = MODERN.list.length ? (await import('./modernLife.js')).createModernLife({ scene, activities, mirror: MIRROR, folk: !SECOND || BARE, daynight: () => !!state.settings?.daynight, say: (name, words) => toast(`${name}: “${words}”`, 1.6 + words.length * 0.05), me: () => activities.walker()?.position ?? { x: bike.x, y: bike.y, z: bike.z } }) : null;
if (modern) window.modern = Object.assign(modern, { MODERN });
// How much sun there is to throw about, and which way it comes: none by night or under cloud.
const mirrorSun = new THREE.Color(), mirrorLight = () => { const up = Math.max(0, Math.min(1, sunDir.y * 12)), strong = up * Math.min(1, sun.intensity / 2) ** 2; mirrorSun.copy(sun.color).multiplyScalar(strong * 2); return { dir: sunDir.toArray(), moonDir: moonDir.toArray(), strong, ...artSky }; };
// The sculptures, who makes them and who comes to look (artMesh.js, artFolk.js).
const sculpture = ART.all.length ? (await import('./artFolk.js')).createArt({ scene, state,
  mirror: { camera, renderer, render: plainly, lights: [hemi, sun, headlamp, wornLamp], water: waterSheets, sky: skyThings.group, sun: () => ({ dir: sunDir, color: mirrorSun }), on: () => state.settings.reflections !== false },
  sound, layer: MIRROR, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(), sit: s => activities.seat(s), story: SECOND,
  me: () => activities.walker()?.position ?? bike, sat: () => activities.sat(), ice: (x, z) => { const i = world.waterAt(x, z); return i >= 0 && world.iced(i); } }) : null;
if (sculpture) { activities.seats.push(...ART.all.flatMap(o => o.seats)); window.sculpture = sculpture; }
// Clearanceville's old railway (oldlinePlay.js): the signals that clear for you, the people at its stops, what there is to do there.
const gapLine = OLD.on ? (await import('./oldlinePlay.js')).createOldLine({ scene, state, sound, activities, mirror: MIRROR, toast: (...a) => toast(...a), save: () => save(), say: (name, words) => toast(`${name}: “${words}”`, 1.6 + words.length * 0.05), me: () => activities.walker()?.position ?? bike }, OLD) : null;
if (gapLine) window.gapLine = gapLine;
const leftThere = LEFT.list.length ? drawLeft(LEFT, (x, z) => world.height(x, z, false)) : null;   // what people left lying about, on every island
if (leftThere) { scene.add(leftThere.all); for (const s of LEFT.seats) activities.seats.push(s); window.leftThere = leftThere; }
// The short cuts people have worn, yours once you have been down one, and their boards (ways.js).
const shortCuts = SHORT.length ? createWays({ state, sound, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save() }) : null, wayBoards = shortCuts && createWayBoards({ scene, world, ways: shortCuts });
if (shortCuts) window.shortCuts = { ways: shortCuts, SHORT, wayBoards };
// The light rooms: sat in one, pushing forward lets the evening go by.
if (WORKS.length) {
  const pass = h => { if (pass.can()) state.clock = clockOn(state, MAP_ID, state.clock + h); }; pass.can = () => !!state.settings.daynight && clockOn(state, MAP_ID, state.clock + 0.01) !== state.clock;
  lightworks = window.lightworks = createLightworks({ scene, world, state, mirror: MIRROR, sound, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(), pass, tint: landTint }); LIGHT_ROOFS = lightworks.roofs();
}
if (smallPlay || hiking || hobbyTowns || lightworks) activities.setSmall({ here: (...a) => smallPlay?.here(...a) ?? lightworks?.here(...a) ?? hiking?.here(...a) ?? null, flew: hobbyTowns?.flew, room: WORKS.length ? roomAt : null, door: (x, z, y) => { const o = roomAt(x, z, y); return o ? doorstep(world, o, x, z) : null; } });
// Boats (boating.js, boats.js): the canoes by the water, the Oru carried on the bike, the sailboats; afloat, a frame of its own.
const boating = createBoating({ scene, camera, bike, state, sound, toast: (...a) => toast(...a), setRider, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02),
  look: () => personLook(state), firstPerson: () => footFirst(state.settings), fishing: () => activities.angling(), save: () => save(), landed: () => { firstFrame = true; hands.cruise = false; } });   // ashore, the pedals don't go on by themselves
window.boating = boating;
const railbiking = world.RAILBIKE ? (await import('./railbiking.js')).createRailbiking({ scene, camera, world, bike, state, sound, toast: (...a) => toast(...a), bikeMesh: () => bikeMesh, you: () => activities.walker() }) : null;   // the rail bike and the echo, on a map that has them
// Homespoke's weather adventures (homeDays.js): the low tide road, the frozen lake, the snow day. A scene of theirs has a frame of its own (homeFrame).
if (homeRules) {
  homeDays = (await import('./homeDays.js')).createHomeDays({ scene, camera, bike, world, state, sound, who, setRider, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02), toast: (...a) => toast(...a), speak: (...a) => speak(...a),
    menu: (...a) => activities.menu(...a), hour: () => tideHour ?? state.clock, hourTo: h => { tideHour = h; if (state.settings.daynight) { state.clock = h; skyFresh = true; } }, ownTown: () => ourTown, water: () => skyThings.puddle, sky: skyThings, save: () => save(), ended: () => { firstFrame = true; hands.cruise = false; } });
  window.homeWeather = homeDays; window.dispatchEvent(new Event('extras'));      // the story holds them still, or lets them go (second/outdoors.js)
}
// Hang gliders on the tops and the helicopter in town (flying.js, flight.js); in the air, a frame of its own.
settlePilot(state, (state.odo ?? 0) > 0); if (BARE) openPilot(state, true);              // before anybody asks what is yours to fly (helicall.js)
const flying = createFlying({ scene, camera, bike, state, sound, toast: (...a) => toast(...a), setRider, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02),
  seen: () => fog.share(), tell: (head, text) => answer('', head, text, 9), mend: (job, done) => activities.toWork(job, { finished: () => { done(); earn(HELI_PAY, 'The helicopter flies again.'); } }),   // broken in a story game (helifix.js)
  compass: (...a) => compass(...a), afoot: () => activities.standing(), snow: () => year.snow ?? 0, light: activities.smoke.mesh.material.uniforms.light,
  look: () => personLook(state), who: () => who(), save: () => save(), menu: (...a) => activities.menu(...a), putBike: (...a) => putBike(...a),
  landed: (yaw = null) => { firstFrame = true; if (yaw != null) footCamera = { yaw }; dares.touched(bike.x, bike.z); },   // rolling on, the view goes on from where it was
  sun: () => thermalSun(state.settings.daynight ? sunHour(state.clock, state.year) : 12.5, state.weather.raining ? 'rain' : state.weather.sky) });
window.flying = flying;
const dried = (x, z) => world.lakeBed(x, z) && underWing(x, z).kind !== 'water';      // a lake's bed with no water over it
const storyAt = () => { const { part, step } = storySave(); return { map: MAP_ID, part, step }; };      // how far Story mode is, for what is there beside its plot (year/fleet.js)
flying.others(farHelis);
// Bunty the pilot, the jobs in the air and the paraglider's windsock (skyplay.js).
let newfolk = null;
const skyplay = createSkyPlay({ scene, state, flying, activities, sound, menu: (...a) => activities.menu(...a), toast: (...a) => toast(...a), save: () => save(), standing: (...a) => standing(...a), putBike: (...a) => putBike(...a),
  chart: () => openChart(), changed: () => { missionsAt = -1; }, track: id => { missionsAt = -1; const m = missions().find(q => q.id === id); if (m && state.tracked !== id) pickMission(m); },
nearest: ids => ids.filter(id => id !== MAP_ID && OPEN.includes(id) && LAY[id]).sort((a, b) => apart(MAP_ID, a) - apart(MAP_ID, b))[0] });
window.skyplay = skyplay;
// The planes (planes.js), flown in the same frame. In Story mode each from when the plot has room for it (year/fleet.js), and the ones the story parks (planes.park).
const planes = createPlanes({ scene, camera, bike, state, sound, toast: (...a) => toast(...a), setRider, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02), who: () => who(), save: () => save(), putBike: (...a) => putBike(...a),
  afoot: () => activities.standing(), landed: () => { firstFrame = true; }, leap: from => flying.jump(from), day: () => daylight().day, light: activities.smoke.mesh.material.uniforms.light, snow: () => year.snow ?? 0, moored: () => BARE || !SECOND && !inStory(state),
  ...BARE && { open: () => !!window.day && !window.day.holds && !window.day.apart, has: q => q ? fleetRules.flies(q, storyAt(), dried) : fleetRules.opened(storyAt()) } });
flying.craft(planes); window.planes = planes;
let deskSnow = false;      // snow of their own under skis got out where none lies: only on Finn's computer (myGear)
// Skis, once snow lies (skiing.js): picked up at a lift, a shop or your shed; the lift crew minds the bike. On them, a frame of its own (skiFrame).
const skiing = createSkiing({ scene, world, bike, bikeMesh: () => bikeMesh, state, sound, who: () => who(), rumble: (...a) => rumble(...a), toast: (...a) => toast(...a), year: () => year, snowAt: (x, z) => Math.max((ZONE ? seasonHere(state.year, x, z) : year).snow ?? 0, world.capAt(x, z)), stands: () => !SECOND || BARE && MAP_ID === 'wheelhouse', moved: snowMoved,
  save: () => save(), did, can: () => ({ snow: uses(state, 'ski', 'snow') || deskSnow, float: uses(state, 'ski', 'float'), legs: pushLegs(state, 'ski'), ...fallCan() }), took: k => took(k) });
window.skiing = skiing;
// Skateboards, wherever an island has something built to skate (skating.js): on one, a frame of its own (skateFrame).
const skating = createSkating({ scene, world, bike, bikeMesh: () => bikeMesh, state, who: () => who(), rumble: (...a) => rumble(...a), toast: (...a) => toast(...a), save: () => save(), volume: () => state.settings.volume ?? 0.7, can: () => ({ hover: uses(state, 'board', 'hover'), boost: uses(state, 'board', 'boost'), legs: pushLegs(state, 'board'), ...fallCan() }), took: k => took(k), stomp });
window.skating = skating;
// Riding a lift up (lifts.js): getting on, the ride sped up with the camera free to look round, getting off at the top.
const liftRide = createLiftRide({ scene, camera, bike, state, sound, toast: (...a) => toast(...a), setRider: on => { if (!skiing.on() && !horseback.on()) setRider(on); }, bikeMesh: () => bikeMesh, poseBike: (m, b) => skiing.on() ? skiing.stand(b) : horseback.on() ? horseback.lift.stand(b) : poseBike(m, b, false, 0.02), skis: () => skiing.on() ? skiing : horseback.on() ? horseback.lift : null,
  seat: p => activities.liftSeat(p), save: () => save(), done: quiet => { endRace(); photo.cut(); firstFrame = true; skiing.leaves(); horseback.lift.leaves(); if (quiet) afterLift = null; else backOnBoard(); } });
window.liftRide = liftRide; window.lifts = lifts;
// The Thursday bus (bus.js): Loch Ring's way round, bike and all. While it carries you, `liftRide.on()` says so and it has the lifts' frame.
const theBus = !busLine.stops().length ? null : (await import('./busMesh.js')).createBus({ scene, camera, bike, state, toast: (...a) => toast(...a), setRider, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02), save: () => save(),
  runs: () => !SECOND && busLine.runs(state), storyBus: on => { repairMesh.show.bus = on ? null : false; }, done: () => { endRace(); photo.cut(); firstFrame = true; } });
if (theBus) {
  window.theBus = theBus;
  const { on, frame, aboard, abandon } = liftRide;
  Object.assign(liftRide, { on: () => theBus.on() || on(), aboard: () => theBus.on() || aboard(), frame: (...a) => theBus.on() ? theBus.frame(...a) : frame(...a), abandon: () => theBus.on() ? theBus.abandon() : abandon() });
}
// The rafts, ziplines and baskets over Wrenchberg's water (carriers.js): the lifts' frame too.
const carriers = !world.PLACES_CARRIERS.length ? null : (await import('./carrierMesh.js')).createCarriers({ scene, camera, bike, toast: (...a) => toast(...a), bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02), save: () => save(), done: () => { endRace(); photo.cut(); firstFrame = true; } });
if (carriers) {
  window.carriers = carriers;
  const { on, frame, aboard, abandon } = liftRide;
  Object.assign(liftRide, { on: () => carriers.on() || on(), aboard: () => !carriers.on() && aboard(), frame: (...a) => carriers.on() ? carriers.frame(...a) : frame(...a), abandon: () => carriers.on() ? carriers.abandon() : abandon() });
}
// The people behind the newest things, and the one quick job each has (newfolk.js).
newfolk = window.newfolk = createNewFolk({ scene, state, sound, toast: (...a) => toast(...a), pay: (...a) => earn(...a), save: () => save(), planes, carriers, touch: () => touch.active, by: id => goingAbout.routines.by(id), changed: () => { missionsAt = -1; },
  you: () => planes.plane() ?? activities.standing() ?? bike, track: id => { missionsAt = -1; const m = missions().find(q => q.id === id); if (m && state.tracked !== id) pickMission(m); } });
const carrierHere = (x, z) => carriers ? carrierAt(x, z) : null, takeCarrier = ({ c, end }) => { activities.cancelRun(); carriers.start(c, end); };
const busHere = (x, z) => theBus && !SECOND ? busLine.stopAt(state, x, z) : null;
const takeBus = from => activities.menu(`The ${busLine.NAME}, from ${from.name}`, busLine.stops().filter(q => q !== from).map(q => ({ label: q.name[0].toUpperCase() + q.name.slice(1), note: `${US.far(Math.hypot(q.x - from.x, q.z - from.z))} · ${q.at}`,
  go() { if (activities.bring()) { activities.cancelRun(); theBus.start(from, q); } } })));
// The Loop Line's trains (trains.js, railway.js): one going out and back on each line, and a ride on one, sped up, the camera free.
const trains = createTrains({ scene, camera, bike, setRider, bikeMesh: () => bikeMesh, toast: (...a) => toast(...a), stopped: l => repairs.lineStopped(state, l),
  seat: p => activities.liftSeat(p), carry: (...d) => activities.smoke.carry(...d) });
const metro = createMetro({ scene, camera, bike, setRider, bikeMesh: () => bikeMesh, sound, look: () => personLook(state), smoke: () => activities.smoke });
window.metro = metro;
// Homespoke's cozy places (cozy.js): the lake sauna, the balloon, the night market, the rain bar, the phone box, the leaf piles. In one of them, a frame of its own.
let cozy = MAP_ID !== 'homespoke' ? null : (await import('./cozy.js')).createCozy({ scene, camera, bike, state, sound, toast: (...a) => toast(...a), say: words => { if (words) talkCard('', words); else hush(); }, setRider, bikeMesh: () => bikeMesh,
  poseBike: (m, b) => poseBike(m, b, false, 0.02), activities, flying: () => flying, water: swimHoles, sky: skyThings, light: activities.smoke.mesh.material.uniforms.light, air: activities.smoke, day: () => daylight(), storm: () => !!second && !!window.day?.sky, showers: () => year.showers ?? 1, snowing: () => !!year.snowing, snowLies: () => year.snow ?? 0,
  windFrom: () => state.wind?.from ?? Math.PI / 2, pad: () => padSeen, touch: () => touch.active, rumble: k => rumble(padNow, k, k * 0.6, 160), fed: () => activities.fed?.(), save: () => save(), done: () => { endRace(); photo.cut(); firstFrame = true; },
  get(o, how, tag) { take(o.slot, o.id, o.c, true, how); carryHome(state, o.slot, o.id); found(W_named(o), `${tag} · ${SLOTS[o.slot]} · press I to fit it`); sound.pickup(); save(); } });
window.cozy = cozy; if (cozy) dispatchEvent(new Event('extras'));   // the second story shuts and opens them (src/second/outdoors.js)
const machineThings = createMachineMesh({ scene, world });   // what stands at Wrenchberg's machines, moving while they run
window.machineThings = machineThings;
const railCue = document.createElement('div');
railCue.className = 'lowcue'; railCue.style.cssText = 'position:fixed;left:50%;bottom:64px;transform:translateX(-50%);color:#fff;font:600 14px system-ui;text-shadow:0 1px 3px #000;width:max-content;max-width:94vw;text-align:center;display:none;pointer-events:none;white-space:pre-line;z-index:5';
document.body.appendChild(railCue);
window.trains = trains;
// Riding with friends (party.js, net.js): up to four, from a link.
const party = createParty({ scene, bike, state, world, take, save, toast: (...a) => toast(...a), found: (...a) => found(...a), menu: (...a) => activities.menu(...a), standing: () => activities.shownAt(), activities, sound, ridden: () => ridden && !crash && !skiing.on(), mount: () => horseback.sent(), steed: (...a) => livestock.friend(...a), mesh: () => bikeMesh,
  // Free to be brought to a game together: riding or walking about, not on the way somewhere or in the middle of something.
  free: () => activities.ready() && !activities.racing() && !sprint && !alleycat && !meetups.racing() && !crash && !photo.busy() && !skiing.on() && !skating.on() && !horseback.on() && !liftRide.on() && !trains.on() && !metro.on() && !flying.on() && !boating.on() && !motoring.on() && !cozy?.on() && !homeDays?.on() });
const ghost = createGhost(scene, world, state);
const watch = createWatch({ mark: (run, b, dt) => recordRun(run, b, dt, world) });   // times the sprints and the trails as you ride by (runs.js)
const critters = createCritters({ scene, world, bike, state, earn: (...a) => earn(...a), sound });
const chickens = createChickens({ scene, world, bike });   // hens by the houses that keep them (a building's `hens`)
const livestock = createLivestock({ scene, world, bike, herds: HERDS, bye: c => toast(`${c.name} has wandered off to graze. Another sugar cube and you are friends again.`, 4) });
state.sugar ??= SUGAR.first;
window.livestock = livestock;   // horses and cows out on the open grass (herds.js)
// Riding one of the horses (horseback.js): got on from the bike or on foot, with a frame of its own (horseFrame); the bike lies where you left it.
const horseback = createHorseback({ stomp, scene, world, camera, bike, state, sound, livestock, activities, who: () => who(), able: () => holding() === true ? null : holding() && horseCan ? { ...horseCan, water: false } : horseCan, rumble: (...a) => rumble(padNow, ...a), toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(),
  setFov: (to, k = 1) => { if (Math.abs(camera.fov - to) > 0.02) { camera.fov += (to - camera.fov) * Math.min(1, k); camera.updateProjectionMatrix(); } } });
window.horseback = horseback;
// Shooting from whatever carries you (mounted.js): what that is just now, or null. Not in the second story, nor with a menu, a scene or a race of its own going on.
const bikeEye = at => { const u = bikeMesh.userData; return firstPerson() ? u.eye.getWorldPosition(at) : u.body.localToWorld(at.copy(u.mouth)).setY(at.y + 0.09); };
const mountNow = () => {
  if (SECOND && (!BARE || window.day?.holds || window.day?.apart) || crash || photo.busy() || cutscene.on() || learning(state) || liftRide.on() || trains.on() || metro.on() || cozy?.on() || homeDays?.on() || moments?.on()) return null;
  if (activities.busy()) { const m = activities.paraMount(); return m?.bike ? Object.assign(m, { eye: bikeEye, hold: H => holdOnBike(bikeMesh, H) }) : m; }
  if (flying.on()) return flying.mount();
  if (boating.on()) return boating.mount();
  if (motoring.on()) return motoring.mount();
  const v = Math.hypot(bike.vx, bike.vz), on = (kind, M, more) => ({ kind, facing: bike.heading, speed: v, look: to => { riding.yaw = to; }, eye: at => M.eyes.userData.eye.getWorldPosition(at), hold: H => M.hold(H), ...more });
  if (skiing.on()) return skiing.skier()?.down > 0 ? null : on('ski', skiing);
  if (skating.on()) return on('board', skating);
  if (horseback.on()) return horseback.ready() ? on('horse', horseback, { facing: horseback.horse().heading, look: horseback.look, sliding: horseback.horse().drift }) : null;
  if (bike.walking || bike.carry || railbiking?.on() || !bikeMesh.userData.eye) return null;
  return { kind: 'bike', facing: bike.heading, speed: v, look: to => { riding.yaw = to; }, eye: bikeEye, hold: H => holdOnBike(bikeMesh, H) };
};
const mounted = window.mounted = createMounted({ scene, camera, world, state, activities, sound, toast: (...a) => toast(...a), rumble: (...a) => rumble(...a), firstPerson: () => firstPerson(), touching: () => touch.active, mount: mountNow,
  busy: () => bag?.isOpen() || workshop.isOpen() || bigmap.isOpen() || settings.isOpen() || jobs.isOpen() || !!shopGuide?.isOpen() || dayPage.isOpen() || !!treeView?.isOpen() || !!boardBench?.isOpen(), save: () => save() });
// What Story mode has beside its plot (docs/story-islands.md): not while a scene is on or you are in another year, and no course where the story stands somebody.
const besideStory = () => !!window.day && !window.day.holds && !window.day.apart, besides = c => !yearKeep.some(([x, z, r]) => Math.hypot(c.x - x, c.z - z) < r + 12);
// Target runs and paintball from a mount (mountgames.js), and getting you to the next leg of the big one: there, onto what it is ridden on.
const mountGames = SECOND && !IN_STORY ? null : window.mountGames = createMountGames({ scene, world, state, mounted, mount: mountNow, sound, toast: (...a) => toast(...a), earn: (...a) => earn(...a), save: () => save(), padded: () => padSeen, touching: () => touch.active,
  list: () => courses(HERDS, pistes(world)).filter(besides), snow: c => skiing.season(c.x, c.z), here: () => activities.walker()?.position ?? bike, clear: () => !learning(state) && !cutscene.on() && !photo.busy() && !moments?.on() && (!BARE || besideStory()), day: () => !state.settings.daynight || daylight().day > 0.35, speak: (...a) => speak(...a), hush: who => { if (speech?.line.who === who) { hush(); nextLine(); } }, hoof: (on, k) => horseback.sound.hoof(on, k), horse: () => horseback.horse(), rumble: (...a) => rumble(padNow, ...a),
  // One of the island's horses, from the nearest field, stood there for you to get on without a sugar cube (horsering.js); or let go again.
  spare(x, z, yaw, there, who = 'ring') { const had = livestock.herds.flatMap(h => h.beasts ?? []).find(b => b.spare === who); if (!there) { if (had) had.spare = false; return null; } const h = had ?? livestock.catcher(x, z, false, false, c => !c.spare && !horseJobs?.wants(c)); if (!h || h.ridden) return null; h.spare = who; livestock.put(h, x, z, yaw); return h; }, waits: (c, who) => livestock.waits(c, who), ride: c => rideHorse(c),
  bots: n => { const some = ROSTER.map((q, i) => i).filter(i => !BARE || !['June', 'Nell', 'Bo'].includes(ROSTER[i].name)), first = Math.floor(Math.random() * some.length); return Array.from({ length: n }, (_, i) => { const at = some[(first + i * 5) % some.length], who = someone(at + 1); return { name: ROSTER[at].name, who, colours: personLook(who) }; }); },
  place(c, go) {
    if (!go.put) { go.put = true; if (mounted.up()) mounted.lower(); if (activities.standing()) activities.rideAgain(); putBike(...(c.kind === 'boat' ? [c.launch.x, c.launch.z, c.launch.yaw] : [c.x, c.z, c.heading])); bike.auto = true; return false; }
    if (go.t < 1.2 || go.up) return !!go.up;
    if (c.kind === 'horse') { const h = livestock.herds.filter(h => h.kind === 'horse' && h.beasts).flatMap(h => h.beasts).filter(b => !b.small && !b.ridden).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; if (!h || !horseback.start(h)) return false; horseback.put(c.x, c.z, c.heading); }
    if (c.kind === 'boat') { boating.takeCanoe(c.launch); if (!boating.on()) return false; }
    if (c.kind === 'ski') { skiing.start(c.x, c.z, c.heading); firstFrame = true; }
    if (c.kind === 'air') { const o = flying.here(); if (!o) return false; o.go(); }
    return go.up = true;
  } });
// The horse missions and the horse finder (horsejobs.js): not before the lessons are over, nor in the told stories.
const horseJobs = SECOND && !IN_STORY ? null : createHorseJobs({ world, herds: HERDS, courses: HORSE_PLACES, state, stock: livestock,
  tell: (kind, n) => { missionsAt = -1; sound.coin(); toast(kind === 'post' ? `Letter ${n} in the box, ${3 - n} to go.` : `Showing off: ${n} of 3.`, 3); save(); },
  done(job, n, finder) {
    missionsAt = -1; state.caps += HORSE_PAY; sound.caps(); save();
    if (finder) return speak('Horses', 'You have the horse finder', `That's ${n} horse missions done. From now on every horse shows on your map and minimap, on every island. +${HORSE_PAY} caps`, 11);
    speak('Horses', `Done: ${job.name}`, `+${HORSE_PAY} caps.${n < FINDER ? ` ${FINDER - n} more horse mission${FINDER - n > 1 ? 's' : ''} and you get the horse finder.` : ''}`, 8);
  } }), letterbox = horseJobs && createLetterbox(scene, world);
window.horseJobs = horseJobs;
// The horse's tree (horsetree.js): each new thing a horse can do is said once, as it lights, with the button for it. Then the flaming steed, once its small tree is lit: that very moment it comes, burning, and from then on when you whistle, out of the bag (myGear). Explore, and Story mode once it opens the horse's tree.
let horseCan = null;                 // what a horse under you can do more
function steedWork() {
  if (!treeOpen(state, 'horse') || learning(state) || cutscene.on() || liftRide.on() || !state.horse?.rides && !state.things?.given?.some(k => k.startsWith('horse.'))) return;
  state.horse ??= { rides: 0, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} };
  horseCan = Object.assign(ableOf(state, horseback.on() && livestock.steed()?.ridden), { run: fallCan().run }); const jump = touch.active ? 'Jump' : padSeen ? '✕' : 'Space', told = state.horse.can ??= {};
  for (const [id, how] of [['cloud', `${jump} once more in the air, after a flip, and it flips again, higher still.`], ['float', `Hold ${jump} after the last flip and it floats down.`], ['trick', `On foot, at a run or in the air, ${padSeen ? '△' : touch.active ? 'Act' : 'E'} whistles, and the nearest horse gallops up under you. No sugar cube needed.`], ['water', 'At a canter or faster it goes right over water. Slow down and you are swimming.']]) if (!told[id] && steedLit(state, id)) {
    told[id] = 1; save(); horseback.sound.neigh(); return speak('Horses', HORSE_TREE.skills.find(k => k.id === id).name, `New for every horse you ride. ${steedOn(state, id) ? how : `Switch it on: ${whereTrees()}`}`, 10);
  }
  if (state.horse.steed && !steedOn(state)) { const c = livestock.steed(); if (c && !c.ridden && livestock.isPal(c)) livestock.away(c); }   // switched off on its page: it goes home, and stays there
  if (state.horse.steed || !steedLit(state)) return;
  state.horse.steed = 1; save(); if (!steedOn(state)) return speak('Horses', `${STEED.name}, the flaming steed`, `Every horse skill lit, and ${STEED.name} is yours. Switch on Flaming steed: ${whereTrees()}`, 12);
  callSteed();
  speak('Horses', `${STEED.name}, the flaming steed`, `${state.things?.bought?.includes('horse.flame') ? 'Look what came' : 'Every horse skill lit, and look what came'}. ${STEED.name} is faster than any other horse, and it is yours on every island: whistle, from your bag.`, 12);
}
function callSteed() { const me = activities.standing(); horseback.sound.whistle(); livestock.whistle({ x: me?.x ?? bike.x, z: me?.z ?? bike.z, heading: horseback.on() ? horseback.yaw() : bike.heading }); horseback.sound.neigh(); horseback.sound.flare(); }
function steedRow(busy) {
  if (!state.horse?.steed || !steedOn(state)) return [];
  const c = livestock.steed(), on = !!c && !c.ridden && livestock.isPal(c), riding = !!c?.ridden;
  return [{ id: 'steed', icon: '🔥', name: `${STEED.name}, the flaming steed`, on, can: !busy && !riding, note: riding ? 'Under you' : busy ? 'Finish what you are doing first' : on ? 'With you. Send it home, till you whistle again' : 'Whistle, and it comes. No sugar cube needed', go: !busy && !riding && (() => { if (on) { livestock.flare(c, 20, 4); livestock.away(c); toast(`${STEED.name} goes home in a flash. Whistle and it is back.`, 3); } else callSteed(); }) }];
}
function horseWork(H, now) { steedWork(); if (!horseJobs || learning(state) || cutscene.on()) return; horseJobs.tick(H, horseback.on() ? horseback.horse() : null, now); letterbox.show(horseJobs.box()); }
const legends = createLegends({ scene, world, bike, places: LAIRS, light: () => daylight().day }), legendPics = legendWall(scene, world, state);   // the legendary animals, and their pictures up on the garage
window.legends = legends;
// Songbirds round the eye (birds.js, songbirds.js): they sing, flush from the bike, and go on the life list seen or heard.
const songbirds = createSongbirds({ scene, world, state, sound, camera, bike, earn: (...a) => earn(...a), mapId: MAP_ID, ripple: (...a) => swimHoles.ripple(...a),
  still: () => !SECOND && !learning(state) && !cutscene.on() && !moments?.on() && !speech && !speaking && !lines.length && (!!activities.walker() || photo.busy() || Math.hypot(bike.vx, bike.vz) < 0.8) });   // no bird names over the first lessons, a scene, or somebody talking
const birdFrame = (dt, walker) => songbirds.frame(dt, { dark: 1 - daylight().day, walker });
// The basket's seat on the bike as drawn now (for a cat to ride in), or null with no basket.
let seatOf = null, seatObj = null;
const basketSeat = () => {
  if (seatOf !== bikeMesh) { seatOf = bikeMesh; seatObj = null; bikeMesh.traverse(o => { if (o.userData.basket) seatObj = o; }); }
  return seatObj;
};
// Your shoulders, for a cat with no basket to ride in: the rider's on the bike, or yours on foot; none in a game off the bike.
const shoulders = () => activities.busy() ? activities.perch() : bikeMesh.userData.perch ?? null;
const animals = createAnimals({ scene, world, bike, state, earn: (...a) => earn(...a), sound, seat: basketSeat, shoulder: shoulders,
  unseen: () => firstPerson() && !activities.busy(), toast: (...a) => toast(...a), walker: () => activities.walker() });   // in first person on the bike it sits behind the eye: not drawn
// Frogs, turtles and fireflies (pondlife.js), and the bike shop's dog (dog.js).
const pondlife = createPondlife({ scene, bike, state, sound, camera, earn: (...a) => earn(...a), ripple: swimHoles.ripple, walker: () => activities.walker() });
const shopDog = createDog({ scene, world, bike, state, sound, camera, earn: (...a) => earn(...a), toast: (...a) => toast(...a), walker: () => activities.walker() });
window.pondlife = pondlife; window.shopDog = shopDog;
// Boats with engines (motoring.js): their docks are laid here, after everything that looks for a place by the water has found its own. Driving one has a frame of its own (motorFrame).
if (!SECOND || BARE) layMarinas();      // not in the told stories, written without them
// And there it is a dry July: the lake it stands in goes down as the story says (host.lake: metres).
const parched = PARCHED ? world.dryLake('Big Lake') : -1;
function lakeTo(drop) { if (parched < 0) return; world.setLake(drop); waterSheets[parched].position.y = world.WATERS[parched].y - SURFACE; movingWater.sink(parched, drop); boating.settle(); }
if (parched >= 0) { retile(517, -725, 260); lakeTo(0); }
// Last Chair, the ski town on Wrenchberg (lastchair.js): laid here too, with nothing after it that looks for open ground. In Explore and in Story mode.
const lastChair = (!SECOND || BARE) && layLastChair() ? (await import('./lastchairTown.js')).createLastChair({ scene, state, bike, sound, mirror: MIRROR, toast: (...a) => toast(...a), activities: () => activities, talkCard: (...a) => talkCard(...a), save: () => save(), story: SECOND,
  answer: (name, words, at) => answer(name, name, `“${words}”`, 11, at, false, { spoken: true }), skis: () => !SECOND && skiing.season(bike.x, bike.z) ? () => { if (!activities.standing() || activities.bring()) skisOn(); } : null, shop: () => SECOND ? null : { first: !hasSkis(state), go: () => skiCounter() },
  busy: () => activities.busy() || skiing.on() || horseback.on() || liftRide.on() || skating.on() || !!crash }) : null;
if (lastChair) window.lastChair = lastChair;
const trading = TRADE.length ? (await import('./trading.js')).createTrading({ scene, state, sound, mirror: MIRROR, toast: (...a) => toast(...a), card: (...a) => found(...a) }) : null;     // (trade.js)
if (trading) window.trading = trading;
const motoring = createMotoring({ scene, camera, bike, state, sound, activities, water: swimHoles, who: () => who(), rumble: (...a) => rumble(padNow, ...a), toast: (...a) => toast(...a), speak: (...a) => speak(...a), earn: (...a) => earn(...a), save: () => save(),
  setFov: (to, k = 1) => { if (Math.abs(camera.fov - to) > 0.02) { camera.fov += (to - camera.fov) * Math.min(1, k); camera.updateProjectionMatrix(); } }, bikeMesh: () => bikeMesh, poseBike: (m, b) => poseBike(m, b, false, 0.02), sails: () => boating.fleet().filter(n => !n.up), air: activities.smoke, land: () => { firstFrame = true; } });
motoring.begins(takeMotor);
window.motoring = motoring;
if (BARE) motoring.keep(() => !!window.day?.apart || !fleetRules.opened(storyAt()));
if (parched >= 0) motoring.strand(q => dried(q.x, q.z), world.bedAt);
// Old Chainstay's fishing town (slackline.js), laid with the marinas: run through the same hooks as Homespoke's cozy places.
if (SLACK.on) cozy = window.slack = (await import('./slackfolk.js')).createSlack({ scene, camera, bike, state, sound, activities, water: swimHoles, day: () => daylight(), snowLies: () => year.snow ?? 0, toast: (...a) => toast(...a), speak: (n, words) => talkCard(n, words), earn: (...a) => earn(...a), save: () => save(),
  pad: () => padSeen, touch: () => touch.active, rumble: k => rumble(padNow, k, k * 0.6, 160), done: () => { photo.cut(); firstFrame = true; } });
// Half Step Square on the same island (halfstepfolk.js): the same hooks again, asked first; it has nothing that takes the frame, so on(), frame() and the rest stay the fishing town's.
if (HALF.on) { const slack = cozy, sq = window.halfstep = (await import('./halfstepfolk.js')).createHalfStep({ scene, camera, bike, state, sound, activities, mirror: MIRROR, day: () => daylight(), snowLies: () => year.snow ?? 0, toast: (...a) => toast(...a), speak: (n, words) => talkCard(n, words), earn: (...a) => earn(...a), save: () => save() });
  cozy = Object.assign(Object.create(slack), { here: (x, z) => [...sq.here(x, z), ...slack.here(x, z)], marks: () => [...slack.marks(), ...sq.marks()], near() { slack.near(); sq.near(); }, world(dt, now) { slack.world(dt, now); sq.world(dt); } }); }
// The new town centers (centersfolk.js): the same hooks once more, over whatever is there already.
if (CENTERS.length) { cozy = (await import('./centersfolk.js')).createCenters({ scene, camera, bike, state, activities, mirror: MIRROR, day: () => daylight(), snowLies: () => year.snow ?? 0, look: (x, z) => look.at(x, z), speak: (n, words) => talkCard(n, words) }, cozy); window.centers = cozy.centers; }
// The gardens (gardensMesh.js), in Explore and in Story mode.
const gardens = Object.values(GARDENS).some(Boolean) ? (await import('./gardensMesh.js')).createGardens({ scene, camera, bike, state, sound, activities, story: SECOND, mirror: MIRROR, day: () => daylight(), look: (x, z) => look.at(x, z), speak: (n, words) => talkCard(n, words), earn: (...a) => earn(...a), save: () => save() }) : null;
if (gardens) { window.gardens = gardens; ROOFS.push(...gardens.roofs()); }
function smallLife(dt, now) {
  const { h, day } = daylight();
  pondlife.frame(dt, { t: year.life, h, dark: 1 - day, rain: falling, frozen: lookHere.frozen, lamp: headlamp.visible || wornLamp.visible });
  shopDog.frame(dt, now);
  seasonPools?.frame(dt, activities.standing() ?? bike);
}
const OTHER_SIDE = [null, { fall: 1, turn: 1, leaves: 1, fresh: 0, snow: 0 }, { fall: 0, turn: 1, leaves: 0, fresh: 0, snow: 1 }, { fall: 0.25, turn: 1, leaves: 0.2, fresh: 0, snow: 0 }, { fall: 0, turn: 0, leaves: 1, fresh: 0, snow: 0 }, { fall: 0, turn: 0, leaves: 1, fresh: 1, snow: 0 }];   // what comes down on the far side of a puddle, by how it looks there (Standing Water, sky.js wlOther)
const trailFx = createTrailFx({ scene, world, bike, season: () => OTHER_SIDE[Math.round(LIGHT.wlOther.value)] ?? lookHere, cherries: world.TREES.filter(isCherry), water: skyThings.puddle });
const poolList = [
  ...world.PUDDLES.map(p => ({ ...p, y: world.height(p.x, p.z) + 0.02 })), ...(homeDays?.parts.pools.list ?? [])];
mirrors.puddles({ material: skyThings.puddle, uniforms: skyThings.puddle.uniforms, list: poolList, bodies: () => [bikeMesh],
  on: () => (bike.puddles > 0.02 || homeDays?.parts.pools.wet()) && !bike.puddleIce && state.settings.reflections !== false, always: () => state.settings.reflections !== false });   // the nearest puddle mirrors what stands round it; the season puddles in any weather
// Puddles with the other half of the year in them, here and there: through one, and it is (seasonPuddles.js). Explore's only.
const seasonPools = SECOND ? null : window.seasonPools = createSeasonPools({ scene, world, id: MAP_ID, state, water: skyThings.puddle, list: poolList, sound, rumble: (...a) => rumble(padNow, ...a), may: () => !party.riding(),
  cross: to => { crossed = true; state.year = to.year; state.settings.seasons = to.held; state.yearTo = monthFrom = monthNews = null; toast(dateName(to.year), 4); save(); } });

// Other riders on the trails (riders.js), drawn within 200 m: riding, a whole bike with its rider in their colours; broken
// down, the bike laid on its side by the trail and the rider standing over it.
const riders = createRiders();
if (SECOND) riders.riders.length = 0;              // nobody of Explore's is in the story Second Best Day Ever: who is there, its chapters put there
const riderMeshes = riders.riders.map(() => null);
// What stands about that they keep clear of (elbows.js): your bike left standing, the bikes outside the workshops and in your row at home, the
// people by the trails and theirs. The list is made again every few seconds, as people move about and bikes are sold.
let stoodAbout = null;
riders.about(() => {
  const now = performance.now();
  if (!stoodAbout || now - stoodAbout.at > 4000) {
    const S = world.GARAGE.shed, out = Math.atan2(...world.GARAGE.face), kept = Math.max(0, Math.min(SHOWN, state.garage?.length ?? 0) - 1);
    stoodAbout = { at: now, people: [...PEOPLE.map(p => [p.x, p.z]), ...world.WORKSHOPS.map(w => w.keeper)],
      bikes: [...world.WORKSHOPS.flatMap(w => [w.stand, w.parked].map(p => bikeBox(p[0], p[1], Math.atan2(w.face[1], -w.face[0])))), ...PEOPLE.filter(p => p.bikeAt).map(p => bikeBox(...p.bikeAt, p.along)),
        ...(S ? Array.from({ length: houseRow(kept) }, (_, k) => bikeBox(...S.park(k), out)) : [])] };
  }
  const people = [...stoodAbout.people, ...goingAbout.people()];                     // and whoever is walking about, where they are now
  return Math.hypot(bike.vx, bike.vz) < 0.5 ? { people, bikes: [...stoodAbout.bikes, bikeBox(bike.x, bike.z, bike.heading)] } : { ...stoodAbout, people };
});
// Hangouts (hangouts.js): the crowd go hub to hub, the bar's yard, fires, campsites and porches; some nights a party at the bar.
const stationLife = window.stationLife = !SECOND && railStation ? (await import('./stationLife.js')).createStationLife({ scene, coach, state, you: () => { const p = activities.standing(); return p ? { x: p.x, z: p.z, y: world.height(p.x, p.z) } : bike; }, speak: (n, words) => talkCard(n, words) }) : null;
const hangouts = createHangouts(riders), hubLooks = createHubLooks({ scene, world, HUBS, WOODS, ground: bareAt, more: [...ourTown?.fires ?? [], ...lastChair?.fires ?? []] });
const motelLooks = createMotelLooks({ scene, MOTELS, ground: bareAt });
// The light every lit window lays on the street, but Homespoke's own houses', which lay theirs themselves (windowlight.js).
windowLight = createWindowLight([...townLights.flatMap(t => t.spills ?? []), ...(houses?.all ?? []).map(a => Object.assign(a.g, { userData: Object.assign(a.g.userData, { b: a.b }) })), ...motelLooks.spills, ...lastChair?.groups ?? [], ...hobbyTowns?.spills() ?? [], ...modern?.spills() ?? [], ...gapLine?.spills() ?? [], ...railStation ? [railStation.parts[0]] : []], [...townLights, ...harbour, motelLooks].flatMap(t => t.glints ?? []));
scene.add(windowLight.group, windowLight.small.group); window.windowLight = windowLight;
const couriers = window.couriers = createCouriers({ riders, state, on: () => !SECOND && (HURRY || !learning(state)) && repairs.fixed(state, 'phone') });      // riders who run parcels from shop to shop
const rounds = window.riderRounds = createRounds(riders, { poses, hour: () => goingHour(), on: () => !SECOND && !learning(state) });      // Kai at dawn on a hill, June at the café by seven (rounds.js)
// Somebody who is off to something and would like you to come (Finn, 2026-12-29; comealong.js): said when you talk to them, now and then, and one plain mark on the map if you say yes.
// In Story mode never on the first evening, and only what is there from the start (`story` in KINDS).
const yearPart = BARE ? (await import('./second/save.js')).load : null;
const along = window.comeAlong = createComeAlong({ state, rounds, routines: goingAbout.routines, keep: yearKeep, toast: (...a) => toast(...a),
  runs: () => mountGames ? ringed(mountGames.courses(), mountGames.ring) : [], play: p => mountGames.ring.expect([{ name: p.name, ...(who => ({ who, colours: personLook(who) }))(p.does && p.rig ? someone(ROSTER.findIndex(r => r.id === p.id) + 1) : { look: p.look, kit: p.kit }) }], here()), now: () => ({ hour: goingHour(), dark: state.settings.daynight && daylight().day <= 0.35, warm: state.year >= 2.5 && state.year < 6.5, frozen: !!world.isFrozen?.() }),
  open: () => !learning(state) && !sprint && !alleycat && !crash && !state.groupRiding && !meetups.racing() && !dares.run() && !activities.racing() && !cutscene.on() && (!BARE || goingAbout.on && yearPart().part !== 'dusk'),
  extra: () => { const Y = world.BAR?.yard, on = !BARE && MEET.on && HUBS.find(h => h.id === MEET.on); return !Y || BARE ? [] : partyNow ? [{ kind: 'party', key: 'bar', x: Y[0], z: Y[1], name: world.BAR.name }] : on ? [{ kind: 'meet', key: 'bar', x: Y[0], z: Y[1], name: `the ${meetups.name?.() ?? 'meet'} at ${world.BAR.name}` }] : []; } });
const askers = you => [...riders.riders.filter(r => r.at && !['party', 'meet'].includes(HUBS.find(h => h.id === r.at.hub)?.kind)).map(r => [Math.hypot(r.at.walk[0] - you.x, r.at.walk[1] - you.z), r]), ...(goingAbout.on ? goingAbout.all : []).map(p => [Math.hypot(p.x - you.x, p.z - you.z), p])].filter(q => q[0] < 60).sort((a, b) => a[0] - b[0]).map(q => q[1]);
const alongNote = q => { const w = q.kind === 'meet' ? q.name : `${along.what(q)} at ${q.name}`; return `${w[0].toUpperCase()}${w.slice(1)}, ${US.far(Math.hypot(q.x - here().x, q.z - here().z))}. It goes on your map`; };
function goAlong(p) {
  if (!along.asking(p)) return;
  if (p.at) { outing = null; if (state.tracked === 'outing') pickMission({ id: 'outing', at: null }); activities.endHang(p); if (activities.onFoot()) activities.bring(); }
  const say = along.yes(); missionsAt = -1;
  answer(p.name, p.name, `“${say}”`, 5, null, false, { spoken: true });
}
activities.setAlong(r => { along.ask(r); const o = along.asking(r); return o && { say: o.say, note: alongNote(o.q), go: () => { alongWith = r; } }; }, () => along.out?.rider ? along.out.p : null);
let alongWith = null;                           // said yes to on the card, set off once you're off it
let hourWas = null;
function hubFrame(dt, now) {
  rounds.step(dt, activities.standing() ?? bike);
  freightFrame(dt);
  if (alongWith && (activities.onFoot() || !activities.busy())) { const r = alongWith; alongWith = null; goAlong(r); }
  { const you = activities.standing() ?? bike, met = along.frame(dt, you, () => askers(you)); if (met) { missionsAt = -1; if (state.tracked === 'along') pickMission({ id: 'along', at: null }); if (met.say) speak(met.p.name, met.p.name, `“${met.say}”`, 7, met.at); save(); } }
  if (rideWith && (activities.onFoot() || !activities.busy())) { const w = rideWith; rideWith = null; rideOut(w); }
  const { h, day } = daylight();
  if (hourWas != null && hourWas < PARTY.roll && h >= PARTY.roll) {   // tonight's roll, said in the afternoon: the evening goes by quickly
    state.partyTonight = Math.random() < PARTY.odds;
    if (state.partyTonight && world.BAR && state.settings.daynight) toast(`There's a party at ${world.BAR.name} tonight, from ${PARTY.from}:00.`, 6);
  }
  hourWas = h;
  const was = partyNow;
  partyNow = partyOn(h, state.partyTonight, state.settings.daynight);
  if (partyNow && !was && world.BAR) toast(`The party at ${world.BAR.name} has started.`, 6);
  hangouts.step(dt, h, partyNow, bike);
  motelLooks.frame(1 - day);
  // The music, heard from about 140 m.
  const d = world.BAR ? Math.hypot(world.BAR.yard[0] - bike.x, world.BAR.yard[1] - bike.z) : Infinity;
  sound.party?.(partyNow ? Math.max(0, 1 - d / 140) ** 1.6 : 0);
}
// The fires and their light, the party's bulbs and beams: in every mode, so a fire goes on burning while you talk or play by it.
let secondFire = null;   // a fire the story Second Best Day Ever has lit (second/day.js): [x, y, z, how high it burns]
function firesNow() {
  const t = performance.now() / 1000;
  hubLooks.frame(t, { dark: 1 - daylight().day, on: partyNow, beat: beat(t), from: camera.position, own: secondFire ?? activities.fireAt() ?? school?.fire(), lamps: activities.lamps(), lit: id => hangouts.burning(HUBS.find(o => o.id === id), partyNow) });
}
// Far off (past about 70 m) a rider riding is one simple mesh in one draw call: two wheels, a frame in its colour, legs,
// a body in their top's colour and a head, so 28 riders can be out at once. Close up they become a whole bike and rider.
const SIMPLE = new THREE.MeshLambertMaterial({ vertexColors: true }), simples = riders.riders.map(() => null);
function simpleRider(i, r) {
  const who = someone(i + 1), col = c => new THREE.Color(c ?? 0x555555);
  const top = col(CLOTH[who.kit.top]?.color), legs = col(CLOTH[who.kit.bottoms]?.color), skin = col(SKIN[who.look.skin] ?? SKIN[2]);
  const frame = col(resolve(PRESETS[r.rig]).frame.color), tyre = col(0x1c1c1e), pos = [], nor = [], cols = [];
  const add = (geo, c, x, y, z, rx = 0) => {
    geo.applyMatrix4(new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z));
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let k = 0; k < P.length; k += 3) { pos.push(P[k], P[k + 1], P[k + 2]); nor.push(N[k], N[k + 1], N[k + 2]); cols.push(c.r, c.g, c.b); }
  };
  for (const z of [-0.53, 0.53]) add(new THREE.TorusGeometry(0.33, 0.035, 4, 12).rotateY(Math.PI / 2), tyre, 0, 0.34, z);
  add(new THREE.BoxGeometry(0.05, 0.06, 0.62), frame, 0, 0.62, 0.05, -0.12);        // top tube
  add(new THREE.BoxGeometry(0.05, 0.42, 0.05), frame, 0, 0.5, -0.12, -0.3);         // seat tube
  add(new THREE.BoxGeometry(0.05, 0.05, 0.62), frame, 0, 0.42, 0.22, 0.6);          // down tube
  add(new THREE.BoxGeometry(0.16, 0.5, 0.13), legs, 0, 0.62, 0.0, 0.25);            // legs, to the cranks
  add(new THREE.BoxGeometry(0.3, 0.5, 0.2), top, 0, 1.12, 0.12, 0.75);              // body, leant over the bars
  add(new THREE.BoxGeometry(0.06, 0.06, 0.4), top, 0, 1.05, 0.42, 0.2);             // arms
  add(new THREE.SphereGeometry(0.11, 6, 4), skin, 0, 1.36, 0.42);                   // head
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.Mesh(g, SIMPLE);
  m.castShadow = false;
  m.rotation.order = 'YXZ';
  return m;
}
// At a hub, past 40 m, a rider is two simple meshes: the bike leant or lying, and them standing (or dancing) in their colours.
const hubSimples = riders.riders.map(() => null);
function simpleHub(i, r) {
  const who = someone(i + 1), col = c => new THREE.Color(c ?? 0x555555), mk = parts => {
    const pos = [], nor = [], cols = [];
    for (const [geo, c, x, y, z, rx = 0] of parts) {
      geo.applyMatrix4(new THREE.Matrix4().makeRotationX(rx).setPosition(x, y, z));
      const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, N = g.attributes.normal.array;
      for (let k = 0; k < P.length; k += 3) { pos.push(P[k], P[k + 1], P[k + 2]); nor.push(N[k], N[k + 1], N[k + 2]); cols.push(c.r, c.g, c.b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const m = new THREE.Mesh(g, SIMPLE); m.rotation.order = 'YXZ'; return m;
  };
  const top = col(CLOTH[who.kit.top]?.color), legs = col(CLOTH[who.kit.bottoms]?.color), skin = col(SKIN[who.look.skin] ?? SKIN[2]), frame = col(resolve(PRESETS[r.rig]).frame.color), tyre = col(0x1c1c1e);
  const ride = mk([[new THREE.TorusGeometry(0.33, 0.035, 4, 12).rotateY(Math.PI / 2), tyre, 0, 0.34, -0.53], [new THREE.TorusGeometry(0.33, 0.035, 4, 12).rotateY(Math.PI / 2), tyre, 0, 0.34, 0.53],
    [new THREE.BoxGeometry(0.05, 0.06, 0.62), frame, 0, 0.62, 0.05, -0.12], [new THREE.BoxGeometry(0.05, 0.42, 0.05), frame, 0, 0.5, -0.12, -0.3], [new THREE.BoxGeometry(0.05, 0.05, 0.62), frame, 0, 0.42, 0.22, 0.6]]);
  const me = mk([[new THREE.BoxGeometry(0.26, 0.82, 0.16), legs, 0, 0.41, 0], [new THREE.BoxGeometry(0.36, 0.58, 0.2), top, 0, 1.12, 0], [new THREE.BoxGeometry(0.08, 0.5, 0.08), top, -0.22, 1.12, 0],
    [new THREE.BoxGeometry(0.08, 0.5, 0.08), top, 0.22, 1.12, 0], [new THREE.SphereGeometry(0.11, 6, 4), skin, 0, 1.55, 0]]);
  scene.add(ride, me);
  return { ride, me };
}
// A rider's bike as they left it: leant (tipped a little) or laid down, going over as they step off it and coming up as they get on.
const offBike = a => a.mount ? 1 - Math.min(1, a.mount) : a.off ?? 1;       // 0 astride it, 1 off it (riders.js atVenue)
function leant(a, ride) {
  const t = offBike(a), u = t * t * (3 - 2 * t);
  ride.position.set(a.bike[0], world.height(...a.bike) + (a.lie ? 0.1 * u : 0), a.bike[1]);
  ride.rotation.set(0, a.heading, (a.lie ? -1.45 : -0.12) * u, 'YXZ');
}
// Past 40 m, where a hub rider's bike and body go: the bike leant (tipped a little) or laid down; them standing, bobbing to the beat if dancing.
function hubPose(r, i, ride, me, now, face) {
  const a = r.at;
  leant(a, ride);
  const dancing = a.dance && partyNow && Math.hypot(a.walk[0] - a.stand[0], a.walk[1] - a.stand[1]) < 0.2, b = beat(now / 1000 + i * 0.07);
  me.position.set(a.walk[0], world.height(...a.walk) + (dancing ? 0.07 * Math.abs(Math.sin(Math.PI * b)) - 0.04 : 0), a.walk[1]);
  me.rotation.y = face + (dancing ? 0.35 * Math.sin((now / 1000) * 116 / 120 * Math.PI + i) : 0);
  me.rotation.z = dancing ? 0.08 * Math.sin((now / 1000) * 116 / 60 * Math.PI + i * 2) : 0;
}
// Everyone's smoke (smoke.js): goes with the breeze where you are, as light as the sky and the sun make it.
const smokeLight = new THREE.Color(), smokeSun = { dir: new THREE.Vector3(), col: new THREE.Color(), map: null, mat: sun.shadow.matrix }, smokeLamp = { at: new THREE.Vector3(), dir: new THREE.Vector3(), col: new THREE.Color(), cos: 1 };
let airAt = [Infinity, 0], air = 1;
function smokeNow(dt) {
  smokeLight.copy(hemi.color).multiplyScalar(hemi.intensity * 0.26).add(tmpLight.copy(sun.color).multiplyScalar(sun.intensity * 0.12)).addScalar(0.035);
  smokeLight.lerp(tmpLight.setScalar((smokeLight.r + smokeLight.g + smokeLight.b) / 3), 0.6);   // mostly grey, a little of the sky
  if (metro.on()) smokeLight.setRGB(0.6, 0.57, 0.52);   // lit by the car's own lamps, and no wind in there
  // What it catches: the sun or the moon (its shadow map says where), fires, and a headlamp, your own first.
  const L = metro.on() ? null : wornLamp.visible ? wornLamp : headlamp.visible ? headlamp : null;
  if (L) { L.getWorldPosition(smokeLamp.at); L.target.getWorldPosition(smokeLamp.dir).sub(smokeLamp.at).normalize(); smokeLamp.col.copy(L.color).multiplyScalar(0.035 * L.intensity); smokeLamp.cos = Math.cos(L.angle); }
  smokeSun.map = metro.on() ? null : sun.shadow.map?.depthTexture ?? null;
  smokeSun.dir.copy(sun.position).sub(sun.target.position).normalize(); smokeSun.col.copy(sun.color).multiplyScalar(sun.intensity);
  activities.smoke.lit(smokeSun, LIGHT.wlFire.value, L && smokeLamp);
  if ((bike.hubHeat ?? 0) > 0.6 && !bike.walking) activities.smoke.steam('hub', tmpHub.set(bike.x - Math.sin(bike.heading) * 0.5, bike.y + 0.36, bike.z - Math.cos(bike.heading) * 0.5), dt, (bike.hubHeat - 0.5) * 1.6);   // a coaster brake held down a long hill
  activities.smoke.frame(dt, (x, z) => {
    if (metro.on()) return [0, 0];
    if (Math.hypot(x - airAt[0], z - airAt[1]) > 4) { airAt = [x, z]; air = exposure(world, x, z); }
    return windAt(state.wind ?? freshWind(), x, z, air);
  }, smokeLight);
}
const tmpLight = new THREE.Color(), tmpHub = new THREE.Vector3();
// The riders go on (riders.js), riding or off the bike: the ones by you keep having theirs and the rest ride on.
function stepRiders(dt) {
  const was = world.VIADUCT || OLD.on ? world.feetAt(null) : null;   // with you up on the railway, the riders on the lanes under it stay on them; and with you on the river, the ones on the viaduct over it
  riderEvents(riders.step(dt, { x: bike.x, z: bike.z, v: Math.hypot(bike.vx, bike.vz), heading: bike.heading }));
  drawRiders(dt);
  if (world.VIADUCT || OLD.on) world.feetAt(was);
}
// Another rider's whole bike and body, drawn while you ride. In one go it held a frame up by 60 to 70 ms on an M3 (2026-12-26), so it is made
// one at a time, for a few ms a frame (bits.js), and what stood for them till then stays up meanwhile. Within 50 ft of you it is made at once.
let underway = null;                                      // { i, down, asked, steps }
function* riderSteps(i, down) {
  const r = riders.riders[i], g = new THREE.Group(), bike = yield* bikeInSteps(PRESETS[r.rig], { rider: !down, who: someone(i + 1), lite: true });   // dressed from the same racks as you (apparel.js)
  yield;
  const ride = down ? yield* stillSteps(bike, true) : yield* fuseInSteps(bike, true);   // left standing, nothing on it moves
  ride.matrixAutoUpdate = true;
  g.add(ride);
  let me = null;
  if (down) {
    yield;
    me = person(someone(i + 1));       // standing by it in the same clothes (peopleMesh.js)
    g.add(me);
    ride.rotation.order = 'YXZ';
  }
  return { g, ride, me, down, pose: { wheelie: 0, nose: 0, stand: 0, grounded: true, walking: false, skid: false, backing: false, drift: 0, table: 0 } };
}
function makeRider(i, down, now, atOnce) {              // null until it is ready, undefined when it is somebody else's turn
  if (underway && (underway.i !== i || underway.down !== down)) { if (!atOnce && now - underway.asked < 200) return; underway = null; }   // somebody else's, unless they have gone
  underway ??= { i, down, steps: riderSteps(i, down) };
  underway.asked = now;
  const s = atOnce ? { value: wholly(underway.steps) } : some(underway.steps);
  if (!s) return null;
  underway = null;
  return s.value;
}
// The parcel somebody is running for a shop (couriers.js), on their rack or basket, else in a pack on their back.
function boxOn(r, d) {
  const q = r.run?.boxed ? r.run.q : null; if ((d.boxed ?? null) === q) return;
  d.boxed = q; packLoad(d.ride, q ? [{ key: q.key, kind: 'parcel', at: ['rack', 'cargo'].find(s => d.ride.userData.decks?.[s]) ?? 'back', size: q.size, kg: 1 }] : []);
}
function drawRiders(dt) {
  const now = performance.now(), you = activities.standing() ?? bike;
  activities.circle.fresh(dt);
  activities.film.world(dt, riders.riders, you, r => activities.talking(r) || !!activities.holding(r) || activities.circle.has(r));   // two of them filming each other on the kendama
  // Someone at a hangout saying something: the ones round them look at them, and some nod or laugh once it's said.
  const speaker = riders.riders.find(r => r.at?.hub && talks(r.name)) ?? null;
  let built = false;                                    // one whole bike and rider is worked on a frame: the rest keep their simple shape a little longer
  riders.riders.forEach((r, i) => {
    // What they have going (sesh.js): at a hangout, often a beer or a smoke of their own; hanging out with you, activities.js says.
    if (!r.at && r.sesh) r.sesh = null;
    else if (r.at?.hub && !r.sesh && !r.at.leaving && now > (r.seshNext ?? 0)) { r.seshNext = now + 60e3 + Math.random() * 120e3; r.sesh = Math.random() < 0.75 ? having(profile(r, r.i)) : null; }
    if (r.sesh) { r.sesh.clock = now / 1000; r.sesh.lift = sip(r.sesh, dt); if (r.sesh.left <= 0) r.sesh = null; }
    if (r.school) {                                       // teaching you something: school.js draws them
      for (const m of [simples[i], hubSimples[i]?.ride, hubSimples[i]?.me]) if (m) m.visible = false;
      if (riderMeshes[i]) { scene.remove(riderMeshes[i].g); riderMeshes[i].g.traverse(o => o.geometry?.dispose()); riderMeshes[i] = null; }
      return;
    }
    const far = Math.hypot(r.x - you.x, r.z - you.z), down = r.broken ? 'down' : r.at && !r.at.roll ? 'at' : '';
    // At a hub and over 40 m off: the two simple meshes, and the whole bike and body let go.
    // (A plain true or false: three draws a thing whose `visible` is undefined, and theirs stayed at the hub when they rode off.)
    const had = riderMeshes[i], hub = !!r.at?.hub && !r.at.roll;
    const near = hub ? Math.hypot(r.at.walk[0] - you.x, r.at.walk[1] - you.z) <= (had ? 45 : 40) : far <= (down ? 200 : had ? 75 : 60);
    let made = null;
    if (near && had?.down !== down && !built) { made = makeRider(i, down, now, far < 15); built = made !== undefined; }
    const hubFar = hub && (!near || (!had && !made)) && far < 260;
    if (hubSimples[i]) hubSimples[i].ride.visible = hubSimples[i].me.visible = hubFar;
    if (hubFar) {
      const h = hubSimples[i] ?? (hubSimples[i] = simpleHub(i, r));
      hubPose(r, i, h.ride, h.me, now, r.at.facing);
      if (simples[i]) simples[i].visible = false;
      const m = riderMeshes[i];
      if (m) { scene.remove(m.g); m.g.traverse(o => o.geometry?.dispose()); riderMeshes[i] = null; }
      return;
    }
    // The simple shape, riding past about 70 m (back to the whole bike inside 60 m), out to 220 m.
    const simple = !down && (!near || (!had && !made)) && far < 220;
    if (simple) {
      const mesh = simples[i] ?? (simples[i] = simpleRider(i, r));
      if (!mesh.parent) scene.add(mesh);
      mesh.visible = true;
      mesh.position.set(r.x, r.y, r.z);
      mesh.rotation.set(-r.pitch, r.heading, r.lean);
    } else if (simples[i]) simples[i].visible = false;
    const m = riderMeshes[i];
    if (near && m && m.down !== down && !made) return;    // getting on or off: as they were till it is ready
    if (m && (far > 260 || simple || m.down !== down)) { scene.remove(m.g); m.g.traverse(o => o.geometry?.dispose()); riderMeshes[i] = null; }
    if (far > 200 || simple) return;
    let d = riderMeshes[i];
    if (!d) {
      if (!made) return;
      scene.add(made.g);
      d = riderMeshes[i] = made;
    }
    if (down === 'at') {                                // off the bike at a venue: it stands where they left it, they walk about
      const a = r.at;
      const [x, z] = a.walk, youFar = Math.hypot(you.x - x, you.z - z), t = offBike(a), held = activities.holding(r), S = d.me.userData.life, aim = activities.shooting(r);
      leant(a, d.ride); boxOn(r, d);
      const toYou = Math.atan2(you.x - x, you.z - z), going = S.speed > 0.5 || a.leaving, dancing = a.dance && partyNow && Math.hypot(x - a.stand[0], z - a.stand[1]) < 0.2;
      const yours = !going && !a.dance && youFar < 6 && (a.hub ? activities.eyeing(r) || !!held : a.face == null);
      // What they watch: you when it's you they have to do with; whoever is talking; else, by turns, you if you're by them, and what is about.
      const s = speaker !== r && speaker?.at.hub === a.hub && a.hub ? speaker.at.walk : null, eyes = p => [p[0], world.height(...p) + 1.55, p[1]];
      const look = a.gaze ? [x + Math.sin(a.face) * 40, 60 + world.height(x, z), z + Math.cos(a.face) * 40] : yours || held || (youFar < 7 && !s && Math.sin(now / 2900 + i * 2.1) > 0.1) ? [you.x, eyeY(you.x, you.z), you.z] : s ? eyes(s) : null;
      if (s) d.heard = now; else if (d.heard) { if (!r.gest && Math.random() < 0.55) r.gest = Math.random() < 0.6 ? 'nod' : 'laugh'; d.heard = 0; }
      if (r.gest) { act(d.me, r.gest, [you.x, 0, you.z]); r.gest = null; }
      if (held && doing(d.me) !== 'offer') act(d.me, 'offer', [you.x, 0, you.z]); else if (!held && doing(d.me) === 'offer') putAway(d.me);
      const showing = r.show && now < r.show.until ? r.show.sesh : held ?? r.sesh, lift = showing === r.sesh ? r.sesh?.lift ?? 0 : 0;
      live(d.me, dt, activities.golfer.dress(r, rounds.dress(r, d.me, picnics.seat(r, d.me, activities.circle.dress(r, activities.film.dress(r, { x, y: world.height(x, z), z, face: t < 1 ? a.heading : aim ? Math.atan2(aim.at[0] - x, aim.at[2] - z) : yours ? toYou : a.facing, look: aim ? aim.at : t < 1 || going ? null : look, sesh: aim ? null : showing, lift: doing(d.me) ? 0 : lift, aim: aim?.draw,
        talk: talks(r.name), off: t < 1 ? { x: a.bike[0], z: a.bike[1], heading: a.heading, t } : null, beat: dancing ? now / 1000 * 116 / 60 : null, dance: i }, d.me), d.me), dt), youFar, dt))); rounds.after(d.me, youFar);
      if (showing && !a.picnic && d.me.userData.held.k > 0.9 && youFar < 30 && (showing.hold === 'smoke' || showing.hold === 'joint') && !aim) { d.me.updateMatrixWorld(true); const K = SMOKES[showing.id]; activities.smoke.follow(r, { ...smokeAt(d.me), still: !going, lift: doing(d.me) ? 0 : lift, big: showing.hold === 'joint' || K?.weed ? 1.4 : K?.vape ? 1.7 : 1 }, dt); }
      return;
    }
    if (down) {                                         // laid down on its left side, the rider crouched at it, till you turn up: up and waving
      const fx = Math.sin(r.heading), fz = Math.cos(r.heading), x = r.x + fz * 0.9 + fx * 0.4, z = r.z - fx * 0.9 + fz * 0.4;
      d.ride.position.set(r.x, r.y + 0.12, r.z);
      d.ride.rotation.set(0, r.heading, -1.35);
      const youFar = Math.hypot(you.x - x, you.z - z), near = youFar < 16;
      if (near && !d.hailed) act(d.me, 'wave');
      d.hailed = near;
      live(d.me, dt, { x, y: world.height(x, z), z, face: near ? Math.atan2(you.x - x, you.z - z) : r.heading - Math.PI / 2, look: near ? [you.x, eyeY(you.x, you.z), you.z] : [r.x, r.y + 0.3, r.z], squat: near ? 0 : 1, rest: near ? 1 : 0, talk: talks(r.name) });
      return;
    }
    const wt = (now - (r.waveAt ?? -1e9)) / 1000;      // a hand off the bar as they say hello (riders.js 'say')
    d.pose.wave = wt < 1.7 ? Math.min(1, wt / 0.3, (1.7 - wt) / 0.35) : 0; d.pose.waveT = wt;
    Object.assign(d.pose, { x: r.x, y: r.y, z: r.z, heading: r.heading, pitch: r.pitch, lean: r.lean, steer: r.steer, crank: r.crank,
      vx: Math.sin(r.heading) * r.v, vz: Math.cos(r.heading) * r.v, stand: r.pitch > 0.08 && r.pedalling ? 1 : 0 });
    poseBike(d.ride, d.pose, r.pedalling, dt); boxOn(r, d);
  });
  activities.film.tidy();
}
// Group rides (groupride.js): at the ride's time a few riders gather in the co-op's yard, bikes leant, chatting. Enter there
// joins them; they ride the loop (riders.js startGroup), pull over at the halfway for coffee or beers (Enter by them for the
// stop), and back at the co-op it pays. Not joined, they ride off when the time is up.
let gang = null;
// What the riders do together: the weekend's crew dig, bike show and swap meet, the alleycat against them, a local's favourite trail (meetups.js).
let trackedWas = null;
const meetups = createMeetups({ scene, state, bike, riders, hangouts, activities, sound, take, carryHome, save, found: (...a) => found(...a),
  toast: (...a) => toast(...a), speak: (...a) => hurry?.arriving?.on() || speak(...a), mission: (...a) => mission(...a), earn: (...a) => earn(...a), hangWith: r => hangHere(r), theirBike: r => theirBike(r), learning: () => learning(state),
  busy: () => !!(sprint || alleycat || activities.racing()),
  park(x, z, heading) { park(x, z); bike.heading = heading; },
  track(id) {                                   // tracked while it's on; what you were following before comes back after
    if (id && state.tracked !== id) trackedWas = state.tracked;
    state.tracked = id ?? trackedWas;
    missionsAt = -1;
  },
});
window.meetups = meetups;   // for poking at from the browser console
if (WEEK) { const w = week(state); state.settings.daynight = false; w.n = ['dig', 'show', 'swap'].indexOf(WEEK); w.in = 0; w.said = -1; }
state.groupRiding = false;
function groupFrame(dt) {
  if (HURRY) return;                                  // you have two friends already
  groupTick(state, dt);
  const gat = !gang?.riding && gathering(state), W = world.WORKSHOPS[0];
  if (gang?.waiting && gat?.ride.id === 'best' && gang.ride.id !== 'best') { for (const r of gang.members) riders.join(r, false); gang = null; }   // the big one is called while another was gathering
  if (gang?.dud && gat?.ride.id === 'best' && performance.now() - gang.dud > 20e3) gang = null;   // this one doesn't give up: too few were free, so ask round again
  if (gat && !gang && !meetups.following()) {
    const start = [W.door[0] + W.face[0] * 9, W.door[1] + W.face[1] * 9], route = groupRoute(start[0], start[1], gat.ride.len, gat.seed), N = gat.ride.riders ?? GROUP_N;
    const far = r => Math.hypot(r.x - bike.x, r.z - bike.z);
    const members = riders.riders.filter(r => r.crowd && (!r.at || gat.ride.id === 'best' && r.at.hub && !r.at.leaving && !r.sesh) && !r.broken && !r.group && !r.race && !r.quest).sort((a, b) => (far(a) > 120 ? 0 : 1) - (far(b) > 120 ? 0 : 1)).slice(0, N);   // for the Best ride from the hangouts too: on a sunny day everybody is at one
    if (!route || members.length < Math.min(N, GROUP_N)) { gang = { ...gat, dud: performance.now(), members: [] }; return; }
    const along = Math.atan2(-W.face[1], W.face[0]);
    members.forEach((r, i) => {
      const a = (i - (members.length - 1) / 2) * 1.6, bx = start[0] + Math.sin(along) * a, bz = start[1] + Math.cos(along) * a;
      riders.gather(r, bx, bz, along + Math.PI / 2, [bx + W.face[0] * 1.6 + Math.sin(along) * 0.3, bz + W.face[1] * 1.6 + Math.cos(along) * 0.3]);
    });
    gang = { ...gat, start, route, members, names: members.map(r => r.name).join(', ').replace(/, ([^,]*)$/, ' and $1'), waiting: true };
    if (gat.ride.id === 'best') { const c = bestRide.call(state); speak('The co-op', c.head, `${c.text} ${US.miles(route.length)} miles, with a picnic half way.`, 16); }
    else if (!JUST_KEN || activities.game() !== 'kendama') speak('Group ride', gat.ride.name, `${gang.names} are at the co-op, leaving ${gat.leaves}: ${US.miles(route.length)} miles with a ${gat.ride.stop} stop. Ride over and press ${padSeen ? 'd-pad ◀ ▶' : 'Enter'} to join.`, 9);
  }
  if (!gat && gang && !gang.riding) {                 // the time's up and nobody came: they ride off without you
    for (const r of gang.members) riders.join(r, false);
    gang = null;
  }
  if (gang?.riding) {
    const g = riders.group(), lead = gang.members[0];
    if (!g) { gang = null; state.groupRiding = false; return; }
    if (gang.says?.length && !g.halt && !speaking && g.s > gang.next && Math.hypot(lead.x - bike.x, lead.z - bike.z) < 60) {   // what they say to each other on the way, riders in turn
      const who = gang.members[(gang.said = (gang.said ?? 0) + 1) % gang.members.length];
      answer(who.name, who.name, `“${gang.says.shift()}”`, 7, null, false, { spoken: true });
      gang.next = g.s + g.length / 6;
    }
    if (g.halt && performance.now() - gang.stopAt > 120e3 && !activities.busy()) riders.groupGo();   // nobody stopped: on they go
    gang.away = Math.hypot(lead.x - bike.x, lead.z - bike.z) > 500 ? (gang.away ?? 0) + dt : 0;
    if (gang.away > 60) { riders.endGroup(); toast(`The group rode on without you. ${gang.ride.name} another time.`, 5); gang = null; state.groupRiding = false; }
  }
}
// The day after a big night two of the crowd stand outside the co-op, one who saw it and one who slept, and have it out when you come by (skytalk.js).
let skyTwo = null;   // { n, a, b, x, z, said }
function skyPair(x, z) {
  const n = week(state).n, W = world.WORKSHOPS[0], d = Math.hypot(W.door[0] - x, W.door[1] - z), L = state.clock < 19 && bigSky.lastNight(state, n);
  if (skyTwo && (!L || skyTwo.said && d > 120)) { for (const r of [skyTwo.a, skyTwo.b]) if (r.at === r.skyAt) riders.join(r, false); skyTwo = null; }
  if (!L || L.told.includes('co-op') || SECOND) return;
  if (!skyTwo && d < 250) {
    // Off the trails, or from a hangout out of your sight, as a party takes them (hangouts.js).
    const folk = riders.riders.filter(r => r.crowd && (!r.at || r.at.hub && !r.at.leaving && !r.sesh) && !r.broken && !r.group && !r.race && !r.quest && Math.hypot(r.x - x, r.z - z) > (r.at ? 150 : 60)), spot = pairSpot(world);
    const a = folk.find(r => !slept(L, r.id)), b = folk.find(r => slept(L, r.id));
    if (!a || !b || !spot) return;
    const [pa, pb, ba, bb] = spot, along = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]);
    for (const [r, stand, bikeAt, face] of [[a, pa, ba, along], [b, pb, bb, along + Math.PI]]) { r.goal = null; riders.gather(r, bikeAt[0], bikeAt[1], along, stand); Object.assign(r.at, { facing: face, face }); r.skyAt = r.at; }
    skyTwo = { a, b, x: (pa[0] + pb[0]) / 2, z: (pa[1] + pb[1]) / 2 };
  }
  if (!skyTwo || skyTwo.said || Math.hypot(skyTwo.x - x, skyTwo.z - z) > 9 || speech || activities.busy()) return;
  const { a, b } = skyTwo;
  skyTwo.said = true; L.told.push('co-op', a.id, b.id);
  say(lineOf(a.name, a.name, pairSays(state, n, a.name, b.name).map(([who, w]) => `${who}: “${w}”`).join(' '), 7, { at: { x: skyTwo.x, z: skyTwo.z }, spoken: true }));
  save();
}
const groupHere = (x = bike.x, z = bike.z) => gang?.waiting && Math.hypot(gang.start[0] - x, gang.start[1] - z) < 6 && Math.hypot(bike.vx, bike.vz) < 3;   // in among them, not the whole street (it was 15 m)
// The Best Day Ever ride's half way: a cloth down off the trail, and whoever the islands have sent standing round it. They stay till the game is next loaded.
function layPicnic(route) {
  const [x, z] = route.pts[route.stop], clearAt = clear(x, z, 3.5, 16), taken = [];
  if (!clearAt) return;
  bestRide.spread.at = [...clearAt.stand];
  for (const [i, g] of bestRide.guests(state).entries()) {
    const spot = clear(clearAt.x, clearAt.z, 2.6 + i * 0.3, 9, (u, v) => taken.every(q => Math.hypot(q.x - u, q.z - v) > 1.8) && Math.hypot(u - x, v - z) > 2.5);
    if (!spot) continue;
    taken.push(spot);
    let k = PEOPLE.findIndex(p => p.id === g.id);
    if (k < 0) k = PEOPLE.push({ ...g }) - 1;
    Object.assign(PEOPLE[k], { x: spot.x, z: spot.z, y: world.height(spot.x, spot.z), facing: spot.stand[2] });
    buildFolk(k);
  }
}
function groupMenu() {
  activities.menu(gang.ride.name, [
    { label: 'Ride with them', note: `${US.miles(gang.route.length)} miles with a ${gang.ride.stop} stop, with ${gang.names}`, go() {
      riders.startGroup(gang.route, gang.members);
      gang.waiting = false; gang.riding = true; state.groupRiding = true;
      if (gang.ride.id === 'best') { gang.says = bestRide.saidOnTheWay(state); gang.next = gang.route.length / 10; layPicnic(gang.route); }
      speak(gang.members[0].name, gang.ride.name, `“${gang.ride.says}”`, 7);
    } },
  ]);
}
const groupStopHere = (x = bike.x, z = bike.z) => gang?.riding && riders.group()?.halt && gang.members.some(r => Math.hypot(r.x - x, r.z - z) < 6) && Math.hypot(bike.vx, bike.vz) < 1.5;
function groupStop() {
  const lead = gang.members[0];
  activities.hangWith(gang.ride.stop === 'beer' ? { ...lead, has: ['beer', ...lead.has] } : lead, () => { riders.groupGo(); toast(`${lead.name}: “Right, back on the bikes.”`, 4); }, { coffee: gang.ride.stop === 'coffee' });
}
function groupEvent(e) {
  if (!gang) return;
  const lead = gang.members[0];
  if (e.kind === 'group-stop') { gang.stopAt = performance.now(); speak(lead.name, 'The halfway stop', gang.ride.id === 'best' ? `${bestRide.stopWords(state)} Pull up by them and press ${padSeen ? 'd-pad ◀ ▶' : 'Enter'}.` : `“${gang.ride.stop === 'coffee' ? 'Coffee time!' : 'Beers!'}” Pull up by them and press ${padSeen ? 'd-pad ◀ ▶' : 'Enter'}.`, 8); }
  if (e.kind === 'group-lost') toast(`${lead.name}: “We'll wait for you up here!”`, 4);
  if (e.kind === 'group-home' && gang.ride.id === 'best') {
    groupFinish(state);
    const d = bestRide.done(state), names = gang.names;
    gang = null; missionsAt = -1;
    earn(d.pay, `The ${bestRide.RIDE.name}, ridden with ${names}.`);
    speak('The co-op', d.head, d.text, 14); if (d.fresh) found(d.photo.name, d.photo.note);
    save();
  } else if (e.kind === 'group-home') { const caps = groupFinish(state); earn(caps, `The ${gang.ride.name}, ridden with ${gang.names}. Same time next week?`); gang = null; save(); }
}
// A breakdown you have looked at and have nothing to fix with: on the list of missions, and gone from it when it is put right.
const shopNearest = (h = here()) => world.WORKSHOPS.reduce((b, w, i, L) => Math.hypot(w.x - h.x, w.z - h.z) < Math.hypot(L[b].x - h.x, L[b].z - h.z) ? i : b, 0);
function troubleMission() {
  const t = state.trouble, no = t?.told && lacking(state);
  if (!no) return [];
  const w = world.WORKSHOPS[t.shop ??= shopNearest()], pay = TROUBLE[t.kind].shop;
  return [{ id: 'trouble', group: BARE ? 'If you like' : 'Side quests', title: `Get the ${troubleName(t)} fixed`, note: `${w.name} does it for ${pay} cap${pay > 1 ? 's' : ''}. To do it yourself, you need ${no.need}`, at: { x: w.x, z: w.z } }];
}
// The fixes for your own breakdown, or the help you can give a rider who has broken down, on a start card.
let fixingUntil = 0, padSeen = false, padNow = null;   // when hands are free again after a fix; whether a controller is in use (for what to press)
function fixMenu() {
  const t = state.trouble, can = fixes(state).filter(o => o.ok);
  if (!can.length) {      // what you need, once, and the star to where it is sold: the button is then for other things till you have it (Finn, 2026-12-29: "it just keeps appending this thing into the top message bar. So just have something more clear")
    const no = lacking(state), w = world.WORKSHOPS[shopNearest()], pay = TROUBLE[t.kind].shop;
    t.told = 1; missionsAt = -1;
    const m = missions().find(q => q.id === 'trouble');
    if (m && state.tracked !== m.id) pickMission(m);
    save();
    return speak('Can’t fix it here', `You need ${no.need}`, `${no.from} Or ${w.name} will fix it for ${pay} cap${pay > 1 ? 's' : ''}. ${t.kind === 'chain' ? 'You can scoot it there' : 'You can still ride it there'}: follow the star.`, 10);
  }
  activities.menu(`Fix the ${troubleName(t)}`, can.slice(0, 3).map(o => ({ label: o.label, note: `${o.note} · about ${o.minutes} min`, go() {
    const said = fix(state, o.id);
    if (!said) return;
    if (state.settings.daynight) state.clock = (state.clock + o.minutes / 60) % 24;   // time goes by on the day's clock
    fixingUntil = performance.now() + 2500;
    bike.vx = bike.vz = 0;
    bike.tune = tuneNow();
    toast(said, 5);
    sound.pickup();
    save();
  } })));
}
// Another rider at a venue: play a round against them, or sit down for a coffee with them at the café.
const PLAY = { disc: 'play disc golf with', golf: 'play mini golf with', range: 'race the biathlon against', kendama: 'play kendama with', coffee: 'have a coffee with' };
const SAYS = { won: 'Nice one. I want a rematch some time.', lost: 'Ha! Better luck next time. Good game, though.', tie: "Can't split us. Next time.", left: 'No worries. See you out there.' };
const CHAT = ['Best part of the ride, this.', "I found a box up by the water once. Didn't tell anyone.", 'Light on the trees this time of day, eh?', 'Have you ridden the far side yet? Worth it.', 'Old bikes are just more fun. There, I said it.'];
function joinRider(r) {
  const kind = r.at.venue;
  if (outing?.who.includes(r)) { outing = null; if (state.tracked === 'outing') state.tracked = null; }   // you made it
  if (kind === 'coffee') return activities.menu(`${r.name} is having a coffee`, [{ label: `Sit down with ${r.name}`, note: `They pour you one: ${COFFEE_LASTS / 60} minutes of coffee, on them`, go() {
    hadCoffee(state, COFFEE_LASTS);
    bike.tune = tuneNow();
    riders.join(r, false);
    speak(r.name, 'Coffee outside', `“${bringUp(state, week(state).n, r.id) ?? CHAT[Math.floor(Math.random() * CHAT.length)]}”`, 7);
    sound.pickup();
    save();
  } }, theirBike(r)]);
  const verb = PLAY[kind][0].toUpperCase() + PLAY[kind].slice(1);
  activities.menu(`${r.name} is at ${VENUES[kind].name}`, [{ label: `${verb} ${r.name}`,
    note: `They're ${r.skill > 0.7 ? 'good' : r.skill > 0.5 ? 'decent' : 'just here for fun'} · beat them for ${3 + Math.round(3 * r.skill)} caps`, go() {
      riders.join(r, true);
      activities.playWith(r, kind, result => {
        riders.join(r, false);
        speak(r.name, { won: `You beat ${r.name}`, lost: `${r.name} won`, tie: 'A tie', left: 'Another time' }[result], `“${SAYS[result]}”`, 6);
        save();
      }, r.at.spot);
    } }, theirBike(r)]);
}
// A rider going by while you're stopped: call them over to hang out (activities.hangOnFoot). They pull over and stand facing
// where you'll stand off the bike. The first time with each of them on a map, they tell you of a box near by (a waypoint).
const hungAt = new Map();                     // rider id -> when you last hung out, so the same one isn't offered again straight off
const callable = () => Math.hypot(bike.vx, bike.vz) < 1 && !sprint && !activities.racing() && !activities.busy()
  && riders.passing(bike.x, bike.z, 15, r => !(performance.now() - (hungAt.get(r.id) ?? -1e9) < 180e3));
// You hop off, they stop in front of you, and ✕ talks to them (activities.js talkWith: what they have, a ride, cans).
function hangOut(r) {
  const at = activities.standing() ?? (activities.hopOff() && activities.standing());
  if (!at) return;
  const turn = [0, 0.7, -0.7, 1.4, -1.4, 2.4, -2.4].find(a => !world.blocked(at.x + Math.sin(at.yaw + a) * 1.7, at.z + Math.cos(at.yaw + a) * 1.7)) ?? 0;
  riders.hang(r, [at.x + Math.sin(at.yaw + turn) * 1.7, at.z + Math.cos(at.yaw + turn) * 1.7]);
  hungAt.set(r.id, performance.now());
  activities.hangOnFoot(r, result => hangDone(r, result), at.x, at.z);
}
// A hangout with people at it (hangouts.js), ridden or walked up to: you're in among them, no card (Finn, 2026-12-21: "maybe they
// just like offer you stuff when you're there"): they hand things round, and ✕ talks to whoever you look at. From there it's a ride
// with a couple of them (Finn, 2026-12-20: "if you found a little fire in the woods, you could like go for a ride with some of the
// people there ... go fish or play kendama or play mini golf"). They ride there over the paths and start playing; the place is
// tracked (the star), and once there Enter by one of them plays them as at any game (joinRider). The party and a meet have cards.
const OUTING_GAMES = { disc: 'the disc golf course', golf: 'mini golf', kendama: 'the kendama bench', range: 'the range' };
const hangHere = r => activities.talkWith(r);      // with someone already stood about, on foot or from the bike
let outing = null;                            // { venue, names, at: { x, z }, who: [riders], until }
const sayNames = list => list.join(', ').replace(/, ([^,]*)$/, ' and $1');
function hubMenu(h) {
  if (h.kind === 'meet') return meetups.menu();
  if (h.kind !== 'party') return joinHub(h);
  const folk = hangouts.members(h), me = activities.standing() ?? { x: bike.x, z: bike.z };
  if (!folk.length) return;
  const far = r => Math.hypot(r.at.walk[0] - me.x, r.at.walk[1] - me.z), first = [...folk].sort((a, b) => far(a) - far(b))[0];
  const opts = [];
  if (partyNow) opts.push({ label: 'Dance', note: `${folk.filter(r => r.at.dance).length} on the floor already · walk off to stop`, go() { if (activities.dance()) toast(`Dancing at ${world.BAR.name}. Walk off to stop.`, 4); } });
  const P = profile(first, first.i), carry = P.carry.filter(w => w !== 'snack').map(w => ({ beer: 'beers', smoke: 'smokes', weed: 'some weed' }[w]));
  opts.push({ label: `Hang out with ${first.name}`, note: `${levelName(state, first.id)} · ${carry.length ? `has ${carry.join(' and ')} on them` : 'a chat by the fire'}`, go: () => hangHere(first) });
  activities.matchbook(world.BAR.name);
  activities.menu(`The party at ${world.BAR.name}`, opts);
}
// In with them (Finn, 2026-12-21: "instead of sit down by the fire, just do hang out by the fire and have your person be able to just
// stand near where the other people are standing"): a place among them, facing the fire, the view toward the most of them.
function joinHub(h) {
  const folk = hangouts.members(h).filter(r => !r.at.leaving), me = activities.standing() ?? { x: bike.x, z: bike.z };
  if (!folk.length) return;
  const at = beside(h, folk.map(r => r.at.walk), [me.x, me.z]) ?? [me.x, me.z, Math.atan2(h.x - me.x, h.z - me.z)];
  const mx = folk.reduce((a, r) => a + r.at.walk[0], 0) / folk.length - at[0], mz = folk.reduce((a, r) => a + r.at.walk[1], 0) / folk.length - at[1];
  if (activities.standSoon([...at, Math.hypot(mx, mz) > 0.5 ? Math.atan2(mx, mz) : at[2]])) toast(`Hanging out with ${sayNames(folk.slice(0, 3).map(r => r.name))}. Walk off whenever you like.`, 3);
}
// What a rider is up for (the talk card's Go for a ride): their favourite trail, or a game on this map with them and the nearest of
// the others, the closest places first.
let rideWith = null;                          // { g, who }: said yes to on the card, set off once you're off it
function rideOptions(r) {
  const lead = meetups.followOption(r), out = lead ? [{ ...lead, short: 'their favourite trail' }] : [], h = r.at?.hub && !r.at.leaving && HUBS.find(o => o.id === r.at.hub);
  if (!h || h.kind === 'party' || h.kind === 'meet') return out;
  const gap = o => Math.hypot(o.at.walk[0] - r.at.walk[0], o.at.walk[1] - r.at.walk[1]);
  const who = [r, ...hangouts.members(h).filter(o => o !== r && !o.at.leaving).sort((a, b) => gap(a) - gap(b)).slice(0, 1)], names = sayNames(who.map(o => o.name));
  const games = Object.keys(OUTING_GAMES).filter(g => VENUES[g] && canPlay(state, g)).map(g => ({ g, d: Math.hypot(VENUES[g].spots[0][0] - h.x, VENUES[g].spots[0][1] - h.z) })).sort((a, b) => a.d - b.d);
  for (const { g, d } of games) out.push({ label: `Ride to ${OUTING_GAMES[g]}`, short: OUTING_GAMES[g], note: `With ${names} · ${US.far(d)} · play them when you get there`, go() { rideWith = { g, who }; } });
  return out;
}
function rideOut({ g, who }) {
  const [x, z] = VENUES[g].spots[0];
  for (const r of who) { activities.endHang(r); riders.leave(r, { id: g, x, z }); }
  outing = { venue: g, names: sayNames(who.map(r => r.name)), who, at: { x, z }, until: performance.now() + 600e3 };
  state.tracked = null; pickMission({ id: 'outing', at: outing.at });
  if (activities.onFoot()) activities.bring();
  speak(who[0].name, `Off to ${OUTING_GAMES[g]}`, `“${g === 'disc' ? 'Bring your putter.' : g === 'golf' ? 'Loser buys the beers.' : g === 'kendama' ? "I've been working on my lighthouse." : 'Bet I knock more cans down than you.'} See you there.”`, 7);
}
activities.setRides(rideOptions);
// Other people's bikes (Finn, 2026-12-23: "should totally be an option to check out other peoples builds too"): any of them on the parts
// screen, its parts listed, to look at only (workshop.js checkOut). From whoever's card you are on, or by the bike where it stands.
const checkOut = (build, whose) => workshop.checkOut(build, whose, pausedStill());
const theirBike = r => ({ label: 'Check out their bike', note: `Their ${bikeName(PRESETS[r.rig])}, and every part on it`, go: () => checkOut(PRESETS[r.rig], `${r.name}'s bike`) });
activities.setBike(theirBike);
// The nearest bike standing within `near` metres that isn't yours: { build, whose, x, z, d }.
function bikeBy(x, z, near) {
  let best = null;
  const see = (build, whose, bx, bz) => { const d = Math.hypot(bx - x, bz - z); if (build && d < (best?.d ?? near)) best = { build, whose, x: bx, z: bz, d }; };
  for (const r of riders.riders) if (r.broken) see(PRESETS[r.rig], `${r.name}'s bike`, r.x, r.z); else if (r.at && !r.at.leaving && r.school !== 'foot') see(PRESETS[r.rig], `${r.name}'s bike`, ...r.at.bike);
  PEOPLE.forEach((p, k) => { if (p.bikeAt && folks[k]) see(bikeOf(k), `${p.name}'s bike`, ...p.bikeAt); });
  yards.forEach((y, i) => y?.bikes?.forEach(([build, at, where]) => see(build, `The bike ${where} at ${world.WORKSHOPS[i].name}`, ...at)));
  for (const r of party.riders.values()) if (r.shown) see(r.build, `${r.who.name || 'Rider'}'s bike`, r.shown.x, r.shown.z);
  return best;
}
const lookAt = b => `check out ${b.whose.replace(/^The /, 'the ').replace(/ at .*/, '')}`;
// On foot you have to be right by it, nearer than you are to your own bike or to anyone there to talk to; someone broken down wants help first.
function bikeAtHand(x, z) {
  const b = !riders.near(x, z, TALK + 1) && bikeBy(x, z, 1.5);
  return b && ![bike, nearFolk(x, z), yards[talkTo(x, z)]?.who].some(o => o && Math.hypot(o.x - x, o.z - z) < b.d) && b;
}
activities.setHang(r => { hungAt.set(r.id, performance.now()); return result => hangDone(r, result); });
activities.setCrowd((x, z) => {                // on foot by a hangout with people at it: those within a few metres, to talk to and be handed things by
  const h = hangouts.near(x, z, 12), folk = h ? hangouts.members(h).filter(r => !r.at.leaving && Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < 7) : [];
  return folk.length ? { name: h.name, fire: !!h.fire, folk } : null;
});
// The kendama circle (circling.js): who is about, and what there is to stand round and keep time to.
activities.setCircle({ riders: riders.riders, hang: (r, spot) => { riders.hang(r, spot); hungAt.set(r.id, performance.now()); }, leave: r => riders.leave(r), busy: r => activities.talking(r) || !!gang?.riding && gang.members.includes(r),
  fire: (x, z) => { const h = HUBS.filter(h => h.fire && Math.hypot(h.fire[0] - x, h.fire[1] - z) < 6).sort((a, b) => Math.hypot(a.fire[0] - x, a.fire[1] - z) - Math.hypot(b.fire[0] - x, b.fire[1] - z))[0]; return h ? { at: h.fire, logs: h.logs } : null; },
  music: (x, z) => partyNow && Math.hypot(world.BAR.yard[0] - x, world.BAR.yard[1] - z) < 60 ? sound.partyBeat?.() ?? null : null });
activities.setFires((x, z, r) => hangouts.fireBy(x, z, r, partyNow) ?? ourTown?.fireBy(x, z, r) ?? lastChair?.fireBy(x, z, r));   // the fires others are round, to sit and cook at
// Friends at your fire (sesh.js; Finn, 2026-12-21: "fires and camping and stuff when you encounter someone"): camped out, now and then
// a rider you're friends with turns up, leans the bike and stands by the fire with theirs, talks, hands you something, and heads off
// at bedtime or after a few minutes.
// Picnics (picnics.js): other people's in the grass off the trails, and yours. The story has its own, so none there.
const picnics = createPicnics({ scene, world, riders, toast: (...a) => toast(...a), say: (r, line) => { toast(`${r.name}: “${line}”`, 4); } });
if (!SECOND) activities.setPicnics(picnics);
window.picnics = picnics;   // for poking at from the browser console
let visit = null, visitIn = 45;
function campVisit(dt) {
  const fire = activities.campFire();
  const go = say => { const r = visit.r; riders.leave(r); r.sesh = null; if (say) toast(`${r.name} heads off. “${say}”`, 4); visit = null; };
  if (!fire) { if (visit) go(''); visitIn = 45; return; }
  if (visit) {
    const v = visit, r = v.r;
    v.t += dt;
    if (fire.sleep) return go('Sleep well. See you out there.');
    if (fire.morning || v.t > 330) return go(['Right, I should get going. Thanks for the fire.', 'That was perfect. Ride safe.'][Math.floor(Math.random() * 2)]);
    if (v.t > v.next && v.lines.length) { toast(`${r.name}: “${v.lines.shift()}”`, 7); v.next = v.t + 20; }
    if (!v.gave && v.t > 28) {
      v.gave = true;
      const o = handRound(state, r, Math.floor(state.odo / 4000), r.i, { hub: true }), a = o && askFor(state, r, o.what === 'hit' ? 'weed' : o.what, Math.floor(state.odo / 4000), r.i);
      if (a?.ok) { toast(`${r.name} leaves you ${word(a.t)}. “For later.” It's in the bag.`, 5); save(); }
    }
    return;
  }
  if (fire.sleep || fire.morning || (visitIn -= dt) > 0) return;
  visitIn = 120 + Math.random() * 150;
  const r = riders.riders.filter(r => !r.at && !r.broken && !r.group && !r.race && !r.quest && level(state, r.id) >= FRIEND).sort(() => Math.random() - 0.5)[0];
  if (!r || Math.random() < 0.35) return;
  const a = Math.random() * Math.PI * 2, stand = [fire.x + Math.sin(a) * 2.1, fire.z + Math.cos(a) * 2.1], bx = fire.x + Math.sin(a) * 4.5, bz = fire.z + Math.cos(a) * 4.5;
  if (world.blocked(bx, bz) || world.surfaceAt(bx, bz) === 'water') return;
  riders.gather(r, bx, bz, a + Math.PI / 2, stand);
  r.at.face = r.at.facing = a + Math.PI;                  // facing the fire
  r.sesh = having(profile(r, r.i));
  const P = profile(r, r.i);
  visit = { r, t: 0, next: 8, gave: false, lines: [...(P.friend ?? []), ...r.chat].sort(() => Math.random() - 0.5).slice(0, 5) };
  const up = bond(state, r.id, 2);
  toast(`${r.name} rolls up to your fire. “Saw the smoke. Mind if I join?”${up ? ` You two: ${up.toLowerCase()}.` : ''}`, 6);
  save();
}
// An apple eaten down to its core goes into the grass (appletree.js). In the story the story throws its own.
activities.setCored(() => {
  if (second) return;
  const w = activities.standing(), at = w ?? bike, y = world.height(at.x, at.z);
  appletree.throwCore({ x: at.x, y: y + 1.45, z: at.z, heading: w ? w.yaw : bike.heading }, spot => { if (plant(state, spot)) save(); });
});
function picnicking(dt) {
  if (SECOND) return;
  const at = activities.walker(), p = at?.position ?? bike, h = daylight();
  picnics.step(dt, { x: p.x, z: p.z, look: at ? at.rotation.y : bike.heading }, h.elev > 0.12 && !state.weather.raining && !(state.weather.wet > 0.5) && !year.snowing && !(year.snow > 0.05));
}
activities.setBox((x, z) => { const b = boxHere(x, z, boxes.REACH); return b && !b.shut && !orderHere(x, z, true) ? { name: '', say: b.label, place: true, go: b.go } : null; });
// The cats, for petting on foot (activities.js petNow): the nearest in reach of (x, z), and whether it is the one you are looking at, facing yaw.
activities.setCats({
  by(x, z, yaw) {
    const k = animals.petHere(x, z), r = k ? null : window.yearCat?.near(x, z), c = k ?? r ?? catRounds?.petHere(x, z);   // (yearCat: Story mode's own, year/roti.js)
    if (!c) return null;
    const off = Math.atan2(c.x - x, c.z - z) - yaw;
    return { name: k ? k.c.name : r ? r.name : 'the cat', looked: Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < PET.looks, take: () => k ? animals.pet(k) : r ? window.yearCat.pet() : catRounds.pet() };
  },
  aboard: () => { const k = animals.inBasket(); return k?.on === 'shoulders' ? k.c.name : null; }, letDown: () => animals.letOut(),
  purr: () => rumble(padNow, 0, 0.32, 60),
});
activities.setNearby((x, z) => {               // on foot: a rider going by within 6 m, to hang out with where you stand
  const at = placeOnFoot(x, z);
  if (at) return at;
  if (world.BAR && Math.hypot(world.BAR.x - x, world.BAR.z - z) < 5) return { name: world.BAR.name, say: 'asks round the bar', place: true, go() { barMenu(); } };   // the bar's door: its card
  const pic = !SECOND && picnics.near(x, z);   // a picnic with a place to spare
  if (pic) return { name: 'the picnic', say: 'sits down at the picnic', place: true, go() { activities.sitAtPicnic(pic); } };
  const h = hangouts.near(x, z, 7);           // or a hangout with people at it: its card
  if (h && (h.kind === 'meet' || h.kind === 'party')) return { name: h.kind === 'meet' ? h.name : 'The party', go() { hubMenu(h); } };
  if (h) return hangouts.members(h).some(r => Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < 2.6) ? null : { name: `the crowd at ${h.name}`, go() { joinHub(h); } };   // stood in with them already: nothing to press
  const r = riders.passing(x, z, 6, r => !(performance.now() - (hungAt.get(r.id) ?? -1e9) < 180e3));
  return r && { name: r.name, go(x, z, yaw) {
    riders.hang(r, [x + Math.sin(yaw) * 1.5, z + Math.cos(yaw) * 1.5]);
    hungAt.set(r.id, performance.now());
    activities.hangOnFoot(r, result => hangDone(r, result), x, z);
  } };
});
// What is picked up by coming close, riding or on foot (px, pz: the bike, or you walking; v: how fast):
// Pete's saddlebag, caps, litter, race plates, summits, hidden workshops, and the full map's fog. Marks for the minimap, the boxes' too, go in marks.
function riderEvents(list) {
  for (const e of list) {
    if (meetups.event(e)) continue;
    if (e.kind.startsWith('group')) groupEvent(e);
    if (e.kind === 'say') e.r.waveAt = performance.now();
    if (e.kind === 'say') toast(`${e.r.name}: “${(e.r.run?.boxed && freight.ridingWords(e.r.run.q, Math.floor(Math.random() * 3))) || (Math.random() < 0.3 && remarkOn(state, Math.random() * 9, look.snow > 0.3)) || (MAP_ID === 'fourwinds' && Math.random() < 0.08 && GOSSIP[Math.floor(Math.random() * GOSSIP.length)]) || e.text}”`, 3);   // now and then it's your clothes they notice
    if (e.kind === 'calls') speak(e.r.name, 'Broken down by the trail', `“${e.text}” Stop by them and press ${padSeen ? 'd-pad ◀ ▶' : 'Enter'}.`, 9);
    if (e.kind === 'gone') toast(`${e.r.name} got it going and rode off.`);
    questRiderEvent(e);
  }
}
// On foot (Finn, 2026-12-21: "can you interact with everything that you can interact with on the bike, just on foot"): the world
// goes on as it does while you ride (the riders, the hangouts, the group ride, favours, the animals and birds), and
// what you walk up to is picked up as if ridden over. You are the one the riders swing round and say hello to.
function leaveLoad(dt, x, z, v = 0) {
  if ((loadCheck -= dt) <= 0) {
    loadCheck = 0.5;
    if (state.load?.length && v < 1.5 && (nearWorkshop(x, z) >= 0 || nearGarage(8, x, z))) { dropOff(state); save(); }      // the latest finds off the racks: you have them as you did before
    if (v < 3 && nearGarage(8, x, z)) meetHouse();
    stackLoad();
  }
}
// The house, introduced as you first come up to it, and once more on the next island you find it on (Finn, 2027-01-01: "your whole house thing isn't
// explained, and like you just have that one in every map"). In Story mode Dot and Edie say it, in the long story Hal gives you the shed; the told stories have none.
function meetHouse() {
  const T = state.settings.told ??= {}, long = !coop();
  if (SECOND || !HURRY && learning(state) || T.house2 || !T.house && long && !repairs.fixed(state, 'shed') || T.house === MAP_ID) return;
  const bikes = state.garage?.length ? ' Your bikes came over on the early boat.' : '';
  if (long) found('Your shed', T.house ? `The Authority put one on every island. It only ever had the one plan.${bikes}` : 'A bed, a fire, and a stand to build bikes on. It’s yours.', 9);
  else found('The co-op house', T.house ? `There’s one on every island. Same key, same couch.${bikes}` : 'A bed, a fire, and a stand to build bikes on. Riders put one on every island, so nobody has to ride home in the dark. Stay as long as you like.', 11);
  T[T.house ? 'house2' : 'house'] = MAP_ID;
  save();
}
// at: the bike, or where you stand on foot.
function storyFrame(dt, at) {
  if ((sinceStory += dt) > 0.3) {
    sinceStory = 0;
    if (at === bike && bike.grounded && !magic.sprint && magic.rest < 3) record(state, 'speed', Math.hypot(bike.vx, bike.vz) * 3.6);
    moveOn();
    if (!BARE) for (const e of tours.reach(state, world.TOURS, at.x, at.z)) {
      speak(e.tour.name, e.step.go, `${e.step.say} +${e.pay} caps${e.all ? ': every corner of the map ridden' : e.last ? `. ${e.tour.from} will want to hear about it` : ''}`);
      sound.caps(); missionsAt = -1; save();
    }
    if (!second && !JUST_KEN && !HURRY) storyEvents(storyTick(state, at, ride, learnEv, padSeen, touch.active));
    const isles = openIsles(state, MAP_ID, inStory(state), MAP_ID === 'fourwinds' ? state.work?.done : []);
    if (isles.length) { const w = openedWords(isles, MAP_ID); speak('New on the departures board', w.head, w.text, 8); save(); }
    const keys = !isles.length && inStory(state) && !cutscene.on() && keysFound(state, repairs.outer(state)); if (keys) { speak(keys.who, keys.head, keys.text, 14); save(); }
  }
}
// Work that is done by riding (rides.js): run here every frame, drawn in ridesMesh.js. onBike: you are riding, not walking.
const rideThings = SECOND ? null : createRides({ scene, sound });
let ridesDue = 0;
const bars = load => {
  const u = bikeMesh.userData, L = u.L, back = load && !firstPerson(), c = back ? L?.saddle : L?.clamp;
  return !c || !bikeMesh.visible || !bikeMesh.parent ? null : { back, at: bikeMesh.localToWorld(new THREE.Vector3(...c).add(back ? new THREE.Vector3(0, -0.06, -0.3) : new THREE.Vector3(0, 0.05, 0.09))), yaw: bike.heading, turn: bikeMesh.quaternion };
};
function ridesFrame(dt, at, onBike) {
  if (!rideThings || !repairs.on(state) || sceneHolds()) return rideThings?.hide(true);
  if ((ridesDue -= dt) <= 0) {
    ridesDue = 0.25;
    const list = repairs.ridesOn(state);
    for (const [key, L] of rides.LIVE) if (!list.some(a => a.key === key && a.q === L.q && a.p === L.p)) rides.LIVE.delete(key);
    for (const a of list) if (!rides.LIVE.has(a.key)) { const to = a.to(), from = a.from(); if (to && from && !rides.over(a.q, a.p, a.k)) { rides.LIVE.set(a.key, rides.begin(a.q, a.p, a.k, from, to)); missionsAt = -1; } }
  }
  if (!rides.LIVE.size) return rideThings.frame(dt, 0, at);
  const you = { x: at.x, z: at.z, vx: at.vx, vy: bike.vy, vz: at.vz, bike: onBike };
  rideThings.hide(false);
  for (const [key, L] of rides.LIVE) {
    const ev = [];
    rides.step(L, you, dt, ev);
    for (const e of ev) {
      rideThings.heard(e, L);
      if (e.kind === 'line') answer(e.who, '', e.text, 8, { x: at.x, z: at.z }, false, { spoken: true });
      else if (e.kind === 'look' && L.R.looks) toast(L.R.looks[Math.min(e.n, L.R.looks.length) - 1], 3.5);
      else if (e.kind === 'over') { rumble(padNow, 0.3, 0.4, 120); sound.pickup(); storyEvents(repairs.rideOver(state, key)); sinceStory = 1; }
      if (e.kind !== 'beat' && e.kind !== 'line') save();
    }
  }
  rideThings.frame(dt, performance.now() / 1000, you, onBike ? bars : null);
}
// What the story and its work orders say has happened, shown.
function storyEvents(list) {
  for (const e of list) {
    if (e.kind === 'scene') { cupsHome(); if (party.riding()) continue; if (moments?.has(e.id)) mendedScene(e.id); else if (cutscene.has(e.id)) cutscene.play(e.id, sceneOver, e.id === 'arrive'); }   // first in its list: the words and the coin wait for it
    else if (e.kind === 'came') { const k = PEOPLE.findIndex(p => p.id === e.who), n = ANGLERS.findIndex(a => a.name === e.who); if (folks[k]) buildFolk(k); if (anglerMesh[n]) { scene.remove(anglerMesh[n]); buildAngler(n); } if (localMade.has(e.who)) { scene.remove(localMade.get(e.who)); localMade.delete(e.who); } if (e.line) markCame(state, e.line); }
    else if (e.kind === 'left') continue;
    else if (e.kind === 'quiet') { lines.length = 0; hush(); }           // whatever was still being read out: you are there now
    else if (e.kind === 'say' && /^First ride/.test(e.chapter)) lesson(e);
    else if (e.kind === 'say' && !e.now && e.chapter && e.chapter !== 'Side quest' && (e.who || onStep(e.goal))) nextStep(e);
    else if (e.kind === 'say') {
      const who = e.who || e.chapter || (/^[^“]{1,30}: “/.test(e.text) ? '' : 'Story'), more = { mission: !!e.chapter && !/^(The end|Dana’s bench|Sunday|B flat)$/.test(e.chapter), chapter: e.chapter, spoken: !!e.who };   // two people overheard (repairs.js) have no card
      if (e.now) answer(who, who ? e.goal : '', e.text, 11, null, false, more); else mission(who, e.goal, e.text, more);
    }
    else if (e.kind === 'page') {
      afterScene(() => music.cue('mended'));
      if (e.book) markCame(state, e.book); else markMended(state, e.order);
      if (e.text) speak(`Page ${e.n} of the logbook`, e.text, `Working again: ${e.on}`, 10, null, true); else speak(e.order, 'Working again', e.on, 7);
    }
    else if (e.kind === 'leaf') { markCame(state, 'Found a page.'); answer('A page of the logbook', e.order, `“${e.text}”`, 14, null, true); }
    else if (e.kind === 'paper') afterScene(() => answer(e.head, e.goal, e.text, 14, null, true));
    else if (e.kind === 'notice') toast(e.text, 6);
    else if (e.kind === 'find') found(e.name, e.note);
    else if (e.kind === 'refit') refit();
    else if (e.kind === 'parts') setTimeout(() => { if (!workshop.isOpen()) openParts('bike'); });      // after this frame's button is let be
    else if (e.kind === 'reveal') fog.reveal(e.x, e.z, e.r);
    else if (e.kind === 'tip') {                          // the nearest box not opened or told of yet
      const known = new Set([...state.found, ...state.revealed]), i = boxes.untold({ found: [...known], revealed: [] }, e.x, e.z)[0]?.i;
      if (i !== undefined) { boxes.reveal(state, i); (state.tips ??= []).push({ i, who: e.who, title: e.title }); }
    }
    else if (e.kind === 'mend') { world.mendCrossing(e.crossing); gapBridges.show(e.crossing, 1); minimap.bridges(); }
    else if (e.kind === 'van') afterScene(() => toast('Bev’s van is here, and it’s going back your way.', 6));
    else if (e.kind === 'lamp') { sound.pickup(); toast('The lamp comes on.', 2.5); }
    else if (e.kind === 'clunk') sound.axe();
    else if (e.kind === 'ring') { if (!sceneHolds()) sound.bell(1500); }
    else if (e.kind === 'board') toast(`New on the board: ${e.names.join(', ')}.`, 5);
    else if (e.kind === 'train') ghostTrain.call(1);
    else afterScene(() => { toast(`${e.kind === 'challenge' ? 'Challenge' : e.kind === 'side' ? 'Side quest done' : 'Done'}: ${e.goal}${e.pay ? ` +${e.pay} caps` : ''}`); if (e.pay) sound.caps(); });
  }
  if (list.length) { missionsAt = -1; save(); }
}
let wrenSeat = null;
// The 4:10: due the first evening the path lamps are lit, or when the signal goes green if that comes sooner. It waits until you have
// stopped or are only rolling, and is seen once.
function trainDue(dt) {
  if (coach && !cutscene.on() && !moments?.on()) coach.visible = repairs.fixed(state, 'signal');      // no train comes in while the signal is red
  if (!repairs.on(state) || state.work.train) return;
  if (!ghostTrain.due() && world.REPAIRS && state.settings.daynight && repairs.fixed(state, 'lamps') && state.clock > 15 && daylight().elev < 0.12) ghostTrain.call(1);
  if (!ghostTrain.due() && repairs.CHAPTER.train?.due?.(state)) ghostTrain.call(1);
  if (!ghostTrain.waiting(dt, sceneFree() && !cutscene.due() && !speaking && !speech && !lines.length && (activities.standing() || Math.hypot(bike.vx, bike.vz) < 3))) return;
  state.work.train = true; save();
  const q = repairs.CHAPTER.train ?? { who: 'Hal', goal: 'About that train', text: '“That\u2019s the 4:10. It\u2019s not ours.”' };
  const says = () => { sceneOver(); speak(q.who, q.goal, q.text, 7); if (MAP_ID === 'tutorial') caseWait = 2.5; };
  if (party.riding()) says(); else cutscene.play('train', says);
}
// The suitcase off the back of it (suitcase.js, caseMoment.js): the scene follows the train on Little Ringham; a story game that is past that evening finds the case at any station.
let caseWait = 0, casePlays = null;    // casePlays: the told stories' lists of parts, fetched the first time the case is opened
function caseDue(dt) {
  if (!(caseWait > 0) || suitcase.has(state) || !moments || party.riding()) return;
  if (sceneFree() && !sceneHolds() && !speaking && !speech && !lines.length && (caseWait -= dt) <= 0) { caseWait = 0; caseFalls(); }
}
const caseCard = () => speak('The suitcase', 'Nine things to take back', 'The 4:10 stops for you now, at any station. Look in the case there, and pick a thing.', 9);
function caseFalls() { suitcase.pickUp(state); save(); if (coach) coach.visible = false; moments.play('case', () => { sceneOver(); caseCard(); }); }
// In a story game that is past Little Ringham without it, it stands on the platform of whichever island you are on.
const caseWaits = () => !SECOND && !!STATION && inStory(state) && !suitcase.has(state) && !party.riding() && (MAP_ID === 'tutorial' ? !!state.work?.train && !(caseWait > 0) && !moments?.on() : (state.chapter ?? 1) > 1);
let caseLying = null;
function caseLies() {
  const on = caseWaits();
  if (!on) { if (caseLying?.root) caseLying.root.visible = false; return; }
  if (!caseLying) { caseLying = {}; import('./caseThings.js').then(m => { const { root } = m.suitcase(), f = STATION.facing, x = STATION.x + Math.cos(f) * 2.6 + Math.sin(f) * 2.2, z = STATION.z - Math.sin(f) * 2.6 + Math.cos(f) * 2.2; root.position.set(x, world.height(x, z), z); root.rotation.y = f + 0.5; root.traverse(o => { o.castShadow = true; }); scene.add(root); caseLying.root = root; }); }
  else if (caseLying.root) caseLying.root.visible = true;
}
async function openCase() {
  if (!suitcase.has(state)) { if (moments && MAP_ID === 'tutorial') return caseFalls(); suitcase.pickUp(state); save(); sound.pickup(); return caseCard(); }
  casePlays ??= await import('./second/story.js');
  const rows = suitcase.inside(state, id => casePlays.told(id)).map(r => ({ label: r.part ? r.label : r.yours ? `✓ ${r.label}` : `🔒 ${r.label}`, note: r.note, go() { if (r.part) ride410(r); } }));
  if (state.suitcase.song) rows.unshift({ label: songOn ? 'Turn the radio off' : 'Put Jo’s song on', note: 'It came home with you from 1974', go() { songOn = !songOn; songAt = 0; } });
  activities.menu('The suitcase', rows);
}
// Off on the 4:10, into a chapter of a told story (maps.js VISIT), and back to this platform when it is over.
function ride410(r) {
  save(); sound.horn(0.4, 1.3);
  const black = Object.assign(document.createElement('div'), { style: 'position:fixed;inset:0;background:#000;z-index:99;opacity:0;transition:opacity 1s' }); document.body.append(black); void black.offsetWidth; black.style.opacity = 1;
  setTimeout(() => goVisit({ story: r.story, part: r.part, thing: r.id, from: location.search }), 1100);
}
let songOn = false, songAt = 0;
function songNow(dt) {
  if (!songOn) return;
  const was = songAt; songAt += dt / suitcase.BEAT;
  for (const [at, hz] of suitcase.SONG) if (at >= was && at < songAt) { sound.tone({ type: 'triangle', freq: hz, to: hz, len: 0.75, vol: 0.035 }); sound.tone({ type: 'sine', freq: hz / 2, to: hz / 2, len: 0.9, vol: 0.02 }); }
  if (songAt > 35) songAt = 0;
}
// Cutscenes (cutscene.js, scenes.js; Finn, 2026-12-22: "make little cutscenes for it"). While one is on or about to be, whatever anyone has to say
// waits its turn. A good moment for one: riding or standing about, wheels on the ground, nothing else going on.
// The crews of High Flange (crews.js, longroad.js): in a story game, by yourself.
const crewsHere = () => !SECOND && (state.roam || inStory(state)) && !party.riding() && hobbies.CREWS.some(c => c.map === MAP_ID);
let longRoad = null;
let moments = null;                    // the scenes you play when something is mended (moments.js)
const cupsHome = () => { if (moments && MAP_ID !== 'tutorial') bringCups(state, moments.has, MAP_ID); };   // whoever you had tea with elsewhere: their cup is in the shed when you are next home
const unmounted = () => !sprint && !crash && !skiing.on() && !skating.on() && !horseback.on() && !liftRide.on() && !trains.on() && !metro.on() && !flying.on() && !boating.on() && !motoring.on() && !cozy?.on() && !homeDays?.on() && !photo.busy();   // nothing going on but riding or walking
const sceneFree = () => (activities.standing() ? activities.onFoot() : !activities.busy() && bike.grounded) && unmounted();
const sceneHolds = () => cutscene.on() || cutscene.due() || !!moments?.due(), toldAfter = [];
const afterScene = f => { if (sceneHolds()) toldAfter.push(f); else f(); };
// A thing mended: a few seconds of it going again (running.js), and then the scene you play about it.
function mendedScene(id) {
  const go = () => moments.play(id, id === 'signal' ? () => cutscene.play('signal', sceneOver) : sceneOver);
  if (cutscene.has(`run.${id}`)) cutscene.play(`run.${id}`, go, false, () => moments.stage?.S.dark >= 1); else go();
}
function sceneOver() { for (const f of toldAfter.splice(0)) f(); nextLine(); }
let sceneRode = false, sceneHid = [], swallow = null;
// The game's own figures of the people in a scene are put away meanwhile, or there would be two of them. null: all back.
function hideFolk(names) {
  for (const o of sceneHid) o.visible = true;
  sceneHid = names ? [...(names.includes('Hal') ? [yards[0]?.keeper] : []), ...folks.map(f => f?.who).filter(w => w && names.includes(w.name)).map(w => w.me), ...anglerMesh.filter(m => names.includes(m?.userData.who?.name))].filter(o => o?.visible) : [];
  for (const o of sceneHid) o.visible = false;
  sceneNames = names; for (const [key, g] of localMade) if (g.userData.away = !!(names?.includes(g.userData.who?.name) || names?.includes(key))) g.visible = false;   // the locals are shown again every frame
}
// What the clock says when the sun is where it is at `hour` (6 at sunrise, 18 at sunset), this month.
const clockFor = hour => Array.from({ length: 240 }, (_, i) => i / 10).reduce((a, c) => Math.abs(sunHour(c, state.year) - hour) < Math.abs(sunHour(a, state.year) - hour) ? c : a);
// The station's train, d meters short of its place (null: none), for a scene.
function trainAt(d) { if (!coach) return; coach.visible = d !== null; if (d !== null) coach.position.set(Math.cos(STATION.facing) * d, 0, -Math.sin(STATION.facing) * d); }
const cutscene = createCutscene({ scene, camera, from: {
  sound, show: repairMesh.show, keeper: () => buildKeeper(APRONS[0], false), here: () => here(), done: () => state.work?.done.length ?? 1, kits: () => repairs.kits(state), night: () => daylight().day < 0.45, tide: k => { sceneTide = k; },
  you(q) {                                             // you on your bike, for the camera only: null puts it back where it is
    if (!q) { if (sceneRode) poseBike(bikeMesh, bike, false, 0.02); sceneRode = false; return; }
    sceneRode = true;
    poseBike(bikeMesh, { ...bike, vx: 0, vz: 0, lean: 0, pitch: 0, wheelie: 0, foot: 0, onStand: false, stand: 0, ...q, vx: Math.sin(q.heading) * (q.v || 0), vz: Math.cos(q.heading) * (q.v || 0), crank: (sceneCrank += (q.pedal ? 0.13 : 0)) }, !!q.pedal, 0.016);
  },
  train: trainAt,
  ghost: t => ghostTrain.frame(t),
  draw: stageDraw, rail: q => trains.stage(q),
  hide: hideFolk,
  sun(hour) { sceneClock = hour === null ? null : clockFor(hour); },
  set(on) {
    document.body.classList.toggle('watching', on);
    promptEl.classList.remove('show');
    tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
    if (on) { putBack(); return; }
    firstFrame = true;
    if (activities.standing()) activities.hush();
    const v = Math.hypot(bike.vx, bike.vz);              // you come out of it rolling, not flat out at a tree you had forgotten
    if (v > 2.5) { bike.vx *= 2.5 / v; bike.vz *= 2.5 / v; }
  },
  view(x, y, z, dt) { skyNow(dt, 0); lightAt(x, y, z); },
  land: () => updateTiles(sun.target.position.x, sun.target.position.z, 60),      // true while the land round the camera is still being made
} });
let sceneCrank = 0;
window.cutscene = cutscene;
// Watching one again, from the settings (Finn, 2026-12-24: "a cutscene replay feature in settings for ones you've seen"): this island's, once what they show is
// done, and those of Second Best Day Ever (second/pick.js). Gives what plays the one picked, or nothing.
function scenesHere() {
  if (SECOND || state.roam || !repairs.on(state)) return [];
  const w = state.work;
  return [['arrive', 'The way in', true], ...orders().filter(o => o.done).map(o => [o.id, o.name, true]), ['drawer', 'The drawer', w.drawer], ['train', 'The 4:10', w.train]].filter(q => q[2] && cutscene.has(q[0]));
}
async function watchAgain() {
  const here = scenesHere(), to = SECOND ? 'story' : 'game';
  for (;;) {
    const which = !here.length ? 1 : !storySeen().length ? 0 : await choose('Watch a scene again', '', [[MAPS[MAP_ID].name, 'The cutscenes you have seen on this island'], ['Second Best Day Ever', 'Any scene you have seen of it'], ['Back']], '', { back: 2 });
    if (which === 2) return null;
    if (which === 1) await pickScene(to);
    else {
      const i = await choose(MAPS[MAP_ID].name, '', [...here.map(q => [q[1]]), ['Back']], '', { back: here.length });
      if (here[i]) return () => { if (sceneFree()) cutscene.play(here[i][0], sceneOver, true); else toast('Finish what you are doing first, then watch it.', 4); };
    }
    if (!here.length || !storySeen().length) return null;
  }
}
function sceneFrame(dt, now) {
  world.feetAt(null);                                  // a bridge is there to be stood on, whatever is under the bike
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  sound.quiet();
  setHead(true);
  const me = activities.walker(), eye = camera.position, near = o => Math.hypot(o.x - eye.x, o.z - eye.z) < 2.4;
  cutscene.frame(dt);
  const bikeWas = bikeMesh.visible, meWas = me?.visible, pinWas = storyPin.visible;    // whoever stands in the camera's way is not drawn, nor the pin
  storyPin.visible = false;
  if (near(bikeMesh.position)) bikeMesh.visible = false;
  if (me && (near(me.position) || footFirst(state.settings) || repairMesh.show.wren)) me.visible = false;   // (by Wren you are drawn with a rod: wrenMesh.js)
  moveChairs(now);
  activities.golfTick(dt);                             // the windmills
  renderer.render(scene, camera);
  bikeMesh.visible = bikeWas; storyPin.visible = pinWas; if (me) me.visible = meWas;
}
// Any key or touch skips one, and does nothing else (a controller's buttons: readPad). Held down, it is not a press of the game's after either.
addEventListener('keydown', e => {
  if (swallow === e.code && e.repeat) { e.preventDefault(); return e.stopImmediatePropagation(); }
  if (!cutscene.on() || /^F\d/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
  sound.start();
  e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat) { swallow = e.code; cutscene.skip(); }
}, true);
addEventListener('keyup', e => { if (swallow === e.code) swallow = null; }, true);
addEventListener('pointerdown', e => { if (!cutscene.on()) return; sound.start(); e.preventDefault(); e.stopImmediatePropagation(); cutscene.skip(); }, true);
// What walking shares with riding: the ground drawn round you, the shed, what you carry left at a workshop or home, the story and
// the tours, the objective line and its pin (they used to wait for you to get back on).
let footWas = null;               // where you stood the frame before, for how fast you walk
function footHud(dt, now) {
  const w = activities.standing();
  if (!w) return;
  updateTiles(w.x, w.z);
  updateShed();
  leaveLoad(dt, w.x, w.z);
  storyFrame(dt, { x: w.x, z: w.z, vx: 0, vz: 0, grounded: !activities.para() });
  { const o = footWas ?? w, k = dt > 0 && Math.hypot(w.x - o.x, w.z - o.z) < 1 ? 1 / dt : 0; ridesFrame(dt, { x: w.x, z: w.z, vx: (w.x - o.x) * k, vz: (w.z - o.z) * k }, false); footWas = { x: w.x, z: w.z }; }
  boxMesh.frame(dt, now, camera.position.x, camera.position.z);
  goalFrame(now);
  // Your caps and the time go on: they stood still at what they were when you got off (seen 2026-12-26).
  info.textContent = `${BARE ? '' : `${dateName(state.year)}${state.settings.daynight ? ` ${timeOfDay()}` : ''} · `}${state.caps} caps`;      // (Story mode says it as you arrive: year/when.js)
}
function footWorld(dt, now) {
  const w = activities.standing();
  if (!w) return animals.ride();
  critters.frame(dt, now);
  chickens.frame(dt, now); livestock.frame(dt, now, w); legends.frame(dt, now, { x: w.x, z: w.z });
  birdFrame(dt, activities.walker());
  animals.frame(dt, now); catRounds?.frame(dt);
  groupFrame(dt);
  meetups.frame(dt, now);
  hubFrame(dt, now);
  questFrame(dt);
  riderEvents(riders.step(dt, { x: w.x, z: w.z, v: 0, heading: w.yaw }));
  drawRiders(dt);
  postFrame(dt);
  crewFrame(dt, now);
  buildNear(w.x, w.z);
  if (activities.para()) fog.step(w.x, w.z);          // up under the paraglider, what lies below is out of reach
  else collect(w.x, w.z, 0);
}
// Workshop yards, anglers and people by the trails, built as you come near (riding or walking) and turning to watch you.
function buildNear(px, pz) {
  const now = performance.now();
  standDt = Math.min(0.1, (now - standAt) / 1000); standAt = now;
  const afoot = activities.standing(), k = afoot && standDt > 0 ? 1 / standDt : 0;       // how fast you are going, on foot or not: they wave at somebody quick
  Object.assign(goingYou, { v: afoot ? Math.min(12, Math.hypot(px - goingYou.x, pz - goingYou.z) * k) : Math.hypot(bike.vx, bike.vz), x: px, z: pz });
  goingAbout.frame(standDt, goingYou);
  // Workshop yards appear as the rider nears; the shopkeeper turns to watch the bike go by.
  world.WORKSHOPS.forEach((w, i) => {
    if (w.late) return;                                   // trading.js puts those up
    const far = Math.hypot(w.x - px, w.z - pz);
    if (far < 160) yards[i] ??= { job: buildYard(i) };
    if (yards[i]?.job) yards[i] = (far < 40 ? { value: wholly(yards[i].job) } : some(yards[i].job))?.value ?? yards[i];
    if (far < 160 && yards[i]?.who) { standing(yards[i].who, px, pz); if (second?.keeper !== undefined) yards[i].keeper.visible = second.keeper !== i; }      // (a story's own Dana may be stood there: year/firstbike.js)
  });
  // People by the trails turn to watch a bike come close. Pete's saddlebag is picked up by riding over it.
  walkedOff(px, pz);
  ANGLERS.forEach((a, k) => {
    const far = Math.hypot(a.x - px, a.z - pz);
    if (far < 160 && !anglerMesh[k]) buildAngler(k);
    if (anglerMesh[k]) { anglerMesh[k].visible = far < 200; if (far < 160) standing(anglerMesh[k].userData.who, px, pz); }
  });
  PEOPLE.forEach((p, k) => {
    const far = Math.hypot(p.x - px, p.z - pz);
    if (far < 160 && !folks[k]) { if (far < 40) buildFolk(k); else { const s = some(folkJobs[k] ??= folkSteps(k)); if (s) { folks[k] = s.value; folkJobs[k] = null; } } }
    if (far < 160 && folks[k]) standing(folks[k].who, px, pz);
  });
  buildLocal(px, pz);
  walkStudents(px, pz);
}
// The students about Harvard Square (students.js has where they are): made one a frame as they are first wanted, and drawn from then on wherever they turn up.
// `students.off` hides them, for a scene that wants the place to itself.
const students = window.students = world.CITY ? createStudents({ CITY: world.CITY, blocked: world.blocked }) : null, studentMesh = [], squareLife = window.squareLife = world.CITY ? createSquareLife({ scene, world, sound }) : null;
function walkStudents(px, pz) {
  if (!students) return;
  const L = lookHere, fair = !state.weather.raining && !(L.snow > 0.1), you = { x: px, z: pz, vx: activities.standing() ? 0 : bike.vx, vz: activities.standing() ? 0 : bike.vz };
  squareLife.frame(standDt, { x: px, z: pz, v: Math.hypot(you.vx, you.vz), hour: hourNow(), fair, ice: frozenNow(L), snow: L.snow, yaw: activities.standing() ? activities.camYaw() : riding.yaw, hide: !!students.off });   // the band, the rowers, the turkeys
  let made = false;
  for (const s of students.step(standDt, you, hourNow(), fair)) {
    const here = s.placed && !students.off; let me = studentMesh[s.i];
    if (!me && here && !made) { made = true; me = studentMesh[s.i] = person(s.wears); scene.add(me); }
    if (!me) continue;
    me.visible = here; me.castShadow = s.off < 26;
    if (here) live(me, standDt, { x: s.x, y: world.height(s.x, s.z), z: s.z, face: s.face, look: s.near ? [px, eyeY(px, pz), pz] : null, talk: s.talk, sit: s.sit });
  }
}
function collect(px, pz, v, marks = []) {
  for (const b of boxes.BOXES) {        // the boxes near by not opened yet are on the minimap, and the locked ones once you know of them
    const far = Math.hypot(b.x - px, b.z - pz);
    if (far < (b.kind === 'iced' ? world.ICED_SEEN : boxes.SEEN) && !b.lock && !boxes.emptied(state, b)) marks.push({ x: b.x, z: b.z, color: boxes.colour(state, b) });
  }
  for (const p of showDrops()) if (Math.hypot(p.x - px, p.z - pz) < boxes.SEEN) marks.push({ x: p.x, z: p.z, color: p.tint });
  if (bagMesh?.parent && Math.hypot(BAG.x - px, BAG.z - pz) < 2.6) {
    scene.remove(bagMesh);
    state.pete = 'carried';
    found("Pete's saddlebag", 'Take it back to Pete, by the start of the sprint');
    sound.pickup();
    save();
  }
  fog.step(px, pz);   // the full map's fog clears round where the bike goes

  // Workshops: hidden ones are discovered by riding up to them.
  const at = nearWorkshop(px, pz);
  if (at >= 0 && !state.known.includes(at)) { state.known.push(at); save(); toast(`Discovered a hidden workshop: ${world.WORKSHOPS[at].name}`, 6); sound.pickup(); }
  // Caps on the trail, and cairns on the summits.
  world.CAPS.forEach(([x, z], i) => {
    if (Math.abs(x - px) > 1.8 || Math.abs(z - pz) > 1.8 || state.capsGot.includes(i)) return;
    state.capsGot.push(i);
    state.caps++;
    hideCap(i);
    sound.caps();
    save();
  });
  // Litter: ride or walk over it, not too fast, to pick it up. A cap for every fifth piece, more for the lot; a can
  // goes in the bag as an empty to shoot at.
  world.LITTER.forEach((l, i) => {
    if (Math.abs(l.x - px) > 40 || Math.abs(l.z - pz) > 40 || state.litter.includes(i)) return;
    marks.push({ x: l.x, z: l.z, color: '#9ca3af' });
    if (Math.hypot(l.x - px, l.z - pz) > 1.6 || v > 5) return;
    state.litter.push(i);
    litter[i].visible = false;
    activities.reachDown();
    const n = state.litter.length, all = n === world.LITTER.length, pay = (n % world.LITTER_EVERY === 0 ? 1 : 0) + (all ? world.LITTER_SET : 0);
    if (l.kind === 'can') state.empties = (state.empties || 0) + 1;
    state.caps += pay;
    toast(`Picked up ${world.LITTER_KINDS[l.kind]} · ${n}/${world.LITTER.length}${all ? ', every last piece!' : ''}${pay ? ` · +${pay} cap${pay > 1 ? 's' : ''}` : ` · a cap every ${world.LITTER_EVERY}`}${l.kind === 'can' ? ' · in the bag to shoot at' : ''}`, 3);
    pay ? sound.caps() : sound.pickup();
    save();
  });
  // And what a good time left behind, where a repair has brought someone (repairs.js): the same, and a cap when the spot is tidy.
  for (const l of repairs.rubbish(state)) if (Math.hypot(l.x - px, l.z - pz) < 1.6 && v < 5) {
    const tidy = repairs.pickUp(state, l);
    activities.reachDown();
    toast(`Picked up ${world.LITTER_KINDS[l.kind]}${tidy ? ' · that’s the last of it here · +1 cap' : ''}${l.kind === 'can' ? ' · in the bag to shoot at' : ''}`, 3);
    tidy ? sound.caps() : sound.pickup();
    save();
  }
  // Race plates on the trees: ride up to the trunk to take one down.
  world.PLATES.forEach((p, i) => {
    if (state.plates.includes(i)) return;
    const far = Math.hypot(p.x - px, p.z - pz);
    if (far < 60) marks.push({ x: p.x, z: p.z, color: '#f4f4f0' });
    if (far > 2.8) return;
    state.plates.push(i);
    plates[i].visible = false;
    const all = state.plates.length === world.PLATES.length, pay = world.PLATE_PAY + (all ? world.PLATE_SET : 0);
    state.caps += pay;
    found(`Race plate #${p.n}`, `${p.race} · ${state.plates.length} of ${world.PLATES.length} plates${all ? `, the whole set! +${pay} caps` : ` · +${pay} caps`}`);
    sound.caps();
    save();
  });
  world.SUMMITS.forEach((s, i) => {
    if (Math.hypot(s.x - px, s.z - pz) > 6 || state.summits.includes(i)) return;
    state.summits.push(i);
    earn(5, `Summit: ${US.feet(s.asl)} above sea level, near ${world.trailAt(s.x, s.z, 400) || 'nowhere in particular'} (${state.summits.length}/${world.SUMMITS.length}).`);
  });
}
// On foot (Finn, 2026-12-20: "you gotta be able to interact with shops etc from on foot"): walked up to a shopkeeper, someone by
// the trail, a rider broken down, a lift's bottom or mid station, the station, a Loop Line halt, a glider launch, the helipad or a
// canoe, ✕ does what Enter does there on the bike. What carries the bike (a lift, a train, the helicopter, a glider, a canoe)
// brings the bike to you first and puts you on it, as L2 held does, and then goes. `place` puts it ahead of getting on the bike.
// A bothy's door (Highland Isle): within 5 m of the spot just outside it.
const bothyAt = (x, z) => world.BOTHIES.find(b => Math.hypot(b.x - x, b.z - z) < 5);
// A motel's office door: a room till morning (slept through, whatever the hour, and clean), or just the shower.
const motelHere = () => Math.hypot(bike.vx, bike.vz) < 1.5 && motelAt(bike.x, bike.z);
function motelCard(m) {
  const pay = n => { if (state.caps < n) { toast(`${n} cap${n === 1 ? '' : 's'}, and you have ${state.caps}.`, 3); return false; } state.caps -= n; sound.pickup?.(); save(); return true; };
  const muddy = (state.dirt || 0) > 0.08;
  activities.menu(m.name, [
    { label: `A room till morning · ${m.price} caps`, note: "A hot shower, a real bed and a full night's sleep, your kit washed and dry by morning, coffee in the lobby", go: () => pay(m.price) && activities.room(m) },
    { label: `Just the shower · ${SHOWER_PRICE} cap`, note: muddy ? `You're ${state.dirt > 0.6 ? 'caked in mud' : state.dirt > 0.3 ? 'muddy' : 'a bit dusty'}: wash it off, kit and all` : "You're clean already", go: () => { if (!muddy) toast("You're clean already.", 3); else if (pay(SHOWER_PRICE)) { state.dirt = 0; save(); toast('Clean from top to toe.', 3); } } },
  ]);
}
// A stop by the trail (fills.js): something to eat or drink, help yourself, or a repair stand.
const PUBLIC = world.REPAIRS?.stand && { ...world.REPAIRS.stand, n: 'The public repair stand', fix: 1 };   // mended, the story's stand is a stop like any other
const stopHere = (x = bike.x, z = bike.z) => { const s = stopAt(x, z) ?? (PUBLIC && repairs.fixed(state, 'stand') && Math.hypot(PUBLIC.x - x, PUBLIC.z - z) < 4 ? PUBLIC : null) ?? repairs.stopNear(state, x, z); return s && stopOffer(state, s) ? s : null; };
function useStopHere(s) {
  const said = useStop(state, s);
  if (!said) return;
  if (s.fix) { bike.tune = tuneNow(); }
  sound.pickup(); toast(said, 5); save();
}
const storyRow = o => ({ label: o.words[0].toUpperCase() + o.words.slice(1), note: o.title, go: o.go });      // on a card, where a story wants more than one thing of you
function placeOnFoot(x, z) {
  const put = (name, say, go) => ({ name, say, place: true, go });
  const carried = (name, say, go) => put(name, say, () => { if (activities.bring()) go(); });   // the bike under you first, then off you go
  const pals = party.invite();
  if (pals) return put('Your friends', pals.label, pals.go);
  const wants = second?.offered(x, z) ?? [], [told] = wants;
  if (wants.length > 1 && told.side) return put('', [...new Set(wants.map(o => o.words))].slice(0, 2).join(' · '), () => activities.menu('Right here', wants.map(storyRow)));
  if (told) return put('', told.words, told.go);
  const hurried = hurry?.here(x, z)[0]; if (hurried) return put(hurried.name, hurried.say, hurried.go);
  const lent = townNights?.offered(x, z);              // the box of radios on the library steps
  if (lent) return put('', lent.words, lent.go);
  const taught = school?.offer(x, z);
  if (taught && !taught.again) return put(taught.name, taught.say, taught.go);
  const order = orderHere(x, z, true);
  if (order) return { ...put('A work order', order.label, () => doOrder(order)), wet: true };   // some of them are in the water
  const van = repairs.vanAt(state, x, z);
  if (van) return put('Bev’s van', 'get a lift back with Bev, bike and all', () => rideVan(van));
  const tiny = q => put('', q.label, () => smallThing(q)), close = repairs.smallFirst(state, x, z);
  if (close) return tiny(close);
  if (murphHere(x, z)) return put('Murph', 'hears a theory', hearMurph);
  const cosy = cozy?.here(x, z)[0] ?? gardens?.here(x, z)[0];
  if (cosy) return { ...put(cosy.name, cosy.say, cosy.go), shop: cosy.shop, shopSay: cosy.shopSay };
  if (HOBBY.top && Math.hypot(HOBBY.top.wall.x - x, HOBBY.top.wall.z - z) < 4 && boardShop(x, z)) return put('The board shop', 'looks at boards and wheels', () => boardCounter());
  const townie = (hobbyTowns ?? gapLine)?.here(x, z)[0];
  if (townie) return put(townie.name, townie.say, townie.go);
  const pins = bountyTown?.here(x, z)[0];
  if (pins) return put(pins.name, pins.say, pins.go);
  const host = modern?.here(x, z)[0];
  if (host) return put(host.name, host.say, host.go);
  const piece = sculpture?.here(x, z)[0];
  if (piece) return put(piece.name, piece.say, piece.go);
  const theirs = bikeAtHand(x, z);
  if (theirs) return put(theirs.whose, 'checks it out', () => checkOut(theirs.build, theirs.whose));
  const G = world.GARAGE;
  if (toHang(state).length && [G.door, G.shed.bench, G.shed.couch].some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 2.6)) return put('Home', `hangs ${legendNames()}`, hangUp);
  const w = talkTo(x, z), deal = dealAt(x, z), does = deal && `${deal.job ? 'picks' : 'hands'}${deal.label.slice(4)}`;
  if (benchAt(w)) return { ...put(world.WORKSHOPS[w].name, 'talks to Dana', () => activities.menu(world.WORKSHOPS[w].name, [
    deal && { label: deal.label[0].toUpperCase() + deal.label.slice(1), go: deal.go },
    !state.trouble && { label: `Talk to ${keeperName(w)}`, go: () => talkAtCounter(w) },
    { label: state.trouble ? `Get the ${troubleName(state.trouble)} sorted` : 'The shop', note: 'Parts, whole bikes and everything else', go: () => openParts('shop') }, { ...BENCH_ROW, go: danasBench }].filter(Boolean))), shop: () => openParts('shop') };
  if (deal) return { ...put(freight.placeOf(deal.id).name, does, deal.go), shop: deal.into, shopSay: 'Go into the shop' };
  if (w >= 0) return { ...put(world.WORKSHOPS[w].name, state.trouble ? `gets the ${troubleName(state.trouble)} sorted` : `talks to ${keeperName(w)}`, () => state.trouble ? openParts('shop') : talkAtCounter(w)), shop: () => openParts('shop') };
  const folk = nearFolk(x, z);
  if (folk) { const o = folkOffer(folk); return put(folk.name, o.says, o.go); }
  const o = stranger();
  if (o && Math.hypot(o.x - x, o.z - z) < 2.2) return put('Somebody', 'holds out what you picked', offerStranger);
  const down = riders.near(x, z, TALK + 1);
  if (down) return put(`${down.name}, broken down`, `helps ${down.name}`, () => helpMenu(down));
  const playing = riders.playing(x, z, 6);
  if (playing && canPlay(state, playing.at.venue)) return put(playing.name, `${PLAY[playing.at.venue]} them`, () => joinRider(playing));
  const qh = questHere(x, z);
  if (qh && qh.ride) return carried("Kai's hill climb", qh.label, qh.go);
  if (qh) return put('A favour', qh.label, qh.go);
  const float = !learning(state) && motoring.offer(x, z, activities.walker()?.position.y ?? 0, activities.camYaw());
  // In the water by a seaplane, swimming or wading (Finn, 2026-12-30: "you should be able to get in the seaplane from swimming"): it comes before climbing out, after a boat in arm's reach. There is no ground to
  // bring the bike to, so it is put straight aboard.
  const floatplane = (activities.walker()?.position.y ?? Infinity) < (pieceAt(x, z)?.y ?? -Infinity) - 0.1 && planes.near(x, z, undefined, true);
  if (floatplane && (!float || float.out)) return { ...put('The seaplane', 'climbs into the seaplane', () => { if (!activities.backToBike()) return; motoring.rest(); swimHoles.splash(x, pieceAt(x, z)?.y ?? 0, z, 0.35); sound.splash(); planes.start(floatplane); }), wet: true };
  if (float) return { ...put(float.name, float.say, float.go), wet: float.wet };
  const y = activities.walker()?.position.y, up = SECOND && !BARE ? null : horseback.reach(x, y ?? 0, z), nag = horseHere(x, z, y);
  if (up) return put(up.name, up.say, up.go);
  const play = mountGames?.offer(x, z); if (play) return put(play.name, play.say, play.go);
  if (nag) { const n = nagSays(nag); return put(nag.name, n.say, n.go); }
  const crew = meetups.here(x, z);
  if (crew) return put(crew.name, crew.label, crew.go);
  const lines = liftsNear(x, z), [line] = lines;
  if (lines.length > 1) return put(`The ${line.l.name}`, `rides it ${lines.every(o => o.i === line.i) ? 'to the stop you pick' : 'or another lift'}, bike and all`, () => activities.menu(`The ${line.l.name}`,
    lines.map(o => ({ label: liftRow(o, lines), note: o.note ?? 'Bike and all', go() { if (activities.bring()) rideLift(o); } }))));
  if (effieHere(x, z)) return put('Effie', 'asks Effie about the sheep', askEffie);
  const sky = skyplay.here(x, z);
  if (sky) return put(sky.name, sky.say, sky.go);
  const busStop = busHere(x, z);
  if (busStop) return put(`The ${busLine.NAME}`, 'takes it to another village, bike and all', () => takeBus(busStop));
  const over = carrierHere(x, z);
  if (over) return carried(over.c.n, `${over.c.says}, bike and all`, () => takeCarrier(over));
  if (line) return carried(`The ${line.l.name}`, `${line.l.boat ? 'takes' : 'rides'} it ${line.way}, bike and all`, () => rideLift(line));
  if (pondlife.turtleHere(x, z)) return put('Box turtle', 'carries it over the trail, the way it was headed', () => pondlife.carry());
  if (shopDog.here(x, z)) return put(`${DOG.name}, the shop dog`, 'gives a pat', () => shopDog.pat());
  const local = lastChair?.here(x, z);
  if (local) return put(local.name, local.label, local.go);
  const domino = dominoStreet?.offer(x, z);
  if (domino) return put('Domino Street', domino.say, domino.go);
  const job = trailJob(x, z, true);
  if (job) return put(JOBS[job.kind].verb[0].toUpperCase() + JOBS[job.kind].verb.slice(1), 'gets to work', () => workHere(job));
  if (TRAINS && Math.hypot(STATION.x - x, STATION.z - z) < BOARD) return carried(STATION.name, 'takes a train or ferry', trainCard);
  const under = metroHere(x, z);
  if (under) return carried(under.name, 'takes the metro', () => metroCard(under));
  const halt = LOOP.findIndex(h => Math.hypot(h.x - x, h.z - z) < 6);
  if (halt >= 0) return carried(`${LOOP[halt].name} halt`, 'takes the Loop Line', () => loopCard(halt));
  const far = farAt(x, z);
  if (far >= 0) return carried(FAR[far].name, FAR[far].kind === 'dock' ? `takes the ${farBoat(FAR[far])} off the island` : 'takes the helicopter off the island', () => farCard(far));
  const pad = flying.pad(), launch = flying.launches().find(l => Math.hypot(l.x - x, l.z - z) < 6);
  if (launch) return carried(`The ${launch.name} launch`, 'flies the hang glider', () => flying.here()?.go());
  if (flying.atPad(x, z) && flying.grounded()) return put(pad.name, flying.padSay(), flying.lookOver);
  if (flying.atPad(x, z) && skyplay.on()) return put('Bunty', skyplay.asks(), () => skyplay.meet(() => flying.heliCard(() => activities.bring())));
  if (flying.atPad(x, z)) return carried(pad.name, 'takes the helicopter up', () => flying.heliCard());
  const plane = planes.near(x, z);
  if (plane) return carried('The plane', 'flies it, bike and all', () => planes.start(plane));
  if (flying.nearParked(x, z)) return put('The helicopter', 'flies it, or sends it away', () => flying.parkedCard(() => activities.bring()));
  if (railbiking?.byBell(x, z)) return put('The quarry bell', 'rings it', railbiking.strike);
  const bothy = bothyAt(x, z);
  if (bothy) return put(bothy.n, 'stays the night', () => activities.bothy(bothy));
  const inn = motelAt(x, z, 3);
  if (inn) return put(inn.name, 'takes a room or a shower', () => motelCard(inn));
  const stop = stopHere(x, z);
  if (stop) return put(stop.n, stopOffer(state, stop), () => useStopHere(stop));
  const canoe = boating.launchHere(x, z);
  let ours = null; for (const o of [homeDays, stationLife]) o?.offers(x, z, (label, go, more) => { ours ??= { label, go, more }; });      // Homespoke's boat, table, huts and sleds (homeDays.js)
  if (ours) return carried(ours.more?.note ?? 'Here', `: ${ours.label}`, ours.go);
  if (canoe) return carried(`A canoe on ${canoe.name}`, 'takes it out', () => boating.takeCanoe(canoe));
  if (groupHere(x, z)) return put(gang.ride.name, `rides with ${gang.names}`, groupMenu);
  if (groupStopHere(x, z)) return put(`${gang.members[0].name} and the others`, `stops for ${gang.ride.stop === 'beer' ? 'a beer' : 'a coffee'}`, groupStop);
  const small = repairs.smallAt(state, x, z);
  if (small) return tiny(small);
  if (taught) return put(taught.name, taught.say, taught.go);
  if (school?.yardHere(x, z)) return put(BARE ? 'Your tree' : 'Your apple tree', 'looks it over', () => openTree(true));
  const box = boxHere(x, z, boxes.REACH);
  if (box?.shut) return put('', 'try the strongbox', box.go);
  const last = second?.last;                           // the story's own way out, when nothing else is here (outdoors.js D.last); by the bike the button gets on it
  if (last && Math.hypot(bike.x - x, bike.z - z) > 2.6) return put('', last.words, last.go);
  return null;
}
function hangDone(r, result) {
    if (meetups.following(r)) return;         // off down their favourite trail
    if (!r.at?.hub) riders.join(r, false);   // one at a hub stays there
    hungAt.set(r.id, performance.now());
    state.hung ??= {};
    let tip = '';
    if (!state.hung[r.id]) {
      state.hung[r.id] = true;
      const near = boxes.untold(state, bike.x, bike.z, 60, 700)[0];
      if (near) {                         // a tip: a ? on the maps, a mission of its own, and tracked at once (the star and the pin)
        boxes.reveal(state, near.i);
        (state.tips ??= []).push({ i: near.i, who: r.name });
        state.tracked = null;
        pickMission({ id: `tip:${near.i}`, at: { x: near.b.x, z: near.b.z } });
        tip = ` Oh, and there's a box ${near.b.n}, about ${US.said(near.d)} off, and I don't think anybody's been in it. I'll mark it for you.`;
        setTimeout(() => toast(`★ ${r.name}'s box is marked on your map, ${US.far(near.d)} ${compass(near.b.x - bike.x, near.b.z - bike.z)}. Follow the star.`, 6), 400);
      }
    }
    const line = result === 'chat' ? (Math.random() < 0.6 && rounds.line(r)) || (bringUp(state, week(state).n, r.id) ?? r.chat[Math.floor(Math.random() * r.chat.length)]) : ['Good to see you out here.', 'Right, better get going. Ride safe.', 'That hit the spot. See you round.'][Math.floor(Math.random() * 3)];
    speak(r.name, result === 'chat' ? `${r.name} stops for a chat` : 'See you out there', `“${line}${tip}”`, tip ? 10 : 7);
    save();
}
// ---- Favours and errands (quests.js; Finn, 2026-12-20, nine of the ten pitched): mostly asked for at the bar. The bar's card has
// what's going (a rumour for a beer, a part someone needs, a photo, a bike to lend, the sunset ride, the party run, Kai's hill climb,
// the lost-and-found board) and takes things handed in; out in the world a bonked rider waits on a summit, a lost kendama or disc
// lies by a trail, Kai waits at the foot of his climb. Each one on is a mission (Favours) with its place starred when picked.
const quests = () => questBook(state).on;
// Somebody you have done something for marks a box on your map (Finn, 2026-12-27: "people will mark them on your map"): the nearest nobody has told you of, not one you can already see.
function thanks(who) {
  const at = activities.standing() ?? bike, near = boxes.untold(state, at.x, at.z, 120, 1500)[0];
  if (!near) return;
  boxes.reveal(state, near.i);
  (state.tips ??= []).push({ i: near.i, who });
  setTimeout(() => toast(`${who} marked a box on your map: ${near.b.n}, ${US.far(near.d)} ${compass(near.b.x - at.x, near.b.z - at.z)}.`, 6), 4500);   // after what it paid
}
// A picture taken with the camera: a photo request it answers is paid.
function questShot(seen) {
  const q = onNow(state, 'photo');
  if (!q || !photoMatches(q.want, seen)) return;
  endQuest(state, q); thanks(q.who);
  setTimeout(() => { earn(PHOTO[q.want].pay, `Sent ${q.who} the picture of ${PHOTO[q.want].name}.`); speak(q.who, 'Photo request', '“That\'s the one. Going on the cover.”', 6); }, 1500);
}
const questRider = id => riders.riders.find(r => r.id === id);
const barHere = () => world.BAR && !sprint && Math.hypot(bike.vx, bike.vz) < 1.5 && Math.hypot(world.BAR.x - bike.x, world.BAR.z - bike.z) < 6;
const hourNow = () => daylight().h;
function questTrack(q, at) { state.tracked = null; pickMission({ id: `quest:${q.kind}`, at }); }
// Out of sight, a crowd rider stops somewhere (a summit) and waits there, off the bike: r.quest keeps the hubs and the group rides off them.
function waitAt(r, x, z, face, lie = true) {
  const bx = x + Math.cos(face) * 1.6, bz = z - Math.sin(face) * 1.6;
  riders.settle(r, { bike: [bx, bz], heading: face + Math.PI / 2, stand: [x, z], facing: face, lie });
  r.quest = true;
}
function letGo(r) { if (!r) return; r.quest = false; riders.leave(r, null); }
const freeCrowd = (avoid = [], far = 150) => riders.riders.filter(r => r.crowd && !r.at && !r.broken && !r.group && !r.race && !avoid.includes(r)
  && Math.hypot(r.x - bike.x, r.z - bike.z) > far);
// The legends (legends.js): one comes in sight, its picture is taken, and the picture is taken home and hung. Seen from wherever
// you are looking, in every mode, a few times a second.
const near2 = (a, b) => [a, b].filter(Boolean).join(' and ');
function legendMissions() {
  const out = [], wait = toHang(state), group = 'Legends';
  if (wait.length) out.push({ id: 'legend:home', group, title: `Hang ${wait.length > 2 ? `${wait.length} legends' photos` : `${near2(...wait.map(l => l.name))}'s photo${wait.length > 1 ? 's' : ''}`} at home`, note: `At your garage, any island's · ${wait.length * HANG_PAY} caps and a trophy${wait.length > 1 ? ' each' : ''}`, at: { x: world.GARAGE.x, z: world.GARAGE.z } });
  for (const { l, x, z } of legends.list) {
    const s = legendStage(state, l.id);
    if (s === 'seen') out.push({ id: `legend:${l.id}`, group, title: `Photograph ${l.name}`, note: `${l.what[0].toUpperCase() + l.what.slice(1)}, last seen near ${l.near ?? 'the trail'} · with the camera, on foot`, at: { x, z } });
    else if (!s) out.push({ id: `legend:${l.id}`, group, title: 'A rumour', note: `${l.rumour}${l.near ? ` Look near ${l.near}.` : ''}`, at: null });
  }
  return out;
}
let sinceLegends = 0;
const legendHints = new Set(), legendAt = new THREE.Vector3();
function legendsNow(dt) {
  if ((sinceLegends += dt) < 0.3) return;
  sinceLegends = 0;
  for (const s of legends.subjects()) {
    if (legendStage(state, s.id)) continue;
    const at = activities.standing() ?? bike, d = camera.position.distanceTo(legendAt.set(...s.at)), small = s.h < 0.6;
    if (d > (small ? 32 : 75)) {
      if (d < (small ? 90 : 170) && !legendHints.has(s.id)) { legendHints.add(s.id); toast(`There's a strange glow off to the ${compass(s.at[0] - at.x, s.at[2] - at.z)}.`, 5); }
      continue;
    }
    legendAt.project(camera);
    if (Math.abs(legendAt.x) > 0.95 || Math.abs(legendAt.y) > 0.95 || legendAt.z > 1 || !lineClear(world, camera.position.toArray(), s.at)) continue;
    const l = LEGEND[s.id];
    if (!seeLegend(state, l.id)) continue;
    speak('A legend', l.name, `${l.say} Get off the bike and take a photograph.`, 10);
    sound.aura(); music.cue('legend');
    missionsAt = -1;
    save();
  }
}
// A picture taken: a legend big enough in it is one to take home. True when it said something.
function legendShot(seen, thumb, photo) {
  const got = snapLegend(state, seen, thumb, photo, GOOD_FILL), far = seen.find(s => s.kind === 'legend' && s.fill < GOOD_FILL && !['shot', 'hung'].includes(legendStage(state, s.id)));
  missionsAt = -1;
  if (got.length) {
    for (const l of got) speak('A legend', `You got ${l.name}!`, `A real photograph of ${l.what}. Take it home and hang it up: your garage, on any island. It's a ◆ on the map.`, 9);
    sound.aura();
  } else if (far) toast(`${far.name} is too small in the picture to believe. Get closer, or zoom in.`, 4);
  return got.length > 0 || !!far;
}
const legendNames = () => { const w = toHang(state); return w.length > 2 ? `${w.length} photos of legends` : `the photo${w.length > 1 ? 's' : ''} of ${near2(...w.map(l => l.name))}`; };
function hangUp() {
  const { list, pay } = hangLegends(state), n = hungOnes(state).length;
  if (!list.length) return;
  earn(pay, `${list.length > 1 ? `${list.length} legends` : list[0].name} up on the wall`);
  speak('Home', list.length > 1 ? `${list.length} legends on the wall` : `${list[0].name}, on the wall`, n === LEGENDS.length ? `That is every legend there is, ${n} of ${n}, in gold frames. +${pay} caps, ${SET_PAY} of them for the set.`
    : `In a gold frame on the front of the garage, and on the wall inside. +${pay} caps. ${n} of ${LEGENDS.length} legends hung.`, 9);
  sound.aura(); sound.caps();
  legendPics();
  missionsAt = -1;
  save();
}
function questMissions() {
  const out = [];
  for (const q of quests()) {
    const m = { id: `quest:${q.kind}`, group: 'Favours' };
    if (q.kind === 'part') Object.assign(m, { title: `${q.who} needs ${q.name}`, note: `${spareOf(q) ? 'You have one: ' : ''}leave it with ${barkeep()} at ${world.BAR.name} · ${q.pay} caps`, at: { x: world.BAR.x, z: world.BAR.z } });
    if (q.kind === 'photo') Object.assign(m, { title: `A photo of ${PHOTO[q.want].name} for ${q.who}`, note: `With the camera, on foot (the bag's Camera tile) · ${PHOTO[q.want].pay} caps`, at: null });
    if (q.kind === 'lost') Object.assign(m, q.got ? { title: `Take ${q.who}'s ${q.what} back`, note: `To ${world.BAR.name} · ${QUEST_KINDS.lost.pay} caps`, at: { x: world.BAR.x, z: world.BAR.z } }
      : { title: `Find ${LOST[q.what]} for ${q.who}`, note: `Lost beside the ${q.trail}, about where the star is`, at: q.near });
    if (q.kind === 'party') Object.assign(m, q.got ? { title: `Take ${RUNS[q.run].name} to ${world.BAR.name}`, note: `Before the party starts at 21:00 · ${QUEST_KINDS.party.pay} caps`, at: { x: world.BAR.x, z: world.BAR.z } }
      : { title: `Pick up ${RUNS[q.run].name}`, note: `At ${RUNS[q.run].where()}, for the party tonight`, at: { x: RUNS[q.run].from().x, z: RUNS[q.run].from().z } });
    if (q.kind === 'bonk') Object.assign(m, { title: `Bring ${q.who} a snack`, note: `Bonked on the top, ${US.feet(q.asl)} · ${BONK_PAY} caps`, at: { x: q.x, z: q.z } });
    if (q.kind === 'sunset') Object.assign(m, { title: `Sunset ride with ${q.names}`, note: `Be on the top (${US.feet(q.asl)}) before ${hhmm(sunTimes(state.year).set)} · ${QUEST_KINDS.sunset.pay} caps`, at: { x: q.x, z: q.z } });
    if (q.kind === 'climb') Object.assign(m, q.going ? { title: 'Race Kai to the top!', note: `${US.feet(q.gain)} up`, at: { x: q.top.x, z: q.top.z } }
      : { title: "Kai's hill climb", note: `Meet Kai at the foot: ${US.far(q.len)}, ${US.feet(q.gain)} up to the top`, at: { x: q.pts[0][0], z: q.pts[0][1] } });
    if (m.title) out.push(m);
  }
  if (state.lent) out.push({ id: 'quest:lend', group: 'Favours', title: `${state.lent.who} has your ${state.lent.bike.name}`, note: `Back after another ${US.miles(Math.max(160, state.lent.back - (state.odo ?? 0)))} miles of riding`, at: null });
  return out;
}
// Dana's bench at the starting island's bike shop (lessons.js): how bikes work, for anyone who asks.
const BENCH_ROW = { label: 'Dana’s bench: how bikes work', note: 'Only if you’re curious' };
const benchAt = w => hasBench && world.WORKSHOPS[w]?.kind === 'shop';
function danasBench() {
  const list = bench(state), left = list.filter(l => l.state !== 'done').length;
  activities.menu(`Dana’s bench<div style="font-size:19px;opacity:.8;margin-top:4px">${left === list.length ? '“Pick anything. You can’t get it wrong for long.”' : left ? `${list.length - left} of ${list.length} learnt` : '“That’s all of it. Ask again whenever you like.”'}</div>`,
    list.map(l => ({ label: `${l.state === 'done' ? '✓ ' : ''}${l.name}`, note: l.state === 'on' ? 'You’re on it' : l.state !== 'done' && l.no || l.note, go() {
      if (l.q) askBench(l);
      else if (l.state === 'done') benchSays(l.name, l.learn);
      else if (l.no) benchSays(l.name, `${l.no}.`);
      else storyEvents(startJob(state, l.id, padSeen, touch.active));
    } })), { back: 'That’s enough for now' });
}
const benchCard = (head, text) => `${head}<div style="font:500 19px/1.45 system-ui;margin-top:8px;max-width:520px">${text}</div>`;
const benchSays = (head, text) => activities.menu(benchCard(head, text), [{ label: 'Something else', go: danasBench }], { back: 'Thanks, Dana' });
// A question, asked again with the reason after a wrong answer.
function askBench(l, no = '') {
  const list = answers(l);
  if (l.slot) wantPictures(list.map(a => `${a.slot}|${a.id}`));
  activities.menu(benchCard(l.q, no && `<span style="color:#fdba74">${no}</span>`), list.map(a => ({
    label: `${a.slot ? `<img data-bench="${a.slot}|${a.id}" alt="" style="width:64px;height:64px;border-radius:8px;vertical-align:middle;margin-right:10px;background:#e4e5e0">` : ''}${a.label}`, go() {
      if (!a.right) return askBench(l, `Not that one. ${a.label}: ${a.no.replace(/^./, c => c.toLowerCase())}.`);
      storyEvents(answered(state, l.id));
      benchSays(`That’s the one: ${a.label}`, l.learn);
    } })), { back: 'Back to the bench', up: danasBench });
}
// The parts' pictures on that card, drawn a few a frame just before the frame that covers them.
function benchPictures() {
  const imgs = document.querySelectorAll('img[data-bench]:not([src])');
  if (!imgs.length) return;
  drawSome();
  for (const img of imgs) { const src = picture(img.dataset.bench); if (src) img.src = src; }
}
const spareOf = q => q.kind === 'part' && questSpare(state, q.slot, q.id);
// The bar's card: things to hand in first, then what's going, then the crowd in the yard.
function barMenu() {
  const B = world.BAR, keep = barkeep(), opts = [], h = hourNow(), on = k => onNow(state, k);
  const p = on('part');
  if (p && spareOf(p)) opts.push({ label: `Leave the ${p.name} for ${p.who}`, note: `${keep} pays you ${p.pay} caps for it`, go() {
    loseSpare(state, p.slot, p.id); endQuest(state, p); thanks(p.who); earn(p.pay, `${p.who}'s ${p.name}, left behind the bar.`); } });
  const l = on('lost');
  if (l?.got) opts.push({ label: `Hand in ${l.who}'s ${l.what}`, note: `${QUEST_KINDS.lost.pay} caps from ${l.who}, left with ${keep}`, go() {
    endQuest(state, l); thanks(l.who); earn(QUEST_KINDS.lost.pay, `${l.who} gets the ${l.what} back.`); speak(l.who, 'Lost and found', '“You found it! I owe you one.”', 6); } });
  const pr = on('party');
  if (pr?.got) opts.push({ label: `Hand over ${RUNS[pr.run].name}`, note: `${QUEST_KINDS.party.pay} caps and two cold ones`, go() {
    endQuest(state, pr); thanks(barkeep()); addBeer(state, HOUSE_BEER, 2); earn(QUEST_KINDS.party.pay, `${RUNS[pr.run].name[0].toUpperCase()}${RUNS[pr.run].name.slice(1)}, just in time. Two beers on the house.`); sound.draught?.(); } });
  // A favour nobody can be sure of doing (a squirrel, a part no shop has, a thing in the grass) can be given up, so the next one gets asked.
  for (const [q, words] of [[p && !spareOf(p) && p, 'the part'], [on('photo'), 'the photo'], [l && !l.got && l, l?.what]]) if (q) opts.push({ label: `Tell ${q.who} you can't find ${q.kind === 'photo' ? PHOTO[q.want].name : words}`, note: 'Somebody will want something else before long', go() {
    endQuest(state, q, false); if (state.tracked === `quest:${q.kind}`) state.tracked = null; missionsAt = -1; speak(q.who, 'No harm done', '“Ah well. Thanks for looking.”', 5); save(); } });
  // What's going.
  if (ready(state, 'rumour')) {
    const i = rumour(state), beer = (state.beers || 0) > 0;
    if (i >= 0) opts.push({ label: beer ? `Buy ${keep} a beer for a rumour` : `Buy ${keep} a drink for a rumour (2 caps)`, note: 'Somebody always tells the bartender where the good stuff is', go() {
      if (beer) takeOne(state, 'beer', pickSnack(state, 'beer')); else if (state.caps < 2) return toast('Not enough caps.', 2); else { state.caps -= 2; sound.draught?.(); }
      const s = world.STASHES[i], r = world.rarity(s), d = Math.hypot(s.x - bike.x, s.z - bike.z);
      boxes.reveal(state, i);
      (state.tips ??= []).push({ i, who: keep, title: `${keep}'s rumour` });
      endQuest(state, { kind: 'rumour' });
      state.tracked = null; pickMission({ id: `tip:${i}`, at: { x: s.x, z: s.z } });
      mission(keep, 'A rumour', `“${r === 'legendary' ? "Fella in here last week swore there's a real grail frame in a box out there. Swore it." : r === 'rare' ? 'Heard somebody left something good out that way. Proper bits, not junk.' : 'There was talk of a box nobody has opened, out that way.'} About ${US.said(d)} ${compass(s.x - bike.x, s.z - bike.z)}. You didn't hear it from me.”`);
      save();
    } });
  }
  if (ready(state, 'part')) {
    const seed = Math.floor((state.odo ?? 0) / 1000), w = wantedPart(state, seed), who = someoneFor(state, 1), name = partName(w.slot, w.id);
    opts.push({ label: `${who} needs ${name}`, note: `${SLOTS[w.slot]} · ${w.pay} caps, more than any shop gives${questSpare(state, w.slot, w.id) ? ' · you have a spare one' : ''}`, go() {
      startQuest(state, { kind: 'part', who, slot: w.slot, id: w.id, name, pay: w.pay });
      mission(who, 'Find me a part', `“Mine went. Bring me ${name} and leave it with ${keep}. I'll make it worth your while.”`);
      save();
    } });
  }
  if (ready(state, 'photo')) {
    const seed = Math.floor((state.odo ?? 0) / 1000), want = photoWant(seed), who = someoneFor(state, 2);
    opts.push({ label: `${who} wants a photo of ${PHOTO[want].name}`, note: `Take it with the camera on foot · ${PHOTO[want].pay} caps`, go() {
      startQuest(state, { kind: 'photo', who, want });
      mission(who, 'A photo request', `“I'm making a little zine about round here. Get me a good picture of ${PHOTO[want].name}? Fill the frame.”`);
      save();
    } });
  }
  const kept = (state.garage ?? []).filter(b => whole(b));
  if (ready(state, 'lend') && !state.lent && kept.length) {
    const who = someoneFor(state, 3);
    opts.push({ label: `${who} wants to borrow a bike`, note: `One of your kept bikes for about ${US.miles(LEND_KM)} miles of your riding; it comes back with a gift`, go() {
      activities.menu(`Lend ${who} a bike`, kept.slice(-4).map(b => ({ label: `The ${b.name}`, note: `Kept in your garage, ${b.parts.length} parts`, go() {
        lend(state, state.garage.indexOf(b), who);
        speak(who, `Borrowing the ${b.name}`, '“Oh, she\'s lovely. I\'ll look after her, promise.”', 7);
        save();
      } })));
    } });
  }
  if (ready(state, 'sunset') && state.settings.daynight && h >= sunTimes(state.year).set - 6 && h < sunTimes(state.year).set - 0.6) {
    const minutes = minutesTo(h, sunTimes(state.year).set, state.year, state.settings), top = sunsetTop(minutes * 60 * 6);
    if (top) {
      const who = freeCrowd([], 0).slice(0, 2);
      if (who.length) opts.push({ label: `Sunset ride with ${sayNames(who.map(r => r.name))}`, note: `Up on the top, ${US.feet(top.asl)}, before the sun's down at ${hhmm(sunTimes(state.year).set)} · ${Math.round(minutes)} minutes`, go() {
        const q = startQuest(state, { kind: 'sunset', names: sayNames(who.map(r => r.name)), riders: who.map(r => r.id), x: top.x, z: top.z, asl: top.asl, placed: false });
        questTrack(q, { x: top.x, z: top.z });
        mission(who[0].name, 'Sunset ride', '“We\'re heading up to watch the sun go down. Meet you on the top?”');
        save();
      } });
    }
  }
  if (ready(state, 'party') && state.settings.daynight && state.partyTonight && h >= 15 && h < 20.8) {
    const run = Math.floor((state.odo ?? 0) / 700) % 2 ? 'speaker' : 'ice';
    if (RUNS[run].from()) opts.push({ label: run === 'ice' ? 'Party run: ice and a six-pack' : "Party run: the DJ's speaker", note: `From ${RUNS[run].where()}, back here before 21:00 · ${QUEST_KINDS.party.pay} caps`, go() {
      const q = startQuest(state, { kind: 'party', run, got: false });
      questTrack(q, { x: RUNS[run].from().x, z: RUNS[run].from().z });
      mission(keep, 'Party tonight', run === 'ice' ? '“We\'re out of ice and I can\'t leave the bar. Corner store, on the tab. Grab a six-pack too?”' : `“The DJ's speaker came in the post. Run over to ${RUNS[run].where()} and fetch it?”`);
      save();
    } });
  }
  if (ready(state, 'climb') && !riders.group()) {
    const c = climbOf(), kai = questRider('kai');
    if (c && kai) opts.push({ label: "Kai's hill climb", note: `Kai's at the bar: ${US.far(c.len)}, ${US.feet(c.gain)} up, first to the top · ${CLIMB_PAY[(state.quests.done.climbWon ?? 0) ? 1 : 0]} caps`, go() {
      riders.race(kai, c.pts, kaiWkg(state));
      const q = startQuest(state, { kind: 'climb', pts: c.pts, top: c.top, gain: c.gain, len: c.len, going: false, until: (state.odo ?? 0) + 6000 });
      questTrack(q, { x: c.pts[0][0], z: c.pts[0][1] });
      mission('Kai', 'Hill climb', `“You and me, up to the top. I'll see you at the bottom. Don't keep me waiting.”`);
      save();
    } });
  }
  if (ready(state, 'lost')) {
    const spot = lostSpot(Math.floor((state.odo ?? 0) / 500));
    if (spot) {
      const who = someoneFor(state, 4);
      opts.push({ label: `The board: “LOST: ${LOST[spot.what]}”`, note: `${who} dropped it somewhere beside the ${spot.trail} · ${QUEST_KINDS.lost.pay} caps reward`, go() {
        const q = startQuest(state, { kind: 'lost', who, ...spot, got: false });
        questTrack(q, spot.near);
        save();
      } });
    }
  }
  const folk = HUBS.filter(x => x.kind === 'bar' || x.kind === 'barfire' || x.kind === 'party' || x.kind === 'meet').find(x => hangouts.members(x).length);
  if (folk) opts.push({ label: folk.kind === 'meet' ? `${folk.name}, out in the yard` : folk.kind === 'party' && partyNow ? 'Join the party' : 'Out in the yard', note: `${hangouts.members(folk).map(r => r.name).slice(0, 3).join(', ')}${hangouts.members(folk).length > 3 ? ' and more' : ''}`, go() { hubMenu(folk); } });
  if (!opts.length) return toast(`${keep}: “Quiet one tonight. Nothing going.”`, 3);
  activities.menu(B.name, opts);
}
// Out in the world, every frame.
let questTick = 0, bonkIn = 480 + Math.random() * 480, lostMesh = null, climbGo = 0;
function questFrame(dt) {
  const v = Math.hypot(bike.vx, bike.vz), me = activities.standing() ?? { x: bike.x, z: bike.z }, h = hourNow();
  // A lent bike, back after its kilometres.
  if ((questTick -= dt) <= 0) {
    questTick = 1;
    const back = lentBack(state);
    if (back) { speak(back.who, `Your ${back.name} is back`, `“Brought her back to your garage. Rode like a dream. Here, ${back.gift}, for the loan.”`, 9); sound.pickup(); save(); }
  }
  // Someone bonks on a summit, now and then, while you ride.
  if (v > 1 && !onNow(state, 'bonk') && (bonkIn -= dt) <= 0) {
    bonkIn = 600 + Math.random() * 600;
    const top = bonkTop(bike.x, bike.z, Math.floor((state.odo ?? 0) / 100)), r = top && freeCrowd().find(o => Math.hypot(o.x - top.x, o.z - top.z) > 150);
    if (r && ready(state, 'bonk')) {
      const face = Math.atan2(top.x - bike.x, top.z - bike.z) + Math.PI;
      waitAt(r, top.x + 2, top.z + 1, face);
      const q = startQuest(state, { kind: 'bonk', who: r.name, rider: r.id, x: top.x, z: top.z, asl: top.asl, until: (state.odo ?? 0) + 6000 });
      if (!state.tracked && !(repairs.on(state) && repairs.current(state, bike))) questTrack(q, { x: top.x, z: top.z });   // a text: followed at once, unless you're following something or have a work order on
      speak(r.name, '📱 A text', `“Totally bonked on the top (${US.feet(top.asl)}). Legs gone. Got anything to eat?” ${compass(top.x - bike.x, top.z - bike.z)}, ${US.far(Math.hypot(top.x - bike.x, top.z - bike.z))}.`, 9);
      save();
    }
  }
  for (const q of [...quests()]) {
    if (q.kind === 'bonk' && ((state.odo ?? 0) > q.until || !questRider(q.rider)?.quest)) { letGo(questRider(q.rider)); endQuest(state, q, false); toast(`${q.who} got a lift down. Another time.`, 4); }
    if (q.kind === 'lost' && !q.got && Math.hypot(q.x - me.x, q.z - me.z) < 3 && v < 8) {
      q.got = true; sound.pickup(); toast(`Found ${LOST[q.what]}! Take it back to ${world.BAR.name}.`, 5);
      if (state.tracked === 'quest:lost') { state.tracked = null; pickMission({ id: 'quest:lost', at: { x: world.BAR.x, z: world.BAR.z } }); }
      save();
    }
    if (q.kind === 'party') {
      const from = RUNS[q.run].from();
      if (!q.got && from && Math.hypot(from.x - me.x, from.z - me.z) < 7 && v < 2) { q.got = true; sound.pickup(); toast(`Got ${RUNS[q.run].name}. Back to ${world.BAR.name}!`, 5); if (state.tracked === 'quest:party') { state.tracked = null; pickMission({ id: 'quest:party', at: { x: world.BAR.x, z: world.BAR.z } }); } save(); }
      if (!state.settings.daynight || (h >= 21.3 || h < 12)) { endQuest(state, q, false); toast(`Too late for the party run: ${barkeep()} sorted it.`, 4); }
    }
    if (q.kind === 'sunset') {
      const who = q.riders.map(questRider).filter(Boolean);
      // They're up there waiting by the time you could be: put there once you're well off.
      if (!q.placed && Math.hypot(q.x - bike.x, q.z - bike.z) > 160) { q.placed = true; who.forEach((r, k) => { if (!r.at && !r.group && !r.race) waitAt(r, q.x + 2.5 * (k ? -1 : 1), q.z + 2, Math.PI * 1.5, k === 1); }); }
      if (Math.hypot(q.x - me.x, q.z - me.z) < 18 && h < sunTimes(state.year).set + 0.1) {
        endQuest(state, q); earn(QUEST_KINDS.sunset.pay, 'Made it up for the sunset.');
        speak(who[0]?.name ?? 'Sunset', 'Sunset', '“Right on time. Look at that.”', 7);
        setTimeout(() => who.forEach(letGo), 90e3);
      } else if (h >= sunTimes(state.year).set + 0.25 || !state.settings.daynight) { endQuest(state, q, false); who.forEach(letGo); toast('The sun went down without you. Another evening.', 4); }
    }
    if (q.kind === 'climb') {
      const kai = questRider('kai'), foot = q.pts[0], end = q.pts[q.pts.length - 1];
      if (!kai || (!kai.race && !q.going) || (!q.going && (state.odo ?? 0) > q.until)) { if (kai?.race) riders.stopRace(kai); endQuest(state, q, false); if (kai) toast('Kai got bored of waiting and rode off.', 4); continue; }
      if (!q.going && climbGo > 0 && (climbGo -= dt) <= 0) { q.going = true; q.t = 0; riders.go(kai); toast('Go!', 1.5); sound.go?.(); }
      if (q.going && !q.over) {
        q.t += dt;
        if (Math.hypot(end[0] - bike.x, end[1] - bike.z) < 15) {
          q.over = true;
          const first = !(state.quests.done.climbWon > 0), pay = CLIMB_PAY[first ? 0 : 1];
          state.quests.done.climbWon = (state.quests.done.climbWon || 0) + 1;
          endQuest(state, q); thanks('Kai'); earn(pay, `You beat Kai up the hill in ${clock(q.t).slice(0, -2)}!`);
          speak('Kai', 'Hill climb', `“${first ? 'Huh. OK. Rematch. I\'m going to train.' : 'Again?! Right. Intervals tomorrow.'}”`, 7);
        }
      }
    }
  }
  // The lost thing, lying by the trail.
  const l = onNow(state, 'lost'), show = l && !l.got && Math.hypot(l.x - bike.x, l.z - bike.z) < 150;
  if (show && !lostMesh) {
    lostMesh = new THREE.Group();
    if (l.what === 'disc') lostMesh.add(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.02, 20), new THREE.MeshLambertMaterial({ color: 0xff5fa2 })));
    else {
      const wood = new THREE.MeshLambertMaterial({ color: 0xd6b37a }), ball = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshLambertMaterial({ color: 0x2f9e44 }));
      const ken = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), wood);
      ken.rotation.z = Math.PI / 2; ken.position.y = 0.02; ball.position.set(0.12, 0.03, 0.05);
      lostMesh.add(ken, ball);
    }
    lostMesh.scale.setScalar(1.6);                       // a touch big, so it can be spotted from the bike
    lostMesh.position.set(l.x, world.height(l.x, l.z) + 0.03, l.z);
    lostMesh.rotation.y = l.x;
    scene.add(lostMesh);
  } else if (!show && lostMesh) { scene.remove(lostMesh); lostMesh = null; }
}
window.quests = { bonkNow() { bonkIn = 0; }, menu: () => barMenu(), go: () => climbGo, here: () => questHere()?.label };   // for poking at from the console
// Kai's race ends with him at the top first: you lost.
function questRiderEvent(e) {
  if (e.kind !== 'race-done') return;
  const q = onNow(state, 'climb');
  if (!q || e.r.id !== 'kai' || q.over) { setTimeout(() => letGo(e.r), 20e3); return; }   // you beat him: he rides on from the top
  q.over = true;
  endQuest(state, q);
  speak('Kai', 'Hill climb', `“${clock(e.r.at.raced).slice(0, -2)}! Ha. Good effort though. Rematch any time, at the bar.”`, 7);
  setTimeout(() => letGo(e.r), 30e3);
  save();
}
// Things you can do by a quest's people: give a bonked rider a snack, start Kai's race.
function questHere(x = bike.x, z = bike.z) {
  const b = onNow(state, 'bonk'), r = b && questRider(b.rider);
  if (r?.at && Math.hypot(r.at.walk[0] - x, r.at.walk[1] - z) < 6 && Math.hypot(bike.vx, bike.vz) < 1.5) return { label: `give ${b.who} a snack`, go() {
    const id = pickSnack(state, 'snack');
    if (!id) return toast(`No snacks. The corner store and the shops sell them.`, 3);
    takeOne(state, 'snack', id);
    endQuest(state, b); thanks(b.who); earn(BONK_PAY, `${b.who} gets your ${SNACKS[id].name}.`);
    speak(b.who, 'Saved', '“Oh, you legend. Five minutes and I\'ll be good to ride down.”', 7);
    setTimeout(() => letGo(r), 40e3);
  } };
  const c = onNow(state, 'climb');
  if (c && !c.going && climbGo <= 0 && Math.hypot(c.pts[0][0] - x, c.pts[0][1] - z) < 14 && Math.hypot(bike.vx, bike.vz) < 1.5) return { label: 'race Kai up to the top', ride: true, go() { climbGo = 3; toast('3… 2… 1…', 2.8); } };
  if (c?.going && !c.over) return { label: 'give up the hill climb', go() { endQuest(state, c, false); c.over = true; const k = questRider('kai'); if (k?.race) riders.stopRace(k); else letGo(k); toast('Hill climb: given up.', 3); } };
  return null;
}
function helpMenu(r) {
  const can = helps(state, r.broken.need, r.wheel);
  if (!can.length) {
    const what = { flat: 'a spare tube, or patches and a tool roll', chain: 'a quick link and a tool roll, or a spare chain', tyre: `a spare ${r.wheel}" tire, or a patch to boot it`, loose: 'a tool roll' }[r.broken.need];
    return speak(r.name, 'Broken down', `“${NEEDS[r.broken.need].says}” You'd need ${what}. Workshops have them.`, 10);
  }
  activities.menu(`Help ${r.name}`, can.slice(0, 3).map(h => ({ label: h.label, note: h.note, go() {
    const { pay, extra } = help(state, h);
    riders.mend(r);
    let thanks = `Thanks! You're a lifesaver. Here, for your trouble.`;
    if (extra === 'beer') thanks += ' And have a beer on me.';
    if (extra === 'part') {                              // something from their saddlebag they've been meaning to get rid of
      const slots = ['grips', 'pedals', 'saddle', 'tyres', 'chain', 'brakeHousing', 'ringBolts', 'crankCaps'], slot = slots[Math.floor(Math.random() * slots.length)];
      const list = PARTS[slot].filter(q => q.id !== 'none' && !q.bling), part = list[Math.floor(Math.random() * list.length)], c = Math.round((0.5 + Math.random() * 0.3) * 100) / 100;
      take(slot, part.id, c);
      carryHome(state, slot, part.id);
      withSet(slot, part.id, c);
      thanks += ` And take this ${title(part)}, it's been rattling about in my bag.`;
    }
    speak(r.name, `Helped ${r.name}: +${pay} caps`, `“${thanks}”`, 8);
    sound.caps();
    save();
  } })).concat(theirBike(r)));
}
// The weather and the wind go on whether you ride or not (on foot too, Finn 2026-12-20: the rain froze in mid-air while walking).
let skyAsk = 0;
// What the season and the weather have put under the wheels: wet, snow, puddles or ice. The stories' own rides ask for it too (lendStage).
function underWheels(here) {
  const W = state.weather;
  bike.wet = Math.max(W.wet, year.mud);
  bike.kept = keptAt(here.x, here.z) ?? (skiing.combed(here.x, here.z) ? 'trail' : null);      // (the groomer packs the ski runs)
  bike.snow = snowAt(here.x, here.z, year.snow, W, bike.kept);
  bike.puddleIce = lookHere.frozen;
  bike.puddles = lookHere.frozen ? 0.7 * (1 - 0.7 * (W.powder || 0)) * (bike.kept ? 0.3 : 1) : W.puddles || 0;   // sanded where the crews go
}
function weatherNow(dt) {
  const W = state.weather, wetBefore = W.wet, puddlesBefore = W.puddles || 0;
  if (!W.raining && W.next !== undefined) W.next -= dt * (year.showers - 1);
  const turned = stepWeather(W, dt, { start: firstFrame && /rain/.test(location.search), when: whenItIs(state) });
  if (turned && !(turned === 'start' && year.snowing)) music.cue(turned === 'start' ? 'rain' : 'stopped');
  if (turned) toast(turned === 'start' ? (year.snowing ? `Snow is coming in: ${rainName(W.kind, true)}. Fresh powder is slow going until the plows and groomers are round: wide tires float on it.` : `Rain is coming in: ${rainName(W.kind)}. The trails will get slick: knobby tires help.`)
    : (year.snowing ? 'The snow has stopped.' : 'The rain has stopped. The trails will dry out.') + ({ fog: ' Fog is settling in.', clear: ' The sky is clearing.', grey: ' It stays grey.', broken: ' The sun is breaking through.', mackerel: ' A mackerel sky.' }[W.sky] ?? ''));
  const snowing = W.raining && year.snowing;
  if (snowing) W.wet = Math.max(0, wetBefore - dt / 300);   // snow doesn't soak the trails
  W.powder = Math.max(0, Math.min(1, (W.powder || 0) + dt * (snowing ? 1 / 120 : -1 / 600)));
  // The crews' ways (plows.js) carry a fraction of it: roads salted, gravel plowed, nearly every trail groomed. On foot, where you stand.
  stepFresh(W, dt, snowing);
  // Puddles don't fill with snow (it lies on them), and once the ponds freeze they are ice: slick patches in the
  // low spots of the trails, less of them showing under fresh powder.
  if (snowing) W.puddles = Math.max(0, puddlesBefore - dt / 900);
  underWheels(activities.standing() ?? bike);
  // Wind: one breeze over the map, gusting, sheltered in the woods and hollows, stronger on the tops.
  // How exposed the bike is changes only as it moves, so it is looked up every 2 m or so.
  state.wind ??= freshWind();
  stepWind(state.wind, dt, W.raining && !['passing', 'sun', 'drizzle'].includes(W.kind));
  if (!SECOND && state.settings.daynight && (skyAsk -= dt) <= 0) { skyAsk = 1; bigSky.decide(state, week(state).n, year.showers);   // is tonight a big one (bigsky.js)
    const S = state.clock > 12 ? bigSky.amount(state, week(state).n) : 0, k = state.bigsky?.kind;      // and those out riding stop to look at it: at the moon, the comet, the south's Milky Way, or between the sunset and the northern lights
    riders.gaze(S > 0.7 && !W.raining, bike, k === 'autumn' ? Math.atan2(moonDir.x, moonDir.z) : k === 'spring' ? Math.atan2(sunDir.x, sunDir.z) - 0.42 : k === 'summer' ? -0.35 : -2.3);
    const at = activities.walker()?.position ?? bike;
    skyPair(at.x, at.z);
    if (S > 0.5 && !W.raining) bigSky.watch(state, 1, riders.riders.filter(r => r.at?.gaze && Math.hypot(r.x - bike.x, r.z - bike.z) < 60).map(r => r.id)); }
}
// Rain and snow falling round the camera, eased in and out with the shower, and the rider's clothes wet by it.
// The drops and flakes stay put in the world as the camera moves (they used to ride along with it, so riding through the
// rain it never went past you) and go round again in a 40 m box about it; they blow with the wind, and a drop's streak
// leans the way it moves past you: with the wind, and back toward you as you ride into it.
const fallAt = new THREE.Vector3(), fallVel = new THREE.Vector3(), wrap = (v, half) => v - Math.floor((v + half) / (2 * half)) * 2 * half;
let fallFresh = false, skyIn = null;   // skyIn: how many seconds a scene's weather comes over in, in place of its own time
// Indoors, for a story's room: nothing falls inside this box, though it goes on outside its door (Finn, 2026-12-26: "It's raining inside"). x, z: its door or middle; face: out of it;
// w: half its width; front and back: how far it goes from there; top: its roof. null: no room.
function dryIn(room) {
  const at = (nx, ny, nz, x, y, z) => new THREE.Plane(new THREE.Vector3(nx, ny, nz), -(nx * x + ny * y + nz * z)), planes = room && (({ x, z, face = 0, w, front, back, top }) => {
    const s = Math.sin(face), c = Math.cos(face); return [at(0, 1, 0, 0, top, 0), at(s, 0, c, x + s * front, 0, z + c * front), at(-s, 0, -c, x - s * back, 0, z - c * back), at(c, 0, -s, x + c * w, 0, z - s * w), at(-c, 0, s, x - c * w, 0, z + s * w)];
  })(room);
  if (room) renderer.localClippingEnabled = true;
  for (const o of [rain, snowfall]) { const m = o.material; if (!m.clippingPlanes !== !planes) m.needsUpdate = true; m.clippingPlanes = planes; m.clipIntersection = !!planes; }
}
function fallNow(dt) {
  if (fallFresh) falling = rainHeavy(state.weather);   // a scene in other weather: what the last one had does not go on falling for half a minute
  falling += (rainHeavy(state.weather) - falling) * Math.min(1, dt / (skyIn ?? 8));
  { const W = state.weather, v = W.raining ? Math.max(rainHeavy(W), W.kind === 'drizzle' ? 0.6 : 0) * rainVeil(W) : 0; shower = fallFresh ? v : shower + (v - shower) * Math.min(1, dt / (skyIn ?? 8)); fallFresh = false; }
  tint(bikeMesh.userData.dyed ?? [], state.dirt || 0, year.snowing ? 0 : falling);   // mud and rain on the clothes
  rain.visible = falling > 0.02 && !year.snowing;
  snowfall.visible = falling > 0.02 && year.snowing && !gardens?.under && !lightworks?.under;
  const c = camera.position, jump = c.distanceTo(fallAt) > 30;   // a jump (fast travel, the train) starts the box afresh
  const dx = jump ? 0 : c.x - fallAt.x, dy = jump ? 0 : c.y - fallAt.y, dz = jump ? 0 : c.z - fallAt.z;
  fallAt.copy(c);
  if (dt > 0) fallVel.lerp(new THREE.Vector3(dx / dt, 0, dz / dt), Math.min(1, dt * 8));
  const [wx, wz] = bike.wind ?? [0, 0];
  if (snowfall.visible) {                    // flakes drift down at a metre a second, swaying, and go round again
    const P = snowGeo.attributes.position.array;
    for (let i = 0, j = 0; i < P.length; i += 3, j++) {
      snowSway[j] += dt * 1.3;
      P[i] = wrap(P[i] + (Math.sin(snowSway[j]) * 0.4 + 0.6 * wx) * dt - dx, 20);
      P[i + 2] = wrap(P[i + 2] + (Math.cos(snowSway[j] * 0.7) * 0.3 + 0.6 * wz) * dt - dz, 20);
      P[i + 1] = wrap(P[i + 1] - dt * 1.1 - dy - 10, 10) + 10;
    }
    snowGeo.setDrawRange(0, Math.ceil(SNOW_N * Math.min(1, 0.15 + 0.9 * falling)));
    snowGeo.attributes.position.needsUpdate = true;
    snowfall.position.set(c.x, c.y - 8, c.z);
    snowfall.material.opacity = Math.min(1, 0.35 + 0.65 * falling);
  }
  if (rain.visible) {
    const P = rainGeo.attributes.position.array, fall = dt * 14;
    const sx = (wx * 0.8 - fallVel.x) * 0.5 / 14, sz = (wz * 0.8 - fallVel.z) * 0.5 / 14;   // the streak: half a metre of fall, and what goes across meanwhile
    for (let i = 0; i < P.length; i += 6) {
      P[i] = wrap(P[i] + wx * 0.8 * dt - dx, 20); P[i + 2] = wrap(P[i + 2] + wz * 0.8 * dt - dz, 20);
      P[i + 1] = wrap(P[i + 1] - fall - dy - 10, 10) + 10;
      P[i + 3] = P[i] + sx; P[i + 4] = P[i + 1] - 0.5; P[i + 5] = P[i + 2] + sz;
    }
    for (const r of lightworks ? [...ROOFS, ...LIGHT_ROOFS] : ROOFS) {
      if (Math.hypot(r.a[0] - c.x, r.a[1] - c.z) > r.len + 30) continue;
      const s = Math.sin(r.heading), k = Math.cos(r.heading), top = Math.max(r.ya, r.yb) + 4.5 - (c.y - 8);
      for (let i = 0; i < P.length; i += 6) { const x = P[i] + c.x - r.a[0], z = P[i + 2] + c.z - r.a[1], u = x * s + z * k; if (P[i + 4] < top && u > -0.4 && u < r.len + 0.4 && Math.abs(x * k - z * s) < r.w / 2 + 0.5 && !(r.hole && Math.hypot(u - r.len / 2, x * k - z * s) < r.hole)) { P[i + 3] = P[i]; P[i + 4] = P[i + 1]; P[i + 5] = P[i + 2]; } }
    }
    rainGeo.setDrawRange(0, Math.ceil(RAIN_N * Math.min(1, 0.25 + 0.8 * falling)) * 2);   // a drizzle is fewer drops, a storm all of them
    rainGeo.attributes.position.needsUpdate = true;
    rain.position.set(c.x, c.y - 8, c.z);
    rain.material.opacity = 0.55 * falling;
  }
}
// Photo mode, the replay and the camera (photo.js). What a picture can be of: the animals, the people by the trails and the bike.
function photoSubjects() {
  const out = [], at = (o, up) => [o.position.x, o.position.y + up, o.position.z];
  for (const h of animals.herds) for (const d of h.deer) if (d.a.root.visible) out.push({ kind: d.kind, at: at(d.a.root, d.kind === 'fawn' ? 0.45 : 0.8), h: d.kind === 'fawn' ? 0.9 : d.kind === 'buck' ? 1.7 : 1.4 });
  for (const c of animals.cats) if (c.a.root.visible) out.push({ kind: 'cat', name: c.c.name, at: at(c.a.root, 0.15), h: 0.35 });
  if (catRounds?.root.visible) out.push({ kind: 'cat', name: 'The cat', at: at(catRounds.root, 0.15), h: 0.35 });
  for (const r of animals.rabbits) if (r.on) out.push({ kind: 'rabbit', at: at(r.a.root, 0.12), h: 0.3 });
  for (const f of critters.flocks) for (const b of f.birds) out.push({ kind: 'goose', at: at(b.g, 0.4), h: 0.8 });
  if (critters.squirrel.visible) out.push({ kind: 'squirrel', at: at(critters.squirrel, 0.1), h: 0.22 });
  out.push(...legends.subjects(), ...songbirds.subjects(), ...pondlife.subjects(), ...shopDog.subjects());
  for (const p of PEOPLE) out.push({ kind: 'person', name: p.name, at: [p.x, world.height(p.x, p.z) + 0.9, p.z], h: 1.75 });
  for (const r of riders.riders) out.push({ kind: 'person', name: r.name, at: r.at ? [r.at.walk[0], world.height(...r.at.walk) + 0.9, r.at.walk[1]] : [r.x, r.y + 1, r.z], h: 1.75 });   // riders out on the trails, or at a game
  out.push({ kind: 'bike', name: bikeName(state.build), at: [bike.x, bike.y + 0.5, bike.z], h: 1.1 });
  return out;
}
// Where you are: on foot, where you stand and the way you look; else the bike. The map, the minimap, the objective and the
// ground drawn go by it, so walking off from the bike they come with you.
function here() {
  const w = activities.standing();
  return w ? { x: w.x, y: activities.walker()?.position.y, z: w.z, heading: activities.camYaw() } : bike;
}
// Moves the sunlight's shadows (and the detailed ground) to wherever the picture is being taken.
function lightAt(x, y, z) {
  const off = sun.position.clone().sub(sun.target.position);
  sun.target.position.set(x, y, z);
  sun.position.copy(sun.target.position).add(off);
  updateTiles(x, z);
}
const photo = createPhoto({ scene, camera, renderer, world, state, bike, mesh: () => bikeMesh, poseBike, setRider, save, mapId: MAP_ID, subjects: photoSubjects, lightAt, shot: seen => questShot(seen), legends: (seen, thumb, id) => legendShot(seen, thumb, id), spotted: id => songbirds.spotted(id, { snowing: !!year.snowing && !!state.weather.raining }), kept: p => photographed(state, p.id, p.caption, MAP_ID, bike.x, bike.z),
  toast: (...a) => toast(...a), earn: (...a) => earn(...a), credit: () => document.getElementById('credit').textContent,
  live: {                              // the world going on while you walk about with the camera
    tick(dt, x, z) { const now = performance.now(); critters.frame(dt, now); chickens.frame(dt, now); livestock.frame(dt, now, { x, z }); legends.frame(dt, now, { x, z }); birdFrame(dt, { position: camera.position }); animals.frame(dt, now); riders.step(dt, { x: bike.x, z: bike.z, v: 0, heading: bike.heading }); drawRiders(dt); trailFx.frame(dt, { x, z }); skyNow(dt, 0); lightAt(x, world.height(x, z), z); },
    sky: () => skyNow(0, 0), resume: () => { firstFrame = true; }, scurry: (x, z, yaw) => critters.scurry(x, z, yaw), squeak: (x, z) => songbirds.squeak(x, z) } });
window.renderer = renderer; window.songbirds = songbirds; window.party = party; window.simpleRider = simpleRider; window.scene = scene; window.drawbridges = drawbridges; window.camera = camera; window.animals = animals; window.riders = riders; window.altbike = state; window.photo = photo; window.activities = activities; window.refit = refit; window.workshop = workshop;   // for poking at from the browser console

// Skid marks: short dark strips laid under the back tyre, which fade and go (createStrips, trailfx.js).
const skids = createStrips({ scene, world, n: 1500, color: 0x1a1a1a, opacity: 0.55, half: 0.035, up: 0.035 });
let markFrom = null;
function skidMark(x, z) {
  if (!markFrom) { markFrom = [x, z]; return; }
  const [x1, z1] = markFrom, len = Math.hypot(x - x1, z - z1);
  if (len < 0.08) return;
  skids.lay(x1, z1, x, z, len);
  markFrom = [x, z];
}

// A game controller, if one is connected (PlayStation names). The triggers are the brake levers,
// as hard as they are squeezed: L2 the front brake, R2 the rear, which locks into a skid when
// pulled all the way. Cross pedals. The left stick steers, and back or forward shifts the rider's
// weight (back, with the pedals turning, lifts the front wheel). Circle hops, Square
// stands, Triangle walks. L1 and R1 shift at the back, d-pad up and down at the front, R3 hands the
// gears back to the game. The right stick swings the camera. Create opens your parts, the touchpad
// the map and Options the settings (which also open the map and parts, and get a stuck bike out).
// In a menu, nav says what moves the focus: the d-pad or the left stick, repeating while held.
// An Xbox pad has no touchpad: there View tapped opens the parts and View held (0.4 s) the map (pad.js
// names the buttons its way on screen).
const padWas = [], padRepeat = {};
let viewSince = 0, viewDone = false, padUndo = false;   // padUndo: the touchpad or Create held, pressed in the parts screen
let triWas = false, triAt = 0, triSlow = false, triOff = false;   // the Triangle tap; triOff: pressed on a board or skis you could step off
const hands = createRideHands(() => state.settings);   // what the riding itself reads off the keys, the controller and the glass (ridehands.js)
// A controller that drops out (Finn, 2026-12-21: on an iPad over USB-C the DualSense "seems to be disconnecting ... and
// like freezing"). The pad used last is kept by its id, so a second entry for the same controller (wired and Bluetooth
// both listed while it hops over) or a slot that moved doesn't swap it for another. Gone for a third of a second, every
// held button is let go (a brake, a lean, easy pedalling, a d-pad repeat would otherwise stay held from its last
// snapshot), the ride pauses, and a note says to press a button once it is back. Hiding the page (the PS button's
// system overlay, the app switcher) lets go of everything the same way.
let padId = null, padLost = 0, padGone = false;
function padRelease() {
  padWas.length = 0; for (const k in padRepeat) delete padRepeat[k];
  triWas = false; triSlow = false; hands.letGo(); riding.letGo();
  viewSince = 0; viewDone = false;
}
addEventListener('visibilitychange', () => { if (document.hidden) padRelease(); });
function pickPad() {
  const pads = [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected);
  const pad = pads.find(p => p.id === padId) || pads.find(p => p.mapping === 'standard') || pads[0] || null;
  const now = performance.now();
  if (pad) {
    if (padGone) { padGone = false; toast('Controller back.', 2.5); }
    padId = pad.id; padLost = 0;
  } else if (padId && !padGone) {
    if (!padLost) padLost = now;
    else if (now - padLost > 330) {
      padGone = true; padRelease();
      if (!settings.isOpen() && !workshop.isOpen() && !bigmap.isOpen() && !activities.busy()) settings.open();
      toast('Controller dropped out. Press any button on it once it is back.', 6);
    }
  }
  return pad;
}
let r3Since = 0;
// ◯ held puts the kendama away, and the sign for it (wayout.js).
const kenHold = createHold(), wayOut = createWayOut(() => activities.quit({ call: true })); let kenFull = 0;
const kenAway = down => (kenFull = kenHold(down, activities.kenHangs(), performance.now() / 1000)) === 1;
function readPad() {
  const pad = swap.pad(gripPad(pickPad()), swapLive());      // (hotswap.js: d-pad right held is the switch, and the wheel has the right stick)
  padKindSeen(pad);
  if (!pad) return null;
  if (pad.buttons.some(b => b.pressed)) touch.padUsed();   // the on-screen controls make way for a controller as it is used
  const B = i => pad.buttons[i]?.value ?? 0;
  const hit = i => { const down = B(i) > 0.5, was = padWas[i]; padWas[i] = down; return down && !was; };
  if (cutscene.on()) {                   // any button skips a cutscene, and is not a press of anything after it
    let any = false;
    for (let i = 0; i < pad.buttons.length; i++) if (hit(i)) any = true;
    triWas = B(3) > 0.5; triSlow = false; triAt = 0; hands.crossed(B(0) > 0.5); viewSince = 0; viewDone = B(8) > 0.5;
    if (any) cutscene.skip();
    return null;                         // as if there were none: the frame a scene is skipped in goes on to ride
  }
  const curve = hands.curve;
  const repeat = (key, down) => {        // true on the press, then after 0.4 s every 0.09 s while held, quickening to 0.035 s
    const now = performance.now(), next = padRepeat[key];
    if (!down) { delete padRepeat[key]; delete padRepeat[key + 'Since']; return false; }
    if (next === undefined) { padRepeat[key] = now + 400; padRepeat[key + 'Since'] = now; return true; }
    if (now < next) return false;
    const held = now - padRepeat[key + 'Since'];
    padRepeat[key] = now + (held > 1600 ? 35 : held > 900 ? 60 : 90);
    return true;
  };
  const busyScreen = () => workshop.isOpen() || bigmap.isOpen() || settings.isOpen();
  const toggleMap = () => { if (!workshop.isOpen() && !settings.isOpen()) bigmap.isOpen() ? bigmap.close() : bigmap.open(here()); };
  const parts = () => { if (!bigmap.isOpen() && !settings.isOpen()) openParts(); };
  const screenButtons = () => {          // Create (View on an Xbox pad): tapped, the parts; held 0.4 s, the map (undo in the parts screen).
    const now = performance.now();       // Every pad, since only Chrome reports the touchpad; where it is seen it is the map too.
    if (B(8) > 0.5) {
      if (!viewSince) viewSince = now;
      else if (!viewDone && now - viewSince > 400) { viewDone = true; if (workshop.isOpen()) padUndo = true; else toggleMap(); }
    } else {
      if (viewSince && !viewDone) parts();
      viewSince = 0; viewDone = false;
    }
    if (hit(17)) { if (workshop.isOpen()) padUndo = true; else toggleMap(); }
  };
  if (dayPage.isOpen() && !settings.isOpen()) {      // the day book: turn the pages, save one, close it
    const sx = pad.axes[0] || 0, close = hit(1) | hit(0) | hit(9);
    return { page: { left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6), save: hit(2), close } };
  }
  if (bag?.isOpen()) {                               // Story mode's tool roll and pockets
    const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0, shut = hit(1) | hit(2) | hit(8) | hit(9) | hit(17); viewDone = true;
    return { bag: { left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6), up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6), cross: hit(0), triangle: hit(3), bike: hit(4) | hit(5), close: shut, scroll: curve(pad.axes[3] || 0) } };
  }
  if (boardBench?.isOpen()) {                        // decks, trucks and wheels
    const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0;
    return { bench: { left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6), up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6), l1: hit(4), r1: hit(5), cross: hit(0), close: hit(1) | hit(9) } };
  }
  if (treeView?.isOpen()) {                          // the skill tree
    const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0;
    return { tree: { left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6), up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6), cross: hit(0), square: hit(2), triangle: hit(3), l1: hit(4), r1: hit(5), close: hit(1) | hit(9) } };
  }
  if (trickBook?.isOpen() && !settings.isOpen()) {   // the Tricks page
    const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0;
    return { trickbook: { left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6), up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6), cross: hit(0), square: hit(2), triangle: hit(3), close: hit(1) | hit(9) } };
  }
  if ((jobs.isOpen() || shopGuide?.isOpen()) && !settings.isOpen()) {         // the mission book, and the shops'
    const sy = pad.axes[1] || 0;
    return { book: { up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6), cross: hit(0), square: hit(2), l1: hit(4), r1: hit(5), l2: hit(6), r2: hit(7), close: hit(1) | hit(9) | hit(11), scroll: curve(pad.axes[3] || 0) } };
  }
  if (photo.busy()) return { raw: pad };            // photo mode, the replay, the camera: photo.js reads the controller itself
  const busy = workshop.isOpen() || bigmap.isOpen();
  const footNow = activities.onFoot() && !busy;
  if (activities.busy() && !busy && !settings.isOpen()) {      // off the bike: Circle or Options quits a game; nothing else here applies
    // Back on the bike: this frame rides with no controller input. (Returning the aim here used to hand
    // the riding code a pad with no steer, which made the bike's position NaN: it vanished.)
    triWas = B(3) > 0.5; triSlow = false; hands.cruise = false;   // a Triangle held in a game is not a tap on the bike afterwards
    const options = hit(9);                             // asked once: the second time it would say no
    if (options && activities.onFoot()) { settings.open(); return null; }   // on foot, Options is the settings (Back to the bike is there)
    if (footNow) screenButtons();                       // and Create and the touchpad open the parts and the map, as they do riding
    if (busyScreen()) return null;
    if (hit(11)) activities.paraMount() ? mounted.toggle(true) : popWing();      // under the paraglider: something to shoot with, up or away (mounted.js)
    const o = hit(1), away = activities.game() === 'kendama' ? kenAway(B(1) > 0.5) : o;
    if (activities.game() === 'kendama' && hit(8)) kenCard.open(!kenCard.on());
    const tuning = kenCard.live(); if (tuning) kenCard.press({ up: repeat('feelUp', B(12) > 0.5), down: repeat('feelDown', B(13) > 0.5), left: repeat('feelLeft', B(14) > 0.5), right: repeat('feelRight', B(15) > 0.5) });
    const lamp14 = hit(14), lamps = B(14) > 0.5 && lampTime() && !busyScreen(); if (lamps && lamp14) lampPress();
    if (away && (activities.game() === 'kendama' || !activities.gearNext()) || options) { activities.quit({ call: true }); return null; }   // Circle on foot, away from the bike, can bring it (a setting); just off a board or skis it puts you back on them, or held brings the bike (activities.js gearNext)
    return { aim: { x: curve(pad.axes[0] || 0) || (tuning ? 0 : (B(15) > 0.5) - (B(14) > 0.5 && !lamps)), y: -curve(pad.axes[1] || 0) || (tuning ? 0 : (B(12) > 0.5) - (B(13) > 0.5)), held: B(0) > 0.5, a: B(0) > 0.5, b: B(3) > 0.5, jump: B(0) > 0.5, act: B(3) > 0.5, tilt: (B(4) > 0.5) - (B(5) > 0.5), style: B(2) > 0.5, rx: pad.axes[2] || 0, ry: pad.axes[3] || 0, r2: B(7) > 0.5, l2: B(6) > 0.5, r1: B(5) > 0.5, l1: B(4) > 0.5, dpx: (B(15) > 0.5) - (B(14) > 0.5 && !lamps), dpy: (B(12) > 0.5) - (B(13) > 0.5), sy: -curve(pad.axes[1] || 0), r3: B(11) > 0.5, l3: B(10) > 0.5, o: B(1) > 0.5 }, pad };
  }
  if (hit(9)) {                          // Options closes whatever is open; with nothing open, it is the settings
    if (busy || settings.isOpen()) { if (workshop.isOpen()) workshop.back(); bigmap.close(); settings.close(); }
    else if (feelCard.live()) feelCard.open(false);
    else settings.open();
  }
  screenButtons();
  const r3 = hit(11);
  if (r3 && !busy && !settings.isOpen() && popWing()) { r3Since = 0; return null; }   // in the air with room under you: the wing
  const seat = busy || settings.isOpen() ? null : mountNow(), held3 = r3Since ? performance.now() - r3Since : 0, tap3 = held3 > 0 && B(11) <= 0.5;   // R3 on a mount: something to shoot with, up or away (mounted.js). On the bike, where a tap is the gears and the bell, held for it
  r3Since = seat?.kind === 'bike' && !mounted.up() && B(11) > 0.5 ? r3 ? performance.now() : r3Since : 0;
  if (mounted.up() && r3) mounted.lower();
  else if (seat && seat.kind !== 'bike' && r3) mounted.raise(true);
  else if (r3Since && held3 > 350) { r3Since = 0; mounted.raise(true); }
  else if (!busy && !settings.isOpen() && (r3 && !seat || seat?.kind === 'bike' && tap3)) { if (bike.auto) ringBell(false); else bike.auto = true; }   // the gears back to automatic; when they are, the bell
  if (r3 && bigmap.isOpen()) { bigmap.close(); jobs.open(); return null; }   // from the map to the mission book
  const l3 = hit(10), drag = l3 && !bigmap.isOpen() && !settings.isOpen() ? 'hand' : 0;   // L3, riding: whatever is in hand (a drag, a sip, a bite), as in the games
  const sx = pad.axes[0] || 0, sy = pad.axes[1] || 0;
  let up = hit(12), down = hit(13), left = hit(14), right = hit(15);
  const l1 = hit(4), r1 = hit(5), circle = hit(1);
  const nav = { up: repeat('up', B(12) > 0.5 || sy < -0.6), down: repeat('down', B(13) > 0.5 || sy > 0.6),
    left: repeat('left', B(14) > 0.5 || sx < -0.6), right: repeat('right', B(15) > 0.5 || sx > 0.6),
    cross: hit(0), circle, square: hit(2), triangle: hit(3), l1, r1, l2: hit(6), r2: hit(7), r3, l3, undo: padUndo };
  padUndo = false;
  if (feelCard.live() && !busy && !settings.isOpen()) {   // the feel card has the d-pad while it shows: no front gears, no action button
    feelCard.press({ up: repeat('feelUp', B(12) > 0.5), down: repeat('feelDown', B(13) > 0.5), left: repeat('feelLeft', B(14) > 0.5), right: repeat('feelRight', B(15) > 0.5) });
    up = down = left = right = false;
  }
  if (trickBook?.on() && !busy && !settings.isOpen()) {   // at a trick, the d-pad is for it: again, the next, all of them, done (trickbook.js)
    const what = left ? 'again' : right ? 'next' : up ? 'list' : down ? 'over' : '';
    nav.up = nav.down = nav.left = nav.right = up = down = left = right = false; if (what) { trickBook.act(what); return null; }
  }
  // Triangle: going, a foot down at once. Stopped or slow, a tap is the action button and held (0.25 s) it walks the bike.
  // A tap never gives up a race: that stays on the d-pad. In a lift's station it is the lift, a sprint running or not.
  // With the front wheel up it is a barspin, at any speed, and none of these (barsFree, physics.js).
  const tri = B(3) > 0.5 && !mounted.up(), triNow = performance.now(), spin = !activities.busy() && !gearLoose() && barsFree(bike);
  // Twice within 0.35 s while rolling (up to a jog's pace and a bit): off the bike and running, the first tap's foot already down.
  if (tri && !triWas && !spin && triNow - triAt < 350 && !triSlow && !busy && !settings.isOpen() && !sprint && !alleycat && !meetups.racing() && !dares.run() && !activities.racing() && stepOff()) { triWas = tri; triAt = 0; return null; }
  // On a board or skis there is nothing to walk: tapped, △ gets you off, rolling too, and held it does with a lift beside you.
  if (tri && triWas && triOff && triNow - triAt > 250) { triOff = false; if (!busy && !settings.isOpen() && stepOff()) { triWas = tri; triAt = 0; return null; } }
  if (tri && !triWas) { triOff = gearLoose(); triAt = spin ? 0 : triNow; triSlow = !spin && !busy && !settings.isOpen() && !bike.walking && (Math.hypot(bike.vx, bike.vz) < 2.5 || triOff || rollingOffer()); }
  if (!tri && triWas && triSlow && triNow - triAt <= 250 && !busy && !settings.isOpen() && (!sprint || overSprint()) && !alleycat && !meetups.racing() && !dares.run() && !activities.racing()) doAction();
  if (nav.square && !busy && !settings.isOpen() && atCounter()) { nav.square = false; intoShop(); }   // Square at a counter: the shop
  const walk = tri && (!triSlow || triNow - triAt > 250) ? 1 : 0;
  triWas = tri;
  if (left && !busy && !settings.isOpen() && lampTime()) { lampPress(); left = nav.left = false; padRepeat.left = Infinity; }   // after dark its left is the headlamp's; the right still does the action
  if ((left || right) && !busy && !settings.isOpen()) {   // d-pad left or right: the action button (doAction)
    doAction(true);
    nav.left = nav.right = false;                       // the press did that: it is not also a move in the screen it opened,
    padRepeat.left = padRepeat.right = Infinity;        // nor, held, a run of them (a slow first frame can outlast the repeat delay)
  }
  const ride = hands.pad(pad, bike, { hop: circle, shift: r1 - l1, shiftFront: up - down, walk, busy: busy || settings.isOpen(), off: activities.busy() });
  // Afloat easy pedalling keeps the Oru paddling, flat out (Finn, 2026-12-23), until the stick is pulled back too; in no other boat.
  if (ride.cruise && boating.on() && (!['oru', 'raft'].includes(boating.kind()) || boating.sailing() || ride.back > 0)) ride.cruise = hands.cruise = false;
  return { ...ride, nav,
    move: [ride.steer + B(15) - B(14), ride.lean + B(13) - B(12)],   // the map cursor: left stick or d-pad
    drag, l3Held: B(10) > 0.5, squareHeld: B(2) > 0.5, pad };
}
const rumble = createRumble(() => state.settings);
handing = createFreightMesh({ scene, bike, bikeMesh: () => bikeMesh, me: () => activities.walker(), at: key => packed(state, resolve(state.build)).find(t => t.key === `parcel:${key}`)?.at,
  keeper: w => yards[w]?.keeper ?? trading?.all.find(q => q.P.shop === w)?.me ?? null, ground: (x, z) => world.height(x, z), sound, bump: () => rumble(padNow, 0.35, 0.5, 90), landed: () => stackLoad() });
activities.setParcels((x, z) => { const o = dealAt(x, z); return o && typeof o.id !== 'number' ? { name: freight.placeOf(o.id).name, say: `${o.job ? 'picks' : 'hands'}${o.label.slice(4)}`, place: true, go: o.go, shop: o.into, shopSay: 'Go into the shop' } : null; });
const freightCard = createFreightCard({ map: minimap.map, fog, state });

// The headlamp after dark (lamplight.js): d-pad left, L, or a tap on the line that says so, on the bike and walking about. Not in a told story, whose scenes have lights of their own.
const lampTime = () => nightNow > DARK && !JUST_KEN && (!second || BARE && !second.holds) && !crash && !mounted.up() && !skating.on() && (activities.strolling() || !activities.busy());
function lampPress() {
  looked('lamp'); sound.tick?.();
  if (switchLamp(state) && !activities.busy()) refit(); else save();
}
const promptEl = document.getElementById('prompt'), shopBtn = Object.assign(document.createElement('button'), { onclick: () => atCounter() && intoShop() });
const intoShop = () => talkTo() >= 0 ? openParts('shop') : dealAt()?.into();
// The prompt's words, and at a counter the shop beside them, on a button of its own (which can be tapped or clicked too).
let promptWas = '';
function promptSays(words, shop) {
  const talking = shop && speech && sayOn(offersHere().list), key = `${words}|${shop && (padSeen ? 'Square' : touch.active ? '' : 'I')}|${!!shop?.into}|${talking}`;
  if (key === promptWas) return;
  promptWas = key;
  promptEl.innerHTML = talking ? '' : promptly(words);           // while they talk, the button goes on with that and its name is there
  if (shop) { shopBtn.innerHTML = promptly((w => padSeen ? `Square: ${w}` : touch.active ? w[0].toUpperCase() + w.slice(1) : `I: ${w}`)(shop.into ? 'go into the shop' : 'shop')); shopBtn.className = talking ? 'solo' : ''; promptEl.append(shopBtn); }
}
const legsEl = document.getElementById('legs'), legsFill = legsEl.querySelector('i'), legsGone = legsEl.querySelector('s');
const powerEl = document.getElementById('power'), powerFill = powerEl.querySelector('i'), shiftEl = document.getElementById('shift');
const hud = document.getElementById('hud'), info = document.getElementById('info'), toastEl = document.getElementById('toast');
let toastUntil = 0;
// Getting about the menus (howto.js). Not for somebody who has ridden Explore for ten miles: they know.
const old = !SECOND && (state.odo ?? 0) > 16000, howto = createHowto({ state, using: () => padSeen ? 'pad' : touch.active ? 'touch' : 'keys', words: MENUS,
  can: id => id === 'lamp' ? nightNow > 0.6 && lampTime() && !lampOn(state) : id === 'isles' ? !SECOND && !JUST_KEN && !inStory(state) && !learning(state) && mayLeave(state, MAP_ID) && (old || !!state.knows?.map) : !old && !JUST_KEN && (id === 'map' || !window.yearEvening) && (id === 'map' ? !learning(state) && Math.hypot((followed()?.target?.x ?? here().x) - here().x, (followed()?.target?.z ?? here().z) - here().z) > 60 : id === 'jobs' ? (BARE || !learning(state)) && missions().length > 2 : id === 'bike' ? BARE && !activities.busy() : BARE && !!bag) });
// The card that says what was just picked up: its full name, big, with what it is underneath.
const foundEl = document.getElementById('found'), goalEl = document.getElementById('goal');
goalEl.innerHTML = '<i class="arrow">➤</i><i class="star">★</i><b></b><span></span>';
const goalArrow = goalEl.querySelector('.arrow'), goalText = goalEl.querySelector('b'), goalFar = goalEl.querySelector('span');
// Who is teaching you something just now, and the line for the foot of the picture (coach.js): a control of what you are on, the first ride's lesson, or how the trick or skill you picked is done.
coachSeeds(state);
const coachStep = createCoach({ knows: () => state.knows ??= {}, told: () => state.settings.told ??= {} }), using = () => padSeen ? 'pad' : touch.active ? 'touch' : 'keys', HOWTO = { shown: 13, still: 1.2 };      // s a how-to is up at first; s stopped before it comes back (guesses)
let pedalled = 0, howWas = '', howUp = 0, howStill = 0;
function coachNow(dt, pad, clear, free) {
  const v = Math.hypot(bike.vx, bike.vz), foot = activities.busy(), lift = liftRide.on(), onBike = !foot && !boating.on() && !flying.on() && unmounted();
  const kind = foot || lift || crash ? '' : skiing.on() ? 'ski' : skating.on() ? 'board' : horseback.on() ? ownWords ? '' : 'horse' : motoring.on() ? 'motor' : onBike ? 'bike' : '';
  const s = kind === 'ski' ? skiing.skier() : kind === 'board' ? skating.board() : kind === 'horse' ? horseback.horse() : kind === 'motor' ? motoring.boat() : bike, g = pad?.pad, first = !SECOND && learning(state);
  pedalled = kind === 'bike' && v > 2 && (g?.buttons[0]?.value ?? 0) > 0.5 && !pad?.cruise ? pedalled + dt : 0;
  const trying = kind === 'bike' && !covered() && !crash && trickBook?.how(using()); if (trying) return { ...trying, must: true };
  const shown = (free || speech && !covered() && !crash && !sprint) && kind === 'bike' && hurry?.how(using()); if (shown) return { ...shown, must: true };      // round the block with Hank and Pinion (hurry/lap.js)
  const c = s && coachStep(dt, kind, { s, v: kind === 'motor' ? Math.hypot(s.vx, s.vz) : v, pad: padSeen, touch: !padSeen && touch.active, swap: swap.open, canSwap: (kind === 'ski' || kind === 'board') && !(BARE && touch.active) && swapLive(), look: g?.axes[2] ?? 0, easy: state.settings.easyPedal !== false && !first, held: pedalled, cruise: !!pad?.cruise }, free && state.settings.hints !== false);      // (a card or a toast is at the top: this goes on under it)
  if (c) return { text: c.line.words[using()] ?? c.line.words.keys, done: c.done };
  const walking = foot && activities.onFoot() && !activities.playing();
  if (first && (free || speech && !covered() && !crash && !sprint)) { const text = onBike || walking ? firstRide(state.learnOn, learnEv, v, using(), { fast: !!learnWas.fast, cruise: !!pad?.cruise, onFoot: walking, far: Math.hypot(here().x - bike.x, here().z - bike.z) }) : ''; return text ? { text, must: true } : null; }      // (under somebody going by with a word, too: it has nowhere else to be)
  if (first) return null;
  if (!onBike || !clear || speaking) return null;
  const on = school && skills.learning(state), move = state.tracked && moveOf(state.tracked), text = on?.step === 'try' ? on.skill.quiz ? '' : skills.howTo(on.skill, padSeen, touch.active, state) : move && !known(state, move) ? move.say(padSeen, touch.active, state) : '';
  const id = text && (on?.step === 'try' ? on.id : move.id); if (id !== howWas) { howWas = id; howUp = HOWTO.shown; howStill = 0; } if (!text) return null;
  howStill = v < 0.6 ? howStill + dt : 0; howUp -= dt;
  return howUp > 0 || howStill > HOWTO.still ? { text: marked(text, using()), long: true } : null;
}
howto.el.addEventListener('click', () => { if (howto.now === 'lamp' && lampTime()) lampPress(); });
const camAhead = new THREE.Vector3();
// The objective line: what you're doing now, how far and which way, and an arrow that points at it from the camera's view
// (up is straight ahead on screen). The arrow fades out once you're within 25 m.
let goalWas = '', goalUntil = 0;
function objectiveLine(g, far) {
  const text = g ? `${g.goal}${g.progress ?? ''}` : '', now = performance.now(), how = state.settings.goalLine ?? 'on';
  if (text !== goalWas) { goalWas = text; goalUntil = now + 10000; }
  else if (Math.hypot(bike.vx, bike.vz) < 1) goalUntil = Math.max(goalUntil, now + 4000);   // stopped, it comes back
  goalEl.classList.toggle('race', !!g?.race);
  goalEl.classList.toggle('none', !g || (!g.race && (how === 'off' || (how === 'fade' && now > goalUntil))));   // a race's finish always shows
  if (!g) return;
  if (goalText.textContent !== text) goalText.textContent = text;
  const where = far > 10 ? `${US.far(far)} ${compass(g.target.x - here().x, g.target.z - here().z)}` : g.target ? 'here' : '';
  if (goalFar.textContent !== where) goalFar.textContent = where;
  goalArrow.classList.toggle('here', !g.target || far < 25);
  if (g.target) {
    camera.getWorldDirection(camAhead);
    const turn = Math.atan2(g.target.x - camera.position.x, g.target.z - camera.position.z) - Math.atan2(camAhead.x, camAhead.z);
    goalArrow.style.transform = `rotate(${(-turn - Math.PI / 2).toFixed(3)}rad)`;   // ➤ points right; turned to point up when ahead
  }
}
// A find shows at once; the card it covers comes back after it. What somebody is saying, along the bottom, goes on under it.
function found(name, note, seconds = 6) {
  if (opened) return void opened.push([name, note]);
  if (speaking && saying) lines.unshift(saying);
  lines.unshift({ who: FOUND, heading: name, text: note, seconds, say: [] });
  hideCard();
  nextLine();
}
// Cards and speech (Finn, 2026-12-23: dialogue "kind of like subtitles on the bottom of the screen", and "mission added, something like
// that ... at the top"). A line is { who, heading, text } on the small card at the top and/or `say`, what somebody says, in big words
// along the bottom (subtitles.js). Lines wait their turn, cards behind cards and speech behind speech.
//   seconds: the most its card stays.   at: somebody standing by the trail; the line goes once you ride away from them.
//   paper: a page of the logbook, on paper.   spoken: all of the text is theirs, quoted or not.   turn: you asked, so the action button goes on.
//   step: the story's goal it is about, gone once that is done.   n: how far the speech has got.   carded: its card has been up.
const lines = [], FOUND = 'You found', MISSION = 'Mission added';
let speaking = 0, saying = null, speech = null;       // the card up (its timer, its line), and the speech on: { line, until, asked }
function lineOf(who, heading, text, seconds, more = {}) {
  const { say, rest } = more.paper ? { say: [], rest: text } : parts(who || heading, text, more.spoken);
  return { who, heading, text: rest, seconds, n: 0, ...more, say: say.flatMap(([name, words]) => pieces(words).map(p => [name, p])) };
}
// Somebody's own name, or what is already over their words, needs no card too.
const hasCard = l => !l.carded && (!l.say.length || !!l.text || !!l.mission || !!(l.who && l.heading && l.heading !== l.who));
// The same line twice is said once.
function speak(who, heading, text, seconds = 11, at = null, paper = false) { say(lineOf(who, heading, text, seconds, { at, paper })); }
// Somebody asks something of you: their words along the bottom, and the job on a card at the top.
function mission(who, heading, text, more = {}) { say(lineOf(who, heading, text, 7, { mission: true, spoken: true, ...more })); }
function say(line) {
  if ([saying, speech?.line, ...lines].some(l => l && l.who === line.who && l.heading === line.heading)) return;
  lines.push(line);
  nextLine();
}
// A lesson of the first ride: what an earlier one still had to say goes, so a quick rider reads the one they are on.
function lesson(e) {
  const old = l => /^(First ride|How to)/.test(l?.who ?? '');
  for (let i = lines.length - 1; i >= 0; i--) if (old(lines[i])) lines.splice(i, 1);
  lines[e.chapter === 'How to' ? 'unshift' : 'push'](lineOf(e.chapter, e.goal, e.text, 11));   // one you asked for is next
  if (old(saying)) hideCard();
  if (old(speech?.line)) hush();
  nextLine();
}
// The story's next step: what was being said, or waiting to be, about an earlier one goes, since that one is done.
function nextStep(e) {
  for (let i = lines.length - 1; i >= 0; i--) if (lines[i].step) lines.splice(i, 1);
  if (typeof speech?.line.step === 'string' && !onStep(speech.line.step)) hush();
  lines.push(lineOf(e.who, e.goal, e.text, 11, { mission: true, spoken: !!e.who, chapter: e.chapter, step: onStep(e.goal) ? e.goal : true }));
  nextLine();
}
// Whether the story is still on this goal, whatever its count has got to.
const plainGoal = g => g?.replace(/ \(.*\)$/, '');
const onStep = goal => plainGoal(storyNow(state, here())?.goal) === plainGoal(goal);
// Someone you have just asked: their answer comes at once, and what it cut short goes on after it.
function answer(who, heading, text, seconds, at, paper, more = {}) {
  const you = activities.walker()?.position ?? bike, line = lineOf(who, heading, text, seconds, { at, paper, turn: { x: you.x, z: you.z }, ...more }), back = [];
  if (hasCard(line) && speaking && saying) { if (saying.who !== who) back.push(saying); hideCard(); }
  if (line.say.length && speech) { if (speech.line.who !== who && !speech.line.passing && !back.includes(speech.line)) back.push(speech.line); hush(); }
  lines.unshift(line, ...back);
  nextLine();
}
// Lines from someone you have ridden away from are dropped.
function walkedOff(x, z) {
  const gone = l => l?.at && Math.hypot(l.at.x - x, l.at.z - z) > 15;
  for (let i = lines.length; i--;) if (gone(lines[i])) lines.splice(i, 1);
  if (speaking && gone(saying)) hideCard();
  if (gone(speech?.line)) hush();
  nextLine();
}
// While you work on something, or a cutscene is on, all of it is put away, and goes on after from where it was.
let working = false;
function putBack() {
  const back = [...new Set([speaking ? saying : null, speech?.line])].filter(l => l && !l.passing);
  if (speaking && saying) saying.carded = false;
  lines.unshift(...back.filter(l => !lines.includes(l)));
  hideCard(); hush();
}
function atWork(on) {
  if (on === working) return;
  if (on) putBack();
  working = on;
  nextLine();
}
// How long a card stays (Finn, 2026-12-22: "stay on the screen too long"): as long as it takes to read, 3 to 8 seconds and never more
// than was asked for; a page up to 10. The mission book (O) has a mission's words after.
const readTime = (asked, words, slow) => Math.min(asked, slow ? 10 : 8, Math.max(3, 1.5 + words.length / 22));
function hideCard() {
  clearTimeout(speaking);
  speaking = 0; saying = null;
  foundEl.classList.remove('show');
  document.body.style.setProperty('--cards', '0px');
}
function nextLine() {
  if (working || sceneHolds()) return;                 // after the cutscene
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (typeof l.step === 'string' && !onStep(l.step)) { lines.splice(i--, 1); continue; }   // cut short, and the step done since
    if ((hasCard(l) && speaking) || (l.say.length > l.n && speech)) continue;    // its place is taken: the next one of the other kind may go
    lines.splice(i--, 1);
    if (hasCard(l)) showCard(l);
    if (l.say.length > l.n) { speech = { line: l }; sayPiece(); }
  }
}
function showCard(l) {
  const small = l.mission ? `${MISSION}${l.chapter && l.chapter !== 'Side quest' ? ` · ${l.chapter}` : l.chapter ? ' · Side quest' : ''}` : l.who;
  saying = l; l.carded = true;
  foundEl.classList.toggle('paper', !!l.paper);
  foundEl.style.setProperty('--card', state.settings.cardSize ?? 1);
  foundEl.innerHTML = '<small></small><b></b><span></span>';
  foundEl.querySelector('small').textContent = small;
  foundEl.querySelector('b').textContent = l.heading;
  foundEl.querySelector('span').textContent = l.text?.replace?.(/\bpress I\b/, padSeen ? 'tap Create' : touch.active ? 'tap Parts' : 'press I') ?? l.text;   // the parts screen's button, for whatever is in your hands
  foundEl.classList.add('show');
  document.body.style.setProperty('--cards', `${Math.round(foundEl.getBoundingClientRect().bottom)}px`);   // what else is up there goes under it (index.html)
  speaking = setTimeout(() => { hideCard(); nextLine(); }, readTime(l.seconds, `${l.heading}${l.text ?? ''}`, l.paper) * 1000);
}
// ---- What is being said, along the bottom ----
const subEl = document.getElementById('subtitle');
function sayPiece() {
  const { line } = speech, [name, words] = line.say[line.n];
  speech.until = performance.now() + readFor(words) * 1000;
  talked(name, `“${words}”`); music.met(name);
  subEl.innerHTML = '<div><small></small><p></p></div>';   // made afresh, so each piece comes up softly (index.html)
  subEl.querySelector('small').textContent = name;
  subEl.querySelector('p').textContent = words;
  fitSay();
  subEl.classList.add('show');
}
// The backing as wide as the words, not as the most they could be; again when the room for them changes (a card up beside them, a phone turned).
let sayRoom = 0;
function fitSay() {
  sayRoom = subEl.clientWidth;
  fitTo(subEl.firstChild, subEl.firstChild);
}
function hush() { speech = null; subEl.classList.remove('show', 'more'); }
// The button, while somebody has more to say: a line of a story's goes first (second/stage.js), else the subtitles.
const goOn = () => second?.S.saying ? second.S.goOn() : nextSaid();
function nextSaid() {
  if (!speech) return;
  if (++speech.line.n < speech.line.say.length) return sayPiece();
  hush();
  nextLine();
}
// Whether the action button goes on to the next piece: there is one, and you are still by the one you asked, or there is nothing else
// for the button to do. The last piece never takes a press, so nothing you do next has to wait for it.
function moreSaid(free) {
  const you = activities.walker()?.position ?? bike, by = q => q && Math.hypot(q.x - you.x, q.z - you.z) < 8;
  const on = !!speech && !speech.line.air && speech.line.n < speech.line.say.length - 1 && !!(free || speech.line.at || by(speech.line.turn));
  if (on) speech.asked = performance.now();
  return on;
}
// Once a frame: the next piece when this one has been up long enough (never while a screen hides it), the button's name while it goes on,
// and the words kept over whatever else is down there: the prompt, the hotbar, a game's own line.
let subLook = 0;
let wasCovered = false;
const covered = () => bag?.isOpen() || treeView?.isOpen() || boardBench?.isOpen() || workshop.isOpen() || bigmap.isOpen() || settings.isOpen() || jobs.isOpen() || shopGuide?.isOpen() || dayPage.isOpen() || trickBook?.isOpen() || photo.busy();
function subtitleFrame(now) {
  if (!speech) return;
  const behind = !!second?.S.talks; subEl.style.visibility = behind ? 'hidden' : '';      // a story's words are up in the same place: what somebody about the island says waits for them
  if (covered() || behind) { speech.until = now + readFor(speech.line.say[speech.line.n][1]) * 1000; return; }
  if (now > speech.until && !(speech.line.held && speech.line.n === speech.line.say.length - 1 && activities.talkingTo())) { nextSaid(); if (!speech) return; }
  const more = now - (speech.asked ?? -1e9) < 250;
  if (more !== subEl.classList.contains('more')) {
    subEl.classList.toggle('more', more);
    if (more) subEl.dataset.key = padSeen ? '△' : touch.active ? 'Act' : activities.onFoot() ? 'E' : 'Enter';
  }
  if (now < subLook) return;
  subLook = now + 150;
  if (subEl.clientWidth !== sayRoom) fitSay();
  let top = innerHeight;
  for (const el of [touch.active ? null : promptEl, document.getElementById('sipmeter'), ...document.querySelectorAll('.foot-ui')]) {
    if (!el) continue;                                 // the prompt's place is kept even while it is out, so the words don't hop up and down
    const r = el.getBoundingClientRect();
    if (r.height && r.top > innerHeight * (tallPhone() ? 0.4 : 0.6) && r.left < innerWidth * 0.68 && r.right > innerWidth * 0.32) top = Math.min(top, r.top);
  }
  subEl.style.setProperty('--low', `${Math.round(innerHeight - top)}px`);
}
// What someone says on the card you talk to them with (activities.js): beside it, and there until the card goes.
function talkCard(name, words) { hush(); speech = { line: lineOf(name, '', words, 9, { passing: true, spoken: true, held: true }) }; sayPiece(); }
// Somebody's words in a toast ("Dez: “Nice bike.”") are speech too: along the bottom at once if nobody is speaking or only another such
// was, else let go, since it was only in passing. What is left of it (who hands you what, the button) stays a toast.
const NAMES = [...ROSTER.map(r => r.name), MATT.name, ...Object.values(REGULARS).map(r => r.name), ...Object.keys(hobbyTowns?.FOLK ?? {}), ...Object.keys(sculpture?.FOLK ?? {}), 'Bunty'].sort((a, b) => b.length - a.length);
function toast(text, seconds = 4) {
  const h = workshop.isOpen() ? null : wordsIn(text, NAMES);
  if (h) {
    if (!speech || speech.line.passing) { hush(); speech = { line: lineOf(h.who, '', h.words, seconds, { passing: true, spoken: true }) }; sayPiece(); }
    if (!h.rest) return;
    text = h.rest;
  } else if (text?.includes?.('“')) talked(/^([^:“]{1,24}): “/.exec(text)?.[1], text);
  toastEl.textContent = text;
  toastEl.classList.add('show');
  toastUntil = performance.now() + seconds * 1000;
}

// The trail sign (Finn, 2026-12-21: "the map is the thing you ride on"): rolling onto a trail with a name, and still on it a second
// later, its sign shows low in the middle for four seconds: its grade as a bike park marks its runs (world.trailInfo), its name,
// how long it is and how many jumps it has. Not again for the same trail within a minute and a half, and not during a sprint.
const signEl = document.getElementById('trailsign'), signSeen = new Map();
let signOn = '', signFor = 0, signUntil = 0;
function trailSign(name, dt, speed, racing) {
  if (!repairs.fixed(state, 'signs')) return;            // the signs are down (repairs.js)
  const now = performance.now();
  if (now > signUntil) signEl.classList.remove('show');
  if (name !== signOn) { signOn = name; signFor = 0; return; }
  if (!name || racing || speed < 1.5 || signFor < 0) return;
  if ((signFor += dt) < 1) return;
  signFor = -1;                                        // shown (or passed over) for this visit to the trail
  if (now - (signSeen.get(name) ?? -Infinity) < 90000) return;
  const t = world.trailInfo(name);
  if (!t) return;
  signSeen.set(name, now);
  signEl.innerHTML = `<b style="color:${t.colour}">${t.mark}</b>${name}<span>${US.far(t.length)}${t.jumps ? ` · ${t.jumps} jump${t.jumps === 1 ? '' : 's'}` : ''}${careWord(t) && ` · ${careWord(t)}`}${bestOn(name)}</span>`;
  signEl.classList.add('show');
  signUntil = now + 4000;
}
// No Hurry: a shop's own sign as you come by it, with what it is good for, the same way (shopguide.js has its parts). Once in ten minutes each. The first time up to it, it counts as one you've been to.
let signShop = -1;
function shopSign(speed) {
  const i = nearShop(40); if (i < 0) { signShop = -1; return; }
  if (i === signShop || speed < 1) return;
  const now = performance.now(), W = world.WORKSHOPS[i], id = `shop:${i}`; signShop = i; visited(state, i);
  if (W.hidden && !state.known.includes(i) || now - (signSeen.get(id) ?? -Infinity) < 600000) return;
  signSeen.set(id, now); signEl.innerHTML = `<b>${W.name}</b><span>${shopLine(i)}</span>`; signEl.classList.add('show'); signUntil = now + 4500;
}
// What you have done on it before, the way you are going: on the end of its sign.
function bestOn(name) {
  const way = wayOf(name, bike), r = way && records(state, name).find(q => q.way === way);
  return r ? ` · ${r.word} in ${clock(r.t)}${r.c ? `, cleanest: ${faultWords(r.c)}` : ''}` : '';
}
// A run timed without your asking (runs.js), said on the same sign at the end of it.
function runSign(name, t, r, more) {
  const now = performance.now(), said = r.first ? 'timed for the first time' : r.fastest ? `your fastest${r.cleanest ? ' and cleanest' : ''}, by ${r.by.toFixed(1)} s` : `${r.cleanest ? 'your cleanest · ' : ''}fastest ${clock(r.was)}`;
  signEl.innerHTML = `<b>⏱</b>${name} ${clock(t)}<span>${said} · ${faultWords(r.c)}${more ? ` · ${more}` : ''}</span>`;
  signEl.classList.add('show');
  signFor = -1;                                        // the trail's own sign doesn't cover it
  signUntil = now + 6000;
}
const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
// Daily awards and trophies (awards.js), ticked with the game's clock wherever it runs (riding, on foot, in a game). The day's
// steps and its end are said on the card; a thing ticked off today and a trophy wait for the toast to be free, so they never
// cover what the game just said.
const awardCan = () => ({ lifts: world.LIFTS.length > 0, gliders: (world.GLIDERS?.length ?? 0) > 0, jobs: Object.values(trailTally(state)).some(([done, of]) => done < of) });
let awardT = 0, awardCanNow = null;
const awardLines = dayTurnedOn ? ['Day and night are on now: the sun sets. Settings › Time and seasons turns them off'] : [];
// The day book (daybook.js, daypage.js): today's page is gathered as you go, closed with the day, and shown in the morning.
let pageDue = 0;
const PAGE_CREDIT = { fells: 'Map © OpenStreetMap contributors, USGS', fellsisland: 'Map after © OpenStreetMap contributors, USGS', harvard: 'Harvard Square after City of Cambridge GIS data, Open Cambridge' };
const pageMore = more => ({ map: MAP_ID, month: dateName(state.page?.year ?? state.year), bike: bikeName(state.build), who: id => ROSTER.find(r => r.id === id)?.name, ...more });
const dayPage = createDayPage({ here: { id: MAP_ID, map: minimap.map }, toast: (...a) => toast(...a),
  mapName: id => MAPS[id]?.name ?? id, creditOf: id => PAGE_CREDIT[id] ?? '',
  partName: (slot, id) => { const p = PARTS[slot]?.find(p => p.id === id); return p ? `${slot === 'frame' ? 'a ' : ''}${title(p)}${slot === 'frame' ? ' frame' : ''}` : 'a part'; },
  picture: async id => { try { const p = await album.get(id); return p ? await createImageBitmap(p.blob) : null; } catch { return null; } },
  pages: () => {
    const d = daySummary(state, awardCan()), now = { ...pageNow(state, today(state), pageMore({ n: d.n, all: d.all })), soFar: true };
    return [...(state.daybook ?? []), ...(pageWorth(now) ? [now] : [])];
  } });
window.dayPage = dayPage;                  // for poking at from the browser console
setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => dayPage.keepChart()), 20000);   // this island's map, for pages read on other islands
var awardsReady = true;                // var: skyNow can run before this line has (it then waits)
// Dares (dares.js): something to do at a landmark. Their sign, near one, sits under the objective line; `takeoff` is where the bike last left the ground.
const dareEl = document.getElementById('dare'), takeoff = [0, 0];
let dareSaid = '';
const dares = createDares({ world, map: MAP_ID, state, say: words => toast(words, 5),
  won(d, { pay, side, n, of, said, t }) {
    sound.caps();
    found(d.title, `${said ? `${said}. ` : ''}${d.won} · ${n} of ${of} dares · +${pay} caps${side ? `, every one in ${side} done` : ''}`);
    save();
  } });
// Domino Street (dominoStreet.js), on a map that has one.
const dominoStreet = DOMINOES ? (await import('./dominoStreetMesh.js')).createDominoStreet({ scene, paths: world.PATHS, camera, sound, state, save, earn: (...a) => earn(...a), height: bareAt }) : null;
if (dominoStreet) { window.dominoStreet = dominoStreet; dispatchEvent(new Event('extras')); const flew = dares.flew; dares.flew = (d, a, b, ...r) => { dominoStreet.flew(a, b); return flew(d, a, b, ...r); }; }
window.dares = dares;
// The sheepdog trials (sheepdog.js), on a map that has them: you on the bike are the dog.
const trials = !dogTrials.FIELD || SECOND ? null : dogTrials.createTrials({ state, left: why => toast(why, 5), gate: n => { sound.coin(); toast(n < dogTrials.GATES.length ? 'Through the first. Now the other.' : 'Both gates. Now the pen, and slowly.', 4); },
  won({ t, first, beat, pay, best }) {
    pay ? sound.caps() : sound.coin();
    found('That’ll do', `${dogTrials.clock(t)}, all five in the pen${best && t < best ? `, ${(best - t).toFixed(1)} s better than you were` : ''}${pay ? ` · +${pay} caps` : ''}`);
    talkCard('Effie', beat ? 'That’s faster than Fly. Don’t tell her. She’s got the tractor.' : first ? 'That’ll do. That’s the highest thing you can say to a dog.' : t < dogTrials.FLY ? 'You’re getting worse at being a person, you know.' : 'That’ll do.');
    save();
  } });
const trialsMesh = trials && (await import('./sheepdogMesh.js')).createTrialsMesh({ scene, trials });
if (trials) window.trials = trials;
const effieHere = (x, z) => trials && !trials.run() && Math.hypot(trialsMesh.who.x - x, trialsMesh.who.z - z) < 4.5;
const askEffie = () => activities.menu('Effie, and five sheep', [
  { label: trials.best() ? 'Be the dog again' : 'Be the dog', note: `Two gates and a pen. Fly does it in ${dogTrials.clock(dogTrials.FLY)}${trials.best() ? ` · your best is ${dogTrials.clock(trials.best())}` : ''}`, go() { if (activities.bring()) { activities.cancelRun(); trials.start(); sound.go(); toast('They’re up at the far end. Go round behind them.', 5); } } },
  { label: 'Ask how it is done', note: 'She has done it before', go: () => talkCard('Effie', 'Get round behind them, wide. They’ll go wherever you aren’t. Come up slow and they walk. Come up fast and I’ll see you in Balnain.') },
  { label: 'Ask where the dog is', note: 'There is a sign up', go: () => talkCard('Effie', 'Fly? Up at Achadh, driving the tractor. She said the money was better.') },
]);
function trialsNow(dt, x, z, v) {
  if (!trials) return;
  trials.tick(dt, x, z, v);
  if (trialsMesh.frame(dt, x, z, performance.now())) standing(trialsMesh.who, x, z);
}
function daresNow(dt) {
  const w = activities.standing(), game = activities.game(), carried = homeDays?.on() || cozy?.on() || skiing.on() || skating.on() || horseback.on() || liftRide.on() || flying.on() || boating.on() || motoring.on() || trains.on() || metro.on() || !!crash, riding = !w && !activities.busy() && !carried;
  dares.tick(dt, w ?? bike, riding ? bike : null);
  trialsNow(dt, (w ?? bike).x, (w ?? bike).z, w ? 2 : Math.hypot(bike.vx, bike.vz));
  bogs.tick((w ?? bike).x, (w ?? bike).z, dt);
  fairyRing.tick((w ?? bike).x, (w ?? bike).z, game === 'seat', dt);
  appletree.tick(dt);
  if (!second) appletree.on(grown(state));
  {
    const o = stranger(), far = o ? Math.hypot(o.x - (w ?? bike).x, o.z - (w ?? bike).z) : Infinity;
    if (far < 120 && !strangerMesh) { strangerMesh = person(o.look); scene.add(strangerMesh); }
    if (strangerMesh) { strangerMesh.visible = far < 150; standing(Object.assign(o, { me: strangerMesh }), (w ?? bike).x, (w ?? bike).z); }
  }
  forage.tick((w ?? bike).x, (w ?? bike).z, dt, !!w && game === 'foot');
  // Riding, on foot, or with something in hand to throw or shoot; not in the middle of a game or up in the air.
  const s = !sprint && !carried && (riding || w && (!game || ['foot', 'disc', 'shoot'].includes(game))) ? trials?.sign() ?? dares.sign(w ?? bike, riding ? bike : null) : null;
  const words = s ? `${s.title}|${s.text}|${s.now}` : '';
  if (words === dareSaid) return;
  dareSaid = words;
  dareEl.classList.toggle('show', !!s);
  if (!s) return;
  dareEl.replaceChildren(...[['b', s.title], ['span', s.text], ['i', s.now]].filter(q => q[1]).map(([tag, text]) => Object.assign(document.createElement(tag), { textContent: text })));
  dareEl.classList.toggle('late', !!s.late);
}
function awardsNow(dt) {
  if (SECOND) { appletree.tick(dt); tally(state); }   // but a core thrown in it has to come down, and its outposts count holes and nights (second/ch6posts.js)
  if ((BARE || JUST_KEN) && (awardT += dt) >= 0.5) { skillsNow(awardT); if (BARE) thingsNow(); kenMode?.tell(); awardT = 0; }      // the trees are Story mode's too, and the big one ?kendama's
  if (HURRY && awardsReady) keysNow();      // (two strongboxes an island are still there: the bar's and the post office's)
  if (!awardsReady || SECOND || JUST_KEN || HURRY) return;   // the story keeps its own days: no dares, locals, trophies or day sheet in it
  daresNow(dt);
  localsNow(dt);
  legendsNow(dt);
  if (awardLines.length && performance.now() > toastUntil) toast(awardLines.shift(), 3.5);
  // The new month, said in the morning: once it is light, and you are up and have put the day's page down.
  if (monthNews && performance.now() > toastUntil && !pageDue && !dayPage.isOpen() && !activities.asleep() && daylight().day > 0.5) { toast(monthNews, 8); monthNews = null; }
  markPage(state, MAP_ID, bike.x, bike.z);           // the line on today's page (daybook.js)
  if (pageDue && performance.now() > pageDue && !activities.rising() && !settings.isOpen() && !workshop.isOpen() && !bigmap.isOpen() && !photo.busy()) { pageDue = 0; dayPage.open(true); }
  if ((awardT += dt) < 0.5) return;
  skillsNow(awardT);
  thingsNow();
  if (!awardCanNow || Math.random() < 0.02) awardCanNow = awardCan();
  const out = awardsTick(state, awardT, awardCanNow);
  awardT = 0;
  gathered(state);
  for (const e of out) {
    if (e.kind === 'did') awardLines.push(`Today ✓ ${e.act.icon} ${e.act.name} · ${e.n}/${e.all}`);
    else if (e.kind === 'trophy') { awardLines.push(`Trophy ${e.trophy.medal} ${e.trophy.name}${e.pay ? ` +${e.pay} caps` : ''}`); sound.caps(); }
    else if (e.kind === 'case') speak('Trophies', `The trophy case is open`, `${e.n} trophies already, for what you've done so far: +${e.pay} caps. The Book, on the pause menu, has the case and today's sheet.`, 9);
    else if (e.kind === 'lost') awardLines.push(e.text);
    else if (e.kind === 'daily') { speak('Today', e.award.name, `${e.award.how}. +${e.pay} caps`, 7); sound.caps(); }
    else if (e.kind === 'step') {
      speak('Today', `${e.step.medal} ${e.step.name}!`, e.step.id === 'true' ? `Every single thing there is to do here, in one day: ${e.n} of ${e.all}. +${e.pay} caps.`
        : `${e.n} things done today. +${e.pay} caps.${(n => n ? ` ${n.name} at ${Math.min(n.need, e.all)}.` : '')(AWARD_STEPS[AWARD_STEPS.indexOf(e.step) + 1])}`, 9);
      sound.caps();
    } else if (e.kind === 'day') {
      const page = closePage(state, e.sheet, pageMore({ n: e.n, all: e.all, clifford: e.clifford, place: e.place }));
      if (page && e.why === 'sleep') pageDue = performance.now() + 2500;   // read in the morning, once the sun is up
      speak('The day', `Day ${e.day} done${e.step ? `: ${e.step.medal} ${e.step.name}` : ''}`,
      `${e.n} of ${e.all} things to do.${e.clifford ? ` And not a drop or a drag all day: the Matt Clifford Award, +${e.pay} caps.` : ''} ${e.why === 'sleep' ? 'A new day starts when you wake.' : 'Two hours on the go without a sleep: a new day starts now.'}${page && e.why !== 'sleep' ? ' Its page is in the day book: pause, then Book.' : ''}`, 10);
    }
  }
  if (out.length) save();
}
// The locals and the passport (locals.js), wherever you are and whatever you're at: someone to meet near by, a lead done and the
// next one, a stamp in the book.
function stampCard(r) {
  const page = passportPages(state).find(p => p.map === r.map), t = passportTotal(state);
  if (r.map === START_ISLE) speak('Passport', 'Your first stamp', `The rail pass, stamped. ${t.of - 1} more to get, on ${t.all - 1} islands: the locals give them out. The passport is in the Book, on the pause menu.`, 9);
  else speak('Passport', r.book ? 'The whole passport, stamped' : r.page ? `${page.name}: every stamp` : `Stamped: ${r.stamp}`,
    `${r.book ? `All ${t.of} stamps, on ${t.all} islands. There is nobody out here who doesn't know you.` : r.page ? `The ${page.name} page is full. ${t.got} of ${t.of} stamps in the book.`
      : `${page.got} of ${page.stamps.length} on the ${page.name} page.`}${r.pay ? ` +${r.pay} caps.` : ''}`, r.page ? 12 : 8);
  sound.pickup();
}
// A strongbox whose key has come to you, by a stamp, favors at the bar or parcels carried: said once, and on both maps.
function keysNow() {
  const got = boxes.newKeys(state); if (!got.length) return;
  for (const b of got) boxMesh.unlock(b);
  sound.pickup(); save();
  const who = boxes.lockOf(got[0]).who;
  if (got.length > 1) return speak('Keys', `${got.length} strongboxes to open`, 'Their keys are yours, for what you have already done here. They are on your map.', 8);
  speak(who, 'You have the key', `The strongbox ${got[0].n} is yours to open. It is on your map.`, 8);
}
let sinceLocals = 0;
function localsNow(dt) {
  if ((sinceLocals += dt) < 0.3) return;
  sinceLocals = 0;
  const at = activities.standing() ?? bike, out = localTick(state, at.x, at.z), first = passStamp(state);
  keysNow();
  if (first) out.push({ kind: 'local', ...first });
  if (!out.length) return;
  for (const e of out) {
    const a = e.area;
    if (e.kind === 'hello') toast(`${a.who} is about: ${a.name}. ${US.far(Math.hypot(a.x - at.x, a.z - at.z))} ${compass(a.x - at.x, a.z - at.z)}, a ◆ on the map.`, 6);
    else if (e.kind === 'warm') toast(`You're close. ${e.lead.go.split(' near ')[0].replace('Find ', '')[0].toUpperCase()}${e.lead.go.split(' near ')[0].replace('Find ', '').slice(1)} is somewhere just here.`, 5);
    else if (e.kind === 'local') stampCard(e);
    else {
      speak(a.name, `Done: ${e.lead.go}`, `${e.lead.ok} +${e.pay} caps`, 8);
      if (e.next) mission(a.who, e.next.go, e.next.say);
      else speak(a.who, `Back to ${a.who}`, `That's all three. ${a.who} has your ${a.name} stamp.`, 7);
      sound.caps();
      const w = want(state, a);
      if (w && state.tracked === `local:${a.id}` && (!state.waypoint || state.waypoint.for === state.tracked)) setWaypoint(w.x === undefined ? null : { x: w.x, z: w.z });
    }
  }
  missionsAt = -1;
  save();
}
// Which way (dx, dz) points, as a compass word: north is -z, east +x (as the maps have it).
const compass = (dx, dz) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8];
// Tricks pay no caps (Finn, 2027-01-01: "no caps for tricks. that makes it farmable"): a card, the trick list and the line. The number each comes with is how big it was; nothing reads it.
// Several in one jump: each is its own trick on the list and in the line, all on one card.
function tricks(done) {
  if (done.length === 1) return trick(...done[0]);
  let more = '';
  for (const [, why] of done) {
    state.tricks = (state.tricks || 0) + 1;
    more = more.replace(/ Line of \d+\./, '') + trickLanded(state, why);
    dares.trick(why, bike.x, bike.z);
  }
  toast(`${done.map(([, why]) => why.replace('!', '')).join(' + ')}!${more}`); save();
}
function trick(caps, why) {
  state.tricks = (state.tricks || 0) + 1;            // counted for the story
  const more = trickLanded(state, why);              // the trick list and the line it joins
  dares.trick(why, bike.x, bike.z);
  toast(why + more); save();
}
// Something broke on your bike: say what, and how it rides now.
function broke() {
  const t = state.trouble;
  bike.tune = tuneNow();
  sound.bonk();
  speak('Breakdown', troubleName(t)[0].toUpperCase() + troubleName(t).slice(1), `${t.burp ? 'The tire burped air on that landing: it is soft now.' : TROUBLE[t.kind].blurb(t.where)} Stop and press ${touch.active ? 'Act' : padSeen ? '△' : 'Enter'} to ${lacking(state) ? 'see what it needs' : 'fix it'}.`, 10);
  save();
}
function earn(caps, why) {
  state.caps += caps;
  toast(`${why} +${caps} cap${caps === 1 ? '' : 's'}`);
  sound.caps();
  save();
}
// What both maps show: workshops found, sprint starts (blue; grey once ridden; gold under par),
// summits reached, and the waypoint. full adds labels, for the big map.
function mapMarks(full) {
  const H = here();
  const marks = state.known.map(i => ({ x: world.WORKSHOPS[i].x, z: world.WORKSHOPS[i].z, color: '#e8742c', kind: 'shop', label: full && (HURRY ? `${world.WORKSHOPS[i].name}: ${goodFor(i)}` : world.WORKSHOPS[i].name) }));
  if (cozy) marks.push(...cozy.marks());
  if (gardens) marks.push(...gardens.marks().filter(m => full ? fog.seen(m.x, m.z) : Math.hypot(m.x - H.x, m.z - H.z) < 250));
  if (hobbyTowns && (!SECOND || BARE)) marks.push(...hobbyTowns.marks());
  if (bountyTown && !learning(state)) marks.push(...bountyTown.marks(full, H));
  if (sculpture && full && (!SECOND || BARE)) marks.push(...sculpture.marks());
  if (gapLine && (!SECOND || BARE)) marks.push(...gapLine.marks());
  if (lastChair && full) marks.push(...lastChair.marks());
  for (const s of world.SEGMENTS) {
    marks.push({ x: s.pts[0], z: s.pts[1], color: state.golds.includes(s.name) ? '#f2c531' : s.name in state.best ? '#9ca3af' : '#3b82f6', kind: 'sprint',
      label: full && s.name + (s.name in state.best ? ` ${clock(state.best[s.name])}` : '') });
  }
  for (const i of state.summits) marks.push({ x: world.SUMMITS[i].x, z: world.SUMMITS[i].z, color: '#6b7280', kind: 'summit', label: full && US.feet(world.SUMMITS[i].asl) });
  if (full) for (const D of DRAWS) if (!D.stuck) marks.push({ x: D.x, z: D.z, color: '#0e7490', icon: '🌉', kind: 'places', label: `${D.name}: opens for the boats` });
  marks.push(...meetups.marks(full), ...activities.marks(full), ...critters.marks(full), ...trailWork.marks(full), ...party.marks(full), ...(learning(state) ? [] : (full ? mountGames?.marks() : [...mountGames?.gallop?.dots(H) ?? [], ...mountGames?.gallop?.on() ? [] : mountGames?.ring?.dots(H) ?? []]) ?? []));
  const told = new Set();
  for (const i of state.revealed) if (!state.found.includes(i)) {
    const b = boxes.boxOf(i), s = world.STASHES[i], r = world.RARITY[world.rarity(s)];
    const tip = state.tips?.find(t => t.i === i);
    if (told.has(b)) continue;                       // one mark a box, however much is in it
    told.add(b);
    marks.push({ x: s.x, z: s.z, color: b ? boxes.colour(state, b) : '#' + r.color.toString(16).padStart(6, '0'), kind: 'stash', shape: 'tip', label: full && `${b ? boxes.nameOf(b)[0].toUpperCase() + boxes.nameOf(b).slice(1) : 'A box'} ${b?.n ?? ''}${tip ? `: ${tip.who} marked it` : ''}` });
  }
  for (const b of boxes.BOXES) if (b.lock && !boxes.emptied(state, b) && (state.tried?.includes(b.id) || state.keysGot?.includes(b.id))) {
    const shut = boxes.locked(state, b);
    marks.push({ x: b.x, z: b.z, color: '#d8a93c', icon: shut ? '🔒' : '🔑', kind: 'stash', label: full && (shut ? `Strongbox ${b.n}: ${boxes.lockOf(b).who} has the key` : `Strongbox ${b.n}: you have the key`) });
  }
  // The waypoint, unless it sits on the objective (tracking a mission sets it there): the star says it already.
  const aim = !alleycat && followed(), star = aim?.target;
  if (state.waypoint && !(star && Math.hypot(state.waypoint.x - star.x, state.waypoint.z - star.z) < 2))
    marks.push({ ...state.waypoint, color: '#d946ef', guide: true, kind: 'goal', label: full && 'Waypoint' });
  // The garage, the people who want bikes (on the full map), the story's next place and the alleycat's checkpoints.
  marks.push({ x: world.GARAGE.x, z: world.GARAGE.z, color: '#84cc16', icon: '🏠', kind: 'places', label: full && (coop() ? 'The co-op house: a bed, a fire, your bikes' : 'Home: your garage') });   // a little house (Finn, 2026-12-20)
  if (H !== bike) marks.push({ x: bike.x, z: bike.z, color: '#f8fafc', icon: '🚲', kind: 'goal', guide: true, label: full && 'Your bike' });   // left while you walk
  // Other riders: one broken down by the trail shows in orange once you're near; the rest only close by, in pale blue.
  for (const r of riders.riders) if (r.broken || r.at ? Math.hypot(r.x - H.x, r.z - H.z) < 300 : !full && Math.hypot(r.x - H.x, r.z - H.z) < 120)
    marks.push({ x: r.at ? r.at.walk[0] : r.x, z: r.at ? r.at.walk[1] : r.z, color: r.broken ? '#f97316' : r.at ? '#a3e635' : '#bae6fd', kind: 'riders',
      label: full && (r.broken ? `${r.name}: broken down` : `${r.name}: ${VENUES[r.at.venue]?.name ?? 'hanging out'}`) });
  // Lifts: the full map has the icon and the name at the bottom station and a dot at the others; their lines are drawn by drawLifts (minimap.js).
  for (const l of world.LIFTS) for (const p of [l.from, l.mid, l.to]) if (p && (full || Math.hypot(p[0] - H.x, p[1] - H.z) < 200)) marks.push({ x: p[0], z: p[1], color: LIFT_COLOR, icon: full && p !== l.from ? undefined : LIFT_ICON[l.look] ?? LIFT_ICON[world.liftKind(l)], kind: 'lifts', tag: p === l.from ? l.name : '', label: full && (p === l.to ? `${l.name}, top station: down to ${l.mid ? 'the middle station or ' : ''}the bottom` : `${l.name}${p === l.mid ? `, middle station: up to ${l.top || 'the top'} or down` : `: up to ${l.top || 'the top'}${l.mid ? ' or the middle station' : ''}`}`) });
  if (trials && (full || Math.hypot(trialsMesh.who.x - H.x, trialsMesh.who.z - H.z) < 250)) marks.push({ x: trialsMesh.who.x, z: trialsMesh.who.z, color: '#6b8f3a', icon: '🐑', kind: 'places', label: full && `Sheepdog trials: Effie wants a dog${trials.best() ? ` · your best ${dogTrials.clock(trials.best())}` : ''}` });
  if (carriers) for (const c of CARRIERS) for (const e of c.ends) if (full || Math.hypot(e.x - H.x, e.z - H.z) < 200) marks.push({ x: e.x, z: e.z, color: '#5f8a6a', icon: c.icon, kind: 'lifts', label: full && `${c.n}: it ${c.says}, bike and all` });
  if (theBus && !SECOND && busLine.runs(state)) for (const q of busLine.stops()) if (full || Math.hypot(q.x - H.x, q.z - H.z) < 200) marks.push({ x: q.x, z: q.z, color: '#f2c531', icon: '🚌', kind: 'lifts', label: full && `Bus stop, ${q.name}: the ${busLine.NAME} to every other village, bike and all` });
  if (STATION) marks.push({ x: STATION.x, z: STATION.z, color: '#1f3b5a', icon: '🚂', kind: 'places', label: full && (TRAINS ? `${STATION.name}: trains and ferries to the other islands${LOOP.length ? ', and the Loop Line' : ''}` : BARE && LOOP.length ? `${STATION.name}: trains, and the Loop Line to all four corners` : STATION.name) });
  // The horses, once you have the finder: on the full map every field, and any horse out of its own; on the minimap every horse near by as a dot, and the nearest with a horse's head, at the rim when it is far.
  if (horseJobs?.finder()) {
    const all = livestock.horses().filter(c => !c.ridden), near = !full && !horseback.on() && all.reduce((a, b) => a && Math.hypot(a.x - H.x, a.z - H.z) < Math.hypot(b.x - H.x, b.z - H.z) ? a : b, null);
    if (full) for (const { h } of horseJobs.fields) marks.push({ x: h.x, z: h.z, color: '#7a4a24', icon: '🐴', kind: 'places', label: `Horses, ${h.animals.length} of them: a sugar cube and you can ride one` });
    for (const c of all) if (full ? c.away : c !== near && Math.hypot(c.x - H.x, c.z - H.z) < 300) marks.push({ x: c.x, z: c.z, color: '#7a4a24', icon: full ? '🐴' : undefined, kind: 'places', label: full && `${c.name}, out of its field` });
    if (near) marks.push({ x: near.x, z: near.z, color: '#7a4a24', icon: '🐴', guide: true, kind: 'places' });
  }
  for (const c of HORSE_PLACES) if (full ? fog.seen(c.x, c.z) : Math.hypot(c.x - H.x, c.z - H.z) < 250) marks.push({ x: c.x, z: c.z, color: state.horse?.shoes[c.id] ? '#d9a62e' : '#5b4630', icon: '🏇', kind: 'places', label: full && `${c.name}: ${state.horse?.shoes[c.id] ? 'you have its golden horseshoe' : 'only a horse gets up there'}` });
  for (const h of HIKES) if (h.deck && (full ? fog.seen(h.deck.x, h.deck.z) || fog.seen(h.pts[0][0], h.pts[0][1]) : Math.hypot(h.deck.x - H.x, h.deck.z - H.z) < 200)) marks.push({ x: h.deck.x, z: h.deck.z, color: hiking.signed(h) ? '#d9a62e' : '#4d6b4a', icon: '🥾', kind: 'places', label: full && `${h.n}, on foot: ${saysHow(h)}${hiking.signed(h) ? '. Signed' : ''}` });
  for (const o of WORKS) if (full ? fog.seen(o.x, o.z) : Math.hypot(o.x - H.x, o.z - H.z) < 200) { marks.push({ x: o.x, z: o.z, color: lightworks.seen(o) ? '#d9a62e' : '#8a5a9c', icon: '🔆', kind: 'places', label: full && `${o.n}, a light room${o.k === 'ride' ? ' you ride through' : ''}${lightworks.seen(o) ? '. You have looked' : '. Best as the sun goes down'}` }); }
  if (full) for (const w of SHORT) if (shortCuts.has(w)) { const [x, z] = w.pts[w.pts.length >> 1]; marks.push({ x, z, color: '#8a6a45', kind: 'places', label: `${w.n}: a short cut, ${US.feet(w.len)}` }); }
  for (const s of METRO.stations) if (full || Math.hypot(s.x - H.x, s.z - H.z) < 200) marks.push({ x: s.x, z: s.z, color: '#25406b', icon: '🚇', kind: 'places', label: full && `${s.name}: the metro${metro.isOpen(s.id) ? '' : ', closed for repairs'}` });
  for (const M of MARINAS) if (full || Math.hypot(M.end[0] - H.x, M.end[1] - H.z) < 250) marks.push({ x: M.end[0], z: M.end[1], color: '#2f6f94', icon: '🚤', kind: 'places', label: full && `${M.n[0].toUpperCase()}${M.n.slice(1)}: ${[...new Set(motoring.boats.filter(b => b.marina === M).map(b => b.kind === 'lobster' ? 'lobster boat' : { skiff: 'skiff', airboat: 'bayou boat', jetski: 'jet ski' }[b.kind]))].join(', ')}` });
  for (const b of motoring.boats) if (b.home.on === 'bank' && b !== motoring.boat?.() && (full || Math.hypot(b.x - H.x, b.z - H.z) < 250)) marks.push({ x: b.x, z: b.z, color: '#2f6f94', icon: '🚤', kind: 'places', label: full && `A bayou boat, by ${b.marina.n}` });
  for (const l of flying.launches()) if (full || Math.hypot(l.x - H.x, l.z - H.z) < 250) marks.push({ x: l.x, z: l.z, color: '#f08a24', icon: '🪂', kind: 'places', label: full && `${l.name}: a hang glider to fly down` });
  marks.push(...planes.marks(full, H.x, H.z));
  if (flying.parked()) marks.push({ x: flying.parked().x, z: flying.parked().z, color: '#d7263d', icon: '🚁', kind: 'places', label: full && 'The helicopter, parked where you set it down' });
  if (flying.homing()) marks.push({ x: flying.homing().x, z: flying.homing().z, color: '#d7263d', icon: '🚁', kind: 'places', label: full && (flying.homing().to === 'you' ? 'The helicopter, on its way to you' : 'The helicopter, flying itself home') });
  if (flying.pad() && (full || Math.hypot(flying.pad().x - H.x, flying.pad().z - H.z) < 250)) marks.push({ x: flying.pad().x, z: flying.pad().z, color: '#d7263d', icon: '🚁', kind: 'places', label: full && `${flying.pad().name}: ${flying.grounded() ? `the helicopter, grounded: ${flying.padSay()}` : skyplay.on() ? skyplay.padSays() : 'the helicopter up to any glider launch'}` });
  marks.push(...skyplay.marks(full, H.x, H.z));
  if (!SECOND) for (const h of FAR) if (full || Math.hypot(h.x - H.x, h.z - H.z) < 200) marks.push({ x: h.x, z: h.z, color: '#1f3b5a', icon: farShut(h.name) ? '🔒' : h.kind === 'dock' ? '⛴' : '🚁', kind: 'places', label: full && `${h.name}: the far station, ${h.kind === 'dock' ? `the ${farBoat(h)}` : 'a helicopter'} to ${goesTo(h.name).join(' and ')}${waitsFor(h.name)}` });
  for (const h of LOOP) if (full || Math.hypot(h.x - H.x, h.z - H.z) < 200) marks.push({ x: h.x, z: h.z, color: '#7a1f1a', icon: haltStill(h) ? '🔒' : '🚃', kind: 'places', label: full && `${h.name}: the Loop Line round the map${haltStill(h) ? `, opens when the ${haltStill(h).name} is mended` : ''}${goesTo(h.name).length ? `, and the far station to ${goesTo(h.name).join(' and ')}${waitsFor(h.name)}` : ''}` });
  for (const a of ANGLERS) if (full || Math.hypot(a.x - H.x, a.z - H.z) < 150)
    marks.push({ x: a.x, z: a.z, color: '#f9fafb', kind: 'people', icon: repairs.wants(state, a) ? '💬' : '🎣', label: full && `${a.name}, fishing ${a.body.name}: ask what's biting` });
  // Hangouts: the bar always; the fires in the woods once you've been near (the fog), each saying who's there now.
  for (const h of HUBS) if (h.kind === 'bar' || h.woods) {
    if (h.woods && !fog.seen(h.x, h.z)) continue;
    const n = hangouts.members(h).length + (h.kind === 'bar' ? hangouts.members(HUBS.find(o => o.id === 'barfire')).length + (partyNow ? hangouts.members(HUBS.find(o => o.id === 'party')).length : 0) : 0);
    if (!full && Math.hypot(h.x - H.x, h.z - H.z) > 300) continue;
    marks.push({ x: h.x, z: h.z, color: '#7c2d12', icon: h.kind === 'bar' ? (partyNow ? '🎶' : '🍺') : '🔥', kind: 'hangouts',
      label: full && `${h.kind === 'bar' ? world.BAR.name + (partyNow ? ': a party tonight' : '') : h.name}${n ? ` · ${n} here now` : ' · nobody there'}` });
  }
  for (const l of boating.racks()) if (full || Math.hypot(l.x - H.x, l.z - H.z) < 200) marks.push({ x: l.x, z: l.z, color: '#2f6b3a', icon: '🛶', kind: 'places', label: full && `Canoes: ${l.name}, free to take out` });
  for (const n of boating.fleet()) if (!n.up) if (full ? true : Math.hypot(n.x - H.x, n.z - H.z) < 250) marks.push({ x: n.x, z: n.z, color: '#f2efe6', icon: '⛵', kind: 'places', label: full && `The ${n.S.name}, sailing ${n.S.body.name}: paddle up alongside to climb aboard` });
  for (const m of MOTELS) if (full || Math.hypot(m.x - H.x, m.z - H.z) < 250) marks.push({ x: m.x, z: m.z, color: '#0f766e', icon: '🛏️', kind: 'places', label: full && `${m.name}: a room till morning, ${m.price} caps; a shower, ${SHOWER_PRICE}` });
  for (const s of world.SIGHTS) if ((s.gives || s.fix) && (full ? state.sights?.includes(s.n) : Math.hypot(s.x - H.x, s.z - H.z) < 200))   // on the full map once found
    marks.push({ x: s.x, z: s.z, color: s.fix ? '#ea580c' : '#be185d', icon: s.fix ? '🔧' : s.gives in SNACKS ? '🧺' : '☕', kind: 'places', label: full && `${s.n}: ${s.fix ? 'mends a breakdown and lubes the chain, free' : `${treat(s).name}, help yourself`}` });
  for (const p of forage.remembered()) if (full || p.ready && Math.hypot(p.x - H.x, p.z - H.z) < 200) marks.push({ x: p.x, z: p.z, color: p.ready ? '#4d7c0f' : '#a8a29e', icon: patchIcon(p.id), kind: 'places', label: full && `${EDIBLE[p.id].one}: your patch${p.ready ? '' : ', nothing on it just now'}` });   // a patch you have picked before
  if (full) for (const d of dares.list) if (state.sights?.includes(d.id)) marks.push({ x: d.x, z: d.z, color: dares.open(d) ? '#c026d3' : '#a8a29e', icon: '🚩', kind: 'dares', label: `${d.title}: ${dares.open(d) ? asks(d) : 'done'}` });
  if (world.POST) marks.push({ x: world.POST.x, z: world.POST.z, color: '#1d3f8f', icon: '📮', kind: 'places', label: full && `${world.POST.name}` });
  for (const a of locals()) if (stamped(state, a) || want(state, a).lead) if (full || Math.hypot(a.x - H.x, a.z - H.z) < 150)   // the rest have a mission's diamond on them
    marks.push({ x: a.x, z: a.z, color: '#f9fafb', kind: 'people', label: full && `${a.who}, ${a.name}${stamped(state, a) ? ' (stamped)' : ''}` });
  marks.push(...goingAbout.marks(full, H.x, H.z));        // the ones who cross the island in a day
  for (const p of PEOPLE) if (full || Math.hypot(p.x - H.x, p.z - H.z) < 150)
    marks.push({ x: p.x, z: p.z, color: '#f9fafb', kind: 'people', icon: repairs.wants(state, p) ? '💬' : undefined, label: full && (p.kind ? `${p.name}${state.sold?.[p.id] ? '' : ` wants ${aKind(p)}`}` : p.name) });
  // Missions with a place: the one you're on is a gold star (on the minimap it points the way from the rim, and it pulses);
  // the others are diamonds, gold for the story and silver for the rest, on the minimap only once within 140 m. A work order (it has
  // `repair`) is a clipboard instead, with the star on it while it is the one you're on.
  for (const m of missions()) if (m.at && m.id !== 'along' && !alleycat && !(star && m.at.x === star.x && m.at.z === star.z))
    marks.push({ x: m.at.x, z: m.at.z, color: m.id === 'story' ? '#facc15' : '#e5e7eb', shape: m.repair ? 'order' : 'diamond', kind: m.repair ? 'orders' : 'missions', near: 140, ...m.mark, label: full && (m.mark ? m.title : `${m.repair ? 'Work order' : m.id === 'story' ? 'Story' : m.group}: ${m.title}`) });
  const off = along.mark(); if (off && !(star && Math.hypot(star.x - off.x, star.z - off.z) < 2)) marks.push({ x: off.x, z: off.z, icon: off.icon, color: '#3f9160', big: true, guide: true, kind: 'goal', label: full && off.label });   // where somebody asked you along to: plain, one at a time, gone once you are there
  const starred = star && !aim.race && missions().find(m => m.id === (state.tracked || 'story'))?.repair;
  if (star) marks.push({ x: star.x, z: star.z, color: '#facc15', shape: starred ? 'order' : 'star', now: true, pulse: true, guide: true, kind: 'goal', label: full && `${starred ? 'Work order' : aim.race ? 'Racing' : state.tracked ? 'Following' : 'Story'}: ${aim.goal}${aim.progress ?? ''}` });
  if (alleycat) {
    const left = alleycat.stops.filter(i => !alleycat.got.includes(i));
    for (const i of left.length ? left : [0]) marks.push({ x: world.WORKSHOPS[i].x, z: world.WORKSHOPS[i].z, color: '#ef4444', guide: true, kind: 'goal', label: full && `Alleycat: ${world.WORKSHOPS[i].name}` });
  }
  // Story mode's full map fills in as you ride: what you are asked to do is on it from the first, a place once you have been near it (Finn, 2026-12-29: "gradual, chill expansion ... Menu that comes together in the right ways").
  if (BARE && full) return marks.filter(m => !m.kind || ['goal', 'missions', 'orders'].includes(m.kind) || fog.seen(m.x, m.z));
  return marks;
}

// Housing comes in full sets, found as well as bought (shopkeep.js), and found shifters are a pair, front and rear: the other half comes to you too.
// Returns what it is, or ''.
function withSet(slot, id, c, how) {
  if (slot === 'shifters') return otherHalf('frontShifter', frontOf(id), c, how);
  const set = /Housing$/.test(slot) && housingSet(id), half = set && (set.brake === id ? set.shift : set.brake);
  return !half || half === id ? '' : otherHalf(half === set.shift ? 'shiftHousing' : 'brakeHousing', half, c, how);
}
function otherHalf(s, id, c, how) {
  if (id === 'none') return '';
  const had = state.owned[s][id];
  take(s, id, c, true, how);
  if (had === undefined || c > had) carryHome(state, s, id);
  return title(PARTS[s].find(q => q.id === id));
}

// What a stash or a drop holds goes to you, with its card. A part you have already: you keep the better copy and the
// other's trade-in is paid in caps (Finn, 2026-12-20: "there probably also need to be like duplicate parts too").
// Out of a box with several things in it they come together: their cards are kept (`opened`) and shown as one.
let opened = null;
function handOver(s, more = '') {
    if (s.slot === 'levers') { const [slot, id] = wholeSet(s.slot, s.id); s = { ...s, slot, id }; }   // hydraulic levers never lie alone
    const tier = world.rarity(s);
    const bonus = world.RARITY[tier].caps, paid = (bonus ? ` · ${world.RARITY[tier].name.toLowerCase()} find, +${bonus} caps` : '') + more;
    state.caps += bonus;
    if (s.cloth) {                        // clothes: into the closet, or caps if you have them already
      const c = CLOTH[s.cloth], had = state.closet.includes(c.id);
      if (had) state.caps += 2; else { state.closet.push(c.id); carryHome(state, 'cloth', c.id); }
      found(`${tier === 'iced' ? 'Iced out! ' : ''}${clothName(c)}`, `${KIT[c.slot]}${had ? ' · you have these, so 2 caps' : ' · wear it now on the Rider tab (press I), or any time'}${paid}`);
    }
    else if (s.kits) { const n = s.kits * KIT_WORTH; state.caps += n; found('An old toolbox', `${n} caps in the bottom, under the rag${more}`); }
    else if (s.supply) {                  // tubeless sealant, valves or a spare tube someone dropped: into the tool roll
      const k = kitOf(state);
      k[s.supply] = (k[s.supply] || 0) + s.n;
      found(world.SUPPLIES[s.supply], {
        sealant: 'Sets the wheels up tubeless at a workshop or at home, or tops the sealant up by the trail',
        valves: 'For tubeless-ready rims and tires: with a bottle of sealant, any workshop or your workbench sets them up',
        tubes: `For a flat by the trail${k.roll ? '' : ', with a tool roll\'s levers and pump'}, or for a rider who has one`,
      }[s.supply] + ` · ${k[s.supply]} carried${more}`);
    }
    else if (s.gear === 'rod') {          // a rod left by the water, with a few flies in its tube
      const fs = state.fishing ??= freshFishing(), g = RODS[s.id], had = fs.rods.includes(s.id);
      if (!had) { fs.rods.push(s.id); fs.rod = s.id; }
      const extra = g.kind === 'spin' ? {} : g.kind === 'tenkara' ? { caddis: 3, pheasant: 3 } : { woolly: 2, clouser: 2, foamspider: 3 };
      for (const [id, n] of Object.entries(extra)) fs.lures[id] = (fs.lures[id] ?? 0) + n;
      if (had) state.caps += 3;
      found(g.name, `${g.note}${had ? ' · you have one, so 3 caps' : ` · with ${Object.entries(extra).map(([id, n]) => `${n} ${LURES[id].name}`).join(', ')} · stop by water and press Enter to fish`}${paid}`);
    }
    else if (s.gear) {                    // a lost disc or a slingshot: into the bag, or caps if you have one already
      state.gear ??= freshGear();
      const g = (s.gear === 'disc' ? DISCS : SLINGS)[s.id], list = s.gear === 'disc' ? state.gear.discs : state.gear.slings, had = list.includes(s.id);
      if (!had) { list.push(s.id); if (s.gear === 'sling') state.gear.sling = s.id; }
      if (had) state.caps += 3;
      found(g.name, s.gear === 'disc' ? `Golf disc: ${g.kind}, flight ${g.flight}${had ? ' · you have one, so 3 caps' : ' · in the bag for disc golf'}${paid}`
        : `${slingNote(g)}${had ? ' · you have one, so 3 caps' : ` · at the range, △ or 2 changes what you shoot`}${paid}`);
    }
    else {                                // straight into your parts; keep the better copy if you already have one
      const had = state.free ? undefined : state.owned[s.slot]?.[s.id], c = s.condition;
      const extra = take(s.slot, s.id, c, true, foundAt(s.spot, world.trailAt(s.x, s.z, 40))), its = extra.filter(([t]) => t === 'levers' || t === 'headset');
      if (had === undefined || c > had) carryHome(state, s.slot, s.id);   // it rides home on the racks (packing.js); a worse copy is only caps
      const both = withSet(s.slot, s.id, c, foundAt(s.spot, world.trailAt(s.x, s.z, 40)));
      const spare = had === undefined ? 0 : tradeIn(s.slot, Math.min(had, c), s.id);   // two of one part: the worse one is kept with the duplicates (spares.js), worth its trade-in at any workshop
      const twice = had === undefined ? '' : (c > had ? ` · better than yours (${Math.round(had * 100)}%), which` : ' · you have a better one, so this') + ` goes with your duplicates: any workshop gives ${spare} cap${spare > 1 ? 's' : ''} for it`;
      found((tier === 'legendary' ? 'Grail! ' : tier === 'iced' ? 'Iced out! ' : '') + title(PARTS[s.slot].find(q => q.id === s.id)),
        `${!inStory(state) && gradeName(s.id) ? `${gradeName(s.id)} · ` : ''}${inStory(state) && SLOTS[s.slot] ? `${TIERS[tierOf(s.slot, s.id, c)]} · ` : ''}${SLOTS[s.slot] ?? 'Whole groupset'} · ${s.slot in SLOTS && works(s.slot, PARTS[s.slot].find(q => q.id === s.id)) ? `${works(s.slot, PARTS[s.slot].find(q => q.id === s.id))} · ` : ''}${c < 1 ? 'used' : 'new'}${both ? ` · ${s.slot === 'shifters' ? 'the pair' : 'the full set'}, with the ${both}` : ''}${its.length ? ` · with its ${its.map(([t]) => SLOTS[t].toLowerCase()).join(' and ')}` : ''}${twice}${paid}`
        + (s.slot === 'frame' ? `${PARTS.frame.find(q => q.id === s.id).says?.replace(/^/, ' · ') ?? ''} · ${papers(PARTS.frame.find(q => q.id === s.id), state.papers[s.id], tier === 'legendary', c).short}; its papers are in the Book` : '') + ' · press I to fit it' + (s.slot !== 'frame' && PARTS[s.slot].find(q => q.id === s.id)?.says ? ` · ${PARTS[s.slot].find(q => q.id === s.id).says}` : ''));
    }
}
// The box or parcel in reach that has something in it for you, as what the button would do; one that is locked says who has the key.
function boxHere(x = bike.x, z = bike.z, reach = 3) {
  const far = b => Math.hypot(b.x - x, b.z - z), b = [...boxes.BOXES, ...dropsNow].filter(q => far(q) < reach && !q.taken && (q.drop || !boxes.emptied(state, q))).sort((p, q) => far(p) - far(q))[0];
  return b ? { b, shut: !b.drop && boxes.locked(state, b), label: `open the ${boxes.nameOf(b)}`, go: () => openBox(b) } : null;
}
function openBox(b) {
  activities.reachDown();                 // on foot you bend down to it
  if (!b.drop && boxes.locked(state, b)) {
    sound.tock();
    if (!state.tried?.includes(b.id)) { (state.tried ??= []).push(b.id); save(); }
    return toast(`Locked. ${boxes.lockOf(b).say(state)}`, 6);
  }
  let things = b.drop ? [b.drop] : boxes.left(state, b).map(s => b.lock ? dressDrop(state, s) : s);
  if (!things.length) return;
  let show = [];                          // No Hurry: the parts new to you are not a card but the thing itself, big and turning, and on your bike if you like (hurry/play.js `finds`)
  if (hurryLoot && hurry?.quiet()) {
    if (!b.drop && !b.lock) things = hurryLoot.suited(things, [hurry.H.mine ?? state.build, ...(state.garage ?? []).map(q => q.build)], owns);
    things = things.map(s => { if (s.slot !== 'levers') return s; const [slot, id] = wholeSet(s.slot, s.id); return { ...s, slot, id }; });
    show = things.filter(s => hurryLoot.shown(s) && state.owned[s.slot]?.[s.id] === undefined);
  }
  boxMesh.open(b, things); sound.creak(1); setTimeout(() => sound.pickup(), 380);  music.cue('found');
  if (b.drop) { b.taken = true; parcels.push(b); (state.drops ??= []).push(b.drop.key); state.dropsGot = (state.dropsGot ?? 0) + 1; }
  else if (b.lock) { (state.unlocked ??= []).push(b.id); state.caps += boxes.LOCK_CAPS; }
  else state.found.push(...b.holds.filter(i => !state.found.includes(i)));
  const cards = opened = [], was = state.caps;
  for (const s of things) { const n = cards.length; handOver(s, b.drop ? `${tuckedIn(state, b.drop)} · more turn up as you ride` : ''); if (show.includes(s)) cards.length = n; }
  opened = null;
  if (show.length) hurry.finds(`In the ${boxes.nameOf(b)}`, show.map(s => { const p = PARTS[s.slot].find(q => q.id === s.id); return { part: [s.slot, s.id], c: s.condition ?? 1, label: title(p), facts: [gradeName(s.id), SLOTS[s.slot], works(s.slot, p)].filter(Boolean).join(' · ') }; }));
  if (b.lock || state.caps > was) setTimeout(() => sound.caps(), 700);      // and the caps in it, after the lid and the find
  if (cards.length === 1) found(...cards[0]);
  else if (cards.length) {                                  // each with what it is and how good, and the caps for the lot
    const brief = note => { const w = note.split(' · '), k = w.findIndex(q => q.endsWith('%')); return w.slice(0, k < 0 ? 1 : k + 1).filter(q => !/makes/.test(q)).join(', '); };
    const caps = state.caps - was + (b.lock ? boxes.LOCK_CAPS : 0), said = cards.map(([n, note]) => { const w = brief(note); return w && w.length < 60 ? `${n} (${w.toLowerCase().replace(/, (\d)/, ' $1')})` : n; });
    found(`${['', '', 'Two', 'Three', 'Four', 'Five', 'Six'][cards.length] ?? cards.length} things in the ${boxes.nameOf(b)}`, `${said.join(' · ')}${caps ? ` · +${caps} caps` : ''}`, 6 + cards.length * 2);
  }
  missionsAt = -1; dropSig = '';
  save();
}

// The workshop within reach, if any.
// The nearest, since the co-op and the bike shop face each other across the street.
const nearWorkshop = (x = bike.x, z = bike.z) => nearShop(world.REACH, x, z);
const nearShop = (within, x = bike.x, z = bike.z) => {
  const far = w => Math.hypot(w.x - x, w.z - z), i = world.WORKSHOPS.reduce((b, w, k) => b < 0 || far(w) < far(world.WORKSHOPS[b]) ? k : b, -1);
  return far(world.WORKSHOPS[i]) < within ? i : -1;
};

// The parts screen's backdrop (Finn, 2026-12-21: "the background of all of the menus for bike building was just like a
// still of where you paused, but like fuzzy"): this frame drawn once more and copied out small, which, stretched back up
// to the screen, is the blur. Stepped down by halves so it is soft, not blocky; a blur filter too where the browser has one.
function pausedStill() {
  renderer.render(scene, camera);
  let from = renderer.domElement, w = from.width, h = from.height;
  while (w > 160) {
    const c = document.createElement('canvas');
    c.width = w = Math.max(1, Math.round(w / 2)); c.height = h = Math.max(1, Math.round(h / 2));
    const g = c.getContext('2d');
    if (w <= 160) g.filter = 'blur(1.5px)';
    if (w <= 160) g.drawImage(from, -3, -3, w + 6, h + 6);   // a little past the edges, so the blur doesn't fade them out
    else g.drawImage(from, 0, 0, w, h);
    from = c;
  }
  return from;
}
// Your parts and the bike build open anywhere. At a workshop you can also buy and sell.
// Your builds, the last one worked on first, for the card at your shed: [[bike, its place in the garage]].
const unfinished = () => builds(state).map(b => [b, state.garage.indexOf(b)]);
// Parcels for this workshop are handed over at the door, whether you came to talk or to shop.
function handParcels(at, show = false) {                // show: seen done, where you stand (freightMesh.js)
  const here = state.parcels.filter(q => q.to === at), P = freight.placeOf(at);
  if (!here.length || !P) return;
  if (show) { const on = packed(state, resolve(state.build)); here.forEach((q, n) => handing.take(q, at, on.find(t => t.key === `parcel:${q.key}`)?.at, n)); }
  const pay = here.reduce((n, q) => n + q.pay, 0);
  state.parcels = state.parcels.filter(q => q.to !== at);
  state.jobsDone.push(...here.map(q => q.key));
  for (const q of here) freight.arrived(state, q);             // and it goes on their shelf
  stackLoad();
  earn(pay, `Delivered ${here.length === 1 ? freight.nameIt(here[0]) : here.length + ' parcels'} to ${P.name}.`);
  if (Math.floor(state.jobsDone.length / 2) > Math.floor((state.jobsDone.length - here.length) / 2)) thanks(BARE && P.keeper ? keeperName(at) : P.name);   // every second one
}
function onParcel(job) {
  const to = freight.placeOf(job.to);
  state.tracked = `parcel:${job.key}`;
  missionsAt = -1;
  setWaypoint({ x: to.x, z: to.z });
}
// Parcels at a counter (freight.js): with one waiting, the button picks it up and the shop is a button of its own beside it (Finn, 2027-01-01: "there should be a button like that's like pick up parcel, and another button that's
// like go into shop is what I mean"). The bike shops, and the corner store, the disc shop and the slingshot shop too. Off in the stories that aren't about riding round as you like.
const freightOn = () => (!SECOND || BARE) && !JUST_KEN && !state.trouble && repairs.fixed(state, 'phone') && (HURRY || BARE || !learning(state));
const counterBy = (x = bike.x, z = bike.z) => { const w = talkTo(x, z); return w >= 0 ? w : freightOn() ? freight.specialAt(x, z) ?? -1 : -1; };
let holdsAt = -1, holdsNow = 0;
const freightRoom = () => { const now = performance.now(); if (now - holdsAt > 400) { holdsAt = now; holdsNow = roomOf(state, bagRoom(resolve(state.build))); } return holdsNow; };
// What there is to do with parcels where you are: { id, label, go, job (one to pick up) }, or null.
function dealAt(x = bike.x, z = bike.z) {
  const id = counterBy(x, z); if (id === -1 || !freightOn()) return null;
  const here = state.parcels.filter(q => q.to === id), into = () => typeof id === 'number' ? openParts('shop') : (handParcels(id), activities.openShop(id === 'store' ? undefined : id === 'disc' ? 'discs' : 'club'));
  if (here.length) return { id, into, label: `hand over ${here.length > 1 ? `${here.length} parcels` : here[0].what ? `the ${freight.nameIt(here[0]).replace(/^a /, '')}` : 'the parcel'}`, go: () => { handParcels(id, true); keeperSays(id, freight.gotWords(here[0])); } };
  const job = freight.jobs(id, state).find(j => freight.roomFor(state, j, freightRoom()));
  return job ? { id, into, job, label: `pick up ${freight.nameIt(job)} for ${freight.nameOf(job.to, state)}`, go: () => pickUp(id, job) } : null;
}
function keeperSays(id, text) {
  const P = freight.placeOf(id), name = P.keeper ? keeperName(id) : 'whoever’s on the till', [x, z] = P.keeper ?? P.door;
  answer(name[0].toUpperCase() + name.slice(1), P.name, text, 6, { x, z }, false, { spoken: true });
}
function pickUp(id, job) {
  const q = freight.aboard(state, job);
  handing.give(q, id); onParcel(q); keeperSays(id, freight.givenWords(q, state)); stackLoad(); save();
}
function freightFrame(dt) {
  const me = activities.standing(), x = me?.x ?? bike.x, z = me?.z ?? bike.z;
  handing.frame(dt, x, z); activities.armful(handing.armful());
  couriers.step(dt, { x, z });
}
// The little map of where it goes, while the button offers one. Every frame, whatever is open: a menu over it puts it away.
function freightMap() {
  const me = activities.standing(), x = me?.x ?? bike.x, z = me?.z ?? bike.z, free = !speech && !second?.S.saying && !document.body.classList.contains('watching') && !bigmap.isOpen() && !settings.isOpen() && !workshop.isOpen() && !photo.busy() && (me ? activities.strolling() : promptEl.classList.contains('show') && atCounter());
  freightCard.show(free && dealAt(x, z)?.job || null, x, z);
}
// What the shopkeeper says this time (shopkeep.js hello): a story's own people have lines of their own.
function counterWords(at) { if (repairs.on(state)) { const who = repairs.CHAPTER.counters?.[at]; state.work.counter = who ? { shop: at, text: repairs.chat(state, who, true) } : null; } }
// Talking to whoever is at the counter, and the shop itself, are two buttons (Finn, 2026-12-26: "the multiple buttons for "talk to hal" and "shop" would be nice").
// The second is what opens the parts screen or the bag anywhere else: Square, or I on the keys.
function talkAtCounter(w) {
  handParcels(w); counterWords(w);
  const name = keeperName(w), [x, z] = world.WORKSHOPS[w].keeper; if (world.WORKSHOPS[w].late) { trading?.says(w); world.WORKSHOPS[w].turn = (world.WORKSHOPS[w].turn ?? -1) + 1; }
  answer(name[0].toUpperCase() + name.slice(1), world.WORKSHOPS[w].name, `“${window.yearCounter?.(w) ?? hello(w, state)}”`, 11, { x, z }, false, { spoken: true });
  save();
}
const atCounter = () => (talkTo() >= 0 || !!dealAt()) && !activities.busy() && !crash && !sprint && !alleycat && !meetups.racing() && !dares.run() && !activities.racing() && !party.invite() && Math.hypot(bike.vx, bike.vz) < 2.5 && !second?.offered(bike.x, bike.z)?.length;
const atBench = () => { const me = activities.standing(), at = me ? [me.x, me.z] : []; return talkTo(...at) >= 0 || nearGarage(8, ...at); };   // where Story mode lets you at the bike: a shop's counter, or your garage
// The nearest place Story mode lets you at the bike, for a lesson that wants one: your shed or a workshop. here: you are at it.
// what: 'home' for what is only done at your shed, 'wheels' for what wants a truing stand (yours has one, or comes to have, loot.js).
function benchNearest(what = '') {
  const h = here(), G = world.GARAGE, w = world.WORKSHOPS[shopNearest(h)], far = q => Math.hypot(q.x - h.x, q.z - h.z), home = what === 'home' || (what !== 'wheels' || canDo(state, 'wheels')) && far(G) <= far(w), at = home ? G : { x: w.keeper[0], z: w.keeper[1] };
  const me = activities.standing(), p = me ? [me.x, me.z] : [];
  return { x: at.x, z: at.z, name: home ? coop() ? homeName() : 'your shed' : w.name, home, here: home ? nearGarage(8, ...p) : talkTo(...p) >= 0 };
}
function openRoll() { looked('roll'); bag.open(); }      // Story mode's tools and pockets: the bag's button, or the last tab of the parts screen
function openParts(tab, atHome) {
  if (cozy?.on()) return;                             // the keys look round there
  if (hurry?.lent()) return toast(`This is ${hurry.lent()}’s bike. Yours is right in front of you.`, 4);
  const by = (q => q ? [q.x, q.z] : [])(activities.standing());
  if (workshop.isOpen()) return workshop.close();
  looked('bike');
  // One place at a time: your garage, or the shop whose counter you are at (where the Square button says "shop"), or neither.
  const home = tab !== 'shop' && (atHome ?? nearGarage(8, ...by)), at = home ? -1 : talkTo(...by);      // on foot, from where you stand
  handParcels(at);
  if (tab === 'shop' && at >= 0) counterWords(at);
  workshop.open(at >= 0 ? world.WORKSHOPS[at].name : home ? coop() ? 'The co-op house' : world.GARAGE.name : 'Trailside', at, tab, home, home ? null : pausedStill());
}

// Fast travel: every marker on the full map is somewhere you can jump to; in a story game, once you have been by it (the fog has cleared).
const canJump = s => !inStory(state) || fog.seen(...(s.mark ?? [s.x, s.z]));
function travelSpots() {
  const spots = state.known.map(i => [world.WORKSHOPS[i], i]).map(([w, shop]) => ({ shop, x: w.door[0] + w.face[0] * 6, z: w.door[1] + w.face[1] * 6, heading: Math.atan2(-w.face[0], -w.face[1]), name: w.name }));   // in the yard, facing the door
  for (const s of world.SEGMENTS) {             // a little way before the start, facing down the trail
    const heading = Math.atan2(s.pts[2] - s.pts[0], s.pts[3] - s.pts[1]);
    spots.push({ x: s.pts[0] - Math.sin(heading) * 8, z: s.pts[1] - Math.cos(heading) * 8, heading, name: `the start of the ${s.name.replace(/^The /, '')}`, mark: [s.pts[0], s.pts[1]], gate: s });
  }
  for (const i of state.summits) spots.push({ x: world.SUMMITS[i].x + 3, z: world.SUMMITS[i].z, heading: 0, name: `the ${US.feet(world.SUMMITS[i].asl)} summit` });
  if (STATION) spots.push({ x: STATION.arrive[0], z: STATION.arrive[1], heading: STATION.arrive[2], name: STATION.name, mark: [STATION.x, STATION.z] });
  spots.push({ x: world.GARAGE.x + world.GARAGE.face[0] * 4, z: world.GARAGE.z + world.GARAGE.face[1] * 4, heading: Math.atan2(-world.GARAGE.face[0], -world.GARAGE.face[1]), name: homeName() });
  return spots.concat(activities.spots());
}
// What a click on the full map does: on a marker it travels there, on the waypoint it clears it,
// on a mission it follows that, anywhere else it sets one. Returns { spot } (somewhere to travel to), { clear: true }, { mission } or { set: true }.
function mapTarget(p) {
  const near = (q, r) => Math.hypot(p.x - q.x, p.z - q.z) < r;
  if (state.waypoint && near(state.waypoint, 30)) return { clear: true };
  const spot = mayTravel(state.settings) && travelSpots().find(s => near(s.mark ? { x: s.mark[0], z: s.mark[1] } : s, 35));
  if (spot && canJump(spot)) return { spot };
  const far = m => Math.hypot(p.x - m.at.x, p.z - m.at.z), mission = !alleycat && missions().filter(m => m.at && far(m) < 30).sort((a, b) => far(a) - far(b))[0];
  return mission ? { mission } : { set: true, shut: spot || undefined };
}
function mapClick(p) {
  const { spot, clear, mission, shut } = mapTarget(p);
  if (clear) return setWaypoint(null);
  if (mission) { if (!(BARE && mission.id === 'story')) state.tracked = null; return pickMission(mission); }
  if (!spot) { setWaypoint({ x: p.x, z: p.z, mine: true }); if (shut) toast(`Waypoint set at ${shut.name}. Get there once and you can jump back to it from the map.`, 5); return; }
  if (HURRY && spot.shop !== undefined) return lookIn(spot.shop, true);      // a shop's mark: its page, which has the way there on it
  travelTo(spot);
}
function travelTo(spot) {
  const foot = activities.backToBike();               // walking about: the bike comes too, and you are stood by it there
  putBike(spot.x, spot.z, spot.heading);
  lined = spot.gate ?? null;                          // gone to a sprint's start: to race it
  if (foot) activities.hopOff(true);
  bigmap.close();
  if (lined && !foot) lineUp({ s: lined }); else toast(`Travelled to ${spot.name}.`);
}
// Puts the bike down at (x, z), stopped, stepping clear of any tree.
function putBike(x0, z0, heading) {
  endCrash();
  homeDays?.abandon();
  motoring.abandon();
  if (boating.on()) boating.abandon();                // afloat and taken somewhere else: the boat is put away
  flying.abandon();
  liftRide.abandon();
  trains.abandon();
  metro.abandon();
  cozy?.abandon();
  railbiking?.abandon();
  skiing.stop();
  horseback.stop(true);
  skating.stop();
  let x = x0, z = z0;
  for (let r = 0; world.blocked(x, z) && r < 12; r += 1.5) { x = x0 + r; z = z0 + r; }
  Object.assign(bike, { x, z, y: world.height(x, z), vx: 0, vz: 0, vy: 0, heading, steer: 0, wheelie: 0, wheelieRate: 0, grounded: true, walking: false });
  endRace();
  photo.cut();
  activities.cancelRun();
  firstFrame = true;
}
// Stuck in a pond, wedged in the trees or at the foot of a bank too steep to climb: back to the nearest clear path.
function unstick() {
  const r = world.rescue(bike.x, bike.z);
  if (!r) return toast('There is no path to go back to.');
  if (skating.on()) { skating.put(r.x, r.z, r.heading); firstFrame = true; return toast('Back on the nearest path.'); }
  if (skiing.on() && !liftRide.on()) { skiing.put(r.x, r.z, r.heading); firstFrame = true; return toast(`Back on ${world.trailAt(r.x, r.z, 30) || 'the nearest path'}.`); }
  if (horseback.on()) { horseback.put(r.x, r.z, r.heading); return toast(`Back on ${world.trailAt(r.x, r.z, 30) || 'the nearest path'}.`); }
  putBike(r.x, r.z, r.heading);
  stuckFor = 0;
  toast(`Back on ${world.trailAt(r.x, r.z, 30) || 'the nearest path'}.`);
}
if (!SECOND && !JUST_KEN) trickBook = window.trickBook = createTrickBook({ state, world, save: () => save(), using: () => padSeen ? 'pad' : touch.active ? 'touch' : 'keys', can: new Set(TRICKS.map(t => t[0])), here: () => { const h = here(); return { x: h.x, z: h.z, heading: h.heading }; },
  no: () => hurry?.still() ? 'In a moment. First, this.' : activities.busy() && !activities.onFoot() ? 'Finish what you’re doing first.' : !unmounted() ? 'Get back on your bike first.' : '',
  ride(spot, v) { if (activities.standing()) activities.rideAgain(); putBike(spot.x, spot.z, spot.heading); Object.assign(bike, { vx: Math.sin(spot.heading) * v, vz: Math.cos(spot.heading) * v, flip: 0, fakie: false, trick: '', combo: [], stall: '', grind: null }); stuckFor = 0; },
  roll(v) { if (bike.grounded && Math.hypot(bike.vx, bike.vz) < v) Object.assign(bike, { vx: Math.sin(bike.heading) * v, vz: Math.cos(bike.heading) * v }); },
  back(at) { if (activities.standing()) activities.rideAgain(); putBike(at.x, at.z, at.heading); }, walking: () => !!activities.standing() || bike.walking,
  front: () => resolve(state.build).brakes.id !== 'none', tow: () => (state.build.trailer ?? 'none') !== 'none', tip: () => hurry?.chapter() ?? null, good: () => { sound.pickup(); rumble(padNow, 0.3, 0.5, 120); },
  retune: () => { bike.tune = tuneNow(); }, say: words => toast(words, 4), opened: () => sound.tick?.() });
const keySteer = hands.keySteer;
let catRounds = null;    // the cat on its rounds (catwalk.js), on Homespoke
let second = null;       // the story Second Best Day Ever, while it plays its day outside in this world (second/day.js)
const NEAR0 = camera.near, FOV0 = camera.fov;
const offTheBars = () => horseback.on() || skiing.on() || skating.on() || motoring.on();   // no bell to ring: T is only the coffee
const keys = {}, tap = { hop: 0, shift: 0, shiftFront: 0 };   // held keys, and presses waiting for the next frame
const touch = createTouch();   // on-screen controls on a phone or tablet (touch.js): its buttons are sent as these keys
// The skill tree (skills.js): the tree in the yard and its lessons (school.js), and the tree close up (treeview.js). Not in the told stories, but in Story mode it is. No Hurry has only the small trees (thingtrees.js, findTrees).
if (BARE) (await import('./year/pace.js')).reach(state, storySave().part, storySave().step);      // each ability opens at its place in the story
const yearGrow = BARE ? await import('./year/growing.js') : null;           // and where there is still something to grow is on its maps
const yearFolk = BARE ? (await import('./year/teachers.js')).told : null;      // Story mode's own people teach in it
school = SECOND && !BARE || HURRY ? null : createSchool({ bench: benchNearest, story: yearFolk, things: BARE, state, scene, riders, here, sound, speak, lesson, toast, save, talks, compass, pad: () => padSeen, touch: () => touch.active,
  look: (x, z) => ({ t: year.t ?? state.year, ...(ZONE ? seasonHere(lookKey, x, z) : look) }), quiz: () => askSkill(), retune: () => { bike.tune = tuneNow(); }, watching: { skid: b => skidMark(b.x - Math.sin(b.heading) * 0.46, b.z - Math.cos(b.heading) * 0.46), ken: (e, k) => activities.film.hearKen(e, k) } });
treeView = !(school || HURRY) ? null : createTreeView({ state, scene, renderer, camera, tree: school?.tree ?? (() => null), fresh: school?.fresh ?? (() => new THREE.Group()), still: pausedStill, day: () => daylight().day > 0.35,
  go: { learn: learnSkill, drop: q => { school?.drop(); if (state.tracked === `skill:${q.id}`) pickMission({ id: state.tracked, at: null }); missionsAt = -1; }, aside: treeAside, eat: school?.eat, told: yearFolk, things: BARE, trees: !SECOND || BARE, save, bought: () => { sound.coin(); sound.surge(true); }, why: school?.why ?? (() => ''), where: school?.where ?? (() => null) } });
window.school = school; window.treeView = treeView;
// Decks, trucks, wheels and bearings for the boards (boardbench.js).
boardBench = window.boardBench = createBoardBench({ state, renderer, still: pausedStill, sound, save, toast, shopAt: HOBBY.top ? `the wall of wheels in ${HOBBY.top.name}` : world.PARKS ? 'a shop counter' : 'the wall of wheels in Topmount, on High Flange', changed: kind => { if (skating.on() && skating.board().kind === kind) skating.refit(); } });
// Story mode's tool roll and pockets, in the parts screen's and the bag's place (year/bag.js).
if (BARE) {
  const [{ createBag }, { rows }] = await Promise.all([import('./year/bag.js'), import('./year/pockets.js')]);
  bag = window.yearBag = createBag({ state, still: pausedStill, sound, pad: () => padSeen, save, rows: () => rows({ state, tiles: activities.bagTiles, onFoot: () => activities.onFoot(), bike: () => openParts('bike') }), toBike: () => openParts('bike') });
}
addEventListener('keydown', e => {
  sound.start();
  if (bag?.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); e.stopImmediatePropagation(); return bag.key(e); }   // over a scene too, which mustn't hear it
  if (second?.holds || moments?.on()) return;         // the story, or a scene you play, reads the keys itself
  if (e.target.matches?.('input, select')) return;    // typing a rig name is not riding
  if (dayPage.isOpen() && !settings.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return dayPage.key(e); }
  if (treeView?.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return treeView.key(e); }
  if (boardBench?.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return boardBench.key(e); }
  if (jobs.isOpen() && !settings.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return jobs.key(e); }
  if (shopGuide?.isOpen() && !settings.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return shopGuide.key(e); }
  if (trickBook?.isOpen() && !settings.isOpen()) { if (!/^F\d+$/.test(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault(); return trickBook.key(e); }
  if (trickBook?.on() && !e.repeat && !covered() && !activities.busy() && trickBook.press(e.code)) return;
  if (e.repeat && (trickBook?.justClosed() || shopGuide?.justClosed() || bag?.justClosed() || boardBench?.justClosed() || treeView?.justClosed() || dayPage.justClosed() || jobs.justClosed())) return;
  if (!workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen()) {     // what is up on a mount has some of the keys (mounted.js); G brings it up, on the bike once the gears are automatic
    if (mounted.key(e, true)) return e.preventDefault();
    if (e.code === 'KeyG' && !e.repeat) { const m = mountNow(); if (m && (m.kind !== 'bike' || bike.auto) && mounted.raise(false)) return; }
  }
  keys[e.code] = true;
  if (e.code === 'KeyU' && !e.repeat && !covered() && popWing()) return;
  if (e.code === 'KeyG' && grip.air && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen()) { grip.mine = true; return; }      // off the ground, G is the line
  if (photo.busy()) { photo.key(e); if (e.code !== 'F12') e.preventDefault(); return; }
  if (e.code === 'KeyP' && !e.repeat && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen()) {   // photos are taken on foot
    if (activities.onFoot()) return photo.photo();
    if (!activities.busy()) toast('Photos are taken on foot: stop and hop off (H) first, then P, or the camera in the bag.', 3);
  }
  if (activities.busy() && e.code === 'Tab') e.preventDefault();   // on foot, Tab opens the bag, not the next link
  const screen = workshop.isOpen() || bigmap.isOpen() || settings.isOpen();
  if (e.code === 'KeyL' && !e.repeat && !screen && lampTime()) return lampPress();
  if (e.code === 'KeyO' && !e.repeat && !workshop.isOpen() && !settings.isOpen() && (!activities.busy() || activities.onFoot())) { bigmap.close(); return jobs.open(); }   // the mission book, from the bike, on foot or the map
  if (activities.onFoot() && !screen && e.code === 'KeyG') { if (e.repeat) return; return activities.cell.up ? activities.cell.hide() : phone(); }   // on foot and sat down, your phone, out and away
  if (activities.onFoot() && !screen && e.code === 'KeyM' && !e.repeat) return bigmap.open(here());   // walking about, the map opens as it does riding
  if (activities.onFoot() && !screen && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) activities.hotKey(e.code);   // 1 to 9 pick what is in hand
  if (e.code === 'Backslash' && !e.repeat && !screen && activities.game() === 'kendama') return kenCard.open(!kenCard.on());
  if (e.code === 'KeyH' && !e.repeat && !screen && activities.onFoot()) { const again = activities.gearNext(); if (again) return again(); }      // H is off a board or skis, and on again
  if (activities.busy() && !screen && e.code !== 'Escape') return;   // off the bike, the keys only aim and throw
  if (workshop.isOpen() && ((e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) || (e.code === 'KeyU' && !e.repeat))) { e.preventDefault(); return workshop.undo(); }   // undo in the parts screen
  if (workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen() && workshop.key(e)) { e.preventDefault(); return; }   // the highlight, the tabs and the rest of its legend
  if ((horseback.on() || motoring.on()) && !screen && !['Escape', 'Enter', 'KeyE', 'KeyH', 'KeyM', 'KeyR', 'KeyN', 'KeyV', 'KeyY', 'KeyT'].includes(e.code)) { if (e.code === 'Space') e.preventDefault(); return; }   // on a horse the keys are the horse's, but for what is in your hand
  if ((horseback.on() || motoring.on()) && !screen && e.code === 'KeyE' && !e.repeat) return doAction();
  if (swap.open && swapKey(e.code)) return e.preventDefault();
  if (e.code === 'Tab' && !screen && swapLive()) return e.preventDefault();                  // held, the switch; let go sooner, swapFrame does what it always did
  if (e.code === 'Tab' && !screen && (skiing.on() || skating.on())) { e.preventDefault(); if (!e.repeat) doAction(true); return; }      // on a board or skis: all there is to do with them
  if (e.code === 'KeyH' && !e.repeat && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen() && !crash) stepOff();
  if (e.code === 'KeyT' && !e.repeat && !offTheBars() && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen()) {   // T rings the bell
    ringBell();
  }
  if ((e.code === 'KeyB' || e.code === 'KeyI') && !bigmap.isOpen() && !settings.isOpen()) { if (atCounter() && !workshop.isOpen()) intoShop(); else if (bag && e.code === 'KeyI' && !workshop.isOpen()) openRoll(); else openParts(); }
  if (e.code === 'Enter' && !e.repeat && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen()) doAction();
  if (bigmap.isOpen() && !bigmap.wide() && ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(e.code)) { e.preventDefault(); bigmap.step(/Down/.test(e.code) ? (e.code[0] === 'P' ? 5 : 1) : (e.code[0] === 'P' ? -5 : -1)); }   // through the map's missions
  if (bigmap.isOpen() && !bigmap.wide() && (e.code === 'Enter' || e.code === 'NumpadEnter') && !e.repeat) bigmap.choose();
  if (bigmap.isOpen() && ['Equal', 'NumpadAdd', 'Minus', 'NumpadSubtract'].includes(e.code)) bigmap.zoom(/Equal|Add/.test(e.code) ? 1 : -1);   // + and - zoom the full map
  if (bigmap.isOpen() && e.code === 'KeyE' && !e.repeat) bigmap.chart();   // every island, and back
  if (e.code === 'KeyM' && !workshop.isOpen() && !settings.isOpen()) bigmap.isOpen() ? bigmap.close() : bigmap.open(here());
  if (e.code === 'Escape' && kenCard.live()) return kenCard.open(false);
  if (e.code === 'Escape' && !screen && activities.quit()) return;   // off the bike: back on it (on foot, only by the bike)
  if (e.code === 'Escape') {                          // closes whatever is open; with nothing open, it is the settings
    if (workshop.isOpen() || bigmap.isOpen() || settings.isOpen()) { if (workshop.isOpen()) workshop.back(); bigmap.close(); settings.close(); }
    else if (feelCard.live()) feelCard.open(false);
    else if (!e.repeat) settings.open();
  }
  if (e.repeat) return;                               // the rest act once per press
  if (e.code === 'Space') tap.hop = 1;
  if (e.code === 'KeyQ') tap.shift = -1;
  if (e.code === 'KeyE') tap.shift = 1;
  if (e.code === 'Digit1') tap.shiftFront = -1;
  if (e.code === 'Digit2') tap.shiftFront = 1;
  if (e.code === 'KeyG') bike.auto = true;
  // Riding, from the left hand (activities.js rideSmoke): N a drag on a cigarette, V a sip of beer, Y a bite of a snack, T a sip of coffee (with a bell on the bar and no cup going, T is only the bell).
  const HAND_KEYS = { KeyN: 'smoke', KeyV: 'beer', KeyY: 'snack', KeyT: 'coffee' };
  if (HAND_KEYS[e.code] && !(e.code === 'KeyT' && !offTheBars() && !(state.cup > 0) && (state.build.bell ?? 'none') !== 'none') && !e.repeat && !bigmap.isOpen() && !settings.isOpen()) tap.drag = HAND_KEYS[e.code];
  if (e.code === 'KeyR' && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen() && !activities.dragging()) unstick();   // during a drag, R picks a smoke trick
});
addEventListener('keyup', e => { keys[e.code] = false; mounted.key(e, false); });
addEventListener('pointerdown', () => sound.start());
const held = (...codes) => codes.some(c => keys[c]) ? 1 : 0;

// The Sharpness setting: how many dots are drawn for each one of a plain screen, at most the screen's own (and 2).
const SHARP = { full: 2, balanced: 1.5, fast: 1 };
function sharpen() {
  const r = Math.min(devicePixelRatio, SHARP[state.settings.sharp] ?? 2);
  if (r !== renderer.getPixelRatio()) renderer.setPixelRatio(r);   // this sizes the canvas again too
}
function resize() {
  sharpen();
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// What the sound needs of the bike's surroundings: how much lake is near, and whether it is in the open.
function surroundings() {
  const eye = camera.position;   // the birds singing out of sight: the kinds about here, now (birds.js)
  return { open: world.openAt(eye.x, eye.z) || bike.surface === 'road' ? 1 : 0, litter: heard.woods * (1 - heard.pine) * (1 - lookHere.leaves), needles: heard.woods * heard.pine,   // how much fallen leaf the tyres are in, and pine needle
    birds: kindsAt(eye.x, eye.z, monthOf(year.life), 1 - daylight().day) };
}
// What is within earshot of the camera (ambience.js mixes it): how much wood and how much of it pine, and the water by kind,
// louder the nearer, with the side it is on. Looked at twice a second wherever you are; the mix itself follows each frame.
const RINGS = [[4, 1], [12, 0.8], [26, 0.45], [50, 0.2]];
const heard = { ice: false, woods: 0, pine: 0, still: 0, stream: 0, sea: 0, side: 0, wind: 0 };
let sinceEnv = 1;
function listen() {
  const { x, y, z } = camera.position, e = camera.matrixWorld.elements, up = Math.max(0, y - world.height(x, z) - 12), far = 1 / (1 + up / 25);   // from a glider it all falls away
  let under = 0, side = 0, all = 0, ice = false;
  for (let a = 0; a < 8; a++) under += world.woodsAt(x + 14 * Math.cos(a * 0.785), z + 14 * Math.sin(a * 0.785)) ? 1 : 0;
  const near = treesNear(x, z, 25), wet = { still: 0, stream: 0, sea: 0 };
  for (const [r, loud] of RINGS) {
    const here = { still: 0, stream: 0, sea: 0 };
    for (let a = 0; a < 12; a++) {
      const dx = Math.cos(a * 0.5236), dz = Math.sin(a * 0.5236), px = x + dx * r, pz = z + dz * r, on = world.surfaceAt(px, pz);
      if (on !== 'water' && on !== 'ice') continue;
      const body = pieceAt(px, pz)?.body;
      if (on === 'ice') ice = true;
      const kind = !body ? 'stream' : isSea(body) ? 'sea' : body.kind === 'brook' || body.kind === 'river' ? 'stream' : 'still';
      here[kind] = Math.min(1, here[kind] + 0.4);
      side += loud * (dx * e[0] + dz * e[2]); all += loud;
    }
    for (const k in wet) wet[k] = Math.max(wet[k], loud * here[k]);
  }
  Object.assign(heard, { woods: under / 8 * far, pine: near.length ? near.filter(n => world.TREES[n][3] === 0).length / near.length : 0,
    still: wet.still * far, ice, stream: Math.max(wet.stream, 0.4 * roarAt(x, z)) * far, sea: wet.sea * far, side: all ? side / all : 0, wind: Math.hypot(...windAt(state.wind ?? freshWind(), x, z, riding.shelter)) });
}
function hearWorld(dt) {
  if ((sinceEnv += dt) > 0.5) { sinceEnv = 0; listen(); sound.setEnv(surroundings()); }
  const { h, day } = daylight(), off = activities.busy() || crash;
  sound.ambient(dt, { mix: mix({ ...heard, leaves: lookHere.leaves, rain: falling, snowing: year.snowing, frozen: lookHere.frozen, t: year.life, h, dark: 1 - day, speed: off ? 0 : Math.hypot(bike.vx, bike.vz) }),
    side: heard.side, rate: cricketRate(year.life), speed: off ? 0 : Math.hypot(bike.vx, bike.vz), paused: bag?.isOpen() || boardBench?.isOpen() || treeView?.isOpen() || settings.isOpen() || workshop.isOpen() || bigmap.isOpen() || dayPage.isOpen() || jobs.isOpen() || shopGuide?.isOpen() || trickBook?.isOpen() || photo.busy() });
  const p = camera.position, own = secondFire ? [secondFire[0], secondFire[2]] : null, mine = activities.fireAt(), roof = workshop.isOpen() ? 'roof' : activities.under();
  earshot.frame(Math.min(dt, 0.2), { x: p.x, y: p.y, z: p.z, e: camera.matrixWorld.elements, bike, day, h, rain: year.snowing ? 0 : falling, ice: heard.ice && lookHere.frozen && !workshop.isOpen(), told: !!SECOND,
    lift: liftRide.on() && !theBus?.on() && !carriers?.on(), train: trains.on() || metro.on(), shop: workshop.isOpen(), roof, folk: world.BAR ? barFolk() : 0,
    fires: [own, mine && [mine[0], mine[2], mine[3]], ourTown?.fireBy(p.x, p.z, 16), hangouts.fireBy(p.x, p.z, 16, partyNow)].filter(Boolean) });
  townNights?.frame(dt);
}
const barFolk = () => ['bar', 'barfire', ...(partyNow ? ['party'] : []), ...(MEET.on ? [MEET.on] : [])].reduce((n, id) => { const h = HUBS.find(o => o.id === id); return n + (h ? hangouts.members(h).length : 0); }, 0);
// What each place sounds like, and the animals and trains about (earshot.js).
const earshot = createEarshot({ world, sound, lifts, runs: running, trains: trains.cars ?? [], herds: HERDS, docks: MARINAS.flatMap(M => [M.start, M.end]), roarAt,
  tubs: (world.SIGHTS || []).filter(s => s.k === 'tub').map(s => [s.x, s.z]) });
window.earshot = earshot;
// The town's outdoor movie and its tiny radio (townNights.js), once the game is running, on a map with a town of its own.
let townNights = null;
if (ourTown?.of('library').length) setTimeout(() => import('./townNights.js').then(m => {
  townNights = m.createNights({ scene, camera, world, town: ourTown, state, activities, album, map: MAP_ID, sound, bike, bikeMesh: () => bikeMesh, crashed: () => !!crash, daylight, busy: () => !!speech && !speech.line.air || sceneHolds(),
    say: (who, words, secs) => { if (!speech || speech.line.air) { hush(); speech = { line: lineOf(who, '', words, secs, { passing: true, spoken: true, air: true }) }; sayPiece(); } } });
}).catch(e => console.warn('town nights:', e)), 1500);

const camGoal = new THREE.Vector3();
shownBody(() => crash && ragdoll);
let shoved = null;      // thrown off by a story, and how (year/keepers.js)
let crash = null, crashThud = 0, ragdoll = null, upAt = -Infinity;   // a crash under way (ragdoll.js), when to thud again, the thrown rider's mesh, and when you last got up

// The rider on the bike shows, or not (thrown off in a crash).
function riderShows(on) {
  const u = bikeMesh.userData;
  if (u.body) u.body.visible = on;
  for (const l of u.limbs || []) for (const m of Object.values(l).flat()) m.visible = on;
}
// Back on the bike where it lies, stopped and upright. (Also when the crash is cut short by going back to a path.)
function endCrash(getBack, riding = false) {
  if (!crash) return;
  if (getBack) {
    const g = getUp(crash), hip = joint(crash, 'pelvis');
    if (riding) { g.x = hip[0]; g.z = hip[2]; g.heading = wayRound(g.x, g.z, crash.way); }      // straight back up (tumble.js): from where you are, the way you were going, round what is ahead
    let { x, z } = g;
    for (let r = 0; world.blocked(x, z) && r < 6; r += 0.5) { x = g.x + r * Math.cos(g.heading); z = g.z - r * Math.sin(g.heading); }
    Object.assign(bike, { x, z, y: world.height(x, z), vx: 0, vz: 0, vy: 0, heading: g.heading, lean: 0, steer: 0, flipOver: 0, flipDir: 0, flipped: 0, wheelie: 0, wheelieRate: 0,
      nose: 0, noseRate: 0, looped: 0, table: 0, tableMost: 0, slide: 0, drift: 0, pump: 0, grounded: true, walking: false, skid: false, hopping: false });
    if (riding) { const v = Math.max(FALLS.least, crash.v * FALLS.keep); bike.vx = Math.sin(bike.heading) * v; bike.vz = Math.cos(bike.heading) * v; sound.surge(true); }
    poseBike(bikeMesh, bike, false, 0.02);
    upAt = performance.now();
  }
  crash = null;
  if (ragdoll) ragdoll.visible = false;
  riderShows(true);
}
// A frame of a crash: the rider and the bike tumble and slide to a stop, the camera watches, and then
// the rider gets up (or sooner, with hop or the action button, once UP_AFTER has passed).
const UP_AFTER = 0.4;      // s (it was 1 until ragdoll crashes came on for everybody, 2026-12-28)
function crashFrame(dt, pad) {
  sound.quiet();
  const done = stepCrash(crash, dt, world);
  if ((crashThud -= dt) <= 0 && crash.hardest > 2) {   // each knock on the ground or a trunk, a thud at most every 0.15 s
    sound.land(Math.min(1, crash.hardest / 8));
    rumble(pad?.pad, Math.min(1, crash.hardest / 8), 0.4, 90);
    crash.hardest = 0; crashThud = 0.15;
  }
  if (sprint) { sprint.t += dt; if (!sprint.f.down) { sprint.f.feet++; sprint.f.down = true; } }   // the clock does not stop for a crash
  watch.crash(dt);
  const u = bikeMesh.userData, f = bikeFrame(crash, u.L);
  bikeMesh.position.set(...f.origin);
  bikeMesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.x), new THREE.Vector3(...f.y), new THREE.Vector3(...f.z)));
  riderShows(false);
  if (!ragdoll) { ragdoll = buildRagdoll(who()); scene.add(ragdoll); }
  ragdoll.visible = true;
  poseRagdoll(ragdoll, n => joint(crash, n));
  const [px, py, pz] = joint(crash, 'pelvis'), cx = Math.sin(riding.yaw), cz = Math.cos(riding.yaw);
  camGoal.set(px - cx * 5, py + 2.6, pz - cz * 5);
  camera.position.lerp(camGoal, 1 - Math.exp(-3 * dt));
  camera.position.y = Math.max(camera.position.y, world.height(camera.position.x, camera.position.z) + 1);
  camera.lookAt(px, py + 0.3, pz);
  sun.position.set(px + 50, py + 80, pz + 30);
  sun.target.position.set(px, py, pz);
  updateTiles(px, pz);
  const F = fallCan(), asked = tap.hop || pad?.hop || (F.up && (pad?.pad.buttons[0]?.pressed || held('KeyW', 'ArrowUp')) && !crash.pushed), soon = F.up ? FALLS.up : UP_AFTER, up = done || (crash.t > soon && asked);
  if (crash.pushed && !(pad?.pad.buttons[0]?.pressed || held('KeyW', 'ArrowUp'))) crash.pushed = false;      // (the pedal that was down as you fell is let go of first)
  tap.hop = tap.shift = tap.shiftFront = 0;
  hud.textContent = `0 mph · ${crash.kind === 'hit' ? 'crashed!' : crash.kind}`;
  promptSays(crash.t > soon ? `${pad ? '◯' : touch.active ? 'Hop' : 'Space'}: get up${F.back ? ` · Hold ${pad ? '△' : touch.active ? 'Act' : 'Enter'}: catch yourself` : ''}` : '');
  promptEl.classList.toggle('show', crash.t > soon);
  if (up) endCrash(true, F.up && !!asked);
  trailFx.frame(dt, { x: px, z: pz });
  moveChairs(performance.now());
  minimap.draw(bike, mapMarks(false), []);
  renderer.render(scene, camera);
}
const PAID_ROLL = 30 / US.FT;             // a skid, or pedalling backwards on a fixed gear, counts as a trick from here
let last = performance.now(), firstFrame = true, wheelieRun = 0, skidRun = 0, backRun = 0, slow = 0, trail = '';
let sinceTune = 0, sinceSave = 0;
let footCamera = null;   // the way the camera looked on foot, for the first frame back on the bike
let screenWas = false;   // the parts, the map or the settings were up last frame
let mapCursor = null, stuckFor = 0, missionStick = 0;   // missionStick: the right stick's repeat through the map's missions; where the controller points on the full map; seconds spent trying to move and not moving
let pedalledUp = false;   // the front-wheel-up run so far was pedalled (a wheelie), not a manual
let sprint = null;   // the sprint being raced (runs.js): { s: the segment, t: seconds so far, k: how far along its points }
let lined = null;    // the sprint you have lined up for, until its start line
const gateWas = { x: 0, z: 0 };   // where the bike was last frame: a sprint starts as it crosses the start line
function endRace() { sprint = lined = null; ghost.cancel(); }
// Racing a sprint is asked for (Finn, 2026-12-25, of gates that start one by themselves; runs.js times you through them without a word):
// at its gate with the action button, or by heading there: its start is what you follow, your waypoint, or where the map took you.
const parLine = s => `Par ${clock(s.par)}${s.name in state.best ? `, your best ${clock(state.best[s.name])}${state.ghosts[s.name] ? ': race your ghost' : ''}` : ''}`;
function lineUp({ s, past }) {
  if (past) return startRace(s);
  lined = s;
  toast(`${s.name}: ready when you are. ${parLine(s)}. The clock starts at the wooden post.`, 5);
}
function startRace(s) {
  lined = null;
  sprint = startSprint(s);
  ghost.start(s.name);
  toast(`${s.name}: go! ${parLine(s)}. Enter or d-pad ◀ ▶ gives up.`);
  sound.go();
}
// A story's own places are not that: Dee's race down ends on the start of another sprint, and its clock and par came up over Dee's (Finn, 2026-12-30: "there's a timer glitch").
function meantTo(s) {
  if (lined === s) return true;
  if (window.yearCourse?.()) return false;
  if (second && !state.tracked?.startsWith('skill:')) return !!state.waypoint?.mine && Math.hypot(state.waypoint.x - s.pts[0], state.waypoint.z - s.pts[1]) < 10;
  const at = (q, r) => q && Math.hypot(q.x - s.pts[0], q.z - s.pts[1]) < r;
  if (at(state.waypoint, 10) || repairs.ASKS.some(q => state.tracked === `side:${q.id}` && (q.count === true || q.count === 'sprint'))) return true;
  return at(followed()?.target, 1);
}
// A sprint ridden from end to end, raced or not: its best, par's gold, what it pays, and what is said of it.
function sprintDone(run, raced, hush) {
  const { s, t, cut } = run, best = state.best[s.name], par = t <= s.par && !cut, gold = par && !state.golds.includes(s.name);
  const r = remember(state, s.name, 'a', t, run.f, { best: best ?? null, cut });
  if (gold) state.golds.push(s.name);
  if (par) skills.hit('sprint');
  state.best[s.name] = Math.min(best ?? Infinity, t);
  did('sprint', 1, s.name);                          // awards.js
  if (r.fastest) keepGhost(state, s.name, run);
  const pay = (best == null ? 5 : t < best ? 2 : 0) + (gold ? 5 : 0) || 1;
  if (!raced) {
    state.caps += pay;
    sound.caps();
    save();
    return hush || runSign(s.name, t, r, `${par ? 'under par · ' : ''}+${pay} cap${pay === 1 ? '' : 's'}`);
  }
  sound.pickup();
  earn(pay, `${s.name}: ${clock(t)}${par ? ', under par!' : cut ? ', cutting the course (par needs the trail)' : ''}${best == null ? '' : t < best ? ' A new best.' : ` Your best is ${clock(best)}.`}${r.cleanest && !r.first ? ` Your cleanest: ${faultWords(r.c)}.` : ''}`);
}
function trailDone({ c, way, t, f }, hush) {
  const r = remember(state, c.name, way, t, f);
  if (r.fastest || r.cleanest) save();
  if (!hush) runSign(`${c.name}, ${wayWord(c, way)}`, t, r);
}
const learnEv = { stood: 0, kept: 0, pumps: 0, hops: 0, stops: 0, off: 0, on: 0 }, learnWas = {};   // the first ride's lessons (story.js)
let alleycat = null; // the alleycat being ridden: { stops, got, t, par } (story.js)
let sinceStory = 1;     // told at once on the first frame: a new game opens on its cutscene

// Pete's errand lit on the minimap in the waypoint's purple: his stretch of trail to the bag, and back again with it.
function errand() {
  if (!BAG || state.pete === 'returned') return null;
  const asked = state.peteAsked || (state.waypoint && Math.hypot(state.waypoint.x - BAG.x, state.waypoint.z - BAG.z) < 1);
  return (state.pete === 'carried' || asked) && { pts: BAG.pts, color: '#d946ef' };
}

// The lines lit on both maps: the race you are in or lined up for, a course somebody has set you (year/sides.js), an activity's own, Pete's errand, and
// the way over the roads and trails to where you are headed (wayto.js): your own waypoint if you have set one, else the ★.
const way = createWay(), RACE_LINE = '#38bdf8', GOLD_LINE = '#facc15', WAY_LINE = '#e879f9';
let headed = null;
function wayGoal() {
  if (state.settings.wayLine === false || sprint || lined || window.yearCourse?.()?.run) return null;      // a course is lit by itself
  const w = state.waypoint, star = !alleycat && followed(), at = star?.target;
  if (w && !star?.race && !(at && Math.hypot(w.x - at.x, w.z - at.z) < 2)) return { x: w.x, z: w.z, color: WAY_LINE };
  return at ? { x: at.x, z: at.z, color: GOLD_LINE } : null;
}
function litWays(dt, from) {
  const race = sprint ? { pts: sprint.s.pts.slice(sprint.k), color: RACE_LINE } : lined ? { pts: lined.pts, color: RACE_LINE } : null, set = window.yearCourse?.();
  headed = wayGoal(); way.step(from, headed, dt);
  const on = headed && way.from(from, headed);
  return [...on ? wayLines(on, headed.color) : [], set && { pts: set.pts, color: RACE_LINE }, race, activities.route(), errand()].filter(Boolean);
}
// How far that is, for the full map's line.
function wayLong() { const on = headed && way.from(here(), headed); return on ? `${US.far(on.long)} to the ${headed.color === WAY_LINE ? 'waypoint' : '★'} by road and trail · ` : ''; }

// Somebody by the trail: talk to them, and then, with something in the bag they might like, give them something (likes.js).
let talkedTo = null, talkedAt = -1e9;
function folkOffer(p) {
  const them = p.area ? goingAbout.of(p.area) : p.likes && goingAbout.all.find(q => q.id === p.id), asked = them && along.asking(them);
  if (asked) return { say: `go with ${p.name}`, says: 'goes along', go: () => goAlong(them) };      // walk off, and it was only an idea
  if (!p.likes || talkedTo !== p.likes || performance.now() - talkedAt > 60e3 || !activities.canGive()) return { say: `talk to ${p.name}`, says: `talks to ${p.name}`, go: () => { talkedTo = p.likes; talkedAt = performance.now(); talk(p); } };
  const again = () => { talkedAt = performance.now(); talk(p); };
  return { say: `give ${p.name} something`, says: `gives ${p.name} something`, go: () => activities.giveCard({ name: p.name, key: p.likes, talk: again, took: (t, ok) => goingAbout.took(p, t, ok), says: line => { talkedAt = performance.now(); answer(p.name, p.name, `“${line}”`, 7, p, false, { spoken: true }); } }) };
}
// Talking to someone by the trail: what they want, and a sale if a bike in your garage is what they want.
function talk(p) {
  const say = (heading, text, more) => answer(p.name, heading, text, 11, p, false, { spoken: true, ...more });   // what they say goes when you ride off
  const asks = repairs.wants(state, p);
  if (asks) {
    storyEvents(askSide(state, asks, padSeen, touch.active));
    if (!state.tracked && !storyNow(state, bike)) state.tracked = `side:${asks}`;   // nothing else on: the star goes to what they asked
    return;
  }
  const back = p.likes && goingAbout.recall(p);         // what you gave them last time
  if (back) { if (back.got) toast(`${p.name} kept you something: ${plain(back.got)}. It’s in the bag.`, 5); save(); return say(p.name, `“${back.say}”`); }
  const job = p.likes && newfolk.talk(p.likes);          // the mail, the pumpkins, toast (newfolk.js)
  if (job) { const w = goingAbout.all.find(q => q.id === p.id); if (w) w.hold = 8; return say(p.name, `“${job}”`); }
  const news = repairs.remark(state, p);
  if (news) { save(); return say(p.name, `“${news}”`); }
  const ask = p.moved?.ask, asked = ['visitor', 'angler'].includes(p.role) && ask && state.side?.on?.[ask.id] && !state.side.done?.includes(ask.id);
  const line = !(p.role === 'lost' && state.pete === 'carried') && repairs.chat(state, p.name, p.role !== 'visitor' && !asked);   // the story's small talk, turn about with their own business
  if (line) { save(); return say(p.name, `“${line}”`); }
  if (asked) return say(ask.goal, `“${ask.say}”`);   // what they asked, again
  // Off somewhere, and would like company: a local once you know each other.
  const them = p.area ? goingAbout.of(p.area) : p.likes && goingAbout.all.find(q => q.id === p.id), off = them && (BARE || !p.area || metLocal(state, p.area) && (stamped(state, p.area) || want(state, p.area)?.lead)) && along.ask(them);
  if (off) { them.hold = 6; return say(p.name, `“${off}”`); }
  if (p.role === 'visitor') return say(p.name, typeof p.line === 'function' ? p.line(state) : p.line);
  if (p.role === 'local') {
    if (BARE) { const w = goingAbout.of(p.area); return say(p.name, `“${w?.begun ? goingAbout.tell(w) : 'Lovely day for it. I haven’t decided what it is yet.'}”`); }     // (no leads or stamps in Story mode)
    // What they are at just now comes before a reminder of what they asked, once a place (goingabout.js); never before a hello or a stamp.
    const a = p.area, on = metLocal(state, a) && (stamped(state, a) || want(state, a)?.lead) && goingAbout.fresh(a);
    if (on) return say(a.name, `“${on}”`);
    const r = talkLocal(state, a); goingAbout.hold(a);
    answer(p.name, r.goal || a.name, `“${r.text}”`, 11, p, false, { mission: !!r.first });
    if (r.stamp) stampCard(r);
    else if (want(state, a) && state.tracked !== `local:${a.id}`) { missionsAt = -1; const m = missions().find(q => q.id === `local:${a.id}`); if (m) pickMission(m); }   // on the star, as a stash tip is
    missionsAt = -1;
    return save();
  }
  const kept = state.garage ?? [];
  if (p.role === 'angler' && ask && p.moved.order !== 'bridge') return say(p.name, `“${ask.steps.at(-1).say}”`);   // Dee up the hill, no water to talk about
  if (p.role === 'angler') {          // a tip for this water, now: the best the first time, the next best after
    const n = (state.anglerTips ??= {})[p.name] = (state.anglerTips[p.name] ?? -1) + 1;
    return say(p.name, (n ? 'Another thing. ' : `${p.line} `) + advice(p.body, { hour: state.settings?.daynight ? sunHour(state.clock, state.year) : 12.5, rain: state.weather?.raining ? 1 : 0, ice: world.isFrozen?.() && world.surfaceAt(p.x + Math.sin(p.facing) * 3, p.z + Math.cos(p.facing) * 3) === 'ice', n, polar: polarOf(state), month: state.year }));
  }
  if (p.role === 'lost') {
    if (state.pete === 'carried') {
      state.pete = 'returned';
      earn(BAG_PAY, `Gave Pete back the saddlebag.`);
      return say(p.name, 'You found it! My keys, my wallet, my good tire levers. Here, have this for your trouble.');
    }
    if (state.pete === 'returned') return say(p.name, 'Thanks again. Never riding with a rubber-band saddlebag again.');
    state.peteAsked = true;
    setWaypoint({ x: BAG.x, z: BAG.z, for: 'pete' });
    return say('Find my saddlebag?', `${p.line} It'll be beside the trail somewhere past here. I've marked about where on your map.`, { mission: true });
  }
  if (p.role === 'racer') {
    const s = world.SEGMENTS.find(q => q.name === p.segment), best = state.best[s.name];
    return say(`The ${s.name}`, `${p.line} Par's ${clock(s.par).slice(0, -2)}.${best ? ` Your best is ${clock(best).slice(0, -2)}${best <= s.par ? '. Not bad.' : '. Keep trying.'}` : ' Have a go.'}`);
  }
  if (state.sold?.[p.id]) return say(`The ${state.sold[p.id].name}`, 'Riding it every day. Best bike I ever had.');
  const fits = kept.map((b, i) => ({ b, i })).filter(({ b }) => whole(b) && p.kind.test(resolve(b.build)));   // a bike with a part taken off isn't sold
  if (!fits.length) return say(`Wants a ${p.kind.name.toLowerCase()}`, `${p.line} (${p.kind.blurb}) Build one, keep it in your garage, then come and find me.`);
  activities.menu(`${p.name} wants ${aKind(p)}`, fits.slice(0, 3).map(({ b }) => ({
    label: `Sell them the ${b.name} for ${offer(p, worth(b))} caps`, note: `From your garage, with its ${b.parts.length} parts`,
    go() {
      const i = state.garage.indexOf(b), pay = offer(p, worth(b));
      sellBike(state, i);
      (state.sold ??= {})[p.id] = { name: b.name, build: b.build };
      hang(state, `Sold to ${p.name}`, b.build);
      earn(pay, `Sold the ${b.name} to ${p.name}.`);
      buildFolk(PEOPLE.indexOf(p));
    },
  })));
}

// The canoe on the bank here, stopped by it (boats.js launches, or one you left), or null.
const canoeHere = () => Math.hypot(bike.vx, bike.vz) < 1.5 && !bike.walking ? boating.launchHere(bike.x, bike.z) : null;
// Afloat (boating.js): the stick or W S paddles, A D or the stick turns, Shift or Square fishes from the boat; the world
// goes on round you as when riding (the ground near the boat, the sky, the weather, the map).
// In the air under a hang glider (flying.js): the stick or A D banks it, forward or W is faster, back or S slower, and Circle or Space folds it and opens it again. In the
// helicopter the same stick and keys fly it, and R2 or Space climbs, L2 or Shift comes down.
let swapHeld = false;
let barredAt = 0, barred = false, barredTold = 0;
function flyFrame(dt, pad, now) {
  if (BARE && SKYTOWN) { if (now - barredAt > 1000) { barredAt = now; barred = !fleetRules.mayLand(storyAt()); } const p = barred && (planes.plane() ?? flying.heli() ?? flying.glide()); if (p && turnBack(p, dt) && now - barredTold > 12000) { barredTold = now; toast('Too much wind up there. It turns you round.', 4); } }
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  flying.show();
  // ✕ lets a plane's stick free, so there it can't be the pedals too: the pad's stick (or d-pad) alone.
  const g = planes.on() && pad?.pad, stick = g ? hands.curve(-(g.axes[1] || 0)) || (g.buttons[12]?.value || 0) - (g.buttons[13]?.value || 0) : 0;
  const pitch = g ? stick + held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') : Math.max(held('KeyW', 'ArrowUp'), pad?.pedal || 0, touch.pedal() || 0) - Math.max(held('KeyS', 'ArrowDown'), pad?.back || 0);
  const roll = keySteer(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), dt) || touch.steer() || pad?.steer || 0;
  if (pad?.shiftFront) activities.nextHand(-pad.shiftFront);
  const hand = activities.rideSmoke(dt, tap.drag || pad?.drag || null, flying.smokeAt(), held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held);   // a drag, a sip or a bite in the air
  const fold = !!(tap.hop || pad?.hop);                // the hang glider folded away in the air, and popped open again
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  weatherNow(dt);
  const up = Math.max(held('Space'), pad?.rear || 0) - Math.max(held('ShiftLeft', 'ShiftRight'), pad?.front || 0) + (mounted.up() && pad ? (pad.pad.buttons[5]?.value || 0) - (pad.pad.buttons[4]?.value || 0) : 0);   // (R1 and L1 with something to shoot up) the helicopter's climb and descent
  const seeds = !mounted.up() && (held('KeyF') || (pad?.pad?.buttons[2]?.value ?? 0) > 0.5);   // held, in the helicopter (skyplay.js)
  // The planes' own (planes.js): the stick let free while held, hovering or on the wing, and sideways or the nose swung.
  const x = !!held('KeyX'), swap = !!pad?.hop || x && !swapHeld, B = i => pad?.pad?.buttons[i]?.value || 0; swapHeld = x;
  const free = !!held('KeyF') || B(0) > 0.5, side = held('KeyE') - held('KeyQ') + B(5) - B(4);
  flying.frame(dt, { pitch, roll, up, fold, seeds, free, swap, side, jolt: (...a) => rumble(pad?.pad, ...a), lookX: pad?.lookX || 0, lookY: pad?.lookY || 0, pad: !!pad, hand }, now);
  { const q = planes.plane(); newfolk.drop(q && ((pad?.pad?.buttons[2]?.value ?? 0) > 0.5 || !!held('KeyG')), q ?? bike); }
  sound.quiet();
  updateTiles(bike.x, bike.z);
  fog.step(bike.x, bike.z);
  goalFrame(now);
  minimap.draw(bike, [...mapMarks(false), ...flying.marks()], []);
  fallNow(dt);
  trailFx.frame(dt, camera.position);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  mounted.after(dt, { pad: padNow }); mountGames?.frame(dt);
  renderer.render(scene, camera);
}
// On a lift (lifts.js): the right stick, J L I K or a mouse drag looks round, ✕, Space or Enter held hurries it.
// What the train and the metro take from you: the view, hurrying, being there at once, and a sip, a drag or a bite on the way, as riding.
function railHand(dt, pad, at, free = true) {       // free: whether the hand is, for one (down in the snow it isn't)
  if (pad?.shiftFront) activities.nextHand(-pad.shiftFront);
  const hand = activities.rideSmoke(dt, free && (tap.drag || pad?.drag) || null, at, free && (held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held));
  bike.smoke = bike.bagCan = null;                    // in your hand, not the bike's
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  return hand;
}
const railInput = (pad, hand) => ({ hand, sip: hand?.lift > 0, lookX: (pad?.lookX || 0) + held('KeyL') - held('KeyJ'), lookY: (pad?.lookY || 0) + held('KeyK') - held('KeyI'),
  hurry: held('Space', 'Enter', 'NumpadEnter') || (pad?.pedal || 0) > 0.5, skip: held('KeyQ') || !!pad?.hopHeld,
  cue: words => { railCue.textContent = `${words}\n${pad ? 'Right stick: look round · L3: a sip or a drag · hold ✕ to hurry · ◯: be there'
    : touch.active ? 'Sip, Drag or Bite on the way · hold Hurry to go faster' : 'J L I K: look round · V: a sip · N: a drag · hold Space to hurry · Q: be there'}`; } });
// On the Loop Line's train (trains.js): look round as on a lift; ✕, Space or Enter held hurries it, ◯ or Q puts you there.
function railFrame(dt, pad, now) {
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  const hand = railHand(dt, pad, activities.liftSmoke());
  weatherNow(dt);
  railCue.style.display = 'block';
  trains.frame(dt, railInput(pad, hand));
  if (!trains.on()) { railCue.style.display = 'none'; firstFrame = true; }
  sound.quiet();
  updateTiles(bike.x, bike.z);
  fog.step(bike.x, bike.z);
  goalFrame(now);
  minimap.draw(bike, mapMarks(false), []);
  fallNow(dt);
  trailFx.frame(dt, camera.position);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  renderer.render(scene, camera);
}
// On the metro (metroMesh.js), out of the car's front window. Down there the land overhead is not drawn, and it never rains.
function metroFrame(dt, pad, now) {
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  const hand = railHand(dt, pad, metro.smokeAt());
  weatherNow(dt);
  railCue.style.display = 'block';
  const seen = metro.frame(dt, railInput(pad, hand), now);
  if (!metro.on()) { railCue.style.display = 'none'; firstFrame = true; }
  sound.quiet();
  updateTiles(bike.x, bike.z);
  minimap.draw(bike, mapMarks(false), []);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  if (seen?.under) { rain.visible = false; hemi.color.setRGB(1, 0.96, 0.88); hemi.groundColor.setRGB(0.5, 0.45, 0.38); hemi.intensity = Math.max(2, hemi.intensity); }   // by the car's lamps, whatever the hour up there
  if (seen?.far) { camera.far = seen.far; camera.updateProjectionMatrix(); }
  renderer.render(scene, camera);
}
// At one of Homespoke's cozy places (cozy.js): right stick, J L I K or a drag looks round; ✕ or Space is the thing at hand, △ or Enter the next, ◯ or Q leaves.
let cozyWas = {};
function cozyFrame(dt, pad, now) {
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  bike.smoke = bike.bagCan = null;
  const hold = !!held('Space') || (pad?.pedal || 0) > 0.5, leave = !!held('KeyQ') || !!pad?.nav?.circle, drag = cozyDrag; cozyDrag = [0, 0];
  weatherNow(dt);
  if (pad?.shiftFront) activities.nextHand(-pad.shiftFront);
  activities.trickKey?.(held('KeyR') || !!pad?.squareHeld);          // during a drag, □ or R picks a smoke trick (smoketricks.js)
  const hand = cozy.holds() ? activities.rideSmoke(dt, tap.drag || pad?.drag || null, cozy.smokeAt(), held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held) : null, view = !!held('KeyC') || !!pad?.nav?.r3;
  const seen = cozy.frame(dt, { hand, view: view && !cozyWas.view, look: [(pad?.lookX || 0) + held('KeyL') - held('KeyJ') + drag[0], (pad?.lookY || 0) + held('KeyK') - held('KeyI') + drag[1]], x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') || pad?.steer || 0,
    hold: hold || !!pad?.nav?.cross, press: hold && !cozyWas.hold || !!pad?.nav?.cross, leave: leave && !cozyWas.leave }, now);
  cozyWas = { hold, leave, view };
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  sound.quiet();
  updateTiles(bike.x, bike.z);
  if (!seen?.under) { fog.step(bike.x, bike.z); goalFrame(now); fallNow(dt); trailFx.frame(dt, camera.position); }
  minimap.draw(bike, mapMarks(false), []);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  if (seen?.under) { rain.visible = false; hemi.color.setRGB(1, 0.86, 0.7); hemi.groundColor.setRGB(0.42, 0.3, 0.22); hemi.intensity = 1.5; sun.intensity = 0; headlamp.intensity = wornLamp.intensity = 0; }   // by the bar's own lamps
  renderer.render(scene, camera);
}
let cozyDrag = [0, 0], cozyFrom = null;
if (cozy) {
  addEventListener('pointerdown', e => { if (cozy.on() && e.target.tagName === 'CANVAS') cozyFrom = [e.clientX, e.clientY]; });
  addEventListener('pointermove', e => { if (!cozyFrom) return; cozyDrag[0] += (e.clientX - cozyFrom[0]) * 0.16; cozyDrag[1] += (e.clientY - cozyFrom[1]) * 0.14; cozyFrom = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { cozyFrom = null; });
}
function liftFrame(dt, pad, now) {
  // A drag, a sip or a bite on the way, as riding: on a chair or in a cabin from your own hands, on a T-bar or a bike lift on the bike.
  if (pad?.shiftFront) activities.nextHand(-pad.shiftFront);
  const aboard = liftRide.aboard(), on = aboard ? activities.liftSmoke() : horseback.on() ? horseback.smokeAt() : skiing.on() ? skiing.smokeAt() : bikeMesh.userData.smokeAt;
  const hand = activities.rideSmoke(dt, tap.drag || pad?.drag || null, on && { ...on, vel: liftRide.drift(), dir: liftRide.facing() }, held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held);
  bike.smoke = aboard || skiing.on() ? null : hand; horseback.lift.holds(aboard ? null : hand); skiing.holds(aboard ? null : hand);
  bike.bagCan = aboard ? null : activities.openDrink();
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  weatherNow(dt);
  liftRide.frame(dt, { lookX: (pad?.lookX || 0) + held('KeyL') - held('KeyJ'), lookY: (pad?.lookY || 0) + held('KeyK') - held('KeyI'), hurry: held('Space', 'Enter', 'NumpadEnter') || (pad?.pedal || 0) > 0.5, pad: !!pad }, now);
  sound.quiet();
  updateTiles(bike.x, bike.z);
  fog.step(bike.x, bike.z);
  goalFrame(now);
  minimap.draw(bike, mapMarks(false), []);
  fallNow(dt);
  trailFx.frame(dt, camera.position);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  renderer.render(scene, camera);
}
// What goes on round you while something else than the bike carries you (skis, a horse): people, animals, what is picked up, the prompt; and, once the camera is where it goes, the sky, the
// maps and the picture.
function roundYou(dt, pad, now) {
  updateTiles(bike.x, bike.z);
  critters.frame(dt, now); chickens.frame(dt, now); livestock.frame(dt, now); legends.frame(dt, now);
  birdFrame(dt, null); animals.frame(dt, now); catRounds?.frame(dt);
  groupFrame(dt); meetups.frame(dt, now); hubFrame(dt, now); questFrame(dt);
  riderEvents(riders.step(dt, { x: bike.x, z: bike.z, v: Math.hypot(bike.vx, bike.vz), heading: bike.heading }));
  drawRiders(dt); postFrame(dt); crewFrame(dt, now);
  boxMesh.frame(dt, now, camera.position.x, camera.position.z);
  wearOff(state, dt);                                 // the buzz, the calm and the lungs, as riding
  const marks = mapMarks(false), speed = Math.hypot(bike.vx, bike.vz);
  collect(bike.x, bike.z, speed, marks);
  buildNear(bike.x, bike.z);
  watch.drop();
  gateWas.x = bike.x; gateWas.z = bike.z;
  const wing = wingWords(), offer = wing || offerWords();
  promptSays(wing || (offer ? `${pad ? 'Triangle' : touch.active ? 'Act' : 'Enter'}: ${offer}` : ''));
  promptEl.classList.toggle('show', !!offer);
  moveChairs(now);
  return { marks, speed };
}
function afterYou(dt, now, marks, speed) {
  fallNow(dt); trailFx.frame(dt, camera.position); skyNow(dt, speed); seasonNow(dt);
  if ((slow += dt) > 0.5) { slow = 0; trail = world.trailAt(bike.x, bike.z); }
  goalFrame(now);
  activities.golfTick(dt);
  if ((sinceSave += dt) > 10) { sinceSave = 0; save(); }
  minimap.draw(bike, marks, litWays(dt, bike), bike.wind, stepQuiet(quiet, speed, false, dt));
  mounted.after(dt, { pad: padNow }); mountGames?.frame(dt);
  renderer.render(scene, camera);
}
// On skis: the skier in place of the bike, the world going on round you as it does on foot (footWorld).
function skiFrame(dt, pad, now) {
  legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  hands.cruise = false; skiWords();
  const i = hands.ride(bike, dt, { held, tap, touch, pad: pad && { ...pad, cruise: false, front: 0, rear: 0 } });   // (the triggers are not brakes here)
  skiing.holds(railHand(dt, pad, skiing.smokeAt(), skiing.handFree()));      // a drink, a smoke or a bite, as on the bike: L3, or V N Y T
  weatherNow(dt);
  state.wind ??= freshWind(); riding.blow(dt, state.wind);
  // The bike's hands, and what they do on a bike as near as skis have it: the stick back is up on the tail (a manual), or stood still a shuffle backwards; L1 and R1, or Q and E, are the tail and the nose, and ✕ or W pops off them.
  const up = Math.max(held('KeyW', 'ArrowUp'), pad ? Math.max(0, -pad.lean) : 0), down = Math.max(held('KeyS', 'ArrowDown'), pad?.back || 0), pressed = k => pad?.pad.buttons[k]?.pressed ? 1 : 0;
  // The right stick is the feet: on the snow it slides them (J and L on the keys), on a rail and in the air it points the tips, and with the legs button picks the grab. Stood still it looks round. R2 slides by how far it is pulled, L2 tucks. As the boards have it (boarding.js).
  const feet = skiing.feet(), low = pad?.pad.buttons[6]?.value ?? 0, squeeze = skiing.squeezed(pad?.pad.buttons[7]?.value ?? 0, i.steer), asks = skiing.asks(pad?.pad.axes[2] || 0, pad?.pad.axes[3] || 0, dt), look = feet || skiing.air() ? 0 : 1, turned = held('KeyL') - held('KeyJ');
  const got = skiing.frame(dt, { tips: asks.tips ?? (turned ? turned * Math.PI / 2 : null), steer: i.steer, tuck: i.pedal, low, brake: Math.max(i.brake, i.front, i.rear, squeeze.brake), slide: Math.max(-1, Math.min(1, (asks.slide || squeeze.slide) + turned)), flick: asks.flick, ease: asks.ease, back: down, nose: Math.max(held('KeyE'), pressed(5)), tail: Math.max(held('KeyQ', 'KeyZ'), pressed(4)), legs: i.stand, hop: Math.max(+(i.hopHeld || i.hop), asks.hop), pitch: down - up, fore: pad ? -pad.lean : 0, lookX: pad?.lookX || 0, lookY: -(pad?.lookY || 0) }, pad?.pad);
  if (got.tricks.length) tricks(got.tricks);
  riding.kick = Math.max(riding.kick, got.kick);
  skiing.draw(dt, firstPerson());
  const { marks, speed } = roundYou(dt, pad, now);
  riding.chase(dt, { pad: pad?.pad, lookX: look * (pad?.lookX || 0), lookY: look * (pad?.lookY || 0), eyes: firstPerson() ? skiing.eyes : null, fresh: firstFrame });
  firstFrame = false;
  hud.textContent = `${US.mph(speed)} mph · skis · ${skiing.words()}`;
  afterYou(dt, now, marks, speed);
}
// On a horse (horseback.js): moved as you are on foot, the camera yours to turn.
let gallop = false;
function horseFrame(dt, pad, now) {
  legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  hands.cruise = false; const hand = railHand(dt, pad, horseback.smokeAt()), busyHand = activities.dragging();      // a drink, a smoke or a bite, as on the bike: L3, or V N Y T
  weatherNow(dt);
  state.wind ??= freshWind(); riding.blow(dt, state.wind);
  const g = pad?.pad, C = hands.curve, B = i => g?.buttons[i]?.value ?? 0, [tx, tz] = touch.stick?.() ?? [0, 0];
  let x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (g ? C(g.axes[0] || 0) : 0), z = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') - (g ? C(g.axes[1] || 0) : 0);
  if (touch.active && (tx || tz)) { x = tx; z = tz; }
  if (B(4) > 0.5) gallop = true; else if (mounted.up() ? z < -0.35 : Math.hypot(x, z) < 0.1) gallop = false;      // L1, until you stop, as on foot; or R2 or Shift for as long as it is held
  const got = horseback.frame(dt, { x, z, along: mounted.up(), run: gallop || B(7) > 0.3 || held('ShiftLeft', 'ShiftRight'), jump: B(0) > 0.5 || held('Space'), hand,
    drift: B(6) > 0.3 || held('KeyQ') || mounted.steadying(), move: !busyHand && (B(2) > 0.5 || held('KeyF')), stomp: B(1) > 0.5 || held('KeyC'),      // □ in the middle of a drag picks a smoke trick instead
    lookX: (g ? C(g.axes[2] || 0) : 0) + held('KeyL') - held('KeyJ'), lookY: (g ? -C(g.axes[3] || 0) : 0) + held('KeyI') - held('KeyK') });
  if (got.tricks.length) tricks(got.tricks);
  sparks({ grind: horseback.horse().rail }, dt);      // iron shoes on steel
  const { marks, speed } = roundYou(dt, pad, now), eyes = firstPerson();
  horseback.draw(dt, eyes); horseback.view(dt, eyes); firstFrame = false;
  hud.textContent = `${US.mph(speed)} mph · ${horseback.name()} · ${horseback.doing()}`;
  afterYou(dt, now, marks, speed);
}
// Driving a boat with an engine (motoring.js): R2, ✕ or the stick forward goes, L2 or back slows and backs up, the left stick steers, ◯ hops the jet ski, □ gets a rod out.
let motorFish = false;
function takeMotor(b) {
  endRace(); photo.cut(); hands.letGo(); if (!motoring.set(b)) return;
  const T = state.boats, seen = (T.told ??= {}); if ((seen[b.kind] ?? 0) >= 2) return; seen[b.kind] = (seen[b.kind] ?? 0) + 1;
  toast(`${motoring.name()}. ${{ skiff: 'It wants throttle to turn.', airboat: 'It slides, and it goes over mud, reeds and low banks.', jetski: 'A wake throws it in the air.', lobster: 'Slow up by an orange float to haul its trap.' }[b.kind]}`.trim(), 5);
}
function motorFrame(dt, pad, now) {
  legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  hands.cruise = false; const hand = railHand(dt, pad, motoring.smokeAt());
  weatherNow(dt); state.wind ??= freshWind(); riding.blow(dt, state.wind);
  const g = pad?.pad, C = hands.curve, B = i => g?.buttons[i]?.value ?? 0, [tx, tz] = touch.active ? touch.stick?.() ?? [0, 0] : [0, 0], sy = g ? -(g.axes[1] || 0) : 0, past = v => Math.max(0, (v - 0.35) / 0.65);
  const go = Math.max(held('KeyW', 'ArrowUp'), B(7), B(0) > 0.5 ? 1 : 0, past(sy), past(tz)), back = Math.max(held('KeyS', 'ArrowDown'), B(6), past(-sy), past(-tz));
  const got = motoring.frame(dt, { throttle: go - back, steer: Math.max(-1, Math.min(1, held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (g ? C(g.axes[0] || 0) : 0) + tx)), hop: B(1) > 0.5 || !!held('Space'), hand,
    lookX: (g ? C(g.axes[2] || 0) : 0) + held('KeyL') - held('KeyJ'), lookY: (g ? -C(g.axes[3] || 0) : 0) + held('KeyI') - held('KeyK') });
  if (got.tricks.length) tricks(got.tricks);
  const rod = B(2) > 0.5 && !activities.dragging() || !!held('ShiftLeft', 'ShiftRight'), cast = rod && !motorFish; motorFish = rod;
  if (motoring.on() && cast) { const spot = motoring.fishSpot(); if (!spot) toast('Slow right down first, out on the water, to fish.', 2.5); else if (!yours(state, 'rods').length) toast('No rod: the tackle shops sell them.', 3); else if (spot.body) { sound.quiet(); activities.fishFrom(spot); } }
  const { marks, speed } = roundYou(dt, pad, now), eyes = firstPerson(); sound.quiet();
  if (motoring.on()) { motoring.draw(dt, eyes); motoring.view(dt, eyes); firstFrame = false; hud.textContent = `${US.mph(speed)} mph · ${motoring.name().replace(/^The/, 'the')} · ${motoring.doing()}`; }
  afterYou(dt, now, marks, speed);
}
// The board itself, a step of it and the camera behind it: here for the ride of your own, and lent to a scene that has you on one (longroadMoments.js), so that both are the same ride.
function boardStep(dt, pad, held, i) {
  hanging(dt, {});
  const got = skating.frame(dt, skating.read(dt, pad, held, { lean: touch.active ? i.steer : 0, tuck: touch.active ? i.pedal : 0, brake: touch.active ? Math.max(i.brake, i.front, i.rear) : 0 }), pad);
  riding.kick = Math.max(riding.kick, got.kick);
  skating.hands(pad, skating.draw(dt, firstPerson() ? camera : null));
  return got;
}
function boardView(dt, pad, held, fresh = firstFrame) { riding.chase(dt, { pad, lookX: held('KeyO') - held('KeyU'), lookY: 0, eyes: firstPerson() ? skating.eyes : null, fresh, clear: 2.6 }); firstFrame = false; }
// On a skateboard: the skater in place of the bike, the world going on round you (skating.js). The right stick is the board's, so the camera follows by itself.
function skateFrame(dt, pad, now) {
  legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  hands.cruise = false;
  const i = hands.ride(bike, dt, { held, tap, touch, pad: pad && { ...pad, cruise: false } });
  skating.holds(railHand(dt, pad, skating.smokeAt(), skating.handFree()));   // a drink, a smoke or a bite, as on the bike: L3, or V N Y T
  weatherNow(dt);
  state.wind ??= freshWind(); riding.blow(dt, state.wind);
  const got = boardStep(dt, pad?.pad, held, i);
  if (got.tricks.length) tricks(got.tricks);
  magicMesh.board(dt, skating.hovering() && (!line.n || skating.shoving) && !skating.board()?.air && Math.hypot(bike.vx, bike.vz) > 1, skating.shoving);
  const { marks, speed } = roundYou(dt, pad, now);
  boardView(dt, pad?.pad, held);
  hud.textContent = `${US.mph(speed)} mph · ${skating.words()}`;
  afterYou(dt, now, marks, speed);
}
let boatFish = false;
function boatFrame(dt, pad, now) {
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  boating.show();
  const fwd = Math.max(held('KeyW', 'ArrowUp'), pad?.pedal || 0, pad?.cruise ? 1 : 0, touch.pedal() || 0) - Math.max(held('KeyS', 'ArrowDown'), pad?.back || 0);
  const steer = keySteer(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), dt) || touch.steer() || pad?.steer || 0;
  const f = !!(held('ShiftLeft', 'ShiftRight') || (pad?.stand || 0) > 0.5), fish = f && !boatFish;
  boatFish = f;
  if (pad?.shiftFront) activities.nextHand(-pad.shiftFront);
  const hand = activities.rideSmoke(dt, tap.drag || pad?.drag || null, boating.smokeAt(), held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held);   // a drag, a sip or a bite afloat
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  weatherNow(dt);
  if (boating.frame(dt, { fwd, steer, fish, lookX: pad?.lookX || 0, lookY: pad?.lookY || 0, pad: !!pad, hand, keeps: !!pad?.cruise, easy: state.settings.easyPedal !== false }, now) === 'fish') {
    const spot = boating.fishSpot();
    if (!yours(state, 'rods').length) toast('No rod: the tackle shops sell them.', 3);
    else if (spot?.body) { boating.hide(); activities.fishFrom(spot); }
  }
  sound.quiet();
  updateTiles(bike.x, bike.z);
  fog.step(bike.x, bike.z);                           // the full map's fog clears round the water you paddle too
  goalFrame(now);
  minimap.draw(bike, mapMarks(false), []);
  fallNow(dt);
  trailFx.frame(dt, camera.position);
  skyNow(dt, 0);
  seasonNow(dt);
  moveChairs(now);
  activities.golfTick(dt);
  if ((sinceSave += dt) > 10) { sinceSave = 0; save(); }
  mounted.after(dt, { pad: padNow }); mountGames?.frame(dt);
  renderer.render(scene, camera);
}

// One of Homespoke's scenes (homeStage.js): the boat on its rope, Ida's table, a fishing hut, a sled.
function homeFrame(dt, pad, now) {
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = 'hidden';
  promptEl.classList.remove('show');
  const leave = !!tap.hop || !!pad?.hop, fwd = Math.max(held('KeyW', 'ArrowUp'), pad?.pedal || 0, pad?.hopHeld ? 1 : 0, touch.pedal() || 0), steer = keySteer(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), dt) || touch.steer() || pad?.steer || 0;
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  weatherNow(dt); sound.quiet();
  homeDays.scene(dt, { fwd, steer, back: Math.max(held('KeyS', 'ArrowDown'), pad?.back || 0, pad?.front || 0, pad?.rear || 0), leave, lookX: pad?.lookX || 0, lookY: pad?.lookY || 0, pad: !!pad });
  updateTiles(bike.x, bike.z);
  goalFrame(now); minimap.draw(bike, mapMarks(false), []);
  fallNow(dt); trailFx.frame(dt, camera.position); skyNow(dt, 0); seasonNow(dt); moveChairs(now); activities.golfTick(dt);
  if ((sinceSave += dt) > 10) { sinceSave = 0; save(); }
  renderer.render(scene, camera);
}

const keeperName = w => (repairs.on(state) || BARE) && repairs.CHAPTER?.counters?.[w] || world.WORKSHOPS[w]?.who || 'the shopkeeper';   // a story game knows them by name
// The action button (Enter, or d-pad left/right): talk to the shopkeeper, ride the chairlift up,
// give up the race being ridden, or open the start card for the minigame here.
const crewHere = () => !sprint && Math.hypot(bike.vx, bike.vz) < 1.5 && meetups.here(bike.x, bike.z);   // the dig crew, with their beers out
// Whether the button goes on with what is being said, on the bike. Stopped with nothing here it still hops off.
const atSide = () => BARE && !!window.yearSides?.().some(m => Math.hypot(m.at.x - bike.x, m.at.z - bike.z) < 6);      // by a side mission: what is said there is its own, so the button goes on with it and does not take you off the bike
const sayOn = list => !sprint && !alleycat && !meetups.racing() && (!!second?.S.saying && (!!list.length || atSide()) || moreSaid(!list.length && Math.hypot(bike.vx, bike.vz) > 1.5));
const saveMe = () => (crash || skating.on() && skating.fell()) && catchSelf();
function doAction(all = false) {               // all: on a board or skis, everything there is to do, not only getting off
  if (saveMe()) return;
  if (crash) { tap.hop = 1; return; }                 // thrown off: it gets you up, as hop does, and nothing else
  if (performance.now() - upAt < 600) { upAt = performance.now(); return; }   // still being tapped from getting up: you stay on the bike
  if (boxAstride() && !second?.offered(bike.x, bike.z)?.length) return boxHere().go();
  if (popWing()) return;
  if (flying.on()) return flying.action();           // in the helicopter: out, if it is set down (under a glider, nothing)
  if (cozy?.on()) return cozy.action();
  if (liftRide.on() || trains.on() || metro.on()) return;   // on a lift, a train or the metro there is nothing to press (Enter hurries a train: it is not a way off it)
  if (horseback.on()) {
    if (activities.busy()) return;
    const told = horseTold(); if (told.length) return told[0].go();
    const play = mountGames?.offer(bike.x, bike.z); if (play) return play.go();
    const lines = horseLifts(), c = horseReach(); if (c || !lines.length) return (c ?? { go: getDown }).go();
    return activities.menu(`On ${horseback.name()}`, [...lines.map(o => ({ label: `Ride the ${o.l.name} ${o.way}`, note: o.note, go: () => rideLift(o) })), { label: `Get down from ${horseback.name()}`, go: getDown }]);
  }
  if (skiing.on()) {
    if (activities.busy()) return;
    return gearPick('On skis', skiOffers(all), all);
  }
  if (skating.on()) {
    if (activities.busy()) return;
    // Off a jump on the board with air under it: the paraglider, as from the bike, which is under you when you come down.
    const B = skating.board();
    if (B.air && !B.fall && B.alt - world.height(B.x, B.z) > 2 && hasWing(state)) { const kind = B.kind; skating.leap(); firstFrame = true; if (activities.paraRiding()) return; skating.catch(kind, bike.x, bike.y, bike.z, bike.vx, bike.vy, bike.vz, bike.heading); return; }
    return gearPick('On the board', skateOffers(all), all);
  }
  if (railbiking?.on()) { const c = railbiking.choices(); return c.length > 1 ? activities.menu('The rail cart', c.map(o => ({ label: o.label[0].toUpperCase() + o.label.slice(1), go: o.go }))) : c[0]?.go(); }
  if (homeDays?.on()) return homeDays.press();        // in one of Homespoke's own scenes
  if (motoring.on()) return activities.busy() ? undefined : motoring.action();   // at the tiller: a trap hauled, off the boat, over the side
  if (boating.on()) return boating.action();          // afloat: land, climb aboard a sailboat, or back into your boat
  if (!bike.grounded && !bike.grind && !sprint && !alleycat && !meetups.racing() && !activities.busy() && activities.paraRiding()) return;   // off a jump with air under it: the paraglider
  if (activities.busy()) return;                      // a card is up, or you're off the bike: Enter is the pick there
  const { list, ask } = offersHere();
  if (sayOn(list)) return goOn();   // somebody has more to say
  if (ask) return activities.menu(list.find(o => o.where)?.where ?? 'Right here', activities.withHop(list.flatMap(o => o.counter ? [o, { label: 'the shop', note: 'Parts, whole bikes and everything else', go: () => openParts('shop') }] : [o]).map(o => ({ label: o.row || o.label[0].toUpperCase() + o.label.slice(1), note: o.note, go: o.go }))));
  if (!list.length) { activities.hopOff(); return; }
  list[0].go();
  if (list[0].card) activities.addHop();
}
// On a horse, on skis or on a board, stopped by a box: it opens from there.
const boxAstride = () => (horseback.on() || skiing.on() || skating.on()) && !activities.busy() && !liftRide.on() && Math.hypot(bike.vx, bike.vz) < 2.5 && !!boxHere();
// A horse (horseback.js): ridden from the bike stopped by it, or from beside it on foot. On it the button does what is in reach (a lever, a bell), or gets you down.
const horseHere = (x, z, y) => { const c = (!SECOND || BARE) && !learning(state) ? horseback.near(x, z, y) : null; return c && (!SECOND || c.own || besideStory()) ? c : null; };      // (Story mode has one of its own besides: year/finn.js)
// Not yet your friend, it wants a sugar cube first (livestock.js).
const nagSays = c => c.own || c.spare || horseback.pal(c) ? { label: c.own ? `ride ${c.name}` : horseback.words(c), say: `rides ${c.name}, the ${c.breed}`, go: () => rideHorse(c), note: 'The bike stays here' }
  : { label: state.sugar > 0 ? `give ${c.name} a sugar cube` : `${c.name} wants a sugar cube`, say: state.sugar > 0 ? 'gives a sugar cube' : 'needs a sugar cube', go: () => feedHorse(c), note: state.sugar > 0 ? `And ${c.name}, the ${c.breed}, is your friend for a while · ${state.sugar} left` : 'The corner store and every workshop sell them' };
function feedHorse(c) {
  if (!(state.sugar > 0)) return toast(`${c.name} looks in your empty hand. No sugar cubes: the corner store and every workshop sell them.`, 4);
  state.sugar--; horseback.feed(c); save();
  toast(`${c.name} crunches it up. You are friends for a while: ${c.name} comes along, and you can ride. ${state.sugar ? `${state.sugar} sugar cube${state.sugar === 1 ? '' : 's'} left` : 'That was your last sugar cube'}.`, 5);
}
const horseLifts = () => horseback.canStop() ? liftsNear(bike.x, bike.z).filter(o => !o.l.boat) : [];
const horseTold = () => SECOND && Math.hypot(bike.vx, bike.vz) < 3 ? (second?.offered(bike.x, bike.z) ?? []).filter(o => !o.low) : [];      // what a story wants of you, from the saddle. Getting down comes before a train (`low`), whose button is good all over a station: there you could not get off
const horseReach = () => horseback.canStop() ? horseback.reach(bike.x, bike.y, bike.z) : null;
let ownWords = false;                // the horse you are on is a game's own, which says how itself
function rideHorse(c, under = null) {
  endRace(); photo.cut(); hands.letGo(); gallop = !!under; ownWords = !!c.spare;
  if (!horseback.start(c, under) || c.spare) return;             // the one by a paint match has its own words (horsering.js)
  if (state.horse.rides <= 1) toast(`${c.name}. ${touch.active ? 'Act' : padSeen ? '△' : 'E'} gets you down.`, 4);      // the rest a control at a time, as you ride (coach.js)
}
function getDown() { if (horseback.canStop()) { horseback.stop(); firstFrame = true; } }
// Skis (skiing.js): there is a rack of them at every lift, shop and at your shed while snow lies. On skis the button takes the lift, or takes them off.
const skisHere = lines => (!SECOND || second?.skis) && (lines.some(o => !o.l.boat && o.l.kind !== 'cable') || nearGarage() || talkTo() >= 0) && skiing.season(bike.x, bike.z);
// You have been on skis (skishop.js hasSkis asks). How to is said a control at a time as you go: coach.js.
function skiWords() { (state.ski ??= { runs: 0, fell: 0, top: 0, best: {} }).told ??= 7; }
function skisOn(loan) {
  if (loan) lent.add('ski'); else lent.delete('ski');
  endRace(); photo.cut(); hands.letGo();
  leaves(); const { vx, vz } = bike;
  skiing.start(); firstFrame = true;
  if (Math.hypot(vx, vz) > 1) Object.assign(skiing.skier(), { vx, vz, still: false });      // run onto, they are off at that pace
  skiWords();
}
// Off either, onto your feet, from a stop or rolling as slow as you can step off the bike. The bike is where you left it (Finn, 2026-12-30: "better controls to get on/off the board and skis"; until then you were put on
// the bike, and had to get off that too).
const STEP_OFF = 7.5;                // m/s, as HOP_OFF in activities.js
let bikeLeft = null, leaveAt = null; // where the bike stands while you are on a board or skis; leaveAt: said beforehand, by who fetched the bike to get you on them
const leaves = () => { bikeLeft = leaveAt ?? { x: bike.x, z: bike.z, heading: bike.heading }; leaveAt = null; };
const gearLoose = () => {            // could you step off just now
  if (liftRide.on() || Math.hypot(bike.vx, bike.vz) > STEP_OFF) return false;
  if (skiing.on()) { const s = skiing.skier(); return s.grounded && !s.rail && !(s.down > 0); }
  const b = skating.on() && skating.board(); return !!b && !b.air && !b.rail && !b.fall;
};
function gearOff() {
  if (!gearLoose()) return false;
  const ski = skiing.on(), { vx, vz } = bike, was = ski ? { id: 'ski', name: 'skis', snow: deskSnow, loan: onLoan('ski') } : { id: 'skate', kind: skating.board().kind, name: 'board', loan: onLoan('skate') };
  if (ski) { skiing.stop(); deskSnow = false; } else skating.stop();
  setRider(true); firstFrame = true;
  activities.stepDown({ x: bike.x, z: bike.z, heading: bike.heading, vx, vz }, bikeLeft, was); bikeLeft = null;
  return true;
}
// Back on what you stepped off, from on foot: what does it, or null where it doesn't go. A board looks for pavement within a step or two.
const STEPS = [[0, 0], ...[1, 2, 3].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.sin(k * Math.PI / 4) * r, Math.cos(k * Math.PI / 4) * r]))];
function regear(was) {
  const me = activities.standing(); if (!me || second?.holds || !unmounted() || alleycat || meetups.racing() || dares.run() || activities.racing()) return null;
  if (was.id === 'ski') return was.snow ? world.surfaceAt(me.x, me.z) !== 'water' && (() => fromFoot(() => { deskSnow = !skiing.lies(bike.x, bike.z); skisOn(was.loan); })) : skiing.lies(me.x, me.z) ? () => fromFoot(() => skisOn(was.loan)) : null;
  const near = STEPS.map(([x, z]) => [me.x + x, me.z + z]).filter(([x, z]) => skating.rolls(x, z, was.kind) && Math.abs(world.height(x, z) - world.height(me.x, me.z)) < 0.5 && !world.blocked(x, z)), at = near.find(p => skating.rolls(...p)) ?? near[0];
  return at ? () => fromFoot(() => { if (!skating.rolls(bike.x, bike.z, was.kind)) Object.assign(bike, { x: at[0], z: at[1], y: world.height(...at) }); boardOn(was.kind, was.loan); }) : null;
}
// From on foot onto one of them: the bike is fetched to be got on from, as ever, but what is left behind is where it stood.
function fromFoot(go) {
  const at = { x: bike.x, z: bike.z, heading: bike.heading };
  if (!activities.bring()) return;
  leaveAt = at; go();
}
// Skateboards (skating.js): yours is under your arm wherever there is pavement on an island with skateparks. The button gets you on, and off again.
function boardOn(kind, loan) {
  if (loan) lent.add('skate'); else lent.delete('skate');
  endRace(); photo.cut(); hands.letGo();
  delete state.skate?.fresh;
  leaves(); const v = Math.hypot(bike.vx, bike.vz);
  skating.start(kind); firstFrame = true; if (v > 1) skating.put(bike.x, bike.z, bike.heading, v);
}
// Falling on foot, and ✕ again: the board under your feet (activities.js footFrame, skating.js catch), where a board is to be had and rolls, once the board's tree has it.
function boardUnder(w) {
  if (SECOND || !(mayBoard() || uses(state, 'board', 'hover')) || !state.skate || !uses(state, 'board', 'grind') || !unmounted() || alleycat || meetups.racing() || dares.run() || activities.racing()) return false;
  if (!skating.rolls(w.x, w.z, state.skate.board) || w.y - world.height(w.x, w.z) < 0.35) return false;
  const at = { x: bike.x, z: bike.z, heading: bike.heading }; if (!activities.bring()) return false;
  bikeLeft = at; endRace(); photo.cut(); hands.letGo();
  skating.catch(state.skate.board, w.x, w.y, w.z, w.vx, w.vy, w.vz, w.heading); firstFrame = true;
  return true;
}
// The catch (horsetree.js; Finn, 2026-12-28: "stuff that makes traversal as fun as possible"): △ on foot at a run, or in the air, and a horse gallops up from behind. On the ground it runs beside you and you jump on
// (Finn, the same day: "not automated animations and transitions"); in the air you come down on it, however far that is. It stays on the ground and goes for where you are, not by the rules it is ridden by: a second at most, or as long as you fall.
let caught = null; const CATCH = { from: 15, soon: 0.75, v: 13, back: 1.5, back0: 0.7, pass: 0.6, wait: 2.6, near: 2.4 };      // m behind it starts, s it takes to come up, m/s it goes on at, m over the ground its back is, m behind you it comes level, m/s it draws ahead, s it waits for you to jump, m from it you can be; guesses
const horseGoes = (x, z) => world.surfaceAt(x, z) !== 'water' && !world.blocked(x, z, 0);
function horseUnder() {
  const me = activities.standing(), p = activities.pace(); if (SECOND && !BARE || caught || !me || !uses(state, 'horse', 'trick') || learning(state) || !unmounted() || alleycat || meetups.racing() || dares.run() || activities.racing()) return false;
  const v = Math.hypot(p.vx, p.vz), yaw = v > 1 ? Math.atan2(p.vx, p.vz) : me.yaw; if (!horseGoes(me.x, me.z)) return false;
  const c = livestock.catcher(me.x, me.z, !!state.horse?.steed && steedOn(state), BARE); if (!c) return false;      // (in Story mode only its own comes: year/finn.js)
  // From behind you and to a side, and from nearer where something is in the way there.
  let r = CATCH.from, side = 1; for (; r > 3; r -= 3) { side = [1, -1].find(s => horseGoes(me.x - Math.sin(yaw) * r + Math.cos(yaw) * 2.5 * s, me.z - Math.cos(yaw) * r - Math.sin(yaw) * 2.5 * s)); if (side) break; } side ??= 1;
  livestock.put(c, me.x - Math.sin(yaw) * r + Math.cos(yaw) * 2.5 * side, me.z - Math.cos(yaw) * r - Math.sin(yaw) * 2.5 * side, yaw); c.dash = CATCH.v; c.gone = false;
  caught = { c, t: 0, r, side, yaw, own: livestock.isPal(c) }; horseback.sound.whistle(); horseback.sound.neigh(); return true;
}
function catchNow(dt) {
  if (!caught || !(dt > 0)) return; const { c } = caught, me = activities.standing(), p = me && activities.pace(), u = Math.min(1, (caught.t += dt) / CATCH.soon), end = () => { c.dash = 0; caught = null; };
  if (!me || caught.t > 9 || activities.game() !== 'foot' || activities.para()) return end();
  if (Math.hypot(p.vx, p.vz) > 1) caught.yaw = Math.atan2(p.vx, p.vz);
  // Up from behind in CATCH.soon, then beside you, drawing slowly ahead. You jump on: off the ground with it by you, you are on its back as you come down to it. Not jumped for in CATCH.wait s, it goes on without you.
  const e = u * u * (3 - 2 * u), late = Math.max(0, caught.t - CATCH.soon); caught.over = Math.max(0, Math.min(1, (caught.over ?? 0) + (p.air ? 5 : -5) * dt));
  const back = caught.r * (1 - e) + CATCH.back0 - late * CATCH.pass, out = (2.5 - 0.9 * e) * (1 - caught.over * e) * caught.side, s = Math.sin(caught.yaw), k = Math.cos(caught.yaw), x = me.x - s * back + k * out, z = me.z - k * back - s * out, y = world.height(x, z);
  if (!horseGoes(x, z)) { if (u === 1) end(); return; }      // it stops short of water and walls, and stands there for you
  Object.assign(c, { x, z, y, yaw: caught.yaw });
  if (u === 1 && !caught.said && !p.air) { caught.said = true; if ((state.horse?.caught || 0) < 3) toast(`${padSeen ? '✕' : touch.active ? 'Hop' : 'Space'}: jump on!`, 1.5); }
  if (!p.air && late > CATCH.wait) return end();
  if (u < 0.8 || !p.air || p.y - y > CATCH.back + 0.3 || p.vy > 1.5 || Math.hypot(x - me.x, z - me.z) > CATCH.near) return;
  const v = Math.max(CATCH.v, Math.hypot(p.vx, p.vz)); end(); state.horse.caught = (state.horse.caught || 0) + 1; rideHorse(c, { v });
}
// The slingshot's line (slingline.js): in the air, L2 held (G; on a touch screen the front brake's strip, or Use on foot) hangs you on what has the ring round it. The trigger is nobody else's
// from then until it is let go, so it is not a brake as you land. What moves you is told the new speed and does all the rest by its own rules.
const grip = window.grip = { on: null, spot: null, air: false, squeeze: 0, mine: false, look: 0, mesh: createSlinglineMesh(scene) }, gripEye = new THREE.Vector3(), OPEN_HAND = { pressed: false, touched: false, value: 0 };
function gripPad(pad) {
  const v = pad?.buttons[6]?.value ?? 0; grip.squeeze = v; grip.raw = pad;
  const both = grip.air && (pad?.buttons[7]?.value ?? 0) > 0.3 && gripBody()?.o === bike;      // both brakes in the air on the bike are a stall's (physics.js), not the line's
  if (!grip.mine && v > LINE.on && grip.air && !both) grip.mine = true; else if (grip.mine && both && !grip.on) grip.mine = false; else if (grip.mine && v < LINE.off && !held('KeyG')) grip.mine = false;
  if (grip.back && !((pad?.buttons[3]?.value ?? 0) > 0.5)) grip.back = false;      // △ held to catch yourself is nothing else till it is let go
  return (grip.mine || grip.back) && pad ? { id: pad.id, mapping: pad.mapping, connected: true, index: pad.index, vibrationActuator: pad.vibrationActuator, axes: pad.axes, buttons: pad.buttons.map((b, i) => i === 6 && grip.mine || i === 3 && grip.back ? OPEN_HAND : b) } : pad;
}
// What moves you now, and how to put it in the air; null where a line is no use. y: the name of its height.
// The button that makes you go, on whatever is under you, down now: pressed as you land, it is the ground hit running (tumble.js).
const goDown = () => { const B = i => (grip.raw?.buttons[i]?.value ?? 0) > 0.5; return skating.on() ? B(0) || !!held('Space') : B(horseback.on() || activities.walks() ? 4 : 2) || !!held('ShiftLeft', 'ShiftRight'); };
function gripBody() {
  const w = activities.walks(); if (w) return { o: w, y: 'y', air: w.air, up: () => { w.air = true; w.hopped = false; w.off = 9; }, hands: 1.3 };
  if (activities.busy() || liftRide.on() || trains.on() || metro.on() || flying.on() || boating.on() || motoring.on() || railbiking?.on() || cozy?.on() || homeDays?.on() || caught) return null;
  if (skating.on()) { const b = skating.board(); return b.fall || b.rail ? null : { o: b, y: 'alt', air: b.air, up: () => { b.air = true; b.airT = 0; b.peak = b.alt; b.turned = 0; b.trick ??= { drop: 0, from: b.alt }; }, hands: 1.4 }; }
  if (skiing.on()) { const s = skiing.skier(); return s.down > 0 || s.rail ? null : { o: s, y: 'y', air: !s.grounded, up: () => { s.grounded = false; s.air = Math.max(s.air, 0.2); s.from = s.y; }, hands: 1.4 }; }
  if (horseback.on()) { const h = horseback.horse(); return h.rail || h.wall ? null : { o: h, y: 'y', air: !h.grounded, up: () => { h.grounded = false; h.off = 0.2; h.hopped = true; }, hands: 2.4 }; }
  return bike.walking || bike.carry || bike.looped || bike.grind || bike.onStand ? null : { o: bike, y: 'y', air: !bike.grounded, up: () => { bike.grounded = false; }, hands: 1.4 };
}
const gripAt = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
function gripNow(dt, pad) {
  const plain = uses(state, 'sling', 'row') && !sprint && !alleycat && !crash && !activities.racing() && !meetups.racing() && !dares.run() && !cutscene.on() && !photo.busy() && !mounted.up(), b = plain && dt > 0 ? gripBody() : null;
  grip.air = !!b?.air;
  if (!b) { if (grip.hung) activities.hangs(null); grip.hung = false; grip.on = grip.spot = null; grip.mesh.frame(dt, camera, null); return; }
  const o = b.o; Object.assign(gripAt, { x: o.x, y: o[b.y] + b.hands, z: o.z, vx: o.vx, vy: o.vy || 0, vz: o.vz });
  const key = held('KeyG') && grip.mine, glass = touch.active ? Math.max(touch.brakes?.()?.front ?? 0, activities.onFoot() && held('KeyF') ? 0.6 : 0) : 0, squeeze = Math.max(grip.mine ? grip.squeeze : 0, key ? held('ShiftLeft', 'ShiftRight') ? 1 : 0.5 : 0, glass);
  camera.getWorldDirection(gripEye); const cam = Math.atan2(gripEye.x, gripEye.z), v = Math.hypot(o.vx, o.vz), way = Math.atan2(o.vx, o.vz);
  if (grip.on && squeeze < LINE.off) { grip.on = null; sound.surge(true); }
  if (!grip.on) {
    // The ring: in the air only, where you look, or where you are going once that is fast and nearly the same.
    const near = Math.abs(Math.atan2(Math.sin(way - cam), Math.cos(way - cam))) < 0.6;
    if (!b.air) grip.spot = null; else if ((grip.look -= dt) <= 0 || !grip.spot) { grip.look = 0.08; grip.spot = holdFor(world, gripAt, v > 6 && near ? way : cam, uses(state, 'sling', 'farther') ? LINE.long : LINE.reach); }
    if (grip.spot && squeeze > LINE.on) { grip.on = catchOn(grip.spot, gripAt); sound.click?.(); rumble(grip.raw, 0.3, 0.5, 70); state.things ??= { said: [] }; state.things.lines = (state.things.lines || 0) + 1; }
    else if (grip.spot && (state.things?.lines || 0) < 3) toast(`${grip.raw ? 'L2' : touch.active ? activities.onFoot() ? 'Use' : 'The front brake' : 'G'} held catches the ring. Squeeze to reel in, lean with the stick, let go to fly.`, 2.5);
  }
  if (grip.on) {
    const ax = grip.raw?.axes ?? [0, 0], [tx, tz] = touch.active ? touch.stick?.() ?? [0, 0] : [0, 0], c = hands.curve;
    const lx = Math.max(-1, Math.min(1, c(ax[0] || 0) + held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + tx)), lz = Math.max(-1, Math.min(1, -c(ax[1] || 0) + held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + tz));
    const sx = Math.sin(cam), sz = Math.cos(cam); for (let left = dt; left > 1e-6;) { const h = Math.min(left, 1 / 60); left -= h; swingOn(grip.on, gripAt, squeeze, [sx * lz - sz * lx, sz * lz + sx * lx], h, uses(state, 'sling', 'eight')); }
    o.vx = gripAt.vx; o.vz = gripAt.vz;
    if (b.air) o.vy = gripAt.vy; else if (gripAt.vy > 0.5) { o.vy = gripAt.vy; b.up(); }
    if (activities.walks()) { o.flung = true; o.hopped = false; }
  }
  const hung = !!(grip.on && activities.walks()); if (hung || grip.hung) activities.hangs(hung ? 'hold' : null, hung ? Math.min(0.5, Math.hypot(grip.on.at.x - o.x, grip.on.at.z - o.z) / 30) : 0); grip.hung = hung;
  grip.mesh.frame(dt, camera, grip.on?.at ?? grip.spot, grip.on && gripAt, grip.on?.pull);
}
// The line (flowline.js): what is under you now, how fast, and the light behind it. In the frame of everything that moves you, once.
const line = window.flowLine = createLine(); let lineAt = [0, 0], warpSeen = -1e9;
function lineNow(dt) {
  if (!uses(state, 'bike', 'line') || sprint || alleycat || crash || meetups.racing() || activities.racing() || dares.run() || cutscene.on() || photo.busy()) { if (line.n) stepLine(line, null, 0, dt); magicMesh.line(dt, 0, 0, 0, 0, 0, 0, lineAlone()); return; }
  if (activities.game() === 'disc') { magicMesh.line(dt, 0, 0, 0, 0, 0, 0, true); return; }      // a disc in the air: the line waits for it
  const w = activities.standing(), pace = w && activities.pace(), wing = !!activities.para(), h = horseback.on() ? horseback.horse() : null, warped = activities.warpedAt();
  const kind = liftRide.on() || trains.on() || metro.on() || flying.on() || boating.on() || motoring.on() || railbiking?.on() || cozy?.on() || homeDays?.on() ? null
    : w ? wing ? 'wing' : warped > warpSeen ? 'warp' : ['foot', 'disc'].includes(activities.game()) ? 'foot' : null : activities.busy() ? null : skating.on() ? 'board' : skiing.on() ? 'ski' : h ? 'horse' : bike.walking || bike.carry ? 'foot' : 'bike';
  warpSeen = Math.max(warpSeen, warped);
  const x = w?.x ?? bike.x, y = pace?.y ?? bike.y, z = w?.z ?? bike.z, vx = (x - lineAt[0]) / dt, vz = (z - lineAt[1]) / dt, far = Math.hypot(vx, vz) > 60, v = far ? 0 : Math.hypot(vx, vz); lineAt = [x, z];
  stepLine(line, kind, v, dt);
  if (line.up) { sound.lineUp(line.n); magicMesh.grew(x, y, z, line.n); }
  const dv = lineShove(line, v, dt);
  if (h) h.keen = 1 + 0.05 * line.n;
  else if (dv && kind === 'board') skating.push(dv);
  else if (dv && kind === 'bike' && bike.grounded && bike.pedalling) { bike.vx *= 1 + dv / v; bike.vz *= 1 + dv / v; }
  if (dt > 0) magicMesh.line(dt, x, y, z, far ? 0 : vx, far ? 0 : vz, line.n, lineAlone());
}
// Whether the light behind you is moved on by the bike's own frame or the board's already.
const lineAlone = () => !!activities.busy() || skiing.on() || horseback.on();
// Where parts for the boards are sold: the wall of wheels in Topmount and Roz's shed beside it, and any shop's counter on an island with a skatepark.
const mayBoard = () => !SECOND && hobbies.mayBoard(state, inStory(state), MAP_ID, !!world.PARKS);
const boardShop = (x, z) => mayBoard() && ((HOBBY.top && (Math.hypot(HOBBY.top.wall.x - x, HOBBY.top.wall.z - z) < 7 || Math.hypot(HOBBY.top.folk.bearings.x - x, HOBBY.top.folk.bearings.z - z) < 4.6)) || (world.PARKS && talkTo(x, z) >= 0));
const BENCH_NOTE = 'Decks, trucks, wheels and bearings';
// Their counters. The first time you are at one, your first boards or skis are given to you (Finn, 2026-12-28: "you go to those and get starter things").
function boardCounter(kind) {
  boardBench.open(true, kind);
  if (firstBoards(state)) { save(); toast('Your first boards, on the house: a downhill board, a cruiser, a park board and a mountain board. They’re in your bag. The mountain board goes anywhere dry, the others want firm ground.', 7); }
}
function skiCounter() {
  boardBench.open(true, 'ski');
  if (firstSkis(state)) { save(); toast('Berit slides her old pair over the counter. Yours to keep: they’re in your bag, and they go wherever there’s snow.', 7); }
}
// Your own skis and boards, out of the bag anywhere there is snow or pavement (gearout.js). A story holds its own out to you; in Story mode's free hours each is yours once its small tree is up (year/pace.js, year/keepers.js).
// On Finn's own computer (Finn, 2026-12-29: "in localhost, have skis and longboard equippable from r1 menu. I want that in general once you unlock them") both are there whether or not they are yours, and skis bring
// their own snow where none lies. Nothing of it is kept: what you only had on loan is left out of the save (`lent`, skishop.js).
const DESK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const onLoan = id => DESK && (lent.has(id) || !(id === 'ski' ? hasSkis(state) : state.skate));
const storyGear = () => SECOND ? [BARE && !second?.holds && (DESK || treeOpen(state, 'ski')) && 'ski', BARE && !second?.holds && (DESK || treeOpen(state, 'board') || state.skate?.mine) && 'skate'].filter(Boolean) : null;      // what a story lets you get out; null in Explore: anything of yours
function myGear() {
  const mine = storyGear(), his = BARE && !second?.holds ? (window.yearFinn?.() ?? []).map(o => ({ ...o, id: 'whistle', can: true, why: o.note })) : [];      // (Finn's whistle: year/finn.js)
  if (mine && !mine.length) return his;
  const on = skiing.on() ? 'ski' : skating.on() ? 'skate' : null, me = activities.standing(), [x, z] = me ? [me.x, me.z] : [bike.x, bike.z];
  const still = on === 'ski' ? !liftRide.on() && skiing.skier().grounded && Math.hypot(bike.vx, bike.vz) <= 2.5 : on === 'skate' && skating.still();
  const busy = !on && !((me ? ['foot', null].includes(activities.game()) : !activities.busy() && bike.grounded) && (unmounted() || horseback.on() && !liftRide.on()) && !alleycat && !meetups.racing() && !dares.run());
  const some = rows => mine && !DESK && !treeOpen(state, 'board') ? mineOnly(state, rows) : rows;      // (a board you were given, before all three are)
  return [...some(gearOut(state, { on, board: skating.board()?.kind, still, busy: !on && !((me ? ['foot', null].includes(activities.game()) : !activities.busy() && bike.grounded) && unmounted() && !alleycat && !meetups.racing() && !dares.run()), snow: skiing.lies(x, z) || DESK && world.surfaceAt(x, z) !== 'water', lend: DESK, paved: k => skating.rolls(x, z, k) }, skating.kinds, skating.name))
    .filter(o => !mine || mine.includes(o.id)).map(o => ({ ...o, go: o.can && (() => {
      if (o.on) return gearOff();
      const put = () => { if (o.id === 'ski') { deskSnow = DESK && !skiing.lies(bike.x, bike.z); skisOn(onLoan('ski')); } else boardOn(o.kind, onLoan('skate')); };
      if (!on) return me ? fromFoot(put) : put();
      leaveAt = bikeLeft; if (on === 'ski') skiing.stop(); else skating.stop(); setRider(true); put();
    }) })), ...steedRow(busy || !!on), ...his];
}
// The switch (hotswap.js): what you ride, changed while you ride it, in nearly stopped time.
const swap = window.hotswap = createHotSwap(), swapPics = new Map(), swapMouse = { x: null, y: null }; let swapWheel = null, swapList = [], swapDraws = false, swapWas = false;
const swapRacing = () => !!sprint || !!alleycat || meetups.racing() || !!dares.run() || activities.racing() || !!trials?.run();
const rideFree = () => {                 // riding something of your own, with nothing else going on
  if (covered() || activities.busy() || activities.dragging() || crash || cutscene.on() || moments?.on() || second?.holds || feelCard.live() || swapRacing() || caught || mounted.up()) return false;
  if (liftRide.on() || trains.on() || metro.on() || flying.on() || boating.on() || motoring.on() || horseback.on() || railbiking?.on() || cozy?.on() || homeDays?.on()) return false;
  const B = skating.on() && skating.board(), s = skiing.on() && skiing.skier();
  if (B ? B.fall || B.rail : s ? s.down > 0 || s.rail : bike.walking || bike.carry || bike.looped || bike.grind || bike.onStand || bike.crash) return false;
  return true;
};
const swapLive = window.hotswapLive = () => {
  if (trickBook?.on() || !rideFree()) return false;      // (at a trick the d-pad is the tricks')
  const mine = storyGear(); return !mine || mine.length > 0;
};
function swapRows() {
  const mine = storyGear(), on = skiing.on() ? 'ski' : skating.on() ? 'skate' : 'bike', up = bike.grounded ? 0 : Math.max(0, bike.y - world.height(bike.x, bike.z)), to = landing(bike, up), under = world.surfaceAt(to.x, to.z), v = Math.hypot(bike.vx, bike.vz);
  const rows = [{ id: 'bike', name: 'Your bike', icon: '🚲', on: on === 'bike', why: under === 'water' && !uses(state, 'bike', 'skim') ? 'Water under you' : '' }];
  if (!mine || mine.includes('skate')) {
    const had = DESK || state.skate || mayBoard(), hover = uses(state, 'board', 'hover');
    for (const kind of skating.kinds) if (!mine || DESK || treeOpen(state, 'board') || state.skate?.mine?.includes(kind)) rows.push({ id: 'skate', kind, name: skating.name(kind), icon: '🛹', on: on === 'skate' && skating.board().kind === kind, why: had ? boardStops(kind, under, v, hover) : 'A board shop gives you your first' });
  }
  if (!mine || mine.includes('ski')) rows.push({ id: 'ski', name: 'Skis', icon: '⛷️', on: on === 'ski', why: under === 'water' ? 'Water under you' : !(DESK || hasSkis(state)) ? 'From a ski rack, once there’s snow' : DESK || skiing.lies(to.x, to.z) ? '' : 'No snow here now' });
  if (up > 2 && hasWing(state) && (!SECOND || BARE)) rows.push({ id: 'para', name: 'Paraglider', icon: '🪂', on: false, why: '' });
  return rows.map(o => o.on ? { ...o, why: '' } : o);
}
// Onto it from whatever is under you, where you are, going as you were.
function swapTo(o) {
  const v = Math.hypot(bike.vx, bike.vz), g = { x: bike.x, y: bike.y, z: bike.z, vx: bike.vx, vy: bike.grounded ? 0 : bike.vy, vz: bike.vz, heading: v > 1 ? Math.atan2(bike.vx, bike.vz) : bike.heading, grounded: bike.grounded }, left = bikeLeft;
  if (skiing.on() || skating.on()) { if (skiing.on()) skiing.stop(); else skating.stop(); deskSnow = false; setRider(true); Object.assign(bike, g); bikeLeft = null; if (o.id !== 'bike' && o.id !== 'para') leaveAt = left; }
  else hands.letGo();
  if (o.id === 'para') { if (!activities.paraRiding()) toast('Not high enough to open it.', 2); }
  else if (o.id === 'ski') { deskSnow = DESK && !skiing.lies(g.x, g.z); skisOn(onLoan('ski')); skiing.going(g); }
  else if (o.id === 'skate') { boardOn(o.kind, onLoan('skate')); skating.going(g); }
  firstFrame = false;                                 // the camera goes on from where it is
  sound.surge?.(true);
}
// One button in the air, whatever you are on (Finn, 2027-01-02: "a button you can press in the air to deploy parachute or glider or whatever quickly"): R3, U, or the action button. Falling from a plane or a balloon
// it opens what is on your back; on the bike, a board, skis or your feet, the paraglider. False, with nothing done, when there is nothing to open or too little air, and then the button is what it always was. docs/flying.md.
const wingFree = () => (!SECOND || BARE) && (activities.busy() ? !covered() && !crash && !cutscene.on() && !moments?.on() && !second?.holds && !swapRacing() && !mounted.up() : rideFree());
function popWing() {
  if (flying.falling()) { tap.hop = 1; return true; }
  if (!wingFree() || !activities.paraCan()) return false;
  const foot = activities.busy(); if (foot) activities.paraFoot(); else swapTo({ id: 'para' });
  if (!activities.para()) return false;
  const T = state.settings.told ??= {}; T.wing = (T.wing ?? 0) + 1;
  return true;
}
// Said while you are well up (20 ft), till you have done it three times.
const wingTold = () => (state.settings.told?.wing ?? 0) >= 3, wingKey = () => padSeen ? 'R3' : touch.active ? 'Act' : 'U';
const wingWords = () => !wingTold() && wingFree() && !activities.busy() && activities.paraCan(true) ? `${wingKey()}: open the paraglider` : '';
activities.sayWing(() => !wingTold() && wingFree() && `${capped(`[${wingKey()}]`)} Open the paraglider`);
// A picture of each, drawn the first time the wheel is up.
function swapPic(o) {
  const key = o.id === 'skate' ? `${o.kind} ${JSON.stringify(setupOf(state, o.kind))}` : o.id === 'bike' ? JSON.stringify(state.build) : o.id, src = swapPics.get(key);
  if (src === undefined && !swapDraws && o.id !== 'para') {
    swapDraws = true; swapPics.set(key, ''); const g = new THREE.Group(), m = o.id === 'bike' ? buildBike(state.build, { rider: false, who: who() }) : o.id === 'ski' ? buildPair(null) : buildBoard(o.kind, setupOf(state, o.kind));
    if (o.id === 'bike') m.rotation.set(0, 0, Math.PI / 2); else m.rotation.y = Math.PI;      // (seen from above: the bike on its side)
    g.add(m); cutOut(g).catch(() => null).then(url => { swapPics.set(key, url); swapDraws = false; });
  }
  return { src: src || null, icon: o.icon, off: !!o.why };
}
function swapShow() {
  const o = swapList[swap.at], T = state.settings.told ??= {}, how = (T.swap ?? 0) <= 4 ? capped([padSeen ? '[R stick] points' : touch.active ? 'Touch one' : '[A] [D] or the mouse', !touch.active && 'let go to take it', padSeen ? '[◯] back' : ''].filter(Boolean).join(' · ')) : '';
  (swapWheel ??= createPickWheel()).show(swapList.map(swapPic), swap.at, { ...swapPic(o), before: null, after: null, many: false, name: o.name, more: o.why || (o.on ? 'What you’re on' : '') }, how);
}
function swapTake(o) {
  swapWheel?.hide();
  if (!o || o.on) return;
  const now = swapRows().find(q => q.id === o.id && q.kind === o.kind); if (!now || now.why) { sound.click(); return toast(`${o.name}: ${(now?.why || 'not here').replace(/^./, c => c.toLowerCase())}.`, 2.5); }
  swapTo(now);
}
// Every frame, in real time, before anything moves. Returns how fast time goes.
function swapFrame(dt) {
  const live = swapLive(), g = padSeen || padNow ? grip.raw : null, key = !!keys.Tab, was = swap.at, x = g?.axes[2] || 0, y = g?.axes[3] || 0, stick = Math.hypot(x, y) >= 0.5;
  const got = swap.frame(dt, { down: key || (g?.buttons[SWAP_KEY]?.value ?? 0) > 0.5, live, n: swapList.length, x: stick ? x : swapMouse.x, y: stick ? y : swapMouse.y, cancel: (g?.buttons[1]?.value ?? 0) > 0.5, sticky: touch.active });
  if (got === 'open') { swapList = swapRows(); swap.at = Math.max(0, swapList.findIndex(o => o.on)); swapMouse.x = null; (state.settings.told ??= {}).swap = (state.settings.told.swap ?? 0) + 1; sound.click(); }
  if (got === 'tap' && swapWas) { swap.pad(null); if (skiing.on() || skating.on()) doAction(true); }      // (a key's tap; the controller's goes on to what reads the controller)
  swapWas = key;
  if (got === 'take') swapTake(swapList[swap.at]); else if (got === 'cancel') swapWheel?.hide(); else if (swap.open) { if (was !== swap.at) sound.click(); swapShow(); }
  return swap.rate;
}
function swapKey(code) {
  const by = ['KeyA', 'ArrowLeft'].includes(code) ? 1 : ['KeyD', 'ArrowRight'].includes(code) ? -1 : 0, n = /^Digit([1-9])$/.exec(code)?.[1];      // (the first slot is at the bottom, and they go on clockwise)
  if (by) { swapMouse.x = null; swap.step(by, swapList.length); } else if (n && n <= swapList.length) { swapMouse.x = null; swap.at = n - 1; } else if (code === 'Escape') { keys.Tab = false; swap.take(); swapWheel?.hide(); } else return code === 'Tab';
  return true;
}
addEventListener('pointermove', e => { if (swap.open && !touch.active) { const p = swapWheel?.from(e.clientX, e.clientY); if (p) Object.assign(swapMouse, p); } });
addEventListener('pointerdown', e => {                // on a touch screen it stays up till a slot, or anywhere else, is touched
  if (!swap.open || !swap.sticky) return; e.preventDefault(); e.stopPropagation();
  const p = swapWheel?.from(e.clientX, e.clientY), r = p ? Math.hypot(p.x, p.y) : 9, k = r > 0.38 && r < 1.1 ? slotAt(swapList.length, p.x, p.y, 0.3) : -1;
  swap.take(); keys.Tab = false; swapTake(k >= 0 ? swapList[k] : null);
}, true);
// A lift, from a board (Finn, 2026-12-30: "any road that ends should have a chairlift to go back up"). Small wheels don't cross the grass between a road and a station, so a lift is had from the road within NEAR_LIFT of
// where it is got on, and at the far end you are on the board again on the nearest road that close, facing down it. A stop with no road that close isn't offered. The bike comes along on its hook, as ever.
const NEAR_LIFT = 40;
let afterLift = null;               // the board to be on again: [kind, lent]
const offAt = o => { const e = o.stop.off[o.l.boards[o.j].up ? 'up' : 'down']; return !!paveBy(e.x, e.z, world.height(e.x, e.z)); };
function liftsByRoad() {
  const { x, z } = bike;
  return world.LIFTS.flatMap(l => world.liftKind(l) === 'cable' ? [] : (l.boards ?? []).flatMap(q => { const d = Math.hypot(q.x - x, q.z - z); return d < NEAR_LIFT && Math.abs(q.stop.y - bike.y) < 8 ? liftsNear(q.x, q.z).filter(o => o.l.name === l.name && o.l.boards[o.j] === q && offAt(o)).map(o => ({ ...o, q, d })) : []; })).sort((a, b) => a.d - b.d);
}
function liftOnBoard(o) {
  const again = [skating.board().kind, onLoan('skate')];
  skating.stop(); setRider(true); firstFrame = true;
  Object.assign(bike, { x: o.q.x, z: o.q.z, y: world.height(o.q.x, o.q.z), vx: 0, vz: 0, vy: 0 });
  rideLift(o); afterLift = again;
}
// Where a board can be stood on nearest to (x, z), on the way outward from there: [x, z], or null. Kept for each station, since the prompt asks all the time.
const paved = new Map();
function paveBy(x, z, y) {
  const key = `${x.toFixed(1)},${z.toFixed(1)}`; if (paved.has(key)) return paved.get(key);
  let best = null;
  for (let r = 0; r <= NEAR_LIFT && !best; r += 1.5) for (let a = 0; a < 6.28 && !best; a += 0.2) {
    const p = [0, 1.5, 3].map(q => [x + Math.sin(a) * (r + q), z + Math.cos(a) * (r + q)]);
    if (p.every(q => skating.rolls(...q)) && Math.abs(world.height(...p[1]) - y) < 6 && !world.blocked(...p[1])) best = p[1];
  }
  paved.set(key, best); return best;
}
function backOnBoard() {
  const again = afterLift, best = again && paveBy(bike.x, bike.z, bike.y); afterLift = null;
  if (!best) return;
  const [x, z] = best, ways = Array.from({ length: 24 }, (_, i) => i * Math.PI / 12).filter(h => [3, 6, 9].every(d => skating.rolls(x + Math.sin(h) * d, z + Math.cos(h) * d)));
  const low = h => world.height(x + Math.sin(h) * 9, z + Math.cos(h) * 9), heading = ways.sort((p, q) => low(p) - low(q))[0] ?? bike.heading;
  Object.assign(bike, { x, z, y: world.height(x, z), heading, vx: 0, vz: 0, vy: 0 });
  boardOn(...again);
}
// What △ does on a board or on skis. Getting off is all of it, but in a lift's reach or at a board shop: there it asks, with getting off on △ again, so △ twice is always off (as on the bike). The one lift you are stood at on skis is
// taken at once, and △ held is off. all: the rest as well (d-pad, Tab): setting up, other boards, other skis.
const offRow = () => skiing.on() ? { label: 'take the skis off', note: 'And walk about', go: gearOff, alt: true } : { label: 'get off the board', note: 'And walk about', go: gearOff, alt: true };
const gearRow = o => ({ ...o, label: o.label[0].toUpperCase() + o.label.slice(1) });
function gearPick(title, list, all) {
  if (!list.length) return all ? undefined : gearOff();        // rolling: off it, at a run
  const rest = list.filter(o => !o.alt).map(gearRow), off = list.find(o => o.alt);
  if (list.length === 1 || !off || list[0].now) return list[0].go();
  activities.menu(title, activities.withHop(rest, gearRow(off)));
}
// What a story wants of you here, from a board or skis: not what is only there to try (the phone with nobody to ring), or △ would do that and not get you off.
const wanted = () => (second?.offered(bike.x, bike.z) ?? []).filter(o => !o.idle);
function skateOffers(all) {
  if (!skating.still()) return [];
  const told = wanted(); if (told.length) return told.map(o => ({ label: o.words, go: o.go }));      // a story, from the board
  const on = skating.board().kind, shop = !SECOND && boardShop(bike.x, bike.z);
  return [...liftsByRoad().map(o => ({ label: `ride the ${o.l.name} ${o.way}`, note: o.note, go: () => liftOnBoard(o) })), ...shop ? [{ label: 'look at boards and wheels', note: BENCH_NOTE, go: () => boardCounter(on) }] : [], offRow(),
    ...!all ? [] : [...shop || on === 'mountain' ? [] : [{ label: 'set up your board', note: 'Put on any part you own', go: () => boardBench.open(false, on) }], ...skating.kinds.filter(k => k !== on && (!BARE || !state.skate?.mine || state.skate.mine.includes(k) || treeOpen(state, 'board'))).map(k => ({ label: `swap to the ${skating.name(k).toLowerCase()}`, note: BOARD_NOTE[k], go: () => { leaveAt = bikeLeft; skating.stop(); boardOn(k, onLoan('skate')); } }))]];
}
function skiOffers(all) {
  const told = wanted(); if (told.length && Math.hypot(bike.vx, bike.vz) < 3) return told.map(o => ({ label: o.words, go: o.go }));      // a story you ski in
  if (Math.hypot(bike.vx, bike.vz) > 3 || !bike.grounded) return [];
  const lines = liftsNear(bike.x, bike.z).filter(o => !o.l.boat && o.l.kind !== 'cable'), rides = lines.map(o => ({ label: `ride the ${o.l.name} ${o.way}`, note: o.note, go: () => rideLift(o), now: !all && lines.length === 1 }));
  return [...rides, offRow(), ...all && !SECOND && state.ski?.own?.length ? [{ label: 'change skis', note: 'Any pair you own', go: () => boardBench.open(false, 'ski') }] : []];
}
// Everything the action button could do where the bike is, the shops first: { list: [{ label, note, go }], ask }. The prompt and
// the button both read it. Finn, 2026-12-21: the evening ride's gathering hid the shops, and by a canoe or someone to talk to "I
// just want to get off my bike". So with more than one thing here, or one that isn't a place you came to, the button asks
// (`ask`), and every card has Hop off on Triangle (or 2): Triangle twice is always off the bike.
//   card: its own start card opens, with Hop off added to it.   direct: it just happens (the shop, a lift, the train).
//   small: someone riding by, a cat: on the card if there is one, but never the reason a shop or a tee asks first.
// Something a story wants done from a rolling bike (a disc thrown): there a tap does it, and is no foot put down.
const rollingOffer = () => { const v = Math.hypot(bike.vx, bike.vz); return v >= 2.5 && !!second?.offered(bike.x, bike.z)?.some(o => v < o.v); };
function offersHere(felt = false) {                // felt: pressAt's asking, not the button's
  const going = Math.hypot(bike.vx, bike.vz), told = second?.offered(bike.x, bike.z)?.filter(o => going < o.v);        // the story Second Best Day Ever, where it wants something of you
  if (told?.length) return { list: told.map(o => ({ label: o.words, note: o.title, go: o.go, direct: true })), ask: told.length > 1 };
  const all = [], v = Math.hypot(bike.vx, bike.vz), slow = v < 1.5 || ((bike.walking || bike.carry) && v < 2.5), out = !sprint && !activities.racing();
  const add = (label, go, more) => all.push({ label, go, ...more });
  const racing = !out || alleycat || meetups.racing() || dares.run(), pals = party.invite();
  if (pals) return { list: [{ label: pals.label, go: pals.go }], ask: false };          // friends getting a game together: in
  // A work order comes before all else, the lift or ferry it is about too.
  const hurried = v < 2.5 && out && hurry?.here(bike.x, bike.z)[0]; if (hurried) return { list: [{ ...hurried, direct: true }], ask: false };
  const order = slow && !activities.racing() && orderHere(bike.x, bike.z);
  if (order) add(order.label, () => doOrder(order), { note: 'A work order', where: repairs.orderBook(state).find(o => o.id === order.order)?.name ?? 'Right here', direct: true });
  const van = slow && out && repairs.vanAt(state, bike.x, bike.z);
  if (van) add('get a lift back with Bev, bike and all', () => rideVan(van), { direct: true, where: 'Bev’s van', note: van.order });
  if (slow && out && crewsHere()) for (const o of longRoad?.offers(bike.x, bike.z) ?? []) add(o.label, o.go, { direct: true, where: o.where, note: o.note });
  const taught = !activities.racing() && school?.offer(bike.x, bike.z, slow);
  if (taught && !taught.again) return { list: [{ ...taught, direct: true }], ask: false };
  const box = v < 2.5 && out && bike.grounded && boxHere();
  if (box && !box.shut && !all.length) return { list: [{ ...box, direct: true }], ask: false };      // you came for it, and once it is open the button is as it was
  if (slow && gardens) for (const o of gardens.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && cozy) for (const o of cozy.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && out && hobbyTowns) for (const o of hobbyTowns.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && out && bountyTown) for (const o of bountyTown.here(bike.x, bike.z)) add(o.label, o.go, { card: true, where: o.name });
  if (slow && out && modern) for (const o of modern.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && out && sculpture) for (const o of sculpture.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && out && gapLine) for (const o of gapLine.here(bike.x, bike.z)) add(o.label, o.go, { direct: true, where: o.name });
  if (slow && out && boardShop(bike.x, bike.z)) add('look at boards and wheels', () => boardCounter(), { where: 'The board shop', note: BENCH_NOTE });
  // In a lift's station the lift comes next, over a sprint too; fishing and the like wait until you are out of it.
  const lines = v < 3 ? liftsNear(bike.x, bike.z) : [];
  for (const o of lines) add(`${o.l.boat ? 'take' : 'ride'} the ${o.l.name} ${o.way}`, () => rideLift(o), { direct: true, where: `The ${o.l.name}`, note: lines.length > 1 ? o.note : undefined,
    row: lines.length > 1 && liftRow(o, lines), says: lines.some(q => q !== o && q.i === o.i) && `ride the ${o.l.name} to the stop you pick` });
  const halt = slow && out && !alleycat && !meetups.racing() && !dares.run() && !skiing.on() && !horseback.on() && busHere(bike.x, bike.z);
  if (slow && out && !alleycat && !meetups.racing() && !dares.run() && effieHere(bike.x, bike.z)) add('ask Effie about the sheep', askEffie, { where: 'Effie', card: true });
  const sky = slow && out && !alleycat && !meetups.racing() && !dares.run() && skyplay.here(bike.x, bike.z);
  if (sky) add(sky.label, sky.go, { where: sky.name, card: sky.card, direct: true });
  if (trials?.run() && slow) add('let the sheep go', () => trials.stop('Effie let the sheep go. They went back to where they were.'));
  const over = slow && out && !alleycat && !meetups.racing() && !dares.run() && !skiing.on() && !horseback.on() && carrierHere(bike.x, bike.z);
  if (over) add(`take ${over.c.n.replace(/^The /, 'the ')}`, () => takeCarrier(over), { direct: true, where: over.c.n, note: `It ${over.c.says}, bike and all` });
  if (halt) add(`take the ${busLine.NAME}`, () => takeBus(halt), { direct: true, where: `${halt.name[0].toUpperCase() + halt.name.slice(1)} bus stop`, note: 'To any village on the island, bike and all' });
  if (slow && out && !alleycat && !meetups.racing() && !bike.walking && !bike.carry && mayBoard() && skating.rolls(bike.x, bike.z)) add(`get on your ${skating.name(state.skate?.board ?? 'park').toLowerCase()}`, () => boardOn(), { where: 'Pavement', note: 'The bike waits for you' });
  if (slow && out && !alleycat && !meetups.racing() && skisHere(lines)) add('put skis on', skisOn, { direct: true, where: 'The ski rack', note: 'The lift crew minds the bike' });
  const play = slow && out && !alleycat && !meetups.racing() && !dares.run() && mountGames?.offer(bike.x, bike.z);
  if (play) add(play.label, play.go, { direct: true, where: play.name, note: play.note });
  const nag = !play && slow && out && !alleycat && !meetups.racing() && !dares.run() && horseHere(bike.x, bike.z);
  const motor = slow && !learning(state) && !alleycat && !meetups.racing() && !dares.run() && !bike.carry && motoring.here(bike.x, bike.z);
  for (const o of motor || []) add(o.label, o.go, { direct: true, where: motor.length > 1 ? 'The dock' : o.name, note: o.note });
  if (nag) { const n = nagSays(nag); add(n.label, n.go, { direct: true, where: nag.name, note: n.note }); }
  const first = lines.length > 1 ? { list: all.slice(), ask: true } : null;   // more than one ride from here always asks, rolling in or racing too
  if (sprint && lines.length) return { list: all, ask: all.length > 1 };
  if (sprint && order) return { list: all, ask: false };   // a sprint set off on the way to it (the lift's top to Lookout Hut) doesn't hide it
  if (slow && out && murphHere(bike.x, bike.z)) add('hear what Murph has to say', hearMurph);
  const till = talkTo(), deal = slow && out ? dealAt() : null;
  if (deal && !all.length && !benchAt(till)) return { list: [{ label: deal.label, go: deal.go, direct: true, counter: true }], ask: false };
  if (deal) add(deal.label, deal.go, { note: freight.placeOf(deal.id).name, direct: true, counter: true });
  else if (till >= 0) add(state.trouble ? `get the ${troubleName(state.trouble)} sorted` : `talk to ${keeperName(till)}`, () => state.trouble ? openParts('shop') : talkAtCounter(till), { note: world.WORKSHOPS[till].name, direct: true, counter: !state.trouble });
  if (benchAt(talkTo())) add(BENCH_ROW.label, danasBench, { note: BENCH_ROW.note, card: true });
  if (alleycat) add('give up the alleycat', () => { toast('Alleycat: given up.'); alleycat = null; });
  if (meetups.racing()) add('give up the alleycat', () => meetups.giveUp());
  const folk = nearFolk(), down = riders.near(bike.x, bike.z, TALK + 1), pal = out && riders.playing(bike.x, bike.z, 6), by = callable(), qh = questHere(), crew = crewHere();
  if (folk) { const o = folkOffer(folk); add(o.say, o.go); }
  if (down) add(`help ${down.name}`, () => helpMenu(down), { note: 'Broken down' });
  if (pal && canPlay(state, pal.at.venue)) add(`${PLAY[pal.at.venue]} ${pal.name}`, () => joinRider(pal), { card: true });
  if (qh) add(qh.label, qh.go);
  const domino = slow && dominoStreet?.offer(bike.x, bike.z);
  if (domino) add(domino.label, domino.go, { direct: true });
  if (crew) add(crew.label, crew.go);
  if (barHere()) add(`${world.BAR.name}: ask round the bar`, barMenu, { card: true });
  const crowd = !sprint && v < 1.5 && hangouts.near(bike.x, bike.z, 9);
  if (crowd && !barHere()) add(crowd.kind === 'meet' ? meetups.label() : crowd.kind === 'party' ? `join the party at ${world.BAR.name}` : `hang out at ${crowd.name}`, () => hubMenu(crowd), crowd.kind === 'meet' || crowd.kind === 'party' ? { card: true } : { direct: true });
  if (state.trouble && v < 1.5 && talkTo() < 0 && !(state.trouble.told && lacking(state))) add(`fix the ${troubleName(state.trouble)}`, fixMenu, { card: fixes(state).some(o => o.ok) });
  if (nearGarage() && repairs.fixed(state, 'shed')) add(toHang(state).length ? `hang ${legendNames()}` : coop() ? homeName() : 'your shed', () => activities.menu(coop() ? 'The co-op house' : 'Your shed', [
    ...(toHang(state).length ? [{ label: `Hang ${legendNames()}`, note: `Up on the wall in a gold frame · ${toHang(state).length * HANG_PAY} caps and a trophy${toHang(state).length > 1 ? ' each' : ''}`, go: hangUp }] : []),
    ...unfinished().map(([b, i]) => ({ label: `Carry on with the ${b.name}`, note: `Half built: still to fit ${missing(b).map(placeName).join(', ')}`, go: () => { openParts('garage'); workshop.carryOn(i); } })),
    ...(repairs.orderBook(state).length ? [{ label: 'The order wall', note: `${state.work.done.length} of ${repairs.orderBook(state).length} work orders done`, go: () => setTimeout(orderWall) }] : []),
    { label: 'Your dresser', note: `${state.closet?.length ?? 0} things to wear${state.outfits?.length ? `, ${state.outfits.length} outfit${state.outfits.length > 1 ? 's' : ''} kept` : ''}`, go: () => openParts('kit') },
    { label: 'Work on your bikes', note: `The repair stand, the workbench and the ${state.garage?.length ?? 0} bikes you keep`, go: () => openParts('garage') },
    { label: 'Sit on the couch', note: 'By the fire drum, with the whole bag: a beer and a smoke, rolling one, the stove, coffee from the kitchen; let the evening go; sleep in your own bed', go: activities.home },
  ]), { card: true });
  const bothy = v < 1.5 && bothyAt(bike.x, bike.z), inn = motelHere(), canoe = canoeHere(), air = out && flying.here(), far = farHere();
  if (bothy) add(bothy.n, () => activities.menu(bothy.n, [
    { label: 'Stay the night', note: `${bothy.say} A fire by the door; inside, a full night's sleep whatever the weather, no kit needed`, go: () => activities.bothy(bothy) },
  ]), { card: true });
  const stop = v < 1.5 && stopHere();
  if (stop) add(stopOffer(state, stop), () => useStopHere(stop), { note: stop.n, direct: true });
  if (inn) add(`${inn.name}: a room or a shower`, () => motelCard(inn), { card: true });
  if (slow && out) homeDays?.offers(bike.x, bike.z, add);
  if (slow && out) stationLife?.offers(bike.x, bike.z, add);
  if (slow && out) lastChair?.offers(bike.x, bike.z, add);
  if (canoe) add(`take a canoe out on ${canoe.name}`, () => boating.takeCanoe(canoe), { note: 'The bike goes across the thwarts' });
  if (air) add(air.label, air.go, { card: air.card || /helicopter up$/.test(air.label), where: air.where });
  if (out && v < 3 && metroHere()) add('take the metro', () => metroCard(metroHere()), { card: true });
  if (out && atStation()) add('take a train or ferry', trainCard, { card: true });
  if (out && atStation() && !party.riding() && (suitcase.has(state) || caseWaits())) add(suitcase.has(state) ? 'look in the suitcase' : 'see whose suitcase that is', openCase, { card: true, note: suitcase.has(state) ? 'The 4:10 goes wherever a tag says' : 'It’s been on the platform all evening' });
  else if (out && haltHere() >= 0) add(seaward(haltHere()) ? 'take a train or ferry' : 'take the train', () => loopCard(haltHere()), { card: true });
  else if (out && far >= 0) add(`take the ${FAR[far].kind === 'dock' ? farBoat(FAR[far]) : 'helicopter'} off the island`, () => farCard(far), { card: true });
  if (box) add(box.shut ? 'try the strongbox' : box.label, box.go, { small: box.shut, direct: true });
  if (sprint) add('give up the race', () => { toast(`${sprint.s.name}: given up.`); endRace(); });
  if (activities.racing()) add('give up the race', () => activities.giveUp());
  if (dares.run()) add('give up the race', () => { toast(`${dares.run().d.title}: given up.`); dares.stop(); });
  if (racing) return first ?? { list: all.slice(0, 1), ask: false };
  const dash = v < 6 && dares.dashAt(bike.x, bike.z);
  if (dash) add(`race to ${dash.to.n.replace(/^The /, 'the ')}`, () => { dares.start(dash); sound.go(); toast(`${dash.title}: go! ${asks(dash)}.`, 4); }, { note: state.dares?.[dash.id] ? `${asks(dash)} · your best ${state.dares[dash.id]} s` : asks(dash), direct: true });
  if (slow && !window.yearCourse?.()) for (const gate of gatesHere(bike)) if (gate.s !== lined) add(`race the ${gate.s.name.replace(/^The /, '')}`, () => lineUp(gate), { note: parLine(gate.s) });
  railbiking?.offers(add, slow);
  const job = trailJob();
  if (job) add(JOBS[job.kind].verb, () => workHere(job), { card: true });
  if (groupHere()) add(`join the ${gang.ride.name}`, groupMenu, { note: `With ${gang.names}`, card: true });
  if (groupStopHere()) add(`stop with ${gang.members[0].name} and the others`, groupStop);
  const wade = repairs.spotAt(state, bike.x, bike.z, 4)?.foot;   // a job done on foot here (a plank in the shallows): hopping off is what you came for, not fishing
  if (slow && school?.yardHere(bike.x, bike.z)) add(BARE ? 'look over your tree' : 'look over your apple tree', () => openTree(true), { note: `Everything there is to learn, ${BARE ? 'a thing' : 'an apple'} each`, direct: true });
  all.push(...activities.offers(felt).filter(o => o.card || !(lines.length || wade || learning(state))));   // nor in the first lessons
  if (slow && second?.last) add(second.last.words, second.last.go);
  const big = all.length;
  if (by) add(`hang out with ${by.name}`, () => hangOut(by), { small: true });
  if (taught) add(taught.label, taught.go, { small: true });
  const theirs = v < 1 && bikeBy(bike.x, bike.z, 3);
  if (theirs) add(lookAt(theirs), () => checkOut(theirs.build, theirs.whose), { small: true });
  const kitty = animals.catHere(), aboard = v < 1 && animals.inBasket();
  if (v < 1 && pondlife.turtleHere()) add('carry the box turtle over the trail', () => pondlife.carry(), { small: true });
  if (kitty) add(state.treats > 0 ? `give ${kitty.c.name} a treat (${animals.where() === 'basket' ? 'into the basket' : 'up on your shoulders'})` : `${kitty.c.name} wants a treat`, () => toast(animals.toBasket(kitty), 3), { small: true });
  else if (aboard) add(`let ${aboard.c.name} ${aboard.on === 'basket' ? 'out' : 'down'}`, () => toast(animals.letOut(), 3), { small: true });
  const crop = v < 1 && out && forage.near(bike.x, bike.z, 3.6, false);
  if (crop) add(`pick ${forage.words(crop)}`, () => forage.pick(crop), { direct: true });   // leaning out of the saddle: a handful a press
  if (!slow) return first ?? { list: all.slice(0, 1), ask: false };      // rolling by: the first thing, as it comes
  if (big === 1 && (all[0].direct || all[0].card)) return { list: all.slice(0, 1), ask: false };
  return { list: all, ask: all.length > 0 };
}
// What the button would do if you stood at (x, z), as a key, or '' (buttonreach.js feels its way round it to find how far it reaches). Stood still, whatever you are doing now. What is anywhere, or only a passer-by, is no place.
const NO_PLACE = /^(get on your |fix the |give up|let |hang out with |join |stop with |go fishing|race )/;
const upOn = () => horseback.on() || skiing.on() || skating.on();      // on those the button is for getting off, or a story's
function pressAt(x, z) {
  if (upOn() || activities.onFoot()) {
    asIf = { x, z, y: world.height(x, z) };         // (a train is told of wherever you stand at the station: it would come along with you)
    try { const o = upOn() ? second?.offered(x, z).filter(o => !horseback.on() || !o.low)[0] ?? (horseback.on() ? mountGames?.offer(x, z) : null) : activities.pressAt(x, z); return o ? `${o.name ?? ''}|${o.say ?? o.words ?? o.label}` : ''; } finally { asIf = null; }
  }
  const { x: bx, z: bz, vx, vz } = bike;
  try { Object.assign(bike, { x, z, vx: 0, vz: 0 }); const o = offersHere(true).list.find(o => !o.small && !NO_PLACE.test(o.label)); return o ? `${o.where ?? ''}|${o.label}` : ''; }
  finally { Object.assign(bike, { x: bx, z: bz, vx, vz }); }
}
// The prompt's words for it: up to two things, and hopping off, which is always there once you've stopped.
function offerWords() {
  if (motoring.on()) return motoring.prompt();
  if (horseback.on()) return horseTold()[0]?.words ?? mountGames?.offer(bike.x, bike.z)?.label ?? horseReach()?.label ?? (horseLifts().length ? `ride the ${horseLifts()[0].l.name} with ${horseback.name()} · get down` : horseback.canStop() && bike.vx ** 2 + bike.vz ** 2 < 1 ? `get down from ${horseback.name()}` : '');
  if (skiing.on() || skating.on()) {
    const list = skiing.on() ? skiOffers() : skateOffers(), off = list.find(o => o.alt), [first] = list; if (!off) return list.map(o => o.label).slice(0, 2).join(' · ');
    return first === off ? off.label : `${first.label} · ${first.now ? `${padSeen ? 'held, ' : touch.active ? 'Off bike: ' : 'H: '}${off.label}` : off.label}`;
  }
  if (railbiking?.on()) return railbiking.choices().map(o => o.label).join(' · ');
  const { list, ask } = offersHere(), by = repairs.spotAt(state, bike.x, bike.z, 4), off = by?.foot ? `hop off to ${by.label}` : 'hop off';   // a plank in the shallows is got on foot
  if (!list.length) return !SECOND && learning(state) ? '' : activities.canHop().replace(/^hop off$/, off);      // (on the first ride getting off is its last lesson: coach.js)
  const words = [...new Set(list.map(o => o.says || o.label))];   // a lift's stops are one thing here, picked on its card
  return ask ? `${words.slice(0, 2).join(' · ')}${words.length > 2 ? ` · ${words.length - 2} more` : ''} · ${off}` : list[0].label;
}

// A shared build (share.js): a link with #bike= puts it in your rigs (the parts screen's list) and offers to ride it now.
{
  const code = fromHash(location.hash), got = code && renamed(decode(code));
  if (code) history.replaceState(null, '', location.pathname + location.search);
  if (got) {
    const name = `Shared: ${got.name || nameOf(got.build)}`.slice(0, 40), rigs = JSON.parse(localStorage.getItem('altbike.rigs') || '{}');
    localStorage.setItem('altbike.rigs', JSON.stringify({ ...rigs, [name]: got.build }));
    setTimeout(() => activities.menu(`A shared build: ${got.name || nameOf(got.build)}`, [
      { label: 'Ride it now', note: 'In free build, where every part is yours to try. Untick free build on the parts screen to go back to your own bike.', go() {
        state.free = true; state.build = got.build; refit(); save(); toast(`Riding the ${nameOf(got.build)}, in free build.`, 5);
      } },
      { label: 'Keep it in my rigs', note: `“${name}” is in the rigs list on the parts screen: build it from parts you find, or try it in free build`, go() {} },
    ]), 1200);
  } else if (code) setTimeout(() => toast('That build link was cut short or is from another version: nothing to load.', 5), 1200);
}
// Off the train or the ferry from another island: the bike is set down on this island's platform, facing away from the track,
// or on Four Winds at the far station (a Loop Line halt) that island's line comes in to. Whoever has ridden anywhere but the starting island has a pass.
{
  const t = readTicket(sessionStorage.getItem('altbike.train'));
  sessionStorage.removeItem('altbike.train');
  const offBy = by => ({ heli: 'Set down by the helicopter', steamer: 'Off the sternwheeler', harbour: 'Off the harbour ferry', trawler: 'Off the fishing boat', launch: 'Off the island launch', tunnel: 'Off the mountain railway', ferry: 'Off the ferry', night: 'Off the night train' })[by] ?? 'Off the train';
  // The night train says what time it got in. Aboard past two in the morning is a night gone by, so the month turns as it does when you sleep.
  if (t?.by === 'night' && state.settings.daynight && t.clock >= 0 && t.clock < 24) { if (t.clock >= 2 && t.clock < 12 && !(state.clock >= 2 && state.clock < 12)) { state.year = wakeYear(state); state.yearTo = null; } state.clock = t.clock; }
  const high = t && repairs.arrival(state, t.from);   // a chapter's own way in
  if (high) Object.assign(t, { port: high.port, by: 'tunnel' });
  const halt = t?.port ? LOOP.find(h => h.name === t.port) ?? FAR.find(h => h.name === t.port) : null, came = t && (MAPS[t.from]?.name ?? 'the other island');
  if (halt) {
    if (high) { putBike(high.x, high.z, high.heading); clearDay(); }   // facing the view, on a day you can see it
    else putBike(halt.x, halt.z, halt.face + Math.PI / 2);   // along the platform, so the camera isn't in the railcar behind
    setTimeout(() => toast(`${offBy(t.by)} from ${came} at ${halt.name}, with the bike and everything you carry.`, 6), 300);
  } else if (t && STATION) {
    putBike(...STATION.arrive);
    setTimeout(() => toast(`${offBy(t.by)}${t.from === MAP_ID ? ', once round everything,' : ` from ${came}`} at ${STATION.name}, with the bike and everything you carry.`, 6), 300);
  }
  // Home on the 4:10 from a chapter of a told story (second/save.js goHome): on the platform you left from.
  const key = 'altbike.home' + (TEST && '?test'), home = !SECOND && JSON.parse(sessionStorage.getItem(key) || 'null'), words = home && suitcase.cameHome(state, home);
  if (!SECOND) sessionStorage.removeItem(key);
  if (words) {
    if (STATION) putBike(...STATION.arrive);
    save(); setTimeout(() => { sound.horn(0.25, 1.3); speak(words.head, suitcase.thing(home.thing).name, words.text, 9); }, 1800);
  }
  grantPass(state, MAP_ID);
  if (!state.isles) {                                 // a save from before the islands opened one by one keeps everywhere it has been, and all it has mended its way to
    const saved = id => localStorage.getItem(keyFor(id, SAVE_TAG));
    openIsles(state, MAP_ID, inStory(state), repairs.mended(JSON.parse(saved('fourwinds') || '{}')), Object.keys(MAPS).filter(saved));
  }
  // A game from before Explore was opened up is told once what has changed, and where its story went.
  if (state.roam && !state.settings.openTold) {
    state.settings.openTold = true;
    if (!learning(state)) setTimeout(() => speak('Explore', 'Everything is open', `Every island, every lift and every line. The passport, in the Book on the pause menu, says what is on each and goes there. ${state.workWas?.met || state.chapter >= 2 || state.story ? 'The long story is where you left it: Settings has a switch for it. ' : ''}Nothing you have earned has gone.`, 14), 2500);
  }
  // This save was last on a map that has been retired: said once, and Four Winds is where it is from now on.
  if (CAME_FROM) {
    localStorage.setItem(mapKey(SAVE_TAG), MAP_ID);
    setTimeout(() => toast(`${MAPS[CAME_FROM].name} has been retired, so you're on ${MAPS[MAP_ID].name} now, with your bikes, parts and caps. ${MAPS.fellsisland.name}, by the ferry from Long Wharf, has its trails.`, 9), 300);
  }
}

await stage(0.9, 'First light');
// ---- How it rides for you, wherever you ride it: the game's own frame (below), and the rides in the stories (second/outdoors.js, through lendStage), which had
// none of this until 2026-12-26 and so rode like somebody else's bike. What makes your riding yours goes in here, not in the frame. ----
// Your riding, one frame of it, wherever you ride: in Explore's own frame below, and in the rides the stories lend from it (lendStage). All of what it feels
// like is in riding.js; here is only what this world puts under the wheels and in the air.
let inTheSaddle = false;                              // ridden since the last frame: the brake levers are to be felt
function yourRide(input, dt, pad, drive = null) {
  underWheels(bike);
  state.wind ??= freshWind();
  riding.blow(dt, state.wind);
  // Never against a clock or anybody, nor on rails.
  const plain = !drive && !crash && !sprint && !alleycat && !activities.racing() && !meetups.racing() && !dares.run(), can = id => plain && uses(state, 'bike', id);
  magic.before(input, dt, { hop2: can('hop2'), flip: can('over'), skim: can('skim'), sprint: can('sprint'), fire: can('light'), corners: can('manual') });
  bike.legs = legsOf(can, Math.hypot(bike.vx, bike.vz));
  const F = drive ? {} : fallCan(); bike.sure = F.sure;
  if (grip.on && !drive) input = { ...input, steer: 0, lean: 0, hopHeld: false };      // the stick leans the swing, not the bike
  if (magic.began) { sound.surge(false, magic.fire ? 1 : 0.55); if (magic.fire) rumble(pad, 0.5, 0.7, 260); else rumble(pad, 0.3, 0.4, 150); }
  if (magic.ready) sound.surge(true);
  if (!drive) input = hanging(dt, input);
  const was = riding.step(input, dt, { pad, drive });
  if (!drive) fallsNow(dt, was, F, pad);
  magic.after(dt);
  magicMesh.frame(dt, { flowers: can('bloom') });
  sparks(bike, dt);
  if (bike.skid) skidMark(bike.x - Math.sin(bike.heading) * 0.46, bike.z - Math.cos(bike.heading) * 0.46);
  else if (bike.scuff) skidMark(bike.x + Math.sin(bike.heading + bike.flip) * 0.5 * bike.scuff, bike.z + Math.cos(bike.heading + bike.flip) * 0.5 * bike.scuff);   // the front tyre's, in a J-turn or braking down a hill; the back one's in a skid 180
  else markFrom = null;
  inTheSaddle = true;
  return was;
}
// Falling, on the bike: what is counted, what comes down fast, and what a tree does to you (tumble.js).
let peak = null;
function fallsNow(dt, was, F, pad) {
  if (bike.grounded && !was.grounded) {
    const drop = (peak ?? bike.y) - bike.y, down = Math.sqrt(Math.max(0, 2 * 9.8 * drop)), v = Math.hypot(bike.vx, bike.vz);
    if (drop > FALLS.drop) took('drops');
    if (F.run && !bike.looped && v > 1 && runOut(down)) stomp.land(() => { const v = Math.max(1, Math.hypot(bike.vx, bike.vz)), k = 1 + runOut(down) / v; bike.vx *= k; bike.vz *= k; stomped(); });
  }
  peak = bike.grounded ? null : Math.max(peak ?? bike.y, bike.y);
  if (bike.hit > FALLS.hard && bike.square >= SQUARE) {
    took('hits');
    if (F.bounce) {
      [bike.vx, bike.vz] = bounceOff([was.v[0], was.v[2]], bike.hitN, -(bike.lean || bike.steer || 0)); const to = Math.atan2(bike.vx, bike.vz);
      bike.heading = to; bike.vy = Math.max(bike.vy, FALLS.lift); bike.grounded = false; bike.hit = 0; sound.bonk(); rumble(pad, 0.7, 0.6, 140);
    }
  }
  if (bike.looped > 0 && !was.looped && was.speed > CRASH.named) took('falls');
}
// Catching yourself (tumble.js): △ as you go down and the bike or the board is under you again, a little off the ground, the way you were going and as fast. Held, you hang there light and the stick says where to; let go, you come down on it.
let selfHang = null, went = 0; window.crashing = () => crash || selfHang;      // went: how fast, before the fall. window: for a test
const backHeld = () => (grip.raw?.buttons[3]?.value ?? 0) > 0.5 || !!held('Enter', 'NumpadEnter', 'KeyE'); let backWas = false;
// The way on that isn't into what is ahead.
function wayRound(x, z, way) { let h = way; for (let a = 0.35; a < 3.2 && world.blocked(x + 3 * Math.sin(h), z + 3 * Math.cos(h), 0); a += 0.35) h = way + (Math.round(a / 0.35) % 2 ? a : -a); return h; }
function catchSelf() {
  if (!fallCan().back) return false;
  const v = Math.max(FALLS.least, went), board = skating.on();
  if (board) { const p = skating.board(); skating.again({ x: p.x, z: p.z, heading: wayRound(p.x, p.z, Math.hypot(p.vx, p.vz) > 1 ? Math.atan2(p.vx, p.vz) : p.h), v, up: FALLS.catch }); }
  else { const hip = joint(crash, 'pelvis')[1]; endCrash(true, true); Object.assign(bike, { y: Math.max(world.height(bike.x, bike.z) + 0.3, hip - 0.9), vx: Math.sin(bike.heading) * v, vz: Math.cos(bike.heading) * v, vy: FALLS.catch, grounded: false }); }
  selfHang = { t: 0 }; grip.back = true; peak = null; if (board) sound.surge(true); rumble(padNow, 0.4, 0.5, 140); upAt = performance.now(); return true;
}
// Once a frame while you ride. Returns what the stick is to the bike meanwhile.
function hanging(dt, input) {
  if (!skating.on()) went = Math.hypot(bike.vx, bike.vz); else if (!skating.fell()) { const p = skating.board(); went = Math.hypot(p.vx, p.vz); }
  if (!selfHang) return input;
  const p = skating.on() ? skating.board() : bike, up = skating.on() ? p.air : !p.grounded;
  if (!up || (selfHang.t += dt) > FALLS.hang || !backHeld()) { selfHang = null; return input; }
  p.vy = Math.max(p.vy, -FALLS.sink); if (p !== bike) return input;
  const a = -(input.steer || 0) * FALLS.turn * dt, c = Math.cos(a), n = Math.sin(a), { vx, vz } = bike; bike.heading += a; bike.vx = vx * c + vz * n; bike.vz = vz * c - vx * n; return { ...input, steer: 0 };
}
// The view of it: from behind, or from your own eyes with First person on.
function rideView(dt, pad, mesh, fresh, from = null, who = state) {
  const fp = firstPerson();
  setHead(!fp, mesh, who);
  riding.chase(dt, { pad: pad?.pad, lookX: pad?.lookX || 0, lookY: pad?.lookY || 0, eyes: fp ? mesh : null, fresh, from });
}
// Brake levers you can feel (the DualSense's triggers, a setting): only while riding a bike with brakes. A locked back wheel buzzes its lever, and the
// front lever does as its tyre reaches its limit.
function levers(on) {
  if (!triggers.connected()) return;
  on = on && state.settings.leverFeel && !bike.tune?.brakeless;
  const rearT = on ? ((bike.skid || bike.scuff < 0) && bike.grounded && Math.hypot(bike.vx, bike.vz) > 1 ? 'buzz' : 'lever') : 'off', frontT = on ? (riding.frontEdge > 0.6 || bike.scuff > 0 ? 'buzz' : 'lever') : 'off';
  state.settings.swapBrakes ? triggers.frame(frontT, rearT) : triggers.frame(rearT, frontT);
}
// What of this world is lent to whoever directs a scene on the stories' stage (second/outdoors.js): the second story, and the repairs' own scenes (moments.js).
function lendStage() {
  // What lies about to be found is put away while a scene has the world, and out again, as it was, while the game is yours.
  // Up in the air or out on the water when a scene begins: you are back where you took it from, and what waits about for you to fly is out of the picture.
  const setDown = () => { const p = planes.plane(), h = p ? planes.from() : flying.on() ? flying.pad() ?? flying.launches()[0] : null; if (flying.on()) flying.abandon(); motoring.rest(); planes.rest(); mountGames?.quit(); if (horseback.on() && !livestock.horses().find(c => c.ridden)?.own) horseback.stop(true); if (h) Object.assign(bike, { x: h.x, z: h.z, y: world.height(h.x, h.z), vx: 0, vy: 0, vz: 0, grounded: true }); };
  const loose = [...plates, ...litter, ...capAt.map(c => c?.[0]), beam, storyPin, sideMarks?.group, reachRing.mesh].flatMap(o => o?.isObject3D ? [o] : Object.values(o ?? {}).filter(k => k?.isObject3D)), were = new Map();
  const put = out => { boxMesh.away(!out); for (const o of loose) if (out) o.visible = were.get(o) ?? o.visible; else { were.set(o, o.visible); o.visible = false; } };
  // The shops' yards and your own are built by the game while it is yours, and would stand on in the scenes after it: Seven Owners has pictures of its own there.
  const yardsOut = out => { if (STORY_ID !== 'second') for (const g of [...yards.map(y => y?.g), shed?.g]) if (g) g.visible = out; };
  return { put, trains, loop: { stops: () => LOOP.length ? loopStops(-1) : [], says: f => { loopNote = f; }, go: s => { if (!activities.standing() || activities.bring()) s.go(); } }, pools: { list: poolList, water: skyThings.puddle }, scene, camera, renderer, seeing, sound, triggers, touch, state, world, bike, putBike, updateTiles, trailFx, save, speak, refit, activities,
    me: () => { if (asIf) return asIf; const w = activities.standing(); return w ? { ...w, y: activities.walker()?.position.y ?? world.height(w.x, w.z) } : bike; }, aloft: () => BARE && flying.on() && bike.y - world.height(bike.x, bike.z) > 5, month: m => { state.year = m; state.settings.seasons = 'still'; }, turned, sceneMonth: m => { if (m !== sceneMonth) crossed = true; sceneMonth = m; }, mow: (x, z, r) => meadow?.mow(x, z, r),
    // The game's own bike and finds, there or not. on: a build to be riding, or the one you have.
    game(on, build = null) { { const h = storyHour.now(on); if (h !== sceneClock) { sceneClock = h; skyFresh = true; } } put(on); yardsOut(on); if (on) { camera.fov = FOV0; camera.updateProjectionMatrix(); if (build) state.build = build; bike.onStand = false; refit(); firstFrame = true; hands.cruise = false; } else { for (let i = lines.length; i--;) if (lines[i].say.length) lines.splice(i, 1); hush(); endCrash(); if (liftRide.on()) liftRide.abandon(); if (BARE) setDown(); treeView?.close(); school?.away(); skiing.stop(); if (skating.on()) skating.stop(); for (let i = 0; i < 4 && activities.busy(); i++) if (!activities.onFoot() || !activities.bring()) activities.quit(); bikeMesh.removeFromParent(); goingAbout.away(); if (BARE) for (const g of localMade.values()) g.visible = false; } },   // whatever he was in the middle of (a camp, a round) is packed up, or the next scene starts there; what somebody about the island was saying goes too, since nothing here counts its seconds till the game is his again
    fall: kind => { shoved = kind; }, crashed: () => !!crash, onBoard: kind => { if (!activities.standing() || activities.bring()) boardOn(kind); }, warped: () => activities.warpedAt(), dark: () => 1 - daylight().day, lifts: () => moveChairs(performance.now()), yard: at => updateShed(at), clock: h => { storyHour.say(h); sceneClock = h; skyFresh = true; }, dusk: h => storyHour.dusk(h), hour: () => sceneClock ?? state.clock, tide: k => { sceneTide = k; }, lake: lakeTo, fire: f => { secondFire = f; }, sun: f => { sunWrong = f; skyFresh = true; }, flakes: k => { snowFalls = k; }, sunset: k => { sunsetIs = k; }, freshSky: () => { skyFresh = true; }, freshFall: () => { fallFresh = true; }, skyIn: s => { skyIn = s; }, bow: k => { skyThings.bowUp = k; }, dry: dryIn, workDone: job => { finishJob(state, job); trailWork.finished(job); }, parts: () => openParts(undefined, true), building: () => workshop.isOpen(), see: k => seeing.wish(k), near: close => { const n = close ? 0.03 : NEAR0; if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } },
    // Riding as it is in Explore: step moves the bike (riding.js), heard is its sounds, view the camera behind it or in the eyes of the rider on mesh. fresh: straight behind it.
    riding: { step: yourRide, heard: riding.heard, turning: riding.turning, placed: riding.placed, hands, rumble, head: setHead, first: firstPerson, tune: tuneNow,
      view(dt, pad, mesh, fresh, who) { if (fresh) { riding.placed(); camera.fov = FOV0; } rideView(dt, pad, mesh, fresh, null, who); firstFrame = false; } },
    skating, skis: () => { if (!activities.standing() || activities.bring()) skisOn(); }, board: { step: boardStep, view: boardView }, fourTen: () => fourTen, dead, mended: { show: repairMesh.show, coach: () => coach, frame: () => { repairMesh.frame(performance.now() / 1000, 1 - daylight().day, null, camera.position); drawbridges.frame(performance.now() / 1000, camera.position.x, camera.position.z); } },
    air: (dt, going) => { hearWorld(dt); fallNow(dt); trailFx.frame(dt, going ? undefined : camera.position); skyNow(dt, going); seasonNow(dt); gardens?.world(dt, true); skytown?.frame(performance.now() / 1000, true); cozy?.near?.(); hobbyTowns?.near(camera.position); } };
}
// The story Second Best Day Ever plays its day outside in this world: it has every frame from here on (second/day.js).
if (SECOND) {
  const lent = lendStage();
  skipLessons(state); lent.put(false); bikeMesh.removeFromParent();
  second = await (await import('./second/outdoors.js')).playWorld(lent);
}
// The cat's rounds, on Homespoke (catwalk.js): the story says when it is out, and it is out by itself without one.
if (MAP_ID === 'homespoke') catRounds = (await import('./catwalk.js')).createRounds({ scene, world, state, sound, save, earn: (...a) => earn(...a), me: () => flying.on() ? null : activities.standing() ?? bike,
  hour: () => ({ h: state.clock, still: sceneClock !== null || !state.settings.daynight, month: state.year }), away: () => (window.day?.cat?.on ?? 'away') !== 'away' || !!flying.kitty?.aboard() });
// The scenes you play when something is mended (moments.js), in a story game on an island that has some.
if (!SECOND && (repairs.on(state) || crewsHere())) moments = window.moments = createMoments({ map: MAP_ID, lend: lendStage, fixed: id => repairs.fixed(state, id), done: () => state.work?.done ?? [], note: (k, v) => { if (state.work) { state.work[k] = v; save(); } }, clockFor, last: () => state.work?.part.signs?.had?.at(-1), show: repairMesh.show, train: trainAt, hide: hideFolk, keeper: () => buildKeeper(APRONS[0], false), you: who,
  bike: () => bikeMesh, quiet: () => { putBack(); promptEl.classList.remove('show'); toastEl.classList.remove('show'); }, back: () => { for (const m of riderMeshes) if (m?.g) m.g.visible = true; tap.hop = tap.shift = tap.shiftFront = tap.drag = 0; firstFrame = true; if (activities.standing()) activities.hush(); readPad(); },
  round: dt => { const now = performance.now(); stepRiders(dt); if (speech?.line.passing) hush(); for (const m of riderMeshes) if (m?.g) { const p = m.ride.position; m.g.visible = Math.hypot(p.x - bike.x, p.z - bike.z) > 9 && Math.hypot(p.x - camera.position.x, p.z - camera.position.z) > 7; }   // nobody rides through the middle of it
    moveChairs(now); repairMesh.frame(now / 1000, 1 - daylight().day, null, camera.position); buildNear(bike.x, bike.z); } });
if (crewsHere()) longRoad = window.longRoad = (await import('./longroad.js')).createLongRoad({ scene, world, state, me: () => activities.standing() ?? bike, onBike: () => !activities.busy() && bike.grounded, day: () => daylight().day, play: (id, then) => moments.play(id, () => { sceneOver(); then?.(); save(); }), skating });
cupsHome();
if (SECOND || HURRY && /^(frame|wake|down)/.test(state.hurry?.step ?? 'frame') || repairs.opens(state) && !party.riding()) await soundGate(state.settings.volume);   // a scene is about to begin by itself: not in silence
if (awake()) sound.start();
let drawn = 0;   // frames drawn: the loading screen goes once the second is on screen
renderer.setAnimationLoop(now => {
  freightMap();
  { const c = !!covered(); if (c !== wasCovered) document.body.classList.toggle('covered', wasCovered = c); }      // a screen is up: what the ride and the story say waits under it (screens.css)
  { const up = activities.walker()?.position ?? bike; world.feetAt(up.y, up.x, up.z); }   // up on a bridge over a gap, or down in the gully under it
  sharpen();
  newFrame(inBlack()); bikeDetail(state.settings.bikeDetail);
  if (drawn < 3 && ++drawn === 3) {
    // The shaders of all there is on the island, in view or not, begun while the loading screen is up: each met for the first time while riding held a frame up by 15 to 25 ms.
    if (!SECOND || BARE) renderer.compile(scene, camera);
    keptWays();                                             // (30 ms at the first turn of the wheels, else)
    loaded();
  }
  const real = Math.max(0.001, Math.min((now - last) / 1000, 0.05)), dt = Math.max(0.001, real * swapFrame(real));      // (the switch held: time nearly stands still)
  //   // never zero or negative: the first frame's clock can read earlier than the page's start, and the physics divides by dt
  seeing.took(now - last);
  feelCard.tick(); kenCard.tick(); music.notice(dt, goingOn);
  if (activities.game() === 'kendama') { const own = !activities.kenFriends(); tuneKen(own ? kenCard.feel() : {}); if (own) kenCard.riding(); wayOut(padSeen ? 'pad' : touch.active ? 'touch' : 'keys', kenFull, !own); kenFull = 0; } else { wayOut(null, 0); kenHold(null); }      // a game with friends is as it came: both have to have the same
  if (trailWork.own.tick(dt, bike.x, bike.z, Math.hypot(bike.vx, bike.vz) > 1.5 && !activities.standing())) sound.rustle?.();
  last = now;
  inTheSaddle = false;
  if (!bag?.isOpen() && second?.frame(dt)) { levers(inTheSaddle); dominoStreet?.away(); howto.frame(dt, false); return; }        // the story's own frame; in the parts where the game is yours it only watches
  if (moments?.frame(dt)) return levers(inTheSaddle);        // a scene you play has the whole frame
  if (now > toastUntil) toastEl.classList.remove('show');
  mounted.before();
  const pad = mounted.pad(readPad());                 // read every frame, so its buttons work in the menus too; what is up on a mount has some of them (mounted.js)
  levers(!photo.busy() && !activities.busy() && !workshop.isOpen() && !bigmap.isOpen() && !settings.isOpen());
  padSeen = !!pad; padNow = pad?.pad;
  stockUp(state);                                     // unlimited inventory: nothing carried runs out
  party.frame(dt, now);                               // friends riding with you: sent, drawn, even while paused
  if (settings.isOpen() || workshop.isOpen() || bigmap.isOpen() || dayPage.isOpen() || jobs.isOpen() || shopGuide?.isOpen() || treeView?.isOpen() || boardBench?.isOpen() || bag?.isOpen()) screenWas = true;
  if (settings.isOpen() || workshop.isOpen() || bigmap.isOpen() || dayPage.isOpen() || jobs.isOpen() || shopGuide?.isOpen() || treeView?.isOpen() || boardBench?.isOpen() || bag?.isOpen()) sound.quiet();   // a paused world makes no noise
  hearWorld(dt);                                      // but the woods, the water and the weather are heard whatever you are doing
  if (reading && !settings.isOpen() && !workshop.isOpen() && !jobs.isOpen() && !shopGuide?.isOpen() && !dayPage.isOpen() && !treeView?.isOpen() && !bigmap.isOpen()) { const page = reading; reading = ''; return settings.open('notes', page); }
  if (settings.isOpen()) return settings.frame(pad, dt);
  if (treeView?.isOpen()) return treeView.frame(pad?.tree ?? null, dt);
  if (boardBench?.isOpen()) return boardBench.frame(pad?.bench ?? null, dt);
  if (bag?.isOpen()) return bag.frame(pad?.bag ?? null, dt);
  if (trickBook?.isOpen()) return trickBook.frame(pad?.trickbook ?? null);
  if (jobs.isOpen()) return jobs.frame(pad?.book ?? null, dt);
  if (shopGuide?.isOpen()) return shopGuide.frame(pad?.book ?? null, dt);
  if (dayPage.isOpen()) return dayPage.frame(pad?.page ?? null);   // the world waits while you read
  if (workshop.isOpen()) { watchBench(state); skills.atStand(state); return workshop.frame(dt, pad); }   // the world waits while you build
  if (activities.busy() && screenWas && !bigmap.isOpen()) { screenWas = false; activities.hush(); }   // the button that closed a screen is not a press on foot
  if (!bigmap.isOpen()) mapCursor = null;
  else {                                              // ...and while you read the map
    if (pad) {                                        // on the controller a cursor stands in for the mouse
      mapCursor ??= { x: here().x, z: here().z };
      const k = world.HALF * 0.9 * dt;                // full stick crosses the map in a little over two seconds
      mapCursor.x = Math.max(-world.HALF, Math.min(world.HALF, mapCursor.x + pad.move[0] * k));
      mapCursor.z = Math.max(-world.HALF, Math.min(world.HALF, mapCursor.z + pad.move[1] * k));
      if (bigmap.wide()) {                             // the chart of every island: the cursor picks one, R2 is back to this one
        if (pad.nav.cross) bigmap.pick(mapCursor);
        if (pad.nav.r2 || pad.nav.l3) { if (pad.nav.l3) bigmap.chart(); else bigmap.zoom(1); mapCursor = { x: here().x, z: here().z }; }
        if (pad.nav.circle) bigmap.close();
        if (!bigmap.isOpen()) return;
        if (!bigmap.wide()) return bigmap.draw(here(), mapMarks(true), state.waypoint, '', mapCursor);
        mapCursor.label = bigmap.label(mapCursor) || (BARE ? '' : 'Pick an island');
        return bigmap.draw(here(), [], null, '', mapCursor);
      }
      if (pad.nav.l1 || pad.nav.r1) {                 // L1 and R1 jump between the places you can travel to
        const spots = travelSpots().map(s => s.mark ? { x: s.mark[0], z: s.mark[1] } : s);
        const now = spots.findIndex(s => Math.hypot(s.x - mapCursor.x, s.z - mapCursor.z) < 1);
        const to = spots[((now < 0 ? (pad.nav.r1 ? -1 : 0) : now) + (pad.nav.r1 ? 1 : -1) + spots.length) % spots.length];
        if (to) mapCursor = { x: to.x, z: to.z };
      }
      if (pad.nav.r2 || pad.nav.l2) bigmap.zoom(pad.nav.r2 ? 1 : -1, mapCursor);   // R2 closer, L2 farther, about the cursor
      if (pad.nav.l3 || (pad.nav.cross && bigmap.onSmall(mapCursor))) { bigmap.chart(); pad.nav.cross = false; }
      if (bigmap.wide()) mapCursor = bigmap.here(here());   // over the edge, onto the chart: the cursor starts from where you are
      // The right stick goes up and down the missions (held, it repeats); Square tracks the highlighted one, or with none
      // highlighted the next that has a place, and the cursor goes to it.
      const ry = pad.lookY || 0;
      if (Math.abs(ry) > 0.5) { if ((missionStick -= dt) <= 0) { bigmap.step(Math.sign(ry)); missionStick = missionStick < -1 ? 0.12 : 0.28; } }
      else missionStick = 0;
      if (pad.nav.square && !bigmap.choose()) {
        const list = missions().filter(m => m.at), i = list.findIndex(m => m.id === state.tracked), m = list[(i + 1) % list.length];
        if (m) { if (state.tracked !== m.id) pickMission(m); bigmap.show('missions'); }
      }
      if (!bigmap.isOpen()) return;                    // a shop looked into
      if (pad.nav.square && bigmap.side() === 'missions') { const m = missions().find(q => q.id === state.tracked); if (m?.at) mapCursor = { x: m.at.x, z: m.at.z }; }
      if (pad.nav.triangle) bigmap.show();            // Triangle swaps the side panel between the missions and the key
      if (pad.nav.cross) mapClick({ ...mapCursor });
      if (pad.nav.circle) bigmap.close();
      if (!bigmap.isOpen()) return;
      const t = mapTarget(mapCursor);
      mapCursor.label = bigmap.onSmall(mapCursor) ? BARE ? 'The islands' : 'Every island' : t.spot ? HURRY && t.spot.shop !== undefined ? `See what ${t.spot.name} has` : `Travel to ${t.spot.name}` : t.clear ? 'Clear the waypoint' : t.mission ? `Follow: ${t.mission.title}` : t.shut ? "Set a waypoint. Go there once and you can jump back" : 'Set a waypoint';
    }
    const done = Object.keys(state.best).length;
    return bigmap.draw(here(), mapMarks(true), state.waypoint, wayLong() + (BARE ? '★ where you’re headed · ◆ something else to do' : `Finds ${state.found.length}/${world.STASHES.length} · Summits ${state.summits.length}/${world.SUMMITS.length} · Plates ${state.plates.length}/${world.PLATES.length} · Sprints ${done}/${world.SEGMENTS.length} (${state.golds.length} gold) · Caps ${state.caps}`), pad && mapCursor, litWays(dt, here()));
  }
  if (photo.busy()) { sound.quiet(); tap.hop = tap.shift = tap.shiftFront = 0; return photo.frame(dt, pad?.raw ?? null, keys); }
  swimHoles.dress(look); swimHoles.frame(dt, camera.position, activities.rope());
  hikeMesh?.frame(dt, camera.position);
  activities.dressDiscs(nightNow, (x, z) => look.at(x, z), camera.position);
  if (shortCuts) { const p = here(); shortCuts.frame(dt, p.x, p.z); wayBoards.frame(camera.position); }
  if (railStation) { railStation.night(nightNow); coach?.userData.night?.(nightNow); railStation.snow(look.at(STATION.x, STATION.z).snow); }
  stationLife?.frame(dt, state.roam && !cutscene.on() && !moments?.on() && !fourTen?.on?.());      // the train on its new line, and who meets it (stationLife.js)
  hobbyTowns?.frame(dt, { night: nightNow, clock: state.clock, snowAt: (x, z) => look.at(x, z).snow, eye: camera.position });
  if (bountyTown) { const p = here(); bountyTown.frame(dt, p.x, p.z, !cutscene.on() && !moments?.on() && !crash, nightNow); }
  modern?.frame(dt, { night: nightNow, clock: state.clock, snowAt: (x, z) => look.at(x, z).snow, eye: camera.position });
  sculpture?.frame(dt, { eye: camera.position, wind: bike.wind ?? [0, 0], month: look.t, night: nightNow, clock: state.clock, day: state.year, free: !second?.holds, snowAt: (x, z) => look.at(x, z).snow, light: mirrorLight() });
  gapLine?.frame(dt, { night: nightNow, clock: state.clock, snowAt: (x, z) => look.at(x, z).snow, eye: camera.position, month: (state.year + 2) % 12 });
  leftThere?.frame({ eye: camera.position, month: (state.year + 2) % 12, day: week(state).n, night: nightNow, snowAt: (x, z) => look.at(x, z).snow });
  smallPlay?.frame(dt, { at: here(), eye: camera.position, dark: nightNow, flying: activities.playing() === 'kite' });
  smallLife(dt, now);
  { const at = activities.walker()?.position ?? bike; gapBridges.frame(now / 1000, at.x, at.z, Math.hypot(...(bike.wind ?? [0, 0]))); }   // a rope bridge stirs
  drawbridgeFrame(dt, now);
  bellFrame();
  if (dominoStreet) { const at = here(); dominoStreet.frame(dt, { x: at.x, z: at.z, riding: !activities.busy() }); }
  railbiking?.world(dt, daylight().day);
  { const w = activities.standing(), at = w && activities.walker(); motoring.world(dt, at ? { x: w.x, y: at.position.y, z: w.z } : { x: bike.x, y: bike.y, z: bike.z }, 1 - daylight().day, !!at && activities.onFoot(), q => world.iced(q.i)); }   // the boats with engines, their docks and who is aboard
  window.winterPlay.world(bike.x, bike.z);
  boating.world(dt, now);                             // the canoes on the banks and the sailboats going round
  flying.world(dt, now);
  skyplay.frame(dt); newfolk.frame(dt); if (!trickBook?.away()) hurry?.frame(dt);      // gone off to a trick: the story is where you left it
  cozy?.world(dt, now);
  gardens?.world(dt);
  if (HORSE_PLACES.length) horseback.world(dt, now, here());
  activities.paraTick(dt);
  repairMesh.frame(now / 1000, 1 - daylight().day, activities.walker(), camera.position);
  if (farCups) {
    farCups.frame(now / 1000, camera.position);
    const w = activities.para() && activities.walker()?.position, c = reachCup(state, w || { ...here(), y: 0 }, w ? 'wing' : boating.on() ? 'boat' : '');
    if (c) { sound.caps(); speak('', c.head, `${c.text} +${c.pay} caps`, 8); save(); }
  }
  if (!wrenSeat && repairs.on(state) && wrenHere(state)) wrenSeat = activities.seat({ x: YOURS.x, z: YOURS.z, y: world.height(YOURS.x, YOURS.z) + SEAT - 0.1, a: YOURS.yaw, n: 'the chair by Wren' });   // (wren.js)
  atWork(activities.game() === 'work');
  trainDue(dt); caseDue(dt); longRoad?.frame(dt, sceneFree() && !sceneHolds() && !speaking && !speech && !lines.length, crewsHere()); songNow(dt); caseLies();
  cutscene.tick(dt, sceneFree());
  moments?.tick(dt, sceneFree() && !cutscene.on() && !cutscene.due());
  if (cutscene.on()) return sceneFrame(dt, now);
  subtitleFrame(performance.now());
  if (nightNow > DARK) { if (lampOn(state)) looked('lamp'); else if (lampTime() && lampInBag(state)) save(); }      // the first dark: there is one in your bag
  { const free = !second?.teaching && (!second || !second.holds && !(+second.S?.el?.say?.style.opacity) && !(+second.S?.el?.hint?.style.opacity) && !document.getElementById('tonight')) && !covered() && !speech && !crash && !sprint && !alleycat,
      clear = free && (!second || BARE) && !foundEl.classList.contains('show') && !toastEl.classList.contains('show');
    if (trickBook?.on()) { Object.assign(tryBike, { v: Math.hypot(bike.vx, bike.vz), cruise: !!pad?.cruise, landed: tryLanded }); trickBook.tick(dt, tryBike, !!crash || bike.looped); tryLanded.clear(); }
    howto.frame(dt, clear && (!activities.busy() || (BARE || nightNow > DARK) && activities.onFoot() && !activities.playing()), coachNow(dt, pad, clear, free)); }
  { const b = backHeld(); if (b && !backWas) saveMe(); backWas = b; }      // on the press, not as it is let go like the rest of what △ does
  if (crash) return crashFrame(dt, pad);
  if (skiing.on() || skating.on()) bikeMesh.visible = false;          // whatever a menu or a changed build has done
  stomp.tick(dt, goDown()); catchNow(dt); gripNow(dt, pad); lineNow(dt);
  const offBike = activities.busy();                  // off the bike the riding keys and numbers are not wanted
  if (offBike) { boating.hide(); flying.hide(); watch.drop(); }   // off the bike a run timed as you ride is over
  document.body.classList.toggle('can-aim', touch.active && !!mountNow() && mountNow().kind !== 'bike');
  touch.layout(mounted.up() ? 'aim' : offBike ? activities.game() : trains.on() || metro.on() || cozy?.on() ? 'rail' : horseback.on() ? 'horse' : motoring.on() ? 'motor' : skiing.on() && !liftRide.on() ? 'ski' : skating.on() ? 'skate' : flying.gliding() ? 'glide' : flying.heli() ? 'heli' : planes.on() ? 'plane' : null);   // the on-screen grid becomes that game's own buttons
  document.body.classList.toggle('hanging-out', activities.hanging());   // by a fire with people the objective can wait
  document.body.classList.toggle('talk-card', offBike && activities.talkingTo());   // what they say goes beside the card
  document.body.classList.toggle('on-foot', offBike && activities.onFoot());
  document.body.classList.toggle('off-bike', !!offBike);
  document.body.classList.toggle('in-game', offBike && !activities.onFoot());   // touch.js: on a phone a game's own lines want the objective line's room
  hud.style.visibility = legsEl.style.visibility = powerEl.style.visibility = shiftEl.style.visibility = offBike ? 'hidden' : '';
  if (offBike) {                                      // off the bike: the bike waits, and the keys aim
    sound.quiet();
    bike.smoke = null;
    bike.bagCan = null;                               // a drink open on foot is in the hand, not the stem bag
    if (activities.onFoot()) learnEv.off = 1;
    const aim = pad?.aim || { x: 0, y: 0, held: 0 };
    if (mounted.up()) Object.assign(aim, { rx: 0, ry: 0, r2: false, l2: false, r3: false, act: false, b: false });   // under the paraglider with something to shoot up
    const nearYou = activities.campFire() || activities.game() === 'shoot' || activities.game() === 'club' || activities.game() === 'menu' || activities.game() === 'break' || activities.game() === 'kendama' || activities.filming();
    if (activities.onFoot()) footWorld(dt, now);   // walking about, the world goes on round you
    else { animals.ride(); if (activities.game() === 'kendama') { const w = activities.standing() ?? bike; hubFrame(dt, now); buildNear(w.x, w.z); } if (nearYou) stepRiders(dt); }   // the riders round you go on: a can match, a friend at your fire; and whoever comes over to play kendama
    if (activities.onFoot() || nearYou) { campVisit(dt); picnicking(dt); }
    school?.frame(dt);
    const num = c => activities.hotUp() ? 0 : held(c);   // 1, 2 and 3 answer cards and games, but walking about they pick from the hotbar (3 opened the bag)
    activities.frame(dt, { x: (held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft')) || aim.x, y: (held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown')) || aim.y, held: held('Space') || aim.held,
      jump: held('Space') || !!aim.jump, act: held('Enter', 'NumpadEnter', 'KeyE') || !!aim.act, use: held('KeyF'),
      a: held('Space', 'Enter', 'NumpadEnter') || num('Digit1') || !!aim.a, bag: held('Tab', 'KeyI'), run: held('ShiftLeft', 'ShiftRight'), b: held('KeyF') || num('Digit2') || !!aim.b, tilt: (held('KeyQ') - held('KeyE')) || aim.tilt || 0, style: held('KeyR') || num('Digit3') || !!aim.style, rx: aim.rx || 0, ry: aim.ry || 0, r2: !!aim.r2, dpx: aim.dpx || 0, side: aim.dpx || held('KeyX') - held('KeyZ'), dpy: aim.dpy || 0, sy: aim.sy || 0, r3: held('KeyC') || !!aim.r3, leaf: (held('KeyC') - held('KeyZ')) || (aim.r2 ? 1 : 0) - (aim.l2 ? 1 : 0), sipBeer: held('KeyV'), sipSmoke: held('KeyN'), eat: held('KeyY'), sipCoffee: held('KeyT'), l3: !!aim.l3, l2: !!aim.l2, bike: held('KeyB'), o: !!aim.o, r1: !!aim.r1, inward: held('KeyQ', 'ShiftLeft', 'ShiftRight') || !!aim.l1, keys: [held('KeyJ'), held('KeyK'), held('KeyL')], tricks: [held('KeyZ'), held('KeyC')], stall: held('KeyE') || !!aim.r1, put: held('KeyX'), press: held('KeyI') || !!aim.o,
      cam: [held('KeyL') - held('KeyJ'), held('KeyI') - held('KeyK'), held('KeyO') - held('KeyU')], pad: !!pad });
    tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
    promptEl.classList.remove('show');
    footCamera = activities.onFoot() ? { yaw: activities.camYaw() } : null;
    if (activities.onFoot()) footHud(dt, now);
    minimap.draw(here(), mapMarks(false), litWays(dt, here()));
    weatherNow(dt);
    fallNow(dt);
    trailFx.frame(dt, camera.position);                // leaves go on falling round you in every game off the bike
    skyNow(dt, 0);
    seasonNow(dt);
    moveChairs(now);                                  // lifts, trains and ferries go on too (they stood still until 2026-12-24)
    if (activities.game() === 'menu') benchPictures();
    mounted.after(dt, { pad: padNow }); mountGames?.frame(dt);
    photo.stand(dt, activities.walker()?.position ?? null);
    if (!activities.film.render()) { renderer.render(scene, hurry?.eye(camera) ?? school?.eye(camera) ?? camera); hurry?.over(renderer, dt); }
    activities.cell.draw();
    return;
  }
  if (cozy?.on()) return cozyFrame(dt, pad, now);
  if (activities.trickKey(held('KeyR') || !!pad?.squareHeld) && pad) pad.stand = 0;   // pressed during a drag, □ picks a smoke trick (smoketricks.js) and does nothing else
  if (liftRide.on()) return liftFrame(dt, pad, now);
  if (trains.on()) return railFrame(dt, pad, now);
  if (metro.on()) return metroFrame(dt, pad, now);
  if (flying.on()) return flyFrame(dt, pad, now);
  if (homeDays?.on()) return homeFrame(dt, pad, now);
  if (motoring.on()) return motorFrame(dt, pad, now);
  if (boating.on()) return boatFrame(dt, pad, now);
  if (skiing.on()) return skiFrame(dt, pad, now);
  if (skating.on()) return skateFrame(dt, pad, now);
  if (horseback.on()) return horseFrame(dt, pad, now);
  const fixingNow = now < fixingUntil;                // hands busy by the trail: the bike waits
  const input = hands.ride(bike, dt, { held, tap, touch, pad: fixingNow ? null : pad });
  tap.hop = tap.shift = tap.shiftFront = tap.drag = 0;
  // Weather (weather.js): passing showers, showers and steady rain, with dry spells of 4 to 22 minutes between,
  // planned a few spells ahead so the workshops can forecast it. Rain soaks the trails in a minute and a half;
  // they take five minutes to dry. ?rain starts a spell at once (for testing).
  // The time of year changes it (seasons.js): dry spells run out faster in spring and slower in summer; once snow
  // lies it falls as snow, which leaves fresh powder (deeper, slower going) that packs down over ten minutes
  // instead of wetting the trails; and in mud season the trails are never dry.
  weatherNow(dt);
  bike.lungs = 1 - (state.lungs || 0);                // cigarettes take some of the sprint reserve
  feelCard.riding();
  if (fixingNow) for (const k in input) input[k] = 0;
  const stood = !!hurry?.holding(input.pedal > 0);    // a morning on a hilltop, before the first pedal
  if (stood || (school?.holding() && !(input.pedal > 0))) input.front = input.rear = Math.max(input.front || 0, input.rear || 0, 0.7);   // stood listening, a hand on each lever: the hill doesn't take you off
  const [fromX, fromZ] = [bike.x, bike.z];
  const railed = !!railbiking?.on();
  const { grounded: wasGrounded, speed: speedBefore, v: v0, looped: loopedBefore } = yourRide(input, dt, pad?.pad, railed ? () => railbiking.ride(input, dt) : null);
  if (stood) Object.assign(bike, { x: fromX, z: fromZ, vx: 0, vz: 0 });   // on steep wet grass locked wheels still slide: a foot down holds it
  // A covered bridge the story has not made its peace with hands you back out of the end you came in at (repairs.js sentBack).
  const handed = sprint || alleycat || activities.racing() || meetups.racing() ? null : repairs.sentBack(state, fromX, fromZ, bike);
  if (handed) {
    Object.assign(bike, { x: fromX, z: fromZ, vx: -bike.vx, vz: -bike.vz, heading: bike.heading + Math.PI });
    riding.yaw += Math.PI;
    toast(handed, 6);
  }
  // A skinny ridden from one end to the other without coming off is a trick.
  {
    const on = bike.grounded && world.SKINNIES.length ? world.onSkinny(bike.x, bike.z) : null;
    if (on && on.u > on.skinny.ramp + 0.3 && on.u < on.skinny.len - on.skinny.ramp - 0.3) {
      if (!skinnyRun || skinnyRun.s !== on.skinny) skinnyRun = { s: on.skinny, from: on.u, to: on.u };
      if (!SECOND && !state.knows?.log) { (state.knows ??= {}).log = 1; toast(logHint(padSeen, touch.active), 5); }   // once: steer to its side to grind it
      skinnyRun.from = Math.min(skinnyRun.from, on.u); skinnyRun.to = Math.max(skinnyRun.to, on.u);
    } else if (!on && skinnyRun && bike.grounded) {
      const { s, from, to } = skinnyRun, deck = s.len - 2 * s.ramp;
      if (from < s.ramp + 1 && to > s.len - s.ramp - 1 && deck > 4 && !bike.trick) bike.trick = s.kind === 'log' ? 'Log ride!' : 'Skinny!';
      skinnyRun = null;
    }
  }
  const done = [];
  if (bike.trick) {                                   // a trick landed
    const name = t => t === 'tabletop' ? 'Tabletop!' : t === 'nose-pivot' ? 'Nose-pivot!' : t === 'whip' ? 'Whip!' : t;
    done.push(...[...(bike.combo ?? []), bike.trick].map(t => [1, name(t)]));
    bike.trick = ''; bike.combo = [];
  }
  if (bike.grounded && !wasGrounded && riding.air >= 0.9) done.push([1, `Big air, ${riding.air.toFixed(1)} s!`]);
  // Ragdoll crashes (a setting, on unless turned off): a tree, rock or wall hit hard and square on,
  // or any crash the physics names, and the rider is thrown off. Off, the ride goes on as it always has.
  if (state.settings.ragdoll) {
    const kind = shoved && speedBefore > 1 ? shoved : thrown(bike) ? 'hit' : bike.looped > 0 && !loopedBefore && speedBefore > CRASH.named ? bike.crash : null; shoved = null;
    if (kind) {
      crash = Object.assign(startCrash(bike, v0, bikeMesh.userData.L, kind, { n: bike.hitN, world }), { v: speedBefore, way: Math.atan2(v0[0], v0[2]), pushed: true }); if (kind === 'hit') took('falls');
      crashThud = 0;
      sound.bonk(); rumble(pad?.pad, 1, 0.8, 300); music.cue('fell'); squash(state);
      tap.hop = 0;
      if (kind === 'hit') toast(`Crashed at ${US.mph(speedBefore)} mph!`, 3);
    }
  }
  const turning = riding.turning(input);
  // Smoking while riding (Finn, 2026-12-19): N or L3 lights one and takes a drag; it rides in the left hand on the
  // bar and burns down. activities.js keeps the count, the meter and the smoke; bikeMesh brings the hand up.
  // Held (N V Y T, or L3), the sip or drag goes on until let go.
  bike.smoke = activities.rideSmoke(dt, !fixingNow && input.drag || null, bikeMesh.userData.smokeAt && { ...bikeMesh.userData.smokeAt, vel: [bike.vx, bike.vy, bike.vz] }, held('KeyN', 'KeyV', 'KeyY', 'KeyT') || !!pad?.l3Held);
  bike.bagCan = activities.openDrink();                 // a beer or coffee open rides in a stem bag between sips (bikeMesh.js)
  poseBike(bikeMesh, bike, turning, dt);
  if (railed) railbiking.posed();
  photo.record(now / 1000, bike, turning);              // the last half minute, for the replay
  bike.bob = bike.nod = 0;                              // drawn: anything else that draws the bike (parked, on a lift, in a boat) has it standing still
  updateTiles(bike.x, bike.z);

  // The oil on the chain and the coffee run down; the bike's numbers are refreshed every few seconds to match.
  if (!railed) soil(state, Math.hypot(bike.vx, bike.vz) * dt, bike.surface, state.weather.wet, state.weather.raining, bike.tune?.keeps);
  const metres = Math.hypot(bike.vx, bike.vz) * dt;
  if (state.trouble && !breakdownsOn(state)) { state.trouble = null; bike.tune = tuneNow(); }   // turned off in settings, or free build: it's fixed
  rolled(state, metres);
  // Now and then, something goes (breakdowns.js): rare.
  const got = bike.grounded && !railed && rideOn(state, metres, { surface: bike.surface, pedal: input.pedal, stand: bike.stand, chatter: bike.chatter });
  if (got?.sealed) toast(`Hiss... a thorn in the ${got.sealed} tire. The sealant sprays and seals it: ride on.`, 5);
  else if (got) broke();
  const hadBoost = state.boost > 0, wasRested = state.rested > 0, wasFed = state.fed > 0;
  state.boost = Math.max(0, state.boost - dt);
  state.rested = Math.max(0, (state.rested || 0) - dt);
  wearOff(state, dt);                                 // the beer's buzz and the cigarette's calm wear off; the lungs come back
  if ((sinceTune += dt) > 3 || hadBoost !== state.boost > 0 || wasRested !== state.rested > 0 || wasFed !== state.fed > 0) { sinceTune = 0; bike.tune = tuneNow(); }
  if ((sinceSave += dt) > 10) { sinceSave = 0; save(); }

  // Sound: the beds follow the bike; shifts and landings are one-off noises.
  const down = riding.heard(input, dt, { pad: pad?.pad, rails: railed });
  if (down) {
    if (bike.rimStrike) toast('Rim strike! Too soft for that landing.');
    bountyTown?.thump(bike.impact);
    const before = state.true ?? 1;              // a hard landing (or a rim strike) can knock the wheels out of true
    if (knock(state, bike.impact + (bike.rimStrike ? 2 : 0), bike.tune.wheel) && before >= 0.85 && state.true < 0.85) {
      toast('That landing bent a wheel: it rubs the brakes now. Any workshop can true it.');
      bike.tune = tuneNow();
    }
    if (landed(state, { impact: bike.impact, rimStrike: bike.rimStrike, rimHit: bike.tune.rimHit, strength: bike.tune.wheel })) broke();
    dares.jump(...takeoff, bike.x, bike.z);
    if (!magic.used) record(state, 'air', down.air);      // not with a second hop in it
  }
  if (trickBook?.on()) for (const [, why] of done) { const t = trickOf(why); if (t) tryLanded.add(t[0]); }
  if (done.length) tricks(done);                      // all that was done in one jump, together
  if (bike.grounded || bike.grind) { takeoff[0] = bike.x; takeoff[1] = bike.z; }   // sliding along a rail is not air

  critters.frame(dt, now);
  chickens.frame(dt, now); livestock.frame(dt, now); legends.frame(dt, now);
  birdFrame(dt, activities.walker());
  animals.frame(dt, now); catRounds?.frame(dt);
  const hole = activities.hole();                       // a rider playing along walks to the hole you're on
  for (const r of riders.riders) if (r.at?.joined) {
    if (!activities.rival()) riders.join(r, false);    // the game ended some other way: they head off
    else if (hole >= 0) riders.join(r, true, hole);
  }
  groupFrame(dt);
  meetups.frame(dt, now);
  hubFrame(dt, now);
  questFrame(dt);
  riderEvents(riders.step(dt, { x: bike.x, z: bike.z, v: Math.hypot(bike.vx, bike.vz), heading: bike.heading }));
  drawRiders(dt);
  picnicking(dt);
  if (visit) campVisit(dt);                            // camp packed up: a friend at the fire heads off
  postFrame(dt);
  crewFrame(dt, now);
  trailFx.frame(dt);
  // The journal: distance, climbing, top speed, time and trails of this ride.
  {
    const v = Math.hypot(bike.vx, bike.vz);
    const climbed = ride.climb;
    ride.km += v * dt / 1000;
    if (bike.grounded) ride.climb += Math.max(0, Math.min(0.5, bike.y - (ride.y ?? bike.y)));
    ride.y = bike.y;
    if (bike.grounded) ride.top = Math.max(ride.top, v * 3.6);
    if (v > 0.5) ride.mins += dt / 60;
    if (ride.climb > climbed) (state.things ??= { said: [] }).up = (state.things.up ?? 0) + ride.climb - climbed;      // the legs' branch of the bike's tree
    bigSky.earn(state, dt, ride.climb - climbed);       // the big nights are earned (bigsky.js)
    rode(state, { m: v * dt, climb: ride.climb - climbed, kmh: bike.grounded ? v * 3.6 : 0, trail, rain: state.weather.raining });   // today's page
    if (trail && !ride.trails.includes(trail) && ride.trails.length < 30) ride.trails.push(trail);
  }
  boxMesh.frame(dt, now, camera.position.x, camera.position.z);
  // The boxes and parcels near by go on the minimap; what lies about is picked up.
  const marks = mapMarks(false);
  collect(bike.x, bike.z, Math.hypot(bike.vx, bike.vz), marks);
  const at = nearWorkshop();
  // Fresh drops: the same, but they move on as you ride (drops.js), and come back with something else somewhere else.

  updateShed();
  if (!spareMesh && Math.hypot(bike.vx, bike.vz) < 4 && now - last < 40) makeSpare();   // ready for getting off
  // What is carried: drawn and weighed again when it changes; found parts are left at a workshop or home when you stop there.
  leaveLoad(dt, bike.x, bike.z, Math.hypot(bike.vx, bike.vz));
  buildNear(bike.x, bike.z);
  school?.frame(dt);
  // What the first ride's lessons watch for (story.js LESSONS): seconds stood up, pumps, hops, stops from speed, off and on.
  {
    const v = Math.hypot(bike.vx, bike.vz);
    if (bike.stand && !bike.walking && v > 2) learnEv.stood += dt;
    if (pad?.cruise && v > 2) { learnEv.kept += dt; learnWas.kept = (learnWas.kept || 0) + dt; } else learnWas.kept = 0;
    if (learnWas.kept > 3) (state.knows ??= {}).keep = 1;      // easy pedalling, known (moves.js)
    if (input.stand && !learnWas.stand && !bike.walking && v > 2) learnEv.pumps++;
    if (bike.hopped && !learnWas.hop) learnEv.hops++;
    if (v > 4.4) learnWas.fast = true; else if (v < 0.3 && learnWas.fast) { learnWas.fast = false; learnEv.stops++; }
    if (learnEv.off) learnEv.on = 1;
    learnWas.stand = input.stand; learnWas.hop = bike.hopped;
    rideSkills(dt, v);
  }
  // The story and the challenges (story.js), a few times a second; the alleycat every frame.
  storyFrame(dt, bike);
  ridesFrame(dt, bike, true);
  if (alleycat) {
    const was = alleycat, end = alleycatFrame(state, alleycat, bike, dt), left = was.stops.length - was.got.length;
    if (end === 'stop') { toast(`Checkpoint: ${world.WORKSHOPS[was.got.at(-1)].name}. ${left ? `${left} to go` : `Now back to ${world.WORKSHOPS[0].name}!`}`); sound.pickup(); }
    if (end === 'won') { alleycat = null; earn(ALLEYCAT_PAY(state, state.alleycat.won === 1), `Alleycat won: ${clock(was.t).slice(0, -2)}, inside ${clock(was.par).slice(0, -2)}!`); }
    if (end === 'late') { alleycat = null; toast(`Alleycat done in ${clock(was.t).slice(0, -2)}, but over the ${clock(was.par).slice(0, -2)} allowed.`, 6); save(); }
  }
  if (!crash && motoring.dunk() && sprint) endRace();      // off a dock, bike and all
  // Stuck: in the water, or trying to go and going nowhere, for a few seconds. Say how to get out.
  const trying = input.pedal > 0.3 || input.walk || input.back > 0.3;
  stuckFor = bike.surface === 'water' && !magic.skimming || (trying && !railed && Math.hypot(bike.vx, bike.vz) < 0.4) ? stuckFor + dt : 0;
  const stuck = stuckFor > 3, wing = wingWords(), offer = wing ? '' : offerWords();
  promptSays(wing ? wing : offer ? `${pad ? ((sprint && !overSprint()) || alleycat || meetups.racing() || dares.run() || activities.racing() ? 'D-pad ◀ ▶' : 'Triangle') : touch.active ? 'Act' : 'Enter'}: ${offer}`
    : stuck ? `Stuck? ${pad ? 'Options, then “Back to a path”' : touch.active ? 'Unstick, along the top, goes back to the nearest path' : 'Press R to go back to the nearest path'}` : '', !!offer && atCounter() && (dealAt() ?? true));
  promptEl.classList.toggle('show', (!!offer && (!((speech || second?.S.saying) && sayOn(offersHere().list)) || atCounter())) || stuck || !!wing);   // the button goes on with what is being said: its name is there
  moveChairs(now);



  // Sprints: a race once asked for (meantTo), from its start to its end. Everything else is timed as you ride (runs.js).
  if (lined && Math.hypot(bike.x - lined.pts[0], bike.z - lined.pts[1]) > 30) lined = null;   // gone off somewhere else
  if (!sprint) {
    // Over its start line, on the trail and going the sprint's way: riding about near one, or back out through it, starts
    // nothing (Finn, 2026-12-22: "keep getting Alm Road Sprint when I'm near the gondola"). A jump of over 3 m is no ride.
    const s = !dares.run() && !alleycat && !meetups.racing() && Math.hypot(bike.vx, bike.vz) > 1 && Math.hypot(bike.x - gateWas.x, bike.z - gateWas.z) < 3 && world.SEGMENTS.find(s => world.crossesStart(s, gateWas, bike) && meantTo(s));
    if (s) startRace(s);
  } else {
    const run = sprint;
    recordRun(run, bike, dt, world);
    const end = stepSprint(run, bike, input, dt);
    ghost.frame(run.t, dt);
    if (end) endRace();
    if (end === 'gone') toast(`${run.s.name}: another time.`);
    if (end === 'left') toast(`${run.s.name}: left the course.`);
    if (end === 'done') sprintDone(run, true);
  }
  if (railed || magic.used || magic.wet || magic.sprint) watch.drop();      // a run with magic in it isn't timed
  else {
    const done = watch.frame(bike, input, dt, sprint?.s), hush = !!(second || sprint || alleycat || meetups.racing() || dares.run());   // something else has the screen: remembered, not said
    for (const r of done) r.kind === 'sprint' ? sprintDone(r.run, false, hush) : trailDone(r, hush);
  }

  gateWas.x = bike.x; gateWas.z = bike.z;

  rideView(dt, pad, bikeMesh, firstFrame, footCamera?.yaw); footCamera = null;
  const going = Math.hypot(bike.vx, bike.vz);
  firstFrame = false;

  fallNow(dt);
  skyNow(dt, going);
  seasonNow(dt);

  const speed = Math.hypot(bike.vx, bike.vz), T = bike.tune;
  if (bike.wheelie > 0.15 && !bike.around && !bike.rev) { wheelieRun += speed * dt; if (!bike.manual) pedalledUp = true; }
  else {
    // A manual (front up with no pedalling the whole way) pays every 50 ft; a wheelie every 80.
    const each = (pedalledUp ? 80 : 50) / US.FT, kind = pedalledUp ? 'Wheelie' : 'Manual';
    if (wheelieRun && !bike.looped) record(state, pedalledUp ? 'wheelie' : 'manual', wheelieRun);
    if (wheelieRun >= each && !bike.looped) trick(Math.min(3, Math.floor(wheelieRun / each)), `${kind}, ${US.feet(wheelieRun)}!`);
    wheelieRun = 0; pedalledUp = false;
  }
  // A line of tricks ends with a foot down, a walk, a crash, or three seconds of plain riding.
  {
    const done = lineTick(dt, !bike.grounded || bike.wheelie > 0.15 || bike.nose > 0.1 || !!bike.stall || !!bike.grind || bike.fakie || bike.skid,
      !!(bike.dab || bike.foot || bike.walking || bike.looped || bike.crashed));
    if (done >= 3) toast(`Line of ${done} tricks.`);
    if (done >= 5) skills.hit('line5');
  }
  // A skid (straight, or thrown out sideways) is a trick from 10 m.
  if (bike.skid && bike.grounded && speed > 1) skidRun += speed * dt;
  else if (!bike.skid) {
    if (skidRun && !bike.looped) record(state, 'skid', skidRun);
    if (skidRun >= PAID_ROLL && !bike.looped) trick(Math.min(3, Math.floor(skidRun / PAID_ROLL)), `Skid, ${US.feet(skidRun)}!`);
    skidRun = 0;
  }
  // Pedalling a fixed gear backwards (the stick pulled back while stopped) is a trick from 10 m.
  const backwards = T.fixed && bike.grounded && bike.vx * Math.sin(bike.heading) + bike.vz * Math.cos(bike.heading) < -0.5 && !bike.backing;
  if (backwards) backRun += speed * dt;
  else {
    if (backRun >= PAID_ROLL) trick(Math.min(3, Math.floor(backRun / PAID_ROLL)), `Backwards, ${US.feet(backRun)}!`);
    backRun = 0;
  }
  const doing = bike.looped ? bike.crash : bike.grind ? `${bike.grind.back || bike.fakie ? 'fakie grind' : bike.grind.kind.toLowerCase()} ${US.feet(bike.grind.run)}` : riding.air > 0.15 ? (bike.twirl ? bike.twirl === 'bar' ? 'barspin!' : 'tailwhip!' : bike.pose ? bike.pose.toLowerCase() : bike.flipDir ? bike.flipDir > 0 ? 'backflip!' : 'front flip!' : Math.abs(bike.table) > 0.5 ? 'tabletop!' : Math.abs(bike.drift) > 0.4 ? 'whip!' : 'air!') : wheelieRun ? bike.twirl ? 'barspin!' : `${pedalledUp ? 'wheelie' : 'manual'} ${US.feet(wheelieRun)}`
    : bike.dropped ? 'dropped the chain!' : bike.skidWait ? 'pedals coming level…' : bike.nose > 0.1 ? (bike.pivoted > 0.3 ? bike.noseHops ? 'pivot hop' : 'nose-pivot' : bike.noseTurned > 0.5 ? 'stoppie turn' : 'stoppie') : bike.stall ? bike.stall.replace('!', '').toLowerCase() : bike.fakie ? bike.around ? bike.around === 'front' ? 'J-turn' : bike.around === 'pop' ? 'pop around' : 'half cab' : bike.rev ? 'reverse manual' : 'fakie' : bike.dab ? 'foot down!' : bike.spunOut ? 'spun out!' : bike.pedalStrike > 0.2 ? 'pedal strike!' : bike.pedalling && bike.reserve < 25 ? 'legs burning'
    : bike.walking ? (bike.carry ? 'bike on the shoulder' : `walking (${pad ? '□' : 'Shift'}: shoulder the bike)`) : bike.backing ? 'backing up' : backRun > 0.5 ? `backwards ${US.feet(backRun)}` : bike.round ? 'skid 180' : bike.plough ? 'front skid' : bike.skid ? (skidRun >= 3 ? `skid ${US.feet(skidRun)}` : 'skid') : bike.stand ? 'standing' : '';
  // The legs: the sprint reserve as a bar over the speed. It empties standing up and sprinting, and fills riding easy;
  // the dark end is what the cigarettes have taken.
  const legs = bike.reserve / RESERVE, gone = Math.min(1, state.lungs || 0);
  legsFill.style.width = `${(legs * 100).toFixed(1)}%`;
  legsFill.style.background = magic.sprint && magic.fire ? '#c084fc' : legs < 0.25 ? '#ef4444' : legs < 0.5 ? '#f59e0b' : '#4ade80';
  legsGone.style.width = `${(gone * 100).toFixed(1)}%`;
  legsEl.classList.toggle('low', bike.pedalling && bike.reserve < 25);
  legsEl.classList.toggle('full', legs > 0.995 - gone && !bike.stand);
  // Power: how much of the legs' power this gear lets them put down at this speed, against the best gear on the bike.
  // Green is a good gear. Amber is too hard a gear (the push is capped): shift down. Blue is spinning past 110 rpm, where the legs start to
  // lose power (spun in physics.js; none left by 141): shift up. The gears over it have an arrow the same color (geardial.js). Dim while coasting, out when walking.
  const gp = bike.walking ? 0 : bike.gearPower ?? 0, way = hint(bike);
  powerFill.style.width = `${(gp * 100).toFixed(1)}%`;
  powerFill.style.background = way > 0 ? HARDER : way ? EASIER : '#4ade80';
  powerEl.classList.toggle('coast', !bike.pedalling);
  hud.textContent = `${US.mph(speed)} mph · ${railed ? 'rails' : bike.surface}${year.snow > 0.3 && bike.kept ? `, ${CARE[bike.kept]}${bike.snow > 0.3 ? ', fresh snow' : ''}` : bike.snow > 0.3 && bike.surface !== 'ice' ? ', snow' : bike.wet > 0.5 ? ', wet' : bike.wet > 0.15 ? ', damp' : ''}${doing && ' · ' + doing}`;
  if ((slow += dt) > 0.5) { slow = 0; trail = world.trailAt(bike.x, bike.z); }      // looking up the trail name is slow, so not every frame
  trailSign(trail, dt, speed, !!sprint); if (HURRY) shopSign(speed);
  goalFrame(now);
  // Rolling, only what is going on; where you are, the date, your caps and what is in your blood are for when you stop, as the minimap's far marks are (quiet.js).
  const idle = quiet.k < 0.5, rest = words => idle ? words : null;
  info.textContent = [sprint && `${sprint.s.name} ${clock(sprint.t)} (par ${clock(sprint.s.par)})`,
    alleycat && `Alleycat ${clock(alleycat.t).slice(0, -2)} / ${clock(alleycat.par).slice(0, -2)} · ${alleycat.got.length}/${alleycat.stops.length} checkpoints`, meetups.line(), activities.ride(dt), party.line(), rest(trail), rest(!BARE && dateName(state.year) + (state.settings.daynight ? ` ${timeOfDay()}` : '')),
    state.waypoint && `waypoint ${US.far(Math.hypot(state.waypoint.x - bike.x, state.waypoint.z - bike.z))}`,
    ...(idle ? [state.boost > 0 && `coffee ${clock(state.boost).slice(0, -2)}`, state.rested > 0 && `rested ${clock(state.rested).slice(0, -2)}`, state.buzz > 0 && `buzzed ${clock(state.buzz).slice(0, -2)}`, state.steady > 0 && `steady ${clock(state.steady).slice(0, -2)}`, state.high > 0 && `high ${clock(state.high).slice(0, -2)}`, state.fed > 0 && `fed ${clock(state.fed).slice(0, -2)}`] : []), state.parcels.length && `${state.parcels.length} parcel${state.parcels.length > 1 ? 's' : ''}`,
    state.trouble && `⚠ ${troubleName(state.trouble)}`, rest(`${state.caps} caps`), at >= 0 && rest(world.WORKSHOPS[at].name)].filter(Boolean).join(' · ');
  minimap.draw(bike, marks, litWays(dt, bike), bike.wind, stepQuiet(quiet, speed, bike.walking, dt));
  mounted.after(dt, { pad: padNow }); mountGames?.frame(dt);
  photo.stand(dt);
  renderer.render(scene, hurry?.eye(camera) ?? school?.eye(camera) ?? camera);
  hurry?.over(renderer, dt);
});

// ?steed: straight onto the flaming steed (horsetree.js), on a save of its own, to look at and ride. &map= picks the island, &night the dark.
if (/[?&]steed\b/.test(location.search) && !SECOND) {
  skipLessons(state); state.horse ??= { rides: 1, far: 0, flips: 0, wall: 0, shoes: {}, hoists: {} }; state.horse.steed = 1;
  const o = livestock.herds.find(h => h.kind === 'horse'); if (o) putBike(o.x + 6, o.z, 0);
  const c = livestock.whistle({ x: bike.x, z: bike.z, heading: bike.heading }); Object.assign(c, { x: bike.x + 2, z: bike.z, y: world.height(bike.x + 2, bike.z), yaw: bike.heading }); rideHorse(c);
}
// ?ski (the start menu's "Ski Four Winds", menu.js): winter, on skis, at the top of the longest blue run, clear of the lift's own station.
if (/[?&]ski\b/.test(location.search)) {
  const runs = skiing.runs(), r = [...runs].sort((a, b) => (b.mark === 'blue') - (a.mark === 'blue') || b.len - a.len)[0];
  if (r) { const i = r.s.findIndex(s => s > 26), [x, z] = r.pts[i], [tx, tz] = r.pts[i + 4]; putBike(x, z, Math.atan2(tx - x, tz - z)); skisOn(); }
}
// ?kendama (the start menu's "Kendama", menu.js): a morning in Big Cup, the kendama town, the ken in your hand. You stand at the edge of its square with
// the statue and Wim's chair before you (he holds up a card for your lines), the bike left behind you.
if (HURRY) {
  skipLessons(state);
  hurry = window.hurry = (await import('./hurry/play.js')).createHurry({ state, scene, bike, sound, map: MAP_ID, you: () => here(), menu: (...a) => activities.menu(...a), menuUp: () => activities.game() === 'menu', game: () => activities.game(), say: (who, words, s) => answer(who, who, `“${words}”`, s, null, false, { spoken: true }),
    talk: words => say(lineOf('Hank', 'Hank', words, 9, { spoken: true })), card: (head, text) => speak('No Hurry', head, text, 14), toast: (...a) => toast(...a), earn: (...a) => earn(...a), take: (...a) => take(...a), changed: () => { missionsAt = -1; }, refit, save, putBike,
    planes, mount: () => activities.bring(), wing: (to, high) => activities.wingUp(to, null, high, true), gliding: () => activities.para(), filming: () => cutscene.on(), checkOut: (...a) => checkOut(...a), crash: () => !!crash, dark: () => nightNow, chooseMap, who, keeper: (name, out) => { for (const q of trading?.all ?? []) if (q.P.keep.name === name) q.P.out = out; }, mesh: () => bikeMesh, films: more => cutscene.add(more), film: (id, then) => cutscene.play(id, then, true), pose: q => cutscene.pose(q), hour(h) { state.clock = h; skyFresh = true; } });
  bountyTown?.settle();
}
if (JUST_KEN && HOBBY.cup) {
  const { at: [x, z] } = HOBBY.cup, me = { x: x - 5, z: z + 7.5, facing: 2.32 };
  state.clock = 17; skipLessons(state); document.body.classList.add('just-kendama');
  putBike(me.x - 4.2, me.z + 2.2, 0.6);
  kenMode = createKenMode({ state, activities, party, world, bike, setBuild(b) { state.build = b; refit(); }, putBike, save, toast: (...a) => toast(...a), leave: () => { party.leave(); save(); toMenu(); } });
  activities.playKendama(me);
}
