// The title for a newcomer: "First game" starts at once (basic map, base box, Easy, coach line); after a finished game Play leads.
//   node games-src/wildhaven/tests/newcomer-first.js
const { both, check, done } = require('./newcomer-kit.js');
both(async (p, v) => {
  const main = () => p.evaluate(() => (document.querySelector('#wh-title [data-gx-primary]') || {}).id);
  const t = await p.evaluate(() => ({ play: !!document.querySelector('#wh-start'), lessons: !!document.querySelector('#wh-lessons') }));
  check(v + ' new player: First game is the one main button, Play and Lessons stay', await main() === 'wh-first' && t.play && t.lessons, await main() + ' ' + JSON.stringify(t));
  await p.click('#wh-first'); await p.waitForTimeout(900);
  const g = await p.evaluate(() => { const G = WHP.game(); return { maps: G.pl.map(x => x.map).join(), sets: Object.keys(G.sets || {}).filter(k => G.sets[k]).join(), lvl: G.seats[1].ai, n: G.n, coach: G.coach }; });
  check(v + ' starts at once: basic map, base box, Easy, coach on', g.maps === 'A,A' && !g.sets && g.lvl === 'easy' && g.n === 2 && g.coach === 1, JSON.stringify(g));
  const line = await p.evaluate(() => { const G = WHP.game(); while (G.pend.length && G.pend[G.pend.length - 1].k === 'keep') WH.apply(G, WH.legal(G)[0]); WHP.render(); return document.querySelector('.wht-line').textContent; });
  check(v + ' the coach line names an action', /Pick (Animals|Build|Cards|Sponsors|Association)/.test(line), line);
  await p.evaluate(() => { const G = WHP.game(); G.seats[0].ai = 'normal'; for (let i = 0; i < 6000 && !G.over; i++) WH.apply(G, WHAI.choose(G, 'normal')); G.seats[0].ai = null; WHP.showEnd(); });
  await p.waitForTimeout(500); await p.evaluate(() => { document.querySelector('#wh-final').remove(); WHP.title(); });
  check(v + ' after a finished game Play is the main button', await main() === 'wh-start' && !await p.locator('#wh-first').count(), await main());
}).then(done);
