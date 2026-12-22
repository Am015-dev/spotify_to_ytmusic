# Review 4 (22 Dec, builds served at 11:39-11:41 UTC; phone 402x724 touch, laptop 2048x1085 mouse)
Pictures: /tmp/claude-0/s/675300966852/scratchpad/suite2/<slug>/r4-<width>-<name>.jpg. Scores: tutorial / gameplay / pacing / pieces / feel / layout.
No game was played to its end. Lessons: Nine Sleepers stage 1 played in full, 2-4 entered with "I know this"; Perch 1-2 of 4; Sands 1 of 7; Thornbound 1 of 10.

## eternal-decks (Nine Sleepers)   phone 8/8/8/9/8/8   laptop 8/8/8/9/8/7
Old faults
1. Table shrinks at lesson success: gone. The row stays the same size and place; two rows are added around it. 402-04wake
2. Three partners run on without a stop: gone. One "Go on" per move, Skip in the corner. 402-10quick
3. Everything on screen on turn 1: gone in the first game (402-01); the quick game still opens with all of it (402-10quick).
4. Bubble covers the row: gone, one line above the hand. 402-03st1
5. Goal not stated: gone, but only half (see new fault 2).
Asked checks
- Title button "First game" starts the staged game of chapter 2, not the 5 lessons. First real move within 10 s. After a reload: "Go on at stage 2 of 4".
- Info: 9 sleepers, 8 recipes, 4 row labels, 3 teammates all open a sheet, both sizes (scripted tap on each, my turn). While a teammate's move rests I tapped one of each kind on the phone: all open. Also in stage 1. 402-02info, 402-11taps
- Rows open with 4 spaces: yes, all three. The filled row then has 5.
- Could a stranger say after stage 1 how the team wins? No, only half: "4 stars before someone is stuck". What a star is, or how one is won, is not said until stage 3 or a tap on the star bar.
New faults
1. Picking a card that fits nowhere says "Tap the free space that glows" / "Tap a glowing spot" while nothing glows. Seen in stage 1 (same colour) and stage 2 (cursed card). It should give the reason. 402-03st1, 402-05st2
2. Stage 1 never says how a star is won. 402-04wake
3. Laptop: the info sheet stays about 420 px wide with 17 px text on a table that is scaled up; small in the middle of a dark screen. 2048-01first
4. Laptop: "Wren plays blue 4" and Go on appear while the card is still flying. 2048-02quick

## perch-and-plume   phone 7/7/8/7/7/7   laptop 7/7/8/8/7/5
Old faults
1. 17 labels over the board: gone. 402-01les
2. Text + Next lessons: gone. First bird in three taps; 4 lessons. 402-01les to 04les
3. Wrong target accepted, card covers the board: gone in lessons 1-2, but a wrong space answers only "Not here", without a reason. 402-03les
4. Bird swapped away after 0.5 s, recap closes itself: gone. Mine stays about 3.4 s (measured), recap waits for a tap. 402-04les
5. Advice contradicts itself: not seen again. With hints off there is no "Best"; with hints on the message and the badge agree. Row names not cut. 402-10quick
New faults
1. Laptop: only one hand card shows ("Bird 1 of 3") in a side panel whose lower half is empty; its texts are small. I choose without seeing my hand. 2048-03quick
2. "Tap a lit space": legal spaces differ from other open ones only by a thin dashed edge; Forest looks just as lit and is refused. 402-02les, 2048-02les
3. The chosen space is not marked while the Play button asks me to confirm. 402-03les
4. Rival banner says "Tap for the next step", but the steps run by themselves. 402-04les
Birds on the phone board are little more than a name strip; the picture is lost.

## sands-of-qamar   phone 4/7/7/7/8/6   laptop 4/8/7/8/8/7
Old faults
1. Big button starts without teaching: gone, "Learn to play: 7 short lessons" is first. 402-00
2. 30 crowded tiles on the first board: gone in the lesson (402-01les), still there in the full game on the phone (402-07full).
3. "Ends the walk" text at every step: gone. "Tap a + tile to end there", route drawn, "Last one: land on its colour". 402-10full, 402-02les
4. Coordinates such as D3: gone.
5. Broken wording, second walk without reason: gone, "Your second turn this round". 402-11full
Every glowing tile shows no value: gone, three best show +15 with the reason "3 Mason coins". 402-08full
New faults
1. Lesson 1: a glowing, legal landing gives +22 points and "You win!", while the lesson card turns red with Retry and no reason. 402-02les
2. Lesson 1, right answer: the game then collects goods, builds a palace, ends the turn and says "You win!" in about 5 s without a tap. 402-04les
3. Names differ: tile "Stall" is "Bazaar Stall", "Bazaar" is "Grand Bazaar" in the texts; the board has both a Stall and a Bazaar. 402-13rival, 402-14rival
4. Main red button: pale grey text on orange, hard to read at both sizes. 402-00, 2048-01

## thornbound   phone 5/6/7/5/7/6   laptop 3/6/7/5/6/3
Old faults
1. Bid counted lower without a reason: not seen, that event did not come up (a fix is in the commits).
2. Region order refused without a reason: gone. "North Reach first: fill from top to bottom". 402-10hide
3. Card has two names, jargon, one picture: partly there. Name and role now stand together, but the text is cut off mid-sentence: "Autumn: Deploy, puts this card.", "Day: Flank, moves this card.", and all hand cards still share one picture. 402-10hide, 402-08quick
4. Lesson window covers a third, crown spot not named: gone on opening. At the end the card grows and pushes the board smaller. 402-06les
5. "Purse" tag covers the name: gone, it covers the picture. The Bug button still covers a corner, but only in dev mode.
New faults
1. Laptop: the board in lesson 1 changes size by itself, about 600 -> 430 -> 800 px wide in one bid. In a second run it opened at about 430 px with "Ash Heap" and "Standing Stones" cut off, in a 2048 px screen. 2048-02les, 2048-03les, 2048-12size
2. Laptop: "New here?" opens a small list in the top right corner; the middle of the screen does not change, so it looks as if nothing happened. 2048-01les
3. Phone: while I bid, the four cards I bid for are not on the table. The lesson says "take Ward Towers" and there is none to see. 402-02les, 402-08quick
4. Phone: at lesson end the board shrinks, place names run over the region edges and are cut. 402-06les
The quick game board held its size on the laptop.

## Not looked at
Endings and final scores of all four; later lessons; the journeys and stories; Thornbound's rival turn after the Clash and its Clash on the laptop; Sands' rival turn on the laptop beyond its first stop.
