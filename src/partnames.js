// What each maker (makers.js) calls its parts, and how good each is. Read only with ?brands in the address. A line is `id=New name*grade`: no name keeps the plain
// words the part already has ("track cog, 17"), no grade takes the maker's usual one (GRADES in makers.js: 0 parts bin, 1 everyday, 2 good, 3 heirloom, 4 unicorn).
// A colour of a part (`base`) and the front half of a pair of shifters go by the line of the part they come from. To rename a thing, change its line: ids never change.
// Names of parts are only ever text on a tile or a decal, so a new one can break nothing.

// Kitamori's and Harukaze's groupsets are named as real ones are: a family and the year it came out. These words are swapped wherever they stand in the old name.
const GROUPS = [
  [/Deore LX M550|Deore LX FH-M550/, 'Meadow 90'], [/Deore LX M570/, 'Meadow 99'], [/Deore DX M650/, 'Ridge 90'], [/Deore XT (FH-|HP-|PD-)?M730/, 'Alpine 86'], [/Deore XT M732/, 'Alpine 89'],
  [/Deore XT M735/, 'Alpine 91'], [/Deore XT M737/, 'Alpine 94'], [/Deore XT M739/, 'Alpine 96'], [/Deore XT M750/, 'Alpine 99'], [/Deore XT M755/, 'Alpine 03'], [/Deore XT (FH-)?M77[02]/, 'Alpine 08'],
  [/Deore XT (M8000|M8025)/, 'Alpine 15'], [/Deore XT FH-M8010/, 'Alpine 16'], [/Deore XT (PD-)?M81[02]0/, 'Alpine 19'], [/Deore XT/, 'Alpine'], [/XTR M900/, 'Summit 91'], [/XTR (FH-)?M950/, 'Summit 96'], [/XTR M952/, 'Summit 99'],
  [/STX-RC/, 'Creek 95'], [/CUES (U6000|LG400)/, 'Commons'], [/Deore (FH-)?M6100/, 'Meadow 12'], [/Deore (M6000|M6025)/, 'Meadow 10'], [/Deore FH-M525/, 'Meadow 03'], [/Deore freewheel/, 'Meadow freewheel'],
  [/GRX RX810/, 'Gravelway'], [/GRX RX600/, 'Gravelway Town'], [/105 R7000|Ultegra HG800/, 'Avenue'], [/Dura-Ace (HB-7600|FC-7600|SL-BS77|SL-7700)?/, 'Velodrome '], [/MT200/, 'Basin'], [/SL-R400/, 'Avenue'],
  [/XC Pro MicroDrive/, 'Backroad Pro Compact'], [/XC Pro/, 'Backroad Pro'], [/XC Comp/, 'Backroad Comp'],
];
// The makers' words for how a thing works.
export const WORDS = [
  [/Rapidfire Plus/g, 'Two-Click'], [/Rapidfire/g, 'Click'], [/Grip Shift/g, 'twist shifter'], [/Biopace/g, 'Egg Shaped'], [/MegaRange/g, 'Bailout'], [/Hyperglide/g, 'Glide'], [/\bHG( ?(50|200))?\b/g, 'Glide'],
  [/Uniglide/g, 'First Glide'], [/Linkglide/g, 'Long Glide'], [/Hollowtech II/g, 'hollow-axle'], [/Shadow Plus/g, 'Quiet'], [/Shadow/g, 'Tuck'], [/V-Brake/g, 'linear-pull brake'], [/Center Lock/g, 'splined'], [/Micro Spline/g, 'Fine Spline'],
  [/Ice-Tech/g, 'Frostfin'], [/\bSPD\b/g, 'clip-in'], [/SIS-SP/g, 'click-true'], [/SunTour MicroDrive|MicroDrive/g, 'Compact'], [/White Industries VBC/g, 'Whetstone two-ring'], [/\bCUES\b/g, 'Commons'], [/Advent X/g, 'Goodenough Ten'], [/Shimano/g, 'Kitamori'], [/SunTour/g, 'Harukaze'], [/SRAM/g, 'Knurl'],
];
export const reword = s => WORDS.reduce((t, [a, b]) => t.replace(a, b), s);
export const regroup = s => reword(GROUPS.reduce((t, [a, b]) => t.replace(a, b), s)).replace(/ +/g, ' ').replace(/ ,/g, ',').trim();

