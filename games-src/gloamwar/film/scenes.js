// What the film shows and says (make-film.js records it). PAGE runs inside the game: the layer with finger, light and line, and the fixed war. scenes = the script, SCRIPT.md tells why.
function PAGE([SEED, WAR]) {
  const FILMWAR = (0, eval)('(' + WAR + ')');
  const st = startGame; startGame = o => st(Object.assign({ seed: SEED }, o));   // the button "First game" starts this war and no other
  const mix = G => { const t = JSON.stringify([G.turn, G.phase, G.used, G.dice, G.rs, G.F, G.pend && G.pend.h, G.pend && G.pend.d && G.pend.d.stage, G.pend && G.pend.d && G.pend.d.round]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h & 0x7fffffff; };
  const mv = AI.raw = AI.move; AI.move = (G, L) => { const s = AI.s; AI.s = mix(G); try { return mv(G, L); } finally { AI.s = s; } };   // the Easy rival's whims hang on the table alone, so every recording is the same war
  const N = 'http://www.w3.org/2000/svg', el = document.createElement('div'); el.id = 'film';
  el.innerHTML = `<style>#film,#film *{pointer-events:none;box-sizing:border-box;animation:none!important;transition:none!important}#film{position:fixed;inset:0;z-index:2147483647;font-family:'Alegreya Sans',sans-serif}#film svg{position:absolute;inset:0;width:100%;height:100%}
   #fui{position:absolute;inset:0;transform-origin:0 0}#fcap{position:absolute;display:flex;align-items:center;gap:12px;background:#2b1236;color:#fff6df;border:2px solid #e9bd4f;border-radius:10px;padding:10px 16px 11px 12px;font-weight:700;font-size:21px;line-height:1.22;text-wrap:balance;box-shadow:0 6px 18px rgba(20,6,28,.45)}
   #fcap i{flex:none;font-style:normal;font-size:15px;line-height:1;color:#2b1236;background:#e9bd4f;border-radius:7px;padding:6px 7px;font-variant-numeric:tabular-nums}@media(min-width:900px){#fcap{font-size:27px;padding:12px 22px 14px 14px}#fcap i{font-size:17px}}
      #fveil .dc{display:grid;gap:12px;text-align:left}#fveil .dc h2{margin:0 0 4px;font-size:1.05em}#fveil .dc p{margin:0;display:grid;grid-template-columns:56px 1fr;gap:16px;align-items:center;font-size:.78em;line-height:1.2;color:#fff6df}#fveil .dc p>span:first-child{width:56px;height:56px;border-radius:10px;background:#fbf3dd;display:grid;place-items:center}#fveil .dc svg{position:static;width:40px;height:40px}#fveil .dc b{color:#ffe9ae}
   #fveil{position:absolute;inset:0;background:#2b1236;color:#ffe9ae;display:grid;place-items:center;text-align:center;font:700 27px/1.4 'Alegreya Sans',sans-serif;padding:30px;opacity:0;text-wrap:balance}@media(min-width:900px){#fveil{font-size:40px;padding:0 200px}}</style>
   <svg><defs><mask id="fmask" maskUnits="userSpaceOnUse" x="0" y="0" width="4000" height="4000"><rect width="4000" height="4000" fill="#fff"/><g id="fhole" fill="#000"></g></mask></defs><g id="fdim"><rect width="4000" height="4000" fill="#1c0a26" fill-opacity=".62" mask="url(#fmask)"/></g><g id="fring" fill="none" stroke="#ffd257" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"></g></svg><div id="fui"><div id="fcap"><i></i><span></span></div><div id="fveil"></div></div>
   <svg id="fhand" viewBox="0 0 64 76" style="width:60px;height:71px;inset:auto"><circle id="frip" cx="17" cy="6" r="0" fill="none" stroke="#ffd257" stroke-width="4"/><path d="M12 9c0-7 11-7 11 0v23l3-1c1-6 10-6 11 0 2-5 10-4 10 2 3-4 10-2 10 4v17c0 13-7 20-19 20-10 0-15-4-20-12L6 45c-4-7 4-12 9-6z" transform="translate(0 0)" fill="#ffe3bd" stroke="#2b1236" stroke-width="3" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(el); const $ = s => el.querySelector(s), seen = new WeakSet(); let H = [], cy = null;
  const map = r => [MV.tx + r[0] * MV.k, MV.ty + r[1] * MV.k], one = w => {   // what a word of the script means on the screen
    if (Array.isArray(w)) return { l: w[0], t: w[1], r: w[2], b: w[3] };
if (w.startsWith('army:')) { const e = document.querySelector(`[id^="tok-${w.slice(5)}-"] .figs`) || document.querySelector(`[id^="tok-${w.slice(5)}-"] .ts`), q = e && e.getBoundingClientRect(), a = map([REG[w.slice(5)].x, REG[w.slice(5)].y]); return e && { l: q.left, t: q.top, r: q.right, b: Math.max(q.bottom, 0) }; }
    if (w.startsWith('r:')) { const b = PH.box([w.slice(2)]), V = PH.view(), a = map([b.l, b.t]), c = map([b.r, b.b]); return { l: Math.max(V.l + 4, a[0]), t: Math.max(V.t + 4, a[1]), r: Math.min(V.r - 4, c[0]), b: Math.min(V.b - 4, c[1]) }; }
    if (w.startsWith('town:')) { const q = REG[w.slice(5)], a = map([q.x, q.y]), s = innerWidth < 900 ? 24 : 26; return { l: a[0] - s, r: a[0] + s, t: a[1] - s, b: a[1] + s }; }
    if (w.startsWith('land:')) { const V = PH.view(), P = REGIONS.filter(q => q.nat === w.slice(5)).map(q => q.poly.map(map)), a = P.flat(), x = a.map(q => q[0]), y = a.map(q => q[1]); return { l: Math.max(V.l, Math.min(...x)), t: Math.max(V.t, Math.min(...y)), r: Math.min(V.r, Math.max(...x)), b: Math.min(V.b, Math.max(...y)), soft: 1, d: P.map(p => 'M' + p.map(q => q.map(n => n.toFixed(1))).join('L') + 'Z').join('') }; }   // all of a nation's land, along its borders
    if (w === 'road') { const e = document.querySelector('.rway path'), V = PH.view(); return e && { l: V.l + V.w * .3, t: V.t + V.h * .3, r: V.l + V.w * .7, b: V.t + V.h * .7, soft: 25, way: e.getAttribute('d') }; }   // the dotted road itself
    if (w.startsWith('txt:')) { const e = [...document.body.querySelectorAll('*')].filter(x => !el.contains(x) && x.textContent.includes(w.slice(4)) && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').pop(); if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }
    if (w.startsWith('die:')) { const e = document.querySelector('#t2tray .t2d[data-w=' + w.slice(4) + ']'), q = e && e.getBoundingClientRect(); return e && { l: q.left, t: q.top, r: q.right, b: q.bottom + (innerWidth < 900 ? 20 : 16) }; }
    const m = /^(.*?)(?:~(.+))?$/.exec(w), e = [...document.querySelectorAll(m[1])].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && (!m[2] || x.textContent.includes(m[2])))[0]; if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  };
  window.FILM = {
    one,
    at(w) {   // where the finger goes: for a place on the map a point that really belongs to it, as near its middle as possible
      const m = typeof w === 'string' && /^(army|town|r):(\w+)/.exec(w), r = one(w); if (!m) return r && [(r.l + r.r) / 2, (r.t + r.b) / 2]; const q = REG[m[2]], c = map([q.x, q.y]);
      for (let d = 0; d < 60; d += 4) for (let a = 0; a < 6.28; a += .5) { const x = c[0] + d * Math.cos(a), y = c[1] + d * Math.sin(a), e = document.elementFromPoint(x, y), g = e && e.closest('[data-tap]'); if (g && (g.getAttribute('data-tap').split(':')[1] === q.id)) return [x, y]; } return c;
    },
    step(ms) { document.getAnimations().forEach(a => { if (a.playState === 'finished' || a.playState === 'idle') return; const e = a.effect && a.effect.getComputedTiming().endTime; if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; } const t = (+a.currentTime || 0) + ms; if (e !== Infinity && t >= e) a.finish(); else a.currentTime = t; }); },   // style animations go by the stepped clock too
    cam(what, zmax) {   // the part of the picture these things need, in the picture's own proportions, with room for the line
      const W = innerWidth, V = innerHeight, R = what.map(w => one(w.split('|')[0])).filter(Boolean), l = Math.min(...R.map(r => r.l)), t = Math.min(...R.map(r => r.t)), r = Math.max(...R.map(r => r.r)), b = Math.max(...R.map(r => r.b)), z = Math.max(1, Math.min(zmax, W * .84 / (r - l), V * .56 / (b - t))), w = W / z, h = V / z;
      return { z, x: Math.max(0, Math.min(W - w, (l + r) / 2 - w / 2)), y: Math.max(0, Math.min(V - h, (t + b) / 2 - h / 2)) };
    },
    say(text, rings, o) {
      const W = innerWidth, V = innerHeight, c = $('#fcap'), m = o.cam, z = m.z, scr = r => ({ l: (r.l - m.x) * z, t: (r.t - m.y) * z, r: (r.r - m.x) * z, b: (r.b - m.y) * z, soft: r.soft }), pad = 5 / z;
      H = rings.map(w => { const [q, tag] = w.split('|'), r = one(q); return r && Object.assign({}, r, { tag }); }).filter(r => r && r.r - r.l > 4).map(r => ({ l: Math.max(2, r.l - pad), t: Math.max(2, r.t - pad), r: Math.min(W - 2, r.r + pad), b: Math.min(V - 2, r.b + pad), soft: r.soft, d: r.d, way: r.way, tag: r.tag }));
      c.querySelector('i').textContent = o.scene + '/' + o.of; c.querySelector('span').textContent = text; c.style.width = 'auto'; c.style.left = '0'; c.style.top = '0'; c.style.maxWidth = Math.min(W - 20, 620) + 'px'; c.style.width = W < 900 ? W - 20 + 'px' : 'max-content';
      const w = c.offsetWidth, h = c.offsetHeight, S = H.map(scr), keep = S.concat((o.keep || []).map(one).filter(Boolean).map(scr)).concat(H.filter(r => r.tag).map(r => scr({ l: r.l, r: r.r, t: r.t - 34 / z, b: r.b + 34 / z }))), tx = S.length ? (S[0].l + S[0].r) / 2 : W / 2, ty = S.length ? (S[0].t + S[0].b) / 2 : V * .5; let best = null;
      for (let y = 10; y <= V - h - 10; y += 6) for (let x = 10; x <= W - w - 10; x += 24) { let k = 0; keep.forEach(r => { const ox = Math.min(x + w + 8, r.r) - Math.max(x - 8, r.l), oy = Math.min(y + h + 8, r.b) - Math.max(y - 8, r.t); if (ox > 0 && oy > 0) k += r.soft ? ox * oy * .02 * r.soft : 9000 + ox * oy; }); k += Math.abs(y + h / 2 - ty) * .6 + Math.abs(x + w / 2 - tx) * .4 + (cy ? Math.abs(y - cy[1]) * .5 + Math.abs(x - cy[0]) * .3 : 0); if (!best || k < best.k) best = { k, x, y }; }
      c.style.left = best.x + 'px'; c.style.top = best.y + 'px'; cy = [best.x, best.y]; if (best.k > 9000) console.log('covered ' + text);
      const rr = q => { const R = 12 / z; return `M${q.l + R} ${q.t}H${q.r - R}a${R} ${R} 0 0 1 ${R} ${R}V${q.b - R}a${R} ${R} 0 0 1 -${R} ${R}H${q.l + R}a${R} ${R} 0 0 1 -${R} -${R}V${q.t + R}a${R} ${R} 0 0 1 ${R} -${R}z`; };
      const M = `translate(${MV.tx} ${MV.ty}) scale(${MV.k})`, way = (q, w) => `<path d="${q.way}" transform="${M}" fill="none" stroke-width="${w / MV.k}"`; $('#fhole').innerHTML = H.map(q => q.way ? way(q, 34) + ' stroke="#000" stroke-linecap="round"/>' : `<path d="${q.d || rr(q)}"/>`).join('');
      $('#fring').setAttribute('stroke-width', 4 / z); $('#fring').innerHTML = H.map(q => q.way ? way(q, 7) + ` stroke-dasharray="${.1 / MV.k} ${15 / MV.k}"/>` : `<path d="${q.d || rr(q)}"/>`).join('') + H.filter(q => q.tag).map(q => { const f = 20 / z, low = q.tag[0] === '_', s = q.tag.replace('_', ''), w = s.length * f * .56 + 16 / z, x = Math.max(m.x + w / 2 + 8 / z, Math.min(m.x + W / z - w / 2 - 8 / z, (q.l + q.r) / 2)), y = low ? q.b + 33 / z : q.t; return `<rect x="${x - w / 2}" y="${y - 31 / z}" width="${w}" height="${28 / z}" rx="${7 / z}" fill="#e9bd4f" stroke="#2b1236" stroke-width="${2 / z}"/><text x="${x}" y="${y - 10 / z}" text-anchor="middle" font-size="${f}" font-weight="700" fill="#2b1236" stroke="none">${s}</text>`; }).join(''); return H;
    },
    veil(t, html) { if (html) $('#fveil').innerHTML = t; else $('#fveil').textContent = t; cy = null; },
    dice() { const row = (f, n, w) => `<p><span>${ico(FACE_ICON[f], FACE_INK[f], 40)}</span><span><b>${n}:</b> ${w}</span></p>`; return '<div class="dc"><h2>What your dice can do</h2>' + row('C', DICE.word('C'), 'walk the relic, move a hero') + row('M', DICE.word('M'), 'new troops, or a nation one step nearer to war') + row('X', DICE.word('X'), 'march, attack, or use as ' + DICE.word('M')) + row('E', DICE.word('E'), 'play or draw a card') + row('W', DICE.word('W'), 'any of these') + '</div>'; },
    paint(d) { const F = d.F, O = d.O, m = d.cam; $('#fui').style.transform = `translate(${m.x}px,${m.y}px) scale(${1 / m.z})`; $('#fdim').style.opacity = O.dim; $('#fring').style.opacity = O.ring || 0; $('#fcap').style.opacity = O.cap; $('#fveil').style.opacity = O.veil || 0; const h = $('#fhand'); h.style.opacity = F.o; h.style.left = F.x - 16 + 'px'; h.style.top = F.y - 5 + 'px'; h.style.transformOrigin = '16px 5px'; h.style.transform = `scale(${F.s})`; $('#frip').setAttribute('r', F.r ? 6 + F.r * 16 : 0); $('#frip').style.opacity = F.r ? 1.1 - F.r : 0; h.style.overflow = 'visible'; },
    war(salt, end) { return FILMWAR(SEED, salt, 'ds15', end); },
    load(j) { G = JSON.parse(j); G.first = { told: {}, was: null, stage: G.turn < 3 ? 3 : 4, card: '', hp: vpOf(G, 'G') }; FG.NOTES.forEach(n => { G.first.told[n[0]] = 1; }); ls('gw-save', { G, side: 'D', level: 'easy', mode: 'quick' }); resumeGame(); },
    mine: () => T2.myTurn() && !DIR.busy() && !DIR.moving && !SIMPLE.pending && !G.pend
  };
}
// ---- the script. Every line at most 12 words; 'rings' = what it is about, everything else is dimmed
const mine = () => FILM.mine(), coin = () => { const e = document.querySelector('#t2bdice .btile span'), q = e && e.getBoundingClientRect(); return !!q && q.height > 40 && q.width / q.height > .97; };   // coin: the tile lies flat
const wrap = (A, of) => Object.assign({}, A, { say: (t, r, o) => A.say(t, r, Object.assign({ of }, o)) });

async function first(A0) {   // part 1: Your first round
  const A = wrap(A0, 9), { say, tap, run, fast, hush, phone } = A, look = async r => { await A.ev(r => { PH.look(r, .55); }, r); await run(.5); }, nats = '#dkObj .ob.nats';
  const stage = async () => { await fast(20, () => !!FILM.one('.stc.done #stGo')); await run(.75); await tap('#stGo'); await run(1.1); await tap('#stGo'); await run(.2); };   // the game's own cards: this stage is done, the next one begins
  await A.scene(1); await A.rest('#startB'); await run(.2); await tap('#startB'); await run(.8);
  const lists = ['.aimw ul:nth-of-type(1)', '.aimw ul:nth-of-type(2)'];
  await say('Win: relic to the Furnace, or 4 city points.', [lists[0]], { keep: lists }); await say('Lose: 12 corruption, or 10 points for him.', [lists[1]], { keep: lists }); await tap('#warGo'); await hush(); await run(.4);
  await A.scene(2); await say('Blue is yours, red is his.', ['army:lanternvale', 'army:hollowdeep'], { zoom: ['army:lanternvale', 'army:hollowdeep'] });
  await say('Shield: troops. Yellow: riders in armour.', ['army:lanternvale'], { zoom: ['army:lanternvale', 'army:hollowdeep'] });
  await say('His cities score for you.', ['town:coldmoor|city: 1 point', 'town:cragmaw|_stronghold: 2 points'], { zoom: ['town:coldmoor', 'town:cragmaw'] });
  await say('The relic walks this road: 15 steps.', ['road', '#company']);
  await A.scene(3); await say('Roll your dice: each die is one action.', ['#twActs .twr.gold']); await tap('#twActs .twr.gold'); await hush(); await run(.6); await fast(20, mine);
  await A.card(await A.ev(() => FILM.dice()), 6, 'What your dice can do: Envoy, Levy, Legion, Decree, Any');
  await A.scene(4); await tap('die:Envoy'); await run(.1); await tap('#company'); await run(.2);
  await say('His Watch: a 6 on this die finds it.', ['#dkHt'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await hush(); await run(1.7);
  await fast(20, () => !!DIR.cur && DIR.cur.side === 'G'); await say('Now he uses one die.', ['#dkRv'], { bright: 1 }); await hush(); await stage();
  await A.scene(5); await tap('die:Decree'); await tap(phone ? '#dkObj .ob.hand' : '#dkObj .hc[data-c=ds15]'); await run(.3); if (phone) { await tap('#t2zoom .phcard[data-c=ds15]'); await run(.3); }
  await say('Upper half: used now. Lower half: in battle.', ['txt:Raise 1 Monks unit', 'txt:3 Court dice at most'], { keep: ['#phPlay'] }); await tap('#phPlay'); await A.until(8, () => !!FILM.one('#twActs .twr~joins at Argyra')); await tap('#twActs .twr~joins at Argyra'); await hush(); await A.until(8, () => units(G.A.silverbough) === 4 && !G.pend); await run(.3);
  await say('One troop, one card. Hero Kosmas adds another.', ['army:silverbough', phone ? '#dkObj .ob.hand' : '#dkObj .hc']); await hush(); await fast(20, mine);
  await A.scene(6); await say('Any: here used as Levy.', ['die:Any']); await look(['citadel', 'crossing', 'seawatch']);
  await say('Golden City sleeps. At peace it may not attack.', ['land:au'], { zoom: ['land:au'] }); await tap('die:Any'); await hush(); await tap(phone ? nats : '#dkObj .nt[data-n=au]'); await run(1);
  await tap(phone ? '#t2zoom [data-n=au]' : 'txt:Call them'); await hush(); await run(.6);
  await say('A hero, card or attack wakes it.', [nats], { zoom: [nats] }); await say('One more step: at war. Then it may attack.', [nats], { zoom: [nats] }); await hush(); await stage();
  await A.scene(7); await look(['citadel', 'crossing', 'wraithpass']); await say('Legion: guard a weak town beside a big red army.', ['army:crossing', 'army:wraithpass'], { zoom: ['army:crossing', 'army:wraithpass'] }); await tap('die:Legion'); await hush(); await tap('army:citadel'); await run(.1); await tap('army:crossing'); await A.until(4, () => !!FILM.one('txt:marches to Porthmos')); await run(.3);
  await tap('[data-tf="0"]'); await run(.2); await say('Leave one to hold the town.', ['#dkTroop'], { keep: ['#twActs'] }); await tap('txt:3 of 4 troops'); await hush(); await run(6, () => !!FILM.one('txt:Done')); await tap('txt:Done'); await run(.5);
  await A.scene(8); await A.cut('Round 2: dice back, two new cards', async () => { await A.skip(60, () => G.turn === 2 && !!FILM.one('#twActs .twr~Roll')); await A.ev(() => document.querySelector('#twActs .twr.gold').click()); await A.skip(30, mine); await A.skip(20, () => FILM.mine() && !!FILM.one('#t2tray .t2lamp') && !!FILM.one('#dkSide button~A plan')); });
  await say('Lamp: change one die a round. Then he gets it.', ['#t2tray .t2lamp']);
  await A.scene(9); await say('Stuck? Tap A plan?', ['#dkSide button~A plan']); await A.point('#dkSide button~A plan');
}

async function second(A0) {   // part 2: The Watch, battle, victory
  const A = wrap(A0, 5), { say, tap, run, fast, hush, cut } = A, W = {}; for (const [k, s, e] of [['fight', 608, 3], ['city', 14, 5], ['seen', 71, 7], ['end', 634]]) W[k] = await A.ev(([s, e, k]) => { const o = FILM.war(s, e); return { fight: o.battle, city: o.walkin, seen: o.seen, end: { g: o.last } }[k]?.g; }, [s, e, k]);
  const st = j => A.ev(j => { if (!j) return 'nothing'; const g = JSON.parse(j), h = G; G = g; const w = SIMPLE.track().w; G = h; return 'round ' + g.turn + ' step ' + w + ' corruption ' + g.F.taint + ' heroes ' + Object.values(g.C).filter(x => x === 'F').length + ' points ' + vpOf(g, 'D') + '/' + vpOf(g, 'G'); }, j), later = j => async () => { await A.ev(j => FILM.load(j), j); await A.skip(.4); }, calm = (j, r) => async () => { await later(j)(); await A.skip(12, mine); await A.ev(r => { const c = TB.coPos(G), d = q => Math.hypot(q.x - c[0], q.y - c[1]); const ids = r || [REGIONS.slice().sort((a, b) => d(a) - d(b))[0].id]; if (!PH.wide()) DIR.glide(PH.cam(ids, .5, PH.minK(), PH.read()), 380, 'look', () => {}); }, r || null); await A.skip(.8, null); };
  const want = { fight: 'round 2 step 2 corruption 0 heroes 7 points 0/0', city: 'round 4 step 3 corruption 0 heroes 6 points 0/0', seen: 'round 6 step 8 corruption 2 heroes 5 points 0/1', end: 'round 13 step 14 corruption 4 heroes 5 points 2/3' }; for (const k in want) { const is = await st(W[k]); if (is !== want[k]) throw new Error('the war went another way, the cards would lie: ' + is + ' instead of ' + want[k]); }
  // 1 the battle
  await cut('The Watch, battle, victory', null, null, 1); await A.scene(1); await cut('Round 2: he attacks Porthmos', later(W.fight)); await fast(20, () => !!FILM.one('txt:Throw your dice') && !DIR.busy());
  await say('Each side throws one die per troop, five at most.', ['.bscene .bside.me', '.bscene .bside.he']);
  await say('Play a card: he throws 3 dice at most.', ['[data-bc=ds01]'], { keep: ['.bact'] }); await tap('[data-bc=ds01]'); await hush(); await run(.6); await tap('txt:Throw your dice'); await run(2); await fast(12, () => !!FILM.one('[data-ba="1"]') && !DIR.busy());
  await say('You hit with 5 or 6. Walls: he needs a 6.', ['.bdr.mine', '.bdr.his']);
  await say('You choose who pays: a foot soldier, or a rider.', ['[data-ba="0"]', '[data-ba="1"]']); await tap('[data-ba="0"]'); await hush(); await run(1);
  await say('He lost 2, you lost 1. He goes home.', ['.bban.me', '.bban.he']); await hush();
  // 2 a city
  await A.scene(2); await cut('Round 4: his stronghold Phasma Pass stands empty', calm(W.city, ['wraithpass', 'coppertor']));
  await say('No guards here: just march in.', ['r:wraithpass', 'army:coppertor'], { zoom: ['r:wraithpass', 'army:coppertor'] }); await tap('army:coppertor'); await hush(); await run(.3); await tap('r:wraithpass'); await run(.4); await tap('#twActs .twr.gold'); await A.until(10, () => vpOf(G, 'D') === 2); await run(1.2);
  await say('A stronghold: 2 points. You need 4.', ['#t2goal'], { zoom: ['#t2goal'] });
  // 3 found, paid, placed
  await A.scene(3); await cut('Round 6: relic at step 8, corruption 2', calm(W.seen)); await say('Relic +4: it walked 4 steps unseen.', ['#company'], { zoom: ['#company'] }); await tap('#company'); await hush(); await run(.2);
  await say('Second step: 5 or 6 finds it. New round: 6 again.', ['#dkHt']); await tap('txt:Walk one step'); await hush(); await run(8, () => !!FILM.one('#t2bag') && !!DIR.waiting); await run(.2);
  await say('Found! Draw a tile: it says how much it hurts.', ['#t2bdice']); await tap('#t2bag'); await hush(); await run(6, coin); await run(.8); await A.until(12, () => !!FILM.one('#twActs .twr~relic takes') && !DIR.busy());
  await say('Who pays: the relic, or a hero, gone for good?', ['#twActs .twr~relic takes', '#twActs .twr~falls for it', '#twActs .twr~by lot'], { zoom: ['#twActs'], more: 1.2 }); await tap('#twActs .twr~relic takes'); await hush(); await A.until(12, () => G.pend && G.pend.h === 'reveal' && !DIR.busy() && !DIR.moving && Object.keys(T2.tg.r || {}).length > 0); await run(.4); await A.shot('p1');
  await say('He saw it! Place it: gold keeps every step.', ['r:charglen', 'r:coppertor'], { zoom: ['r:charglen', 'r:coppertor'] }); await tap('town:charglen'); await hush(); await A.until(8, () => G.F.loc === 'charglen' && !G.pend); await run(1.2); await A.shot('p3');
  await say('Seen, it cannot walk. An Envoy die hides it again.', ['#company']); await hush();
  // 4 the end
  await A.scene(4); await cut('Round 13: relic one step away, corruption 4', calm(W.end)); await tap('#company'); await run(.2);
  await say('Last road: here every step draws a tile.', ['txt:On the Furnace Road'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await hush(); await run(8, () => !!FILM.one('#t2bag')); await run(.2); await tap('#twActs .twr~Draw a tile'); await run(6, coin); await run(.3); await tap('#twActs .twr~Go on'); await run(.5);
  await say('It costs 3. Below 12 you are safe.', ['#twActs .twr~relic takes'], { zoom: ['#twActs'] }); await tap('#twActs .twr~relic takes'); await hush(); await run(12, () => document.getElementById('res').classList.contains('on')); await run(3.2);
  // 5 now you
  await A.scene(5); await cut('Now you', async () => { await A.ev(() => { localStorage.removeItem('gw-first'); showTitle(); }); await A.skip(1); });
  await say('Tap First game. Good luck!', ['#startB']); await A.point('#startB');
}
const PARTS = [{ n: 1, t: 'Your first round', f: first }, { n: 2, t: 'The Watch, battle, victory', f: second }];
module.exports = { PAGE, PARTS };
