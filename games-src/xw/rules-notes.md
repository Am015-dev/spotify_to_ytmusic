# Nebula Aces: rules notes

A browser adaptation of the mechanics of the original game (1st edition, 2012). Every name, ship design, card text and piece of art is original, for copyright reasons. The numbers and rules follow the 1st-edition game.

**Sources:**
- Ship, pilot, upgrade and damage-deck numbers come from an open-source data set (source kept in the private research repo).
- Template geometry comes from a 1e Tabletop Simulator mod and a Vassal module's code (sources kept in the private research repo).
- Rules text comes from a transcribed 1e rules summary.

The original publisher's official PDFs and the board-game catalogue site were blocked by the network proxy, so the rulebook wasn't read directly. Tags: **[confirmed]** means two sources agree; **[H]** means my interpretation; **[orig]** means an original design.

## Geometry [confirmed]
- **[G1] Play area:** 914 mm square. Bases are 40 mm (small) and 80 mm (large).
- **[G2] Range bands:** 100 mm each (range 1 = 0–100, 2 = 100–200, 3 = 200–300), measured closest point to closest point. For attacks, the distance is to the closest part of the target that lies inside the arc.
- **[G3] Templates:**
  - Straights are 40 mm × speed.
  - Banks are 45° arcs with centreline radius 80 / 130 / 180 mm.
  - Turns are 90° arcs with radius 35 / 62.5 / 90 mm.
  - A K-turn is the straight of the same speed, then a 180° rotation.
- **[G4] Moving along a template:** the rear-edge midpoint of the base follows the template centreline, with the heading tangent to it. That's how partial moves (backing up) are placed.
- **[R14] Firing arcs (1st edition):**
  - Small base: the lines start 2.95 mm inside the front corners and open to 80.9°.
  - Large base: 3.95 mm inside, 84.05°.
  - A turret covers 360°. An auxiliary arc adds the mirrored rear arc.
- **[G5] Barrel roll:** the speed-1 template against the side of the base, anywhere along it (Rules Reference wording).
  - Small base: the template's short end touches the side, so the centre moves 80 mm sideways and may slide up to ±10 mm fore/aft.
  - Large base: the template's long edge touches the side, so the centre moves 100 mm sideways, sliding up to ±20 mm. Large ships can barrel roll (only through Snap Roll in waves 1–3).
  - The ship stops at any whole millimetre along the side (a slider).

## Round [confirmed]
1. **Plan:** every ship's dial is set secretly. The computer never reads a human's dials. Hot-seat shows a pass-the-device screen between players.
2. **Activation:**
   - Ships go in ascending pilot skill; on a tie, the side with initiative goes first.
   - Each ship reveals and executes its maneuver: red gives 1 stress, green removes 1.
   - It then performs one action.
3. **Combat:**
   - Ships go in descending pilot skill, and each may attack once.
   - Ships with equal pilot skill fire simultaneously: a ship destroyed by an equal-skill attacker still fires.
4. **End:** unused focus and evade tokens are removed. Target locks and stress stay.
- **[R9] Initiative:** the side with fewer squad points has it. On a tie the second-named side has it (core rulebook; W391 fix, no die roll).
- **Winning:** destroy every enemy ship. If both sides' last ships are destroyed in the same round, the game is a draw [later rules reference].
- **Round limit:** 1e has none (tournaments use a clock). A safety cap of 100 rounds stops a game that can't end; it is then decided on points destroyed. No test game has come near it.
- **[T1] No round limit in any game started from Launch (12 Nov fix).** The first game used to stop after 8 rounds and break a tie on
  "more health left". Neither is in the rules: the base game is fought "until one player has destroyed all of the opponent's ships", and
  the tournament regulations use a clock, not a round count: "If time runs out before one player is eliminated, the player who has
  destroyed the most total squad points worth of ships wins; if both players destroyed the same number of squad points, the game is a
  draw" (summary of the first-edition tournament rules, early regulations; later editions broke ties with a dice roll-off). Health left
  is never a tiebreak. Now: fight to the end by default; **Options → Game length → Timed, 20 min** is the tournament approach as an
  option (time is checked at the end of a round, so the round in progress is finished; then points destroyed; a tie is a draw).

## Setup [27]
1. **Initiative** is settled first (above).
2. **Asteroids:** the players take turns placing the 6 asteroids, the initiative player first (tournament order; the core booklet has one fixed faction start). Each must be beyond range 2 of every edge and beyond range 1 of every other asteroid (tournament spacing rule).
   - A player puts each asteroid on any legal spot, turned any way (drag, turn, Place); the computer picks a random legal spot. Shapes are original irregular polygons 44–80 mm across **[orig]**.
