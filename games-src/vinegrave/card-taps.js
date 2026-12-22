// The rare questions of the cards, answered with real touches and full motion at the owner's two sizes.   node card-taps.js
const { chromium } = require('playwright'), serve = require('./serve.js'), S = { phone: { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 2048, height: 1146 } } };
const site = i => `.site[data-i="${i}"]`, hand = i => `#hand .cd[data-i="${i}"]`, GO = '#slip #gobtn', Q = n => `#qbox .ch button >> nth=${n}`, HL = n => `#qbox .hl button >> nth=${n}`, first = [hand(0), GO];
// name, set-up (m = me, own = take a card out of the stacks, T = tile, W = guardian), touches, what must be true
const L = [
  ['pass for more, keep a card', "m.hand=[own('ledger'),'grant','dread']", [...first, Q(1), '#qbox .cds .cd >> nth=0', '#qbox .btn.alt'], "m.res.coin===5&&m.passed&&m.hand.join()==='grant'"],
  ['send a guardian away', "m.res.tablet=1;T(5,'moth-cave');W(5,'old-warden');G.sites[5].occ=0;m.ex=1;m.hand=[own('vine-crown')]", [...first, site(3), GO], "G.sites[3].guard==='old-warden'&&!G.sites[5].guard&&m.res.arrow===1"],
  ['one of two explorers comes home', "m.res.tablet=1;G.sites[0].occ=0;G.sites[1].occ=0;m.ex=0;m.hand=[own('feather-cloak'),'grant']", [...first, site(1), GO], "m.ex===1&&m.wild&&G.sites[1].occ===-1"],
  ['change a helper', "m.res.tablet=1;m.helpers=[{id:G.helpers[0].shift(),gold:true,used:true}];m.hand=[own('reed-flute')]", [...first, HL(1)], "m.helpers[0].gold&&!m.helpers[0].used"],
  ['discover with a card, my own card for the rest', "m.res.compass=6;m.hand=[own('dinghy'),'grant2',own('sextant')];m.deck=[]", [...first, site(15), hand(1), GO, '#fx .btn'], "m.idols.length===2&&m.hand.length===1&&m.hand[0]==='grant2'"],
  ['use my place again', "m.res.compass=2;T(13,'lava-stair');G.sites[13].occ=0;m.ex=1;m.hand=[own('tent')]", [...first, site(13), GO], "m.res.jewel===1&&m.res.compass===0"],
  ['a guardian that costs a card', "T(5,'moth-cave');W(5,'ash-jaguar');G.sites[5].occ=0;m.ex=1;m.res.compass=m.res.arrow=1;m.hand=['dread','grant']", [site(5), GO, hand(0), GO], "m.guards.length===1&&m.hand.join()==='grant'"],
  ['compasses or an item', "T(7,'hollow-tree');m.hand=['grant2']", [site(7), GO, Q(0)], "m.res.compass===2"],
  ['the goods of a ruin', "T(5,'fern-steps');m.hand=[own('spyglass')]", [...first, site(5), GO], "m.res.tablet===1&&m.hand.length===1"],
  ['a camp twice', "m.res.tablet=1;m.hand=[own('thorn-key')]", [...first, site(3), GO], "m.res.arrow===2"],
  ['a use that costs: not now', "m.res.compass=2;const a=own('serpent-ring');G.row[5]=a;UI.stall=true", ['#row .cd[data-r="5"]', GO, '#qbox .btn.alt'], "m.res.jewel===0&&m.play.length===1"]
];
(async () => { const s = await serve(), b = await chromium.launch(); const run = async z => { let bad = 0; const p = await b.newPage(S[z]), err = []; p.on('pageerror', e => err.push(e.message)); await p.goto(s.url); await p.evaluate(() => { UI.prefs.pace = 'fast'; });
    for (const [name, set, taps, ok] of L) { err.length = 0; let at = '';
      try { await p.evaluate(f => { UI.stall = false; startGame('vs', { np: 2, lvl: 'normal', seed: 5 }); UI.auto = null; const m = G.p[0], own = id => { [G.items, G.arts].forEach(L => { const k = L.indexOf(id); if (k >= 0) L.splice(k, 1); }); G.row = G.row.map(x => x === id ? (V.CARDS[id].t === 'item' ? G.items : G.arts).pop() : x); return id; }, T = (i, t) => { [G.s1, G.s2].forEach(L => { const k = L.indexOf(t); if (k >= 0) L.splice(k, 1); }); G.sites[i].tile = t; G.sites[i].idol = G.sites[i].idol2 = null; }, W = (i, g) => { G.guards = G.guards.filter(x => x !== g); G.sites[i].guard = g; }; m.res = { coin: 2, compass: 0, tablet: 0, arrow: 0, jewel: 0 }; new Function('G', 'm', 'own', 'T', 'W', 'UI', f)(G, m, own, T, W, UI); window.HOLD = VAI.choose; VAI.choose = g => g.q ? VG.moves(g)[0] : { t: 'pass' }; render(); }, set);
        for (const t of taps) { at = t; await p.waitForFunction(() => !UI.busy || !document.querySelector('#fx').hidden, null, { timeout: 9000 }); const l = p.locator(t).first(); await l.waitFor({ state: 'visible', timeout: 4000 }); if (z === 'phone') await l.tap({ timeout: 3000 }); else await l.click({ timeout: 3000 }); }
        at = 'the end'; await p.waitForFunction(f => { const m = G.p[0]; return new Function('G', 'm', 'return ' + f)(G, m); }, ok, { timeout: 4000 });
      } catch (e) { bad++; console.log('FAIL', z, name, 'at', at, e.message.split('\n')[0], await p.evaluate(() => JSON.stringify({ q: G.q && G.q.h, res: G.p[0].res, hand: G.p[0].hand, busy: UI.busy }))); await p.screenshot({ path: '/tmp/taps-' + z + '-' + name.replace(/\W+/g, '-') + '.png' }).catch(() => {}); }
      if (err.length) { bad++; console.log('ERROR', z, name, err[0]); } await p.evaluate(() => { VAI.choose = window.HOLD; }); }
    if (!bad) console.log('ok', z + ':', L.length, 'questions by touch'); await p.close(); return bad; };
  const r = await Promise.all(Object.keys(S).map(run)); await b.close(); s.close(); process.exit(r[0] + r[1] ? 1 : 0); })();
