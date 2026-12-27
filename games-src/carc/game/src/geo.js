// ---------- tile geometry: every tile is drawn from its feature data (no pictures). Units 0..100, north at y=0. ----------
// Local segment order (shared with the engine): towns, roads, fields, then the priory or the garden (the garden counts only when the abbots play).
function tileSegs(t){const d=TT[t],o=[];
  if(d.pair){const a=tileSegs(d.pair[0]),n=a.length,b=tileSegs(d.pair[1]),sq=s=>{const q={...s};delete q.dg;delete q.dh;return q};   // two half tiles: the second one is turned twice, the long side is inside now
    return a.map(sq).concat(b.map(s=>({...sq(s),...(s.e?{e:s.e.map(e=>(e+2)%4)}:{}),...(s.h?{h:s.h.map(h=>(h+4)%8),ac:s.ac.map(c=>c+n)}:{})})))}

  for(const c of d.C)o.push({ty:'C',e:c.e,p:c.p||0,g:c.g||null,cat:c.cat||0,...(c.dg?{dg:1}:{})});
  for(const r of d.R)o.push({ty:'R',e:r.e,inn:r.inn||0,...(r.dg?{dg:1}:{}),...(r.p?{p:r.p}:{})});
  for(const f of d.F)o.push({ty:'F',h:f.h,ac:f.ac.slice(),inner:f.in||0,...(f.dh?{dh:f.dh}:{})});
  if(d.mon)o.push({ty:'M'});if(d.gar)o.push({ty:'G'});if(d.br)o.push({ty:'R',e:d.br,inn:0,br:1});return o}
const GEO={};
const GRID=50;// raster cells per side (2 units each)
function rotP(p,k){let x=p[0],y=p[1];for(let i=0;i<((k%4)+4)%4;i++){const nx=100-y,ny=x;x=nx;y=ny}return [x,y]}
function quad(a,c,b,n){const o=[];n=n||14;for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return o}
const MID=[[50,0],[100,50],[50,100],[0,50]];
// shapes for a town segment, by which sides it covers
function townShape(sides,ctx){const s=sides.slice().sort();const n=s.length;let poly,wall,k=0;
  if(n===4){poly=[[0,0],[100,0],[100,100],[0,100]];wall=[]}
  else if(n===1){k=s[0];const d=ctx.capD;wall=quad([100,0],[50,2*d],[0,0]);poly=[[0,0]].concat(wall)}
  else if(n===3){const m=[0,1,2,3].find(x=>!s.includes(x));k=(m+2)%4;const d=ctx.c3D;wall=quad([100,100],[50,100-2*d],[0,100]);poly=[[0,0],[100,0]].concat(wall)}
  else if((s[1]-s[0])===2){k=s[0]===1?0:1;// canonical W–E band
    const t=ctx.bandT,b=ctx.bandB;const top=quad([0,0],[50,2*t],[100,0]),bot=quad([100,100],[50,100-2*(100-b)],[0,100]);poly=top.concat(bot);wall=[top,bot]}
  else{// adjacent pair: canonical N+W (sides 0,3); rotate so that {k,k+3}
    k=[0,1,2,3].find(q=>s.includes(q)&&s.includes((q+3)%4));const c=ctx.cornerC;wall=quad([0,100],[c,c],[100,0]);poly=[[100,0],[0,0]].concat(wall)}
  const R=pts=>pts.map(p=>rotP(p,k));const walls=(Array.isArray(wall[0])&&Array.isArray(wall[0][0]))?wall.map(R):[R(wall)];return {poly:R(poly),walls:walls.filter(w=>w.length)}}
// ---------- raster helpers (pure JS so the node tests use the same shapes as the page) ----------
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function dSeg(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1];const L=dx*dx+dy*dy;let t=L?((x-a[0])*dx+(y-a[1])*dy)/L:0;t=Math.max(0,Math.min(1,t));const px=a[0]+t*dx-x,py=a[1]+t*dy-y;return Math.sqrt(px*px+py*py)}
function dLine(x,y,pts){let m=1e9;for(let i=1;i<pts.length;i++)m=Math.min(m,dSeg(x,y,pts[i-1],pts[i]));return m}
function lineLen(pts){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return L}
function along(pts,f){const L=lineLen(pts)*f;let acc=0;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(acc+l>=L){const t=l?(L-acc)/l:0;return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t]}acc+=l}return pts[pts.length-1].slice()}
// per-tile tweaks where the drawing needs an extra hedge or wall to split fields the way the tile does
// ---------- half tiles (switch hf): drawn in the triangle north-east, north-west, south-west; the long side is cut off with a clip ----------
// town outlines by the sides they cover (n north, w west, d the long side), roads by their two ends
const HTOWN={n:[[0,0],[50,46],[100,0]],w:[[0,100],[46,50],[0,0]],nw:[[0,100],[37,37],[100,0]],d:[[0,100],[24,24],[100,0]],wd:[[0,0],[50,66],[100,0]]};
const HALFG={HF_a:{r:[[[0,50],[14,50],[27,36]]],end:[['farm',30,34]],f:[[52,16]]},HF_b:{m:[30,32],f:[[74,10]]},HF_c:{t:['w'],r:[[[50,0],[52,34],[21,48]]],f:[[24,13],[63,22]]},
  HF_d:{r:[[[0,50],[10,50],[20,47]],[[50,0],[50,10],[52,20]]],end:[['farm',24,46],['wood',54,24]],f:[[22,20]]},HF_e:{t:['n'],r:[[[0,50],[42,54],[48,21]]],f:[[14,26],[20,66]]},
  HF_f:{r:[[[0,50],[40,44],[50,0]]],f:[[16,20],[66,18]]},HF_g:{t:['w'],f:[[52,20]]},HF_h:{t:['nw'],f:[[47,48]]},HF_i:{t:['w'],r:[[[50,0],[50,12],[54,22]]],end:[['farm',56,24]],f:[[33,28]]},
  HF_j:{t:['n'],f:[[22,58]],wood:[28,42]},HF_k:{t:['n'],r:[[[0,50],[10,50],[22,50]]],end:[['wood',26,50]],f:[[13,72]]},HF_l:{t:['n','w'],f:[[43,43]]},
  HF_m:{t:['w'],r:[[[50,0],[44,30],[50,50]]],f:[[33,18],[70,15]]},HF_n:{r:[[[50,0],[60,30],[50,50]]],f:[[13,16],[74,14]],mk:['hill',28,44]},HF_o:{t:['nw'],f:[[47,48]]},
  HF_p:{r:[[[50,0],[50,12],[60,18]]],end:[['farm',64,19]],f:[[14,70]],mk:['vin',28,32]},HF_q:{t:['d'],f:[[18,20]]},HF_r:{r:[[[0,50],[30,26],[50,50]]],f:[[62,18],[18,66]],sheep:[26,17]},
  HF_s:{t:['w'],r:[[[50,50],[40,44],[23,50]]],f:[[50,18],[25,68]]},HF_t:{t:['n'],r:[[[0,50],[30,46],[50,50]]],f:[[14,28],[18,68]]},HF_u:{t:['wd'],r:[[[50,0],[50,14],[50,33]]],f:[[27,13],[73,13]]},
  HF_v:{t:['n'],r:[[[50,50],[54,38],[50,23]]],f:[[22,48],[67,27]]},HF_w:{f:[[66,14]],mk:['sign',27,28,'a']},HF_x:{t:['all'],f:[]}};
const HSPOT={n:[50,11],w:[11,50],nw:[20,20],d:[45,45],wd:[17,62],all:[34,34]};
function halfGeo(t){const d=TT[t],H=HALFG[d.id],g={half:1,towns:[],roads:[],rivers:[],ponds:[],islets:[],hubs:[],hedges:[],inns:[],marks:[],mon:null,err:[],adjWarn:[],end:H.end||[],wood:H.wood,sheep:H.sheep};
  (H.t||[]).forEach((k,i)=>{const w=k==='all'?[]:quad(...HTOWN[k]),poly=k==='all'?[[0,0],[100,0],[0,100]]:k==='wd'?w.concat([[0,100]]):k==='nw'?[[0,0]].concat(w):w;g.towns.push({seg:i,poly,walls:w.length?[w]:[]})});
  (H.r||[]).forEach((p,j)=>g.roads.push({seg:d.C.length+j,pts:quad(p[0],p[1],p[2],16),inn:0}));
  if(H.m)g.mon={x:H.m[0],y:H.m[1],r:10};if(H.mk)g.marks.push({k:H.mk[0],x:H.mk[1],y:H.mk[2],v:H.mk[3]});
  g.spots=(H.t||[]).map(k=>HSPOT[k]).concat(g.roads.map(R=>along(R.pts,.45)),H.f,H.m?[H.m]:[]);
  const N=GRID;g.lab=new Int16Array(N*N).fill(-4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*2,y=(j+.5)*2;if(x+y>96)continue;const T=g.towns.find(T=>inPoly(x,y,T.poly));g.lab[j*N+i]=T?T.seg:-1}
  return g}
// two halves in one square: the spots of both, the second one turned twice
function pairGeo(t){const [a,b]=TT[t].pair.map(buildGeo);return {pair:1,towns:[],roads:[],rivers:[],ponds:[],hubs:[],hedges:[],inns:[],marks:[],mon:null,err:[],adjWarn:[],spots:a.spots.concat(b.spots.map(p=>rotP(p,2)))}}
function halfSVG(t){const d=TT[t],g=buildGeo(t),id='hfc'+(halfSVG.n=(halfSVG.n||0)+1);let s=`<clipPath id="${id}"><path d="M0 0H100L0 100Z"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="100" fill="${TX('field',PAL.field)}"/>`;
  s+=TEXSET.field?'<rect width="100" height="100" fill="#c9d67c" opacity=".38"/>':`<path d="M0 22H100M0 46H100M0 70H100M0 94H100" stroke="${PAL.field2}" stroke-width="6" opacity=".45"/>`;
  const tree=(x,y,r)=>`<ellipse cx="${x+1.5}" cy="${y+r*.9}" rx="${r+1}" ry="${r*.5}" fill="#1c2a0e" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="#3f6b22"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.55}" fill="#5c8f33"/>`,wood=(x,y)=>tree(x-5,y+2,5)+tree(x+5,y+3,4.5)+tree(x,y-4,5);
  for(const T of g.towns){s+=`<path d="${polyD(T.poly)}" fill="${TX('town',PAL.town)}"/><path d="${polyD(T.poly)}" fill="#f3d9a6" opacity=".42"/>`+townRoofs(t,g,d,T,T.seg);
    for(const w of T.walls)s+=`<path d="${lineD(w)}" stroke="${TX('wall',PAL.townEdge)}" stroke-width="${TEXSET.wall?5.5:4}" fill="none"/>`}
  for(const R of g.roads)s+=`<path d="${lineD(R.pts)}" stroke="${PAL.roadEdge}" stroke-width="${TEXSET.road?13:10}" fill="none"/><path d="${lineD(R.pts)}" stroke="${TX('road',PAL.road)}" stroke-width="${TEXSET.road?9.5:7}" fill="none"/>`;
  for(const [k,x,y] of g.end)s+=k==='wood'?wood(x,y):roof(x,y,14,10,0,ROOFS[0])+roof(x+7,y+5,9,7,90,ROOFS[1]);if(g.wood)s+=wood(...g.wood);
  if(g.sheep)for(const [a,b] of [[-6,0],[5,-3],[3,6]])s+=`<ellipse cx="${g.sheep[0]+a}" cy="${g.sheep[1]+b}" rx="4.6" ry="3.4" fill="#f6f1e4" stroke="#6b5a45" stroke-width=".8"/><circle cx="${g.sheep[0]+a-4.4}" cy="${g.sheep[1]+b-.6}" r="1.8" fill="#4a3a2c"/>`;
  if(g.mon)s+=`<circle cx="${g.mon.x}" cy="${g.mon.y}" r="19" fill="${TX('mon','#d8e3a8')}" stroke="#8d7a55" stroke-width="2"/>${roof(g.mon.x,g.mon.y,30,11,90,['#6f86a6','#4d6484'])}${roof(g.mon.x,g.mon.y-3,25,10,0,['#6f86a6','#4d6484'])}`;
  d.C.forEach((c,i)=>{if(c.p){const [x,y]=g.spots[i];s+=`<g transform="rotate(${-90*TXR} ${x+17} ${y-11})"><path d="M${x+11} ${y-17}h13v9l-6.5 5l-6.5-5z" fill="#23509f" stroke="#ffd76a" stroke-width="1.8"/><path d="M${x+17.5} ${y-15}v8M${x+14} ${y-12}h7" stroke="#ffd76a" stroke-width="1.7"/></g>`}});
  for(const M of g.marks)s+=`<g transform="rotate(${-90*TXR} ${M.x} ${M.y})">${markSVG(M.k,M.x,M.y,M.v)}</g>`;
  return s+'</g><path d="M100 0L0 100" stroke="#4a3218" stroke-width="1.6"/>'}
