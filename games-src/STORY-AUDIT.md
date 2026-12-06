# Story audit (M1, 6 Dec 2026)

Owner: "The games should have a story... None has a solid storyline. Everything is AI sloppy."
Read-only pass over the story text each game actually ships (campaign.json, STORY.md, src/story*.js, scenario files).
Scores 0-10 each: **P**remise (a hook a stranger repeats), **C**ast (named people who want something, speak differently),
**A**rc (start, midpoint reversal, payoff), **S**takes (rule twists come from the story), spe**X**ificity, **T**one. Total /60.
The verdict: the owner is right. Best game scores 42/60, median about 27. Nothing passes the bar in STORY-BIBLE-STANDARD.md.

## Table, worst first
| # | Game (src) | P | C | A | S | X | T | Total | Story? | Worst lines (quoted) |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | via-tessera | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **none** | no narrative text at all, lessons are rule drills |
| 2 | meadowfold | 0 | 0 | 0 | 0 | 1 | 1 | 2 | **none** | only tutor lines ("Cards are your animals...") |
| 3 | ochre-horizon | 1 | 1 | 0 | 2 | 2 | 3 | 9 | **none** (3 two-line charters) | "You have 4 seasons to beat Greyline Holdings." |
| 4 | gloamwar | 2 | 2 | 2 | 3 | 2 | 4 | 15 | thin | "The lantern is lit. Time to walk." / "The coast is safe. For now." / "The Gloam Stirs" (title) |
| 5 | nebula-aces (xw) | 3 | 3 | 3 | 4 | 2 | 4 | 19 | thin | "The Dark Lord" (ch 10 title) / "Well flown, all of you." |
| 6 | vinegrave | 3 | 3 | 3 | 3 | 3 | 4 | 19 | thin | "The island hides a temple under a thousand vines." / "The island noticed." / Warden intro is "..." |
| 7 | redline-rally | 4 | 3 | 3 | 3 | 3 | 4 | 20 | thin | "One round down." / "Almost there." / "They will not wait for you." |
| 8 | emberclimb | 4 | 3 | 3 | 3 | 4 | 5 | 22 | near none | "The Tomb King has slept a thousand years. Wake him." / "I have sealed a hundred towers." |
| 9 | sands-of-qamar (ft) | 3 | 5 | 3 | 4 | 3 | 4 | 22 | Journey mode: **none** | "A court is won by whispers, not swords." / "Long may you reign." |
| 10 | sunglaze (azul) | 4 | 4 | 4 | 4 | 4 | 5 | 25 | thin | "My kiln sees every future." |
| 11 | hollowbough | 5 | 5 | 4 | 3 | 4 | 5 | 26 | thin | "grumbled on the hill for longer than the oak has stood" / "Frost comes for all of us." |
| 12 | rampart-and-vine (carc) | 4 | 5 | 4 | 4 | 4 | 5 | 26 | thin | "Garnet of Vinemoor. It has a ring to it." |
| 13 | tidewake | 4 | 4 | 3 | 5 | 5 | 5 | 26 | thin | "One lantern. The sea is patient." / "the water is cold, little lantern. Stay." |
| 14 | twin-thrones | 5 | 4 | 5 | 5 | 3 | 4 | 26 | yes | "Kneel before the only crown that matters." / "Knowledge is a crown." |
| 15 | stitchwise | 4 | 5 | 3 | 4 | 5 | 6 | 27 | thin | "I count better than you. Let us see." |
| 16 | thornbound | 4 | 5 | 4 | 5 | 4 | 5 | 27 | thin | "The Synod has dreamt your every move." / "since before your mother's mother" |
| 17 | wildmark | 5 | 5 | 5 | 4 | 4 | 5 | 28 | yes | "The valley remembers how to live." / "You read the market like birdsong." |
| 18 | cauldron-fair | 4 | 5 | 4 | 4 | 6 | 6 | 29 | thin | "The feathers never lie." / "Rare luck, that was. Very rare." |
| 19 | lantern-dive | 5 | 3 | 5 | 6 | 4 | 6 | 29 | yes | "Something down there is listening." / "Which signal will you trust today?" |
| 20 | perch-and-plume | 4 | 6 | 4 | 4 | 5 | 6 | 29 | thin | "The larches approve." / "Fair winds, naturalist." |
| 21 | mainhattan-overdrive (no src; read only) | 4 | 5 | 4 | 3 | 7 | 7 | 30 | near none | "Four flags? Cute. My crew will shut you down" |
| 22 | vale-of-banners | 5 | 5 | 4 | 5 | 5 | 6 | 30 | yes | "Everything has a price, steward." / "A fine first year." |
| 23 | doorkick-dungeon (munch) | 5 | 6 | 4 | 4 | 5 | 7 | 31 | yes | "Every year the doors open and heroes race to level 10." |
| 24 | onyx-atelier | 5 | 6 | 4 | 6 | 5 | 6 | 32 | yes | "the apprentice everyone whispers about" / "Guild Master. I always knew." |
| 25 | deep-signal | 6 | 4 | 7 | 4 | 5 | 6 | 32 | yes (50-entry log) | "The deep is listening, and it has been learning from us" |
| 26 | final-approach | 5 | 6 | 5 | 4 | 7 | 7 | 34 | yes | "A clear sky and a clean approach." / "Wheels down, flaps out. Textbook." |
| 27 | wickdeep | 6 | 6 | 6 | 6 | 5 | 5 | 34 | yes | "an abbey drowned a hundred years ago" / "(the books whisper your names)" / "I have eaten thousands." |
| 28 | crown-city-smash (kot) | 7 | 6 | 6 | 5 | 5 | 7 | 36 | yes | "patient as winter" / "Every roll you make, I have already read." |
| 29 | kaiten-kitchen (kaiten) | 5 | 7 | 5 | 5 | 7 | 7 | 36 | yes | "Every plate counted. Every plate mine." |
| 30 | shipwreck-isle (rc) | 6 | 4 | 7 | 8 | 6 | 6 | 37 | yes | "I have kept this island for a hundred years." / "The sea will remember you." / "Old, cold and certain." |
| 31 | short-fuse | 7 | 6 | 6 | 8 | 7 | 7 | 41 | yes | "Quill hums a ticking tune." |
| 32 | mainhattan-nightrun | 8 | 7 | 7 | 5 | 8 | 7 | 42 | yes (owner/orchestrator owns it) | "Gate has always been closed." / "You are the last item." |

