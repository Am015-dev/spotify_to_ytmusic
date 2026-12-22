// Writes CARDS.md from cards.js and data.js, so the list never differs from the game: node tools/cards-md.js
const fs = require('fs'), path = require('path'), W = require('../load.js')(), T = { C: 'character', A: 'army', M: 'muster' }, D = { DC: 'Empire, character deck', DS: 'Empire, strategy deck', GC: 'Night Court, character deck', GS: 'Night Court, strategy deck' };
const END = { mail: 'when used', axes: 'when used, or when both have left', horn: 'when used, or when he has left', staff: 'when used, or when he has left', lastgates: 'no Empire army at the last gates', vigil: 'the Court pays any die, 1 army and 1 character card', oldman: 'the Court pays any die, 1 army and 1 character card', sorrow: 'Relic declared in an Empire city or stronghold', crows: 'when used, or Relic declared in an Empire city or stronghold', thing: 'when used', seer: 'Empire: an Any die, or any die and a Lamp; or Hierax gone', tongue: 'the Thrakans awake, or Hierax gone', folly: 'siege over; Empire: an Any die, or any die with the lamplighter or the crowned ranger there', bribes: 'an Empire nation steps through an attack or a companion' };
// what our card with this number did before 22 Dec, by function: kept = same function now under a number of its own, new = it was missing
const KEPT = 'dc01 dc02 dc03 dc04 ds14 gc01 gc02 gc03 gc04 gc05 gc12 gs05'.split(' ');
const esc = s => String(s).replace(/\|/g, '/'), src = { A: 'public card list with full texts' };
let o = `# Basileia: the 96 event cards and the heroes, by function (written by tools/cards-md.js, do not edit by hand)

Every card does what the published card with the same number in the same deck does: condition, numbers, whether it stays, how it leaves, type, battle half and initiative number. Names, sentences and pictures are ours.
Which published card stands behind which line is kept outside the repository.

**Sources (22 Dec 2026).** A = a public list with the complete text of all 96 cards of the special edition of the game, whose texts a second fan site states to be nearly identical to those of the second edition. B = the published second edition
rule book (card timing, events, hunt, pictures of four character cards) and its official questions and answers (corrections to six cards are built in). C = a public one-page overview of all companions and minions of the second edition. D = the older official questions and answers.
All 96 cards: A, checked against B where B says something. **Not verified:** single words in which the second edition may differ from list A; no list of the second edition itself with all texts was open to us.
"Before" = our own card before 22 Dec: "had it" (same or nearly the same function, numbers corrected where needed), "missing" (the function did not exist in our game). ${KEPT.length} had it, ${96 - KEPT.length} were missing.

`;
for (const d of Object.keys(D)) {
  o += `## ${D[d]}\n\n| No | Our card | Type | What it does (condition first) | Stays; leaves when | Battle half: name, initiative, effect | Source | Before |\n|---|---|---|---|---|---|---|---|\n`;
  W.CARDS.filter(c => c.deck === d).forEach(c => { o += `| ${c.no} | ${esc(c.n)} | ${T[c.type]} | ${esc(c.text)} | ${c.tab ? 'yes; ' + END[c.tab] : 'no'} | ${c.cb.t}, ${c.cb.i}${W.CB[c.cb.op].i2 ? ' and ' + W.CB[c.cb.op].i2 : ''}: ${esc(c.cb.text)} | A | ${KEPT.includes(c.id) ? 'had it' : 'missing'} |\n`; }); o += '\n';
}
const H = [['orrin', 'with the Relic', 'B, C'], ['kestrel', 'with the Relic', 'B, C'], ['darian', 'with the Relic', 'C, D'], ['sylwen', 'with the Relic', 'C, D'], ['brokk', 'with the Relic', 'C, D'], ['pell', 'with the Relic', 'C, D'], ['hobb', 'with the Relic', 'C, D'], ['queen', 'an Any die, the ranger in Chrysopolis, Pharion or Halmyra held by the Empire; she is replaced', 'C, B'], ['kindled', 'an Any die, a minion is or was in play, the lamplighter has left the Relic or fallen: where he stands, or in the wood Psithyra or a stronghold of the Monks held by the Empire', 'B, C'], ['wretch', 'as soon as no companion is left beside the Relic', 'B, C'], ['vael', 'a Levy die, his Cult at war, Pyrgion held by the Court', 'C'], ['marshal', 'a Levy die, the Throne and at least one Empire nation at war: to any army with Throne troops; all Empire nations wake', 'B, C'], ['voice', 'a Levy die, the Relic on the Furnace Road or all five Empire nations at war: a Throne stronghold', 'C']];
o += `## Companions, upgrades, the last guide, minions\n\n| Who | Level | Leadership | Enters | As guide | On the map | Source |\n|---|---|---|---|---|---|---|\n`;
H.forEach(([c, e, s]) => { const x = W.CHARS[c]; o += `| ${x.n} | ${x.lv > 9 ? 'flies' : x.lv} | ${x.ld} | ${e} | ${x.guide || 'none'} | ${x.out || 'none'} | ${s} |\n`; });
o += `\nNot verified for the heroes: that a hill boy taken by the Watch comes back at once and not with a die later (C says "back into play as if just separated", the older D asks for a die).\n
## Watch tiles added by cards\n\n| Tile | Value | Stops the step | Reveals |\n|---|---|---|---|\n` + Object.values(W.HUNT_SPECIAL).map(t => `| ${t.n} | ${t.v === 'eye' ? 'the Watch' : t.v === 'die' ? 'a die' : t.v} | ${t.stop ? 'yes' : 'no'} | ${t.r ? 'yes' : 'no'} |`).join('\n') + `

## Pictures: empty slots for the owner's art\n
Each card has its own slot \`src/art/cards/own-<deck and number>.webp\` (200x120, for example \`own-dc19.webp\`); a file there always wins. Until then a card shows the best fitting older picture or a scene from the game's own drawing kit, no picture twice.
Drawn new for these functions on 22 Dec, first in line for real art: ` + W.CARDS.filter(c => c.art.slice(0, 2) === 'x-').map(c => `${c.id} ${c.n}`).join('; ') + `.

## Tests\n
\`node cards-test.js [DC|DS|GC|GS|CB]\` plays every card at least three times against numbers written in the test, and offers it where its condition does not hold; \`battle-cards-test.js\` fights every battle half on both sides; \`heroes-test.js\` checks this table's heroes; \`tools/cards-page.js\` plays every position on the real page with real taps.
`;
fs.writeFileSync(path.join(__dirname, '..', 'CARDS.md'), o); console.log('CARDS.md', o.length, 'bytes');