function Qd0(a,c,b){return quad(a,c,b,14)}
const GEO_FIX={
  TL_t02:{pts:{0:Qd0([0,50],[46,50],[42,20]),1:Qd0([50,100],[50,56],[80,46])}},TL_t07:{hub:true},TL_t08:{hub:true},TL_t09:{hub:true},TL_t10:{hub:true},
  IC_CRCR:{hub:true,hedges:[[[50,22],[50,78]]]},
  IC_Cx:{hedges:[[[64,18],[100,100]]]},
  TB_CcRRx_c:{hedges:[[[47,47],[100,100]]]},
  TB_CcRx_w:{hedges:[[[36,59],[100,100]]]},
  TB_RCcx_g:{hedges:[[[59,36],[100,100]]]},
  TB_CcCc_w:{cornerC:[38,38]},
  TB_CCc_c:{bandB:64},TB_CCc_w:{bandB:64},
  WY_CcFF_l:{hedges:[[[53,47],[0,100]]]},KR_CcRR:{hedges:[[[53,47],[0,100]]]},TW_CcRF:{hedges:[[[53,47],[0,100]]]},TW_CRr:{ctrl:{0:[50,6]}},
  KR_CcCc:{bandT:41,bandB:59},WY_CcCc_l:{cornerC:[38,38]},
   WY_C_v:{mark:[24,52]},WY_CC_v:{mark:[26,46]},WY_F_v:{mark:[50,26]},WY_Rr_v:{mark:[30,24]},WY_RFr_v:{mark:[24,24]},WY_C_w:{mark:[20,56]},WY_RrC_w:{mark:[84,78]},WY_RrC_g:{mark:[84,78]},WY_CRr_w:{mark:[18,78]},WY_CRr_g:{mark:[18,78]},WY_CRcR_w:{mark:[86,80]},WY_CcRr_g:{mark:[72,50]},TW_C:{mark:[78,60]},TW_RrC:{mark:[82,78]},TW_CC:{mark:[18,82]},TW_Cc:{mark:[18,46]},   // marks placed by hand
};
const Qd=(a,c,b)=>quad(a,c,b,14);Object.assign(GEO_FIX,{
    FE_CRCR:{hedges:[[[50,24],[50,76]]],pts:{0:[[100,50],[50,50]],1:[[0,50],[50,50]]}},// the roads run straight through; the hedge splits the field north and south of the towns
    C2_CC_s:{hedges:[[[50,24],[50,76]]]},// the sign lies between the towns; the hedge splits the fields east and west of it
   AB_CcCcp:{bandT:41,bandB:59},
   AB_CcCp:{poly:{1:[Qd([100,0],[70,41],[16,41]),Qd([16,59],[70,59],[100,100])]}},
   AB_Cp:{poly:{0:[Qd([100,0],[62,50],[100,100]),Qd([100,100],[50,62],[0,100]),Qd([0,100],[38,50],[0,0])]}},
   AB_CCRR:{pts:{0:Qd([0,50],[46,50],[42,20]),1:Qd([50,100],[50,56],[80,46])}},
   AB_CRr:{pts:{0:Qd([0,50],[30,50],[46,24]).concat(Qd([46,24],[58,42],[50,100]))}},
   AB_CrR:{pts:{0:Qd([100,50],[70,50],[54,24]).concat(Qd([54,24],[42,42],[50,100]))}},
   SP_CCCR:{pts:{0:Qd([0,50],[50,46],[52,82])}},
   SP_CFRFx:{poly:{0:[Qd([100,0],[72,45],[100,100]),Qd([100,100],[45,58],[0,0])]},pts:{0:[[50,100],[50,57]]}},
    SP_RFrM:{pts:{0:Qd([0,50],[50,100],[100,50])}},
    SP_CFR_b:{pts:{0:[[50,100],[50,66]]}},
    HI_CfCf_v:{mark:[62,15],hedges:[[[24,50],[76,50]]]},HI_CRc_v:{mark:[74,20],pts:{0:[[100,50],[20,50]]}},
    SL_Ce:{shape:{0:{poly:Qd([0,0],[50,38],[100,0]).concat(Qd([100,100],[18,92],[0,0])),walls:[Qd([0,0],[50,38],[100,0]),Qd([100,100],[18,92],[0,0])]}}},
    HI_CcSp_v:{mark:[19,32],shape:{0:{poly:[[0,0],[100,0],[100,50]].concat(Qd([100,50],[50,30],[0,0])),walls:[Qd([100,50],[50,30],[0,0])]},1:{poly:[[100,50],[100,100],[0,100]].concat(Qd([0,100],[50,70],[100,50])),walls:[Qd([100,50],[50,70],[0,100])]}}},
    HI_FcSp_v:{mark:[64,14],hedges:[[[88,50],[102,50]]],shape:{0:{poly:Qd([0,0],[60,30],[100,50]).concat(Qd([100,50],[60,70],[0,100])),walls:[Qd([0,0],[60,30],[100,50]),Qd([100,50],[60,70],[0,100])]}}},
    HI_RxR_h:{mark:[78,76],hub:true},
    HI_RrC_h:{mark:[76,78]},HI_C_h:{mark:[76,66]},HI_Cc_h:{mark:[18,56]},HI_CFc_h:{mark:[74,54]},HI_RFR_h:{mark:[78,30]},HI_RRR_h:{mark:[78,30]},HI_CcRr_h:{mark:[31,90]},HI_F_v:{mark:[24,24]},HI_C_v:{mark:[78,52]},HI_Rr_v:{mark:[24,24]},HI_CRR_v:{mark:[20,74]},
    PL_CCRR:{pts:{0:Qd([50,0],[50,42],[80,46]),1:Qd([0,50],[42,50],[46,80])}},SK_Ccc:{mark:[76,91]},C2_RRRr_c:{pts:{2:Qd([50,100],[42,58],[0,50])},hedges:[[[40,60],[32,68]]]},C2_RRr_c:{pts:{1:Qd([50,100],[42,58],[0,50])},hedges:[[[40,60],[32,68]]]},MG_CCCR:{pts:{0:[[50,100],[54,66],[80,52]]}},MG_CRcR:{mark:[50,66]},
    CI_t04:{hedges:[[[50,23],[50,36]]]},CI_t19:{hedges:[[[50,23],[50,36]]]},CI_t06:{cornerC:[19]},CI_t07:{hedges:[[[40,40],[10,10]]]},SP_t07:{spotF:{0:.16}},LO_t09:{hedges:[[[24,50],[76,50]]]},LO_t12:{hedges:[[[24,50],[76,50]]]},
    R2_t09:{shape:{0:{poly:[[0,0],[16,34],[18,49.6],[82,49.6],[84,34],[100,0],[100,100],[84,66],[82,50.4],[18,50.4],[16,66],[0,100]],walls:[[[0,0],[16,34],[18,46],[18,54],[16,66],[0,100]],[[100,0],[84,34],[82,46],[82,54],[84,66],[100,100]],[[18,46],[82,46]],[[18,54],[82,54]]]}}},
    GH_t54:{pts:{0:[[50,0],[50,20]]}},TR_t03:{hub:1},TR_t05:{hub:1},TR_t06:{hub:1},
    FE_t05:{pts:{0:[[50,100],[50,66]]}},HI_t11:{pts:{1:[[50,100],[50,68]]}},
    HI_t05:{mark:[30,72],hedges:[[[50,28],[50,102]]]},
    CI_Cc:{cornerC:[19]},CI_CcR:{cornerC:[19],hedges:[[[60,40],[68,32]]]},CI_CFc:{hedges:[[[50,23],[50,36]],[[50,64],[50,77]]]},CI_CFR:{hedges:[[[50,23],[50,36]]]},CI_CRR:{hedges:[[[50,23],[50,36]]]},CI_CRFR:{hedges:[[[50,23],[50,36]]]}});// circus: the corner town is pulled in so its wall clears the ring
const EDGE_HALF=[[25,1],[75,1],[99,25],[99,75],[75,99],[25,99],[1,75],[1,25]];
// the garden lies in a field, as far as it can from the follower spots, so that both circles can be tapped
function gardenSpot(g,segs){const N=GRID,own=q=>g.lab[q]===-1;let best=[50,50],bv=-1e9;
  for(let j=5;j<N-5;j++)for(let i=5;i<N-5;i++){if(!own(j*N+i))continue;let room=0;for(let k=0;k<12;k++){const a=k*Math.PI/6;if(own(Math.round(j+Math.sin(a)*4)*N+Math.round(i+Math.cos(a)*5)))room++}
    const x=(i+.5)*100/N,y=(j+.5)*100/N;let far=99;g.spots.forEach((p,l)=>{if(segs[l]&&segs[l].ty!=='G')far=Math.min(far,Math.hypot(p[0]-x,p[1]-y))});const v=room*4+Math.min(34,far)-Math.max(0,20-Math.min(x,y,100-x,100-y))*1.5;if(v>bv){bv=v;best=[x,y]}}return best}
// a mark (vol, wyr, gate, lady, base) goes where a circle of radius rad lies inside its own cells as far as possible, away from the follower spots
function cellAt(x,y){return Math.min(GRID-1,Math.max(0,Math.floor(y*GRID/100)))*GRID+Math.min(GRID-1,Math.max(0,Math.floor(x*GRID/100)))}
function roomAt(own,x,y,rad){let r=0;for(let k=0;k<12;k++){const a=k*Math.PI/6;if(own(cellAt(x+Math.cos(a)*rad,y+Math.sin(a)*rad)))r++}return r}
// the four enlarged marks (x1.35): the middle of the picture (cx,cy from the drawn anchor) and half sizes (hw,hh) before scaling
const MARK_BOX={tree:[1,-3.5,11,14.5],rise:[.5,1.75,9.5,11.75],way:[1.5,2.25,7.5,10.25],look:[1.5,.25,9.5,13.25]};
// a mark's middle goes on a free field spot where the whole picture (scaled, 4 units inside the tile) lies on field, not on a road, town or hub
function markBox(g,own,k,avoid){const N=GRID,cs=100/N,[,,hw,hh]=MARK_BOX[k],ex=1.35*(hw+1),ey=1.35*(hh+1);
  const cover=(x,y)=>{let n=0,t=0;for(let px=x-ex;px<=x+ex+1e-6;px+=2)for(let py=y-ey;py<=y+ey+1e-6;py+=2){t++;if(own(cellAt(px,py)))n++}return n/t};
  let best=null,bv=-1e9;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!own(j*N+i))continue;const x=(i+.5)*cs,y=(j+.5)*cs;if(x-ex<4||y-ey<4||x+ex>96||y+ey>96)continue;
    const f=cover(x,y);const room=roomAt(own,x,y,12);let far=99;for(const p of g.spots)far=Math.min(far,Math.hypot(p[0]-x,p[1]-y));for(const p of avoid)far=Math.min(far,Math.hypot(p[0]-x,p[1]-y));
    const v=(f>=1?1000:f*100)+room*6+Math.min(far,24)*3+(far>=24?30:0);if(v>bv){bv=v;best=[x,y]}}
  return best||[50,50]}
function markSpot(g,own,rad,avoid){const N=GRID,cs=100/N;let best=[50,50],bv=-1e9;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!own(j*N+i))continue;const x=(i+.5)*cs,y=(j+.5)*cs;if(x<rad+4||y<rad+4||x>100-rad-4||y>100-rad-4)continue;
    const room=roomAt(own,x,y,rad);let far=99;for(const p of g.spots)far=Math.min(far,Math.hypot(p[0]-x,p[1]-y));for(const p of avoid)far=Math.min(far,Math.hypot(p[0]-x,p[1]-y));
    const v=room*6+Math.min(far,24)*3+(far>=24?30:0);if(v>bv){bv=v;best=[x,y]}}
  return best}
const SIGN_MID=['CS_CR_f','C2_CR_f','C2_CRR_f','C2_RRRr_c','C2_RRr_c','C2_CC_s','C2_CcCc_s'];// the sign lies in the middle of these tiles: the roads end at its rim
function ringOf(d){if(d.cir)return{x:50,y:50,r:17,kind:'cir'};if(d.acr)return{x:50,y:50,r:12,kind:'acr'};if(d.lakef)return{x:50,y:50,r:13,kind:'lake'};if(d.sign&&SIGN_MID.includes(d.id))return{x:50,y:50,r:15,kind:'sign',s:d.sign};return null}
// the fair (set sl): a round trampled yellow ground with a tent in the middle (kind 'disc'), or a yellow band across the field (kind 'band': SL_L, SL_CC)
const FAIR_C={SL_Ce:[56,58],SL_RRr:[44.3,44.3],SL_RrR:[44.3,55.7]};// the fair steps 8 units away from the bend of these two tiles
function fairOf(d){if(!d.fair)return null;
  if(d.id==='SL_L')return{kind:'band',x:76,y:50,r:17,rim:17,band:[0,46,100,54]};
  if(d.id==='SL_CC')return{kind:'band',x:50,y:50,r:17,rim:17,band:[46,0,54,100]};
  const c=FAIR_C[d.id]||[50,50];return{kind:'disc',x:c[0],y:c[1],r:17,rim:d.id==='SL_RRRR'?24:17}}
