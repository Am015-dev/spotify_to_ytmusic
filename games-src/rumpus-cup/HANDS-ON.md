# Rumpus Cup: play, don't watch (28 Dec; owner: "like a recording game not a real strategy game")
## What is true today
- In the printed game the match itself has no choice either: both sides turn over their shuffled decks. The strategy lies between the matches: which pile, which cards, what to throw out, how many different names fit on six bench places. `rules-notes.md` is the rule; `engine.js`, `ai.js` and `content/` are NOT changed by this task.
- Measured in step 1: choosing at random wins 0 of 200 cups against Normal, careful choosing 24 % (chance 12.5 %). So choices count, but the player does not feel it: about 5 touches, then about 45 seconds of watching, seven times, and nobody says which choice won or lost the match.
## What to make
1. **My hand turns my cards.** On my attack my pile lies big at my thumb: a touch turns the next card, as at a table. Above it always the open question: "Need 5. I have 3." The rival's cards turn by themselves, quickly. "Turn for me" plays the rest alone. Nothing is ever faked as a choice: where there is none, no text says there is one.
2. **Real choices stand out.** A card effect that asks something stops the match, shows both benches, the need and the known cards, and what each answer does.
3. **A match takes 15 to 25 seconds** at normal pace, jokes only at the two best knocks. "To the end" stays.
4. **The planning table is the main screen.** Before choosing: next rival with the cards seen so far of their deck (open information at a real table), raft and trophy, which piles come in the next rounds. My deck sorted by set and name with three plain facts: names against six places, cards in the deck, average strength. Every offered card shows on touch what it changes in these facts and which of my cards it works with. Throwing out gets its own clear step, not a side button.
5. **After the match one sentence of cause from the events** ("Lost: a seventh name had no place. Goose and Triangle never knocked anybody.") with the way back to it, and marks on my cards: knocked how many, held how long, filled a place.
6. The duel of two decks (11 fans ahead wins) becomes an equal second start on the title: quicker and more direct than 8 teams.
## Must hold
Four laws; phone 402x670 first; first game and journey teach the new way (stage 1: turn cards yourself); `src/style.css` type rules: `--read` for sentences, `--show` for names and numbers, nothing under 15 px, no texture behind text. Another worker renews the 3D (`look/`, `src/stage3d.js`, `src/look3d.js`, media pictures): do not edit those.
## Hand in
A first playable planning table and hand-turned match within 40 minutes, pushed. At the end: film of one whole round on the phone, measure: touches with a real choice per round and seconds without one, before and after; two fresh players (pictures only) say in one sentence why they won or lost; tests, `proof/hands-on/REPORT.md` of 10 lines. Not published by the worker.
## From the rules check (28 Dec 12:46, `proof/rules-check/REPORT.md`): six sentences to correct in this task
`rules.js` lines 5, 6, 8, `practise.js` lines 13, 14, `first.js` line 36: the report says what is wrong and why. The engine is confirmed; do not change it.
