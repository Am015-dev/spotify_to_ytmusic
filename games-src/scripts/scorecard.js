// HUD scorecard: mechanical sloppiness measurement of every live game.
// Measures only; never edits a game. Output: games-src/orch/HUD-SCORECARD.md (+ JSON in /tmp/sc).
// usage (from games-src): node scripts/scorecard.js [--only slug1,slug2] [--conc 4]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const SLUGS = 'cauldron-fair crown-city-smash doorkick-dungeon emberclimb final-approach gloamwar hollowbough kaiten-kitchen lantern-dive meadowfold nebula-aces ochre-horizon onyx-atelier perch-and-plume rampart-and-vine redline-rally sands-of-qamar shipwreck-isle short-fuse stitchwise sunglaze thornbound tidewake twin-thrones vale-of-banners via-tessera vinegrave wickdeep wildmark'.split(' ');
const BASE = 'https://am015-dev.github.io/spotify_to_ytmusic';
const SHOTS = '/tmp/sc';
const OUT_MD = path.join(__dirname, '..', 'orch', 'HUD-SCORECARD.md');
const SIZES = {
  phone: { w: 402, h: 874, touch: true, inset: { top: 62, bottom: 34 } },
  pc: { w: 1366, h: 768, touch: false, inset: { top: 0, bottom: 0 } },
};

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const slugs = arg('--only', '') ? arg('--only', '').split(',') : SLUGS;
const CONC = +arg('--conc', 4);

// ---- page-side functions (serialized by Playwright; no closures) ----
function measure(inset) {
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(e);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.1 &&
      r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  const hasText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const INTER = 'button,[role=button],a[href],input,select,textarea,[onclick],[tabindex]';
  const MODAL = '[role=dialog],[aria-modal=true],.modal,.sheet,.overlay,.scrim,.backdrop,.popup,.dialog,[class*=overlay],[class*=modal],[class*=sheet]';
  const onTop = (e) => {
    const r = e.getBoundingClientRect();
    const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!t && (e === t || e.contains(t) || t.contains(e));
  };
  const desc = (e) => {
    const cls = (typeof e.className === 'string' ? e.className : '').trim().split(/\s+/).slice(0, 2).join('.');
    return (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (cls ? '.' + cls : '') + '"' + (e.textContent || '').trim().slice(0, 12) + '"');
  };
  const all = [...document.querySelectorAll('body *')].filter((e) => vis(e) && (e.matches(INTER) || hasText(e)));
  const els = all.filter(onTop);
  let overlaps = 0; const pairs = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const A = els[i], B = els[j];
    if (A.contains(B) || B.contains(A)) continue;
    const a = A.getBoundingClientRect(), b = B.getBoundingClientRect();
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (!(ox > 4 && oy > 4)) continue;
    if (A.closest(MODAL) !== B.closest(MODAL)) continue; // intentional modal-over-page
    overlaps++;
    if (pairs.length < 3) pairs.push(desc(A) + ' x ' + desc(B) + ' ' + Math.round(ox) + 'x' + Math.round(oy));
  }
  let minTop = Infinity, maxBot = -Infinity;
  for (const e of els) { const r = e.getBoundingClientRect(); minTop = Math.min(minTop, r.top); maxBot = Math.max(maxBot, r.bottom); }
  const bandTop = els.length ? Math.max(0, Math.round(minTop - inset.top)) : 0;
  const bandBot = els.length ? Math.max(0, Math.round(innerHeight - inset.bottom - maxBot)) : 0;
  const smallText = [...document.querySelectorAll('body *')].filter((e) => vis(e) && hasText(e) && parseFloat(getComputedStyle(e).fontSize) < 11).length;
  const tiny = els.filter((e) => e.matches(INTER) && (e.getBoundingClientRect().width < 40 || e.getBoundingClientRect().height < 40)).length;
  const sw = document.documentElement.scrollWidth > innerWidth + 1;
  const sh = document.documentElement.scrollHeight > innerHeight + 1;
  // clutter: largest container (depth<=5) by count of visible direct children that carry text
  let clutter = 0;
  for (const e of document.body.querySelectorAll('*')) {
    let d = 0, n = e; while (n.parentElement) { d++; n = n.parentElement; }
    if (d > 5 || e.children.length < 2) continue;
    let c = 0;
    for (const k of e.children) if (vis(k) && (k.innerText || '').trim()) c++;
    if (c > clutter) clutter = c;
  }
  return { overlaps, pairs, bandTop, bandBot, smallText, tiny, sw, sh, clutter, els: els.length };
}

