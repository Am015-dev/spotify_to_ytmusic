# Spec: boxes "glass" and "joke" (coverage.json x7, x4). Rules engine only; needs the switchboard, "joke" needs "peoples"

XBOX.glass = { n: 'The seeing glass', year: 2023 }. Two event cards more (nothing replaced), both C.
- DC29 "What the Glass Shows" cb banner: choose one of the Court's decks (GC, GS): its three top cards are seen: one is discarded, one is shuffled into the deck, the third goes back on top (three choices). Then draw one card from DC or DS.
- GC29 "The Glass of the Capital" cb vain: pre: the Court holds citadel (or, with a later box, its governor is corrupted). Look at the Empire's hand and choose one card: it is shuffled into its deck, or discarded when the card with tab `glass2` is on the table. Then, if the card with tab `seer` is on the table: draw one card from GC or GS.
  (tab `glass2` = the older card of ours that does what the second seeing stone does; look in CARDS.md for "The Unlit King Wakes" and its neighbours: only a card that stays on the table counts. When none exists, always shuffle.)
- Battle halves: banner, i 4: needs queen in the battle: her leadership rests, the Court has no roll again. vain, i 3: needs 1 or more rider leadership: any part of it rests, 5 at most (question): the Empire's leadership is as much lower this round.

XBOX.joke = { n: 'Straight to the Furnace', year: 2016, needs: 'peoples' }. One card more in each people's deck.
- DP21 "Why Not Fly?": an eagle stands in the region of the hidden relic: give it up: the relic lies in the Furnace. The Court is asked: `{t:'argue', v:0}` = no answer, the Empire wins at once (win.why 'kiln'); `{t:'argue', v:1}` = a good reason: nothing more happens. The computer always answers 0 with one chance in two, by the game's own dice.
- GP21 "News, Not Burdens": look at the Empire's hands (event cards and people's cards). One eagle card of the peoples may leave the game for good. If it is "Why Not Fly?", the Court wins at once (win.why 'joke').
Tests small-test.js: one line for every sentence, 4 computer games each, checkInvariants empty (cards that left the game count).
