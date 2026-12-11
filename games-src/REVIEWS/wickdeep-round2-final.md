# Wickdeep round 2 final (11 Dec, build a49fa172)
1. Axe: colour contrast fixed (coach dims by darkening, never see-through; solid parchment under card art; big card never dimmed): 0 axe findings on all 28 scenario pages (phone).
2. Reviewer findings 1-12 fixed, each checked on WebKit iPhone 15 (+ PC 1366x768 for 8, 12):
   - foes in a new room: camera frames each new room, 0 lit targets off screen in a full scenario 1 run;
   - phone panel shrinks to a slim bar in move/target steps;
   - a tap on a keyword tip only closes it;
   - single-answer steps play themselves with a toast (nothing in reach, stunned, no short rest with 4+ cards);
   - goal chip shows "Goal met" until the round ends (rule SCEN-2);
   - Guide setting (Auto/Always/Off): the glowing coach teaches the lessons and the first 2 scenarios, then goes quiet with Hint;
   - chips and initiative numbers use the readable UI font; tokens 10% smaller;
   - the luck card hides after each attack and reads "Hit 3 +0 = 3"; advantage cards say kept/not used;
   - the phone board shows a lit table from the first frame; the PC board keeps one size in every phase;
   - card text never sits under the art (58 cards checked);
   - campaign quote, title hero row, menu pills and PC headings no longer clipped.
3. Rules fidelity: rules-test 815/815, truth-test basic 195/195 (overall 312/320), all 14 lessons pass, build-all --quick wickdeep PASS.
4. WebKit iPhone 15 scenarios: 1, 2 and 5 won and lost with 0 stuck. The run caught a regression in 3 and 4 (Hint button squeezed the cards); it is fixed, and on the fixed build the 3 and 4 bot games ran clean (3: 1 won 2 lost; 4: 3 won), 0 stuck, 0 errors.
5. Left: the live site's slow first board is probably art loading over the network (not measured); random taps very rarely win scenario 5.
