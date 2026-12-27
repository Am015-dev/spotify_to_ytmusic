// Records the two tutorial films of Wildhaven on the real page (the words: SCRIPT.md). One command, again after every change of the look:
//   node games-src/wildhaven/film/make-film.js [film1|film2] [phone|laptop] [--look=3d: the map as a model; without it the drawn map] [--stills] [--page=built.html] [--out=dir]
// Without --page it builds the game first. --stills: one picture per caption and no film (about a minute), to look at the pictures.
// The clock is stepped: every picture is 40 ms of the game, however slow the machine. While a caption is read the game stands still.
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const gx = require('../../scripts/gx-serve.js'), ROOT = path.resolve(__dirname, '../../..');
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3), STILLS = process.argv.includes('--stills');
const OUT = path.resolve(arg('out') || '/tmp/wildhaven-film'), FPS = 25, FILMS = require('./scenes.js');
const VIEW = { phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, laptop: { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 } };

// ---- drawn over the page: dimming with holes, rings, arrows, number tags, the finger, the caption band, the step counter
function overlay() {
  const seedRnd = () => { let v = 7; Math.random = () => (v = (v * 48271) % 2147483647) / 2147483647; }; seedRnd();
  const S = { boxes: [], tags: [], arrows: [], dim: 0, cap: '', track: null, capA: 0, side: null, step: 0, fx: null, fy: null, press: 0 };
  let host, svg, band, count, finger;
  const make = () => {
    host = document.createElement('div'); host.id = 'film'; host.setAttribute('popover', 'manual');
    host.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none;z-index:2147483647';
    host.innerHTML = '<style>#film::backdrop{display:none}#film .t{position:absolute;transform:translate(-50%,-50%);background:#fffaf0;border:3px solid #e8912d;color:#3d2b3d;border-radius:999px;padding:1px 9px 2px;font-weight:700;white-space:nowrap;box-shadow:0 2px 5px #0005}#film .c{position:absolute;left:50%;transform:translateX(-50%);box-sizing:border-box;background:#fffaf0;border:3px solid #2f7a45;border-radius:18px;color:#3d2b3d;font-weight:700;text-align:center;line-height:1.22;text-wrap:balance;box-shadow:0 5px 16px #0006}#film .t img{width:1.6em;height:1.6em;vertical-align:-.45em}.wht-line{visibility:hidden!important}#film .k{position:absolute;box-sizing:border-box;background:#fffaf0;border:4px solid #e8912d;border-radius:16px;padding:10px 14px;color:#3d2b3d;font-weight:700}#film .k:empty{display:none}#film .k p{margin:0 0 8px;display:flex;justify-content:space-between}#film .k div{display:flex;gap:4px}#film .k i{flex:1;height:32px;border-radius:6px;background:#efe3cd}#film .k i.on{background:#e8a33d}#film .k i.gift::after{content:"★";display:block;text-align:center;font-style:normal;color:#2f7a45;line-height:32px}#film .k section{border-radius:12px;padding:7px 12px;margin:3px 0;opacity:.38;background:#f3ead8}#film .k section.on{opacity:1;background:#fff;box-shadow:0 0 0 3px #e8912d}#film .k section>b{display:flex;justify-content:space-between;align-items:center}#film .k section small{font-size:.85em}#film .k section svg,#film .k section img{display:inline-block;width:1.7em;height:1.7em;vertical-align:-.5em;margin-right:6px}#film .k ul{margin:4px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:4px 8px}#film .k li{font-size:.88em;background:#f7e7c8;border-radius:8px;padding:2px 9px}#film .k i.end{box-shadow:inset 0 0 0 4px #c9482f}#film .n{position:absolute;background:#2f7a45;color:#fff;border-radius:999px;font-weight:700;left:50%;transform:translateX(-50%);line-height:1;white-space:pre;padding:4px 11px 5px;top:-15px;font-size:14px}</style><svg style="position:absolute;inset:0;width:100%;height:100%"></svg><div class="tags"></div><div class="c"><span class="n"></span><span class="w"></span></div><div class="k"></div><svg class="f" width="46" height="58" viewBox="0 0 46 58" style="position:absolute;overflow:visible"><path d="M15 5c3.6 0 6 2.6 6 6v15l12 2.6c5 1.2 7.6 4.6 7 9.600l-1.400 10c-.6 4-3.600 7-8 7H20c-3.400 0-5.800-1.400-7.800-4L3 38.500c-2-3-.6-6.400 2.400-7.200 2-.5 3.600.3 5 2L9 11c0-3.400 2.400-6 6-6z" fill="#fff" stroke="#3d2b3d" stroke-width="3" stroke-linejoin="round"/></svg>';
    (document.body || document.documentElement).appendChild(host); [svg, finger] = host.querySelectorAll('svg'); band = host.querySelector('.c'); count = host.querySelector('.n');
  };
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const draw = () => {
    if (!host || !host.isConnected) make();
    try { if (document.querySelector('dialog[open],:popover-open:not(#film)') && host.matches(':popover-open')) host.hidePopover(); if (!host.matches(':popover-open')) host.showPopover(); } catch (e) { }
    const W = innerWidth, H = innerHeight, big = W > 900; host.style.fontFamily = getComputedStyle(document.body).fontFamily;
    const rr = (b, r) => `M${b[0] + r} ${b[1]}h${b[2] - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${b[3] - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(b[2] - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(b[3] - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
    const R = S.boxes.map(b => rr(b, Math.min(10, b[2] / 2, b[3] / 2))).join('');
    svg.innerHTML = `<defs><mask id="fm"><rect width="${W}" height="${H}" fill="#fff"/><path d="${R}" fill="#000" fill-opacity="${S.capA}"/></mask><marker id="fh" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.200" markerHeight="3.200" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e8912d"/></marker></defs><rect width="${W}" height="${H}" fill="#1d2a22" opacity="${.52 * S.dim}" mask="url(#fm)"/><g opacity="${S.capA}"><path d="${R}" fill="none" stroke="#fffaf0" stroke-width="8"/><path d="${R}" fill="none" stroke="#e8912d" stroke-width="4"/>${S.arrows.map(a => `<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke="#e8912d" stroke-width="6" marker-end="url(#fh)"/>`).join('')}</g>`;
    host.querySelector('.tags').innerHTML = S.tags.map(t => `<span class="t" style="left:${t[0]}px;top:${t[1]}px;opacity:${S.capA};font-size:${big ? 19 : 17}px">${esc(t[2])}${t[3] || ''}</span>`).join('');
    band.style.opacity = S.cap ? S.capA : 0; band.style.width = big ? '760px' : W - 20 + 'px'; band.style.padding = big ? '17px 26px 16px' : '15px 14px 13px'; band.style.fontSize = big ? '29px' : '23px';
    band.querySelector('.w').textContent = S.cap; const k = host.querySelector('.k'), t = S.track; if (t) { const r = t.r; k.style.cssText = `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;font-size:${big ? 24 : 19}px;opacity:${S.capA}`; if (t.groups) k.innerHTML = t.groups.map(g => `<section class="${g.on ? 'on' : ''}"><b><span>${g.icon || ''}${g.name}</span><small>${g.side || ''}</small></b>${g.items ? `<ul>${g.items.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</section>`).join(''); else k.innerHTML = `<p><span>${t.name}</span><span>${t.word}</span></p><div>${[...Array(t.of)].map((_, i) => `<i class="${i < t.at ? 'on ' : ''}${t.gifts ? t.gifts.includes(i + 1) ? 'gift' : '' : i === t.of - 1 ? 'end' : ''}"></i>`).join('')}</div>`; t.r[3] = k.offsetHeight; } else k.textContent = ''; count.textContent = S.step + ' / ' + S.of + (S.when ? '  ·  ' + S.when : ''); const h = band.offsetHeight, y = S.side === 'top' ? 24 : S.side === 'bottom' ? H - h - 12 : S.side; band.style.top = y + 'px';
    finger.style.display = S.fx == null ? 'none' : ''; finger.style.left = S.fx - 15 + 'px'; finger.style.top = S.fy - 5 + 'px'; finger.style.transform = `scale(${1 - .14 * S.press})`; finger.style.transformOrigin = '15px 5px';
  };
  // steps every CSS / element animation by hand, so that pictures taken slowly still move evenly
  const T = new WeakMap(), anim = ms => document.getAnimations().forEach(a => { try { const e = a.effect && a.effect.getComputedTiming().endTime, t = (T.has(a) ? T.get(a) : 0) + ms; T.set(a, t); a.pause(); if (e !== Infinity && t >= e) a.finish(); else a.currentTime = t; } catch (x) { } });
  // where the band stands: the first place that covers nothing that is meant
  const place = () => { if (!S.boxes.length && !S.track) S.side = 'bottom'; draw(); const h = band.offsetHeight, H = innerHeight, W = innerWidth, bw = band.offsetWidth, x0 = (W - bw) / 2; const all = S.boxes.concat(S.track ? [S.track.r] : [], S.tags.map(t => [t[0] - 40, t[1] - 16, 80, 32])); const hit = y => all.reduce((n, b) => n + Math.max(0, Math.min(y + h + 8, b[1] + b[3]) - Math.max(y - 20, b[1])) * (b[0] < x0 + bw && b[0] + b[2] > x0 ? 1 : 0), 0);
    const can = [['bottom', H - h - 12], ['top', 24]]; if (W < 900) can.unshift([H * .6 - h, H * .6 - h]); const was = can.find(c => c[0] === S.side || typeof c[0] === 'number' && typeof S.side === 'number'); if (was) can.unshift(was); for (let y = H - h - 40; y > 40; y -= 12) can.push([y, y]); let best = can[0]; for (const c of can) { if (hit(c[1]) < hit(best[1])) best = c; } S.side = best[0]; draw(); return hit(best[1]); };
  window.FILM = { S, draw, anim, place };
}

