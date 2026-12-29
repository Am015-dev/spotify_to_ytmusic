/* WHAT IS EACH SKILL WORTH? The good (or middling) robot drives whole races at machine speed, then the same races with ONE skill taken away; the difference is what that skill pays, in seconds a lap.
   python3 build.py && node fun-skill.cjs <tracks,...> [base=good] [races=6] [skills=line,slide,boost,jump,box,tow] [query] [out.jsonl]    W=4 pages, SEED=1 first seed
   line  bends from the inside kerb (off: middle of the road)   slide  BRAKE + turn   boost  the BOOST button   jump  takes the ramps (off: drives round them)
   box  takes boxes and uses what is in them (off: drives past, never uses)   tow  sits behind the car ahead (off: never lines up)
   'plain' = steers and brakes, none of the six. 'nothing' and 'gas' as in robots.cjs. SOLO=1 takes the rivals away. +- = standard error of the mean difference, same seeds */
const { open, srv, chromium } = require('./drive-lab.cjs'), { BOT } = require('./robots.cjs'), fs = require('fs');
const [tr = 'nord', base = 'good', n = '6', sk = 'line,slide,boost,jump,box,tow', q = '', out = ''] = process.argv.slice(2), WORK = +(process.env.W || 4), S0 = +(process.env.SEED || 1);
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('robots.cjs has moved: ' + a); return s.replace(a, () => b); };
let B = swap(BOT, 'P=KIND[who],Q=[]', `[base,...offs]=who.split('-'),no={},P=who.startsWith('nothing')||who==='gas'?undefined:Object.assign({},KIND[base],{line:Math.min(.6,KIND[base].line)},${process.env.KIND||'{}'}),Q=[]`);
B = swap(B, 'return()=>{const s=pl,t=raceT;', `for(const o of offs)no[o]=1;if(no.plain)for(const o of ['line','slide','boost','jump','box','tow'])no[o]=1;if(P){if(no.line)P.line=0;if(no.slide)P.slide=0;if(no.boost)P.boost=-1}let had=0;
  return()=>{const s=pl,t=raceT;`);
/* where he wants to be: a ramp, a box, the car ahead; only on straights, the bend keeps its line */
B = swap(B, 'const kn=kAt(TD,at+v*(.12+P.hold))', `{const calm=km<1/260;let aim=null;
   for(const p of FILM.fun?FILM.fun.P:[])if(p.kind==='ramp'){const a=tdd(p.s,at);if(a>0&&a<130){if(no.jump)aim=p.x+(p.x>0?-9:9);else if(calm||a<70)aim=p.x}}
   if(!s.item&&aim==null||no.box){let b=null,bd=80;for(const p of pads)if(p.type==='item'&&!(p.cd>0)){const a=tdd(p.s,at);if(a>4&&a<80){if(no.box){if(Math.abs(want-p.x)<3.8)want=p.x+(want>p.x?4.2:-4.2)}else if(calm&&Math.abs(p.x-s.x)<bd){bd=Math.abs(p.x-s.x);b=p.x}}}if(b!=null)aim=b}
   if(!no.tow&&aim==null&&calm){let d=FILM.touch&&s.sl>=0&&FILM.touch.sprint.on?120:34;for(const o of ships){const a=o.dist-s.dist;if(o!==s&&!(o.dead>0)&&!o.air&&!o.finished&&a>9&&a<d&&Math.abs(o.x-s.x)<9){d=a;aim=o.x}}}
   if(aim!=null)want=clamp(aim,B[0]+2.5,B[1]-2.5);
   if(s.item&&!no.box){had=had||t;const k=s.item,A=ships.filter(o=>o!==s&&!(o.dead>0)&&!o.finished).map(o=>o.dist-s.dist),h=t-had;const w=document.querySelector('#bx41w');if(h>.4&&(k==='turbo'?calm&&!s.nitro:k==='wall'?A.some(a=>a<-5&&a>-40)||h>9:k==='shield'?w&&!w.hidden||h>12:k==='emp'?A.some(a=>Math.abs(a)<36)||h>9:A.some(a=>a>8&&a<300)))pressed.fire=true}else had=0}
   const kn=kAt(TD,at+v*(.12+P.hold))`);
