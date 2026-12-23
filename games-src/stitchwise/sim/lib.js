// Headless loader for the Stitchwise engine (same approach as ../rules-test.js).
// Names added later (swUse, swPriced, swMap, swExtra) are exported when they exist.
const fs = require('fs'), path = require('path');
const src = ['data.js', 'engine.js', 'solo.js', 'ai.js'].map(f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n');
const names = ['SW', 'PATCHES', 'swNew', 'swApply', 'swMoves', 'swCheck', 'swScore', 'swWinner', 'swOffer', 'swClone', 'swWho', 'aiMove', 'swEmpty', 'swPlacements', 'swRng', 'swUse', 'swPriced', 'swToolOk', 'swMap', 'swExtra', 'swFull', 'SOLO_CARDS', 'swSoloPick', 'swSoloTop', 'swSoloScore', 'swSoloPiles', 'swLeaOk', 'swStats', 'aiSkill', 'aiRuleVal'];
const ret = 'return {' + names.map(n => `${n}: typeof ${n} === "undefined" ? undefined : ${n}`).join(', ') + '};';
module.exports = new Function(src + '\n' + ret)();
