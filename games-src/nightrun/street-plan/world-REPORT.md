# WORLD: the street "zeil" without enemies, 28 Dec
Look at it: `?street=new` (3D look and classic). Pictures: `world-places.jpg` (nine places, before and after, both looks, 1100x620), `world-phone.jpg` (402x670; first picture = before).
Files: `parts/street/world-new.js` (layout, both looks), `film/street-world.js` (kerb, floor, background of the 3D look). Hook lines: `purefoot.js`, `street-game.js`, `street.js`, `build.py`.

## Thing, its one job, its size in men
| Thing | Its one job | High x wide |
|---|---|---|
| wooden crate / stack | hide behind it (SHOPS, STATION) | .6 x .76 / 1.1 x 1.17 |
| waste bin / big waste container | hide (GARAGE) | .6 x .40 / .8 x 1.0 |
| striped barrier | hide (BUILDING SITE) | .62 x .71 |
| plastic box / stack | hide (FOOD MARKET, CROSSING) | .58 x .74 / 1.05 x .83 |
| ticket machine | hide (CROSSING) | 1.1 x .70 |
| drinks machine | hide (FOOD MARKET, STATION) | 1.15 x .97 |
| red barrel | explodes; nothing else is red | .56 x .42 |
| gold crate (2 in the street) | shoot it open, something is in it | .6 x .76 |
| ammo and other pick-ups | take it: bobs, light on the ground, its word above | .3 |
| board | says where one is (SHOPS ... STATION) | 2.15 * |
| lamp post | light on the pavement | 2.2 * |
| parked taxi (landed, no flames) | GARAGE, CROSSING | 1.5 x 3.7 * |
| steel door 1.2, banner 2.1, billboard 2.1, mast 2.3, warning lamp .55, vertical sign 1.25, advert 1.5, steam .9, parcel drone .4 | background only: make the places different | * |

\* behind the kerb: drawn at .64 of this because it stands further away, darker and greyer. All of it is the owner's art; only the boards are drawn by code.

## Changed on purpose
- **Hit boxes.** Pictures are drawn about three times larger than the units shots fly in, so a box was only about a third as wide as its picture. Now both are the same. Damage and hit points per kind are untouched, but there are 29 things instead of 30, in other places, and cover is wider.
- The old taxi and the neon sign one could shoot are now background; two containers with together the same hit points stand there.
- The places keep the six old sections, so the 3D street changes its houses and light with them.

## Checked
- `qa/world-test.js`: all passed (both looks, laptop and phone): picture and box within 10 percent, feet on the ground, nothing stands in another thing, walk from start to station (33 s without enemies).
- With enemies, a simple player with endless hearts, three runs: the boss comes at 157 s as before; hits taken 76 in total, before 70. Too few runs to call the balance equal.
- Without the switch: 40 s of play with the same dice are identical to the code before; the pictures differ only as much as the old ones differ from each other (random rain).
- Time for one 3D picture, software only: laptop 369 -> 329 ms, phone 121 -> 101 ms. Not measured on a real graphics card.

## Still weak (own look, no stranger has seen it)
- Enemy shots can now be stopped by cover much more often: must be measured with the new enemies.
- The hearts panel covers a board while one walks past it; on the phone boards hang lower, and the hero still hides what is right behind him.
- The drinks machine is still the brightest thing in its place. The wooden crates have some pink light in the owner's picture, close to the colour of enemy shots.
- In the 3D look the nonsense shop names are dim but still readable.
- At the boundary between two places the houses change hard in the classic look.
- The boss fight was not looked at in the new street.