const inBand=(x,y,b)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
const BET_AT={BE_t01:[30,46],BE_t02:[24,48],BE_t03:[82,82],BE_t04:[82,18],BE_t05:[70,46],BE_t06:[22,22],BE_t07:[22,22],BE_t08:[22,22],BE_t09:[78,22],BE_t10:[22,78]};// the betting table's middle on each BE_ tile (a field, off roads and towns)
const betFree=(x,y,b)=>!b||Math.hypot(x-b.x,y-b.y)>=15;// follower spots, houses and trees keep 15 from the betting table
const fairFree=(x,y,f)=>!f||(f.kind==='disc'?Math.hypot(x-f.x,y-f.y)>=20:!(x>=f.band[0]-4&&x<=f.band[2]+4&&y>=f.band[1]-4&&y<=f.band[3]+4));// keeps follower spots and houses off the fair
const rimTo=(A,f)=>{const dx=A[0]-f.x,dy=A[1]-f.y,L=Math.hypot(dx,dy)||1;return [f.x+dx/L*f.rim,f.y+dy/L*f.rim]};// a road from the edge ends at the rim of the fair's ground
let FOGD=0;
const fogPoly=(s,q)=>townShape(s,{capD:q,c3D:Math.max(1,62-q),bandT:Math.max(1,62-q),bandB:Math.min(99,38+q),cornerC:q*1.25}).poly;   // the outline of the fog on the sides s, q deep
const RUIN={GH_00:[100,100],GH_10:[0,100],GH_01:[100,0],GH_11:[0,0]};   // the ruin in the middle of the large start tile: a quarter on each square
function buildGeo(t){if(GEO[t])return GEO[t];const d=TT[t];if(d.half||d.pair)return GEO[t]=d.half?halfGeo(t):pairGeo(t);
  if(d.stub||d.back)return GEO[t]={towns:[],roads:[],rivers:[],ponds:[],hubs:[],hedges:[],inns:[],marks:[],mon:null,err:[],adjWarn:[],spots:d.back?[]:[[50,18]]};
  // a foggy tile: the fog is drawn as deep as it must be to part the fields the way the tile does
  if(d.fog&&!FOGD){let b=null;for(const q of [30,36,42,48,54,60,66]){FOGD=q;delete GEO[t];const g=buildGeo(t);if(!b||g.err.length<b.err.length)b=g;if(!b.err.length)break}FOGD=0;return GEO[t]=b}
  // a bridged tile: the geometry of its base tile, one more follower spot on the bridge (its road is the last segment)
  if(d.br){const b=buildGeo(d.base0),a=d.br[0];return GEO[t]=Object.assign({},b,{bridge:{a},spots:b.spots.slice(0,tileSegs(t).length-1).concat([a===0?[50,70]:[70,50]])})}
  const segs=tileSegs(t),fix=GEO_FIX[d.id]||{};
  const nC=d.C.length,nR=d.R.length,nF=d.F.length;const ctx={capD:nC>1?24:26,c3D:30,bandT:32,bandB:68,cornerC:45};if(fix.bandB)ctx.bandB=fix.bandB;if(fix.bandT)ctx.bandT=fix.bandT;
  const g={towns:[],roads:[],rivers:[],ponds:[],islets:[],hubs:[],ring:ringOf(d),fair:fairOf(d),hedges:(fix.hedges||[]).map(h=>h.map(p=>p.slice())),mon:null,inns:[],spots:[],deco:{}};
  if(d.bet)g.bet={x:BET_AT[d.id][0],y:BET_AT[d.id][1]};if(d.hall||d.arc||d.yr&&d.C.length&&d.C[0].e.length>2)g.hall={x:50,y:50};
  d.C.forEach((c,i)=>{const cc=Object.assign({},ctx);if(fix.cornerC)cc.cornerC=fix.cornerC[i]!=null?fix.cornerC[i]:ctx.cornerC;
         if(fix.shape&&fix.shape[i]){g.towns.push({seg:i,poly:fix.shape[i].poly,walls:fix.shape[i].walls});return}
     if(fix.poly&&fix.poly[i]){const walls=fix.poly[i];g.towns.push({seg:i,poly:walls.flat(),walls});return}
    const sh=townShape(c.e,cc);g.towns.push({seg:i,poly:sh.poly,walls:sh.walls})});
  if(d.over===1)g.towns.reverse();// town 1 wins the middle and is drawn last
  // rivers
  for(const v of d.V){if(v.length===2){const [a,b]=v;const A=MID[a],B=MID[b];g.rivers.push((a+2)%4===b?[A,B]:quad(A,[50+(A[0]+B[0]-100)*.1,50+(A[1]+B[1]-100)*.1],B,16))}
    else if(d.set==='r2'&&v.length===3){for(const s of v)g.rivers.push([MID[s],[50,50]]);g.islets.push({x:50,y:50,r:7})}// fork: three arms meet round a rock island
    else{const A=MID[v[0]],pc=d.set==='r2'&&d.rend?[50,42]:[50,50],pr=d.set==='r2'&&d.rend?16:d.set==='r2'&&d.lake?22:d.spring?12:17;g.rivers.push([A,pc]);g.ponds.push({x:pc[0],y:pc[1],r:pr,kind:d.spring?'spring':'lake'})}}
  if(d.fog)g.fog=fogPoly(d.fog,FOGD);if(d.ruin)g.ruin=RUIN[d.id];
  const riverThroughCentre=d.V.some(v=>v.length===2);
  if(d.mon){let m=[50,50];if(riverThroughCentre){const v=d.V[0];const free=[0,1,2,3].filter(s=>!v.includes(s)&&d.e[s]==='F');const s=free.length?free[0]:0;m=[50+(MID[s][0]-50)*.5,50+(MID[s][1]-50)*.5]}g.mon={x:m[0],y:m[1],r:13}}
  if(d.side)g.mon={x:50,y:32,r:13};
  if(d.min&&d.e[1]==='C'&&d.e[3]==='C')g.mon={x:68,y:50,r:11};else if(d.min)g.mon={x:66,y:34,r:13};
  if(g.fair&&d.id==='SL_L')g.mon={x:30,y:30,r:13};// the priory stands left of the fair's band
  const ends=d.R.filter(r=>r.e.length===1).length;const hasTown=nC>0;
  const hubNeeded=!d.ruin&&!g.ring&&!g.fair&&(fix.hub||(!d.mon&&(ends>=3||(ends>=1&&!hasTown))));  if(hubNeeded&&!d.baz)g.hubs.push({x:50,y:50,r:ends>=3?9:8});// the bazaar covers the hub
  const inTown=(x,y)=>g.towns.some(T=>inPoly(x,y,T.poly));
  d.R.forEach((r,j)=>{const seg=nC+j;let pts,branch=null,spotF=null;
     if(d.ruin){const A=MID[r.e[0]],B=g.ruin;g.roads.push({seg,pts:quad(A,[50,50],[B[0]+(50-B[0])*.5,B[1]+(50-B[1])*.5],16),inn:0});return}
     if(g.ring&&!(fix.pts&&fix.pts[j])){}// circus roads are set below
     else if(fix.pts&&fix.pts[j])pts=fix.pts[j];
    else if(r.e.length===2){const [a,b]=r.e;const A=MID[a],B=MID[b];pts=fix.ctrl&&fix.ctrl[j]?quad(A,fix.ctrl[j],B,16):(a+2)%4===b?[A,B]:quad(A,[50+(A[0]+B[0]-100)*.1,50+(A[1]+B[1]-100)*.1],B,16)}
    else if(r.e.length>2){const [e0,e1,e2,e3]=r.e.slice().sort((a,b)=>a-b);pts=[MID[e0],[50,50],MID[e2]];branch=e3==null?[MID[e1],[50,50]]:[MID[e1],[50,50],MID[e3]];spotF=.25}
    else{const A=MID[r.e[0]];
      if(g.fair)pts=[A,rimTo(A,g.fair)];// a road to the fair ends at the edge of its yellow ground
      else if(g.mon)pts=[A,[g.mon.x+(A[0]-g.mon.x)*.25,g.mon.y+(A[1]-g.mon.y)*.25]];
      else if(hubNeeded)pts=[A,[50,50]];
      else{// walk toward the centre until a town wall is met; else bend to the nearest wall
        let aim=[50,50];if(ends>=2&&g.towns.length){const T=g.towns[0].poly;let cx=0,cy=0;for(const p of T){cx+=p[0];cy+=p[1]}cx=cx/T.length-50;cy=cy/T.length-50;const dx=50-A[0],dy=50-A[1],L=Math.hypot(dx,dy);const ux=dx/L,uy=dy/L;const dot=cx*ux+cy*uy;let px=cx-dot*ux,py=cy-dot*uy;const pl=Math.hypot(px,py)||1;aim=[50+px/pl*12,50+py/pl*12]}
        let hit=null;for(let f=0;f<=1.001;f+=.02){const x=A[0]+(aim[0]-A[0])*f,y=A[1]+(aim[1]-A[1])*f;if(inTown(x,y)){hit=[x,y];break}}
        if(hit){const f2=[A[0]+(hit[0]-A[0])*1.04,A[1]+(hit[1]-A[1])*1.04];pts=[A,f2]}
        else{let best=null,bd=1e9;for(const T of g.towns)for(const w of T.walls)for(const p of w){const dd=Math.hypot(p[0]-50,p[1]-50);if(dd<bd){bd=dd;best=p}}
          const tgt=[best[0]+(50-best[0])*-.06,best[1]+(50-best[1])*-.06];pts=quad(A,[A[0]+(50-A[0])*.6,A[1]+(50-A[1])*.6],tgt,16)}}}
    let extra=null;if(g.ring&&!(fix.pts&&fix.pts[j])){// on a circus tile every road ends at the rim of the ring
      const rim=A=>{const dx=50-A[0],dy=50-A[1],L=Math.hypot(dx,dy),k=(L-g.ring.r)/L;return [A[0]+dx*k,A[1]+dy*k]};const pcs=r.e.map(e=>{const A=MID[e];return [A,rim(A)]});pts=pcs[0];extra=pcs.slice(1);branch=null;spotF=null}
    if(fix.spotF&&fix.spotF[j]!=null)spotF=fix.spotF[j];
    const R={seg,pts,inn:r.inn||0,branch,spotF,extra};
    if(d.halft){R.pts=[[100,50],[56,50]];R.stub2=[[0,50],[17,50]];R.spotF=.2}
    else if(d.tunnel&&r.e.length===2){const mv=P=>{const dx=50-P[0],dy=50-P[1],L=Math.hypot(dx,dy);return [P[0]+dx/L*17,P[1]+dy/L*17]};const A=MID[r.e[0]],B=MID[r.e[1]];R.pts=[A,mv(A)];R.stub2=[B,mv(B)];R.tunnel=true}
    g.roads.push(R)});
  // drawing-only overlays (school, tunnels, abbey): the raster and the follower spots below keep the plain roads and the priory place
  if(d.school){const box=d.school===1?[62,34,100,66]:[0,34,38,66];const cl=A=>[Math.min(Math.max(A[0],box[0]),box[2]),Math.min(Math.max(A[1],box[1]),box[3])];
    d.R.forEach((r,j)=>{const A=MID[r.e[0]];g.roads[j].draw=[A,cl(A)]});g.school={box,tower:d.school===1};g.noHub=true}
  const tunS=d.tun?String(d.tun).split('').map(Number):[];
  if(tunS.length){d.R.forEach((r,j)=>{if(r.e.length!==1||!tunS.includes(r.e[0]))return;const A=MID[r.e[0]],dx=50-A[0],dy=50-A[1],L=Math.hypot(dx,dy),P=[A[0]+dx/L*26,A[1]+dy/L*26];g.roads[j].draw=[A,P];g.roads[j].arch={x:P[0],y:P[1],u:[-dx/L,-dy/L]}});
    if(d.R.every(r=>r.e.length===1&&tunS.includes(r.e[0])))g.noHub=true}
  if(d.mona&&g.mon)g.abbey=true;
  // ---- raster: label every cell, flood the fields, map them to the tile's field segments ----
  const bazPos=d.baz?(d.id==='SP_CFR_b'?[50,58]:(d.R.length?[50,50]:null)):null;
  const isOver=d.over!=null;const N=GRID,lab=new Int16Array(N*N).fill(-1);// -1 field-able; >=0 town seg; -2 road; -3 river; -4 hub/priory/hedge
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*100/N,y=(j+.5)*100/N;let L=-1;
    for(const T of g.towns)if(inPoly(x,y,T.poly)){L=T.seg;if(isOver)break}// over: the first town (0) keeps the middle
    if(d.min&&Math.hypot(x-g.mon.x,y-g.mon.y)<=g.mon.r)L=-4;// the priory circle overrides the town here
    if(g.fair&&g.fair.kind==='disc'&&Math.hypot(x-g.fair.x,y-g.fair.y)<=g.fair.rim)L=-4;// the fair's ground overrides the town here
    if(bazPos&&Math.hypot((x-bazPos[0])/17,(y-bazPos[1])/10)<=1)L=-4;// the bazaar sand is not field
    if(L<0){for(const R of g.roads){if(!R.tunnel&&dLine(x,y,R.pts)<=5.2)L=-2;if(R.extra&&g.ring&&R.extra.some(P=>dLine(x,y,P)<=5.2))L=-2;if(R.branch&&dLine(x,y,R.branch)<=5.2)L=-2}for(const V of g.rivers)if(dLine(x,y,V)<=8)L=-3;for(const p of g.ponds)if(Math.hypot(x-p.x,y-p.y)<=p.r)L=-3;
      if(g.fair&&g.fair.kind==='band'&&inBand(x,y,g.fair.band))L=-4;
      for(const h of g.hubs)if(Math.hypot(x-h.x,y-h.y)<=h.r)L=-4;if(g.ring&&Math.hypot(x-50,y-50)<=g.ring.r)L=-4;if(g.mon&&Math.hypot(x-g.mon.x,y-g.mon.y)<=g.mon.r)L=-4;for(const h of g.hedges)if(dLine(x,y,h)<=2.6)L=-4}
    if(L===-1&&g.ruin&&Math.hypot(x-g.ruin[0],y-g.ruin[1])<=36)L=-4;if(L===-1&&g.fog&&inPoly(x,y,g.fog))L=-5;   // -5 fog: no field
    lab[j*N+i]=L}
  const comp=new Int16Array(N*N).fill(-1);let nc=0;const csize=[];
  for(let s=0;s<N*N;s++){if(lab[s]!==-1||comp[s]>=0)continue;const st=[s];comp[s]=nc;let sz=0;while(st.length){const q=st.pop();sz++;const i=q%N,j=(q/N)|0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const r=b*N+a;if(lab[r]===-1&&comp[r]<0){comp[r]=nc;st.push(r)}}}csize.push(sz);nc++}
  const cell=(x,y)=>Math.min(N-1,Math.max(0,Math.floor(y*N/100)))*N+Math.min(N-1,Math.max(0,Math.floor(x*N/100)));
  const halfComp=EDGE_HALF.map(p=>comp[cell(p[0],p[1])]);const edgeComps=new Set(halfComp.filter(c=>c>=0));
  g.fieldComp=[];g.err=[];const used=new Set();
  d.F.forEach((f,k)=>{let cs=[...new Set(f.h.map(h=>halfComp[h]))];
    if(!f.h.length){const inner=[];for(let c=0;c<nc;c++)if(!edgeComps.has(c)&&!used.has(c))inner.push(c);inner.sort((a,b)=>csize[b]-csize[a]);cs=inner.slice(0,1)}
    if(cs.length!==1||cs[0]<0)g.err.push(`field ${k} halves ${f.h} -> comps ${cs}`);for(const c of cs){if(used.has(c))g.err.push(`comp ${c} shared`);used.add(c)}g.fieldComp.push(cs[0])});
  for(const c of edgeComps)if(!used.has(c))g.err.push(`edge comp ${c} unclaimed`);
  // town adjacency check (field comp touches the town) — only a warning list
  g.adjWarn=[];d.F.forEach((f,k)=>{const c=g.fieldComp[k];if(c==null||c<0)return;const touch=new Set();for(let s=0;s<N*N;s++){if(comp[s]!==c)continue;const i=s%N,j=(s/N)|0;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const L=lab[b*N+a];if(L>=0)touch.add(L)}}
    const want=f.ac.slice().sort().join(','),got=[...touch].sort().join(',');if(want!==got)g.adjWarn.push(`field ${k}: data ${want} drawn ${got}`)});
  g.lab=lab;g.comp=comp;
  // ---- follower spots: deepest cell of each area; roads at their middle; priory at its door ----
  const dist=(own)=>{const D=new Float32Array(N*N);for(let q=0;q<N*N;q++){const i=q%N,j=(q/N)|0;D[q]=own(q)?Math.min(i+1,j+1,N-i,N-j)*3:0}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i;if(!D[q])continue;if(i>0)D[q]=Math.min(D[q],D[q-1]+3);if(j>0){D[q]=Math.min(D[q],D[q-N]+3);if(i>0)D[q]=Math.min(D[q],D[q-N-1]+4);if(i<N-1)D[q]=Math.min(D[q],D[q-N+1]+4)}}
    for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){const q=j*N+i;if(!D[q])continue;if(i<N-1)D[q]=Math.min(D[q],D[q+1]+3);if(j<N-1){D[q]=Math.min(D[q],D[q+N]+3);if(i<N-1)D[q]=Math.min(D[q],D[q+N+1]+4);if(i>0)D[q]=Math.min(D[q],D[q+N-1]+4)}}
    let best=null,bd=-1;for(let q=0;q<N*N;q++){if(!own(q))continue;const i=q%N,j=(q/N)|0;const v=D[q]-Math.hypot(i-N/2+.5,j-N/2+.5)*.05;if(v>bd){bd=v;best=[(i+.5)*100/N,(j+.5)*100/N]}}return best||[50,50]};
  segs.forEach((s,li)=>{let p;
    const cy=q=>((q/N|0)+.5)*100/N,cx=q=>(q%N+.5)*100/N;
    if(s.ty==='C'){const T=(isOver&&li===1&&d.over!==1)||(d.over===1&&li===0),M=d.min&&g.mon;p=g.hall?[22,78]:dist(q=>lab[q]===li&&(!T||cy(q)<30)&&(!M||Math.hypot(cx(q)-g.mon.x,cy(q)-g.mon.y)>=24)&&(!g.ring||Math.hypot(cx(q)-50,cy(q)-50)>=28)&&fairFree(cx(q),cy(q),g.fair)&&betFree(cx(q),cy(q),g.bet))}
    else if(s.ty==='R'){const R=g.roads.find(r=>r.seg===li);p=R.spotF!=null?along(R.pts,R.spotF):R.tunnel?along(R.pts,.6):along(R.pts,R.pts.length>2||r2len(R)>90?.5:.42)}
    else if(s.ty==='F'){const c=g.fieldComp[li-nC-nR];const stubs=g.roads.filter(r=>r.tunnel||r.stub2).map(r=>[r.pts,r.stub2]);const near=q=>stubs.some(([a,b])=>dLine(cx(q),cy(q),a)<=9||dLine(cx(q),cy(q),b)<=9);const fsp=g.spots.filter((_,l)=>segs[l]&&segs[l].ty==='F'&&l<li);const apart=q=>fsp.every(p=>Math.hypot(p[0]-cx(q),p[1]-cy(q))>=14);p=c>=0?dist(q=>comp[q]===c&&!near(q)&&apart(q)&&(!g.ring||Math.hypot(cx(q)-50,cy(q)-50)>=20)&&fairFree(cx(q),cy(q),g.fair)&&betFree(cx(q),cy(q),g.bet)):[50,50]}
    else if(s.ty==='G')p=g.gar=gardenSpot(g,segs);
    else p=[g.mon.x,g.mon.y+g.mon.r*.9];
    g.spots[li]=[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]});
  // decorations: taverns beside their road, basilica/goods/banner inside the town, herb garden in a field
  g.roads.forEach(R=>{if(!R.inn)return;const m=along(R.pts,.62),a=along(R.pts,.55),b=along(R.pts,.7);let nx=-(b[1]-a[1]),ny=b[0]-a[0];const L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;
    let best=null,bs=-1;for(const sg of [1,-1]){const x=m[0]+nx*sg*17,y=m[1]+ny*sg*17;if(x<8||y<8||x>92||y>92)continue;const q=lab[cell(x,y)];const sc=q===-1?10-Math.hypot(x-50,y-50)/10:0;if(sc>bs){bs=sc;best=[x,y]}}
    g.inns.push({x:(best||[m[0]+nx*14,m[1]+ny*14])[0],y:(best||[m[0]+nx*14,m[1]+ny*14])[1],road:R.seg})});
  // ---- marks of the expansion tiles: each on its own area, kept 24 from the follower spots (when it can) and from the other marks
  const MK=[];g.marks=MK;
  const sizes=new Map();for(let s=0;s<N*N;s++)if(comp[s]>=0)sizes.set(comp[s],(sizes.get(comp[s])||0)+1);
  let bigC=-1,bigS=0;for(const [c,n] of sizes)if(n>bigS){bigS=n;bigC=c}
  const avoidPts=()=>MK.map(m=>[m.x,m.y]);
  const put=(k,p,v)=>{p=fix.mark||p;MK.push({k,x:Math.round(p[0]*10)/10,y:Math.round(p[1]*10)/10,v})};
  const fieldOr=rad=>{if(bigC>=0){const own=q=>comp[q]===bigC,p=markSpot(g,own,rad,avoidPts());if(roomAt(own,p[0],p[1],rad)===12)return p}return markSpot(g,q=>lab[q]>=0,rad,avoidPts())};
  if(d.vol&&!(d.set==='r2'&&d.lake))put('vol',d.R.some(r=>r.e.length===1)?[50,50]:fieldOr(12));
  if(d.set==='r2'&&d.lake)put('vol',[76,24],'s');// the small fire hill at the far corner of the lake
  if(d.herd)put('herd',markSpot(g,q=>comp[q]===g.fieldComp[0],10,avoidPts()));// three hogs on the outer field
  if(d.wyr)put('wyr',fieldOr(9));
  if(d.gate)put('gate',fieldOr(10));
  if(d.lady!=null)put('lady',markSpot(g,q=>lab[q]===d.lady,8,avoidPts()));
  if(d.base!=null){const b=d.base;let p;if(b==='m')p=[50,50];else if(b==='c0')p=markSpot(g,q=>lab[q]===0,10,avoidPts());else{const fc=g.fieldComp[+b[1]];p=markSpot(g,q=>fc>=0&&comp[q]===fc,10,avoidPts())}put('base',p)}
  if(d.baz)put('baz',bazPos||fieldOr(12));
  if(d.well)put('well',[50,50]);
  if(d.hill)put('hill',fieldOr(10));if(d.vin)put('vin',fieldOr(10));
  if(d.siege)put('siege',fieldOr(10));if(d.fes)put('fes',fieldOr(10));if(d.fev)put('fev',fieldOr(10));if(d.gold)put('gold',fieldOr(10));if(d.mag)put('mag',fieldOr(10));if(d.bag)put('bag',fieldOr(10));
  // the four new marks sit on a free field cell (no road, town, hub or hedge under the centre)
  if(d.tree)put('tree',markBox(g,q=>lab[q]===-1,'tree',avoidPts()),d.tree);if(d.rise)put('rise',markBox(g,q=>lab[q]===-1,'rise',avoidPts()),d.rise);if(d.way)for(let q=0;q<d.way.length;q+=2){const sd=+d.way[q],K=d.way[q+1],D=[[0,-1],[1,0],[0,1],[-1,0]],o=D[sd],p=D[(sd+(K==='R'?1:3))%4];MK.push({k:'way',x:50+o[0]*30+p[0]*17,y:50+o[1]*30+p[1]*17,v:sd+K})}if(d.look)put('look',markBox(g,q=>lab[q]===-1,'look',avoidPts()),d.look);
  if(d.dir!=null)put('dir',fieldOr(10),d.dir);if(d.rose!=null)put('rose',fieldOr(d.rose===5?14:10),d.rose);if(d.sign&&!SIGN_MID.includes(d.id))put('sign',fieldOr(15),d.sign);
  return GEO[t]=g}
