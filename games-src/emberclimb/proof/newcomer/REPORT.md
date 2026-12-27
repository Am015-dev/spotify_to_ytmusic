# Emberclimb: first look by a newcomer, 27 Dec

**Can a careful newcomer win act 1? On Easy about every second climb with one hero (Garrick 54 %), far less with two (17 %). On the real rules hardly ever (4 to 11 %).** The screen promises 9 of 10 and 4 of 10 (fault 3).
No console error, no stuck game. The printed numbers hold (see "What is right"). The faults are in what the player is shown.

## The ten worst, worst first

1. **Your HP is not shown where you must decide with it.** Campfire, events, shop and the reward screen, phone and laptop; on the phone also the map. Get there: lose HP, enter a Campfire. It says "Rest: heal 6" or "Smith", and nowhere that you have 6 of 20 HP. At Kind Pilgrim I paid 1 gold for "+0 HP". Expected: hero, HP and maximum on every one of these screens. Picture 1, left.
2. **Laptop: a card you cannot pay for says "Tap Cloak Guard again to play it".** Get there: use all energy, click any card left in hand. You can click for ever; no reason appears (watched for 3.5 s). The same with Steel on Steel when its condition is not met. The lifted card can also lie over End turn. The phone does say "Not enough energy: it costs 2." Expected: that line on the laptop too. Picture 2, top.
3. **The odds on the hero screen are not a newcomer's.** Easy says "act 1 won in 9 of 10 climbs", real rules "4 of 10". Measured with a simple careful player (table below): 29 to 76 % and 4 to 11 %. Whole climb on Easy: "about 5 of 10", measured 0 to 2 %. Expected: numbers for a first player, or no numbers. Picture 2, bottom.
4. **A potion prize you cannot take.** Easy starts with 3 Healing Draughts, so with one hero the belt is full from the first fight. The prize says "Belt full: use or discard one first", but your potions are not on that screen, so you can do neither, and Continue throws the prize away. It also hides what the potion does. Expected: the belt on this screen, with "swap". Picture 3, left.
5. **Killed by an event, told "Your own cards finished you."** Get there: act 3, Wheel of Wind with 2 HP or less, roll 6. There is only one answer and no HP on screen (fault 1), so you cannot see it coming. Expected: "The Wheel of Wind finished you". Picture 1, right.
6. **Phone, two heroes, three or more foes: planks lie over each other.** The gold counter covers the top foe's plan, the next foe's plan covers the HP above it (Hex Acolyte 8 HP, Road Thief 8 HP). Against Soul Keeper with four Lamp Souls both heroes and all four helpers are gone behind planks. Expected: every plan and HP readable. Picture 4.
7. **Phone, two heroes: "Skip the card" lies over the text of the prize cards.** Get there: win a fight with a gold line and two potions as prize. You must scroll, and nothing says so. Expected: the text of all three cards free. Picture 5, left.
8. **The coach covers what it talks about, and once it is wrong.** Turn 1: "Its plan, and what it costs you" hides the whole Ooze Drop. After turn 1: "Ouch. A Block card would have soaked some of that", but my first hand had no Block card. That bubble also hides energy and half of End turn. Expected: bubble on a free place; the line only if a Block card was in hand. Picture 3, middle and right.
9. **Card texts cut off.** Phone: Split the Orbs begins with "...ove all your orbs", the first words lie under the picture and cost. Laptop: with 7 cards the hand overlaps although half the table is free; "Deal 1 to a row, 2 times" reads "Deal 1 to a row times". Expected: the hand uses the width. Picture 4, middle; picture 6, top.
10. **The hero who must answer is hidden, and so is the target.** Laptop event or blessing, two heroes: "Sable: tap one answer", and Sable stands behind the answers. Phone: lift a card, and the slips "3 -> 1" lie over Mire Slug's name and HP and over your own. Expected: slips and answers beside the figures. Picture 6, bottom; picture 5, middle.

## Smaller ones

11. Bone Fire asks for an uncommon or rare card ("heal 3", "heal fully"), but the card list does not show which cards are uncommon or rare. Picture 1, middle.
12. "Good fight: lost 1 HP" after I lost 2: the 1 HP healed afterwards is taken off first.
13. 286 cards share 108 pictures. Twin Slash and Steel on Steel look the same; I was offered Sacred Ground and Windmill Strike side by side with the same balloons.
14. Phone, map of act 2: "Join: Garrick, Sable" lies over the boss stone, and nothing says what joining does. Picture 5, right.
15. Phone: first event, the coach line "Every answer has a price or a prize." looks like one more answer.
16. Removing a card takes one tap, no "sure?" and no way back (upgrading does ask).
17. Moon Idol: "Hits 3x2" and "-8 HP". Right, because Sun Idol gives +1 first, but nothing says so.
18. Stone Face: "You have no relic to give" while two relics lie on the table (the starting ones do not count; say that).
19. Wheel of Wind reads "5 4 gold". Dodge Roll reads "Give 1 Block. Any hero. Give 1 Block. Any hero."
20. "Climb 12 rooms", then "Floor 1/13" before the first room.
21. Orange apples stand for 10 HP; I found no word about it in play.
22. Discard and Exhaust choices hide the foes and their plans, just when you need them.
23. "Not enough energy" stays on screen into the next turn, when you have 3 again.

## What is right

- Data: printed-test.js passes, 515 rows. 777 card numbers played out (damage, Block, draw, energy, Weak, Vulnerable): 14 differed from my simple reading; I read each and all are right (choices, "+1 per ...", cards still waiting for a tap).
- Foes: 23 998 plans of 60 of the 63 foes match a printed row. 3 foes never came up. Events were compared as data only, not each one played.
- Bosses of act 2 and 3, both sizes: HP lost in the first round was the HP shown.
- Leaving and coming back keeps the climb.

## How I played

| Run | Size | Result |
|---|---|---|
| By hand, first game, Garrick | phone | blessing, fight 1 won, an event, map (stopped at room 2) |
| By hand, Garrick and Sable, Easy | laptop | first fight, three rounds |
| Planning player, real taps, one hero | phone | act 1 WON, 213 taps |
| Planning player, real taps, Cog-9 and Ione | phone | act 1 won, act 2 up to its boss; stopped there |
| Planning player, real clicks, Garrick and Sable | laptop | act 1 won, act 2 as far as room 3; stopped there |
| Planning player, act 3 set by a test call, starting deck | both | 5 climbs, all lost by floor 4 (a starting deck is weak there); one died on the Wheel of Wind, fault 5 |
| Every boss of act 2 and 3, set by a test call | both | one round each |

Not done: one hero through act 1 on the laptop, act 2 to its end, act 3 to its boss in one climb.

The careful player (engine only, no taps): kills what it can, blocks what is shown, avoids elites, rests when hurt, picks cards at random. Two heroes need more teamwork than it has, so read those numbers as a low guess.

| Act 1 won | Garrick | Sable | Cog-9 | Ione | two heroes |
|---|---|---|---|---|---|
| Easy (300 climbs each, pairs 200) | 54 % | 50 % | 76 % | 29 % | 16 to 17 % |
| Real rules (200 each) | 4 % | 11 % | not run | not run | not run |

The repo's own bench-newcomer.js, which plays worse, wins 5 to 47 % on Easy.
