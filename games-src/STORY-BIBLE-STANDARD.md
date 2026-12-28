# Story bible standard (every game fills this in)

Why: the audit (../knowledge/archive/STORY-AUDIT.md) found silent heroes, rules lessons in costume, no reversals, stock phrases. This file is the bar.
A story worker (Opus) writes `<game>/STORY-BIBLE.md` from the template, then the story data, then runs `node scripts/story-lint.js <game>`.

## 1. The template (STORY-BIBLE.md, one page)
1. **Hook** (title screen, max 20 words). Someone, wants something, against someone. "A cook's boy has to carry a crown that freezes
   his hands to the one mountain that can melt it."
2. **World in 5 facts.** Each one a thing you could draw or a rule the game uses. No dates, no "ancient".
3. **Cast, 4-6 people.** Per person: *want* (a thing, not a feeling), *fear*, *voice* (how the sentences sound) with one sample line,
   *secret* (pays off later). At least two cast members want opposite things and say so.
4. **Antagonist** with a reason the player half agrees with, said in one line by the antagonist. A want, not "evil".
5. **Arc in 3 acts.** Act 1 sets the want. **Midpoint reversal**: a fact that changes what the goal means (not just a bigger enemy).
   Act 3 pays it off. **Ending**: what changed, who paid, the motif comes back.
