# Stitchwise: the story of the journey

Words `journey-story.json`, scenes `src/journey-story.js`, looks `src/journey-story.css`. Same stage in both looks (Classic and Fabric).
Look at it: `?story=demo` (opening, stops 1 to 3), `?story=all`, `?story=s24:won,s30:won:close`, `?story=s07:lost`.

## Plug it in
- `STORY.play(stopId, 'before' | 'won' | 'lost', done, how)`: covers the screen, tap goes on, Skip and Escape end it, then `done()` runs once.
  `how` only for 'won': `'close'` (won by 5 or less), `'big'` (won by 20 or more), or nothing. An unknown stop calls `done()` at once.
- Play 'before' only the first time a stop is opened, not on every retry.
- The opening comes by itself before s01, the scenes between the regions before s07, s13, s19, s25, the ending after s30 is won.
  Alone: `STORY.play('open')`, `'r2'` to `'r5'`, `'end'`.
- `STORY.quilt(canvas, stopsDone)`: the growing quilt on your canvas (set its width and height in device px, best 6.4 : 5.4). `stopsDone` = list of stop ids, or a number.
- `STORY.block(stopId, px)`: one block as a canvas, for the stop on the map.

- On a slow phone the first `STORY.quilt` with more than five blocks takes about a second: draw it once, keep the canvas.

## Which rule the words speak of
The stops, their rivals and rules are in `journey.json`; one line of every 'before' scene names the rule (checked by reading, 22 Dec). Change a rule there = change its line here.
Regions: 1 the green s01-s06, 2 the wool hills s07-s12, 3 the harbour s13-s18, 4 the moth wood s19-s24, 5 the Grand Fair s25-s30.

| Stop | Rival | Rule for both |
|---|---|---|
| s01 Poppy's Kitchen | Dame Poppy | The plain game, nothing added. |
| s02 Tilly's Doorstep | Tilly | Both earn 2 extra buttons at every gold spot. |
| s03 The Closed Bridge | Marden | Both start with 12 buttons, not 5. |
| s04 Bram's Workshop | Bram Seam | Eight leather patches lie on the track, not five. |
| s05 Kite Hill | Hester Pinwheel | After every Advance the next patch in line blows away to the back. |
| s06 The Champion's Green | Granny Fernsby | Both quilts have a sewn corner before the first turn. |
| s07 The Sleepy Sheep | Sleepy Wat | Patches of 6 squares or more cost 2 buttons less. |
| s08 The Loom House | Odette Loom | An empty square standing alone costs 3 points more. |
| s09 Lady Mardella's Tea | Lady Mardella | Fill all four marked corners: 8 points. |
| s10 The Auction | Mr Gavel | Every patch costs 1 button more. |
| s11 The Post Road | Posy | Patches of 2 or 3 squares cost no buttons. |
| s12 Marguerite's Door | Marguerite | Three torn squares on both quilts can never be covered. |
| s13 The Leaky Boat | Captain Ivo | The boat is narrow: both quilts are 7 squares wide. |
| s14 The Customs House | Mrs Knott | A new patch must touch what is already sewn. |
| s15 The Forgotten Vest | Marden's mother | Pass space 26 and your marked squares, if still empty, are ruined. |
| s16 The Fish Stall | Coral | First to reach the end of the track gets 7 points. |
| s17 The Lighthouse | Tobias | Only 2 patches are for sale at a time. |
| s18 Only Marden | Marden | At the end every button of income is also 1 point. |
| s19 Luna's Moths | Lady Luna | Six squares are torn, and only leather patches can mend them. |
| s20 Two Heads, One Needle | Nip and Tuck | Both carry a thimble: once, a patch costs 3 less and takes 1 more time. |
| s21 The Mushroom Pot | Mushroom Bess | Every patch is half price, rounded up. |
| s22 The Silent Brother | Brother Hem | Only 4 gold spots are left on the track, not 9. |
| s23 The Queen's Purse | Tilly | Every full row, side to side, pays 3 buttons at once. |
| s24 What Is in the Basket | Aunt Wren | First to fill the marked heart gets 12 points, the second 4. |
| s25 The Tidy Gate | Sir Pleat | Every empty square costs 4 points, not 2. |
| s26 The Royal Oven | The Royal Baker | When the cake is done, so are you: the track ends at space 41. |
| s27 The Mirror Room | Mimi Mirror | As in a mirror: patches turn, but they never flip. |
| s28 The Judge's Table | Judge Plumb | The 7×7 ribbon is worth 14 points today, not 7. |
| s29 Nan's Own Piece | Marden | The quilt has a window: sew the marked frame around it, 10 points. |
| s30 The Glass Hall | Queen Aurelia | The quilt is nine blocks of 3×3: each full block is 3 points. |

## The question
**Why did Nan cut the famous quilt into thirty pieces?** Nan could say it, but sends you to ask: everybody tells you something else.
**The truth:** thirty people sewed it, everybody one piece. It won the golden ribbon, so it was to hang behind glass at the Grand Fair, and Wren's
daughter Aurelia, nine years old, was to live there with it. Wren cut it that night: no quilt, no leaving. Aurelia left anyway, with one piece. Nan took
the blame and sent the pieces round with a note: only for somebody who sits down and sews with you. So thirty people had to be visited, and come back.

## The five
| Who | Wants | Flaw | Speaks |
|---|---|---|---|
| You | the answer | cannot let go | short questions |
| Aunt Wren | her girl back | changes the subject | dry, "Look, a boat" |
| Marden, the rival | to belong again | too proud to say it | of himself by name, until he loses at s29 and says "I" |
| Tilly | a home | lies and sells everything | in prices; in the end "no charge" |
| Queen Aurelia | not to be alone | never forgives | short, cold, then nine years old |
With them: Duchess the goose. She says one word.

## Laid out early, paid back late
- Wren's scissors fall in the opening: she cut it (s24). The basket stays shut: the 24th piece (s24) and egg sandwiches for Aurelia, every year (s30).
- Marden walks into the cupboard in the opening: Nan's own piece was in there, he had it all along (s29).
- Posy (s11): somebody with a basket knocked at midnight. Tobias (s17): the one with the scissors was crying. Coral (s16): the Queen sleeps on a piece.
- Wren's piece (s24) holds a small hand that is cut off at the seam. The last piece (s30) is the girl it belongs to.
- Twist 1, s12: no gifts, everybody got their own work back. Twist 2, s24: it was Wren.

## Checks
`node story-test.js` (every scene at 402x724 and 2048x1146, both looks, reduced motion, weight). `proof/story/`: sheet.jpg (opening, stops 1 to 3), all.jpg (all stops, phone), quilt.jpg.
Pictures: `node story-shoot.js <dir> 402x724 demo`.
