// The story at the end of a war tells only what happened. Plays short wars in node and checks every line against the engine's own log. node tools/story-test.js [games=12]
const W = require('../load.js').fast(), N = +process.argv[2] || 12; let bad = 0; const fail = (g, t) => { bad++; console.log('FAIL game', g, t); };
for (let g = 0; g < N; g++) {
  const G = W.newGame({ seed: 900 + g * 17, deal: W.warDeal(W.WARS[g % W.WARS.length].id) }); W.AI.s = g; const log = []; let k = 0;
  while (!G.win && k++ < 9000) { const t = G.turn; W.performMove(G, W.AI.move(G, 'normal')); G.ev.forEach(e => { if (e.k === 'log') log.push([t, e.x]); }); }
  const S = W.warStory(G, 'D'); if (g < 3) console.log(G.win.side + ' by ' + G.win.why + ' in round ' + G.turn + '\n  ' + S.lines.map(l => 'Round ' + l.t + ': ' + l.x).join('\n  ') + '\n  Decided: ' + (S.key && S.key.x + ' (round ' + S.key.t + ')'));
  if (S.lines.length < 3 || S.lines.length > 5) fail(g, S.lines.length + ' lines'); if (new Set(S.lines.map(l => l.x)).size < S.lines.length) fail(g, 'a line twice'); if (!S.key) fail(g, 'nothing decided it');
  S.lines.concat(S.key || []).forEach(l => {
    if (/undefined|NaN/.test(l.x)) fail(g, l.x); let m; const has = (re, t) => log.some(x => Math.abs(x[0] - t) <= 1 && re.test(x[1])), q = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if ((m = l.x.match(/^The (Empire|Court) took ([^,.]+)/)) && !has(new RegExp((m[1] === 'Empire' ? 'Empire' : 'Night Court') + ' takes ' + q(m[2])), l.t)) fail(g, 'no such capture: ' + l.x);
    if ((m = l.x.match(/found the relic: (\d+) corruption, (\d+)/)) && !has(new RegExp('\\+' + m[1] + ' corruption \\(' + m[2]), l.t)) fail(g, 'no such find: ' + l.x);
    if ((m = l.x.match(/^(\w+) fell/)) && !has(new RegExp(m[1] + '.* falls'), l.t)) fail(g, 'nobody fell: ' + l.x);
  });
}
console.log(bad ? bad + ' FAILED' : 'story-test ok, ' + N + ' wars'); process.exit(bad ? 1 : 0);
