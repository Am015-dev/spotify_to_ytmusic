// export.js out [ids]: writes every clay figure (look/fig-*.js) as plain numbers for Blender: parts body, arms, extra, eyes, each with points, faces, colours. No picture is taken.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), D = path.join(__dirname, '../..'), L = f => path.join(D, 'look', f), out = process.argv[2], only = process.argv[3] && process.argv[3].split(',');
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.log('page', e.message); process.exitCode = 1; });
  const once = (s, a, c) => { if (s.split(a).length !== 2) throw new Error('seam moved: ' + a); return s.replace(a, c); };
  await p.setContent('<canvas id=c></canvas>'); await p.addScriptTag({ path: L('vendor/three.min.js') });
  await p.addScriptTag({ content: once(fs.readFileSync(L('clay.js'), 'utf8'), 'O = open ? [] : nooks(this)', 'O = []') });   // the dark corners come from the light now
  await p.addScriptTag({ content: once(fs.readFileSync(L('figures.js'), 'utf8'), 'FINE = [.62, .3]', 'FINE = [2.8, .3]') });
  for (const n of require('../../src/figure-order.json')) await p.addScriptTag({ path: L('fig-' + n + '.js') }); await p.addScriptTag({ path: L('adapter.js') }); await p.addScriptTag({ path: path.join(D, 'src/coaches.js') }).catch(() => { });
  const cards = require('../../content/cards.json').cards, ids = [...new Set(await p.evaluate(L => L.map(RC.adapter.figure), cards.map(c => c.id)))].filter(i => !only || only.includes(i));
  for (const id of ids) {
    const r = await p.evaluate(id => { const F = RCF.F[id]; if (!F) return null; const own = { goose: '#f3e9d4', captain: '#2f56a0', crab: '#d9482b' }[id]; if (own) RCF.TEAMS[F.team] = { ...RCF.TEAMS[F.team], col: own }; /* four of the six starters were the same green; only on the lamp-lit table */ const s = RCF.shapes(id, 0), g = x => x && ({ p: [...x.attributes.position.array].map(v => +v.toFixed(4)), c: [...x.attributes.color.array].map(v => +v.toFixed(3)), i: [...x.index.array] });
      return { id, name: F.name, body: g(s.body), arms: s.arms.map(g), extra: g(s.extra), eyes: s.eyes.map(g), look: RCF.looks(id), at: { arms: F.arms, eyes: F.eyes, extra: F.home || F.extraAt || [0, 0, 0], hand: !!F.hand, badge: F.badge } }; }, id);
    if (!r) { console.log('no figure', id); continue; } fs.writeFileSync(`${out}/${id}.json`, JSON.stringify(r)); console.log(id, r.body.p.length / 3);
  }
  await b.close();
})();
