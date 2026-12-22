// Campaign checks. node camp-test.js        -> data, deals, goals, stored balance band, profile round-trip (seconds)
//                  FULL=1 node camp-test.js -> also re-runs the AI-vs-AI balance sims (20 games a chapter, 4 workers, ~25 min)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const S = require('./camp-sim.js'), DATA = S.DATA;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const ch = DATA.chapters;
// 1. size and structure
ok(ch.length >= 40, '40+ chapters (has ' + ch.length + ')');
const kit = require('../shell/gx-campaign.js').validate(DATA).filter(m => !/needs 9-10 chapters/.test(m));
ok(!kit.length, 'kit validation: ' + kit.join('; '));
[1, 2, 3].forEach(a => { const l = ch.filter(c => c.act === a); ok(l.length && l[l.length - 1].boss, 'act ' + a + ' ends with a boss'); });
ok(ch.some(c => c.setup.side === 'G') && ch.some(c => c.setup.side === 'D'), 'both sides played');
ok(ch.filter(c => c.choice).length >= 6, '6+ choices');
ok(CAMPX.ACH.length >= 15, '15+ awards');
const covered = new Set(); ch.forEach(c => c.regions.forEach(r => covered.add(r)));
ok(REGIONS.filter(r => r.set === 'strong').every(r => covered.has(r.id)), 'every stronghold in a chapter (' + covered.size + ' of ' + REGIONS.length + ' regions are used)');   // since 22 Dec the board is the published one; the chapters were carried over place by place (tools/chapters-remap.js)
ok(CAMPX.featsUpTo(DATA, 'c03').length <= 3, 'chapters 1-3 use at most 3 features');
const words = l => l.text.split(/\s+/).length;
ch.forEach(c => c.intro.concat(c.outro).forEach(l => ok(words(l) <= 25, c.id + ' line over 25 words: ' + l.text)));
ok(!/\p{Extended_Pictographic}/u.test(JSON.stringify(DATA)), 'no emoji in campaign data');
// 2. every deal (both sides of every choice) gives an invariant-clean game; goals point at real places
const flagSets = [{}, Object.fromEntries(ch.filter(c => c.choice).map(c => [c.choice.f, 'b']))];
ch.forEach(c => {
  flagSets.forEach(fl => [null, { vet: 3, cards: 2, lamp: 1, rank: 2 }].forEach(up => {
    const G = newGame({ seed: 7, deal: g => CAMPX.deal(g, c, fl, up, []) });
    const inv = checkInvariants(G); ok(!inv.length, c.id + ' deal invariants: ' + inv.join('; '));
    ok(G.scn && G.scn.lim === c.setup.lim, c.id + ' scn set');
    ok(!G.win, c.id + ' not already over');
    ok(!CAMPX.met(G, c.goal, c.setup.side) || CAMPX.isHold(c.goal), c.id + ' goal already met at start');
  }));
  const g = c.goal;
  (g.rids || []).forEach(r => ok(REG[r] && ['town', 'city', 'strong', 'fort'].includes(REG[r].set), c.id + ' goal region is a settlement: ' + r));
  if (g.rid) ok(REG[g.rid], c.id + ' clear region');
  if (g.nat) ok(NATIONS[g.nat], c.id + ' nation');
  ok(c.goal.text === (c.arc && c.arc.paths ? ARC.pathsText(c, CAMPX.goalText) : CAMPX.goalText(c.goal, c.setup.lim, c.setup.side)), c.id + ' goal text matches limit');   // three-path chapters name every way (arc.js)
  // 3. stored balance (measured by the sim at this limit): reachable and in band
  ok(c.bal && c.bal.games >= 20, c.id + ' has 20+ sim games');
  ok(c.bal && c.bal.p >= 0.35 && c.bal.p <= 0.85, c.id + ' win rate in 35-85%: ' + (c.bal && c.bal.p));
});
// 4. campCheck: off without G.scn, ends a scenario at its limit
{ const G = newGame({ seed: 3 }); ok(!campCheck(G) && !G.win, 'no scn -> no effect');
  const c = ch.find(x => x.goal.k === 'take'), H = newGame({ seed: 3, deal: g => CAMPX.deal(g, c, {}, null, []) }); H.turn = c.setup.lim; ok(campCheck(H) && H.win.side !== c.setup.side, 'limit ends the chapter as a loss');
  const d = ch.find(x => x.goal.k === 'hold'), K = newGame({ seed: 3, deal: g => CAMPX.deal(g, d, {}, null, []) }); K.turn = d.setup.lim; ok(campCheck(K) && K.win.side === d.setup.side, 'holding to the limit wins'); }
// 5. profile round-trip
{ const mem = {}, store = { getItem: k => mem[k] == null ? null : mem[k], setItem: (k, v) => { mem[k] = String(v); } };
  const p = CAMPX.load(store); p.renown = 200; ok(CAMPX.buy(p, 'vet'), 'buy'); p.flags.ferry = 'b'; p.ach.first = 1; p.stars.c01 = 3; p.feats.push('dice');
  CAMPX.save(store, p); const q = CAMPX.load(store); ok(JSON.stringify(p) === JSON.stringify(q), 'profile round-trips');
  ok(q.up.vet === 1 && q.spent === 40, 'upgrade saved');
  const bad = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } }; ok(CAMPX.load(bad).v === 1 && CAMPX.save(bad, q) === false, 'storage errors are safe'); }
// 6. full re-run of the balance sims
if (process.env.FULL) {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'camp-'));
  const kids = [0, 1, 2, 3].map(s => cp.spawn(process.execPath, [path.join(__dirname, 'camp-sim.js'), '20', '18', 'all', String(s), '4'], { stdio: ['ignore', fs.openSync(path.join(tmp, s + '.json'), 'w'), 'inherit'] }));
  Promise.all(kids.map(k => new Promise(r => k.on('exit', r)))).then(() => {
    const res = {}; [0, 1, 2, 3].forEach(s => Object.assign(res, JSON.parse(fs.readFileSync(path.join(tmp, s + '.json'), 'utf8'))));
    console.log('id   side goal  lim  win%  moves');
    ch.forEach(c => { const r = res[c.id], p = S.rateAt(c, r, c.setup.lim); ok(!r.some(x => x.bad), c.id + ' sim errors'); ok(p >= 0.35 && p <= 0.85, c.id + ' FULL win rate ' + p);
      console.log(c.id, c.setup.side, c.goal.k.padEnd(5), String(c.setup.lim).padStart(3), String(Math.round(p * 100)).padStart(5), S.movesAt(r, c.setup.lim).toFixed(0).padStart(6)); });
    done();
  });
} else done();
function done() { console.log(fails ? fails + ' failures' : 'camp-test OK: ' + ch.length + ' chapters'); process.exit(fails ? 1 : 0); }
