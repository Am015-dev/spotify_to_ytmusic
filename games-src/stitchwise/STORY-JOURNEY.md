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
Made before `journey.json` was there. If a stop gets another rule, change only the line that names it (marked here); all other lines stay.
Regions: 1 the green s01-s06, 2 the wool hills s07-s12, 3 the harbour s13-s18, 4 the moth wood s19-s24, 5 the Grand Fair s25-s30.

| Stop, rival | Rule told (line of 'before') | Stop, rival | Rule told (line of 'before') |
|---|---|---|---|
| s01 Poppy | plain game | s16 Coral | plain, faster rival |
| s02 Tilly | patches with buttons pay (3) | s17 Tobias | you see only a few patches ahead (3) |
| s03 Marden | plain, first duel | s18 Marden, boss | plain, his best game |
| s04 Bram | free leather squares (4) | s19 Luna | torn squares (1, 3) |
| s05 Hester | the wind moves the patches on offer (1) | s20 Nip and Tuck | two sew against you (4) |
| s06 Fernsby, boss | she starts with a sewn corner (4) | s21 Bess | plain, winner eats first |
| s07 Wat | he takes big, slow patches (3) | s22 Hem | no hints |
| s08 Odette | she leaves no hole (3) | s23 Tilly | she starts with more buttons (4) |
| s09 Mardella | she moves first (3) | s24 Wren, boss | plain, strongest so far |
| s10 Gavel | every patch costs 1 more (3) | s25 Pleat | empty squares count double (3) |
| s11 Posy | quick, short patches (1) | s26 Baker | shorter time track (3) |
| s12 Marguerite, boss | torn squares (4) | s27 Mimi | plays as well as you (4) |
| s13 Ivo | he starts ahead (3) | s28 Plumb | the full 7x7 square counts more (3) |
| s14 Knott | several rules at once (3) | s29 Marden | plain, honest duel |
| s15 his mother | plain, friendly | s30 Aurelia, boss | plain, the best player |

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
