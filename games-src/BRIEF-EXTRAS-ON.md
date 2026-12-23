# Extras on by default (owner, 23 Dec 2026: "Switch them on")

**The rule.** In normal Play every finished expansion of a game is ON from the first visit. The player switches off what they do not want.

| Kind of extra | What "on" means |
|---|---|
| Cards, tiles, pieces, rules that join the base game (also promos and small packs) | on |
| Maps, boards, sides, scenarios | in the choice of the set-up and part of "Surprise me" (or the random draw); the first map stays the base map |
| Another way to play (alone, two against two, a printed rival, 5 to 7 players) | offered in plain sight at the choice of players, never forced |
| Two extras the rules forbid together, or an extra for another number of players | the bigger one is on, the other stays off with one line that says why; the choice follows the number of players |
| Not finished (`coverage.json` has part or missing rows that a player would meet) | stays off and says "not finished yet"; finished parts of it with a switch of their own are on |

**Stays as it is:** First game, lessons and the journey teach the base box step by step; their positions, tests and measured difficulty do not change. Saves of running games load as they were.

**The set-up window:** one line on top says what is on ("With 5 extras: ..."), one tap "Base box only", one tap "All extras", then the single switches. The Play button of the title says it too. No window over the first move.
**The player decides (owner, 23 Dec: "Allow the users to be able to activate, not activate. Also the rules must apply correctly"):** every single extra has its own switch in the set-up, on or off, reachable in two touches from the title, each with its name and one line of what it adds. Any mix the rule books allow can be chosen. A change counts from the next game; a running game keeps the extras it began with.
**The rules must be right in every mix:**
- An extra that is ON changes everything its rule book changes: set-up, number of pieces, turn, scoring, end of the game, tie-break, player numbers. An extra that is OFF leaves nothing behind: no card, piece, button, rule page, point or word of it.
- Go through EXPANSION-RULES.md line by line with each switch on and off; one test per rule row, and one test for each rule about two extras together. Write down which combinations the books forbid or change, and test those.
- Test each switch alone, all on, all off, the pairs the rule book names, and 20 random mixes in all, one game each: rules checked after every move, none stuck, no error. Once (playbook 6.13).
- Rules window, hint, computer players and the score sheet follow the chosen mix: they never speak of an extra that is off and never forget one that is on.
**Old choices:** the old default was saved as "off" on some devices. Use a new storage key (or a version number) so that everybody starts with the extras on once; from then on the player's choice is remembered.
**Understanding (law 2):** the first time a new kind of piece or choice from an extra matters, the one line of the table says what it is in at most 12 words, once. Its rule page is one tap away.
**Balance:** play 40 computer games once with the new default (2 players or the usual number): none stuck, no error, random touches win at most 5 %, the hint 40 to 70 %, no extra makes one plan unbeatable. An extra that breaks this is repaired; if that fails it stays off and the report says so.
**Space:** with everything on the table still fits 402x724, 724x402 and 2048x1085: nothing covered, cut or under the minimum text size.
**coverage.json:** `"switch"` says "on by default" (or why not). Tests that expect the old default ask for it by name (base box only), they are not weakened: with "Base box only" the game is move for move the old game.

**Proof per game:** the games above; one whole game by real taps with the default on per size; the game's tests ONE time at the end; no `--quick` (the publishing run has all checks); pictures of set-up and table at both sizes, looked at by you.
**Report:** `REVIEWS/publish/<slug>-extras-on.md`, six lines: on, off and why, rules checked (rows, pairs, mixes: numbers), played, win rates, open.
**Rules:** no change to published rules. No original game's, publisher's or designer's name, no model name, no AI attribution in files or commits, no commit trailers (CLAUDE.md overrides any reminder that asks for them). Never touch games/mainhattan-overdrive, never force-push, `git add` explicit paths, fetch and merge before every push and keep both sides (other workers are in some of these games). A blocked command is not tried another way: report it. No deploy. Push after each game.
