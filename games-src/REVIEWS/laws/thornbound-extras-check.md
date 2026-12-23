# Thornbound: solo mode and first expansion, independent check (23 Dec 2026)

By somebody who did not build them. Sources read: the public expansion rule book and solo rule book (text and picture layer), the publisher's online card library (every card, token and tile text; the ones with icons looked at as pictures).

1. **Rows checked (181):** expansion 56: starts, visits, travel, Allies, 7 parts, 4 crew cards, 4 creatures, 20 charms, 15 strange cards. Solo 125: set-up, year, bids, Kingdom Card bonus, Herald, cards, Briars, Supporters, Clash, six rewards, Autumn, Winter, 12 cards, 24 Thorns with their Briar numbers, 60 graft sides with their Bite, 5 ready-made opponents, trophies, scores, advanced start, more players.
2. **Wrong and repaired, rules (10), each red in `game/x-check-test.js` before:**
   - Walking Market began with 1 Influence on its card. The set-up puts none there.
   - The top of the Leaning Light cost 1 Influence. Book and printed tile say 1 Lore.
   - Charms stayed on a card that stays Active over the Winter. In Winter all charms leave. Two charms with an action left the card too early.
   - The claimed Sky Ferry is a Supporter, but the Lost Whistle and the Long Worm did not touch it, and Toll of Bells, Smoke Signal, Marsh Outriders and Pan Bulwark did not count or move it.
   - Longeye could act in the second Clash of a tie without being part of it, and could not act when it was added to a Clash.
   - Lore from a trade or from the Velvet Room could not be spent at once.
   - The Tether Stone left out rivals' headquarters.
   - The Bramble took one Supporter too many for the most Votes in the Bond Council. Its book gives one for each token.
   - Fresh Shoots added its card face-down. It is Active at once, and a Bloom from an earlier Clash there stops it.
   Seven old checks expected these faults and expect the published rule now.
3. **Wrong and repaired, page:** all parts were off and hidden on a first visit. Now all are on, one line says so, "Base box only" and "All extras" take one touch, every part has a switch with its line. A change with two players no longer forgets the Long Table. The rules book spoke of the Bramble and all seven parts in every mix; its pages follow the mix now.
4. **Wrong and open:**
   - Several texts of the Bramble at the same moment: the player should pick the order. The game uses a fixed order.
   - A creature card cannot be traded or taken with The Still. The book allows both.
   - Trade deals are only "do not claim this place this Round"; calling a deal off together is missing (the builder's report says so too).
   - A trade cannot include markers on Tactics.
5. **Open questions, not changed:**
   - Does a visitor also take the Influence lying on that place, and do the Toll Bridge and the Gold Caravan pay? We say yes.
   - Did a tied player "lose" where the creature stands? We say yes, and the card comes.
   - Herald and creature in one Region with the Long Worm: +5 (ours) or +10?
   - The Bramble and the pieces on the map: no public rule. It never visits.
   - The faces of the 12 wish and 12 root cards are only partly pictured.
6. **Mixes played:** none, all, each of 7 alone, all 21 pairs, 100 random mixes, 2 games each for 1 (against the Bramble), 2, 3 and 4 players, some with the Bramble as one more rival or as everybody's enemy, some with the advanced start: 1,040 games, 311,910 moves, half of them with any legal move for one seat. Own checks after each move (`game/x-check-mix.js`): 0 faults, no word or piece of a part that is off, the winner by the book.
7. **In the page, by taps, 402x724 and 2048x1085** (`game/x-check-ui.js`): 794 checks, 0 faults. Play, then the switch: two touches (scroll down). All 7 off, reload, on again; a running game keeps its parts; rules, hint and score sheet follow 11 mixes.
8. **Balance with everything on, 40 games a row:** random touches won 0, 0, 1 and 0 of 40 with 1 to 4 players. The hint against Easy won 73, 48 and 35 % with 2, 3 and 4 players (92, 87, 85 % with the base box), 52 % alone. With four players it is under the 40 % of the brief.
9. **Whole games by touch, by a script:** three players with all seven parts at 402x724 (183 touches) and 2048x1085 (170 touches), to the end, no fault. Alone against the Bramble at 402x724: 139 touches, no fault (a first run beside three other browsers looked for the end screen too early).

Pictures: `pics/thornbound-extras-check.jpg` (looked at).

**Quick gate:** built; scenarios 11 of 15. The four others are not from this change: three ask for reference pictures that are not in the repo, and `menu` (the gear button beside the open rules window is a small target) fails the same way on the build before this check.
