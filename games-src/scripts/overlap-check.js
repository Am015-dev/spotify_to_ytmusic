#!/usr/bin/env node
// Overlap check: does anything on the screen cover anything else, is any text cut off? Plays the game by code and measures after every step.
//   node games-src/scripts/overlap-check.js <slug> [--html FILE] [--sizes 402x874,1366x768] [--steps 25] [--seed 1] [--scenes a,b] [--shots DIR] [--json FILE] [-v]
//   <slug> may also be test/<slug>, a test page under games/test. --html: the built page (default <game folder>/<slug>.html or .staging, else games/<slug>). Start, line, lit and go come from laws-map.json (data-law marks count too).
//   A game folder may hold overlap-scenes.js: module.exports = {boot(page, scene), scenes:[{name, query, start:js, steps, at:js -> name of this moment, act:js -> true if it did the next step}]}.
// An overlap = two visible texts, buttons or boxes, neither inside the other, that share more than 2 x 2 points, still there a second later (so nothing that only flies by or settles).
//   A box counts only when it lies ON a text or button. What lies under an open window (role=dialog, or a sheet over 45 % of the screen) is not on the screen.
//   The lesson card (gx-scenario-tutor) is no window while a lesson runs: it may cover nothing.
// Cut = text that runs out of a box that hides the rest (a box that scrolls is fine), over the edge of the screen, or out of the side of its visible box. Exit 1 when anything was found.
'use strict';
const fs = require('fs'), path = require('path'), gx = require('./gx-serve.js'), { chromium } = require('playwright');
const SRC = path.resolve(__dirname, '..'), A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; };
const ALL = '375x667,390x844,402x670,402x874,820x1180,1366x768,2048x1146', SAFE = { '390x844': [47, 34], '402x874': [62, 34], '820x1180': [24, 20] };   // [top, bottom] safe area of the phone held upright, page on the home screen

