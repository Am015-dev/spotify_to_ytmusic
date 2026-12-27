# Basileia: what the two last boxes change (written before the code, 23 Dec 2026)

The other boxes have their lists in `plans/box-*.md` and in `coverage.json`. Sources: BOOK = the text of the published rule book on a public rules site; PHOTO = a public photo of all 13 character cards,
of the corruption board and of the two dice, and a shop picture with two event cards; GUIDE = a public rules guide of 13 Nov 2026 for the siege box, made from the publisher's notes.
**ours** = the source says that something exists but its words or numbers cannot be read; we fill the gap and say so, here, in `coverage.json` and on the rules page. The key to real names stays outside the repository.

## x6 The five governors (`gov`)
| Base rule | What the box makes of it | Source |
|---|---|---|
| Set-up | Five governors stand on the map as one more strategos each: Dendropolis (Monks), Sideros (Smiths), Chrysopolis (Golden City), Hydrea (Anatol), Agrinia (Thrakans). Two crown tiles (1 and 2) go into the cup. | BOOK |
| Event cards | All 19 are in (read on the cards, 26 Dec): 6 replaced and 4 new for the Empire, 5 replaced and 4 new for the Court. With the fallen smithy the two cards of its missing governors stay. Facts: content/gov.json. | photo |
| Action dice | Each side has a governor's die, same faces as its others. It joins in the round after the first governor woke or the first dark warlord came, and stays while one of them lives. | BOOK |
| After the roll | A side whose pool holds that die puts one die away: that die, or a standard die. The Court goes first; it may not put away a standard Watch, but its governor's die even with the Watch. | BOOK |
| Watch box | The Court's governor's die is never laid into it before the roll. | BOOK |
| Lamps | A Lamp may change this die. Not in a round in which a governor's token was used. | BOOK |
| The Court's action | Instead of using a die, while the Empire still has one: with 2 or more Watch dice in the box, take one out. Draw as many tiles as Watch dice stay, 3 at most. Lay one face down on a governor who is neither awake nor lost, show and return the rest. Each governor once a round. | BOOK |
| Drawn tiles | Watch and special tiles are drawn again. A crown tile is laid open at once, counts 0 and ends the draw. No card changes these draws. | BOOK |
| A governor is lost | When the numbers on him reach his strength (Hydrea 2, Chrysopolis and Agrinia 3, Sideros and Dendropolis 4). The highest standard tile leaves the game, a reveal mark breaks a tie; the rest goes back. Level 0, no leadership, never moves, no battle removes him. | BOOK, PHOTO |
| What a lost one costs | No strategoi or cataphracts by dice: Sideros, Chrysopolis; no cataphracts: Dendropolis; neither in all of Anatol / the Thrakans. In a siege of Sideros, Chrysopolis or Dendropolis one more round for a skutatos, once a siege battle. Aspida taken by the Court is a stronghold of the Cult. Anatol: once a battle with its troops the Court gives up its card's effect and the Empire's is cancelled (end of the sentence hidden: ours). | PHOTO |
| Waking | A Levy die or any face of the governor's die, his nation active (Dendropolis: at war) and the place not taken: he goes to his city as a hero would and wakes. Hydrea's may wake in any free city or stronghold of the Empire he can reach. Tiles on him go back. He is a hero from now on: level and leadership 1, Dendropolis and Agrinia level 2 (hard to read). | BOOK, PHOTO |
| First gift | Sideros, Chrysopolis, Dendropolis: at war and at home a Levy die turns one skutatos beside him into a cataphract, also in a siege. Agrinia: leadership 3 in the first round of a battle. Hydrea: once a battle, with a unit of Anatol, he gives up your card's effect: the Court's card is cancelled. | PHOTO |
| Second gift, only with the governor's die (or its Any face) | Sideros, Levy: 1 skutatos or cataphract beside him, also in a siege, then 1 skutatos or strategos in another free place of the Smiths. Agrinia and Hydrea, Levy: 1 skutatos or strategos in each of two free places of the nation, and 1 beside him. Chrysopolis, Decree: draw or play a card, then draw one more. Dendropolis, Envoy: the relic walks and the Watch rolls 1 lower, or heroes walk 1 farther. | photo |
| Tokens | Waking gives his token. Once a game, before using the governor's die, it turns the die to the face of his second gift, used at once. | BOOK |
| Hidden tiles away | A hero of his nation, or one free to wake all, stands beside a governor when that nation wakes or steps toward war: one hidden tile, by chance, goes back. | BOOK |
| A lost governor away | The same hero beside him and an Envoy die. | BOOK |
| Champions | Three dark warlords, by a Levy die or any face but the Watch of the governor's die, beside an army with a unit of theirs. They walk like the Voice, bring no action die and do not help the lamplighter to rise. Throne: Smiths, Monks or Anatol at war, level 3, leadership 1. Corsairs: Golden City at war, 2 and 2. Cult: Thrakans at war or the relic revealed (then also in a free region at or next to it), 2 and 1. | photo |
| Battle cards | A warlord in the battle may give up your card's effect before the cards are shown. Corsairs: take 1 hit, +1 to your roll, +2 with No Rest (3). Throne: he does not lead, +1 to your rolls again, with Black Cloud the Empire's card is cancelled too (4). Cult: +1 to all dice of both armies, with Nobody Gives Way only to yours (3). | photo |
| The hunt | The warlord of the Cult beside the relic or next to it: +1 on the Watch's rolls again. | photo |
| 3 and 4 players | A nation's player wakes and uses its governor and calls its warlord. Both may free and heal. The two Court players take turns with corruption inside a round. | BOOK |
| With keepers or peoples | A used token, or the unused token of a fallen governor, goes to the Court: after the roll it may roll either governor's die again, once. Keepers' and peoples' dice are never put away. Watch dice laid by the warlord of despair do not count. Wretch tiles are drawn again. With the council: a free action of the Court plus a die calls a warlord early; heroes in their other form do not heal or free. A call to battle cannot be given up. | BOOK |
| With the fallen smithy | Sideros and Hydrea have no governor. | BOOK |
| With the seeing glass | The Queen's Banner works with an awake governor; The Glass of the Capital also when the one of Chrysopolis is lost. | PHOTO, BOOK |
| Contest rules | Open tiles; stop drawing early and keep the last; no tokens. A switch of its own (`contest`), off at first. | BOOK |

