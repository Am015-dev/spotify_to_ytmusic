// What the film shows and says (make-film.js records it). PAGE runs inside the game: the layer with finger, light and line, and the fixed war. scenes = the script, SCRIPT.md tells why.
function PAGE([SEED, WAR]) {
  const FILMWAR = (0, eval)('(' + WAR + ')');
  const st = startGame; startGame = o => st(Object.assign({ seed: SEED }, o));   // the button "First game" starts this war and no other
  const mix = G => { const t = JSON.stringify([G.turn, G.phase, G.used, G.dice, G.rs, G.F, G.pend && G.pend.h, G.pend && G.pend.d && G.pend.d.stage, G.pend && G.pend.d && G.pend.d.round]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h & 0x7fffffff; };
  const mv = AI.raw = AI.move; AI.move = (G, L) => { const s = AI.s; AI.s = mix(G); try { return mv(G, L); } finally { AI.s = s; } };   // the Easy rival's whims hang on the table alone, so every recording is the same war
  const N = 'http://www.w3.org/2000/svg', el = document.createElement('div'); el.id = 'film';
  el.innerHTML = `<style>#film,#film *{pointer-events:none;box-sizing:border-box;animation:none!important;transition:none!important}#film{position:fixed;inset:0;z-index:2147483647;font-family:'Alegreya Sans',sans-serif}#film svg{position:absolute;inset:0;width:100%;height:100%}
   #fcap{position:absolute;display:flex;align-items:center;gap:12px;background:#2b1236;color:#fff6df;border:2px solid #e9bd4f;border-radius:10px;padding:10px 16px 11px 12px;font-weight:700;font-size:21px;line-height:1.22;text-wrap:balance;box-shadow:0 6px 18px rgba(20,6,28,.45)}
   #fcap i{flex:none;font-style:normal;font-size:15px;line-height:1;color:#2b1236;background:#e9bd4f;border-radius:7px;padding:6px 7px;font-variant-numeric:tabular-nums}@media(min-width:900px){#fcap{font-size:27px;padding:12px 22px 14px 14px}#fcap i{font-size:17px}}
      #fveil{position:absolute;inset:0;background:#2b1236;color:#ffe9ae;display:grid;place-items:center;text-align:center;font:700 27px/1.4 'Alegreya Sans',sans-serif;padding:30px;opacity:0;text-wrap:balance}@media(min-width:900px){#fveil{font-size:40px;padding:0 200px}}</style>
   <svg><defs><mask id="fmask" maskUnits="userSpaceOnUse" x="0" y="0" width="4000" height="4000"><rect width="4000" height="4000" fill="#fff"/><g id="fhole" fill="#000"></g></mask></defs><g id="fdim"><rect width="4000" height="4000" fill="#1c0a26" fill-opacity=".62" mask="url(#fmask)"/></g><g id="fring" fill="none" stroke="#ffd257" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"></g></svg><div id="fcap"><i></i><span></span></div><div id="fveil"></div>
   <svg id="fhand" viewBox="0 0 64 76" style="width:60px;height:71px;inset:auto"><circle id="frip" cx="17" cy="6" r="0" fill="none" stroke="#ffd257" stroke-width="4"/><path d="M12 9c0-7 11-7 11 0v23l3-1c1-6 10-6 11 0 2-5 10-4 10 2 3-4 10-2 10 4v17c0 13-7 20-19 20-10 0-15-4-20-12L6 45c-4-7 4-12 9-6z" transform="translate(0 0)" fill="#ffe3bd" stroke="#2b1236" stroke-width="3" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(el); const $ = s => el.querySelector(s), seen = new WeakSet(); let H = [], cy = null;
  const map = r => [MV.tx + r[0] * MV.k, MV.ty + r[1] * MV.k], one = w => {   // what a word of the script means on the screen
    if (Array.isArray(w)) return { l: w[0], t: w[1], r: w[2], b: w[3] };
if (w.startsWith('army:')) { const e = document.querySelector(`[id^="tok-${w.slice(5)}-"] .figs`) || document.querySelector(`[id^="tok-${w.slice(5)}-"] .ts`), q = e && e.getBoundingClientRect(), a = map([REG[w.slice(5)].x, REG[w.slice(5)].y]); return e && { l: q.left, t: q.top, r: q.right, b: Math.max(q.bottom, 0) }; }
    if (w.startsWith('r:')) { const b = PH.box([w.slice(2)]), V = PH.view(), a = map([b.l, b.t]), c = map([b.r, b.b]); return { l: Math.max(V.l + 4, a[0]), t: Math.max(V.t + 4, a[1]), r: Math.min(V.r - 4, c[0]), b: Math.min(V.b - 4, c[1]) }; }
    if (w.startsWith('land:')) { const V = PH.view(), P = REGIONS.filter(q => q.nat === w.slice(5)).map(q => q.poly.map(map)), a = P.flat(), x = a.map(q => q[0]), y = a.map(q => q[1]); return { l: Math.max(V.l, Math.min(...x)), t: Math.max(V.t, Math.min(...y)), r: Math.min(V.r, Math.max(...x)), b: Math.min(V.b, Math.max(...y)), soft: 1, d: P.map(p => 'M' + p.map(q => q.map(n => n.toFixed(1))).join('L') + 'Z').join('') }; }   // all of a nation's land, along its borders
    if (w === 'road') { const e = document.querySelector('.rway path'), V = PH.view(); return e && { l: V.l + V.w * .3, t: V.t + V.h * .3, r: V.l + V.w * .7, b: V.t + V.h * .7, soft: 1, way: e.getAttribute('d') }; }   // the dotted road itself
    if (w.startsWith('txt:')) { const e = [...document.body.querySelectorAll('*')].filter(x => !el.contains(x) && x.textContent.includes(w.slice(4)) && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').pop(); if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }
    if (w.startsWith('die:')) { const e = document.querySelector('#t2tray .t2d[data-w=' + w.slice(4) + ']'), q = e && e.getBoundingClientRect(); return e && { l: q.left, t: q.top, r: q.right, b: q.bottom + (innerWidth < 900 ? 20 : 16) }; }
    const m = /^(.*?)(?:~(.+))?$/.exec(w), e = [...document.querySelectorAll(m[1])].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && (!m[2] || x.textContent.includes(m[2])))[0]; if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  };
  window.FILM = {
    one,
    at(w) { if (typeof w === 'string' && w.startsWith('army:')) { const q = REG[w.slice(5)]; return map([q.x, q.y]); } const r = one(w); return r && [(r.l + r.r) / 2, (r.t + r.b) / 2]; },
    step(ms) { document.getAnimations().forEach(a => { if (a.playState === 'finished' || a.playState === 'idle') return; const e = a.effect && a.effect.getComputedTiming().endTime; if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; } const t = (+a.currentTime || 0) + ms; if (e !== Infinity && t >= e) a.finish(); else a.currentTime = t; }); },   // style animations go by the stepped clock too
    say(text, rings, o) {
      const W = innerWidth, V = innerHeight, c = $('#fcap'); H = rings.map(one).filter(r => r && r.r - r.l > 4).map(r => ({ l: Math.max(2, r.l - 5), t: Math.max(2, r.t - 5), r: Math.min(W - 2, r.r + 5), b: Math.min(V - 2, r.b + 5), soft: r.soft, d: r.d, way: r.way }));
      c.querySelector('i').textContent = o.scene + '/' + o.of; c.querySelector('span').textContent = text; c.style.width = 'auto'; c.style.left = '0'; c.style.top = '0'; c.style.maxWidth = Math.min(W - 20, 620) + 'px'; c.style.width = W < 900 ? W - 20 + 'px' : 'max-content';
      const w = c.offsetWidth, h = c.offsetHeight, keep = H.concat((o.keep || []).map(one).filter(Boolean)).concat(o.F ? [{ l: o.F.x - 14, t: o.F.y - 8, r: o.F.x + 44, b: o.F.y + 70, soft: 1 }] : []), tx = H.length ? (H[0].l + H[0].r) / 2 : W / 2, ty = H.length ? (H[0].t + H[0].b) / 2 : V * .5; let best = null;
      for (let y = 10; y <= V - h - 10; y += 6) for (let x = 10; x <= W - w - 10; x += 24) { let k = 0; keep.forEach(r => { const ox = Math.min(x + w + 8, r.r) - Math.max(x - 8, r.l), oy = Math.min(y + h + 8, r.b) - Math.max(y - 8, r.t); if (ox > 0 && oy > 0) k += r.soft ? ox * oy * .02 : 9000 + ox * oy; }); k += Math.abs(y + h / 2 - ty) * .6 + Math.abs(x + w / 2 - tx) * .4 + (cy ? Math.abs(y - cy[1]) * .5 + Math.abs(x - cy[0]) * .3 : 0); if (!best || k < best.k) best = { k, x, y }; }
      c.style.left = best.x + 'px'; c.style.top = best.y + 'px'; cy = [best.x, best.y]; if (best.k > 9000) console.log('covered ' + text);
      const rr = q => { const R = 12; return `M${q.l + R} ${q.t}H${q.r - R}a${R} ${R} 0 0 1 ${R} ${R}V${q.b - R}a${R} ${R} 0 0 1 -${R} ${R}H${q.l + R}a${R} ${R} 0 0 1 -${R} -${R}V${q.t + R}a${R} ${R} 0 0 1 ${R} -${R}z`; };
      const M = `translate(${MV.tx} ${MV.ty}) scale(${MV.k})`, way = (q, w) => `<path d="${q.way}" transform="${M}" fill="none" stroke-width="${w / MV.k}"`; $('#fhole').innerHTML = H.map(q => q.way ? way(q, 34) + ' stroke="#000" stroke-linecap="round"/>' : `<path d="${q.d || rr(q)}"/>`).join(''); $('#fring').innerHTML = H.map(q => q.way ? way(q, 7) + ` stroke-dasharray="${.1 / MV.k} ${15 / MV.k}"/>` : `<path d="${q.d || rr(q)}"/>`).join(''); return H;
    },
    veil(t) { $('#fveil').textContent = t; cy = null; },
    paint(d) { const F = d.F, O = d.O; $('#fdim').style.opacity = O.dim; $('#fring').style.opacity = O.ring || 0; $('#fcap').style.opacity = O.cap; $('#fveil').style.opacity = O.veil || 0; const h = $('#fhand'); h.style.opacity = F.o; h.style.left = F.x - 16 + 'px'; h.style.top = F.y - 5 + 'px'; h.style.transformOrigin = '16px 5px'; h.style.transform = `scale(${F.s})`; $('#frip').setAttribute('r', F.r ? 6 + F.r * 16 : 0); $('#frip').style.opacity = F.r ? 1.1 - F.r : 0; h.style.overflow = 'visible'; },
    war(salt, end) { return FILMWAR(SEED, salt, 'ds15', end); },
    load(j) { G = JSON.parse(j); G.first = { told: {}, was: null }; FG.NOTES.forEach(n => { G.first.told[n[0]] = 1; }); ls('gw-save', { G, side: 'D', level: 'easy', mode: 'quick' }); resumeGame(); },
    mine: () => T2.myTurn() && !DIR.busy() && !DIR.moving && !SIMPLE.pending && !G.pend
  };
}
// ---- the script. Every line at most 12 words; 'rings' = what it is about, everything else is dimmed
const mine = () => FILM.mine(), coin = () => { const e = document.querySelector('#t2bdice .btile span'), q = e && e.getBoundingClientRect(); return !!q && q.height > 40 && q.width / q.height > .97; };   // coin: the tile lies flat
const wrap = (A, of) => Object.assign({}, A, { say: (t, r, o) => A.say(t, r, Object.assign({ of }, o)) });

async function first(A0) {   // part 1: Your first round
  const A = wrap(A0, 9), { say, tap, run, fast, light, hush, phone } = A, look = async r => { await A.ev(r => { PH.look(r, .55); }, r); await run(.6); };
  await A.scene(1); await A.rest('#startB'); await run(.3); await tap('#startB'); await run(.6);
  await say('You are the Empire. Win: bring the relic to the Furnace.', ['.aimw ul:nth-of-type(1) li:nth-child(1)', '.aimap']);
  await say("Or win: hold 4 points of the Night Court's cities.", ['.aimw ul:nth-of-type(1) li:nth-child(2)']);
  await say('He wins at 12 corruption, or with 10 points of yours.', ['.aimw ul:nth-of-type(2)']); await tap('#warGo'); await hush(); await run(.6);
  await A.scene(2); await say('Blue is yours, red is his.', ['army:lanternvale', 'army:hollowdeep']);
  await say('Shield: troops. Yellow: how many ride in armour.', ['army:lanternvale']);
  await say('The relic walks this road: 15 steps.', ['road', '#company']);
  await A.scene(3); await say('Roll your dice: each die is one action.', ['#twActs .twr.gold']); await tap('#twActs .twr.gold'); await hush(); await run(.8); await fast(20, mine);
  await A.scene(4); await say('Envoy: walk the relic, or move a hero.', ['die:Envoy']); await tap('die:Envoy'); await hush(); await run(.2); await tap('#company'); await run(.3);
  await say('His Watch box: a 6 on this die finds the relic.', ['#dkHt'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await hush(); await run(1.2);
  await run(.9);
  await fast(20, () => !!DIR.cur && DIR.cur.side === 'G'); await say('Now he uses one of his dice.', ['#dkRv'], { bright: 1 }); await hush(); await fast(20, mine);
  await A.scene(5); await say('Decree: play a card, or draw one.', ['die:Decree']); await tap('die:Decree'); await hush(); await A.shot('d1'); await tap(phone ? '#dkObj .ob.hand' : '#dkObj .hc[data-c=ds15]'); await run(.4); await A.shot('d2'); if (phone) { await tap('#t2zoom .phcard[data-c=ds15]'); await run(.4); } await A.shot('d3');
  await run(.5); await tap('#phPlay'); await A.until(8, () => !!FILM.one('#twActs .twr~joins at Argyra')); await tap('#twActs .twr~joins at Argyra'); await hush(); await A.shot('d4'); await A.until(8, () => units(G.A.silverbough) === 4 && !G.pend); await run(.4); await A.shot('d5');
  await say('One more troop, and two new cards.', ['army:silverbough', phone ? '#dkObj .ob.hand' : '#dkObj .hc']); await hush(); await fast(20, mine);
  await A.scene(6); await say('Any: use it as the face you need.', ['die:Any']); await look(['citadel', 'crossing', 'seawatch']);
  await say('Golden City sleeps. Nations at peace may not attack.', ['land:au']); await tap('die:Any'); await hush(); await run(.2); await tap(phone ? '#dkObj .ob.nats' : '#dkObj .nt[data-n=au]'); await run(.6); await A.shot('n1');
  await run(.6); await tap(phone ? '#t2zoom [data-n=au]' : 'txt:Call them'); await hush(); await run(.8);
  await say('One step from war. A hero or attack must wake it.', ['#dkObj .ob.nats']); await hush(); await fast(25, mine);
  await A.scene(7); await say('Legion: march, attack, or use as Levy.', ['die:Legion']);
  await say('Guard a weak town beside a big red army.', ['army:crossing', 'army:wraithpass']); await tap('die:Legion'); await hush(); await tap('army:citadel'); await run(.2); await tap('army:crossing'); await run(.3);
  await run(.8); await tap('[data-tf="0"]'); await run(.4); await tap('txt:3 of 4 march'); await run(6, () => !!FILM.one('txt:Done')); await tap('txt:Done'); await run(.5);
  await A.scene(8); await A.cut('Round 2: dice back, two new cards', async () => { await A.skip(60, () => G.turn === 2 && !!FILM.one('#twActs .twr~Roll')); await A.ev(() => document.querySelector('#twActs .twr.gold').click()); await A.skip(30, mine); await A.skip(20, () => FILM.mine() && !!FILM.one('#t2tray .t2lamp') && !!FILM.one('#dkSide button~A plan')); });
  await say('The Lamp changes one die a round, then he gets it.', ['#t2tray .t2lamp']);
  await A.scene(9); await say('Stuck? Tap A plan?', ['#dkSide button~A plan']); await A.point('#dkSide button~A plan');
}

async function second(A0) {   // part 2: The Watch, battle, victory
  const A = wrap(A0, 5), { say, tap, run, fast, light, hush, cut, phone } = A, W = {}; for (const [k, s, e] of [['fight', 608, 3], ['found', 19, 5], ['end', 634]]) W[k] = await A.ev(([s, e]) => { const o = FILM.war(s, e); return { battle: o.battle && o.battle.g, found: o.found && o.found.g, city: o.walkin && o.walkin.g, end: o.last, win: o.win }; }, [s, e]);
  const big = async k => { if (!phone) for (let i = 1; i <= 5; i++) { await A.ev(z => { const e = document.querySelector('#twActs'); e.style.transformOrigin = 'left bottom'; e.style.transform = z === 1 ? '' : 'scale(' + z + ')'; }, k === 1 ? 1 : 1 + (k - 1) * i / 5); if (k === 1) break; await run(.04); } };   // a magnifying glass: on the wide screen the three answers grow while they are explained
  const st = j => A.ev(j => { const g = JSON.parse(j), h = G; G = g; const w = SIMPLE.track().w; G = h; return 'round ' + g.turn + ' step ' + w + ' corruption ' + g.F.taint + ' heroes ' + Object.values(g.C).filter(x => x === 'F').length + ' points ' + vpOf(g, 'D') + '/' + vpOf(g, 'G'); }, j), later = j => async () => { await A.ev(j => FILM.load(j), j); await A.skip(.4); }, calm = (j, r) => async () => { await later(j)(); await A.skip(12, mine); await A.ev(r => { const c = TB.coPos(G), d = q => Math.hypot(q.x - c[0], q.y - c[1]); const ids = r || [REGIONS.slice().sort((a, b) => d(a) - d(b))[0].id]; if (!PH.wide()) DIR.glide(PH.cam(ids, .5, PH.minK(), PH.read()), 380, 'look', () => {}); }, r || null); await A.skip(.8, null); };
  const now = [await st(W.fight.battle), await st(W.found.found), await st(W.end.city), await st(W.end.end)], want = ['round 2 step 2 corruption 0 heroes 7 points 0/0', 'round 4 step 4 corruption 0 heroes 6 points 0/0', 'round 8 step 8 corruption 2 heroes 5 points 0/0', 'round 13 step 14 corruption 4 heroes 5 points 2/3']; want.forEach((w, i) => { if (now[i] !== w) throw new Error('the war went another way, the cards would lie: ' + now[i] + ' instead of ' + w); });
  await cut('The Watch, battle, victory', null, null, 1); await A.scene(1); await cut('Round 2: he attacks Porthmos, the town you guarded', later(W.fight.battle)); await fast(20, () => !!FILM.one('txt:Throw your dice') && !DIR.busy());
  await say('Each side throws one die per troop, five at most.', ['.bscene .bside.me', '.bscene .bside.he']); await tap('txt:Throw your dice'); await hush(); await run(2); await fast(12, () => !!FILM.one('[data-ba="1"]') && !DIR.busy());
  await say('You hit with 5 or 6. Behind walls: he needs a 6.', ['.bdr.mine', '.bdr.his']);
  await say('You choose who pays: a foot soldier, or a rider.', ['[data-ba="0"]', '[data-ba="1"]']); await tap('[data-ba="0"]'); await hush(); for (let i = 0; i < 4; i++) { await run(.4); await A.shot('r' + i); }
  await say('He lost 3, you lost 1. He goes home.', ['.bban.me', '.bban.he']); await hush();
  await A.scene(2); await cut('Two rounds later: relic at step 4, corruption 0, six heroes left', calm(W.found.found)); await tap('#company'); await run(.3);
  await say('Second step this round: now a 5 or 6 finds it.', ['#dkHt', '#company']); await say('Every new round begins at 6 again.', ['#dkHt']); await tap('txt:Walk one step'); await hush(); await run(8, () => !!FILM.one('#t2bag') && !!DIR.waiting); await run(.4);
  await say('Found! Draw a tile: it says how much it hurts.', ['#t2bdice']); await tap('#t2bag'); await hush(); await run(6, coin); await run(.4); await A.shot('t0'); await A.until(12, () => !!FILM.one('#twActs .twr~relic takes') && !DIR.busy()); await A.shot('t1');
  await big(1.42); await say('Who pays: the relic, or a hero?', ['#twActs .twr~relic takes', '#twActs .twr~falls for it', '#twActs .twr~by lot'], { more: .5 }); await tap('#twActs .twr~relic takes'); await big(1); await hush(); await A.until(8, () => G.F.taint === 3); await run(.6); await A.shot('t2');
  await say('The relic paid: corruption is 3 now.', ['#t2corr']);
  await A.scene(3); await cut('Four rounds later: Thanatra, his stronghold, stands empty', calm(W.end.city, ['gallowmere', 'glimwash'])); await A.shot('c0');
  await say('Thanatra is empty: march in. Guards you must beat first.', ['r:gallowmere', 'army:glimwash']); await tap('army:glimwash'); await hush(); await run(.4); await A.shot('c1'); await tap('r:gallowmere'); await run(.6); await A.shot('c2'); await tap('#twActs .twr.gold'); await run(.8); await A.shot('c3'); await A.until(10, () => vpOf(G, 'D') === 2); await run(1); await A.shot('c4');
  await say('A stronghold is worth 2: half of the 4 you need.', ['#t2goal']);
  await A.scene(4); await cut('Five rounds later: relic one step away, corruption 4, five heroes left', calm(W.end.end)); await A.shot('e0'); await tap('#company'); await run(.3);
  await say('Last road: here every step draws a tile.', ['txt:On the Furnace Road'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await hush(); await run(8, () => !!FILM.one('#t2bag')); await run(.2); await tap('#twActs .twr~Draw a tile'); await run(6, coin); await run(.3); await tap('#twActs .twr~Go on'); await run(.6); await A.shot('e1');
  await big(1.42); await say('It costs 3. Below 12 you are safe.', ['#twActs .twr~relic takes']); await tap('#twActs .twr~relic takes'); await big(1); await hush(); await run(12, () => document.getElementById('res').classList.contains('on')); await run(1); await A.shot('e3');
  await say('The relic is in the Furnace: you win!', ['txt:The Relic was unmade'], { bright: 1, keep: phone ? [[0, 330, 402, 724]] : [[680, 100, 1366, 768]] }); await run(1);
  await A.scene(5); await cut('Now you', async () => { await A.ev(() => { localStorage.removeItem('gw-first'); showTitle(); }); await A.skip(1); });
  await say('Leave the extras for later.', ['#fullB', '#boxB']); const s = await A.ev(() => FILM.at('#startB')); await say('Tap First game. Good luck!', ['#startB'], { keep: [[s[0] + 30, s[1] - 10, s[0] + 120, s[1] + 80]] }); await A.point('#startB');
}
const PARTS = [{ n: 1, t: 'Your first round', f: first }, { n: 2, t: 'The Watch, battle, victory', f: second }];
module.exports = { PAGE, PARTS };
