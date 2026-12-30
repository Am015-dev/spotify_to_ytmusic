// place.js (window.PLACE): THE PLACE SPEAKS. Things on the board can be used (tap one next to the hero: what it will do, then one button), every region says its rule,
// and the story is told in the rooms: a spoken line at the start, at doors, at a find, first blood, a hero in danger, a surprise, a boss at half strength;
// notes to read; a camp scene between two adventures. Text: story.js and scen.js. Rules: regions.js.
// Nothing is redefined here: the functions that own the board, the hand, the briefing and the result (ui2, ui3, ui10, ui16, ui17) call PLACE.
(function () {
  var R = window.WDR, S = window.WDS, X = window.PLACE = {};
  function reg() { var s = G && D.SCEN[G.sc]; return s && s.pub ? { n: s.place, rule: s.note || '' } : s && s.reg ? D.REGION[s.reg] : null; }
  function party() { return G.figs.filter(function (f) { return f.kind === 'hero'; }).map(function (f) { return f.cls; }); }

  // ---------- goals in words ----------
  X.goalLine = function () {   // '' = the usual words
    if (!G) return ''; var g = E.goal(G); if (D.SCEN[G.sc] && D.SCEN[G.sc].pub) return R.pub.prog(G);
    if (g.t === 'light') return 'Candles lit ' + R.prog(G, g) + '/' + g.n;
    if (g.t === 'free') return 'Cages opened ' + R.prog(G, g) + '/' + g.n;
    if (g.t === 'hunt') return g.s || 'Beat the marked foe';
    if (g.t === 'objs') { var o = G.figs.filter(function (f) { return f.kind === 'obj'; })[0]; return (o ? o.name + 's ' : 'Smashed ') + (G.objKilled || 0) + '/' + g.n; }
    if (g.t === 'loot') return 'Found ' + (G.treasure || 0) + '/' + g.n;
    if (g !== D.SCEN[G.sc].goal && (g.t === 'survive' || g.t === 'protect')) return (g.t === 'survive' ? 'Hold ' : G.allyLost ? 'Ally lost ' : 'Guard ally ') + Math.min(G.round, g.n) + '/' + g.n;
    return '';
  };

  // ---------- using a thing ----------
  function uses() { var A = G && G.ask; return A && !UI.busy && !UI.room && (A.h === 'first' || A.h === 'second' || A.h === 'end') ? R.uses(G, curFig()) : []; }
  X.glow = function () {
    var u = uses(); if (UI.useK && u.indexOf(UI.useK) < 0) UI.useK = null; if (UI.pick) UI.useK = null; if (!u.length || UI.pick) return;
    u.forEach(function (k) { UI.glow[k] = 'use'; });
    if (!UI.useK) return; var o = G.hex[UI.useK].ob, f = curFig();
    if (o.t === 'barrel') { var p = R.rollPath(G, f.pos, UI.useK); UI.preview = p.path; if (p.hit) { var t = E.fig(G, p.hit); if (t && t.pos) UI.glow[t.pos] = 'atk'; } }
    if (o.t === 'shelf') { var n = E.nb(UI.useK)[E.nb(f.pos).indexOf(UI.useK)]; if (G.hex[n]) UI.glow[n] = 'atk'; }
    if (o.t === 'bell') G.figs.forEach(function (m) { if (m.team === 'm' && m.pos && m.kind !== 'obj' && E.dist(m.pos, UI.useK) <= 2) UI.glow[m.pos] = 'atk'; });
  };
  X.tap = function (k) {   // true = answered here
    if (G && uses().indexOf(k) >= 0) { UI.useK = UI.useK === k ? null : k; UI.insp = null; sfx('tick'); refresh(); return true; }
    if (UI.useK) { UI.useK = null; refresh(); }
    return false;
  };
  function useText(k) {
    var o = G.hex[k].ob, f = curFig();
    if (o.t === 'barrel') { var p = R.rollPath(G, f.pos, k); return p.hit ? 'Rolls into ' + figName(E.fig(G, p.hit)) + ': ' + (3 + Math.floor(G.L / 3)) + ' damage.' : p.pit ? 'Rolls into the drop.' : 'Rolls ' + p.path.length + ' and breaks. It hits nobody.'; }
    if (o.t === 'lever') return o.id === 'sluice' ? 'Opens the gate and lets the water in. Everybody ready?' : o.water ? 'Lets the water down one step.' : o.flip ? 'Turns the current around.' : 'Moves a gate.';
    return D.OB_TIP[o.t];
  }
  X.dock = function () {
    if (!G || UI.busy || G.done || UI.insp) return; var u = uses();
    if (UI.useK && u.indexOf(UI.useK) >= 0) { var o = G.hex[UI.useK].ob; setPrompt(D.OB_NAME[o.t] + ': ' + useText(UI.useK), [{ t: 'Leave it', id: 'useno', fn: function () { UI.useK = null; refresh(); } }, { t: D.OB_USE[o.t], cls: 'go', id: 'usebtn', fn: function () { var k = UI.useK; UI.useK = null; doMove({ t: 'use', k: k }); } }]); return; }
    if (u.length && !UI.pick) { var x = document.createElement('button'), ob = G.hex[u[0]].ob; x.type = 'button'; x.className = 'btn usech'; x.id = 'usechip'; x.textContent = D.OB_USE[ob.t].replace(/ it$/, '') + (/ it/.test(D.OB_USE[ob.t]) ? ' the ' + D.OB_NAME[ob.t].toLowerCase() : ''); x.title = 'Free, once per turn'; x.addEventListener('click', function () { UI.useK = u[0]; refresh(); }); $('pbtns').insertBefore(x, $('pbtns').firstChild); }
  };
  // a hex explains itself
  X.hexInfo = function (k) {   // true = explained here
    var h = G.hex[k], r = reg(); if (!r || h.ward || G.devil && G.devil.k === k) return false; var o = h.ob, t = [], n = 'Floor';
    if (o && h.t !== 'pit') { n = D.OB_NAME[o.t]; t.push(o.t === 'candle' && o.lit > 0 ? (o.lit >= 99 ? 'This one does not go out.' : 'Burns for ' + o.lit + ' more round' + (o.lit > 1 ? 's' : '') + '.') : o.t === 'bell' && o.cool > 0 ? 'Still humming: ' + o.cool + ' round' + (o.cool > 1 ? 's' : '') + '.' : o.t === 'cage' ? (o.open ? 'Empty.' : 'Breaks open at the end of round ' + (o.at || 4) + '.') : o.t === 'gate' && o.open ? 'Open.' : o.t === 'altar' && o.used ? 'Used.' : D.OB_TIP[o.t]); if (D.OB_USE[o.t] && R.usable(G, k)) t.push('Stand next to it on your turn to use it.'); }
    else if (h.out) { n = 'Fallen in'; t.push('Nobody gets in there any more.'); }
    else if (h.t === 'pit') { n = 'A long drop'; t.push('Push a foe in and it is gone. The strong ones, and you, lose 4 HP.'); }
    else if (h.t === 'o') { n = 'In the way'; t.push('You cannot stand here, but you can see past it.'); }
    else if (h.t === 'trap') { n = 'Trap'; if (h.tc2) n = D.COND_NAME[h.tc] + ' and ' + D.COND_NAME[h.tc2] + ' trap'; t.push(R.pub.trap(G, h) + ', then it is gone.'); }
    else if (h.t === 'haz') { n = D.SCEN[G.sc].reg === 'foundry' ? 'Molten copper' : 'Brine'; t.push(Math.floor(D.trapDmg(G.L) / 2) + ' damage each time you step in.'); }
    else if (h.t === 'diff') { n = 'Rubble'; t.push('Costs 2 moves.'); }
    if (h.cost) { n = 'The gap'; t.push('Costs ' + h.cost + ' moves, for everybody.'); } if (h.sand) { n = 'Black sand'; t.push('A hero who stands here when the round ends takes ' + (1 + Math.ceil(G.L / 2)) + ' damage.'); }
    else if (h.t === 'door') { n = 'Door'; t.push(h.open ? 'Open.' : 'Step in to open it.'); }
    if (R.wet(G, h)) { n = 'Water'; t.push('Costs 2 moves. Standing in it at the end of a round costs 1 HP.'); } else if (h.lo) t.push(h.lo === (G.water || 0) + 1 ? 'Floods next.' : 'Floods later.');
    if (h.cur != null) { n = 'Current'; t.push('Carries you 2 hexes at the end of the round.'); } if (h.web) { n = 'Web'; t.push('End your turn here and you are stuck for the next one.'); } if (h.hi) { n = 'Ledge'; t.push('Shots from here do 1 more.'); }
    if (h.gap) { n = 'The gap'; t.push(h.gap === 1 ? 'From here anybody can climb through to the other side for ' + D.SCEN[G.sc].cross.cost + ' moves. There is no way back.' : 'Who climbs through the gap comes out here.'); }
    if (h.lot) { n = 'Crate ' + h.lot; t.push('End your turn here, or loot it, to look inside. Not every crate is a crate.'); }
    if (h.tr) { n = 'Chest'; t.push('Step on it to open it.'); } if (h.coin) t.push(h.coin + (h.coin > 1 ? ' coins lie here.' : ' coin lies here.')); if (h.ex) { n = 'Exit'; t.push('The way out.'); }
    if (R.cracked(G, k)) { if (n === 'Floor') n = 'Cracked floor'; t.push('Cracked. It will not hold for long.'); }
    if (!t.length) t.push('Nothing special.');
    showInsp(n, '<p>' + t.map(esc).join(' ') + '</p>' + (r.rule ? '<p><b>' + esc(r.n) + ':</b> ' + esc(r.rule) + '</p>' : '')); return true;
  };

  // ---------- speaking ----------
  var box = document.createElement('div'); box.id = 'wdsay'; box.hidden = true; box.setAttribute('role', 'status'); $('board').appendChild(box);
  function face(s) { var c = S.CAST[s], H = D.HERO[s]; return c ? { n: c.n, img: window.WD_DK && WD_DK[c.art] } : H ? { n: H.n, img: WD_DK[(H.tile || '').replace('dk:', '')] } : { n: '' }; }
  function bubble(p) { var w = face(p.s); box.innerHTML = (w.img && p.s !== 'tale' ? '<img alt="" src="' + w.img + '">' : '') + '<div>' + (p.s !== 'tale' ? '<b>' + esc(w.n) + '</b>' : '') + '<p>' + esc(p.t) + '</p></div>'; box.className = p.s === 'tale' ? 'tale' : 'k-' + (D.HERO[p.s] ? 'hero' : 'npc'); box.hidden = false; }
  async function speak(p) { if (!p || !p.t || UI.fast || UI.skip) return; bubble(p); logLine((face(p.s).n && p.s !== 'tale' ? face(p.s).n + ': ' : '') + p.t); await hold(Math.min(5200, 1300 + p.t.length * 48)); box.hidden = true; }
  // the opening line and rule stay until the first card is chosen; they never hold up the player
  function open() {
    var s = D.SCEN[G.sc], L = s.lines || {}; UI.told = { sc: G.sc, n: 0, first: 0, find: 0, low: {}, doors: 0 }; clearTimeout(open.t); box.hidden = true;
    var p = L.start && S.room(L.start, party()); if (p) { bubble(p); logLine(face(p.s).n + ': ' + p.t); open.t = setTimeout(function () { if (!UI.busy) box.hidden = true; }, innerWidth < 700 ? 5000 : 9000); }
  }
  box.addEventListener('click', function () { box.hidden = true; UI.quick = true; });
  function told() { if (!UI.told || UI.told.sc !== G.sc) UI.told = { sc: G.sc, n: 0, first: G.nk ? 1 : 0, find: G.treasure ? 1 : 0, low: {}, doors: G.nd || 0 }; return UI.told; }
  function voice(kind, id) { var f = E.fig(G, id) || vf(id); if (!f || f.kind !== 'hero') f = E.liveHeroes(G)[0]; return f ? S.voice(kind, f.cls, G.sc + (told().n++)) : null; }

  // ---------- notes ----------
  function note(id) { var N = S.NOTES[id]; if (!N) return Promise.resolve(); logLine(N.t + ': ' + N.x); if (UI.fast) return Promise.resolve();
    return new Promise(function (res) { var d = document.createElement('div'); d.id = 'wdnote'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', N.t); d.innerHTML = '<div class="pp"><h3>' + esc(N.t) + '</h3><p>' + esc(N.x) + '</p><button type="button" class="btn go x">Put it back</button></div>'; document.body.appendChild(d); var end = function () { if (!d.parentNode) return; d.remove(); res(); }; d.addEventListener('click', end); setTimeout(end, 11000); d.querySelector('button').focus(); }); }

  // ---------- what the place does, step by step ----------
  function xy(k) { return toScreen(k); }
  async function slide(id, path) { var v = vf(id); if (!v) return; for (var i = 1; i < path.length; i++) { var a = xy(path[i - 1]), b = xy(path[i]), n = instant() ? 1 : 10; for (var s = 1; s <= n; s++) { v.dxy = { x: a.x + (b.x - a.x) * s / n, y: a.y + (b.y - a.y) * s / n }; draw(); await sleep(speed(18)); } v.pos = path[i]; v.dxy = null; } draw(); }
  var EV = {
    use: async function (e) { sfx('tick'); await say(nm(e.id) + ': ' + D.OB_USE[e.o].toLowerCase().replace(/ it/, ' the ' + D.OB_NAME[e.o].toLowerCase()), e.id, null, { ms: 700, path: [e.k] }); },
    light: async function (e) { sfx('infuse'); draw(); await say('The candle burns for 4 rounds', null, null, { ms: 900, path: [e.k] }); },
    snuff: async function (e) { if (!e.ks.length) return; draw(); await say(e.ks.length > 1 ? 'The candles go out' : 'A candle goes out', null, null, { ms: 1000, path: e.ks }); },
    roll: async function (e) { sfx('door'); await say(e.hit ? 'The barrel rolls into ' + nm(e.hit) : 'The barrel rolls away and breaks', null, e.hit, { ms: 900, path: e.path }); if (!instant()) { var c = document.createElement('canvas'); c.className = 'rollb'; var z = Math.round(CAM.z * 1.9); c.width = c.height = z * 2; c.style.width = c.style.height = z + 'px'; c.getContext('2d').drawImage(WDLOOK.thing('barrel', 0, z * 2), 0, 0); $('floats').appendChild(c); for (var i = 1; i < e.path.length; i++) { var a = xy(e.path[i - 1]), b = xy(e.path[i]); for (var s = 1; s <= 8; s++) { c.style.transform = 'translate(' + (a.x + (b.x - a.x) * s / 8 - z / 2) + 'px,' + (a.y + (b.y - a.y) * s / 8 - z / 2) + 'px) rotate(' + ((i * 8 + s) * 22) + 'deg)'; await sleep(speed(16)); } } c.remove(); } draw(); },
    topple: async function (e) { sfx('hit'); draw(); await say('The shelf comes down', null, null, { ms: 1000, path: [e.k].concat(e.to || []) }); },
    bell: async function (e) { sfx('crit'); draw(); await say('The bell rings. Foes beside it are stunned, and something heard it', null, null, { ms: 1500, path: [e.k] }); },
    gate: async function (e) { sfx('door'); draw(); await say(e.open ? 'A gate goes up' : 'A gate comes down', null, null, { ms: 1000, path: e.ks }); },
    water: async function (e) { sfx('door'); draw(); await say(e.d > 0 ? 'The water rises' : 'The water drops a step', null, null, { ms: 1200 }); },
    flip: async function () { sfx('door'); draw(); await say('The current turns around', null, null, { ms: 1200 }); },
    cold: async function (e) { await say(nm(e.id) + (D.SCEN[G.sc].pub ? ' is cut by the black sand' : ' is standing in cold water'), null, e.id, { ms: 700 }); },
    carry: async function (e) { await say('The current carries ' + nm(e.id), e.id, null, { ms: 700, path: e.path }); await slide(e.id, e.path); },
    fall: async function (e) { var v = vf(e.id); await say(nm(e.id) + (e.gone ? ' goes over the edge' : ' slips, and holds on'), null, e.id, { ms: 1200, path: [e.k] }); if (v && e.gone) { await slide(e.id, [v.pos, e.k]); } sfx('die'); },
    cut: async function (e) { sfx('hit'); draw(); await say('The floor drops away', null, null, { ms: 1000, path: [e.k] }); },
    crumble: async function (e) { sfx('hit'); draw(); await say('The floor falls away at the edge', null, null, { ms: 1100, path: e.ks }); },
    burst: async function (e) { sfx('door'); draw(); await say('A cage breaks open', null, null, { ms: 1100, path: [e.k] }); },
    wake: async function (e) { var v = vf(e.id); if (v) delete v.asleep; draw(); await say(nm(e.id) + ' wakes up', e.id, null, { ms: 1100 }); },
    noise: async function (e) { if (e.n) float((E.liveHeroes(G)[0] || {}).id, 'Noise ' + e.n + ' of 3', 'info'); },
    web: async function (e) { draw(); await say(nm(e.id) + ' is caught in the web', null, e.id, { ms: 1000 }); },
    rock: async function (e) { sfx('hit'); await say('Something lands on ' + nm(e.id), null, e.id, { ms: 1000 }); },
    note: async function (e) { await note(e.n); },
    warded: async function (e) { await say('Nothing touches ' + nm(e.id) + ' while his choir sings', null, e.id, { ms: 1300 }); },
    traps: async function (e) { sfx('tick'); draw(); await say('The traps move', null, null, { ms: 800, path: e.to }); },
    become: async function (e) { draw(); await say(D.MON[e.a].n + 's lose their shells', null, null, { ms: 1100 }); },
    twist: async function (e) { var x = e.say ? { say: e.say } : (D.SCEN[G.sc].ev || [])[e.i]; if (x && x.say) { sfx('door'); await speak(S.pick([x.say], party()) || S.beats(x.say).map(function (b) { return { s: 'tale', t: b.l[0] }; })[0]); } }
  };
  // one step of the action: what the place does is shown here, everything else by the page's own player, then somebody may have something to say
  X.step = async function (e, own) {
    var f = EV[e.e]; if (f) { if (box.dataset.o) box.hidden = true; await f(e); renderGoal(); return; }
    var T = told(), L = (D.SCEN[G.sc] || {}).lines || {}; if (UI.room || UI.tut || UI.replay || G.sc >= 100 && G.sc < 200) return own(e);
    if (e.e !== 'sel') { clearTimeout(open.t); if (!box.hidden && e.e === 'half') box.hidden = true; }
    await own(e);
    switch (e.e) {
      case 'door': { var d = (L.door || [])[T.doors++]; if (d) await speak(S.room(d, party())); break; }
      case 'spawn': if (e.f && e.f.kind === 'boss' && L.boss) { await speak(S.pick([L.boss], party())); } break;
      case 'die': if (!T.first && e.kind === 'mon') { T.first = 1; await speak(voice('first', G.cur || UI.actId)); } break;
      case 'treasure': if (!T.find) { T.find = 1; await speak(voice('find', e.id)); } break;
      case 'dmg': { var h = E.fig(G, e.id) || vf(e.id); if (!h) break; if (h.kind === 'hero' && e.hp > 0 && e.hp * 3 <= h.max && !T.low[e.id]) { T.low[e.id] = 1; await speak(voice('danger', e.id)); } if (h.kind === 'boss' && e.hp > 0 && e.hp * 2 <= h.max && !T.half) { T.half = 1; if (L.half) await speak(S.pick([L.half], party())); } break; }
      case 'exh': { var o = E.liveHeroes(G)[0]; if (o) await speak(S.voice('down', o.cls, G.sc)); break; }
    }
  };
  X.enter = function () { UI.useK = null; UI.told = null; ruleChip(); if (G && !UI.room && !UI.tut && G.sc < 100 || G && G.sc >= 200) { if (G.round <= 1 && G.phase !== 'turns') open(); else box.hidden = true; } else box.hidden = true; };

  // ---------- the region's rule, one tap away ----------
  function ruleChip() {
    var c = $('regchip'); if (!c) { c = document.createElement('button'); c.id = 'regchip'; c.type = 'button'; $('board').appendChild(c); c.addEventListener('click', function () { c.classList.toggle('wide'); }); }
    var r = reg(); c.hidden = !r || !r.rule; if (c.hidden) return; var nm = D.SCEN[G.sc] && D.SCEN[G.sc].place || r.n; c.innerHTML = '<b>' + esc(nm) + '</b><span>' + esc(r.rule) + '</span>'; c.classList.toggle('wide', innerWidth >= 700); c.setAttribute('aria-label', nm + '. ' + r.rule);
    clearTimeout(ruleChip.t); ruleChip.t = setTimeout(function () { c.classList.remove('wide'); }, 14000);
  }
  X.chip = function () { var c = $('regchip'), g = $('goalchip'); if (c && !c.hidden && g) c.style.top = (g.offsetParent ? g.offsetTop + g.offsetHeight + 6 : 112) + 'px'; };   // always just under the goal
  X.brief = function (id) {
    var s = D.SCEN[id], p = document.querySelector('#camp .panel'); if (!s || !(s.reg || s.look) || !p) return; var r = s.pub ? { n: s.place, rule: s.note || '' } : D.REGION[s.reg];
    var d = el('div', 'rcard'); d.appendChild(WDLOOK.icon(s.reg || s.look, 128)); d.appendChild(el('div', '', '<b>' + esc(s.place || r.n) + '</b><p>' + esc(r.rule) + '</p><small>' + esc(s.kind || '') + ' · about ' + (s.mins || 30) + ' minutes</small>'));
    var h = p.querySelector('h3'); p.insertBefore(d, h || null);
    var hd = document.querySelector('#camp .camphead h2'); if (hd) hd.textContent = s.n;
  };

  // ---------- between two adventures: what the choice did, what the act revealed, a talk at the fire ----------
  function scene(done) {
    var q = CAMP && CAMP.scene; if (!q || UI.sceneOn) return false; CAMP.scene = null; C.save(CAMP);
    var talk = S.camp(CAMP, q.id), sc = D.SCEN[q.id], act = sc && sc.boss && q.id !== S.FINAL && S.ACTS[sc.act - 1].turn, first = !!q.first, beats = [];
    if (q.after) beats = beats.concat(S.beats(q.after).map(function (b) { return { s: b.s, t: b.l.join(' ') }; }));
    if (talk) { beats = beats.concat(talk); S.campSeen(CAMP, q.id); C.save(CAMP); }
    var end = function () { UI.sceneOn = false; $('camp').classList.remove('jfire'); if (act && first && window.WD_STORYUI && WD_STORYUI.panels) { showOnly('camp'); $('camp').innerHTML = ''; WD_STORYUI.panels([{ art: S.ACTS[sc.act - 1].art, bg: '--table-vault-stone', l: act }], function () { $('camp').classList.remove('jfire'); done(); }, 'Go on'); } else done(); };
    if (!beats.length) { if (act && first) { end(); return true; } return false; }
    UI.sceneOn = true; showOnly('camp'); var s = $('camp'); s.classList.remove('jmap'); s.classList.add('jfire'); s.innerHTML = ''; s.scrollTop = 0;
    var bx = el('div', 'fire'), i = 0, list = el('div', 'flines'), go = btn('Next', 'go x', next, 'firenext'), sk = btn('Skip', '', function () { end(); }, 'fireskip'), row = el('div', 'sbtns');
    bx.appendChild(fireArt()); bx.appendChild(list); row.appendChild(sk); row.appendChild(go); bx.appendChild(row); s.appendChild(bx);
    function next() { if (i >= beats.length) { end(); return; } var b = beats[i++], w = face(b.s), left = i % 2; list.insertAdjacentHTML('beforeend', b.s === 'tale' ? '<p class="ftale">' + esc(b.t) + '</p>' : '<div class="fl2 ' + (left ? 'l' : 'r') + '"><img alt="" src="' + (w.img || '') + '"><div><b>' + esc(w.n) + '</b><p>' + esc(b.t) + '</p></div></div>'); while (list.children.length > 5) list.firstChild.remove(); if (i >= beats.length) { go.textContent = 'To the map'; sk.hidden = true; } list.lastElementChild.scrollIntoView({ block: 'nearest' }); }
    next(); return true;
  }
  // a camp fire under the harbour wall, drawn here
  function fireArt() {
    var d = el('div', 'fireart'); d.innerHTML = '<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="fsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2440"/><stop offset="1" stop-color="#6a4a58"/></linearGradient><radialGradient id="fgl"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient></defs><rect x="-600" width="2000" height="300" fill="url(#fsk)"/>' +
      '<circle cx="640" cy="60" r="24" fill="#f3e6c4"/><circle cx="650" cy="54" r="22" fill="#2a2f4c"/>' + [[60, 40], [150, 84], [260, 30], [360, 70], [470, 36], [560, 92], [740, 100]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#f6ecd0"/>'; }).join('') +
      '<path d="M-600 190H60l24-34 40 34h30v-60l34-34 34 34v60h60v-40h70v40l30-24 36 24h70v-90h14l18-26 18 26h14v90h80l40-50 60 50h820v120H-600z" fill="#2c2438"/>' + [[170, 146], [206, 146], [300, 166], [330, 166], [484, 124], [628, 172]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="11" height="15" fill="#ffc764"/>'; }).join('') +
      '<path d="M-600 236q300-26 700-14t700-6 700 10v90H-600z" fill="#4a3828"/><path d="M-600 252q300-20 700-10t700-6 700 10v70H-600z" fill="#5f4730"/><ellipse cx="400" cy="250" rx="230" ry="80" fill="url(#fgl)"/>' +
      '<path d="M352 268l92-22M356 246l92 24" stroke="#1d120b" stroke-width="19" stroke-linecap="round"/><path d="M352 268l92-22M356 246l92 24" stroke="#8a5a34" stroke-width="12" stroke-linecap="round"/><g class="fflame"><path d="M400 170q36 40 22 72a24 24 0 0 1-46 0q-10-26 10-42 2 14 8 14 0-24 6-44z" fill="#f08a24" stroke="#7a2f0c" stroke-width="4"/><path d="M402 206q18 20 10 38a13 13 0 0 1-24-2q-2-16 14-36z" fill="#ffe08a"/></g>' +
      '<path d="M250 270h70v-20q-35-12-70 0zM480 270h76v-20q-38-12-76 0z" fill="#8f6238" stroke="#1d120b" stroke-width="4"/><ellipse cx="285" cy="250" rx="35" ry="9" fill="#cda36a" stroke="#1d120b" stroke-width="4"/><ellipse cx="518" cy="250" rx="38" ry="9" fill="#cda36a" stroke="#1d120b" stroke-width="4"/></svg>'; return d;
  }
  X.won = function (id, was) { box.hidden = true; if (G && G.done && G.done.won && CAMP && !was && id < 100) { CAMP.scene = CAMP.scene && CAMP.scene.id === id ? CAMP.scene : { id: id, first: 1 }; C.save(CAMP); } };
  X.useText = useText; X.scene = scene;
})();
