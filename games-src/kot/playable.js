// ===== Playable pass (W386, 7 Nov 2026): a newcomer can follow every turn. Presentation only, the rules never change. =====
// 1) every die says what it is (word under the face)   2) a big "Your turn" / "<Rival>'s turn" banner when the turn changes
// 3) the one line on the board says what to do now (the Roll button counts the rolls)   4) a rival's turn reads as short captions, one per step
(function () {
  const $ = id => document.getElementById(id);
  const quiet = () => { try { return typeof tutOn === 'function' && tutOn() } catch (e) { return false } };
  // ---- 1) dice captions
  const LAB = { E: 'ENERGY', H: 'HEART', C: 'CLAW', C2: 'CLAW ×2', E2: 'ENERGY ×2', O: 'OUCH', FE: 'OMEN', FW: 'OMEN', FS: 'OMEN', FA: 'OMEN' };
  function dieLabels() {
    const di = $('dice'); if (!di || !(typeof G!=='undefined'&&G)) return;
    di.querySelectorAll('.die[data-die]').forEach(b => { const d = G.dice[+b.dataset.die]; if (!d) return; const l = LAB[d.f] || ''; if ((b.dataset.lab || '') !== l || b.dataset.f !== d.f) { if (l) b.dataset.lab = l; else delete b.dataset.lab; b.dataset.f = d.f } });
  }
  try { new MutationObserver(dieLabels).observe($('dice') || document.body, { childList: true, subtree: !$('dice') }) } catch (e) { }
  // ---- 2) turn banner
  let key = '', hideT = 0;
  function banner() {
    if (!(typeof G!=='undefined'&&G) || G.winner || UI.intro || quiet() || (window.GX && GX.open) || /[?&]scn=/.test(location.search) || !(window.ppHintsOn && ppHintsOn())) return;   // scenarios build one exact state: no transient overlay
    const k = G.gid + '/' + G.tid + '/' + G.active; if (k === key) return; key = k;
    let el = $('ccbanner'); if (!el) { el = document.createElement('div'); el.id = 'ccbanner'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el) }
    const p = cur(), me = typeof humanTurn === 'function' && humanTurn();
    el.style.setProperty('--bc', MONS[p.m].c);
    el.className = me ? 'me' : 'rival';
    el.innerHTML = me ? '<b>YOUR TURN</b><span>Roll the dice</span>' : `<b>${esc(mname(p))}’s turn</b><span>Watch what it does</span>`;
    void el.offsetWidth; el.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => el.classList.remove('on'), me ? 1100 : 900);
  }
  // ---- 3) + 4) the line on the board (board.js bfLineText passes its text through here)
  const turnLogs = () => { const n0 = (typeof RECAP !== 'undefined' && RECAP.turnN) || 0; return G.log.filter(l => l.n > n0 && l.s === G.active) };
  // a rival's caption, at most 8 words: "Magmaw resolves: 3★ from 3×3, 1⚡, smashes A −2, B −2" -> "Magmaw: 3★, 1⚡, hits 2 rivals −2"
  const words = x => x.split(/\s+/).filter(Boolean).length;
  function short(s) {
    s = s.replace(/ resolves:/, ':').replace(/ from \d+×\d+/g, '').replace(/\bsmashes\b/, 'hits').replace(/ \((one-shot|permanent)[^)]*\)/i, '').replace(/[“”]/g, '').replace(/\.$/, '');
    if (words(s) > 8) s = s.replace(/hits ((?:[^,−]+ −\d+,? ?)+)/, (m, l) => { const t = l.match(/−\d+/g) || []; return `hits ${t.length} ${t.length === 1 ? 'rival' : 'rivals'} ${t.every(x => x === t[0]) ? t[0] : ''}`.trim() });
    if (words(s) > 8) s = s.split(/\s+/).slice(0, 7).join(' ') + '…';
    return s;
  }
  window.ppLine = function (t) {
    try {
      if (!(typeof G !== 'undefined' && G) || G.winner || UI.intro || UI.choice || quiet()) return t;
      const p = cur();
      if (UI.wait) return UI.wline;
      if (!humanTurn() && !(NET.on && G.pl[G.active].human)) {
        const ev = turnLogs()[0]; const s = ev ? String(ev.t).replace(/\s+/g, ' ') : '';
        if (G.phase === 'roll' && !s) return `${mname(p)} is rolling the dice…`;
        return s ? short(s) : `${mname(p)} is thinking…`;
      }
    } catch (e) { }
    return t;
  };
  window.ppAfter = function () { try { document.documentElement.classList.toggle('cc-tut', !!(typeof G !== 'undefined' && G && G.tut)) } catch (e) { } banner(); dieLabels(); try { coach() } catch (e) { } if (typeof bfLine === 'function') bfLine() };
  // ---- the guide's story beats in the tutorial: a speech card with the portrait (Dot Inkwell, the Clarion's reporter), never over a tap target for long
  let beatT = 0;
  window.ppBeat = function (head, text, ms) {
    if (typeof TUT_STORY === 'undefined') return;
    let el = $('ppbeat'); if (!el) { el = document.createElement('div'); el.id = 'ppbeat'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el) }
    const g = TUT_STORY.guide;
    el.style.setProperty('--bc', g.color);
    el.innerHTML = `<img src="${g.img}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${g.emoji}'}))"><div>${head ? `<b>${esc(head)}</b>` : `<b>${esc(g.name)}</b>`}<span>${esc(text)}</span></div>`;
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(beatT); const nw = String(text || '').split(/\s+/).length; beatT = setTimeout(() => el.classList.remove('on'), Math.max(ms || 0, 4000 + nw * 100));
  };
  // ---- the coached first game: tips from tut-story.js (COACH_TIPS), one bubble at a time, never blocks input
  const C = window.PPC = { on: false, seen: {}, rules: {}, cur: null, hideT: 0, ended: false };
  const hideCoach = () => { clearTimeout(C.hideT); const e = $('ppcoach'); if (e) e.classList.remove('on'); C.cur = null };
  function showCoach(t) {
    let el = $('ppcoach'); if (!el) { el = document.createElement('div'); el.id = 'ppcoach'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-pp-x]')) hideCoach(); else if (e.target.closest('[data-pp-skip]')) { hideCoach(); C.on = false; try { tutLeave() } catch (x) { } } else if (e.target.closest('[data-pp-play]')) { hideCoach(); const b = document.querySelector('[data-start="solo"]'); try { tutLeave() } catch (x) { } if (b) setTimeout(() => b.click(), 50) } else if (e.target.closest('[data-pp-story]')) { hideCoach(); try { tutLeave() } catch (x) { } try { GXC.open() } catch (x) { } } }) }
    const g = TUT_STORY.guide, txt = typeof t.say === 'function' ? t.say(HELP_()) : t.say;
    el.style.setProperty('--bc', g.color);
    el.innerHTML = `<img src="${g.img}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('i'),{textContent:'${g.emoji}'}))"><div><b>${esc(t.head || g.name)}</b><span>${esc(txt)}</span>${t.html || ''}</div><button type="button" data-pp-x aria-label="Dismiss">×</button>`;
    el.classList.add('on'); C.cur = t.id; (t.rules || []).forEach(r => C.rules[r] = 1); C.seen[t.id] = 1;
    clearTimeout(C.hideT); if (!t.sticky) C.hideT = setTimeout(hideCoach, Math.max(t.ms || 8000, 4000 + String(txt).split(/\s+/).length * 100));
  }
  const HELP_ = () => ({ vp: P(0).vp, rival: mname(G.pl.find(p => !p.human) || G.pl[1]) });
  function finalCard() {
    if (C.ended) return; C.ended = true; C.rules.final = 1; C.rules.later = 1; COACH_LATER.forEach(l => C.rules[l[0]] = 'later');
    const LS = { faces: 'a die shows 1, 2, 3, energy, a heart or claws', preview: 'the yellow line previews your dice', setup: 'everyone starts with 10 hearts', goal: 'first to the star goal wins', roll3: 'up to three rolls a turn', extra: 'four of a kind adds 1 ★ per extra die', noheal: 'no healing inside Downtown', start2: 'starting a turn in Downtown pays +2 ★', yield: 'yield when hit in Downtown', ko: '0 ♥ means knocked out; last one standing wins', claws: 'claws hit the other zone', hearts: 'hearts heal 1 each', energy: 'energy buys cards', pair: 'a pair scores nothing; three of a kind scores', enter: 'an empty Downtown pulls you in for +1 ★', win20: '20 ★ is checked when your turn ends', rivals: 'rivals play like you', cards: 'power cards: tap to read, tap again to buy', types: 'PERMANENT cards stay, ONE-SHOT cards are used once', sweep: '♻ swaps the three cards for 2 ⚡', endturn: 'End turn keeps your saved ⚡', keep: 'tap dice to keep them, Roll for the rest', preview: 'the yellow line shows what your dice would score', rekeep: 'kept dice can be rolled again', triple: 'three of a kind scores its number in ★', stop: 'you may stop rolling early' };
    const miss = []; COACH_TIPS.forEach(t => { if (!C.seen[t.id]) (t.rules || []).forEach(r => { if (LS[r]) { miss.push(LS[r]); C.rules[r] = 'later' } }) });
    C.later = miss;
    const me = G.pl.find(p => p.human), w = G.winner === 'draw' ? null : G.pl[+G.winner.slice(1) - 1];
    const rows = G.pl.slice().sort((a, b) => b.vp - a.vp).map(p => `${p === me ? 'You' : mname(p)}: ${p.vp} ★, ${Math.max(0, p.hp)} ♥, ${p.cards.length} card${p.cards.length === 1 ? '' : 's'}`).join(' · ');
    showCoach({ id: 'final', head: w === me ? 'KING OF CROWN CITY!' : 'Final scoring', sticky: true,
      say: `${w ? (w === me ? 'You won' : mname(w) + ' won') : 'Nobody won'} with ${w ? w.vp : 0} ★. Real games go to 20 ★.`,
      html: `<ul class="ppaim nocut">${G.pl.slice().sort((a, b) => b.vp - a.vp).map(p => `<li>${p === me ? 'You' : esc(mname(p))}: ${p.vp} ★, ${Math.max(0, p.hp)} ♥</li>`).join('')}</ul><small>Still to meet:</small><ul class="ppaim nocut">${miss.slice(0, 3).concat(COACH_LATER.slice(0, 2).map(l => l[1])).map(t => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}.</li>`).join('')}</ul><span class="pp-row"><button type="button" data-pp-play>Play a real game</button><button type="button" data-pp-story>Story mode</button></span>` });
    try { GXT.markDone(TUT_GAME) } catch (e) { }
  }
  function coach() {
    if (!C.on || !(typeof G !== 'undefined' && G) || !G.tut) return;
    if (G.winner) { if (UI.stats) finalCard(); return }
    if (C.cur) return;   // one bubble at a time
    for (const t of COACH_TIPS) { if (C.seen[t.id]) continue; let ok = false; try { ok = t.when() } catch (e) { } if (ok) { showCoach(t); return } }
  }
  window.ppCoachStart = function () { C.on = true; C.seen = {}; C.rules = {}; C.ended = false; hideCoach();
    const el = $('ppcoach'); setTimeout(() => { if (C.on && !C.cur && G && G.tut) { const t = COACH_TIPS[0]; if (t.when()) showCoach(Object.assign({}, t, { html: (t.html || '') + '<span class="pp-row"><button type="button" data-pp-skip>Skip tutorial</button></span>' })) } }, 400) };
  window.ppCoachStop = function () { C.on = false; hideCoach() };
  // for qa-bot: running = the coached game is on; explained = rule ids explained so far (or listed on the final card); done = the final card was shown
  Object.defineProperty(window, 'GXCOACH', { configurable: true, get: () => ({ running: !!(C.on && typeof G !== 'undefined' && G && G.tut && !G.winner), explained: Object.keys(C.rules), done: !!C.ended }) });
  document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t && t.classList && t.classList.contains('pchip')) { e.preventDefault(); t.click() } });   // player chips are tabs (a div), keyboard works like a button
  window.addEventListener('load', () => setTimeout(dieLabels, 300));
})();

// ===== Addendum 5 (W386d): the player can SEE how they score =====
// live preview of the current dice, a reason pop + one rating line after each turn (versus a greedy keep), a leader mark on the score strip, a best-value card badge
(function () {
  const $ = id => document.getElementById(id);
  const ok = () => typeof G !== 'undefined' && G && !G.winner;
  const meSeat = () => G.pl.findIndex(p => p.human);
  const mine = () => ok() && G.active === meSeat() && !UI.intro && !UI.choice;
  const val = s => s.vp * 2 + s.en + s.hl + (s.targets && s.targets.length ? s.dmg * 1.5 : 0);
  // ---- live preview (above the dice)
  // the stars these dice give me: the real engine plays them on a throwaway copy of the game, every choice made as the computer would.
  // `leave` = what a rival in Downtown does when hit. Nothing of the real game, the screen or the dice luck changes.
  const MUTE = { refresh() { }, render() { }, endTurn() { }, fx() { }, snd() { }, cov() { } };
  window.dryStars = function (leave) {
    const real = G, ui = Object.assign({}, UI), hits = HITS, pend = PENDING, luck = Math.random, fg = typeof FG !== 'undefined' && Object.assign({}, FG);
    const mute = Object.assign({ aiYield: () => leave, confusedStep: (p, done) => done() }, MUTE), was = {};
    for (const k in mute) { was[k] = window[k]; window[k] = mute[k] }
    try {
      let x = 7; Math.random = () => (x = (x * 16807) % 2147483647) / 2147483647;
      G = JSON.parse(JSON.stringify(real)); G.log = []; HITS = []; PENDING = []; if (fg) FG.star = FG.dice = () => { };
      G.pl.forEach(q => { q.human = false }); const p = cur(), had = p.vp; G.phase = 'resolve'; G.step = 2; doResolve(p);   // nobody is asked: every question is answered at once
      return p.vp - had;
    } finally { G = real; Object.assign(UI, ui); HITS = hits; PENDING = pend; Math.random = luck; if (fg) Object.assign(FG, fg); for (const k in was) window[k] = was[k] }
  };
  function pvHTML() {
    const p = cur(), s = scoreDice(p, G.dice), chips = [];
    let stars = s.vp, more = 0; try { stars = dryStars(false); more = dryStars(true) - stars } catch (e) { console.error(e) }
    if (stars || more > 0) chips.push(`<b class="v">${stars < 0 ? '−' : '+'}${Math.abs(stars)}★</b>${more > 0 ? ` (+${more} if they leave)` : stars === s.vp ? ' from numbers' : ' in all'}`);
    if (s.en) chips.push(`<b class="e">+${s.en}⚡</b> energy`);
    if (s.hl) chips.push(`<b class="h">+${s.hl}♥</b> heal`);
    else if (G.dice.some(d => d.f === 'H') && !canHealDice(p)) chips.push('<b class="n">♥ no heal in Downtown</b>');
    if (s.dmg && s.targets.length) chips.push(`<b class="c">−${s.dmg}♥</b> hits ${s.targets.map(q => esc(mname(q))).slice(0, 2).join(', ')}${s.targets.length > 2 ? '…' : ''}`);
    else if (G.dice.some(d => d.f === 'C')) chips.push('<b class="n">claws: nobody to hit</b>');
    if (!inCity(p.i) && G.city === -1) chips.push('Downtown is empty: you move in');
    const om = G.dice.find(d => d.t === 'f'); if (om) return (chips.length ? chips.join(' · ') : 'Nothing scores yet') + `<span class="om">${esc(omenSays(om.f))}</span>`;
    return chips.length ? chips.join(' · ') : 'Nothing scores yet: keep dice and roll again';
  }
  function preview() {
    const dw = $('dicewrap') || $('dice'); if (!dw) return;
    let el = $('pppreview'); if (!el) { el = document.createElement('div'); el.id = 'pppreview'; el.setAttribute('aria-live', 'polite'); (dw.parentNode || dw).insertBefore(el, dw) }   // ABOVE the tray, never over the dice
    const show = mine() && G.phase === 'roll' && G.dice.length && !document.querySelector('.gx-dock[data-bf="resolving"]');
    document.documentElement.classList.toggle('pp-mine-roll', !!show);
    document.documentElement.classList.toggle('pp-nobub', !!show && !/[?&]scn=/.test(location.search));   // the old text strip under the tray repeats the preview
    if (!show) { el.classList.remove('on'); return }
    const h = `<i>Worth now:</i> ${pvHTML()}`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h } el.classList.add('on');
  }
  // ---- greedy keep: what a simple strategy averages from the same first roll
  let seed = 7; const rn = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const FACE = ['1', '2', '3', 'E', 'C', 'H'];
  function greedy(p, faces, rerolls) {
    let tot = 0; const N = 120;
    for (let r = 0; r < N; r++) {
      let f = faces.slice();
      for (let k = 0; k < rerolls; k++) {
        const c = {}; f.forEach(x => c[x] = (c[x] || 0) + 1);
        let focus = null, best = -1; ['1', '2', '3'].forEach(n => { const sc = c[n] ? c[n] * 10 + (+n) : 0; if (sc > best) { best = sc; focus = n } });
        const hit = others(p).some(q => inCity(q.i) !== inCity(p.i)) || (inCity(p.i) && others(p).length);
        f = f.map(x => (x === focus || x === 'E' || (x === 'C' && hit) || (x === 'H' && canHealDice(p) && p.hp < maxhp(p))) ? x : FACE[Math.floor(rn() * 6)]);
      }
      tot += val(scoreDice(p, f.map(x => ({ f: x }))));
    }
    return tot / N;
  }
  const T = { first: null, shown: '', lastPh: '' };
  function track() {
    if (!ok()) return;
    const p = cur();
    if (mine() && G.phase === 'roll' && G.dice.length && T.first === null && G.rolls === rerollsOf(p)) T.first = { faces: G.dice.filter(d => !d.t).map(d => d.f), re: rerollsOf(p), tid: G.tid };
    const ph = mine() ? G.phase : '', was = T.lastPh; T.lastPh = ph;
    if (was === 'roll' && ph === 'buy') resolvedPop();
    if (!mine() && G.active !== meSeat()) T.first = T.first && T.first.tid === G.tid ? T.first : null;
  }
  const friendly = t => t.replace(/(\d+)★ from (\d+)×(\d)/g, (m, n, c, f) => `+${n}★ for ${{ 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' }[c] || c} ${f}s`).replace(/^(\d+)⚡$/, '+$1⚡ energy').replace(/^(\d+)★$/, '+$1★');
  function resolvedPop() {
    const p = cur(), me = meSeat(); const ev = G.log.find(l => l.s === me && /resolves/.test(l.t)); if (!ev) return;
    const body = String(ev.t).replace(/^.*?resolves[^:]*:\s*/, '').replace(/\.$/, '');
    const lines = body.split(/,\s*/).map(friendly).filter(Boolean);
    let rating = '';
    try {
      if (T.first && ppHintsOn()) {
        const act = val(scoreDice(p, G.dice.filter(d => !d.t).map(d => ({ f: d.f })))), g = greedy(p, T.first.faces, T.first.re), d = act - g;
        const word = d >= 1 ? 'GOOD' : d >= -1.5 ? 'OKAY' : 'POOR';
        rating = `<em class="${word.toLowerCase()}">${word}</em> turn: you scored ${act.toFixed(1)} points of value; a greedy keep averages ${g.toFixed(1)}.`;
        window.PPRATE = { act, greedy: g, word };
      }
    } catch (e) { }
    T.first = null;
    let el = $('pppop'); if (!el) { el = document.createElement('div'); el.id = 'pppop'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el) }
    el.classList.toggle('short', !(window.ppHintsOn && ppHintsOn()));
    el.innerHTML = `${window.ppHintsOn && ppHintsOn() ? '<b>You smashed:</b>' : ''}<ul>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>${rating ? `<p>${rating}</p>` : ''}`;
    // never over the dice or the buttons: sit above the dice tray, and let taps through (it is only a caption)
    try { const dw = ($('dicewrap') || $('dice')).getBoundingClientRect(), bar = ($('pchips') || document.body).getBoundingClientRect(); el.style.top = dw.width ? Math.max((bar.bottom || 0) + 6, dw.top - el.offsetHeight - 8) + 'px' : '' } catch (e) { }
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), (window.ppHintsOn && ppHintsOn()) ? 4200 : 2600);
  }
  // ---- score strip: the leader is marked; the best-value card wears a badge
  function strip() {
    if (!ok()) return;
    const alive = G.pl.filter(p => p.alive), top = Math.max.apply(null, alive.map(p => p.vp)), leaders = alive.filter(p => p.vp === top);
    // desktop: no chip strip, so a standings strip (you vs rivals, stars and hearts, leader marked) stays on screen
    const chipsOn = (() => { const e = $('pchips'); return !!(e && e.getClientRects().length) })();
    let st = $('ppstand'); if (!st) { st = document.createElement('div'); st.id = 'ppstand'; st.setAttribute('aria-label', 'Standings'); document.body.appendChild(st) }
    if (chipsOn) st.style.display = 'none'; else {
      st.style.display = 'flex';
      const html = G.pl.map(q => `<span class="${q.human ? 'me' : ''} ${(() => { try { return cur() === q ? 'turn' : '' } catch (e) { return '' } })()} ${q.alive ? '' : 'ko'}"><i class="pt" style="background-image:url(${q.m > 8 ? monUrl(q) : `cut-${String(mname(q)).toLowerCase().replace(/[^a-z]/g, '')}.webp`})"></i><b>${q.human ? 'You' : esc(mname(q))}</b><em>★${q.vp} ♥${Math.max(0, q.hp)} <i class="en">⚡</i>${q.en}${top > 0 && leaders.length === 1 && leaders[0] === q ? ' ▲' : ''}</em></span>`).join('');
      if (st.dataset.h !== html) { st.dataset.h = html; st.innerHTML = html }
    }
    document.querySelectorAll('#pchips .pchip').forEach(c => { const k = +c.dataset.pm; c.classList.toggle('lead', top > 0 && leaders.length === 1 && leaders[0].i === k) });
    document.querySelectorAll('#pshop [data-shop], #buymini [data-card]').forEach(e => e.classList.remove('pp-best'));
    if (ppHintsOn() && mine() && G.phase === 'buy' && !G.tut) { let k = -1; try { k = suggestCard(cur()) } catch (e) { } if (k >= 0) { const e = document.querySelector(`#pshop [data-shop="${k}"], #buymini [data-card="${k}"]`); if (e) e.classList.add('pp-best') } }
  }
  const _after = window.ppAfter;
  window.ppAfter = function () { _after && _after.apply(this, arguments); try { track(); preview(); strip() } catch (e) { console.error('ppAfter ' + e.message) } };
})();


