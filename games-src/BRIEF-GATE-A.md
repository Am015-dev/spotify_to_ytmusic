# Brief: gate A, the real game (22 Dec 2026)
Read PLAYBOOK-MISTAKES.md first: THE MISTAKES M1, M2, M3 and THE GATES at the top; it wins over every other file. Its worker brief (chapter 6) applies.
Your list is your game's section in REVIEWS/suite-22dec/RULES-AUDIT-A.md or -B.md. The owner owns these games and hears the difference at once.
1. Look each point up again on public pages (rule books, product pages, card lists, summaries; not in other GitHub repositories). A site that refuses = use
   another one. Write the table "published / ours before / ours now / source kind" into the game's rules-notes.md. Never invent a source.
2. Build what is missing, most missed first: rules, then content up to the published number AND mix of kinds. Follow published functions and numbers. Names,
   sentences and pictures stay our own; never the original game's, publisher's or designer's name. What is not public is designed in the same kind and
   strength and marked as ours in the data (pub flag) and in one honest line on the rules page.
3. The normal game of the title uses the real numbers. An easier mode is a named choice. Variants, expansions, more players: visible in the options, with their Playbook 3.5c: no order, also not the coordinator's, keeps an invented default.
   number of cards; new content on by default when it does not change the basic game, and seen in the first turns (3.14).
4. Remove what we invented where a published rule exists. "Balance" is no reason to change a rule: tune the computer players instead.
5. Pictures for new cards: the game's own drawing kit or the best fitting existing picture, no two alike side by side, each with its own empty art slot and a
   prompt in the game's art list (4.13). Never unwire owner art.
6. Tests against the published rule, not against our old data; each new kind forced into 3 games; 500+ simulated games in runs of about a minute: no stuck game,
   length and win rates written down.
7. Look at the new cards at 402x724 touch and 2048x1085: every text fits, says exactly what happens, and symbols are explained on touch.
Push after each step (git fetch and merge first, explicit paths, never force), plain one-line commits without attribution trailers or model names, no pull
request, no deploy. Run scripts/prepush-gate.sh <slug>. Red gate: never ask, never wait (playbook 6.11): no worse than before you
started = push and list the failures; worse = scripts/save-work.sh <slug> "<what fails>". Report 5 lines: the table's totals, what is still ours, what you could not verify, sha.
Everything under games/ is live as soon as it is pushed: only ADD pictures in games/<game>/media, under new names; never replace or delete one there (playbook 6.12).
