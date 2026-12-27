// The newcomer's test of 27 Dec: wrong texts, wrong advice and missing explanations. node wickdeep/test/newcomer.test.js
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const { D, E, C } = require('./load.js');
require('../src/pubevents.js'); require('../src/pubcamp.js');
const src = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
// 2: an adventure that pays nothing says so, and never promises the bonus
assert.match(C.payNote(301), /no win bonus XP.*coins are worth nothing/i);
assert.match(C.payLine(301, 1), /Coins worth 0g .* 0 XP/);
assert.match(C.payNote(302), /No win bonus XP/); assert.match(C.payLine(302, 1), new RegExp('Coins worth ' + D.goldPerCoin(1) + 'g'));
assert.strictEqual(C.payNote(303), '');
// 8: the second lesson room has other cards under known names
assert.match(C.newVersions(D.stageHand('warden', 1), D.stageHand('warden', 2)), /Lights Out.*same name|Hooked Lantern.*same name/);
assert.strictEqual(C.newVersions(D.stageHand('warden', 1), D.stageHand('warden', 1)), '');
// 11: the Chain Ghoul's note carries the printed number of the level
for (let L = 0; L < 8; L++) assert.match(D.monTip('ghoul', L), new RegExp('Bursts when it falls: ' + D.monStats('ghoul', L, false).boom + ' damage'), 'level ' + L);
assert.match(D.monTip('ghoul', 1), /2 damage \(elite 3\)/);
// 14: no promise of ranged throws or traps that adventure 1's cards lack
assert.doesNotMatch(D.MON.bandit.tip, /range|trap/i);
// 7: a disarmed foe, or one with nobody in reach, leaves a reason
assert.match(src('engine.js'), /e: 'noatk', id: m\.id, dis: 1/); assert.match(src('engine.js'), /if \(!Q\.swung\) ev\(G, \{ e: 'noatk'/);
assert.match(src('ui2.js'), /is disarmed: no attack/); assert.match(src('ui2.js'), /no hero in reach/);
// 3, 9, 12, 13, 15, 16: the words on the page
assert.match(src('ui14.js'), /h\.t === 'door' && !h\.open/);
assert.match(src('ui2.js'), /Two tiles are equally near/);
assert.match(src('ui2.js'), /Every attack draws 1 of your/);
assert.match(src('ui2.js'), /end your turn on it to pick it up/);
assert.match(src('ui2.js'), /Acts somewhere from/);
assert.match(src('ui3.js'), /C\.noGoals\(G\.sc\) \? C\.STARS\.slice\(0, 2\)/);
// 4, 5
assert.match(src('ui3.js'), /s\.insertBefore\(np, p\)/);
assert.match(src('cardsay.js'), /halfWords\(c\.top\)/);
console.log('newcomer: ok');
assert.match(src('ui3.js'), /el\('p', 'paynote', C\.payNote\(G\.sc\)\)/);
// 6, 10: the layout rules
assert.match(src('table.css'), /#board>#bstrip\{left:50%/); assert.match(src('table.css'), /#foeplan\{bottom:calc\(var\(--nsh/);
console.log('newcomer layout: ok');
// 7, played: every foe disarmed, so a foe's turn says so
{
  const G = E.newScenario(301, [{ cls: 'warden' }, { cls: 'ringer' }], { seed: 3 });
  let seen = null;
  for (let k = 0; k < 200 && !seen && !G.done; k++) {
    G.figs.forEach(f => { if (f.kind === 'mon') { f.cond.dis = 1; delete f.cond.stn; } });
    const m = E.validMoves(G)[0]; if (!m) break;
    E.apply(G, m); seen = G.log.find(e => e.e === 'noatk');
  }
  assert.ok(seen && seen.dis, 'a disarmed foe leaves a reason');
  console.log('newcomer play: ok');
}
