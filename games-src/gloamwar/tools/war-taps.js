// One whole war by real taps, to its end. The computer picks a sensible order, the finger plays it on the table: die, piece, place, slip, card, battle.
// node tools/war-taps.js [WxH=402x724] [side=D] [seed=5] [seconds=55]   env LV=normal SHOTS=dir (every new kind of moment once) FIRST=1 (through the title's big button)
// Exit 1: page error, a tap that did nothing (DEAD), an order the table could not express (GAP), or a standstill. State goes on by the engine after a gap, so one run finds them all.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [z, side, seed, secs] = [process.argv[2] || '402x724', process.argv[3] || 'D', +(process.argv[4] || 5), +(process.argv[5] || 55)], [w, h] = z.split('x').map(Number), ph = w < 700, SH = process.env.SHOTS, T0 = Date.now();
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: ph, isMobile: ph })).newPage(), bad = [], seen = {}, uses = {}; let lw = '', taps = 0, last = '', same = 0, idle = Date.now(), end = null, gaps = 0;
  p.on('pageerror', e => bad.push('ERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|'))); if (SH) fs.mkdirSync(SH, { recursive: true });
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + '?dirclock=' + (process.env.CK || 30)); await p.waitForTimeout(600);
  if (!SH) await p.addStyleTag({ content: '#map image, #map use, #land { display: none !important } * { filter: none !important; box-shadow: none !important; text-shadow: none !important; background-image: none !important; animation-duration: 1ms !important }' });   // no pictures: four wars at once on one computer; what a finger can touch stays the same
  if (process.env.FIRST) { await p.evaluate(s => { UI.side = s; }, side); await p.click('#startB'); await p.waitForTimeout(600); }
  else await p.evaluate(([s, sd, lv]) => { ls('gw-first', 4); startGame({ side: sd, level: lv, seed: s, war: null }); }, [seed, side, process.env.LV || 'normal']);
  while (Date.now() - T0 < secs * 1000) {
    const s = await p.evaluate(() => { const r0 = (() => {
      const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.disabled, c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q = s => [...document.querySelectorAll(s)].filter(vis);
      const sig = () => G.log.length + '|' + JSON.stringify([G.turn, G.phase, G.used, G.F, G.hb, T2.sel, T2.from, T2.lamp, T2.split && T2.split.length, T2.who, T2.cm, T2.recK, T2.epr, T2.side, T2.pop && T2.pop.rid, TN.no && TN.no.t, PH.pick && PH.pick.id, PH.whole, SIMPLE.pending, G.pend, T2.hunt && T2.hunt.n, G.hand.D.length, G.hand.G.length]) + (document.getElementById('t2zoom') || {}).innerText + (document.querySelector('#t2bt') || {}).innerText + (TR.hs || []);
      const say = (document.getElementById('t2say') || {}).innerText, o = (what, at) => ({ what, at, sig: sig(), say }); if (document.getElementById('res').classList.contains('on')) return { end: G.win, turn: G.turn, txt: document.getElementById('rcard').innerText.replace(/\n+/g, ' / ') };
      if (DIR.waiting && (T2.bagHeld() || !DIR.auto(DIR.waiting) || DIR.bprev && DIR.bprev.hold)) { const e = q('#t2bag')[0] || q('#t2bt .bbt')[0]; return o('go on', e ? c(e) : [innerWidth / 2, innerHeight / 3]); }
      if (DIR.busy() || DIR.moving || T2.myTurn() && T2.auto()) return { busy: 1, what: 'table busy ' + (DIR.cur ? DIR.cur.kind : '') + (T2.auto() ? ' auto ' + G.phase + (G.pend ? G.pend.h : '') : '') };
      const pg = q('.pcm:not(.go)')[0]; if (pg) return o('comic page', c(pg));
      const zb = document.getElementById('t2zoom'), m = !G.win && T2.myTurn() && !SIMPLE.pending ? AI.move(G, 'normal') : null, me = T2.me(), pd = G.pend;
      const btn = (sel, t) => q(sel).find(e => !t || e.innerText.includes(t)), chip = t => btn('#twActs .twr', t), close = () => { const x = q('#t2zoom .zx')[0]; return o('close window', x ? c(x) : [4, innerHeight / 2]); };
      const at = rid => {   // a point of this place a finger really hits
        if (PH.whole) { const r = REG[rid]; return o('whole map: go to ' + rid, [MV.tx + r.x * MV.k, MV.ty + r.y * MV.k]); } const r = REG[rid], V = PH.view(), P = [[r.x, r.y], [r.x, r.y - 16], [r.x + 14, r.y + 12], [r.x - 14, r.y + 12], [r.x, r.y + 28]].concat(r.poly.flatMap(a => [.3, .55, .75].map(f => [r.x + (a[0] - r.x) * f, r.y + (a[1] - r.y) * f])));
        const u = PH.box([rid]), st = 8 / MV.k; for (let x = u.l; x < u.r; x += st) for (let y = u.t; y < u.b; y += st) P.push([x, y]);
        for (const g of P) { const x = MV.tx + g[0] * MV.k, y = MV.ty + g[1] * MV.k; if (x < V.l + 4 || x > V.r - 4 || y < V.t + 4 || y > V.b - 4) continue; const e = document.elementFromPoint(x, y), t = e && e.closest && e.closest('[data-tap]'); if (t && t.getAttribute('data-tap').split(':')[1] === rid && (t.id !== 'company' || pd)) return o('place ' + rid, [x, y]); }
        const mini = q('#phMini')[0]; return mini ? o('small map for ' + rid, c(mini)) : o('GAP no finger reaches ' + rid, null); };
      if (zb && vis(zb)) {
        const D = q('#t2zoom .phcard'); let x; if (pd && pd.h === 'discard' && D.length) return o('discard', c(D[0])); if (m && m.t === 'die' && m.a === 'card' && (x = q('#phPlay')[0]) && !(T2.tg.card && Object.keys(T2.tg.card).length && !T2.tg.card[m.c]) && zb.innerText.includes(CARD[m.c].n)) return o('play card ' + m.c, c(x));
        if (pd && (x = q('#phPlay')[0])) return o('window card', c(x)); if (m && m.a === 'card' && (x = D.find(e => e.dataset.c === m.c))) return o('card in hand ' + m.c, c(x)); if (pd && D.length) return o('card asked', c(D[0]));
        if (m && m.a === 'draw' && (x = q('#t2zoom [data-draw=' + m.d.slice(1) + ']')[0])) return o('draw', c(x)); if (m && m.a === 'dip' && (x = q('#t2zoom [data-n=' + m.n + ']')[0])) return o('call ' + m.n, c(x)); if (m && m.a === 'csep' && (x = q('#t2zoom [data-who]')).length) return o('send hero', c(x[0]));
        if (x = q('#t2zoom .phdo')[0]) return o('window button ' + x.innerText, c(x)); return close(); }
      const bt = q('#t2bt .bbt'); if (bt.length && (pd && pd.h === 'battle' || PH.pick && PH.pick.o.atk || SIMPLE.pending)) { const g = bt.filter(e => !/Back to|Who fights|Some/.test(e.innerText)), k = m && pd && { cease: /stop|leave/i, retreat: /fall back|retreat/i, cont: /on|again/i, adv: /move|march/i, stay: /stay/i, stand: /stand/i, walls: /wall/i, field: /field|fight/i }[m.t]; const x = k && g.find(e => k.test(e.innerText)) || g[(G.log.length + g.length) % g.length] || bt[0]; return o('battle: ' + x.innerText.replace(/\s+/g, ' ').slice(0, 40), c(x)); }
      if (SIMPLE.pending) { const x = q('#t2roll')[0] || q('#t2bdice')[0] || q('#twActs .twr')[0]; return x ? o('pending ' + SIMPLE.pending, c(x)) : { busy: 1, what: 'pending ' + SIMPLE.pending }; }
      if (!m) return { busy: 1 };
      if (PH.pick) return o('slip ' + PH.pick.id.slice(0, 5), c(btn('#twActs .twr.gold') || q('#twActs .twr')[0])); if (T2.pop) { const T = { recruit: /foot|rider|strategoi|Wraiths/, amove: /March|Attack/, lmove: /March|Attack/, attack: /ttack/, lattack: /ttack/, dip: /Call/, charmove: /Send/, nzmove: /Fly/, hero: /joins/, minion: /joins/, sortie: /Break/, cmove: /relic/, chide: /relic/ }[m.a], x = q('#dkPop button').find(e => T && T.test(e.innerText)) || q('#dkPop button')[0]; return o('use ' + x.innerText, c(x)); }
      if (T2.split) return o('who marches', c(chip() || q('#twActs .twr')[0]));
      if (G.phase === 'company') { if (m.t === 'declare' && !chip('Enter')) return at(m.to); const x = m.t === 'road' || m.t === 'declare' ? chip('Enter') : m.t === 'guide' ? null : chip('Roll'); return x || chip('Roll') ? o('company ' + m.t, c(x || chip('Roll'))) : o('GAP company ' + JSON.stringify(m), null); }
      if (G.phase === 'hunt') { const n = T2.huntN(), x = q('#t2cup')[0]; if (m.n > n && q('.t2hd').length) return o('hunt die in', c(q('.t2hd')[0])); return x ? o('hunt go', c(x)) : o('GAP hunt', null); }
      if (pd) {   // a question in the middle of an order
        const lit = Object.keys(T2.tg.r || {}), t = m.t; let x;
        if (T2.from && m.from && T2.from !== m.from && !lit.includes(m.to)) { if (x = chip('Another')) return o('another', c(x)); }
        if (['mvdone', 'cmdone', 'nzdone', 'recdone', 'eskip', 'cancel'].includes(t) && (x = btn('#twActs .twr', 'Done') || btn('#twActs .twr', 'No more'))) return o('done', c(x));
        if (m.k && t !== 'ehit' && t !== 'trim' && T2.recK && m.k !== T2.recK && (x = q('#twActs .twr').find(e => (PH.list[+e.dataset.k] || {}).id === 'k' + m.k))) return o('troop ' + m.k, c(x));
        for (const r of [T2.from && lit.includes(m.to) ? m.to : m.from, m.to, m.rid, m.r]) if (r && lit.includes(r)) return at(r); if (m.c && m.t === 'cm' && lit.includes(G.C[m.c])) return at(G.C[m.c]);
        const cs = q('#twActs .twr'); if (cs.length) { const i = PH.list.findIndex(k => k.id === JSON.stringify(m)); x = cs[i >= 0 ? i : (G.log.length + cs.length) % cs.length]; return o('answer ' + pd.h + ' ' + x.innerText.replace(/\s+/g, ' ').slice(0, 40), c(x)); }
        if (lit.length) return at(lit[G.log.length % lit.length]); return o('GAP question ' + pd.h + ' ' + JSON.stringify(m), null); }
      if (m.t === 'pass') { const x = btn('#dkSide button', 'Wait') || chip(); return x ? o('wait', c(x)) : T2.sel >= 0 ? o('die down', c(q('#t2tray .t2d.up')[0])) : o('GAP pass', null); }
      if (m.t === 'lamp') { if (!T2.lamp) { const x = q('#t2tray .t2lamp')[0]; return x ? o('lamp', c(x)) : o('GAP lamp', null); } const x = q('#t2tray [data-lf=' + m.f + ']')[0] || q('#t2tray [data-lf]')[0]; return x ? o('lamp face', c(x)) : o('GAP lamp face', null); }
      if (m.t !== 'die') return o('GAP move ' + JSON.stringify(m), null);
      if (T2.lamp) return o('lamp down', c(q('#t2tray .t2lamp')[0])); if (T2.sel >= 0 && G.dice[me][T2.sel] !== G.dice[me][m.i] || T2.from && !['amove', 'lmove', 'attack', 'lattack'].includes(m.a)) return o('die down', c(q('#t2tray .t2d.up')[0]));
      const lift = () => { const x = q('#t2tray .t2d[data-i]').find(e => G.dice[me][+e.dataset.i] === G.dice[me][m.i]); return x ? o('die ' + G.dice[me][m.i], c(x)) : o('GAP die', null); }, box = k => { const x = q('#dkObj .ob[data-ob=' + k + ']')[0]; return x ? o('box ' + k, c(x)) : o('GAP box ' + k, null); };
      if (T2.sel < 0 && (G.log.length % 3 || m.a === 'skip')) return lift();   // two orders of three begin with the die, the others with the piece itself
      switch (m.a) {
        case 'cmove': case 'chide': { const r = document.querySelector('#company .hit').getBoundingClientRect(), V = PH.view(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > V.l && x < V.r && y > V.t && y < V.b ? o('relic', [x, y]) : at(G.F.loc); }
        case 'amove': case 'lmove': { const g = WAR.marches(G, me, m.a === 'lmove' ? { only: m.from, lead: 1 } : {})[0]; if (!g) return lift(); if (T2.from && T2.from !== g.from && (T2.tg.r[g.from] || []).some(x => x.kind === 'go')) return o('die down', c(q('#t2tray .t2d.up')[0])); return at(T2.from === g.from ? g.to : g.from); }
        case 'attack': case 'lattack': { const t = attackTargets(G, me, m.from, m.a === 'lattack').sort((a, b) => WAR.attack(G, me, m.from, b) - WAR.attack(G, me, m.from, a))[0]; if (T2.from && T2.from !== m.from && (T2.tg.r[m.from] || []).some(x => x.kind === 'go')) return o('die down', c(q('#t2tray .t2d.up')[0])); return at(T2.from === m.from ? t : m.from); }
        case 'sortie': return at(m.from); case 'recruit': { const l = ['r', 'e', 'l'].flatMap(k => recruitSpots(G, me, k)); return at(l[G.log.length % l.length]); }
        case 'dip': { const x = q('#dkObj .nt[data-n=' + m.n + ']')[0]; return x && innerWidth > innerHeight ? o('nation token', c(x)) : box('nat'); } case 'card': { const x = q('#dkObj .hc[data-c=' + m.c + ']')[0]; return innerWidth > innerHeight && x ? o('card', [x.getBoundingClientRect().left + 12, c(x)[1]]) : box('hand'); }
        case 'draw': { const x = q('#dkObj .dkb[data-d=' + m.d.slice(1) + ']')[0]; return x ? o('deck', c(x)) : box('hand'); } case 'hero': case 'minion': return at(m.to); case 'csep': return box('hero');
        case 'charmove': { const g = Object.keys(G.C).find(x => isOnMap(G, x) && (CHARS[x].side || 'D') === me && charTargets(G, x).length); return at(G.C[g]); } case 'nzmove': { const l = riderList(G)[0]; return at(l.indexOf('c:') ? l : G.C[l.slice(2)]); }
        case 'skip': { const x = chip('aside'); return x ? o('aside', c(x)) : lift(); } case 'cult': case 'dropt': { const x = q('#twActs .twr').find(e => !e.classList.contains('quiet')); return x ? o(m.a, c(x)) : lift(); } }
      return o('GAP order ' + JSON.stringify(m), null); })();
      if (window.PH && PH.whole && r0.what && !r0.busy && !/^whole map/.test(r0.what)) { const q = document.querySelector('#phMini').getBoundingClientRect(); return { what: 'back from the whole map', at: [q.left + q.width / 2, q.top + q.height / 2], sig: r0.sig, say: '' }; } return r0;
    }).catch(e => { bad.push('TEST ' + e.message.slice(0, 300)); return { what: 'TEST', at: null, sig: '' }; });
    if (s.end) { end = s; break; }
    if (s.busy) { if (process.env.LOG === '2' && s.what !== lw) console.log(Date.now() - T0, '   ~', lw = s.what); if (Date.now() - idle > 8000) { bad.push('STANDSTILL ' + (s.what || '')); if (SH) await p.screenshot({ path: SH + '/standstill.png' }); break; } await p.waitForTimeout(12); continue; }
    if (s.at && Date.now() - idle > 40) await p.waitForTimeout(45); idle = Date.now(); const kind = s.what.replace(/[ :].*/, ''); if (SH && !seen[kind]) { seen[kind] = 1; await p.waitForTimeout(250); await p.screenshot({ path: `${SH}/${String(Object.keys(seen).length).padStart(2, '0')}-${kind}.png` }); }
    if (s.sig === last) same++; else same = 0; last = s.sig;
    if (!s.at || same > 3) {   // say it once, then let the engine go on
      gaps++; bad.push((s.at ? 'DEAD ' : '') + s.what + ' | ' + s.say); if (SH && gaps < 6) await p.screenshot({ path: `${SH}/gap${gaps}.png` }); if (gaps > 12) break; same = 0; last = '';
      await p.evaluate(() => { T2.zoomClose(); PH.pick = null; T2.pop = null; if (T2.myTurn()) T2.play(AI.move(G, 'normal')); }); await p.waitForTimeout(60); continue; }
    taps++; uses[kind] = (uses[kind] || 0) + 1; if (process.env.LOG) console.log(Date.now() - T0, s.what, '|', s.say); if (ph) await p.touchscreen.tap(s.at[0], s.at[1]); else await p.mouse.click(s.at[0], s.at[1]); await p.waitForTimeout(kind === 'battle' ? 110 : 18);
  }
  const t = end ? '' : ' at round ' + await p.evaluate(() => G.turn); console.log(`${z} ${side} seed ${seed}: ${end ? 'END round ' + end.turn + ' winner ' + JSON.stringify(end.end) : 'NOT FINISHED' + t}, ${taps} taps, ${Math.round((Date.now() - T0) / 1000)} s, ${bad.length} faults\n   ${JSON.stringify(uses)}` + bad.map(x => '\n   ' + x).join('')); await b.close(); process.exit(bad.length || !end ? 1 : 0);
})();
