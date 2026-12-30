/* A RACE IS WON BY DRIVING: robots on the phone's own buttons (TOUCH.dir / brake / boost), whole races at machine speed, no pictures.
   python3 build.py && node robots.cjs <tracks,...|all|city> <robots,...|all> <races> <first seed> [pictures a second: 60,17] [out.jsonl] [query]
   nothing  no touch in the race (the page was touched before, so the gas stands by itself)   two  BOOST tapped twice, nothing else   gas  gas held
   random  random taps   poor .5 s, middling .25 s, good .15 s reaction: they see the road ahead at once, their own place, angle and the others late
   JS=code runs before the first race. W=4 pages side by side. Every line of the output: one robot, one track. */
const { open, city, srv, chromium } = require('./drive-lab.cjs'), fs = require('fs'), path = require('path');
const ALL = ['nothing', 'two', 'gas', 'random', 'poor', 'middling', 'good'], [tr = 'all', rb = 'all', n = '4', seed0 = '1', fps = '60', out = '', q = ''] = process.argv.slice(2), WORK = +(process.env.W || 4);
const BOT = `(()=>{composer.render=()=>{};emit=()=>{};burst=()=>{};debris=()=>{};if(FILM.rd)SET.rhelp='off';
 const press=(d,b,o)=>{TOUCH.on=TOUCH.used=true;if(d&&d!==TOUCH.dir)TOUCH.kick=d;TOUCH.dir=d;TOUCH.brake=!!b;TOUCH.boost=!!o};
 const KIND={poor:{r:.5,g:15,line:0,slide:0,boost:.3,err:3.2,hold:.22,late:.72},middling:{r:.25,g:21,line:.45,slide:.35,boost:.7,err:1.6,hold:.12,late:.88},good:{r:.15,g:25,line:.85,slide:1,ka:1/210,boost:1,err:.6,hold:.06,late:1}};
 window.__bot=(who,rate,seed)=>{const dice=mul(seed*31+7),every=Math.round(120/rate),P=KIND[who],Q=[];let n=0,dir=0,since=9,brk=0,bst=0,rt=0,off=0,offT=0,bendOn=0,bendDo=false,sl=0,slT=0;press(0,0,0);K.KeyW=who==='gas'?1:0;
  return()=>{const s=pl,t=raceT;if(n++%every)return;const dt=every/120;
   if(!P){if(who==='two')press(0,0,(t>3&&t<3.2)||(t>14&&t<14.2));else if(who==='random'){if(t>rt){rt=t+.12+dice()*.6;const a=dice();dir=a<.36?-1:a<.72?1:0;brk=dice()<.15;bst=dice()<.35}press(dir,brk,bst)}else press(0,0,0);return}
   Q.push([s.x,s.beta,s.yaw,s.v,s.dist,s.yawRate]);while(Q.length>1&&(Q.length-1)*dt>P.r)Q.shift();const[x0,b0,y0,v0,d0]=Q[0],lag=t>P.r?P.r:0;
   /* what a person knows without looking: roughly where the car will be when the finger acts */
   const x=x0+Math.sin(b0)*v0*lag*.8,v=s.v,at=s.dist;
   let km=0,ks=0,vb=999,kin=0;for(let d=0;d<=v*3.2+30;d+=8){const k=kAt(TD,at+d),a=Math.abs(k);if(a>km&&d<v*1.6)km=a,kin=k;if(d<120)ks+=k/15;const ve=Math.sqrt((FILM.rd?P.g/25*FILM.rd.grip(s)*(1+.25*P.slide):P.g)/Math.max(a,1e-4));vb=Math.min(vb,Math.sqrt(ve*ve+2*(FILM.rd?17:9)*P.late*Math.max(0,d-v*P.r*.6-4)))}
   if(t>offT){offT=t+1+dice()*2;off=(dice()*2-1)*P.err}
   const B=R15_b(s,s.x),lim=Math.min(B[1]-3,-B[0]-3,MARGIN-3,TRK.open?5.5:99/* 14 m of tar on the wide courses, he used to cut bends 40 m through the grass */);let want=clamp(ks*2600*P.line,-lim*P.line,lim*P.line)+off;want=clamp(want,B[0]+3,B[1]-3);
   if(P.r<.4)for(const o of ships){if(o===s||o.dead>0||o.eliminated)continue;const dd=o.dist-s.dist;if(dd>0&&dd<9+Math.max(0,v-o.v)*1.5&&Math.abs(o.x-want)<3.6)want=o.x+(o.x>want||o.x>lim-4?-4:4)}
   if(FILM.fun&&FILM.fun.P.length)want=FILM.fun.way(s,want,s.nitro,v*(2.3-P.r*1.6));
   if(t<3.4&&P.r<.4&&FILM.touch&&FILM.touch.lane)want=FILM.touch.lane(); /* the first seconds: through the gap he stands in */
   if(window.__cut)want=__cut(s,want); /* fun3-check.cjs: side roads */
   const kn=kAt(TD,at+v*(.12+P.hold)),kq=kAt(TD,at),st=s.stats,vr=Math.min(1,v/st.top0),des=clamp(Math.atan2(want-x,Math.max(22,v*(window.__cut&&window.__cutV&&__cutV(s)?(window.__look||.72):1.05))),-.22,.22),bp=b0;let u;
   if(!FILM.rd&&SET.assist!=='off')u=(des-bp*.35)/Math.min(.3,SENS().lat/Math.max(40,v));else u=(kn*v+(des-bp)*(2.6-P.r*2))/(FILM.rd?FILM.rd.turn(s):(1.32-.52*vr)*st.han);
   since+=dt;const on=dir?.18:.42;let nd=Math.abs(u)>on?Math.sign(u):0;if(nd!==dir&&since>=P.hold+.04){dir=nd;since=0}
   const cv=window.__cut&&window.__cutV?__cutV(s):0;if(cv){vb=Math.min(vb,cv);if(!s.hbDir)sl=0}brk=v>vb+(brk?-1:2)?1:0;if(cv&&brk&&!s.hbDir)dir=0;/* straight on the brake, or it is a slide */
   if(P.slide&&FILM.rd&&!cv){const ka=kAt(TD,at+v*.4);if(Math.abs(ka)<1/300)bendOn=0;if(!sl&&dir&&Math.sign(ka)===dir&&Math.abs(ka)>(P.ka||1/125)&&v>22&&!s.hbDir&&!TOUCH.brake&&(bendOn!==1?(bendOn=1,bendDo=dice()<P.slide):bendDo))sl=dir,slT=0;if(sl){slT+=dt;brk=1;{const q=(kAt(TD,at+v*.2)*v+(des-bp)*2.2)*sl*Math.max(1,v)/FILM.rd.grip(s);dir=s.hbDir!==sl||q>1.2?sl:q<.5?-sl:0}if((Math.abs(kAt(TD,at+v*.35))<1/260&&slT>.35)||Math.sign(kAt(TD,at+v*.4))===-sl||slT>.12&&s.hbDir!==sl||slT>4){sl=0;brk=0}}}
   bst=!brk&&km<.0045&&s.bm>(FILM.rd?33:bst?2:P.boost<1?45:22)&&t>2&&(bst||dice()<P.boost*.2)?1:0;if(FILM.rd)bst=bst&&!s.nitro&&!TOUCH.boost?1:0;
   /* in the air: BOOST at the top. The slower he is, the further beside it */ if(s.air&&FILM.trick&&!s.air.trick){if(s.air.bt==null)s.air.bt=(dice()*2-1)*P.r*.9;bst=s.air.vy/s.air.j.g<s.air.bt&&!TOUCH.boost?1:0}
   press(dir,brk,bst)}};
 window.__robot=(track,who,seed,rate)=>{__seed(seed);menuTab='quick';menuTrack=track;T=0;acc=0;startRace();state='race';cdT=0;CC=null;slowmo=0;SP_S.on=false;for(const k in K)K[k]=0;
  const ai=ships.filter(s=>s!==pl),bot=__bot(who,rate,seed),M={walls:0,wallT:0,brakes:0,lift:0,boosts:0,slides:0,help:0,dead:0},st0=pl.stats;let nw=0,nb=0,ns=0,n=0,fin=0;
  for(;n<120*300;n++){bot();const B=R15_b(pl,pl.x);stepSim();raceT+=H;lapLogic();CC=null;const s=pl;if(state==='race'){const at=s.x<=B[0]+.05||s.x>=B[1]-.05;if(at){M.wallT+=H;if(raceT>nw)M.walls++;nw=raceT+.5}if(s.nitro&&!nb)M.boosts++;nb=s.nitro;if(s.hbDir&&!ns)M.slides++;ns=s.hbDir;if(CTL&&CTL.brk>.3&&!TOUCH.brake)M.help+=H;if(s.dead>0)M.dead+=H}
   if(pl.finished){if(!fin)fin=raceT;if(ai.every(s=>s.finished||s.eliminated)||raceT>fin+1)break}if(state!=='race'&&state!=='finished')break}
  const left=s=>s.finished?s.finishTime:raceT+(RC.laps*TD.L-s.dist)/Math.max(20,(s.dist+60)/raceT),L=ai.map(left).sort((a,b)=>a-b);M.t=+left(pl).toFixed(2);M.dnf=pl.dnf||0;M.place=1+L.filter(t=>t<M.t).length;if(M.dnf)M.place=8;M.first=+L[0].toFixed(2);M.last=+L.at(-1).toFixed(2);M.field=+(L.reduce((a,t)=>a+t,0)/L.length).toFixed(2);M.vmean=+(RC.laps*TD.L/M.t).toFixed(1);M.vmax=+pl.maxSpeed.toFixed(1);M.laps=RC.laps;press(0,0,0);return JSON.stringify(M)};
 return JSON.stringify({ids:TRACK_DEFS.map(t=>t.id),cls:cls.id,sim:sim.toString().length})})()`.replace(',sim:sim.toString().length', '');
