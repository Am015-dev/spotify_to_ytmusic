// ===== First game (design: FIRST-GAME.md): one real game against one easy rival, told in four stages. Everything about it lives in G.first, so it saves with the game. =====
const FG = (function () {
  const KEY = 'ccs_first', LEN = { 1: 2, 2: 2, 3: 2 }, R = document.documentElement, $ = id => document.getElementById(id);
  let making = false, snap = null, note = '', idleT = 0, idle = false;
  const NAME = ['', 'Dice and Downtown', 'Claws and hearts', 'New cards', 'The full game'];
  const OPEN = { 1: ['dice, stars, Downtown.', 'collect stars. 20 stars win.'], 2: ['claws and hearts.', 'take your rival\u2019s hearts, keep your own.'],
    3: ['three fresh cards for 2 energy.', 'buy a card that helps you.'], 4: ['nothing more, every rule is on.', 'reach 20 stars or knock out your rival.'] };
  const on = () => typeof G !== 'undefined' && !!(G && G.first);
  const F = () => G.first, mine = () => on() && !G.winner && humanTurn() && !UI.busy && !UI.choice;
  const store = v => { try { v == null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v) } catch (e) { } };
  const saved = () => { try { const g = JSON.parse(localStorage.getItem(KEY)); return saveOK(g) && g.first && !g.winner ? g : null } catch (e) { return null } };
  const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ---- start and resume
  function clean() { snap = null; note = ''; clearTimeout(UI.statsT); Object.assign(UI, { info: false, choice: null, stats: false, intro: false, coach: -1, adv: false, paused: false, pending: false, busy: false, camp: null, firstGame: false }) }
  function go() {
    try { if (GX.open) GX.close() } catch (e) { } try { GXC.close() } catch (e) { }
    clean(); const g = saved();
    if (g) { boot3D(); G = g; G.tf = Object.assign(tfBase(), G.tf || {}); if (F().hold) { render(); return }
      if (G.phase === 'end') { G.phase = 'buy'; G.step = 4 } if (G.phase === 'resolve' || G.phase === 'start') { G.phase = 'roll'; G.step = 1 } fixRoll(); refresh(); return }
    const sv = { n: UI.n, xp: UI.xp, evo: UI.evo, ex: UI.ex, lvl: UI.lvl };
    Object.assign(UI, { xp: 'base', evo: false, ex: {}, lvl: 'easy' }); making = true;
    try { newGame('solo', 2, UI.mon < 6 ? UI.mon : 0) } finally { making = false; Object.assign(UI, sv) }
    render();
  }
  // built inside newGame, before the first turn: I sit in seat 0 and begin
  function seat() { if (!making) return false;
    const [a, b] = G.pl; if (b.human) { [a.m, b.m] = [b.m, a.m]; [a.edeck, b.edeck] = [b.edeck, a.edeck]; a.human = true; b.human = false }
    G.first = { open: 1, stage: 1, turn: 0, since: 0, told: {}, now: null, nowTurn: 0, src: [{}, {}] }; return true }
  function save_() { if (G.winner) { store(null); try { GXT.markDone(TUT_GAME) } catch (e) { } } else store(JSON.stringify(G)) }

  // ---- my turn begins: count it, or stop for the end of a stage first
  function hold() {   // true = the turn waits for the window
    if (cur().human) { const f = F();
      if (f.stage < 4 && f.turn - f.since >= LEN[f.stage]) { f.hold = 1; UI.busy = false; save_(); render(); return true }
      f.turn++ }
    snap = null; note = ''; return false }
  function next(skip) { const f = F(); if (!f.hold) return; delete f.hold; f.open = 1; f.stage = Math.min(4, f.stage + (skip ? 2 : 1)); f.since = f.turn; startTurn(); save_(); render() }
  // the card a stage opens with: Start takes it away; "I know this" goes to the next stage's card
  function start(skip) { const f = F(); if (!f.open) return; if (skip && f.stage < 4) { f.stage++; f.since = f.turn } else delete f.open; save_(); render() }

  // ---- the only arranged dice: no claws from the rival in stage 1, two in its first throw of stage 2 (then it stops)
  function dice(p, fresh) { if (p.human) return; const f = F();
    if (f.stage === 1) G.dice.forEach(d => { while (d.f === 'C') d.f = faceOf(d) });
    if (f.stage === 2 && fresh && !f.hit) { f.hit = 1; G.dice[0].f = G.dice[1].f = 'C'; G.rolls = 0 } }

  // ---- where the stars came from, for the sentence at the end of a stage
  function star(p, n, kind) { const s = F().src[p.i]; s[kind] = (s[kind] || 0) + n }

  // ---- what I do: a rule text ends with my next move; SMASH and buying can be taken back until the turn ends
  function act(ds) {   // false = not now
    const f = F(), a = ds.act || (ds.card !== undefined ? 'buy' : '');
    if (f.hold) return false;
    if (a || ds.opt !== undefined) { if (f.now) { f.told[f.now] = 1; f.now = null } note = '' }
    if (mine() && (a === 'resolve' && G.phase === 'roll' || a === 'buy')) snap = JSON.stringify(G);
    if (a === 'resolve' && mine() && G.phase === 'roll') { const s = scoreDice(cur(), G.dice), left = G.rolls;
      if (left && !s.vp && !s.en && !s.hl && !(s.dmg && (s.targets.length || G.city < 0))) note = `Those dice gave nothing. You had ${many(left, 'roll')} left.` }
    if (a === 'sweep' || a === 'end' || a === 'reroll') snap = null;
    wake(); return true }
  const canUndo = () => !!snap && mine() && G.phase === 'buy';
  function undo() { if (!canUndo()) return; G = JSON.parse(snap); snap = null; note = ''; UI.busy = false; UI.choice = null; UI.banner = ''; if (typeof bfEnd === 'function') bfEnd(); refresh() }

  // ---- the one line: a rule when it first matters, help after 8 quiet seconds, else what the game says itself
  const RULE = {
    three: ['Tap dice to keep them. Three alike score. 20 stars win.', () => '#dice .die'],
    city: ['Downtown: +1 star, +2 a turn, but no healing there.', () => '#pacts [data-act="end"]'],
    heart: [() => inCity(cur().i) ? 'Hearts never heal in Downtown. Yield later to heal outside.' : 'Each heart die heals one heart, but never in Downtown.', () => dieSel(d => d.f === 'H')],
    cards: ['Energy buys one of three cards. Each card bends a rule.', () => '#pshop [data-shop]'],
    energy: ['Energy dice give money for the three cards shown.', () => '#pshop [data-shop]'],
    cost: ['In Downtown every rival claw takes one of your hearts.', () => '.pchip.me,#mon-0'],
    sweep: ['Nothing you like? 2 energy deals three new cards.', () => '#pacts [data-act="sweep"]'] };
  const dieSel = fn => G.dice.map((d, k) => fn(d, k) ? `#dice .die[data-die="${k}"]` : '').filter(Boolean).join(',');
  function due() { const f = F(), p = cur(), roll = G.phase === 'roll' && G.dice.length, buy = G.phase === 'buy', want = k => !f.told[k];
    if (f.stage === 1 && buy && want('city') && inCity(p.i)) return 'city';   // said on the turn it happens
    if (f.nowTurn === f.turn && f.turn > 1) return null;   // one new rule per turn at most (the first turn has two: stars, then Downtown)
    if (f.stage > 1 && buy && want('cards') && G.market.some((_, k) => canBuy(p, k))) return 'cards';
    if (f.stage === 1) return roll && want('three') ? 'three' : buy && want('city') && inCity(p.i) ? 'city' : buy && want('energy') && p.en > 0 ? 'energy' : null;
    if (f.stage === 2 && want('cost') && inCity(p.i)) return 'cost';
    if (f.stage === 2) return roll && want('heart') && p.hp < maxhp(p) && G.dice.some(d => d.f === 'H') ? 'heart' : null;
    if (f.stage === 3) return !buy ? null : want('sweep') && p.en >= 2 ? 'sweep' : null;
    return null }
  function tip() { const p = cur();   // one good move with its reason
    if (G.phase === 'buy') { const k = suggestCard(p); return k >= 0 ? [`${CARDS[base(G.market[k])].n} is a good buy for your ${p.en} energy.`, `#pshop [data-shop="${k}"]`] : ['Nothing more to do here. End your turn.', '#pacts [data-act="end"]'] }
    if (p.vp >= winAt(p)) return [`${winAt(p)} stars reached: SMASH, then End turn to win`, '#pacts [data-act="resolve"]'];
    const m = suggestMask(p), keep = G.dice.filter((d, k) => m[k]), s = scoreDice(p, G.dice), word = { E: 'energy', H: 'hearts', C: 'claws' };
    if (!G.rolls || keep.length === G.dice.length) return [s.vp ? `SMASH! now for ${many(s.vp, 'star')}.` : 'No better roll to hope for: tap SMASH!', '#pacts [data-act="resolve"]'];
    if (!keep.length) return ['Nothing matches yet. Roll all six again.', '#pacts [data-act="reroll"]'];
    const kinds = [...new Set(keep.map(d => d.f))].map(f => word[f] || f + 's'), num = ['3', '2', '1'].find(f => keep.filter(d => d.f === f).length === 2);
    return [`Keep the ${kinds.slice(0, 2).join(' and ')}, then Roll${num ? `: one more ${num} scores` : ''}.`, dieSel((d, k) => m[k] && !d.k) || '#pacts [data-act="reroll"]'] }
  function wake() { idle = false; clearTimeout(idleT); idleT = setTimeout(() => { if (mine() && !F().hold) { idle = true; paint() } }, 8000) }
  document.addEventListener('pointerdown', () => { if (on()) wake() }, true);

  function line() { const f = F(); if (G.winner) return [`Game over: you ${G.pl[0].vp} stars, ${mname(G.pl[1])} ${G.pl[1].vp}. 20 stars or a knockout wins.`, ''];
    if (f.hold || f.open || UI.choice) return ['', ''];
    if (!mine()) { const t = UI.wait ? UI.wline : bfLineText(); return [typeof ppLine === 'function' ? ppLine(t) : t, ''] }
    if (BF.spin && bfNow() < BF.spin.end) return ['Rolling the dice…', ''];
    const w = winCard(cur()); if (w >= 0) return [`This card wins now: ${CARDS[base(G.market[w])].n}.`, `#pshop [data-shop="${w}"]`];
    if (note && G.phase === 'buy') return [note, ''];
    if (!f.now) { const k = due(); if (k) { f.now = k; f.nowTurn = f.turn } }
    if (f.now) { const r = RULE[f.now]; return [typeof r[0] === 'function' ? r[0]() : r[0], r[1]()] }
    if (idle) return tip();
    if (G.phase === 'buy' && f.stage < 3 && !G.market.some((_, k) => canBuy(cur(), k))) return ['End your turn. Your energy is saved for later.', ''];
    return [bfLineText(), ''] }

  // ---- the end of a stage, in words
  const WHY = { dice: 'three alike', city: 'Downtown', card: 'cards' };
  const NEXT = { 1: ['Next: claws', 'Each claw takes a heart, and your rival wants Downtown.'], 2: ['Next: new cards', '2 energy deals three other cards.'], 3: ['Next: the full game', 'Every rule is on. Play this game to 20 stars.'] };
  function verdict() { const [a, b] = G.pl; if (a.vp === b.vp) return `You are level at ${many(a.vp, 'star')}.`;
    const me = a.vp > b.vp, w = me ? a : b, s = F().src[w.i], k = Object.keys(WHY).sort((x, y) => (s[y] || 0) - (s[x] || 0))[0];
    return `${me ? 'You lead' : mname(b) + ' leads'} ${w.vp} to ${me ? b.vp : a.vp}${s[k] ? `, because of ${WHY[k]} (+${s[k]})` : ''}.` }
  function windowHTML() { const s = F().stage, me = G.pl[0];
    if (!F().hold) return `<div class="fgcard"><h2>Stage ${s} of 4: ${NAME[s]}</h2><p>New: ${OPEN[s][0]}</p><p>Goal: ${OPEN[s][1]}</p><div class="acts"><button type="button" class="btn primary" data-fg="start">Start</button>${s < 4 ? '<button type="button" class="btn" data-fg="know">I know this</button>' : ''}</div></div>`;
    return `<div class="fgcard"><h2>Stage ${s} of 4 done</h2><p>${esc(verdict())} You have ${many(me.hp, 'heart')} and ${me.en} energy.</p><p><b>${NEXT[s][0]}.</b> ${NEXT[s][1]}</p><div class="acts"><button type="button" class="btn primary" data-fg="next">Go on</button><button type="button" class="btn" data-fg="${s < 3 ? 'skip' : 'leave'}">${s < 3 ? 'I know this' : 'Stop here'}</button></div></div>` }

  function el(id, tag, cls) { let e = $(id); if (!e) { e = document.createElement(tag); e.id = id; if (cls) e.className = cls; document.body.appendChild(e) } return e }
  function paint() { try { draw() } catch (e) { console.error(e) } }
  function draw() {
    const act = on() && !UI.info; R.classList.toggle('fg', act); ['1', '2', '3', '4'].forEach(k => R.classList.toggle('fg' + k, act && F().stage === +k));
    const ln = el('fgline', 'div'), end = el('fgend', 'div'); ln.setAttribute('aria-live', 'polite');
    document.querySelectorAll('.fgring').forEach(e => e.classList.remove('fgring'));
    if (!act) { ln.hidden = end.hidden = true; return }
    const [t, sel] = line(), f = F(), card = !G.winner && (f.hold || f.open); ln.dataset.stage = `Stage ${f.stage} of 4: ${NAME[f.stage]}`; if (ln.textContent !== t) ln.textContent = t; ln.hidden = !!card || !!UI.choice;
    const hits = sel ? [...document.querySelectorAll(sel)] : [], everyDie = hits.length >= 6 && hits[0].classList.contains('die');   // a ring on every die suggests nothing and reads as kept
    if (!everyDie) hits.forEach((e, k) => { if (k < 6) e.classList.add('fgring') });
    const key = card ? (f.hold ? 'done' : 'open') + f.stage : ''; if ((end.dataset.k || '') !== key) { end.dataset.k = key; end.hidden = !key; if (key) { end.innerHTML = windowHTML(); end.setAttribute('role', 'dialog'); end.setAttribute('aria-label', 'End of the stage'); const b = end.querySelector('button'); if (b) b.focus({ preventScroll: true }) } }
    const pa = $('pacts'); let u = $('fgundo');
    if (canUndo() && pa) { if (!u) { u = document.createElement('button'); u.id = 'fgundo'; u.type = 'button'; u.className = 'btn'; u.dataset.fg = 'undo'; u.innerHTML = '<span class="bl">Undo</span>' } if (u.parentNode !== pa) pa.appendChild(u) } else if (u) u.remove() }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fg]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.fg;
    if (k === 'start') start(false); else if (k === 'know') start(true); else if (k === 'next') next(false); else if (k === 'skip') next(true); else if (k === 'undo') undo(); else if (k === 'leave') { G = null; UI.info = true; render() } }, true);
  setInterval(() => { if (on() && !UI.info) paint(); frameWin() }, 400);   // the dice finish rolling without a render
  function frameWin() { const w = typeof G !== 'undefined' && G && !UI.info && !UI.choice && humanTurn() && G.phase === 'buy' ? winCard(cur()) : -1;
    document.querySelectorAll('.winring').forEach(e => e.classList.remove('winring'));
    if (w >= 0) document.querySelectorAll(`[data-shop="${w}"]`).forEach(e => e.classList.add('winring')) }

  return { go, on, saved, undo, seat, hold, dice, star, act, save: save_, paint, state: () => on() ? Object.assign({ line: $('fgline') && $('fgline').textContent }, F()) : null };
})();
// the words on the Learn button of the title and the menu
const learnWords = () => { const g = FG.saved(); return ['First game: learn in 4 stages', g ? `Go on at stage ${g.first.stage} of 4` : 'A real game. Each rule comes when you need it.'] };
