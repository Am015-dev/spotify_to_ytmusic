/* node still-shoot.js <out.png|jpg> <w> <h> <t> [query]: one still, with the brightness numbers of the picture */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),D=__dirname,MIME={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((q,s)=>{const f=path.join(D,path.basename(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{s.writeHead(e?404:200,{'content-type':MIME[path.extname(f)]||'text/plain'});s.end(d);});});
(async()=>{const[,,out,w,h,t,q='']=process.argv,t0=Date.now();await new Promise(k=>srv.listen(0,k));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,1500)));
 p.on('pageerror',e=>{console.log('page error: '+e.message);process.exit(1);});
 await p.goto(`http://localhost:${srv.address().port}/still.html?t=${t}&${q}`);await p.waitForFunction(()=>/^(done|error)/.test(document.title),null,{timeout:55000,polling:300});if(await p.title()!=='done')process.exit(1);await p.screenshot({path:out,type:/jpg$/.test(out)?'jpeg':'png',...(/jpg$/.test(out)?{quality:92}:{}),timeout:120000});
 console.log(out,JSON.stringify(await p.evaluate(()=>window.S&&S.stat)),Date.now()-t0,'ms');await b.close();srv.close();})();
