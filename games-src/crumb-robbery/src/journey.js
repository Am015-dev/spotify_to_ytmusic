/* The journey on the page (global JOURNEY): the map and stop cards of shell/gx-journey.js, the stage of shell/gx-story.js, both with this game's pictures.
   Rules, goals and rivals: journey-rules.js. Words: journey-story.json, campaign.json. Places: journey-place.json (journey-map/place.js). Pictures: journey-map/. */
const JOURNEY = (() => {
  const E = CREngine, D = window.CAMPAIGN, N = D.chapters.length, pic = n => `media/journey-${n}.webp`, AR = {}, KIND = ['bag', 'cherry', 'tin'], loot = i => KIND[[0, 1, 0, 1, 2][i % 5]]; let api = null, quiet = false, near = '';
  const done = () => { const P = GXC.progress().ch; return D.chapters.map(c => { const s = P[c.id]; return s && s.beaten && !s.passed ? s.stars || 1 : 0; }); };   // a stop that was passed lights no lamp
  const lamp = on => `<path d="M12 19V9" stroke="${on ? '#5b3413' : '#8b8296'}" stroke-width="2.400" stroke-linecap="round"/><path d="M8 19h8" stroke="${on ? '#5b3413' : '#8b8296'}" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="6" r="5" fill="${on ? '#ffc93c' : '#d5cdbb'}" stroke="${on ? '#a8680c' : '#8b8296'}" stroke-width="1.300"/>`;
  // the picture of the house, the lamps of the stops I won, and what lies on the table for the feast
  function place(kind) {
    const L = { ...JPLACE[kind], bleed: '#141a30', near: 420 }, [tx, ty, tw] = L.table; L.quiet = [[tx - tw / 2, ty - tw * .4, tx + tw / 2, ty + tw * .4]];
    L.under = () => { const w = done(); return `<defs><radialGradient id="jlamp"><stop offset="0" stop-color="#ffd27a" stop-opacity=".85"/><stop offset=".35" stop-color="#ffab3f" stop-opacity=".42"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient></defs><image href="${pic(kind)}" width="${L.w}" height="${L.h}" preserveAspectRatio="none"/>` + w.map((n, i) => n ? `<circle class="j-lit" cx="${L.stops[i][0]}" cy="${L.stops[i][1]}" r="${(62 + 14 * n) * L.u}" fill="url(#jlamp)"/>` : '').join(''); };
    L.over = () => { const s = tw * .27; let n = 0; return `<ellipse class="j-table" cx="${tx}" cy="${ty}" rx="${tw * .78}" ry="${tw * .52}"/>` + done().map((x, i) => { if (!x) return ''; const k = n++, a = k * 2.4, r = tw * .085 * Math.sqrt(k); return [ty + r * .72 * Math.sin(a), `<image class="j-loot" href="media/loot_${loot(i)}.webp" x="${tx + 1.25 * r * Math.cos(a) - s / 2}" y="${ty + r * .72 * Math.sin(a) - s * .7}" width="${s}" height="${s}"/>`]; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(x => x[1]).join(''); };
    return L;
  }
  const names = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  function table(c) {   // who sits at this stop, in one sentence
    const s = c.setup, w = s.who.map(x => SAY.NAME[x]).concat((s.boxes || []).includes('x2') ? 'the Inspector' : []); if (s.n > 3) return (s.who[0] === 'quickpaw' ? '' : `Today you are ${w[0]}. `) + `Against ${names(w.slice(1))}.`;
    return `You and ${w[1]} against ${names([w.slice(2, 4).join(' and '), w.slice(4).join(' and ')].filter(Boolean)).replace(' and ' + w.slice(4).join(' and '), w[4] ? ', and against ' + w.slice(4).join(' and ') : '')}.`;
  }
  function start(def) { if (quiet) return; const f = async () => { if (!await WIN.keeps('Start this stop')) return; GAME.start({ seats: def.setup.n, raccoons: def.setup.n, x2: (def.setup.boxes || []).includes('x2'), who: def.setup.who, level: [def.id, def.level].concat(def.easy ? 'easier' : []).join('.'), fix: CRJ.setup(def) }); }; if (GAME.S.view) return f(); const t = setInterval(() => { if (GAME.S.view) { clearInterval(t); f(); } }, 50); }
  const on = S => CRJ.read(S && S.level);
  function goal(S) { const j = on(S); return j ? [`Stop ${D.chapters.indexOf(j.c) + 1}, goal`, j.c.goal.text + (j.c.boss ? ' ' + j.c.stop.new : '')] : null; }
  const where = s => { const j = on(s); return j ? `Stop ${D.chapters.indexOf(j.c) + 1}, round ${s.G.round + 1} of 5` : ''; };
  function nearly(c, M, best) {   // a lost stop in one thing to do, and why. "Would have done it" only when that one thing was all that was missing
    const t = c.stars[0].test, bad = (t.all || [t]).filter(p => !CRJ.test(p, M)), p = bad[0], one = bad.length === 1; if (!p) return '';
    const loot = (d, why) => `${one && d <= 250 ? 'One more bag would have done it' : one && d <= 500 ? 'One more cherry would have done it' : 'Grab more loot'}: ${why}.`, them = `${best || 'a rival'} had ${M.crumbs - M.margin}, you had ${M.crumbs}`;
    if (p.k === 'crumbs') return loot(p.v - M.crumbs, `you had ${M.crumbs} of ${p.v} crumbs`);
    if (p.k === 'won') return M.margin > 0 ? 'Grab more loot: somebody else took the night.' : loot(1 - M.margin, them);
    if (p.k === 'margin') return loot(p.v - M.margin, them);
    if (p.k === 'place') return loot(M.second - M.crumbs + 1, `two rivals had more than your ${M.crumbs} crumbs`);
    if (p.k === 'shot') return `${one && p.v - M.shot === 1 ? 'One cork hit would have done it' : 'Hit more rivals with Pop'}: you hit ${M.shot}, the goal is ${p.v}.`;
    if (p.k === 'taken') return `Take fewer useless cards: you took ${M.taken}, the goal allows ${p.v}.`;
    return '';
  }
  function end(G, level) {   // the game is over and counted: the stage, then the map. After a reload the stop is taken up again first
    const j = CRJ.read(level); const now = GXC.active(); if (!now || now.id !== j.c.id) { const d = GXJ.prepare(j.c, j.easier, String(level).split('.')[1]); quiet = true; api.start(d); quiet = false; } const M = CRJ.metrics(G), W = G.result.winners; M.second = G.result.seats.slice(1).map(x => x.crumbs).sort((a, b) => b - a)[1]; const best = W.length === 1 && !(G.result.guard && G.result.guard.s === W[0]) && G.b.filter(b => b.seat === W[0]).map(b => SAY.NAME[b.who]).join(' and '); near = nearly(j.c, M, best || '') + ' '; return GXC.finish(G);
  }
  function init() {
    const at = GXJ.attach; GXJ.attach = a => { api = a; at(a); };
    const crop = f => `<image href="${f}" x="-40" y="-8" width="320" height="320"/>`, id = w => w === 'you' ? 'quickpaw' : w;
    GXStory.init({ story: window.JSTORY, theme: 'cr-story', colours: w => w === 'insp' ? '#2a4fa0' : ART.COL[id(w)],
      figures: w => ({ box: [234, 242], hand: [184, 150], size: w === 'insp' ? 1.12 : 1, svg: crop(ART.src(id(w), 'stand')) }),
      things: n => n === 'loot_ticket' ? { box: [24, 24], svg: ART.S.ticket.replace(/^<svg[^>]*>|<\/svg>$/g, '') } : n === 'dust' ? { box: [40, 40], svg: '<path d="M8 22q-6-9 5-10 3-9 11-4 10-2 9 7 6 6-3 10-4 8-11 4-9 3-11-7z" fill="#a9a3ab" opacity=".85"/>', size: .7 } : { src: `media/${n}.webp` },
      backdrops: n => ({ src: pic('back-' + n) }) });
    const story = GXStory.hooks({}), size = n => ({ src: pic(n), ar: AR[n] || .72 });
    ['hush', 'ledger', 'dimple', 'quickpaw', 'upshot', 'kickback', 'insp', 'me'].forEach(n => { const i = new Image(); i.onload = () => AR[n] = i.naturalWidth / i.naturalHeight; i.src = pic(n); });
    GXC.init({ game: 'crumb-robbery', data: D, startChapter: start, isWon: (G, d) => CRJ.won(G, d), metrics: CRJ.metrics, onExit: () => GAME.title(),
      starsEarned: G => { const c = D.chapters.find(c => c.id === GXC.active().id), M = CRJ.metrics(G); return CRJ.won(G, c) ? c.stars.filter(s => CRJ.test(s.test, M)).length : 0; },
      journey: { wide: place('wide'), tall: place('tall'), figure: size, face: n => ({ src: ART.src(n, 'face'), ar: 1 }), me: () => size('me'), mark: lamp, markName: 'lamp', passL: 'Skip this stop', done: 'Table for seven. Every lamp you light stays on.',
        buttons: () => { const b = document.createElement('button'), n = done().filter(Boolean).length; b.type = 'button'; b.className = 'j-feast'; b.setAttribute('aria-label', `The table at the end of the line: ${n} of ${N} things. Show it`); b.innerHTML = `<img alt="" src="media/loot_tin.webp"><span>${n} of ${N}</span>`; b.addEventListener('click', () => { const m = document.querySelector('.gxj-map'), t = document.querySelector('.j-table'); m.scrollTo({ top: 0, behavior: 'smooth' }); t.classList.remove('see'); void t.getBoundingClientRect(); t.classList.add('see'); }); return [b]; },
        whoLine: d => table(d), levelSetup: () => {}, showReward: () => false,
        lostLine: c => near + (c.boss ? c.stop.new : ''),
        built: d => { const i = D.chapters.findIndex(c => c.id === d.id), n = done().filter(Boolean).length; return `<div class="j-built"><img alt="" src="media/loot_${loot(i)}.webp"><span>For the table: ${n} of ${N}</span></div>`; },
        beforeStop: story.beforeStop, afterStop: story.afterStop } });
  }
  const open = () => { GAME.title(); GXC.open(); };
  init();
  return { near: nearly, open, on, goal, where, end, line: () => { const P = GXC.progress().ch, k = D.chapters.findIndex(c => !(P[c.id] && P[c.id].beaten)); return k < 0 ? 'All 20 stops done' : k ? `Stop ${k + 1} of ${N}` : 'Twenty robberies, one mystery'; } };
})();
