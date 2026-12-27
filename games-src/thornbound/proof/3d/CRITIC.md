# Thornbound, `?look=3d`: independent review

**Better than today's look: no, not as it is.** The land is pretty, but the normal game never shows it, and with the base box a cream cover lies on it for much of the time.

| | Score | Reason |
|---|---|---|
| Readable | 5 | Names and rewards are larger than today, but the cover hides places, heralds and cards; the score track is gone. |
| Beautiful | 7 | When it is free, 8: a bright land with a road, towers and cliffs. Under the cover, 3. |
| Feels like a game | 6 | Heralds walk to a place and cards stand like banners. Often you see neither. |
| Clear next step | 5 | "Place your Herald on a lit place", and no lit place can be seen for the first seconds. |
| Fits the style | 5 | A sunny picture book in the middle of a dark, painted table of thorns and candles. It fits the journey, not the game. |

## Hidden, cut, too small or confusing (today's look shows it well)
1. **"Play" never shows 3D.** `put()` in `kingdom3d.js` stops when `G.x` is set, that is when any extra is on, and Play starts with six on. The file is still downloaded and built. I had to choose "Base box only".
2. **The cream cover.** While a hint bubble or the pointing finger is up, a rule of the page fills the three regions with cream: `body:has(.gxh-bub.on, .gxt-bub, #finger:not([hidden])) .tbx-pan g[data-reg] rect`. It is stronger than the 3D file's "transparent". Buildings, cards, heralds and the lit rings disappear. I measured 1 to 6 seconds each time, and 61 of 86 phone pictures taken right after a tap were covered (a few of them by a window of the game). Hints are on by default, so new players see it most.
3. The score track around the board (0 to 35 and more) and the round shield "1/5" are gone. Points are only numbers in the bars above; how near a rival is to me is no longer seen.
4. Cards on the board are narrow standing strips; today a small card with its number and picture can be recognised. Only the number bubble remains.
5. Phone: name signs cover the feet of the buildings and the heralds.

## Where 3D is missing
- The normal game with extras (see 1).
- Lessons: there ("Bid"). Journey: flat map, the first game on it has the land.
- End screen: today's painted throne room. It is stronger than the 3D land; keep it.

## What I played
Real taps. First as offered: 3D never came, phone and laptop. Then base box only: phone 3D into round 3 of 5, laptop 3D into round 2, today's look round 1. No page error. Software renderer only: speed not judged.

Pictures: `critic-cover.jpg` (3D covered, 3D free, today), `critic-laptop.jpg` (3D above, today below).
