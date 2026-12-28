// Fireside Rings: the first game, one evening against Korbin in four stages (JOURNEY.md, A). A stage lays positions on the real table and lets the engine judge; no rule is added here.
// Any fair shot moves on. Three misses: an easier position with one line why. "I know this" skips a stage; the stage is kept on reload.
const FR1 = (() => {
  const E = FireEngine, A = FireAI, KEY = 'fireside-rings-first-v1', $ = s => document.querySelector(s), LEARN = 0.4;   // LEARN: Korbin's hand in stage 4, measured with tools/clumsy.js
  const NAMES = ['Your first shot', 'Hit the blue disc', 'Out, in and hidden', 'A whole short round'], CFG = { players: 2, rules: 'tour', change: {}, level: LEARN, who: ['korbin', 'resi', 'tilo'] };
  const GOAL = ['You are red. Get a disc into the inner circle, or into the hole. Pull it back and let go: it flies the other way, and <b>a longer pull is a harder shot</b>. Sideways, it slides along the line.', 'Korbin shoots too. When a blue disc lies on the board, you must hit one. Miss, and your disc goes out.', 'Three shots: knock a blue disc off, shoot for the hole, hide behind a peg.', 'Six discs each. Korbin begins, so the last shot is yours. Whoever has more points on the table takes the round.'];
  let now = { stage: 1, done: false }, last = null, miss = 0, part = 0, easy = false; try { now = Object.assign(now, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  const keep = o => { Object.assign(now, o); try { localStorage.setItem(KEY, JSON.stringify(now)); } catch (e) { } };
  const pos = (discs, twenties) => { const G = E.newGame({ rules: 'tour', seed: (Math.random() * 1e9) | 0, lead: 0 }); G.left = [8, 8]; G.discs = discs.map(([x, y, side], i) => ({ id: i + 1, side, x, y })); G.nextId = discs.length + 1; if (twenties) G.twenties = twenties.slice(); return G; };
  function bar(more) { const b = $('#bar'); b.hidden = false; b.querySelector('b').textContent = 'Stage ' + now.stage + ' of 4: ' + NAMES[now.stage - 1] + (more ? ', shot ' + more + ' of 3' : ''); }
  const card = (html, btns) => { $('#bar').hidden = true; FRP.card('<p class="k">Stage ' + now.stage + ' of 4</p>' + html, btns, 'stage'); };
  const lay = (G, said) => { FRP.table(G, said); bar(now.stage === 3 ? part + 1 : 0); FRP.go(); };

  function open() { stage(Math.max(1, Math.min(4, now.stage)), true); }
  function stage(n, fresh) {
    if (n > 4) return match(); keep({ stage: n }); miss = part = 0; easy = false; if (fresh || n > 2) last = null;
    const G = n === 4 ? E.newGame({ rules: 'youth', change: { rounds: 1 }, lead: 1, seed: (Math.random() * 4294967296) >>> 0 }) : n === 3 ? pos(THREE[0].d) : n === 2 && last ? last : pos([]);
    if (n === 2) G.turn = 1; FRP.scene({ G, cfg: CFG, plain: true, said: '', ask, after, rival, over });
    card(`<h2>${NAMES[n - 1]}</h2><p>${GOAL[n - 1]}</p>`, [['Let’s go', () => { bar(n === 3 ? 1 : 0); FRP.go(); }], ['I know this', know]]);
  }
  function know() { if (now.stage === 4) keep({ done: true }); stage(now.stage + 1, true); }
  function match() { keep({ done: true, stage: 1 }); $('#bar').hidden = true; FRO.go(() => FRP.start({ players: 2, rules: 'tour', change: {}, level: 'easy', who: ['korbin', 'resi', 'tilo'] })); }

  // stage 3: three shots, each with its own position
  const THREE = [
    { line: 'Knock a blue disc off the board.', d: [[0, 200, 1], [150, 100, 1]], easy: [[-20, 250, 1], [20, 250, 1]], why: 'Now they lie close to the edge. Pull far back.', want: r => r.gone.some(g => g.side === 1), yes: 'Off the board: no points for Korbin.', no: 'You hit it, but it stayed on. That is fair too.' },
    { line: 'Shoot for the hole: 20.', d: [[0, 35, 0], [-30, 18, 0], [30, 18, 0]], why: 'Straight up the middle, a little further back.', want: r => r.twenties[0] > 0, yes: 'In the hole: 20. It goes into your bowl.', no: 'Close: that counts as well. The hole would be 20.' },
    { line: 'Hit the blue disc softly, stay near a peg.', d: [[39, 10, 1]], easy: [[0, -40, 1]], why: 'Korbin moves his disc into the middle.', want: (r, G) => { const m = r.discs.find(d => d.id === r.id); return !!m && A.open(G, m, r.discs) <= .4; }, yes: 'Well hidden.', no: 'Fair, but he can see your disc.' }
  ];
  const START = ['', 'The red discs behind it stop a hard shot.', 'Then Korbin shoots at you.'];
  function ask(G) { if (now.stage === 3 && G.turn === 0) return THREE[part].line; return null; }

  async function after(e) {
    if (now.stage === 4) return;
    if (e.seat) { if (now.stage === 3) { wrap3(e); return 'stop'; } if (e.G.discs.some(d => d.side === 1)) return; again(pos([[-40, -160, 1]]), 'Korbin lays a blue disc on the board for you.'); return 'stop'; }
    const r = e.r;
    if (r.foul) { // the table goes back as it was; after three misses it gets easier
      miss++; const T = THREE[part]; let G = e.before, why = e.text + ' Try again.';
      if (miss === 3) { easy = true; if (now.stage === 1) { G = pos([[-34, 60, 0], [0, 70, 0], [34, 60, 0]], e.before.twenties); why = 'Three red discs stand behind the hole now. They stop a hard shot.'; } else if (now.stage === 2) { G = pos([[0, -190, 1]], e.before.twenties); why = 'Korbin moves his disc closer, straight ahead of you.'; } else { if (T.easy) G = pos(T.easy); why = T.why; } }
      again(G, why); return 'stop';
    }
    const m = r.discs.find(d => d.id === r.id), p = r.facts.some(f => f.type === 'twenty' && f.disc === r.id) ? 20 : m ? E.ptsAt(m.x, m.y) : 0;
    if (now.stage === 1) { last = e.G; last.left = [8, 8]; done([(p === 20 ? 'Your disc fell into the <b>hole: 20</b>.' : p === 15 ? 'Your disc lies in the <b>inner circle: 15</b>.' : p === 10 ? 'Your disc touches the inner circle. That is allowed, and <b>on a line the lower number counts: 10</b>.' : 'Your shot pushed a red disc to the inner circle. That counts too.'), 'When all discs are shot, <b>the most points on the table win the round</b>.'], worth()); return 'stop'; }
    if (now.stage === 2) { const fell = r.facts.some(f => f.type === 'twenty' && f.side === 1) ? ['Your shot put a <b>blue disc into the hole</b>: that 20 is Korbin’s.'] : []; done(['You hit it' + (miss ? '' : ' at once') + ': <b>everything stays where it stops</b>' + (p ? '. Yours lies on ' + p : '') + '.', ...fell, 'Miss, and <b>your disc goes out</b>, with every red disc it moved.', 'No blue disc on the board: reach the inner circle, or your disc goes out.']); return 'stop'; }
    const T = THREE[part], good = T.want(r, e.before); got[part] = good;
    const fell = r.facts.some(f => f.type === 'twenty' && f.side === 1) ? 'A blue disc fell into the hole: 20 for Korbin.' : '';
    if (part === 2) { said3 = good ? T.yes : T.no; return; }   // now Korbin answers
    part++; miss = 0; easy = false; again(pos(THREE[part].d), (fell || (good ? T.yes : T.no)) + ' ' + START[part]); return 'stop';
  }
  const got = [false, false, false]; let said3 = '';
  function again(G, said) { if (now.stage === 1 || now.stage === 3 || G.turn === 1) G.turn = 0; G.left = [8, 8]; lay(JSON.parse(JSON.stringify(G)), said); }
  function wrap3(e) {
    const hit = !e.r.foul, there = e.before.discs.some(d => d.side === 0), peg = e.r.events.some(v => v.type === 'peg' && v.a === e.r.id);
    done(['<b>Off the board</b>: no points for Korbin' + (got[0] ? '. You did it.' : '. Pull harder for it.'), '<b>In the hole</b>: 20, safe in the bowl' + (got[1] ? '. You did it.' : '.'), '<b>Behind a peg</b>: ' + (!there ? 'your disc must stay on the board for that.' : !hit && peg ? 'the peg stopped Korbin, and his disc went out.' : hit ? 'he still found your disc. Closer to the peg is safer.' : 'Korbin missed your disc, so his went out.')]);
  }
  function done(lines, pic) { const n = now.stage; keep({ stage: n + 1 }); now.stage = n; card(`<h2>What you know now</h2>${pic || ''}<ul>${lines.map(l => '<li>' + l + '</li>').join('')}</ul>`, [['Next: ' + NAMES[n], () => stage(n + 1)], ['Once more', () => stage(n, true)]]); }
  function worth() { // the board with its four numbers
    const n = 300, c = FRA.cv(n, n), x = c.getContext('2d'), k = n / 2 / 345; x.save(); x.beginPath(); x.arc(n / 2, n / 2, n / 2 - 2, 0, 7); x.clip(); x.drawImage(FRA.board(n), 0, 0); x.restore(); x.translate(n / 2, n / 2); x.fillStyle = '#1f0d05'; x.beginPath(); x.arc(0, 0, 19 * k, 0, 7); x.fill();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 25px system-ui,sans-serif'; for (const [t, a, b] of [['20', 0, 0], ['15', -82, 12], ['10', 112, 108], ['5', -178, -190]]) { x.fillStyle = '#33190b'; x.beginPath(); x.arc(a * k, b * k, 19, 0, 7); x.fill(); x.fillStyle = '#ffd75e'; x.fillText(t, a * k, b * k + 2); }
    return `<div class="worth"><img alt="Hole 20, inner circle 15, middle ring 10, outer ring 5" src="${c.toDataURL()}"><p>In the hole <b>20</b><br>Inner circle <b>15</b><br>Middle ring <b>10</b><br>Outer ring <b>5</b></p></div>`;
  }

  // Korbin is a friend: of the shots he could play he takes one that brings up the rule of the stage. Every shot is a legal one, judged by the engine.
  function rival(G) {
    if (now.stage === 4) return null; const rnd = E.rng(G.seed + G.shots), L = A.level(1), mineId = (G.discs.filter(d => d.side === 0).pop() || {}).id, plan = s => ({ meant: Object.assign({ plan: s.target ? 'take-out' : 'hole' }, s), shot: s });
    const list = A.ideas(G, L); let i = 0; const next = () => i < list.length ? list[i++] : Object.assign({}, list.length ? list[(rnd() * list.length) | 0] : { a: 0, v: 900 }, { dir: (list.length ? list[0].dir : 0) + (rnd() - .5) * 8, v: 700 + rnd() * 1500 });
    for (let k = 0; k < 240; k++) {
      const s = next(); if (E.check(G, s)) continue; const r = E.resolve(G, s), d = r.discs.find(o => o.id === r.id);
      if (now.stage === 2 && !r.foul && d && d.y < 120 && Math.hypot(d.x, d.y) > 40 && A.open(G, d, r.discs) >= .6) return plan(s);
      if (now.stage === 3 && r.foul) { const v = r.events.find(o => o.type === 'peg' || o.type === 'knock'); if (v && v.type === 'peg' && v.a === r.id) return plan(Object.assign({ target: mineId }, s)); }
    }
    return A.move(G, 0);
  }

  // stage 4: the count is the match's; here only what comes after it
  function over(e, row) {
    if (!FRP.G().over) { card(`<h2>Level</h2>${FRP.tally(row)}<p>One more round decides, as in a match.</p>`, [['Next round', () => { FRP.table(FRP.G(), 'One more round.'); bar(); FRP.go(); }]]); return true; }
    const w = e.side === 0, t = 20 * Math.abs(row.t[0] - row.t[1]), all = Math.abs(row.c[0] - row.c[1]), hole = (row.t[e.side] > row.t[1 - e.side]) && t * 2 >= all; keep({ done: true, stage: 1 }); now.stage = 4;
    card(`<h2>${w ? 'The round is yours' : 'Korbin takes the round'}</h2>${FRP.tally(row)}<p>${hole ? 'The hole decided it.' : 'The discs that stayed on the board decided it.'} A match is four such rounds, eight discs each, 2 points a round.</p>`, [['Play the match', match], ['Once more', () => stage(4, true)]]); FRS.play(w ? 'win' : 'lose'); return true;
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-a="know"]')) know(); });
  return { open, saved: () => now, LEARN };
})();
