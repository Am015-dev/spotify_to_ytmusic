// Two pages in one online game over a local relay (no internet): the host starts, the friend sees his seat, bids and walks, and both tables agree.   node online-test.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), gx = require('../scripts/gx-serve.js');
(async () => {
  const url = await gx.url('sands-of-qamar', { file: path.join(__dirname, 'sands.html') }), b = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {})), bad = [];
  const pages = {}; for (const id of ['A', 'B']) { const p = pages[id] = await (await b.newContext({ viewport: id === 'A' ? { width: 1366, height: 768 } : { width: 402, height: 724 } })).newPage(); p.on('pageerror', e => bad.push(id + ' ' + e.message));
    await p.exposeFunction('relay', async (ev, data) => { const o = id === 'A' ? 'B' : 'A'; await pages[o].evaluate(({ ev, data, from }) => (ev === 'st' ? onNetState : onNetAct)({ peer: from, by: 'u' + from, data }), { ev, data, from: id }).catch(() => {}); });
    await p.goto(url); await p.waitForTimeout(500);
    await p.evaluate(id => { const peers = ['A', 'B'].map(x => ({ peer: x, by: 'u' + x, isMe: x === id, presence: { name: x === 'A' ? 'Ada' : 'Ben', uid: 'u' + x } })); Object.assign(NET, { on: true, role: id === 'A' ? 'host' : 'client', code: 'test', peer: id, uid: 'u' + id, peers, lobby: NET.lobby || {}, room: { emit: async (e, d) => { relay(e, d); }, presence: async () => {}, leave: async () => {} } }); UI.setup.np = 2; UI.speed = 6; UI.modal = 'lobby'; render(); }, id); }
  await pages.A.evaluate(() => netStart()); await pages.B.waitForFunction(() => G && NET.mySeat === 1 && !UI.modal, null, { timeout: 8000 });
  for (let k = 0; k < 14; k++) for (const id of ['A', 'B']) { const p = pages[id]; if (!await p.evaluate(() => !!me() && !UI.walking && !autoMove())) { await p.waitForTimeout(250); continue; }
    await p.evaluate(() => { if (G.step === 'move' && !G.move) { const s = legalStarts()[0]; UI.from = s; UI.pick2 = walks(s)[0]; walkNow(); } else { const v = validMoves(); go(v[v.length - 1]); } }); await p.waitForTimeout(1300); }
  await pages.A.waitForTimeout(1500); const sig = p => p.evaluate(() => JSON.stringify([G.round, G.turn, G.step, G.board.map(t => [t.m.length, t.camel]), G.pl.map(p => [p.nm, p.coins, p.vz, p.el])])); await pages.A.evaluate(() => netPush(true)); await pages.A.waitForTimeout(700);
  const [a, c] = [await sig(pages.A), await sig(pages.B)]; if (a !== c) bad.push('the tables differ: ' + a.slice(0, 160) + ' / ' + c.slice(0, 160)); const t = await pages.A.evaluate(() => G.turn); if (t < 3) bad.push('no progress, turn ' + t); if (process.env.SHOT) await pages.B.screenshot({ path: process.env.SHOT + '/online.png' });
  await b.close(); console.log(bad.length ? 'FAIL\n - ' + bad.join('\n - ') : 'ok   online: ' + t + ' turns, both tables agree'); process.exit(bad.length ? 1 : 0);
})();
