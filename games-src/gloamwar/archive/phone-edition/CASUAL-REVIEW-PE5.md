# Casual review 5

## Persona
30 years old. I play puzzle, casual strategy and card games on my phone. I have never played a board game beyond the usual family ones. Nobody explained this game to me. I played it on a phone-sized screen (390x763) by tapping and dragging, at normal animation speed.

## Session
- About 15 minutes of real play (15:05 to 15:20 UTC).
- Chapter 1 "Out the Back Door": won after about 5 rounds. I carried the lamp up the left track to the fire.
- Chapter 2 "Hold the Vale": lost the first try ("The capital fell"). I had attacked out of my capital and left it thin, and the enemy walked in through Porthmos. Retried from the menu and won by racing the lamp again.
- Chapter 3 "Riders at Spilia": won in about 4 rounds the same way (lamp dice on the track, flag dice to grow armies).
- Chapter 4 "Pontika Has Oil": lost ("The capital fell"). The map is bigger, the enemy is much stronger and there is a new shield die. I wasted one whole turn because my taps did nothing (see Findings).
- Result: 3 wins, 2 losses. Furthest chapter: 4 of 60.
- Rulebook: I did not open it until the start of chapter 4 (about 10 minutes in). I had just lost chapter 2 once, and chapter 4's card said "New: the Fortify die", which I did not understand. I wrote my own understanding first (below), then opened the rulebook.

## The 5 moments

### Moment 1 (chapter 1, round 1, just after the opponent's first turn)
What I saw: the map with my purple lands at the bottom (Limanos, Chrysopolis with the gold dome) and green enemy lands at the top. The lamp figure was at 2 on the left track. The dice tray had three blank dice and a hand pointing at it.
1. What is happening? A new round has started. Nothing is moving.
2. Whose turn? Mine. The hand points at my dice and the hourglass is dim.
3. What do I do next? Tap the tray to roll my three dice.
4. Why did the last thing happen? The enemy (the "Night Court") just took its turn, and the lamp moved up because I used lamp dice last turn.

### Moment 2 (chapter 1, start of round 3)
What I saw: Pharion (right) is now purple with one of my soldiers in it. Chrysopolis has only one soldier. The lamp is at 3 and the tray is blank again.
1. What is happening? Start of my next turn. I now own Pharion.
2. Whose turn? Mine.
3. What do I do next? Roll, then put lamp dice on the track and flags on my lands.
4. Why did the last thing happen? I put a flag die on Pharion, which was empty or neutral, so a soldier marched over from the capital and took it. That is why the capital has fewer soldiers.

### Moment 3 (chapter 1, a later round)
What I saw: the lamp is at 6 on the left track, two steps from the fire icon. The board looks the same as before and the tray is blank.
1. What is happening? I am close to winning by moving the lamp.
2. Whose turn? Mine. The tray is lit.
3. What do I do next? Roll and hope for two lamp faces, then put both on the track.
4. Why did the last thing happen? I put two lamp dice on the track last turn, so the lamp moved up two steps. The enemy did not stop it.

### Moment 4 (chapter 2 second try, during the opponent's turn)
What I saw: Agrinia (top left, green) has a yellow outline. The "Night Court" box at top right shows three dark dice icons, faded. My tray and hourglass are greyed out.
1. What is happening? The enemy is doing its moves one by one. Right now it is doing something in Agrinia.
2. Whose turn? The enemy's (Night Court).
3. What do I do next? Wait.
4. Why did the last thing happen? I think the enemy put a flag die on Agrinia to add a soldier there. I was guessing; nothing told me.

### Moment 5 (chapter 2 second try, my turn after an enemy attack)
What I saw: Porthmos (middle) is now green with three enemy soldiers. Agrinia has more soldiers. The red bar on the right shows "1" with one red block filled. Two skulls showed up earlier in the Watch box. The lamp is at 4.
1. What is happening? The enemy took Porthmos, which touches my capital. My "corruption" (the red thing) is at 1.
2. Whose turn? Mine. The tray is lit.
3. What do I do next? Roll. I should probably put flags on the capital to defend it, but I will probably race the lamp anyway.
4. Why did the last thing happen? The enemy attacked Porthmos and won the dice fight. The red block filled because the Watch rolled a skull after I moved the lamp. I only partly understood that part at the time.

## How the game works (my words, after about 10 minutes, before the rulebook)
- You are purple and hold the bottom of a small map with a capital (the gold dome). The green "Night Court" holds the top.
- Each turn you tap the tray and roll three picture dice. Then you tap each die and then tap where it goes, and press the hourglass to end your turn.
- Lamp die: put it on the left track and the lamp walks up one step. Get it to the fire at the top and you win the chapter. This is the easy way to win.
- Flag die: put it on one of your lands to add a soldier, or next to an enemy land to attack it. Battles show small dice over the land. Whoever rolls higher wins, and the loser loses soldiers.
- Shield die (from chapter 4): goes on your land as extra defence, or on the red track on the right to lower it.
- Red track on the right ("corruption"): after you move the lamp, the "Watch" rolls skulls, and each skull adds one. I think reaching the top loses the game.
- Other win: hold a certain number of lands for 3 rounds in a row (the purple-square line on the chapter card). I never tracked this, because nothing on the board counts it.
- You lose if the enemy takes your capital, corruption hits 8, or 12 rounds pass.
- The enemy rolls its own three dice (shown at top right). It adds soldiers, attacks, gets shields, and its "eye" die seems to make my corruption go up. Mostly it marches toward my capital.
- After reading the rulebook: mostly right. New to me: "one battle die per figure, highest against highest, ties go to the attacker", and that you can take a die back before pressing the hourglass.

