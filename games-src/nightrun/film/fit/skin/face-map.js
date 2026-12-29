// node face-map.js <folder outside the repository> <man> ... : the coded maps as <man>-head-c.png / -head-n.png for measure.py, and the time to make them
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{execFileSync}=require('child_process');
(async()=>{const[,,out,...men]=process.argv,b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
for(const m of men){const p=await b.newPage();await p.goto('file://'+path.join(__dirname,'face-map.html')+'?man='+m);await p.waitForFunction(()=>/^(done|error)/.test(document.title),null,{timeout:50000});const t=await p.title();console.log(m,t.slice(0,1800));if(t[0]==='e'){bad=1;await p.close();continue;}
 for(const k of['c','n']){const f=path.join(out,m+'-head-'+k);fs.writeFileSync(f+'.raw',Buffer.from(await p.evaluate(k=>shot(k),k),'base64'));execFileSync('python3',['-c','import sys;from PIL import Image;Image.frombytes("RGBA",(2048,2048),open(sys.argv[1]+".raw","rb").read()).convert("RGB").save(sys.argv[1]+".png",compress_level=1)',f]);fs.unlinkSync(f+'.raw');}await p.close();}
await b.close();process.exit(bad);})();
