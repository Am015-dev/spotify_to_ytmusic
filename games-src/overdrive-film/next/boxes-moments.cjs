/* Different moments of the boxes on the phone, each once. python3 build.py && node boxes-moments.cjs track|city <outdir> [query] [only,these] */
const { open, city, srv, chromium } = require('./drive-lab.cjs'), { BOT } = require('./robots.cjs'), { shot, done } = require('./boxes-shoot.cjs'), fs = require('fs'), [mode, out, q = '', only = ''] = process.argv.slice(2);
const AHEAD = "const R=ships.filter(o=>o!==pl);", M = mode === 'track' ? {
  row: "while(raceT<40&&!R15I.list.some(p=>{const d=tdd(p.s,pl.dist);return d>38&&d<42}))__step(1)",
  aimed: AHEAD + "R.forEach((o,i)=>{o.dist=pl.dist+(i<4?26+i*16:-60-i*12);o.x=i%2?5:-4;o.v=pl.v;o.dead=0});pl.item='missile';__step(3)",
  flying: "pressed.fire=true;__step(14)",
  warned: AHEAD + "projs.length=0;pl.item='wall';R.forEach((o,i)=>{o.dist=pl.dist-50-i*12;o.item=null;o.v=pl.v});raceT=Math.max(raceT,30);R[0].item='missile';useItem(R[0]);__step(75)",
  bolt: AHEAD + "projs.length=0;R.forEach((o,i)=>{o.dist=pl.dist+(22+i*14);o.x=[-7,6,0][i%3];o.v=pl.v;o.dead=0});__step(2);pl.item='storm';pressed.fire=true;__step(3)" } : {
  crow: "const sp=RO.sp,G=tkGeo();const i=sp.items[3]?3:0,b=sp.items[i+1];const q=[...Array(400)].map((_,k)=>tkPosOn(G.pA,k*4)).sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))[0];RO.x=b.x-Math.sin(q.h)*36;RO.z=b.z-Math.cos(q.h)*36;RO.h=RO.vh=q.h;RO.y=groundAt(RO.x,RO.z,99);RO.v=9;camSnap=true;sp.bx=null;__step(12)",
  cwarn: "const sp=RO.sp;sp.bx='shield';sp.t=30;sp.bxQ=0;const a=sp.ai[0];a.s=Math.max(0,sp.myS*tkLen(tkPath(a))/tkGeo().lenA-40);a.bxK='missile';a.bxT=0;__step(50)" };
srv.listen(0, async () => { const t0 = Date.now(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), g = await open(b, q, true); fs.mkdirSync(out, { recursive: true }); await g.p.setViewportSize({ width: 402, height: 874 }); await g.p.waitForTimeout(500);
  if (mode === 'track') { await g.p.evaluate(() => { __hold(); window.__fx = [__ev('emit'), __ev('burst'), __ev('debris')]; }); await g.ev(BOT); await g.ev("emit=__fx[0];burst=__fx[1];debris=__fx[2];SET.rhelp='off';toMenu();__step(2);__seed(3);menuTab='quick';menuTrack='nord';startRace();cdT=.02;window.__b=__bot('middling',60,3);stepSim=(f=>function(){if(state==='race')__b();return f.apply(this,arguments)})(stepSim);0"); }
  else { await city(g); await g.ev("HUB.cars=__cars;menuTrack='nord';tkStart({kind:'quick'},tkBuild(tkQuickSpec()));RO.sp.cd=0;TOUCH.on=TOUCH.used=true;document.body.classList.add('touch');$('#touch').hidden=false;__step(20);0"); }
  for (const k in M) if (!only || only.split(',').includes(k)) { await g.ev(`(()=>{${M[k]};return 0})()`); await g.p.waitForTimeout(420); await shot(g, `${out}/${k}.jpg`); }
  await done(g, b, t0); });
