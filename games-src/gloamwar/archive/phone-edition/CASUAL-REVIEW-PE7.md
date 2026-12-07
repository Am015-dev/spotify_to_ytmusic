# Casual review PE7: first-time phone player

## Persona
30 years old. I play puzzle, casual strategy and card games on my phone. I know no board games. Nobody explained this game to me. I played only by tapping and dragging on a 375x667 touch screen at real animation speed (fx=1).

## Session
- About 17 minutes of game time, 3 chapters.
- Chapter 1 "Out the Back Door": won in round 5. The relic reached the Furnace, and my capital was down to 1 figure when it did.
- Chapter 2 "Hold the Vale": won in round 7, again on the relic road. I lost Porthmos and Pharion along the way. The capital went from 3 figures to 1 in one enemy turn, and I got it back up.
- Chapter 3 "Riders at Spilia": played 3 of my turns. I took Porthmos and Pharion, lost Limanos, and was on 3/4 provinces when I stopped. No result.
- 2 wins, 0 losses, 1 unfinished.
- I opened the in-game Rulebook (book icon, top right) once, about 14 minutes in, at the start of chapter 3. Battles still made no sense to me after two chapters and I wanted to know who wins a fight. Before that I only used the chapter intro card and the hint line above the dice.
- Tried a drag once (die to the relic track). It worked the same as a tap.

## The 5 moments

### Moment 1 (ch. 1, start of round 2; the enemy turn had just ended)
Saw: the map. The teal side now owns Porthmos (3 figures) next to my capital. The prompt says "Your turn: tap your dice to roll". Two skull icons sit in the "Watch" box.
1. What is happening: a new round. The Night Court just took Porthmos, the middle province on the road.
2. Whose turn: mine.
3. What next: tap the dice tray to roll.
4. Why: in my first turn I attacked Porthmos (it had one grey figure). My battle lost and I lost a figure in Chrysopolis. Then the teal side moved in from Agrinia. I don't know why my attack lost, because I didn't understand the battle dice.

### Moment 2 (ch. 1, round 2, enemy moving)
Saw: a dark dice box over Limanos showing a gold 3, a white 3 and two dark dice. The Night Court bar shows eye, eye, flag. Porthmos gained a teal figure. My corruption counter turned to 1 with one red slot.
1. What is happening: the Court is attacking my Limanos.
2. Whose turn: the Court's.
3. What next: nothing, wait.
4. Why: Limanos borders their Agrinia and Porthmos, and they rolled a flag. I can't tell from the dice which ones are mine or who wins a tie. Corruption went up, I think, because a skull came up on the "Watch" die after I moved the relic.

### Moment 3 (ch. 1, start of round 5)
Saw: everything except Chrysopolis is teal, and my capital has a single figure. The relic pawn is at 7 of 8. Corruption is 2.
1. What is happening: I'm one step from winning and one figure from losing.
2. Whose turn: mine.
3. What next: roll, and hope for a lamp. A lamp moves the relic to the Furnace and wins.
4. Why: I attacked Pharion from my capital, rolled two 4s and somehow lost 2 figures. The Court then walked into Pharion. Attacking seemed to only make me weaker.

### Moment 4 (ch. 2, start of round 3)
Saw: Porthmos and Pharion are teal again, and my Limanos and Chrysopolis have 1 figure each. The purple box on the right says 2/4. The relic is at 3. During the enemy turn just before, Agrinia and Limanos lit up yellow and then nothing visible happened.
1. What is happening: new round. I'm back to only 2 provinces.
2. Whose turn: mine.
3. What next: roll, reinforce, push the relic.
4. Why: my attack from Porthmos into Pharion lost (I saw a 6 and a 4 and still lost a figure), and the Court then took the weakened Porthmos. I didn't know what the yellow highlight on Agrinia/Limanos meant.

### Moment 5 (ch. 2, round 6, enemy moving)
Saw: the Night Court bar shows shield, flag, shield. Limanos and Chrysopolis have 3 figures each. The relic is at 7. Corruption is 1.
1. What is happening: the Court rolled its dice and is about to act.
2. Whose turn: the Court's.
3. What next: wait. Next turn one lamp wins it.
4. Why: I spent two flags reinforcing my capital after it got hit from 3 down to 1 in one turn, and one lamp moved the relic to 7.

## How the game works (my words, after ~10 minutes)
- You are purple and you own a capital (Chrysopolis, with the gold bell). The teal "Night Court" owns other provinces. Some provinces are grey and nobody owns them.
- You win if the relic pawn walks up the left track to the Furnace (8 steps), or if you hold 4 provinces at the end of 3 rounds in a row. You lose if your capital falls, if Corruption (the red counter on the right) reaches 8, or if the round limit (the dots at the top) runs out.
- Each turn you roll 3 dice and place each one.
  - Lamp: moves the relic one step up the track. After that a "Watch" die is rolled, and a skull adds 1 Corruption.
  - Flag (March): on your own province it adds a figure, up to 3. Next door it attacks that province, and an arrow shows where the attack comes from.
  - Shield: I never rolled one in ~13 rolls (39 dice). The Rulebook says it adds a defending die or lowers Corruption by 1.
- Battles: each side rolls dice and the loser drops figures. I worked out only from the Rulebook that it is one die per figure, highest against highest. I still don't know if "Ties: attacker" means the attacker wins ties or loses them.
- The Court rolls its own 3 dice (eye, flag, shield), adds figures and attacks your weakest neighbouring province. Sometimes it attacks grey provinces too.
- In practice the relic race is the whole game. Rolling lamps wins. Attacking mostly loses figures.

