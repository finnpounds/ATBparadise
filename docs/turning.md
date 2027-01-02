# Turning that pushes back

What a real front wheel does in a turn, and the feel card's dial for it. How steering works otherwise: [riding](riding.md).

- Bars before lean (Finn, 2027-01-02: "the lean of the bike rider could be determined by other things. Like, now we have that sort of, like, turn hold point that every frame kind of has. And up until that point, you know, you're tipping a little bit with the body, but
  it's mostly just like you're turning the bars, and then you get to that point, and then you can like lean more into the turn"). `BARS` in physics.js, the dial `bars` on the feel card, standard at 100%; 0 leans from the start, as before.
  - The hold point is a turn of 0.42 g on the stock bike. It comes sooner where the front pushes back harder (`T.heft`, and the weight on it right now): 0.37 g on the longest-trail frame, 0.69 on the shortest. So a long-trail bike starts leaning early, and a low-trail one is steered with the bars for longer.
  - Up to it the bike tips only about half as far as the turn needs (0.45 of it slow, 0.65 from 25 mph) and the bars bring the rest as the hands turn them (`hands`, about a twelfth of a second). Past it the lean comes in over about a sixth of a second, and has all of the turn by 1.9 times the hold point. The bars are drawn turned a little further for what they bring (`show`).
  - The turn itself stays what it was. Stock bike, 18 mph, both with push back: half stick leans 14 degrees (23 before) and has turned 62 after 2 s (53 with the push alone, 55 with neither), starting sooner; the stick right over still leans 50 and turns 157 (157 with the push alone, 168 with neither). Thrown right over from side to side every 0.15 s it rocks 3 degrees (5) and the heading swings as before; at half stick it swings more (every 0.3 s 6.5 degrees, was 3.8), because a gentle turn is now answered sooner.
  - Not on berms (the bank decides), walls, in a skid or a slide, rolling backwards or under 4 mph. The maps' own rider (`LAID_FEEL`) never has it. 186 berm rides and 20 plain corners on two islands: no crash, as many clean. Cost, with push back: about 1.3 millionths of a second a step.
  - Must not be broken: `b.past` and `b.bars` are the grind's and the barspin's; this one's are `b.leanIn` and `b.barsG`. Every number is a guess, not felt by Finn. Too upright: raise `tip`. Leans too late or too soon: `at`. The step into the lean too sudden or too slow: `in`.
- Push back in turns (Finn, 2027-01-01: "my bike has this very specific feeling of turning, and then hitting this gyroscopic resistive force that's proportional to the bike geometry and my weight distribution on it. I think the bike handling now is good, but could
  considering any of these factors improve it without burdening the framerate any more?"). The slider `set` on the feel card (Pause › Tune the feel as you ride). It came at 0, to try; **standard, 100%, since 2027-01-02** (Finn: "the progressive thing is good to counteract the lean"; he gave no number). A dial saved before then counts as it was set. The maps' own rider never has it.
  - Which force it is, worked out with the standard linear bicycle equations (Meijaard, Papadopoulos, Ruina and Schwab, 2007; the benchmark bike's numbers come out as published) for the stock bike tipped 25 degrees in 0.6 s. At the bars, at their most:
    | | 8 mph | 13 mph | 20 mph |
    |---|---|---|---|
    | the weight on the front, pulling the bars into the turn | 23 Nm | 18 | 16 |
    | the front tyre's sideways force on the trail, pushing them back out | 26 Nm | 32 | 36 |
    | the wheel's gyroscopic force | 3 Nm | 4 | 6 |

    The first two nearly cancel once the turn has settled. Going in, the weight leads and the tyre catches up: that is the easy start and then the resistance. Both are the weight on the front wheel times the trail, so he is right about geometry and where he sits; the gyroscope is about
    a sixth of the tyre's push, steers the bars *into* the turn while the bike is tipping, and nearly stops when it stops tipping. Wheels half as heavy again add 1 to 2 Nm; the rider 10 cm further forward, 42% of the weight on the front to 49%. The wheels' and rider's masses in that sum are guesses,
    and it is a sum for small leans without the tyre's own twist, so take the sizes and not the decimals.
  - What the game did: trail, wheelbase and stem set how fast a bike tips (`quick`), and it tips a fifth slower at 25 mph than at 6 for the spinning wheels. Nothing resisted more the deeper the lean, and where the rider's weight was did nothing to a turn.
  - What the dial does (`SET`, physics.js): the deeper the lean, the slower the last of it comes, times `T.heft` (tune.js: front weight share times trail, 1 on the stock bike, 0.48 to 1.22 over the frames) and times the weight on the front right now (front brake, a slope, standing, the stick, a dip or a crest). The bike also stands up quicker when let go.
    Where a held turn ends up is not touched, berms carry you as before, and it is not there below 4 mph, in a skid or rolling backwards. Wheel weight is left out: no wheel in the game has one, and it is the small force.
  - Stock bike, 18 mph, stick right over, off and at 100%: a third of the lean in 0.28 s both; nine tenths in 0.88 and 1.10 s; turned 72 and 64 degrees after a second; upright again in 0.73 and 0.55 s. Down a 15% hill 0.90 and 1.17 s. The stick forward or back alone hardly shows (1.12 and 1.10 s).
  - It fades as a tyre starts to slide, as it does on a real bike (the bars go light); without that a hard turn off one berm washed out. 528 berm rides on Paradise Valley and Homespoke at 0, 100, 150 and 200%: no crash at any, as many clean. Plain corners run about a foot wider at 100%.
  - None on a wall, and less the harder the tyre brakes (the grip is spent): with it, a steep trail side was not ridden up and back, and braking hard in a corner no longer washed out. `check.mjs` had three limits moved for it, standard since 2027-01-02: a flick at 25 mph
    is 5% slower than at 6, not 10 (standing up is quicker); the 60% stick turn 16.2 m, not 15.5 (each of 60, 80 and 100% is about 8% wider, the steps as even); and the wall ride steers down a little longer.
  - Cost: none that can be measured, 13.8 and 13.7 millionths of a second a step.
  - Guesses: `much`, `deep`, `up`, how far the stick and standing move the weight, the rider's middle. Too wide in tight bends: lower `much`.
  - A controller's stick cannot push back at the thumb, so it is seen in how the bike tips, not felt in the hand.