6. **Motif**: one recurring object the player can count or see (Hobb's candles). It appears in 6+ scenes and in the ending.
7. **Tone**: three words and one "never" (e.g. dry, warm, cold-weather; never grand).
8. **10 sample lines per main voice** in the bible, so later writers match the voice.
9. **Scenario cards**, one per chapter (see 3). A chapter has a story reason or it gets cut.

## 2. Anti-slop checklist (20 points; story-lint.js checks the starred ones)
1. * Banned words: ancient, whisper(s), echo(es), shadow(s) stir, darkness rises, destiny, fate, chosen one, prophecy, realm, tapestry,
   testament, beacon of hope, "a hundred/thousand years", "since time began", "little did", "for now", "and so it begins".
2. * No "not X but Y" / "not X, Y" rhetorical pairs. 3. * No triplet lists of abstractions ("blood, fire and steel").
4. * Max 25 words per line (phone). Briefings 40-60 words. Outros 40-60 words across their lines.
5. * No line praises the player alone ("Well held.", "Textbook."). An outro must change something: a cost, a callback, a new problem.
6. * No rule explanations in story lines (dice, points, cards). Rules live in help/tutor. Name the goal through the story instead.
7. Concrete nouns: a place on the map, an object, a number, a food. Every briefing names at least one map place.
8. Every speaker wants something in the scene. If you delete the speaker and nothing is lost, delete the speaker.
9. Characters disagree with each other at least once per act, on screen.
10. Voices differ: cover the names and you can still tell who speaks (length, words, habits).
11. The antagonist gets lines that are right, at least twice.
12. No lore dumps: one new fact per scene, max.
13. Jokes allowed and wanted: one dry line per chapter is the target.
14. No stacked adjectives (max one adjective per noun).
15. Read-aloud test: read every line aloud at speaking speed. If you run out of breath or wince, cut it.
16. Every rule twist has a story cause written next to it ("the walls are thin because Vael sold the stone").
17. Choices: both options are defensible; the consequence comes back later as a visible line ("Because you spared the herald").
18. Recurring names: check `games-src/NAMES-REGISTRY.md` (shelf-wide). No name used in another game, no near-duplicates.
19. No new proper nouns without a reason; reuse map names.
20. Never name a published game, publisher, designer, author or franchise, and do not retell a famous plot in new clothes.

## 3. Scenario card (one per chapter)
| Field | Rule |
|---|---|
| objective | the chapter goal as the game checks it (do not change rules for story) |
| story reason | why these people want this now, one sentence |
| rule twist | the setup change, and its cause in the story |
| beat | 2-3 lines, each a speaker + one line (story beat card) |
| brief | 40-60 words, read-aloud tested, names a place, ends on the goal |
| outro | 40-60 words over 1-3 lines; changes something |
| sum | one sentence for the journal ("The story so far") |
| choice (optional) | question + two options, each with flag effects (rules ops and/or story echo lines) |
| echo (optional) | lines shown only if an earlier flag is set, tagged "Because you ..." |

## 4. Delivery format (what the shell story kit plays)
Story lives in the game's `campaign.json` (the GXC kit reads it). Extra fields are ignored by the kit and used by the game's story layer.
```json
{ "story": { "hook": "...", "motif": "Hobb's candles",
    "opening": [ { "who": "narrator", "text": "...", "bg": "open-1" } ],
    "acts": { "2": [ { "who": "orrin", "text": "...", "bg": "act2" } ] },
    "ending": [ { "who": "hobb", "text": "...", "bg": "end-1" } ] },
  "cast": { "orrin": { "name": "Orrin", "icon": "staff", "color": "#4d5b6b", "portrait": "p-orrin",
                       "want": "...", "fear": "...", "voice": "...", "line": "sample line" } },
  "chapters": [ { "id": "c26", "intro": [ {"who": "darian", "text": "..."} ], "brief": "40-60 words", "bg": "coast",
                  "outro": [ {"who": "orrin", "text": "..."} ], "sum": "one sentence",
                  "echo": [ {"f": "coal", "v": "a", "at": "intro", "who": "kestrel", "text": "...", "tag": "Because you let Ennet keep the coal"} ],
                  "choice": { "f": "confess", "q": "...", "a": ["label", "effect"], "b": ["label", "effect"] } } ] }
```
- `who` = a cast key or `narrator`. `bg` and `portrait` are **art slots**: the game loads `art/story/<slot>.webp` and falls back to a
  painted gradient + the cast icon when the file is missing. List every slot in `<game>/ASSET-SLOTS.md` so the owner can drop art in.
- The kit's `intro` stays 2-4 lines of max 110 characters (GXC.validate). Echo lines are injected at play time, never stored in `intro`.
- Gloamwar's story layer (`src/story.js`) is the reference player: beat cards, briefing card, journal, opening cutscene, act breaks.

## 5. Worked example (Gloamwar, chapter 30 "What Orrin Carried", id c26)
- **objective**: hold Brinemouth and Lampfield until the end of turn 14 (rival: Skarn of the Hosts).
- **story reason**: the night after the Voice told the bearers the north made the Crown, the Company will not move until Orrin explains.
- **rule twist**: a hold, not a march: the Company cannot leave Lampfield. Skarn's hired corsairs start in Sorrelcrag because the Voice
  told Skarn exactly where the Company stopped.
- **beat**: Darian: "Skarn's ships are in Sorrelcrag bay. Lampfield is the last harbour with a wall." / Orrin: "Hold it. I was born
  in Lampfield. I owe it a straight answer tonight."
- **brief** (57 words): "The Voice told the bearers the north made the Crown. Pell has not spoken since. The Company sits in Lampfield's
  lamp-house while Orrin tries to explain, and Skarn's corsairs land at Sorrelcrag to take the harbour from under them. Hold Brinemouth
  and Lampfield until the end of turn 14. Nobody leaves until the old man finishes."
- **outro** (51 words): Orrin: "I was eleven. Lord Hale paid me a silver penny to carry a cold box up a hot mountain." / Pell: "And you
  never asked what was in it?" / Orrin: "I asked. He said summer. He never said whose. I have been warm for forty years on it."
- **sum**: "At Lampfield Orrin admitted he carried the Crown into the Kiln as a boy, for Darian's grandfather."
- **choice** `confess`: "Pell holds the lantern out to Orrin." a: "Pell keeps carrying it" (story: Pell's hands stay white; Hobb notices
  in chapter 40). b: "Orrin carries it for a day" (story: Orrin's hands turn white; he says so at the Voice's chapter).
- **echo** later (c46, if b): Orrin: "My hands are still white from Lampfield. Fair price." tag "Because Orrin carried the lantern".
- **lint result**: no banned words, longest line 21 words, brief 57 words, outro 51 words, two speakers disagree (Pell vs Orrin).
