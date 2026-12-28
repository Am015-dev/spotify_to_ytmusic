/* The table in play (global GAME): who may do what now, the hand, the pile, the run, the rivals. Rules only in engine.js, rivals only in ai.js. */
const GAME = (() => {
  const $ = s => document.querySelector(s), E = CREngine, KEY = 'crumb-robbery', Q = new URLSearchParams(location.search), FAST = +Q.get('rate') || 1;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const prefs = Object.assign({ seats: 4, level: 'normal', who: 'quickpaw', expert: false, sound: true, pace: 1, first: 0 }, read(KEY + '-prefs')), keep = () => { write(KEY + '-prefs', prefs); LOOP.rate = prefs.pace * FAST; SND.set(prefs.sound); };
  const S = { G: null, V: null, view: null, mode: 'title', gen: 0, sel: null, turn: null, asking: null, first: null, level: 'normal', faults: [], log: [], kept: new Set() }, ORDER = ['grab', 'dash', 'climb', 'pop', 'shove', 'whistle'];
  const SEATS = CR_SEATS;   // build.py: the numbers of seats whose train has its pictures
  if (!SEATS.includes(prefs.seats)) prefs.seats = 4;
  const human = s => s === 0 && !S.auto, G = () => S.G, mineB = i => S.G.b[i].seat === 0, wait = ms => LOOP.wait(ms), GONE = { gone: 1 };
  const save = () => write(KEY + '-save', S.G && S.G.phase !== 'over' ? { G: { ...S.G, ev: [] }, first: S.first, level: S.level } : null), saved = () => { const s = read(KEY + '-save'); return s && s.G && s.G.v === 1 && s.G.b && SEATS.includes(s.G.seats) ? s : null; };

  /* ---- the line, the labels ---- */
  function say(t, ask, who) { if (!t) return; const l = $('#line'); $('#say').innerHTML = (who === undefined ? '' : `<img alt="" src="${ART.src(S.V.b[who].who, 'stand')}">`) + `<span>${t}</span>` + (S.mode === 'run' && !ask ? '<button type="button" id="fast" aria-label="Faster until my next card">▸▸</button>' : ''); l.className = ask ? 'ask' : ''; l.style.setProperty('--c', who === undefined ? '' : ART.COL[S.V.b[who].who]); if (S.log[S.log.length - 1] !== t) S.log.push(t); }
  function no(t) { SND.play('no'); say(t, S.turn || S.asking); const l = $('#line'); l.classList.remove('no'); void l.offsetWidth; l.classList.add('no'); }
  function seats() { if (S.first) round();
    const V = S.V, L = V.b, n = L.length; $('#game').classList.toggle('many', n > 4); $('#seats').className = n > 5 ? 'six' : ''; const now = S.mode === 'plan' && S.G.phase === 'plan' ? E.toMove(S.G) : S.mode === 'run' && V.stack[V.step] ? -2 : -1;
    $('#seats').innerHTML = L.map((b, i) => { const m = b.seat === 0, on = now >= 0 ? b.seat === now : now === -2 && V.stack[V.step].b === i, z = (k, v) => `<span class="${v ? '' : 'z'}">${ART.S[k]}${v}</span>`; return `<button type="button" class="seat${m ? ' me' : ''}${on ? ' on' : ''}${ART.DARK[b.who] ? ' dark' : ''}" data-b="${i}" style="--c:${ART.COL[b.who]}" aria-label="${SAY.NAME[b.who]}: ${b.n.bag} bags, ${b.n.cherry} cherries, ${b.n.tin} tins, ${b.corks} corks left"><span class="pic"><img alt="" src="${ART.src(b.who, 'stand')}"></span><span class="have">${z('bag', b.n.bag)}${z('cherry', b.n.cherry)}${z('tin', b.n.tin)}${z('cork', b.corks)}</span><b>${m && n > 4 && innerWidth < 900 ? b.sum : m && !S.G.duel ? 'You: ' + b.sum : m ? SAY.NAME[b.who] : SAY.NAME[b.who]}</b></button>`; }).join('');
  }
  function round() {
    const V = S.V, tag = S.first && FIRST.tag(S.first, V.b[0].n), c = E.RC[S.G.rounds[V.round]], q = S.mode === 'plan' && S.G.phase === 'plan' ? S.G.seq[S.G.at].t : 99; $('#round').innerHTML = `<span>Round<br>${V.round + 1} of 5</span><span class="sg">${c.signs.split('').map((s, i) => `<span class="${i === q ? 'now' : i < q ? 'was' : ''}">${ART.S[s]}</span>`).join('')}</span><span class="ev"><small>${tag ? tag[0] : 'After the run:'}</small>${tag ? tag[1] : c.event ? SAY.EVENT[c.event] : 'nothing'}</span>`;
  }
  const back = x => S.V.b.findIndex(b => b.seat === x.s), colour = x => ART.COL[S.V.b[x.seen || x.s === 0 ? x.b : back(x)].who];
  function pile() { $('#pile').innerHTML = S.mode === 'plan' ? S.V.stack.map(x => `<span class="mini${x.s ? '' : ' mine'}"><i class="${x.seen ? '' : 'down'}" style="--c:${colour(x)}${x.seen || x.s ? '' : ';color:#fff'}">${x.seen || x.s === 0 ? ART.glyph(x.k) : ''}</i></span>`).join('') : ''; }
  function runCards() {
    const V = S.V, n = V.stack.length, w = innerWidth < 900 ? Math.floor((innerWidth - 16) / 66) : 7, a = Math.max(0, Math.min(V.step - 1, n - w)), h = $('#hand'); h.className = 'run';
    h.innerHTML = V.stack.slice(a, a + w).map((x, j) => { const i = a + j, cur = i === V.step; return `<div class="card${cur ? ' cur' : i < V.step ? ' was' : ''}" style="--c:${colour(x)}">${x.seen || x.s === 0 ? ART.face(V.b[x.b].who, x.k) + `<b>${SAY.ACT[x.k].name}</b>` : '<span class="back">?</span>'}</div>`; }).join('');
  }
  function groups() { const H = E.view(S.G, 0).p[0].hand, m = new Map(); for (const c of H) { const C = S.G.c[c], k = C.k + (C.s === undefined ? '' : C.b); m.has(k) ? m.get(k).L.push(c) : m.set(k, { key: k, k: C.k, b: C.s === undefined ? -1 : C.b, L: [c] }); } return [...m.values()].sort((a, b) => (a.b < 0) - (b.b < 0) || a.b - b.b || ORDER.indexOf(a.k) - ORDER.indexOf(b.k)); }
  function hand() {
    if (S.mode !== 'plan') return; const h = $('#hand'), me = !!S.turn, q = S.G.seq[S.G.at], keepNow = S.G.phase === 'keep', L = groups(), tip = me && S.first && S.first.tip && !S.sel ? S.first.tip : ''; h.className = (me ? '' : 'wait') + (L.length > 5 ? ' tight' : '');
    h.innerHTML = L.map(g => { if (g.b < 0) return `<button type="button" class="card dead" data-dead="${g.k}" aria-label="${g.k}, cannot be laid"><span class="ic">${ART.S[g.k]}</span>${g.L.length > 1 ? `<em>${g.L.length}</em>` : ''}<b>${g.k === 'cork' ? 'Cork' : 'Ticket'}</b></button>`; const w = S.G.b[g.b].who, sel = S.sel === g.key, kept = keepNow && g.L.filter(c => S.kept.has(c)).length;
      return `<button type="button" class="card${sel ? ' sel' : ''}${kept ? ' keep' : keepNow ? ' off' : ''}${tip === g.k ? ' tip' : ''}" data-g="${g.key}" style="--c:${ART.COL[w]}">${ART.face(w, g.k)}${kept ? `<em>✓${g.L.length > 1 ? kept : ''}</em>` : g.L.length > 1 ? `<em>×${g.L.length}</em>` : ''}${sel ? `<span class="go">Lay it</span>${me && w === 'hush' && q.t === 0 && q.sign !== 'T' ? '<span class="go" data-down="1">Hidden</span>' : ''}` : `<b>${SAY.ACT[g.k].name}</b>`}</button>`; }).join('')
      + (keepNow ? '<button type="button" class="card deck" data-done="1"><strong>✓</strong><b>Done</b></button>' : `<button type="button" class="card deck${S.sel === 'deck' ? ' sel' : ''}" data-draw="1"><strong>${S.G.p[0].deck.length ? '+' + Math.min(3, S.G.expert ? 3 : S.G.p[0].deck.length) : '–'}</strong>${S.sel === 'deck' ? '<span class="go">Draw</span>' : '<b>Draw</b>'}</button>`);
  }
  function you() {   // "You" stays with my raccoon all the time; every car carries its number, so three rows read as one train
    document.querySelectorAll('.you,.plate').forEach(e => e.remove()); if (S.mode === 'title' || !S.view || !S.built) return; const add = (cls, t) => { const e = document.createElement('span'); e.className = cls; e.textContent = t; $('#marks').prepend(e); return e; }, put = () => document.querySelectorAll('.plate').forEach(e => { const p = S.view.plate(+e.dataset.c); e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; });
    S.V.cars.forEach((c, i) => { add('plate', i || 'Engine').dataset.c = i; }); put(); S.view.moved = () => { put(); if (S.asking) S.asking.draw(); }; const L = S.V.b.map((b, i) => b.seat ? null : [i, add('you', 'You')]).filter(Boolean); L.forEach(([i, e]) => e.style.setProperty('--c', ART.COL[S.V.b[i].who]));
    S.view.after = () => L.forEach(([i, e]) => { const p = S.view.fig(i); e.classList.toggle('under', !!p.low); e.classList.toggle('left', p.low && p.side < 0); e.style.transform = p.low ? `translate(${p.x + p.side * p.h * .47}px,${p.y + p.h * .72}px) translate(${p.side > 0 ? 0 : -100}%,-50%)` : `translate(${p.x}px,${p.y + 3}px) translate(-50%,-100%)`; }); S.view.after();
  }
  function all() { document.body.dataset.mode = S.mode; seats(); round(); pile(); S.mode === 'run' ? runCards() : hand(); you(); }
  const clearPops = () => document.querySelectorAll('.pop').forEach(e => e.remove());   // a sign belongs to its own card
  function pop(i, html, loss) { if (!mineB(i)) html = SAY.NAME[S.V.b[i].who] + ' ' + html; const p = S.view.fig(i), e = document.createElement('span'); e.className = 'pop' + (loss ? ' loss' : ''); e.innerHTML = html; e.style.left = Math.max(46, Math.min(innerWidth - 46, p.x)) + 'px'; e.style.top = p.y - 4 + 'px'; $('#marks').append(e); setTimeout(() => e.remove(), 1350); }

  /* ---- the view: the train on the shelf ---- */
  function layout() {
    if (!S.V) return; const t = S.mode === 'title', H = innerHeight, box = t ? [$('#title h1').getBoundingClientRect().bottom - 6, H - $('#title .acts').getBoundingClientRect().top] : [$('#top').getBoundingClientRect().bottom - (innerWidth < 900 ? 12 : 0), H - $('#pile').getBoundingClientRect().top + (innerWidth < 900 ? 4 : -24)];
    const k = [innerWidth, H, S.mode === 'title', S.V.cars.join(), S.V.b.map(b => b.who).join()].join('|'); if (k === S.built) return S.view.sync(S.V); S.built = k; S.view.build(S.V, box); LOOP.poke();
  }
  const redraw = () => { if (S.mode === 'title') return; you(); if (S.asking) S.asking.draw(); };   // the pictures have come: labels find their figures
  function setView(v) { if (S.view) S.view.close(); S.view = v; S.built = ''; LOOP.view(v); if (S.V) { layout(); all(); if (S.asking) S.asking.draw(); } }

  /* ---- my choices ---- */
  function lay(down) { const t = S.turn, g = groups().find(g => g.key === S.sel); if (!t || !g) return; S.turn = null; S.from = document.querySelector('.card.sel').getBoundingClientRect(); S.sel = null; t({ a: 'play', c: g.L[0], ...(down ? { down: true } : {}) }); }
  function planLine() { const mine = S.V.stack.filter(x => x.s === 0).map(x => SAY.ACT[x.k].name), far = mine.length && mine.length < 5 && !S.G.duel ? mine.join(', ') : ''; const q = S.G.seq[S.G.at], dbl = q.sign === 'D', second = dbl && S.G.at && S.G.seq[S.G.at - 1].s === 0 && S.G.seq[S.G.at - 1].t === q.t; if (far) return `${q.sign === 'T' ? 'Tunnel, face down.' : q.sign === 'D' ? (second ? 'Second go.' : 'Double: two goes.') : q.sign === 'R' ? 'Reversed order.' : 'Your turn.'} So far: ${far}. Next?`; return q.sign === 'T' ? 'Tunnel: your plan goes face down. Tap a card.' : dbl ? (second ? 'Second of two: tap another card.' : 'Double: you go twice. Tap a card.') : q.sign === 'R' ? 'Reversed order. Your turn: tap a card.' : S.G.at < S.G.seats ? 'Your turn: tap a card to plan with.' : 'Your turn: tap your next plan.'; }
  const myPlan = () => new Promise(res => { S.turn = res; S.sel = null; if (S.G.phase === 'keep') S.kept = new Set(groups().filter(g => g.b >= 0 && g.k !== 'whistle').flatMap(g => g.L)); const f = S.first && FIRST.turn(S); say(S.G.phase === 'keep' ? 'Which plans do you keep for next round?' : f || planLine(), true); all(); });
  $('#hand').addEventListener('click', e => {
    const c = e.target.closest('.card'); if (!c || S.mode !== 'plan') return; if (!S.turn) return; const d = c.dataset;
    if (d.dead) return no(d.dead === 'cork' ? 'A rival\'s cork: it only takes up room.' : 'The Inspector\'s ticket: it only takes up room.');
    if (d.done) { const t = S.turn; S.turn = null; return t({ a: 'keep', cards: [...S.kept] }); }
    if (S.G.phase === 'keep') { const g = groups().find(g => g.key === d.g), n = g.L.filter(c => S.kept.has(c)).length; g.L.forEach((c, i) => i < (n ? n - 1 : g.L.length) ? S.kept.add(c) : S.kept.delete(c)); SND.play('pick'); return hand(); }
    const k = d.draw ? 'deck' : d.g; if (S.sel !== k) { S.sel = k; SND.play('pick'); say(d.draw ? (S.G.p[0].deck.length ? 'Draw three more cards instead of a plan.' : 'No cards left: this just passes.') : SAY.PLAN[groups().find(g => g.key === k).k], true); return hand(); }
    if (d.draw) { const t = S.turn; S.turn = null; S.sel = null; return t({ a: 'draw' }); } lay(!!e.target.dataset.down);
  });
  // drag a card up to the pile: the same as two taps
  let drag = null; $('#hand').addEventListener('pointerdown', e => { const c = e.target.closest('[data-g]'); if (c && S.turn && S.G.phase === 'plan') drag = { y: e.clientY, x: e.clientX, g: c.dataset.g, c }; });
  addEventListener('pointermove', e => { if (drag && drag.y - e.clientY > 12) { drag.on = true; drag.c.style.transition = 'none'; drag.c.style.zIndex = 9; drag.c.style.transform = `translate(${e.clientX - drag.x}px,${e.clientY - drag.y}px)`; } });
  addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || !d.on) return; if (d.y - e.clientY > 60 && S.turn) { const stop = v => { v.stopPropagation(); v.preventDefault(); }; $('#hand').addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => $('#hand').removeEventListener('click', stop, true), 60); S.sel = d.g; hand(); lay(false); } else hand(); }); addEventListener('pointercancel', () => { if (drag) { drag = null; hand(); } });

  const tight = D => { const p = D.map(i => S.view.fig(i)); return p.some((a, i) => p.some((b, j) => j > i && Math.abs(a.x - b.x) < Math.max(46, a.h * .85) && Math.abs(a.y - b.y) < 46)); };   // too near for a finger: portraits below instead
  async function choose() {   // one question after the other until one way is left; each answer is a touch on the train
    const { b, k, opts } = S.G.ask, B = i => S.V.b[i], v = E.view(S.G, 0), tag = t => { const T = v.tok[t]; return T.k + (T.v || ''); }, val = { tok: o => tag(o.tok), b: o => o.b, drop: o => o.drop, keep: o => !!o.keep, car: o => o.car }; let L = opts.map((o, i) => ({ o, i }));
    for (const key of ['b', 'drop', 'keep', 'car', 'tok']) {
      const D = [...new Set(L.filter(x => x.o[key] !== undefined || key === 'keep' && k === 'shove').map(x => val[key](x.o)))]; if (D.length < 2) continue; const vic = L[0].o.b, me = S.G.duel ? SAY.NAME[B(b).who] + ': ' : '', nm = i => SAY.NAME[B(i).who];
      const text = key === 'b' ? (k === 'pop' ? me + 'Pop: tap who gets your cork.' : me + 'Shove: tap who you shove.') : key === 'drop' ? `Shove ${nm(vic)}: what should fall out?` : key === 'keep' ? 'Quick paws: keep the bag, or let it fall?' : key === 'tok' ? me + 'Grab: tap what you take.' : k === 'shove' ? `Shove ${nm(vic)}: tap where they land.` : k === 'whistle' ? me + 'Whistle: tap the Inspector\'s next car.' : me + (B(b).roof ? 'Dash: tap the roof you run to.' : 'Dash: tap the car you run to.');
      const got = await new Promise(res => {
        const near = (x, y) => { const T = key === 'b' ? D.map(d => [d, S.view.fig(d)]).map(([d, p]) => [d, p.x, p.y + p.h / 2]) : key === 'tok' ? L.map(l => [tag(l.o.tok), ...S.view.loot(l.o.tok)]) : [], n = T.map(t => [Math.hypot(t[1] - x, t[2] - y), t[0]]).sort((a, b) => a[0] - b[0])[0]; return n && n[0] < 48 ? (res(n[1]), true) : false; };   // the thing itself can be touched too
        $('#marks').classList.add('asking'); S.view.light(key === 'car' ? D.map(car => ({ car, up: k === 'whistle' ? false : k === 'shove' ? B(vic).roof : B(b).roof })) : key === 'b' ? D.map(fig => ({ fig })) : key === 'tok' ? [{ car: B(b).car, up: B(b).roof }] : [{ fig: vic === undefined ? b : vic }]);
        S.asking = { near, draw() {
          const M = $('#marks'); M.querySelectorAll('.tgt').forEach(e => e.remove()); const put = (cls, r, d, label, name) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'tgt ' + cls; e.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${Math.max(44, r.h)}px`; e.innerHTML = label ? `<span>${label}</span>` : ''; e.setAttribute('aria-label', name || label); e.onclick = () => res(d); M.append(e); };
          if (key === 'car') { const up = k === 'whistle' ? false : k === 'shove' ? B(vic).roof : B(b).roof; const nmc = c => c ? (up ? 'Roof ' : 'Car ') + c : 'Engine', far = D.some(c => S.view.place(c, up).y < $('#line').getBoundingClientRect().top - 300); D.forEach(c => put(up ? 'up' : '', S.view.place(c, up), c, nmc(c), up ? 'roof ' + c : 'car ' + c)); if (far) { const h = $('#hand'); h.className = 'picks'; h.innerHTML = ''; D.slice().sort((a, b) => a - b).forEach(c => { const e = document.createElement('button'); e.type = 'button'; e.className = 'pick'; e.innerHTML = `<b class="num">${c || 'E'}</b><span>${nmc(c)}</span>`; e.onclick = () => res(c); h.append(e); }); } }
          else if (key === 'b' && !tight(D)) D.forEach(i => { const p = S.view.fig(i), w = Math.max(46, p.h * .85); put('who', { x: p.x - w / 2, y: p.y - 3, w, h: Math.max(46, p.h + 6) }, i, nm(i)); });
          else { const h = $('#hand'); h.className = 'picks'; h.innerHTML = ''; D.forEach(d => { const e = document.createElement('button'), kd = key === 'keep' ? 'bag' : String(d).replace(/\d+/, ''), n = String(d).replace(/\D+/, ''); e.type = 'button'; e.className = 'pick'; e.innerHTML = key === 'keep' ? (d ? `<img alt="" src="${ART.src(B(b).who, 'grab')}"><span>Keep it</span>` : ART.loot('bag').replace('class="loot"', 'class="loot fall"') + '<span>Let it fall</span>') : key === 'b' ? `<img alt="" src="${ART.src(B(d).who, 'stand')}"><span>${nm(d)}</span>` : ART.loot(kd) + `<span>${key === 'keep' ? (d ? 'Keep it' : 'Let it fall') : { bag: 'Bag', cherry: 'Cherry', tin: 'Cake Tin' }[kd] + '<br>' + (n || { bag: '250 to 500', cherry: 500, tin: 1000 }[kd])}</span>`; e.onclick = () => res(d); h.append(e); }); }
        } }; S.asking.draw(); say(text, true, b);
      });
      S.asking = null; S.view.light(null); $('#marks').classList.remove('asking'); $('#marks').querySelectorAll('.tgt').forEach(e => e.remove()); runCards(); SND.play('pick'); L = L.filter(x => val[key](x.o) === got);
    }
    return { a: 'choose', i: L[0].i };
  }

  /* ---- everything that happens ---- */
  function fly(x) { const e = $('#pile').lastElementChild; if (!e || LOOP.still || !e.animate) return; const a = e.getBoundingClientRect(), f = x.s === 0 && S.from ? S.from : document.querySelector(`[data-b="${back(x)}"]`).getBoundingClientRect(); S.from = null; e.animate([{ transform: `translate(${f.x - a.x}px,${f.y - a.y}px) scale(1.5)` }, { transform: 'none' }], { duration: 380 / LOOP.rate, easing: 'cubic-bezier(.3,.8,.4,1)' }); }
  async function show(evs, gen) {
    const ok = () => { if (gen !== S.gen) throw GONE; };
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i], V = S.V, L = [e]; while (['slide', 'flee', 'ticket', 'tip', 'stay', 'fine'].includes(e.e) && evs[i + 1] && evs[i + 1].e === e.e && evs[i + 1].why === e.why) L.push(evs[++i]); if (S.first) FIRST.see(S, e);
      if (e.e === 'play') { V.stack.push(e.x); pile(); seats(); fly(e.x); SND.play('card'); if (e.s) { say(`${SAY.NAME[V.b[back(e.x)].who]} ${e.why === 'Hush' ? 'hides a plan' : e.down ? 'lays a hidden plan' : 'plans to ' + SAY.ACT[e.k].name.toLowerCase()}.`, false, back(e.x)); await wait(760); } else await wait(260); ok(); continue; }
      if (e.e === 'draw') { if (e.s) say(`${SAY.NAME[V.b[back(e)].who]} draws three cards.`, false, back(e)); else hand(); SND.play('card'); await wait(e.s ? 640 : 300); ok(); continue; }
      if (e.e === 'step') { SHOW.apply(V, e, S.G); if (mineB(e.b)) S.fast = false; clearPops(); LOOP.hurry = S.fast ? 5 : 1; if (S.mode !== 'run') { S.mode = 'run'; layout(); all(); say(S.first && S.first.st < 2 ? 'Now every plan runs, first card first.' : 'All plans are in. The pile runs!'); SND.play('round'); await wait(1300); ok(); } S.view.now(e.b); runCards(); seats(); say(SAY.event(L), false, e.b); await wait(mineB(e.b) ? 900 : 480); ok(); continue; }
      if (e.e === 'round') { clearPops(); S.view.now(-1); LOOP.hurry = 1; if (S.first) { await FIRST.round(S, e); ok(); } SHOW.apply(V, e, S.G); if (e.n > 1 && !S.first && !S.G.duel) { S.V = V; const N = SHOW.from(S.G), d = N.b[0].sum - S.had; say(d > 0 ? `This round you won ${d} crumbs.` : d < 0 ? `This round you lost ${-d} crumbs.` : 'No crumbs won for you this round.'); await wait(1500); ok(); } S.mode = 'plan'; settle(); S.had = S.V.b[0].sum; layout(); all(); const c = E.RC[e.card]; say(`Round ${e.n} of 5. ${e.first === 0 ? 'You go' : SAY.NAME[V.b.find(b => b.seat === e.first).who] + ' goes'} first.`); SND.play('round'); await wait(1300); ok(); continue; }
      if (e.e === 'over') { S.view.now(-1); settle(); await wait(500); ok(); continue; }
      const t = SAY.event(L); if (e.e === 'event') { S.view.now(-1); runCards(); say(t); SND.play('round'); await wait(1100); ok(); continue; }
      L.forEach(x => SHOW.apply(V, x, S.G)); if (t) say(t, false, e.b); SND.play(e.e); if (['pop', 'shove'].includes(e.e) === false) seats();
      if (['dash', 'climb', 'flee', 'slide', 'inspector', 'grab', 'pop', 'shove', 'drop', 'tin', 'nothing', 'tip', 'ticket', 'fine'].includes(e.e)) await Promise.all(L.map((x, j) => { if (x.e === 'ticket') pop(x.b, ART.S.ticket + 'dead card', mineB(x.b)); if (x.e === 'tip') pop(x.b, '+250'); return wait(j * 60).then(() => S.view.play(x, V)); })); ok();
      if (e.e === 'grab') pop(e.b, ART.S[e.k] + (e.k === 'bag' && !mineB(e.b) ? '+1' : '+' + S.G.tok[e.tok].v)); if (e.e === 'pop') pop(e.at, ART.S.cork + 'dead card', mineB(e.at)); if (e.e === 'drop' && mineB(e.b)) pop(e.b, ART.S[e.k] + '−' + S.G.tok[e.tok].v, 1); if (e.e === 'fine' && mineB(e.b)) pop(e.b, ART.S.bag + '−' + S.G.tok[e.tok].v, 1); if (e.e === 'snatch' && mineB(e.from)) pop(e.from, ART.S.bag + '−1', 1); if (e.e === 'snatch') pop(e.b, ART.S.bag + '+1'); seats(); const touch = [e.at, e.from, ...L.map(x => x.b)].some(i => S.V.b[i] && mineB(i)) && e.e !== 'dash' && e.e !== 'climb'; if (touch && ['pop', 'drop', 'ticket', 'fine', 'snatch'].includes(e.e)) hurt(); if (t) await wait(touch ? 1150 : 660); ok();
    }
  }
  function hurt() { const e = document.querySelector('.seat.me'); if (e) e.classList.add('hurt'); }
  function settle() { const N = SHOW.from(S.G), bad = SHOW.same(S.V, N); if (bad.length) { S.faults.push(bad.join()); S.V = N; SAY.set(N, i => mineB(i) && !S.G.duel); S.view.sync(N); } else { S.V = N; SAY.set(N, i => mineB(i) && !S.G.duel); } }
  async function play() {
    const gen = S.gen, ok = () => { if (gen !== S.gen) throw GONE; };
    try {
      await show(S.G.ev.splice(0).map(e => e), gen);
      while (S.G.phase !== 'over') {
        const s = E.toMove(S.G); let m; LOOP.hurry = 1; S.fast = false; if (S.G.phase === 'run') { if (S.mode !== 'run') { S.mode = 'run'; all(); } S.view.now(S.G.ask.b); }
        if (human(s)) { m = S.G.phase === 'run' ? await choose() : await myPlan(); ok(); } else { if (S.mode === 'plan') { all(); } m = CRAi.choose(E.view(S.G, s), S.level, S.G.rng ^ (S.G.at * 31 + S.G.step * 7 + S.G.round * 1009)); await wait(S.G.phase === 'plan' ? 160 : 30); ok(); }
        const x = m.a === 'play' ? { c: m.c, s, k: S.G.c[m.c].k, b: S.G.c[m.c].b } : null; E.act(S.G, s, m); save(); const evs = S.G.ev.splice(0); evs.forEach(e => { if (e.e === 'play') e.x = Object.assign(x, { t: e.t, down: e.down, seen: !e.down }); }); await show(evs, gen); ok(); if (S.mode === 'plan') hand();
      }
      S.view.now(-1); save(); if (S.first) { prefs.first = 1; keep(); } await wait(300); ok(); const won = S.V.b.map((b, i) => i).filter(i => S.G.result.winners.includes(S.V.b[i].seat)); say(won.some(mineB) ? 'You win!' : won.map(i => SAY.NAME[S.V.b[i].who]).join(' and ') + (won.length > 1 ? ' win!' : ' wins!')); S.view.light(won.map(fig => ({ fig }))); await S.view.cheer(won); ok(); S.view.light(null); await WIN.result(S); ok();
    } catch (e) { if (e !== GONE) { S.faults.push(String(e.stack || e)); throw e; } }
  }
  function open(G, o) { LOOP.clear(); S.gen++; Object.assign(S, { G, first: o.first || null, level: o.level, turn: null, asking: null, sel: null, faults: [], log: [], mode: G.phase === 'run' ? 'run' : 'plan' }); S.had = SHOW.from(G).b[0].sum; G.ev = G.ev || []; S.V = SHOW.from(G); if (G.phase === 'plan' && !G.at && G.ev.length) S.V.stack = []; SAY.set(S.V, i => mineB(i) && !G.duel); $('#marks').innerHTML = $('#marks').className = ''; S.view.after = null; S.built = ''; S.view.now(-1); say(' '); all(); layout(); all(); play(); }
  function start(o = {}) {
    const n = o.seats || prefs.seats, seed = o.seed || (Math.random() * 1e9) | 0, others = E.inner.shuffle({ rng: seed }, E.WHO.filter(w => w !== prefs.who)), who = o.who || [prefs.who, ...others].slice(0, n === 2 ? 4 : n);
    open(E.newGame({ seats: n, seed, who, expert: prefs.expert && n > 2, ...o.fix }), { first: o.first, level: o.level || prefs.level }); save();
  }
  const resume = () => { const s = saved(); if (!s) return; if (s.first && s.first.st < Math.min(3, s.G.round)) Object.assign(s.first, { st: Math.min(3, s.G.round), seen: {}, turns: 0 }); open(s.G, s); };
  function title() { LOOP.clear(); S.gen++; S.mode = 'title'; S.turn = S.asking = null; const s = saved(), G = s ? s.G : E.newGame({ seats: 4, seed: 5, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], cars: ['mail', 'fruit', 'tea', 'parlour'] }); S.G = G; S.V = SHOW.from(G); if (S.view) S.view.now(-1); $('#marks').innerHTML = $('#marks').className = ''; document.body.dataset.mode = 'title'; WIN.title(); if (S.view) layout(); }
  $('#stage').addEventListener('pointerdown', e => { if (S.mode === 'title') return; if (S.asking) return S.asking.near(e.clientX, e.clientY) || no(!document.querySelector('.tgt') ? 'Tap one of the yellow cards below.' : 'Tap where the lamps are lit.'); if (S.turn) return no('Plans come from your cards below.'); LOOP.hurry = 5; });
  $('#line').addEventListener('click', e => { if (e.target.id === 'fast') { S.fast = true; LOOP.hurry = 5; e.target.classList.add('on'); } });
  $('#pile').addEventListener('click', () => { if (S.V.stack.length) WIN.pile(); });
  $('#hand').addEventListener('pointerdown', () => { if (!S.turn && !S.asking) LOOP.hurry = 5; });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!S.view) return; layout(); if (S.mode !== 'title') { all(); if (S.asking) S.asking.draw(); } }, 180); });
  return { S, SEATS, save, prefs, keep, start, resume, saved, title, setView, redraw, layout, all, say, E, $ };
})();
