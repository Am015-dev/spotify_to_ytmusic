/* BUILT RACES at machine speed: node built-check.cjs [tracks,...] [robots,...] [races] [query]   (python3 build.py first; W pages side by side)
   DESIGN='sf bo lp' = only prints how CLOSE IT ends that row. */
const { open, srv, chromium } = require('./drive-lab.cjs'), { BOT } = require('./robots.cjs');
const [tr = 'b_hop,b_ring,b_ice', rb = 'nothing,gas,random,middling,good', n = '1', q = ''] = process.argv.slice(2), W = +(process.env.W || 4);
srv.listen(0, async () => { const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), jobs = tr.split(',').flatMap(t => rb.split(',').map(r => [t, r]));
  const work = async () => { const g = await open(b, q, true); await g.p.evaluate(() => __hold()); await g.ev(BOT);
    if (process.env.DESIGN) { for (const d of process.env.DESIGN.split(';')) console.log(await g.ev(`(()=>{const P='${d}'.trim().split(' '),B=FILM.built,t=performance.now(),c=B.close(P),A=c&&P.concat(c);return JSON.stringify({p:A&&A.join(' '),end:B.end(P),clash:B.clash(P),L:A&&Math.round(B.line(A).L)})})()`)); jobs.length = 0; }
    for (let j; (j = jobs.shift());) for (let i = 1; i <= +n; i++) { const [t, r] = j, T = Date.now(); try { console.log(t, r, await g.ev(`__robot('${t}','${r}',${i},60)`), await g.ev('JSON.stringify({trk:TRK.id,L:Math.round(TD.L),pads:pads.length,cut:R15C.length,falls:pl.wrecks||0})'), Date.now() - T + ' ms'); } catch (e) { console.log(t, r, 'FAIL', String(e.message).slice(0, 700)); } }
    if (g.errs.length) console.log('ERRORS', [...new Set(g.errs)].slice(0, 5).join('\n')); };
  await Promise.all(Array.from({ length: Math.min(W, Math.max(1, jobs.length)) }, work)); console.log(Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); srv.close(); process.exit(0); });
