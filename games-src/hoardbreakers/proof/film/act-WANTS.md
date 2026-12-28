# What everybody wants, how he shows it, what a blow does to him (worker ACT, 28 Dec)
Only how it looks: orders, dice and numbers are the game's. Data: `KIND`, `WHO`, `HERO` in `src/act3d.js`; `node act-test.js` checks that nobody is missing. Weight 0 = a scrap, 1 = a door.

## Monsters, by kind
|Kind|Weight|Wants|Shows it before the blow|The blow|When hit|Who|
|---|---|---|---|---|---|---|
|**thief**|0.15|A quick stab and away before you turn round|Ducks, creeps back a step, weaves from side to side|Shoots forward low, one short jab|Flies far, spins once, flutters|Tunnel Newt, Chief Skrit, Grubber Cutter, Runner Lizard, The Quiet Man, The Broker, Nobody in Particular, Bog Lizard, The Runner with the Orb, Corner Boy with a Walnut, Fernling, Runs on Two Legs, Fernling, Not Alive|
|**brute**|0.85|To flatten you|Leans far back, arms behind the head, goes still|Falls over you with the whole body, slow, then cannot stop|Hardly moves; folds at the waist, rocks once|Tusk Brute, Grub, The Forester, Patch, Grubber Foreman, Shaggy Lout, The Brothers Boulder, Corner Boy, Big Corner Boy, Knuckle's Cousin, Knuckle's Late Uncle, Big Knuckle|
|**archer**|0.25|Distance. Next to a hero it leans away|Draws back and stands dead still: the only one that does|A paper dart flies; the body kicks back|Light: thrown back, turns|Tusk Archer, Cinder Bones, Moor Spearling, Grubber Bowman, Feather Cloak, Laughing Archer, High Feather Cloak, Frog with a Blowpipe|
|**zealot**|0.3|To finish the verse before you reach it|Rises on its toes, sways, twists|Whips the upper half forward from where it stands|Folds in the middle, sways on|Red Hood, Mother Sallow, Doctor Thimble, Pale Conjurer, Grandmother Pale, Soot Hood, Burning Soot Hood|
|**soldier**|0.5|To hold the line and take your place|Half a step back, hardly a sway, straight as a rule|One straight thrust, back in line|Steps back stiffly, straightens up|Deep Digger, Skrit's Cousin, Captain Morrow, Old Soldier, Pale Fencer, Drill Soldier, Wet Boot, Deep Wet Boot, Pensioned Soldier, The Sergeant, Much Older Soldier, The Brother, Puffball with a Spear, Mossy Bones, Bones with a Label, The One with the Key, Large Puffball, The Thorn Chief|
|**snake**|0.3|Your ankle|Coils up, sways slowly, bent like a hook|The fastest of all: 0.08 s, uncoils over the whole distance|The coil opens, winds up again|Coal Viper, Sir Scorch, Tin Scorpion, The Scorpion, Hiccuping Newt, Knot, The Serpent Prince|
|**beast**|0.6|To land on you|Crouches, pushes forward, ears down|Leaps in an arc|Rolls over the shoulder, shakes itself|Cave Bear, Attic Spider, Moor Wolf, The Eight-Legged Clerk, The Ape That Stares, The Bear with a Beak|
|**frog**|0.12|To hit and be gone. Leans away from heroes|Crouches very low|A high quick arc|Weighs nothing: flies furthest|Dart Frog, The Quiet Frog|
|**ghost**|0.08|To go through you|Lifts off, leans back, turns|Swoops down and past|Blown back like smoke, drifts home|Murmur, The Man Without a Lamp, Cold Draught, The Humming Lady, A Bit of Dusk, The Sister|
|**floater**|0.35|To hang over you and look|Rises, sways as if under water|Sinks onto you, wraps round|Wobbles like jelly, long|Drift Jelly, Madame Blink, A Loose Gale, A Loose Flint, A Loose Cinder, A Loose Tide, The Gale, The Cinder, Dead Eyeball, The Hundred Eyes|
|**stone**|1|Nothing. You are in the way|Rises slowly in one piece|Drops|Does not bend, does not tear: rocks, chips fly. Misses ring on it|The Stone King, Gutter Gargoyle, Stone Coat, Heavy Stone Coat, The Flint, The Iron Pupil, Doorpost, The Door Guard, The Rolling Judge|
|**swarm**|0.05|All of you, at once|Cannot keep still, five times a second|Pours forward|Scatters|Ember Fiend, Cellar Rats, Ten Thousand Legs, Walking Walnut|
|**goo**|0.8|To have you inside|Leans back like a wave|Folds over you completely|Bends double, swings long|Old Gulp, Old Mould, Well Spirit, The Tide, Cold Porridge, The Marsh, The Floor Is Alive|
|**wing**|0.2|A dive and up again. Keeps off|Rises and tips|Swoops|Tumbles|Cinder Bat, Leather Wing, Hook-wing|
|**tool**|0.4|The straight way through|Hangs in the air, tip turned to you|Flies|Rings, does not bend|Loose Knife, Hot Knife, A Knife That Is Not There|
|**caster**|0.4|Room to finish. Leans away|Rises, bends back, twists|The spell is thrown with the upper half|Folds, loses the thread, straightens up|Kite Harrow, Aunt Mirre's Sister, The Host, Aunt Mirre, Professor Hush, The Silk Maid, Icicle Granny, The Wrong Teacher, The Mirror Pupil, The Teacher, The Pale Lady, The Locksmith|
|**dead**|0.55|Company|Head down, rocks slowly from side to side|Tips towards you as if it fell|Takes it, folds, comes back up|Grave Eater, Sleepwalker, Kasper, Turned, Slow Neighbour|
|**giant**|0.95|Its peace, and your gold|Breathes in: bends back slowly, longer than all others|Breathes out over you|A shudder, no step back|The Red One, Rattlewing, Moss Troll, Old Furnace, The Dim One, Blackwater over the Town, Blackwater|
|**still**|1|Nothing: a thing, not a somebody|Stands|-|Rocks|The Black Altar, The Red Gate, A Coffin, Kasper, The Jar with the Heart, The Machine, Only a Stone, They Hunt Together, The Crystal, Somebody Giggles, They Only March Past, The Screaming Mushroom, A Bag of Walnuts, He Is Back! Is He?, The Humming Stone, Somebody Made of Straw, Only a Tree, They Brought Friends, Somebody You Cannot See|

