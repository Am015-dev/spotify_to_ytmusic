# Eternal Decks: rules spec (what a player of a roguelike deckbuilder expects, plus everything the game's own text promises)

Owner, 11 Dec 2026: "is not applying any of the real rules". This file is the contract. Every id below has one line in RULES-CHECK.md
(ok / wrong / missing, the engine function that does it, the test that proves it) and one check in `node rules-spec-test.js`.

## A. The run (genre rules)
- A1 Run: a run is three acts. Each act is a map of 10 floors and a boss. The run ends when your HP hits 0 (loss) or when you beat the act 3 boss (win). The first run is a full run, not a cut-down one.
- A2 Map: you start on the bottom row and climb one room per floor along the drawn paths; only rooms linked to your room can be chosen.
- A3 Room types from the first run: Fight, Elite, Rest, Shop, Event, Chest (treasure), Boss. Elites only from floor 5 up.
- A4 HP carries over between fights. Max HP is shown with HP.
- A5 Rewards after a normal fight: gold, pick 1 of 3 cards (or skip), sometimes a potion.
- A6 Rewards after an elite: as A5 plus one relic.
- A7 Boss: as A5 plus a choice of 1 of 3 boss relics; then the next act starts (or the run is won after act 3).
- A8 Chest: a relic (and gold).
- A9 Rest: heal 30% of max HP, or upgrade one card (upgraded card is stronger, name gets a +).
- A10 Shop: buy cards, relics, potions with gold; remove one card per shop, removing costs more each time.
- A11 Event: a choice with its result printed on each option; the printed result is exactly what happens.
- A12 Relics: kept all run, work on their own (start-of-fight, each turn, on kill, passive). Each hero starts with one.
- A13 Potions: 3 slots; drink (self) or throw (at a foe) during a fight, healing ones also on the map; discard to make room.

## B. A fight (genre rules)
- B1 Energy: 3 Energy at the start of each of your turns (plus relics/powers that say so). Unspent Energy is lost.
- B2 Draw: draw 5 cards at the start of each of your turns. Hand holds at most 10; extra draws stay in the draw pile.
- B3 Piles: draw pile, hand, discard pile, exhaust pile. Played cards go to the discard pile; at turn end the rest of the hand is discarded (except Retain).
- B4 Reshuffle: when you must draw and the draw pile is empty, the discard pile is shuffled to make the new draw pile.
- B5 Cost: a card can be played only if its cost is <= your Energy; playing it spends that Energy. Unplayable cards can never be played.
- B6 Attack: an Attack deals its damage to the chosen foe (or all foes / a random foe if it says so). Block absorbs damage first.
- B7 Block: Skills like Defend give Block. Block absorbs damage, then is lost at the start of your next turn (unless Guard). A foe's Block is lost at the start of its own turn.
- B8 Intent: each foe shows what it will do on its next turn (attack with its damage and hits, block, buff, debuff) before you act, and then does exactly that. The shown damage already includes Might, Dazed, your Exposed.
- B9 End turn: you end your turn; foes act in order, each one doing its shown intent; then your next turn starts (B1, B2).
- B10 Powers: a Power card is played once and its effect lasts the rest of the fight; it does not go to the discard pile.
- B11 Exhaust: an Exhaust card is removed for the rest of the fight (exhaust pile); it comes back next fight.
- B12 Win a fight when every foe is at 0 HP; lose the run at 0 HP.

## C. Statuses (genre rules, the game's names)
- C1 Exposed (vulnerable): takes 50% more attack damage. Lasts N turns of its owner: on a foe it drops by 1 at the end of that foe's turn; on you it drops by 1 after the foes have acted, so Exposed 1 from a foe hurts you on the foes' next turn.
- C2 Dazed (weak): deals 25% less attack damage; drops by 1 at the end of its owner's turn.
- C3 Frail: gains 25% less Block from cards; drops by 1 at the end of its owner's turn.
- C4 Venom (poison): at the start of its owner's turn, loses HP equal to Venom (ignores Block), then Venom drops by 1.
- C5 Burn: at the end of its owner's turn takes Burn damage (ignores Block), then Burn loses a third.
- C6 Might (strength): +1 attack damage per stack, all fight.
- C7 Every other status does exactly what its chip text says (Grit, Guard, Armor, Spikes, Fury, Juggernaut, Miasma, Envenom, Insight, Afterimage, Nightshade, Focus, Pyre, Kindle, Surge, Echo, Quiver, Flow, Edge, Cuts, Regen, Enrage, Shell).
- C8 Statuses end with the fight.

## D. Rules the game states in its own text (data.js RULES, the How to play window, card keywords)
- D1 How to play: "You get 3 Energy and draw 5 cards. Play cards, then End turn. Foes then do what their intent showed." (= B1, B2, B8, B9)
- D2 Keywords: Innate (in your first hand), Retain (not discarded at turn end), Ethereal (exhausted if still in hand at turn end), Unplayable.
- D3 Status cards and curses (Wound, Dizzy, Scald, Doubt, Regret, Clumsy, Injury) do what they say while in hand; Scald hurts at turn end, Doubt gives Dazed at turn end.
- D4 Choose: cards that say "discard / exhaust / upgrade a card" let you pick that card from your hand, then the rest of the card resolves.
- D5 Every card does exactly what its printed lines say (lines are generated from the same ops the engine runs).
- D6 Every relic and potion does exactly what its text says.
- D7 The Eternal card: when a run ends, one card of your deck is kept and starts every later run of that hero.
- D8 Embers and levels unlock heroes and Eternal slots (meta progression only: no core rule is locked).
- D9 Ascension: winning the run unlocks the next level; each level adds the one rule its text states.

## E. The table must show it (TABLETOP-SPEC.md)
- E1 Energy is a gem by the hand with the number; it visibly empties as you play.
- E2 Draw, discard and exhaust piles are stacks with their counts; tap to see the cards.
- E3 Each foe's intent token sits over it with the numbers; it changes after the foe acts.
- E4 Block is a shield token on the fighter with its number; it disappears when it expires.
- E5 Statuses are tokens under the fighter with their number; tap one to read it; they count down visibly.
- E6 HP is a bar on each fighter; damage and block show as numbers flying off the hit fighter.
