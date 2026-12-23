# Ochre Horizon: extras, independent check (23 Dec 2026)

By somebody who did not build them. Source read: the public code list of the published cards with its rule program and its own tests (the builders' second list held only price, tags, points and needs, never the effects).

1. **Rows checked:** the text of 219 projects, 71 head starts and 35 companies read one by one beside the published text; by script: 36 events with both parties, 11 outposts, all 7 maps space by space (427), the tracks of the big map, 48 tracks of the lone rival; by reading the program: council, influence, change of power, trade, solar phase, limits alone, all goals and prizes. Own test: `ochre-horizon/game/extras-check-test.js` (10 checks, and a second count of points, delegates, seas, ships).
2. **Wrong and repaired (13). The seven rule faults have tests that were red before:**
   - A discount for a tag counted once a card. It counts for each tag (three cards have a tag twice).
   - Ferry Balloons may put its floater on itself. Red Sail Line counts everybody's cities and special tiles, not only mine.
   - Night Pharmacy has two microbe tags of its own: it starts with 46 credits and 2 diseases, not 54 and none.
   - "Somebody lost plants" did not count when it was me. The goal Good Marks counted played events.
   - One published card was missing: two parties led, +1 rating (now e74, in the game only with the council).
   - **Page:** the switches were kept only after Start; now at once. The signs for delegates and outposts stood on two maps without those boxes. Rule pages spoke of boxes that are off (15 places follow the mix now), so did the prize Landlord and the bonus of the Unionists. A card that needs 3 greeneries or 3 cities said "a greenery", "a city".
   Five old checks expected the first faults, three the signs on the map or 73 cards; they expect the published rule now.
3. **Wrong and open:** when two players have the two microbe companies, the start of one does not set off the other (the book lets it).
4. **Open questions (not changed):** which goal takes the place of the one that needs a missing box. Which goals and prizes the leaflet calls alike. The 46 companies and 32 bonus cards of the lone rival: only counts and boards compared, not each text.
5. **Mixes played:** 729 tables (none, each alone, pairs, all, on all seven maps, 100 random mixes for 1, 2, 3, 4, 5 players and the lone rival), 2 games each of random legal moves = 1,458 games, 514,000 moves. No fault, nothing left of a box that is off.
6. **In the page, by taps, 402x724 and 2048x1085** (`extras-check-ui.js`, 298 checks): Play, then the switch: two touches (on the phone scroll down). All ten off and on, kept after a reload, a running game keeps its boxes. Rules book, table and score sheet follow nine mixes. One whole game with everything on at each size, taps by the computer's advice (`e2e.js`). A script tapped, not a person.
7. **Finished but off:** the lone rival is a way to play alone; "Cards only", "No government", "Wide choice", "I choose" are free choices of the books. Good reasons.

Pictures: `pics/ochre-horizon-extras-check.jpg` (looked at).
