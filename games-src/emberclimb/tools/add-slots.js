// Gives every card, foe, relic, potion and event of the data an own empty art slot with a ready prompt: node tools/add-slots.js
// Only ADDS missing slots to assets.json (owner fields and older slots stay as they are) and rewrites the "Wave 4" list at the end of ASSETS.md.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), P = f => path.join(R, f);
const D = require(P('core.js')).D, raw = fs.readFileSync(P('assets.json'), 'utf8'), A = JSON.parse(raw), have = new Set(A.items.map(x => x.stem)), add = [];
const STYLE = A.items.find(x => x.stem === 'w-strike').prompt.split(' Card illustration')[0], WH = 'on a flat plain white background, one single object centred with generous margin, no ground shadow';
const HN = { w: 'warrior', s: 'rogue', a: 'automaton', m: 'monk', n: 'colourless', z: 'junk or Curse' };
const slot = (stem, kind, w, h, ratio, alpha, s, art, p) => { if (have.has(stem)) return; if (!art) throw Error('no art line for ' + stem); have.add(stem); add.push({ stem, kind, w, h, ratio, alpha, wave: 4, slot: s, prompt: STYLE + ' ' + p }); };
D.ORDER.forEach(id => { const c = D.CARDS[id]; if (c.rar === 'g') return; slot(id, 'card', 512, 384, '4:3', false, `Card art window (${c.name}, ${HN[c.hero] || c.hero})`, c.art, `Card illustration, wide 4:3, one dramatic focal subject: ${c.art}. Full bleed, no border, no frame.`); });
Object.entries(D.ENEMIES).forEach(([id, e]) => slot('enemy-' + id, 'portrait', 768, 768, '1:1', true, `Foe card, act ${e.act}: ${e.name}`, e.art, `Enemy creature portrait of ${e.art}, menacing facing the viewer, ${WH}.`));
Object.entries(D.RELICS).forEach(([id, r]) => slot('relic-' + id, 'token', 256, 256, '1:1', true, 'Relic icon: ' + r.name, r.art, `Game item icon of ${r.art}, ${WH}.`));
Object.entries(D.POTIONS).forEach(([id, r]) => slot('pot-' + id, 'token', 256, 256, '1:1', true, 'Potion belt and rewards: ' + r.name, r.art, `Game item icon of a potion: ${r.art}, ${WH}.`));
Object.entries(D.EVENTS).forEach(([id, e]) => slot('event-' + id, 'card', 512, 384, '4:3', false, 'Event screen picture: ' + e.name, e.art, `Wide 4:3 scene: ${e.art}. Full bleed, no border.`));
A.items.push(...add); fs.writeFileSync(P('assets.json'), JSON.stringify(A, null, 1) + '\n');
const w4 = A.items.filter(x => x.wave === 4), M = '<!-- wave 4: written by tools/add-slots.js -->', md = fs.readFileSync(P('ASSETS.md'), 'utf8').split(M)[0].trimEnd();
fs.writeFileSync(P('ASSETS.md'), md + `\n\n${M}\n## Wave 4: the full box (${w4.length} pictures, Dec 2026)\n\nUntil a slot gets its own picture the game shows the best fitting older one, turned and tinted. The full prompt of each slot is in \`assets.json\`.\n\n| stem | kind | size | alpha | slot |\n|---|---|---|---|---|\n` + w4.map(x => `| ${x.stem} | ${x.kind} | ${x.w}x${x.h} | ${x.alpha ? 'yes' : 'no'} | ${x.slot} |`).join('\n') + '\n');
console.log('added', add.length, 'slots; wave 4 has', w4.length, '; all', A.items.length);
