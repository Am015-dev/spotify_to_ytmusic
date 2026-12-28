// "Worth now" says the stars the engine really gives: 2,000 random dice hands, random cards, hearts and city, resolved by the real SMASH.  python3 build.py && node worth-test.js [hands]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const N = +process.argv[2] || 2000;
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--disable-3d-apis'] });
  const p = await b.newPage({ viewport: { width: 402, height: 724 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'kot2.html')); await p.waitForSelector('.start [data-start="solo"]');
  const r = await p.evaluate(N => {
    ANIM = 0; AIDELAY = 0; render = refresh = schedule = save = snd = () => {}; window.setTimeout = () => 0;
    let s = 99; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const R = n => Math.floor(Math.random() * n), bad = [], seen = {}; let done = 0, withStars = 0, old = 0;
    while (done < N) {
      UI.n = 2 + R(5); UI.xp = ['base', 'trial', 'exp'][done % 3]; UI.evo = !!(done % 2); EXPS.forEach(x => { if (x.k !== 'evo') UI.ex[x.k] = done % 2 === 1 && x.k !== 'draft' && Math.random() < .5 });
      newGame("ai"); /* the computer answers the setup questions, so the setup is complete */ G.mode = "solo"; G.pl[R(G.n)].human = true; UI.choice = null; UI.busy = false; const me = G.pl.findIndex(q => q.human); G.active = me;
      for (const q of G.pl) { q.hp = 1 + R(10); q.vp = R(12); q.en = R(8); for (let k = R(4); k > 0; k--) { const c = G.deck.pop(); if (c && CARDS[base(c)].t === 'K') q.cards.push(c) } }
      G.city = Math.random() < .3 ? -1 : R(G.n); G.bay = -1; G.phase = 'roll'; G.step = 1; G.tf = tfBase(); G.tf.startIn = [G.city, G.bay]; G.rolls = 1; HITS = []; PENDING = [];
      // dice leaning to triples, so number stars come up often
      const fav = ['1', '2', '3', 'C', 'E', 'H'][R(6)]; G.dice = Array.from({ length: 6 + (Math.random() < .2) }, () => ({ f: Math.random() < .4 ? fav : ['1', '2', '3', 'E', 'C', 'H'][R(6)], k: false }));
      if (G.dice.length && exOn('curse')) G.dice.push({ f: ['FE', 'FW', 'FS', 'FA'][R(4)], k: false, t: 'f' });
    const before = JSON.stringify(G), shown = dryStars(false), numbersOnly = scoreDice(G.pl[me], G.dice).vp; if (JSON.stringify(G) !== before) { bad.push('the preview changed the game'); break }
      // the real thing: SMASH as the player, each question answered the computer's way, rivals stay
      const start = G.pl[me].vp, real = aiYield, confused = confusedStep; aiYield = () => false; confusedStep = (q, d) => d(); const end = endTurn; endTurn = () => {};
      let x = 7; const luck = Math.random; Math.random = () => (x = (x * 16807) % 2147483647) / 2147483647;
      G.phase = "resolve"; G.step = 2; doResolve(G.pl[me]);
      for (let i = 0; UI.choice && i < 60; i++) { const c = UI.choice; UI.choice = null; let k = c.ai ? c.ai() : c.options[0].k; if (!c.options.some(o => o.k === k)) k = c.options[0].k; c.cb(k) }
      Math.random = luck; aiYield = real; confusedStep = confused; endTurn = end;
      const got = G.pl[me].vp - start; done++; if (got) withStars++; if (got !== numbersOnly) old++; if (got !== shown) bad.push(`shown ${shown}, engine ${got}: ${G.dice.map(d => d.f)} cards ${G.pl[me].cards}`);
    }
    return { done, withStars, old, bad: bad.slice(0, 8), n: bad.length };
  }, N);
  await b.close(); console.log(r.bad.join('\n')); if (errs.length) console.log(errs.slice(0, 3).join('\n'));
  console.log(`${r.done} hands, ${r.withStars} with stars, ${r.n} differences (the old numbers-only sum was wrong on ${r.old})`); process.exit(r.n || errs.length || r.done < N ? 1 : 0);
})();