## Findings
1. **Battles can't be read.** Where: the dice box that pops up over a contested province. I can't tell which dice are mine, which are the defender's, or why I lost with a 6 against a 4 (ch. 2) or with two 4s against a 4 (ch. 1). The box disappears after about 1.5 s and leaves no result text. How bad: 3. Fix: colour or label the dice per side ("You 6 · 4 / Them 4"), add one result line ("You lose 1 figure"), and keep it up until a tap or about 2.5 s.
2. **The dice are almost always flag/lamp/flag.** Where: the roll tray, all 3 chapters. I got the same mix over and over and never one shield, although the Rulebook features shields. It feels like there's no real choice: lamps go to the track, flags go to the only highlighted province. How bad: 2. Fix: if shields are switched off in early chapters, say so on the intro card ("Shields unlock in chapter X"). Give flags a decision that matters.
3. **Taps on a full province do nothing and say nothing.** Where: tapping Chrysopolis or Limanos with a flag die when they have 3 figures, and tapping Pharion when it wasn't reachable. No sound, no shake, no message. I thought the game had frozen. How bad: 2. Fix: a brief shake plus a hint line like "Full: 3 figures max" or "Not next to your land".
4. **"Tap again to skip" runs out too fast.** Where: the hourglass with an unused die. The first tap shows "1 die unused: tap again to skip", then quietly goes back to "March: +1 figure…" after about 1.5 to 2 s. My second tap after reading it did nothing, and I had to tap twice quickly. How bad: 2. Fix: keep the confirm state until another tap happens elsewhere.
5. **Flag markers cover the figures.** Where: the march flag icons placed on Chrysopolis and Limanos. Two flags hide how many figures are there. Battle dice also cover the relic pawn and track numbers (ch. 1, round 4: the pawn was hidden behind the lamp dice and I couldn't see where it was). How bad: 2. Fix: put the markers off to the side of the province, or make them smaller or see-through.
6. **The relic pawn lags behind.** Where: the left track. After placing 2 lamps the pawn showed 1 step for a few seconds, then caught up. For a moment I thought one lamp was wasted. How bad: 1. Fix: move the pawn right when the die lands.
7. **The second win condition has an empty icon.** Where: the chapter intro card, the "or hold 4 provinces…" row. Its icon is just a blank lilac square, while the other rows have a lamp and a skull. How bad: 1. Fix: draw a real icon (a flag, or a cluster of provinces).
8. **The story doesn't match the board.** Where: the intro and victory texts. They mention Spilia, Pontika, Dendropolis, a bridge, and "they threw stones at the ducks", but the map is the same 6 provinces in every chapter and none of those places are on it. The victory text describes things I never saw. How bad: 1. Fix: use place names that are on the map, or show the new place.
9. **Every chapter looks the same.** Where: chapters 1 to 3. Same map, same two goals, same dice, and only one "This time" line changes. "Chapter 1 of 60" made me think there are 60 chapters of this. How bad: 2. Fix: change the map or the dice per chapter, or add a visible new rule or piece every few chapters.
10. **Unexplained labels.** Where: the top bar and the end screen. "Watch skull = +1 Corruption" made no sense until I'd seen it happen a few times. The bottom line "Tap your seat to see the result" appears behind the Victory popup and means nothing to me. The right column's skull icon and the "2/4 ○○○" counter took me a full chapter to decode. How bad: 2. Fix: say it plainly ("Moving the relic can wake the Watch: skull = +1 Corruption"), remove the stray "tap your seat" text, and label the province counter ("Provinces 2/4, held 0/3 rounds").
11. **Yellow highlights during the enemy turn are unclear.** Where: when the Court is choosing (e.g. Agrinia and Limanos lit up in ch. 2), sometimes nothing visible followed. How bad: 1. Fix: show an arrow from the attacker to the target, the same as on my attacks.
12. **Attacking feels like a trap.** Where: all my attacks. About half of them cost me figures in my capital, and the capital's safety is a lose condition. The best plan seemed to be: never attack, put flags on the capital, wait for lamps. That's a spreadsheet answer, not a choice. How bad: 2. Fix: give the attacker an edge (ties to the attacker if that isn't already the rule, or let the attack come from the strongest neighbour), and show the odds before I commit.

No crashes and no page errors. Nothing got permanently stuck.

## Fun
- Fun: the race in chapter 1. Relic at 7, capital down to 1 figure, needing one lamp. That was real tension. Rolling three dice with one tap feels good, and the hint line above the tray ("Relic: one step up the road") with the pointing hand got me playing without reading anything. Taking a province and seeing it turn purple felt good. The art is pretty and readable at phone size, and the skip prompt and attack arrows are good touches.
- Boring: after the first chapter every turn was the same three taps: lamp on the track, flag on the only lit province, hourglass. Then 8 to 10 seconds of the Court doing things I couldn't follow. Battles are random dice I can't read, so winning and losing them doesn't feel like it has anything to do with me. Same map and goals every chapter.

I understood what was happening: no. I got the goal and the relic race quickly, but after 17 minutes I still couldn't say who won a battle or why.
I would play another round: yes. The near-death relic race was exciting enough for one more go, though I'd probably drop it once every chapter turned out to be the same.
