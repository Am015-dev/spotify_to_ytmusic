// Emberclimb UI: DOM, board-first. Every picture is a NAMED SLOT (A(stem)) filled by media/<stem>.webp when present, else a placeholder.
(function () {
  var D = EC.D, E = EC.E, app = document.getElementById('app'), tscr = document.getElementById('tscr'), gameEl = document.getElementById('game');
  var Q = location.search;
  window.ANIM = !/anim=0/.test(Q); window.AIDELAY = 650;
  var UI = { sel: -1, pile: null, ov: null, busy: false, mode: 'title', pick: ['w'], moveLog: 0 };
  window.UI = UI;
  function h(tag, cls, txt, kids) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; (kids || []).forEach(function (k) { if (k) e.appendChild(k); }); return e; }
  function on(e, fn) { e.addEventListener('click', function (ev) { ev.stopPropagation(); fn(ev); }); return e; }
  // ---------- art slots: media/<stem>.webp (or .png) fills the slot when present; the placeholder shows otherwise
  var AS = window.ASSETS || { items: [] }, KIND = {}, PROBE = {};
  AS.items.forEach(function (it) { KIND[it.stem] = it; });
  var IMG = {}; Object.keys(D.CARDS).forEach(function (k) { if (D.CARDS[k].img) IMG[k] = D.CARDS[k].img; }); Object.keys(D.ENEMIES).forEach(function (k) { if (D.ENEMIES[k].img) { IMG['enemy-' + k] = 'enemy-' + D.ENEMIES[k].img; } }); Object.keys(D.RELICS).forEach(function (k) { if (D.RELICS[k].img) IMG['relic-' + k] = D.RELICS[k].img; }); Object.keys(D.POTIONS).forEach(function (k) { if (D.POTIONS[k].img) IMG['pot-' + k] = D.POTIONS[k].img; }); Object.keys(D.EVENTS).forEach(function (k) { if (D.EVENTS[k].img) IMG['event-' + k] = D.EVENTS[k].img; });
  IMG['event-first-ember'] = 'event-ember-shrine'; ['soul-keeper', 'brass-titan', 'pit-champion', 'hour-eater', 'sun-idol', 'feather-god'].forEach(function (k, i) { IMG['bg-boss-' + k] = ['bg-boss-ashen-wraith', 'bg-boss-warden-captain', 'bg-elite', 'bg-boss-mire-behemoth', 'bg-boss-tomb-king', 'bg-boss-skyclaw'][i]; });
  function A(stem, label, o) {
    o = o || {}; var it = KIND[stem], kind = (it && it.kind) || o.kind || 'icon';
    var e = h('div', 'art k-' + kind + (o.cls ? ' ' + o.cls : '') + (o.noph ? ' noph' : '')); e.setAttribute('data-stem', stem);
    if (o.ph) e.style.setProperty('--ph', o.ph);
    e.appendChild(h('div', 'ph', label == null ? '' : label));
    var ok = (window.MEDIA_PRESENT || []).indexOf(stem) >= 0, use = ok ? stem : IMG[stem]; if (!ok && use) { var hs = 0; for (var q = 0; q < stem.length; q++) hs = (hs * 31 + stem.charCodeAt(q)) >>> 0; e.classList.add('lend', 'l' + hs % 6); e.setAttribute('data-lend', use); }
    if (use && PROBE[use] === 1) { e.style.backgroundImage = 'url(media/' + use + '.webp)'; e.classList.add('has'); }
    else if (use && PROBE[use] === undefined && (window.MEDIA_PRESENT || []).indexOf(use) >= 0) {
      PROBE[use] = 0; var im = new Image();
      im.onload = function () { PROBE[use] = 1; document.querySelectorAll('[data-stem="' + use + '"],[data-lend="' + use + '"]').forEach(function (n) { n.style.backgroundImage = 'url(media/' + use + '.webp)'; n.classList.add('has'); }); };
      im.onerror = function () { PROBE[use] = -1; }; im.src = 'media/' + use + '.webp';
    }
    return e;
  }
  window.EC_A = A;
  // owner art has landscape versions (<stem>-wide) for wide screens; phones keep the portrait picture
  function BG(stem) { var w = window.innerWidth > window.innerHeight * 1.1 && (window.MEDIA_PRESENT || []).indexOf(stem + '-wide') >= 0; return A(w ? stem + '-wide' : stem, '', { cls: 'bg', kind: 'bg' }); }
  // Addendum 7: three modes. Learn to play = the coached game (bubbles); Play = clean (default); Hints = top-bar toggle, off by default
  function learnOn() { try { return !!((window.GXT && GXT.active()) || (UI.coachOn && UI.coachOn())); } catch (e) { return false; } }
  try { UI.hints = localStorage.getItem('emberclimb.hints') === '1'; } catch (e) { UI.hints = false; }
  function modeCls() { var b = document.body; b.classList.toggle('hints-on', !!UI.hints); b.classList.toggle('learn', learnOn()); var hb = document.getElementById('hintsB'); if (hb) { hb.setAttribute('aria-pressed', String(!!UI.hints)); hb.setAttribute('aria-label', 'Hints: ' + (UI.hints ? 'on' : 'off')); hb.classList.toggle('on', !!UI.hints); } }
  UI.setHints = function (v) { UI.hints = !!v; try { localStorage.setItem('emberclimb.hints', UI.hints ? '1' : '0'); } catch (e) { } modeCls(); render(); };
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('#hintsB'); if (b) { e.stopPropagation(); UI.setHints(!UI.hints); } }, true);
  // one-card Goal before turn 1 of a Play game (not in Learn to play or Story, which have their own intros)
  function goalKey() { var g = G(); return g ? [g.scr, g.at, g.evn && g.evn.res ? 1 : 0].join() : ''; }
  function goalCard(done) {
    var o = h('div', 'ec-goal'); o.setAttribute('data-k', goalKey()); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Goal');
    var c = h('div', 'ec-goalc', null, [h('h2', '', 'Goal'), h('p', 'lead', 'Reach the top. Beat the boss there.'),
      h('ul', '', null, [h('li', '', 'Cards cost energy.'), h('li', '', 'Attacks cut HP. Block stops hits.'), h('li', '', 'Win fights to earn cards, gold and relics.'), h('li', '', 'If your HP hits 0, the climb ends.')])]);
    var b = on(h('button', 'btn', 'Climb'), function () { o.remove(); if (done) done(); }); b.id = 'goal-go'; c.appendChild(b); o.appendChild(c); document.body.appendChild(o);
  }
  UI.goalCard = goalCard;
  // the room's host (owner portraits): a face and one line of speech under the room title
  function host(stem, line) { var d = h('div', 'host'); d.appendChild(A(stem, '', { noph: 1, cls: 'hostpic', kind: 'portrait' })); d.appendChild(h('p', '', line)); return d; }
  var GLY = { atk: '', def: '', buf: '✦', deb: '', sleep: '', big: '' };
  var TONE = { w: '#a8431f', s: '#2f7a46', a: '#2f6fa8', m: '#a8861c', n: '#777', z: '#555' };
  // ---------- helpers
  function G() { return E.G(); }
  // owner brief (8 Nov): a message stays at least 4 s + 1 s per 10 words, one at a time, and a tap closes it
  function readMs(t, ms) { var w = String(t || '').split(/\s+/).filter(Boolean).length; return Math.max(ms || 0, 4000 + 1000 * Math.ceil(w / 10)); }
  UI.readMs = readMs;
  // overlays (coach bubble, toasts) sit just above the dock's button row on phones: never over the top bar, the intents or the result
  function ecSlot() { try { var a = document.getElementById('dockact'), r = a && a.getBoundingClientRect(), v = (r && r.height && r.top > 80 && r.top < innerHeight) ? Math.round(innerHeight - r.top + 6) : 64; document.documentElement.style.setProperty('--ecslot', v + 'px'); } catch (e) { } }
  UI.slot = ecSlot;
  function toast(t, ms, tries) { if (UI.mode === 'game' && !learnOn() && !UI.hints) return; var t0 = document.querySelector('.toast'); if (document.querySelector('.ec-say') || (t0 && Date.now() < (+t0.getAttribute('data-until') || 0))) { if ((tries || 0) < 30) setTimeout(function () { toast(t, ms, (tries || 0) + 1); }, 500); return; }   // wait for the coach bubble: one message at a time
    document.querySelectorAll('.toast').forEach(function (n) { n.remove(); }); ecSlot(); var gz = G(), d = h('div', 'toast' + (gz && gz.scr === 'over' ? ' mid' : ''), t), dur = readMs(t, ms); d.style.animation = 'w4tin .2s ease-out'; setTimeout(function () { d.classList.add('w4tout'); }, Math.max(0, dur - 400)); d.setAttribute('data-until', String(Date.now() + dur)); document.body.appendChild(d); setTimeout(function () { d.remove(); }, dur); }
  UI.toast = toast;
  function rectOf(w) { var e = document.querySelector('[data-w="' + w + '"]'); return e ? e.getBoundingClientRect() : null; }
  function popAt(w, txt, cls) {
    if (!window.ANIM) return; var r = rectOf(w); if (!r) return;
    var d = h('div', 'pop ' + cls, txt); d.style.left = (r.left + r.width / 2 - 14 + (Math.random() * 24 - 12)) + 'px'; d.style.top = (r.top + r.height * 0.35) + 'px';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 950);
  }
  function fxAt(w, stem) { if (!window.ANIM) return; var r = rectOf(w); if (!r) return; var d = A(stem, '', { noph: 1, cls: 'fxs' }); d.style.cssText = 'position:fixed;z-index:68;pointer-events:none;width:' + Math.min(110, r.width) + 'px;height:' + Math.min(110, r.width) + 'px;left:' + (r.left + r.width / 2 - Math.min(110, r.width) / 2) + 'px;top:' + (r.top + r.height * .25) + 'px;animation:fxfade .6s forwards'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 650); }
  // W420 juice helpers: motion gate, flying numbers, hit-stop + stage quake, ember bursts, fanfare
  function moOk() { try { return !!window.ANIM && GX.pref('anim') !== 'off' && !GX.pref('reduce') && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return !!window.ANIM; } }
  function numAt(w, n, kind, label) {
    if (!window.ANIM) return; var r = rectOf(w); if (!r) return; n = Math.max(0, n | 0);
    var d = h('div', 'w4num k-' + kind, null, [h('b', '', (kind === 'blk' || kind === 'heal' ? '+' : '-') + n)]); if (label) d.appendChild(h('i', '', label));
    d.style.setProperty('--fs', Math.round(Math.min(48, 20 + Math.sqrt(Math.max(1, n)) * 5)) + 'px'); d.style.top = (r.top + r.height * 0.28) + 'px'; d.style.left = '0px'; document.body.appendChild(d);
    var vw = document.documentElement.clientWidth, ww = d.offsetWidth, cx = Math.max(ww / 2 + 8, Math.min(vw - ww / 2 - 8, r.left + r.width / 2)); d.style.left = cx + 'px';
    if (moOk() && d.animate) {
      var room = Math.max(0, Math.min(cx - ww / 2 - 8, vw - 8 - cx - ww / 2)), dir = Math.random() < .5 ? -1 : 1, dx = dir * Math.min(room, 24 + Math.random() * 40);
      d.animate([{ transform: 'translate(-50%,0) scale(.4)', opacity: 0 }, { transform: 'translate(calc(-50% + ' + (dx * .3) + 'px),-44px) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(calc(-50% + ' + (dx * .75) + 'px),-66px) scale(1)', opacity: 1, offset: .65 }, { transform: 'translate(calc(-50% + ' + dx + 'px),-28px) scale(.9)', opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    } else d.classList.add('still');
    setTimeout(function () { d.remove(); }, 1200);
  }
  function shakeEl(el, ms) { if (!el || !window.ANIM) return; setTimeout(function () { el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 360); }, ms || 0); }
  function bigHit(el) {
    if (!moOk()) return; if (el) el.classList.add('w4stop');
    setTimeout(function () { if (el) el.classList.remove('w4stop'); var st = document.getElementById('stage'); if (st) { st.classList.remove('w4quake'); void st.offsetWidth; st.classList.add('w4quake'); setTimeout(function () { st.classList.remove('w4quake'); }, 420); } }, 90);
  }
  function embers(n, big) {
    if (!moOk()) return; var wr = h('div', 'w4emb'), W = document.documentElement.clientWidth, H = window.innerHeight; document.body.appendChild(wr);
    for (var i = 0; i < n; i++) { var p = h('i'), sz = 4 + Math.random() * (big ? 9 : 6); p.style.left = (W / 2 + (Math.random() - .5) * W * .25) + 'px'; p.style.top = (H * .38) + 'px'; p.style.width = p.style.height = sz + 'px'; wr.appendChild(p); if (p.animate) p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + ((Math.random() - .5) * W * .8) + 'px,' + (-(Math.random() * H * .4) - 30) + 'px) scale(.2)', opacity: 0 }], { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }); }
    setTimeout(function () { wr.remove(); }, 2000);
  }
  function fanfare(boss) {
    SFX('fanfare'); if (boss) SFX('boss'); if (!window.ANIM) return; embers(boss ? 70 : 34, boss); var o = document.querySelector('.turnban'); if (o) o.remove(); if (!boss) return;   // the screen title already says Victory
    var d = h('div', 'turnban win' + (boss ? ' boss' : ''), null, [h('b', '', boss ? 'Guardian slain!' : 'Victory!')]); d.setAttribute('role', 'status'); document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, 1800);
  }
  // the caption line on the table: what just happened, in words; the normal prompt comes back when it has been read
  function note(t, ms) { UI.note = { t: t, until: Date.now() + ms }; var n = document.querySelector('.w7now'); if (n) n.textContent = t; clearTimeout(note.t); note.t = setTimeout(function () { UI.note = null; var g = G(), m = document.querySelector('.w7now'); if (m && g && g.scr === 'battle') m.textContent = UI.prompt || ''; }, ms); }
  function nameOf(w) { var g = G(), i = +String(w).slice(1), o; if (!g) return ''; if (w[0] === 'h') { o = g.hs[i]; return o ? D.H[o.k].name.split(' ')[0] : ''; } o = g.b ? g.b.en[i] : UI.lastEn && UI.lastEn[i]; return o ? D.ENEMIES[o.id].name : 'The foe'; }
  function evWords(f) {
    var w = nameOf(f.w || ''), hp = f.n - f.b, hits = f.hits > 1 ? f.hits + ' hits: ' : '';
    switch (f.k) {
      case 'dmg': if (f.x === 'poison') return 'Poison: ' + w + ' loses ' + f.n + ' HP.'; return hp <= 0 ? w + ': Block stops all ' + f.n + '.' : hits + (UI.lastCard && !hits ? UI.lastCard + ': ' : '') + w + ' loses ' + hp + ' HP' + (f.b ? ', Block stops ' + f.b : '') + (f.y ? ' (' + (f.hits > 1 ? 'each ' : '') + f.y + ')' : '') + '.';
      case 'hitme': if (/^(spikes|burn|wrath|enraged|price|beat)$/.test(f.x)) return ({ spikes: 'Spikes', burn: 'Burn', wrath: 'Wrath', enraged: 'Its rage', price: 'The price', beat: 'Its heartbeat' })[f.x] + ': ' + w + ' takes ' + f.n + '.'; return hp <= 0 ? w + ' loses no HP. Block stops all ' + f.n + '.' : hits + w + ' loses ' + hp + ' HP' + (f.b ? ', Block stops ' + f.b : '') + (f.y ? ' (' + (f.hits > 1 ? 'each ' : '') + f.y + ')' : '') + '.';
      case 'blk': return w + ' gains ' + f.n + ' Block.';
      case 'heal': return w + ' heals ' + f.n + ' HP.';
      case 'buff': return f.x === 'str' ? (f.n ? w + ' gains ' + f.n * D.SCALE + ' Strength: +' + f.n * D.SCALE + ' per hit.' : w + ' doubles its Strength.') : f.x === 'spikes' ? w + ' grows spikes: attack it and lose ' + f.n + ' HP.' : f.x === 'nrg' ? w + ' gains ' + f.n + ' energy.' : f.x === 'mir' ? w + ' gains ' + f.n + ' Miracle' + (f.n > 1 ? 's' : '') + '.' : f.x === 'shiv' ? w + ' gains ' + f.n + ' Shiv' + (f.n > 1 ? 's' : '') + '.' : f.x === 'buffer' ? w + ': the spare heart takes the hit.' : 'This Power stays in play.';
      case 'debuff': return f.n ? w + ' gets ' + (f.x === 'poison' ? f.n * D.SCALE + ' Poison' : f.n + ' ' + (f.x === 'vuln' ? 'Vulnerable' : 'Weak')) + '.' : null;
      case 'die': return f.w === 'p' ? 'The die shows ' + f.n + '.' : null;
      case 'splitsoon': return D.ENEMIES[f.x].name + ' ' + (D.ENEMIES[f.x].splitSay || 'splits') + ': ' + f.n + ' foes join next round.';
      case 'split': return D.ENEMIES[f.x].split ? f.n + ' slimes from the ' + D.ENEMIES[f.x].name + ' join the fight.' : D.ENEMIES[f.x].name + ' calls a ' + w + '.';
      case 'kill': return f.x === 'gone' ? w + ' runs away.' : w + ' is defeated!';
      case 'dead': return w + ' falls.';
      case 'revive': return w + ' gets back up with ' + f.n + ' HP.';
      case 'add': return f.n + ' ' + f.x + ' for ' + w + (f.x === 'Dazed' ? ': on top of the draw pile.' : ': in the discard pile.');
      case 'rel': return D.RELICS[f.x].name + ': ' + relWord(f.x).replace(/^(Die [\d-]+|Start of a fight|End of turn|Once per fight[^:]*|Once per room): /, '');
      case 'rise': return w + ' ' + f.x + (f.n ? ': ' + f.n + ' HP.' : '.'); case 'gold': return f.n < 0 ? 'The thief takes ' + -f.n + ' gold.' : '+' + f.n + ' gold.'; case 'evoke': return w + ' evokes ' + ({ L: 'Lightning', F: 'Frost', D: 'Dark' })[f.x] + '.'; case 'shuf': return w + ' shuffles the discard pile into a new draw pile.';
      case 'act': return f.x === 'idle' ? w + ' ' + (f.y || 'waits') + '.' : null;
    }
    return null;
  }
  // a die relic says only the line of the face that is showing
  function relWord(id) { var t = D.RELICS[id].t, n = G().b && G().b.die, L = t.split(/ (?=Die \d)/); return L.length < 2 ? t : L.filter(function (l) { var m = /^Die (\d)(?:-(\d))?/.exec(l); return m && n >= +m[1] && n <= +(m[2] || m[1]); })[0] || t; }
  // play the engine's events one after another, each with its caption; returns the ms until the last one has been read
  function drain() {
    var g = G(); if (!g) return 0; var q = g.q, now = Date.now(); g.q = []; if (g.b) UI.lastEn = g.b.en;
    if (!window.ANIM) { q.forEach(showEv); return 0; }
    var m = []; q.forEach(function (f) { if (f.k === 'hp') return; var p = m[m.length - 1]; if (p && f.k === 'rel' && p.k === 'rel' && p.x === f.x) return; if (p && p.k === f.k && p.w === f.w && (f.k === 'hitme' || f.k === 'dmg') && !/spikes|burn|wrath|poison|enraged|price|beat/.test(f.x + p.x)) { p.n += f.n; p.b += f.b; p.hits = (p.hits || 1) + 1; if (p.n > p.b) p.x = ''; } else m.push(f); });
    m.forEach(function (f) {
      var t = evWords(f), at = Math.max(0, (UI.fxEnd || 0) - now), dur = t ? wt(f.k === 'die' ? 2000 : UI.phaseE ? 1300 : 950) : 0;
      setTimeout(function () { if (t) note(t, dur + wt(700)); showEv(f); }, at); if (dur) UI.fxEnd = now + at + dur;
    });
    return Math.max(0, (UI.fxEnd || 0) - now);
  }
  // the fight is over: leave the table standing until the last blow has been seen, then go on
  function finishLook(cb) {
    var g = G(), st = document.getElementById('stage'); if (!window.ANIM || !st) { UI.busy = false; UI.sel = -1; render(); if (cb) cb(); return; }
    UI.busy = true; st.querySelectorAll('.en.glow').forEach(function (n) { n.classList.remove('glow'); }); var hd = st.querySelector('.hand'); if (hd) hd.classList.remove('hassel');
    var fell = g.scr === 'over' && !g.won; st.querySelectorAll(fell ? '.hfig, .heropan' : '.en:not(.dead)').forEach(function (n) { var b = n.querySelector('.bar b'); n.querySelectorAll('.bar .cu').forEach(function (c) { c.classList.add('off'); }); if (b) b.textContent = '0 HP'; setTimeout(function () { n.classList.add('fallen'); }, wt(700)); });
    setTimeout(function () { UI.busy = false; UI.sel = -1; UI.fxEnd = 0; render(); if (cb) cb(); }, drain() + wt(600));
  }
  function dieSvg(n) { var P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]] }[n] || []; return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="19" fill="#f8edd2" stroke="#4a2d18" stroke-width="6"/>' + P.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9.5" fill="#2a1a0e"/>'; }).join('') + '</svg>'; }
  // the one die of the game: ivory with dark pips; it tumbles for 0.8 s, then rests on its result
  function dieEl(n, cls) { var d = h('span', 'ecdie' + (cls ? ' ' + cls : '')); d.innerHTML = dieSvg(n); return d; }
  function tumble(d, n) {
    if (!moOk() || !d.animate) { d.innerHTML = dieSvg(n); return; }
    var ms = wt(800), k = 0, iv = setInterval(function () { k++; d.innerHTML = dieSvg(1 + (n + k * 2) % 6); }, 110);
    d.animate([{ transform: 'translateY(-26px) rotate(-300deg)' }, { transform: 'translateY(0) rotate(-120deg)', offset: .45 }, { transform: 'translateY(-10px) rotate(-50deg)', offset: .7 }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });
    setTimeout(function () { clearInterval(iv); d.innerHTML = dieSvg(n); }, ms);
  }
  function showEv(f) {
    var g = G(), bossF = !!(g && g.b ? g.b.kind === 'b' : UI.fs && UI.fs.kind === 'b');
      var el = document.querySelector('[data-w="' + f.w + '"]');
      switch (f.k) {
        case 'dmg': var bg = f.x !== 'blocked' && f.x !== 'poison' && f.n >= 6; fxAt(f.w, f.x === 'poison' ? 'fx-poison-cloud' : 'fx-slash'); if (f.x === 'str') fxAt(f.w, 'fx-fire-burst'); SFX(f.x === 'blocked' ? 'block' : bg ? 'crit' : 'hit'); if (f.x === 'blocked') popAt(f.w, 'Blocked', 'dmg'); else numAt(f.w, f.x === 'poison' ? f.n : f.n - f.b, f.x === 'poison' ? 'poison' : 'dmg', f.x === 'poison' ? 'poison' : 'HP'); if (bg) bigHit(el); shakeEl(el, bg ? 95 : 0); break;
        case 'hitme': var bh = f.x !== 'blocked' && (f.n >= 5 || bossF); if (f.x === 'burn' || f.x === 'str') fxAt(f.w, 'fx-fire-burst'); SFX(f.x === 'blocked' ? 'block' : bh ? 'crit' : 'hurt'); if (f.x === 'blocked') popAt(f.w, 'Blocked', 'dmg'); else numAt(f.w, f.n - f.b, 'dmg', f.x === 'spikes' ? 'spikes' : f.x === 'burn' ? 'burn' : 'HP'); if (f.x === 'spikes') { toast('Spikes! Attacking it cost you ' + f.n + ' HP'); try { UI.coachReact && UI.coachReact('poor', 'spikes'); } catch (e) { } } if (bh) bigHit(el); shakeEl(el, bh ? 95 : 0); break;
        case 'hp': break;
        case 'blk': SFX('block'); fxAt(f.w, 'fx-block-burst'); numAt(f.w, f.n, 'blk', 'Block'); break;
        case 'heal': SFX('heal'); fxAt(f.w, 'fx-heal-sparkle'); numAt(f.w, f.n, 'heal', 'HP'); break;
        case 'buff': if (f.x === 'str') fxAt(f.w, 'fx-fire-burst'); SFX('buff'); popAt(f.w, f.x === 'str' ? '+' + f.n * D.SCALE + ' Strength' : f.x === 'spikes' ? 'Spikes ' + f.n : f.x === 'nrg' ? '+' + f.n + ' Energy' : f.x === 'mir' ? '+' + f.n + ' Miracle' : f.x === 'shiv' ? '+' + f.n + ' Shiv' : f.x === 'buffer' ? 'Ignored' : 'Power!', 'buf'); break;
        case 'splitsoon': case 'split': SFX('crit'); break;
        case 'debuff': popAt(f.w, (f.x === 'poison' ? 'Poison' : f.x === 'vuln' ? 'Vulnerable' : 'Weak') + (f.n ? ' ' + (f.x === 'poison' ? f.n * D.SCALE : f.n) : ''), 'deb'); break;
        case 'die': if (window.ANIM && f.w === 'p') { var d = dieEl(f.n, 'big'); document.body.appendChild(d); tumble(d, f.n); setTimeout(function () { d.remove(); }, wt(2000)); } break;   // a card's roll; the enemy die of the round lies in the tray
        case 'add': shakeEl(document.getElementById('discpile')); break;
        case 'act': if (f.x === 'atk' && el && window.ANIM) { el.classList.add('lunge'); setTimeout(function () { el.classList.remove('lunge'); }, 480); } break;
        case 'kill': if (el) el.classList.add('fallen'); break;
        case 'relic': toast('Relic: ' + D.RELICS[f.x].name); break;
        case 'turn': break;
        case 'rel': popAt(f.w, D.RELICS[f.x].name, 'buf'); SFX('buff'); break; case 'key': toast(({ r: 'Red', s: 'Blue', e: 'Green' })[f.x] + ' key won'); SFX('buff'); break;
      }
  }
  // ---------- card element
  // the one number that matters on a card (shown big on the picture): damage, block or poison
  function keyNum(e) {
    var o = e.ops || [], i, k, n;
    for (i = 0; i < o.length; i++) { k = o[i][0]; n = typeof o[i][1] === 'number' ? o[i][1] : o[i][1] && o[i][1].n;
      if (/^(dmg|dmgs|dmg2|row|all|wallop)$/.test(k) && n) return ['a', '' + n]; if (k === 'hit') return ['a', o[i][1] + '×' + o[i][2]]; if (/^(blk|blkany)$/.test(k) && n) return ['b', '' + n]; if (/^(poison|rowpoison)$/.test(k) && n) return ['p', '' + n]; if (k === 'shiv') return ['a', '×' + n]; }
    return null;
  }
  // tap-hold on a hand card (about 0.45 s) shows the whole card big; the click that follows is swallowed
  // drag the real card (owner verdict 8 Nov): pick it up, legal foes glow, drop on a foe (or above the hand for a skill) to play; a tap still works
  function dragPlay(el, i) {
    var sx = 0, sy = 0, gh = null, on0 = false, hot = -1;
    function foes() { return [].slice.call(document.querySelectorAll('.en[data-w]')).filter(function (n) { return !n.classList.contains('dead'); }); }
    function under(x, y) { var t = -1; foes().forEach(function (n) { var r = n.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) t = +n.getAttribute('data-w').slice(1); }); return t; }
    function end() { document.body.classList.remove('ec-dragging'); var ar0 = document.getElementById('w485arrow'); if (ar0) ar0.remove(); document.removeEventListener('pointermove', mv, true); document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', cancel, true); if (gh) gh.remove(); gh = null; document.querySelectorAll('.en.w4drop,.en.glow').forEach(function (n) { n.classList.remove('w4drop'); }); }
    function mv(ev) {
      if (!on0) { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 14) return; on0 = true; UI.dragging = 1; UI.sel = i; var g = G(), hh = g.hs[g.b.cur], tg = hh && hh.hand[i] && E.eff(hh.hand[i]).tgt; var r = { width: el.offsetWidth, height: el.offsetHeight }, cw1 = el.parentNode ? getComputedStyle(el.parentNode).getPropertyValue('--cw') : ''; gh = el.cloneNode(true); gh.classList.remove('sel'); gh.classList.add('w4ghost'); render(); document.body.classList.add('ec-dragging'); gh.style.cssText = (cw1 ? '--cw:' + cw1 + ';' : '') + 'position:fixed;z-index:95;pointer-events:none;width:' + r.width + 'px;height:' + r.height + 'px;left:0;top:0;transform:translate(' + (ev.clientX - r.width / 2) + 'px,' + (ev.clientY - r.height * .7) + 'px) rotate(-4deg) scale(1.08)'; document.body.appendChild(gh); if (tg) foes().forEach(function (n) { n.classList.add('glow'); }); }
      if (gh) { var w = parseFloat(gh.style.width), hgt = parseFloat(gh.style.height); gh.style.transform = 'translate(' + (ev.clientX - w / 2) + 'px,' + (ev.clientY - hgt * .7) + 'px) rotate(-4deg) scale(1.08)'; }
      if (STAGE() && gh) arrowTo(ev.clientX, ev.clientY, hot >= 0, gh);
      var t = under(ev.clientX, ev.clientY); if (t !== hot) { hot = t; foes().forEach(function (n) { n.classList.toggle('w4drop', +n.getAttribute('data-w').slice(1) === t); }); if (t >= 0) { try { navigator.vibrate && navigator.vibrate(10); } catch (e) { } } }
      ev.preventDefault();
    }
    function up(ev) {
      var was = on0; end(); if (!was) return; UI.dragging = 0; UI.peeked = Date.now(); var g = G(); if (!g || !g.b || g.b.ph !== 'p' || UI.busy) { render(); return; }
      var hh = g.hs[g.b.cur], c = hh.hand[i], tg = c && E.eff(c).tgt, t = under(ev.clientX, ev.clientY), hr = document.querySelector('.hand'), above = hr && ev.clientY < hr.getBoundingClientRect().top - 10;
      if (tg && t >= 0) { try { navigator.vibrate && navigator.vibrate(18); } catch (e) { } playIt(i, t); }
      else if (!tg && above) { try { navigator.vibrate && navigator.vibrate(18); } catch (e) { } playIt(i); }
      else { UI.sel = -1; render(); }
    }
    function cancel() { end(); UI.dragging = 0; UI.sel = -1; render(); }
    el.addEventListener('pointerdown', function (ev) { if (UI.busy || (window.GXT && GXT.active())) return; sx = ev.clientX; sy = ev.clientY; on0 = false; hot = -1; document.addEventListener('pointermove', mv, true); document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', cancel, true); });
    el.style.touchAction = 'none';
  }
  // W485 targeting arrow: a dashed curve with a head from the dragged card's top to the finger, gold over a legal foe
  function arrowTo(x, y, hit, gh) {
    var NS = 'http://www.w3.org/2000/svg', sv = document.getElementById('w485arrow');
    if (!sv) { sv = document.createElementNS(NS, 'svg'); sv.id = 'w485arrow'; sv.setAttribute('aria-hidden', 'true'); sv.innerHTML = '<defs><marker id="w485ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="currentColor"/></marker></defs><path class="w485ap" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12" marker-end="url(#w485ah)"/>'; document.body.appendChild(sv); }
    var hd = document.querySelector('.hand.fan'), r = hd ? hd.getBoundingClientRect() : { left: 0, width: innerWidth, top: innerHeight - 160 }, sx = r.left + r.width / 2, sy = r.top + 10;
    if (Math.abs(y - sy) < 40) { sv.style.display = 'none'; return; } sv.style.display = '';
    var cx = (sx + x) / 2 + (x - sx) * -.2, cy = Math.min(sy, y) - 60;
    sv.querySelector('.w485ap').setAttribute('d', 'M' + sx + ' ' + sy + ' Q' + cx + ' ' + cy + ' ' + x + ' ' + (y - 10)); sv.classList.toggle('hit', !!hit);
    if (gh) gh.style.opacity = '.55';
  }
  function holdPeek(el, c, o) {
    var t = 0, x0 = 0, y0 = 0;
    function stop() { if (t) { clearTimeout(t); t = 0; } }
    el.addEventListener('pointerdown', function (ev) { x0 = ev.clientX; y0 = ev.clientY; stop(); t = setTimeout(function () { t = 0; UI.peeked = Date.now(); var pk = h('div', 'peek'); pk.appendChild(cardEl(c, o)); var close = function (e2) { if (e2) { e2.stopPropagation(); } pk.remove(); }; pk.addEventListener('pointerdown', close); document.body.appendChild(pk); }, 450); });
    el.addEventListener('pointermove', function (ev) { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 12) stop(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { el.addEventListener(n, stop); });
    el.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  }
  function cardEl(c, o) {
    o = o || {}; var e = E.eff(c), d = D.CARDS[c.id], nw = o.h && e.cost !== 'X' && e.cost >= 0 ? E.cost(o.h, c) : e.cost;
    var el = h('div', 'card t-' + e.type + (d.rar === 'r' ? ' rare' : d.rar === 'u' ? ' unc' : ''));
    var art = h('div', 'cart'), ca = A(c.id, '', { ph: TONE[d.hero] }), cph = ca.querySelector('.ph'); if (cph) { cph.textContent = ''; cph.appendChild(svgIc(({ A: 'atk', S: 'blk', P: 'str', X: 'unk', C: 'unk' })[e.type] || 'unk')); } art.appendChild(ca);
    var ct = h('div', 'ct', e.name); art.appendChild(h('span', 'cty', ({ A: 'Attack', S: 'Skill', P: 'Power', X: 'Status', C: 'Curse' })[e.type] || ''));
    el.appendChild(ct); el.appendChild(art);
    if (e.cost !== -1 && e.fl.indexOf('u') < 0) el.appendChild(h('div', 'cx' + (nw !== e.cost ? ' less' : ''), String(nw)));
    var kk = keyNum(e); if (kk) el.appendChild(h('div', 'ck k-' + kk[0], kk[1]));
    var sb = o.str || 0, cb = h('div', 'cb'); E.lines(e, sb).forEach(function (l) { cb.appendChild(h('span', 'cl' + (sb && /^Deal \d/.test(l) ? ' stb' : ''), l)); }); el.appendChild(cb);
    // (the full-card gem/frame overlays are not drawn: they covered the card picture and its rule text)
    return el;
  }
  // ---------- screens
  function render() {
    var g = G(), gc = document.querySelector('.ec-goal'); if (gc && gc.getAttribute('data-k') !== goalKey()) gc.remove();   // the Goal sheet leaves with the first choice
    app.innerHTML = ''; tscr.innerHTML = ''; modeCls(); document.body.classList.toggle('ec-nolesson', UI.mode === 'title' ? UI.sub === 'quick' : !!g && (g.scr === 'battle' || (g.scr === 'map' && innerWidth < 1024))); if (UI.mode === 'title') document.body.classList.remove('ec-fight');
    if (UI.mode === 'title' || !g) { gameEl.hidden = true; tscr.hidden = false; try { GX.close(); } catch (e) { } try { GXH.hide(); } catch (e) { } return title(); }
    tscr.hidden = true; gameEl.hidden = false;
    document.body.classList.toggle('ec-stage', g.scr === 'battle' && STAGE()); document.body.classList.toggle('ec-stagemap', g.scr === 'map' && STAGE()); document.body.classList.toggle('ec-fight', g.scr === 'battle'); document.body.classList.toggle('w770nf', g.scr !== 'battle' && g.scr !== 'map');   // W770 PC: no side panel outside fights
    if (g.scr !== 'battle') { var tb0 = document.querySelector('.turnban'); if (tb0) tb0.remove(); }
    if (g.scr === 'map') mapScr(); else if (g.scr === 'battle') battle(); else if (g.scr === 'reward') reward();
    else if (g.scr === 'rest') rest(); else if (g.scr === 'shop') shop(); else if (g.scr === 'event') event(); else if (g.scr === 'over') over();
    document.body.classList.toggle('ec-pickfoe', !!(g.b && g.b.pk && g.b.pk.k === 'foe')); if (g.scr !== 'battle' && g.scr !== 'over' && g.td.length) { if (!document.querySelector('.ec-goal')) app.appendChild(tdWin(g)); } else if (UI.ov) overlay();
    if (UI.potSel == null) UI.potSel = -1; potPop();
    dock(g);
    if (UI.lastScr !== g.scr) { if (g.scr === 'reward' || (g.scr === 'over' && g.won)) SFX('win'); else if (g.scr === 'over') SFX('lose'); UI.lastScr = g.scr; }
    if (UI.camp && UI.bossLine && g.scr === 'reward' && g.map[g.at] && g.map[g.at].t === 'b' && UI.bossPost !== g.at + ':' + g.floor && !(window.GXT && GXT.active())) { UI.bossPost = g.at + ':' + g.floor; UI.bossLine('post'); }
    tutEvt();
    try { document.body.classList.toggle('ec-free', !!(UI.tutFree && UI.tutFree())); } catch (e) { }
    if (!window.EC_NOSAVE) E.save(); drain(); try { if (window.GXMUS) GXMUS.sync(); } catch (e) { }
  }
  function tutEvt() {
    var g = G(); if (!g) return;
    try { if (window.GXT && GXT.active()) { var tk = g.rw && g.rw.took || {}; GXT.act({ type: 'event', w: 'scr', scr: g.scr, ph: g.b && g.b.ph, pots: (g.pots || []).filter(Boolean).length, relic: !!tk.relic, took0: !!tk.c0, shopSel: UI.shopSel == null ? -1 : UI.shopSel, bought: !!(g.shop && g.shop.items.some(function (x) { return x.sold; })), evres: !!(g.evn && g.evn.res) }); } } catch (e) { }
  }
  UI.render = render;
  setInterval(function () { try { var fr = !!(UI.tutFree && UI.tutFree()); document.body.classList.toggle('ec-free', fr); var eb = document.getElementById('end'); if (fr && eb && eb.disabled) eb.disabled = false; if (UI.mode !== 'title') tutEvt(); } catch (e) { } }, 200);   // guide free-play steps hide the bubble (the dock line instructs)
  function tutOk(a) { try { if (UI.tutFree && UI.tutFree()) return true; var ok = !(window.GXT && GXT.active()) || GXT.act(a); if (!ok) { toast('Do the glowing step first'); var dm = document.getElementById('dockmsg'); if (dm) dm.textContent = 'Do the glowing step first.'; } return ok; } catch (e) { return true; } }
  function muteBtn() { var b = on(h('button', 'chip tap', SND.on ? 'Sound' : 'Muted'), function () { SND.toggle(); toast(SND.on ? 'Sound on' : 'Sound off'); render(); }); b.setAttribute('aria-label', SND.on ? 'Sound on: tap to mute' : 'Sound off: tap to unmute'); b.id = 'mute'; return b; }
  function tutBtn(cls) { try { var first = !GXT.status('emberclimb').seen && !localStorage.getItem('emberclimb.save3'); var w = h('div'); w.innerHTML = GXT.menuHTML({ game: 'emberclimb', first: first, cls: cls || 'btn alt', launch: function () { UI.ov = null; UI.tutStart(); } }); return w.firstChild; } catch (e) { return null; } }
  function title() {
    if (UI.sub === 'quick') return quick();
    var s = h('div'); s.id = 'title';
    s.appendChild(BG('bg-title'));
    s.appendChild(h('div', '', null, [h('h1', '', 'EMBERCLIMB'), h('p', 'sub', 'Climb the tower. Build your deck.')]));
    var first = false; try { first = !GXT.status('emberclimb').seen && !localStorage.getItem('emberclimb.save3'); } catch (e) { }
    var main = h('div', 'tmain'), row = h('div', 'trow');
    var story = on(h('button', 'btn alt', 'Story'), function () { try { GXC.open(); } catch (e) { UI.sub = 'quick'; render(); } }); story.id = 'story';
    var play = on(h('button', first ? 'btn alt' : 'btn primary', 'Play'), function () { UI.sub = 'quick'; render(); }); play.id = 'playT';   // Play is the full climb on the real rules
    if (first) { var tb = tutBtn('btn primary'); if (tb) main.appendChild(tb); row.appendChild(play); } else main.appendChild(play);
    row.appendChild(story);
    row.appendChild(on(h('button', 'btn alt', 'How to play'), function () { GXH.rules(null); }));
    var sv = null; try { sv = localStorage.getItem('emberclimb.save3'); } catch (e) { }
    if (sv) row.appendChild(on(h('button', 'btn alt', 'Continue'), function () { if (E.load()) { UI.mode = 'game'; render(); resume(); } }));
    row.appendChild(on(h('button', 'btn alt', 'Settings'), function () { GX.show('setd'); })); row.lastChild.id = 'settingsT';
    row.appendChild(muteBtn());
    main.appendChild(row); s.appendChild(main); tscr.appendChild(s);
  }
  function heroOpen() { return true; }   // all four heroes and every relic are in the box from the first game on
  UI.heroOpen = heroOpen;
  /*PART:ui-screens.js*/
  UI.restart = function () { var g = G(); if (!g) return; var hs = g.hs.map(function (x) { return x.k; }), ga = g.acts || 1; E.clear(); E.newGame({ heroes: hs, acts: Math.min(3, ga), final: ga > 3 ? 1 : 0, bless: 1, asc: g.asc, lastStand: g.lastStand, chooseRelic: g.cyr, lock: g.lock ? E.lockOf(store('ec-log')) : null, gentle: g.gentle ? 1 : 0 }); UI.ov = null; UI.sel = -1; UI.mode = 'game'; render(); };
  UI.leave = function () { if (UI.camp) { UI.camp = null; window.EC_NOSAVE = 0; UI.mode = 'title'; UI.sub = ''; render(); try { GXC.open(); } catch (e) { } } else { UI.mode = 'title'; UI.sub = ''; render(); } };
  function diffDefault() { try { var v = localStorage.getItem('ec-diff2'); return v === 'g' ? 'g' : 't'; } catch (e) { return 't'; } }
  function start() { var a = UI.acts || 3, O = opts(); if (O.lk && !O.L.f && a > 3) a = 3; E.newGame({ heroes: UI.pick.slice(), acts: a > 3 ? 3 : a, final: a > 3 ? 1 : 0, asc: O.asc, lastStand: O.ls, chooseRelic: O.cr, lock: O.lk ? O.L : null, bless: 1, gentle: (UI.diff || diffDefault()) === 'g' ? 1 : 0 }); UI.sub = ''; UI.mode = 'game'; UI.sel = -1; if (!/[?&]scn=/.test(location.search)) goalCard(render); render(); }
  function resume() { var g = G(); if (g && g.scr === 'battle' && g.b.ph === 'e') enemyPhase(); }
  // hero HP + gold go in the shell bar (chips, not buttons); potions and the End turn button live in the dock
  function hud() {
    var g = G(), t = document.getElementById('hud'); t.innerHTML = '';
    g.hs.forEach(function (x) { t.appendChild(h('span', 'chip', '♥ ' + ((x.dead || x.hp <= 0 || (g.scr === 'over' && !g.won)) ? 0 : x.hp) + '/' + x.mhp)); });
    t.appendChild(h('span', 'chip', g.gold + ' gold'));
    if ((g.acts || 1) > 1) t.appendChild(h('span', 'chip', 'Act ' + g.act + '/' + g.acts));
  }
  function potRow() {
    var g = G(), p = h('div', 'pots');
    for (var i = 0; i < g.pslots; i++) (function (i) {
      var id = g.pots[i];
      if (!id) { p.appendChild(h('span', 'pot', '')); return; }
      var b = h('button', 'pot full', null, [A('pot-' + id, D.POTIONS[id].name, { ph: '#5a8a5a' })]); b.setAttribute('aria-label', D.POTIONS[id].name); if (UI.potSel === i) b.classList.add('sel'); on(b, function () { UI.potSel = UI.potSel === i ? -1 : i; render(); }); p.appendChild(b);
    })(i);
    return p;
  }
  // dock: what to do now (one line) + End turn + potions
  function dock(g) {
    var m = document.getElementById('dockmsg'), a = document.getElementById('dockact'), t = document.getElementById('dockt'); m.textContent = ''; a.innerHTML = ''; a.parentNode.querySelectorAll('.pcinfo').forEach(function (n) { n.remove(); });
    var txt = '', ttl = 'Your move';
    if (g.scr === 'map') { txt = 'Pick a glowing room.'; ttl = 'Climb'; }
    else if (g.scr === 'battle') {
      var b = g.b, ch = g.hs[b.pk ? b.pk.h : b.cur >= 0 ? b.cur : 0]; ttl = b.ph === 'p' ? 'Your turn' : 'Enemy turn';
      var anyOk = b.ph === 'p' && ch.hand.some(function (c) { return E.canPlay(ch, c) && (E.cost(ch, c) <= ch.en || E.eff(c).cost === 'X'); });
      if (b.dw) txt = 'The die shows ' + b.die + '. Change it or keep it.'; else if (b.pk) txt = pickSay(g); else if (b.ph !== 'p') txt = UI.cap || 'Enemy turn. Tap to speed up.';
      else if (UI.rolling) txt = UI.cap;
      else if (UI.sel === 's') txt = 'Tap a foe to throw a Shiv.'; else if (UI.sel >= 0 && needTarget()) txt = (E.eff(ch.hand[UI.sel]).row ? 'Tap a foe: its whole row is hit by ' : 'Tap the glowing foe to play ') + E.eff(ch.hand[UI.sel]).name + '.';
      else if (UI.sel >= 0) txt = 'Tap ' + E.eff(ch.hand[UI.sel]).name + ' again to play it.';
      else if (anyOk) txt = (g.hs.length > 1 ? D.H[ch.k].name.split(' ')[0] : 'Your turn') + ': tap a card. ' + ch.en + ' energy left.';
      else txt = 'Nothing left to play. Tap End turn.';
    }
    else if (g.scr === 'reward') { txt = 'Tap a card to add it, or skip.'; ttl = 'Reward'; }
    else if (g.scr === 'rest') { txt = 'Rest, or smith a card.'; ttl = 'Campfire'; }
    else if (g.scr === 'shop') { txt = 'Tap an item, then Buy.'; ttl = 'Shop'; }
    else if (g.scr === 'event') { txt = g.evn.res ? 'Tap Continue.' : (g.hs.length > 1 ? D.H[g.hs[g.evn.who].k].name.split(' ')[0] + ': choose one.' : 'Choose one.'); ttl = g.evn.start ? 'Blessing' : 'Event'; }
    else if (g.scr === 'over') { txt = g.won ? 'You won this climb.' : 'This climb is over.'; ttl = 'Result'; }
    if (g.scr !== 'battle' && g.td.length) txt = tdSay(g); ecSlot(); m.textContent = txt; t.textContent = ttl; UI.prompt = txt; if (UI.sel >= 0) UI.note = null; var nw = document.querySelector('.w7now'); if (nw) nw.textContent = UI.note && Date.now() < UI.note.until ? UI.note.t : txt;   // R7: the same one-line prompt on the phone stage var ap = document.getElementById('game'); if (ap) ap.classList.toggle('ec-over', g.scr === 'over');
    if (g.scr === 'map') { var lg = h('div', 'w485leg'); 'm e r s t v'.split(' ').forEach(function (k) { lg.appendChild(h('span', 'w485lgi t-' + k, null, [nodeIc(k), document.createTextNode(k === 'v' ? 'Event' : NODEL[k])])); }); a.appendChild(lg); }
    if (g.scr !== 'over') a.appendChild(potRow());
    if ((g.scr === 'battle' || g.scr === 'map') && g.relics && g.relics.length) { var pi = h('div', 'pcinfo', null, [h('b', '', 'Relics')]); g.relics.forEach(function (id) { var um = useMove(id); pi.appendChild(on(h('div', 'rl' + (um ? ' can' : ''), null, [A('relic-' + id, '✦', { ph: '#8a6a2a' }), h('span', '', null, [h('b', '', D.RELICS[id].name + (um ? ' (tap to use)' : '')), document.createTextNode(D.RELICS[id].t)])]), function () { tellRelic(id); })); }); a.parentNode.appendChild(pi); }
    // PC side panel: the deck you climb with, as small card pictures (R1 polish: fill the panel with something useful)
    if ((g.scr === 'battle' || g.scr === 'map') && window.innerWidth >= 1024) { var hd = g.hs[g.b && g.b.cur >= 0 ? g.b.cur : 0], cnt = {}, ord = [], ck9 = function (c) { return c.id + (c.u ? '+' : ''); }; hd.deck.forEach(function (c) { var k9 = ck9(c); if (!cnt[k9]) { cnt[k9] = 0; ord.push(c); } cnt[k9]++; }); var dp = h('div', 'pcinfo pcdeck', null, [h('b', '', 'Your deck (' + hd.deck.length + ')')]), dg = h('div', 'pcdg'); ord.forEach(function (c) { var t = h('div', 'pcdc', null, [A(c.id, '', { cls: 'pcda', kind: 'card', noph: 1 }), h('span', '', E.eff(c).name + (cnt[ck9(c)] > 1 ? ' x' + cnt[ck9(c)] : ''))]); dg.appendChild(t); }); dp.appendChild(dg); a.parentNode.appendChild(dp); }
  }
  var NODEG = { m: '', e: '', r: '', s: '', v: '?', t: '', b: '' }, NODEN = { m: 'node-monster', e: 'node-elite', r: 'node-rest', s: 'node-shop', v: 'node-event', t: 'node-treasure', b: 'node-boss' };
  var NODEHINT = { m: function () { return 'fight: card'; }, e: function () { return 'hard: relic, card'; }, r: function () { return 'heal ' + E.restHeal(G().hs[0]); }, s: function () { return 'shop: ' + G().gold + ' gold'; }, v: function () { return 'event'; }, t: function () { return 'free relic'; }, b: function () { return 'boss'; } };   // W420
  function mapScr() {
    var g = G(); hud();
    var m = h('div'); m.id = 'map'; m.setAttribute('data-board', '1'); var SGM = STAGE(), mroot = m;
    if (SGM) { app.appendChild(relicBar(g)); var mi = h('div', 'w485mapin'); mi.style.height = Math.max(560, ((g.F || 9) + 2) * 86) + 'px'; m.appendChild(mi); m.appendChild(h('div', 'w485mapsp')); mroot = m; m = mi; }
    m.appendChild(BG('bg-map'));
    function pos(n) { var F = G().F || 9; return { x: (n.c + 0.5) / 4 * 100, y: SGM ? 100 - (n.f - 0.5) / (F + 1.5) * 100 : 100 - n.f / (F + 2) * 100 }; }   // laptop: room for the bottom labels
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    g.map.forEach(function (n) { n.nx.forEach(function (k) { var a = pos(n), b = pos(g.map[k]), l = document.createElementNS(NS, 'line'); l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y); l.setAttribute('stroke', n.vis ? '#f2872b' : '#6b5040'); l.setAttribute('stroke-width', '2'); l.setAttribute('vector-effect', 'non-scaling-stroke'); l.setAttribute('stroke-dasharray', n.vis ? '' : '4 4'); svg.appendChild(l); }); });
    m.appendChild(svg);
    var rc = E.reachable();
    g.map.forEach(function (n) {
      var p = pos(n), ok = rc.indexOf(n.id) >= 0;
      var b = h('button', 'node t-' + n.t + (ok ? ' glow' : '') + (n.vis ? ' vis' : '') + (g.at === n.id ? ' here' : ''), null, [A(NODEN[n.t], NODEG[n.t], { ph: '#3a2a20' })]);
      if (n.burn) { b.classList.add('burn'); b.appendChild(h('span', 'w4ntag hot key', 'Green key')); } b.appendChild(nodeIc(n.t)); if (ok) b.appendChild(h('span', 'w485nl', NODEL[n.t]));
      b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.setAttribute('aria-label', NODEL[n.t] + ', floor ' + n.f); if (ok && NODEHINT[n.t]) b.appendChild(h('span', 'w4ntag' + (n.t === 'e' || n.t === 'b' ? ' hot' : ''), NODEHINT[n.t]()));   // W420 value hint
      if (ok) on(b, function () { var go = function () { E.performMove({ t: 'go', n: n.id }); UI.sel = -1; render(); if (G().scr === 'battle') beginBattleUI(); }; var enter = function () { if (n.t === 'b' && UI.camp && UI.bossLine && !(window.GXT && GXT.active())) UI.bossLine('pre').then(go); else go(); };
        if (UI.walk) return; if (!moOk()) return enter(); UI.walk = 1; b.classList.add('goal'); m.querySelectorAll('.pawn').forEach(function (w) { w.style.left = p.x + '%'; w.style.top = p.y + '%'; }); document.getElementById('dockmsg').textContent = 'Walking to: ' + NODEL[n.t] + '.'; setTimeout(function () { UI.walk = 0; enter(); }, 1000); });
      else b.disabled = true;
      m.appendChild(b);
    });
    var hn = g.at >= 0 && g.map[g.at] ? pos(g.map[g.at]) : { x: 50, y: SGM ? 100 : 96 }; g.hs.forEach(function (x, i) { var pw = h('div', 'pawn', null, [A('hero-' + x.k, '', { ph: TONE[x.k] })]); pw.style.left = hn.x + '%'; pw.style.top = hn.y + '%'; pw.style.marginLeft = (i - (g.hs.length - 1) / 2) * 26 - 21 + 'px'; pw.setAttribute('aria-hidden', 'true'); m.appendChild(pw); });
    var QI = (window.EC_STORY || {}).quick; if (QI && UI.hints && !UI.camp && g.at < 0 && !(window.GXT && GXT.active()) && UI.qIntro !== g.seed && UI.say) { UI.qIntro = g.seed; setTimeout(function () { UI.say(QI.intro[Math.abs(g.seed | 0) % QI.intro.length], 4200); }, 200); }
    app.appendChild(mroot);
    if (SGM) { var fy = null; g.map.forEach(function (n) { if (rc.indexOf(n.id) >= 0) { var y = pos(n).y; fy = fy == null ? y : Math.max(fy, y); } }); var sy = UI.mapY != null && UI.mapAt === g.at ? UI.mapY : (fy == null ? 1e6 : m.offsetHeight * fy / 100 - mroot.clientHeight * .7); mroot.scrollTop = sy; requestAnimationFrame(function () { mroot.scrollTop = sy; }); mroot.addEventListener('scroll', function () { UI.mapY = mroot.scrollTop; UI.mapAt = g.at; }); }
  }
  var NODEL = { m: 'Fight', e: 'Elite', r: 'Rest', s: 'Shop', v: 'Event', t: 'Chest', b: 'Boss' };
  var NODEI = { m: '<path d="M3 19 15 7l1.6 1.6L4.6 20.6zM14 4.5l5.5-1-1 5.5-2.2-1.1zM21 19 9 7 7.4 8.6l12 12zM10 4.5 4.5 3.5l1 5.5 2.2-1.1z"/>',
    e: '<path fill-rule="evenodd" d="M12 4c-4.6 0-7.5 2.8-7.5 6.6 0 2.4 1.3 3.7 2.1 4.6V18h2v2h2v-2h2.8v2h2v-2h2v-2.8c.8-.9 2.1-2.2 2.1-4.6C19.5 6.8 16.6 4 12 4zm-3 6.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zm6 0a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM2 3l4 4-1.4.8zm20 0-4 4 1.4.8z"/>',
    r: '<path d="M12 2c1 4 7 6 7 12a7 7 0 0 1-14 0c0-3 1-5 3-7 0 2 1 3 2 3 0-3 1-6 2-8zM4 21h16v2H4z"/>',
    s: '<path fill-rule="evenodd" d="M6 8h12l1.5 13h-15zM9 8V7a3 3 0 0 1 6 0v1h-1.6V7a1.4 1.4 0 0 0-2.8 0v1z"/>',
    v: '<path d="M9 8c0-4 7-4 7 0 0 3-4 3-4 6h-2.2c0-4 4-4 4-6s-2.6-2-2.6 0zM10 17h3v3h-3z"/>',
    t: '<path fill-rule="evenodd" d="M3 10h18v10H3zm7.5 2v3h3v-3zM5 5h14l2 4H3z"/>',
    b: '<path d="M3 18 2 7l5.2 4L12 4l4.8 7L22 7l-1 11zM3 19.5h18V22H3z"/>' };
  function nodeIc(t) { var d = document.createElement('span'); d.className = 'w485ni'; d.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true">' + (NODEI[t] || NODEI.v) + '</svg>'; return d; }
  // ---------- battle
  // intent icons: one code-drawn picture per intent / debuff kind (named stems in assets.json so art can replace them); tap an intent to read it
  var ICO = {
    atk: '<path d="M4 20 16 8l1.5 1.5L5.5 21.5zM15 5l5-1-1 5-2-1z"/>', blk: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
    str: '<path d="M12 3l7 8h-4.5v10h-5V11H5z"/>', weak: '<path d="M12 21l-7-8h4.5V3h5v10H19z"/>',
    vuln: '<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M11 2h2v6h-2zM11 16h2v6h-2zM2 11h6v2H2zM16 11h6v2h-6z"/>',
    poison: '<path d="M12 2c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12z"/>', burn: '<path d="M12 2c1 4 7 6 7 13a7 7 0 0 1-14 0c0-3 1-5 3-7 0 2 1 3 2 3 0-3 1-6 2-9z"/>',
    slime: '<path d="M4 17c0-6 3-10 8-10s8 4 8 10c0 3-2 4-3 2-1 3-3 3-4 0-1 3-3 3-4 0-1 2-5 2-5-2z"/>',
    daze: '<path d="M12 12c0-2 3-2 3 0s-5 3-5-1c0-5 8-5 8 1 0 7-11 6-11-2" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    sleep: '<path d="M4 6h8L4 14h8v2H3v-2l7-8H4zM14 13h6l-6 6h6v2h-8v-2l5-5h-3z"/>', unk: '<path d="M9 8c0-4 7-4 7 0 0 3-4 3-4 6h-2c0-4 4-4 4-6s-3-2-3 0zM10 17h3v3h-3z"/>'
  };
  function svgIc(k) { var d = document.createElement('span'); d.className = 'ico'; d.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" aria-hidden="true">' + (ICO[k] || ICO.unk) + '</svg>'; return d; }
  UI.svgIc = svgIc;
  // art slot with a code-drawn picture as its placeholder
  function IA(stem, k) { var e = A(stem, '', { ph: 'transparent' }); var ph = e.querySelector('.ph'); if (ph) { ph.textContent = ''; ph.appendChild(svgIc(k)); } return e; }
  var CARDK = { burn: 'burn', slimed: 'slime', dazed: 'daze' };
  function intentParts(e) {
    var it = e.intent, g = G(), P = []; if (!it) return [{ k: 'unk', s: 'intent-unknown', t: '?', say: 'Unknown: this enemy has not shown its next move.' }];
    if (it.idle) return [{ k: 'sleep', s: 'intent-sleep', t: 'Waits', cap: it.say || 'waits', say: 'It ' + (it.say || 'waits') + ': no attack this round.' }];
    if (it.guard && !(e.blk > 0)) return [{ k: 'str', s: 'intent-buff', t: 'Mode shift', cap: 'turns defensive', say: 'Its Block broke: no attack. It turns defensive and grows spikes.' }];
    if (it.atk) {
      var h0 = g.hs[it.tg] || g.hs[0], d; try { d = E.previewHit(g.b.en.indexOf(e), g.hs.indexOf(h0)); } catch (x) { d = it.atk; } if (d == null || isNaN(d)) d = it.atk;
      var n = it.hits || 1, t = n > 1 ? d + 'x' + n : String(d); if (it.all) t += ' all'; if (g.hs.length > 1 && it.all) t += ' heroes'; if (it.boom) t += ', then gone'; if (it.then) t += ' and ' + (d + it.then.atk - it.atk) + (it.then.all && g.hs.length > 1 ? ' to all' : '');
      P.push({ k: 'atk', s: d * n >= 5 ? 'intent-attack-big' : 'intent-attack', t: 'Hits ' + t, cap: 'attacks for ' + (n > 1 ? d + ' x ' + n : d), say: 'Attack: ' + (n > 1 ? n + ' hits of ' + d : d + ' damage') + '. Block soaks it.' + (it.face ? ' Only heroes who face it.' : '') + (it.then ? ' Then a second hit' + (it.then.all ? ' on every hero.' : '.') : '') });
    }
    if (it.blk) { var bk = it.blk * (it.blkH ? g.hs.length : 1); P.push({ k: 'blk', s: 'intent-defend', t: 'Block ' + bk, cap: 'raises ' + bk + ' Block', say: 'Block: +' + bk + (D.ENEMIES[e.id].keepBlk ? '. It keeps it. Break it to stop the next hit.' : '. Your hits do less.') }); }
    if (it.str) P.push({ k: 'str', s: 'intent-buff', t: 'Strength +' + it.str * D.SCALE, cap: 'grows stronger (+' + it.str * D.SCALE + ')', say: 'Buff: +' + it.str * D.SCALE + ' Strength. Later hits grow.' });
    if (it.blkAll) P.push({ k: 'blk', s: 'intent-defend', t: 'All foes: Block ' + it.blkAll, cap: 'gives every foe ' + it.blkAll + ' Block', say: 'Every foe gains ' + it.blkAll + ' Block.' }); if (it.strAll) P.push({ k: 'str', s: 'intent-buff', t: 'All foes: Strength +' + it.strAll, cap: 'makes every foe stronger', say: 'Every foe gains ' + it.strAll + ' Strength: +' + it.strAll + ' per hit.' });
    if (it.healAll) P.push({ k: 'str', s: 'intent-buff', t: 'Heals foes ' + it.healAll, cap: 'heals every foe', say: 'Every foe heals ' + it.healAll + '.' }); if (it.clr) P.push({ k: 'str', s: 'intent-buff', t: 'Shakes it off', cap: 'loses its Weak and Vulnerable', say: 'It removes its Weak and Vulnerable.' }); if (it.sum) P.push({ k: 'str', s: 'intent-buff', t: 'Calls help', cap: 'calls ' + (D.ENEMIES[it.sum[0]] ? D.ENEMIES[it.sum[0]].name : 'imps'), say: 'It fills up to ' + it.sum[1] + ' ' + (D.ENEMIES[it.sum[0]] ? D.ENEMIES[it.sum[0]].name : 'imps') + ' per hero.' });
    if (it.steal) P.push({ k: 'str', s: 'intent-debuff', t: 'Takes ' + it.steal + ' gold, leaves', cap: 'takes gold and leaves', say: 'It takes ' + it.steal + ' gold and runs. You still get the reward.' }); if (it.heal) P.push({ k: 'str', s: 'intent-buff', t: 'Heals ' + it.heal, cap: 'heals', say: 'It heals ' + it.heal + '.' });
    if (it.blkFor) P.push({ k: 'blk', s: 'intent-defend', t: 'Shields a friend', cap: 'shields a friend', say: D.ENEMIES[it.blkFor[0]].name + ' gains ' + it.blkFor[1] + ' Block.' }); if (it.revive) P.push({ k: 'str', s: 'intent-buff', t: 'Calls the imps back', cap: 'calls the imps back', say: 'Every fallen imp comes back.' }); if (it.call) P.push({ k: 'str', s: 'intent-buff', t: 'Calls help', cap: 'calls ' + D.ENEMIES[it.call].name, say: 'It calls a ' + D.ENEMIES[it.call].name + '.' });
    if (it.thorns) P.push({ k: 'blk', s: 'intent-defend', t: 'More spikes', cap: 'grows more spikes', say: 'Attacking it will cost 1 more HP.' }); if (it.beat) P.push({ k: 'str', s: 'intent-buff', t: 'Beats louder', cap: 'beats louder', say: 'Its shell opens. Its heartbeat hurts more.' });
    if (it.weak) P.push({ k: 'weak', s: 'intent-weak', t: 'Weak ' + it.weak, cap: 'makes you Weak', say: 'Weak: each of your hits deals 1 less.' });
    if (it.vuln) P.push({ k: 'vuln', s: 'intent-vuln', t: 'Vulnerable ' + it.vuln, cap: 'makes you Vulnerable', say: 'Vulnerable: you take double damage.' });
    if (it.poison) P.push({ k: 'poison', s: 'intent-poison', t: 'Poison ' + it.poison * D.SCALE, cap: 'poisons you', say: 'Poison: lose ' + it.poison * D.SCALE + ' HP each turn.' });
    (it.add2 || (it.add ? [it.add] : [])).forEach(function (a) { var ck = CARDK[a[0]] || 'unk', cn = D.CARDS[a[0]].name; P.push({ k: ck, s: 'intent-' + (ck === 'unk' ? 'debuff' : ck), t: '+' + a[1] + ' ' + cn, cap: 'adds ' + a[1] + ' ' + cn, say: a[1] + ' ' + cn + (a[2] === 'mix' ? ' shuffled into your draw pile.' : a[0] === 'dazed' ? ' on top of your draw pile.' : ' into your discard pile.') }); });
    if (it.spikes) P.push({ k: 'blk', s: 'intent-defend', t: 'Spikes ' + it.spikes, cap: 'grows spikes (' + it.spikes + ')', say: 'Spikes: attack it and take ' + it.spikes + '.' });
    if (!P.length) P.push({ k: 'unk', s: 'intent-unknown', t: '?', say: 'Unknown: it is up to something. Watch out.' });
    return P;
  }
  UI.intentParts = intentParts;
  function intentBox(e) {
    var P = UI.acted && UI.acted.e === e ? UI.acted.P : UI.rolling === 1 && e.intent && e.intent.die ? [{ k: 'unk', s: 'intent-unknown', t: 'Rolling', say: 'The enemy die decides its next move.' }] : intentParts(e), main = P[0].k, cls = main === 'atk' ? 'atk' : main === 'blk' ? 'def' : (main === 'str' || main === 'sleep' || main === 'unk') ? 'buf' : 'deb';
    var b = h('button', 'intent ' + cls); b.type = 'button'; b.setAttribute('aria-label', 'Enemy intent: ' + P.map(function (p) { return p.say; }).join(' '));
    if (main === 'atk') { try { var it = e.intent, g = G(), tg = it.all ? g.hs : [g.hs[it.tg] || g.hs[0]], d0 = E.previewHit(g.b.en.indexOf(e), g.hs.indexOf(tg[0])) * (it.hits || 1), hot = tg.some(function (t) { return t && !t.dead && d0 >= t.hp * .25; }); if (hot) b.classList.add('w4hot'); if (moOk()) b.classList.add(hot ? 'w4danger' : 'w4atk'); } catch (x) { } }   // W420 pulse
    P.forEach(function (p, i) { b.appendChild(h('span', 'ip ic-' + p.k, null, [IA(p.s, p.k), h('span', '', (i || p.k === 'unk' || p.k === 'sleep' || G().b.ph === 'e' || G().hs.length > 1 ? '' : 'Next: ') + (p.t || ''))])); });   // a plan never reads as the foe's state now
    on(b, function () { var g = G(); if (!g.b || UI.busy) return; var i = g.b.en.indexOf(e); if (g.b.ph === 'p' && (UI.sel === 's' || (g.b.pk && g.b.pk.k === 'foe') || (UI.sel >= 0 && needTarget()))) onEnemy(i); else UI.explain(P, D.ENEMIES[e.id].name + ': next move'); });
    return b;
  }
  UI.explain = function (P, ttl) {
    document.querySelectorAll('.itip, .itip-scrim').forEach(function (n) { n.remove(); });
    // R24: a real popup: a see-through scrim under it closes it on any tap (or Esc), so it never sits over the controls you tap next
    var sc = h('div', 'itip-scrim'), t = h('div', 'itip'); t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); t.appendChild(h('b', '', ttl || (P.some(function (p) { return /^relic-/.test(p.s || ''); }) ? 'Relic' : 'Next move')));
    P.forEach(function (p) { var r = h('div', 'irow', null, [IA(p.s, p.k), h('span', '', p.say)]); t.appendChild(r); });
    var xb = h('button', 'itip-x', '\u2715'); xb.type = 'button'; xb.setAttribute('aria-label', 'Close'); t.appendChild(xb);
    function close() { t.remove(); sc.remove(); document.removeEventListener('keydown', esc); }
    function esc(ev) { if (ev.key === 'Escape') close(); }
    t.addEventListener('click', close); sc.addEventListener('click', function (ev) { close(); var u = document.elementFromPoint(ev.clientX, ev.clientY); if (u && u !== document.body && u.closest('button, .card, .en, .node, [role=button]')) u.click(); });   // the tap that closes it still lands on what is under it document.addEventListener('keydown', esc);
    document.body.appendChild(sc); document.body.appendChild(t); setTimeout(function () { if (t.parentNode) close(); }, 9000);
  };
  var PN = {}; D.ORDER.forEach(function (id) { var c = D.CARDS[id]; if (c.type === 'P') [c.ops, (c.up || {}).o || []].forEach(function (a) { a.forEach(function (o) { if (o[0] === 'power') PN[o[1]] = c.name; }); }); });   // the card a power in play came from
  var STN = { str: 'Strength', vuln: 'Vulnerable', weak: 'Weak', poison: 'Poison' };
  var STS = { str: function (n) { return '+' + n + ' damage per hit.'; }, vuln: function () { return 'hits of the next attack deal double. Each attack uses one up.'; }, weak: function () { return 'its hits deal 1 less. Each attack uses one up.'; }, poison: function (n) { return 'loses ' + n * D.SCALE + ' HP each turn.'; } };
  // a Power that works once a turn: its chip is a button while it can be used
  function powChip(k) { var m = E.validMoves().filter(function (x) { return x.t === 'pw' && x.k === k; })[0], n = PN[k]; if (!m || !(G().hs[G().b.cur] || { pw: {} }).pw[k]) return h('span', 'pwc', n); var b = on(h('button', 'pwc', 'Use ' + n), function (ev) { if (ev && ev.stopPropagation) ev.stopPropagation(); if (UI.busy) return; UI.lastCard = n; E.performMove(m); if (G().scr !== 'battle') return finishLook(); render(); }); b.type = 'button'; b.setAttribute('data-pw', k); return b; }
  function stParts(o) { return Object.keys(STN).filter(function (k) { return o.st[k]; }).map(function (k) { return { k: k, s: 'st-' + k, say: STN[k] + ' ' + STV(k, o.st[k]) + ': ' + STS[k](o.st[k]) }; }); }
  // Strength and Poison are stored as token counts; the player reads them in HP units (count x SCALE)
  var STV = function (k, n) { return k === 'str' || k === 'poison' ? n * D.SCALE : n; };
  function stChips(o, hero) { var w = h('div', 'stc'); if (o.blk || hero) w.appendChild(h('span', 'ip ic-blk' + (o.blk ? '' : ' none'), null, [IA('intent-defend', 'blk'), h('span', '', null, [h('i', 'wd', 'Block '), document.createTextNode(o.blk || 0)])])); Object.keys(STN).forEach(function (k) { var n = o.st[k]; if (n) w.appendChild(h('span', 'ip ic-' + k, null, [IA('st-' + k, k), h('span', '', null, [h('i', 'wd', STN[k] + ' '), document.createTextNode(STV(k, n))])])); }); return w; }
  function abil(e) { var d = D.ENEMIES[e.id], a = []; if (d.tax) a.push('Rage: from turn 2 every Skill you play deals 1 to you.'); if (d.curl) a.push('Curls up: ' + d.curl + ' Block the first time it is hurt.'); if (d.deathVuln) a.push('When it dies, its hero gets Vulnerable 1.'); if (d.fly) a.push('It flies: a hit takes 1 HP at most.'); if (d.soft) a.push('Soft: every hit on it deals 1 more.'); if (d.faint) a.push(e.faint ? 'Half gone: it loses no HP this round.' : 'Every second round it cannot lose HP.'); if (d.wall && !e.wd) a.push('Its shell holds at ' + (G().asc >= 11 ? 60 : 50) * G().hs.length + ' HP until it beats louder. It cannot be Weak.'); if (d.limit) a.push('This round each hero may play ' + d.limit[Math.max(0, e.i) % 3] + ' cards.'); if (d.heal0 && !e.h0) a.push('At 0 HP it rises once more' + (d.heal0.late ? ' next round.' : '.')); if (d.split) a.push('When it dies it splits next round.'); if (d.thorn) a.push('Spikes: an Attack on it costs you ' + Math.min(5, d.thorn + (e.th || 0)) + '.'); if (d.regrow) a.push('Grows back next round while another one lives.'); if (d.rage) a.push('Every hit makes it stronger.'); if (d.powers && !e.mode) a.push('Hits 1 harder per Power you have in play.'); if (d.shift) a.push('HP it loses turns into Block for its hero.'); if (d.dazeHurt) a.push('An attack that hurts puts a Dazed on your draw pile.'); if (d.beat) a.push('End of turn: every hero takes ' + (e.beat || 1) + '.'); if (d.conf) a.push('The first card of its hero each turn costs ' + d.conf[Math.floor(((G().b || {}).die || 1) - 1 >> 1)] + '.'); if (d.react) a.push('An Attack that hurts it rolls the die again for all foes.'); if (d.fury) a.push(e.mode ? 'Furious: it only attacks.' : 'Furious when its friend dies.'); if (d['void'] && e.mode) a.push('Draw a Slimed: pay 1 energy to Exhaust it.'); if (d.facing) a.push('Each round every hero faces one of the two.'); if (d.hide) a.push('Break its Block and it does not attack.'); return a; }
  // tap a piece to read it: name, HP, next move, tokens
  function tellFoe(i) { var e = G().b.en[i]; UI.explain([{ k: 'vuln', s: 'enemy-' + e.id, say: e.hp + ' of ' + e.mhp + ' HP' + (e.blk ? ', ' + e.blk + ' Block' : '') + '.' }].concat(intentParts(e).map(function (p) { return { k: p.k, s: p.s, say: 'Next: ' + p.say }; }), abil(e).map(function (t) { return { k: 'unk', s: 'x', say: t }; }), stParts(e)), D.ENEMIES[e.id].name); }
  function tellHero(i) { var x = G().hs[i]; UI.explain([{ k: 'blk', s: 'hero-' + x.k, say: x.hp + ' of ' + x.mhp + ' HP. ' + (x.blk ? x.blk + ' Block stops the next ' + x.blk + ' damage.' : 'No Block.') }].concat(stParts(x), Object.keys(x.pw).filter(function (k) { return PN[k]; }).map(function (k) { return { k: 'str', s: 'x', say: PN[k] + ': ' + E.power(k, x.pw[k]).join(' ') }; })), D.H[x.k].name); }
  // W485 stage layout (phone): heroes left, foes right on one floor, fanned hand, orb / piles / End turn in the corners. ?stage=0 = the old layout
  function STAGE() { return !/[?&]stage=0/.test(Q) && window.innerWidth < 1024; }
  UI.STAGE = STAGE;
  function LSC() { return window.innerWidth > window.innerHeight && window.innerHeight < 520; }
  var lsWas = null; window.addEventListener('resize', function () { var n = LSC(); if (n !== lsWas) { lsWas = n; try { var g = G(); if (g && g.scr === 'battle' && UI.mode === 'game' && !UI.busy && !UI.dragging) render(); } catch (e) { } } });   // R24: rotation flips the stage between portrait and the short-landscape layout
  function useMove(id) { var g = G(); if (!g || g.scr !== 'battle' || g.b.ph !== 'p' || UI.busy || g.b.pk || g.b.dw) return null; return E.validMoves().filter(function (m) { return m.t === 'use' && m.r === id; })[0] || null; }
  function tellRelic(id) {
    var R = D.RELICS[id], um = useMove(id), g = G(), ow = g.hs.filter(function (x) { return x.rel.indexOf(id) >= 0; })[0]; UI.explain([{ k: 'str', s: 'relic-' + id, say: R.t + (g.hs.length > 1 && ow ? ' (' + D.H[ow.k].name.split(' ')[0] + ')' : '') }], R.name);
    if (um) { var b = on(h('button', 'btn', 'Use it now'), function () { document.querySelectorAll('.itip, .itip-scrim').forEach(function (n) { n.remove(); }); E.performMove(um); render(); }); b.id = 'relic-use'; document.querySelector('.itip').appendChild(b); }
  }
  function relicBar(g) {
    var r = h('div', 'w485top');
    var rl = h('div', 'w485rel'); (g.relics || []).slice().sort(function (x, y) { return (useMove(y) ? 1 : 0) - (useMove(x) ? 1 : 0); }).forEach(function (id) { var R = D.RELICS[id]; if (!R) return; var b = h('button', 'w485r', null, [A('relic-' + id, '✦', { ph: '#8a6a2a' })]); b.type = 'button'; b.setAttribute('aria-label', R.name + ': ' + R.t); if (useMove(id)) b.classList.add('can'); on(b, function () { tellRelic(id); }); rl.appendChild(b); });
    if (!(g.relics || []).length) rl.appendChild(h('span', 'w485none', 'No relics yet'));
    r.appendChild(rl);
    r.appendChild(h('span', 'w485fl', (g.acts > 1 ? 'Act ' + g.act + ' · ' : '') + 'Floor ' + Math.max(1, g.floor || 0) + '/' + ((g.F || 9) + 1)));
    if (g.scr === 'battle') r.appendChild(potRow());
    return r;
  }
  // health as on the table: a hero has a red cube on the printed track of his mat, a foe has cubes on its card (big = 10, small = 1)
  function hpBox(x, hero) {
    var n = Math.max(0, x.hp), box = h('div', 'bar ' + (hero ? 'trk' : 'cbs'), null, [h('b', '', n + ' HP')]), i, r = h('span', 'cr'); box.setAttribute('aria-label', n + ' of ' + x.mhp + ' HP'); box.appendChild(r);
    if (hero) for (i = 0; i <= x.mhp; i++) r.appendChild(h('i', i === n ? 'at' : '', i === n ? '' : String(i), i === n ? [h('u', 'cu')] : null));
    else { for (i = 0; i < Math.floor(n / 10); i++) r.appendChild(h('u', 'cu ten', '10')); for (i = 0; i < n % 10; i++) r.appendChild(h('u', 'cu')); }
    if (hero && x.mhp > 12) box.classList.add('two'); if (hero && STAGE() && G().hs.length > 1) box.classList.add('mini'); return box;
  }
  // stage hero: the figure on the floor, HP bar under it, block as a shield badge, statuses and powers under the bar
  function heroFig(g, b, hh, i, PV) {
    var H = D.H[hh.k], p = h('div', 'hfig' + (b.cur === i && b.ph === 'p' ? ' act' : '') + (b.ph === 'e' && UI.target === i ? ' aimed' : '') + (hh.dead ? ' dead' : '')); p.setAttribute('data-w', 'h' + i);
    on(p, function () { if (UI.busy) return; if (b.ph === 'p' && b.cur !== i && !b.pk && !b.dw && E.performMove({ t: 'swap', h: i })) { UI.sel = -1; render(); return; } tellHero(i); }); var fg = h('div', 'w485fig'); fg.appendChild(A('hero-' + hh.k, H.name.split(' ')[0], { ph: TONE[hh.k] })); p.appendChild(fg);
    if (hh.stance !== 'n') p.appendChild(h('div', 'w485stance s-' + hh.stance, hh.stance === 'w' ? 'Wrath' : 'Calm'));
    if (hh.k === 'a' && hh.orbs.length) { var ob = h('div', 'orbs'); hh.orbs.forEach(function (o) { var ox = h('div', 'orb ' + o.k, o.k === 'D' ? String(E.dark(hh)) : ''); ox.appendChild(A('orb-' + o.k, '', { noph: 1, cls: 'orbart' })); ob.appendChild(ox); }); p.appendChild(ob); }
    var bar = hpBox(hh, 1);
    p.appendChild(h('div', 'nm', H.name.split(' ')[0])); p.appendChild(bar); p.appendChild(stChips(hh, 1));
    var pw = Object.keys(hh.pw); if (pw.length) p.appendChild(h('div', 'stc', null, pw.filter(function (k) { return PN[k]; }).map(powChip)));
    var inc = incoming(g, i); if (inc > 0 && !hh.dead) { var net = Math.max(0, inc - hh.blk); p.appendChild(h('div', 'w4inc' + (net > 0 ? ' cut' : ''), net > 0 ? 'Incoming ' + net : 'All blocked')); }
    if (PV && (PV.blk[i] > 0 || PV.heal[i] > 0)) p.appendChild(h('div', 'w4hb', PV.blk[i] > 0 ? '+' + PV.blk[i] + ' block' : '+' + PV.heal[i] + ' HP'));
    return p;
  }
  function laneHero(g, b, hh, i, PV) {
    var nm = D.H[hh.k].name.split(' ')[0], me = b.cur === i && b.ph === 'p', p = h('div', 'lh' + (me ? ' act' : '') + (b.ph === 'e' && UI.target === i ? ' aimed' : '') + (hh.dead ? ' dead' : '')); p.setAttribute('data-w', 'h' + i); p.setAttribute('role', 'button'); p.setAttribute('aria-label', nm + ', ' + hh.hp + ' HP, ' + hh.blk + ' Block');
    on(p, function () { if (UI.busy) return; if (b.ph === 'p' && !me && !b.pk && !b.dw && E.performMove({ t: 'swap', h: i })) { UI.sel = -1; render(); return; } tellHero(i); }); p.appendChild(A('hero-' + hh.k, '', { ph: TONE[hh.k], noph: 1, cls: 'lhp' }));
    var r = h('div', 'lhi', null, [h('b', 'lhn', nm + (hh.done && b.ph === 'p' ? ' ✓' : ''))]), l = h('div', 'lhl', null, [h('span', 'lv hp', null, [h('u', 'cu'), h('b', '', String(hh.hp))]), h('span', 'lv bk', null, [h('u', 'cu bl'), h('b', '', String(hh.blk))])]); r.appendChild(l); var inc = incoming(g, i), net = Math.max(0, inc - hh.blk); if (inc && !hh.dead) r.appendChild(h('span', 'linc' + (net ? ' cut' : ''), net ? 'takes ' + net : 'all blocked'));
    var c = h('div', 'lhs'); if (hh.stance !== 'n') c.appendChild(h('span', 'pwc s-' + hh.stance, hh.stance === 'w' ? 'Wrath' : 'Calm')); hh.orbs.forEach(function (o) { c.appendChild(h('span', 'orb ' + o.k)); }); Object.keys(STN).forEach(function (k) { if (hh.st[k]) c.appendChild(h('span', 'ip ic-' + k, null, [IA('st-' + k, k), h('span', '', String(hh.st[k]))])); }); if (PV && PV.blk[i] > 0) c.appendChild(h('span', 'pwc good', '+' + PV.blk[i])); if (c.children.length) r.appendChild(c); p.appendChild(r); return p;
  }
  // a played card leaves its place empty: the others lie still until the turn is over or cards are drawn
  function places(hd, k) { var S = UI.places; if (!S || S.k !== k || !hd.length || hd.some(function (c) { return S.L.indexOf(c) < 0; })) S = UI.places = { k: k, L: hd.slice() }; return S.L; }
  function needTarget() { if (UI.sel === 's') return true; var g = G(), h0 = g.hs[g.b.cur], c = h0.hand[UI.sel]; return c && E.eff(c).tgt; }
  function battle() {
    var g = G(), b = g.b, cur = g.hs[b.pk ? b.pk.h : b.cur >= 0 ? b.cur : 0];
    hud();
    var st = h('div'); st.id = 'stage'; st.setAttribute('data-board', '1'); st.appendChild(A(b.kind === 'b' ? 'bg-boss-' + g.boss : b.kind === 'e' ? 'bg-elite' : 'bg-battle-' + (1 + ((g.floor - 1) % 3)), '', { cls: 'bg', kind: 'bg' }));
    var SG = STAGE(); st.classList.add(SG ? 'tbl' : 'wide'); if (SG && LSC()) st.classList.add('low'); if (SG) st.appendChild(relicBar(g)); var nwp = h('div', 'w7now'); nwp.setAttribute('role', 'status'); nwp.setAttribute('aria-live', 'polite'); st.appendChild(nwp); if (UI.sel >= 0 && b.ph === 'p' && !b.pk && !b.dw && g.hs[b.cur] && g.hs[b.cur].hand[UI.sel]) { var kwb = kwBox([g.hs[b.cur].hand[UI.sel]]); if (kwb) nwp.after(h('div', 'kwf', null, [kwb])); }   // one line: whose turn, what to do, what just happened (filled by dock() and note())
    var en = h('div', 'enemies'), tgtMode = b.ph === 'p' && !b.dw && (b.pk ? b.pk.k === 'foe' : (UI.sel === 's' || UI.sel >= 0) && needTarget()), PV = previewSel(g, b);
    var fk = g.act + ':' + g.floor + ':' + g.at; if (!UI.fs || UI.fs.key !== fk) UI.fs = { key: fk, kind: b.kind, hp0: g.hs.reduce(function (a, x) { return a + x.hp; }, 0), mhp: g.hs.reduce(function (a, x) { return a + x.mhp; }, 0), waste: 0, turns: 1, over: 0 }; UI.fs.turns = Math.max(UI.fs.turns, b.turn || 1);
    var nShow = 0, many = b.en.length > 3;   // R24: a split boss leaves its corpse plus up to 3 slimes per hero; the stage shows only foes that matter
    var LN = g.hs.length > 1, XS = [];
    b.en.forEach(function (e, i) {
      var d = D.ENEMIES[e.id];
      if (e.dead && (e.splitDone || many)) return;
      nShow++;
      var x = h('div', 'en' + (e.dead ? ' dead' : '') + (tgtMode && !e.dead ? ' glow' : ''));
      x.setAttribute('data-w', 'e' + i);
      if (!e.dead) x.appendChild(intentBox(e));
      x.appendChild(A('enemy-' + e.id, d.name, { ph: '#6a3a2a', cls: 'pic' })); if (e.spk) x.appendChild(h('div', 'spkchip', 'Spikes ' + e.spk));
      if (b.ph === 'e' && UI.actor === i) x.classList.add('acting'); if (UI.rolling === 2 && e.intent && e.intent.die && !e.dead) x.classList.add('told');
      x.appendChild(h('div', 'nm', d.name));
      x.appendChild(hpBox(e));
      x.appendChild(stChips(e));
      if (!e.dead) on(x, function () { onEnemy(i); });   // tap the enemy to play the lifted attack on it (restored: lost in the W420 rewrite; tools/tap-enemy.js guards it)
      var pv = PV && PV.en[i]; if (pv && !e.dead && (pv.dmg > 0 || pv.kill)) x.appendChild(h('div', 'w4pv' + (pv.kill ? ' kill' : ''), null, [h('b', '', (PV.rnd ? '~' : '') + '-' + (pv.kill ? pv.dmg : pv.hpLoss)), h('i', '', pv.kill ? 'kills' : pv.stripped ? pv.stripped + ' block off' : (whyMods(cur, cur.hand[UI.sel], e) || 'HP'))]));   // W420 value preview
      if (LN) XS.push([e, x]); else en.appendChild(x);
    });
    { en.style.setProperty('--n', nShow); if (nShow > 3) en.classList.add('w24many'); if (nShow > 4) en.classList.add('w24six'); }
    var mid = h('div', 'mid');
    if (LN) {   // two to four heroes: one lane per row as on the table, the hero on the left, the foes of that row on the right, the boss across the top
      var ls = h('div', 'lanes n' + g.hs.length), bs = XS.filter(function (q) { return D.ENEMIES[q[0].id].boss; }); if (bs.length) ls.appendChild(h('div', 'lane top', null, bs.map(function (q) { return q[1]; })));
      g.hs.slice().sort(function (p, q) { return p.row - q.row; }).forEach(function (hh) { var mine = XS.filter(function (q) { return !D.ENEMIES[q[0].id].boss && q[0].row === hh.row; }); ls.appendChild(h('div', 'lane f' + mine.length, null, [laneHero(g, b, hh, g.hs.indexOf(hh), PV)].concat(mine.map(function (q) { return q[1]; }), mine.length ? [] : [h('span', 'clear', 'Row clear')]))); }); st.appendChild(ls);
    } else if (SG) { var ar = h('div', 'arena' + (nShow > 3 ? ' w24many' : '')), hsd = h('div', 'hside'); hsd.style.setProperty('--n', g.hs.length); ar.appendChild(hsd); ar.appendChild(en); st.appendChild(ar); mid = hsd; } else st.appendChild(en);
    g.hs.forEach(function (hh, i) {
      if (LN) return; if (SG) { mid.appendChild(heroFig(g, b, hh, i, PV)); return; }
      var H = D.H[hh.k], p = h('div', 'heropan' + (b.cur === i && b.ph === 'p' ? ' act' : '') + (hh.dead ? ' dead' : ''));
      p.setAttribute('data-w', 'h' + i);
      on(p, function () { if (UI.busy) return; if (b.ph === 'p' && b.cur !== i && !b.pk && !b.dw && E.performMove({ t: 'swap', h: i })) { UI.sel = -1; render(); return; } tellHero(i); }); if (b.ph === 'e' && UI.target === i) p.classList.add('aimed');
      p.appendChild(A('hero-' + hh.k, H.name.split(' ')[0], { ph: TONE[hh.k] }));
      var inf = h('div', 'inf'); var nmr = h('div', 'nm', H.name.split(' ')[0] + (hh.stance !== 'n' ? '  ' + (hh.stance === 'w' ? 'Wrath' : 'Calm') : '')); if (hh.stance !== 'n') nmr.appendChild(A('stance-' + hh.stance, '', { noph: 1, cls: 'stanceart' })); inf.appendChild(nmr);
      inf.appendChild(hpBox(hh, 1));
      inf.appendChild(stChips(hh, 1));
      var inc = incoming(g, i); if (inc > 0 && !hh.dead) { var net = Math.max(0, inc - hh.blk); inf.appendChild(h('div', 'w4inc' + (net > 0 ? ' cut' : ''), net > 0 ? 'Incoming ' + net : 'Incoming ' + inc + ', blocked')); }
      if (PV && (PV.blk[i] > 0 || PV.heal[i] > 0)) p.appendChild(h('div', 'w4hb', PV.blk[i] > 0 ? '+' + PV.blk[i] + ' block' : '+' + PV.heal[i] + ' HP'));   // W420
      if (hh.k === 'a') { var ob = h('div', 'orbs'); hh.orbs.forEach(function (o) { var ox = h('div', 'orb ' + o.k, o.k === 'D' ? String(E.dark(hh)) : ''); ox.appendChild(A('orb-' + o.k, '', { noph: 1, cls: 'orbart' })); ob.appendChild(ox); }); inf.appendChild(ob); }
      var pw = Object.keys(hh.pw); if (pw.length) inf.appendChild(h('div', 'stc', null, pw.filter(function (k) { return PN[k]; }).map(powChip)));
      p.appendChild(inf); mid.appendChild(p);
    });
    var emax = Math.max(cur.en, E.maxEn(cur));
    var en0 = h('div', 'energy', null, [A('icon-energy', '', { noph: 1 }), h('span', '', String(b.ph === 'p' ? cur.en : 0) + '/' + emax), h('em', 'enl', 'Energy')]); en0.setAttribute('aria-label', 'Energy ' + (b.ph === 'p' ? cur.en : 0) + ' of ' + emax);
    if (!SG && !LN) st.appendChild(mid);
    // the tray: energy coin, draw pile, discard pile, enemy die, End turn; the same pieces on every size
    var ctl = h('div', 'ctl'), tray = h('div', 'tray'), anyOk0 = (b.ph === 'p' ? cur.hand : []).some(function (c) { return E.canPlay(cur, c) && (E.cost(cur, c) <= cur.en || E.eff(c).cost === 'X'); });
    on(en0, function () { UI.explain([{ k: 'burn', s: 'icon-energy', say: 'You get ' + emax + ' energy each turn. The gold coin on a card is its cost.' }], 'Energy'); }); tray.appendChild(en0);
    var pile = function (id, cls, n, lab, ov, txt) { var pb = on(h('button', 'w485pile ' + cls, null, [h('i', 'w485pc', null, [A('card-back', '', { noph: 1, kind: 'card' })]), h('b', '', String(n)), h('em', 'enl', txt)]), function () { if (Date.now() < (UI.dealT || 0) || b.ph !== 'p' || UI.busy) return; UI.ov = ov; render(); }); pb.id = id; pb.type = 'button'; pb.setAttribute('aria-label', lab + ': ' + n + ' cards'); return pb; };
    tray.appendChild(pile('drawpile', 'draw', cur.draw.length, 'Draw pile', 'draw', 'Draw')); tray.appendChild(pile('discpile', 'disc', cur.disc.length, 'Discard pile', 'disc', 'Discard'));
    if (b.die) { var db = on(h('button', 'foedie', null, [dieEl(b.die), h('em', 'enl', 'Die')]), function () { UI.explain([{ k: 'unk', s: 'x', say: 'One die for everybody, rolled once each round. It shows ' + b.die + '. It picks the moves of some foes and wakes die relics.' }], 'The die'); }); db.id = 'foedie'; db.type = 'button'; db.setAttribute('aria-label', 'The die: ' + b.die); tray.appendChild(db); }
    if (b.ph === 'p' && cur.mir > 0) { var mb = on(h('button', 'mirtok', null, [h('b', '', String(cur.mir)), h('em', 'enl', 'Miracle')]), function () { if (UI.busy) return; E.performMove({ t: 'mir' }); render(); }); mb.id = 'mir'; mb.type = 'button'; mb.setAttribute('aria-label', 'Spend 1 of ' + cur.mir + ' Miracle: +1 energy'); tray.appendChild(mb); }
    if (b.ph === 'p' && cur.shiv > 0) { var sb9 = on(h('button', 'mirtok shivtok' + (UI.sel === 's' ? ' sel' : ''), null, [h('b', '', String(cur.shiv)), h('em', 'enl', 'Shiv')]), function () { if (UI.busy || b.pk) return; var al = b.en.filter(function (e) { return !e.dead; }); if (al.length === 1) return throwShiv(b.en.indexOf(al[0])); UI.sel = UI.sel === 's' ? -1 : 's'; render(); }); sb9.id = 'shiv'; sb9.type = 'button'; sb9.setAttribute('aria-label', cur.shiv + ' Shivs: throw one'); tray.appendChild(sb9); }
    if (b.ph === 'p' && cur.cub > 0) { var cb9 = on(h('button', 'mirtok', null, [h('b', '', String(cur.cub)), h('em', 'enl', 'Spring')]), function () { if (UI.busy || b.pk) return; E.performMove({ t: 'cube' }); render(); }); cb9.id = 'cube'; cb9.type = 'button'; cb9.setAttribute('aria-label', 'Spend a cube: 1 energy'); tray.appendChild(cb9); }
    if (b.ph === 'p' && !UI.rolling) { var ebs = on(h('button', 'btn w485end' + (anyOk0 ? '' : ' pulse'), 'End turn'), endTurn); if (b.pk || b.dw) ebs.disabled = true; ebs.id = 'end'; ebs.type = 'button'; try { if (window.GXT && GXT.active() && !UI.tutFree() && !(GXT.current() || {}).endOk) ebs.disabled = true; } catch (e) { } tray.appendChild(ebs); }
    else tray.appendChild(h('div', 'w485end w485wait', UI.rolling ? 'Wait' : 'Enemy turn'));
    if (tray.children.length > 5) tray.classList.add('full'); ctl.appendChild(tray); if (SG) { ctl = tray; }
    st.appendChild(ctl);
    var hand = h('div', 'hand'), hc = b.ph === 'p' && !UI.rolling ? places(cur.hand, g.floor + ':' + b.turn + ':' + b.cur) : []; var nn = hc.length;
    if (SG) { var low = LSC(), two = nn > 5 && !low, vwt = low ? document.documentElement.clientWidth - 312 : Math.min(720, document.documentElement.clientWidth), prt = two ? Math.ceil(nn / 2) : Math.max(low ? 5 : 3, nn); hand.classList.add('row'); if (two) hand.classList.add('two'); hand.style.setProperty('--cw', Math.max(64, Math.min(two ? 150 : 118, Math.floor((vwt - 10) / prt) - 5)) + 'px'); }
    else if (nn > 5 && window.innerWidth >= 1024 && Math.floor((app.clientWidth - 16) / nn) - 6 >= 110) { hand.classList.add('w770fit'); hand.style.setProperty('--cw', 'min(var(--hw),' + (Math.floor((app.clientWidth - 16) / nn) - 6) + 'px)'); }   // W770 PC: 6-8 cards side by side, rule text kept
    else if (nn > 5) { hand.classList.add('dense'); hand.style.setProperty('--cw', 'min(var(--hw),' + Math.floor((document.documentElement.clientWidth - 12) / (1 + .82 * (nn - 1))) + 'px)'); }
    hc.forEach(function (c) {
      var i = cur.hand.indexOf(c); if (i < 0) return hand.appendChild(h('span', 'card gap'));
      var ok = E.canPlay(cur, c) && (E.cost(cur, c) <= cur.en || E.eff(c).cost === 'X'), co = { h: cur, str: E.eff(c).type === 'A' ? (cur.st.str || 0) : 0 }, el = cardEl(c, co); el.classList.add(ok ? 'ok' : 'no'); if (UI.sel === i) el.classList.add('sel');
      el.setAttribute('data-c', i); holdPeek(el, c, co); if (ok) dragPlay(el, i); on(el, function () { if (UI.peeked && Date.now() - UI.peeked < 700) return; onCard(i); }); hand.appendChild(el);
    });
    if (!nn) { if (SG) hand.style.setProperty('--cw', Math.floor((vwt - 10) / 5) - 7 + 'px'); for (var sl5 = 0; sl5 < 5; sl5++) hand.appendChild(h('span', 'slot')); }
    if (UI.sel >= 0) hand.classList.add('hassel');
    st.appendChild(hand);
    if (b.ph === 'p' && !UI.rolling) { var po = b.dw ? dieWin(g) : b.pk ? pickWin(g) : null; if (po) st.appendChild(po); }
    app.appendChild(st);
    var dk = b.turn + ':' + b.cur; if (b.ph === 'p' && !UI.rolling && UI.drawKey !== dk && !b.pk && !b.dw) { UI.drawKey = dk; dealIn(hand); }   // W420 draw animation
    if (PV && sl0()) { var bt = [], rr0 = sl0().getBoundingClientRect(), vw0 = document.documentElement.clientWidth; g.hs.forEach(function (x, k) { if (PV.blk[k] > 0) bt.push('+' + PV.blk[k] + ' block' + (g.hs.length > 1 ? ' ' + D.H[x.k].name.split(' ')[0] : '')); if (PV.heal[k] > 0) bt.push('+' + PV.heal[k] + ' HP'); });
      if (bt.length) { var fb = h('div', 'w4hbf', bt.join(', ')); st.appendChild(fb); var fw = fb.offsetWidth, rx = rr0.right + 8; if (rx + fw > vw0 - 8) rx = Math.max(8, rr0.left - 8 - fw); fb.style.left = rx + 'px'; fb.style.top = Math.max(8, rr0.top + 10) + 'px'; } }   // W420 block preview beside the lifted card
    function sl0() { return hand.querySelector('.card.sel'); }
    var sl = hand.querySelector('.card.sel'); if (sl) { var vw = document.documentElement.clientWidth; { var cx9 = sl.offsetLeft + hand.getBoundingClientRect().left + sl.offsetWidth / 2, hw9 = sl.offsetWidth * .56 + 6; sl.style.setProperty('--sx', Math.round(Math.max(hw9 - cx9, Math.min(0, vw - hw9 - cx9))) + 'px'); } }   // the lifted edge card stays on screen
  }
  // ---------- choices in the middle of a card: on the table where possible (foes, heroes), otherwise the cards are laid out
  var PKS = { disc: 'Discard', exh: 'Exhaust', top: 'Put on your draw pile', keep: 'Keep for next turn', free1: 'Make it cost 0', recycle: 'Exhaust a card for its energy' };
  function pickSay(g) {
    var p = g.b.pk, who = g.hs.length > 1 ? D.H[g.hs[p.h].k].name.split(' ')[0] + ': ' : '', left = p.max - p.n; if (p.k === 'scry') return who + 'tap the cards you do not want.'; if (p.k === 'foe') return who + (who ? 't' : 'T') + 'ap a foe: ' + E.ops([p.op1]); if (p.k === 'hero') return who + ({ blk: 'who gets ' + p.v + ' Block?', str: 'who gets ' + p.v + ' Strength?', draw: 'who draws ' + p.v + '?', nrg: 'who gets ' + p.v + ' energy?', heal: 'who heals ' + p.v + '?', clear: 'who loses Weak and Vulnerable?', swap: 'swap rows with a hero?' })[p.act];
    if (p.k === 'orb') return who + 'tap an orb to evoke it.'; if (p.k === 'opt') return who + (p.rel ? 'trigger one of your die relics.' : 'choose one.'); if (p.act === 'fetch') return who + 'take ' + left + ' card' + (left > 1 ? 's' : '') + '.'; return who + PKS[p.act] + ' ' + (p.min < p.max ? 'up to ' : '') + (left > 90 ? 'any number' : left) + (/free1|recycle/.test(p.act) ? '' : ' card' + (left > 1 ? 's' : '')) + '.';
  }
  function chDo(i) { E.performMove({ t: 'ch', i: i }); UI.sel = -1; if (G().scr !== 'battle') return finishLook(); if (G().b.ph === 'e') return enemyPhase(); render(); }
  function pickWin(g) {
    var b = g.b, p = b.pk, ov = h('div', 'ov pkw pk-' + p.k), x = E.src(), done = E.validMoves().some(function (m) { return m.t === 'ch' && m.i === -1; }), row; ov.setAttribute('role', 'dialog'); ov.appendChild(h('h2', '', p.k === 'scry' ? 'Scry: tap the cards to discard' : pickSay(g)));
    if (p.k === 'foe') { document.body.classList.add('ec-pickfoe'); return done ? h('div', 'pkbar', null, [on(h('button', 'btn alt', 'No more'), function () { chDo(-1); })]) : null; }
    if (p.k === 'scry') { var sh = g.hs[p.h], top = sh.draw.slice(-p.n).reverse(), sg = h('div', 'grid'); UI.scryOut = UI.scryOut || {}; top.forEach(function (c, k) { var ce = cardEl(c); if (UI.scryOut[k]) ce.classList.add('no'); on(ce, function () { UI.scryOut[k] = !UI.scryOut[k]; render(); }); sg.appendChild(ce); }); ov.appendChild(sg); var sd = on(h('button', 'btn', 'Done'), function () { var keep = []; top.forEach(function (c, k) { if (!UI.scryOut[k]) keep.push(k); }); UI.scryOut = {}; E.performMove({ t: 'scry', keep: keep }); if (G().scr !== 'battle') return finishLook(); render(); }); sd.id = 'scry-done'; ov.appendChild(sd); return ov; }
    row = h('div', p.k === 'hero' || p.k === 'orb' || p.k === 'opt' ? 'pkrow' : 'grid'); x.forEach(function (c, i) { if (!E.okPick(i)) return; var el; if (p.k === 'hero') el = h('button', 'btn pkh', null, [A('hero-' + c.k, '', { noph: 1 }), h('b', '', D.H[c.k].name.split(' ')[0]), h('span', '', c.hp + ' HP, ' + c.blk + ' Block')]); else if (p.k === 'orb') el = h('button', 'btn pko', null, [h('span', 'orb ' + c.k), h('b', '', ({ L: 'Lightning: 2 damage', F: 'Frost: 1 Block', D: 'Dark: ' + E.dark(g.hs[p.h]) + ' damage' })[c.k])]); else if (p.k === 'opt') { var rf = c[0][0] === 'relfx' ? c[0][1] : null; el = h('button', 'btn', null, [rf ? A('relic-' + rf, '', { noph: 1, cls: 'pkr' }) : null, h('b', '', (rf ? D.RELICS[rf].name + ': ' : '') + E.ops(c.filter(function (o) { return o[0] !== 'relfx'; })))]); } else el = cardEl(c); el.setAttribute('data-ch', i); on(el, function () { chDo(i); }); row.appendChild(el); });
    ov.appendChild(row); if (done) { var dn = on(h('button', 'btn alt', p.n ? 'Done' : p.min ? 'Nothing to choose' : 'No, thanks'), function () { chDo(-1); }); dn.id = 'pk-done'; ov.appendChild(dn); } return ov;
  }
  // the die has rolled and somebody may change it, before the foes choose and the die relics wake up
  function dieWin(g) {
    var ov = h('div', 'ov pkw dw'), row = h('div', 'pkrow'), set = []; ov.appendChild(h('h2', '', 'The die shows ' + g.b.die)); ov.appendChild(dieEl(g.b.die, 'mid')); var on6 = []; g.hs.forEach(function (x) { x.rel.forEach(function (r) { if (/^Die/.test(D.RELICS[r].t)) on6.push(D.RELICS[r].name + ': ' + D.RELICS[r].t); }); }); if (on6.length) ov.appendChild(h('p', 'sub', on6.join('  ')));
    var act = function (m) { E.performMove(m); if (G().scr !== 'battle') return finishLook(); render(); if (G().b.dw) { var d = document.querySelector('.dw .ecdie'); if (d) tumble(d, G().b.die); } };
    E.validMoves().forEach(function (m) { if (m.n) set.push(m); else if (m.r) row.appendChild(on(h('button', 'btn', null, [A('relic-' + m.r, '', { noph: 1, cls: 'pkr' }), h('b', '', ({ up: '+1', down: '-1', reroll: 'Roll again' })[D.RELICS[m.r].room])]), function () { act(m); })); });
    if (set.length) { var sr = h('div', 'pkrow'); sr.appendChild(h('span', 'sub', 'Fortune Die: ')); set.forEach(function (m) { sr.appendChild(on(h('button', 'btn alt dset', String(m.n)), function () { act(m); })); }); ov.appendChild(sr); }
    ov.appendChild(row); var ok = on(h('button', 'btn', 'Keep ' + g.b.die), function () { act({ t: 'dm', ok: 1 }); }); ok.id = 'die-ok'; ov.appendChild(ok); return ov;
  }
  function throwShiv(i) { if (UI.busy) return; UI.lastCard = 'Shiv'; E.performMove({ t: 'shiv', e: i }); if (!G().hs[Math.max(0, (G().b || {}).cur || 0)].shiv) UI.sel = -1; if (G().scr !== 'battle') return finishLook(); render(); }
  // choices outside fights: which card to upgrade, remove or change, which of the cards on the table to take
  function tdSay(g) { var t = g.td[0], w = g.hs.length > 1 ? D.H[g.hs[t.h].k].name.split(' ')[0] + ': ' : '', m = g.td.filter(function (x) { return x.k === t.k && x.h === t.h; }).length; return w + ({ card: 'take a card, or none.', rare: 'take a rare card, or none.', cless: 'take a colourless card, or none.', upg: 'upgrade a card' + (t.flt ? (t.flt === 'A' ? ' (Attack)' : ' (Skill)') : '') + '.', rem: 'remove a card.', xform: 'transform a card: the top reward card comes.', give: 'choose the card you give away.' })[t.k] + (m > 1 ? ' ' + m + ' to go.' : ''); }
  function tdWin(g) {
    var t = g.td[0], hh = g.hs[t.h], ov, go = function (i) { E.performMove({ t: 'td', i: i }); UI.pickSel = -1; render(); };
    if (!t.ids) { ov = deckPicker(tdSay(g), t.h, function (c) { return E.tdOk(c); }, go, t.k === 'upg'); var x = ov.querySelector('.x'); if (x) x.remove(); } else { ov = h('div', 'ov'); ov.appendChild(h('h2', '', tdSay(g))); var pk = h('div', 'picks'); t.ids.forEach(function (id, i) { var c = cardEl({ id: id, u: t.up ? 1 : 0 }); c.setAttribute('data-td', i); on(c, function () { go(i); }); pk.appendChild(c); }); ov.appendChild(pk); }
    ov.classList.add('tdw'); var sk = on(h('button', 'btn alt', t.ids ? 'Take none' : 'Leave my deck as it is'), function () { go(-1); }); sk.id = 'td-skip'; ov.appendChild(sk); return ov;
  }
  // W420: value preview of the selected card (dry run in the engine on a copy), incoming damage per hero, why-text, draw animation
  function playable(h0, c) { return c && E.canPlay(h0, c) && (E.eff(c).cost === 'X' || E.cost(h0, c) <= h0.en); }
  function previewSel(g, b) {
    if (b.ph !== 'p' || UI.sel < 0 || UI.busy || !E.previewPlay) return null; var cur = g.hs[b.cur], c = cur && cur.hand[UI.sel]; if (!playable(cur, c)) return null;
    var e = E.eff(c), out = { en: [], blk: [], heal: [], rnd: false }, take = function (p) { if (!p) return; out.blk = p.blk; out.heal = p.heal; out.rnd = p.rnd; };
    try {
      if (e.tgt) b.en.forEach(function (en, i) { if (en.dead) return; var p = E.previewPlay(b.cur, UI.sel, i); if (p) { out.en[i] = p.en[i]; take(p); } });
      else { var p = E.previewPlay(b.cur, UI.sel); if (p) { out.en = p.en; take(p); } }
    } catch (x) { return null; }
    return out;
  }
  function incoming(g, hi) {
    var t = 0; if (!g.b) return 0;
    g.b.en.forEach(function (e, ei) { var it = e.intent; if (e.dead || !it || !it.atk || it.idle) return; var tgi = g.hs[it.tg] ? it.tg : 0; if (!it.all && tgi !== hi) return; var d = 0; try { d = E.previewHit(ei, hi); } catch (x) { d = it.atk; } t += (d || 0) * (it.hits || 1) + (it.then ? Math.max(0, d + it.then.atk - it.atk) : 0); });
    return t;
  }
  function whyMods(h0, c, tg) {
    var e = c && E.eff(c), s = [], str = (h0.st && h0.st.str) || 0, wk = h0.st && h0.st.weak > 0, vu = tg && tg.st && tg.st.vuln > 0, SC = D.SCALE || 3;
    if (!e || e.type !== 'A') return '';
    if (str) s.push((str > 0 ? '+' : '') + str * SC + ' Str'); if (h0.stance === 'w') s.push('Wrath +' + SC);
    if (wk && !vu) s.push('Weak -' + SC); if (vu && !wk) s.push('x2 Vuln');
    return s.join(', ');
  }
  function dealIn(hand) {
    var cs = hand.querySelectorAll('.card'); if (!cs.length) return; SFX('draw'); if (!moOk()) return; UI.dealT = Date.now() + 360 + cs.length * 70 + 80;   // cards fly from the Draw chip: a tap there opens no pile meanwhile
    var dp = document.getElementById('drawpile'), pr = dp && dp.getBoundingClientRect();
    [].forEach.call(cs, function (c, i) {
      if (!c.animate) return; var r = c.getBoundingClientRect(), dx = pr ? pr.left + pr.width / 2 - (r.left + r.width / 2) : -160, dy = pr ? pr.top + pr.height / 2 - (r.top + r.height / 2) : 0;
      c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3) rotate(-14deg)', opacity: 0, offset: 0 }], { duration: 360, delay: i * 70, easing: 'cubic-bezier(.2,.8,.3,1.15)', fill: 'backwards' });
    });
  }
  function bossOf(b) { var x = b && b.en.filter(function (e) { return D.ENEMIES[e.id] && D.ENEMIES[e.id].boss; })[0]; return x ? x.id : null; }
  function beginBattleUI() { UI.sel = -1; render(); var g = G(), bid = g && g.b && g.b.kind === 'b' && bossOf(g.b); if (bid && UI.bossIntro) UI.bossIntro(bid, rollRound); else rollRound(); }
  // start of a round: the enemy die tumbles in the tray, rests, and the foes show the move it picked; only then the hand is dealt
  function rollRound() {
    var g = G(), uses = g && g.scr === 'battle' && g.b && g.b.ph === 'p' && g.b.en.filter(function (e) { return !e.dead && e.intent && e.intent.die; });
    if (!window.ANIM || !uses || !(uses.length || g.b.dw || g.relics.some(function (r) { return /^Die/.test(D.RELICS[r].t); })) || (window.GXT && GXT.active())) return;
    var spd = function () { UI.fast = true; }; UI.fast = false; document.addEventListener('pointerdown', spd, true);
    UI.busy = true; UI.rolling = 1; UI.cap = 'Round ' + g.b.turn + ': the die rolls.'; render(); var d = document.querySelector('#foedie .ecdie'); if (d) tumble(d, g.b.die);
    setTimeout(function () {
      if (G().b && G().b.dw) { document.removeEventListener('pointerdown', spd, true); UI.fast = false; UI.busy = false; UI.rolling = 0; UI.cap = ''; render(); return; }
      UI.rolling = 2; UI.cap = !uses.length ? 'The die shows ' + g.b.die + '.' : 'The die shows ' + g.b.die + ': ' + D.ENEMIES[uses[0].id].name + ' ' + intentParts(uses[0]).map(function (p) { return p.cap; }).filter(Boolean).join(', ') + ' next' + (uses.length > 1 ? '. Others too.' : '.'); render();
      setTimeout(function () { document.removeEventListener('pointerdown', spd, true); UI.fast = false; UI.busy = false; UI.rolling = 0; UI.cap = ''; render(); }, wt(1700));
    }, wt(950));
  }   // no 'Your turn' flash: the dock line says whose turn it is and stays
  // W420 boss intro: video (when media/boss-<id>.mp4 is listed in window.MEDIA_VIDEO) or a zooming still, name + act line, Skip; ends on video end or after 6 s
  UI.bossIntro = function (bossId, done) {
    done = done || function () { };
    try { if ((window.GXT && GXT.active()) || (/[?&]scn=/.test(location.search) && !/[?&]scn=bossintro(&|$)/.test(location.search))) return done(); } catch (e) { }
    var d = D.ENEMIES[bossId]; if (!d) return done();
    var g = G(), vids = window.MEDIA_VIDEO || [], ov = h('div', 'w4boss'), fin = false, tmr = 0; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', d.name + ' intro');
    function end() { if (fin) return; fin = true; clearTimeout(tmr); if (moOk()) { ov.classList.add('out'); setTimeout(function () { ov.remove(); }, 250); } else ov.remove(); done(); }
    if (vids.indexOf('boss-' + bossId) >= 0) {
      var v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.autoplay = true; v.setAttribute('autoplay', ''); v.className = 'w4bv'; v.src = 'media/boss-' + bossId + '.mp4';
      v.addEventListener('ended', end); ov.appendChild(v); try { var pp = v.play(); if (pp && pp.catch) pp.catch(function () { }); } catch (e) { }
    } else ov.appendChild(A('enemy-' + bossId, '', { ph: '#3a160c', cls: 'w4bimg' + (moOk() ? ' zoom' : ''), kind: 'bg' }));
    ov.appendChild(h('div', 'w4bt', null, [h('h1', '', d.name), h('p', '', 'Act ' + ((g && g.act) || 1) + ' guardian')]));
    var sk = on(h('button', 'btn primary', 'Skip'), end); sk.id = 'boss-skip'; ov.appendChild(sk);
    document.body.appendChild(ov); SFX('boss'); tmr = setTimeout(end, 6000);
  };
  function flyCard(ci, ti, done) {
    return flyStage(ci, ti, done);
  }
  // the played card travels from the hand to its target (a foe, or the hero for skills), rests there, then goes to the discard pile
  function flyStage(ci, ti, done) {
    var g = G(), cel = document.querySelector('.hand [data-c="' + ci + '"]'), tel = ti != null ? document.querySelector('[data-w="e' + ti + '"]') : document.querySelector('[data-w="h' + (g.b.cur >= 0 ? g.b.cur : 0) + '"]');
    if (!moOk() || !cel || !tel || !cel.animate) return done();
    var hd = cel.parentNode, cw = hd ? getComputedStyle(hd).getPropertyValue('--cw') : '', w = cel.offsetWidth, hh = cel.offsetHeight, a = cel.getBoundingClientRect(), b = tel.getBoundingClientRect();
    var f = cel.cloneNode(true); f.classList.remove('sel'); f.classList.add('fly', 'w485play'); f.style.cssText = (cw ? '--cw:' + cw + ';' : '') + 'position:fixed;z-index:90;margin:0;left:0;top:0;width:' + w + 'px;height:' + hh + 'px;pointer-events:none';
    var vw = document.documentElement.clientWidth, vh = window.innerHeight, x0 = a.left + a.width / 2 - w / 2, y0 = a.top + a.height / 2 - hh / 2, xt = b.left + b.width / 2 - w / 2, yt = b.top + b.height * .4 - hh / 2;
    var T = function (x, y, s2, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s2 + ') rotate(' + (r || 0) + 'deg)'; };
    yt = Math.max(4, Math.min(vh - hh - 4, b.bottom - hh * .42)); xt = Math.max(4, Math.min(vw - w - 4, xt));   // laid over the lower edge of the target, its picture stays in view
    document.body.appendChild(f); cel.style.visibility = 'hidden'; note(nameOf('h' + Math.max(0, g.b.cur)) + ' plays ' + E.eff(g.hs[Math.max(0, g.b.cur)].hand[ci]).name + (ti != null ? ' on ' + nameOf('e' + ti) : '') + '.', 1500);
    var an = f.animate([{ transform: T(x0, y0, 1) }, { transform: T(xt, yt, 1), offset: .55 }, { transform: T(xt, yt, 1) }], { duration: 850, easing: 'ease-in-out', fill: 'forwards' });
    var fin = false, end = function () { if (fin) return; fin = true; tel.classList.add('w4impact'); setTimeout(function () { tel.classList.remove('w4impact'); }, 300); done();
      var dp = document.getElementById('discpile'), q = dp && dp.getBoundingClientRect(); if (!q) { f.remove(); return; }
      var a2 = f.animate([{ transform: T(xt, yt, 1), opacity: 1 }, { transform: T(q.left + q.width / 2 - w / 2, q.top + q.height / 2 - hh / 2, .35), opacity: .3 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }); a2.onfinish = function () { f.remove(); }; setTimeout(function () { f.remove(); }, 700); };
    an.onfinish = end; setTimeout(end, 1250);
  }
  // the words on a card, explained where they are read: under the lifted card's line, under a reward, in the shop
  var KW = [[/Exhaust(?!ed: )/, 'Exhaust: gone until this fight ends.'], [/Ethereal/, 'Ethereal: Exhausts if you still hold it at end of turn.'], [/Retain/, 'Retain: stays in your hand at end of turn.'], [/Vulnerable/, 'Vulnerable: the next attack on it deals double, once.'], [/\bWeak/, 'Weak: its next attack deals 1 less per hit, once.'], [/Poison/, 'Poison: each turn it loses that many HP.'], [/Strength/, 'Strength: each hit deals that much more.'], [/Shiv/, 'Shiv: a free knife. Throw it for 1 damage.'], [/Miracle/, 'Miracle: spend it for 1 energy.'], [/Lightning/, 'Lightning: 1 damage each turn. Evoked: 2.'], [/Frost/, 'Frost: 1 Block each turn. Evoked: 1.'], [/Dark\b/, 'Dark: waits. Evoked: 3 damage.'], [/Evoke/, 'Evoke: use up an orb for its big effect.'], [/Wrath/, 'Wrath: hits deal 1 more. End of turn: take 1.'], [/Calm/, 'Calm: leaving it gives 2 energy.'], [/Scry/, 'Scry: look at your top cards, discard any.'], [/Dazed/, 'Dazed: a junk card you cannot play.']];
  function kwBox(cs) { var t = cs.map(function (c) { return E.lines(E.eff(c)).join(' '); }).join(' '), l = KW.filter(function (k) { return k[0].test(t); }); return l.length ? h('div', 'kwb', null, l.slice(0, 4).map(function (k) { var i = k[1].indexOf(':'); return h('p', '', null, [h('b', '', k[1].slice(0, i + 1)), document.createTextNode(k[1].slice(i + 1))]); })) : null; }
  function whyNot(h0, c) { var e = E.eff(c), g = G(); if (e.fl.indexOf('u') >= 0) return 'This card cannot be played.'; if (h0.tn.nop) return 'No more cards this turn.'; if (h0.tn.cards >= E.limit(h0)) return 'The Hour Eater allows no more cards this round.'; if (e.cost !== 'X' && E.cost(h0, c) > h0.en) return 'Not enough energy: it costs ' + E.cost(h0, c) + '.'; return E.lines(e)[0]; }
  function onCard(i) {
    var g = G(); if (!g.b || g.b.ph !== 'p' || UI.busy || g.b.pk || g.b.dw) return; var cur = g.hs[g.b.cur], c = cur.hand[i];
    if (!tutOk({ type: 'tap', w: 'card', id: c.id })) return;
    if (!(E.canPlay(cur, c) && (E.eff(c).cost === 'X' || E.cost(cur, c) <= cur.en))) { UI.sel = i; render(); toast(whyNot(cur, c)); UI.sel = -1; return; }
    if (UI.sel !== i) { UI.sel = i; render(); return; }
    var al = g.b.en.map(function (e, k) { return e.dead ? -1 : k; }).filter(function (k) { return k >= 0; });
    if (E.eff(c).tgt && al.length > 1) { toast('Tap an enemy'); return; }
    playIt(i, E.eff(c).tgt ? al[0] : undefined);
  }
  function onEnemy(i) { var g = G(); if (!g.b) return; if (g.b.pk && g.b.pk.k === 'foe' && !UI.busy) { if (E.okPick(i)) chDo(i); return; } if (UI.sel === 's' && g.b.ph === 'p') return throwShiv(i); if (g.b.ph === 'p' && UI.sel >= 0 && needTarget()) playIt(UI.sel, i); else if (!UI.busy) tellFoe(i); }
  function playIt(ci, ti) {
    var g = G(), mv = { t: 'play', h: g.b.cur, c: ci }; if (ti != null) mv.e = ti;
    var hc0 = g.hs[g.b.cur], cc0 = hc0.hand[ci]; UI.lastCard = E.eff(cc0).name; SFX('play'); UI.busy = true; flyCard(ci, ti, function () {
      UI.busy = false; UI.sel = -1; g = G(); if (!g || !g.b || g.scr !== 'battle') { render(); return; }   // R1: the fight can end while the card flies
      var tg = ti != null ? g.b.en[ti] : null, wasV = tg && tg.st.vuln > 0, wasD = tg && tg.dead;
      try { var pv = E.previewPlay && E.previewPlay(g.b.cur, ci, ti); if (pv && UI.fs) pv.en.forEach(function (x) { UI.fs.over += x ? x.over : 0; }); } catch (x) { }
      E.performMove(mv); var g3 = G(), rolls = window.ANIM ? g3.q.filter(function (f) { return f.k === 'die' && f.w === 'p'; }) : [], show = function () { UI.busy = false; if (G().scr !== 'battle') finishLook(); else render(); };
      if (rolls.length) { var rest = g3.q.filter(function (f) { return rolls.indexOf(f) < 0; }); g3.q = rolls; UI.busy = true; document.querySelectorAll('.en.glow').forEach(function (n) { n.classList.remove('glow'); }); setTimeout(function () { G().q = rest; show(); }, drain()); } else show();   // a card's die lands first, then its result shows on the table
      try { if (UI.coachReact && tg) { if (!wasD && tg.dead) UI.coachReact('good', 'kill'); else if (wasV) UI.coachReact('good', 'double'); } } catch (e) { }
    });
  }
  // potion menu: what it does, then Drink (on a chosen foe if it targets) or Discard
  function potPop() {
    var g = G(), i = UI.potSel, id = g && g.pots[i]; var o0 = document.querySelector('.ec-potpop'); if (o0) o0.remove(); if (!id) { UI.potSel = -1; return; }
    var P = D.POTIONS[id], inFight = g.scr === 'battle' && g.b && g.b.ph === 'p' && !UI.busy && !g.b.pk && !g.b.dw && !P.auto && id !== 'fortune-die', d = h('div', 'ec-potpop'); d.setAttribute('role', 'dialog');
    d.appendChild(h('b', '', P.name)); d.appendChild(h('span', '', P.t)); var row = h('div', 'row');
    if (inFight && P.tgt) g.b.en.forEach(function (e, k) { if (e.dead) return; var b = on(h('button', 'btn potdrink', 'Drink on ' + D.ENEMIES[e.id].name), function () { UI.potSel = -1; usePot(i, k); }); row.appendChild(b); });
    else if (inFight) row.appendChild(on(h('button', 'btn potdrink', 'Drink'), function () { UI.potSel = -1; usePot(i); }));
    else if (P.out && E.validMoves().some(function (m) { return m.t === 'pot' && m.p === i; })) row.appendChild(on(h('button', 'btn potdrink', 'Drink'), function () { UI.potSel = -1; E.performMove({ t: 'pot', p: i }); render(); }));
    else row.appendChild(h('span', 'potnote', P.auto ? 'It works by itself.' : id === 'fortune-die' ? 'It is offered right after the roll.' : 'Drink it during a fight.'));
    row.appendChild(on(h('button', 'btn alt potdisc', 'Discard'), function () { UI.potSel = -1; E.performMove({ t: 'toss', p: i }); render(); }));
    row.appendChild(on(h('button', 'btn alt potclose', 'Close'), function () { UI.potSel = -1; render(); }));
    d.appendChild(row); document.body.appendChild(d);
  }
  UI.potPop = potPop;
  function usePot(i, k) {
    var g = G(); if (g.scr !== 'battle' || g.b.ph !== 'p') { toast('Use in a fight'); return; }
    var id = g.pots[i];
    if (D.POTIONS[id].tgt) { var al = g.b.en.map(function (e, k) { return e.dead ? -1 : k; }).filter(function (k) { return k >= 0; }); E.performMove({ t: 'pot', p: i, e: k != null && al.indexOf(k) >= 0 ? k : al[0] }); }
    else E.performMove({ t: 'pot', p: i });
    UI.lastCard = D.POTIONS[id].name; if (G().scr !== 'battle') finishLook(); else render();
  }
  function endTurn() {
    var g = G(); if (g.scr !== 'battle' || g.b.ph !== 'p' || UI.busy || g.b.pk || g.b.dw) return; if (!tutOk({ type: 'tap', w: 'end' })) return; UI.sel = -1;
    try { var hh0 = g.hs[g.b.cur]; if (UI.coachReact && hh0 && hh0.en > 0 && hh0.hand.some(function (c) { return E.canPlay(hh0, c) && E.cost(hh0, c) <= hh0.en && E.eff(c).type !== 'X'; })) UI.coachReact('poor', 'leftover'); UI.hp0 = hh0.hp; UI.inc0 = g.b.en.reduce(function (t, e, i) { return t + (!e.dead && e.intent && e.intent.atk ? E.previewHit(i, g.b.cur) : 0); }, 0); UI.bk0 = hh0.blk; if (UI.fs && hh0.en > 0 && hh0.hand.some(function (c) { return playable(hh0, c) && E.eff(c).type !== 'X'; })) UI.fs.waste += hh0.en; } catch (e) { }
    UI.lastCard = ''; E.performMove({ t: 'end' }); if (G().scr !== 'battle') return finishLook();
    if (G().b.ph === 'e') enemyPhase(); else render();   // a choice (keep a card) or the next hero
  }
  // big centre banner: whose turn it is (tap anywhere to dismiss early)
  function banner(txt, cls) {
    var o = document.querySelector('.turnban'); if (o) o.remove(); if (!window.ANIM) return;
    var d = h('div', 'turnban ' + (cls || ''), null, [h('b', '', txt)]); d.setAttribute('role', 'status'); document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.remove(); }, UI.fast ? 450 : 1000);
  }
  UI.banner = banner;
  // enemy turn, one thing at a time. For each foe: it glows and the line says what it does to whom, its attack token crosses the table,
  // then the result is written out. Every step lasts 1.2 s or more; a tap anywhere speeds the rest up.
  // Menu, Speed: "Computer players" sets the foes' turn, "Animations" the rest; never instant, so every loss can be read
  function wt(ms) { var p = GX.pref(UI.phaseE ? 'ai' : 'anim'), k = p === 'slow' ? 1.6 : p === 'fast' || p === 'off' ? .5 : 1; return Math.round(ms * k / (UI.fast ? 3 : 1)); }
  function flyTok(k, from, to, done) {
    var a = rectOf(from), b = rectOf(to); if (!moOk() || !a || !b) return done();
    var t = h('div', 'flytok ic-' + k, null, [svgIc(k)]); document.body.appendChild(t); if (!t.animate) { t.remove(); return done(); }
    var P = function (r) { return 'translate(' + (r.left + r.width / 2 - 26) + 'px,' + (r.top + r.height / 2 - 26) + 'px)'; }, ms = wt(650), fin = 0, end = function () { if (fin) return; fin = 1; t.remove(); done(); };
    var an = t.animate([{ transform: P(a) + ' scale(.6)' }, { transform: P(a) + ' scale(1.15)', offset: .25 }, { transform: P(b) + ' scale(1)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); an.onfinish = end; setTimeout(end, ms + 300);
  }
  function enemyPhase() {
    if (!window.ANIM) { E.settle(); render(); return; }
    UI.busy = true; UI.fast = false; UI.cap = 'Enemy turn. Tap to speed up.'; UI.actor = -1; UI.target = -1; UI.phaseE = 1;
    var spd = function () { UI.fast = true; }; document.addEventListener('pointerdown', spd, true);
    var stop = function () { document.removeEventListener('pointerdown', spd, true); UI.fast = false; UI.actor = -1; UI.target = -1; UI.cap = ''; UI.phaseE = 0; UI.acted = null; };
    var done = function () { stop(); UI.busy = false; UI.fxEnd = 0; UI.note = null; render(); try { var gq = G(), hq = gq.hs[0]; if (UI.coachReact && gq.scr === 'battle' && UI.hp0 != null) { var lost = UI.hp0 - hq.hp; if (lost >= 1 && UI.bk0 === 0) UI.coachReact('poor', 'hurt'); else if (lost === 0 && UI.bk0 > 0 && UI.inc0 > 0) UI.coachReact('good', 'blocked'); UI.hp0 = null; } } catch (e) { } rollRound(); };
    render();
    function loop() {
      var g = G(); if (!g || g.scr !== 'battle' || !g.b || g.b.ph !== 'e') return done();
      var ei = g.b.ei, e = g.b.en[ei];
      if (!e || e.dead) { E.step(); return setTimeout(loop, 30); }
      var it = e.intent || {}, ti = g.hs[it.tg] ? it.tg : 0, hits = it.atk || it.weak || it.vuln || it.add, tn = D.H[g.hs[ti].k].name.split(' ')[0];
      UI.acted = null; UI.actor = ei; UI.target = hits && !it.idle ? ti : -1; UI.note = null;
      UI.cap = D.ENEMIES[e.id].name + ' ' + intentParts(e).map(function (p) { return p.cap || p.t; }).join(' and ').replace(/^attacks for/, 'attacks ' + (it.all && g.hs.length > 1 ? 'everyone' : tn) + ' for') + '.'; render();
      setTimeout(function () {
        var act = function () {
          var g1 = G(); if (!g1 || !g1.b || g1.scr !== 'battle') return done();   // R1: guard delayed callbacks
          UI.acted = { e: e, P: intentParts(e) };   // the plan it is acting on stays as it was read, also when its Strength grows
          E.step();
          if (G().scr !== 'battle') { UI.acted = null; finishLook(); stop(); return; }
          render(); setTimeout(loop, Math.max(wt(1200), (UI.fxEnd || 0) - Date.now()) + wt(150));
        };
        if (it.atk && !it.idle) flyTok('atk', 'e' + ei, 'h' + ti, act); else act();
      }, wt(1400));
    }
    setTimeout(loop, Math.max(wt(1200), (UI.fxEnd || 0) - Date.now()));
  }
  // ---------- other screens
  function reward() {
    var g = G(), r = g.rw, s = h('div', 'reward');
    s.appendChild(A('bg-reward', '', { cls: 'bg', kind: 'bg' }));
    s.appendChild(h('h2', '', r.treasure ? 'Treasure!' : 'Victory!'));
    var rk = g.act + ':' + g.floor + ':' + g.at, wasB = g.map[g.at] && g.map[g.at].t === 'b';
    if (!r.treasure && UI.fanKey !== rk) { UI.fanKey = rk; fanfare(wasB); }
    if (!r.treasure && UI.fs && UI.fs.key === rk) s.appendChild(rateLine(g, UI.fs));   // W420 fight rating
    s.appendChild(h('div', 'chip', '+' + r.gold + ' gold')); if (r.relics && Object.keys(r.cards).length) s.classList.add('tight');
    // R7: a taken potion / relic stays as a greyed "Taken" tile, so nothing below jumps under the next tap
    r.pots.forEach(function (pt, i) { var tk = r.took['p' + i], full = !tk && g.pots.length >= g.pslots, pb = on(h('button', 'item' + (tk ? ' taken' : ''), null, [A('pot-' + pt, D.POTIONS[pt].name, { ph: '#5a8a5a' }), h('b', '', (tk ? '\u2713 ' : '') + D.POTIONS[pt].name), h('span', '', tk ? 'Taken: on your belt' : full ? 'Belt full: use or discard one first.' : D.POTIONS[pt].t)]), function () { if (tk) return; if (!E.performMove({ t: 'takepot', i: i })) toast('Your belt is full'); render(); }); if (tk) pb.disabled = true; pb.style.width = '140px'; s.appendChild(pb); });
    if (r.relics) { var rl = h('div', 'picks'); r.relics.forEach(function (id, i) { if (!id) return; var tk = !!r.took['r' + i], gone = !tk && !!r.took.relic; var b = on(h('button', 'item' + (tk || gone ? ' taken' : ''), null, [A('relic-' + id, D.RELICS[id].name, { ph: '#8a6a2a' }), h('b', '', (tk ? '\u2713 ' : '') + D.RELICS[id].name), h('span', '', (g.hs.length > 1 && !r.boss && !g.cyr ? D.H[g.hs[i % g.hs.length].k].name.split(' ')[0] + ': ' : '') + (tk ? 'taken' : gone ? 'not taken' : D.RELICS[id].t))]), function () { if (tk || gone) return; E.performMove({ t: 'relic', i: i }); render(); }); if (tk || gone) b.disabled = true; b.style.width = '130px'; rl.appendChild(b); }); s.appendChild(rl); }
    if (E.validMoves().some(function (m) { return m.t === 'key'; })) { var kb = on(h('button', 'btn alt keyb', 'Take no relic: win the blue key'), function () { E.performMove({ t: 'key', k: 's' }); render(); }); kb.id = 'key-s'; s.appendChild(kb); }
    var act = h('div', 'rwact');   // R21: Skip + Continue in one row that sticks to the bottom of the reward, so it never falls below the fold
    var asked = 0;   // several heroes: one choice on the table at a time
    Object.keys(r.cards).forEach(function (hi) {
      if (r.took['c' + hi]) { s.appendChild(h('div', 'sub w7done', (UI.rwNote && UI.rwNote[rk + ':' + hi]) || 'Card choice done.')); return; } if (asked++) return; if (g.hs.length > 1) s.appendChild(h('div', 'chip', D.H[g.hs[hi].k].name + ': pick a card'));
      else s.appendChild(h('div', 'sub', 'Add one card to your deck'));
      var pk = h('div', 'picks'); r.cards[hi].forEach(function (id, i) { var c = cardEl({ id: id, u: r.up ? 1 : 0 }); c.setAttribute('data-pick', i); c.classList.add('w4rw'); (c.querySelector('.cart') || c).appendChild(h('span', 'w4vt', D.CARDS[id].rar === 'r' ? 'rare' : valTag(id))); on(c, function () { if (!tutOk({ type: 'tap', w: 'pick', i: i })) return; UI.rwNote = UI.rwNote || {}; UI.rwNote[rk + ':' + hi] = '\u2713 ' + D.CARDS[id].name + ' added to your deck.'; E.performMove({ t: 'pick', h: +hi, i: i }); render(); }); pk.appendChild(c); }); s.appendChild(pk); var kr = kwBox(r.cards[hi].map(function (id) { return { id: id, u: r.up ? 1 : 0 }; })); if (kr) s.appendChild(kr);
      act.appendChild(on(h('button', 'btn alt', 'Skip'), function () { UI.rwNote = UI.rwNote || {}; UI.rwNote[rk + ':' + hi] = 'Card skipped: your deck stays lean.'; E.performMove({ t: 'skip', h: +hi }); render(); }));
    });
    var lv = on(h('button', 'btn' + (Object.keys(r.cards).some(function (hi) { return !r.took['c' + hi]; }) ? ' alt' : ''), 'Continue'), function () { E.performMove({ t: 'leave' }); render(); }); lv.id = 'leave'; if (g.hs.length === 1 || !asked) act.appendChild(lv); s.appendChild(act);
    hud(); app.appendChild(s);
  }
  // W420: one-line fight rating + reward value tags
  function rateLine(g, f) {
    var lost = Math.max(0, f.hp0 - g.hs.reduce(function (a, x) { return a + x.hp; }, 0)), good = lost <= g.hs.length && f.waste <= 1;
    var t = good ? 'Good fight: lost ' + lost + ' HP' + (f.waste ? ', ' + f.waste + ' energy unspent' : ', no wasted energy') : 'Poor fight: took ' + lost + ' HP' + (f.waste ? ', ' + f.waste + ' energy unspent over ' + f.turns + ' turn' + (f.turns === 1 ? '' : 's') : lost > 0 ? ', block more before big hits' : '');
    if (f.over >= 5) t += ', ' + f.over + ' overkill';
    return h('div', 'w4rate ' + (good ? 'good' : 'poor'), t);
  }
  function valTag(id) {
    var e = E.eff({ id: id, u: 0 }), s = JSON.stringify(e.ops);
    if (e.type === 'P' || /"(str|strany|dblStr|power)"/.test(s)) return 'scales';
    if (/"(dmg|dmgs|dmg2|hit|hits|hiteach|row|rowhits|all|wallop|chan|chanX|evoke|shiv|poison|rowpoison|poisoneach|dblPoison)"/.test(s)) return '+dmg';
    if (/"blk/.test(s)) return 'block';
    if (/"(draw|nrg|scry|mir)"/.test(s)) return 'draw';
    return 'utility';
  }
  // deck picker; with up=1 a tap shows the card before and after the upgrade, and nothing changes until Upgrade is tapped
  function deckPicker(title, hi, filter, cb, up) {
    var g = G(), ov = h('div', 'ov'); ov.appendChild(h('h2', '', title, [on(h('button', 'x', '✕'), function () { UI.ov = null; UI.pickSel = -1; render(); })]));
    var ps = UI.pickSel != null ? UI.pickSel : -1, pc = up && ps >= 0 ? g.hs[hi].deck[ps] : null;
    if (up) {
      var pv = h('div', 'ec-upv');
      if (pc) { var a0 = cardEl(pc), a1 = cardEl({ id: pc.id, u: 1 }); pv.appendChild(a0); pv.appendChild(h('span', 'arr', '→')); pv.appendChild(a1);
        var ok = on(h('button', 'btn', 'Upgrade ' + D.CARDS[pc.id].name), function () { UI.pickSel = -1; cb(ps); }); ok.id = 'upg-ok'; pv.appendChild(ok); }
      else pv.appendChild(h('div', 'sub', 'Tap a card to see it upgraded.'));
      ov.appendChild(pv);
    }
    var gr = h('div', 'grid'); g.hs[hi].deck.forEach(function (c, i) { if (!filter(c)) return; var el = cardEl(c); if (up && i === ps) el.classList.add('sel'); on(el, function () { if (up) { UI.pickSel = i; render(); } else cb(i); }); gr.appendChild(el); });
    ov.appendChild(gr); return ov;
  }
  function rest() {
    var g = G(), s = h('div', 'reward'); s.appendChild(window.innerWidth > window.innerHeight * 1.1 && (window.MEDIA_PRESENT || []).indexOf('bg-rest-wide') < 0 ? BG('bg-map') : A('bg-rest', '', { cls: 'bg', kind: 'bg' }));   // W770 PC: the wide tavern table, not the stretched phone one
    var hi = g.rest.todo[0], hh = g.hs[hi], H = D.H[hh.k];
    s.appendChild(h('h2', '', 'Campfire')); s.appendChild(host('cast-healer', 'Sit, climber. Rest to heal ' + E.restHeal(g.hs[hi]) + ' HP, or smith: upgrade one card for good.'));
    if (g.hs.length > 1) s.appendChild(h('div', 'chip', H.name));
    var amt = E.restHeal(g.hs[hi]);
    var b1 = on(h('button', 'btn', 'Rest: heal ' + amt), function () { E.performMove({ t: 'heal', h: hi }); UI.ov = null; render(); }); b1.id = 'rest-heal'; if (E.own(hh, 'dawnstone')) { b1.disabled = true; b1.textContent = 'Dawnstone: no rest'; }
    var b2 = on(h('button', 'btn alt', 'Smith: upgrade a card'), function () { UI.ov = 'smith'; render(); }); b2.id = 'rest-smith'; if (E.own(hh, 'great-hammer') || !hh.deck.some(E.canUp)) { b2.disabled = true; b2.textContent = 'Nothing to smith'; }
    s.appendChild(b1); s.appendChild(b2); if (E.validMoves().some(function (m) { return m.t === 'key'; })) { var kr = on(h('button', 'btn alt keyb', 'Do nothing here: win the red key'), function () { E.performMove({ t: 'key', k: 'r' }); render(); }); kr.id = 'key-r'; s.appendChild(kr); } if (b1.disabled && b2.disabled) { var ng = on(h('button', 'btn alt', 'Move on'), function () { E.performMove({ t: 'norest', h: hi }); render(); }); ng.id = 'rest-none'; s.appendChild(ng); } hud(); app.appendChild(s);
  }
  // ---------- result screens (defeat + victory): cause, floors, deck (tap = large card), relics, Story stars; used for Quick and Story
  function bigCard(c) { var pk = h('div', 'peek'); pk.appendChild(cardEl(c)); pk.addEventListener('pointerdown', function (e) { e.stopPropagation(); pk.remove(); }); pk.addEventListener('click', function () { pk.remove(); }); document.body.appendChild(pk); }
  UI.showResult = function (r) {
    return new Promise(function (resolve) {
      var g = G(); if (!g) return resolve('map');
      var dn = function (pick) { UI.lastRes = null;
        if (pick === 'title') { try { UI.campExit(); } catch (e) { } return; }
        resolve(pick);
      }; UI.lastRes = { r: r, done: dn }; app.innerHTML = ''; resultScr(r, dn);
    });
  };
  function over() {
    var g = G();
    if (UI.camp && UI.lastRes) { resultScr(UI.lastRes.r, UI.lastRes.done); return; }   // a redraw (sound toggle, menu) keeps the chapter result on screen
    if (UI.camp && !(UI.coach && UI.coach.on)) { var s0 = h('div', 'over'); if (!UI.fin) { UI.fin = 1; setTimeout(function () { window.EC_NOSAVE = 0; try { GXC.finish(G()); } catch (e) { } }, 500); } app.appendChild(s0); return; }
    resultScr(null, function (pick) { if (pick === 'again') UI.restart(); else { E.clear(); UI.mode = 'title'; render(); } });
  }
  function overlay() {
    var g = G(), ov = null;
    function close() { UI.ov = null; render(); }
    if (UI.ov === 'relics') {
      ov = h('div', 'ov'); ov.appendChild(h('h2', '', 'Relics', [on(h('button', 'x', '✕'), close)]));
      var gr = h('div', 'items'); g.relics.forEach(function (id) { gr.appendChild(h('div', 'item', null, [A('relic-' + id, D.RELICS[id].name, { ph: '#8a6a2a' }), h('b', '', D.RELICS[id].name), h('span', '', D.RELICS[id].t)])); }); ov.appendChild(gr);
    } else if (UI.ov === 'deck' || UI.ov === 'draw' || UI.ov === 'disc') {
      ov = h('div', 'ov'); ov.appendChild(h('h2', '', UI.ov === 'deck' ? 'Your deck' : UI.ov === 'draw' ? 'Draw pile' : 'Discard pile', [on(h('button', 'x', '✕'), close)]));
      var gg = h('div', 'grid'), cards = []; if (UI.ov === 'deck') g.hs.forEach(function (x) { cards = cards.concat(x.deck); }); else { var cu = g.hs[g.b.cur]; cards = UI.ov === 'draw' ? cu.draw.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; }) : cu.disc; }
      cards.forEach(function (c) { gg.appendChild(cardEl(c)); }); ov.appendChild(gg);
    } else if (UI.ov === 'smith') { var hi = g.rest.todo[0]; ov = deckPicker('Upgrade which card?', hi, E.canUp, function (i) { E.performMove({ t: 'upg', h: hi, c: i }); UI.ov = null; render(); toast('Upgraded ' + D.CARDS[G().hs[hi].deck[i].id].name + '+', 2200); }, 1); }
    else if (UI.ov === 'remove') { ov = h('div', 'ov'); ov.appendChild(h('h2', '', 'Remove which card?', [on(h('button', 'x', '✕'), close)])); var gr2 = h('div', 'grid'); g.hs.forEach(function (x, hi) { x.deck.forEach(function (c, i) { if (!E.canRem(c) || g.shop.remh.indexOf(hi) >= 0) return; var el = cardEl(c); on(el, function () { E.performMove({ t: 'remove', h: hi, c: i }); UI.ov = null; render(); }); gr2.appendChild(el); }); }); ov.appendChild(gr2); }
    if (ov) { ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); app.appendChild(ov); }
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && UI.ov) { UI.ov = null; render(); } });
  // test + automation hooks
  window.render_game_to_text = function () { var g = G(); if (!g) return JSON.stringify({ mode: UI.mode }); return JSON.stringify({ scr: g.scr, floor: g.floor, gold: g.gold, hs: g.hs.map(function (x) { return { k: x.k, hp: x.hp, en: x.en, hand: x.hand ? x.hand.map(function (c) { return c.id; }) : [] }; }), enemies: g.b ? g.b.en.map(function (e) { return { id: e.id, hp: e.hp, intent: e.intent }; }) : null }); };
  window.EC_FORCE_END = function () { var g = G(); if (!g) return; if (g.b) { g.b.en.forEach(function (e) { e.hp = 0; e.dead = 1; }); } };
  window.EC_WIN_FIGHT = function () { var g = G(); g.b.en.forEach(function (e) { e.hp = 1; }); };
  window.EC_FORCE_RESULT = function (won) { var g = G(); g.scr = 'over'; g.won = won ? 1 : 0; g.b = null; render(); };
  /* Menu jump chips (shared nav) only scroll; mark the chosen one so the tap visibly registers (E6) */
  document.addEventListener('click', function (e) {
    var c = e.target && e.target.closest && e.target.closest('.gx-set-nav .gx-chip'); if (!c) return;
    [].forEach.call(c.parentNode.children, function (x) { x.removeAttribute('aria-current'); }); c.setAttribute('aria-current', 'true');
  });
  UI.start = start; UI.fit = function () { };
  UI.mode = 'title'; render();
})();
