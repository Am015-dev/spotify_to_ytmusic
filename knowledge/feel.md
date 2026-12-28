# Feel: how play moves, hits and sounds

Short names used below: [PM](../games-src/PLAYBOOK-MISTAKES.md) = mistakes playbook, [move](3d-look/2-movement.md) = movement page, [ten](3d-look/10-what-we-learned.md) = our trials.

## In one minute
- A press is seen within a tenth of a second.
- The camera stays still while the player plays.
- Heavy things start slowly, brake hard, lean and settle. Nothing moves at one even speed.
- One event at a time, slow enough to follow.
- One list for each hit drives movement, sparks, light, sound and words.

## Rules
### Press and answer
- See the press within .1 s at phone size; check pictures at .05, .15 and .3 s. Owner: "buttons with actions don't work" ([ten](3d-look/10-what-we-learned.md)).
- A new effect is never weaker than the old one ([ten](3d-look/10-what-we-learned.md)).
- A tap that is not allowed says why ([PM 2.7](../games-src/PLAYBOOK-MISTAKES.md)).

### Camera and screen
- The camera holds still during a turn. To show something off screen it moves once and stays until a tap ([PM 4.6](../games-src/PLAYBOOK-MISTAKES.md)).
- Page and board never change size during a turn: 9 of 28 games rescaled by themselves ([PM 4.6b](../games-src/PLAYBOOK-MISTAKES.md)).
- My board and hand never move away. Owner: "eyes jump around is restrictive" ([PM 4.4b, 4.4c](../games-src/PLAYBOOK-MISTAKES.md)).
- No jumps in a moving camera: ours went from 18.6 m and 149 degrees in one picture to at most 0.4 m and 2.2 degrees ([ten](3d-look/10-what-we-learned.md)).
- Film moments are 3 to 6 s, start and end on the table view, and can be skipped ([camera page](3d-look/6-finish-and-camera.md), [ten](3d-look/10-what-we-learned.md)).

### Weight
- Order: path, speed, clock, sideways and up, keep clear, lean, knocks, then camera and shake ([move](3d-look/2-movement.md)).
- Brake harder than you pull away (heavy: brake 34, pull away 26 m/s²) ([move](3d-look/2-movement.md)).
- Lean and squat on springs, damping under 1, so it rocks once and settles ([move](3d-look/2-movement.md)).
- Two pieces never move in step: different springs, .1 to .2 s apart ([move](3d-look/2-movement.md)).
- A placed piece falls, knocks, wobbles once, raises dust, and ends exactly on its space ([move](3d-look/2-movement.md)).
- Grace for a late or early jump .14 s; steering is a spring. Idea, not tried ([step prompts](3d-look/13-step-prompts.md)).

### Hits
- One row per hit: time, push, turn, power, scrape. Everything reads that row ([move](3d-look/2-movement.md), [film skill](../.claude/skills/film-look/SKILL.md)).
- The hit starts .06 s before contact, swings back in about 1 s; the pusher reacts a little too ([move](3d-look/2-movement.md)).
- Flash the thing that was hit, .1 s or less, not the screen; spark at the contact point ([game look](../.claude/skills/game-look/SKILL.md)).
- Short freeze (40 to 120 ms) only on heavy hits, such as a boss phase break. Idea, not tried widely; Nightrun has it on a parry ([industry notes](../games-src/nightrun/INDUSTRY-PLAYBOOK.md), [balance](../games-src/nightrun/BALANCE-W290.md)).
- Shake only for big events: at most 1.5 % of the short side, at most 10 % of the time. Idea, not measured ([industry notes](../games-src/nightrun/INDUSTRY-PLAYBOOK.md)).
- Under 3 flashes a second; reduced motion gets stills ([film skill](../.claude/skills/film-look/SKILL.md)).
- A wreck breaks into the parts it is built of; dust, no fireball (106 to 223 bricks) ([ten](3d-look/10-what-we-learned.md)).
- A boss attack shows a warning at least .5 s before it hurts. Idea, not measured ([industry notes](../games-src/nightrun/INDUSTRY-PLAYBOOK.md)).

### Timing
- Dice tumble up to 1 s, then rest until used; a piece or card moves in .4 to .8 s ([PM 5](../games-src/PLAYBOOK-MISTAKES.md)).
- The rival's move: point, move, say it in one line, rest 1.5 s or more. A tap hurries it. Owner: "human can not track" ([PM 4.5](../games-src/PLAYBOOK-MISTAKES.md)).
- One event at a time, also small gains and losses ([PM 4.4](../games-src/PLAYBOOK-MISTAKES.md)).
- After I pass, all remaining rival moves take 10 s at most, with "Show again" ([PM 4.5](../games-src/PLAYBOOK-MISTAKES.md)).
- Things travel, tumble and turn over; nothing teleports ([PM 4.3](../games-src/PLAYBOOK-MISTAKES.md)).
- Animations obey the speed and reduce-motion settings (`GX.animMs`) ([shared kit](../games-src/shell/GX-KIT.md)).

### Sound and buzz
- Every big thing has weight, dust, light, sound and a reaction from others ([PM 4.14](../games-src/PLAYBOOK-MISTAKES.md)).
- Table sounds (dice, card slide, token clack, wood knock), with mute ([table spec](../games-src/TABLETOP-SPEC.md)).
- Start audio on the first press; separate music and effect levels; short phone buzz if the setting is on ([fun skill](../.claude/skills/fun-game-design/SKILL.md), [shared kit](../games-src/shell/GX-KIT.md)).
- How close sound must be to the picture: idea, not tried.

## Seen in our games
- Too fast to follow came back after three "PASS" checks ([PM 1](../games-src/PLAYBOOK-MISTAKES.md)).
- Nightrun weight round 1 exists behind `?act=1`, off until the owner says yes (28 Dec, [ten](3d-look/10-what-we-learned.md)).
- A hidden rule ate presses and the new effect was faint, so buttons looked dead ([ten](3d-look/10-what-we-learned.md)).
- Liked rival pacing to copy: onyx-atelier and short-fuse, by our review, not the owner ([PM 7](../games-src/PLAYBOOK-MISTAKES.md)).
- Every speed number here was measured in software, not on a real device ([ten](3d-look/10-what-we-learned.md)).

## Open
- Smear behind the play in flying or driving games: allowed in the newer trials page, "only in films" on the camera page. The newer line wins: behind the play only, never on pieces, shots or the road ahead ([ten](3d-look/10-what-we-learned.md)).
- Does a hit freeze help on a turn-based table?
- What do weight and sound feel like on the owner's phone?

Back to [start](START.md). Related: [Fun](fun.md), [Phone and screens](screens.md).
