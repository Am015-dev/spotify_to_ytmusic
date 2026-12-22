// svg -> webp in games/shipwreck-isle/media (node render.js)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
(async()=>{const b=await chromium.launch(),p=await b.newPage();const out=path.join(__dirname,'../../../../games/shipwreck-isle/media');
 for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.svg'))){const s=fs.readFileSync(path.join(__dirname,f),'utf8'),[,w,h]=/width="(\d+)" height="(\d+)"/.exec(s);await p.setViewportSize({width:+w,height:+h});await p.setContent('<body style="margin:0">'+s);
  const png=path.join(require('os').tmpdir(),f+'.png');await p.screenshot({path:png});execFileSync('convert',[png,'-quality','84',path.join(out,f.replace('.svg','.webp'))]);fs.unlinkSync(png)}
 await b.close()})();
