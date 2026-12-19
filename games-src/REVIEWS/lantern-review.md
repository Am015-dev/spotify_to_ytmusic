# Lantern Dive: independent review, 2026-12-19 15:28 UTC

Build md5 07baf63b6cf79d182d9153848a5c109e (fresh `python3 build.py`), served next to the deployed `media/`, `models/`, `music/`.
Played with real taps at 390x763, 375x553 (touch) and 1366x768: title, lesson picker, lesson 1 (right and wrong), Free play
dive 3 to the end at every size (jobs, signal/Ready, tricks incl. AI turns), Rules panel, end screens (one loss, two wins). 0 JS errors.

**Verdict: FAIL** (deploy bar is 7 on every row; challenge, looks, layout, motion, pc and consistency are under 7).

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | Lessons teach one rule each with a recap ("Highest of the colour led wins: the Kelp 9."); coach dialog states the goal. At 375x553 the turn line is cut to "Lea o..." / "You t...". |
| decisions | 7 | Taking jobs, signals, flare and which card to give up are real cooperative choices. |
| challenge | 5 | A naive bot (takes the first job, always plays the last legal card) won 2 of 3 dives at difficulty 4 (375x553 and PC). |
| rules | 8 | Rules panel is complete and plain; every lesson ends with a one-line rule. |
| stability | 8 | 3 full dives + lesson, real card taps, 0 errors. Served without the deploy assets every image 404s (alt text shows on title). |
| looks | 6 | Title and end art are lovely. Card faces are a tiny icon in a dark box, number in a corner; rules panel puts black slabs on parchment. |
| layout | 5 | See defects 1-3: squashed hand on small phone, clipped chips, lesson card over the table, 6 top-bar buttons. |
| motion | 6 | Cards slide to the table, "Thinking..." chip, dashed target slot. Nothing beyond that seen. |
| pc | 6 | Real layout but the table is a huge empty box, opponents are small chips on the left edge, hand cards end 4px from the screen bottom. |
| consistency | 6 | Gold art buttons, parchment buttons, flat blue segments and black rule slabs side by side; setup screen makes "Lessons" the primary, not "Start the dive". |

## Top 5 defects (where)
1. **375x553 hand**: all 10 cards in one overlapping row, 62px tall; numbers and suits barely readable; a "Nerea" name tag floats over the hand
   (shot 375x553_clip2_clip.png, 375x553_g_turn0_1.png).
2. **Top bar has 6 buttons** (Hints, Jobs, Log, Rules, Lessons, Menu) on phone and PC (UI-BAR rule 4: max 5); at 375 wide it crushes the turn line to "Lea o...".
3. **Clipped / covering text**: Sumi's job chip "Lead no Coral/Kel" cut at 390x763 (390x763_g_dec_assign_2.png); lesson card sits on the trick area
   instead of next to its target (390x763_les_02lead.png, rule 10).
4. **Setup screen primary is wrong**: Free play setup shows gold "Lessons" as the big button and "Start the dive" as a plain row; dive summary is
   said twice (card + row) (390x763_fp_10setup.png). Title also shows a 9-portrait roster (rule 7).
5. **Challenge**: a no-thought bot wins most dives at difficulty 4; also the end screen repeats the failure ("Win exactly two tricks." in the
   body and again in the job list) (390x763_g_90end.png). Rules panel: numbered black slabs with near-invisible numerals (390x763_rules_30rules.png).

Smaller: PC table is mostly empty space; after trick 1 the line says "You lead" while Bram's name is highlighted (390x763_g_ai_turn.png).
Screenshots: reviewer scratchpad `shots/` (names above).