// ===== Addendum 7 (W386f): three modes. LEARN = the coached game (the only place with bubbles). PLAY = clean (board, hand, tracker, one score line, a short "+N reason" pop).
// HINTS = the top-bar bulb, OFF by default: previews, BEST VALUE badge, good/poor rating, "What should I do?". =====
(function () {
  const KEY = 'cc_hints2', R = document.documentElement;
  const PPH = window.PPH = { on: false, pass: false };
  try { PPH.on = localStorage.getItem(KEY) === '1' } catch (e) { }
  window.ppHintsOn = () => PPH.on || !!(typeof G !== 'undefined' && G && G.tut && window.PPC && PPC.on);
  const paint = () => {
    R.classList.toggle('pp-hints', ppHintsOn());
    const b = document.getElementById('bulbbtn'); if (b) { b.setAttribute('aria-pressed', PPH.on ? 'true' : 'false'); b.setAttribute('aria-label', 'Hints: ' + (PPH.on ? 'on' : 'off') + '. Tap to switch'); b.title = 'Hints ' + (PPH.on ? 'on' : 'off') }
    try { UI.hints = ppHintsOn() } catch (e) { }
  };
  window.ppHintsPaint = paint;
  // the bulb toggles Hints; "What should I do?" (shown only with Hints on) opens the old advice panel through the same button
  document.addEventListener('click', e => {
    const w = e.target.closest && e.target.closest('[data-pp-what]');
    if (w) { PPH.pass = true; const b = document.getElementById('bulbbtn'); if (b) b.click(); PPH.pass = false; return }
    const b = e.target.closest && e.target.closest('#bulbbtn'); if (!b || PPH.pass) return;
    e.preventDefault(); e.stopImmediatePropagation();
    PPH.on = !PPH.on; try { localStorage.setItem(KEY, PPH.on ? '1' : '0') } catch (x) { }
    paint(); try { render() } catch (x) { }
  }, true);
  window.addEventListener('load', () => { try { GXH.setEnabled(false) } catch (e) { } setTimeout(paint, 400) });
  // turn the pieces on and off: the previous features read ppHintsOn()
  const _after = window.ppAfter; window.ppAfter = function () { _after && _after.apply(this, arguments); try { paint(); what() } catch (e) { } };
  function what() {
    let el = document.getElementById('ppwhat');
    const show = ppHintsOn() && !(G && G.tut) && G && !G.winner && G.active === G.pl.findIndex(p => p.human) && !UI.intro && !UI.choice;
    if (!el) { el = document.createElement('button'); el.id = 'ppwhat'; el.type = 'button'; el.setAttribute('data-pp-what', ''); el.textContent = 'What should I do?'; document.body.appendChild(el) }
    el.style.display = show ? 'block' : 'none';
  }
})();

