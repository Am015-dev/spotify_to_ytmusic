// checks the added tiles (exp-data.js): drawing errors, field adjacency, spot spacing, counts,
// and that the base-game tiles and the older expansions still draw exactly as before
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');const D=__dirname+'/src/';
const ctx={console,Math,JSON};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(D+'data.js','utf8')+fs.readFileSync(D+'exp-data.js','utf8')+fs.readFileSync(D+'geo.js','utf8')+';globalThis.__X={TT,buildGeo,tileSVG}',ctx);
const X=ctx.__X;let fail=0;const check=(ok,msg)=>{if(!ok){fail++;console.log('FAIL',msg)}};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const COUNT={wy:30,kr:5,tw:18,hi:18,ci:20};
const SMALL=['sg','sk','sh','fe','cs','c2','pl','fl','fr','go','mg','rb','wr'];
const SMALLN={sg:4,sk:6,sh:5,fe:10,cs:6,c2:6,pl:6,fl:8,fr:8,go:8,mg:8,rb:8,wr:6};// copies per set in exp-data.js
const SIGN_OK=d=>['CS_CR_f','C2_CR_f','C2_CRR_f','C2_RRRr_c','C2_RRr_c','C2_CC_s','C2_CcCc_s'].includes(d.id);// sign in the middle of the tile (see geo.js SIGN_MID)
for(const set of ['wy','kr','tw','hi','ci',...SMALL]){
  let n=0;
  X.TT.forEach((d,t)=>{if(d.set!==set)return;n+=d.c;
    let g,svg;
    try{g=X.buildGeo(t);svg=X.tileSVG(t)}catch(e){check(false,`${d.id} threw ${e.message}`);return}
    check(g.err.length===0,`${d.id} drawing errors: ${g.err.join('; ')}`);
    check(g.adjWarn.length===0||d.id==='TW_CcRF',`${d.id} adjacency: ${g.adjWarn.join('; ')}`);
    const fs2=g.spots.slice(X.TT[t].C.length+X.TT[t].R.length,X.TT[t].C.length+X.TT[t].R.length+X.TT[t].F.length);
    for(let i=0;i<fs2.length;i++)for(let j=i+1;j<fs2.length;j++)check(dist(fs2[i],fs2[j])>=14,`${d.id} follower spots ${i},${j} only ${dist(fs2[i],fs2[j]).toFixed(1)} apart`);
    check(typeof svg==='string'&&svg.length>0,`${d.id} empty svg`);
    // marks: one per flag, away from the follower spots and inside the tile
           const want=['vol','wyr','gate','lady','base','hill','vin','siege','fes','fev','gold','mag','bag','tree','rise','way','look','dir','rose','sign','herd'].filter(k=>k==='base'?d.base!=null:k==='lady'?d.lady!=null:k==='dir'?d.dir!=null:k==='rose'?d.rose!=null:k==='sign'?!!d.sign&&!SIGN_OK(d):!!d[k]);
     const got=(g.marks||[]).map(m=>m.k);
     check(want.every(k=>got.includes(k))&&got.length===want.length,`${d.id} marks ${got} want ${want}`);
     if(d.lakef)check(g.ring&&g.ring.kind==='lake'&&g.roads.every(R=>[R.pts].concat(R.extra||[]).every(P=>Math.abs(dist(P[P.length-1],[50,50])-g.ring.r)<0.5)),`${d.id} roads do not end at the lake rim`);
     if(d.sign&&SIGN_OK(d))check(g.ring&&g.ring.kind==='sign',`${d.id} sign not in the middle`);
    for(const m of g.marks||[]){
      check(m.x>=8&&m.x<=92&&m.y>=8&&m.y<=92,`${d.id} mark ${m.k} at ${m.x},${m.y} outside 8..92`);
      // the 'm' base is fixed at the centre by the spec, so the spacing rule does not apply to it
      if(m.k!=='base'||m.x!==50||m.y!==50)g.spots.forEach((p,i)=>check(dist([m.x,m.y],p)>=13,`${d.id} mark ${m.k} ${dist([m.x,m.y],p).toFixed(1)} from follower spot ${i}`));
    }
  });
  check(n===(COUNT[set]||SMALLN[set]),`set ${set} has ${n} tiles, want ${COUNT[set]||SMALLN[set]}`);
}
// the abbot and the sp sets: drawing must give no errors, follower spots 12 apart, copies 12 each (sp: bazaar tiles 8)
for(const set of ['ab','sp']){
  let n=0,nb=0;
  X.TT.forEach((d,t)=>{if(d.set!==set)return;n+=d.c;if(d.baz)nb+=d.c;
    let g;
    try{g=X.buildGeo(t);X.tileSVG(t)}catch(e){check(false,`${d.id} threw ${e.message}`);return}
    check(g.err.length===0,`${d.id} drawing errors: ${g.err.join('; ')}`);
    const nF=d.C.length+d.R.length,fs2=g.spots.slice(nF,nF+d.F.length);
    for(let i=0;i<fs2.length;i++)for(let j=i+1;j<fs2.length;j++)check(dist(fs2[i],fs2[j])>=12,`${d.id} follower spots ${i},${j} only ${dist(fs2[i],fs2[j]).toFixed(1)} apart`);
    if(d.baz)check(g.marks.some(m=>m.k==='baz'),`${d.id} has no baz mark`);
    for(const m of g.marks||[])g.spots.forEach((p,i)=>{if(dist([m.x,m.y],p)<11&&!(m.k==='base'&&m.x===50&&m.y===50))check(false,`${d.id} mark ${m.k} ${dist([m.x,m.y],p).toFixed(1)} from follower spot ${i}`)});
  });
  check(n===12,`set ${set} has ${n} tiles, want 12`);
  if(set==='sp')check(nb===8,`sp bazaar copies ${nb}, want 8`);
}
// hashes of the tiles that must not change (values taken from the code before the edit)
const WANT={base:'55376d067e1ae638b43ff094eb5fd63f',river:'645237979b6c4abc8df32caafdc0a09c',ic:'1132322e76f9b9aa2170601e93ef171f',tb:'27ac17d11e656072365b346c5d48ea67',wy:'f225c9bd3bad2ad6cabce31b281fd34f',kr:'96c010d240b469c527e7e73cffede156',tw:'3a2c6b6effb1e0702696440ea5570979'};
for(const set of Object.keys(WANT)){
  const parts=[];X.TT.forEach((d,t)=>{if(d.set===set)parts.push(JSON.stringify(X.buildGeo(t).spots)+X.tileSVG(t))});
  const h=crypto.createHash('md5').update(parts.join('\n')).digest('hex');
  check(h===WANT[set],`set ${set} md5 ${h} want ${WANT[set]}`);
}
// tree / rise / way / look marks: every tile with the flag has its mark, centred on a free field (no road, town or hub)
for(const flag of ['tree','rise','way','look']){
  X.TT.forEach((d,t)=>{if(!d[flag])return;
    const g=X.buildGeo(t);const m=(g.marks||[]).find(z=>z.k===flag);
    check(!!m,`${d.id} has no ${flag} mark`);
    if(!m)return;
    const N=Math.round(Math.sqrt(g.lab.length));const L=g.lab[((m.y*N/100)|0)*N+((m.x*N/100)|0)];
    check(L===-1,`${d.id} ${flag} mark at ${m.x},${m.y} on road/town/hub (lab ${L})`);
  });
}
// the new drawings (school, tunnels, abbey): each shows in its own tiles' svg and not in a plain tile's svg
{const plain=X.TT.findIndex(d=>!d.school&&!d.tun&&!d.mona&&!d.mon);const ps=X.tileSVG(plain);
  const sc=X.TT.findIndex(d=>d.school===1),se=X.TT.findIndex(d=>d.school===2),tu=X.TT.findIndex(d=>d.tun===123),tu2=X.TT.findIndex(d=>d.tun===12),mo=X.TT.findIndex(d=>d.mona);
  check(sc>=0&&X.tileSVG(sc).includes('class="school"'),'school (west) drawing missing');
  check(se>=0&&X.tileSVG(se).includes('class="school"'),'school (east) drawing missing');
  check(tu>=0&&X.tileSVG(tu).includes('class="tun"'),'tunnel drawing missing');
  check(tu2>=0&&X.tileSVG(tu2).includes('class="tun"'),'tunnel (two roads) drawing missing');
  check(mo>=0&&X.tileSVG(mo).includes('class="abbey"'),'abbey drawing missing');
  check(!ps.includes('class="school"')&&!ps.includes('class="tun"')&&!ps.includes('class="abbey"'),'plain tile shows a new drawing');
  check(X.tileSVG(X.TT.findIndex(d=>d.mon&&!d.mona&&!d.school&&!d.tun)).includes('class="abbey"')===false,'priory shows abbey drawing');}
