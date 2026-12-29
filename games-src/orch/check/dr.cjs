const L=require(require('path').join(__dirname,'../../overdrive-film/next/drive-lab.cjs')),fs=require('fs');const [,,id,q='']=process.argv;
L.srv.listen(0,async()=>{const b=await L.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const g=await L.open(b,q,true);await L.track(g,id,'good');
const r=await g.p.evaluate(s=>__ev(s),fs.readFileSync(__dirname+'/dr.js','utf8')).catch(e=>e.message.slice(0,500));console.log(id,q+'\n'+r,g.errs.slice(0,3).join('|'));await b.close();process.exit()});
