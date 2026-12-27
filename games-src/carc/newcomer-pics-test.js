// newcomer-pics-test.js: the pictures named in proof/newcomer/REPORT.md, faults 1 and 5.
// 1) xpSvg('meeple') draws a follower, not only the shadow ellipse.
// 2) every tile with a wheel sign (field whl) shows the wheel mark with its number; a tile without one does not.
// Run: node games-src/carc/newcomer-pics-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=__dirname+'/game/src/';
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};

// xpSvg lives in exp-ui.js, which touches the page at load time: take its source text (FRD and xpSvg) and run only that
const ui=fs.readFileSync(D+'exp-ui.js','utf8');
const a=ui.indexOf('const FRD='),b=ui.indexOf('\n}\n',ui.indexOf('function xpSvg(n){'))+3;
if(a<0||b<3)throw new Error('xpSvg not found in exp-ui.js');
const uctx={};vm.createContext(uctx);vm.runInContext(ui.slice(a,b)+';globalThis.__xpSvg=xpSvg',uctx);
const xpSvg=uctx.__xpSvg;

// the tile drawing: data, expansion data, geometry (the same loader as geo-exp-test.js)
const ctx={console,Math,JSON};vm.createContext(ctx);
vm.runInContext(['data.js','exp-data.js','geo.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={TT,tileSVG}',ctx);
const X=ctx.__X;

// 1) the follower picture
{const s=xpSvg('meeple');
 const noShadow=s.replace(/<ellipse[^>]*cy="59"[^>]*\/>/g,'');
 ok(/<svg[\s>]/.test(s),'meeple: svg wrapper');
 ok(/<path d="M16 58 V40/.test(noShadow)&&/<circle cx="32" cy="20" r="7"/.test(noShadow),'meeple: the figure (body and head) is drawn beside the shadow');
 ok(/<path|<circle/.test(noShadow),'meeple: something other than the shadow is drawn');
 ok(/fill:var\(--c,/.test(noShadow),'meeple: body takes the player colour from --c');
}

// 2) the wheel mark on the tiles that move the hog
const wh=[],plain=[];X.TT.forEach((d,t)=>{if(d.whl)wh.push(t);else if(!d.stub&&!d.back&&!d.half&&!d.pair)plain.push(t)});
ok(wh.length>0,'there are wheel tiles (whl)');
for(const t of wh){const d=X.TT[t],s=X.tileSVG(t);
 ok(s.includes('class="whl"'),d.id+': wheel mark drawn');
 ok(new RegExp('<text[^>]*>'+d.whl+'</text>').test(s),d.id+': mark shows its number '+d.whl);
}
// a tile without the sign has no mark (sample of the plain land tiles, and all of them stay free of the mark)
ok(plain.length>0,'there are tiles without whl');
for(const t of plain)ok(!X.tileSVG(t).includes('class="whl"'),X.TT[t].id+': no wheel mark without whl');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