export const NAMES = {
  kitamori: `
shimano-fh-m550=Meadow 90 hub
shimano-fh-m730=Alpine 86 hub*2
shimano-fh-m950=Summit 96 hub*3
shimano-deore-freewheel-hub=Meadow freewheel hub*0
shimano-fh-m770=Alpine 08 hub*2
shimano-fh-m6100=Meadow 12 hub
shimano-fh-m525=Meadow 03 disc hub*0
shimano-dura-ace-7600-track=Velodrome track hub*3
shimano-xt-m8010-boost=Alpine 16 hub, wide*2
shimano-fh-cx75=Gravelway disc hub
shimano-pd-m737=Alpine clip-in, the first one*2
shimano-pd-m324=Halfway, clip-in and flat*0
shimano-pd-m520=Meadow clip-in*0
shimano-xt-m730-pedals=Alpine 86 bear trap*3
shimano-pd-m747=Alpine 95 clip-in*2
shimano-pd-m959=Summit 02 clip-in*3
shimano-pd-m8120=Alpine 19 clip-in, caged*2
shimano-pd-eh500=Avenue clip-in, flat on the back
shimano-110-74-46-36-24=Egg Shaped chainrings, 110/74, 46/36/24*0
shimano-104-64-42-32-24=chainrings, 104/64, 42/32/24*0
shimano-hg50-10-11-36=Glide 10-speed 11–36*0
shimano-hg-7-12-28*0
shimano-hg-7-11-28*0
shimano-hg-8-11-30*0
shimano-megarange-7=Bailout 7-speed freewheel 14–34*0
shimano-uniglide-6-13-30*2
shimano-uniglide-chain*2
shimano-hg-chain*0
shimano-sm-rt56-160=Meadow rotor 160*0
shimano-sm-rt86-180=Alpine Frostfin rotor 180*2
shimano-sm-rt64-160=Meadow rotor, splined, 160
shimano-xt-seat-qr=Alpine 86 quick-release seat clamp*2
shimano-xt-skewers=Alpine quick releases
shimano-xt-hp-m730=Alpine 86 headset*2
shimano-ring-bolts*0
shimano-dust-caps*0
shimano-preload-cap*0
shimano-brake-housing*0
shimano-sis-sp=click-true shift housing*0`,
  harukaze: `
suntour-xc-pro-hub=Backroad Pro hub, grease port*3
suntour-xc-ii=Backroad II bear trap*2
suntour-xc-pro-cranks*3
suntour-xc-pro-double*3
suntour-xc-pro-rd*3
suntour-xc-pro-fd*3
suntour-xc-pro-shifters*3
suntour-xc-pro-canti*3
suntour-xc-pro-levers*3
suntour-xc-comp-cranks*1
suntour-xc-comp-fd*1
suntour-xc-comp-rd*1
suntour-xc-comp-shifters*1
suntour-xc-comp*1
suntour-xc-pro*3
suntour-v-gt-rd=Long Wind rear derailleur*2
suntour-microdrive-7-11-28=Backroad Pro Compact 7-speed 11–28*3
suntour-winner-pro-6=Champion 6-speed freewheel 14–28*2
suntour-7-freewheel-13-28*1
suntour-power-ratchet=Cricket ratchet thumb shifter, rear*2`,
  knurl: `
sram-gx-eagle-cranks=Big Dog crankset, 32
sram-esp-9=Twist 9
sram-esp-9-rd=Twist 9 rear derailleur
sram-esp-9-shifters=Twist 9 twist shifter, rear
sram-level-tlm=Whoa hydraulic disc
sram-level-tlm-levers=Whoa levers
sram-code-rsc=Whoa Now 4-piston hydraulic disc*3
sram-code-rsc-levers=Whoa Now levers*3
sram-maven=Whoa Nelly 4-piston hydraulic disc*3
sram-maven-levers=Whoa Nelly levers*3
sram-centerline-203=Straight Line 203`,
  goodenough: `
microshift-advent-x=Goodenough Ten*1
microshift-advent-x-rd=Goodenough Ten rear derailleur*1
microshift-advent-x-11-48=Goodenough Ten 10-speed 11–48*1
microshift-advent-x-shifter=Goodenough Ten trigger*1
microshift-bs-r11-barend=Eleven bar-end shifter, rear*1
sunrace-r80-downtube=Down There down tube shifter, rear
wellgo-mg1=Lightish*1
origin8-adapter-1=Quill to clamp adapter, 1"
origin8-adapter-118=Quill to clamp adapter, 1⅛"
profile-design-adapter=Other quill to clamp adapter
planet-bike-superflash=Notice Me*1
formula-flip-flop=flip-flop track hub
topeak-aero-wedge=Seat Wedge
mirrycle-incredibell=Ding
tektro-cr720=Wide Boys cantilever
tektro-oryx=Regular cantilever
tektro-926al=Short Arms mini V-brake
tektro-rl340=Hoods road levers
tektro-rl520=Long Pull road levers
trp-spyre=Plus Both Sides mechanical disc*1
trp-spyke=Plus Both Sides Dirt mechanical disc*1
trp-hy-rd=Plus Sneaky cable-hydraulic disc*2
trp-trail-evo=Plus Four 4-piston hydraulic disc*2
trp-trail-evo-levers=Plus Four levers*2
dicta-freewheel-16=single-speed freewheel, 16
acs-crossfire-18=Click Click freewheel, 18*1
kalloy-quill=Seven quill
kalloy-quill-1=Seven quill, 1"
kmc-x9=Nine Chain
kmc-x10=Ten Chain
kmc-x11=Eleven Chain
kmc-z1=One Chain, single-speed
kmc-z510=One Chain Wide, single-speed`,
  rondella: `
campagnolo-super-record-drilled-cranks=Gran Corsa crankset, drilled out, 52/42*4
campagnolo-super-record-drilled-rd=Gran Corsa rear derailleur, drilled out*4
campagnolo-super-record-levers=Gran Corsa drilled brake levers*4
campagnolo-record-4-hole-fd=Corsa front derailleur, four-hole cage*3
rino-drilled-52-42=Corsa drilled chainrings, red, 144 BCD, 52/42*4
ingrid-crs-r2-cranks=Nuova crankset, 42*3
ursus-jumbo=Elefante double leg*1`,
  mirabelle: `
mafac-cantilever=Chanteuse cantilever*2
mafac-cantilever-drilled=Chanteuse cantilever, drilled out*4
simplex-prestige-fd=Plastique front derailleur*0
simplex-prestige-rd=Plastique rear derailleur*0
simplex-prestige-downtube=Plastique down tube shifter, rear*0
huret-jubilee-drilled-rd=Plume rear derailleur, drilled cage*4
huret-duopar-rd=Pas de Deux titanium rear derailleur*4
stronglight-dural-110-44-34=Demi-Lune chainrings, 110 BCD, 44/34*2
stronglight-dural-drilled-44-34=Demi-Lune chainrings, drilled out, 110 BCD, 44/34*4
stronglight-a9=Petit Tour roller bearing*3
ta-cyclotouriste-cranks=Pique-Nique crankset, 46/30*4
normandy-high-flange=Grande Dame high flange*2
atom-5-freewheel=5-speed freewheel 14–28*0
sedisport=Bonne Chaîne*2
soubitez-dynamo=Luciole bottle dynamo and lamp*1
soubitez-tail=Luciole tail lamp*1
time-atac=À l'heure clip-in*2
gilles-berthoud-aspin=Col du Dimanche*3`,
  rivoire: `
mavic-m231=Légère*3
mavic-a719=Long Cours
mavic-open-pro=Classique`,
  nabenwerk: `
dt-swiss-350=Standard
dt-swiss-350-boost=Standard Breit
dt-swiss-350-big-ride=Standard Sehr Breit, 197
dt-swiss-champion=Gerade*1
dt-swiss-champion-black=Gerade black*1
dt-swiss-competition=Dünner
dt-swiss-revolution=Am Dünnsten*3
sapim-race-black=Schnell black
black-brass-nipples=black brass nipples*1
dt-swiss-pro-lock-alloy=Hält alloy nipples
magura-mt5=Halt! 4-piston hydraulic disc*3
magura-mt5-levers=Halt! levers*3
wippermann-connex-808=Achtkommanull
pletscher-comp=Storch, one leg*1
pletscher-multi=Ente, two legs
pitlock-skewers=Schloss locking skewers
nokon-silver=Perlen aluminium bead housing*3
nokon-red=Perlen aluminium bead housing*3
weinmann-999=Neunhundert centerpull*0
weinmann-road-levers=road levers*0`,
  dottie: `
paul-neo-retro=Old New cantilever
paul-motolite=Featherstop
paul-mini-moto=Short Story
paul-klamper=Clampdown mechanical disc
paul-touring-canti=Long Haul cantilever
paul-canti-lever=Handshake lever
paul-love-lever=How-do lever
paul-melvin=Norman chain tensioner
paul-powerglide-rd=Overdrive rear derailleur*4
paul-boxcar=Caboose
paul-qr-seat-collar=quick release seat collar
paul-qr-skewers=quick release skewers`,
  apiary: `
chris-king-classic=Worker
chris-king-iso-disc=Drone disc
chris-king-gripnut=Old Queen
chris-king-gripnut-1=Old Queen 1"
chris-king-gripnut-1-red=Old Queen 1", red
chris-king-nothreadset=Queen`,
  whetstone: `
white-industries-mi5=Flint
white-industries-xmr=Flint Disc
white-industries-eno-eccentric=Solo eccentric hub
white-industries-eno-freewheel-18=Solo single-speed freewheel, 18
white-industries-g25a=Flint 25 (disc only)
white-industries-mr30=Al's Favorite, 38 ring
white-industries-m30=Flint 30, 32 ring
white-industries-vbc-46-30=Pair double, 46/30
white-industries-vbc-44-28=Pair chainrings, 44/28
white-industries-extractor-caps=extractor caps*2`,
  perpetua: `
phil-wood-track=track hub
phil-wood-touring-135=See You In Thirty rear touring hub
phil-wood-disc-135=See You In Thirty disc hub
phil-wood-track-cog-18=track cog, 18`,
  tizzy: `
industry-nine-hydra=Swarm
onyx-vesper=Library`,
  violet: `
ringle-super-bubba-boost=Violet Femur hub, the comeback*3
ringle-twister=Twizzle skewers
kooka-cranks=Laughing Bird crankset, 44/32/22
grafton-speed-stix-cranks=Drumsticks crankset, 44/32/22
yoshimura-chilao=Chile Pepper, large*3`,
  cousins: `
cook-bros-e-cranks=Cousin E cranks`,
  bigtimber: `
syncros-cattle-prod=Fencepost*3
syncros-hammerhead=Woodpecker
race-face-turbine-cinch=Sawmill crankset, 30
race-face-chester=Stump*1
race-face-nw-104-34=Knotty chainring, 104 BCD, 34
rocky-mountain-blizzard-92=Whiteout
rocky-mountain-fusion-92=Skidder`,
  prickle: `
onza-ho=Ow
onza-porcupine=Pincushion*3
tioga-psycho=Maniac`,
  rebuttal: `
answer-hyperlite=Feathertube
answer-hyperlite-cut=Feathertube, sawn to 14 inches*0
answer-atac=A.S.A.P.*2
tioga-t-bone=Ribeye*3`,
  plumbline: `
thomson-elite-x4=Dead Level
thomson-elite-x4-short=Dead Level, 50 mm`,
  laurel: `
cane-creek-eewings=Dragonfly titanium crankset, 32*4
cane-creek-40=Forty Winks
cane-creek-110=A Hundred Winters*3
cane-creek-scr5=Old Crow road levers`,
  overbite: `
wolf-tooth-dropstop-104-30=Snaggle chainring, 104 BCD, 30
wolf-tooth-dropstop-110-38=Snaggle chainring, 110 BCD 5-bolt, 38
wolf-tooth-ring-bolts-red=aluminium chainring bolts
wolf-tooth-ring-bolts-purple=aluminium chainring bolts
wolf-tooth-ring-bolts-gold=aluminium chainring bolts
blackspire-94-58-44-32-22=Underbite chainrings, 94/58, 44/32/22
garbaruk-12-10-50=Dentist's Bill 12-speed cassette 10–50*3`,
  orchard: `
madrone-jab-rd=Windfall rear derailleur
appleman-2xr-cranks=Winesap crankset, 42*4`,
  haltwell: `
avid-single-digit-7=Pinky 7
avid-speed-dial-7=Rotary Dial 7
avid-bb7-mtb=Marble 7 Dirt mechanical disc
avid-bb7-road=Marble 7 Road mechanical disc
avid-flak-jacket=Raincoat sealed brake cables*2
avid-g2-cleansweep-160=Broom 160
avid-roundagain-160=Merry-go 160*0
hayes-mag=Big Red hydraulic disc*2
hayes-mag-levers=Big Red hydraulic levers*2
hayes-dominion-a4=Bailiwick hydraulic disc*3
hayes-dominion-levers=Bailiwick levers*3
hayes-v6-160=Six Spoke 160
galfer-wave-180=Ripple 180*2`,
  noodle: `
jagwire-keb-red=Linguine brake housing
jagwire-keb-blue=Linguine brake housing
jagwire-lex-red=Spaghettini shift housing
jagwire-lex-blue=Spaghettini shift housing
jagwire-alloy-ferrules=Ditalini alloy ferrules and end caps
gore-ride-on-brake=Ravioli sealed brake cables*2
gore-ride-on-shift=Ravioli sealed shift cables*2`,
  whisk: `
crank-brothers-eggbeater=Meringue*3
crank-brothers-mallet-e=Skillet
crank-brothers-stamp=Griddle*1
oneup-aluminum=Waffle Iron
deity-black-kat=Cat Tongue`,
  loonlake: `
revelate-viscacha=Chinchilla seat bag
revelate-sweetroll=Cinnamon Bun handlebar bag
revelate-tangle=Knot frame bag
revelate-full-kit=Chinchilla, Knot and Cinnamon Bun*3
revelate-feedbag=Nosebag
revelate-gas-tank=Glovebox top tube bag
apidura-expedition=Far North saddle, frame and handlebar packs*3`,
  wagtail: `
swift-sidekick=Sidecar stem pouch
swift-zeitgeist=Almanac saddlebag*3
jandd-mountain-wedge=Cheese*0`,
  thrupp: `
carradice-camper=Long Weekend saddlebag`,
  trocken: `
ortlieb-seat-pack=Heck seat pack
ortlieb-bikepacking=Heck, Mitte and Bug, the set*3
ortlieb-saddle-bag-two=Zwei
tubus-cargo=Stahl rear rack
tubus-logo-backroller=Stahl rack with Zwei Säcke panniers*3`,
  packhorse: `
omm-elkhorn=Antler rack, front*2
omm-elkhorn-rear=Antler rack, rear*2
blackburn-mountain=Switchback rear rack*0
jandd-expedition=Mule rear rack
pass-and-stow=Paperboy rack*3`,
  bushel: `
wald-137=Half-Peck basket
wald-139=Peck basket`,
  owlight: `
cateye-hl-500=Headless Horseman halogen*0
cateye-hl-el530=Moth Bait LED
cateye-tl-ld100=Drawer Light*0
niterider-digital-pro-12=Night Shift 12*2
light-and-motion-arc=Lightning Jar*3
lezyne-macro-drive-1100xl=Full Moon 1100
sinewave-beacon-2=Roundtrip 2 dynamo*3
petzl-tikka=Firefly headlamp*0
black-diamond-spot-400=Lynx headlamp
knog-blinder=Postage Stamp
knog-oi=Halo bell`,
  gluhwurm: `
lupine-betty-r=Brunhilde*4
exposure-joystick=Zigarre*2
busch-muller-toplight=Rücklicht Eins*1`,
  palmreader: `
oury-black=Life Line grips
oury-olive=Life Line grips, olive
pdw-whiskey=Old Wallet leather grips*2
esi-chunky-orange=Big Fortune, orange
odi-mushroom-red=Toadstool, red*2
odi-ruffian-blue=Ruffneck, blue
grab-on-foam=Sponge Cake foam grips*0
newbaums-yellow=cloth tape, yellow`,
  handsch: `
ergon-gc1=Schmetterling
ergon-gp1=Handschuh`,
  porch: `
selle-anatomica-x1=Hammock`,
  birchall: `
brooks-b17=Curate
brooks-b17-black=Curate, black
brooks-b17-narrow=Curate Slim
brooks-b67=Postmistress
brooks-flyer=Magpie
brooks-swift=Kestrel*3
brooks-team-pro=Bishop*3
brooks-c17=Galosh
brooks-c15=Galosh Slim
brooks-slender=leather grips`,
  nonna: `
selle-italia-flite=Piuma*3
selle-italia-turbo=Veloce
selle-san-marco-rolls=Domenica
selle-san-marco-regal=Contessa*3`,
  manubrio: `
cinelli-1a-drilled=Uno quill, drilled out*4`,
  trailmix: `
wtb-velociraptor=Allosaurus*2
wtb-nano=Crumb
wtb-ranger-plus=Warden
wtb-ranger-28=Warden 2.8
wtb-kom-light-i25=King of the Couch i25 (disc only)
wtb-scraper-i45=Speed Couch i45 (disc only)
wtb-sst=Recliner*2
wtb-rocket-v=Bottle Rocket
wtb-speed-v=Lawn Chair`,
  kuma: `
panaracer-smoke=Ember*2
panaracer-dart=Arrowhead*2
panaracer-fire-xc=Bonfire
panaracer-gravelking-sk=Gravel Shogun
panaracer-pasela=Promenade
panaracer-pari-moto=Croissant*2
irc-mythos-xc=Legend
irc-kujo=Bad Dog*2`,
  bigpickle: `
maxxis-dth=Eager
maxxis-ardent=Scout
maxxis-rekon-plus=Lookout
maxxis-minion-dhf-plus=Henchman
maxxis-minion-fbf=Henchman Fat
kenda-small-block-eight=Corncob
vee-bulldozer=Backhoe
vee-crown-gem=Paste Jewel`,
  zugvogel: `
schwalbe-billy-bonkers=Gustav Gaga
schwalbe-big-apple=Dicke Birne
schwalbe-big-ben-plus=Kirchturm Plus
schwalbe-fat-frank=Runder Ralf
schwalbe-smart-sam=Schlauer Sepp
schwalbe-nobby-nic=Knubbel Knut
schwalbe-g-one-rs=Kiesel*2
schwalbe-ice-spiker-pro=Eiszahn*2
schwalbe-marathon-winter=Dauerfrost
schwalbe-jumbo-jim=Dicker Dieter
continental-race-king=Förster
continental-gatorskin=Stadtfuchs`,
  belleroute: `
rene-herse-rat-trap-pass=Mousetrap Notch
rene-herse-barlow-pass=Butterknife Pass
rene-herse-snoqualmie-pass=Thermos Pass
rene-herse-babyshoe-pass=Mitten Pass
rene-herse-fleecer-ridge=Cardigan Ridge
rene-herse-cranks=crankset, 46/30*4`,
  supernormale: `
ultradynamico-rose=Spritz
ultradynamico-mars=Jupiter
ultradynamico-mars-22=Jupiter 2.2
ultradynamico-cava=Lambrusco
ultradynamico-cava-21=Lambrusco 2.1
ultradynamico-cava-33=Lambrusco 33
ultradynamico-brut=Secco`,
  tasso: `
vittoria-terreno-dry=Polvere
vittoria-terreno-mix=Ghiaia
vittoria-terreno-wet=Fango
vittoria-mezcal=Lucertola
vittoria-barzo=Cinghiale`,
  oxcart: `
teravail-sparwood=Larch
teravail-rutland=Dublin
teravail-coronado=Caravan
teravail-ehline=Cooperstown`,
  frostheave: `
45nrth-gravdal=Black Ice
45nrth-dillinger-4=Bandit 4
45nrth-dillinger-5=Bandit 5
45nrth-wrathchild-plus=Frostbite*3
45nrth-vanhelga=Grandma Helga
45nrth-flowbeist=Snowbeast
nokian-hakkapeliitta-w106=Reindeer 106
nokian-extreme-294=Porcupine 294*3`,
  roundabout: `
velocity-cliffhanger=Steep Drop
velocity-dyad=Duet
velocity-deep-v=Deep End
velocity-dually=Wide Load (disc only)
sun-mistral=Breeze*0
sun-rhyno-lite=Hippo Lite
sun-cr18=Plain Jane*0
h-plus-son-archetype=Exemplar*2
wheelsmith-db14=Whittled 14*2`,
  sealed: `
stans-flow-mk3=River III (disc only)
stans-hugo-52=Lake 52 (disc only)
stans-arch-mk4=Bridge IV (disc only)`,
  threecorner: `
gt-karakoram-92=Cordillera
gt-zaskar-93=Quartzite*3`,
  particular: `
specialized-stumpjumper-92=Loghopper*2
specialized-stumpjumper-82=Loghopper, the first*2
specialized-hardrock=Bedrock*0
specialized-rockhopper-91=Pebblehopper
specialized-ground-control=Mission Control
specialized-boomslang=Adder*2`,
  amble: `
trek-970-93=90*2
trek-830-antelope-93=80 Pronghorn*0
trek-8000-93=Alloy`,
  archway: `
bridgestone-mb0-91=Trail Zero*4
bridgestone-mb1-93=Trail One*3
bridgestone-mb2-91=Trail Two
bridgestone-mb3-92=Trail Three
bridgestone-xo1-92=Hugs*4`,
  drainpipe: `
cannondale-m800-92=8
cannondale-beast-of-the-east-91=Brute of the Basement*4`,
  lavalamp: `
kona-explosif-93=Kaboom*3
kona-cinder-cone-93=Ash Cloud
kona-lava-dome-92=Magma Chamber
kona-fire-mountain-95=Smolder*0`,
  larry: `
gary-fisher-hoo-koo-e-koo-92=Hokey Pokey
gary-fisher-tassajara-95=Tapioca`,
  fogline: `
marin-pine-mountain-90=Cedar Ridge*2
marin-bear-valley-93=Otter Valley
marin-eldridge-grade-93=Switchback Grade
black-mountain-monstercross=Sasquatch Cross*2
bruce-gordon-rock-n-road=Hill n' Dale*2`,
  prairie: `
schwinn-high-sierra-86=High Plains
schwinn-crisscross-94=Crosswalk
ross-mt-hood-85=Mt. Nowhere
greenfield-sk2=Fencerow kickstand`,
  rattletrap: `
diamondback-apex-89=Vertex
diamondback-ascent-87=Upward`,
  hibari: `
fuji-sundance=Moondance
miyata-ridge-runner-87=Goat Runner*2
univega-alpina-pro-90=Alpenglow Pro`,
  celestino: `
bianchi-pista-10=Anello`,
  pemberton: `
raleigh-super-course-74=Grand Tour*1
raleigh-27-gumwall=27 × 1¼ gumwall
raleigh-27-alloy=27 × 1¼ alloy rim
raleigh-alloy-drop=alloy drop bar
raleigh-north-road=Lamplighter bar, steel, off an Everyday
raleigh-tape-black=plastic bar tape, black
raleigh-sports-grips=Everyday grips, white gone cream
raleigh-52-40-cranks=crankset, 52/40
raleigh-sports-levers=Everyday brake levers, steel
raleigh-alloy-stem=alloy quill, 1"`,
  ferris: `
ritchey-p23-91=Fillet 19*4
ritchey-outback-89=Back Forty
ritchey-outback-20=Back Forty, again
ritchey-commando-86=Night Raid*4
ritchey-z-max=Zipper*2
ritchey-megabite=Chomper*2
ritchey-speedmax-cross=Skedaddle*2
ritchey-vantage-comp=Vista Comp*2
ritchey-true-grip=Firm Hand*1
ritchey-kyote=Dingo*2
ritchey-force=Shove quill*2
ritchey-4-axis=Four Corners*1`,
  longshot: `
fat-chance-yo-eddy-91=Attaboy Murray!`,
  cryptid: `
yeti-fro-91=F.R.B.`,
  morgana: `
merlin-mountain-90=Mountain`,
  egret: `
ibis-mojo-93=No Regrets`,
  gross: `
klein-attitude-91=Tantrum
klein-adroit-95=Composure`,
  kessler: `
bontrager-privateer-93=Corsair*4
bontrager-clyde=Dobbin*2`,
  marblehill: `
breezer-series-1-77=No. 1
breezer-lightning-91=Heat Lightning*3`,
  thistledown: `
rivendell-clem-smith-jr=Walter Plum Jr.
rivendell-appaloosa=Palomino
rivendell-atlantis=Avalon 26"
rivendell-atlantis-650b=Avalon
rivendell-sam-hillborne=Ned Hollowell
rivendell-gus-boots-willsen=Otis Rubber-Boots
rivendell-wolbis-slugstone=Mabel Slowcombe (Ida P. Longstay)
rivendell-hunqapillar=Mastodon (double top tube)*4
rivendell-platypus=Echidna
rivendell-silver1-double=Nickel1 double crank, 42/28 with guard*2
rivendell-silver3-low-double=Nickel3 low double crank, 36/24 with guard*2
rivendell-silver2-thumb=Nickel2 thumb shifter, rear*2
rivendell-silver2-barend=Nickel2 bar-end shifter, rear*2
rivendell-billie=Peggy Bar*2
sackville-saddlesack=Haversack saddle sack*2`,
  grumble: `
surly-long-haul-trucker=Slow Freight
surly-bridge-club=Bingo Night
surly-ogre=Troglodyte
surly-karate-monkey=Kung Fu Goose*2
surly-troll=Gremlin
surly-krampus=Bogeyman*2
surly-cross-check=Both Ways
surly-pack-rat=Hoarder
surly-grappler=Headlock
surly-steamroller=Rolling Pin
surly-1x1=One Thing
surly-pugsley=Snowplow*2
surly-ice-cream-truck=Popsicle Van*2
surly-wednesday=Tuesday
surly-extraterrestrial=Little Green Man
surly-endomorph=Dad Bod*2
surly-larry=Gary
surly-nate=Pete
surly-bud=Carl
surly-knard=Gnocchi
surly-dirt-wizard=Mud Witch
surly-ultra-new-135=Newish fixed/free hub, 135
surly-large-marge=Wide Wanda (disc only)
surly-marge-lite=Wanda Lite (disc only)
surly-rabbit-hole=Gopher Hole (disc only)
surly-moloko=Moose Bar
surly-truck-stop=Crack o' Noon
surly-truck-stop-drop=Rest Area
surly-open-bar=Last Call
surly-od-crankset=T.M.I. crankset, 33 single
surly-singleator=Bachelor chain tensioner
surly-track-cog-17=track cog, 17*0
surly-track-cog-17-drilled=track cog, drilled out, 17*3
surly-8-pack=Case Race rack`,
  burnttoast: `
crust-romanceur=Flirtateür*3
crust-evasion=Alibi*3
crust-lightning-bolt=Thunderclap
crust-bombora=Riptide*3
crust-scapegoat=Whodunit*3
crust-wombat=Burrow
crust-noreaster=Sou'wester
crust-dreamer=Nightcap
crust-malocchio=Black Cat*3
crust-feral=Stray*3
crust-rons-ortho=Doug's Chiro Bar
crust-towel-rack=Coat Hanger
crust-harvey-mushman=Steve Somebody
crust-jungle-runner=Hedge Runner`,
  crouton: `
crumbworks-chunk=Lump`,
  hotdish: `
salsa-ala-carte-91=Blue Plate*4
salsa-mukluk=Long Johns
salsa-mukluk-177=Long Johns hub, 177
salsa-cowchipper=Haymaker
salsa-woodchipper=Thresher
salsa-moto=Potluck quill*2
salsa-guide=Usher
salsa-lip-lock=Tater Clamp seat collar
salsa-flip-lock=Tater Flip quick-release collar
salsa-flip-off=Kindly Leave skewers*2`,
  nightbus: `
all-city-space-horse=Moon Pony
all-city-gorilla-monsoon=Walrus Typhoon
all-city-log-lady=Lumber Queen*3
all-city-macho-king=Champ Champ*3
whisky-milhouse=Transfer
whisky-winston=Last Stop`,
  drywash: `
tumbleweed-stargazer=Moonwatcher
tumbleweed-prospector=Panhandler*3
tumbleweed-sunliner=Daytripper
tumbleweed-persuader=Sweet Talker
tumbleweed-t-rack=Table, front
tumbleweed-t-rack-rear=Table, rear`,
  oddduck: `
jones-plus-lwb=Long
jones-h-bar=Duckfoot
jones-loop-h-bar=Duck Pond`,
  twodoor: `
hudski-dualist=Coupe
hudski-longhorn=Steer`,
  pample: `
velo-orange-piolet=Edelweiss*2
velo-orange-neutrino=Pip*2
velo-orange-seine=Canal Bar
velo-orange-klunker=Clunk Bar
velo-orange-crazy=Zigzag Bar
velo-orange-tourist=Sunday Bar
velo-orange-left-bank=Far Bank
velo-orange-granola=Muesli Bar
velo-orange-cloth-green=cloth tape, green
velo-orange-110-42=chainring, 110 BCD 5-bolt, 42
velo-orange-porteur=Baguette Rack*2
velo-orange-binder=seat binder bolt*0
brass-ferrules=brass ferrules and cable ends
velo-orange-grand-cru-threaded=Vin de Table threaded*2
velo-orange-quill-31=Vin de Table quill, 1⅛"*2
velo-orange-threadless=Vin de Table threadless, 25.4
velo-orange-threadless-1=threadless, 1"
velo-orange-threadless-26=threadless, 26.0
velo-orange-stem-adapter=Little White Lie stem adapter`,
  rugbrod: `
stridsland-beachcomber=Dune*3
stridsland-barge=Ferry
stridsland-boom-boat=Dinghy
stridsland-nw-104-32=tall-tooth chainring, 104 BCD, 32
stridsland-nw-104-36=tall-tooth chainring, 104 BCD, 36
stridsland-nw-104-40=tall-tooth chainring, 104 BCD, 40`,
  flatbed: `
omnium-cargo=Grocer
omnium-mini-max=Half Grocer`,
  sigil: `
rune-knightwood=Squire`,
  tsuru: `
nitto-b353-bosco=Grove Bar
nitto-b352-albatross=Pelican Bar
nitto-noodle=Udon
nitto-losco=Grove Low
nitto-randonneur=Long Way
nitto-technomic=Tall Glass
nitto-technomic-26=Tall Glass, 26.0 road
nitto-dirt-drop=Upright Citizen*3
nitto-m18=Tea Tray front rack*3
nitto-campee-32f=Lantern front rack*3
nitto-mtc-adapter=Go-Between quill adapter`,
  fumi: `
mks-lambda=Big Step
mks-sylvan-touring=Stroll
mks-allways=All Day*2
mks-gr9=Nine
mks-xc-iii=Bear Paw bear trap
mks-bm-7=Bear Cub bear trap`,
  haguruma: `
sugino-xd2=Triple Decker triple*1
sugino-xd600-triple=Triple Decker II triple, 46/34/24
sugino-ox601d=Small Pair subcompact double
sugino-75-track=Keirin track crankset*3
sugino-75-track-drilled=Keirin track crankset, drilled out*4
sugino-track-144-46=track chainring, 144 BCD, 46
sugino-mighty-competition-49=Mighty Wheel drilled chainring, 144 BCD, 49*4
sugino-drilled-110-74-46-36-26=chainrings, drilled out, 110/74, 46/36/26*3
sugino-dust-caps=alloy dust caps*1
izumi-standard-track=Plain track chain`,
  tomare: `
dia-compe-986=Tomare 88 cantilever*2
dia-compe-986-drilled=Tomare 88 cantilever, drilled out*4
dia-compe-ss5=Two-Finger brake levers*2
dia-compe-ss5-drilled=Two-Finger brake levers, drilled out*4
dia-compe-ss7=Three-Finger brake levers
dia-compe-287v=Long Reach aero levers
gran-compe-202-drilled=Grand Prix drilled brake levers*4
dia-compe-ene-downtube=Quiet Click down tube shifter, rear*2
dia-compe-aheadset-1=First Threadless, 1"*0
growtac-equal=Equal Measure mechanical disc*3`,
  kasumi: `
tange-levin=Evening headset*0
tange-passage=Morning headset
araya-rm-20=Rising Sun 20
nissen-chrome-outer-caps=chrome-plated outer caps and end caps*2
yokozuna-reaction=Ozeki compressionless brake housing*2`,
  littletemple: `
crane-suzu-riten=Evening Bell, brass
crane-karen=Acorn bell, copper
crane-e-ne=Ne bell, chrome*1
spurcycle-bell=Long Note, raw*3`,
  redferrule: `
simworks-tiny-bubbly=Small Fizz*3
simworks-fun-3=Wahoo
simworks-obento=Lunchbox rack*3
simworks-brass-outer-caps=brass outer caps and end caps
simworks-nissen-brake=× Kasumi stainless brake housing
simworks-nissen-shift=× Kasumi stainless shift housing
magic-components-moth=Hawkmoth Bar*3
sklar-pbj=Jam Bar*3
fairweather-b923-bullmoose=Bull Goose*3
soma-osprey=Heron
leker-leks-snackbar=× Muckle Crisp Packet Bar*3
passchier-gump=Driftwood Bar, bamboo*3`,
  nobbut: `
hope-pro-4=Din 4
hope-pro-2-evo=Din 2
hope-fatsno-177=Big Din, 177
hope-fatsno-197=Big Din, 197
hope-evo-cranks=Reet crankset, 32
middleburn-rs7=Owd Lad, 104 mono spider, 34*3
middleburn-rs8-xtype=Young Lad, one ring, 32*3
hope-tech-3-e4=Giveover hydraulic disc*3
hope-tech-3-levers=Giveover levers*3
hope-tech-4-v4=Giveover Now hydraulic disc*3
hope-tech-4-levers=Giveover Now levers*3
hope-seat-clamp=seat clamp
hope-qr-skewers=quick releases
hope-floating-183=Floating rotor 183`,
  muckle: `
dmr-v8=Plank
stooge-tracker-85=Barn Door 85*2`,
  shed: `
iced-out-bust-down=Bust Down, iced out`,
};
// Nobody's name is on these, before or after: only how good they are.
export const PLAIN = { 'plain-14g': 0, 'zinc-plated': 0, cork: 1, 'single-ring-36': 0, 'single-cog-18': 0, 'hardware-store': 0, 'braided-housing': 2, 'frame-binder': 0, 'steel-ferrules': 0, 'black-ferrules': 0, 'anodised-end-caps': 1,
  'nickel-brass-nipples': 0, 'raw-brass-nipples': 1, 'steel-ring-bolts': 0, 'black-ring-bolts': 0, 'titanium-ring-bolts': 3, 'black-dust-caps': 0, 'self-extracting-bolts': 1, 'self-extracting-bolts-red': 1, 'anodised-preload-cap-blue': 1, 'anodised-extractor-caps': 1, 'anodised-preload-caps': 1, 'single-speed': 0, 'track-fixed': 1 };

// The rest of Kitamori's: a groupset's parts, by the words above. What a family is worth: Creek, Commons and Basin are plain, Alpine is good, Summit is an heirloom.
const KITA = [[/-(xtr|dura-ace)-|xtr-m|-dura-ace/, 3], [/-xt-/, 2], [/grx-rx810/, 2], [/stx|cues|mt200|r400|grx-rx600/, 0]];
const LINES = new Map();
for (const by in NAMES) for (const line of NAMES[by].trim().split('\n')) {
  const [, id, name, grade] = line.match(/^([^=*]+)(?:=([^*]*))?(?:\*(\d))?$/);
  LINES.set(id, { by, name: name || null, grade: grade === undefined ? null : +grade });
}
export const lineOf = id => LINES.get(id) ?? (/^shimano-/.test(id) ? { by: 'kitamori', name: null, grade: KITA.find(([r]) => r.test(id))?.[1] ?? 1 } : null);
export const IDS = LINES;
