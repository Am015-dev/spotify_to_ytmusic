// Camera acceptance (CAMERA-CHECK.md): 20 recorded games bot-vs-bot at a fake clock (?dirclock=N, the director's camera log in virtual ms)
// plus real-speed recordings, through tools/cam-probe.js. Asserts (a) every shot's mover + destination inside the central 70% when the action
// starts, (b) one shot at a time and no rival map move outside a shot, (c) no camera motion in the player's decision windows, (d) every shot
// has a sentence of 1-10 words shown for its whole duration, (e) real speed: rival turn avg <= 10 s, worst <= 14 s, <= 6 shots per turn,
// (f) real speed: no empty wait > 1.2 s.  node tools/camera-check.js [fake games=20] [real runs=4]   -> table + exit code
const path = require('path'), { execFile } = require('child_process');
const NF = +(process.argv[2] || 20), NR = +(process.argv[3] || 4), PAR = +(process.env.PAR || 4);
const CH = ['c01', 'c02', 'c03', 'c05', 'c06', 'c09', 'c12', 'c20', 'quick', 'c08'];
const runs = [];
for (let i = 0; i < NF; i++) runs.push({ kind: 'fake', ch: CH[i % CH.length], W: i % 2 ? 1366 : 402, H: i % 2 ? 768 : 874, seed: 7 + i, env: { CLOCK: '8', MAXMS: '110000' }, rounds: 3 });
const RCH = ['c02', 'c06', 'c05', 'c09'];
for (let i = 0; i < NR; i++) runs.push({ kind: 'real', ch: RCH[i % RCH.length], W: i % 2 ? 1366 : 402, H: i % 2 ? 768 : 874, seed: 11 + i, env: { MAXMS: '200000' }, rounds: 2 });
const one = r => new Promise(res => execFile('node', [path.join(__dirname, 'cam-probe.js'), r.ch, String(r.W), String(r.H), String(r.rounds)], { env: { ...process.env, ...r.env, SEED: String(r.seed) }, maxBuffer: 1 << 26, timeout: 300000 }, (e, out) => {
  const line = String(out || '').trim().split('\n').pop(); let j = null; try { j = JSON.parse(line); } catch (x) { } res({ ...r, j, err: j ? null : String(e || line).slice(0, 200) });
}));
(async () => {
  const out = []; let k = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (k < runs.length) { const r = runs[k++]; const x = await one(r); out.push(x); process.stderr.write('.'); } }));
  out.sort((a, b) => (a.kind + a.ch + a.W).localeCompare(b.kind + b.ch + b.W));
  const fails = [];
  console.log('| run | chapter | size | shots | (a) off frame | (b) overlap / rival moves outside shots | (c) decisions / moved | (d) bad sentence / not shown | (e) rival turns avg / worst / max shots | (f) empty waits > 1.2 s | errors |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|');
  out.forEach(x => {
    const j = x.j; if (!j) { fails.push(x.ch + ' ' + x.kind + ': no result ' + x.err); console.log(`| ${x.kind} | ${x.ch} | ${x.W}x${x.H} | - | - | - | - | - | - | - | ${x.err} |`); return; }
    const real = x.kind === 'real';
    if (j.a_offFrame) fails.push(`${x.ch} ${x.W}: (a) ${j.a_offFrame} ${j.a_bad.join('; ')}`);
    if (j.b_overlap || j.b_rivalMapMovesOutsideShots) fails.push(`${x.ch} ${x.W}: (b) ${j.b_overlap}/${j.b_rivalMapMovesOutsideShots} ${j.b_ex.join('; ')}`);
    if (j.c_camMovedInDecision) fails.push(`${x.ch} ${x.W}: (c) ${j.c_camMovedInDecision}`);
    if (j.d_badCaption || j.d_captionNotShown) fails.push(`${x.ch} ${x.W}: (d) ${j.d_badCaption}/${j.d_captionNotShown} ${JSON.stringify(j.d_ex)}`);
    if (j.e_maxShots > 6) fails.push(`${x.ch} ${x.W}: (e) ${j.e_maxShots} shots in one rival turn`);
    if (real && (j.e_avgMs > 10000 || j.e_maxMs > 14000)) fails.push(`${x.ch} ${x.W}: (e) rival turn avg ${j.e_avgMs} worst ${j.e_maxMs}`);
    if (real && j.emptyWaits) fails.push(`${x.ch} ${x.W}: (f) ${j.emptyWaits} waits, max ${j.maxEmptyWait}`);
    if (j.errors.length) fails.push(`${x.ch} ${x.W}: errors ${j.errors.join('; ').slice(0, 120)}`);
    console.log(`| ${x.kind} | ${x.ch} | ${x.W}x${x.H} | ${j.shots} | ${j.a_offFrame} | ${j.b_overlap} / ${j.b_rivalMapMovesOutsideShots} | ${j.c_decisions} / ${j.c_camMovedInDecision} | ${j.d_badCaption} / ${j.d_captionNotShown} | ${real ? (j.e_avgMs / 1000).toFixed(1) + ' s / ' + (j.e_maxMs / 1000).toFixed(1) + ' s' : '(virtual)'} / ${j.e_maxShots} | ${real ? j.emptyWaits + (j.emptyWaits ? ' (max ' + j.maxEmptyWait + ' ms)' : '') : '-'} | ${j.errors.length} |`);
  });
  const tot = k2 => out.reduce((a, x) => a + (x.j ? (x.j[k2] || 0) : 0), 0);
  console.log(`\ntotal shots ${tot('shots')}, decisions ${tot('c_decisions')}; fake games ${out.filter(x => x.kind === 'fake' && x.j).length}/${NF}, real runs ${out.filter(x => x.kind === 'real' && x.j).length}/${NR}`);
  console.log(fails.length ? 'camera-check: FAIL\n- ' + fails.join('\n- ') : 'camera-check: PASS (a)-(f)');
  process.exit(fails.length ? 1 : 0);
})();
