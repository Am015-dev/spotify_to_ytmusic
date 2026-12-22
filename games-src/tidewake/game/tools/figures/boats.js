// The people of the journey: the painted portraits (cut out by cut.py) in their own boats. Writes games/tidewake/media/fig-<id>.webp, 440 x 520, for the map and the stage.
//   python3 cut.py <folder>   then   node boats.js <folder with the cut-out pngs>
const {chromium}=require('../../../../node_modules/playwright'),fs=require('fs'),path=require('path'),D=process.argv[2],OUT=path.resolve(__dirname,'../../../../../games/tidewake/media');
const I='#10262d',S=(d,f,w)=>`<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w==null?5:w}" stroke-linejoin="round" stroke-linecap="round"/>`,L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,C=(x,y,r,f,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${I}" stroke-width="${w==null?4:w}"/>`;
const foam=S('M14 494Q40 466 70 490Q100 462 132 492Q162 466 194 494Q226 468 258 494Q290 464 320 490Q350 464 378 490Q404 468 428 494Q420 514 220 514Q22 514 14 494Z','#fff',4);
const hull=(a,b,t)=>S('M20 372Q220 402 420 372Q414 470 340 500H100Q28 470 20 372Z',a)+L('M44 424Q220 450 396 424',b,8)+S('M12 360Q220 392 428 360L424 384Q220 414 16 384Z',t);
const lamp=(x,y,on)=>(on?`<circle cx="${x}" cy="${y}" r="42" fill="#ffd45a" opacity=".35"/>`:'')+S(`M${x-13} ${y-18}H${x+13}V${y+18}H${x-13}Z`,on?'#ffd45a':'#3b4a52',4)+S(`M${x-17} ${y-18}L${x} ${y-34}L${x+17} ${y-18}Z`,'#7a4b1c',4)+L(`M${x-15} ${y+20}H${x+15}`,I,6);
const F={   // at: x, y, size of the 512 px bust; back: behind it; front: before it
 you:{f:'vey',at:[40,-6,392],front:hull('#8d5a30','#5d3617','#c98f4e')+L('M398 366V300',I,8)+lamp(398,284,1)},
 wick:{f:'wick',at:[4,4,440],back:L('M392 480L372 150',I,18)+L('M392 480L372 150','#b9793b',10)+S('M346 60Q372 40 398 60L392 150H352Z','#e8c98a'),
  front:S('M52 368H388L362 488Q220 512 78 488Z','#c98f4e')+L('M110 376L122 486M166 378L172 492M220 380V494M274 378L268 492M330 376L318 486','#8d5a30',5)+L('M62 408Q220 430 378 408M74 462Q220 484 366 462','#77878d',13)+S('M42 356Q220 384 398 356L396 380Q220 408 44 380Z','#d9a868')},
 osk:{f:'osk',at:[0,2,440],front:S('M10 384H430V514H10Z','#8f8a7c')+L('M10 430H430M10 474H430M90 384V430M210 384V430M330 384V430M150 430V474M280 430V474M390 430V474M70 474V512M200 474V512M320 474V512','#5f5b52',5)+S('M0 366H440V392H0Z','#b9b09a')+C(400,352,20,'#6b4a22')+L('M384 354Q400 366 416 354',I,4)},
 harrow:{f:'harrow',at:[6,6,428],front:hull('#5f6f4a','#3d4a30','#d9a868')+[...Array(7)].map((_,i)=>S(`M${36+i*54} 398h27l-10 26h-27Z`,'#c8432f',0)).join('')+S('M314 330H400V372Q356 380 314 372Z','#6b4a22')+S('M306 312H408V334H306Z','#8d5a30')+C(357,346,9,'#ffc53d',4)},
 sabel:{f:'sabel',at:[16,-4,408],front:hull('#3b3f66','#24284a','#8b8fb8')+[90,350].map(x=>C(x,434,26,'#d9a441',5)+C(x,434,15,'#3a1f6b',4)+L(`M${x} 426a8 8 0 0 1 8 8`,'#d6bcff',4)).join('')+L('M150 440H290','#d9a441',8)},
 ysolde:{f:'ysolde',at:[14,-4,412],front:hull('#1c2f45','#d9a441','#2d4663')+[120,220,320].map(x=>S(`M${x-18} 432h36v34h-36z`,'#0b151d',4)).join('')+L('M20 374Q220 404 420 374','#d9a441',7)+lamp(40,330,0)+lamp(404,330,0)}};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:440,height:520}});
 for(const [k,o] of Object.entries(F)){const src='data:image/png;base64,'+fs.readFileSync(path.join(D,o.f+'.png')).toString('base64'),[x,y,z]=o.at;
  await p.setContent(`<style>*{margin:0;background:none}</style><svg width="440" height="520" viewBox="0 0 440 520">${o.back||''}<image href="${src}" x="${x}" y="${y}" width="${z}" height="${z}"/>${o.front}${foam}</svg>`);await p.waitForTimeout(120);
  fs.writeFileSync(path.join(D,'fig-'+k+'.png'),await p.screenshot({omitBackground:true}))}
 await b.close();require('child_process').execFileSync('python3',['-c',`import sys\nfrom PIL import Image\nfor k in sys.argv[3:]:Image.open(sys.argv[1]+'/fig-'+k+'.png').save(sys.argv[2]+'/fig-'+k+'.webp',quality=86,method=6)`,D,OUT,...Object.keys(F)])})();