## x8 Towers and catapults (`siege`)
**Not offered (27 Dec):** all cards are read now, also the signs of the die and both sides of the tokens (content/siege.json). Still missing: what four signs of the die do, the Empire side of the tokens, what a lone catapult needs to hit. The code below stays so that old saves open; the two event cards are built.
| Base rule | What the box makes of it | Source |
|---|---|---|
| Raising troops | A Levy die of the Court raises an engine in a region where it besieges a stronghold: as the whole action, or as one half beside a skutatos or a Wraith. 6 towers, 6 catapults. | GUIDE |
| Units | Engines are no units: no strength, no losses, no march. They leave when the siege ends. | GUIDE |
| Strategoi roll again | Each tower: one miss more is rolled again in a storm, also without leaders. | GUIDE |
| One round more for a cataphract | A tower may be given up instead. | GUIDE |
| A storm ends | Each catapult there lays 1 despair marker, 5 in a region at most, 12 in all. They go when the siege ends. | GUIDE |
| A 1 always misses | In a later storm or a sortie the Court may spend a marker: a 1 becomes a 6. | GUIDE |
| Attack | A die that attacks may launch a catapult instead: it leaves, one battle die for each marker there, no cards, no answer. Its dice hit on 6 like every throw at walls, and the markers stay (both ours). | GUIDE |
| A battle card each round | The besieged Empire may start a brave deed instead: strategoi and heroes leave the army, one deed die for each leadership, 3 at most. Not rolled again, not counted for the limit of 5. It lasts to the end of this storm; from the next round on battle cards are played beside it. | GUIDE |
| Deed dice | Signs: hit, hit, hit with a sword, horn, broken helm, shield (PHOTO). The six faces in the code are ours and older: 2 hit, 2 save, 1 sacrifice, 1 nothing. Replace them when the meanings are known. | ours |
| Friendship tokens | Only in the base war or with the hidden peoples. Court side: draw an event card. Empire side: the ring of the company with two arrows, not confirmed. Not in the game. | PHOTO |
| Event cards | Two cards of the Court are replaced: up to 2 engines join the siege, then a storm. In its first round the Empire plays no battle card without a companion there and starts no brave deed. | PHOTO |

## x9 The masked rider (`rider`), a small set of 2 cards
Offered. In small.js. The event card brings a strategos of the Thrakans into an army with one of their units (also besieged); then this army may march or attack. If it attacks, one of these strategoi is the hero (level 2, leadership 1) until the battle ends: G.C.rider is a region only then. Facts: content/rider.json.