// the r2 river tiles: each builds with no drawing errors, its svg holds a river, and each follower spot of a field lies in that field
{let n=0;
  X.TT.forEach((d,t)=>{if(d.set!=='r2')return;n++;
    let g,svg;
    try{g=X.buildGeo(t);svg=X.tileSVG(t)}catch(e){check(false,`${d.id} threw ${e.message}`);return}
    check(g.err.length===0,`${d.id} drawing errors: ${g.err.join('; ')}`);
    check(svg.includes('stroke="#4d93c2"'),`${d.id} svg has no river`);
    const nF=d.C.length+d.R.length;
    d.F.forEach((f,k)=>{const p=g.spots[nF+k];const c=g.comp[cell(p[0],p[1])];
      check(c===g.fieldComp[k]&&c>=0,`${d.id} follower spot of field ${k} at ${p} is not in that field`)});
  });
  check(n>0,'no r2 tiles found');
}
// the fair tiles (set sl): each builds with no drawing errors, its svg holds the tent and the yellow ground; each follower spot of a field,
// a road and a town lies in its piece, and no spot lies on the yellow ground (a disc, or a band across the field)
{let n=0;
  X.TT.forEach((d,t)=>{if(d.set!=='sl')return;n++;
    let g,svg;
    try{g=X.buildGeo(t);svg=X.tileSVG(t)}catch(e){check(false,`${d.id} threw ${e.message}`);return}
    check(g.err.length===0,`${d.id} drawing errors: ${g.err.join('; ')}`);
    check(svg.includes('#c8372d')&&svg.includes('#f0c23c')&&svg.includes('#d9b64a'),`${d.id} svg has no tent or yellow ground`);
    check(!!g.fair,`${d.id} has no fair geometry`);
    if(!g.fair)return;
    const f=g.fair,onGround=p=>f.kind==='disc'?dist(p,[f.x,f.y])<=f.r:(p[0]>=f.band[0]&&p[0]<=f.band[2]&&p[1]>=f.band[1]&&p[1]<=f.band[3]);
    const nC=d.C.length,nR=d.R.length;
    d.F.forEach((_,k)=>{const p=g.spots[nC+nR+k];const c=g.comp[cell(p[0],p[1])];
      check(c===g.fieldComp[k]&&c>=0,`${d.id} follower spot of field ${k} at ${p} is not in that field`);
      check(!onGround(p),`${d.id} follower spot of field ${k} at ${p} is on the yellow ground`)});
    d.R.forEach((_,j)=>{const p=g.spots[nC+j];
      check(ctx.dLine(p[0],p[1],g.roads.find(R=>R.seg===nC+j).pts)<=6,`${d.id} road spot ${j} at ${p} is not on its road`);
      check(!onGround(p),`${d.id} road spot ${j} at ${p} is on the yellow ground`)});
    d.C.forEach((_,i)=>{const p=g.spots[i];
      check(g.towns.some(T=>T.seg===i&&ctx.inPoly(p[0],p[1],T.poly)),`${d.id} town spot ${i} at ${p} is not in its town`);
      check(!onGround(p),`${d.id} town spot ${i} at ${p} is on the yellow ground`)});
    // the roads that end in the middle end at the rim of the ground (no village dot there)
    if(f.kind==='disc')g.roads.forEach(R=>{const e=R.pts[R.pts.length-1];if(R.pts.length===2&&Math.abs(dist(R.pts[1],[f.x,f.y])-f.rim)<0.5)check(Math.abs(dist(e,[f.x,f.y])-f.rim)<0.5,`${d.id} road does not end at the fair rim`)});
  });
  check(n===12,`set sl has ${n} tiles, want 12`);
}
function cell(x,y){return Math.min(49,Math.max(0,Math.floor(y*50/100)))*50+Math.min(49,Math.max(0,Math.floor(x*50/100)))}
// the flag pictures (set da, be): the betting table lies on field with its disc clear of roads and towns; follower spots, trees and
// houses keep 15 from it; the hall tile has its hall, a town all round and the follower spot at [22,78]; the lily is on the flag tiles
{const old=[];X.TT.forEach((d,t)=>{if(d.set==='da'||d.set==='be'||d.set==='fm'||d.set==='r3')return;old.push(JSON.stringify(X.buildGeo(t).spots)+X.tileSVG(t))});
  const h=crypto.createHash('md5').update(old.join('\n')).digest('hex');check(h==='9d009134297a74f4cdb7eb73bedf7795',`non-flag tiles changed: md5 ${h}`);}
