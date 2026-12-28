# What every enemy wants (round 2). In the code: `film/actor-act.js`, table `K` (numbers) and `intent` (what it does now)
"Before it shoots" shows only a tell the game already has; nothing was made longer or shorter. Everybody: turns its nose to me, is kicked back by its own shot, is pushed by a hit, is thrown along the last shot when it dies.

| Kind | What does it WANT? | How do I see that before it shoots? | What gives it away when it is hit? |
|---|---|---|---|
| `drone` | keep me busy from a distance; one of a pair pins me, its partner shuts the way out | lifts its nose and draws back; before a dive it turns its whole body to the spot | jerks, rolls; under half hull it turns its nose away from me |
| `charger` | ram me | lines up with me, nose exactly on my row, draws back | swings through, stays on its line |
| `flank` | get round me from above and below | turns in from its curve, short pull back | turns away, quick and nervous |
| `swarm` | be too many to aim at | hardly at all: a twitch of the nose, each at its own pace | thrown furthest of all, spins off |
| `kamikaze` | die on me | turns with its whole body and follows me until it locks | does not turn away, it only shakes |
| `einterceptor` | one hard dive through my place | freezes, nose on its dive line, draws back | shakes off its line of sight, comes back at once |
| `fk-diver` | drive me out of my corner | it IS the tell: comes down nose first | rocks across its fall |
| `fk-bait` | make me look at it and drop a mine behind | leans to me, slow | turns away to leave |
| `fk-crawler` | sweep the edge where I hide | nose slowly to me | rolls on its legs |
| `turret` | hold its place and shut a lane | barrel stays on me (the game's own aim), body draws back | heavy, late wobble |
| `gunship` | sit there and wear me down | whole heavy hull lifts and pulls back | gives way little, sways long, holds together before it breaks |
| `sniper` | one shot that counts | stands still, turned fully to me | flinches away; its own shot kicks it hardest |
| `shielder` | keep its shield between me and the others | leaves its broadside, nose up | takes it on the flank, hardly moves |
| `splitter` | be shot in the wrong moment | draws back like a drone | turns away, then breaks into small ones |
| `healer` | stay behind the others and mend them | it does not shoot; keeps its side to me | turns away first of all |
| `bomber` / `ebomber` | lay a row of bombs across my way | bomber: no tell in the game, only its slow pass; ebomber: lifts before the row falls | sinks and sways slowly |
| `minelayer` | leave the road behind it closed | no tell in the game, only its slow pass | sways, keeps its course |
| `carrier` / `ecarrier` | send others and stay far away | lifts its bow one beat before the launch | almost nothing, a long slow roll |
| `zdrn` / `efdrone` | swarm out of the carrier / circle it as a living shield | efdrone draws back for a beat; zdrn only comes | flies off like a leaf |
| `ecruiser` | own the screen | lifts its bow for a beat, three guns, one after the other | shudder without giving way |
| `mine` | wait until I am close | pulls together a little | bumped, rocks |
| `gate` | make me choose one gap | the game's own warning line | a tremble, stays |
| `gtank`, `gturret`, `gwalker` | shoot up at me from the road | short crouch, feet stay on the road | small jolt backwards, feet stay |
| BOSS `tresor-wart` | keep its vault shut | crouches back on its tracks | jolt; open: sits back and stays back |
| BOSS `sek-adler` | hunt me from above and call for help | throws its head up and draws back | staggers; open: head up, chest free |
| BOSS `bruecken-waechter` | not let me pass | braces backwards | jolt, feet stay |
| BOSS `flusskrake` | pull me in | lifts and draws back before it spits | sways long |
| BOSS `schranken-wart` | keep me before its barrier | draws back a little | shudders, comes back slowly |
| BOSS `zentral-ice` | wall me in | rears up, slowly | shudders, comes back slowly |
| BOSS `messe-waechter` | dazzle me | rears up | sways long |
| BOSS `kronos` | take my time and money | leans back like a fat man | sways long |
| BOSS `hoplite` | stand fast behind its shield | braces for the spear | jolt, feet stay |
| BOSS `talos` | crush me | leans back before the throw | jolt, feet stay |
| **my ship** | get through | leans BEFORE the turn, towards the finger, slower than anybody, rocks once when it stops | jolts back, rolls, at most 3 px off its place |

Every boss that loses a plate gets one big row in the hit list: stagger, sparks and lost plate come from it.
