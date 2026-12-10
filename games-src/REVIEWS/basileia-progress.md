# Basileia progress (owner goal: chapters losable, random win <= 5%, >= 50/60 chapters on target, camera follows the action,
# steps easy to follow on an iPhone)

Detail and per-round numbers: games-src/gloamwar/CHALLENGE-2.md. Bench: gloamwar/bench.js (random / lit / competent / expert bots).

## Fixed (7-10 Dec, chapter data, AI and optional chapter-only rules; base rules untouched: rules-test 110/110, RULES-AUDIT 65/65)
- **Random clicks lose**: random play won 37% of chapter games before; now **2.8%** (50/1800 on the 30-game table; earlier 27/960, fresh count, 16 games per chapter,
  10 Dec). Random games now end in a loss before the turn limit about a quarter of the time (24% on the 30-game table).
- Why random won, and the fix for each:
  - "Raise the nations": the rival's own attacks pushed the nations to war. Now the steps must be your own envoys, and only in the
    goal's order (`goal.env`).
  - Holds won by doing nothing: a garrison must stand in each place at the limit (`goal.gar`).
  - Rush the relic: a safe walk is needed, corruption at most t (`goal.t`); relic paths are longer.
  - Clear goals: your army must stand there (`goal.occ`).
  - Turn-1 take targets now have real garrisons.
  - Hunting chapters: the rival's Relic-bearer avoids big hunts.
- AI (same rules and information as the player):
  - Goal-aware for every new rule.
  - With an envoy goal on screen, the chapter side's AI sends envoys to the next nation in order. Competent bot +5-8/16 on
    nations chapters, e.g. c26 and c56 4 -> 9/16 on the same seeds.
  - The Watch hunts harder while a relic path is open.
  - With a take goal on screen, the chapter side's AI attacks the goal towns and masses next to them (it used to fight elsewhere).
- Chapters 1-5 each introduce one thing: the Relic walk, holding with armies, battles, cards, envoys.
- `challenge-test.js` (random and lit caps on 12 sampled chapters) is in the gloamwar build gate and passes.
- Gates on the current tree: build-all --quick 25/25 scenarios, monkey 3 seeds 0 errors / 0 stuck, chapters-test 60/60
  (the first run right after a build has twice failed one chapter; re-runs pass), cards-test 96/96 + 96/96, camp-test OK.

- Hunting chapters c13 c41 redesigned as 'catch' chapters (end N turns with a Rider on the Relic's region): skill wins, random does not.
- Endless battles (a fight neither side could hurt) now stop after 12 rounds or when the attacker has only leaders.

## Remaining
- **Chapters on target (random <= 5%, competent 40-70%)**: **about 44/60** (10 Dec, rounds 16-19, 30-60 games per chapter; round 16: 32/60 on the full 30-game table, then 5 limit fixes checked on 30 fresh games). Earlier counts of 39-44 pooled the best samples and were too high. Goal 50/60 not met.
  - Competent bot too weak, and random as good as competent: the hunting chapters (c13 c25 c31 c41). Corruption there comes
    from the rival walking, not from the hunter's skill; easing the rival's caution helps random as much as the bot. These need
    a goal redesign, e.g. count only corruption from hunts the player's own riders and dice cause.
  - Short take chapters (c10 c22 c28) and holds (c02 c55 c15) stay under band; c02 also cannot be made random-proof
    while camp-test requires the starting position to win by holding.
  - Random still wins a little (4-9 of 60): c04 c51 c35 c45 c54 c10.
- Lit-follower: fixed in round 19 (simple-play order by kind, attack and the Relic walk last): 12.8% (was 53%).
- chapters-test: an occasional first-run failure is `c23: no end after 6001 moves, turn 5` (the page game did not end at its limit); re-runs pass. Possibly a rare loop at the limit: for the engine/test owner.
- Expert AI is not reliably stronger than competent (2/12 chapters show the 15-point gap).
- Camera follows the action and iPhone step clarity: owned by the camera/presentation worker. Not touched in this pass (by brief).