X.TT.forEach((d,t)=>{if(d.set!=='be')return;
  const g=X.buildGeo(t),svg=X.tileSVG(t);const b=g.bet;
  check(!!b&&svg.includes('class="bet"'),`${d.id} has no betting table`);if(!b)return;
  for(let a=0;a<360;a+=10)for(const r of [0,4,7,9.5]){const x=b.x+Math.cos(a*Math.PI/180)*r,y=b.y+Math.sin(a*Math.PI/180)*r;
    if(x<0||y<0||x>=100||y>=100)continue;check(g.lab[cell(x,y)]===-1,`${d.id} betting table point ${x.toFixed(1)},${y.toFixed(1)} is not on field`)}
  g.spots.forEach((p,i)=>check(dist(p,[b.x,b.y])>=15,`${d.id} follower spot ${i} only ${dist(p,[b.x,b.y]).toFixed(1)} from the betting table`));
  if(d.bet&&!BET_OK(d.id))check(false,`${d.id} betting table not set`);
});
function BET_OK(id){return ['BE_CcR','BE_CcRp','BE_CR','BE_RFR','BE_RR','BE_C','BE_CC','BE_RRR','BE_CCC','BE_CRF'].includes(id)}
{const h=X.TT.findIndex(d=>d.hall);check(h>=0,'no hall tile');if(h>=0){const g=X.buildGeo(h),svg=X.tileSVG(h);
  check(svg.includes('class="hall"'),'hall drawing missing');check(svg.includes('class="lily"'),'hall tile lily missing');
  check(g.spots[0][0]===22&&g.spots[0][1]===78,`hall follower spot at ${g.spots[0]}, want 22,78`);
  check(g.hall&&g.hall.x===50,'hall geometry missing');}}
for(const id of ['DA_RRRR','DA_RR']){const t=X.TT.findIndex(d=>d.id===id);const g=X.buildGeo(t),svg=X.tileSVG(t);
  check(svg.includes('class="church"'),`${id} church drawing missing`);check(svg.includes('class="lily"'),`${id} lily missing`);
  check(!svg.includes('class="abbey"'),`${id} shows the priory/abbey picture`);
  check(g.mon&&g.mon.r===13,`${id} priory radius changed`);}
console.log(fail?`geo-exp-test: ${fail} failure(s)`:'geo-exp-test: ok');
process.exitCode=fail?1:0;