function r2len(R){return lineLen(R.pts)}
// ---------- SVG painter (catalogue, 2D board, dock preview) ----------
const PAL={field:'#a9b86a',field2:'#c2c077',town:'#e3c89a',townEdge:'#8a5a33',roof:'#c0613a',road:'#efe2bf',roadEdge:'#9c8458',river:'#4d93c2',riverEdge:'#2f6f99',mon:'#f1e6cf',hedge:'#5d7a35'};
let TEXSET={},TXR=0;const TX=(k,fb)=>TEXSET[k]?`url(#tx-${k}-${TXR&3}) ${fb}`:fb;// painted textures (paint.js) under the flat colours
function polyD(p){return 'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z'}
function lineD(p){return 'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')}
// buildings are drawn from straight above, so a tile reads the same whichever way it is turned
const roof=(x,y,w,h,a,c)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})"><rect x="${-w/2+1.2}" y="${-h/2+1.6}" width="${w}" height="${h}" rx=".8" fill="#22150a" opacity=".4"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx=".8" fill="${c[1]}" stroke="#43200f" stroke-width=".9"/><rect x="${-w/2+.5}" y="${-h/2+.5}" width="${w-1}" height="${h/2-.5}" fill="${c[0]}"/><path d="M${-w/2+.6} 0H${w/2-.6}" stroke="#43200f" stroke-width=".7"/></g>`;
const ROOFS=[['#dc7a4c','#b9502c'],['#cf6440','#a34326'],['#e09255','#bd6a35']];
// houses fill a town wherever there is room: clear of the walls, the follower's spot and the town's own signs
function townRoofs(t,g,d,T,i){const N=GRID,sp=g.spots[i],c=d.C[i],o=[];let h=t*97+i*31+5;const rnd=()=>{h=(h*1664525+1013904223)>>>0;return (h>>>8)%1000/1000};
  const town=(x,y)=>x<0||y<0||x>=100||y>=100||g.lab[((y*N/100)|0)*N+((x*N/100)|0)]===T.seg,keep=[[sp[0],sp[1],11]];
  if(c.p)keep.push([sp[0]+13,sp[1]-10,15]);if(c.g)keep.push([sp[0]-12,sp[1]+8,13]);
  for(let gy=8;gy<100;gy+=13.5)for(let gx=9;gx<100;gx+=13.5){const x=gx+rnd()*4-2,y=gy+rnd()*4-2,a=rnd()<.5?0:90,w=9.5+rnd()*2.5;
    if(x<6||y<6||x>94||y>94||!fairFree(x,y,g.fair)||!betFree(x,y,g.bet)||(g.hall&&Math.hypot(x-50,y-50)<26)||keep.some(k=>Math.hypot(x-k[0],y-k[1])<k[2]))continue;let ok=true;for(let q=0;q<8&&ok;q++)ok=town(x+Math.cos(q*Math.PI/4)*7.5,y+Math.sin(q*Math.PI/4)*7.5);
    if(ok)o.push(roof(x,y,w,8,a,ROOFS[(rnd()*3)|0]))}
  return o.join('')}
// the fog: pale swirls; a graveyard, an old castle on its rock, the ruin of the start tile
function fogWisps(t,g){let h=t*131+7,s='',top='';const rnd=()=>{h=(h*1664525+1013904223)>>>0;return (h>>>8)%1000/1000},I=(x,y)=>inPoly(x,y,g.fog);
  for(let y=5;y<100;y+=9)for(let x=5;x<100;x+=9){const a=x+rnd()*6-3,b=y+rnd()*6-3,r=6+rnd()*4;if(!I(a,b))continue;const deep=I(a-9,b)&&I(a+9,b)&&I(a,b-9)&&I(a,b+9);s+=`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" fill="${rnd()<.45?'#ffffff':'#aeb2ad'}" opacity="${deep?.42:.5}"/>`}
  let n=0;const put=[];   // as many ghosts as the printed tile shows; the rules on their places loosen when none is found
  for(let k=0;k<900&&n<(TT[t].gs||0);k++){const x=14+rnd()*72,y=14+rnd()*72,ease=k>600;if(put.some(([a,b])=>Math.hypot(a-x,b-y)<(ease?13:20)))continue;if(![[-9,0],[9,0],[0,-9],[0,9]].every(([a,b])=>I(x+(ease?a/2:a),y+(ease?b/2:b)))||Math.hypot(x-50,y-50)<17&&!ease&&TT[t].mon||g.roads.some(R=>dLine(x,y,R.pts)<(ease?6:13))||g.towns.some(T=>[[-8,0],[8,0],[0,8],[0,-8],[0,0]].some(([a,b])=>inPoly(x+a,y+b,T.poly))))continue;n++;put.push([x,y]);
    top+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${-90*TXR}) scale(.34) translate(-32 -32)" opacity=".85"><path d="M14 56V28C14 4 50 4 50 28V56L42 49L36 56L30 49L22 56Z" fill="#e8f4fa" stroke="#7c97a6" stroke-width="3"/><circle cx="25" cy="27" r="4" fill="#54707f"/><circle cx="39" cy="27" r="4" fill="#54707f"/></g>`}
  return s+top}
