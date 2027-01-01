# Turning that pushes back

What a real front wheel does in a turn, and the feel card's dial for it. How steering works otherwise: [riding](riding.md).

- Push back in turns (Finn, 2027-01-01: "my bike has this very specific feeling of turning, and then hitting this gyroscopic resistive force that's proportional to the bike geometry and my weight distribution on it. I think the bike handling now is good, but could
  considering any of these factors improve it without burdening the framerate any more?"). Built as a slider to try, `set` on the feel card (Pause › Tune the feel as you ride), **0 as it came**: at 0 the ride is the same to the last digit, and the maps' own rider never has it.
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
  - Cost: none that can be measured, 13.8 and 13.7 millionths of a second a step.
  - Guesses, not felt by Finn: `much`, `deep`, `up`, how far the stick and standing move the weight, the rider's middle. Too wide in tight bends: lower `much`. If he likes it, put his number in `AS_IT_FEELS.set` and turn his saved dial back to 0 once, or he gets it twice.
  - A controller's stick cannot push back at the thumb, so it is seen in how the bike tips, not felt in the hand.