/* in the city: follows the way on the road, the point 45 m ahead on it, slower before a bend (window.PH = phone buttons) */
const FOLLOW = `window.__follow=()=>{if(state!=='roam')return;const c=RO.sp&&RO.sp.G&&RO.sp.G[RO.sp.gi],a=qvLook()||c||RO.wp;const e=a?angDiff(Math.atan2(a.x-RO.x,a.z-RO.z),RO.h):0,d=Math.abs(e)<.05?0:-Math.sign(e),slow=Math.abs(e)>.5&&RO.v>14;if(window.PH){TOUCH.on=TOUCH.used=true;TOUCH.dir=d;TOUCH.gas=!slow;TOUCH.brake=slow}else{K.KeyD=+(d>0);K.KeyA=+(d<0);K.KeyW=+!slow;K.KeyS=+slow}};0`;
module.exports = { FOLLOW, BOT, ALL };
if (require.main === module) srv.listen(0, async () => { const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = new Set(), jobs = []; let ids = null;
  const rob = rb === 'all' ? ALL : rb.split(','), rates = fps.split(',').map(Number);
  const work = async () => { const g = await open(b, q, true); await g.p.evaluate(() => { __hold(); }); const info = JSON.parse(await g.ev(BOT)); if (process.env.JS) await g.ev(process.env.JS + ';0');
    if (!ids) { ids = tr === 'all' ? info.ids.filter(x => !/^(nw_|open|arena)/.test(x)).slice(0, 12) : tr.split(','); console.log('tracks', info.ids.join(' '), info.cls, 'boot', Date.now() - t0); for (const id of ids) for (const r of rates) for (const w of rob) jobs.push([id, w, r]); }
    for (let j; (j = jobs.shift());) { const [id, w, r] = j, R = []; for (let i = 0; i < +n; i++) R.push(JSON.parse(await g.ev(`__robot('${id}','${w}',${+seed0 + i},${r})`))); const S = { track: id, who: w, fps: r, places: R.map(x => x.place).join('') }; for (const k of Object.keys(R[0])) if (k !== 'place') S[k] = +(R.reduce((a, x) => a + x[k], 0) / R.length).toFixed(2); const L = JSON.stringify(S); console.log(L); if (out) fs.appendFileSync(out, L + '\n'); } g.errs.forEach(e => errs.add(e)); };
  await Promise.all(Array.from({ length: WORK }, work)); if (errs.size) console.log('ERRORS', [...errs].slice(0, 5).join('\n')); console.log(Math.round((Date.now() - t0) / 1000) + ' s'); await b.close(); srv.close(); process.exit(0); });
