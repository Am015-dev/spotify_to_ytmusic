// Shared by base-box-test.js and x-test.js: loads the rules, builds valleys by hand, counts.
global.window = global; ['data', 'engine', 'cards', 'scenarios', 'waymarks', 'goals', 'ai'].forEach(f => require('./src/' + f + '.js'));
const W = window.WM, A = { b: 'bear', e: 'elk', s: 'salmon', h: 'hawk', f: 'fox' }; let fail = 0, n = 0;
const eq = (g, w, m) => { n++; if (JSON.stringify(g) !== JSON.stringify(w)) { fail++; console.log('FAIL', m, 'got', JSON.stringify(g), 'want', JSON.stringify(w)); } };
const throws = (f, m) => { let t = false; try { f(); } catch (e) { t = true; } eq(t, true, m); };
// env('0,0b 1,0e@river 2,0.@peak/forest*'): cell, animal (. = none), lands (default marsh), * = keystone
const env = (s, land = 'marsh') => { const e = {}; s.split(' ').filter(Boolean).forEach((c, i) => { const m = /^(-?\d+),(-?\d+)([beshf.])(?:@([a-z/]+))?(\*?)$/.exec(c); e[m[1] + ',' + m[2]] = { id: 900 + i, t: (m[4] || land).split('/'), a: W.ANI.slice(), key: !!m[5], rot: 0, tok: A[m[3]] || null }; }); return e; };
const sc = (s, a, set) => { W.curLim = 0; return W.scoreAnimal(env(s), a, null, set); };
const play = (G, each) => { let c = 0; while (!G.over && c++ < 2000) { W.apply(G, W.AI.choose(G)); const b = W.check(G); if (b.length) { eq(b, [], 'invariants'); break; } if (each) each(G); } eq(G.over, true, 'game ends'); return G; };
const done = name => { console.log((fail ? 'FAIL ' + fail + ' of ' : 'PASS ') + n + ' checks, ' + name); process.exit(fail ? 1 : 0); };
module.exports = { W, eq, throws, env, sc, play, done };
