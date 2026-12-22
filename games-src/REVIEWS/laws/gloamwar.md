# gloamwar: laws 1 to 3, measured (scripts/measure-laws.js, 2026-12-22 23:25 UTC)

Played: Play the full war (you are the Empire, rival on Easy). The numbers stand in laws.json; the faults, most frequent first:

## laptop

- Law 1: 35 touches, 66 distances, median 969 px (at most 350), 41 far (over 700 px), longest 1881 px.
  - 1 x touch to touch: "Turn #: roll your dice" to go "Roll your dice The relic stays"
  - 1 x touch to touch: "Envoy: touch the relic, an army, a hero or your cards" to lit "Argyra"
  - 1 x touch to touch: "From Argyra: tap where to march" to go "Put it back"
  - 1 x line to touch: "Decree: touch your cards" to lit "War cards: # left"
  - 1 x touch to touch: "Decree: touch your cards" to lit "War cards: # left"
  - 1 x touch to touch: "Draw a war card" to go "Draw it"
  - 1 x line to touch: "Your move: pick a die, # left" to lit "Card: Where the Road Forks"
  - 1 x line to touch: "Touch who goes, then tap a lit place" to any "Lamps: Empire #, Night Court #"
- Law 2: 35 waits, 19 silent.
  - 16 x nothing lit: "Touch who goes, then tap a lit place"
  - 1 x the line left its place (#,#, usually #,#): "Turn #: roll your dice"
  - 1 x no instruction: "The lamps A lamp turns one of your dice to another face, once a round. The Empir"
  - 1 x no instruction: "Track Corruption The relic carries # of # corruption. At # the relic is lost. "
- Touches that changed nothing: 1 x any "Theodora, stays", 1 x any "Stavros, stays", 1 x any "Lukas, stays", 1 x any "Nikon, stays", 1 x any "Leon, stays"

## phone

- Law 1: 35 touches, 61 distances, median 178 px (at most 181), 7 far (over 362 px, 2 of them because the screen scrolled), longest 611 px.
  - 1 x touch to touch: "Turn #: roll your dice" to go "Roll your dice The relic stays"
  - 1 x touch to touch: "Your heroes The strongest guides the relic. A hero can fall " to go "Send"
  - 1 x touch to touch (scrolled): "The lamp turns this die into:" to lit "Envoy die"
  - 1 x touch to touch (scrolled): "Your move: pick a die, # left" to lit "Any die"
  - 1 x touch to touch: "Legion: army, nation, cards" to lit "Lebetos"
  - 1 x touch to touch: "From Lebetos: tap where to march" to go "Put it back"
  - 1 x touch to touch: "Your cards" to go "The Marshal's Banner Can play "
- Law 2: 35 waits, 20 silent.
  - 4 x no instruction: "Envoy: relic, army, hero, cards"
  - 4 x no instruction: "Legion: army, nation, cards"
  - 3 x no instruction: "Decree: cards"
  - 2 x no instruction: "The lamp turns this die into:"
  - 2 x no instruction: "They come again. Stand, or save your #?"
  - 1 x no instruction: "The lamp turns your weakest die into:"
  - 1 x no instruction: "Any: relic, army, nation, hero"
  - 1 x no instruction: "Your cards"

## Law 3

- 40 games each: random wins 0 % on Normal (under 10), 0 % on Easy (under 20), always the hint wins 55 % on Normal (under 60). One legal move only: 4 % of 4770 decisions (under 25).

## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)

- 01.jpg: laptop touch 1: "You are the Empire 1 2 2 2 2 2 1 2 2 2 You win with one of these The relic reaches the Furnace. 15 steps, from the gold dot to the fire. 4 p"
- 02.jpg: rival's turn: "Your dice. They stay here until you use them"
- 03.jpg: rival's turn: "Night Court rolled. One die hunts your relic"
- 04.jpg: laptop touch 2: "Turn 1: roll your dice"
- 05.jpg: laptop touch 3: "Your move: pick a die, 4 left"
- 06.jpg: laptop touch 4: "Envoy: touch the relic, an army, a hero or your cards"
- 07.jpg: phone touch 4: "Envoy: relic, army, hero, cards"
- 08.jpg: laptop touch 5: "From Argyra: tap where to march"
- 09.jpg: phone touch 6: "Kosmas leaves the relic. Tap where to"
- 10.jpg: laptop touch 7: "From Diavata: tap where to march"

- silent-1.jpg: laptop touch 2: the line left its place (135,1007, usually 453,1007): "Turn 1: roll your dice"
- silent-2.jpg: laptop touch 12: nothing lit: "Touch who goes, then tap a lit place"
- silent-3.jpg: laptop touch 13: no instruction: "The lamps A lamp turns one of your dice to another face, once a round. The Empir"
- silent-4.jpg: laptop touch 22: no instruction: "Track Corruption The relic carries 0 of 12 corruption. At 12 the relic is lost. "
- silent-5.jpg: phone touch 4: no instruction: "Envoy: relic, army, hero, cards"
- silent-6.jpg: phone touch 8: no instruction: "Legion: army, nation, cards"

Eye path of the worst move: ../laws/gloamwar-eye.jpg (blue = the line, black = my touch, red = too far)
