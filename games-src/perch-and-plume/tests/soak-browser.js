// Games through the real page flow (animations, rival turns, recaps) at high speed with the December birds dealt first; prints the state on any stall.
//   node tests/soak-browser.js <url> [seconds=50] [tabs=4]
const { chromium } = require('playwright'); const [URL, SEC = 50, TABS = 4] = process.argv.slice(2);
(async () => { const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = 0, games = 0;
  await Promise.all(Array.from({ length: +TABS }, async (_, t) => { const c = await b.newContext({ viewport: { width: 402, height: 724 } }); await c.addInitScript(() => { localStorage.setItem('pp-played', '1'); localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'fast', ai: 'fast' })); });
    const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', e.message); }); await p.goto(URL); await p.waitForFunction(() => typeof startGame === 'function' && typeof PP !== 'undefined');
    const r = await p.evaluate(async ({ sec, t }) => { const out = { games: 0, stall: null }, end = Date.now() + sec * 1000; let seed = 100 * (t + 1);
      while (Date.now() < end && !out.stall) {
        startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }].concat(Array.from({ length: 1 + (seed + t) % 3 }, (_, i) => ({ name: 'R' + i, kind: 'ai', lvl: 'easy', face: 'pip' }))), mode: 'vs', seed: seed++, prep: g => { const n = PP.DATA.birds.slice(120).map(x => x.id); PP.shuffle(g, n); g.deck = n.filter(x => g.deck.includes(x)).concat(g.deck.filter(x => !n.includes(x))); } });
        let last = '', since = Date.now(), gone = false;
        while (G.phase !== 'over' && Date.now() < end) { UI.speed = 25; if (G.phase === 'setup' && !UI.busy) { const k = document.querySelector('#keepgo'); if (k) k.click(); }
          else if (myTurn()) { const mv = PP.validMoves(G, 0); if (mv.length) human(Math.random() < .5 ? PPAI.choose(G, 0, 'easy') : mv[Math.floor(Math.random() * mv.length)]); }
          const s = JSON.stringify([G.turn, G.q, G.log.length, G.feeder]); if (s !== last) { last = s; since = Date.now(); } else if (Date.now() - since > 6000) { out.stall = { seed: seed - 1, q: G.q, side: PP.sideToAct(G), cur: G.cur, busy: UI.busy, show: UI.show, rvWait: UI.rvWait, turnKey: UI.turnKey, eggAll: UI.eggAll, cubes: G.pl.map(x => x.cubes), work: G.work, legal: PP.validMoves(G, PP.sideToAct(G)).length, log: G.log.slice(-5) }; break; }
          await new Promise(r => setTimeout(r, 5)); }
        if (G.phase === 'over') { out.games++; for (let k = 0; k < 400 && document.querySelector('#result').hidden; k++) await new Promise(r => setTimeout(r, 20)); } } return out; }, { sec: +SEC, t });
    games += r.games; if (r.stall) { bad++; console.log('STALL', JSON.stringify(r.stall)); } }));
  console.log((bad || !games ? 'FAIL' : 'PASS') + ' soak-browser: ' + games + ' games finished, problems ' + bad); await b.close(); process.exit(bad || !games ? 1 : 0); })();