/* too fast for the bend: first straight on the brake, then the slide, as a good driver does. Without the slide he brakes with the wheels straight: BRAKE + turn is the slide */
B = swap(B, 'press(dir,brk,bst)}};', 'if(no.slide&&brk&&v>25)dir=0;if(!s.hbDir&&v>25&&v>vb*FAST){brk=1;dir=0;sl=0;bst=0}press(dir,brk,bst)}};'.replace('FAST', process.env.FAST || '1.15'));
/* SOLO=1: the seven others are taken off the road, so the clock shows my driving only. tow and places need the field */
if (process.env.SOLO) B = swap(B, 'const ai=ships.filter(s=>s!==pl),', 'for(const s of ships)if(s!==pl){s.eliminated=true;s.dist=-9e3;s.v=0}const ai=ships.filter(s=>s!==pl),');
module.exports = { BOT: B };
if (require.main === module) srv.listen(0, async () => { const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = new Set(), jobs = [], all = [], T = tr.split(','), K = sk.split(',').filter(Boolean), who = [base, ...K.map(k => base + '-' + k), ...(process.env.LAZY === '0' ? [] : [base + '-plain'])];
  for (let i = 0; i < +n; i++) for (const id of T) for (const w of who) jobs.push([id, w, S0 + i]); if (process.env.LAZY !== '0') for (const id of T) for (const w of ['nothing', 'gas']) jobs.push([id, w, S0]);
  await Promise.all(Array.from({ length: WORK }, async () => { const g = await open(b, q, true); await g.p.evaluate(() => { __hold(); }); await g.ev(B); if (process.env.JS) await g.ev(process.env.JS + ';0');
    for (let j; (j = jobs.shift());) { const M = JSON.parse(await g.ev(`(()=>{const r=JSON.parse(__robot('${j[0]}','${j[1]}',${j[2]},60)),n=Object.assign({},FILM.rd.n),f=FILM.fun&&FILM.fun.n||{};return JSON.stringify(Object.assign(r,{n,f,bx:FILM.boxes&&FILM.boxes.n.fired}))})()`)); all.push({ track: j[0], who: j[1], seed: j[2], ...M }); } g.errs.forEach(e => errs.add(e)); }));
  if (out) fs.writeFileSync(out, all.map(x => JSON.stringify(x)).join('\n') + '\n'); const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  for (const id of T) { const R = w => all.filter(x => x.track === id && x.who === w).sort((a, b) => a.seed - b.seed), F = R(base); console.log(`\n${id}  laps ${F[0].laps}`.padEnd(24), 'places'.padEnd(10), 'time s'.padStart(7), 'worth s a lap'.padStart(18), '  walls boosts slides jumps top km/h');
    for (const w of [...who, ...(process.env.LAZY === '0' ? [] : ['nothing', 'gas'])]) { const L = R(w), D = L.map(x => (x.t - F.find(y => y.seed === x.seed).t) / x.laps), m = mean(D), se = D.length > 1 ? Math.sqrt(mean(D.map(d => (d - m) ** 2)) / (D.length - 1)) : 0; console.log(w.padEnd(23), L.map(x => x.place).join('').padEnd(10), mean(L.map(x => x.t)).toFixed(1).padStart(7), (w === base ? '' : `${m.toFixed(1)} +- ${se.toFixed(1)}`).padStart(18), ['walls', 'boosts', 'slides'].map(k => mean(L.map(x => x[k])).toFixed(1).padStart(6)).join(' '), mean(L.map(x => x.f.jump || 0)).toFixed(1).padStart(5), Math.round(3.6 * mean(L.map(x => x.vmax))).toString().padStart(5)); } }
  if (errs.size) console.log('ERRORS', [...errs].slice(0, 5).join('\n')); console.log(Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); srv.close(); process.exit(0); });
