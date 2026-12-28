// Fireside Rings: the door of the inn: title, the choice of a table, menu, settings. Places for "First game" and "Journey" are kept in #slots (step 3).
const FRO = (() => {
  const W = FRW, $ = s => document.querySelector(s), KEY = 'fireside-rings-table-v1', ALL = Object.keys(W.PEOPLE);
  let C = { players: 2, rules: 'tour', change: {}, level: 'easy', rival: 'korbin' }; try { C = Object.assign(C, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch (e) { } };
  const who = () => [C.rival].concat(ALL.filter(p => p !== C.rival)).slice(0, 3);
  const game = () => ({ players: C.players, rules: C.rules, change: C.change, level: C.level, who: who() });
  const mid = { on: {}, off: { hide: 'off' }, inside: { hide: 'inside' } }, midKey = () => C.change.hide || 'on';
  function title() {
    FRP.leave(); const s = FRP.saved(), p = W.PEOPLE[C.rival]; document.body.classList.add('door'); $('#door').hidden = false; $('#choose').hidden = true;
    $('#mainacts').innerHTML = (s ? '<button type="button" class="btn go" data-a="resume">Go on: ' + (s.G.rules.rounds ? 'round ' + s.G.round : s.G.score.join(' : ')) + '</button>' : '') + `<button type="button" class="btn ${s ? '' : 'go'}" data-a="play">${s ? 'New match' : 'Play'}<small>${p.n} · ${W.LEVEL[C.level]} · ${W.GAME[C.rules][0]}</small></button>`;
    if (FRT.view() && FRT.view().people) FRT.view().people([C.rival], [0, 2]);
    FireEngine.PEG_XY && deco(); FRT.layout();
  }
  function deco() { // a round that somebody left on the table
    const at = [[0, 0, 22, 140], [0, 0, -55, 52], [1, 0, 84, 60], [1, 0, -130, 100], [0, 0, 190, -40], [1, 0, -40, -170], [0, 0, 96, -196]]; FRT.T.items = at.map(([side, , x, y], i) => ({ id: 'd' + i, side, x, y, z: 0, where: 'board' }));
    for (const s of [0, 1]) { for (let i = 0; i < 5; i++) FRT.T.items.push(Object.assign({ side: s, where: 'stack' }, FRT.stackAt(s, i))); for (let i = 0; i < 3 - s; i++) FRT.T.items.push(Object.assign({ side: s, where: 'bowl' }, FRT.bowlAt(s, i))); } FRT.wake();
  }
  function go(f) { FRS.wake(); FRS.play('tap'); document.body.classList.remove('door'); $('#door').hidden = true; $('#choose').hidden = true; f(); }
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
    if (a === 'play') go(() => FRP.start(game())); else if (a === 'resume') go(() => FRP.resume()); else if (a === 'choose') { FRS.wake(); choose(); } else if (a === 'title') title(); else if (a === 'practise') go(() => FRP.practise(0)); else if (b.dataset.set != null) FRP.practise(+b.dataset.set);
    else if (k) { const v = b.dataset.v; if (k === 'mid') C.change = mid[v]; else C[k] = k === 'players' ? +v : v; keep(); FRS.play('tap'); const y = $('#choose .scroll').scrollTop; choose(); $('#choose .scroll').scrollTop = y; const n = $(`#choose [data-k="${k}"][data-v="${v}"]`); if (n) n.focus({ preventScroll: true }); if (k === 'rival' && FRT.view().people) FRT.view().people([C.rival], [0, 2]); }
  });
  const flat = () => { try { return localStorage.getItem('fireside-rings-flat') === '1'; } catch (e) { return false; } };
  function boot() {
    GX.init({ key: 'fr' }); GX.noKeys = false;
    GX.settings({ id: 'setd', title: 'Menu', menu: () => document.body.classList.contains('playing') ? [['Rules', () => { GX.close(); GXR.open(); }], ['Practise shots', () => { GX.close(); FRP.practise(0); }], ['New match', () => { GX.close(); FRP.start(game()); }, true], ['Leave the table', () => { GX.close(); title(); }]] : [['Rules', () => { GX.close(); GXR.open(); }]],
      graphics: S => S.appendChild(GX.row('Table', GX.seg([['3d', '3D'], ['flat', 'Drawn']], flat() ? 'flat' : '3d', v => { try { localStorage.setItem('fireside-rings-flat', v === 'flat' ? '1' : '0'); } catch (e) { } location.reload(); }, 'Table'), 'The drawn table is lighter for old devices. Your game is kept.')),
      about: { name: 'Fireside Rings', text: 'Wood and stone pictures: ambientCG and Poly Haven, CC0. Fire: AntumDeluge, CC0. 3D: three.js, MIT.' }, shelf: '../' });
    document.documentElement.classList.add('gx-plain'); $('#menub').onclick = () => { FRS.wake(); GX.show('setd'); }; $('#helpb').onclick = () => { FRS.wake(); GXR.open(); };
    GX.onPref(() => FRT.wake()); FRT.look(View2D); FRT.layout(); GXV.watch(() => FRT.layout()); if (document.fonts) document.fonts.ready.then(() => { FRT.view().size(FRT.box()); FRT.wake(); }); title();
  }
  return { title, boot, flat, game };
})();