async function record(film, view, br, url) {
  const name = film + '-' + view, dir = path.join(OUT, 'pictures-' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const phone = view === 'phone', p = await br.newPage(VIEW[view]); p.on('pageerror', e => { console.log('PAGE ERROR', e.message); process.exitCode = 1; });
  await p.addInitScript(overlay); await p.addInitScript(n => { FILM.S.of = n; }, FILMS[film].scenes);
  await p.clock.install({ time: new Date('2026-12-01T10:00:00') }); await p.goto(url); await p.waitForFunction(() => window.WHP && window.WHT && document.fonts.status === 'loaded'); if (/look=3d/.test(url)) await p.waitForFunction(() => window.WH3 && WH3.show, null, { timeout: 90000 });
  await p.clock.pauseAt(new Date('2026-12-01T11:00:00'));
  const cdp = p.context().newCDPSession(p), list = [], caps = []; let k = 0, scene = 0, when = '', now = 0;
  const pic = async dur => { const f = String(k++).padStart(5, '0') + '.jpg'; const o = { path: path.join(dir, f), type: 'jpeg', quality: 93, timeout: 15000 }; await p.screenshot(o).catch(() => p.screenshot(o)); list.push([f, dur]); now += dur; };
  const step1 = async () => { if (STILLS) now += 1 / FPS; else await pic(1 / FPS); };
  const F = (fn, a) => p.evaluate(fn, a), tick = async ms => { await p.clock.runFor(ms); await F(ms => { FILM.anim(ms); FILM.draw(); }, ms); };
  const run = async (sec, till) => { for (let i = 0; i < sec * FPS; i++) { await tick(40); await step1(); if (till && i > 3 && await F(till)) return true; } return !till; };
  const hold = async sec => { if (sec > 0) await pic(sec); };
  // the words and rings fade; the dimmed table behind them stays dim from one caption to the next (no pulsing)
  const fade = async (cap, dim, n) => { const [c0, d0] = await F(() => [FILM.S.capA, FILM.S.dim]); for (let i = 1; i <= n; i++) { await F(([c, d]) => { FILM.S.capA = c; FILM.S.dim = d; }, [c0 + (cap - c0) * i / n, d0 + (dim - d0) * i / n]); await tick(40); await step1(); } };
  // a target: css selector, or a function in the page that gives an element or [x, y, w, h]
  const rect = async (t, pad = 5) => { const r = await F(([t, pad]) => { const v = /^(\(|function|[a-z]+ =>)/.test(t) ? (0, eval)('(' + t + ')')() : [...document.querySelectorAll(t)].find(e => { const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 && getComputedStyle(e).visibility !== 'hidden'; }); if (!v) return null; if (Array.isArray(v)) return v; const q = v.getBoundingClientRect(), x = Math.max(4, q.left - pad), y = Math.max(4, q.top - pad); return [x, y, Math.min(innerWidth - 4, q.right + pad) - x, Math.min(innerHeight - 4, q.bottom + pad) - y]; }, [String(t), pad]); if (!r) throw new Error(view + ', scene ' + scene + ': not on the screen: ' + t); return r; };
  const clear = async (dim = 0) => { if (await F(d => FILM.S.cap || FILM.S.dim > d, dim)) await fade(0, dim, dim ? 3 : 5); await F(() => { Object.assign(FILM.S, { boxes: [], tags: [], arrows: [], cap: '', track: null, fx: null }); FILM.draw(); }); };
  const say = async (text, targets = [], o = {}) => {
    const words = text.split(/\s+/).length; if (words > 12) throw new Error('more than 12 words: ' + text);
    const dim = targets.length || o.track || o.dim ? 1 : 0; await clear(Math.min(dim, await F(() => FILM.S.dim))); const boxes = [], tags = []; for (const t of targets) boxes.push(await rect(t));
    for (const [t, w, dx, dy, sign] of o.tags || []) { const b = await rect(t, 0); tags.push([b[0] + b[2] * (dx == null ? .5 : dx), b[1] + b[3] * (dy == null ? .5 : dy), w, sign ? await F(k => `<img src="${WHART.icon(k)}">`, sign) : '']); }
    const icon = k => F(k => WHART.icon(k) ? `<img src="${WHART.icon(k)}">` : WHR.ic(k).innerHTML, k), t = o.track;
    if (t && t.groups) for (const g of t.groups) { g.icon = ''; for (const k of g.icons || []) g.icon += await icon(k); }
    const track = t ? { ...t, r: phone ? [16, t.groups ? 66 : 190, 370, 0] : [373, t.groups ? 110 : 230, 620, 0], at: t.at || 0, word: '' } : null;
    const over = await F(([s, when, cap, boxes, tags, arrows, track]) => { Object.assign(FILM.S, { step: s, when, cap, boxes, tags, arrows: arrows || [], track, capA: 0 }); return FILM.place(); }, [scene, when, text, boxes, tags, o.arrows ? await F(o.arrows) : [], track]);
    if (over > 6) console.log(view + ', scene ' + scene + ': the band covers ' + Math.round(over) + ' px of what is meant: ' + text);
    await fade(1, dim, 5); const start = now, need = FILMS[film].pace[0] + FILMS[film].pace[1] * words + (o.more || 0);
    for (const [n, word] of t && t.steps || []) { await F(w => { FILM.S.track.word = w; }, word); for (let i = 0; i < n; i++) { await F(() => { FILM.S.track.at++; FILM.draw(); }); await hold(.2); } await hold(1); }
    await hold(need - (now - start)); caps.push({ scene, start: +start.toFixed(2), end: 0, text, picture: list[list.length - 1][0] }); const c = caps[caps.length - 1]; c.end = +now.toFixed(2);
  };
  const last = () => { if (caps.length) caps[caps.length - 1].end = +now.toFixed(2); };
  // the finger glides there, presses, and the page gets a real tap
  const tap = async (t, o = {}) => {
    const b = await rect(t, 0), x = b[0] + b[2] * (o.at ? o.at[0] : .5), y = b[1] + b[3] * (o.at ? o.at[1] : .5), from = await F(() => [FILM.S.fx, FILM.S.fy]), sx = from[0] == null ? Math.min(VIEW[view].viewport.width - 40, x + 70) : from[0], sy = from[0] == null ? Math.min(VIEW[view].viewport.height - 50, y + 90) : from[1];
    if (await F(b => { const q = document.querySelector('#film .c').getBoundingClientRect(); return FILM.S.cap && b[0] < q.right && b[0] + b[2] > q.left && b[1] < q.bottom && b[1] + b[3] > q.top - 14; }, b)) { last(); await fade(0, 0, 3); await F(() => { FILM.S.cap = ''; }); }   // never a tap under the band
    for (let i = 1; i <= 9; i++) { const e = 1 - Math.pow(1 - i / 9, 3); await F(([x, y, d]) => { Object.assign(FILM.S, { fx: x, fy: y, press: 0 }); if (d != null) FILM.draw(); }, [sx + (x - sx) * e, sy + (y - sy) * e, null]); await step1(); }
    for (const v of [.6, 1, 1]) { await F(v => { FILM.S.press = v; FILM.draw(); }, v); await step1(); }
    last(); await F(() => { Object.assign(FILM.S, { dim: 0, boxes: [], tags: [], arrows: [], track: null, cap: '' }); FILM.draw(); });
    if (phone) await p.touchscreen.tap(x, y); else { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); }
    await F(() => { FILM.S.press = 0; FILM.draw(); }); await run(o.wait == null ? .3 : o.wait, o.till);
  };
  const cut = async (fn, a) => { await clear(); if (a === true) await F(`(() => { const G = ${fn}; document.querySelectorAll('#wh-brkpay,#wh-break,#wh-final').forEach(e => e.remove()); WHP.load(G, { noSave: true }); })()`); else await F(fn, a); if (!phone) await p.mouse.move(2, 400); await tickQuiet(2600); };
  const tickQuiet = async ms => { for (let i = 0; i < ms; i += 40) await tick(40); };
  const ctx = { view, phone, F, run, hold, say, tap, clear, cut, rect, pic, tickQuiet, scene: (n, later) => { scene = n; when = later || ''; }, shot: async n => p.screenshot({ path: path.join(OUT, n + '-' + name + '.png') }) };
  try { await FILMS[film].play(ctx); } catch (e) { await ctx.shot('stuck'); console.log(await F(() => WHP.game() && JSON.stringify([WHP.game().turn, WHP.game().pend.slice(-1)[0], WHT.caption()]))); throw e; }
  await p.close(); last();
  const cj = path.join(OUT, 'captions.json'), old = fs.existsSync(cj) ? JSON.parse(fs.readFileSync(cj)) : {}; old[name] = caps.map(({ picture, ...c }) => c); fs.writeFileSync(cj, JSON.stringify(old, null, 1));
  // contact sheets: every caption, and one picture per scene
  const sheet = (l, f) => execFileSync('montage', [...l.map(c => path.join(dir, c.picture)), '-tile', phone ? '6x' : '3x', '-geometry', (phone ? '402x' : '683x') + '+6+6', path.join(OUT, f)]);
  sheet(caps, name + '-all-captions.jpg'); sheet(caps.filter((c, i) => !caps[i + 1] || caps[i + 1].scene !== c.scene), name + '-contact.jpg');
  if (STILLS) return console.log(name, 'pictures', caps.length, 'length', now.toFixed(1), 's');
  const txt = path.join(dir, 'list.txt'); fs.writeFileSync(txt, 'ffconcat version 1.0\n' + list.map(([f, d]) => `file ${f}\nduration ${d.toFixed(3)}`).join('\n') + `\nfile ${list[list.length - 1][0]}\n`);
  const mp4 = path.join(OUT, name + '.mp4'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-safe', '0', '-i', txt, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,fps=' + FPS, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '245k', '-bufsize', '2M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-movflags', '+faststart', mp4]);
  console.log(mp4, now.toFixed(1) + ' s', (fs.statSync(mp4).size / 1048576).toFixed(2) + ' MB');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let page = arg('page');
  if (!page) { const st = path.join(OUT, 'build'); execFileSync('python3', [path.join(ROOT, 'games-src/scripts/build-all.py'), 'wildhaven', '--no-check', '--out', st], { cwd: ROOT, stdio: 'ignore' }); page = path.join(st, 'wildhaven/index.html'); }
  const url = await gx.url('wildhaven', { file: page, query: '?fx=1&look=' + (arg('look') || 'flat') });
  const exe = '/opt/pw-browsers/chromium', br = await chromium.launch({ ...(fs.existsSync(exe) ? { executablePath: exe } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pick = l => l.filter(v => process.argv.includes(v)).length ? l.filter(v => process.argv.includes(v)) : l;
  for (const film of pick(Object.keys(FILMS))) {
    const views = pick(['phone', 'laptop']), done = await Promise.allSettled(views.map(v => record(film, v, br, url))); done.forEach((d, i) => { if (d.reason) { console.log(film, views[i], 'FAILED', d.reason.message.slice(0, 400)); process.exitCode = 1; } });
  }
  await br.close(); process.exit();
})();