3. **Deployment:** ships are placed one at a time in ascending pilot skill, the initiative player first on ties, each entirely within range 1 of its own edge.
   - A player may put a ship anywhere in the zone, facing any way. The computer uses evenly spaced spots and may turn up to 45° to miss a rock.

- **What the title starts (22 Dec):** "First game" is the learning duel (1 heavy fighter against 2 light fighters, no upgrades, normal start distance, Easy rival). "Play" is 100 points a side with ready squadrons [ours: which pilots] (4 against 7), 6 asteroids, start zones, Normal rival.
- **100-point games end (sim100.js, 200 games, Normal against Normal):** none unfinished; median 10 rounds, 90 % within 17, longest 23; wins 41.5 % Free Compact, 58.5 % Iron Armada.

## Maneuvers
- **[R4] Stress:** a stressed ship can't perform actions, not even free ones. If it reveals a red maneuver, the opponent picks any non-red maneuver on its dial: a human opponent is asked; the computer picks the one that is worst for that ship.
  - **Order at reveal [H]:** the ship's own "when you reveal" choices (bomb drop, bank switch, Navigator, Adrenaline Rush) come first, then the stressed-red check on the result. So a stressed ship can use Adrenaline Rush on a red maneuver, as the card is usually played.
  - **Maneuver colour:** cards that make maneuvers green (R2-type mech, Copilot Nib) apply first, then Engine Stutter makes turns red, then Adrenaline Rush makes red white **[H: order]**. The dial in the planning screen shows these effective colours.
- **[R5] Bumping:** a ship that would end overlapping another moves back along its template until it just touches, then skips its action. A bumped K-turn doesn't rotate. Touching ships can't attack each other.
- **[R6] Edge:** any part of the base outside the play area destroys the ship.
- **[R7] Asteroids:**
  - There are 6 asteroids, placed during setup (above).
  - If the template or the final base overlaps an asteroid, the ship skips its action and rolls one attack die for EACH asteroid touched, nearest to the start first [later rules reference]: a hit deals 1 damage, a crit deals 1 critical.
  - A ship whose base is on an asteroid can't attack.
  - An attack whose line crosses an asteroid is obstructed: +1 defence die.