function pickBtn(arg) {
  const re = new RegExp(arg.re, 'i'); const ex = arg.ex ? new RegExp(arg.ex, 'i') : null;
  const cands = [...document.querySelectorAll('button,[role=button],a[href],[onclick],.btn')].filter((e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && r.left >= 0 && r.right <= innerWidth + 1 &&
      cs.visibility !== 'hidden' && cs.display !== 'none' && !e.disabled && +cs.opacity > 0.1;
  });
  const label = (e) => ((e.getAttribute('aria-label') || '') + ' ' + (e.textContent || '') + ' ' + (e.title || '')).replace(/\s+/g, ' ').trim();
  const m = cands.filter((e) => re.test(label(e)) && !(ex && ex.test(label(e))));
  if (!m.length) return null;
  m.sort((a, b) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return B.width * B.height - A.width * A.height; });
  const r = m[0].getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: label(m[0]).slice(0, 30) };
}

function pickTarget() {
  const sel = '[class*=glow],[class*=pulse],[class*=ready],[class*=selectable],[class*=playable],[class*=valid],[class*=highlight],[class*=target],button,[role=button]';
  const bad = /menu|back|pause|sound|settings|close|mute|help|info|quit|exit|home|music|how|rules|tutorial|×|✕/i;
  const cands = [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const t = (e.getAttribute('aria-label') || e.textContent || '').trim();
    return r.width >= 20 && r.height >= 20 && r.bottom > 0 && r.top < innerHeight && cs.visibility !== 'hidden' &&
      cs.display !== 'none' && !e.disabled && +cs.opacity > 0.1 && !bad.test(t);
  });
  const glow = cands.filter((e) => /glow|pulse|ready|selectable|playable|valid|highlight|target/i.test(typeof e.className === 'string' ? e.className : ''));
  const pick = glow[0] || cands[0];
  if (pick) { const r = pick.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: (pick.textContent || pick.className || '').toString().trim().slice(0, 20) }; }
  const c = [...document.querySelectorAll('canvas')].filter((e) => e.getBoundingClientRect().width > 50);
  if (c.length) { const r = c[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, label: 'canvas' }; }
  return null;
}

// ---- runner ----
async function tap(p, touch, x, y) { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); }

async function runOne(browser, slug, sizeName) {
  const S = SIZES[sizeName];
  const ctx = await browser.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: S.touch, isMobile: S.touch, serviceWorkers: 'block', deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [], failed = [];
  p.on('pageerror', (e) => errors.push(String(e.message).slice(0, 80)));
  p.on('requestfailed', (r) => failed.push(r.url().slice(0, 80)));
  if (S.touch) {
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: S.inset.top, bottom: S.inset.bottom, left: 0, right: 0 } });
  }
  const url = `${BASE}/${slug}/?v=${Math.random().toString(36).slice(2, 8)}`;
  const res = { slug, size: sizeName, screens: {}, notes: [] };
  try { await p.goto(url, { waitUntil: 'load', timeout: 45000 }); } catch (e) { res.notes.push('goto:' + e.message.slice(0, 60)); }
  await p.waitForTimeout(1200);
  const meas = async (name) => {
    res.screens[name] = await p.evaluate(measure, S.inset);
    await p.screenshot({ path: `${SHOTS}/${slug}-${sizeName}-${name}.png` });
  };
  await meas('start');

  const play = await p.evaluate(pickBtn, { re: '\\b(play|start|quick|new game|begin)\\b', ex: 'menu|back|settings|help|rules|how|shop|store|credits|sound|music|close|tutorial' });
  if (play) { await tap(p, S.touch, play.x, play.y); res.notes.push('play:' + play.label); }
  else { const t = await p.evaluate(pickTarget); if (t) await tap(p, S.touch, t.x, t.y); res.notes.push('NO play button; tapped target'); }
  await p.waitForTimeout(1200);
  for (let k = 0; k < 2; k++) {
    const d = await p.evaluate(pickBtn, { re: "^(start|got it|ok|okay|continue|close|skip|let'?s go|begin|done|×|✕|x)$", ex: 'play' });
    if (!d) break;
    await tap(p, S.touch, d.x, d.y); res.notes.push('dismissed:' + d.label);
    await p.waitForTimeout(800);
  }
  await meas('ingame');

  const t = await p.evaluate(pickTarget);
  if (t) { await tap(p, S.touch, t.x, t.y); res.notes.push('tap2:' + t.label); }
  else res.notes.push('no tap2 target');
  await p.waitForTimeout(900);
  await meas('tap2');

  res.errors = errors.length; res.failed = failed.length;
  res.errorSample = errors.slice(0, 2);
  await ctx.close();
  return res;
}

