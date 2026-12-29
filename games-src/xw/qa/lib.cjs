const path=require('path'),fs=require('fs'),{chromium}=require(process.env.PW||'/opt/node22/lib/node_modules/playwright'),EXE='/opt/pw-browsers/chromium';
const X=path.join(__dirname,'..'),PUB=path.join(X,'../../games/nebula-aces');
const srv=require('http').createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]).slice(1),f=[path.join(X,u),path.join(PUB,u)].find(f=>u&&fs.existsSync(f)&&fs.statSync(f).isFile());if(!f){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':({html:'text/html',js:'text/javascript',webp:'image/webp',jpg:'image/jpeg',png:'image/png',json:'application/json'})[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const PHONE={viewport:{width:402,height:760},hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'},DESK={viewport:{width:1366,height:768}};
let br,url;const errs=[];
async function start(){await new Promise(r=>srv.listen(0,r));url=`http://localhost:${srv.address().port}/nebula.html`;br=await chromium.launch({...(fs.existsSync(EXE)?{executablePath:EXE}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})}
async function stop(){await br.close();srv.close()}
// drawing switched off unless a picture is wanted: the hunt looks at numbers
async function open(o,q,draw){const c=await br.newContext(o),p=await c.newPage();if(!draw)await p.addInitScript(()=>{for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext])for(const f of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])if(C&&C.prototype[f])C.prototype[f]=()=>{}});p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('console: '+m.text().slice(0,200))});
  p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))errs.push('404 '+r.url().replace(/.*:\d+/,''))});
  await p.goto(url+(q||'?look=film'));await p.waitForFunction(()=>document.querySelector('.sides,button'));return p}
module.exports={start,stop,open,PHONE,DESK,errs};