// W467: Learn to play is the coached free-play game (ppCoach), not a spotlight tour. GXT.running() reports it so drivers see Learn running;
// GXT.state() is null during free play (nothing to spotlight) and {phase:'end'} once the coached game has a winner.
(function () {
  if (typeof GXT === 'undefined') return;
  const run0 = GXT.running, st0 = GXT.state, coached = () => !!(window.PPC && PPC.on && typeof G !== 'undefined' && G && G.tut);
  GXT.running = function () { return run0.apply(this, arguments) || coached() || !!(window.PPC && PPC.ended && typeof G !== 'undefined' && G && G.tut) };
  GXT.state = function () { if (run0.apply(this, arguments)) return st0.apply(this, arguments); if (typeof G !== 'undefined' && G && G.tut && G.winner) return { phase: 'end' }; return null };
})();

// W467 review R6: the result card. As soon as someone wins: who won, one plain line why, your stars and place, Play again.
// The newspaper with every number is one tap away ("Full results"); the coached first game keeps its own final card.
(function () {
  const ordn = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
  function ccResult() {
    const R = document.documentElement; let el = document.getElementById('ccres');
    const on = typeof G !== 'undefined' && G && G.winner && !G.tut && !UI.stats && !UI.info;
    R.classList.toggle('cc-over', !!on);
    if (!on) { if (el) el.hidden = true; return }
    clearTimeout(UI.statsT);
    const board = document.querySelector('.gx-board'); if (!board) return;
    if (!el) { el = document.createElement('div'); el.id = 'ccres'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Result');
      el.addEventListener('click', e => { if (e.target.closest('[data-ccpaper]')) { UI.stats = true; render() } }); }
    if (el.parentNode !== board) board.appendChild(el);
    const me = G.pl.find(p => p.human), w = G.winner === 'draw' ? null : G.pl[+String(G.winner).slice(1) - 1];
    const rank = G.pl.slice().sort((a, b) => ((b === w) - (a === w)) || (b.alive - a.alive) || (b.vp - a.vp)), place = me ? rank.indexOf(me) + 1 : 0;
    const why = !w ? 'Everyone fell at once. The city wins.' : w.vp >= GOAL() ? `${w === me ? 'You' : mname(w)} reached ${w.vp} ★ first.` : `${w === me ? 'You were' : mname(w) + ' was'} the last monster standing.`;
    const html = `<div class="ccres-card nocut">${w ? `<div class="face">${monFace(w.m)}</div>` : ''}<h2>${w ? (w === me ? 'You win!' : esc(mname(w)) + ' wins!') : 'Nobody wins'}</h2>
      <p class="why">${esc(why)}</p>${me ? `<p class="mine"><span>You:</span> <b>${me.vp} ★</b> <span>· ${ordn(place)} of ${G.pl.length}</span></p>` : ''}
      ${G.first ? `<p class="why">The game ended in stage ${G.first.stage} of 4: ${esc(G.pl.map(p => `${p.human ? 'you' : mname(p)} ${p.vp} stars, ${p.hp} hearts`).join('; '))}.</p>` : ''}
      <div class="acts"><button class="btn primary" data-a="new">Play again</button><button class="btn" data-ccpaper>Full results</button></div></div>`;
    if (el.dataset.k !== html) { el.innerHTML = html; el.dataset.k = html }
    el.hidden = false;
  }
  window.ccResult = ccResult;
  if (typeof render === 'function') { const _r = render; render = function () { _r.apply(this, arguments); try { ccResult() } catch (e) { console.error(e) } } }
})();

