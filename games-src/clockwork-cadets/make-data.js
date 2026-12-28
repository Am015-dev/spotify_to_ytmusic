// Writes src/data.js from content/*.json (the tables are the only source). node make-data.js
const fs = require('fs'), J = n => JSON.parse(fs.readFileSync(__dirname + '/content/' + n + '.json', 'utf8'));
const by = (L, f) => Object.fromEntries(L.map(x => { const y = { ...x }; delete y.source; return [x[f], y]; }));
const c = J('command'), d = J('damage'), b = J('boss'), p = J('cadets'), t = J('tiles'), m = J('missions');
const D = { CARD: by(c.cards, 'id'), SCRAP: c.scrap, DMG: by(d.cards, 'id'), BOSS: by(b.cards, 'id'), BLINE: b.line, BEMPTY: b.empty, CADET: by(p.cadets, 'id'), PLAN: by(p.plans, 'id'), TILE: Object.fromEntries(Object.entries(t.faces).map(([k, v]) => [k, { rows: v.rows, spikes: v.spikes, gates: v.gates }])), MISSION: m.missions.map(x => { const y = { ...x }; delete y.source; return y; }) };
fs.writeFileSync(__dirname + '/src/data.js', '// Made by make-data.js from content/*.json. Do not edit by hand.\nconst CC_DATA = ' + JSON.stringify(D).replace(/(\},)("[a-zA-Z0-9]+":\{)/g, '$1\n$2') + ';\nif (typeof module !== \'undefined\') module.exports = CC_DATA;\n');
