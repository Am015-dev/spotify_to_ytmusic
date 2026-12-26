// The switches of the extras by real touches, both sizes side by side, about 10 s: node tools/extras-taps.js. Two touches from the title to every switch; off leaves nothing behind; the choice is remembered.
const { chromium } = require('playwright'), { serve, tap } = require('./tap-lib');
(async () => {
  const { srv, base } = await serve(), br = await chromium.launch(); let bad = 0;
  await Promise.all([[402, 724], [2048, 1085]].map(async ([w, hh]) => {
    const touch = w < 1000, pg = await (await br.newContext({ viewport: { width: w, height: hh }, hasTouch: touch, isMobile: touch })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('FAIL', w, what, '| want', JSON.stringify(want), '| got', JSON.stringify(got)); } }, T = async s => { const r = await tap(pg, touch, s); if (r) { bad++; console.log('FAIL', w, r); } }, heroes = () => pg.$$eval('.hero', a => a.length), on = () => pg.$$eval('.bplist [data-bpsw][aria-checked=true]', a => a.map(e => e.dataset.bpsw));
    await pg.goto(base); await pg.waitForSelector('#playT'); await T('#playT'); is('8 heroes', await heroes(), 8); await T('#extb'); is('all on the first time', await on(), ['x1', 'x1l', 'x2']);
    await T('[data-bpsw=x2]'); is('one off', await on(), ['x1', 'x1l']); await T('[data-bpall=base]'); is('base box only', await on(), []); await T('[data-bpback]'); is('4 heroes', await heroes(), 4);
    await T('#opts'); is('no Giver without the box', await pg.$('[data-acts="5"]'), null); await T('.ov .x'); await T('#play'); is('a base box climb', await pg.evaluate(() => [EC.E.G().xt || 0, GXR.pages().filter(p => /^(claws|fallen|giver)$/.test(p.id)).length]), [0, 0]);
    await pg.goto(base); await pg.waitForSelector('#playT'); await T('#playT'); is('remembered', await heroes(), 4); await T('#extb'); await T('[data-bpall=on]'); await T('[data-bpback]'); await T('[data-hero=o]'); await T('[data-hero=w]'); await T('#opts'); await T('[data-acts="5"]'); await T('.ov .x'); await T('#play');
    is('the Giver\'s climb with the Ooze King', await pg.evaluate(() => { const g = EC.E.G(); return [g.giver, g.acts, g.hs.map(h => h.k), GXR.pages().filter(p => /^(claws|fallen|giver)$/.test(p.id)).length]; }), [1, 4, ['o'], 3]); is('no errors', errs, []);
  }));
  await br.close(); srv.close(); console.log(bad ? 'EXTRAS TAPS FAIL' : 'EXTRAS TAPS PASS'); process.exit(bad ? 1 : 0);
})();
