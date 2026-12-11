// Writes ART-MAP.md: every card, enemy, relic, hero, cast portrait and event mapped to a picture already in the repo, with x-of-y counts.
//   node art-map.js     (run after tools-art.py; fails if any id has no picture)
const fs = require('fs'), path = require('path'); const D = require('./src/data.js');
const MEDIA = path.join(__dirname, '..', '..', 'games', 'eternal-decks', 'media'), used = JSON.parse(fs.readFileSync(path.join(__dirname, 'art-used.json')));
const has = a => fs.existsSync(path.join(MEDIA, a + '.webp'));
const cats = [
  ['Cards', Object.values(D.CARDS).map(c => [c.id, c.name, c.art])],
  ['Enemies (incl. elites and bosses)', Object.values(D.ENEMIES).map(e => [e.id, e.name, e.art])],
  ['Relics', Object.values(D.RELICS).map(r => [r.id, r.name, r.art])],
  ['Heroes', Object.values(D.HEROES).map(h => [h.id, h.name, h.art])],
  ['Cast portraits', Object.keys(D.CAST).map(k => [k, D.CAST[k].name, D.CAST[k].art])],
  ['Events', D.EVENTS.map(e => [e.id, e.title, e.art])]];
let out = '# Eternal Decks art map\n\nEvery picture is art that already ships with other shelf games (no new art, no glyph or grey placeholders). `tools-art.py` copies them into `games/eternal-decks/media/` with a source prefix:\n' +
  '`dk-` Doorkick Dungeon (`games/doorkick-dungeon/cards`, `media`), `sa-` Sands of Qamar (`games/sands-of-qamar/media`), `sh-` Shipwreck Isle (`games/shipwreck-isle/media`). Owner art in `assets-inbox/eternal-decks` is not touched (none there yet); point an id at it to use it.\n\n## Proof: mapped of total (checked against the files, `node art-map.js`)\n| Category | Mapped | Unique pictures |\n|---|---|---|\n';
let bad = [];
cats.forEach(([n, list]) => { const ok = list.filter(x => has(x[2])); bad = bad.concat(list.filter(x => !has(x[2])).map(x => n + ':' + x[0])); out += `| ${n} | ${ok.length} of ${list.length} | ${new Set(list.map(x => x[2])).size} |\n`; });
const all = [].concat(...cats.map(c => c[1].map(x => x[2])));
out += `\nTotal distinct pictures used: ${new Set(all).size} (plus map, table and end scenes). Shared pictures: some cards reuse art (for example starter Strike/Guard art, tokens and curses share item art); every id still has a real painted picture.\n`;
out += '\n## Map nodes and screens\nFight = Cellar Rat portrait, Elite = Furious Flame, Rest = lantern, Shop = Sands coin icon, Event = Sands rules book, Chest = Doorkick treasure pile, Boss = the act boss portrait. Table: Doorkick vault stone. Music: Doorkick main and fight tracks.\n';
cats.forEach(([n, list]) => { out += `\n## ${n}\n| id | name | picture | source |\n|---|---|---|---|\n` + list.map(x => `| ${x[0]} | ${x[1]} | ${x[2]} | ${used[x[2]] || '?'} |`).join('\n') + '\n'; });
fs.writeFileSync(path.join(__dirname, 'ART-MAP.md'), out);
console.log(bad.length ? 'MISSING ' + bad.join(', ') : 'ART-MAP.md written, all mapped');
process.exit(bad.length ? 1 : 0);