const PAGE = () => {
  const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const cut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])], big = r => r[2] - r[0] > 2 && r[3] - r[1] > 2;
  const seen = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getClientRects().length > 0;
  const nm = e => (e.id ? '#' + e.id : '.' + String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).trim().split(/\s+/)[0]);
  const label = e => { const n = e.id || String(e.className || '').length ? e : e.closest('[id],[class]'); const t = (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 26); return nm(n) + (t ? ' "' + t + '"' : ''); };
  const named = e => nm(e.id || String(e.className && e.className.baseVal != null ? '' : e.className).trim() ? e : e.closest('[id],[class]'));   // the same place with other words is one finding
  window.OVL = () => {
    const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(st);
    const rest = [...document.querySelectorAll('[inert]')]; rest.forEach(e => { e.inert = false; });
    try {
      const W = innerWidth, H = innerHeight, scr = [0, 0, W, H], items = [], cuts = [];
      // the part of e that its boxes let through; hard = cut by a box that does not scroll
      const clip = (e, r) => { let q = cut(r, scr), hard = null; for (let p = e, fixed = false; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (p !== e && !fixed || p === e) if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const b = R(p), n = cut(q, b), sc = /auto|scroll/.test(c.overflowX + c.overflowY); if (!sc && hard === null && (r[0] < b[0] - 2 || r[2] > b[2] + 2 || r[1] < b[1] - 2 || r[3] > b[3] + 2)) hard = p; if (sc && hard === null) hard = 0; q = n; } if (c.position === 'fixed') break; } return { q, hard }; };
      for (const e of document.body.querySelectorAll('*')) {
        if (/^(SCRIPT|STYLE|CANVAS|OPTION|BR)$/.test(e.tagName) || e.closest('svg') && e.tagName !== 'text' || !seen(e)) continue;
        const btn = e.matches('button,a[href],select,input,[role=button]'), c = getComputedStyle(e);
        const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim() && parseFloat(c.fontSize) > 3);
        if (own.length) {
          let r = null; const L = []; for (const n of own) { const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 1) L.push([q.left, q.top, q.right, q.bottom]), r = r ? [Math.min(r[0], q.left), Math.min(r[1], q.top), Math.max(r[2], q.right), Math.max(r[3], q.bottom)] : [q.left, q.top, q.right, q.bottom]; }
          if (r) { const lh = parseFloat(c.lineHeight) || 0, pad = Math.max(0, (r[3] - r[1] - Math.max(lh, parseFloat(c.fontSize))) / 2); if (own.length === 1 && pad < 12 && r[3] - r[1] < parseFloat(c.fontSize) * 1.6) { r[1] += Math.min(pad, 4); r[3] -= Math.min(pad, 4); }   // the letters, not the air above and below them
            const k = clip(e, r); if (big(k.q)) { items.push({ e, k: 'text', r: k.q, L: L.length > 1 ? L.map(l => cut(l, k.q)) : null });
              if (k.hard || k.hard === null && (r[0] < -2 || r[1] < -2 || r[2] > W + 2 || r[3] > H + 2)) { const s = k.hard; if (!s || !(c.webkitLineClamp > 0 && 0)) cuts.push({ e, by: s ? nm(s) : 'the screen edge' }); } } }
        }
        if (own.length && !btn) for (let p = e.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) {   // words that run out of the side of the visible box they stand in (words made by css count too)
          const pc = getComputedStyle(p), bg = (pc.backgroundColor.match(/[\d.]+/g) || []).map(Number); if (c.position === 'absolute' || c.position === 'fixed') break; if (!(bg.length === 3 || bg[3] > .5 || parseFloat(pc.borderLeftWidth) > 0)) continue;
          const o = R(e), b = R(p); if (big(clip(e, o).q) && (o[2] > b[2] + 1 || o[0] < b[0] - 1)) cuts.push({ e, by: 'the side of ' + nm(p) }); break;
        }
        if (btn) { const k = clip(e, R(e)); if (big(k.q)) items.push({ e, k: 'button', r: k.q }); continue; }
        const a = (c.backgroundColor.match(/[\d.]+/g) || []).map(Number), solid = (a.length === 3 || a[3] > .5) || c.borderImageSource !== 'none' || c.backgroundImage !== 'none';
        if (solid && c.pointerEvents !== undefined) { const k = clip(e, R(e)), ar = (k.q[2] - k.q[0]) * (k.q[3] - k.q[1]); if (big(k.q) && ar < W * H * .45) items.push({ e, k: 'box', r: k.q }); }
      }
      const at = (x, y) => document.elementsFromPoint(x, y).filter(seen),   // an unseen scrim covers nothing
        rank = (l, e) => l.findIndex(t => t === e || e.contains(t));
      const layer = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const r = p.getBoundingClientRect(); if (p.matches('dialog,[role=dialog]:not(.gxst-card),[role=alertdialog],[aria-modal],.gxst-picker,.gx-more') || /^(fixed|absolute)$/.test(getComputedStyle(p).position) && r.width * r.height > W * H * .45 && /[\d.]+/.test(getComputedStyle(p).backgroundColor) && (getComputedStyle(p).backgroundColor.match(/[\d.]+/g).map(Number)[3] ?? 1) > .3) return p; } return null; };
      const under = i => { const [x0, y0, x1, y1] = i.r; let n = 0; for (const [fx, fy] of [[.5, .5], [.1, .2], [.9, .2], [.1, .8], [.9, .8]]) { const l = at(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy), t = l[0]; if (!t || i.e.contains(t) || t.contains(i.e)) continue; const w = layer(t); if (w && !w.contains(i.e)) n++; } return n >= 4; };
      const I = items.filter(i => !under(i)), out = new Map();
      for (let a = 0; a < I.length; a++) for (let b = a + 1; b < I.length; b++) {
        const x = I[a], y = I[b]; if (x.e.contains(y.e) || y.e.contains(x.e) || x.k === 'box' && y.k === 'box') continue;
        let q = cut(x.r, y.r); if (!big(q)) continue;
        if (x.L || y.L) { q = null; for (const m of x.L || [x.r]) for (const n of y.L || [y.r]) { const t = cut(m, n); if (big(t) && !q) q = t; } if (!q) continue; }   // text over several lines: line by line
        const bx = x.e.closest('button,[role=button]'), by = y.e.closest('button,[role=button]'); if (bx && bx === by) { if (x.k !== 'text' || y.k !== 'text') continue; }
        const l = at((q[0] + q[2]) / 2, (q[1] + q[3]) / 2), rx = rank(l, x.e), ry = rank(l, y.e), up = rx >= 0 && (ry < 0 || rx < ry) ? [x, y] : [y, x], w = layer(up[0].e);
        if (w && !w.contains(up[1].e)) continue;   // an open window may lie on the game; the game may not lie on the window
        if (x.k === 'box' && !(rx >= 0 && (ry < 0 || rx < ry)) || y.k === 'box' && !(ry >= 0 && (rx < 0 || ry < rx))) continue;   // a box under a text is its ground
        const top = e => { let p = e.closest('button,[role=button]') || e; return p; }, X = top(x.e), Y = top(y.e), P = [X, Y].sort((m, n) => named(m) < named(n) ? -1 : 1), key = P.map(named).join(' x '), s = P.map(label).join(' x ') + ' ' + Math.round(q[2] - q[0]) + 'x' + Math.round(q[3] - q[1]);
        if (!out.has(key) || out.get(key).ar < (q[2] - q[0]) * (q[3] - q[1])) out.set(key, { key, s, ar: (q[2] - q[0]) * (q[3] - q[1]) });
      }
      const cu = new Map(); cuts.filter(c => I.some(i => i.e === c.e)).forEach(c => cu.set(named(c.e) + ' by ' + c.by, label(c.e)));
      return { over: [...out.values()].map(o => ({ key: o.key, s: o.s })), cut: [...cu].map(([key, s]) => ({ key, s })), n: I.length };
    } finally { st.remove(); rest.forEach(e => { e.inert = true; }); }
  };
  // one step of the generic player: a random lit thing or button (the main one more often)
  let s = 1; window.OVLseed = n => { s = n; }; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  window.OVLact = (sel, skip) => {
    const re = new RegExp(skip, 'i'), L = [...document.querySelectorAll(sel)].filter(e => { if (!seen(e) || e.disabled || e.closest('[inert]') || re.test((e.getAttribute('aria-label') || e.innerText || '').trim())) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (e.contains(t) || t.contains(e)); });
    if (!L.length) return null; const pri = L.filter(e => e.matches('.primary,.pri,.big,.go,.rec')), e = pri.length && rnd() < .5 ? pri[Math.floor(rnd() * pri.length)] : L[Math.floor(rnd() * L.length)], n = label(e); e.click(); return n;
  };
};

