// Play shows no advice until Hint is touched; the log never says "of Your".   node test/hint.test.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const C = { console, Math, Date, JSON, setTimeout, clearTimeout, window: {}, document: { addEventListener() {} } };
vm.createContext(C);
const rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8');
const ctl = rd('control');
const gate = ctl.split('\n').filter(l => /^(const hintKey|const hinted)/.test(l)).join('\n');
vm.runInContext(['data', 'djinns', 'engine'].map(rd).join('\n') + '\n' + gate + `
  globalThis.run = () => { setSeed(3); newGame({ np: 2, mode: 'ai', ex: {} }); UI.hint = null; const before = hinted(); UI.hint = hintKey(); const after = hinted(); G.turn++; const next = hinted();
    return { before, after, next, mid: gram("Farid's Shadow takes one of You's Advisors."), start: gram("You's turn") }; };`, C);
const r = C.run();
const ok = !r.before && r.after && !r.next && /of your Advisors/.test(r.mid) && r.start === 'Your turn';
const gated = /function ideas\(\)\{if\(!hinted\(\)/.test(ctl) && /hinted\(\)&&r\.pts>0/.test(ctl);
console.log(ok && gated ? 'hint: ok' : 'hint: FAIL ' + JSON.stringify(r) + ' gated=' + gated);
process.exit(ok && gated ? 0 : 1);
