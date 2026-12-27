// The faults of proof/newcomer/REPORT.md, one check each (numbered as there). Build first, then:  node newcomer-test.js
// SHOTS=<dir> also writes a picture of each fixed screen, phone 402x724 and laptop 2048x1085.
const PW = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.HTML || path.join(__dirname, 'lantern-dive.html')), LIVE = path.join(__dirname, '..', '..', '..', 'games', 'lantern-dive');
const sleep = ms => new Promise(r => setTimeout(r, ms)), probs = [];
const ok = (cond, n, what) => { if (!cond) probs.push('#' + n + ' ' + what); };
const SHOTS = process.env.SHOTS;

// ---- engine: #2, no computer diver ends up with "no tricks" and a job that needs a trick ----
const LD = require('./src/engine.js'); require('./src/ai.js');
for (const np of [3, 4, 5]) {
  let bad = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const G = LD.newGame({ players: np, seed, ai: new Array(np).fill('normal'), mission: { kind: 'log', id: 32 } });
    for (let k = 0; k < 40 && G.phase === 'assign'; k++) { const s = LD.pending(G)[0]; LD.apply(G, s, LD.AI.choose(G, s)); }
    for (let s = 0; s < np; s++) { const ids = G.tasks.filter(t => t.owner === s).map(t => t.id); if (ids.includes(73) && ids.some(LD.needsTrick)) bad++; }
  }
  ok(bad === 0, 2, np + ' computer divers made the impossible pair ' + bad + ' times in 60 deals');
}
ok(LD.needsTrick(84) && LD.needsTrick(79) && !LD.needsTrick(70) && !LD.needsTrick(73), 2, 'needsTrick is wrong');

