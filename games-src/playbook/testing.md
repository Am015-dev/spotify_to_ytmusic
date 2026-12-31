# Testing without playing
[Back to the map](../PLAYBOOK.md)

## What he decided
- "did not i tell you use the code based approach !!! what is the point playing like a human ???" (30 Dec, M36; the rule is from 24 Nov).
- "excessively testing the same things is not allowed it's a waste of time and tokens" (23 Dec).
- Nobody plays a game through on the page, not by hand, not by robot (30 Dec, 6.17).

## Why
Waits in real time and whole games by taps cost hours; passed tests on a broken page proved nothing.

## How
1.5 A test must fail when the game did not load. See it fail once before trusting it.

**6.17** Full text and commands: [testing](../../knowledge/testing.md) (rules without a page; scenes `?scn=`; one scene before every step for "does it run to the end"; no sleep, `scripts/turbo.js`; a red scene first, then the repair). Scenario rules: [scenarios](scenarios.md).
**6.13 Test once** (23 Dec): the same test on the same code is not run again; test only what changed; the whole set once before the push; publishing is one `--deploy`; a failed-for-load test runs once more alone. Numbers: [testing page](../../knowledge/testing.md) and the archive.

## Mistakes
- **M12b** A worker's "playable from start to end" and 77 % won in simulation: on the phone the first game stood still after the first fight, because the test plays through the engine, not through the screen (Hoardbreakers). He said: (found before he saw it). Now: gate F: play it with taps, always
- **M26** Ran the same tests again and again: the quick checks and then the same checks inside the publishing, both sizes after every refresh, old builds only to compare, 100 mixes. He said: "excessively testing the same things is not allowed it's a waste of time and tokens". Now: 6.13
- **M36** Tested like a human: waits of 3 to 25 seconds, clicking through menus in real time, "by real taps" in every order of 28 Dec, although turbo.js and the rule of 24 Nov were there. He said: "did not i tell you use the code based approach !!! what is the point playing like a human ???". Now: games are driven by code at machine speed: `scripts/quick-shots.js` (steps, taps sent by code that also find covered buttons, pictures only at the shots). A sleep in a test is a fault
- **M59** 29 Dec 02:55 to 03:04: the owner found a torn car, a person in the air, foes behind his ship and loose bodies within minutes after our check had said "no error". Now: "No error" is no check. Every game has qa/hunt.cjs: a robot that plays at the extremes and measures that parts hold together, nothing floats, foes can be hit, texts are true; it runs before every publishing
- **M64** Stage 5 of the flight could not be won (what opens the boss waited outside the picture); then new poses made the shield man unhurtable and the street could not be won. Now: Before every publishing a robot wins every stage and the whole street, in the version online and in the new one; what wins less stays back (`qa/stages.cjs`, `qa/hunt-foot.cjs` with two dice)
- **M65** An odd test picture (own address `?sky=avenue`, page opened from a file: black ship) was taken for the game; judges marked it down for hours. Now: Test the address the owner opens, over http. A strange picture: first ask which address made it
- **M71** 30 Dec 12:29: "wtf playing the game ? Look up in the web how other projects do it". The rule said "play by robot, fast"; so every job still ordered whole games by taps, a robot instead of a human. `?scn=` (jump to the moment) was there, two games at work had 2 scenes each. Now: 6.17: nobody plays a game through on the page, no human, no robot. knowledge/testing.md
- **M72** Another project's failure, told by the owner 31 Dec: all tests passed and the site still went down, because the tests ran on the full project and a new file was missing from the release. Now: The release is checked, not the folder: `scripts/release-check.py` (every file a game loads is in git) runs in publish-cloud.sh before the commit; after it each page is compared with the branch and started once. 31 Dec: 29 games, 5047 files, 0 missing
