// Fireside Rings: the door of the inn: title, the choice of a table, menu, settings.
const FRO = (() => {
  const W = FRW, $ = s => document.querySelector(s), KEY = 'fireside-rings-table-v1', ALL = Object.keys(W.PEOPLE);
  let C = { players: 2, rules: 'tour', change: {}, level: 'easy', rival: 'korbin' }; try { C = Object.assign(C, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } };
  const who = () => [C.rival].concat(ALL.filter(p => p !== C.rival)).slice(0, 3);
  const game = () => ({ players: C.players, rules: C.rules, change: C.change, level: C.level, who: who() });
  const mid = { on: {}, off: { hide: 'off' }, inside: { hide: 'inside' } }, midKey = () => C.change.hide || 'on';
  function title() {
    FRP.leave(); const s = FRP.saved(), p = W.PEOPLE[C.rival]; document.body.classList.add('door'); $('#door').hidden = false; $('#choose').hidden = true;
    const f = FR1.saved(), b = (a, t, small, cls) => `<button type="button" class="btn ${cls || ''}" data-a="${a}">${t}${small ? `<small>${small}</small>` : ''}</button>`, table = `${p.n} · ${W.LEVEL[C.level]} · ${W.GAME[C.rules][0]}`;
    const first = b('first', f.done || f.stage < 2 ? 'First game: learn in 4 stages' : 'First game: go on at stage ' + f.stage, '', f.done ? '' : 'go');
    $('#mainacts').innerHTML = (f.done ? '' : first) + (s ? b('resume', 'Go on: ' + (s.G.rules.rounds ? 'round ' + s.G.round : s.G.score.join(' : ')), '', f.done ? 'go' : '') : b('play', 'Play', table, f.done ? 'go' : '')) + b('journey', 'Journey', FRJ.line()) + (f.done ? first : '') + `<div class="more">${b('boxes', 'Boxes and cards')}${b('more', 'More')}</div>`;
    if (FRT.view() && FRT.view().people) FRT.view().people([C.rival], [0, 2]);
    FireEngine.PEG_XY && deco(); FRT.layout();
  }
  function deco() { // a round that somebody left on the table
    const at = [[0, 0, 22, 140], [0, 0, -55, 52], [1, 0, 84, 60], [1, 0, -130, 100], [0, 0, 190, -40], [1, 0, -40, -170], [0, 0, 96, -196]]; FRT.T.items = at.map(([side, , x, y], i) => ({ id: 'd' + i, side, x, y, z: 0, where: 'board' }));
    for (const s of [0, 1]) { for (let i = 0; i < 5; i++) FRT.T.items.push(Object.assign({ side: s, where: 'stack' }, FRT.stackAt(s, i))); for (let i = 0; i < 3 - s; i++) FRT.T.items.push(Object.assign({ side: s, where: 'bowl' }, FRT.bowlAt(s, i))); } FRT.wake();
  }
  function go(f) { FRS.wake(); FRS.play('tap'); document.body.classList.remove('door'); $('#door').hidden = true; $('#choose').hidden = true; f(); }
  const sheet = (h, html, foot) => { $('#choose').innerHTML = `<div class="in"><header><button type="button" class="btn" data-a="title">Back</button><h2>${h}</h2></header><div class="scroll">${html}</div>${foot || ''}</div>`; $('#choose').hidden = false; $('#door').hidden = true; };
  const row = (a, t, d) => `<button type="button" class="opt" data-a="${a}"><b>${t}</b><small>${d}</small></button>`;
  const more = () => sheet('More', '<div class="row list">' + row('play', 'New match', 'Starts at once, at the table you chose.') + row('choose', 'Choose a table', 'Who, how well, how many, how long.') + row('onerule', 'Practise one rule', 'One rule, one position, as often as you like.') + row('rules', 'Rules', 'The whole book, page by page.') + '</div>');
  const oneRule = () => sheet('Practise one rule', '<div class="row list">' + FRR.SETS.map((s, k) => `<button type="button" class="opt" data-set="${k}"><b>${s.n}</b><small>${s.rule}</small></button>`).join('') + '</div>');
  function choose() {
    const opt = (k, v, t, d, on) => `<button type="button" class="opt" data-k="${k}" data-v="${v}" aria-pressed="${on}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</button>`;
    $('#choose').innerHTML = `<div class="in"><header><button type="button" class="btn" data-a="title">Back</button><h2>Choose a table</h2></header><div class="scroll">
      <h3>Who sits across from you?</h3><div class="faces">${ALL.map(p => `<button type="button" class="face" data-k="rival" data-v="${p}" aria-pressed="${p === C.rival}"><img alt="" src="media/face-${p}.webp"><b>${W.PEOPLE[p].n}</b><small>${W.PEOPLE[p].job}</small></button>`).join('')}</div>
      <h3>How well do they shoot?</h3><div class="row four">${Object.keys(W.LEVEL).map(l => opt('level', l, W.LEVEL[l], '', l === C.level)).join('')}</div>
      <h3>How many?</h3><div class="row two">${opt('players', 2, 'Two', 'You against one', C.players === 2)}${opt('players', 4, 'Four, in pairs', 'Your partner sits opposite', C.players === 4)}</div>
      <h3>How long?</h3><div class="row two">${Object.keys(W.GAME).map(g => opt('rules', g, W.GAME[g][0], W.GAME[g][1], g === C.rules)).join('')}</div>
      <h3>No rival disc on the board: where must a shot end?</h3><div class="row three">${opt('mid', 'on', 'At the inner circle', 'In it or touching it', midKey() === 'on')}${opt('mid', 'inside', 'Inside it', 'Wholly inside', midKey() === 'inside')}${opt('mid', 'off', 'Anywhere', 'No such rule', midKey() === 'off')}</div>
      </div><footer><button type="button" class="btn go" data-a="play">Sit down and play</button></footer></div>`; $('#choose').hidden = false; $('#door').hidden = true;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a, k = b.dataset.k;
    if (a === 'play') go(() => FRP.start(game())); else if (a === 'resume') go(() => FRP.resume()); else if (a === 'choose') { FRS.wake(); choose(); } else if (a === 'title') { if (FRP.G()) $('#choose').hidden = true; else title(); } else if (a === 'more') { FRS.wake(); more(); } else if (a === 'onerule') { FRS.wake(); oneRule(); } else if (a === 'rules') GXR.open(); else if (a === 'first') go(() => FR1.open()); else if (a === 'journey') { FRS.wake(); FRJ.open(); } else if (b.dataset.set != null) go(() => FRP.practise(+b.dataset.set));
    else if (k) { const v = b.dataset.v; if (k === 'mid') C.change = mid[v]; else C[k] = k === 'players' ? +v : v; keep(); FRS.play('tap'); const y = $('#choose .scroll').scrollTop; choose(); $('#choose .scroll').scrollTop = y; const n = $(`#choose [data-k="${k}"][data-v="${v}"]`); if (n) n.focus({ preventScroll: true }); if (k === 'rival' && FRT.view().people) FRT.view().people([C.rival], [0, 2]); }
  });
  const flat = () => { try { return localStorage.getItem('fireside-rings-flat') === '1'; } catch (e) { return false; } };
  function boot() {
    GX.init({ key: 'fr' }); GX.noKeys = false;
    GX.settings({ id: 'setd', title: 'Menu', menu: () => document.body.classList.contains('playing') ? [['Rules', () => { GX.close(); GXR.open(); }], ['Practise one rule', () => { GX.close(); oneRule(); }]].concat(FRP.inScene() || FRP.cfg().slot ? [] : [['Boxes and cards', () => { GX.close(); FRBOX.open(); }], ['New match', () => { GX.close(); FRP.start(game()); }, true]], [['Leave the table', () => { GX.close(); FRP.cfg() && FRP.cfg().slot === 'journey' ? FRJ.open() : title(); }]]) : [['Rules', () => { GX.close(); GXR.open(); }], ['Practise one rule', () => { GX.close(); oneRule(); }]],
      graphics: S => S.appendChild(GX.row('Table', GX.seg([['3d', '3D'], ['flat', 'Drawn']], flat() ? 'flat' : '3d', v => { try { localStorage.setItem('fireside-rings-flat', v === 'flat' ? '1' : '0'); } catch (e) { } location.reload(); }, 'Table'), 'The drawn table is lighter for old devices. Your game is kept.')),
      about: { name: 'Fireside Rings', text: 'Wood and stone pictures: ambientCG and Poly Haven, CC0. Fire: AntumDeluge, CC0. 3D: three.js, MIT.' }, shelf: '../' });
    document.documentElement.classList.add('gx-plain'); $('#menub').onclick = () => { FRS.wake(); GX.show('setd'); }; $('#helpb').onclick = () => { FRS.wake(); GXR.open(); };
    GX.onPref(() => FRT.wake()); FRT.look(View2D); FRT.layout(); GXV.watch(() => FRT.layout()); if (document.fonts) document.fonts.ready.then(() => { FRT.view().size(FRT.box()); FRT.wake(); }); title();
  }
  return { title, boot, flat, game, go, oneRule };
})();
