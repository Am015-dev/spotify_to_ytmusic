/* The table in play (global GAME): who may do what now, the hand, the pile, the run, the rivals. Rules only in engine.js, rivals only in ai.js. */
const GAME = (() => {
  const $ = s => document.querySelector(s), E = CREngine, KEY = 'crumb-robbery', Q = new URLSearchParams(location.search), FAST = +Q.get('rate') || 1;
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const prefs = Object.assign({ seats: 4, level: 'normal', who: 'quickpaw', expert: false, sound: true, pace: 1, first: 0 }, read(KEY + '-prefs')), keep = () => { write(KEY + '-prefs', prefs); LOOP.rate = prefs.pace * FAST; SND.set(prefs.sound); };
  const S = { G: null, V: null, view: null, mode: 'title', gen: 0, doer: null, sel: null, turn: null, asking: null, first: null, level: 'normal', faults: [], log: [], kept: new Set() }, ORDER = ['grab', 'dash', 'climb', 'pop', 'shove', 'whistle'];
  const SEATS = CR_SEATS;   // build.py: the numbers of seats whose train has its pictures
  if (!SEATS.includes(prefs.seats)) prefs.seats = 4;
  const human = s => s === 0 && !S.auto, G = () => S.G, mineB = i => S.G.b[i].seat === 0, wait = ms => LOOP.wait(ms), GONE = { gone: 1 };
  const save = () => write(KEY + '-save', S.G && S.G.phase !== 'over' ? { G: { ...S.G, ev: [] }, first: S.first, level: S.level } : null), saved = () => { const s = read(KEY + '-save'); return s && s.G && s.G.v === 1 && s.G.b && SEATS.includes(s.G.seats) ? s : null; };

  /* ---- the line, the labels ---- */
  function say(t, ask, who) { if (!t) return; const l = $('#line'); $('#say').innerHTML = (who === undefined ? '' : `<img alt="" src="${ART.src(S.V.b[who].who, 'stand')}">`) + `<span>${t}</span>` + (S.mode === 'run' && !ask && t.trim() ? '<button type="button" id="fast" aria-label="Faster until my next card">▸▸</button>' : ''); l.className = ask ? 'ask' : ''; l.style.setProperty('--c', who === undefined ? '' : ART.COL[S.V.b[who].who]); if (S.log[S.log.length - 1] !== t) S.log.push(t); }
  function no(t) { SND.play('no'); say(t, S.turn || S.asking); const l = $('#line'); l.classList.remove('no'); void l.offsetWidth; l.classList.add('no'); }
  function seats() {   // one plank: a face and the crumbs one can know. A bag counts 250 until its owner shows it: the "+ hidden" with a little bag
    const V = S.V, L = V.b, now = S.mode === 'plan' && S.doer !== null ? S.doer : S.mode === 'plan' && S.G.phase === 'plan' ? E.toMove(S.G) : S.mode === 'run' && V.stack[V.step] ? -2 : -1; $('#game').classList.toggle('many', L.length > 4);
    $('#seats').innerHTML = L.map((b, i) => { const m = b.seat === 0, on = now >= 0 ? b.seat === now : now === -2 && V.stack[V.step].b === i, worth = S.ended ? S.G.result.seats[b.seat].crumbs : m ? b.sum : b.n.bag * 250 + b.n.cherry * 500 + b.n.tin * 1000 + b.tip + (b.n.bag ? `<small class="more">+${ART.S.bag}<span class="w">hidden</span></small>` : ''); return `<button type="button" class="seat${m ? ' me' : ''}${on ? ' on' : ''}" data-b="${i}" style="--c:${ART.COL[b.who]}" aria-label="${SAY.NAME[b.who]}: ${b.n.bag} bags, ${b.n.cherry} cherries, ${b.n.tin} tins, ${b.corks} corks left"><span class="pic"><img alt="" src="${ART.src(b.who, 'face')}"></span><b>${m && !S.G.duel ? '<small>You</small>' : ''}${worth}</b></button>`; }).join('');
  }
  const back = x => S.V.b.findIndex(b => b.seat === x.s), colour = x => ART.COL[S.V.b[x.seen || x.s === 0 ? x.b : back(x)].who];
  const ticket = (x, cls = '') => `<div class="card ${cls}" style="--c:${colour(x)}">${x.seen || x.s === 0 ? ART.face(S.V.b[x.b].who, x.k) + `<b>${SAY.ACT[x.k].name}</b>` : '<span class="back">?</span>'}</div>`;
  const glide = (e, from, to, ms) => { if (!e || LOOP.still || !e.animate) return; const r = e.getBoundingClientRect(), at = f => f ? `translate(${f.x + f.width / 2 - r.x - r.width / 2}px,${f.y + f.height / 2 - r.y - r.height / 2}px) scale(${Math.max(.25, f.width / r.width)})` : 'none'; e.animate([{ transform: at(from) }, { transform: at(to) }], { duration: ms / LOOP.rate, easing: 'cubic-bezier(.2,.8,.3,1)', fill: to ? 'forwards' : 'none' }); }, rect = q => { const e = $(q); return e && e.getBoundingClientRect(); };
  function runCards(none) {   // the card that runs, large. All others: Menu, All plans so far
    const V = S.V, h = $('#hand'), x = none ? null : V.stack[V.step], k = V.round + '.' + V.step; h.className = 'run'; $('#foot').innerHTML = ''; h.innerHTML = x ? ticket(x, 'cur') : '';
    if (x && S.shown !== k) { S.shown = k; if (V.step) glide(h.firstChild, { x: rect('#hand .cur').x + 80, y: h.getBoundingClientRect().y + 20, width: 40, height: 60 }, null, 260); }
  }
  function groups() { const H = E.view(S.G, 0).p[0].hand, m = new Map(); for (const c of H) { const C = S.G.c[c], k = C.k + (C.s === undefined ? '' : C.b); m.has(k) ? m.get(k).L.push(c) : m.set(k, { key: k, k: C.k, b: C.s === undefined ? -1 : C.b, L: [c] }); } return [...m.values()].sort((a, b) => (a.b < 0) - (b.b < 0) || a.b - b.b || ORDER.indexOf(a.k) - ORDER.indexOf(b.k)); }
  function places(b, plans) {   // where raccoon b can stand after these plans, as far as one can know now
    const B = S.V.b[b], N = S.V.cars.length, key = ([c, u]) => c * 2 + (u ? 1 : 0), once = L => [...new Map(L.map(p => [key(p), p])).values()], go = (k, L) => once(L.flatMap(([c, u]) => k === 'climb' ? [[c, !u]] : k === 'dash' ? S.V.cars.concat(0).slice(0, N).map((_, i) => i).filter(i => i !== c && Math.abs(i - c) <= (u ? 3 : 1)).map(i => [i, u]) : [[c, u]])); return plans.reduce((L, k) => go(k, L), [[B.car, B.roof]]);
  }
  const loot = L => ['bag', 'cherry', 'tin'].filter(k => Object.entries(S.V.spot).some(([t, p]) => p !== 'side' && S.V.kind[t] === k && L.some(([c, u]) => p[0] === c && !!p[1] === !!u)));   // what lies there now
  const goods = L => loot(L).map(k => ART.S[k]).join('') || `<i>(no loot ${L.length > 1 ? 'near' : L[0][0] ? (L[0][1] ? 'on roof ' : 'in car ') + L[0][0] : L[0][1] ? 'on the engine' : 'in the engine'} yet)</i>`;
  function planned() {   // my plans in their order, below the cards; with a grab stands what lies there now
    const P = S.V.b.flatMap((b, i) => b.seat ? [] : S.V.stack.filter(x => x.s === 0 && x.b === i).map((x, j, a) => SAY.ACT[x.k].name + (x.k === 'grab' ? ' ' + goods(places(i, a.slice(0, j).map(y => y.k))) : ''))); return P.length ? `<span class="planned">Planned: ${P.map(t => `<span>${t}</span>`).join(', ')}</span>` : '';
  }
  function lead(g) {   // the card I hold: where it would lead, after the plans I have laid already
    const b = g.b, N = S.V.cars.length, mine = S.V.stack.filter(x => x.s === 0 && x.b === b), L = places(b, mine.map(x => x.k));
    if (g.k === 'whistle') return S.view.hint('cat', [S.V.insp - 1, S.V.insp + 1].filter(c => c >= 0 && c < N).map(c => [c, false]));
    if (g.k === 'dash' || g.k === 'climb') return S.view.hint(b, places(b, [...mine.map(x => x.k), g.k])); const o = (g.k === 'pop' || g.k === 'shove') && !mine.some(x => /dash|climb/.test(x.k)) ? E.options(S.G, b, g.k).opts || [] : []; S.view.hint(b, o.length ? [] : L, o.length ? [...new Set(o.map(x => x.b))].map(fig => ({ fig })) : true);
  }
  function hand() {   // only what can be laid; corks and tickets that clog the hand stand in my own window
    if (S.mode !== 'plan') return; if (S.hinted) { S.hinted = false; S.view.hint(0, null); } const h = $('#hand'), foot = $('#foot'), q = S.G.seq[S.G.at], keepNow = S.G.phase === 'keep', L = groups().filter(g => g.b >= 0), n = Math.min(3, S.G.expert ? 3 : S.G.p[0].deck.length); h.className = ''; h.innerHTML = foot.innerHTML = ''; if (!S.turn) return;
    if (S.sel) { const g = L.find(g => g.key === S.sel), w = g && S.G.b[g.b].who; h.className = 'pickone'; if (g && S.view && S.view.hint) { S.hinted = true; lead(g); }
      h.innerHTML = `<div class="info"><div class="card sel${g ? '' : ' deck'}" style="--c:${g ? ART.COL[w] : ''}">${g ? ART.face(w, g.k) : `<strong>+${n}</strong>`}</div><p><b>${g ? SAY.ACT[g.k].name : 'Draw'}</b>${g ? SAY.PLAN[g.k] : n ? 'Take new cards. You lay no plan now.' : 'No cards left. You just pass.'}</p></div><div class="lays"><button type="button" class="go" data-lay="1">${g ? 'Lay it' : 'Draw'}</button>${g && w === 'hush' && q.t === 0 && q.sign !== 'T' ? '<button type="button" class="go dark" data-lay="1" data-down="1">Lay hidden</button>' : ''}</div>`; foot.innerHTML = planned() + '<button type="button" class="quiet" data-back="1">Back</button>'; return; }
    const tip = S.first && S.first.tip;
    h.innerHTML = L.map(g => { const w = S.G.b[g.b].who, kept = keepNow && g.L.filter(c => S.kept.has(c)).length; return `<button type="button" class="card${kept ? ' keep' : keepNow ? ' off' : ''}${tip === g.k ? ' tip' : ''}" data-g="${g.key}" style="--c:${ART.COL[w]}">${ART.face(w, g.k)}${kept ? `<em>✓${g.L.length > 1 ? kept : ''}</em>` : g.L.length > 1 ? `<em>×${g.L.length}</em>` : ''}<b>${SAY.ACT[g.k].name}</b></button>`; }).join('');
    foot.innerHTML = planned() + (tip && L.length ? '' : keepNow ? '<button type="button" class="go" data-done="1">Done</button>' : `<button type="button" class="${L.length ? 'quiet' : 'go'}" data-draw="1">${n ? `Draw ${n} card${n > 1 ? 's' : ''} instead` : 'Pass'}</button>`);
  }
  function you() {   // "You" stays with my raccoon all the time, small, so that it hides no room; my plans stand below the cards
    document.querySelectorAll('.you').forEach(e => e.remove()); if (S.mode === 'title' || !S.view || !S.built) return; S.view.moved = () => { if (S.asking) S.asking.draw(); };
    const L = S.V.b.map((b, i) => { if (b.seat) return null; const e = document.createElement('span'); e.className = 'you'; e.innerHTML = '<span>You</span>'; e.style.setProperty('--c', ART.COL[b.who]); $('#marks').prepend(e); return [i, e, e.offsetWidth]; }).filter(Boolean);
    S.view.after = () => L.forEach(([i, e, w]) => { const p = S.view.fig(i); if (!p.low && p.y - e.offsetHeight < $('#plank').getBoundingClientRect().bottom + 6) p.low = true;   /* no room above the head: beside it */ const foot = p.low && (p.wall || (p.side > 0 ? p.x + p.h * .47 + w > innerWidth - 4 : p.x - p.h * .47 - w < 4)), x = foot ? p.x - w / 2 : p.low ? p.x + p.side * p.h * .47 - (p.side > 0 ? 0 : w) : p.x - w / 2, at = Math.max(4, Math.min(innerWidth - w - 4, x)); e.style.visibility = p.crowd ? 'hidden' : ''; e.classList.toggle('under', !!p.low && !foot); e.classList.toggle('beneath', !!foot); e.classList.toggle('left', p.low && !foot && p.side < 0); e.style.setProperty('--tip', p.x - at + 'px'); e.style.transform = foot ? `translate(${at}px,${p.y + p.h + 9}px)` : p.low ? `translate(${at}px,${p.y + p.h * .72}px) translate(0,-50%)` : `translate(${at}px,${p.y - 5}px) translate(0,-100%)`; }); S.view.after();
  }
  function all() { document.body.dataset.mode = S.mode; seats(); S.mode === 'run' ? runCards() : hand(); you(); }
  const clearPops = () => document.querySelectorAll('.pop').forEach(e => e.remove());   // a sign belongs to its own card
  function pop(i, html, loss, bare) { if (!mineB(i) && !bare) html = SAY.NAME[S.V.b[i].who] + ' ' + html; const p = S.view.fig(i), e = document.createElement('span'); e.className = 'pop' + (loss ? ' loss' : ''); e.innerHTML = html; e.style.left = Math.max(46, Math.min(innerWidth - 46, p.x)) + 'px'; e.style.top = p.y - 4 + 'px'; $('#marks').append(e); setTimeout(() => e.remove(), 1350); }

  /* ---- the view: the train on the shelf ---- */
  function layout() {
    if (!S.V) return; const t = S.mode === 'title', H = innerHeight, box = t ? [$('#title h1').getBoundingClientRect().bottom - 6, H - $('#title .acts').getBoundingClientRect().top] : [$('#plank').getBoundingClientRect().bottom + 14, H - $('#line').getBoundingClientRect().top + (H < 500 ? -2 : 20)];
    const k = [innerWidth, H, S.mode === 'title', S.V.cars.join(), S.V.b.map(b => b.who).join()].join('|'); if (k === S.built) return S.view.sync(S.V); S.built = k; S.view.build(S.V, box); LOOP.poke();
  }
  const redraw = () => { if (S.mode === 'title') return; you(); if (S.asking) S.asking.draw(); };   // the pictures have come: labels find their figures
  function setView(v) { if (S.view) S.view.close(); S.view = v; S.built = ''; LOOP.view(v); if (S.V) { layout(); all(); if (S.asking) S.asking.draw(); } }

  /* ---- my choices ---- */
  function lay(down) { const t = S.turn, g = groups().find(g => g.key === S.sel); if (!t || !g) return; S.turn = null; if (S.hinted) { S.hinted = false; S.view.hint(0, null); } S.from = document.querySelector('.card.sel').getBoundingClientRect(); S.sel = null; t({ a: 'play', c: g.L[0], ...(down ? { down: true } : {}) }); }
  function planLine() { const { seq, at } = S.G, q = seq[at], mine = seq.filter(x => x.s === 0), n = mine.indexOf(q), twice = q.sign === 'D' && mine.filter(x => x.t === q.t).indexOf(q); if (!groups().some(g => g.b >= 0)) return 'Draw cards: nothing left to lay.'; return q.sign === 'T' ? 'Pick a plan. Rivals cannot see it.' : twice === 0 ? 'Pick a plan. You go twice.' : twice === 1 ? 'Pick your second plan right away.' : !n ? 'Pick your first plan.' : n === mine.length - 1 ? 'Pick your last plan.' : 'Pick your next plan.'; }
  const myPlan = () => new Promise(res => { S.turn = res; S.sel = null; if (S.G.phase === 'keep') S.kept = new Set(groups().filter(g => g.b >= 0 && g.k !== 'whistle').flatMap(g => g.L)); const f = S.first && FIRST.turn(S); S.asked = S.G.phase === 'keep' ? 'Pick the plans you keep.' : f || planLine(); say(S.asked, true); all(); });
  function held() { const g = groups().find(g => g.key === S.sel); return g.k === 'dash' ? 'Lay it: pick the stop later.' : g.k === 'grab' && !loot(places(g.b, S.V.stack.filter(x => x.s === 0 && x.b === g.b).map(x => x.k))).length ? 'Expect nothing: no loot there now.' : 'Lay it, or go back.'; }
  $('#desk').addEventListener('click', e => {
    const c = e.target.closest('[data-g],[data-draw],[data-done],[data-lay],[data-back]'); if (!c || S.mode !== 'plan' || !S.turn) return; const d = c.dataset, end = m => { const t = S.turn; S.turn = null; S.sel = null; t(m); };
    if (d.done) return end({ a: 'keep', cards: [...S.kept] });
    if (S.G.phase === 'keep') { const g = groups().find(g => g.key === d.g), n = g.L.filter(c => S.kept.has(c)).length; g.L.forEach((c, i) => i < (n ? n - 1 : g.L.length) ? S.kept.add(c) : S.kept.delete(c)); SND.play('pick'); return hand(); }
    if (d.lay) return S.sel === 'deck' ? end({ a: 'draw' }) : lay(!!d.down);
    S.sel = d.back ? null : d.draw ? 'deck' : d.g; SND.play('pick'); say(d.back ? S.asked : d.draw ? 'Draw, or go back.' : held(), true); hand();
  });
  // drag a card up to the train: the same as two taps
  let drag = null; $('#hand').addEventListener('pointerdown', e => { const c = e.target.closest('[data-g]'); if (c && S.turn && S.G.phase === 'plan') drag = { y: e.clientY, x: e.clientX, g: c.dataset.g, c }; });
  addEventListener('pointermove', e => { if (drag && drag.y - e.clientY > 12) { drag.on = true; drag.c.style.transition = 'none'; drag.c.style.zIndex = 9; drag.c.style.transform = `translate(${e.clientX - drag.x}px,${e.clientY - drag.y}px)`; } });
  addEventListener('pointerup', e => { const d = drag; drag = null; if (!d || !d.on) return; if (d.y - e.clientY > 60 && S.turn) { const stop = v => { v.stopPropagation(); v.preventDefault(); }; $('#hand').addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => $('#hand').removeEventListener('click', stop, true), 60); S.sel = d.g; hand(); lay(false); } else hand(); }); addEventListener('pointercancel', () => { if (drag) { drag = null; hand(); } });

  const tight = D => { const p = D.map(i => S.view.fig(i)); return p.some((a, i) => p.some((b, j) => j > i && Math.abs(a.x - b.x) < Math.max(46, a.h * .85) && Math.abs(a.y - b.y) < 46)); };   // too near for a finger: portraits below instead
  async function choose() {   // one question after the other until one way is left; each answer is a touch on the train
    const { b, k, opts } = S.G.ask, B = i => S.V.b[i], v = E.view(S.G, 0), tag = t => { const T = v.tok[t]; return T.k + (T.v || ''); }, val = { tok: o => tag(o.tok), b: o => o.b, drop: o => o.drop, keep: o => !!o.keep, car: o => o.car }; let L = opts.map((o, i) => ({ o, i }));
    for (const key of ['b', 'drop', 'keep', 'car', 'tok']) {
      const D = [...new Set(L.filter(x => x.o[key] !== undefined || key === 'keep' && k === 'shove').map(x => val[key](x.o)))]; if (D.length < 2) continue; const vic = L[0].o.b, nm = i => SAY.NAME[B(i).who];
      const text = key === 'b' ? (k === 'pop' ? 'Pick who gets your cork.' : 'Pick who you shove.') : key === 'drop' ? `Pick what ${nm(vic)} drops.` : key === 'keep' ? 'Keep the bag, or drop it?' : key === 'tok' ? 'Pick what you grab.' : k === 'shove' ? `Pick where ${nm(vic)} lands.` : k === 'whistle' ? 'Pick the Inspector\'s next car.' : B(b).roof ? 'Pick the roof you run to.' : 'Pick the car you run to.';
      const got = await new Promise(res => {
        const near = (x, y) => { const T = key === 'b' ? D.map(d => [d, S.view.fig(d)]).map(([d, p]) => [d, p.x, p.y + p.h / 2]) : key === 'tok' ? L.map(l => [tag(l.o.tok), ...S.view.loot(l.o.tok)]) : [], n = T.map(t => [Math.hypot(t[1] - x, t[2] - y), t[0]]).sort((a, b) => a[0] - b[0])[0]; return n && n[0] < 48 ? (res(n[1]), true) : false; };   // the thing itself can be touched too
        $('#marks').classList.add('asking'); S.view.light(key === 'car' ? D.map(car => ({ car, up: k === 'whistle' ? false : k === 'shove' ? B(vic).roof : B(b).roof })) : key === 'b' ? D.map(fig => ({ fig })) : key === 'tok' ? [{ car: B(b).car, up: B(b).roof }] : [{ fig: vic === undefined ? b : vic }]);
        S.asking = { near, draw() {
          const M = $('#marks'); M.querySelectorAll('.tgt').forEach(e => e.remove()); const put = (cls, r, d, label, name) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'tgt ' + cls; const low = $('#desk').getBoundingClientRect().top + 16, y = Math.min(r.y, low - 44);   /* the answer ends above the desk: under it, it could not be touched */ e.style.cssText = `left:${r.x}px;top:${y}px;width:${r.w}px;height:${Math.max(44, Math.min(r.h, low - y))}px`; e.innerHTML = label ? `<span>${label}</span>` : ''; e.setAttribute('aria-label', name || label); e.onclick = () => res(d); M.append(e); };
          if (key === 'car') { const up = k === 'whistle' ? false : k === 'shove' ? B(vic).roof : B(b).roof; const nmc = c => c ? (up ? 'Roof ' : 'Car ') + c : 'Engine', far = D.some(c => S.view.place(c, up).y < $('#line').getBoundingClientRect().top - 300); D.forEach(c => put(up ? 'up' : '', S.view.place(c, up), c, nmc(c), up ? 'roof ' + c : 'car ' + c)); if (far) { const h = $('#hand'); h.className = 'picks'; h.innerHTML = ''; D.slice().sort((a, b) => a - b).forEach(c => { const e = document.createElement('button'); e.type = 'button'; e.className = 'pick'; e.innerHTML = `<b class="num">${nmc(c)}</b>`; e.onclick = () => res(c); h.append(e); }); } }
          else if (key === 'b' && !tight(D)) D.forEach(i => { const p = S.view.fig(i), w = Math.max(46, p.h * .85); put('who', { x: p.x - w / 2, y: p.y - 3, w, h: Math.max(46, p.h + 6) }, i, nm(i)); });
          else { const h = $('#hand'); h.className = 'picks'; h.innerHTML = ''; D.forEach(d => { const e = document.createElement('button'), kd = key === 'keep' ? 'bag' : String(d).replace(/\d+/, ''), n = String(d).replace(/\D+/, ''); e.type = 'button'; e.className = 'pick'; e.innerHTML = key === 'keep' ? (d ? `<img alt="" src="${ART.src(B(b).who, 'grab')}"><span>Keep it</span>` : ART.loot('bag').replace('class="loot"', 'class="loot fall"') + '<span>Let it fall</span>') : key === 'b' ? `<img alt="" src="${ART.src(B(d).who, 'stand')}"><span>${nm(d)}</span>` : ART.loot(kd) + `<span>${key === 'keep' ? (d ? 'Keep it' : 'Let it fall') : { bag: 'Bag', cherry: 'Cherry', tin: 'Cake Tin' }[kd] + ' ' + (n || { bag: '250 to 500', cherry: 500, tin: 1000 }[kd])}</span>`; e.onclick = () => res(d); h.append(e); }); }
        } }; S.asking.draw(); say(text, true, b);
      });
      S.asking = null; S.view.light(null); $('#marks').classList.remove('asking'); $('#marks').querySelectorAll('.tgt').forEach(e => e.remove()); runCards(); SND.play('pick'); L = L.filter(x => val[key](x.o) === got);
    }
    return { a: 'choose', i: L[0].i };
  }

  /* ---- everything that happens ---- */
  async function laid(x, ok) {   // a plan is seen on its way: from its owner to the middle, then to the raccoon that will do it. Mine starts where I touched it
    const h = $('#hand'), mine = x.s === 0; h.className = 'one'; h.innerHTML = ticket(x); $('#foot').innerHTML = ''; const e = h.firstChild; if (mine) { glide(e, S.from, null, 160); S.from = null; await wait(160); } else { glide(e, rect(`[data-b="${back(x)}"] .pic`), null, 340); await wait(860); } ok(); const p = S.view.fig(x.seen || mine ? x.b : back(x)); glide(e, null, { x: p.x - 12, y: p.y, width: 24, height: p.h }, 300); await wait(280); ok(); h.innerHTML = ''; you();
  }
  async function show(evs, gen) {
    const ok = () => { if (gen !== S.gen) throw GONE; };
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i], V = S.V, L = [e]; while (['slide', 'flee', 'ticket', 'tip', 'stay', 'fine'].includes(e.e) && evs[i + 1] && evs[i + 1].e === e.e && evs[i + 1].why === e.why) L.push(evs[++i]); if (S.first) FIRST.see(S, e);
      if (e.e === 'play') { V.stack.push(e.x); S.doer = e.s; seats(); SND.play('card'); if (e.s) { const n = SAY.NAME[V.b[back(e.x)].who]; say(e.down || e.why === 'Hush' ? `Watch: ${n} hides a plan.` : `Watch: ${n} plans to ${SAY.ACT[e.k].name.toLowerCase()}.`, false, back(e.x)); } else say('Keep this plan for later.'); await laid(e.x, ok); S.doer = null; continue; }
      if (e.e === 'draw') { const h = $('#hand'); S.doer = e.s; seats(); say(e.s ? `Watch ${SAY.NAME[V.b[back(e)].who]} draw cards.` : 'Take your new cards.', false, back(e)); h.className = 'one'; h.innerHTML = '<div class="card deck"><strong>+3</strong><b>Draw</b></div>'; $('#foot').innerHTML = ''; glide(h.firstChild, null, rect(`[data-b="${back(e)}"] .pic`), 520); SND.play('card'); await wait(e.s ? 640 : 520); ok(); S.doer = null; h.innerHTML = ''; continue; }
      if (e.e === 'step') { SHOW.apply(V, e, S.G); if (mineB(e.b)) S.fast = false; clearPops(); LOOP.hurry = S.fast ? 5 : 1; if (S.mode !== 'run') { S.mode = 'run'; layout(); all(); say('Watch the plans run, one by one.'); SND.play('round'); await wait(1300); ok(); } S.view.now(e.b); runCards(); seats(); say(SAY.event(L), false, e.b); await wait(mineB(e.b) ? 900 : 480); ok(); continue; }
      if (e.e === 'round') { clearPops(); S.view.now(-1); LOOP.hurry = 1; if (S.first) { say(' '); runCards(true); await FIRST.round(S, e); ok(); } SHOW.apply(V, e, S.G); if (e.n > 1 && !S.first && !S.G.duel) { S.V = V; const N = SHOW.from(S.G), d = N.b[0].sum - S.had; say(d > 0 ? `Count your haul: ${d} crumbs more.` : d < 0 ? `Count your loss: ${-d} crumbs.` : 'Go on: no crumbs this round.'); await wait(1500); ok(); } S.mode = 'plan'; settle(); S.had = S.V.b[0].sum; layout(); all(); const c = E.RC[e.card]; say(`Start round ${e.n} of 5.`); SND.play('round'); await wait(1000); ok(); if (c.event) { say(SAY.AFTER[c.event]); await wait(1800); ok(); } continue; }
      if (e.e === 'over') { S.view.now(-1); settle(); await wait(500); ok(); continue; }
      const t = SAY.event(L); if (e.e === 'event') { S.view.now(-1); runCards(true); say(t); SND.play('round'); await wait(1100); ok(); continue; }
      L.forEach(x => SHOW.apply(V, x, S.G)); if (t) say(t, false, e.b); SND.play(e.e); if (['pop', 'shove'].includes(e.e) === false) seats();
      if (['dash', 'climb', 'flee', 'slide', 'inspector', 'grab', 'pop', 'shove', 'drop', 'tin', 'nothing', 'tip', 'ticket', 'fine'].includes(e.e)) await Promise.all(L.map((x, j) => { if (x.e === 'ticket') pop(x.b, ART.S.ticket, mineB(x.b), L.length > 1); if (x.e === 'tip') pop(x.b, '+250', 0, L.length > 1); return wait(j * 60).then(() => S.view.play(x, V)); })); ok();
      if (e.e === 'grab') pop(e.b, ART.S[e.k] + (e.k === 'bag' && !mineB(e.b) ? '+1' : '+' + S.G.tok[e.tok].v)); if (e.e === 'pop') pop(e.at, ART.S.cork, mineB(e.at)); if (e.e === 'drop' && mineB(e.b)) pop(e.b, ART.S[e.k] + '−' + S.G.tok[e.tok].v, 1); if (e.e === 'fine' && mineB(e.b)) pop(e.b, ART.S.bag + '−' + S.G.tok[e.tok].v, 1); if (e.e === 'snatch' && mineB(e.from)) pop(e.from, ART.S.bag + '−1', 1); if (e.e === 'snatch') pop(e.b, ART.S.bag + '+1'); seats(); const touch = [e.at, e.from, ...L.map(x => x.b)].some(i => S.V.b[i] && mineB(i)) && e.e !== 'dash' && e.e !== 'climb'; if (touch && ['pop', 'drop', 'ticket', 'fine', 'snatch'].includes(e.e)) hurt(); if (t) await wait(touch ? 1150 : 660); ok();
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
      S.view.now(-1); clearPops(); save(); if (S.first) { prefs.first = 1; keep(); } await wait(300); ok(); const won = S.V.b.map((b, i) => i).filter(i => S.G.result.winners.includes(S.V.b[i].seat)); runCards(true); say(won.some(mineB) ? 'Cheer: you win!' : `Cheer for ${won.map(i => SAY.NAME[S.V.b[i].who]).join(' and ')}!`); S.view.light(won.map(fig => ({ fig }))); await S.view.cheer(won); ok(); S.view.light(null); S.ended = !S.G.duel; seats(); say(' '); await WIN.result(S); ok();
    } catch (e) { if (e !== GONE) { S.faults.push(String(e.stack || e)); throw e; } }
  }
  function open(G, o) { LOOP.clear(); S.gen++; Object.assign(S, { G, ended: false, doer: null, first: o.first || null, level: o.level, turn: null, asking: null, sel: null, faults: [], log: [], mode: G.phase === 'run' ? 'run' : 'plan' }); S.had = SHOW.from(G).b[0].sum; G.ev = G.ev || []; S.V = SHOW.from(G); if (G.phase === 'plan' && !G.at && G.ev.length) S.V.stack = []; SAY.set(S.V, i => mineB(i) && !G.duel); $('#marks').innerHTML = $('#marks').className = ''; S.view.after = null; S.built = S.shown = ''; S.view.now(-1); say(' '); all(); layout(); all(); play(); }
  function start(o = {}) {
    const n = o.seats || prefs.seats, seed = o.seed || (Math.random() * 1e9) | 0, others = E.inner.shuffle({ rng: seed }, E.WHO.filter(w => w !== prefs.who)), who = o.who || [prefs.who, ...others].slice(0, n === 2 ? 4 : n);
    open(E.newGame({ seats: n, seed, who, expert: prefs.expert && n > 2, ...o.fix }), { first: o.first, level: o.level || prefs.level }); save();
  }
  const resume = () => { const s = saved(); if (!s) return; if (s.first && s.first.st < Math.min(3, s.G.round)) Object.assign(s.first, { st: Math.min(3, s.G.round), seen: {}, turns: 0 }); open(s.G, s); };
  function title() { LOOP.clear(); S.gen++; S.mode = 'title'; S.turn = S.asking = null; const s = saved(), G = s ? s.G : E.newGame({ seats: 4, seed: 5, who: ['quickpaw', 'ledger', 'dimple', 'upshot'], cars: ['mail', 'fruit', 'tea', 'parlour'] }); S.G = G; S.V = SHOW.from(G); if (S.view) S.view.now(-1); $('#marks').innerHTML = $('#marks').className = ''; document.body.dataset.mode = 'title'; WIN.title(); if (S.view) layout(); }
  $('#stage').addEventListener('pointerdown', e => { if (S.mode === 'title') return; if (S.asking) return S.asking.near(e.clientX, e.clientY) || no(!document.querySelector('.tgt') ? 'Pick a yellow card below.' : 'Tap where the lamps are lit.'); if (S.turn) return no(!S.sel ? 'Pick from your cards below.' : S.sel === 'deck' ? 'Draw, or go back.' : held()); LOOP.hurry = 5; });
  $('#line').addEventListener('click', e => { if (e.target.id === 'fast') { S.fast = true; LOOP.hurry = 5; e.target.classList.add('on'); } });
  $('#hand').addEventListener('pointerdown', () => { if (!S.turn && !S.asking) LOOP.hurry = 5; });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!S.view) return; layout(); if (S.mode !== 'title') { all(); if (S.asking) S.asking.draw(); } }, 180); });
  return { S, SEATS, save, prefs, keep, start, resume, saved, title, setView, redraw, layout, all, say, E, $ };
})();
