# Sunglaze: the story on one page

All words live in `journey.json` (stops, cast, endings). Rule: at most two short sentences before a stop and one after, also when you lose,
and what is told is what happens in that stop's rules.

**You** are an apprentice glazier. When you were seven, the great sun fell from the palace wall. **Your wish:** set its last tile.

**The five who stay to the end**
- **Mother Ochre**, your teacher. She keeps every tile you break, and she keeps a secret.
- **Tamsin**, your friend at the next bench, **the rival who changes**: greedy and cheerful, then jealous, then gone, then a spoiler in black who
  knows every rack you like, then back for one honest last game. Her way of playing changes with her.
- **Saffra**, keeper of the courtyard: proud, builds columns.
- **Garnet**, master of the guild: counts clean floors, bad at saying sorry.
- **Umbra** of the Black Kiln: takes what you need. She made the old sun, together with Ochre.

| Place | What happens | Where the rules tell it |
|---|---|---|
| 1 Courtyard | Saffra lets two apprentices tile her yard. You and Tamsin play for her sun when she looks away. | ledge = rows pay, swept floor = double, borrowed sun = token pays, gate = columns pay, boss Saffra builds columns |
| 2 Kiln Hall | Garnet watches you both; only one goes up. Stop 11: somebody began these walls long ago, and Ochre knows the hand. | three at the bench, five bells = five rounds, begun wall = same three tiles for all, boss Garnet pays clean floors |
| **The turn** | Garnet gives **you** the sun wall, won or lost. In the morning Tamsin's bench is empty. | after stop 12 |
| 3 Prism Garden | Tamsin works for Umbra now. Umbra tells why the old sun fell: Ochre heard a tile crack and said nothing. | prism light, Tamsin plays to spoil, two against you, boss Umbra's kiln burns every unfinished rack |
| 4 Sun Hall | The old drawing has no colours, so you decide. Garnet's letter brings Tamsin back, Umbra and Ochre share a cup. Then you and Tamsin play for the last tile. | bare wall = unmarked, letter = an order each, heart stone = middle tile, last game = the sun pattern pays |

**The ending depends on how you played**, in two ways, so there are four:
- Who won the last game: you set the last tile and Tamsin holds the ladder, or the other way round.
- How many tiles you broke on the way (the map counts them, best try per stop): the sun is whole, or Ochre mended it with your broken tiles and gold
  runs through the cracks. The sun on the palace is drawn that way. Neither is the bad ending.

Losing never blocks: every stop can be left behind with "Go on"; it is tiled in plain clay until you win it.
The lessons (`game/src/lessons.js`) are separate and unchanged. The old Story (10 chapters) and the 208 levels are gone; what a player had is converted.
