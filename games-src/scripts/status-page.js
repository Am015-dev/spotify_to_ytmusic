#!/usr/bin/env node
// status-page: GENERATES games-src/REVIEWS/status.html (one self-contained page, 1 card per game). Never hand-edit the output.
//   node games-src/scripts/status-page.js [--slug a,b] [--no-shots] [--out FILE]
// Full mode: builds each game (build-all.py --no-check) into .staging/status/build, runs gate-wide.js on it, takes shots at 2048x1146 and
// 390x844 (title + mid-game via GXDEV_ACT), embeds them as <=60KB JPEG data URIs. --no-shots (fast): no build, no gate run, no browser;
// reuses cached gate JSON/shots from .staging/status/, else REVIEWS/gate-wide.md (all sizes, dated), else "not measured".
// Missing data is shown as "not measured", never green. Sources: git log, REVIEWS/SCORES.csv, OWNER-NOTES/*/report.md, playbot JSON if present.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i > -1 ? A[i + 1] : d; };
const SRC = path.resolve(__dirname, '..'), REPO = path.dirname(SRC), STG = path.join(SRC, '.staging', 'status');
const OUT = path.resolve(arg('--out', path.join(SRC, 'REVIEWS', 'status.html'))), FAST = A.includes('--no-shots');
const BUILD = path.join(STG, 'build'), GATE = path.join(STG, 'gate'), SHOTS = path.join(STG, 'shots');
const GH = 'https://github.com/am015-dev/spotify_to_ytmusic/commit/';
const COLS = ['fill', 'dead', 'distort', 'contrast', 'covered', 'overlap', 'btnside', 'flow', 'tut'];
const COLNAME = { fill: 'fill %', dead: 'dead', distort: 'distort', contrast: 'contrast', covered: 'covered', overlap: 'overlap', btnside: 'button side', flow: 'flow', tut: 'tutorial' };
const sh = (c, o) => { try { return cp.execSync(c, Object.assign({ cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }, o)).trim(); } catch (e) { return ''; } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const ALL = [...new Set([...rd(path.join(__dirname, 'build-all.py')).split('\nSWEEPS')[0].matchAll(/^\s+"([a-z0-9-]+)":\s+\(/gm)].map(m => m[1]))];
const want = arg('--slug', ''), SLUGS = want ? want.split(',') : ALL;

// ---------- data ----------
function lastCommit(slug) {   // latest commit touching games-src/<slug>/ (falls back to games/<slug>/ if the source dir is missing)
  for (const d of ['games-src/' + slug, 'games/' + slug]) {
    if (!fs.existsSync(path.join(REPO, d))) continue;
    const o = sh(`git log -1 --format=%H%x09%cI%x09%s -- ${d}`).split('\t'); if (o[0]) return { sha: o[0], date: o[1], subj: o[2] || '', dir: d };
  }
  return null;
}
function scores() {   // latest row per slug
  const L = rd(path.join(SRC, 'REVIEWS', 'SCORES.csv')).trim().split('\n'), h = L.shift().split(','), by = {};
  for (const l of L) { const c = l.split(','), r = {}; h.forEach((k, i) => r[k] = c[i]); if (!by[r.slug] || r.time > by[r.slug].time) by[r.slug] = r; }
  return by;
}
function gateMd() {   // fallback: the committed gate-wide.md table (all sizes)
  const t = rd(path.join(SRC, 'REVIEWS', 'gate-wide.md')), by = {}, m = t.match(/^Run (\S+ \S+) UTC/m), when = m ? m[1] + ' UTC' : 'unknown date';
  for (const l of t.split('\n')) {
    const c = l.split('|').map(s => s.trim()); if (c.length < 15 || !/^\d+$/.test(c[1])) continue;
    const r = { slug: c[2], fails: {}, md: when, fill: {} }; COLS.forEach((k, i) => r.fails[k] = { n: +c[3 + i] });
    r.total = +c[3 + COLS.length].replace(/\*/g, ''); const f = (c[4 + COLS.length] || '').split('/'); if (f[0]) r.fill['2048x1146'] = +f[0]; by[r.slug] = r;
  }
  return by;
}
function gateJson(slug) {   // fresh/cached per-game JSON from gate-wide.js, reduced to 2048x1146 messages
  let J; try { J = JSON.parse(rd(path.join(GATE, slug + '.json'))); } catch (e) { return null; }
  const st = fs.statSync(path.join(GATE, slug + '.json')).mtime.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const r = { slug, fails: {}, fill: J.fill || {}, md: st, msgs: {} }, other = /^(title )?(1638x917|1920x1080|2560x1440)/;
  for (const k of COLS) { const m = (J.fails[k] || []).filter(x => !other.test(x)); r.fails[k] = { n: m.length }; r.msgs[k] = m.slice(0, 3); }
  r.total = COLS.reduce((s, k) => s + r.fails[k].n, 0); r.json = true; return r;
}
function playbot(slug) {   // use if present (scripts/playbot.js is still landing): tolerant read of a per-game JSON, else not measured
  for (const f of [path.join(STG, 'playbot', slug + '.json'), path.join(SRC, 'REVIEWS', 'playbot', slug + '.json')]) {
    let J; try { J = JSON.parse(rd(f)); } catch (e) { continue; }
    const g = (...ks) => { for (const k of ks) if (J[k] !== undefined) return J[k]; };
    const rules = g('rules', 'rulesChecklist'), rp = g('rulesPass', 'rules_pass') ?? (rules && rules.pass), rf = g('rulesFail', 'rules_fail') ?? (rules && rules.fail);
    return { legalMin: g('legalMin', 'legal_min', 'minLegal'), legalAvg: g('legalAvg', 'legal_avg', 'legalPerTurn', 'avgLegal'), rp, rf, greedy: g('greedyWin', 'greedy_win', 'greedyVsRandom', 'greedyBeatsRandom'), src: path.relative(REPO, f) };
  }
  return null;
}
function ownerNotes(slugSet) {   // OWNER-NOTES/<ts>/report.md; closed iff a later commit message references the timestamp
  const dir = path.join(SRC, 'OWNER-NOTES'), by = {}; if (!fs.existsSync(dir)) return by;
  const log = sh('git log --format=%H%x1f%cI%x1f%s%x1f%b%x1e', { cwd: REPO }).split('\x1e').map(s => s.trim().split('\x1f')).filter(x => x[0]);
  for (const ts of fs.readdirSync(dir).sort()) {
    const t = rd(path.join(dir, ts, 'report.md')); if (!t) continue;
    const slug = ((t.match(/^- page: \/([a-z0-9-]+)/m) || [])[1]) || '?';
    const iso = ts.replace(/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)$/, '$1-$2-$3 $4:$5:$6 UTC');
    const notes = [...t.matchAll(/^## (\d+)\. ([\s\S]*?)(?=\n!\[|\n## |\n- url:|$)/gm)].map(m => m[2].replace(/\s+/g, ' ').trim());
    const shots = [...t.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(m => path.join(dir, ts, m[1])).filter(f => fs.existsSync(f));
    const cl = log.find(x => ((x[2] || '') + '\n' + (x[3] || '')).includes(ts));
    (by[slug] = by[slug] || []).push({ ts, iso, notes, shots, closed: cl ? { sha: cl[0], date: cl[1] } : null });
  }
  return by;
}

// ---------- browser work ----------
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(path.join(SRC, 'node_modules', 'playwright'))); }
async function jpegUnder(rs, b64png, w, kb) {   // downscale in a helper page, lower quality until <= kb
  return rs.evaluate(async ({ b64, w, kb }) => {
    const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = 'data:image/png;base64,' + b64; });
    const cv = document.createElement('canvas'); let cw = w;
    for (let t = 0; t < 8; t++) {
      cv.width = cw; cv.height = Math.round(img.height * cw / img.width); const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
      for (let q = 0.72; q >= 0.3; q -= 0.1) { const u = cv.toDataURL('image/jpeg', q); if ((u.length - 23) * 0.75 <= kb * 1024) return u; }
      cw = Math.round(cw * 0.8);
    }
    return null;
  }, { b64: b64png.toString('base64'), w, kb });
}
const PLAY = () => {   // primary Play button of a title screen
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width >= 40 && r.height >= 24 && s.visibility !== 'hidden' && s.display !== 'none' && r.top < innerHeight; };
  const c = [...document.querySelectorAll('button,[role=button],a')].filter(vis).map(b => { const r = b.getBoundingClientRect(), t = (b.textContent || '').trim();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: (/^\W*(play|start|begin|new game|quick|campaign|journey|let'?s)/i.test(t) ? 1e7 : 0) + r.width * r.height }; }).sort((a, b) => b.s - a.s);
  return c[0] && c[0].s >= 1e6 ? c[0] : null;
};
async function shootGame(browser, rs, base, slug) {
  const out = { 'title-pc': null, 'mid-pc': null, 'title-ph': null, 'mid-ph': null, err: [] };
  for (const [tag, w, h, dsf, tw] of [['pc', 2048, 1146, 1, 640], ['ph', 390, 844, 2, 220]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, isMobile: tag === 'ph', hasTouch: tag === 'ph' });
    try { await require('./turbo').turbo(ctx); } catch (e) { }
    const page = await ctx.newPage(); page.on('pageerror', e => out.err.push(String(e.message).slice(0, 80)));
    try {
      await page.goto(`${base}/${slug}/?dev=1`, { waitUntil: 'load', timeout: 45000 }); await sleep(2500);
      out['title-' + tag] = await jpegUnder(rs, await page.screenshot({ type: 'png', timeout: 60000 }), tw, 60);
      for (let i = 0; i < 3; i++) {   // click Play / next go-button until the game reports legal moves
        if (await page.evaluate(async () => { try { const L = await window.GXDEV_ACT('legal', {}); return Array.isArray(L) && L.length > 0; } catch (e) { return false; } })) break;
        const b = await page.evaluate(PLAY); if (!b) break; await page.mouse.click(b.x, b.y); await sleep(2200);
      }
      let n = 0; for (let i = 0; i < 40 && n < 8; i++) {
        const r = await page.evaluate(async () => { try { const L = await GXDEV_ACT('legal', {}); if (!Array.isArray(L) || !L.length) return 0; await GXDEV_ACT('move', { index: 0 }); return 1; } catch (e) { return 0; } });
        if (r) { n++; await sleep(450); } else await sleep(600);
      }
      if (n < 3) out.err.push('mid-game: only ' + n + ' actions reached');
      await sleep(800); out['mid-' + tag] = await jpegUnder(rs, await page.screenshot({ type: 'png', timeout: 60000 }), tw, 60);
    } catch (e) { out.err.push(tag + ': ' + String(e.message).split('\n')[0].slice(0, 90)); }
    await ctx.close().catch(() => { });
  }
  return out;
}
async function thumbs(rs, files) { const o = []; for (const f of files.slice(0, 2)) { try { o.push(await jpegUnder(rs, fs.readFileSync(f), 280, 40)); } catch (e) { } } return o.filter(Boolean); }

// ---------- html ----------
const chip = (ok, label, detail, title) => `<span class="chip ${ok === null ? 'na' : ok ? 'g' : 'r'}" title="${esc(title || '')}">${esc(label)}${detail ? ' <b>' + esc(detail) + '</b>' : ''}</span>`;
function gateChips(g) {
  if (!g) return COLS.map(k => chip(null, COLNAME[k], 'not measured')).join('');
  return COLS.map(k => {
    const n = g.fails[k].n, tt = (g.msgs && g.msgs[k] || []).join('\n');
    if (k === 'fill') { const f = g.fill['2048x1146']; return f === undefined ? chip(null, 'fill', 'not measured') : chip(n === 0 && f >= 55, 'fill', f + '%' + (n ? ' (' + n + ' fail)' : ''), tt); }
    return chip(n === 0, COLNAME[k], String(n), tt);
  }).join('');
}
function card(d) {
  const g = d.gate, p = d.pb, s = d.score, c = d.commit;
  const img = (u, cap) => u ? `<figure><img loading="lazy" src="${u}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>` : `<figure class="nos"><div>not measured</div><figcaption>${esc(cap)}</figcaption></figure>`;
  const nts = (d.notes || []).map(n => `<li class="note ${n.closed ? 'closed' : 'open'}"><div><b class="st">${n.closed ? 'closed' : 'open'}</b> <time>${esc(n.iso)}</time> <code>${esc(n.ts)}</code>${n.closed ? ` by <a href="${GH + n.closed.sha}">${n.closed.sha.slice(0, 7)}</a>` : ''}</div>`
    + n.notes.map(t => `<p>${esc(t)}</p>`).join('') + (n.thumbs || []).map(u => `<img class="th" src="${u}" alt="owner shot">`).join('') + '</li>').join('');
  const pbh = p ? [chip(p.legalMin === undefined ? null : p.legalMin >= 2, 'legal choices/turn', p.legalMin === undefined ? 'not measured' : 'min ' + p.legalMin + (p.legalAvg !== undefined ? ', avg ' + p.legalAvg : '')),
    chip(p.rp === undefined ? null : !p.rf, 'rules checklist', p.rp === undefined ? 'not measured' : p.rp + ' pass / ' + (p.rf || 0) + ' fail'),
    chip(p.greedy === undefined ? null : +String(p.greedy).replace('%', '') * (+p.greedy <= 1 ? 100 : 1) >= 65, 'greedy vs random', p.greedy === undefined ? 'not measured' : (+p.greedy <= 1 ? Math.round(p.greedy * 100) : p.greedy) + '% wins')].join('')
    : chip(null, 'playbot', 'not measured (scripts/playbot.js not run for this game)');
  const open = (d.notes || []).filter(n => !n.closed).length;
  return `<article class="card ${d.allGreen ? 'ok' : 'bad'}" id="${d.slug}" data-fail="${d.fails}" data-open="${open}">
<header><h2>${esc(d.slug)}</h2>${open ? `<span class="badge">${open} open owner note${open > 1 ? 's' : ''}</span>` : ''}<span class="badge ${d.allGreen ? 'gg' : 'rr'}">${d.allGreen ? 'all gates green' : d.fails + ' gate failure' + (d.fails === 1 ? '' : 's') + (g ? '' : ' / not measured')}</span></header>
<p class="meta">${c ? `last commit <a href="${GH + c.sha}"><code>${c.sha.slice(0, 7)}</code></a> ${esc(c.date.slice(0, 16).replace('T', ' '))} <span class="subj">${esc(c.subj.slice(0, 90))}</span>` : 'no commit found for this game (not measured)'}</p>
<h3>gate-wide <small>${g ? (g.json ? 'run ' : 'report ') + esc(g.md) + (g.json ? ' (2048x1146 findings; total ' + g.total + ')' : ' (all sizes, committed report; may predate the build)') : 'no result'}</small></h3><div class="chips">${gateChips(g)}</div>
<h3>playbot</h3><div class="chips">${pbh}</div>
<h3>independent review</h3><div class="chips">${s ? chip(+s.overall >= 7, 'overall', s.overall) + chip(+s.gameplay_avg >= 7, 'gameplay', s.gameplay_avg) + chip(+s.visual_avg >= 7, 'visual', s.visual_avg) + `<span class="chip na">${esc(s.time)}</span>`
    + `<details><summary>all rows</summary><div class="chips">${['understand', 'decisions', 'challenge', 'rules', 'stability', 'looks', 'layout', 'motion', 'pc', 'consistency'].map(k => chip(+s[k] >= 7, k, s[k])).join('')}</div></details>` : chip(null, 'review', 'not measured (no SCORES.csv row)')}</div>
<h3>screens ${d.build ? '' : '<small>not captured in this run</small>'}</h3><div class="shots">${img(d.sh['title-pc'], 'title 2048x1146')}${img(d.sh['mid-pc'], 'mid-game 2048x1146')}${img(d.sh['title-ph'], 'title 390x844')}${img(d.sh['mid-ph'], 'mid-game 390x844')}</div>
${d.sh.err && d.sh.err.length ? `<p class="warn">capture issues: ${esc(d.sh.err.join('; '))}</p>` : ''}
<h3>owner notes</h3>${nts ? `<ul class="notes">${nts}</ul>` : '<p class="none">none</p>'}
</article>`;
}
const CSS = `:root{--bg:#fff;--fg:#1b1b1f;--mut:#666;--card:#f6f6f8;--bd:#d8d8de;--g:#0a7a35;--gb:#d8f3e2;--r:#b3261e;--rb:#fbdcd9;--na:#6b5b00;--nb:#f1ead0;--ln:#0b57d0}
@media(prefers-color-scheme:dark){:root{--bg:#121214;--fg:#ececf0;--mut:#9a9aa5;--card:#1c1c21;--bd:#33333b;--g:#6fdc96;--gb:#12351f;--r:#ff8a80;--rb:#3d1815;--na:#e8d27a;--nb:#35300f;--ln:#8ab4ff}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,sans-serif}a{color:var(--ln)}code{font-size:.9em}
.top{position:sticky;top:0;z-index:5;background:var(--card);border-bottom:1px solid var(--bd);padding:10px 14px}.top h1{font-size:18px;margin:0 0 4px}.top p{margin:2px 0;color:var(--mut);font-size:13px}.top code{color:var(--fg);user-select:all;word-break:break-all}
main{padding:12px;display:grid;gap:14px;max-width:1500px;margin:auto}.card{background:var(--card);border:1px solid var(--bd);border-left:6px solid var(--r);border-radius:10px;padding:12px 14px}.card.ok{border-left-color:var(--g)}
.card header{display:flex;flex-wrap:wrap;gap:8px;align-items:center}h2{margin:0;font-size:18px}h3{margin:12px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}h3 small{text-transform:none;letter-spacing:0;font-weight:400}
.badge{font-size:12px;padding:2px 8px;border-radius:99px;background:var(--nb);color:var(--na)}.badge.gg{background:var(--gb);color:var(--g)}.badge.rr{background:var(--rb);color:var(--r)}
.meta{margin:4px 0;color:var(--mut);font-size:13px}.subj{opacity:.8}.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{font-size:12.5px;padding:3px 9px;border-radius:6px;border:1px solid transparent;white-space:nowrap}
.chip.g{background:var(--gb);color:var(--g)}.chip.r{background:var(--rb);color:var(--r)}.chip.na{background:var(--nb);color:var(--na)}details{width:100%}summary{cursor:pointer;color:var(--mut);font-size:12px}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;align-items:start}figure{margin:0}figure img{width:100%;height:auto;border:1px solid var(--bd);border-radius:6px;display:block}figcaption{font-size:11.5px;color:var(--mut)}
.nos div{display:grid;place-items:center;min-height:90px;background:var(--nb);color:var(--na);border-radius:6px;font-size:13px}.warn{color:var(--r);font-size:12px;margin:4px 0}
.notes{list-style:none;margin:0;padding:0;display:grid;gap:8px}.note{border:1px solid var(--bd);border-radius:8px;padding:8px 10px}.note.open{border-left:4px solid var(--r)}.note.closed{border-left:4px solid var(--g)}.note p{margin:4px 0}.st{text-transform:uppercase;font-size:11px}.note.open .st{color:var(--r)}.note.closed .st{color:var(--g)}
.th{max-width:140px;border-radius:5px;border:1px solid var(--bd);margin:2px 6px 0 0}.none{color:var(--mut);margin:2px 0}
@media(min-width:900px){main{grid-template-columns:1fr 1fr}}@media(max-width:600px){body{font-size:14px}}`;

// ---------- main ----------
(async () => {
  fs.mkdirSync(STG, { recursive: true });
  const head = sh('git rev-parse HEAD'), dirty = sh('git status --porcelain -- games-src games').split('\n').filter(l => l && !/REVIEWS\/status\.html|\.staging/.test(l)).length;
  const sc = scores(), notes = ownerNotes(), md = gateMd(), data = [];
  let browser = null, rs = null;
  if (!FAST) {
    const todo = SLUGS;
    console.log('building ' + todo.length + ' games ...'); sh(`python3 games-src/scripts/build-all.py --no-check --no-look --out ${BUILD} ${todo.join(' ')}`, { stdio: 'ignore', timeout: 3600e3 });
    console.log('gate-wide ...'); fs.mkdirSync(GATE, { recursive: true });
    try { cp.execSync(`node ${path.join(__dirname, 'gate-wide.js')} ${SLUGS.join(',')} --out ${GATE} --no-report --jobs 3`, { cwd: REPO, stdio: 'ignore', env: Object.assign({}, process.env, { GX_STAGE: BUILD }), timeout: 5400e3 }); } catch (e) { /* exit 1 = some game has failures: JSON is still written */ }
    browser = await chromium.launch({ executablePath: process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
    rs = await (await browser.newContext()).newPage();
  } else { try { fs.mkdirSync(SHOTS, { recursive: true }); } catch (e) { } }
  let srv = null, base = '';
  if (!FAST) { srv = await require('./gx-serve.js').startServer({ stage: BUILD }); srv.server.unref(); base = srv.base.replace(/\/+$/, ''); }
  for (const slug of SLUGS) {
    const shf = path.join(SHOTS, slug + '.json'); let shots = { 'title-pc': null, 'mid-pc': null, 'title-ph': null, 'mid-ph': null, err: [] }, built = false;
    if (!FAST) { shots = await shootGame(browser, rs, base, slug); built = true; fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(shf, JSON.stringify(shots)); console.log('shots ' + slug + (shots.err.length ? ' (' + shots.err.length + ' issues)' : '')); }
    else { try { shots = JSON.parse(rd(shf)); built = true; } catch (e) { } }
    const g = gateJson(slug) || md[slug] || null, p = playbot(slug), s = sc[slug] || null, c = lastCommit(slug);
    const nts = (notes[slug] || []).slice().reverse(); for (const n of nts) n.thumbs = rs ? await thumbs(rs, n.shots) : [];
    if (FAST) { const f = path.join(STG, 'thumbs.json'); let T = {}; try { T = JSON.parse(rd(f)); } catch (e) { } for (const n of nts) n.thumbs = T[n.ts] || []; }
    else { const f = path.join(STG, 'thumbs.json'); let T = {}; try { T = JSON.parse(rd(f)); } catch (e) { } for (const n of nts) T[n.ts] = n.thumbs; fs.writeFileSync(f, JSON.stringify(T)); }
    data.push({ slug, commit: c, gate: g, pb: p, score: s, notes: nts, sh: shots, build: built, fails: g ? g.total : 0, gateKnown: !!g });
  }
  // all-green: gate-wide measured and zero failures. Playbot/review are shown on the card but gate "green" means the gate-wide row only.
  for (const d of data) d.allGreen = d.gateKnown && d.fails === 0 && d.gate.fill['2048x1146'] !== undefined;
  // "owner notes first": any game with notes (open first), then by failures
  data.sort((a, b) => ((b.notes.length ? 1 : 0) - (a.notes.length ? 1 : 0)) || (b.notes.filter(n => !n.closed).length - a.notes.filter(n => !n.closed).length) || b.fails - a.fails || a.slug.localeCompare(b.slug));
  const green = data.filter(d => d.allGreen).length, now = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
  const deploy = 'cd games-src && bash scripts/baselines.sh pull && python3 scripts/build-all.py --deploy <slugs>';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>Game status</title><style>${CSS}</style></head><body>
<div class="top"><h1>Game status: ${green} of ${data.length} games with all gates green</h1>
<p>generated at ${now} &middot; build git sha <a href="${GH + head}"><code>${head.slice(0, 12)}</code></a>${dirty ? ' + ' + dirty + ' uncommitted path(s)' : ''} &middot; mode: ${FAST ? 'fast (no new screenshots/gate run; cached or committed data, dated per card)' : 'full (fresh build, gate-wide, screenshots)'}</p>
<p>deploy: <code>${esc(deploy)}</code></p>
<p>"green" = the gate-wide row is measured and has 0 findings. Anything unmeasured says "not measured" and is never green. Order: games with owner notes first, then by failures.</p></div>
<main>${data.map(card).join('\n')}</main></body></html>`;
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, html);
  console.log(`wrote ${path.relative(REPO, OUT)} (${(html.length / 1024).toFixed(0)} KB, ${data.length} games, ${green} all green)`);
  if (browser) await browser.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(2); });