const stone=(x,y,h)=>`<path d="M${x-3} ${y}v${-h}q3-4 6 0v${h}Z" fill="#c9cdc6" stroke="#2c2f2a" stroke-width="1"/>`;
function yardSVG(m){return `<ellipse cx="${m.x}" cy="${m.y}" rx="24" ry="21" fill="#4f6b3c" stroke="#2c2f2a" stroke-width="2.4" stroke-dasharray="2 2.6"/>`+[[-13,-3,7],[-4,-8,8],[7,-7,7],[14,1,7],[-9,9,7],[2,6,8],[10,12,7]].map(([a,b,h])=>stone(m.x+a,m.y+b,h)).join('')+`<path d="M${m.x-19} ${m.y-9}v-13m0 6l-5-5m5 2l5-6" stroke="#2c2418" stroke-width="2" fill="none" stroke-linecap="round"/>`}
function cragSVG(m){const x=m.x,y=m.y,W='#cfc4b0',O='#2c2418';return `<path d="M${x-25} ${y+15}L${x-20} ${y-8}L${x-6} ${y-15}L${x+14} ${y-13}L${x+25} ${y+4}L${x+17} ${y+19}L${x-10} ${y+21}Z" fill="#7d6a55" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><rect x="${x-13}" y="${y-8}" width="26" height="20" fill="${W}" stroke="${O}" stroke-width="1.4"/><path d="M${x-4} ${y+12}v-8q4-5 8 0v8Z" fill="${O}"/>`+[[-14,-6],[13,-6],[-14,12],[13,12],[0,-10]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="6" fill="#4a6fb0" stroke="${O}" stroke-width="1.3"/><circle cx="${x+a}" cy="${y+b}" r="1.6" fill="#ffd76a"/>`).join('')}
function ruinSVG(cx,cy){const sx=cx?-1:1,sy=cy?-1:1;return `<circle cx="${cx}" cy="${cy}" r="34" fill="#6f6557" stroke="#2c2418" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="25" fill="#7f9450"/><circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke="#a79f8f" stroke-width="6" stroke-dasharray="9 5"/><rect x="${cx+sx*10-5}" y="${cy+sy*10-5}" width="10" height="10" fill="#8d8577" stroke="#2c2418" stroke-width="1.2"/>`}
const COAT=(x,y)=>`<path d="M${x-6} ${y-7}h12v8l-6 6l-6-6z" fill="#23509f" stroke="#ffd76a" stroke-width="1.8"/><path d="M${x} ${y-5}v8M${x-3.4} ${y-2}h6.8" stroke="#ffd76a" stroke-width="1.6"/>`;
// a link over the border of the country map: a piece of road or town that looks at the map, with its banners
function stubSVG(d){if(d.fy===3)return `<path d="M50 0V100" stroke="#8a6a3a" stroke-width="12"/><path d="M50 0V100" stroke="#efe2bf" stroke-width="8.5" stroke-dasharray="14 5"/>`;const n=(d.C[0]||d.R[0]).p||0,up=(x,y)=>`<g transform="rotate(${-90*TXR} ${x} ${y})">${COAT(x,y)}</g>`;
  return d.C.length?`<path d="M0 0Q50 72 100 0Z" fill="${TX('town',PAL.town)}" stroke="${PAL.townEdge}" stroke-width="4"/>${[[28,10],[70,10],[50,27]].map(([x,y],i)=>roof(x,y,11,8,i*90,ROOFS[i])).join('')}${n>1?up(40,11)+up(60,11):n?up(50,11):''}`
    :`<path d="M50 0V30" stroke="${PAL.roadEdge}" stroke-width="12"/><path d="M50 0V30" stroke="${TX('road',PAL.road)}" stroke-width="8.5"/>${n>1?up(40,34)+up(60,34):n?up(50,34):''}`}
// the back of a tile that lies face down
const backSVG=()=>`<rect x="1" y="1" width="98" height="98" rx="5" fill="#4d4a5e" stroke="#23202e" stroke-width="3"/><rect x="10" y="10" width="80" height="80" rx="4" fill="none" stroke="#8d89a6" stroke-width="2.4" stroke-dasharray="7 5"/><path d="M36 74V44C36 22 64 22 64 44V74L57 68L50 74L43 68Z" fill="#77738f"/><circle cx="45" cy="44" r="3.4" fill="#23202e"/><circle cx="55" cy="44" r="3.4" fill="#23202e"/>`;
function tileSVG(t,opt){opt=opt||{};if(TT[t].stub)return stubSVG(TT[t]);if(TT[t].back)return backSVG();if(TT[t].half)return halfSVG(t);if(TT[t].pair){const [a,b]=TT[t].pair,s=halfSVG(a);TXR=(TXR+2)&3;const z=`${s}<g transform="rotate(180 50 50)">${halfSVG(b)}</g>`;TXR=(TXR+2)&3;return z}const g=buildGeo(t),d=TT[t];let s='';
  s+=`<rect width="100" height="100" fill="${TX('field',PAL.field)}"/>`;if(TEXSET.field)s+='<rect width="100" height="100" fill="#c9d67c" opacity=".38"/>';
  if(!TEXSET.field)s+=`<path d="M0 22H100M0 46H100M0 70H100M0 94H100" stroke="${PAL.field2}" stroke-width="6" opacity=".45"/>`;
  {let h=[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);for(let i=0;i<3;i++){h=(h*1664525+1013904223)>>>0;const x=9+h%82,y=9+(h>>>8)%82,r=3+(h>>>16)%3;   // a few trees on the grass (drawn first: roads, rivers and towns paint over them), so the field tiles are not one flat texture
    if(betFree(x,y,g.bet))s+=`<ellipse cx="${x+1.5}" cy="${y+r*.9}" rx="${r+1}" ry="${r*.5}" fill="#1c2a0e" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r}" fill="#3f6b22"/><circle cx="${x-r*.3}" cy="${y-r*.3}" r="${r*.55}" fill="#5c8f33"/>`}}
  for(const V of g.rivers)s+=`<path d="${lineD(V)}" stroke="${PAL.riverEdge}" stroke-width="19" fill="none" stroke-linecap="butt"/><path d="${lineD(V)}" stroke="${TX('river',PAL.river)}" stroke-width="14" fill="none"/>`;
  for(const p of g.ponds)s+=`<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${TX('lake',PAL.river)}" stroke="${PAL.riverEdge}" stroke-width="2.5"/>`;
  for(const I of g.islets)s+=`<circle cx="${I.x}" cy="${I.y}" r="${I.r}" fill="#8f8a80" stroke="#43200f" stroke-width="1"/><circle cx="${I.x-1.5}" cy="${I.y-1.5}" r="${(I.r*.45).toFixed(1)}" fill="#b9b0a2"/>`;
  if(d.set==='r2'&&d.spring)for(const [rx,ry] of [[50,35],[50,65]])s+=`<ellipse cx="${rx}" cy="${ry}" rx="4" ry="3" fill="#9c9486" stroke="#43200f" stroke-width=".9"/>`;// the spring lies between two rocks
  if(g.fog)s+=`<path d="${polyD(g.fog)}" fill="#cfd2cd" opacity=".93"/>`+fogWisps(t,g);
  if(g.fair&&g.fair.kind==='band')s+=groundSVG(g.fair);// the yellow band lies under the town walls
  for(const T of (d.over!=null?g.towns.slice().reverse():g.towns)){if((d.whb||d.cap)&&!T.seg&&!opt.town)continue;   // the wheel, the capital or the market city lies here, drawn by itself
    s+=`<path d="${polyD(T.poly)}" fill="${d.C[T.seg].cat?TX('town-basilica','#ead7b5'):TX('town',PAL.town)}"/><path d="${polyD(T.poly)}" fill="#f3d9a6" opacity=".42"/>`;s+=townRoofs(t,g,d,T,T.seg);for(const w of T.walls)s+=`<path d="${lineD(w)}" stroke="${TX('wall',PAL.townEdge)}" stroke-width="${TEXSET.wall?5:3.2}" fill="none"/>`}
  for(const h of g.hedges)s+=`<path d="${lineD(h)}" stroke="${TX('hedge',PAL.hedge)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(g.ring)s+=ringSVG(g.ring);
  if(g.fair){if(g.fair.kind==='disc')s+=groundSVG(g.fair);s+=tentSVG(g.fair.x,g.fair.y)}
  for(const R of g.roads){if(R.branch)s+=`<path d="${lineD(R.branch)}" stroke="${PAL.roadEdge}" stroke-width="${TEXSET.road?13:10}" fill="none"/><path d="${lineD(R.branch)}" stroke="${TX('road',PAL.road)}" stroke-width="${TEXSET.road?9.5:7}" fill="none"/>`;
    if(R.extra)for(const P of R.extra)s+=`<path d="${lineD(P)}" stroke="${PAL.roadEdge}" stroke-width="${TEXSET.road?13:10}" fill="none"/><path d="${lineD(P)}" stroke="${TX('road',PAL.road)}" stroke-width="${TEXSET.road?9.5:7}" fill="none"/>`;
    const stubs=(R.tunnel||R.stub2)?[R.pts,R.stub2]:[R.draw||R.pts];for(const P of stubs)s+=`<path d="${lineD(P)}" stroke="${PAL.roadEdge}" stroke-width="${TEXSET.road?13:10}" fill="none"/><path d="${lineD(P)}" stroke="${TX('road',PAL.road)}" stroke-width="${TEXSET.road?9.5:7}" fill="none"/>`;
    if(R.tunnel||R.stub2)for(const P of stubs){const e=P[P.length-1];s+=`<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="5" fill="#2a1c10" stroke="#8a7a5c" stroke-width="1.5"/>`}}
  if(g.ring&&g.ring.kind==='lake')for(const R of g.roads)for(const P of [R.pts].concat(R.extra||[])){const e=P[P.length-1];s+=`<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="3.4" fill="#8a5a33" stroke="#4a2e18" stroke-width="1"/>`}// lake landings on the rim
  for(const R of g.roads)if(R.arch)s+=`<g class="tun">${archSVG(R.arch)}</g>`;if(g.school)s+=schoolSVG(g.school.box,g.school.tower);
  for(const h of g.noHub?[]:g.hubs)s+=`<circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="${TX('hub','#e8d5ad')}" stroke="${PAL.roadEdge}" stroke-width="1.5"/><rect x="${h.x-4}" y="${h.y-4}" width="8" height="8" fill="${TX('roof',PAL.roof)}"/>`;
  if(g.ruin)s+=ruinSVG(...g.ruin);
  if(d.yard)s+=yardSVG(g.mon);else if(d.crag)s+=cragSVG(g.mon);
  else if(g.mon&&d.shr)s+=altarSVG(g.mon);
  else if(g.mon&&(d.id==='DA_RRRR'||d.id==='DA_RR'))s+=churchSVG(g.mon,d.id);
  else if(g.mon&&g.abbey)s+=abbeySVG(g.mon.x,g.mon.y);
  else if(g.mon)s+=`<circle cx="${g.mon.x}" cy="${g.mon.y}" r="${g.mon.r*1.75}" fill="${TX('mon','#d8e3a8')}" stroke="#8d7a55" stroke-width="2.4"/>${roof(g.mon.x,g.mon.y,38,14,90,['#6f86a6','#4d6484'])}${roof(g.mon.x,g.mon.y-3,32,12,0,['#6f86a6','#4d6484'])}<rect x="${g.mon.x-7}" y="${g.mon.y-10}" width="14" height="14" fill="#f6ecd4" stroke="#43200f" stroke-width="1"/><path d="M${g.mon.x} ${g.mon.y-8}v10M${g.mon.x-4} ${g.mon.y-5}h8" stroke="#8e3a1c" stroke-width="2.4"/>`;
  if(d.hall)s+=hallSVG();if(d.arc)s+=arcadeSVG();if(g.bet)s+=betSVG(g.bet.x,g.bet.y);if(d.lily||d.hall)s+=lilySVG(87,13);
  for(const I of g.inns)s+=`<ellipse cx="${I.x}" cy="${I.y}" rx="7" ry="5" fill="${PAL.river}"/>${roof(I.x+6,I.y-6,12,8,0,ROOFS[2])}`;
  d.C.forEach((c,i)=>{const sp=g.spots[i];if(c.cat)s+=`<path d="M${sp[0]-6} ${sp[1]+6}V${sp[1]-3}L${sp[0]} ${sp[1]-11}L${sp[0]+6} ${sp[1]-3}V${sp[1]+6}Z" fill="#f4ecdc" stroke="#6b4b2a"/>`;
     if(c.p){const bn=`<path d="M${sp[0]+7} ${sp[1]-17}h13v9l-6.5 5l-6.5-5z" fill="#23509f" stroke="#ffd76a" stroke-width="1.8"/><path d="M${sp[0]+13.5} ${sp[1]-15}v8M${sp[0]+10} ${sp[1]-12}h7" stroke="#ffd76a" stroke-width="1.7"/>`;s+=bn;for(let q=1;q<c.p;q++)s+=`<g transform="translate(${-14*q} 0)">${bn}</g>`}
    if(c.g)s+=`<path transform="translate(${sp[0]-12} ${sp[1]+8})" d="${GOODS_SH[c.g]}" fill="${GOODS_COL[c.g]}" stroke="#fff3dc" stroke-width="1.5"/>`});
  if(g.gar){const [x,y]=g.gar;s+=`<rect x="${x-10}" y="${y-8}" width="20" height="16" rx="3" fill="${TX('garden','#6e9a3c')}" stroke="#3f5f22" stroke-width="2"/><path d="M${x} ${y-7}v14M${x-9} ${y}h18" stroke="#e9d9a8" stroke-width="2"/>`;   // four beds and a cross of paths
    [[-5,-4,'#d9476a'],[5,-4,'#f0c23c'],[-5,4,'#8d62c9'],[5,4,'#f2f0e4']].forEach(([a,b,c])=>{s+=`<circle cx="${x+a}" cy="${y+b}" r="2.3" fill="${c}" stroke="#2f4a1c" stroke-width=".8"/>`})}
  if(g.bridge)s+=bridgeSVG(g.bridge.a);
  if(d.id==='GO_RRx')s+=stoneBridge();
  if(['R2_CIRI','R2_RIrI'].includes(d.id))s+=bridgeSpan(36,64);// short bridge where the road crosses the river (drawn on top of it)
  if(d.yr)s+=fairSVG(d);
  if(d.trv)s+=pictSVG(t,'t',besideRoad(t,d.trv[0]));
  if(opt.ill)for(const m of illMarks(opt.ill))if(m.k!=='g'||!d.gar)s+=pictSVG(t,m.k,m.s.length?besideRoad(t,m.s[0],m.h):inField(t,m.h));
  for(const M of g.marks)s+=`<g transform="rotate(${-90*TXR} ${M.x} ${M.y})">${markSVG(M.k,M.x,M.y,M.v)}</g>`;   // upright, however the tile is turned
  // the wheel mark (tiles that move the hog): a small wheel in the bottom right corner with its number, upright however the tile is turned
  if(d.whl){const x=86,y=86;s+=`<g class="whl" transform="rotate(${-90*TXR} ${x} ${y})"><circle cx="${x}" cy="${y}" r="9.5" fill="#8a5a2b" stroke="#3a1a10" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="6.2" fill="none" stroke="#e8edf0" stroke-width="1.4"/><text x="${x}" y="${y+3.4}" font-size="9" font-weight="800" text-anchor="middle" fill="#fff8e0" font-family="sans-serif">${d.whl}</text></g>`}
  if(opt.spots)g.spots.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff" stroke="#000" stroke-width="1"/><text x="${p[0]}" y="${p[1]+2}" font-size="5" text-anchor="middle">${i}</text>`});
  return s}
// ---------- small pictures beside the roads: travellers (t, toll houses) and what ILLS lists: farm building (f), road rogue (r), herb garden (g) ----------
const PSPOT={};
// a free place 12 to 19 units from the road that leaves side s, near that side; h: in the field of this half edge
function besideRoad(t,s,h){const id=t+'|'+s+'|'+h;if(PSPOT[id])return PSPOT[id];const g=buildGeo(t),d=TT[t],R=g.roads[d.R.findIndex(r=>r.e.includes(s))],P=R?R.draw||R.pts:[MID[s],[50,50]],c=h==null?-1:g.fieldComp[tileSegs(t).filter(q=>q.ty==='F').findIndex(q=>q.h.includes(h))],N=GRID;let best=[50,50],bv=-1e9;
  for(let j=9;j<N-6;j++)for(let i=7;i<N-7;i++){const q=j*N+i;if(g.lab[q]!==-1||c>=0&&g.comp[q]!==c)continue;const x=(i+.5)*2,y=(j+.5)*2;let e=99;for(const p of P)e=Math.min(e,Math.hypot(p[0]-x,p[1]-y));
    let far=30;for(const p of g.spots.concat(g.marks.map(m=>[m.x,m.y]),g.gar?[g.gar]:[]))far=Math.min(far,Math.hypot(p[0]-x,p[1]-y));
    const v=roomAt(k=>g.lab[k]===-1,x,y,8)*8-Math.abs(e-14)*3-Math.max(0,20-far)*4-Math.hypot(MID[s][0]-x,MID[s][1]-y)*.15;if(v>bv){bv=v;best=[x,y]}}
  return PSPOT[id]=best}
function inField(t,h){const id=t+'||'+h;if(PSPOT[id])return PSPOT[id];const g=buildGeo(t),i=h==null?0:tileSegs(t).filter(q=>q.ty==='F').findIndex(q=>q.h.includes(h)),c=g.fieldComp[i];return PSPOT[id]=markSpot(g,q=>g.comp[q]===c,9,g.marks.map(m=>[m.x,m.y]).concat(g.gar?[g.gar]:[]))}
function pictSVG(t,k,p){const [x,y]=p,O='#43200f',man=(a,b,c)=>`<path d="M${a-2.6} ${b+5}L${a-1.5} ${b-1}h3L${a+2.6} ${b+5}Z" fill="${c}" stroke="${O}" stroke-width=".6"/><circle cx="${a}" cy="${b-3}" r="2" fill="#f0c79c" stroke="${O}" stroke-width=".6"/>`;let s='';
  if(k==='t')s=`<ellipse cx="${x}" cy="${y+4}" rx="11" ry="4.6" fill="#ead9b4" stroke="${PAL.roadEdge}" stroke-width=".8"/><path d="M${x+8} ${y+5}V${y-12}" stroke="${O}" stroke-width="3.4"/><path d="M${x+8} ${y+5}V${y-12}" stroke="#fff3e2" stroke-width="2.2"/><path d="M${x+8} ${y+5}V${y-12}" stroke="#c8372d" stroke-width="2.2" stroke-dasharray="2.6 2.6"/>`+man(x-6,y,'#c8372d')+man(x-1,y-1.5,'#2d62b8')+man(x+3.6,y+.5,'#5f7a34');
  if(k==='f')s=`<ellipse cx="${x+1.5}" cy="${y+5}" rx="10" ry="3" fill="#22150a" opacity=".3"/><rect x="${x-7}" y="${y-2}" width="14" height="7" fill="#e9d3a0" stroke="${O}" stroke-width=".8"/><path d="M${x-9} ${y-1}L${x-5} ${y-8}H${x+5}L${x+9} ${y-1}Z" fill="#d9a441" stroke="${O}" stroke-width=".8"/><rect x="${x-1.6}" y="${y+.6}" width="3.2" height="4.4" fill="#6b4a2a"/><path d="M${x-11} ${y+6}h22M${x-10} ${y+4}v3.4M${x+10} ${y+4}v3.4" stroke="#8a5a33" stroke-width="1"/>`;
  if(k==='r')s=man(x,y,'#3f5f22')+`<path d="M${x-2.4} ${y-4.4}L${x} ${y-8}L${x+2.8} ${y-4.4}Z" fill="#2f4a1c" stroke="${O}" stroke-width=".5"/><path d="M${x+4.4} ${y-6}Q${x+8.4} ${y-.5} ${x+4.4} ${y+5}" fill="none" stroke="#6b3f1e" stroke-width="1.3"/><path d="M${x+4.4} ${y-6}V${y+5}" stroke="#f4ecdc" stroke-width=".5"/>`;
  if(k==='g')s=`<rect x="${x-7}" y="${y-5.5}" width="14" height="11" rx="2" fill="#6e9a3c" stroke="#3f5f22" stroke-width="1.4"/><circle cx="${x-3}" cy="${y-2}" r="1.8" fill="#d9476a"/><circle cx="${x+3}" cy="${y-2}" r="1.8" fill="#f0c23c"/><circle cx="${x}" cy="${y+2.4}" r="1.8" fill="#8d62c9"/>`;
  return `<g transform="rotate(${-90*TXR} ${x} ${y})">${s}</g>`}
