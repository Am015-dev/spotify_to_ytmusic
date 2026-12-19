# Crown City Smash tiny text final
1. Fixed: 2D map text (status line, rerolls left, card counts, card names, dice numbers, IN DOWNTOWN/YOU) now >= 12px on phone and >= 16px on PC; phone chip names no longer shrink under 12px; story "Chapter 1" kicker is 16px on PC.
2. Remaining: none flagged by the audit (tiny 0 phone, 0 pc). Note: crowncity-final2.md and kot/MODULES.md did not exist, so I worked from a fresh contact-sheet audit (36 phone / 34 pc tiny flags before). The `menu` cell still times out waiting for a roll turn (it did before this change); `cc-art` shows one 0px crown glyph flag (not strict).
3. Evidence: contact-sheet.js phone and pc --strict on a staged build: tiny 36->0 and 34->0 (lowcontrast 1->0), sheets read, nothing clipped or overlapping.
4. phone-check on the staged build: 6/6 scenarios ok, 0 errors.
5. Files: kot/art.js, kot/board.js, kot/playable.css. Not deployed, no visual baselines approved.
