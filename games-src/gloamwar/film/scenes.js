// What the film shows and says (make-film.js records it). PAGE runs inside the game: the layer with finger, light and line, and the fixed war. scenes = the script, SCRIPT.md tells why.
function PAGE(SEED) {
  const st = startGame; startGame = o => st(Object.assign({ seed: SEED }, o));   // the button "First game" starts this war and no other
  const mix = G => { const t = JSON.stringify([G.turn, G.phase, G.used, G.dice, G.rs, G.F, G.pend && G.pend.h, G.pend && G.pend.d && G.pend.d.stage, G.pend && G.pend.d && G.pend.d.round]); let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h & 0x7fffffff; };
  const mv = AI.move; AI.move = (G, L) => { const s = AI.s; AI.s = mix(G); try { return mv(G, L); } finally { AI.s = s; } };   // the Easy rival's whims hang on the table alone, so every recording is the same war
  const pick = (g, salt) => { const s = AI.s; AI.s = mix(g) + salt * 7919 & 0x7fffffff; try { return mv(g, 'hard'); } finally { AI.s = s; } };   // the Empire's own whims: salt chooses one of its many possible wars
  const N = 'http://www.w3.org/2000/svg', el = document.createElement('div'); el.id = 'film';
  el.innerHTML = `<style>#film,#film *{pointer-events:none;box-sizing:border-box;animation:none!important;transition:none!important}#film{position:fixed;inset:0;z-index:2147483647;font-family:'Alegreya Sans',sans-serif}#film svg{position:absolute;inset:0;width:100%;height:100%}
   #fcap{position:absolute;display:flex;align-items:center;gap:12px;background:#2b1236;color:#fff6df;border:2px solid #e9bd4f;border-radius:10px;padding:10px 16px 11px 12px;font-weight:700;font-size:21px;line-height:1.22;text-wrap:balance;box-shadow:0 6px 18px rgba(20,6,28,.45)}
   #fcap i{flex:none;font-style:normal;font-size:15px;line-height:1;color:#2b1236;background:#e9bd4f;border-radius:7px;padding:6px 7px;font-variant-numeric:tabular-nums}@media(min-width:900px){#fcap{font-size:27px;padding:12px 22px 14px 14px}#fcap i{font-size:17px}}
   body.slipat #twActs{flex-wrap:wrap!important}
   #fveil{position:absolute;inset:0;background:#2b1236;color:#ffe9ae;display:grid;place-items:center;text-align:center;font:700 32px/1.25 Cinzel,serif;padding:30px;opacity:0;text-wrap:balance}</style>
   <svg><path id="fdim" fill="#1c0a26" fill-opacity=".62" fill-rule="evenodd"/><g id="fring" fill="none" stroke="#ffd257" stroke-width="4"></g></svg><div id="fcap"><i></i><span></span></div><div id="fveil"></div>
   <svg id="fhand" viewBox="0 0 64 76" style="width:60px;height:71px;inset:auto"><circle id="frip" cx="17" cy="6" r="0" fill="none" stroke="#ffd257" stroke-width="4"/><path d="M12 9c0-7 11-7 11 0v23l3-1c1-6 10-6 11 0 2-5 10-4 10 2 3-4 10-2 10 4v17c0 13-7 20-19 20-10 0-15-4-20-12L6 45c-4-7 4-12 9-6z" transform="translate(0 0)" fill="#ffe3bd" stroke="#2b1236" stroke-width="3" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(el); const $ = s => el.querySelector(s), seen = new WeakSet(); let H = [], cy = null;
  const map = r => [MV.tx + r[0] * MV.k, MV.ty + r[1] * MV.k], one = w => {   // what a word of the script means on the screen
    if (Array.isArray(w)) return { l: w[0], t: w[1], r: w[2], b: w[3] };
if (w.startsWith('army:')) { const e = document.querySelector(`[id^="tok-${w.slice(5)}-"] .figs`) || document.querySelector(`[id^="tok-${w.slice(5)}-"] .ts`), q = e && e.getBoundingClientRect(), a = map([REG[w.slice(5)].x, REG[w.slice(5)].y]); return e && { l: q.left, t: q.top, r: q.right, b: Math.max(q.bottom, 0) }; }
    if (w.startsWith('r:')) { const b = PH.box([w.slice(2)]), V = PH.view(), a = map([b.l, b.t]), c = map([b.r, b.b]); return { l: Math.max(V.l + 4, a[0]), t: Math.max(V.t + 4, a[1]), r: Math.min(V.r - 4, c[0]), b: Math.min(V.b - 4, c[1]) }; }
    if (w.startsWith('txt:')) { const e = [...document.body.querySelectorAll('*')].filter(x => !el.contains(x) && x.textContent.includes(w.slice(4)) && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden').pop(); if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }
    if (w.startsWith('die:')) { const e = document.querySelector('#t2tray .t2d[data-w=' + w.slice(4) + ']'), q = e && e.getBoundingClientRect(); return e && { l: q.left, t: q.top, r: q.right, b: q.bottom + (innerWidth < 900 ? 20 : 16) }; }
    const m = /^(.*?)(?:~(.+))?$/.exec(w), e = [...document.querySelectorAll(m[1])].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden' && (!m[2] || x.textContent.includes(m[2])))[0]; if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  };
  window.FILM = {
    one,
    at(w) { if (typeof w === 'string' && w.startsWith('army:')) { const q = REG[w.slice(5)]; return map([q.x, q.y]); } const r = one(w); return r && [(r.l + r.r) / 2, (r.t + r.b) / 2]; },
    step(ms) { document.getAnimations().forEach(a => { if (a.playState === 'finished' || a.playState === 'idle') return; const e = a.effect && a.effect.getComputedTiming().endTime; if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = 0; } const t = (+a.currentTime || 0) + ms; if (e !== Infinity && t >= e) a.finish(); else a.currentTime = t; }); },   // style animations go by the stepped clock too
    say(text, rings, o) {
      const W = innerWidth, V = innerHeight, c = $('#fcap'); H = rings.map(one).filter(r => r && r.r - r.l > 4).map(r => ({ l: Math.max(2, r.l - 5), t: Math.max(2, r.t - 5), r: Math.min(W - 2, r.r + 5), b: Math.min(V - 2, r.b + 5) }));
      c.querySelector('i').textContent = o.scene + '/' + o.of; c.querySelector('span').textContent = text; c.style.width = 'auto'; c.style.left = '0'; c.style.top = '0'; c.style.maxWidth = Math.min(W - 20, 620) + 'px'; c.style.width = W < 900 ? W - 20 + 'px' : 'max-content';
      const w = c.offsetWidth, h = c.offsetHeight, keep = H.concat((o.keep || []).map(one).filter(Boolean)).concat(o.F ? [{ l: o.F.x - 14, t: o.F.y - 8, r: o.F.x + 44, b: o.F.y + 70, soft: 1 }] : []), tx = H.length ? (H[0].l + H[0].r) / 2 : W / 2, ty = H.length ? (H[0].t + H[0].b) / 2 : V * .5; let best = null;
      for (let y = 10; y <= V - h - 10; y += 6) for (let x = 10; x <= W - w - 10; x += 24) { let k = 0; keep.forEach(r => { const ox = Math.min(x + w + 8, r.r) - Math.max(x - 8, r.l), oy = Math.min(y + h + 8, r.b) - Math.max(y - 8, r.t); if (ox > 0 && oy > 0) k += (r.soft ? 300 : 9000) + ox * oy; }); k += Math.abs(y + h / 2 - ty) * .6 + Math.abs(x + w / 2 - tx) * .4 + (cy ? Math.abs(y - cy[1]) * .5 + Math.abs(x - cy[0]) * .3 : 0); if (!best || k < best.k) best = { k, x, y }; }
      c.style.left = best.x + 'px'; c.style.top = best.y + 'px'; cy = [best.x, best.y]; if (best.k > 9000) console.log('covered ' + text);
      const rr = q => { const R = 12; return `M${q.l + R} ${q.t}H${q.r - R}a${R} ${R} 0 0 1 ${R} ${R}V${q.b - R}a${R} ${R} 0 0 1 -${R} ${R}H${q.l + R}a${R} ${R} 0 0 1 -${R} -${R}V${q.t + R}a${R} ${R} 0 0 1 ${R} -${R}z`; };
      $('#fdim').setAttribute('d', `M0 0H${W}V${V}H0z` + H.map(rr).join('')); $('#fring').innerHTML = H.map(q => `<path d="${rr(q)}"/>`).join(''); return H;
    },
    veil(t) { $('#fveil').textContent = t; cy = null; },
    paint(d) { const F = d.F, O = d.O; $('#fdim').style.opacity = O.dim; $('#fring').style.opacity = O.ring || 0; $('#fcap').style.opacity = O.cap; $('#fveil').style.opacity = O.veil || 0; const h = $('#fhand'); h.style.opacity = F.o; h.style.left = F.x - 16 + 'px'; h.style.top = F.y - 5 + 'px'; h.style.transformOrigin = '16px 5px'; h.style.transform = `scale(${F.s})`; $('#frip').setAttribute('r', F.r ? 6 + F.r * 16 : 0); $('#frip').style.opacity = F.r ? 1.1 - F.r : 0; h.style.overflow = 'visible'; },
    war(SALT = 0) {   // the same war played on by the computer: the moments the film needs
      const g = newGame({ seed: SEED }), out = {}, copy = () => JSON.stringify(g), go = m => { const n = g.log.length, b = copy(); performMove(g, m); const l = g.log.slice(n).map(x => x.x).join('|'); g.ev = []; g.log.length > 380 && g.log.splice(0, 100); return [b, l]; }, rival = () => { while (!g.win && sideToAct(g) === 'G') go(AI.move(g, 'easy')); };
      go({ t: 'cdone' }); rival(); [['C', m => m.a === 'cmove'], ['W', m => m.a === 'dip' && m.n === 'au'], ['X', m => m.a === 'amove'], ['E', m => m.a === 'draw' && m.d === 'DS']].forEach(([f, ok]) => { const i = g.dice.D.indexOf(f); go(validMoves(g).find(m => m.t === 'die' && m.i === i && ok(m))); if (f === 'X') { go({ t: 'mv', from: 'citadel', to: 'crossing', u: { au: [2, 1, 1] }, cs: [] }); go({ t: 'mvdone' }); } rival(); });
      for (let k = 0; !g.win && k < 9000; k++) { const s = sideToAct(g), t = g.F.taint, atk = s === 'G' && g.phase === 'act' && !g.pend, [b, l] = go(s === 'D' && out.battle ? pick(g, SALT) : AI.move(g, s === 'D' ? 'hard' : 'easy')); if (atk) out._a = b; if (!out.battle && /attacks Porthmos/.test(l)) out.battle = out._a; if (/finds them/.test(l)) (out.finds = out.finds || []).push([b, l, g.turn]); if (g.win) out.last = out._l; if (s === 'D' && /Road step/.test(l)) out._x = 1; if (s === 'D' && JSON.parse(b).phase === 'act' && !JSON.parse(b).pend) out._l = b; }
      out.win = g.win; return out;
    },
    load(j) { G = JSON.parse(j); G.first = { told: {}, was: null }; FG.NOTES.forEach(n => { G.first.told[n[0]] = 1; }); ls('gw-save', { G, side: 'D', level: 'easy', mode: 'quick' }); resumeGame(); },
    mine: () => T2.myTurn() && !DIR.busy() && !DIR.moving && !SIMPLE.pending && !G.pend
  };
}
const OF = 11;
async function scenes(A) {
  const { say, tap, run, fast, light, cut, phone } = wrap(A), mine = () => FILM.mine(), coin = () => { const e = document.querySelector('#t2bdice .btile span'), q = e && e.getBoundingClientRect(); return !!q && q.height > 40 && q.width / q.height > .97; };   // the tile lies flat
  // 1 the aim
  await A.scene(1); await run(.5); await tap('#startB'); await run(.6);
  await say('You are the Empire. Win: bring the relic to the Furnace.', ['.aimw ul:nth-of-type(1) li:nth-child(1)', '.aimap']);
  await say('Or win: hold 4 points of his cities.', ['.aimw ul:nth-of-type(1) li:nth-child(2)']);
  await say('You lose at 12 corruption, or when he holds 10 points.', ['.aimw ul:nth-of-type(2)']); await tap('#warGo'); await A.hush(); await run(.8);
  // 2 the table
  await A.scene(2); await say('Blue is yours, red is his. The relic follows the dots.', ['army:kettlecross', 'army:hollowdeep', '#company'], { bright: 1 });
  // 3 dice
  await A.scene(3); await say('Roll your dice: each die is one action.', ['#twActs .twr.gold']); await tap('#twActs .twr.gold'); await A.hush(); await run(1.2); await fast(20, mine);
  await say('You use one die, then the Night Court uses one.', ['#t2tray .t2dd', '#dkRv']);
  // 4 envoy: the walk and the hunt
  await A.scene(4); await say('Envoy: the relic walks, or a hero moves.', ['die:Envoy']); await tap('die:Envoy'); await A.hush(); await run(.2); await tap('#company'); await run(.3);
  await say('The dice in his hunt box roll. A 6 finds it.', ['#dkHt', 'txt:2 dice hunt it'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await A.hush(); await run(1.2); await A.shot('hunt');
  await say('Not found! Each further step this round is riskier.', ['#t2bdice', '#t2road']); await light(); await fast(25, mine);
  // 5 any, levy, nations
  await A.scene(5); await say('Any: the face you need, here a Levy.', ['die:Any']); await tap('die:Any'); await run(.2); await tap(phone ? '#dkObj .ob.nats' : '#dkObj .nt[data-n=au]'); await A.hush(); await run(.5);
  await say('Levy: call a nation towards war, or raise troops.', phone ? ['#t2zoom [data-n=au]'] : ['#twActs .twr.gold']);
  await say('Only nations at war may attack. Golden City is at peace.', ['txt:Only a nation at war can'], { keep: phone ? ['#t2zoom [data-n=au]'] : ['#twActs'] }); await tap(phone ? '#t2zoom [data-n=au]' : 'txt:Call them'); await A.hush(); await fast(25, mine);
  // 6 legion: a march, and why
  await A.scene(6); await say('Legion: use it as Levy, or march, or attack.', ['die:Legion']);
  await say('Only two troops guard Porthmos. Five hold it better.', ['army:crossing', 'army:wraithpass']); await tap('die:Legion'); await tap('army:citadel'); await run(.2); await tap('army:crossing'); await run(.3);
  await tap('[data-tf="0"]'); await run(.2); await tap('txt:3 of 4 march'); await A.hush(); await run(6, () => !!FILM.one('txt:Done')); await tap('txt:Done'); await run(1.2); await fast(25, mine);
  // 7 decree
  await A.scene(7); await say('Decree: draw a card, or play one you hold.', ['die:Decree', phone ? '#dkObj .ob.hand' : '#dkObj .ob.decks']);
  const war = await A.ev(() => FILM.war(85)); if (!war.win || war.win.side !== 'D') throw new Error('the war went another way: ' + JSON.stringify(war.win));
  const later = j => async () => { await A.ev(j => FILM.load(j), j); await A.skip(.4); }, calm = j => async () => { await A.ev(j => FILM.load(j), j); await A.skip(.4); await A.skip(12, mine); await A.ev(() => { PH.look([G.F.loc], .5); }); await A.skip(.8, null); };   // calm: the table has settled and shows the relic before the film looks again
  // 8 the battle
  await A.scene(8); await cut('Round 2', later(war.battle)); await fast(20, () => !!FILM.one('txt:Throw your dice') && !DIR.busy());
  await say('He attacks! One die per troop, five at most.', ['.bscene .bside.me', '.bscene .bside.he']); await tap('txt:Throw your dice'); await A.hush(); await run(2); await fast(12, () => !!FILM.one('txt:Lose 1 skutatos') && !DIR.busy());
  await say('You hit on 5 or 6. You choose who takes his hit.', ['.bdr.mine', '[data-ba="0"]', '[data-ba="1"]']); await tap('txt:Lose 1 skutatos'); await A.hush(); await run(8, mine);
  await say('Porthmos held. His attack brought Golden City to war.', ['#dkObj .ob.nats']); await light();
  // 9 found
  await A.scene(9); await cut('Round 5', calm(war.finds[0][0])); await tap('#company'); await run(.2); await tap('txt:Walk one step'); await run(8, () => !!FILM.one('#t2bag') && !!DIR.waiting); await run(.6); await tap('#t2bag'); await run(6, coin); await say('Found! This tile adds 3 corruption.', ['#t2bdice', '#t2corr']);
  // 10 the end
  await A.scene(10); await cut('Round 10', calm(war.last)); await tap('#company'); await run(.3); await say('Last step. Here every step draws a tile.', ['txt:On the Furnace Road'], { keep: ['txt:Walk one step'] }); await tap('txt:Walk one step'); await A.hush(); await run(8, () => !!FILM.one('#t2bag')); await run(.2);
  await tap('#twActs .twr~Draw a tile'); await run(6, coin); await run(.3); await tap('#twActs .twr~Go on'); await run(.6);
  await say('Now 11 of 12. Just enough!', ['#twActs .twr~The relic takes 2', '#t2corr']); await tap('#twActs .twr~The relic takes 2'); await A.hush(); await run(12, () => document.getElementById('res').classList.contains('on')); await run(.6);
  await say('The relic reached the Furnace: you win!', ['txt:The Relic was unmade'], { bright: 1 });
  // 11 now you
  await A.scene(11); await cut('Basileia', async () => { await A.ev(() => { localStorage.removeItem('gw-first'); showTitle(); }); await A.skip(1); });
  await say('The full war adds nine extras and stronger rivals.', ['#fullB', '#segL']);
  const s = await A.ev(() => FILM.at('#startB')); await say('Now you: tap First game.', ['#startB'], { keep: [[s[0] + 30, s[1] - 10, s[0] + 120, s[1] + 80]] }); await A.point('#startB');
}
const wrap = A => Object.assign({}, A, { say: (t, r, o) => A.say(t, r, Object.assign({ of: OF }, o)) });
module.exports = { PAGE, scenes };