// W467 R6: card art preloads while the game is idle (a few at a time), so a newly dealt card shows its owner art at once instead of popping in.
// Classic games load the deck's art; evolution art loads only when evolutions are on.
(function () {
  let started = false;
  function go() {
    if (started || typeof G === 'undefined' || !G || typeof CPIC === 'undefined' || typeof CARDS === 'undefined') return; started = true;
    const list = [...CPIC].filter(b => CARDS[b] || (G.evoOn && /^evo/.test(b))).map(b => 'media/pc-' + b + '.webp');
    const idle = f => setTimeout(f, 80);   // idle callbacks starve while the 3D loop runs, so a short timer paces the loads
    let i = 0; const next = () => { if (i >= list.length) return; const img = new Image(); img.decoding = 'async'; img.onload = img.onerror = () => idle(next); img.src = list[i++] };
    setTimeout(() => { for (let k = 0; k < 3; k++) idle(next) }, 4000);
  }
  if (typeof render === 'function') { const _r = render; render = function () { _r.apply(this, arguments); try { go() } catch (e) { } } }
})();

/* R3: Menu > Lessons (the floating pill is hidden during play) */
document.addEventListener('click', function (e) { const t = e.target.closest && e.target.closest('[data-lessons]'); if (!t || typeof GXST === 'undefined') return; GX.close(); GXST.picker() });