async function run(b, base, slug, cfg, own, scene, size) {
  const [w, h] = size.split('x').map(Number), touch = w < 900, sf = SAFE[size] || [0, 0], name = scene.name || 'play';
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, serviceWorkers: 'block' }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(PAGE);
  if (sf[0]) { const s = await c.newCDPSession(p); await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: sf[0], bottom: sf[1], left: 0, right: 0 } }).catch(() => { }); }
  await p.goto(base + slug + '/' + (scene.query || ''), { waitUntil: 'load', timeout: 45000 });
  const found = new Map(), wait = ms => p.waitForTimeout(ms); let looks = 0, done = 0;
  const look = async where => {
    let d = await p.evaluate(() => OVL()); looks++; let bad = 0;
    for (let i = 0; i < 3 && (d.over.length || d.cut.length); i++) { await wait(350); const n = await p.evaluate(() => OVL()), both = k => n[k].filter(o => d[k].some(x => x.key === o.key)); d = { over: both('over'), cut: both('cut') }; }
    const put = (kind, key, s) => { bad++; const k = where + ' | ' + kind + ' ' + key; if (!found.has(k)) found.set(k, { size, scene: name, where, kind, key, s }); };
    for (const o of d.over) put('over', o.key, o.s); for (const o of d.cut) put('cut', o.key, o.s);
    if (SHOTS) { const f = path.join(SHOTS, [slug, size, name, where].join('_').replace(/[^\w.-]+/g, '-') + '.png'); if (!fs.existsSync(f)) await p.screenshot({ path: f }); }
  };
  try {
    if (own.boot) await own.boot(p, scene); else await wait(900);
    if (!scene.noTitle && !own.boot) await look('title');
    if (scene.start) await p.evaluate(scene.start); else if (!own.boot) for (const t of cfg.start || ['?.play', '?[data-a=play]']) {
      const q = t.replace(/^\?/, ''); for (let i = 0; i < 12; i++) { const ok = await p.evaluate(q => { const f = /^[#.\[]/.test(q) ? document.querySelector(q) : [...document.querySelectorAll('button')].find(b => b.innerText.trim().startsWith(q)); if (f && f.checkVisibility()) { f.click(); return true; } return false; }, q); if (ok || t[0] === '?' && i > 3) break; await wait(200); } await wait(300);
    }
    if (!own.boot && !(cfg.start) ) await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /^(play|start|new game)/i.test(b.innerText.trim()) && b.checkVisibility()); if (b) b.click(); });
    if (cfg.after) await p.evaluate(cfg.after).catch(() => { });
    const sel = [cfg.lit, cfg.go, cfg.pop && cfg.pop.split(',').map(x => x + ' button').join(','), '[data-law=lit],[data-law=go]'].filter(Boolean).join(','), skip = cfg.skip || '^(menu|hint|undo|rules|help|back|log|show again|skip)';
    await p.evaluate(n => OVLseed(n), +arg('seed', 1) * 7919); const end = Date.now() + (scene.ms || 42000), N = scene.steps || STEPS; const had = {};
    for (let i = 0; i < N && Date.now() < end; i++) {
      await wait(scene.gap || 250); const at = scene.at ? await p.evaluate(scene.at) : 'step ' + i; if (at === 'end!') break;
      if (at && (had[at] = (had[at] || 0) + 1) <= (scene.each || 2)) await look(at);
      const r = scene.act ? await p.evaluate(scene.act) : await p.evaluate(([s, k]) => OVLact(s, k), [sel, skip]); if (r) done++; else i -= .7;   // the rival is at work: wait
    }
    if (scene.panels) for (const [n, open, close] of scene.panels) { await p.evaluate(open); await wait(450); await look('panel ' + n); await p.evaluate(close); await wait(250); }
  } catch (e) { errs.push('check: ' + e.message.split('\n')[0]); }
  await c.close(); return { size, scene: name, looks, done, found: [...found.values()], errs: [...new Set(errs)].slice(0, 3) };
}
const launch = () => chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const SHOTS = arg('shots'), STEPS = +arg('steps', 25), V = A.includes('-v'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
// node overlap-check.js --self-test: faults it must find, and things it must leave alone
async function selfTest(b) {
  const p = await b.newPage({ viewport: { width: 400, height: 700 } }), box = (id, x, y, w, h, t, more) => `<div id="${id}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:#ccc;${more || ''}">${t}</div>`;
  const app = t => `<div id="app" style="position:fixed;inset:0;background:#fff">${t}</div><div id="scrim" style="position:fixed;inset:0;opacity:0;background:#000;pointer-events:none"></div>`;
  const T = [
    ['a box over a button', app('<button id="go" style="position:absolute;left:20px;top:300px;width:200px;height:60px">Go on</button>' + box('dice', 10, 330, 200, 90, 'dice', 'padding-top:40px')), 'over #dice x #go'],
    ['a lesson card over the score', app('<p id="score" style="position:absolute;left:20px;top:20px;margin:0">You 3</p>') + `<div id="card" class="gxst-card" role="dialog" style="position:fixed;left:0;top:0;width:400px;height:90px;background:#ffd;padding-top:50px;box-sizing:border-box">Not quite</div>`, 'over #card x #score'],
    ['a text cut off', app(box('chip', 20, 20, 60, 20, '<span id="t">A very long name</span>', 'overflow:hidden;white-space:nowrap')), 'cut #t by #chip'],
    ['a text out of the side of its box', app(box('chip', 20, 20, 60, 20, '<span id="t">A very long name</span>', 'white-space:nowrap')), 'cut #t by the side of #chip'],
    ['an open window over the game', app('<button id="go">Go on</button>') + '<div id="menu" role="dialog" style="position:fixed;left:0;top:0;width:300px;height:200px;background:#eee">Menu</div>', ''],
    ['a list that scrolls', app(box('list', 20, 20, 200, 40, '<p>one</p><p>two</p><p>three</p>', 'overflow:auto')), ''],
    ['a text on its own ground', app(box('bg', 20, 20, 200, 60, '') + '<p id="t" style="position:absolute;left:40px;top:30px;margin:0">Fine</p>'), '']];
  let bad = 0; for (const [n, html, want] of T) { await p.goto('about:blank'); await p.setContent(html); await p.evaluate(PAGE); const o = await p.evaluate(() => OVL()), got = [...o.over.map(x => 'over ' + x.key), ...o.cut.map(x => 'cut ' + x.key)], ok = want ? got.includes(want) : !got.length; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok ? '' : ': ' + (got.join(', ') || 'nothing found'))); }
  return bad;
}
(async () => {
  if (A.includes('--self-test')) process.exit(await selfTest(await launch()) ? 1 : 0);
  const slug = A[0], cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'laws-map.json'), 'utf8'))[path.basename(slug)] || {}, m = new RegExp('"' + slug + '":\\s*\\("([^"]+)",\\s*"[^"]*",\\s*"([^"]+)"').exec(fs.readFileSync(path.join(__dirname, 'build-all.py'), 'utf8'));
  const dir = m && path.join(SRC, m[1]), html = arg('html') || (m && fs.existsSync(path.join(dir, m[2])) ? path.join(dir, m[2]) : null), of = dir && path.join(dir, 'overlap-scenes.js'), own = of && fs.existsSync(of) ? require(of) : {};
  const s = await gx.startServer(html ? { overrides: { [slug]: path.resolve(html) } } : {}), base = s.base.replace(/\/*$/, '/'), pick = arg('scenes'), scenes = (own.scenes || [{ name: 'play' }]).filter(x => !pick || pick.split(',').includes(x.name));
  const b = await launch(), jobs = [], res = [];
  for (const z of arg('sizes', ALL).split(',')) for (const c of scenes) jobs.push([c, z]);
  await Promise.all([...Array(+arg('jobs', 4))].map(async () => { let j; while ((j = jobs.shift())) res.push(await run(b, base, slug, cfg, own, j[0], j[1])); }));
  await b.close(); await s.close(); const F = res.flatMap(r => r.found), uniq = k => new Set(F.filter(f => f.kind === k).map(f => f.size + f.key)).size;
  console.log('size        looks steps overlaps cut   (different pairs)');
  for (const z of arg('sizes', ALL).split(',')) { const r = res.filter(x => x.size === z), f = r.flatMap(x => x.found), n = k => new Set(f.filter(x => x.kind === k).map(x => x.key)).size; console.log(z.padEnd(11), String(r.reduce((a, x) => a + x.looks, 0)).padEnd(5), String(r.reduce((a, x) => a + x.done, 0)).padEnd(5), String(n('over')).padEnd(8), n('cut')); }
  const by = new Map(); F.forEach(f => { const k = f.kind + ' ' + f.key; const o = by.get(k) || { n: 0, z: new Set(), w: new Set(), s: f.s }; o.n++; o.z.add(f.size); o.w.add(f.scene + '/' + f.where); by.set(k, o); });
  [...by].sort((a, b) => b[1].n - a[1].n).slice(0, V ? 999 : 25).forEach(([k, o]) => console.log(`${k} | e.g. ${o.s} | ${[...o.z].join(' ')} | ${[...o.w].slice(0, 3).join(', ')}${o.w.size > 3 ? ' +' + (o.w.size - 3) : ''}`));
  res.filter(r => r.errs.length || !r.looks).forEach(r => console.log('ERR', r.size, r.scene, r.errs.join(' | ') || 'nothing measured'));
  console.log(`${slug}: ${uniq('over')} overlaps, ${uniq('cut')} cut texts in ${res.reduce((a, r) => a + r.looks, 0)} looks`);
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(res)); process.exit(F.length ? 1 : 0);
})();