// the arcade: a long open hall on pillars in the middle of the town
function arcadeSVG(){const O='#43200f';let s='<ellipse cx="52" cy="63" rx="26" ry="5" fill="#22150a" opacity=".3"/><rect x="28" y="48" width="44" height="13" fill="#6b5a48"/>';for(let x=29;x<=71;x+=8.4)s+=`<rect x="${x-1.6}" y="47" width="3.2" height="15" fill="#f0e6cf" stroke="${O}" stroke-width=".7"/>`;
  return `<g transform="rotate(${-90*TXR} 50 50)">${s}<path d="M24 48L32 36H68L76 48Z" fill="#a4482a" stroke="${O}" stroke-width="1.2"/><path d="M32 36L28 48M41 36L39 48M50 36V48M59 36L61 48M68 36L72 48" stroke="#7a3218" stroke-width=".9"/></g>`}
// the yearly fair tiles: market stalls, and a pennon with the year
const FAIRAT={14:[[36,44],[52,32],[68,46],[50,56]],15:[[30,30],[70,30],[30,70],[70,70]],16:[[34,34],[66,34],[34,66],[66,66]],17:[[30,64],[52,74],[72,60]],18:[[28,28],[72,74]],19:[[38,52],[62,52]],20:[[72,72]],21:[[36,36],[60,32],[70,52],[44,54]],22:[[66,26]],23:[[26,26],[40,20]]};
function fairSVG(d){const O='#43200f',col=['#c8372d','#2d62b8','#e2ae22','#3b8a45'];let s='';
  if(d.yr===20)s+=bridgeSpan(24,76)+`<rect x="40" y="70" width="20" height="9" fill="#a8a39a" stroke="${O}" stroke-width="1"/><circle cx="41" cy="74" r="5" fill="#5b7ea6" stroke="${O}" stroke-width="1"/><circle cx="59" cy="74" r="5" fill="#5b7ea6" stroke="${O}" stroke-width="1"/>`;
  if(d.yr===18)s+=`<circle cx="50" cy="50" r="15" fill="#8fae4a" stroke="${PAL.roadEdge}" stroke-width="${TEXSET.road?13:10}"/><circle cx="50" cy="50" r="15" fill="none" stroke="${TX('road',PAL.road)}" stroke-width="${TEXSET.road?9.5:7}"/><rect x="45" y="50" width="10" height="5" fill="#a8a39a" stroke="${O}" stroke-width=".8"/><path d="M47 50V43L50 39L53 43V50Z" fill="#c9c1b0" stroke="${O}" stroke-width=".8"/>`;
  if(d.yr===16)s+=`<ellipse cx="50" cy="50" rx="17" ry="13" fill="#8fae4a" stroke="#6b4a2a" stroke-width="1.6" stroke-dasharray="3 2"/>`;
  FAIRAT[d.yr].forEach(([x,y],i)=>{s+=`<g transform="rotate(${-90*TXR} ${x} ${y})"><ellipse cx="${x+1}" cy="${y+6}" rx="8" ry="2.4" fill="#22150a" opacity=".3"/><rect x="${x-6}" y="${y-1}" width="12" height="7" fill="#f4efe2" stroke="${O}" stroke-width=".8"/><path d="M${x-8} ${y}L${x-6} ${y-6}H${x+6}L${x+8} ${y}Z" fill="${col[(i+d.yr)%4]}" stroke="${O}" stroke-width=".8"/><path d="M${x-2} ${y-6}L${x-2.6} ${y}M${x+2} ${y-6}L${x+2.6} ${y}" stroke="#fff8e0" stroke-width="1.4"/></g>`});
  return s+`<g transform="rotate(${-90*TXR} 13 15)"><path d="M4 5H22V21L13 26L4 21Z" fill="#fbf1d6" stroke="#b8861a" stroke-width="1.6"/><text x="13" y="19" text-anchor="middle" font-size="11" font-weight="800" fill="#3a1a10" font-family="inherit">${d.yr}</text></g>`}
// the circus: a sandy ring with a low red and white fence (cir), or a smaller sandy place with two light spots (acr); the roads end at its rim
// the sign: a straw-yellow patch with the outline of a shield (s), a pitchfork (f) or a club (c)
function signSVG(x,y,s){const sym=s==='s'?'M-5-6H5V1Q5 6 0 8Q-5 6-5 1Z':s==='f'?'M-4-8Q-4-2 0-2Q4-2 4-8M0-8V8':s==='a'?'M-7 0A7 7 0 1 0 7 0A7 7 0 1 0-7 0M-3 0A3 3 0 1 0 3 0A3 3 0 1 0-3 0':'M0 8V-2';const club=s==='c'?'<ellipse cx="0" cy="-5" rx="3.6" ry="5.5"/>':'';
  return `<circle cx="${x}" cy="${y}" r="15" fill="#e8d27a" stroke="#8a6a2a" stroke-width="1.2"/><g transform="translate(${x} ${y})" fill="none" stroke="#43200f" stroke-width="1.3" stroke-linejoin="round"><path d="${sym}"/>${club}</g>`}
// the lake: a blue pond with a ragged edge
function lakeSVG(r){const pts=[];for(let i=0;i<=48;i++){const a=i/48*2*Math.PI,k=1+.07*Math.sin(3*a+.5)+.05*Math.sin(7*a)+.03*Math.cos(11*a);pts.push([r.x+Math.cos(a)*r.r*k,r.y+Math.sin(a)*r.r*k])}return `<path d="${polyD(pts)}" fill="#4d93c2" stroke="#2f6f99" stroke-width="1.6"/>`}
// the fair: the yellow ground (round, with a sand ring for four roads, or a band) with straw strokes
function groundSVG(f){const Y='#d9b64a',E='#a8862a',W='#b8923a';let s='';
  if(f.kind==='band'){const [x0,y0,x1,y1]=f.band,hz=x1-x0>y1-y0;s+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${Y}"/>`;
    s+=hz?`<path d="M${x0} ${y0+.6}H${x1}M${x0} ${y1-.6}H${x1}" stroke="${E}" stroke-width="1.4"/>`:`<path d="M${x0+.6} ${y0}V${y1}M${x1-.6} ${y0}V${y1}" stroke="${E}" stroke-width="1.4"/>`;
    for(let i=0;i<6;i++){const t=(i+.5)/6,u=i%2?-2.5:2.5;const sx=hz?x0+(x1-x0)*t:(x0+x1)/2+u,sy=hz?(y0+y1)/2+u:y0+(y1-y0)*t;s+=`<path d="M${sx.toFixed(1)} ${sy.toFixed(1)}l3 -1" stroke="${W}" stroke-width=".9"/>`}
    return s}
  if(f.rim>f.r)s+=`<circle cx="${f.x}" cy="${f.y}" r="${f.rim}" fill="#e6d3a0" stroke="#b89a5a" stroke-width="1.2"/>`;
  s+=`<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="${Y}" stroke="${E}" stroke-width="1.4"/><circle cx="${f.x}" cy="${f.y}" r="${f.r-1.4}" fill="none" stroke="${E}" stroke-width="2" opacity=".5"/>`;
  for(const [a,b] of [[-14,-2],[13,-4],[-6,13],[8,12],[-12,9],[14,8]])s+=`<path d="M${f.x+a} ${f.y+b}l3 -1.4" stroke="${W}" stroke-width=".9"/>`;
  return s}
// the tent of the fair, seen from above and a little from the side: eight red and yellow stripes, a red pennant on the pole (24 wide)
function tentSVG(x,y){const O='#43200f',rx=12,ry=4;let s=`<ellipse cx="${x+2}" cy="${y+5}" rx="13" ry="4" fill="#22150a" opacity=".3"/>`;
  const p=a=>`${(x+Math.cos(a)*rx).toFixed(1)} ${(y+2+Math.sin(a)*ry).toFixed(1)}`;
  for(let i=0;i<8;i++){const a0=i/8*2*Math.PI,a1=(i+1)/8*2*Math.PI;s+=`<path d="M${x} ${y-8}L${p(a0)}L${p(a1)}Z" fill="${i%2?'#f0c23c':'#c8372d'}" stroke="${O}" stroke-width=".7"/>`}
  return s+`<path d="M${x} ${y-8}V${y-15}" stroke="${O}" stroke-width="1.2"/><path d="M${x} ${y-15}L${x+8} ${y-12.5}L${x} ${y-10}Z" fill="#c8372d" stroke="${O}" stroke-width=".5"/>`}
// the shrine: a low stone altar in a ring of dark trees, with two small fires (drawn in the priory's place and size)
function altarSVG(m){let trees='';for(let i=0;i<10;i++){const a=i/10*2*Math.PI,rr=m.r*1.75-3.5;trees+=`<circle cx="${(m.x+Math.cos(a)*rr).toFixed(1)}" cy="${(m.y+Math.sin(a)*rr).toFixed(1)}" r="3.2" fill="#2f5a2a" stroke="#1c3a18" stroke-width=".8"/>`}
  let fires='';for(const fx of [m.x-7,m.x+7]){const fy=m.y+7;fires+=`<path d="M${fx-3} ${fy+2}Q${fx} ${fy-6} ${fx+3} ${fy+2}Z" fill="#ff7a2a" stroke="#43200f" stroke-width=".6"/><ellipse cx="${fx}" cy="${fy+1}" rx="1.3" ry="1.6" fill="#ffd05a"/>`}
  return `<circle cx="${m.x}" cy="${m.y}" r="${m.r*1.75}" fill="${TX('mon','#d8e3a8')}" stroke="#8d7a55" stroke-width="2.4"/>`+trees+`<rect x="${m.x-7}" y="${m.y-3.5}" width="14" height="7" fill="#b9b0a2" stroke="#43200f" stroke-width="1"/><rect x="${m.x-8}" y="${m.y-5}" width="16" height="2.4" fill="#d8d0c0" stroke="#43200f" stroke-width=".8"/>`+fires}
// a small stone bridge: the east-west road runs over the north-south road at the middle
function stoneBridge(){return `<path d="M34 51.5H66" stroke="#22150a" stroke-width="12" opacity=".3" fill="none"/><path d="M34 50H66" stroke="#9c9486" stroke-width="10" fill="none"/><path d="M34 50H66" stroke="#c9c1b0" stroke-width="5" stroke-dasharray="4 2" fill="none"/><path d="M34 45.5H66M34 54.5H66" stroke="#5f584c" stroke-width="1.4" fill="none"/>`}
function ringSVG(r){const c=`cx="${r.x}" cy="${r.y}"`;if(r.kind==='lake')return lakeSVG(r);if(r.kind==='sign')return signSVG(r.x,r.y,r.s);
  if(r.kind==='acr')return `<circle ${c} r="${r.r}" fill="#ead9a2" stroke="#b89a5a" stroke-width="1.2"/><circle cx="44" cy="50" r="3.2" fill="#fff6d8" stroke="#b89a5a" stroke-width=".6"/><circle cx="58" cy="50" r="3.2" fill="#fff6d8" stroke="#b89a5a" stroke-width=".6"/>`;
  return `<circle ${c} r="${r.r}" fill="#ead9a2" stroke="#b89a5a" stroke-width="1.2"/><circle ${c} r="${r.r}" fill="none" stroke="#c8372d" stroke-width="1.6" stroke-dasharray="3 3"/><circle ${c} r="${r.r}" fill="none" stroke="#fff6e8" stroke-width="1.6" stroke-dasharray="3 3" stroke-dashoffset="3"/>`}
// a wooden arched bridge over the field, from edge to edge along the axis a (0 north-south, 1 east-west): soft shadow, planks, two brown rails
function bridgeSVG(a){const v=a===0;   // v: the bridge runs along y
  const seg=(off)=>v?`M${50+off} 0V100`:`M0 ${50+off}H100`;
  const sh=v?'M52.5 0V100':'M0 52.5H100';
  return `<path d="${sh}" stroke="#22150a" stroke-width="13" opacity=".3" fill="none"/>`+
    `<path d="${seg(0)}" stroke="#8a5a33" stroke-width="12" fill="none"/>`+
    `<path d="${seg(0)}" stroke="#c99a5b" stroke-width="9" fill="none" stroke-dasharray="3 1.5"/>`+
    `<path d="${seg(-5.5)}" stroke="#5c3a1e" stroke-width="1.6" fill="none"/>`+
    `<path d="${seg(5.5)}" stroke="#5c3a1e" stroke-width="1.6" fill="none"/>`}
// a short north-south bridge over the river at x=50, from y0 to y1 (the same planks and rails as bridgeSVG)
function bridgeSpan(y0,y1){return `<path d="M52.5 ${y0}V${y1}" stroke="#22150a" stroke-width="13" opacity=".3" fill="none"/><path d="M50 ${y0}V${y1}" stroke="#8a5a33" stroke-width="12" fill="none"/><path d="M50 ${y0}V${y1}" stroke="#c99a5b" stroke-width="9" stroke-dasharray="3 1.5" fill="none"/><path d="M44.5 ${y0}V${y1}M55.5 ${y0}V${y1}" stroke="#5c3a1e" stroke-width="1.6" fill="none"/>`}
// the school: a long stone house with a red-brown roof, windows on the rim and a bell tower (west half); the box is this half's part of it
function schoolSVG(b,tower){const [x0,y0,x1,y1]=b,w=x1-x0,h=y1-y0,O='#43200f';let s=`<g class="school">`;
  s+=`<rect x="${x0+1.5}" y="${y0+2}" width="${w}" height="${h}" fill="#22150a" opacity=".3"/>`;
  s+=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#b9b0a2" stroke="${O}" stroke-width="1"/>`;
  s+=`<rect x="${x0+2.5}" y="${y0+2.5}" width="${w-5}" height="${h-5}" fill="#a4482a" stroke="#6b2a14" stroke-width=".8"/>`;
  for(let x=x0+6;x<x1-3;x+=6)s+=`<path d="M${x} ${y0+2.5}V${y1-2.5}" stroke="#7a3218" stroke-width=".5" opacity=".6"/>`;
  s+=`<path d="M${x0+2.5} ${y0+h/2}H${x1-2.5}" stroke="#6b2a14" stroke-width="1.2"/>`;
  for(let x=x0+4;x<x1-3;x+=6)s+=`<rect x="${x}" y="${y0+.6}" width="2.2" height="1.6" fill="#f6ead0" stroke="${O}" stroke-width=".4"/><rect x="${x}" y="${y1-2.2}" width="2.2" height="1.6" fill="#f6ead0" stroke="${O}" stroke-width=".4"/>`;
  if(tower){const tx=88,ty=50;s+=`<rect x="${tx-5}" y="${ty-5}" width="10" height="10" fill="#d8d0c0" stroke="${O}" stroke-width="1"/><rect x="${tx-3}" y="${ty-3}" width="6" height="6" fill="#5a4a3a"/><circle cx="${tx}" cy="${ty}" r="1.8" fill="#ffd76a" stroke="${O}" stroke-width=".6"/>`}
  return s+'</g>'}
