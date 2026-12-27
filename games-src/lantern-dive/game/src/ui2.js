// ===================== part 2: the deep-sea table (seats, trick, job pool, hand, action tray) =====================
// Play happens on the table: divers sit around it with their job tokens, the trick lies in the middle, your hand is along the bottom.
// There is no text panel: one short status line (8 words or fewer) in the top bar, glows on what can be tapped, badges on the seats.
const isPh = () => document.documentElement.classList.contains('ph');
function actorSeat() {
  if (!G || G.phase === 'over') return -1;
  switch (G.phase) {
    case 'assign': return G.as.actor;
    case 'distress': return G.cap;
    case 'predict': { const t = G.tasks.find(t => TASKS[t.id].k === 'pred' && t.pn < 0); return t ? t.owner : -1; }
    case 'signal': return G.sig.actor;
    case 'play': return G.trick ? G.trick.turn : -1;
  }
  return -1;
}
// ---- sizes: hand card width (CSS variable); the table's own geometry comes from tableGeo() once the hand has its height ----
function layoutVars() {
  const bd = $('#bd'); if (!bd) return; const W = bd.clientWidth || 360, H = bd.clientHeight || 600, ph = isPh(), vw = GXV.now(), land = ph && vw.w > vw.h;
  let hw = ph ? (land ? Math.max(44, Math.min(48, Math.round(H * .13))) : Math.max(48, Math.min(64, Math.round(H * .1)))) : Math.max(60, Math.min(150, Math.round(H * (W >= 1000 ? .19 : .125))));
  const short = ph && !land && vw.h < 640; document.documentElement.classList.toggle('ph-short', short); if (short) hw = 50;   // 50 x 70: 10 cards still fit one row (pitch 33 >= 32); more cards go to two rows
  bd.classList.toggle('side', W > H * 1.45);
  document.documentElement.style.setProperty('--hw', hw + 'px');
  if (KIT.ART.table && !document.documentElement.style.getPropertyValue('--tableimg')) document.documentElement.style.setProperty('--tableimg', 'url("' + KIT.ART.table + '")');
}
// ---- the bar: dive name, flare, clock; the status line sits next to it ----
function renderBar() {
  const bs = $('#barstat'); if (!bs) return; bs.innerHTML = '';
  if (G && UI.started) {
    bs.append(h('span', diveLabel() + (UI.mode === 'descent' ? '' : campOn() ? ' · try ' + (G.att - (G.free || 0)) + ' of ' + campTanks() : ' · attempt ' + (G.att - (G.free || 0)))));
    if (G.distress) bs.append(h('span', { html: KIT.flareSVG({ size: 20, on: true }), title: 'The flare is lit' }));
    if (G.clock) { const t = h('span.tm' + (UI.clockLeft != null && UI.clockLeft < 20 ? '.low' : ''), clockText()); t.id = 'clk'; bs.append(t); }
  }
  placePrompt();
}
function clockText() { const s = Math.max(0, Math.round(UI.clockLeft != null ? UI.clockLeft : (G ? G.clock : 0))); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function placePrompt() { const bp = $('#barprompt'), pr = $('#prompt'); if (bp && pr && pr.parentNode !== bp) bp.appendChild(pr); }
// ---- job tokens ----
const TICK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5L9.5 18L20 6"/></svg>', CROSS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round"><path d="M6 6L18 18M18 6L6 18"/></svg>';
function jobChip(i, o) {
  o = o || {}; const st = jobSt(i), d = jobDef(i);
  // chips on another diver's seat are plain tokens (the seat is the tap target); only your own chips are buttons
  const cls = '.jc' + (st > 0 ? '.ok' : st < 0 ? '.bad' : '') + (o.me ? '.me' : '') + (o.opp ? '.opp' : '');
  const lab = { 'aria-label': jobShort(i) + (st > 0 ? ', done' : st < 0 ? ', failed' : ', open'), 'data-job': i };
  const b = o.opp ? h('span' + cls, lab) : h('button' + cls, Object.assign({ type: 'button', 'data-a': 'job', 'data-i': i }, lab));
  const sm = h('span.sm'); if (st > 0) sm.innerHTML = TICK_SVG; else if (st < 0) sm.innerHTML = CROSS_SVG; else sm.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.4" fill="#fff" stroke="none"/></svg>';
  b.append(sm, h('span.t', jobShort(i)));
  if (o.me) { const df = h('span.df'); for (let k = 0; k < jobDiff(i); k++) df.append(h('i')); b.append(df); }
  if (st !== 0) {   // a stamp lands on the token the first time it shows
    UI.stampSeen = UI.stampSeen || {}; const k = G.seed + ':' + G.att + ':' + i + ':' + st, nw = !UI.stampSeen[k]; UI.stampSeen[k] = 1;
    b.append(h('span.stamp' + (st > 0 ? '.ok' : '.bad') + (nw ? '.new' : ''), { html: st > 0 ? TICK_SVG : CROSS_SVG, 'aria-hidden': 'true' }));
  }
  return b;
}
// ---- the divers (and the drone) ----
function pingTok(s, size) {
  const p = G.players[s]; if (p.helper) return null;
  if (G.comm === 'none') return h('span.tok', { html: KIT.pingSVG({ size, spent: true }), title: 'No signals in this dive' });
  if (G.comm === 'narc') return null;
  return h('span.tok', { html: KIT.pingSVG({ size, spent: !!p.pingUsed }), title: p.pingUsed ? 'Signal used' : 'Signal ready' });
}
function shownEl(s) {
  const sh = shownBy(s); if (!sh.length) return null;
  const w = h('span.shownw', { style: 'display:flex;gap:3px' });
  sh.slice(0, 2).forEach(p => w.append(h('span.spill', { style: 'background:' + D.suits[suitOf(p.c)].c + ';color:' + (suitOf(p.c) === 3 || suitOf(p.c) === 4 ? '#1b1405' : '#fff'), title: cname(p.c) + (p.k === 'high' ? ' (their highest)' : p.k === 'low' ? ' (their lowest)' : p.k === 'only' ? ' (their only one)' : '') }, String(valOf(p.c)) + (p.k === 'high' ? ' high' : p.k === 'low' ? ' low' : p.k === 'only' ? ' only' : ''))));
  return w;
}
// what a diver holds, as things on the table: a fan of card backs and a pile of won tricks, each with its number
// the reminder card: it stands in the hand of a diver whose shown card lies on the table
const remEl = (w) => h('span.remc', { title: 'Reminder card: the shown card is on the table', html: KIT.reminderSVG({ w }) });
const fanEl = n => h('span.bdg.n', { title: n + (n === 1 ? ' card left' : ' cards left') }, ...Array.from({ length: Math.min(5, n) }, (_, i, a) => h('i', { style: 'transform:rotate(' + ((i - (Math.min(5, n) - 1) / 2) * 9) + 'deg)' })), h('b', String(n)));
const pileEl = n => h('span.bdg.t' + (n ? '' : '.none'), { title: n + (n === 1 ? ' trick won' : ' tricks won') }, h('i'), h('b', String(n)));
// who may be voted for / is still deciding, shown on the seats instead of a roster
function seatMarks() {
  const m = { vote: new Set(), pend: new Set(), ready: new Set() };
  if (!G || G.phase === 'over') return m;
  const v = viewSeat();
  if (G.phase === 'assign' && G.as.mode === 'vote' && iMustAct() && !UI.busy) myMoves().forEach(x => { if (x.t === 'vote') m.vote.add(x.f); });
  if (G.phase === 'pass') { const pend = new Set(LD.pending(G)); G.players.forEach(p => { if (p.helper) return; (pend.has(p.seat) ? m.pend : m.ready).add(p.seat); }); }
  return m;
}
function seatEl(s, act, mk) {
  const p = G.players[s]; if (p.helper) return droneEl(s, act, mk);
  const won = tricksWon()[s], cm = s === G.cap, vote = mk.vote.has(s);
  const b = h('button.seat' + (act === s ? '.act' : '') + (vote ? '.glow' : '') + (mk.pend.has(s) ? '.pend' : '') + (mk.ready.has(s) && G.phase === 'pass' ? '.rdy' : ''), { type: 'button', 'data-a': 'seat', 'data-seat': s, 'aria-label': p.name + (cm ? ', Captain' : '') + ', ' + p.hand.length + ' cards' });
  const av = h('span.av', { 'data-key': 'seat' + s }, h('span.face', { html: avatarS(s, 80) })); if (cm) av.append(h('span.cm', { html: cmdHTML(20), title: 'Captain' }));
  const t = !p.pingUsed && G.comm !== 'none' ? pingTok(s, 18) : null; if (t) { t.classList.add('pk'); av.append(t); }   // seats show only a ready token (green, as on your own 'Signal ready' pill); a spent one disappears
  const sh = shownEl(s); if (sh) av.append(h('span.pg', sh));
  b.append(av, h('span.nm', p.name), h('span.st', fanEl(p.hand.length), LD.reminder(G, s) ? remEl(14) : null, pileEl(won)));
  const js = jobs(s), jb = h('span.jobs'); tight = UI.seatH && UI.seatH.tight && js.length > 1, most = tight ? 0 : 2; js.slice(0, most).forEach(i => jb.append(jobChip(i, { opp: 1 }))); if (js.length > most) jb.append(h('span.jc.more', tight ? js.length + ' jobs' : '+' + (js.length - 2)));   // tight: a small phone full of jobs; a tap on the seat shows them
  b.append(jb); return b;
}
function droneEl(s, act, mk) {
  const p = G.players[s], v = viewSeat();
  const b = h('div.seat.drone' + (act === s ? '.act' : ''), { 'data-seat': s });
  const av = h('span.av', { 'data-key': 'seat' + s }, h('span.face', { html: avatarS(s, 80) }));
  const top = h('span.top', av, h('span.who', h('span.nm', p.name), h('span.st', fanEl(p.hand.length), pileEl(tricksWon()[s]))));
  const js = jobs(s); const jb = h('span.jobs.dj');
  js.slice(0, 3).forEach(i => jb.append(jobChip(i, { opp: 1 }))); if (js.length > 3) jb.append(h('span.jc.more', '+' + (js.length - 3)));
  b.append(h('div.dhead', h('button.dseat', { type: 'button', 'data-a': 'seat', 'data-seat': s, 'aria-label': 'Drone ' + p.name }, top), jb));
  const row = h('div.drow');
  const myTurn = G.phase === 'play' && G.trick.turn === s && G.cap === v && !UI.fz;
  const legal = myTurn ? LD.playable(G, s) : [];
  (p.stacks || []).forEach(st => {
    const top2 = st[0], hasBot = st[1] !== -1;
    const w = h('div.dstack', h('div.dbk' + (hasBot ? '' : '.none')));
    if (top2 >= 0) {
      const can = legal.includes(top2);
      const c = h('button.dc' + (can ? '.can.glow' : (myTurn ? '.dim' : '')) + (UI.sel === top2 ? '.sel' : ''), { type: 'button', 'data-a': 'dcard', 'data-id': top2, 'aria-label': cname(top2) + (can ? ', playable' : '') });
      c.append(cardN(top2, 46)); w.append(c);
    }
    row.append(w);
  });
  b.append(row); return b;
}
// ---- the table's geometry: the crew along the far edge, one named place per diver on the mat, yours nearest you ----
// Two rows when the cards stay readable (the crew's places in front of their seats, yours below them), else one row with yours in the middle.
// Beside your own place are two pockets: left = colour led and last trick, right = buttons. Nothing is ever laid over a place.
function tableGeo() {
  const T = $('#table'), bd = $('#bd'); if (!T) return null;
  const W = T.clientWidth || 360, H = T.clientHeight || 400, n = G.np, k = n - 1, ph = isPh(), wide = W >= 1000, flat = W > H * 1.9 && H < 420, low = wide && !flat && H < 600, short = document.documentElement.classList.contains('ph-short');
  const drone = G.players.findIndex(p => p.helper), from = Math.max(0, viewSeat()), list = seatsClockwise(from), dIdx = list.indexOf(drone);
  const boss = !!(G.boss && G.phase !== 'assign'), y0 = (flat ? 2 : 6) + (boss ? 40 : 0) + (oneRule() ? (wide ? 44 : 60) : 0), small = flat || short;
  const TW = wide ? Math.min(Math.round(W * .94), 1640) : W;   // the wooden table's width (#tbl)
  const dw = Math.max(30, Math.min(small ? 38 : (ph ? 46 : 58), Math.floor((wide ? 520 : W - 16) / 7) - 4)), droneW = Math.min(W - 8, dw * 7 + 60), dh = (wide ? 66 : 58) + Math.round(dw * 1.4) + 14;
  const stack = dIdx >= 0 && !wide && !flat;      // a phone with the drone: its rows lie across the top, the other diver sits beside the mat
  const sp = Math.min(TW / k, wide ? (dIdx >= 0 ? 620 : 350) : 1e9), seatW = Math.floor(Math.min(stack ? 104 : sp - 6, wide ? 300 : 190));
  const key = [G.seed, G.att, W, H, G.phase === 'assign' ? 'a' : 'p', from, short].join(':'); if (!UI.seatH || UI.seatH.key !== key) UI.seatH = { key, h: 0 };
  const seatH = UI.seatH.h || (small ? 56 : low ? 90 : wide ? 150 : 104);
  const arc = small ? 0 : (low ? 24 : wide ? 70 : 22), drop = x => { const d = Math.min(1, Math.abs(x - W / 2) / (TW / 2)); return Math.round(arc * (1 - Math.sqrt(1 - d * d)) / .4); };
  const seatX = list.map((s, i) => W / 2 + (i - (k - 1) / 2) * sp), seatY = seatX.map(x => y0 + (stack ? 0 : Math.min(arc, drop(x))));
  const lab = wide ? 30 : 22, gap = wide ? 14 : 6, top = Math.round((stack ? y0 + dh : Math.max(...seatY) + Math.max(seatH, dIdx >= 0 ? dh : 0)) + (wide ? 14 : 8)), zoneH = Math.max(80, H - top - (wide ? 12 : 4));
  const x0 = stack ? seatW + 8 : (W - TW) / 2, x1 = W - (W - TW) / 2, zw = x1 - x0, cx = (x0 + x1) / 2, cwMax = wide ? 170 : 112;
  const strip = flat ? 0 : (wide ? 60 : 50), one = Math.floor(Math.min(cwMax, (zoneH - lab - strip - 6) / 1.4, (zw - (flat ? 300 : 12)) / n - (wide ? 40 : 8)));
  const two = Math.floor(Math.min(cwMax, (zoneH - 2 * lab - gap - (wide ? 40 : 20)) / 2 / 1.4, sp - 10));
  const rows2 = !stack && !flat && (k >= 3 ? two >= 42 || two >= one : two >= one * .8), cw = Math.max(30, rows2 ? two : one), ch = Math.round(cw * 1.4);
  const slots = [], pockets = {}; let mat;
  if (rows2) {
    const px = sp, pad = wide ? 20 : 10, free = Math.max(0, zoneH - 2 * (ch + lab) - gap - 2 * pad), y1 = Math.round(top + pad + free * .3 + ch / 2), y2 = Math.round(y1 + ch + lab + gap + free * .3);
    slots.push([Math.round(W / 2), y2]); list.forEach((s, i) => slots.push([Math.round(W / 2 + (i - (k - 1) / 2) * px), y1]));
    const half = Math.max((k - 1) / 2 * px + cw / 2 + 26, wide ? cw / 2 + 300 : 0), l = Math.max(x0 + 5, W / 2 - half), r = Math.min(x1 - 5, W / 2 + half);
    mat = { x: l, y: y1 - ch / 2 - pad, w: r - l, h: y2 - y1 + ch + lab + 2 * pad };
    const py = y2 - ch / 2, a = l + 8, b = W / 2 - cw / 2 - 8; pockets.l = { x: a, y: py, w: b - a, h: ch + lab }; pockets.r = { x: W / 2 + cw / 2 + 8, y: py, w: r - 8 - (W / 2 + cw / 2 + 8), h: ch + lab };
  } else {
    const order = Array.from({ length: n }, (_, i) => i), mid = Math.floor(k / 2), g = Math.min(wide ? cw + 60 : cw + 14, (zw - (flat ? 300 : 8)) / n), y = Math.round(top + 4 + ch / 2 + Math.max(0, zoneH - ch - lab - strip - 6) * .35);
    order.splice(0, 1); order.splice(mid, 0, 0); order.forEach((rel, i) => { slots[rel] = [Math.round(cx + (i - (n - 1) / 2) * g), y]; });
    const half = Math.min(zw / 2 - 5, Math.max(n * g / 2 + (flat ? 146 : 14), 104)); mat = { x: cx - half, y: y - ch / 2 - 8, w: 2 * half, h: ch + lab + strip + 12 };
    const rowL = cx - n * g / 2, rowR = cx + n * g / 2;
    if (flat) { pockets.l = { x: mat.x + 6, y: y - ch / 2, w: rowL - mat.x - 10, h: ch + lab }; pockets.r = { x: rowR + 4, y: y - ch / 2, w: mat.x + mat.w - rowR - 10, h: ch + lab }; }
    else { const sy = y + ch / 2 + lab + 2; pockets.l = { x: mat.x + 8, y: sy, w: mat.w * .5 - 12, h: strip - 4 }; pockets.r = { x: mat.x + mat.w * .5, y: sy, w: mat.w * .5 - 8, h: strip - 4 }; }
  }
  const seats = list.map((s, i) => { const d = i === dIdx;
    if (stack) return d ? { x: W / 2, y: y0, w: W - 8 } : { x: seatW / 2 + 4, y: top, w: seatW };
    return { x: Math.round(seatX[i]), y: seatY[i], w: d ? Math.min(droneW, Math.floor(sp - 8)) : seatW }; });
  return { W, H, k, TW, wide, flat, low, stack, seatW, seatH, list, seats, slots, pockets, mat, rows2, cw, ch, cx, cy: top + zoneH / 2, top, zoneH, dw, pl: x0 + 6, pr: x1 - 6, arc, y0 };
}
function renderOpp(v) {
  const box = $('#opp'); box.innerHTML = ''; if (!G) return;
  const geo = UI.geo; if (!geo) return;
  const act = UI.now ? UI.now.s : G.phase === 'play' && G.trick ? G.trick.turn : actorSeat(), mk = seatMarks();
  const list = geo.list, spots = geo.seats;
  list.forEach((s, i) => {
    const el = seatEl(s, act, mk), sp = spots[i]; if (!sp) return;
    el.style.left = (sp.x - sp.w / 2) + 'px'; el.style.top = sp.y + 'px'; el.style.width = sp.w + 'px';
    box.append(el);
  });
}
// ---- the felt: trick slots in the middle, the job cards while they are handed out ----
function playsShown() { if (UI.fz && UI.fz.plays) return UI.fz.plays; return G && G.phase === 'play' && G.trick ? G.trick.plays : (G && G.phase === 'over' && G.trick ? G.trick.plays : []); }
function renderFelt(v) {
  const felt = $('#felt'), slots = $('#slots'), pool = $('#pool'), lead = $('#lead'), pile = $('#pile'); if (!felt) return;
  slots.innerHTML = ''; pool.innerHTML = ''; lead.innerHTML = ''; pile.innerHTML = '';
  const geo = UI.geo; if (!geo) return;
  const from = v >= 0 ? v : 0;
  const assign = G.phase === 'assign';
  pool.hidden = !assign || !G.tasks.some(t => t.owner < 0); slots.hidden = !(G.phase === 'play' || G.phase === 'over' || UI.fz);
  try { lanternReveal(geo); } catch (e) { }
  { const tp0 = $('#tpad'); if (tp0 && !pool.hidden) tp0.hidden = true; }
  { const cm = $('#cenmark'); if (cm) { cm.innerHTML = ''; cm.hidden = G.phase !== 'distress'; if (!cm.hidden) { cm.style.left = geo.cx + 'px'; cm.style.top = geo.cy + 'px'; cm.innerHTML = KIT.flareSVG({ size: Math.min(110, geo.zoneH * .5), on: !!G.distress }); } } }
  if (!pool.hidden) {
    const mv = myMoves(), mineTurn = iMustAct() && assign && !UI.busy, free = G.tasks.filter(t => t.owner < 0).length;
    const pw = Math.max(120, geo.pr - geo.pl);
    pool.style.left = geo.pl + 'px'; pool.style.right = 'auto'; pool.style.width = pw + 'px'; pool.style.top = geo.top + 'px'; pool.style.height = geo.zoneH - (myMoves().some(m => m.t !== 'take') ? 60 : 0) + 'px';   // room for Pass / Done under the cards

    const cols = free <= 1 || (free <= 2 && pw < 500) ? 1 : (pw < 700 || free <= 4 ? 2 : 3), tw = Math.max(86, Math.min(pw >= 700 ? 230 : (free <= 2 ? 300 : 150), Math.floor((pw - 4 - 8 * (cols - 1)) / cols)));
    pool.classList.toggle('few', free <= 2);   // W764: one or two jobs left: big cards fill the centre instead of one chip on empty water
    G.tasks.forEach((t, i) => {
      if (t.owner >= 0) return; const d = TASKS[t.id], can = mineTurn && mv.some(m => m.t === 'take' && m.i === i);
      const c = h('button.jcard' + (can ? '.glow' : (mineTurn && mv.some(m => m.t === 'take') ? '.no' : '.off')), { type: 'button', 'data-a': 'pool', 'data-i': i, 'data-key': 'job' + i, style: 'width:' + tw + 'px', 'aria-label': jobText(i) + ' Difficulty ' + jobDiff(i) + (can ? '' : ', not available') });
      const dd = h('span.dd', ...Array.from({ length: jobDiff(i) }, () => h('i')));
      c.append(h('b', jobText(i)), dd);
      { const wt = t.want || {}, crew = G.players.filter(p => p.ai && !p.helper).length, nm = w => { const l = Object.keys(wt).filter(q => wt[q] === w).map(q => pname(+q)); return l.length === crew && crew > 2 ? 'all partners' : l.join(', '); }, w = [['y', 'Takes it: ', nm(2)], ['l', 'Wants it: ', nm(1)], ['n', 'Rather not: ', nm(-1)]].filter(x => x[2]); if (w.length) c.append(h('span.wish', w.map(x => h('i.' + x[0], x[1] + x[2])))); }
      if (!d.cap) c.append(h('span.nocap', { title: 'Not for the Captain', html: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke-width="2.4"/><path d="M6 6L18 18" stroke-width="2.4"/></svg>' }));
      pool.append(c);
    });
    // W764: jobs already taken this dive stay in the centre, dimmed, with who took them, so the whole job set is visible at a glance
    const tk = G.tasks.map((t, i) => [t, i]).filter(x => x[0].owner >= 0);
    if (tk.length) { const row = h('div.tjobs'); tk.forEach(([t]) => row.append(h('div.tjob', h('span.tav', { html: avatarS(t.owner, 40) }), h('b', jobText(G.tasks.indexOf(t))), h('span.who', pname(t.owner))))); pool.append(row); }
    return renderLead(lead, pile, v);
  }
  { let tp = $('#tpad'); if (!tp) { tp = h('div#tpad', { 'aria-hidden': 'true' }); felt.insertBefore(tp, felt.firstChild); }
    tp.hidden = slots.hidden; tp.style.visibility = PX && PX.on ? 'hidden' : '';   /* the Pixi table paints the same mat at this rect (pxDrawFelt) */
    const m = geo.mat; Object.assign(tp.style, { left: m.x + 'px', top: m.y + 'px', width: m.w + 'px', height: m.h + 'px' }); }
  const n = G.np, shown = playsShown(), act = G.phase === 'play' && G.trick && !UI.fz && !UI.now ? G.trick.turn : -1;
  const winS = UI.fz && UI.fz.winner != null && UI.fz.win ? UI.fz.winner : -1;
  felt.style.setProperty('--cw', geo.cw + 'px');
  for (let rel = 0; rel < n; rel++) {
    const s = (from + rel) % n, [x, y] = geo.slots[rel];
    const slot = h('div.tslot' + (act === s ? '.turn' : '') + (winS === s ? '.winner' : ''), { 'data-seat': s, style: 'left:' + x + 'px;top:' + y + 'px;width:' + geo.cw + 'px;height:' + geo.ch + 'px' });
    const pl = shown.find(p => p.s === s);
    if (!pl) slot.append(h('span.pln.empty', pname(s)));   // every place on the mat is named before anyone plays
    if (pl) { const tc = h('div.tc', { 'data-px': 'card', 'data-id': pl.c, 'data-pk': 't:' + pl.c, 'data-seat': s, role: 'img', 'aria-label': pname(s) + ' played ' + cname(pl.c) }); tc.append(cardN(pl.c, 80)); slot.append(tc); if (winS !== s) slot.append(h('span.pln', pname(s))); }
    if (winS === s) { const lan = UI.fz.plays.some(p => p.s === s && suitOf(p.c) === 4); slot.append(h('span.wtag', pname(s) === 'You' ? 'You win!' : pname(s) + ' wins', lan ? h('i', '★') : null)); }
    slots.append(slot);
  }
  renderLead(lead, pile, v);
}
function renderLead(lead, pile, v) {
  const L = UI.geo && UI.geo.pockets.l; if (!L) return; const box = (e, y, hh) => Object.assign(e.style, { left: L.x + 'px', top: y + 'px', width: L.w + 'px', height: hh + 'px' });
  const row = L.h < 80; if (row) { box(lead, L.y, L.h); box(pile, L.y, L.h); } else { box(lead, L.y, L.h / 2); box(pile, L.y + L.h / 2, L.h / 2); }
  lead.classList.toggle('row', row); pile.classList.toggle('row', row);
  const pls = playsShown(); if (pls.length && (UI.fz || G.phase === 'play')) { const ls = UI.fz ? suitOf(pls[0].c) : G.trick.ls; lead.append(h('span', { html: KIT.emblemSVG(ls, 26) }), h('span', ls === 4 ? 'Lanterns' : D.suits[ls].name)); lead.classList.add('on'); }
  else lead.classList.remove('on');
  if (G.tricks.length && !UI.fz && !UI.now) pile.append(h('button.pbtn', { type: 'button', 'data-a': 'last', 'aria-label': 'Last trick' }, h('span', { html: KIT.iconSVG('book', 20) }), h('span', 'Last')));
}
// ---- my seat and my jobs ----
const noTokens = () => G.comm === 'narc' && !G.pool;   // deep narcosis: the shared tokens are gone, so there is no Signal button
function renderMine(v) {
  const box = $('#mine'); box.innerHTML = ''; if (!G) return;
  const s = v >= 0 ? v : 0, p = G.players[s], act = UI.now ? UI.now.s : (G.phase === 'play' && G.trick ? G.trick.turn : actorSeat()), cm = s === G.cap, mk = seatMarks();
  const me = h('button.me' + (act === s ? '.act' : '') + (mk.vote.has(s) ? '.glow' : '') + (mk.pend.has(s) ? '.pend' : '') + (mk.ready.has(s) && G.phase === 'pass' ? '.rdy' : ''), { type: 'button', 'data-a': 'seat', 'data-seat': s, 'aria-label': 'Your seat' });
  const av = h('span.av', { 'data-key': 'seat' + s }, h('span.face', { html: avatarS(s, 80) })); if (cm) av.append(h('span.cm', { html: cmdHTML(20), title: 'Captain' }));
  me.append(av, h('span.nm', v >= 0 && (UI.mode !== 'hot' && !NET.on) ? 'You' : p.name), pileEl(tricksWon()[s]));
  if (LD.reminder(G, s)) me.append(remEl(14));
  box.append(me);
  if (!p.helper && G.comm !== 'narc') box.append(h('span.sigst' + (p.pingUsed || G.comm === 'none' ? '.used' : ''), { title: 'Your signal token' }, h('span.tok', { html: KIT.pingSVG({ size: 22, spent: false }) }), h('span.sgt', isPh() ? (G.comm === 'none' ? 'None' : p.pingUsed ? 'Used' : 'Signal') : (G.comm === 'none' ? 'No signals' : p.pingUsed ? 'Signal used' : 'Signal ready'))));
  if (G.comm === 'narc') box.append(h('span.pbtn.pool', { html: KIT.pingSVG({ size: 22 }) + '<b>' + (G.pool || 'none left') + '</b>', title: 'Shared signal tokens' }));
  const mj = h('div.mjobs'); const js = jobs(s);
  js.forEach(i => mj.append(jobChip(i, { me: true })));
  if (G.two && G.cap === s) { const hj = jobs(G.helper); hj.forEach(i => { const c = jobChip(i, { me: true }); c.prepend(h('span.dnl', { html: KIT.droneSVG({ size: 16 }) })); mj.append(c); }); }
  if (mj.children.length > 1) { mj.classList.add('many'); mj.style.setProperty('--mj', Math.min(3, mj.children.length)); if (UI.seatH && UI.seatH.slide) mj.classList.add('slide'); }   // phone: a full row, up to three beside each other, so the mat keeps its room
  box.append(mj);
}
// ---- my hand ----
function legalCards(v) {
  if (v < 0 || !G || UI.busy) return null;
  const ph = G.phase;
  if (ph === 'play' && G.trick && ctlSeat(G.trick.turn) === v && !UI.pingSel) { const own = !G.players[G.trick.turn].helper; return own ? new Set(LD.playable(G, G.trick.turn)) : new Set(); }
  if (UI.pingSel) return new Set(LD.pingMoves(G, v).map(m => m.c));
  if (ph === 'pass' && LD.moves(G, v).length) return new Set(LD.moves(G, v).map(m => m.c));
  return null;
}
// before trick 1 a computer leader waits until you signal or tap Ready (signals have no order; nobody is rushed past the first window)
function preWait() { const v = viewSeat(); return !!G && UI.mode !== 'tutorial' && !NET.on && v >= 0 && G.phase === 'play' && G.tricks.length === 0 && G.trick.plays.length === 0 && !UI.preReady && LD.canPing(G, v) && G.players[G.trick.turn].ai; }
const ctlSeat = s => G.players[s].helper ? G.cap : s;
// the cards of my hand that carry a ping spot right now (a signal round, or between tricks when it is my turn to lead)
function pingSpots(v) {
  const m = new Map(); if (v < 0 || !G || UI.busy || G.phase === 'over' || (G.phase === 'signal' && !iMustAct())) return m;   // between tricks any diver may signal, turn or not
  if (G.phase === 'signal' || (G.phase === 'play' && G.trick && G.trick.plays.length === 0)) myMoves().forEach(x => { if (x.t === 'ping') m.set(x.c, x.k); });
  return m;
}
// signalling is its own mode (R5): tap Signal, pick a glowing card, then confirm. No small targets on the cards, so a card tap always plays.
const PING_WORD = { high: 'Highest', low: 'Lowest', only: 'Only one', '': 'Show' };
function canSigNow(v) { return v >= 0 && !!G && !UI.busy && G.phase !== 'over' && Array.from(pingSpots(v).keys()).length > 0; }
function sigActs(M, v) {   // the prompt and buttons while picking a card to signal
  M.cls = 'mine'; const k = UI.sel >= 0 ? pingSpots(v).get(UI.sel) : undefined;
  M.p = UI.sel >= 0 && k !== undefined ? 'Show ' + cname(UI.sel) + (k ? ' as your ' + PING_WORD[k].toLowerCase().replace('only one', 'only ' + D.suits[LD.suit(UI.sel)].name) : '') + '?' : 'Pick a glowing card to show.';
  M.acts.push({ label: 'Show it', a: 'pingok', cls: 'go', dis: !(UI.sel >= 0 && k !== undefined) }); M.acts.push({ label: 'Cancel', a: 'noping', cls: 'alt' }); return M;
}
// R13: a card someone must win for an open job carries a small tag ("Yours" or the owner's name), so a newcomer sees which card fulfils which job
function jobTag(c, v) {
  if (!G || !G.tasks || G.phase === 'assign') return null;
  for (let i = 0; i < G.tasks.length; i++) { const t = G.tasks[i]; if (t.owner < 0 || jobSt(i) !== 0) continue; const d = TASKS[t.id]; if (!d || !d.cs || !d.cs.includes(c)) continue;
    const me = t.owner === v; return { me, t: me ? 'Yours' : pname(t.owner), long: me ? 'your job: win this card' : pname(t.owner) + ' must win this card' }; }
  return null;
}
function renderHand(v) {
  const box = $('#hand'); box.innerHTML = ''; box.style.height = ''; box.style.minHeight = ''; box.classList.remove('two'); if (!G) return;
  if (v < 0 || (hotSeat() && UI.holder < 0)) { box.append(h('div.handnote', G.phase === 'over' ? '' : (watching() ? 'Watching the other divers.' : 'Take the device.'))); return; }
  const hand = G.players[v].hand; if (!hand.length) { box.append(h('div.handnote', '')); return; }
  const legal = legalCards(v), pinged = new Set(G.pings.filter(p => p.seat === v && !G.pl[p.c]).map(p => p.c)); const pk = new Map(G.pings.filter(p => p.seat === v).map(p => [p.c, p.k]));
  const spots = pingSpots(v);
  // the card(s) that came to me in the distress pass: the difference between my hand while passing and my hand afterwards
  if (G.phase === 'pass') UI.passSnap = { key: G.seed + ':' + G.att + ':' + v, hand: hand.slice() };
  let got = new Set(); if (UI.passSnap && UI.passSnap.key === G.seed + ':' + G.att + ':' + v && G.phase !== 'pass' && G.phase !== 'assign' && G.phase !== 'distress' && !G.tricks.length && !(G.trick && G.trick.plays.some(p => p.s === v))) got = new Set(hand.filter(c => !UI.passSnap.hand.includes(c)));
  const btns = [];
  hand.forEach((c, i) => {
    const dim = legal && !legal.has(c), glow = legal && legal.has(c);
    const cls = 'hc' + (UI.sel === c ? '.sel' : '') + (dim ? '.dim' : '') + (glow ? '.glow' : '') + (pinged.has(c) ? '.pinged' : '') + (UI.pingSel && glow ? '.pk' : '') + (UI.giveSel === c ? '.sel' : '') + (got.has(c) ? '.got' : '');
    const b = h('button.' + cls.split('.').filter(Boolean).join('.'), { type: 'button', 'data-a': 'hcard', 'data-id': c, 'data-px': 'card', 'data-pk': 'h:' + c, 'aria-label': cname(c) + (dim ? ', not allowed now' : '') + (pinged.has(c) ? ', shown to the team' : '') + (got.has(c) ? ', you got this card in the flare pass' : ''), 'aria-pressed': UI.sel === c ? 'true' : 'false' });
    b.append(cardN(c, 84));
    if (pinged.has(c)) b.append(h('span.rm', { html: KIT.pingSVG({ size: 26, k: pk.get(c) }), title: 'You showed this card' }), h('span.remb', { title: 'Reminder card', html: KIT.reminderSVG({ w: 18 }) }));
    if (UI.pingSel && UI.sel === c && spots.has(c)) b.append(h('span.pkw', { 'aria-hidden': 'true' }, PING_WORD[spots.get(c)] || 'Show'));
    if (got.has(c)) b.append(h('span.gotb', 'New'));
    { const jt = jobTag(c, v); if (jt) { b.append(h('span.jtg' + (jt.me ? '.me' : ''), { 'aria-hidden': 'true' }, jt.t)); b.setAttribute('aria-label', b.getAttribute('aria-label') + ', ' + jt.long); } }
    btns.push(b);
  });
  // Layout (absolute): one row when every card keeps >= 44 px (and >= 55 % of its width) visible, else two rows. A tap in the middle of a card always lands on that card.
  const hw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hw')) || 60, W = Math.max(200, box.clientWidth - 12), n = hand.length, ch = hw * 1.4;
  const short = document.documentElement.classList.contains('ph-short') || (box.parentNode.parentNode.classList.contains('side')), need = short ? 32 : Math.max(44, hw * .55), maxP = hw * 1.04;
  const pitchFor = m => m > 1 ? Math.min(maxP, (W - hw) / (m - 1)) : 0;
  // owner 1 Dec (no overlaps): cards sit side by side; too many for one row -> two rows (tall screens) or the row shrinks to fit (short PC screens)
  const tight = document.documentElement.classList.contains('ph-short'), fit1 = n < 2 || pitchFor(n) >= hw + 4, tall = isPh();
  const rows = tight ? (n > 1 && pitchFor(n) < need && n >= 7 ? 2 : 1) : (!fit1 && tall && n >= 4 ? 2 : 1), per = rows === 2 ? Math.ceil(n / 2) : n;
  const hk = [G.seed, G.att, v, W, innerHeight].join(':'); if (!UI.handH || UI.handH.k !== hk) UI.handH = { k: hk, h: 0, sc: 1 };
  const sc = UI.handH.sc = Math.min(UI.handH.sc, tight ? 1 : rows === 2 ? (innerHeight < 700 ? .72 : innerHeight < 800 ? .8 : innerHeight < 900 ? .9 : 1) : !fit1 ? Math.max(.6, (W + 4) / (n * (hw + 4))) : 1), cw = hw * sc;   // the cards never grow in a dive: few cards left look like many
  const pitch = per > 1 ? Math.min(maxP * sc, (W - cw) / (per - 1)) : 0;
  const rowStep = tight ? Math.round(ch * .78) : Math.round(ch * sc) + 6, padTop = isPh() ? 14 : 20;
  box.classList.toggle('two', rows === 2); box.style.setProperty('--rs', (tight ? rowStep : Math.round(ch) + 2) + 'px');
  const hh = Math.round(padTop + ch * sc + (rows === 2 ? rowStep : 0) + (isPh() ? 4 : 16));
  UI.handH.h = Math.max(UI.handH.h, hh);   // a phone hand keeps its height for the whole dive: two rows become one, but the line, the cards and the mat stay where they are
  box.style.height = (isPh() ? UI.handH.h : hh) + 'px';   // PC: cards end 16 px above the screen edge box.style.minHeight = box.style.height;
  btns.forEach((b, i) => {
    const r = rows === 2 && i >= per ? 1 : 0, k = r ? i - per : i, m = r ? n - per : per;
    const rowW = cw + (m - 1) * pitch, x = Math.round((box.clientWidth - rowW) / 2 + k * pitch), y = padTop + r * rowStep;
    if (sc !== 1) b.style.zoom = sc;   // zoom also scales left/top, so place in unzoomed px
    if (r) b.classList.add('r2'); b.style.left = x / sc + 'px'; b.style.top = y / sc + 'px'; b.style.zIndex = String(1 + i); box.append(b);
  });
  box.dataset.rows = rows; box.dataset.pitch = Math.round(pitch);
  if (UI.sel >= 0) { const sb = box.querySelector('.hc.sel'); if (sb) sb.style.zIndex = '40'; }
}
// ---- what to do now: one short line (8 words or fewer) and, for real yes/no decisions only, a few buttons ----
function actModel(v) {
  const ph = G.phase, mv = v >= 0 ? LD.moves(G, v) : [], must = iMustAct(), M = { p: '', acts: [], cls: '', warn: 0 };
  const act = actorSeat(), who = act >= 0 ? pname(act) : '';
  const btn = (label, a, o) => M.acts.push(Object.assign({ label, a }, o || {}));
  if (!G) return M;
  const les = window.GXST && GXST.state ? GXST.state() : null, lesOn = !!(les && les.open && les.id);
  if (lesOn && (les.phase === 'win' || les.phase === 'fail')) { M.p = les.phase === 'win' ? 'Lesson won!' : 'Not quite. Try again.'; return M; }
  if (lesOn && ph === 'over') return M;   // the lesson card is about to say how it went; no stale 'Dive complete!' above it
  if (ph === 'over' && !UI.now) { M.p = G.result && G.result.ok ? 'Dive complete!' : 'The dive failed.'; if (UI.mode !== 'tutorial' && !lesOn) btn('Result', 'result'); return M; }
  if (hotSeat() && UI.holder < 0 && ph !== 'distress') { M.p = 'Pass the device on.'; return M; }
  if (UI.now) { M.p = (UI.now.s === v && !hotSeat() ? 'You play ' : pname(UI.now.s) + ' plays ') + cname(UI.now.c) + '.'; if (UI.now.s !== v) skipBtn(btn); return M; }   // the card that is on its way or has just landed
  switch (ph) {
    case 'assign': {
      const A = G.as;
      if (A.mode === 'vote') { M.cls = must && mv.length ? 'mine' : ''; M.p = must && mv.length ? 'Tap who takes every job.' : 'Waiting for votes…'; return M; }
      if (!must || !mv.length) { M.p = who ? who + (A.mode === 'cmd' && A.stage === 'ask' ? ' decides…' : ' is choosing…') : 'Handing out jobs…'; return M; }
      M.cls = 'mine';
      if (A.mode === 'cmd') {
        if (A.stage === 'keep') { M.p = 'Keep every job, or offer them?'; if (mv.some(m => m.t === 'keep')) btn('Keep every job', 'keep', { cls: 'go' }); btn('Offer them', 'offer'); }
        else { M.p = 'Take every job?'; btn('Yes', 'accept', { cls: 'go' }); btn('No', 'decline', { cls: 'alt' }); }
        return M;
      }
      if (A.mode === 'vol') { M.p = A.need === 1 ? 'Take every job? Yes or no.' : 'Volunteer with a partner?'; btn('Yes', 'yes', { cls: 'go' }); if (mv.some(m => m.t === 'no')) btn('No', 'no', { cls: 'alt' }); return M; }
      if (A.mode === 'free') M.p = 'Talk about the jobs, take yours, then tap Done.';
      else if (A.mode === 'hardfirst') M.p = 'Take the hardest job first.';
      else if (A.mode === 'split') M.p = 'Share the jobs fairly.';
      else M.p = G.players[act] && G.players[act].helper ? 'Tap a job for the drone.' : mv.some(m => m.t === 'pass') ? 'Tap a job to read it, or pass.' : 'Tap a job to read it.';
      const takes = mv.filter(m => m.t === 'take'), stuck = !mv.some(m => m.t === 'pass' || m.t === 'done') && takes.length;
      if (stuck && takes.every(m => LD.jobClash(G, act, m.i) === 'held')) { M.p = 'Only clashing jobs are left: this dive is lost.'; M.warn = 1; }
      else if (stuck && A.mode === 'draft' && A.pass && !G.players[act].helper) M.p = A.K0 === 1 ? 'Everyone else passed, this one is yours.' : takes.length === 1 ? 'The others passed: this one is yours.' : 'The others passed: you must take one.';
      if (mv.some(m => m.t === 'pass')) btn('Pass', 'pass', { cls: 'alt' });
      if (mv.some(m => m.t === 'done')) btn('Done', 'done', { cls: 'go' });
      return M;
    }
    case 'distress': {
      if (!must) { M.p = who === 'You' ? 'Use the flare?' : who + ' decides on the flare…'; return M; }
      M.cls = 'mine'; const lit = G.distress;
      M.p = lit ? 'Pass cards again?' : campOn() ? 'Bad hand? All pass one card. Uses a try.' : 'Bad hand? All pass one card (+1 attempt).';
      btn(lit ? 'No passing' : 'No flare', 'dist', { on: false, cls: 'alt' });
      const two = G.hn === 2; if (two) btn(lit ? 'Pass a card' : 'Light it', 'dist', { on: true, dir: 1, cls: 'alt' });
      else { btn('Pass left', 'dist', { on: true, dir: 1, cls: 'alt' }); btn('Pass right', 'dist', { on: true, dir: -1, cls: 'alt' }); }
      return M;
    }
    case 'pass': {
      if (!must || !mv.length) { M.p = 'Waiting for the others…'; return M; }
      M.cls = 'mine'; M.p = 'Tap a card to pass it.'; return M;
    }
    case 'predict': {
      if (!must || !mv.length) { M.p = who + ' is predicting…'; return M; }
      M.cls = 'mine'; const o = G.tasks[mv[0].i]; M.p = G.players[o.owner].helper ? 'Drone wins exactly how many?' : 'Win exactly how many tricks?';
      mv.forEach(m => btn(String(m.n), 'predict', { n: m.n, i: m.i, cls: UI.predN === m.n ? 'go' : 'alt' })); return M;
    }
    case 'signal': {
      if (!must) { M.p = who + ' may signal…'; return M; }
      if (UI.pingSel) return sigActs(M, v);
      M.cls = 'mine'; const pm = mv.filter(m => m.t === 'ping');
      M.p = pm.length ? 'Signal a card, or skip.' : noTokens() ? 'No signal tokens left.' : 'Nothing to signal.';
      if (pm.length) btn('Signal', 'signal', { cls: 'alt' });
      btn('No signal', 'nosig', { cls: pm.length ? 'alt' : 'go' });
      return M;
    }
    case 'play': {
      const T = G.trick, turn = T.turn, helper = G.players[turn].helper, ctl2 = ctlSeat(turn);
      const myTurn = v >= 0 && ctl2 === v;
      if (UI.pingSel && canSigNow(v)) return sigActs(M, v);
      const sig = canSigNow(v) && T.plays.length === 0 && UI.mode !== 'tutorial';   // the first dive does not teach your own signal
      if (myTurn) {
        M.cls = 'mine';
        M.p = helper ? 'Tap a drone card.' : (T.plays.length ? 'Your turn: play a card.' : noTokens() ? 'You lead. No signal tokens left.' : 'You lead: play a card.');
        { const k = G.seed + ':' + G.logN + ':' + G.att + ':' + G.tricks.length + ':' + T.plays.length + ':' + v; if (UI.abk !== k) { UI.abk = k; let r = null; try { r = LD.AI.allBreak(G, v); } catch (e) { } UI.ab = r; }
          if (UI.ab) { M.p = 'Play a card: each one breaks a ' + (UI.ab.job >= 0 ? 'job.' : 'rule.'); M.warn = 1; } }
        if (sig && !helper) { if (!UI.ab) M.p = 'Play a card, or signal first.'; btn('Signal', 'signal', { cls: 'alt' }); }
      } else if (preWait()) { M.cls = 'mine'; M.p = 'Show the crew a card, or tap Ready.'; btn('Signal', 'signal', { cls: 'alt' }); btn('Ready', 'ready', { cls: 'go' }); }
      else { M.p = who ? who + (G.players[turn].ai ? ' is playing.' : ' to play.') : ''; if (sig) btn('Signal', 'signal', { cls: 'alt' }); else skipBtn(btn); }
      return M;
    }
  }
  return M;
}
// rivals still to come in this trick: one tap plays them out at once
function skipBtn(btn) { if (ANIM && AIDELAY > 150 && !UI.skip && UI.mode !== 'tutorial' && !watching() && !NET.on && !(window.GXST && GXST.active()) && G.phase === 'play' && !UI.fz && G.players[G.trick.turn].ai) btn('Skip to my turn', 'skip', { cls: 'alt' }); }
function renderActs(v) {
  const pr = $('#prompt'), ac = $('#acts'); if (!pr || !ac) return;
  const M = actModel(v); pr.className = (M.cls || '') + (M.warn ? ' warn' : '');
  if (UI.warn && Date.now() < UI.warn.until) { M.p = UI.warn.t; M.warn = 1; pr.className = (M.cls || '') + ' warn'; }
  if (UI.hold) M.p = UI.hold;
  pr.textContent = M.p || '';
  const tr = $('#table'); if (tr) tr.classList.toggle('myturn', M.cls === 'mine');
  const geo = UI.geo, inTrick = (G.phase === 'play' || G.phase === 'over') && geo, L = inTrick ? geo.pockets.l : null; let R = inTrick ? geo.pockets.r : null;
  if (R && !geo.rows2 && !geo.flat && !geo.wide && R.w < 84 * M.acts.length) R = { x: L.x, y: R.y, w: R.x + R.w - L.x, h: R.h };   // a small mat: two buttons take the whole strip, the second one never falls off
  ac.classList.toggle('pocket', !!R); Object.assign(ac.style, R ? { left: R.x + 'px', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px', bottom: 'auto', right: 'auto' } : { left: '', top: '', width: '', height: '', bottom: '', right: '' });
  ac.classList.toggle('many', M.acts.length > 5); ac.innerHTML = '';
  M.acts.forEach(a => { const b = h('button.btn' + (a.cls ? '.' + a.cls : '') + (a.dis ? '.dis' : ''), { type: 'button', 'data-a': a.a, disabled: a.dis ? true : null }, a.label); for (const k of ['c', 'i', 'n', 'f', 'on', 'dir']) if (a[k] !== undefined) b.dataset[k] = a[k]; ac.append(b); });
}
function renderTip() { }   // no tip cards: play happens on the table
function render() {
  if (!G || !UI.started) return;
  layoutVars();
  const v = viewSeat();
  if (UI.pingSel && !canSigNow(v)) { UI.pingSel = false; UI.sel = -1; }
  renderBar(); renderMine(v); renderHand(v);
  const place = () => { UI.geo = tableGeo(); if (!UI.geo) return; const r = document.documentElement.style, g = UI.geo; r.setProperty('--cw', g.cw + 'px'); r.setProperty('--ch', g.ch + 'px'); r.setProperty('--dw', g.dw + 'px'); r.setProperty('--tw', g.TW + 'px'); $('#table').classList.toggle('flat', g.flat); $('#table').classList.toggle('low', g.low); $('#table').classList.toggle('k4', g.k === 4 && !g.wide); $('#bd').classList.toggle('drone', g.stack); renderOpp(v); };
  place();
  { const mh = Math.max(0, ...Array.from(document.querySelectorAll('#opp .seat:not(.drone)')).map(e => e.offsetHeight)); if (UI.geo && mh > UI.seatH.h) { UI.seatH.h = mh; place(); }
    if (UI.geo && isPh() && !UI.geo.flat && !UI.geo.stack && G.phase === 'play' && !UI.seatH.tight && UI.geo.H - UI.geo.top < 158) { UI.seatH.tight = 1; UI.seatH.h = 0; place(); UI.seatH.h = Math.max(0, ...Array.from(document.querySelectorAll('#opp .seat:not(.drone)')).map(e => e.offsetHeight)); place();
      if (UI.geo.H - UI.geo.top < 124) { UI.seatH.slide = 1; const mj = $('#mine .mjobs.many'); if (mj) mj.classList.add('slide'); place(); } } }   // still too tight: my jobs lie in one row that slides sideways   // seats with two-line jobs: measure once; the height never shrinks in a dive, so the mat never moves
  renderFelt(v); try { bossBar(); } catch (e) { console.error(e); }
  renderActs(v);
  try { placeFinger(); } catch (e) { console.error(e); }
  try { hlpAfter(); } catch (e) { console.error(e); }
  try { netRenderHook(); } catch (e) { }
  try { pxDirty(); } catch (e) { }
}
// a lesson's won / not-quite card and the top bar must agree (owner 19 Dec): redraw the bar line when the lesson changes phase
addEventListener('gxst', () => { try { if (G && UI.started) renderActs(viewSeat()); } catch (e) { } });
