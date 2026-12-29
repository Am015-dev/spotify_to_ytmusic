/* does the countdown of a race always end, in real time, also the first race after opening */
const D=require('path').join(__dirname,'../../overdrive-film/next')+'/',L=require(D+'drive-lab.cjs');
L.srv.listen(0,async()=>{const b=await L.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(let r=0;r<2;r++){const g=await L.open(b,'',true);await g.ev('(async()=>{await XC_go()})()');
for(const k of ['relay','relay','nord','sky']){const t=Date.now();await g.ev(k==='relay'?"FILM.fun.start('relay');0":`toMenu();menuTab='quick';menuTrack='${k}';startRace();0`);let s,c;do{await new Promise(q=>setTimeout(q,400));[s,c]=JSON.parse(await g.ev('JSON.stringify([state,+cdT.toFixed(2)])'))}while(s!=='race'&&Date.now()-t<45000);console.log(r,k,s,'cdT',c,((Date.now()-t)/1000).toFixed(1)+' s',g.errs.slice(0,2).join('|'))}await g.p.close()}
await b.close();process.exit()});
