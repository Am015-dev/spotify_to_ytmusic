# Wildhaven round 5: independent review (2026-12-19 UTC)

Review only. No game code changed. Build: `games-src/wildhaven/build.py` output (md5 `405df82f…`, 1,116,260 bytes), served locally.
Engines: Chromium phone 393x659 (touch, iPhone UA, `touchscreen.tap`) and Chromium PC 1366x768 (mouse). **WebKit is not installed in this
container**, so nothing here is proven on real iPhone Safari.

What was played (real taps, Quick game, 1 rival, `?fx=1`):
- PC, glow-following bot: a **full game to the result screen** in about 900 clicks. The rival won clearly (rival 50 appeal / 15 conservation vs bot 28 / 3), then a new game started. 0 page errors.
- Phone, glow-following bot: 1,320+ taps into round 3 (starting hand, "discard four", pens, sponsors, break "Closing time"). It never got stuck and had 0 errors.
- Phone and PC, 85% glow / 15% random: 1,500 taps each, 0 errors. The longest run of taps with no screen change was 7 (phone) and 40 (PC, card sheets opened and closed). The round 4 sheet loop is gone: "Put it back" shows for a picked card.
- Menu opened and closed mid-game. Result window (`?scn=wh-result`) checked at both sizes.
- Resize mid-game: 1912x936 > 1366x768 > 1024x700 > 768x1024 > 393x659 > 852x393 > 1912x936. No horizontal scroll and nothing off-screen. Text under the floor: 1 item, at 852x393 only.
- Contact sheets `wildhaven-phone-sheet.jpg` and `wildhaven-pc-sheet.jpg` (12 cells each, in `REVIEWS/wildhaven/`) have 0 flags. I looked at every cell.

## Scores (same rows as round4-review.md, 1-10, strict)

| Row | R4 | R5 | Why |
|---|---|---|---|
| Looks like a board game | 6 | **6** | The hex map, tracks and action cards look good. The card art is still mixed: cartoon/emoji animals (Pride Mane lion, Cavy, Curly Pig cube, Frost Den ice cube, Cloud Tapir is just a paw print) sit next to painted and sepia-engraving cards. Card detail sheets have a tall empty mint body (Scale Breeding Circle). |
| Readability | 6 | **7** | 0 tiny or low-contrast items in either sheet, and 16 px holds on PC. Turn lines are short and clear ("Build at strength 2"). The top player chips are still two bare numbers with no label. |
| Touch targets | 7 | **7** | The action cards, Keep/Choose and supply tiles are big. Phone hexes are small but work. |
| No overlap / clipping | 4 | **7** | The sheet trap is fixed and the PC X-token pill is inside its column. Small leftovers: phone X-tokens sit on the right end of the Conservation track, and on phone the card sheet's bottom row (★+6) starts at the sheet edge and needs a scroll. |
| Resize behaviour | 5 | **6** | Clean from 1912 down to 393. Phone landscape 852x393 fails: "Association" is clipped to "Associatio" by the II badge, and the hand is a tiny stacked fan at bottom right where no names show. |
| Rules fidelity | 8 | **8** | No change seen. Slot strength, X-tokens, pen sizes, card spaces on the map, the break and the two closing tracks all behave as before. |
| Fun | 5 | **6** | A game can now be finished, and the rival plays well (a weak player loses clearly). On phone, though, your hand is hidden behind the deck icon while you choose an action card, so the main decision is made blind. A Quick game is long (about 900 bot clicks). |

Average 6.7.

## Verdict
1. **NOT every row is ≥ 7:** Looks 6, Resize 6 and Fun 6 fail the deploy bar. Readability, Touch, Overlap and Rules pass.
2. The round 5 fix works: no stuck loop in 2,800+ phone taps, a full PC game reached the result screen, and there were 0 errors in any run.
3. Biggest remaining defect: mixed card art (emoji/cartoon vs painted vs engraving). Fix it in `art.js`: one style per card set, and no placeholder icons (paw, ice cube).
4. Next: phone landscape 852x393 (clipped "Association", unreadable hand fan) and, on phone, show the hand (names + costs) while the player chooses an action.
5. Re-check on real WebKit iPhone 15 before any deploy. Only Chromium was available here.
