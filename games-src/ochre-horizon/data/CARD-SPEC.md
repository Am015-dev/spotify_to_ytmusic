# Card data: the contract between data and engine

`deck.py` writes `cards.json` (208) and `corps.json` (12 + beginner). Function and numbers are the published ones (`node compare.js` must say
221 of 221), names and sentences are ours, rendered from the data. Never name the original game. Planet = **Ochre**, money = **credits** (`mc`).
Resources: `mc steel ti plant energy heat`. On cards: `microbe animal science fighter`. Tags: `building space science power earth jovian plant microbe
animal city`; a tag can stand twice on a card and then counts twice. `event` is implied by the type.

## Card
`id name type(auto|active|event) cost tags req play effect action res vp safe text`. Lasting = active: only these have `effect` / `action`.
`safe`: nobody may remove what lies on it. `vp`: number, or `{per, every=1, n=1}` with per = `res` (on this card), `tag`, `adjOcean`, `cityAdj`,
`citiesAll`, or `found` (n points once at least one resource lies here).

## Requirements (all must hold)
`temp / oxy / ocean {min|max}`, `tags {t:n}`, `prod {r:n}`, `greeneries:n` (mine), `citiesAll:n` (anybody's, off the map too).

## Ops
| op | fields | meaning |
|---|---|---|
| prod | r n slack? | own production; negative needs it (credits down to -5). `slack`: an effect of the same card gives that much back at once |
| gain / lose | r n | lose must be paid in full, after the card itself was paid. As action cost `pay:'ti'/'steel'`: that metal counts too, at its worth to me |
| rprod | r n | one player of my choice (me too) loses n in full; nobody can: card not playable. An own `prod` standing before it in the list counts |
| rres / steal | r n | up to n from another player who has some; steal: I get them |
| rcard | kind n | up to n of a kind from one card of another player |
| take | kind n | n of a kind from any card, mine too, onto this card; no card: not possible |
| temp oxy ocean tr | n | ocean `where:'land'`: on a free land space instead; ocean `flood:4`: afterwards I may take 4 credits off one owner of a tile beside it |
| trper | n per | rating per count |
| tile | t where mine? | t city / greenery / special. where: isolated, volcanic, noctis, offmap:m1/m2, ocean (a sea space, no other rule), bonus (space with steel or titanium), bonusOwn (same, next to my tile), nextToCity, nextToGreen, twoCities (next to 2+ cities). `mine`: +1 production of the metal on the space |
| draw | n | |
| look | n keep pay | see n cards, keep exactly `keep` (pay > 0: I may buy at that price each, or none), rest to the discard |
| addres | n to kind? | to: self, any (a card of mine of that kind), used (a card of mine that already holds something; none: card not playable), played (the card that set off the effect) |
| useres | n | take from this card |
| gainper / prodper | r n per div? | per: `tag:x` (mine, this card counts), `tagOthers:x`, `citiesAll`, `citiesPlanet` (not off the map), `events` (played by anybody) |
| choose | opts | one list; options that would do nothing are not offered while another one works |
| copyprod | | the production changes of one of my cards with a building tag (company too) once more; none possible: not playable |
| swap | what r to | what `prod` or `res`: any amount (at least 1) of r into `to`; none: not possible |
| iftags | tag n then other | |
| claim | | mark a free land space; only I may put a tile there |
| next | disc / slack | for the next card I play this generation only |
| reveal | tag do | top card to the discard; with the tag: do |
| cycle | | I may drop a card from hand to draw one |

## Effects
`disc n tag?`; `steelVal / tiVal n`; `reqSlack n`; `stdDisc n which`; `greenCost n`; `heatAsMc` (heat pays wherever credits are paid); `protect`
(others cannot remove my plants, animals, microbes); `onTag tag|[tags] do any? self? event?` (once per matching tag, tag 'event' = any event, `self`: its own
tags count, `event`: once per event with that tag, `any`: whoever plays it); `onTile t do any? planet?` (planet: not off the map; a city placed by the same card
counts); `onBonus do` (my tile covers a space with steel or titanium: once); `onStd do` (I buy a project, not selling); `onPay min do` (card or project with
that printed price or more).

## Actions
`[{cost:[ops], do:[ops], need?}]`, one of them, once a generation. `need:'raised'`: my rating went up this generation.

## Companies
`id name tags mc start effect action first`. `first`: ops that are my first action of the game; nothing else is allowed before.
