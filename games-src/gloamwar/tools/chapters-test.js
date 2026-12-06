// Every campaign chapter starts in the page and finishes: starts each of the 60 chapters through GXC (intro skipped), lets the AI play
// both sides to the end (or the chapter's turn limit), then checks a result screen with a star row shows and no page error happened.
// node tools/chapters-test.js [from=0] [to=60]
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.join(__dirname, '..', 'gloamwar.html'), A = +(process.argv[2] || 0), Z = +(process.argv[3] || 60);
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }); let bad = 0;
  const p = await b.newPage({ viewport: { width: 402, height: 874 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => { const ch = {}; for (let i = 1; i <= 60; i++) ch['c' + String(i).padStart(2, '0')] = { beaten: true, stars: 1, tries: 1, losses: 0 }; localStorage.setItem('gns-campaign-gloamwar', JSON.stringify({ v: 1, ch, unlocked: [], last: null })); });
  for (let i = A; i < Z; i++) {
    errs.length = 0; await p.goto(FILE + '?fast=1'); await p.waitForTimeout(400);
    const r = await p.evaluate(async i => {
      localStorage.setItem('gw-played', '1'); try { closeSheet(); battleClose(); } catch (e) { }
      const c = CAMPAIGN.chapters[i];
      CAMP.startChapter(c.id); await new Promise(r => setTimeout(r, 300));
      for (let k = 0; k < 8; k++) { const s = [...document.querySelectorAll('.gxc button, .gwst button')].find(x => /skip|start|play|fight|begin|meet|ready|go/i.test(x.textContent)); if (!s) break; s.click(); await new Promise(r => setTimeout(r, 250)); }
      if (typeof G === 'undefined' || !G || G.mode !== 'camp' && UI.mode !== 'camp') return { id: c.id, err: 'no camp game' };
      UI.fast = true; AIDELAY = 0; window.ANIM = false; let n = 0;
      while (!G.win && n++ < 6000) { const m = AI.move(G, 'normal'); if (!m) break; performMove(G, m); G.ev = []; }
      const turn = G.turn, win = G.win && G.win.side, mine = G.scn && G.scn.side;
      if (!G.win) return { id: c.id, err: 'no end after ' + n + ' moves, turn ' + turn };
      UI.hold = false; render(); showResult(); await new Promise(r => setTimeout(r, 900));
      const st = document.querySelector('.gxc-stars'); return { id: c.id, turn, won: win === mine, stars: st ? st.getAttribute('aria-label') : null };
    }, i).catch(e => ({ id: i, err: String(e).slice(0, 120) }));
    const ok = !r.err && r.stars && !errs.length; if (!ok) bad++;
    console.log((ok ? 'ok  ' : 'BAD ') + JSON.stringify(r) + (errs.length ? ' ERR ' + errs[0] : ''));
  }
  await b.close(); console.log(bad ? 'chapters-test FAIL ' + bad : 'chapters-test OK ' + (Z - A)); process.exit(bad ? 1 : 0);
})();
