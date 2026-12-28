#!/usr/bin/env node
// The promises of the film look in the real game: same rules, fallbacks, switch. NODE_PATH=$(npm root -g) node qa/film-test.js [rules|fall]
const L = require('./lib.js'), { ok, done } = L, W = process.argv[2] || 'all';
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const open = (q, init, w, h, t) => L.open(b.br, b.base, w || 640, h || 360, '?nomusic=1&sim=1' + q, null, !!t, init);
  const draw = p => p.evaluate(async () => { for (let i = 0; i < 40; i++) { __mnr.render(1, 0); if (FILMV.on || (FILMV.why && i > 3)) break; await new Promise(r => setTimeout(r, 200)); } __mnr.render(1, 0); return { on: FILMV.on, live: FILMV.live, why: FILMV.why, q: FILMV.q, note: FILMV.note(), cv: !!document.getElementById('film') }; });
  if (W !== 'fall') {   // one whole stage with its boss. (1) what does drawing change in the game's state? never more than classic does. (2) the same dice give the same run, as far as two classic runs agree
    const p = await open('&film=3&act=1'); await p.evaluate(() => { const m = __mnr; m.startStory(1); m.simOn(true); for (const k in m.ART.ANIM.s) if (/^(ship|fx|boss)/.test(k)) m.ART.anim(k); }); await draw(p); await L.sleep(3000);
    const run = async look => { await p.evaluate(l => { __mnr.abort(); __mnr.setVal('look', l); __mnr.startStory(1); }, look); if (look === 'new') await draw(p);
      return p.evaluate(() => { const m = __mnr; m.abort(); const R = Math.random, N = performance.now, D = Date.now; let sd = 99, ck = 0; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; performance.now = () => ck; Date.now = () => 1.7e12 + ck;
        m.startStory(1); m.simOn(true); const o = [], ch = {}; let live = 0, boss = 0;
        const flat = () => { const r = {}, put = (n, q) => { for (const k in q) { const v = q[k]; if (v === null || typeof v !== 'object' && typeof v !== 'function') r[n + '.' + k] = v; } }; put('G', m.G); put('P', m.P); for (const l of ['en', 'eb', 'pb', 'pk']) { r[l + '.length'] = m.G[l].length; m.G[l].forEach((e, i) => put(l + '#' + i, e)); } return r; };
        for (let i = 0; i < 60 * 150 && boss < 400; i++) { ck += 1000 / 60; sd = 1000 + i; m.P.inv = 1; m.P.hp = m.P.max; const u = i / 60; m.touchTo(170 + 70 * Math.sin(u * .9), 270 + 150 * Math.sin(u * 1.3)); m.step(1 / 60); if (m.G.boss) boss++;
          if (i % 90 === 0 || (m.G.boss && i % 40 === 0)) { const a = flat(); m.render(m.G.t, 1 / 60); const b = flat(); for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!Object.is(a[k], b[k])) ch[k.replace(/#\d+/, '')] = 1; live += FILMV.live ? 1 : 0;
            const f = a => a.map(e => [e.type || e.k || '', e.x, e.y, e.hp || 0].join()).join(';'); o.push([m.G.score, m.G.kills, m.P.x, m.P.y, f(m.G.en), f(m.G.eb), f(m.G.pb)].join('|')); } }
        Math.random = R; performance.now = N; Date.now = D; return { o, ch: Object.keys(ch).sort(), live, boss, t: m.G.t }; }); };
    const at = (a, b) => { const i = a.o.findIndex((x, i) => x !== b.o[i]); return i < 0 ? a.o.length : i; };
    await run('classic'); const n = await run('new'), c = await run('classic'), c2 = await run('classic'), extra = n.ch.filter(k => !c.ch.includes(k) && !c2.ch.includes(k));
    console.log('pictures', n.o.length, 'with the new look', n.live, 'boss steps', n.boss, 'end at', n.t.toFixed(0), 's | drawing writes: new', n.ch.join(' '), '| classic', c.ch.join(' '), '| same run for', at(n, c), 'pictures, two classic runs for', at(c, c2));
    ok('on in run 1, off in run 2', n.live === n.o.length && c.live === 0); ok('a boss was in it', n.boss > 60 && c.boss > 60); ok('drawing writes nothing that classic does not write', !extra.length, extra.join(' '));
    ok('same run as classic for as long as classic repeats itself', at(n, c) >= Math.min(at(c, c2), 20), at(n, c) + ' < ' + at(c, c2)); ok('no page errors', !p.errs.length, p.errs[0]);
  }
  if (W !== 'rules') {
    let p = await open('', () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return k === 'webgl2' ? null : g.call(this, k, o); }; }), s = await draw(p);
    ok('no WebGL2: classic, and Settings says so', !s.live && /WebGL2/.test(s.note) && !s.cv && !p.errs.length, JSON.stringify(s) + p.errs[0]); await p.context().close();
    p = await open('&film=3'); s = await draw(p); ok('the look is the default', s.live && s.cv, JSON.stringify(s));
    ok('WebGL draws, the game canvas is clear above it', await p.evaluate(() => __mnr.ART && document.getElementById('game').getContext('2d').getImageData(320, 200, 1, 1).data[3] < 255));
    s = await p.evaluate(() => { __mnr.setVal('look', 'classic'); __mnr.render(1, 0); const a = FILMV.live, c = !!document.getElementById('film'); __mnr.setVal('look', 'new'); return [a, c]; }); ok('Settings: classic at once, canvas gone', !s[0] && !s[1]); s = await draw(p); ok('Settings: back to new', s.live, JSON.stringify(s));
    await p.evaluate(() => __mnr.openSet || document.getElementById('setBtn').click()); ok('the switch stands in Settings', await p.evaluate(() => { const r = document.querySelector('.seg[data-k="look"]'); return !!r && r.dataset.pg === 'main'; }));
    await p.evaluate(() => { document.getElementById('film').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(); }); await L.sleep(300); s = await draw(p); ok('graphics lost: classic goes on', !s.live && /lost/.test(s.note), JSON.stringify(s)); ok('no page errors', !p.errs.length, p.errs[0]); await p.context().close();
    p = await open('&film=3'); s = await draw(p); await p.evaluate(() => { CITY.draw = () => { throw Error('test'); }; __mnr.render(1, 0); __mnr.render(1, 0); }); s = await p.evaluate(() => ({ live: FILMV.live, note: FILMV.note() })); ok('a drawing error never stops the game: classic', !s.live && /error/.test(s.note) && !p.errs.length, JSON.stringify(s) + p.errs[0]); await p.context().close();
    p = await open('&film=3', null, 402, 874, true); s = await draw(p); ok('phone upright', s.live, JSON.stringify(s)); await p.setViewportSize({ width: 874, height: 402 }); await L.sleep(800); s = await draw(p); s = await draw(p); ok('phone turned: new again', s.live && await p.evaluate(() => { const c = document.getElementById('film'); return c.width > c.height; }), JSON.stringify(s)); await p.context().close();
    p = await open('', () => { localStorage.setItem('mnr_film', '{"slow":1,"q":3}'); window.__say = []; for (const k of ['info', 'warn']) { const f = console[k]; console[k] = (...a) => { __say.push(a.join(' ')); f.apply(console, a); }; } }, 1440, 860); s = await draw(p); ok('too slow here (no graphics card): steps down, then classic, and says so', !s.live && /too slow/.test(s.note), JSON.stringify(s)); const say = await p.evaluate(() => __say.filter(x => /film look/.test(x)));
    ok('an old verdict is tried again, the lightest step (4) comes right before classic, both with the reason in the console', say.length === 2 && /step 4 of 4, a picture took \d+ ms, goal 12 ms/.test(say[0]) && /classic look from now on, the lightest step took \d+ ms a picture, limit 30 ms/.test(say[1]), JSON.stringify(say));
    ok('no page errors', !p.errs.length, p.errs[0]); await p.context().close();
    p = await open('&film=4', null, 402, 670, true); s = await draw(p); ok('the lightest step draws', s.live && s.q === 4 && !p.errs.length, JSON.stringify(s) + p.errs[0]); await p.context().close();
    p = await open('', null, 1440, 860); s = await draw(p); console.log('time of a picture at the last step:', await p.evaluate(() => FILMV.ms), 'ms (software)');
  }
  await b.close(); done('film-test');
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
