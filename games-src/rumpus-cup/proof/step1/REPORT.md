# Rumpus Cup, step 1
1. Holds: all 89 different cards of the base box (start decks 48 cards, Shore 20, six sets of 40, stand-in 19), 28 trophies, all plans for 2, 4, 6, 8 decks. 100 % read, nothing missing, nothing guessed. Play starts: you and 7 rivals.
2. Sources: card pictures in English, a second reading in another language, the rule book with its play example, the newer rule book of the second box, rulings of the designer. Strength and effects are the same everywhere.
3. Differences: the second reading has a fan-made extra card and one copy more of two cards; taken: the copy marks printed on the cards and the totals of the rule book.
4. Sets: the Shore always, five of the other six (free choice or by lot); the box advises to leave The Weather out of the first game.
5. Tests: rules-test.js 135, 0 failed, every card with an effect has one. A second reader compared 89 cards: 0 wrong; his test gaps are closed, and a full tie now goes by lot instead of by seat.
6. Soundness: 200 random games at each of 1 to 8 seats: 0 errors, no endless game, every card in one place after every touch.
7. Random chooser, champion among 7 Normal: 0 of 200 (keeps all cards), 0 of 200 (throws Beginners out). Among 7 Easy: 0.5 %, measured before Easy was made stronger.
8. Random with 2 seats against Normal: 2.5 % and 1.5 % (every touch by chance: 0 %). Against Easy: 14 % and 17 % (400 games each).
9. Careful chooser (our Hard) among 7 Normal: 49 of 208 = 24 % (+-6), chance would be 12.5 %. With 2 seats against Normal: 67 %. No person has played yet.
10. Alone, careful chooser against the stand-in, printed levels 1 / 3 / 5: 83 / 29 / 2 % (random at level 1: 2 %). Level 5 is very hard as printed; not changed.
11. Rivals know only their seat's view (tested by swapping every hidden card). Per round and rival: Normal under 40 ms, Hard up to 220 ms here: 7 Hard rivals should think in small steps on a phone.
12. Events for the slow show: start, turn, play, bonus, sum with reasons, knock with who and why, bench, home, raft, fans, gift, end with why. A final has about 12 cards.
13. Our choice where the book is silent: a pile is made new when empty; a chooser may pay with itself; full tie by lot; no limit of fans. Bench too full while knocked: the winner's "takes the raft" effect is lost (from the order of the ruling).
14. Second box: only counted (COMPONENTS.md). Guard passes. Open for step 2: which rounds of the other rafts the player may watch.
