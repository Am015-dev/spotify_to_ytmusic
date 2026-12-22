// The four laws by number (PLAYBOOK-MISTAKES.md, top): node tools/laws-test.js [x8,x5] [write]   ("write" puts the numbers into laws.json; needs python3 build.py)
//   eye     a whole game by touch, the hint's moves: from the line to the thing, and from touch to touch of one move, in px, centre to centre
//   waits   every time the page waits for me: a line with a verb for me (not only his move, not only a stake), and a lit thing or an open window
//   random  40 games each in the page's own engine: random against Normal and Gentle, the hint against Gentle; empty = touches with one legal choice
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { turbo } = require('../../scripts/turbo'), PL = require('../test/player');
const D = path.join(__dirname, '..'), html = fs.readFileSync(D + '/vale-of-banners.html'), MEDIA = path.join(D, '../../games/vale-of-banners'), A = process.argv.slice(2), box = {}; A.filter(a => /^x\d/.test(a)).join().split(',').filter(Boolean).forEach(x => box[x] = 1);
const SIZES = { laptop: [2048, 1146, 700], phone: [402, 724, 362] };
async function open(b, w, h, phone) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: phone }); await turbo(ctx);
  await ctx.route('**/*', r => { const p = new URL(r.request().url()).pathname, f = path.join(MEDIA, p); if (p === '/') return r.fulfill({ contentType: 'text/html', body: html }); return /^\/media\//.test(p) && fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(); await p.goto('https://vb.test/'); await p.waitForFunction(() => window.VB && window.startGame); return p;
}
async function eye(b, size) {
  const [w, h, far] = SIZES[size], p = await open(b, w, h, size === 'phone'), way = []; let touches = 0, empty = 0, waits = 0, silent = 0, last = null, end = false, quiet = 0; const t0 = Date.now(), bad = [];
  await p.evaluate(box => startGame({ n: 2, ai: 'normal', seed: 4, box }), box);
  const tap = async sel => {
    const s = await p.evaluate(s => {
      const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), tv = document.getElementById('tv').hidden ? null : document.getElementById('tv'), line = tv ? tv.querySelector('h2,h3,p') || tv : document.getElementById('say');
      const g = document.createRange(); g.selectNodeContents(line); const l = g.getBoundingClientRect(), txt = line.textContent.trim(), lit = [...document.querySelectorAll('.glow,.stall.on,.die.call,.gbtn.glow,.step,#endB,#skipB')].filter(e => e.getBoundingClientRect().width).length;
      const mine = myTurn(), n = mine ? VB.validMoves(G).length : document.querySelectorAll('#tv .acts .btn').length || 1;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, lx: l.left + l.width / 2, ly: l.top + l.height / 2, txt, ok: txt.split(/\s+/).length > 1 && (!!tv || lit > 0 && /\b(touch|take|build|sell|sells|hire|trade|end your|load|buy|skip|choose|pay|swap|lay|put|copy|use|turn|keep|give|drop)\b/i.test(txt.replace(/^Azure [^.]*\.|a keep\b/g, '')))   /* what he did, or what is at stake, is not yet what I do */, n, key: G.turn + '/' + G.seq };
    }, sel); if (!s) return;
    touches++; waits++; if (!s.ok) { silent++; bad.push('silent "' + s.txt + '" ' + sel); } if (s.n <= 1) empty++;
    const d1 = Math.hypot(s.x - s.lx, s.y - s.ly); way.push(d1); if (d1 > far) bad.push(Math.round(d1) + ' line to ' + sel + ' "' + s.txt.slice(0, 40) + '"');
    if (last && last.key === s.key) { const d = Math.hypot(s.x - last.x, s.y - last.y); way.push(d); if (d > far) bad.push(Math.round(d) + ' ' + last.sel + ' to ' + sel); }
    last = { x: s.x, y: s.y, key: s.key, sel }; await p.touchscreen.tap(s.x, s.y);
  };
  while (Date.now() - t0 < 80000 && quiet < 600) { const did = await PL.step(p, tap, 'hint'); if (did === 'result') { end = true; break; } quiet = did ? 0 : quiet + 1; await p.evaluate(ms => __turboAdvance(ms), did ? 60 : 200); }
  way.sort((a, b) => a - b); const r = { touches, median: Math.round(way[way.length >> 1]), far: way.filter(d => d > far).length, max: Math.round(way[way.length - 1]), empty: Math.round(100 * empty / touches), waits, silent, end };
  console.log(size, JSON.stringify(r)); [...new Set(bad)].sort((a, b) => /^silent/.test(b) - /^silent/.test(a)).slice(0, 14).forEach(x => console.log('   ', x)); return r;
}
async function rnd(b, who, foe) {   // half the games each way round: the engine draws who begins
  const p = await open(b, 800, 600, false); let w = 0; for (let i = 0; i < 40; i += 5) w += await p.evaluate(([i, who, foe, box]) => { let w = 0; for (let g = i; g < i + 5; g++) { const G = VB.newGame({ n: 2, seed: 7000 + g, map: 1 + g % 9, box, seats: [{ human: false, ai: who }, { human: false, ai: foe }] }); let k = 0; while (!G.over && k++ < 6000) if (!VB.performMove(G, VB.aiMove(G)).ok) throw Error('illegal'); w += G.winner === 0; } return w; }, [i, who, foe, box]);
  return Math.round(w / .4);
}
(async () => {
  const b = await chromium.launch(), [laptop, phone, normal, easy, hint] = await Promise.all([eye(b, 'laptop'), eye(b, 'phone'), rnd(b, 'random', 'normal'), rnd(b, 'random', 'gentle'), rnd(b, 'normal', 'gentle')]); await b.close();
  const random = { games: 40, normal, easy, hint, empty: Math.max(laptop.empty, phone.empty) }; console.log('random', JSON.stringify(random));
  if (A.includes('write')) { const f = D + '/laws.json', L = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : { slug: 'vale-of-banners' }, e = r => ({ touches: r.touches, median: r.median, far: r.far }); L.commit = require('child_process').execSync('git rev-parse --short HEAD').toString().trim(); L.eye = { laptop: e(laptop), phone: e(phone) }; L.next = Object.assign(L.next || {}, { waits: laptop.waits + phone.waits, silent: laptop.silent + phone.silent }); L.random = random; fs.writeFileSync(f, JSON.stringify(L) + '\n'); }
  process.exit(laptop.end && phone.end ? 0 : 1);
})();