// the tunnel: a round stone arch at the inner end of the road, its dark hole facing the tile side u
function archSVG(a){const hx=a.x+a.u[0]*1.8,hy=a.y+a.u[1]*1.8;
  return `<circle cx="${a.x}" cy="${a.y}" r="7.5" fill="#9c9486" stroke="#43200f" stroke-width="1.2"/><circle cx="${a.x}" cy="${a.y}" r="5.2" fill="none" stroke="#c9c1b0" stroke-width="1" stroke-dasharray="3 2"/><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.6" fill="#1a120a"/>`}
// the abbey: a wider church with two towers and a blue roof, about 1.3 times the priory's building, on the priory's ground
function abbeySVG(x,y){const O='#43200f',W='#f6ecd4',AR=['#7f9fc2','#5b7ea6'];
  // seen from above like the priory: a long nave with a cross, three lower wings round a square courtyard, a square bell tower at the north-east corner; the garden ring stays
  const B=[[0,-7,30,10],[-11,5,8,14],[11,5,8,14],[0,15,22,6],[13,-9.5,8,7]];
  const wall=(cx,cy,w,h)=>`<rect x="${cx-w/2-1.2}" y="${cy-h/2-1.2}" width="${w+2.4}" height="${h+2.4}" fill="${W}" stroke="${O}" stroke-width=".9"/>`;
  let walls='',roofs='';for(const [cx,cy,w,h] of B){walls+=wall(cx,cy,w,h);roofs+=roof(cx,cy,w,h,0,AR)}
  const ch=`<g transform="translate(${x} ${y}) scale(1.3)"><ellipse cx="2" cy="24" rx="22" ry="4" fill="#22150a" opacity=".3"/>${walls}<rect x="-7" y="-2" width="14" height="14" fill="#b7c98e" stroke="${O}" stroke-width=".9"/><circle cx="0" cy="5" r="2.4" fill="#4f7d34" stroke="${O}" stroke-width=".5"/>${roofs}<path d="M0 -11V-3M-3 -8H3" stroke="#8e3a1c" stroke-width="1.8" fill="none"/><circle cx="13" cy="-9.5" r="1.3" fill="#5a4a3a" stroke="${O}" stroke-width=".5"/></g>`;
  return `<g class="abbey"><circle cx="${x}" cy="${y}" r="${13*1.75*1.3}" fill="${TX('mon','#d8e3a8')}" stroke="#8d7a55" stroke-width="2.4"/>${ch}</g>`}
// the flag pictures: a modern hall in the middle of the town (40 x 24, hipped roof in four facets, glass front, stair)
function hallSVG(){const O='#43200f',L='#6f9ab5';let s=`<g class="hall"><ellipse cx="53" cy="67" rx="23" ry="5" fill="#22150a" opacity=".3"/>`;
  s+=`<rect x="30" y="62" width="40" height="4" fill="#bfe3f5" stroke="${O}" stroke-width=".8"/>`;for(let x=34;x<70;x+=4)s+=`<path d="M${x} 62.4V65.6" stroke="${L}" stroke-width=".4"/>`;
  const F=(p,c)=>`<path d="${p}" fill="${c}" stroke="${O}" stroke-width=".8" stroke-linejoin="round"/>`;
  s+=F('M30 38H70L62 50H38Z','#dfe3e6')+F('M30 62H70L62 50H38Z','#c4ccd2')+F('M30 38L38 50L30 62Z','#aab4bc')+F('M70 38L62 50L70 62Z','#eef1f3');
  s+=`<path d="M38 50H62" stroke="${O}" stroke-width=".6"/>`;
  s+=`<rect x="46" y="66" width="8" height="4" fill="#cfc7b8" stroke="${O}" stroke-width=".6"/><path d="M46 67.3H54M46 68.7H54" stroke="${O}" stroke-width=".4"/></g>`;return s}
// the betting place: a round paved ground with stone joints, a wooden table under a blue and white striped awning, three coins on it
function betSVG(x,y){const O='#43200f',J='#8a8070';let s=`<g class="bet"><ellipse cx="${x+2.5}" cy="${y+2.5}" rx="9.5" ry="9" fill="#22150a" opacity=".3"/>`;
  s+=`<circle cx="${x}" cy="${y}" r="9" fill="#b9b0a2" stroke="${O}" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="${J}" stroke-width=".4"/>`;
  let j='';for(let k=0;k<8;k++){const a=k*Math.PI/4;j+=`M${(x+Math.cos(a)*5.5).toFixed(1)} ${(y+Math.sin(a)*5.5).toFixed(1)}L${(x+Math.cos(a)*9).toFixed(1)} ${(y+Math.sin(a)*9).toFixed(1)}`}
  s+=`<path d="${j}" stroke="${J}" stroke-width=".4"/>`;
  s+=`<rect x="${x-6}" y="${y-1}" width="12" height="6" rx=".6" fill="#8a5a33" stroke="${O}" stroke-width=".8"/><rect x="${x-6}" y="${y+4}" width="12" height="1.6" fill="#5c3a1e"/>`;
  for(let i=0;i<4;i++)s+=`<rect x="${x-7+i*3.5}" y="${y-6}" width="3.5" height="5" fill="${i%2?'#f6ead0':'#23509f'}" stroke="${O}" stroke-width=".5"/>`;
  s+=`<rect x="${x-7}" y="${y-6}" width="14" height="5" fill="none" stroke="${O}" stroke-width=".6"/>`;
  for(const [cx,cy] of [[x-2.5,y+2.2],[x+1,y+2.4],[x-.6,y+.9]])s+=`<circle cx="${cx}" cy="${cy}" r="1.4" fill="#f0c23c" stroke="${O}" stroke-width=".5"/>`;
  return s+'</g>'}
// the blue fleur-de-lis with a thin cream outline, 11 high (its middle at x,y)
function lilySVG(x,y){const O='#f6ead0',B='#1f3f9a';return `<g class="lily"><ellipse cx="${x+1}" cy="${y+6}" rx="4" ry="1.2" fill="#22150a" opacity=".3"/>`+
  `<path d="M${x} ${y-5.5}Q${x+2} ${y-2.5} ${x} ${y+1}Q${x-2} ${y-2.5} ${x} ${y-5.5}Z" fill="${B}" stroke="${O}" stroke-width=".6"/>`+
  `<path d="M${x-.6} ${y-1.5}Q${x-4.6} ${y-2.2} ${x-3.6} ${y+2}Q${x-2} ${y+1} ${x} ${y+1}Z" fill="${B}" stroke="${O}" stroke-width=".6"/>`+
  `<path d="M${x+.6} ${y-1.5}Q${x+4.6} ${y-2.2} ${x+3.6} ${y+2}Q${x+2} ${y+1} ${x} ${y+1}Z" fill="${B}" stroke="${O}" stroke-width=".6"/>`+
  `<path d="M${x-3} ${y+3}Q${x} ${y+5.8} ${x+3} ${y+3}" fill="none" stroke="${B}" stroke-width="1.6"/></g>`}
// the two church pictures on the priory's green yard: a round brick church with a grey dome (DA_RRRR), or a church with a turquoise roof and three golden domes (DA_RR)
function churchSVG(m,id){const O='#43200f',x=m.x,y=m.y;let s=`<circle cx="${x}" cy="${y}" r="${m.r*1.75}" fill="${TX('mon','#d8e3a8')}" stroke="#8d7a55" stroke-width="2.4"/><g class="church">`;
  if(id==='DA_RRRR'){s+=`<ellipse cx="${x+2.5}" cy="${y+2.5}" rx="12" ry="11" fill="#22150a" opacity=".3"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="12" fill="#b5533a" stroke="${O}" stroke-width=".9"/>`;
    for(let k=0;k<8;k++){const a=k*Math.PI/4,px=x+Math.cos(a)*9.8,py=y+Math.sin(a)*9.8;s+=`<path d="M${(px-1).toFixed(1)} ${(py+1).toFixed(1)}V${py.toFixed(1)}A1 1 0 0 1 ${(px+1).toFixed(1)} ${py.toFixed(1)}V${(py+1).toFixed(1)}Z" fill="#3a2a1c"/>`}
    s+=`<rect x="${x-3}" y="${y+10}" width="6" height="4.5" fill="#f6ead0" stroke="${O}" stroke-width=".6"/><rect x="${x-4}" y="${y+9.5}" width="8" height="2" fill="#8e3a1c" stroke="${O}" stroke-width=".5"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="8.5" fill="#8d8a80" stroke="${O}" stroke-width=".8"/>`;
    for(let k=0;k<8;k++){const a=k*Math.PI/4;s+=`<path d="M${x} ${y}L${(x+Math.cos(a)*8.5).toFixed(1)} ${(y+Math.sin(a)*8.5).toFixed(1)}" stroke="#6e6b62" stroke-width=".5"/>`}
    s+=`<circle cx="${x}" cy="${y}" r="2.4" fill="#e6e2d4" stroke="${O}" stroke-width=".6"/>`}
  else{s+=`<ellipse cx="${x+2}" cy="${y+8}" rx="18" ry="5" fill="#22150a" opacity=".3"/>`;
    s+=`<rect x="${x-10}" y="${y-5}" width="20" height="11" fill="#f6ecd4" stroke="${O}" stroke-width=".9"/><rect x="${x-10}" y="${y+3}" width="20" height="3" fill="#b5533a" stroke="${O}" stroke-width=".5"/>`;
    s+=roof(x,y-1,16,8,0,['#6fb4b9','#4f9aa0']);
    for(const [tx,ty] of [[x-13,y+1],[x+13,y+1],[x,y-11]]){s+=`<rect x="${tx-4}" y="${ty-4}" width="8" height="8" fill="#f6ecd4" stroke="${O}" stroke-width=".7"/><circle cx="${tx}" cy="${ty}" r="3.6" fill="#e2b23a" stroke="${O}" stroke-width=".7"/><circle cx="${tx-1}" cy="${ty-1}" r="1.1" fill="#fff3b0"/>`}}
  return s+'</g>'}
