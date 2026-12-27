# Onyx Atelier: first game in 3 stages (27 Dec, not published)
Stages: 1 Take gems, 2 Buy jewels, 3 Ways to win. Same moves and hints as the old 10-step guide.
Added: stage line in the bar, opening and closing cards, "I know this", coming back at the same place, one note each for Favour, crowns, patrons, gold and Refill.
Proof: play.js passes at 402x724 and 1366x768 (stages-402.jpg, stages-1366.jpg); test/learn-walk.js passes.
Helper (pictures only): "first to 20 points, 10 crowns, or 10 points on jewels of one colour"; a turn is an optional Favour or Refill, then take up to 3 in a line, buy, or keep a jewel; its 3 turns went to plan.
Repaired after it: practice line no longer says two different things, "10 points in one colour" written out, notes leave after 7 seconds.
Still weak: stage 3 rings several things at once; card marks (+, turn arrow) are not explained until the card is opened; "End 10 of 10" in the bar is unclear.
test/golden.test.js fails the same way with and without this change.
