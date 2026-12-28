# First game: one whole real game in 4 named stages (playbook chapter 2; stages made visible 27 Dec 2026)

The big button "First game: learn in 4 stages" starts a complete normal game against the easy rival: 7 coins each, all 20 cards of every age, war track, five
bonus tokens, wonders of both cities, selling, links and guilds from the first second. Nothing is hidden or locked. Three things differ from Play:
both cities get four fixed wonders instead of the draft, I begin Age I, and the deal has a goods card and a blue card free that I can pay for.

| Stage | When | Explained, when it first matters | Goal |
|---|---|---|---|
| 1 Age 1, goods and points | Age I | aim, goods, the bank's price, wonders, blue cards, selling, coins | 2 goods and 2 blue cards |
| 2 Age 2, war and science | Age II | war, coins on the track, six symbols, bonus tokens | a bonus token or 3 steps |
| 3 Age 3, the guilds | Age III | purple guilds | a guild or 2 wonders |
| 4 The last cards | 6 cards left, my turn | goods are worth nothing now, where my points come from | more points than the rival |
| any | | nothing to pay for: sell; wonder; link; a pair of symbols; dearer through the rival; cheaper through a yellow card | |

The bar names the stage all the time (laptop: in the head; phone: first line of the message box). Each stage opens with a card (what is new, my goal) and ends with
one (my numbers, who leads and why, the next stage). The result gives a reason for every row. War track and bonus tokens are a little quieter in stage 1.
Texts and stage limits: src/stages.js. Tips: due() in src/first-ui.js. The first line: "Most points win. Nine war steps or six symbols win outright."
Free choice among all legal moves; one red ring per new rule, once; the star after 8 idle seconds; Undo takes back my last move and the rival's answer;
closing keeps the exact table and stage.
"I know this" stops the explaining of one stage; nothing is played for me, and the next stage explains again. On a phone it shares its place with Undo.
Wonders: mine Sky Tomb, Stone Riddle, Moon Grove, Terraced Orchard; the rival's Merchant Road, Grand Arena, Beacon Isle, Bronze Titan.
choice-test.js: I can pay for two or more things as often as in a normal drafted game, in every age.

## The line, the comment, the rival (22 Dec)
- After the rule texts the line gives one true reason per turn (first.js reasons(): war danger, pair, missing good, points for you or the rival, coins ...), never the same twice in a row (reason-test.js).
- The comment after a weak move is about my own card only, is said before the rival moves, and never stands on my turn.
- The rival's turn needs no tap; what he changed stays ringed until my move; "Show again" replays it. Menu > Rival's speed: Calm, Fast, Wait for my tap (tap-test.js).
- One card, one face (face-test.js, needs the page of build-all.py). On a phone the city cards show picture and value; name and price are one tap away.
- Laptop: both cities beside the pyramid, bonus tokens out, nothing changes size (laptop-test.js).
