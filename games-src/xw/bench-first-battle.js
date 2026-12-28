// First-battle bench: plays "First game" (ui.js startGame first) inside the built page, so the hint, Auto and the rules are the game's own.
// Pilot "learner" takes the hint / Auto / ★ choice every turn; "random" takes any legal move. Run: python3 build.py && node bench-first-battle.js [N=200]
// Experiments (not saved): TUNE='FIRST_GAME.lvl="novice"' node bench-first-battle.js
// learnDial is private to board.js, so its source is lifted as written
const learnSrc = () => { const m = /^function learnDial[\s\S]*?^(?=\/\/|function )/m.exec(require('fs').readFileSync(require('path').join(__dirname, 'board.js'), 'utf8')); if (!m) throw new Error('learnDial not found'); return m[0]; };
const PW = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch (e) { return require('playwright'); } })();
const os = require('os'), path = require('path');
const N = +process.argv[2] || 200, P = Math.min(os.cpus().length, N);

function play(pilot, seed) {
  freshSeed = () => seed; startGame('solo', null, true);
  const any = a => a[Math.floor(Math.random() * a.length)];
  for (let n = 0; !G.winner && G.round <= 40 && n < 5000; n++) {
    if (G.phase === 'roundend') { startRound(); continue; }
    const k = sideToAct();
    if (k < 0) throw new Error('nobody to act in ' + G.phase);
    if (k !== 0) { aiStep(); continue; }
    let mv;
    if (pilot === 'random') { const v = validMoves(0); mv = any(v); }
    else if (G.phase === 'plan') { const s = alive().find(x => x.side === 0 && x.dial == null); mv = { act: 'dial', ship: s.id, m: learnDial(s) }; }
    else if (G.phase === 'ask') mv = { act: 'ask', k: recOpt(G.q).o.k };
    else if (G.phase === 'action') { const s = ship(G.cur), a = recAct(s); mv = validMoves(0).find(m => m.a === a) || { act: 'action', a: 'skip' }; }
    else if (G.phase === 'target') {   // the ★ target of targetHTML: most expected damage
      const s = ship(G.cur); let bv = -1; mv = { act: 'fire', w: 'skip' };
      for (const w of weaponsFor(s)) for (const t of w.targets) { const d = ship(t.id), sd = shotDice(s, w, t, d), e = expDmg(sd.atk, sd.def, s.focus > 0 || s.tl === d.id, d.focus > 0); if (e > bv) { bv = e; mv = { act: 'fire', w: w.k, t: t.id }; } }
    }
    else mv = { act: G.phase, k: (G.phase !== 'damod' && recMod()) || 'done' };
    const r = performMove(mv, 0);
    if (!r.success) throw new Error(r.error);
  }
  return { win: G.winner === 'P1', rounds: G.round };
}

(async () => {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pages = await Promise.all(Array.from({ length: P }, async () => {
    const p = await (await b.newContext()).newPage();
    await p.goto('file://' + path.join(__dirname, 'nebula.html'));
    await p.evaluate(tune => { render = refresh = boot3D = camView = sfx = function () {}; ANIM = 0; AIDELAY = 0; if (tune) eval(tune); }, process.env.TUNE || '');
    await p.addScriptTag({ content: learnSrc() + play.toString() });
    return p;
  }));
  for (const pilot of ['learner', 'random']) {
    const res = (await Promise.all(pages.map((p, i) => p.evaluate(([pilot, i, P, N]) => {
      const out = []; for (let g = i; g < N; g += P) out.push(play(pilot, 1000 + g)); return out;
    }, [pilot, i, P, N])))).flat();
    const r = res.map(x => x.rounds).sort((a, c) => a - c), q = f => r[Math.floor(f * (N - 1))];
    console.log(`${pilot.padEnd(7)} N=${N} wins ${(100 * res.filter(x => x.win).length / N).toFixed(1)}%  rounds p10=${q(.1)} median=${q(.5)} p90=${q(.9)}  in 6-12: ${(100 * r.filter(x => x >= 6 && x <= 12).length / N).toFixed(0)}%`);
  }
  await b.close();
})();
