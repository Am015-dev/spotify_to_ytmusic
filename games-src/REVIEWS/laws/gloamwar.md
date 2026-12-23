# gloamwar: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-23 02:06 UTC)

Played: Play the full war (you are the Empire, rival on Easy). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 62 distances, median 731 px (at most 350), 32 far (over 700 px), longest 2166 px.
  - 2 x line to touch: "Envoy: touch the relic, an army or a hero" to lit "Dendropolis"
  - 2 x touch to touch: "Envoy: touch the relic, an army or a hero" to lit "Dendropolis"
  - 1 x line to touch: "You are the Empire # # # # # # # # # # You win with one of t" to go "Close"
  - 1 x touch to touch: "Turn #: roll your dice" to go "Roll your dice The relic stays"
  - 1 x touch to touch: "From Dendropolis: tap where to march" to go "Put it back"
  - 1 x line to touch: "Envoy: touch the relic, an army or a hero" to lit "Lychnia"
  - 1 x touch to touch: "Envoy: touch the relic, an army or a hero" to lit "Lychnia"
  - 1 x touch to touch: "Envoy: touch the relic, an army or a hero" to lit "Envoy die"
- Law 2: 35 waits, 5 silent.
  - 1 x no instruction: "You are the Empire # # # # # # # # # # You win with one of these The relic reach"
  - 1 x the line left its place (#,#, usually #,#): "Turn #: roll your dice"
  - 1 x no instruction: "The lamp turns this die into:"
  - 1 x no instruction: "The lamp turns your weakest die into:"
  - 1 x no line

## phone

- Law 1: 35 touches, 57 distances, median 130 px (at most 181), 7 far (over 362 px), longest 451 px.
  - 2 x line to touch: "Your heroes The strongest guides the relic. A hero can fall " to go "Close"
  - 1 x touch to touch: "Who leaves the relic? Touch Send beside a hero. Then you tap" to go "Send"
  - 1 x touch to touch: "Your cards" to go "Draw a hero card"
  - 1 x line to touch: "Your cards" to go "The Prayer Rope Can play now"
  - 1 x line to touch: "Track Corruption The relic carries # of # corruption. At # t" to go "Close"
  - 1 x line to touch: "Track Furnace Road The relic has walked # of # steps. Walk i" to go "Close"
- Law 2: 44 waits, 21 silent.
  - 9 x no instruction: "Decree: cards"
  - 2 x no instruction: "Levy: nation, cards"
  - 2 x no instruction: "Your cards"
  - 1 x no instruction: "You are the Empire # # # # # # # # # # You win with one of these The relic reach"
  - 1 x no instruction: "Envoy: relic, army, hero, cards"
  - 1 x no instruction: "The lamp turns this die into:"
  - 1 x no instruction: "The lamp turns your weakest die into:"
  - 1 x no instruction: "Character card The Prayer Rope Put aside the tile Prayer rope (#). It joins the "
- Nothing offered worked any more, the tool searched the other buttons 9 times: 8 x at "Your move: pick a die, 1 left", 1 x at "no line"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 47.5 % on Normal (under 60). One legal move only: 4 % of 4925 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "You are the Empire 1 2 2 2 2 2 1 2 2 2 You win with one of these The relic reaches the Furnace. 15 steps, from the gold dot to the fire. 4 p"
- 02.jpg: not my move: "Your dice. They stay here until you use them"
- 03.jpg: not my move: "Night Court rolled. Two dice hunt your relic"
- 04.jpg: laptop touch 2: "Turn 1: roll your dice"
- 05.jpg: laptop touch 3: "Your move: pick a die, 4 left"
- 06.jpg: laptop touch 4: "Envoy: touch the relic, an army or a hero"
- 07.jpg: phone touch 4: "Decree: cards"
- 08.jpg: laptop touch 6: "From Dendropolis: tap where to march"
- 09.jpg: phone touch 6: "Envoy: relic, army, hero, cards"
- 10.jpg: phone touch 8: "Kosmas leaves the relic. Tap where to"

- silent-1.jpg: laptop touch 1: no instruction: "You are the Empire 1 2 2 2 2 2 1 2 2 2 You win with one of these The relic reach"
- silent-2.jpg: laptop touch 2: the line left its place (135,1007, usually 489,1007): "Turn 1: roll your dice"
- silent-3.jpg: laptop touch 10: no instruction: "The lamp turns this die into:"
- silent-4.jpg: laptop touch 17: no instruction: "The lamp turns your weakest die into:"
- silent-5.jpg: laptop touch 22: no line
- silent-6.jpg: phone touch 4: no instruction: "Decree: cards"

Eye path of the worst move: ../laws/gloamwar-eye.jpg (blue = the line, black = my touch, red = too far)