## Combat [confirmed]
- **[R1] Attack die:** 3 hit, 1 crit, 2 focus, 2 blank. **[R2] Defence die:** 3 evade, 2 focus, 3 blank.
- **Range bonuses:** range 1 gives +1 attack die and range 3 gives +1 defence die, for primary weapons only.
- **Tokens:** focus turns every focus result into a hit (attack) or an evade (defence). An evade token adds one evade result. A target lock lets the attacker reroll any attack dice it chooses.
- **Rerolls:** the player chooses which dice to reroll (up to the card's limit), and a die can be rerolled only once per attack. A die changed by the Jamming Array can't be rerolled.
- **Cancelling:** evades cancel hits before crits.
- **[R12] Damage:** shields absorb first. Then hits are dealt face-down damage cards and crits face-up cards. A ship is destroyed when its damage reaches its hull (a *Hull Rupture* card counts 2).
- **Modifying the attack dice:** the defender modifies the attack dice first (Slippery, Jamming Array), then the attacker; then the defence dice are rolled and modified.
- **A hit:** an attack hits if at least one hit or crit is left after cancelling. An ion hit counts as a hit (it cancels its dice after dealing its damage), so gunners don't fire again after it and a Stealth Device is lost.
- **Destroyed ships:** a ship is destroyed as soon as its damage reaches its hull; its damage cards go to the discard pile and locks on it are removed.

## Damage deck (33 cards; names and texts are original [orig]; effects follow 1e)
- 7 × Hull Rupture (counts 2 damage).
- 2 each of:
  - Flash Blindness (the next attack's dice can't be modified);
  - Cockpit Fire (roll each combat phase; repairable);
  - Shattered Canopy (pilot skill 0 from the next round);
  - Engine Stutter (turns are red);
  - Sensor Blackout (no action-bar actions; repair roll);
  - Wounded Pilot (ignore the pilot ability and Talents);
  - Secondary Blast (roll at once);
  - Hull Breach (roll after each red maneuver);
  - Munitions Jam (lose a secondary weapon);
  - Buckled Frame (−1 agility; repair roll);
  - Concussed Pilot (1 damage after overlapping a ship or asteroid);
  - Thruster Flare (1 stress);
  - Weapon Glitch (−1 primary; repair roll).
- Each card has a Ship or Pilot trait, matching the original deck.

## Core set content (our names, 1e numbers)
- **Lancer heavy fighter:** 3 attack, 2 agility, 3 hull, 2 shields. Actions: focus and target lock. Its dial matches the heavy fighter's dial exactly.
- **Talon light fighter:** 2 attack, 3 agility, 3 hull, 0 shields. Actions: focus, barrel roll and evade.
- **Pilots:** 10, each keeping the original pilot skill, points and ability:
  - Kael Varro (8, 28): focus → evade when defending.
  - Tomas Brink (5, 25): friends at range 1 can't be attacked if the attacker could attack him. This is the 2012 wording, without the later once-per-game errata.
  - Ember Squadron Pilot (4, 23).
  - Cadet Pilot (2, 21).
  - "Knifepoint" (7, 17): +1 attack die at range 1.
  - "Hex" (6, 16): attackers can't spend focus or reroll.
  - "Nightjar" (5, 15): free focus after a green maneuver.
  - Onyx Squadron Pilot (4, 14).
  - Slate Squadron Pilot (3, 13).
  - Drill Wing Pilot (1, 12).
- **Upgrades:**
  - Plasma Torpedoes (4): attack 4 at range 2–3; needs and spends a target lock; one focus becomes a crit.
  - Mech "Tinker" (4): +1 shield after a green maneuver.
  - Mech "Juke" (3): action, +1 agility this round.
  - Iron Will (1): Pilot-trait crits are discarded.
  - Deadshot Focus (3): action; one focus becomes a crit and the others become hits.
- **Battle sizes:**
  - **Core duel:** the core-set learning battle, Kael Varro with torpedoes and Tinker (36 points) against "Knifepoint" and a Slate pilot (30 points).
  - **Skirmish 60** and **Standard 100:** random legal squadrons, with each unique name used at most once.

## Expansions: waves 1–3 (toggle on the start screen) [confirmed numbers; names, texts and ship designs are original]

**Ships (10 new classes; first-edition stats and dials):**
- **Wave 1:** Anvil assault bomber (2/1/5/3; focus, target lock) and Talon Prime (2/3/3/2; focus, target lock, barrel roll, evade). More Lancer and Talon pilots.
- **Wave 2:**
  - Needle interceptor (2/3/2/2; boost, evade).
  - Razor interceptor (3/3/3/0; barrel roll, boost, evade).
  - Longhaul freighter: large base, **360° primary turret**, 3/1/8/5. The generic pilot has 2/1/6/4.
  - Warden gunship: large base, **front and rear arcs**, 3/2/6/4.
- **Wave 3:**
  - Keel strike fighter (3/1/3/5).
  - Kestrel courier (1/2/4/1; a 5-column dial with no K-turn).
  - Talon Maul bomber (2/2/6/0).
  - Herald shuttle: large base, 3/1/5/5, with a red **full stop** (speed 0) maneuver.

**Pilots:** 47 more, 57 in all, each with its first-edition pilot skill, cost and ability.

**Upgrades:** 57 in all. They include:
- turrets, cannons, torpedoes and missiles (including the two-shot, splash, ion and uncancellable-hit weapons);
- quake charges, plasma bombs and contact mines;
- crew, systems, talents, mechs, 4 ship titles and 4 modifications.

Every ship has 1 modification slot; ships with a title card also get a title slot.

**Rules that come with them:**
- **Ion:** an ionised ship flies a white straight 1 instead of its dial, then acts and attacks as normal [rules reference card]. A large ship needs 2 ion tokens [R15].
- **Turrets and rear arcs** use the 1e arc shapes. The Warden gunship's rear (auxiliary) arc is for its primary weapon only; its cannons, missiles and torpedoes fire from the front arc. A turret ship's *firing arc* (for "Shiv") is its front arc. **Large bases:** 80 mm, same templates.
- **Bombs:** dropped behind the ship with the straight-1 template. Quake charges and plasma bombs detonate at the end of the Activation phase (range 1). A plasma bomb deals its faceup card straight to the ship, past its shields. A contact mine detonates when a base or template touches it (3 attack dice).
- **One of each action per round:** a ship can't perform the same action twice in a round, including free actions (a free focus, Wing Leader's or Lark Castellan's gift, Tarn Vessor's move, Snap Roll's barrel roll, Redline).
- **Target locks:** acquiring a lock replaces the old one. With Fire-Control Tech a ship keeps 2 (1 per enemy); a new lock replaces the older one **[H]**, and the tech's second lock on a different ship is optional. Brannoc Dale's friend and the Tracking Computer *acquire* locks (not an action), so stress doesn't stop them.
- **Unique characters:** a pilot and a crew card of the same character (three such characters in the original sets) share one name, so only one of them can be in a squadron.

**Every optional choice is the player's.** Human players are asked (through the same question mechanism the tests drive); the computer decides for its own ships with the heuristics in `ai.js`. That covers:
- reveal-time choices (Early Warning Sensors, bomb drops, Bram Voss's bank switch, Navigator, Adrenaline), the opponent's pick for a stressed ship, the Spotter's peek;
- which dice to reroll (target lock, Horace Venn, "Wailer", Krell Tavish, Iveth Sarn, Captain Joren, Flight Instructor) and which die Slippery forces;
- free actions (Nightjar, Lark Castellan and his chosen ship, Wing Leader's ship, Tarn Vessor, Redline), Snap Roll's lock removal;
- who gets a passed token or boost (Garrick Dray, Kellan Stroud, Colonel Varek, Quill Marren, Pack Tactics, Brannoc Dale and its lock), Juno Arlen's extra die, Captain Orrin taking a friend's stress;
- paying a lock cost with focus (Snapshot Eye), Fire-Control Tech's second lock, the Tracking Computer, Take the Heat, Inquisitor Vell, the gunners' bonus attack and its target, Varn Kessik's damage-card choice, Brakk, Munitions Jam's weapon, Mech "Scrapper".

**What is still interpreted or simplified [H]:**
- **Damage outside attacks** (asteroids, bombs, mines, fire, breach, blast, concussion, sabotage): the owner is asked exactly as for attacks (damage-test.js).
- **Captain Orrin:** a human is asked at the next safe point (after the maneuver, action, dice step or attack in which the stress arrived), not in the middle of dealing damage.
- **Sorin Vael** always takes the focus token: the card says "may", but there is no downside. Mech "Tinker" always recovers the shield for the same reason.
- **After-attack order:** automatic effects, then the second Swarm Missiles attack (against the same ship), then the Tracking Computer, Inquisitor Vell, Tarn Vessor's move, and last a gunner's bonus attack. With Swarm Missiles the optional after-attack effects are offered once, after the second attack.
- **Redline** is offered only in the ship's own action step, not after free actions granted at other times.
- **Wing Leader** chooses a friendly ship, and the chosen ship can't use Wing Leader itself (no chains).
- **Early Warning Sensors:** the computer never uses it (it keeps its action for after the move).
- **Tomas Brink** uses the 2012 wording, without the later once-per-game errata.

**Squad builder:** choose "Custom squads" to build both sides (100 points, unique names once, slots per pilot, title slots added by titles), or randomize. Lists are remembered in the browser.

## Missions (the three of the 2012 core rulebook, pages 21-24; missions.js, missions-test.js)
Source: the first-edition core rulebook, read page by page as a public PDF (22 Dec). Names are ours. A mission is won only by its objective.
With the printed squadrons the second faction has initiative; with chosen squadrons the lower total has it.
- **The Envoy** (escort). One Ember pilot against two Drill pilots. The shuttle (agility 2, hull 6; 6 shields too with 100 points) starts in the centre of its edge. At the
  start of every activation phase it may fly straight 2 or bank 1. Crits on it count as hits. Protect (action, within range 1): an evade token on it, one spent per attack, gone in the
  end phase. Both sides start within range 2. Won over the far edge, lost when destroyed. Each hunter lost is replaced by a Drill pilot in the end phase.
- **Broken Drive** (run). Kael with Iron Will against Nightjar and Knifepoint with Deadshot Focus. Hunters start within range 1 of either player's edge, the disabled ship
  beyond range 3 of both; hunters place six asteroids beyond range 1 of it and of each other. Speed 1 and 2 only until round 5; from then it wins over either player's edge.
- **Silent Relay** (raid). Ember with Plasma Torpedoes and Juke against Onyx with Iron Will and Slate. Satellites: one within range 3, one within range 2 (100 points: two and two), at range 2 or
  more from the side edges and range 2-3 of another. A raider on one (or touching a defender on one) scans it instead of attacking. A destroyed carrier returns its satellites to the supply.
  All scanned and a carrier over its own edge: raiders win. Every raider destroyed, or all satellites in the supply: defender wins. Each defender lost is replaced by a Cadet.
- **[H]** The shuttle's nose stands on the range 1 line; a satellite is a disc 40 mm across; the edge a ship leaves by is the one its base sticks out of furthest; the second and later satellites must each be in range of
  one already placed; a mission without a winner stops after 100 rounds.

## Gate A, 22 Dec: published / before / now
| Published | Before | Now | Source kind |
|---|---|---|---|
| Three core missions with own objectives | none | all three, printed or 100-point squadrons, either side | core rulebook PDF, p. 21-24 |
| Waves 1-3: 10 classes, 57 pilots, 57 upgrades with the core set | in, but off until Options | "All ships: 12 classes, 57 pilots" on the title, one tap; on by default | our data, counted by code |
| Two factions in these sets | a third, dead choice in the picker | gone | our data |
| Obstacles anywhere legal; ships anywhere in the zone, any facing | 25 and 9 spots, one facing | free, drag and turn | core rulebook p. 4, 20; rules reference |
| Barrel roll stops anywhere along the side | 5 steps a side | every millimetre | rules reference |
| Teams: each player plans and plays his own ships | one player a side | two partners a side on one screen (against the computer or two against two); not online, not three | core rulebook p. 19 |
| The owner resolves his own damage | computer decided outside attacks | owner is asked | core rulebook p. 16 |

## Not in this version
- Waves 4+ and their third faction, cloaking, epic ships; teams of three; teams online.

## Mission results, computer against computer (22 Dec, missions-sim.js, Normal; first number = faction 0)
688 games, none stuck, no error, no broken invariant.

| Battle | Printed squadrons | 100 points |
|---|---|---|
| Core duel / Standard | 67 : 33 (100 games, median 10 rounds) | 12 : 12 (24, 11) |
| The Envoy | 38 : 132 (170, 6) | 13 : 9 (22, 8) |
| Broken Drive | 119 : 51 (170, 5) | 4 : 18 (22, 3) |
| Silent Relay | 49 : 111 (160, 9) | 12 : 10 (22, 11) |

The printed missions are lopsided between two equal computers (the escort loses 78 %, the disabled ship escapes 70 %, the raiders win 69 %). The rules are left as printed.

## Computer players and balance (headless self-play)
- **Planning:** dials are secret, so each computer ship scores every maneuver on its dial against sampled guesses of the enemy's maneuvers. The score weighs expected damage dealt against damage received, plus penalties for asteroids, bumps, the board edge and stress.
  - Normal draws 6 samples per enemy.
  - Hard draws 14 samples and also looks one move further ahead.
  - Easy adds noise.
- **Tuning:** the planning weights were tuned with the gauntlet. Lowering the "fear of return fire" weight from 1.25 to 0.8, scaled down for tougher ships, stopped heavy fighters running from swarms.
- **Choices:** the computer makes every optional choice itself (`ai.js`): which dice to reroll (blanks, and focus it can't convert), who gets a passed token or lock (a friend with a shot that hasn't fired), Brakk (kept for a nasty crit or a killing blow), Captain Orrin (takes stress only while unstressed), Tarn Vessor's move (only if clearly safer), and so on. It uses a Spotter's peek when choosing its action.
- **Results after the rules fix pass (Normal vs Normal, 60 games each):**
  - **Core duel:** Free Compact 40, Iron Armada 20; 12.5 rounds on average (3–27). The pre-fix build gives 43–17 on the same test, so the heavy fighter's edge was already there. The "30–30" recorded earlier came from an older build and no longer holds.
  - **All expansions, Standard 100:** Compact 33, Armada 27; 11.4 rounds on average (4–18).
- **Hard vs Normal:** an older measurement (55%, not significant) was taken before the fix pass and has not been re-run.
- **Tests (fix pass):** 0 errors, 0 invariant violations and 0 stalls in both 60-game gauntlets. `cover.js` forced every pilot with an ability and every upgrade into computer battles with 0 errors. `coverh.js` played hot-seat games through `validMoves`/`performMove`, with every pilot and upgrade forced in, and got 0 errors and 0 rejected moves; every question type came up. `unit.js` has 27 targeted rule checks (including the effects the computer rarely triggers: Swarm Missiles, the Burst Missiles splash, Snapshot Eye, Krell Tavish, Major Rhane, Rapid Blaster, Saboteur). The DOM clicker (`trace.js`) played solo and hot-seat games (0 rejected), and Playwright games ran in Chromium at desktop and phone size with no console errors.
