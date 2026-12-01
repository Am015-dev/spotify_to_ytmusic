# Gloamwar game2 UI round: a gamer understands the map at once

## s1 Each scenario opens its own window
files: games-src/gloamwar/src/scn.js
do: Every ?scn= id currently renders the same frame as gw-board because setup never opens its window (games-src/MISTAKES.md #28). In setup, after toAct, put the UI into that scenario's state: gw-cards opens the Cards sheet (#sheet.on with cards), gw-nations opens the Nations sheet (8 .ntok), gw-rules opens the rules help window, gw-company selects the Character die so the Move Company action button and its ring show, gw-muster selects the Muster die and opens the nation list (dip-* buttons visible). Also register a 'menu' look if a game-level menu scenario is missing: check what ?scn=menu does in ../shell/gx-scenario.js and make the Menu window open over the game, fully readable (drawer must not cover its own title). Keep each existing check meaningful: change tap/play checks so they still pass when the window is already open (for example close-then-reopen, or verify state with kind 'fn'), never weaken a check to always true. Build with python3 games-src/gloamwar/build.py, copy games-src/gloamwar/gloamwar.html to games/gloamwar/index.html, serve games/ on 8779 and run the contact sheet.
done-when: `cd /home/user/spotify_to_ytmusic && python3 games-src/gloamwar/build.py && node --check games-src/gloamwar/x.js` and each of gw-cards, gw-nations, gw-rules, gw-company, gw-muster, menu screenshots visibly differ from gw-board (contact-sheet cells), and the shell scenario runner reports their checks passing.
difficulty: medium
kind: fix

## s2 Map: ownership obvious, target pulses, auto zoom
files: games-src/gloamwar/src/mapview.js, games-src/gloamwar/src/skin.css, games-src/gloamwar/src/guide.js
do: The map is dense and flat: 104 regions, unit badges about 14px, a player cannot tell what is theirs or what the target is. Make side ownership obvious: one strong saturated colour per side (Dawn blue, Gloam red) on region fill/border of controlled regions, neutral regions muted. Army tokens at least 26px on phone 402x874 and 30px on PC 1366x768, with the count large. Show fewer labels at once: only strongholds/cities, regions with armies near the current step, and the target keep names; others hidden at normal zoom. When the coach (guide.js) has a target region for the current step, dim every region not relevant to the step (target, the selected army's region and legal destinations stay bright), PULSE the target region on the map (animated outline/glow, under 1.2s loop, prefers-reduced-motion respected), and pan/zoom the map so the target is in view on phone. Do not change engine rules or AI.
done-when: `cd /home/user/spotify_to_ytmusic && python3 games-src/gloamwar/build.py && node --check games-src/gloamwar/x.js && cd games-src/gloamwar && node tools/coach-test.js` passes, and a 402x874 screenshot of ?scn=gw-board shows the target region pulsing, others dimmed, tokens >= 26px.
difficulty: hard
kind: change

## s3 Dock dice with icon + word, PC side panel used
files: games-src/gloamwar/src/ui.js, games-src/gloamwar/src/body.html, games-src/gloamwar/src/head.html, games-src/gloamwar/src/skin.css
needs: s2
do: Phone dock dice are black silhouettes with no meaning. Render each action die as a light tile with a clear coloured icon plus a one-word label under it in our own words (Character -> "Hero", Muster -> "Rally", Army -> "March", Event -> "Card", the Gloam eye face -> "Gaze", the combined face -> "Any"; pick consistent names from the faces in ui.js/data.js), label >= 12px phone, and a short tooltip/explainer bubble the first time each face is shown (remember in localStorage with try/catch). PC 1366x768 right panel is mostly empty dark wood with 11px text: make it a full column with no dead area: top the current step's choices as large buttons (>= 16px text), then Goal with progress, then a small mini-map or the score/track summary, then Last moves (>= 15px). The dice in the panel use the same labelled tiles. Keep ids used by tests (#mydice .die[data-f], #acts .act[data-key], #msg, #company, #tCards, #tNat, #helpB).
done-when: `cd /home/user/spotify_to_ytmusic && python3 games-src/gloamwar/build.py && node --check games-src/gloamwar/x.js && cd games-src/gloamwar && node tools/coach-test.js` passes, and the PC 1366x768 ?scn=gw-board screenshot shows no empty panel area and no panel text below 15px; phone dice show icon + word.
difficulty: hard
kind: change

## s4 Auto-advance, undo, scripted first battle
files: games-src/gloamwar/src/guide.js, games-src/gloamwar/src/ui.js, games-src/gloamwar/src/combat.js
needs: s3
do: In a normal game for the human (not tutorial/lesson/AI-sim, and never in rules-test/gauntlet which call the engine without UI), auto-advance every remaining step with no real decision (single legal move, confirm-only Continue/OK after a result, no-card-to-play prompts when the hand has no combat card) after a short visible pause; keep the existing Undo (last own move with no random outcome) working and visible in the dock. Script the human's first battle of a game: one highlighted action per step (the coach ring on the one button to press) and the human wins it, by giving the human's first battle favourable dice through the UI layer (for example re-roll the human's misses in that one battle), without changing combat rules for the AI or for tests that call the engine directly. Log it as "first battle".
done-when: `cd /home/user/spotify_to_ytmusic/games-src/gloamwar && python3 build.py && node --check x.js && node rules-test.js && node tools/coach-test.js` all pass, and a tapped-through first battle on 402x874 ends in a human win with only one ringed button per step.
difficulty: hard
kind: change
