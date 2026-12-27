// Newcomer report rows 3, 4, 12: every university and the Back button can be reached, each is named, two abilities read differently.
//   node games-src/wildhaven/tests/newcomer-choices.js
const { both, check, done } = require('./newcomer-kit.js');
// reachable by a player: inside the screen, or inside a box that the player can scroll to bring it in
const REACH = () => [...document.querySelectorAll('.wht-tok.wht-choicecard')].filter(e => {
  let r = e.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) {
    for (let a = e.parentElement; a; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowY) && a.scrollHeight > a.clientHeight + 2) { const b = a.getBoundingClientRect(); a.scrollTop += r.bottom > innerHeight ? r.bottom - b.bottom : r.top - b.top; break; }
    r = e.getBoundingClientRect();
  }
  if (r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1) return true;
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(hit && (e === hit || e.contains(hit)));
}).map(e => e.textContent + ' @' + Math.round(e.getBoundingClientRect().bottom));
both(async (p, v) => {
  await p.evaluate(() => {
    window.WH_TURBO = 1; document.querySelector('#wh-title').hidden = true;
    const G = WH.newGame({ players: 2, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }], seed: 5, map: 'A', sets: { wing: 1 }, first: 0 });
    for (let i = 0; i < 40 && G.pend[G.pend.length - 1].k !== 'turn'; i++) WH.apply(G, WH.legal(G)[0]);
    const s = G.pl[0].slots; s.splice(s.indexOf('assoc'), 1); s.push('assoc'); G.pl[0].rep = 9; G.unisAv = WH.DATA.unis.concat(WH.DATA.sea.schools).map(u => u.id);
    WHP.load(G, { noSave: true }); WHP.act(WH.legal(G).find(m => m.t === 'act' && m.a === 'assoc'));
  });
  await p.waitForTimeout(700);
  const grp = p.locator('.wht-tok.wht-choicecard', { hasText: /^University/ }).first();
  if (await grp.count()) { await grp.click(); await p.waitForTimeout(700); }
  const labels = await p.$$eval('.wht-tok.wht-choicecard', a => a.map(e => e.firstChild.textContent));
  await p.screenshot({ path: __dirname + '/../proof/newcomer-fix/universities-' + v + '.jpg', type: 'jpeg', quality: 80 });
  check(v + ' universities listed', labels.length >= 6, labels.join(', '));
  check(v + ' each university has its own name', labels.filter(x => x !== 'Back').every(x => x !== 'University') && new Set(labels).size === labels.length, labels.join(', '));
  const lost = await p.evaluate(REACH);
  check(v + ' every choice can be reached', !lost.length, lost.join(' | '));
  const two = await p.evaluate(() => { const c = Object.values(WH.CARD).find(x => x && x.name === 'Sand Sole'); return [0, 1].map(i => WHR.describe(WHP.game(), { t: 'symb', c: c.id, i })); });
  check(v + ' two abilities, two texts', two[0] !== two[1], two[0]);
}).then(done);