## Findings
1. **Taps that do nothing give no feedback.** Where: chapter 4, Limanos and the capital. With a flag die selected, tapping Limanos (my land with 3 soldiers) did nothing. With a shield selected, tapping my capital did nothing (it already had shields). No shake, no toast, no "full" label. I guess there is a cap, but I had to work that out from the missing highlight. How bad: 3. Fix: when a target is invalid, shake it and show a one-line reason ("Limanos is full", "Max 2 shields").
2. **The hourglass lets you end your turn with all dice unused.** Where: chapter 4, round 4. My taps had silently failed, I pressed the hourglass, and the whole turn passed with three dice still in the tray. The lamp did not move. How bad: 3. Fix: if dice are left in the tray, ask "End turn with 3 unused dice?", or pulse the unused dice.
3. **I could not follow the enemy's turn, and the defeat screen does not explain anything.** Where: every Night Court turn, and both "The capital fell" losses. Their dice icons fade at the top right, a land flashes yellow, tiny battle dice pop up for about a second, and then soldiers have changed. In chapter 2 I went from "my capital has 1 soldier" to "Defeat" in about 2 seconds. How bad: 3. Fix: slow the enemy turn down a bit and show a short caption per action ("Night Court attacks Chrysopolis: 5 vs 3, you lose 1"). Make the battle dice bigger. On defeat, add one line saying which attack did it.
4. **Racing the lamp beats everything in chapters 1-3, then chapter 4 is a wall.** Where: chapters 1-3 vs 4. I won three chapters by putting every lamp on the track and ignoring the war. Chapter 4 adds more enemy land, shields and a stronger rival, and I lost the first try. How bad: 2. Fix: let the enemy threaten the lamp earlier (chapters 2-3), so learning to defend comes before the difficulty jump.
5. **Corruption, the Watch and the enemy's eye die are unclear, and the counter lags.** Where: right-hand red track and the "Watch" box. The big number said 3 while only one red block was filled. The blocks caught up a turn later. I did not know skulls came from moving the lamp until the rulebook. The eye die appeared on Aspida and I still don't know exactly what it did. How bad: 2. Fix: update the number and the blocks together. When a skull rolls, fly it onto the track with "+1 Corruption (Watch saw the relic move)". Label the eye die's effect when it lands.
6. **The capital showed mixed colours.** Where: chapter 4. Green enemy soldiers stood inside my purple capital, next to my shields, for a whole round. I could not tell whether it was under siege, taken, or a drawing glitch. How bad: 2. Fix: show a clear "besieged" state or flip the colour. Never show both armies standing in one land with no explanation.
7. **No counter for the "hold N provinces for 3 rounds" win.** Where: chapter cards and the board. The card says it, but nothing on the board shows "4/4 held, round 1 of 3". I ignored this way to win completely. How bad: 2. Fix: add a small counter near the purple square icon, or on the round dots.
8. **The story text names places that are not on the map.** Where: chapter cards ("Spilia", "Pontika", "Dendropolis", the bridge). The map says Limanos, Pharion, Porthmos and so on, so I could not connect the story to the board. How bad: 1. Fix: use map names in the dialogue, or mark the story place on the map.
9. **The battle dice and the soldier counts are tiny.** Where: battle pop-ups over lands, and the 3-4 soldier figures per land. I had to squint to count soldiers, and the battle dice are about 15 px. How bad: 2. Fix: put a number badge on each land with its soldier count, and make the battle dice at least twice as big.
10. **"Watch" and "Night Court" header boxes look like empty slots.** Where: top bar. Most of the time they sit empty or faded and take a lot of room. I did not know what "Watch" meant until skulls appeared. How bad: 1. Fix: hide them when empty, or put a tiny caption under each.
11. **Things that worked:** selecting a die by tapping it, the yellow highlight on valid targets, drag-and-drop, the "x" on the defeat screen to look at the board, and the chapter card with icons. None of it looked like a spreadsheet.

## Fun
- Fun: rolling three picture dice and deciding where they go is quick and satisfying, like a mini puzzle each turn. Watching the lamp climb and getting the win popup with a silly line ("They threw stones at the ducks") felt good. Short chapters of 3-6 rounds are perfect for a phone.
- Boring: in chapters 1-3 my choice was basically "lamp on the track, flags anywhere". The war part felt optional. Waiting through enemy turns I couldn't read was dead time. Losing chapter 4 partly because my taps silently failed was annoying, not fun.

I understood what was happening: yes. I got the core loop (roll, place, race the lamp, don't lose the capital) within two rounds, but most enemy turns and both losses still felt like they happened to me without explanation.
I would play another round: yes. The roll-and-place turns are quick and pleasant, and I want to beat chapter 4 now that I know shields go on the capital early.
