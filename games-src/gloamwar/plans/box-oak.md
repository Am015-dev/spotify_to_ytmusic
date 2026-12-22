# Spec: box "oak", The old oak (coverage.json x1). Rules engine only; needs the switchboard (plans/box-smithy.md)

XBOX.oak = { n: 'The old oak', year: 2012 }. New champion of the Empire in CHARS: `oak: { n: 'Drys the Old Oak', short: 'Drys', lv: 0, ld: 0, nat: null, start: 'out', icon: 'oak', x: 'oak', guide: '', out: ... }`.
CHARS entries with `x` exist only in games with that box: G.C has the key only then, and every loop over CHARS (diceCount, newGame, charsAt, tests of base counts) skips the others. heroes-test.js line 1 lists the CHARS without `x`.

- Entry: Levy die (`{a:'hero', c:'oak', to:'whisperwood'}`) when kindled is on the map (or beside nobody, just in play) and a companion of the Empire stands in whisperwood. He is not an action die more.
- He counts as a companion for conditions of event cards and battle halves only while he stands in whisperwood or in a region of va. He never wakes nations, never leads (ld 0).
- When the Empire plays dc19, dc20 or dc21 (op 'wood') while he is in play: one die that missed is rolled again.
- In a battle he adds 1 to the combat strength of the Empire army (5 dice at most) when the defending army stands in whisperwood, corvel or a region of va (`inWood`).
- Level 0 until the Empire has used dc19, dc20 or dc21 as an event, or one of the battle halves roots, dusk, thorn, while he was in play; from then on level 2 (`G.oakAwake = 1`), and he walks like other heroes.
- He falls like other heroes (last unit in a battle).
- The computer player brings him in when possible and it has no better Levy, and uses him.
Test oak-test.js, style of heroes-test.js, one line for each sentence, 6 computer games with the box and checkInvariants empty.