Every monster, besides: at its turn it starts and looks at its hero, a cold red light grows under its foot until the blow has landed (red is used for nothing else). Hit but not beaten it keeps an open tear, wider the more it has lost (villains and all with 2 or more hit points; not stone).

## Heroes
|Hero|Weight|Blow|Walk|A miss|Wants|Shows it before the blow|When hit|
|---|---|---|---|---|---|---|---|
|Berta|0.8|swing|stomp|blocks|To hit it once, properly|Hammer far back, whole body behind it|Stands like a door, folds a little|
|Anselm|0.55|swing|hop|blocks|That everybody gets home|Lifts the hammer as if it were a bell|Gives way, comes back|
|Isaude|0.75|slam|march|blocks|To stand in front|Rises in one piece, shield side first|Does not give way; blows ring|
|Fitch|0.12|stab|sneak|dodges|What is behind the monster|Ducks, creeps back, weaves|Flies, lands on the feet|
|Sefa|0.25|chant|glide|dodges|To see it work, from far away|On tiptoe, bent back, twisting|Folds like a letter|
|Oskar|0.85|swing|stomp|blocks|To the other side|Pole far back, slow|Rocks like a boat|
|Nela|0.5|chant|hop|blocks|Quiet|Straightens up, both hands|Gives way a little|
|Runa|0.3|shoot|sneak|dodges|One clean shot|Draws, stands still|Drops low|
|Pim|0.1|stab|scurry|dodges|Up and out|Cannot keep still|Flies furthest|
|Ulrich|0.45|chant|march|dodges|The right second|Winds himself up, twists|Stops, ticks on|
|Lisk|0.2|stab|scurry|dodges|An edge on everything|Weaves, fast|Spins|
|Hedda|0.35|leap|bound|dodges|To be up there first|Crouches|Rolls|
|Bodo|0.9|swing|stomp|blocks|To bend it|The longest swing of all|Nothing moves but the head|
|Grete|0.7|slap|hop|blocks|To pour it out over them|Leans back like a barrel|Sways long|
|Piet|0.1|shoot|bound|dodges|To be looked at|One light step back, throws|Turns with it|
|Valentin|0.4|stab|hop|dodges|To sell it|Half a step back|Holds on to the pack|
|Casimir|0.5|slam|march|blocks|That it is quiet by ten|Lifts the staff|Stands|
|Urs|0.9|slam|stomp|blocks|One good stroke|Rises, slow|Hums on|
|Thea|0.75|swing|stomp|blocks|To hear it fall|Leans far back|Stands like a trunk|
|Ambros|0.45|chant|drag|blocks|No sudden movement|Slow, hardly moves|Slow too|
|Silke|0.25|shoot|march|dodges|To point|Arm back, still|Steps aside|
|Florian|0.15|stab|hop|dodges|Not to be touched|Ducks behind the needle|Creases badly|
|Ottilie|0.3|chant|glide|dodges|To be proved right|Rises, twists|Blown back|
|Walburga|0.7|slam|march|blocks|Everybody in step|Lifts both arms|Keeps the beat|
|Konrad|0.65|lurch|drag|blocks|To finish the row|Leans on the spade, tips|Takes it as it comes|
|Lorenz|0.1|swoop|bound|dodges|Wind|Lifts off|Flutters longest|
|Agathe|0.95|swing|stomp|blocks|To put it down somewhere|The heaviest start of all|One nod|
|Till|0.3|stab|sneak|dodges|To be behind it|Low, still, then not|Drops to the ground|
|Gesine|0.5|shoot|slide|blocks|To keep it cold|Slides back, throws|Slides|
|Albrecht|0.15|swoop|glide|dodges|Up|Lifts off, sways|Drifts away and back|
|Moritz|0.35|chant|hop|dodges|That others do it. Keeps off|Hands high, twisting|Hangs in the strings|
|Barbara|0.8|slam|march|blocks|Nobody passes|Rises, drops the bar|Stands|
|Veit|0.4|lurch|hop|dodges|To pull it out with the root|Bends down, tips forward|Bends and comes up|

Every hero, besides: below 4 hit points he stands bent; he bends at the knees before he falls, and gets up hand over hand; treasure makes him jump twice.
