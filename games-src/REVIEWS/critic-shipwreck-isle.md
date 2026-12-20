# G3 vision critic: shipwreck-isle (staging build, ?dev=1)

Shots: desktop 2048x1146 title + plan-the-day; phone 390x763 title + plan-the-day (phone PNGs in this folder; desktop PNGs >200KB, not kept).
Limits: 3D map is skipped by the dev hook (GXDEV_FAST), so the island view is blank grey/dark: not judged. The "play 6 turns" dev driving failed ("no main button shown" from `press`), so "mid-game" = day 1 plan screen, no later turns seen. Build needed a local three.js (games-src/node_modules is missing in this container; symlink left untracked).

## Defects
1. desktop-title, high, shell/title layout: the card is left-aligned in a 1000px box on a 2048px blurred grey page. Title, Play button and rows hug the left; right ~40% of the card is empty. Wide-screen rule 8 not met. The title is small (~28px) and not a hero. Real game UI peeks at the top right behind the title (dark bar, cut-off icons, tan panel), so it looks broken.
2. desktop-title, med, title: Play button is only ~300px wide and left-aligned, not the one big primary action. "More ways to play", "Learn in 5 minutes", "Story chapters", "Play online" are four different button styles (full-width bar, outlined card, small chip, nested box). Breaks "one button style per role" (rule 3).
3. desktop-title, med: the Quick game rows have a different segmented style from "Learn" and "More ways" (Players 1-4 are tiny 40px squares). The title screen has no art or atmosphere at all.
4. phone-title, high, title: the red "Bug" tab covers the left edge of "Stranded Friend" (clipped to "tranded Friend"). Dev-only tab, but it overlaps content. Move it or hide it from players.
5. phone-title, med: the screen is a long scroll. "Play online with friends" is cut at the bottom edge with no cue that it scrolls. Scenario chips wrap onto two ragged rows.
6. phone-title, low: "Short, one tap at a time, no reading" is ~12px, under the 13px phone floor.
7. desktop-mid, high, board/dock: the right dock (~420px) holds 8+ stacked sections (pawn row, job grid, detail card, 2 empty dashed slots, resource panel, day strip, fire bar, character card), and the page below the fold. Rule 6 says the dock shows only the turn, one line, the main action and the last 3 events. Far too dense for a first-time player.
8. desktop-mid, high, board: the board area (~80% of the screen) is blank pale grey with three floating "Explore / Build" chips and no island, tokens or anything to tap. This may be the dev-hook skip, but the chips have no anchor, and a first-timer cannot tell what they point at.
9. desktop-mid, med, dock: the dashed "next slot" and "strike slot" boxes hold only tiny text and look like empty or broken placeholders. "2 more later", "1 pawn: 83% dice" and "2: sure" are jargon with no legend. The "Explore place 7" card repeats the chips on the board (rule 5: say it once).
10. desktop-mid, med, top bar: the top-left HUD (sun 1/12, bulb 3 eat 2, stack 2, heart 13, red tent) is icon-only with ~14px numbers. Nothing says what "eat 2" or the stack icon means. The top-right bar has 4 icons (light, tent, book, menu) with no labels. The glowing tent button in the HUD duplicates the tent icon on the right.
11. desktop-mid, low: the Bug tab at mid-left overlaps the board edge. The pawn names are 2-line 14px labels (Carpenter / Explore) and are small at 2048 wide.
12. phone-mid, high, board: the bottom sheet takes ~240px and holds only 6 pawn chips plus Plan it / Start day. The pawns cannot be inspected or moved from here (job grid not visible), so the plan cannot be changed without leaving. It is unclear what tapping a pawn does. The chips are 14px, two lines, tightly packed.
13. phone-mid, med: the info "i" button floats at the right of the turn banner, ~44px but low contrast. "All set. Start the day!" is clear, but the HUD pills have mixed shapes and radii, with the red tent chip in a different style.
14. phone-mid, med: the board chips ("Explore ✔ sure") are ~13px, dense, and sit over a dark void on phone. Zoom −/+/locate buttons are fine (~44px). The whole map area has nothing but chips here.
15. both mid, low: whose turn is clear ("YOUR TURN: PLAN THE DAY" orange pill), but nothing shows the other player (setup says 2 players) or the AI, or who the pawns belong to.

## Scores (1-10)
- Layout: desktop 4, phone 6
- Legibility: 6 (dark-on-parchment is fine; the HUD is icon-only, some text <13px)
- Clarity of state: 6 (the turn banner is good, jargon and density hurt)
- Feel: 4 (the title is flat, no art; map unjudged)
- Phone: 6

Verdict: not >= 7 on every row; no visual deploy. Biggest wins: centre and enlarge the title card, drop the Bug tab from player view, cut the dock to the rule-6 content.
