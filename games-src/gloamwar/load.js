// Loads the Gloamwar engine (no page) into one context for node tests: const W = require('./load.js')();
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function () {
  const ctx = { console, Math, JSON, Object, Array, String, Number, Date };
  vm.createContext(ctx);
  ['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), ctx, { filename: f }));
  return ctx;
};
// The same engine as one closed function: about four times faster (a vm context looks every global up the slow way). For simulations; `patch` runs inside it.
module.exports.fast = function (patch) {
  const src = ['names.js', 'map.js', 'data.js', 'cards.js', 'boxes.js', 'engine.js', 'combat.js', 'effects.js', 'party.js', 'keepers.js', 'peoples.js', 'small.js', 'gov.js', 'siege.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('\n');
  const names = [...new Set([...src.matchAll(/^(?:var|function) ([A-Za-z_$][\w$]*)/gm)].map(m => m[1]))];
  return new Function('module', src + '\n' + (patch || '') + '\nreturn {' + names.map(n => 'get ' + n + '(){return ' + n + '}').join(',') + '};')({ exports: {} });
};
