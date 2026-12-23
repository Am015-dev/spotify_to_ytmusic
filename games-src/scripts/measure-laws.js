#!/usr/bin/env node
/* Measures laws 1, 2 and 3 of PLAYBOOK-MISTAKES.md on a locally built game and writes <game folder>/laws.json (table: python3 scripts/laws.py).
     node scripts/measure-laws.js <slug> [slug...]     builds the game, plays it with real touches at both sizes, then plays 3 x 40 games in its own engine
       --stage DIR   use a finished build instead of building (its commit in DIR/.rev, else HEAD)       --only eye|random   one half only, the other half of laws.json stays
       --touches 30  --games 40  --seed 1                          --probe DIR   print every step, keep every picture in DIR, write nothing else
     node scripts/measure-laws.js --self-test          two toy pages: the bad one must go red on every law, the good one must stay green

   HOW A GAME SAYS WHAT IS WHAT: scripts/laws-map.json, one entry per game, no code in the games.
     A NEW game needs no line, lit and go: it marks the elements itself with   data-law="line"   data-law="lit"   data-law="go"
     line   the "what to do now" line (first visible one counts, in the order of the page; its buttons are not part of its text)
     lit    the things that are lit because I can touch them now. Write only selectors the player SEES as lit: look at the pictures of --probe first
     litjs  js: more lit elements, when no selector names them (places of a map)
     can    things that can be touched too but are NOT lit (they are touched as well and named in the report); canIf  js: only while this is true
     goWaits  false: such buttons also show while the game goes on by itself (Skip, Faster), they do not mean that it waits
     go     confirm buttons and other answers offered as buttons
     pop    a window that waits for me (its own text is the line, its buttons the things)        popline  the sentence in that window, if it is not the whole text
            pri    the main button (default .pri, .primary, .big): pressed more and more often the longer a move lasts
            skip   text of buttons never pressed (menu, hint, undo, read)
     start  taps from the title to a normal game: a selector, or the text a button begins with ("?" in front: only if it is there)   play   how many players or which level that is, in words
     mine   js: the game waits for me        move   js: a value that changes when one move of mine is over      over   js: the game has ended
     sim    the engine for law 3, js: init(seed, level) => state; mine, legal, rival, hint, apply, over, won get the state S. level is "normal" or "easy"

   WHAT IS COUNTED
     eye    one distance from the middle of the line's words to the point touched, one from the last touch of the same move to this one (measured
            on the screen; a scroll between two touches of a move counts as far whatever the distance). A touch that changed nothing, and a search on
            unmarked buttons when nothing offered works any more, is reported, not measured.
            far = distances over 700 px (laptop 2048x1146) or 362 px (phone 402x724). Touches are random among the lit things and buttons, real mouse or finger.
     next   waits = every moment before a touch. silent = no line in view, or the line has no verb (a question with its answers as
            buttons counts, and so does what the rival did with a button Continue), or it says "finish this step", or it left its usual place,
            or nothing lit and no answer button (go) can be touched. A window (pop) needs words and a button, its place is free. A second line
            (a battle screen) has its own usual place. Touches on things that are allowed but not lit (can) are named in the report, not counted as silent.
     random share of games won by random legal moves on Normal and Easy and by the game's own hint on Normal. empty = share of the random player's decisions with
            one legal move. Unfinished games are not won and are named in the report. emptyTouch = the same share among the real touches (one thing to press).
   WHAT IT CANNOT SEE: whether the line is TRUE or understood (blind test, "pictures" and "right"), whether a selector in "lit" really looks lit, whether
     everything that is legal is lit, where the result of a move is said, sound, and whether the game is fun. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), gx = require('./gx-serve.js');
const SRC = path.resolve(__dirname, '..'), argv = process.argv.slice(2), VAL = ['stage', 'only', 'touches', 'games', 'seed', 'probe'];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : VAL.includes(k) ? argv[i + 1] : true; };
const slugs = argv.filter((a, i) => !a.startsWith('--') && !(i && VAL.includes(argv[i - 1].slice(2)) && argv[i - 1].startsWith('--')));
const TOUCHES = +opt('touches', 30), GAMES = +opt('games', 40), SEED = +opt('seed', 1), ONLY = opt('only'), PROBE = opt('probe');
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(SRC, 'node_modules', 'playwright')); } })();
const SIZES = { laptop: { far: 700, ctx: { viewport: { width: 2048, height: +process.env.LAPTOP_H || 1146 } } }, phone: { far: 362, ctx: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } } };
const VERB = new RegExp('(^|[.:!?,;×·\\d]\\s*|\\b(to|then|or|and|now|may|can|must|please|just)\\s+)(bid|touch|tap|take|pick|play|choose|place|put|lay|pay|move|roll|throw|draw|build|buy|sell|keep|give|swap|cut|pass|end|start|go|drag|turn|use|answer|point|attack|fight|march|discard|spend|sow|set|drop|finish|continue|select|press|send|call|claim|collect|add|fill|store|skip|open|climb|rest|win|name|say|tell|guess|decide|stop|stay|leave|hold|defend|retreat|smash|heal|score|look|read|try|bring|carry|tuck|stitch|sew|fit|patch|raise|lower|recruit|muster|shut|hide|show|find|get|make|do)\\b', 'i');   // as an order: at the start of a sentence or after "now", "or", "to"; not "your 4 are cut"

// is it an instruction? an order, a question with its answers as buttons, or a report with a button Continue
const tells = (t, buttons, goOn) => t.split(/\s+/).length > 1 && (VERB.test(t) || /\?\s*$/.test(t) && buttons > 1 || goOn);

// ---------------- in the page
const HELP = `window.LAWS = (function () {
  var C = {}, W = function () { return innerWidth; }, H = function () { return innerHeight; };
  function set(c) { C = c; ['line', 'lit', 'go'].forEach(function (k) { C[k] = (c[k] ? c[k] + ',' : '') + '[data-law="' + k + '"]'; }); C.skipRe = new RegExp(c.skip || '^(menu|hint|undo|rules|help|cancel|back|read|log|show again|skip|faster|stop|set it aside|a plan)', 'i'); }
  function js(s, d) { try { return s ? (0, eval)('(' + s + ')') : d; } catch (e) { return d; } }
  function seen(e) { return e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getClientRects().length > 0; }
  // the point of e that a finger can hit: middle first, then a grid; null when all of it is covered or off the screen
  function spot(e) { var r = e.getBoundingClientRect(), F = [.5, .3, .7, .15, .85, .06, .94]; if (r.width < 3 || r.height < 3) return null;
    for (var a = 0; a < 7; a++) for (var b = 0; b < 7; b++) { var x = r.x + r.width * F[b], y = r.y + r.height * F[a]; if (x < 1 || y < 1 || x > W() - 1 || y > H() - 1) continue; var t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return { x: x, y: y }; } return null; }
  function words(e) { var r = null, t = '', w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { if (!n.data.trim() || !n.parentElement || n.parentElement !== e && n.parentElement.closest('button,[role=button]') && e.contains(n.parentElement.closest('button,[role=button]')) && n.parentElement.closest('button,[role=button]') !== e || !seen(n.parentElement)) continue; var g = document.createRange(); g.selectNodeContents(n); var q = g.getBoundingClientRect(); if (!q.width || q.bottom < 0 || q.top > H() || q.right < 0 || q.left > W()) continue; t += ' ' + n.data.trim(); r = r ? { l: Math.min(r.l, q.left), t: Math.min(r.t, q.top), r: Math.max(r.r, q.right), b: Math.max(r.b, q.bottom) } : { l: q.left, t: q.top, r: q.right, b: q.bottom }; } return r && { text: t.trim().replace(/\\s+/g, ' '), l: r.l, t: r.t, r: r.r, b: r.b, x: (r.l + r.r) / 2, y: (r.t + r.b) / 2 }; }
  function lineOf(sel) { var L = [].slice.call(document.querySelectorAll(sel)); for (var i = 0; i < L.length; i++) { if (!seen(L[i])) continue; var w = words(L[i]); if (!w || w.x < 0 || w.y < 0 || w.x > W() || w.y > H()) continue; var hit = [[w.x, w.y], [w.l + 4, w.y], [w.r - 4, w.y], [w.x, w.t + 4], [w.x, w.b - 4]].some(function (p) { return document.elementsFromPoint(p[0], p[1]).slice(0, 3).some(function (t) { return L[i].contains(t) || t.contains(L[i]) && t !== document.body && t !== document.documentElement; }); }); w.k = L[i].id || String(L[i].className); w.covered = !hit && getComputedStyle(L[i]).pointerEvents !== 'none'; return w; } return null; }
  function name(e) { return ((e.getAttribute('aria-label') || (e.innerText || e.textContent || '')).trim().replace(/\\s+/g, ' ').slice(0, 40)) || e.id || String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).slice(0, 30); }
  function list(sel, kind, root) { var out = [], had = []; if (!sel) return out; [].slice.call((root || document).querySelectorAll(sel)).concat(kind === 'lit' && !root && C.litjs ? [].concat(js(C.litjs, [])).filter(Boolean) : []).forEach(function (e) { if (e.disabled || e.getAttribute('aria-disabled') === 'true' || !seen(e) || had.some(function (h) { return h.contains(e); })) return; var nm = name(e); if (kind !== 'lit' && C.skipRe.test(nm)) return; var p = spot(e), r = e.getBoundingClientRect(); had.push(e); if (!p && (r.bottom > 0 && r.top < H() && r.right > 0 && r.left < W())) { if (kind !== 'lit') return; } var id = window.__lawsN = (window.__lawsN || 0) + 1; e.__laws = e.__laws || id; out.push({ id: e.__laws, kind: kind, name: nm, c: String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className) + (e.getAttribute('aria-pressed') || ''), on: !!p, x: p ? p.x : r.x + r.width / 2, y: p ? p.y : r.y + r.height / 2 }); els[e.__laws] = e; }); return out; }
  var els = {};
  function scrolls() { var s = [scrollX, scrollY]; return s.join() + '|' + [].filter.call(document.querySelectorAll('*'), function (e) { return e.scrollTop > 0 || e.scrollLeft > 0; }).map(function (e) { return (e.id || e.className) + ':' + Math.round(e.scrollLeft) + ',' + Math.round(e.scrollTop); }).join(';'); }
  function snap() { els = {}; var pop = null; if (C.pop) [].some.call(document.querySelectorAll(C.pop), function (e) { if (seen(e) && list('button,[role=button],[data-a]', 'go', e).some(function (b) { return b.on; })) { pop = e; return true; } });
    var o = { mine: !!js(C.mine, false), over: !!js(C.over, false), key: JSON.stringify(js(C.move, 0)) || '', scroll: scrolls(), pop: !!pop };
    if (pop) { var pl = C.popline && [].filter.call(pop.querySelectorAll(C.popline), seen)[0]; o.line = pl && words(pl) || words(pop); o.lit = list(C.lit, 'lit', pop); var L = o.lit.map(function (x) { return x.id; }); o.go = list('button,[role=button],[data-a]', 'go', pop).filter(function (x) { return L.indexOf(x.id) < 0; }); o.can = []; }
    else { o.line = lineOf(C.line); o.lit = list(C.lit, 'lit'); var M = o.lit.map(function (x) { return x.id; }); o.go = list(C.go, 'go').filter(function (x) { return M.indexOf(x.id) < 0 && x.on; }); o.go.forEach(function (x) { M.push(x.id); }); o.can = (js(C.canIf || '1', 0) ? list(C.can, 'can') : []).filter(function (x) { return M.indexOf(x.id) < 0 && x.on; }); }
    o.go.forEach(function (x) { x.pri = els[x.id].matches(C.pri || '.pri,.primary,.big'); });
    var g = js(C.state || 'typeof G === "undefined" ? null : G', null), s = ''; try { s = JSON.stringify(g) || ''; } catch (e) { s = '?'; } var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    o.st = s.length + ':' + h; o.fp = [o.mine, o.pop, o.key, o.st, o.line && o.line.text, o.line && Math.round(o.line.x / 4), o.line && Math.round(o.line.y / 4), o.lit.map(function (x) { return x.name + x.c + Math.round(x.x / 4) + ',' + Math.round(x.y / 4); }).join(), o.go.concat(o.can).map(function (x) { return x.name + x.c; }).join()].join('#'); return o; }
  function show(id) { var e = els[id]; if (!e) return null; if (!spot(e)) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return new Promise(function (ok) { setTimeout(function () { var p = spot(e); ok(p && { x: p.x, y: p.y, scroll: scrolls() }); }, 400); }); }
  function press(t) { var e = null; if (/^[#.\\[]/.test(t)) e = [].find.call(document.querySelectorAll(t), function (x) { return seen(x) && !x.disabled && (spot(x) || (x.scrollIntoView({ block: 'center' }), spot(x))); }); else { var re = new RegExp('^\\\\W*(' + t + ')', 'i'); e = [].find.call(document.querySelectorAll('button,[role=button],a'), function (x) { return !x.disabled && seen(x) && re.test((x.innerText || x.textContent).trim()) && (spot(x) || (x.scrollIntoView({ block: 'center' }), spot(x))); }); } return e ? spot(e) : null; }
  function any() { return list('button,[role=button],[data-a]', 'any').filter(function (x) { return x.on; }); }
  return { set: set, snap: snap, show: show, press: press, any: any };
})();`;
const RND = `(() => { let s = 1; window.__seed = n => { s = (n >>> 0) || 1; }; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; __seed(${SEED}); })();`;
const HIDE = '.gxdev-btn,.gxdev{display:none!important}';
const dice = rs => () => { rs = (rs + 0x6D2B79F5) >>> 0; let t = rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const med = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
const pct = (n, of) => of ? Math.round(1000 * n / of) / 10 : 0;

async function open(b, base, slug, cfg, ctx) {
  const c = await b.newContext(ctx), p = await c.newPage(); p.setDefaultTimeout(120000); p.errs = []; p.on('pageerror', e => p.errs.push(String(e.message).slice(0, 140)));
  await p.addInitScript(RND); await p.goto(`${base}/${slug}/?dev=1${cfg.query || ''}`, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2500);
  await p.evaluate(HELP); await p.evaluate(c => LAWS.set(c), cfg); await p.addStyleTag({ content: HIDE }); return p;
}

// ---------------- laws 1 and 2: one normal game with real touches
async function play(b, base, slug, cfg, size) {
  const rnd = dice(SEED * 7919 + (size === 'phone' ? 1 : 0)), Z = SIZES[size], R = { size, steps: [], rival: [], stalls: 0, dead: 0, errs: [], note: '' }, p = await open(b, base, slug, cfg, Z.ctx), wait = ms => p.waitForTimeout(ms);
  const tap = async at => size === 'phone' ? p.touchscreen.tap(at.x, at.y) : p.mouse.click(at.x, at.y), snap = () => p.evaluate(() => LAWS.snap()), pic = () => p.screenshot({ type: 'jpeg', quality: 70, scale: 'css', animations: 'allow' });
  const goOn = s => s.go.some(x => /^\W*(continue|go on|next|ok\b|got it)|tap to go on/i.test(x.name)), good = s => s.line && !s.line.covered && tells(s.line.text, s.go.length, goOn(s)) && s.lit.concat(s.go).some(x => x.on);
  const begin = async () => { for (const S of cfg.start) { const s = S.replace(/^\?/, ''); let at = null; for (let i = 0; i < (S === s ? 25 : 5) && !at; i++) { at = await p.evaluate(t => LAWS.press(t), s); if (!at) await wait(400); } if (!at) { if (S !== s) continue; R.note = `start: "${s}" not found`; break; } await wait(300); at = await p.evaluate(t => LAWS.press(t), s) || at; await tap(at); await wait(1500); } }; await begin();
  if (cfg.after) await p.evaluate(s => (0, eval)(s), cfg.after);
  const until = Date.now() + (+process.env.MS || 600000); let last = null, tried = {}, known = new Set(), run = 0, live = 0;
  while (!R.note && live < TOUCHES + 5 && R.steps.length < TOUCHES * 3 && Date.now() < until) {
    // wait until the game waits for me and the picture stands still. A wait without an order in the line or without light gets 5 s (1.5 s the next time) before it is called silent
    let s = await snap(), f = s.fp, t0 = Date.now(), t1 = Date.now();
    for (;;) { await wait(220); s = await snap(); if (s.fp !== f) { f = s.fp; t1 = Date.now(); } const w = s.mine || s.pop || cfg.goWaits !== false && s.go.length; if (s.over && !s.pop) break; if (w && Date.now() - t1 > (good(s) ? 500 : known.has(s.line ? s.line.text : '') ? 1500 : 5000)) { if (!good(s)) known.add(s.line ? s.line.text : ''); break; }
      if (!w && size === 'laptop' && s.line && R.rival.length < 3 && Date.now() - t1 > 400 && !R.rival.some(x => x.text === s.line.text)) R.rival.push({ text: s.line.text, img: await pic(), rival: true });
      if (Date.now() - t0 > 60000 || Date.now() > until) break; }
    if (s.over && !s.pop) { R.ended = (R.ended || 0) + 1; if (R.ended > 8) break; last = null; tried = {}; await p.evaluate(() => { try { localStorage.clear(); } catch (e) { } }); await p.reload({ waitUntil: 'load' }); await wait(2500); await p.evaluate(HELP); await p.evaluate(c => LAWS.set(c), cfg); await p.addStyleTag({ content: HIDE }); await begin(); if (cfg.after) await p.evaluate(s => (0, eval)(s), cfg.after); continue; }   // a short game: the next one goes on
    const waits = s.mine || s.pop || cfg.goWaits !== false && s.go.length > 0;
    if (!waits) { R.stalls++; const a = await p.evaluate(() => LAWS.any()); if (!a.length || R.stalls > 4) { R.note = `the game stood still: nothing to press after ${R.steps.length} touches`; R.stuck = await pic(); break; } await tap(a[Math.floor(rnd() * a.length)]); continue; }
    const img = await pic(), st = { n: R.steps.length + 1, size, key: s.key, line: s.line, pop: s.pop, lit: s.lit.length, litOn: s.lit.filter(x => x.on).length, can: s.can.length, go: s.go.length, goOn: goOn(s), img };
    // what I touch: mostly the confirm button once something is picked, else any lit thing
    const mark = s.key + s.st + (s.line && s.line.text), no = tried[mark] = tried[mark] || new Set(), fresh = L => L.filter(x => !no.has(x.name + '@' + Math.round(x.x) + ',' + Math.round(x.y))); let lit = fresh(s.lit), go = fresh(s.go), t = null; const same = last && last.key === s.key, pri = go.find(x => x.pri); lit = lit.concat(fresh(s.can)); run = same ? run + 1 : 0;
    st.only = lit.concat(go).length === 1 && s.lit.length + s.go.length + s.can.length === 1;
    if (pri && same && rnd() < Math.min(.9, .4 + run * .15)) t = pri; else if (go.length && (!lit.length || rnd() < (same ? .5 : .3))) t = go[Math.floor(rnd() * go.length)]; else if (lit.length) t = lit[Math.floor(rnd() * lit.length)];
    if (!t) { const a = fresh(await p.evaluate(() => LAWS.any())); t = a[Math.floor(rnd() * a.length)]; st.blind = true; if (!t) { R.note = `nothing left to touch after ${R.steps.length} touches`; st.silent = 'nothing can be touched'; st.end = true; R.steps.push(st); break; } }
    no.add(t.name + '@' + Math.round(t.x) + ',' + Math.round(t.y));
    let at = { x: t.x, y: t.y, scroll: s.scroll }; if (!t.on && t.id) { const q = await p.evaluate(id => LAWS.show(id), t.id); if (!q) { st.covered = t.name; if (++R.dead > 40) { R.note = 'too many covered things'; break; } if (!s.lit.some(x => x.on) && !s.go.length && !s.can.length) { st.silent = 'lit thing is covered'; } else continue; } else at = q; }
    st.to = { x: at.x, y: at.y, name: t.name, kind: t.kind, scrolled: at.scroll !== s.scroll }; st.scroll = at.scroll;
    if (s.line) st.dLine = Math.hypot(s.line.x - at.x, s.line.y - at.y);
    if (last && last.key === s.key && last.to) { st.dTouch = Math.hypot(last.to.x - at.x, last.to.y - at.y); st.scrollMove = at.scroll !== last.scroll; }
    R.steps.push(st); await tap(at); await wait(300);
    const a = await snap(); if (a.fp === s.fp) { await wait(500); if ((await snap()).fp === s.fp) { st.dead = true; R.dead++; } } if (st.dead || st.blind) { st.dLine = st.dTouch = null; st.scrollMove = false; if (st.blind) last = null; } else { last = st; live++; }
    if (PROBE) { fs.writeFileSync(path.join(PROBE, `${slug}-${size}-${String(st.n).padStart(2, '0')}.jpg`), img); console.log(`${size} ${st.n} ${s.pop ? 'POP ' : ''}key ${s.key.slice(0, 40)} | "${s.line ? s.line.text.slice(0, 90) : 'NO LINE'}" at ${s.line ? Math.round(s.line.x) + ',' + Math.round(s.line.y) + (s.line.covered ? ' COVERED' : '') : '-'} | lit ${st.litOn}/${st.lit} ${s.lit.slice(0, 4).map(x => x.name).join(' / ').slice(0, 90)} | can ${s.can.length} | go ${s.go.map(x => x.name).join(' / ').slice(0, 90)} | -> ${t.kind} ${t.name} ${Math.round(at.x)},${Math.round(at.y)}${st.dead ? ' DEAD' : ''}`); }
  }
  if (live < TOUCHES && !R.note) R.note = `only ${live} touches ${R.ended ? 'until the game ended' : 'in the time given'}`;
  // silent waits: judged when the usual place of the line is known
  const W = Z.ctx.viewport;
  R.steps.forEach(s => { if (s.silent) return; const L = s.line && !s.pop ? R.steps.filter(q => q.line && !q.pop && q.line.k === s.line.k) : [], mx = med(L.map(q => q.line.l)), my = med(L.map(q => q.line.y)), mc = med(L.map(q => q.line.x)), t = s.line ? s.line.text : ''; s.silent = !t ? 'no line' : s.line.covered ? 'the line is covered' : !tells(t, s.go, s.goOn) ? `no instruction: "${t.slice(0, 80)}"` : /finish this step/i.test(t) ? '"finish this step"' :
    !s.pop && (Math.abs(s.line.y - my) > W.height * .12 || Math.min(Math.abs(s.line.l - mx), Math.abs(s.line.x - mc)) > W.width * .12) ? `the line left its place (${Math.round(s.line.x)},${Math.round(s.line.y)}, usually ${mc},${my}): "${t.slice(0, 60)}"` : !(s.litOn + s.go) ? `nothing lit: "${t.slice(0, 80)}"` : ''; });
  const T = R.steps.filter(s => s.to && !s.dead && !s.blind), D = []; R.steps.forEach(s => { s.jumps = []; }); T.forEach(s => { if (s.dLine != null) s.jumps.push(['line to touch', s.dLine, s.to.scrolled]); if (s.dTouch != null) s.jumps.push(['touch to touch', s.dTouch, s.scrollMove]); D.push(...s.jumps); });
  R.eye = { touches: T.length, median: med(D.map(d => d[1])), far: D.filter(d => d[1] > Z.far || d[2]).length, worst: Math.round(Math.max(0, ...D.map(d => d[1]))), jumps: D.length, scrolled: D.filter(d => d[2]).length };
  R.errs = [...new Set(p.errs)]; await p.context().close(); return R;
}

// ---------------- law 3: whole games in the engine of the build
async function random(b, base, slug, cfg) {
  const S = cfg.sim; if (!S || S.none) return { note: S && S.none || 'no engine in laws-map.json' };
  const p = await open(b, base, slug, cfg, { viewport: { width: 1000, height: 700 } }), out = { games: GAMES, unfinished: 0, errors: [] }; let forced = 0, all = 0, secs = Date.now();
  await p.evaluate(S => { const f = (s, a) => (0, eval)('(function(' + a + '){' + (/\breturn\b/.test(s) ? s : 'return (' + s + ')') + '})'); window.__sim = { init: f(S.init, 'seed,level'), mine: f(S.mine, 'S'), legal: f(S.legal, 'S'), rival: f(S.rival || 'null', 'S,level'), hint: f(S.hint, 'S'), apply: f(S.apply, 'S,m'), over: f(S.over, 'S'), won: f(S.won, 'S') };
    if (S.setup) (0, eval)(S.setup);
    window.__game = (seed, level, who, ms) => { __seed(seed * 7919 + 13); const E = window.__sim, S = E.init(seed, level), end = Date.now() + ms; let n = 0, one = 0, all = 0, bad = 0, err = '';
      while (!E.over(S) && n++ < 20000 && Date.now() < end) { let m; if (E.mine(S)) { if (who === 'hint') m = E.hint(S); else { const L = E.legal(S); if (!L.length) { err = 'no legal move'; break; } all++; if (L.length === 1) one++; m = L[Math.floor(Math.random() * L.length)]; } } else m = E.rival(S, level);
        try { const r = E.apply(S, m); if (r === false || r && (r.success === false || r.ok === false)) throw new Error('move refused: ' + JSON.stringify(m).slice(0, 60) + ' ' + (r.error || '')); bad = 0; } catch (e) { err = String(e.message).slice(0, 120); if (++bad > 20) break; } }
      return { over: !!E.over(S), won: !!E.over(S) && !!E.won(S), n, one, all, err }; }; }, S);
  for (const [k, level, who] of [['normal', 'normal', 'random'], ['easy', 'easy', 'random'], ['hint', 'normal', 'hint']]) { let won = 0;
    for (let i = 0; i < GAMES; i++) { let r; try { r = await p.evaluate(([s, l, w, ms]) => __game(s, l, w, ms), [SEED * 1000 + i, level, who, S.ms || 60000]); } catch (e) { r = { err: e.message.split('\n')[0] }; } won += r.won ? 1 : 0; if (!r.over) out.unfinished++; if (r.err) out.errors.push(`${k} ${i}: ${r.err}`); if (k === 'normal') { forced += r.one || 0; all += r.all || 0; } }
    out[k] = pct(won, GAMES); console.log(`${slug} ${k}: ${won} of ${GAMES} won (${Math.round((Date.now() - secs) / 1000)} s)`); }
  out.empty = pct(forced, all); out.decisions = all; out.errors = [...new Set(out.errors)].slice(0, 5); await p.context().close(); return out;
}

// ---------------- pictures: the eye path of the worst move at both sizes, ten moments for the blind test, the silent ones
async function pictures(b, slug, runs, dir) {
  const p = await (await b.newContext()).newPage(), D = path.join(dir, slug); fs.mkdirSync(D, { recursive: true }); fs.readdirSync(D).filter(f => /\.jpg$/.test(f)).forEach(f => fs.unlinkSync(path.join(D, f)));
  const small = async (img, w, q) => Buffer.from(await p.evaluate(async ([s, w, q]) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + s; await i.decode(); const c = document.createElement('canvas'), k = Math.min(1, w / i.width); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q).split(',')[1]; }, [img.toString('base64'), w, q]), 'base64');
  const worst = runs.map(R => { const S = R.steps.filter(s => s.to), far = s => Math.max(0, ...s.jumps.map(j => j[1] + (j[2] ? 1e4 : 0))); if (!S.length) return null; const w = S.reduce((a, s) => far(s) > far(a) ? s : a), i = S.indexOf(w); let a = i, z = i; while (a > 0 && S[a - 1].key === w.key && i - a < 3) a--; while (z < S.length - 1 && S[z + 1].key === w.key && z - i < 2) z++; const pts = []; S.slice(a, z + 1).filter(s => s.jumps.length).forEach(s => { if (s.line) pts.push(['L', s.line.x, s.line.y]); pts.push(['T', s.to.x, s.to.y]); }); return { img: w.img.toString('base64'), pts, far: SIZES[R.size].far }; }).filter(Boolean);
  const eye = await p.evaluate(async W => { const I = await Promise.all(W.map(async w => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + w.img; await i.decode(); return i; })), H = 640, c = document.createElement('canvas'); c.width = I.reduce((a, i) => a + Math.round(i.width * H / i.height) + 8, -8); c.height = H; const g = c.getContext('2d'); let x0 = 0;
    I.forEach((i, n) => { const k = H / i.height; g.drawImage(i, x0, 0, i.width * k, H); const P = W[n].pts; g.lineWidth = 3; for (let j = 1; j < P.length; j++) { const d = Math.hypot(P[j][1] - P[j - 1][1], P[j][2] - P[j - 1][2]); g.strokeStyle = d > W[n].far ? '#ff1e3c' : '#ffe14a'; g.beginPath(); g.moveTo(x0 + P[j - 1][1] * k, P[j - 1][2] * k); g.lineTo(x0 + P[j][1] * k, P[j][2] * k); g.stroke(); } P.forEach((q, j) => { const x = x0 + q[1] * k, y = q[2] * k; g.fillStyle = q[0] === 'L' ? '#1450c8' : '#111'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(j + 1, x, y); }); x0 += i.width * k + 8; }); return c.toDataURL('image/jpeg', .7).split(',')[1]; }, worst);
  if (worst.length) fs.writeFileSync(path.join(dir, `${slug}-eye.jpg`), Buffer.from(eye, 'base64'));
  // ten different moments: another sentence each time, the rival's turn and windows among them, both sizes
  const norm = s => (s.line ? s.line.text : s.text || '-').replace(/[\d]+/g, '#').slice(0, 60), pool = [], seen = new Set(), add = s => { if (pool.length < 10 && !seen.has(norm(s))) { seen.add(norm(s)); pool.push(s); } };
  const [A, B] = [runs[0] ? runs[0].steps : [], runs[1] ? runs[1].steps : []]; if (A[0]) add(A[0]); runs.flatMap(R => R.rival).slice(0, 2).forEach(add); for (let i = 1; i < Math.max(A.length, B.length); i++) { if (A[i]) add(A[i]); if (B[i] && i % 2) add(B[i]); } B.forEach(add);
  const rest = A.concat(B).filter(s => !pool.includes(s)), first = pool.length; for (let i = 0; pool.length < 10 && i < rest.length; i += Math.max(1, Math.floor(rest.length / (10 - first)))) pool.push(rest[i]);   // too few sentences: evenly spread moments
  const moments = []; for (let i = 0; i < pool.length; i++) { const f = String(i + 1).padStart(2, '0') + '.jpg'; fs.writeFileSync(path.join(D, f), await small(pool[i].img, 1400, .55)); moments.push([f, pool[i].line ? pool[i].line.text : pool[i].text || '(no line)', pool[i].rival ? 'not my move' : pool[i].size + ' touch ' + pool[i].n]); }
  const sil = [], had = new Set(); for (const s of runs.flatMap(R => R.steps)) if (s.silent) { const k = s.silent.replace(/\d+/g, '#'); if (had.has(k) || had.size >= 6) continue; had.add(k); const f = `silent-${sil.length + 1}.jpg`; fs.writeFileSync(path.join(D, f), await small(s.img, 1000, .5)); sil.push([s, f]); }
  for (const R of runs) if (R.stuck) fs.writeFileSync(path.join(D, `stuck-${R.size}.jpg`), await small(R.stuck, 1000, .5));
  await p.context().close(); return { moments, sil };
}

function report(slug, cfg, runs, rnds, pics) {
  const o = [`# ${slug}: laws 1 to 3, measured (scripts/measure-laws.js, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC)`, '', `Played: ${cfg.play || 'what the Play button starts'}. The numbers stand in laws.json; the faults, most frequent first:`, ''], cnt = L => Object.entries(L.reduce((a, x) => { a[x] = (a[x] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]);
  for (const R of runs) { const e = R.eye, F = SIZES[R.size].far; o.push(`## ${R.size}`, '', `- Law 1: ${e.touches} touches, ${e.jumps} distances, median ${e.median} px (at most ${F / 2}), ${e.far} far (over ${F} px${e.scrolled ? `, ${e.scrolled} of them because the screen scrolled` : ''}), longest ${e.worst} px.`);
    cnt(R.steps.filter(s => s.to).flatMap(s => s.jumps.filter(j => j[1] > F || j[2]).map(j => `${j[0]}${j[2] ? ' (scrolled)' : ''}: "${(s.line ? s.line.text : 'no line').replace(/\d+/g, '#').slice(0, 60)}" to ${s.to.kind} "${s.to.name.replace(/\d+/g, '#').slice(0, 30)}"`))).slice(0, 8).forEach(x => o.push(`  - ${x[1]} x ${x[0]}`));
    const S = R.steps.filter(s => s.silent); o.push(`- Law 2: ${R.steps.length} waits, ${S.length} silent.`); cnt(S.map(s => s.silent.replace(/\d+/g, '#'))).slice(0, 8).forEach(x => o.push(`  - ${x[1]} x ${x[0]}`));
    const nl = R.steps.filter(s => s.to && s.to.kind === 'can'); if (nl.length) o.push(`- Touched although not lit (the rules allow it): ${cnt(nl.map(s => s.to.name.replace(/\d+/g, '#').slice(0, 30))).slice(0, 6).map(x => x[1] + ' x "' + x[0] + '"').join(', ')}. At ${R.steps.filter(s => s.can).length} waits something could be touched that was not lit.`); const bl = R.steps.filter(s => s.blind && s.to); if (bl.length) o.push(`- Nothing offered worked any more, the tool searched the other buttons ${bl.length} times: ${cnt(bl.map(s => `"${(s.line ? s.line.text : 'no line').slice(0, 60)}"`)).slice(0, 4).map(x => x[1] + ' x at ' + x[0]).join(', ')}`); const d = cnt(R.steps.filter(s => s.dead).map(s => `${s.to.kind} "${s.to.name.slice(0, 40)}"`)); if (d.length) o.push(`- Touches that changed nothing: ${d.slice(0, 5).map(x => x[1] + ' x ' + x[0]).join(', ')}`); if (R.note) o.push(`- STOPPED: ${R.note}`); if (R.errs.length) o.push(`- Page errors: ${R.errs.slice(0, 3).join(' | ')}`); o.push(''); }
  if (rnds) o.push('## Law 3', '', rnds.note ? `- Not measured: ${rnds.note}` : `- ${rnds.games} games each: random wins ${rnds.normal} % on Normal (under 10), ${rnds.easy} % on Easy (under 20), always the hint wins ${rnds.hint} % on Normal (under 60). One legal move only: ${rnds.empty} % of ${rnds.decisions} decisions (under 25).${rnds.unfinished ? ` ${rnds.unfinished} games did not end and count as not won.` : ''}`, ...(cfg.sim && cfg.sim.note ? [`- ${cfg.sim.note}`] : []), ...((rnds.errors || []).map(e => `- engine: ${e}`)), '');
  if (pics) { o.push('## Pictures for the blind test (a stranger says what to do next; the key is here, do not show it)', '', ...pics.moments.map(m => `- ${m[0]}: ${m[2]}: "${m[1].slice(0, 140)}"`), '', ...pics.sil.map(s => `- ${s[1]}: ${s[0].size} touch ${s[0].n}: ${s[0].silent}`), '', `Eye path of the worst move: ../laws/${slug}-eye.jpg (blue = the line, black = my touch, red = too far)`, ''); }
  return o.join('\n');
}

function folder(slug) { const hit = []; const walk = (d, n) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === 'node_modules' || e.name.startsWith('.')) continue; const f = path.join(d, e.name); if (e.isDirectory() && n < 3) walk(f, n + 1); else if (e.name === 'coverage.json') { try { if (JSON.parse(fs.readFileSync(f)).slug === slug) hit.push(d); } catch (x) { } } } }; walk(SRC, 0); if (hit.length) return hit[0];
  const m = new RegExp(`"${slug}":\\s*\\("([^"]+)"`).exec(fs.readFileSync(path.join(SRC, 'scripts', 'build-all.py'), 'utf8')); return path.join(SRC, m[1].split('/')[0]); }

async function measure(b, base, slug, cfg) {
  const t0 = Date.now(), runs = [], out = {}; let rn = null;
  if (ONLY !== 'random') runs.push(...await Promise.all(['laptop', 'phone'].filter(z => !process.env.W || process.env.W === z).map(async z => { const R = await play(b, base, slug, cfg, z); console.log(`${slug} ${z}: ${JSON.stringify(R.eye)}, waits ${R.steps.length}, silent ${R.steps.filter(s => s.silent).length}${R.note ? ', STOPPED: ' + R.note : ''} (${Math.round((Date.now() - t0) / 1000)} s)`); return R; })));   // both sizes at the same time, each with its own dice
  if (ONLY !== 'eye') rn = await random(b, base, slug, cfg);
  if (runs.length) { const S = runs.flatMap(R => R.steps); out.eye = Object.fromEntries(runs.map(R => [R.size, R.eye])); out.next = { waits: S.length, silent: S.filter(s => s.silent).length }; out.emptyTouch = pct(S.filter(s => s.only).length, S.length); }
  if (rn) out.random = rn; return { out, runs, rn };
}

const SELF = bad => `<!DOCTYPE html><meta name=viewport content="width=device-width"><body style="margin:0;font:18px sans-serif"><div id="line" style="position:absolute;${bad ? 'right:4px;bottom:4px' : 'left:40%;top:46%'}">${bad ? 'Forest' : 'Touch a lit square to take it.'}</div><div id="b" style="position:absolute;left:${bad ? 2 : 40}%;top:${bad ? 2 : 52}%"></div>
<script>var G={n:0};function draw(){document.getElementById('b').innerHTML=[0,1,2].map(function(i){return '<button class="sq${bad ? '' : ' lit'}" style="width:40px;height:40px" onclick="G.n++;draw()">'+i+G.n+'</button>'}).join('')}draw()</script>`;
const SELFCFG = win => ({ line: '#line', lit: '.sq.lit', can: '.sq', skip: '^menu', start: [], mine: 'true', move: 'Math.floor(G.n/3)', over: 'false', sim: { init: 'return {n:0,w:0}', mine: 'true', legal: win ? '[1]' : '[0,0,0,1]', hint: win ? '1' : 'S.n%2', apply: 'S.n++; S.w+=m; return 0', over: 'S.n>=9', won: win ? 'S.w>0' : 'S.w>=7' } });

(async () => {
  const map = JSON.parse(fs.readFileSync(process.env.LAWS_MAP || path.join(__dirname, 'laws-map.json'), 'utf8')), exe = process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium', self = opt('self-test'), list = self ? ['bad', 'good'] : slugs;
  if (!list.length || !self && list.some(s => !map[s])) { console.error('usage: measure-laws.js <slug>...; in laws-map.json: ' + Object.keys(map).join(' ')); process.exit(2); }
  let stage = opt('stage') ? path.resolve(opt('stage')) : fs.mkdtempSync(path.join(os.tmpdir(), 'laws-'));
  if (self) for (const s of list) { fs.mkdirSync(path.join(stage, s), { recursive: true }); fs.writeFileSync(path.join(stage, s, 'index.html'), SELF(s === 'bad')); }
  else if (!opt('stage')) { const r = cp.spawnSync('python3', [path.join(__dirname, 'build-all.py'), ...list, '--no-check', '--no-look', '--out', stage], { encoding: 'utf8' }); if (r.status) { console.error(r.stdout.slice(-1500), r.stderr.slice(-800)); process.exit(2); } }
  if (PROBE) fs.mkdirSync(PROBE, { recursive: true });
  const srv = await gx.startServer({ stage }), b = await chromium.launch({ ...(fs.existsSync(exe) ? { executablePath: exe } : {}), args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), dir = path.join(SRC, 'REVIEWS', 'laws'); let red = 0;
  const revF = path.join(stage, '.rev'), rev = fs.existsSync(revF) ? fs.readFileSync(revF, 'utf8').trim() : 'HEAD', commit = slug => { const m = new RegExp(`"${slug}":\\s*\\("([^"]+)"`).exec(fs.readFileSync(path.join(__dirname, 'build-all.py'), 'utf8')); return cp.execSync(`git log -1 --format=%h ${rev} -- ${m[1]}`, { cwd: SRC, encoding: 'utf8' }).trim(); };   // the last change of the game that was measured
  for (const slug of list) {
    if (self) { const { out } = await measure(b, srv.base, slug, SELFCFG(slug === 'bad')), e = out.eye, n = out.next, r = out.random, isBad = e.laptop.far > 20 && e.phone.far > 20 && e.laptop.median > 350 && e.phone.median > 181 && n.silent === n.waits && r.normal === 100 && r.hint === 100 && r.empty === 100, isGood = !e.laptop.far && !e.phone.far && e.laptop.median <= 350 && !n.silent && r.normal < 10 && r.hint < 60 && !r.empty, ok = slug === 'bad' ? isBad : isGood; console.log(`${ok ? 'PASS' : 'FAIL'} the ${slug} page is ${slug === 'bad' ? 'red' : 'green'}: ${JSON.stringify(out)}`); if (!ok) red = 1; continue; }
    const cfg = map[slug], { out, runs, rn } = await measure(b, srv.base, slug, JSON.parse(JSON.stringify(cfg))); if (PROBE) { console.log(JSON.stringify(out)); continue; }
    const f = path.join(folder(slug), 'laws.json'), old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, J = { ...old, slug, commit: commit(slug) }; delete J.how; if (old.how || old.next && old.next.right != null) { const { own, slug: _, ...o } = old; J.own = o; }   // what the game's own worker measured, and a stranger's answers to older pictures, stay readable under "own"
    let pics = null; if (runs.length) { pics = await pictures(b, slug, runs, dir); J.eye = out.eye; J.next = { pictures: pics.moments.length, ...out.next }; J.emptyTouch = out.emptyTouch; const n = runs.filter(R => R.note).map(R => `${R.size}: ${R.note}`); if (n.length) J.stopped = n; else delete J.stopped; }   // new pictures: the old answers ("right") no longer count
    if (rn) { if (rn.note) J.random = { note: rn.note }; else { const { errors, ...r } = rn; J.random = r; } }
    fs.writeFileSync(f, JSON.stringify(J, null, 1) + '\n'); if (runs.length) fs.writeFileSync(path.join(dir, `${slug}.md`), report(slug, cfg, runs, rn, pics)); else { const mf = path.join(dir, `${slug}.md`), l3 = t => /## Law 3[\s\S]*?(?=\n## |$)/.exec(t); if (fs.existsSync(mf)) { const t = fs.readFileSync(mf, 'utf8'), h = l3(t); if (h) fs.writeFileSync(mf, t.replace(h[0], () => l3(report(slug, cfg, [], rn))[0].trimEnd() + '\n')); } } console.log(`${slug}: ${path.relative(SRC, f)}`);
  }
  await b.close(); await srv.close(); process.exit(red);
})().catch(e => { console.error(e); process.exit(2); });