async function main() {
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.mkdirSync(path.dirname(OUT_MD), { recursive: true });
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--no-sandbox'] });
  const jobs = []; for (const s of slugs) for (const z of Object.keys(SIZES)) jobs.push([s, z]);
  const results = []; let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const [s, z] = jobs[next++];
      try { results.push(await runOne(browser, s, z)); console.error('done', s, z); }
      catch (e) { results.push({ slug: s, size: z, screens: {}, notes: ['crash:' + e.message.slice(0, 80)], errors: 0, failed: 0 }); console.error('FAIL', s, z, e.message); }
    }
  };
  await Promise.all(Array.from({ length: CONC }, worker));
  await browser.close();
  fs.writeFileSync(`${SHOTS}/results.json`, JSON.stringify(results, null, 1));

  // ---- aggregate per slug ----
  const rows = slugs.map((slug) => {
    const r = results.filter((x) => x.slug === slug);
    const ph = r.find((x) => x.size === 'phone') || { screens: {}, notes: [] };
    const pc = r.find((x) => x.size === 'pc') || { screens: {}, notes: [] };
    const sum = (rs, k) => Object.values(rs.screens).reduce((a, s) => a + (s[k] || 0), 0);
    const ovP = sum(ph, 'overlaps'), ovC = sum(pc, 'overlaps');
    const small = sum(ph, 'smallText') + sum(pc, 'smallText');
    const tiny = sum(ph, 'tiny') + sum(pc, 'tiny');
    const bandTop = Math.max(0, ...Object.values(ph.screens).map((s) => s.bandTop || 0));
    const clutter = Math.max(0, ...[...Object.values(ph.screens), ...Object.values(pc.screens)].map((s) => s.clutter || 0));
    const scrollF = [...Object.values(ph.screens), ...Object.values(pc.screens)];
    const scroll = (scrollF.some((s) => s.sw) ? 'H' : '') + (scrollF.some((s) => s.sh) ? 'V' : '') || '-';
    const errs = (ph.errors || 0) + (pc.errors || 0) + (ph.failed || 0) + (pc.failed || 0);
    const zeroAll = [...Object.values(ph.screens), ...Object.values(pc.screens)].length === 6 &&
      [...Object.values(ph.screens), ...Object.values(pc.screens)].every((s) => s.overlaps === 0);
    const score = (ovP + ovC) * 3 + small + tiny + bandTop / 20 + clutter;
    const firstPair = [...Object.values(ph.screens), ...Object.values(pc.screens)].find((s) => s.pairs && s.pairs.length);
    const notes = [];
    if (ph.notes && ph.notes.some((n) => /NO play|goto|crash/.test(n))) notes.push('phone: ' + ph.notes.filter((n) => /NO play|goto|crash/.test(n)).join('; '));
    if (pc.notes && pc.notes.some((n) => /NO play|goto|crash/.test(n))) notes.push('pc: ' + pc.notes.filter((n) => /NO play|goto|crash/.test(n)).join('; '));
    if (firstPair) notes.push(firstPair.pairs[0].slice(0, 90));
    return { slug, ovP, ovC, bandTop, small, tiny, scroll, errs, clutter, score: Math.round(score * 10) / 10, zeroAll, notes: notes.join(' | ') || '-' };
  });

  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const zeroCount = rows.filter((r) => r.zeroAll).length;
  const worst6 = sorted.slice(0, 6).map((r) => `${r.slug} ${r.score}`).join(', ');
  const clean = rows.filter((r) => r.zeroAll).sort((a, b) => a.score - b.score).map((r) => r.slug).join(', ') || 'none';

  const L = [];
  L.push('# HUD scorecard (live site, measured, not edited)');
  L.push('');
  L.push(`Measured ${new Date().toISOString().slice(0, 16)}Z. Phone 402x874 touch with safe-area 62/34; PC 1366x768 mouse. Three screens per size: start, first in-game screen after Play (+ tutorial dismiss), one more tap.`);
  L.push('Score = (overlaps phone+pc)*3 + small text + tiny targets + top band px/20 + clutter (max container panels with text). Higher = sloppier.');
  L.push('');
  L.push('| slug | overlaps phone/pc | band top px | small text | tiny targets | scroll | errors | clutter | score | notes |');
  L.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const r of sorted) L.push(`| ${r.slug} | ${r.ovP}/${r.ovC} | ${r.bandTop} | ${r.small} | ${r.tiny} | ${r.scroll} | ${r.errs} | ${r.clutter} | ${r.score} | ${r.notes.replace(/\|/g, '/')} |`);
  L.push('');
  L.push(`- Games with 0 overlaps on all 6 screens: ${zeroCount} of ${rows.length}.`);
  L.push(`- Six worst: ${worst6}.`);
  L.push(`- Already clean (0 overlaps on all screens, lowest score first): ${clean}.`);
  L.push('');
  L.push('Screenshots: /tmp/sc/<slug>-<phone|pc>-<start|ingame|tap2>.png. Raw JSON: /tmp/sc/results.json.');
  fs.writeFileSync(OUT_MD, L.join('\n') + '\n');
  console.log(L.slice(-6).join('\n'));
}

main().catch((e) => { console.error(e); process.exit(1); });
