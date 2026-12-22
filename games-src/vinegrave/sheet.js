// Every picture with its name on three pages: node sheet.js <outdir>
const fs=require('fs');const src=fs.readFileSync(__dirname+'/src/pics.js','utf8');const V=require('./src/data.js');
const PIC=new Function(src+';return PIC')();const { chromium } = require('playwright');
const miss=[...Object.keys(V.CARDS).filter(i=>!PIC.has(i)),...Object.keys(V.SITE).filter(i=>!PIC.ids.site.includes(i)),...V.GUARDS.filter(i=>!PIC.ids.guard.includes(i)),...V.IDOLS.filter(i=>!PIC.ids.idol.includes(i.replace('idol-','')))];console.log('missing',miss);
const cell=(s,n,w)=>`<div style="width:${w}px;text-align:center;font:13px sans-serif">${s}${n}</div>`;
const A=[];Object.keys(V.CARDS).forEach(i=>A.push(cell(PIC.obj(i),V.CARDS[i].name,104)));
const B=[];['coin','compass','tablet','arrow','jewel'].forEach(k=>B.push(cell(PIC.res(k),k,80)));V.TRAVEL.forEach(k=>B.push(cell(PIC.trav(k),k,60)));['#2bb3a6','#e9a22a'].forEach(f=>{B.push(cell(PIC.pawn(f),'pawn',60));B.push(cell(PIC.glass(f),'glass',60));B.push(cell(PIC.note(f),'note',60))});B.push(cell(PIC.temple(),'temple',180));
Object.keys(V.SITE).forEach(i=>B.push(cell(PIC.site(i),V.SITE[i].name,170)));for(let i=0;i<9;i++)B.push(cell(PIC.hidden(i<5?1:2,i),'hidden '+i,170));
const D=[];V.GUARDS.forEach(i=>D.push(cell(PIC.guard(i),V.GUARD[i].name,140)));V.IDOLS.forEach(i=>D.push(cell(PIC.idol(i),V.IDOL[i].name,110)));
(async()=>{const b=await chromium.launch();for(const [n,x] of [['cards',A],['places',B],['guards',D]]){const p=await b.newPage({viewport:{width:1400,height:600}});await p.setContent('<body style="background:#fffaf0;display:flex;flex-wrap:wrap;gap:12px"><style>svg{display:block;width:100%}</style>'+x.join(''));await p.screenshot({path:process.argv[2]+'/sheet-'+n+'.png',fullPage:true});}await b.close();})();
