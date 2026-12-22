# First game: one whole real game, explained age by age (playbook chapter 2; changed 22 Dec 2026)

The big button starts a complete normal game against the easy rival: 7 coins each, all 20 cards of every age, war track, five science bonuses,
wonders of both cities, selling, links and guilds from the first second. Nothing is hidden, locked, stacked or rigged. Two things differ from Play:
both cities get four fixed wonders instead of the draft, and I begin Age I.

| Age | Explained, when it first matters | A little quieter |
|---|---|---|
| I | first line: the aim, with everything that gives points or wins ringed in gold; then goods, blue cards, selling, coins | war track and science bonuses (a tap says in one line what they are) |
| II | war, science | nothing |
| III | purple guilds | nothing |
| any | nothing to pay for: sell; wonder (when I can build one); link (when one is free) | |

The first text: "Most points win. Nine war steps or six symbols win outright."
Free choice among all legal moves; one red ring per new rule, once; the star after 8 idle seconds; Undo takes back my last move and the rival's answer;
closing keeps the exact table. After Age I and II a window says who leads and why, and what is new. After Age III: the normal result, then "Play".
"I know this" only stops the explaining; nothing is played for me. On a phone it shares its place with Undo (Undo comes after my first move of an age).
Wonders: mine Sky Tomb, Stone Riddle, Moon Grove, Terraced Orchard; the rival's Merchant Road, Grand Arena, Beacon Isle, Bronze Titan.
choice-test.js: I can pay for two or more things as often as in a normal drafted game, in every age.

## The line, the comment, the rival (22 Dec)
- After the rule texts the line gives one true reason per turn (first.js reasons(): war danger, pair, missing good, points for you or the rival, coins ...), never the same twice in a row (reason-test.js).
- The comment after a weak move is about my own card only, is said before the rival moves, and never stands on my turn.
- The rival's turn needs no tap; what he changed stays ringed until my move; "Show again" replays it. Menu > Rival's speed: Calm, Fast, Wait for my tap (tap-test.js).
- One card, one face (face-test.js, needs the page of build-all.py). On a phone the city cards show picture and value; name and price are one tap away.
- Laptop: both cities beside the pyramid, bonus tokens out, nothing changes size (laptop-test.js).