Not in the repo (named in the brief, nothing to read): wildhaven, eternal-decks. Iron Meridian has only rules notes, not on the shelf.

**No story at all (3):** via-tessera, meadowfold, ochre-horizon. **Story only in a side mode:** sands-of-qamar (the main Journey mode has none),
emberclimb and mainhattan-overdrive (a rival ladder, not a story).

## Patterns across the shelf (why it reads as AI slop)
1. **Nobody wants anything.** The protagonist is almost always a silent "you" who wants the trophy (Golden Ladle, Golden Plate,
   Golden Boot, ribbon, banner, throne). Rivals want "to win". Only nightrun, short-fuse, shipwreck-isle and wickdeep give a person a reason.
2. **Act 1 is a rules tutorial in costume.** Intros explain mechanics ("Use Muster dice", "Fewer gaps, and Advance when you are short",
   "Silver only comes if you sell them"). Story text is spent on rules the help window already teaches.
3. **No midpoint reversal.** 25 of 32 games run straight from first rival to hardest rival. Only twin-thrones, deep-signal, shipwreck-isle,
   nightrun and wickdeep turn the story around, and twin-thrones reveals its twist only as a boss rule.
4. **Rule twists are bolted on.** Most twists are announced ("Special rule: ...") instead of caused ("Odile brings her own custard" in
   kaiten-kitchen and the Clockmaker's tricks in short-fuse are the models to copy).
5. **Stock phrases.** "a hundred years", "a thousand years", "whispers", "listening", "patient", "for now", "well played/flown/held",
   "the X remembers", "Something huge/down there", villain monologues in the same stern-proverb register in every game.
6. **Outros only praise the player.** "Well held." "Textbook." "A fine first year." Outros should change something: a cost, a callback, a hook.
7. **Recycled names across games.** Tamsin (sunglaze, vinegrave), Ysolde (thornbound, tidewake), Bram (lantern-dive, deep-signal, wildmark),
   Odile (kaiten, deep-signal), Hobb (gloamwar, wickdeep), Pell (gloamwar, final-approach), Quill (short-fuse, xw, thornbound, perch-and-plume),
   and "lantern" as the motif of six games (lantern-dive, tidewake, wickdeep, onyx, ochre, gloamwar). A shelf-wide name registry is needed.
8. **Gloamwar specifically:** the premise (carry a crown in a lantern to a far forge while a king hunts it) is a reskin of a famous story,
   the 15 cast members speak in the same two-word imperatives, the Ashen King has no reason, and 7 choices are stat bonuses with no story echo.

## What to keep (the models)
- short-fuse: every chapter rule is the villain's trick. kaiten-kitchen: the most distinct ensemble voices.
- shipwreck-isle: scenario rules that are the plot (15-wood pile, children who eat). nightrun: concrete places, a betrayal with a reason.
- mainhattan-overdrive's mission one-liners ("You beat Nikos! He is crying. He will eat more now."): the funniest text on the shelf.
