// Loads the DOM-free rules (data, scenarios, content pack, engine, helper AI, campaign) into Node.
global.window = global;
const store = {}; global.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
['data', 'scen', 'content', 'stats', 'heroes2', 'engine', 'ai', 'camp', 'town', 'legacy'].forEach(f => require('../src/' + f + '.js'));
module.exports = { D: global.WDD, E: global.WD, AI: global.WDAI, C: global.WDC, T: global.WDT };
