// First-battle bench: plays "First game" (ui.js startGame first) inside the built page, so the hint, Auto and the rules are the game's own.
// Pilot "learner" takes the hint / Auto / ★ choice every turn; "newcomer" any move with the gold aim mark, "random" any legal move. PILOTS=learner,newcomer picks some. Run: python3 build.py && node bench-first-battle.js [N=200]
// Pilot "screen" = "newcomer", but without a gold mark it takes the star the first game shows then (what a player who reads the grid does).
// WHY=1: what each round without a shot had: a gold mark or none, how many rivals.
// GAME=normal plays "Play" as it comes (the default squadrons and rival) in place of the first game; pilot "oldmark" = "newcomer" with the aim mark as it was before 29 Dec (a rival in the arc where it stands now).
// GAME=pair plays the small battle behind the first game's end card.
// Experiments (not saved): TUNE='FIRST_GAME.lvl="novice"' node bench-first-battle.js
// learnDial is private to board.js, so its source is lifted as written
const learnSrc = () => { const m = /^function learnDial[\s\S]*?^(?=\/\/|function )/m.exec(require('fs').readFileSync(require('path').join(__dirname, 'board.js'), 'utf8')); if (!m) throw new Error('learnDial not found'); return m[0]; };
const PW = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch (e) { return require('playwright'); } })();
const os = require('os'), path = require('path');
const N = +process.argv[2] || 200, P = Math.min(os.cpus().length, N);

function play(pilot, seed, normal) {
  let rn = seed; Math.random = () => (rn = rn * 48271 % 2147483647) / 2147483647;   // same seed, same game
  freshSeed = () => seed; UI.sugCache = null; if (normal === 'pair') naFull(); else if (normal === 'normal') startGame('solo'); else startGame('solo', null, true);
  let shots = 0, was = 0; let mark = null; const why = {}, note = w => why[w] = (why[w] || 0) + 1; const any = a => a[Math.floor(Math.random() * a.length)];
  for (let n = 0; !G.winner && G.round <= 40 && n < 5000; n++) {
    if (mark && G.round !== mark.r) { note(shots > was ? 'shot' : (mark.aim ? 'mark' : 'no mark') + (ship(mark.s).alive ? ', ' : ' (I was lost), ') + mark.n + ' rivals'); was = shots; mark = null; }
    if (G.phase === 'roundend') { startRound(); continue; }
    const k = sideToAct();
    if (k < 0) throw new Error('nobody to act in ' + G.phase);
    if (k !== 0) { aiStep(); continue; }
    let mv;
    if (pilot === 'random') { const v = validMoves(0); mv = any(v); }
    else if (G.phase === 'plan' && (pilot === 'newcomer' || pilot === 'screen' || pilot === 'oldmark')) {   // any move that shows the gold aim mark, else any that is not red, on a rock or off the mat
      const s = alive().find(x => x.side === 0 && x.dial == null), L = dialOf(s), ok = L.map((m, i) => i).filter(i => exColor(s, L[i]).c !== 'r' && dialOK(s, L[i]) && !offBoard(finalPose(s, B(s), L[i]), B(s)) && !rockHits(s, L[i])), am = pilot === 'oldmark' ? L.map(m => inArcOf(s, finalPose(s, B(s), m)).length) : aimMoves(s), aim = ok.filter(i => am[i]);
      mark = { s: s.id, aim: aim.length, r: G.round, n: alive().filter(e => e.side === 1).length }; mv = { act: 'dial', ship: s.id, m: aim.length ? any(aim) : pilot === 'screen' ? learnDial(s) : ok.length ? any(ok) : learnDial(s) }; }
    else if (G.phase === 'plan') { const s = alive().find(x => x.side === 0 && x.dial == null); mv = { act: 'dial', ship: s.id, m: learnDial(s) }; }
    else if (G.phase === 'ask') mv = { act: 'ask', k: recOpt(G.q).o.k };
    else if (G.phase === 'action') { const s = ship(G.cur), a = recAct(s); mv = validMoves(0).find(m => m.a === a) || { act: 'action', a: 'skip' }; }
    else if (G.phase === 'target') {   // the ★ target of targetHTML: most expected damage
      const s = ship(G.cur); let bv = -1; mv = { act: 'fire', w: 'skip' };
      for (const w of weaponsFor(s)) for (const t of w.targets) { const d = ship(t.id), sd = shotDice(s, w, t, d), e = expDmg(sd.atk, sd.def, s.focus > 0 || s.tl === d.id, d.focus > 0); if (e > bv) { bv = e; mv = { act: 'fire', w: w.k, t: t.id }; } }
    }
    else mv = { act: G.phase, k: (G.phase !== 'damod' && recMod()) || 'done' };
    if (mv.act === 'fire' && mv.w !== 'skip') shots++;
    const r = performMove(mv, 0);
    if (!r.success) throw new Error(r.error);
  }
  return { win: G.winner === 'P1', rounds: G.round, shots, why };
}

(async () => {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pages = await Promise.all(Array.from({ length: P }, async () => {
    const p = await (await b.newContext()).newPage();
    await p.goto('file://' + path.resolve(__dirname, process.env.PAGE || 'nebula.html'));
    await p.evaluate(tune => { render = refresh = boot3D = camView = sfx = function () {}; ANIM = 0; AIDELAY = 0; if (tune) eval(tune);
      const poly = rockPoly, kept = new WeakMap(); rockPoly = o => { const k = [o.x, o.y, o.r, o.rot, o.h, o.wreck].join(), c = kept.get(o); if (c && c.k === k) return c.v; const v = poly(o); kept.set(o, { k, v }); return v; };   // a rock's outline once, not 10 000 times: the bench in half the time, same games
    }, process.env.TUNE || '');
    await p.addScriptTag({ content: learnSrc() + play.toString() });
    return p;
  }));
  for (const pilot of (process.env.PILOTS || 'learner,newcomer,random').split(',')) {
    const res = (await Promise.all(pages.map((p, i) => p.evaluate(([pilot, i, P, N, normal]) => {
      const out = []; for (let g = i; g < N; g += P) out.push(play(pilot, 1000 + g, normal)); return out;
    }, [pilot, i, P, N, process.env.GAME])))).flat();
    const r = res.map(x => x.rounds).sort((a, c) => a - c), q = f => r[Math.floor(f * (N - 1))];
    console.log(`${pilot.padEnd(7)} N=${N} wins ${(100 * res.filter(x => x.win).length / N).toFixed(1)}%  rounds p10=${q(.1)} median=${q(.5)} p90=${q(.9)}  in 6-12: ${(100 * r.filter(x => x >= 6 && x <= 12).length / N).toFixed(0)}%  no shot ${(100 - 100 * res.reduce((a, x) => a + x.shots, 0) / res.reduce((a, x) => a + x.rounds, 0)).toFixed(0)}%`);
    if (process.env.WHY) { const w = {}; for (const x of res) for (const k in x.why) w[k] = (w[k] || 0) + x.why[k]; console.log('   ', JSON.stringify(w)); }
  }
  await b.close();
})();