// marks of the expansion tiles, painted like the priory, taverns and banners: dark #43200f outline, warm colours, soft shadow
function markSVG(k,x,y,v){if(k==='vol'&&v==='s')return `<g transform="translate(${x} ${y}) scale(.55) translate(${-x} ${-y})">${markSVG0(k,x,y,v)}</g>`;if(!MARK_BOX[k])return markSVG0(k,x,y,v);const [cx,cy]=MARK_BOX[k];return `<g transform="translate(${x} ${y}) scale(1.35) translate(${-(x+cx)} ${-(y+cy)})">${markSVG0(k,x,y,v)}</g>`}
function markSVG0(k,x,y,v){const sh=(cx,cy,rx,ry)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#22150a" opacity=".3"/>`;const O='#43200f';
  if(k==='vol')return sh(x+2,y+9,19,4)+`<path d="M${x-17} ${y+8}Q${x-8} ${y-6} ${x-3} ${y-10}L${x+3} ${y-10}Q${x+8} ${y-6} ${x+17} ${y+8}Z" fill="#5d554e" stroke="${O}" stroke-width=".9"/>`+`<path d="M${x-14} ${y+8}L${x-6} ${y-3}L${x-2} ${y+1}L${x+3} ${y-7}L${x+14} ${y+8}Z" fill="#7d746b" stroke="${O}" stroke-width=".7"/>`+`<path d="M${x-5} ${y-4}L${x} ${y-9}L${x+5} ${y-4}L${x+1} ${y-2}Z" fill="#a39a8f"/>`+`<ellipse cx="${x}" cy="${y-9}" rx="5" ry="2.4" fill="#ff7a2a" stroke="${O}" stroke-width=".7"/><ellipse cx="${x}" cy="${y-9.3}" rx="2.4" ry="1.1" fill="#ffd05a"/>`+`<circle cx="${x-6}" cy="${y-17}" r="1.2" fill="#ffd05a"/><circle cx="${x}" cy="${y-21}" r="1.4" fill="#ffd05a"/><circle cx="${x+6}" cy="${y-17}" r="1.2" fill="#ffd05a"/>`;
  if(k==='wyr')return sh(x+1.5,y+9,9,3)+`<circle cx="${x}" cy="${y}" r="9" fill="#f6ead0" stroke="#7a1f1f" stroke-width="1.6"/><path d="M${x-6} ${y+5}C${x-8} ${y} ${x-2} ${y-6} ${x+2} ${y-2}S${x+6} ${y+4} ${x+1} ${y+3}S${x-2} ${y+6} ${x-6} ${y+5}ZM${x+1} ${y-2}L${x+7} ${y-7}L${x+5} ${y-1}L${x+9} ${y-3}L${x+3} ${y+1}Z" fill="#a3262a"/>`;
  if(k==='gate')return sh(x+1,y+10,10,3)+`<path d="M${x-9} ${y+10}V${y-2}A9 9 0 0 1 ${x+9} ${y-2}V${y+10}Z" fill="#b9b0a2" stroke="${O}" stroke-width="1"/><ellipse cx="${x}" cy="${y+2}" rx="5.5" ry="6.5" fill="#7b5bd6"/><path d="M${x-3} ${y+4}Q${x} ${y-1} ${x+3} ${y+1}Q${x+1} ${y+5} ${x-2} ${y+4}" fill="none" stroke="#c9b6ff" stroke-width="1.3"/>`;
  if(k==='lady')return sh(x+1,y+10,9,2.5)+`<path d="M${x-7.5} ${y+8.5}V${y-8}H${x-3}V${y-5}H${x+3}V${y-8}H${x+7.5}V${y+8.5}Z" fill="#f6ead0" stroke="${O}" stroke-width="1.2"/><path d="M${x-5} ${y+8}L${x-2} ${y+3}H${x+2}L${x+5} ${y+8}Z" fill="#a3324a"/><circle cx="${x}" cy="${y+1}" r="2.8" fill="#f2cfa6"/><path d="M${x-3.5} ${y+1}Q${x} ${y-5} ${x+3.5} ${y+1}Z" fill="#f0c23c"/>`;
  if(k==='baz'){let tents='';[[-8,'#3aa3a0'],[0,'#c2478f'],[8,'#3aa3a0']].forEach(([dx,c])=>{const tx=x+dx;tents+=`<path d="M${tx-4} ${y+2}L${tx} ${y-4}L${tx+4} ${y+2}Z" fill="${c}" stroke="${O}" stroke-width=".7"/><rect x="${tx-3.5}" y="${y+2}" width="7" height="4" fill="#f6ead0" stroke="${O}" stroke-width=".6"/>`});
    return sh(x+1,y+8,18,5)+`<ellipse cx="${x}" cy="${y}" rx="17" ry="10" fill="#f0c23c" stroke="#a8791c" stroke-width="1"/>`+tents}
  if(k==='well')return sh(x+1,y+9,9,3)+`<circle cx="${x}" cy="${y}" r="8" fill="#b9b0a2" stroke="${O}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4.5" fill="#22404f"/><path d="M${x-9} ${y-3}L${x+9} ${y+3}" stroke="#8b5e34" stroke-width="2"/>`;
  if(k==='hill')return sh(x+2,y+8,17,4)+`<g transform="translate(${x} ${y}) scale(.8) translate(${-x} ${-y})"><path d="M${x-16} ${y+8}Q${x-8} ${y-9} ${x} ${y-9}Q${x+8} ${y-9} ${x+16} ${y+8}Z" fill="#4f9a3a" stroke="${O}" stroke-width=".9"/><path d="M${x-7} ${y+7}Q${x-3} ${y-3} ${x+1} ${y-6}" fill="none" stroke="#8cc65a" stroke-width="1.4"/><path d="M${x+4} ${y-7}V${y-22}" stroke="${O}" stroke-width="1.2"/><path d="M${x+4} ${y-22}L${x+13} ${y-18.5}L${x+4} ${y-15}Z" fill="#c8372d" stroke="${O}" stroke-width=".6"/></g>`;
  if(k==='vin'){let rows='';for(const dy of [-5,0,5]){rows+=`<path d="M${x-9} ${y+dy}H${x+9}" stroke="#2f6b22" stroke-width="2.2"/>`;for(const dx of [-6,-2,2,6])rows+=`<circle cx="${x+dx}" cy="${y+dy-1.4}" r="1.6" fill="#8fd05a" stroke="${O}" stroke-width=".4"/>`}
    return sh(x+2,y+9,15,3.5)+`<g transform="rotate(-8 ${x} ${y})"><rect x="${x-12}" y="${y-9}" width="24" height="18" fill="#8a5a33" stroke="${O}" stroke-width=".9"/>${rows}</g>`}
  if(k==='siege')return sh(x+1,y+8,12,3)+`<path d="M${x-10} ${y+4}L${x-6} ${y-4}L${x-2} ${y+4}Z" fill="#f6ead0" stroke="${O}" stroke-width=".7"/><path d="M${x-1} ${y+4}L${x+3} ${y-4}L${x+7} ${y+4}Z" fill="#f6ead0" stroke="${O}" stroke-width=".7"/><path d="M${x-9} ${y+8}H${x+8}" stroke="#2a1c10" stroke-width="2.4"/><path d="M${x-3} ${y+6}L${x+5} ${y-3}" stroke="#2a1c10" stroke-width="2"/><rect x="${x-4}" y="${y+4}" width="6" height="3" fill="#3a2a1c"/>`;
  if(k==='fes'){const burst=(cx,cy,c)=>{let p='';for(let i=0;i<8;i++){const a=i*Math.PI/4;p+=`M${cx} ${cy}L${(cx+Math.cos(a)*4.5).toFixed(1)} ${(cy+Math.sin(a)*4.5).toFixed(1)}`}return `<path d="${p}" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`};return sh(x+1,y+8,12,3)+burst(x-6,y-3,'#ff5a5a')+burst(x+5,y-6,'#ffd05a')+burst(x,y+4,'#7ad0ff')}
  if(k==='fev')return sh(x+1,y+9,11,3)+`<rect x="${x-9}" y="${y-9}" width="18" height="18" rx="1.5" fill="#5fae4a" stroke="${O}" stroke-width="1"/><circle cx="${x-2}" cy="${y-1}" r="4" fill="#2a1c10"/><path d="M${x+1} ${y-2.5}L${x+10} ${y}L${x+1} ${y+1.5}Z" fill="#2a1c10"/><circle cx="${x-3.5}" cy="${y-2}" r="1" fill="#f0c23c"/>`;
  if(k==='gold')return sh(x+1,y+7,12,3)+`<path d="M${x-10} ${y+5}L${x-6} ${y-5}H${x+6}L${x+10} ${y+5}Z" fill="#e0a92c" stroke="${O}" stroke-width=".9"/><path d="M${x-6} ${y-5}H${x+6}L${x+4} ${y-2}H${x-4}Z" fill="#ffe27a"/>`;
  if(k==='mag')return sh(x+1,y+8,11,3)+`<path d="M${x-9} ${y+6}L${x+1} ${y-10}L${x+8} ${y+6}Z" fill="#7b3fb0" stroke="${O}" stroke-width=".9"/><ellipse cx="${x}" cy="${y+6}" rx="10" ry="2.5" fill="#5c2c8a" stroke="${O}" stroke-width=".7"/><circle cx="${x+3}" cy="${y-1}" r="1.2" fill="#ffd76a"/>`;
  if(k==='bag')return sh(x+1,y+10,10,3)+`<ellipse cx="${x}" cy="${y+2}" rx="8" ry="8" fill="#f0c23c" stroke="${O}" stroke-width=".9"/><path d="M${x-3} ${y-5}L${x} ${y-10}L${x+3} ${y-5}Z" fill="#c9951e" stroke="${O}" stroke-width=".7"/><text x="${x}" y="${y+6}" font-size="8" font-weight="bold" text-anchor="middle" fill="#7a5410" font-family="serif">$</text>`;
  if(k==='dir'){const a=v*Math.PI/4,ux=Math.sin(a),uy=-Math.cos(a);const tip=`M${(x+ux*10).toFixed(1)} ${(y+uy*10).toFixed(1)}L${(x+ux*5-uy*3.5).toFixed(1)} ${(y+uy*5+ux*3.5).toFixed(1)}L${(x+ux*5+uy*3.5).toFixed(1)} ${(y+uy*5-ux*3.5).toFixed(1)}Z`;
    return sh(x+1,y+8,12,3)+`<path d="M${x-8} ${y+7}Q${x-4} ${y-1} ${x} ${y-1}Q${x+4} ${y-1} ${x+8} ${y+7}Z" fill="#4f9a3a" stroke="${O}" stroke-width=".8"/><path d="M${x-6} ${y-7}L${x-3} ${y-12}L${x} ${y-7}L${x-3} ${y-4}Z" fill="#f0c23c" stroke="${O}" stroke-width=".7"/><path d="M${(x-ux*6).toFixed(1)} ${(y-uy*6).toFixed(1)}L${(x+ux*5).toFixed(1)} ${(y+uy*5).toFixed(1)}" stroke="#c8372d" stroke-width="2"/><path d="${tip}" fill="#c8372d" stroke="${O}" stroke-width=".5"/>`}
  if(k==='rose'){const tip=(a,len,c)=>{const t=a*Math.PI/4,dx=Math.sin(t),dy=-Math.cos(t),w=2.4;return `<path d="M${(x-dy*w).toFixed(1)} ${(y+dx*w).toFixed(1)}L${(x+dx*len).toFixed(1)} ${(y+dy*len).toFixed(1)}L${(x+dy*w).toFixed(1)} ${(y-dx*w).toFixed(1)}Z" fill="${c}" stroke="${O}" stroke-width=".5"/>`};
    let p='';if(v===5){for(let a=0;a<8;a++)p+=a%2===0?tip(a,14,a===0?'#c8372d':'#f6ead0'):tip(a,8,'#b9a57a')}else{const dg=[7,1,3,5][v];for(let a=0;a<8;a++){if(a===dg||a===(dg+4)%8)p+=tip(a,13,'#c8372d');else if(a===(dg+2)%8||a===(dg+6)%8)p+=tip(a,7,'#b9a57a')}}
    return sh(x,y+1,14,3)+p+`<circle cx="${x}" cy="${y}" r="2" fill="#f0c23c" stroke="${O}" stroke-width=".6"/>`}
  if(k==='tree'){const FR=['#3f5fd0','#f08a2c','#d2362c','#2a1f33','#c8ea6a','#f7d21e'][v-1]||'#d2362c';const nF=v===3?6:5;let fr='';for(let i=0;i<nF;i++){const a=i*2.1+.4,rr=i%2?6:4;const fx=x+Math.cos(a)*rr*.85,fy=y-3+Math.sin(a)*rr*.6;fr+=`<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${v===3?1.5:2}" fill="${FR}" stroke="${O}" stroke-width=".5"/>`}
    return sh(x+2,y+11,10,3)+`<rect x="${x-2}" y="${y-2}" width="4" height="13" fill="#7a5233" stroke="${O}" stroke-width=".6"/><circle cx="${x}" cy="${y-8}" r="10" fill="#5f8d3a" stroke="${O}" stroke-width=".9"/><circle cx="${x-3}" cy="${y-11}" r="2.5" fill="#8fbd5a"/>`+fr}
  if(k==='rise'){const W='#c9bda5';let sg='';if(v===1)sg=`<rect x="${x-4}" y="${y+5}" width="8" height="5" fill="${W}" stroke="${O}" stroke-width=".6"/><rect x="${x-5}" y="${y+1}" width="3" height="4" fill="${W}" stroke="${O}" stroke-width=".6"/><rect x="${x+2}" y="${y+1}" width="3" height="4" fill="${W}" stroke="${O}" stroke-width=".6"/>`;else if(v===2)sg=`<path d="M${x-6} ${y+7}L${x+6} ${y+4}" stroke="#8b5e34" stroke-width="2.4"/>`;else sg=`<path d="M${x-5} ${y+8}V${y+2}L${x} ${y-1}L${x+5} ${y+2}V${y+8}Z" fill="#f6ead0" stroke="${O}" stroke-width=".6"/><path d="M${x} ${y-4}V${y+1}M${x-2} ${y-2}H${x+2}" stroke="#a3262a" stroke-width="1.2"/>`;
    return sh(x+1,y+11,9,2.5)+`<path d="M${x-7} ${y-7}L${x+5} ${y+3}" stroke="#8b5e34" stroke-width="1.6"/><path d="M${x-4} ${y-7}L${x+4} ${y+3}" stroke="#7a7a7a" stroke-width="1"/><path d="M${x+7} ${y-7}L${x-5} ${y+3}" stroke="#8b5e34" stroke-width="1.6"/><circle cx="${x+7}" cy="${y-8}" r="2.4" fill="#ffb340" stroke="${O}" stroke-width=".5"/>`+`<circle cx="${x}" cy="${y+4}" r="4.5" fill="${W}" stroke="${O}" stroke-width=".8"/>`+sg}
  if(k==='way'){const K=v[1],col=K==='L'?'#3f6fd1':K==='R'?'#c8372d':'#2a1c10',d=K==='A'?'M0 8V-6M-4 -2L0 -7L4 -2':K==='L'?'M3 8V-1H-5M-1 -5L-6 -1L-1 3':'M-3 8V-1H5M1 -5L6 -1L1 3';
    return `<g transform="translate(${x} ${y}) rotate(${v[0]*90})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#fff6e0" stroke-width="5.4"/><path d="${d}" stroke="${col}" stroke-width="2.8"/></g>`}
  if(k==='look'){const cx0=x+7,cy0=y-7;const sym=v===1?`<circle cx="${cx0}" cy="${cy0-1}" r="1.6" fill="#2a1c10"/><path d="M${cx0-2.6} ${cy0+1}H${cx0+2.6}V${cy0+2.6}H${cx0-2.6}Z" fill="#2a1c10"/>`:v===2?`<path d="M${cx0} ${cy0-2.5}V${cy0+2.5}" stroke="#a3262a" stroke-width="1"/><path d="M${cx0} ${cy0-2.5}H${cx0+2.2}L${cx0+1.4} ${cy0-1}L${cx0+2.2} ${cy0+.5}H${cx0}Z" fill="#c8372d"/>`:v===3?`<path d="M${cx0-2} ${cy0+2}L${cx0} ${cy0-.5}L${cx0+2} ${cy0+2}V${cy0+3}H${cx0-2}Z" fill="#f6ead0"/><path d="M${cx0} ${cy0-.5}V${cy0-2.5}" stroke="#a3262a" stroke-width=".9"/>`:v===4?`<path d="M${cx0-2.6} ${cy0-.5}Q${cx0} ${cy0+1.8} ${cx0+2.6} ${cy0-.5}" stroke="#8b5e34" stroke-width="1.4" fill="none"/>`:`<rect x="${cx0-2.4}" y="${cy0-2.8}" width="4.8" height="3" fill="#c9bda5"/><path d="M${cx0-2.4} ${cy0-2.8}V${cy0-1}M${cx0+2.4} ${cy0-2.8}V${cy0-1}" stroke="${O}" stroke-width=".6"/>`;
    return sh(x+1,y+11,9,2.5)+`<path d="M${x-6} ${y+10}L${x-3} ${y-1}M${x+6} ${y+10}L${x+3} ${y-1}M${x-3} ${y+10}L${x-1} ${y-1}M${x+3} ${y+10}L${x+1} ${y-1}" stroke="#7a4f2b" stroke-width="1.4"/><rect x="${x-4}" y="${y-2}" width="8" height="3" fill="#8b5e34" stroke="${O}" stroke-width=".6"/>`+`<rect x="${x-4}" y="${y-8}" width="8" height="6" fill="#a8703f" stroke="${O}" stroke-width=".6"/><path d="M${x} ${y-8}V${y-13}" stroke="${O}" stroke-width=".6"/><path d="M${x} ${y-13}H${x+4}L${x+3} ${y-11.5}L${x+4} ${y-10}H${x}Z" fill="#c8372d"/>`+`<circle cx="${cx0}" cy="${cy0}" r="3.6" fill="#f6ead0" stroke="${O}" stroke-width=".7"/>`+sym}
  if(k==='herd'){const hog=(hx,hy)=>sh(hx+1,hy+3,5,1.5)+`<ellipse cx="${hx}" cy="${hy}" rx="4.5" ry="3" fill="#f4a6b8" stroke="${O}" stroke-width=".7"/><circle cx="${hx+4.5}" cy="${hy-1}" r="2" fill="#f4a6b8" stroke="${O}" stroke-width=".7"/><path d="M${hx-3} ${hy+2}v2.5M${hx+2} ${hy+2}v2.5" stroke="${O}" stroke-width=".8"/>`;return hog(x-8,y+2)+hog(x+2,y-4)+hog(x-2,y+7)}
  if(k==='sign')return signSVG(x,y,v);
  return sh(x+2,y+11,12,3)+`<rect x="${x-10}" y="${y-10}" width="20" height="20" fill="#c9bda5" stroke="${O}" stroke-width="1"/><path d="M${x-10} ${y-3}H${x+10}M${x-10} ${y+4}H${x+10}M${x-3} ${y-10}V${y-3}M${x+4} ${y+4}V${y+10}" stroke="${O}" stroke-width=".6" fill="none"/><rect x="${x-6}" y="${y-6}" width="12" height="12" fill="#4a4038"/>`}
const GOODS_SH={wine:'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0',grain:'M-3-6h6l-1.5 3l5 9h-13l5-9z',cloth:'M-6-5h12v10h-12z'};
const GOODS_COL={wine:'#7a1f3d',grain:'#e3b23c',cloth:'#3f6fb5'};
if(typeof module!=='undefined')module.exports={};
