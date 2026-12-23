// What a card is worth to a deck, measured: node tools/taste.js [samples=300] [heroes=wsam; the new ones: ogfh] -> writes src/taste.js (read by ai.js; about 1 minute per hero and 300 samples on 4 cores).
// A sample = a deck of that hero after some rooms (the starter deck and 2 to 10 random reward cards) against a random boss or elite of act 1 or 2 on Easy, played by the simple player with and without the card.
// The number is how much better the fight goes (0 to 100: how far the foes are down, how much HP is left). Run it again after a change of cards, foes or of src/ai.js.
const path = require('path'), fs = require('fs'), cp = require('child_process'), { E, D } = require('../core.js'), { rng } = require('../bot.js');
const [, , NS = 300, HS = 'wsam', PART] = process.argv, OUT = path.join(__dirname, '..', 'src', 'taste.js');
function fight(k, deck, act, kind, seed) {
  E.newGame({ heroes: [k], seed, acts: 3, gentle: 1, extras: D.H[k].box ? { x2: 1 } : null }); const G = E.G(); if (act > 1) { G.act = act; E.debug.act(act); } G.hs[0].deck = deck.map(c => E.mk(c[0], c[1])); G.pots = []; if (kind === 'b') E.debug.boss(); else E.debug.fight('e');
  const r = rng(seed); let n = 0, hp = 0; while (G.scr === 'battle' && G.b.turn < 25 && n++ < 700) { hp = G.b.en.reduce((a, e) => a + (e.dead ? 0 : e.hp) / Math.max(1, e.mhp), 0) / G.b.en.length; if (G.b.ph === 'e') { E.settle(); continue; } if (!E.performMove(E.aiMove(r))) break; }
  return G.scr === 'reward' ? 60 + 40 * G.hs[0].hp / G.hs[0].mhp : 50 * (1 - hp);
}
if (PART != null) {
  const out = {}; HS.split('').forEach(k => {
    const own = D.ORDER.filter(id => D.CARDS[id].hero === k && D.CARDS[id].box === D.H[k].box && 'cur'.includes(D.CARDS[id].rar)), ids = own.concat(D.ORDER.filter(id => D.CARDS[id].hero === 'n')), sum = {};
    for (let s = +PART; s < +NS; s += 4) { const r = rng(s * 13 + 1), deck = D.H[k].start.map(id => [id, 0]); for (let i = 2 + Math.floor(r() * 9); i > 0; i--) deck.push([own[Math.floor(r() * own.length)], r() < 0.25 ? 1 : 0]); const act = 1 + s % 2, kind = s % 3 ? 'b' : 'e', b = fight(k, deck, act, kind, s + 1);
      ids.forEach(id => { sum[id] = (sum[id] || 0) + fight(k, deck.concat([[id, 0]]), act, kind, s + 1) - b; }); }
    out[k] = sum;
  }); console.log(JSON.stringify(out));
} else {
  const all = {}; let left = 4; for (let p = 0; p < 4; p++) cp.execFile('node', [__filename, NS, HS, p], { maxBuffer: 1e8 }, (e, so) => {
    if (e) { console.log(String(e).slice(0, 500)); process.exit(1); } const o = JSON.parse(so); Object.keys(o).forEach(k => { all[k] = all[k] || {}; Object.keys(o[k]).forEach(id => { all[k][id] = (all[k][id] || 0) + o[k][id]; }); }); if (--left) return;
    let old = {}; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8').match(/EC\.TASTE = (\{.*\});/)[1]); } catch (x) { }
    Object.keys(all).forEach(k => { old[k] = {}; Object.keys(all[k]).sort((a, b) => all[k][b] - all[k][a]).forEach(id => { old[k][id.replace(k + '-', '')] = Math.round(all[k][id] / +NS * 10) / 10; }); console.log(k, JSON.stringify(old[k])); });
    fs.writeFileSync(OUT, '// Made by tools/taste.js: how much a card helps a deck of this hero, measured in fights. Used by the computer player when it picks cards; never shown to the player.\nEC.TASTE = ' + JSON.stringify(old) + ';\n');
  });
}
