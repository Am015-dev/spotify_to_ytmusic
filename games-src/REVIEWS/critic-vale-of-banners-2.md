# Critic 2: Vale of Banners (at 357c01ee)

Played: title -> Play -> Start -> 4 turns by real clicks/taps at 402x724 (touch) and 2048x1146, staged build over http, plus
`?lesson=take`, `?scn=vb-result`, `?scn=vb-chain`. Single-context review (no second assessor, no detector run). Gentle rival.
Note for testers: the `--no-check` staged build has no `media/`, so copy `games/vale-of-banners/media` into
`.staging/vale-of-banners/` first, or keeps, buildings and pastures look like blank colour.

## Verdict: FAIL (2 HIGH)

| Row | PC 2048 | Phone 402 |
|---|---|---|
| Layout | 7 | 6 |
| Legibility | 6 | 6 |
| Clarity of state | 6 | 6 |
| Feel | 7 | 7 |
| Phone (overall) | - | 6 |
| Pacing | 4 | 4 |
| Board-game feel | 8 | 7 |

## HIGH
1. **Rival turn is too fast to follow.** Caption times in `#prompt` (100 ms sampling): "Azure takes a Mine from stall 3" 0.5-0.7 s,
   "builds a Mine on a 2" 0.1-0.2 s, "builds a Mine" 0.8 s, "+11 region full (1 size + 10 early)" 0.6-0.7 s, "sells goods" 0.3 s,
   "is done" 0.1 s. An 11-point swing is gone before it is read. The rival estate card (`#peek`) is half fade-in/out.
   Fix (`src/ui.js`): in `animMs` use k = 1 for the rival (not 0.55) unless `UI.quick`; give every rival caption a floor of 1200 ms
   (`Math.max(1200, readMs(text))`) before the next step; drop the "on a 2" / no-number double caption (keep one) and "is done".
   `feel.js rivalPeek`: hold `animMs(1400)` (now 650 x 0.55). Keep "tap to speed up" as the only fast path.
2. **Dimmed market is dark grey on dark.** Non-takeable tiles get `opacity:.6; grayscale(.45)` (`head.html`, `.gx-myturn` rule) and
   `.gx-selecting #mk{opacity:.45}` on top, over a dark painting. "Lore", "Beacon", "Keep" and the stall numbers cannot be read,
   yet the player needs them to plan the next die.
   Fix: never fade `.tlab` or the stall number. Fade only the tile art (`.hx{opacity:.6}`), keep labels cream `#f4ecd8` on solid
   `#1b140c`, remove the `#mk` opacity while selecting (the glow already marks targets), and lay a `rgba(20,14,8,.55)` fill on
   `.stall` so the painting does not show through.

## MED
3. PC lesson card "1/10 Take a tile" still sits top right over the dock (hides silver/workers), about 1500 px from the Beacon
   (open from critic G3). Fix: anchor it to the glowing stall tile with an arrow, as the phone bubble now does.
4. Phone: the estate auto-zoom cuts the board on both sides and at the top, and the "Fit" button covers a space. Fix:
   `phone.js autoZoom` only when a glowing space is under 40 px (cells are 52 px at 402 wide, so never here).
5. Phone: "Turn over", "Round N of 5" and "Azure's turn" cards cover the status strip and the Estate/Market tabs for 1-5 s, often
   while it is already your turn. Fix: put `#beat` and the turn banner over the board centre (`top:40%`), tap to dismiss.
6. Phone: a tutor bubble "Done. Both dice used. Tap End turn." with "Got it" appears in a Quick game. It repeats the dock line and
   is a pointless tap (UI-BAR 5 and 11). Fix: do not show it outside a lesson.
7. Both: "Lessons" is wider than its round button (top bar). Fix: pill shape with padding, or move it into Menu (phone has 6 items).
8. Phone: the rival card opens over the Market tab while the tab also auto-switches (estate -> market -> card). Three view changes
   in 1 s. Fix: during the rival turn do not switch tabs; show the card over whatever is open.

## LOW
- Result card: a stray ~12 px green image above "You win!" is the result art squeezed into `style:'height:8px'` (`ui.js:819`).
  Fix: height 90px with `background-size:contain`, or remove the node.
- PC: the right dock is cream and about 65% empty (about 17% of the screen, under the HIGH limit). Put the last 3 events there.
  The market column is small (tiles about 80 px) beside 200 px of empty backdrop under it; let it grow.
- PC `vb-chain`: the "Moot Hall" storage label sticks out past the dock's left edge. Fix: `max-width:100%` with ellipsis.
- Tile card repeats the type ("Mine / Mine", "Keep / Keep"). Hide the second line when it equals the name.
- Score chips jump the name to the top-left corner while highlighted. Keep the same layout in both states.
- With `media/` missing, the first wide frame pushed the estate off screen (bottom half cut). Set a fallback size for art slots.

## Fixed since G3
Phone star no longer covers the score chips and names show; dock line is one short sentence; storage labels no longer collide on
phone; phone lesson bubble touches the Beacon; tile card shows real art. Text is >= 13 px phone and >= 16 px PC at turn 1.

## Works well
Painted tiles on the estate make it read as a real board game; region outlines are clear; one-tap build with "1/4" badges and the
star hint; title and result screens are clean with one primary button.