(async () => {
  const b = await PW.chromium.launch(!fs.existsSync(PW.chromium.executablePath()) && fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const [tag, W, H] of [['phone', 402, 724], ['laptop', 2048, 1085]]) {
    const ph = tag === 'phone';
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: ph });
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'gns.test') return r.abort(); if (u.pathname === '/') return r.fulfill({ status: 200, contentType: 'text/html', body: html }); const f = path.join(LIVE, decodeURIComponent(u.pathname)); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage(); p.on('pageerror', e => probs.push(tag + ' PAGE ERROR ' + e.message));
    const url = 'https://gns.test/' + (ph ? '?phone=1' : '');
    const fresh = async () => { await p.goto(url); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('gxt-lantern-dive', '{"done":1}'); localStorage.setItem('ld-rulesteps', '{"vote":1,"handover":1,"volunteer":1,"murky":1,"narc":1,"clock":1,"drone":1}'); }); await p.reload(); await sleep(900); };
    const shot = async n => { if (SHOTS) { await sleep(500); await p.screenshot({ path: path.join(SHOTS, tag + '-' + n + '.png') }); } };
    const text = sel => p.evaluate(s => Array.from(document.querySelectorAll(s)).map(e => e.textContent).join(' | '), sel);
    // a quick game with the computers held still, so the screen under test stays
    const start = (o, goal) => p.evaluate(([o, goal]) => { AIDELAY = 1e7; UI.seed = o.seed || 5; newGame('vs', Object.assign({ noGoal: !goal, np: 4, kind: 'log' }, o)); }, [o, !!goal]);
    await fresh();

    ok(await text('.tag') && !/With 1 extra/.test(await text('.tag')) && /bonus dives/.test(await text('.tag')), 13, 'title line: ' + await text('.tag'));
    // #1 picker, #10 timed dives
    await p.evaluate(() => { UI.sv = 'setup'; UI.cfgOpen = true; UI.opt = null; const o = optObj(); o.mission = 101; renderStart(); });
    ok(await p.evaluate(() => { const c = document.querySelectorAll('.lcell.cur'); return c.length === 1 && c[0].dataset.v === '101'; }), 1, 'the gold frame is not on 16a');
    ok(/16a/.test(await text('#cfg .ssub')), 1, 'picker line: ' + await text('#cfg .ssub'));
    await p.evaluate(() => document.querySelector('.lcell.cur').scrollIntoView({ block: 'center' })); await shot('01-picker');
    const cell = v => text('.lcell[data-v="' + v + '"]');
    ok(/clock off: murky water/.test(await cell(14)), 10, 'dive 14: ' + await cell(14));
    ok(/clock off: difficulty 12/.test(await cell(26)), 10, 'dive 26: ' + await cell(26));
    await p.evaluate(() => { optObj().timer = true; renderStart(); }); ok(/timed/.test(await cell(14)) && !/clock off/.test(await cell(14)), 10, 'clock on: ' + await cell(14));

    // #2 the warning on the job card
    await start({ mission: 32, np: 3 }); await p.evaluate(() => { let k = 0; while (actorSeat() !== viewSeat() && k++ < 9) LD.apply(G, G.as.actor, LD.AI.choose(G, G.as.actor)); render(); });
    const warn = await p.evaluate(() => { const i = G.tasks.findIndex(t => t.id === 73); if (G.tasks[i].owner >= 0) return 'taken'; UI.job = i; showDlg({ job: i }); return document.querySelector('.jview').textContent; });
    ok(/need(s)? a trick/.test(warn), 2, 'no warning on "Win no tricks": ' + warn); await shot('02-warning');

    // #3 and #12 the tutorial's words
    const tut = await p.evaluate(() => tutSteps().slice(0, 3).map(s => s.say));
    ok(/Lead \(play first\)/.test(tut[0]) && /trick: all three/.test(tut[1]), 12, '"lead" and "trick" unexplained: ' + tut.slice(0, 2));
    ok(/Tap Dag's picture/.test(tut[2]), 12, 'step 3: ' + tut[2]);
    ok(tut.every(s => s.split(/\s+/).length <= 12), 12, 'a step is over 12 words');
    await p.evaluate(() => { AIDELAY = 60; tutStart(); }); await sleep(1500);
    await p.evaluate(() => tapHand(tcard('C9'))); await p.waitForSelector('#tapon', { timeout: 15000 }); await (ph ? p.tap('#tapon') : p.click('#tapon'));
    await p.waitForFunction(() => GXT.state().id === 'readping' && GXT.state().shown, null, { timeout: 15000 }).catch(() => ok(false, 12, 'step 3 did not show')); await shot('12-step3');
    const end = await p.evaluate(() => String(tutStart));
    ok(['fourth diver', 'pass', 'flare', 'signal'].every(w => end.includes(w)) && !/You know the rules/.test(end), 3, 'tutorial end card does not name the four new things');
    await fresh();

    // #4 flare prompt with Hints off; #7 the token label
    await start({ mission: 3 }); await p.evaluate(() => { UI.prefs.hints = false; UI.coach.level = 'off'; let k = 0; while (G.phase === 'assign' && k++ < 20) LD.apply(G, G.as.actor, LD.AI.choose(G, G.as.actor)); G.phase = 'distress'; G.cap = viewSeat(); render(); });
    const flare = await text('#prompt'); ok(/all pass one card/i.test(flare) && /attempt/.test(flare), 4, 'flare prompt: ' + flare); await shot('04-flare');
    ok(await text('#mine .sgt') !== 'Ready', 7, 'token label reads Ready');

    // #5 drawn card, #6 murky / narcosis
    await start({ mission: 21, seed: 9 }, true);
    ok(/Drawn/.test(await text('#dlg')), 5, 'goal card has no drawn card'); await p.evaluate(() => dlgOk());
    const plate = await text('#drawnchip'); ok(/Drawn .+: (normal signals|murky water|deep narcosis)/.test(plate), 5, 'table: ' + plate); await shot('05-drawn');
    const says = await p.evaluate(() => RULE_STEPS.filter(r => r.id === 'murky' || r.id === 'narc').map(r => r.say));
    ok(/highest, lowest or only/.test(says[0]) && /no signal/.test(says[1]), 6, 'bubbles: ' + says);
    await start({ mission: 11 }); await p.evaluate(() => { let k = 0; while (G.phase !== 'play' && k++ < 40) { const s = LD.pending(G)[0]; const m = LD.moves(G, s); LD.apply(G, s, m.find(x => x.t === 'nosig') || m.find(x => x.t === 'dist' && !x.on) || LD.AI.choose(G, s)); } G.pool = 0; G.trick.turn = G.trick.lead = viewSeat(); UI.preReady = true; render(); });
    ok(/No signal tokens left/.test(await text('#prompt')) && /none left/.test(await text('#mine .pool')), 6, 'empty pool: ' + await text('#prompt') + ' / ' + await text('#mine .pool')); await shot('06-notokens');

    // #8 everyone else passed
    for (let seed = 1; seed < 40; seed++) { await start({ mission: 1, seed }); if (await p.evaluate(() => G.as.order[3] === viewSeat())) break; }
    await p.evaluate(() => { for (let k = 0; k < 3; k++) LD.apply(G, G.as.actor, { t: 'pass' }); render(); });
    ok(/Everyone else passed/.test(await text('#prompt')), 8, 'prompt: ' + await text('#prompt')); await shot('08-passed');

    // #9 goal cards
    for (const m of [10, 14, 17, 26, 32]) {
      await start({ mission: m }, true);
      ok(await p.evaluate(() => document.getElementById('dlg').textContent.includes(G.mission.rule)), 9, 'goal of dive ' + m + ' lacks its rule');
      ok(await p.evaluate(() => { const r = document.querySelector('#dlg [data-a=dlgok]').getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; }), 9, 'goal of dive ' + m + ': button off screen');
      if (m === 26) await shot('09-goal');
    }
    // #11 job names
    const names = await p.evaluate(() => D.tasks.slice(0, 96).map(t => t.s));
    ok(!names.some(s => /3 colours|total|Trick: equal|Win equal/.test(s)), 11, 'unclear names left'); ok(names.every(s => s.length <= 32), 11, 'name too long');
    await start({ mission: 3 }); ok(await p.evaluate(() => { G.tasks[0].id = 47; return jobShort(0); }) === 'Win a trick over 28', 11, 'high total name lacks the number');

    // #13 no "failed" while the last card flies; signal sign clear of the prompt
    await start({ mission: 3 });
    ok(await p.evaluate(() => { G.phase = 'over'; G.result = { ok: false }; UI.now = { s: 1, c: 0 }; const a = actModel(0).p; UI.now = null; return !/failed/.test(a) && /failed/.test(actModel(0).p); }), 13, 'failed message shows before the card lands');
    await start({ mission: 3 }); await p.evaluate(() => { let k = 0; while (G.phase !== 'signal' && G.phase !== 'play' && k++ < 40) { const s = LD.pending(G)[0]; const m = LD.moves(G, s); LD.apply(G, s, m.find(x => x.t === 'dist' && !x.on) || LD.AI.choose(G, s)); } UI.preReady = false; if (G.phase === 'play') G.trick.turn = G.trick.lead = viewSeat(); render(); sigStart(); const s = [...pingSpots(viewSeat()).entries()].find(e => e[1] === 'high'); tapHand(s[0]); });
    await sleep(600);
    const hit = await p.evaluate(() => { const a = document.querySelector('#hand .pkw').getBoundingClientRect(), b = document.getElementById('prompt').getBoundingClientRect(); return { top: Math.round(a.top), bottom: Math.round(b.bottom) }; });
    ok(hit.top >= hit.bottom, 13, tag + ': the prompt reaches the signal sign ' + JSON.stringify(hit)); await shot('13-signal');
    await ctx.close();
  }
  await b.close(); console.log(probs.length ? 'PROBLEMS ' + probs.length + '\n  ' + probs.join('\n  ') : 'PROBLEMS 0'); process.exit(probs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
