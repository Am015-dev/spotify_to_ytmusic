// The surfaces of the avenue from photographs (?mat=scan, the default; ?mat=code = the painted ones of surf.js). Licences: data/SOURCES.md and ../film/scan-ground/SOURCES.md (all CC0).
//   SCAN.layers: name of LIVE.LAYERS -> picture; SCAN.extra: layers behind them (second concrete, second plaster, road from the air, three more sheets of signs). colour = [mean the light was baked with], so the baked light stays right.
//   Two stacks instead of three: colour + height | slope x, slope y, rough, gaps. Metal is a number for each layer.
//   SCAN.LIB, SCAN.FS: what the street shader does with them: true size, second size over it, patches, seams, tracks and puddles on the road; blends, sheets and joints, water that ran down and splash on the walls.
(function(){
const L=window.LIVE,G=L.GROUND||'../film/scan-ground/',D=(L.DIR||'')+'data/';if(new URLSearchParams(location.search).get('mat')==='code')return;
// [folder, picture, metres it covers, slope gain, contrast, mean colour]
const layers={concrete:[D,'concrete_wall_006',2,1.5,1.5,[.201,.184,.160]],brick:[G,'brick_wall_10',1.9,1.4,1.35,[.064,.036,.027]],plaster:[D,'worn_plaster_wall',1.8,1.5,1.5,[.289,.263,.216]],paint:[G,'green_metal_rust',1,2.6,1.3,[.145,.139,.136]],rust:[G,'rusty_metal_02',1,2.4,1.3,[.148,.055,.015]],
 asphalt:[G,'asphalt_02',3,.8,1.25,[.119,.117,.111]],redbrick:[D,'factory_brick',1.5,1.4,1.45,[.298,.125,.066]],slabs:[G,'concrete_pavement_02',1.8,1.2,1.5,[.194,.184,.164]],shutter:[G,'rusted_shutter',1.8,1.1,1.1,[.201,.198,.194]]};
const extra=[['air',[D,'aerial_asphalt_01',30,1,2.2,[.2,.2,.2]]],['concrete2',[G,'concrete_wall_007',2.16,3,1.8,[.215,.200,.176]]],['plaster2',[G,'damaged_plaster',1.85,1.3,1.4,[.289,.263,.216]]],['signs2'],['signs3'],['signs4'],['props1',1],['props2',1]];
const THINGS=[[G,'metal_trash_can'],[G,'trashbag'],[G,'exterior_aircon_unit'],[G,'fire_hydrant'],[G,'utility_box_02'],[G,'cardboard_box_01'],[G,'wooden_crate_01'],[D,'concrete_road_barrier']];   // four on a layer, 512 each
const at=(d,f)=>L.SMALL?(L.DIR||'')+'s/'+f:d+f,pic=async f=>{const r=await fetch(f,{priority:'low'});if(!r.ok)throw Error(f+' '+r.status);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});};
const SCAN=L.SCAN={layers,extra,names:[...L.LAYERS,...extra.map(e=>e[0])],
 things:THINGS,of:k=>layers[k]||(extra.find(e=>e[0]===k)||[])[1],
 load:async()=>{const o={},all=[...Object.entries(layers),...extra.filter(e=>e[1]&&e[1]!==1)];for(const s of[0,1])o['props'+(s+1)]=await Promise.all(['c','n'].map(async t=>{const q=await Promise.all(THINGS.slice(s*4,s*4+4).map(([d,n])=>pic(at(d,'p-'+n+'-'+t+'.webp')))),h=t==='c'?1:2,c=new OffscreenCanvas(1024,1024*h),g=c.getContext('2d');q.forEach((m,i)=>{for(let k=0;k<h;k++)g.drawImage(m,0,m.width*k,m.width,m.width,(i&1)*512,(i>>1)*512+k*1024,512,512);});return c;}));await Promise.all(all.map(async([k,[d,n]])=>{o[k]=await Promise.all([pic(at(d,n+'-c.webp')),k==='air'?pic(at(D,'marks.webp')):pic(at(d,n+'-n.webp'))]);}));return o;}};
const num=v=>(+v).toFixed(4),id=k=>SCAN.names.indexOf(k),base={concrete2:'concrete',plaster2:'plaster'},ratio=SCAN.names.map(k=>{const q=SCAN.of(k);return q&&q!==1&&k!=='air'?L.TILE[base[k]||k]/q[2]:1;});
SCAN.LIB=`const float SM[${ratio.length}]=float[](${ratio.map(num)});const int ASPH=${id('asphalt')},PLAS=${id('plaster')},SHUT=${id('shutter')},BRI=${id('brick')},RBR=${id('redbrick')},AIRL=${id('air')},CON2=${id('concrete2')},PLA2=${id('plaster2')},SIG2=${id('signs2')},PRO=${id('props1')};
float ss(float a,float b,float x){return smoothstep(a,b,x);}
struct Sf{vec3 c;float h;vec2 g;float ro,ao;};
Sf ph(vec2 u,int l){vec3 k=vec3(u*SM[l],float(l));vec4 a=texture(sC,k),b=texture(sN,k);Sf s=Sf(a.rgb,a.a,b.xy*2.-1.,b.z,b.w);return s;}
Sf pr(vec2 u,int l,vec2 mv){vec3 k=vec3(u*SM[l],float(l));vec2 a=dFdx(k.xy),b=dFdy(k.xy)+mv*SM[l];vec4 c=textureGrad(sC,k,a,b),d=textureGrad(sN,k,a,b);return Sf(c.rgb,c.a,d.xy*2.-1.,d.z,d.w);}
Sf mx(Sf a,Sf b,float k){return Sf(mix(a.c,b.c,k),mix(a.h,b.h,k),mix(a.g,b.g,k),mix(a.ro,b.ro,k),mix(a.ao,b.ao,k));}
// 1 = coloured like its lamp, 0 = has its own colours
vec3 signC(vec3 q,vec3 e){int s=(int(floor(q.x))+int(mod(floor(W.z/LEN),3.)))%4;vec3 t=texture(sC,vec3(q.xy,float(s==0?LAMP:SIG2+s-1))).rgb;float m=max(t.r,max(t.g,t.b)),k=ss(.35,.12,(m-min(t.r,min(t.g,t.b)))/max(m,.02));return t*mix(vec3(max(e.r,max(e.g,e.b))),e,k);}
// the road: r = metres. wet: 0 dry, 1 water stands
Sf road(vec2 r,vec2 u,bool walk,out float wet){vec2 mv=vec2(0.,.045);Sf s=pr(u,walk?SLAB:ASPH,mv);float ax=abs(r.x);vec4 n=texture(dice,r*.021,1.5),m=texture(dice,r.yx*.0071+.3);
 vec4 mk=texture(sN,vec3(r*vec2(.21,.13),float(AIRL)));float a1=texture(sC,vec3(r/30.,float(AIRL)),3.).g*5.,a2=texture(sC,vec3(r.yx/11.3+.37,float(AIRL)),4.).g*5.,low=0.;
 if(!walk){vec2 t=r.yx*vec2(1.,-1.)*.37+.2;Sf b=pr(t,ASPH,mv.yx);b.g=vec2(-b.g.y,b.g.x);s=mx(s,b,ss(.44,.56,n.b));
  // squares that were opened and closed again, their seams run with tar; long tar lines over old cracks
  float pw=length(fwidth(r));for(int i=0;i<2;i++){vec2 z=i==0?vec2(3.6,9.):vec2(7.2,23.),c=floor(r/z+float(i)*.37),h=vec2(h21(c+float(i)*17.),h21(c+41.));if(h.x>.36)continue;vec2 f=(fract(r/z+float(i)*.37)-.5)*z,q=abs(f-(h.yx-.5)*z*vec2(.3,.4))-z*(.12+.22*vec2(h.y,fract(h.x*9.7)));float d=max(q.x,q.y)+(n.g-.5)*.12,k=ss(pw,-pw,d),e=ss(.05+pw,.02,abs(d));s.c*=mix(1.,h.y>.45?.72:1.22,k);s.g*=1.-.6*k;s.c=mix(s.c,vec3(.012),e*.45);s.ro=mix(s.ro,.22,e);low+=.10*k*(h.y-.4);}
  vec4 w=texture(dice,r*vec2(.043,.019)+.13);float px=length(vec2(dFdx(w.r),dFdy(w.r)))+1e-5,cr=abs(w.r-.5)/px*pw,tar=ss(.075+pw*.7,.03,cr)*ss(.46,.60,w.g);s.c=mix(s.c,vec3(.010),tar*.4);s.ro=mix(s.ro,.16,tar);s.g*=1.-.8*tar;
  // where the wheels run and where the oil drips
  float la=mod(ax-.1,3.6)-1.8,tr=exp(-pow((abs(la)-.80)/.30,2.)),oil=exp(-la*la/.16)*ss(.30,.70,n.r);s.c*=(1.+.30*tr)*(1.-.60*oil);s.ro-=.10*tr+.15*oil;low+=.09*tr;
  float br=mk.b*ss(.50,.62,m.b+n.r*.25);s.c*=1.+.75*br*(s.h-.1);s.g*=1.+br;low+=.16*br+.24*ss(8.2,10.9,ax);}
 else{vec2 z=vec2(1.2,.8),c=vec2(0.,floor(r.y/z.y));c.x=floor(r.x/z.x+.5*mod(c.y,2.));vec2 e=z*.5-abs((fract(vec2(r.x/z.x+.5*mod(c.y,2.),r.y/z.y))-.5)*z);float pw=length(fwidth(r)),h=h21(c+9.),j=ss(.012+pw*.8,.0,min(e.x,e.y));
  float fr=ss(.22,.05,pw);s.c*=.62*mix(.88,h>.93?.55:.78+.36*h,fr)*(1.-.70*j*fr);s.ao*=1.-.4*j*fr;s.g*=fr;s.g+=(vec2(h,fract(h*7.))-.5)*.05;s.c*=1.-.55*ss(.60,.72,n.g*.6+m.r*.5);low+=.08*ss(12.5,11.3,ax);}
 if(!walk)s.c*=pow(clamp(a1,.3,2.),.45)*pow(clamp(a2,.4,1.8),.25);s.c*=(walk?.8+.6*n.r:1.5+.45*n.r)*vec3(.94,1.,1.08);
 // pools have calm outlines, only the stones at the rim break them
 float lv=textureLod(dice,r.yx*.0131+.3,2.).r*.45+textureLod(dice,r*vec2(.031,.021),2.6).g*.45+low-(s.h-.5)*.05;wet=ss(.505,.535,lv);float damp=ss(.33,.50,lv);
 s.c*=mix(1.12,.60,damp)*mix(1.,.75,wet);s.ro=mix(mix(s.ro*.85,.20,damp),.02,wet);s.g*=mix(mix(1.1,.20,damp),.01,wet);s.ao=mix(s.ao,1.,wet);return s;}
// a wall: w = metres along and up
Sf wall(vec2 w,vec2 u,int l,bool small,float side){Sf s=ph(u,l);vec4 n=texture(dice,w*.031),m=texture(dice,w.yx*.0083+.3);
 if(l==CONC)s=mx(s,ph(u,CON2),ss(.45,.60,m.r+(n.g-.5)*.3));if(l==PLAS)s=mx(s,ph(u.yx,PLA2),ss(.42,.58,m.r+(n.r-.5)*.4));
 float pw=length(fwidth(w));
 bool cloth=l==PLAS&&(side<0.||abs(W.x)<16.45&&W.y<4.9);
 if(cloth){float h=Ti.r<.375?0.:Ti.r<.53?.4:.9,st=W.z/.42,aw=fwidth(st)+.02,k=ss(-aw,aw,abs(fract(st)-.5)-.25);vec3 a=h<.3?vec3(.42,.035,.03):h<.55?vec3(.03,.20,.13):vec3(.04,.09,.27);
  s=Sf(mix(a,vec3(.52,.49,.42),k),.5,vec2(sin(W.z*5.7+n.r*2.)*.55+(n.g-.5)*.5,(m.g-.5)*.5),.8,1.);s.c*=(.62+.55*pow(abs(sin(W.z*2.85+n.r)),.6))*(.65+.6*n.g)*mix(1.,.6,ss(.35,.7,m.r));}   // awnings: striped cloth, one of three colours by its tint, sagging between its ribs, dirty
 else if(l==SHUT){float y=w.y/.11,f=ss(.42,.16,fwidth(y)),p=(fract(y)-.5)*2.;vec3 k=vec3(u*SM[l],float(l));vec3 c=textureLod(sC,k,4.5).rgb;s=Sf(mix(vec3(lum(c)),c,.12)*vec3(.95,1.05,1.16)*1.25*(.75+.5*n.r)*(1.-.55*f*ss(.70,.95,abs(p))),.5,vec2(0.,p*.42*f),.72,1.);}   // slats by formula, dull; gone before they are finer than a point of the picture: the scan mirrored sky and lamps in blue and brown lines
 else if(!cloth&&!small&&l==PLAS){Sf b=ph(w/${num(L.TILE.brick)},BRI);b.c=b.c*2.2;float e=texture(dice,w*.047+.6).g+(n.b-.5)*.35,k=ss(.60,.62,e);s.c*=1.-.45*ss(.57,.60,e)*(1.-k);s=mx(s,b,k);}
 if(l==BRI||l==RBR){float co=floor(w.y/.075),st=h21(vec2(floor(w.x/.24+.5*mod(co,2.)),co)),far=ss(.05,.02,pw);s.c*=(.62+.76*texture(dice,w*.35).r)*mix(1.,.60+.8*st,far);{float r5=mod(co,8.);s.c*=(r5<1.?mix(.84,.62,far):1.)*(l==RBR?vec3(1.22,.90,.78):vec3(1.10,.96,.90));}   // every eighth course laid on edge, a little darker: seen from the ship, where single bricks are finer than a point
  s.c=mix(s.c,vec3(.36,.34,.30)*(.4+s.h),.60*ss(.58,.72,m.b+(n.g-.5)*.5));
  if(!small){float c=floor(w.x/5.3),h=h21(vec2(c,floor(w.y/6.8)));vec2 f=abs((fract(w/vec2(5.3,6.8))-.5)*vec2(5.3,6.8))-vec2(1.+h,1.4+h);s.c*=mix(1.,h>.8?.55:h>.62?1.6:1.,ss(.05,-.05,max(f.x,f.y)+(n.r-.5)*.25));}}
 if(!small&&l==CONC){vec2 z=vec2(2.4,1.8),e=z*.5-abs((fract(w/z)-.5)*z);float j=ss(.02+pw,.0,min(e.x,e.y));s.c*=(.78+.44*h21(floor(w/z)))*(1.-.65*j);s.ao*=1.-.5*j;}
 if(!small&&l==PAINT&&side>.5){vec2 z=vec2(1.25,2.6),c=floor(w/z),f=(fract(w/z)-.5)*z,e=z*.5-abs(f);float h=h21(c+3.),d=min(e.x,e.y),j=ss(.022+pw,.0,d);s.c*=.70+.6*h;s.g+=vec2(h-.5,fract(h*7.)-.5)*.10;
  Sf r=ph(u,RUST);float k=ss(.60,.72,n.r*.55+m.g*.35+.28*ss(.4,.0,d));s=mx(s,r,k);vec2 v=vec2(d-.07,(fract((e.x<e.y?w.y:w.x)*4.)-.5)*.25);s.c*=1.-.8*j;s.ao*=1.-.7*j;s.g+=v/.02*ss(.022,.012,length(v))*.4;}
 // black water from above, wet and shiny in its middle; soot; the street splashes up
 float a=texture(sN,vec3(w.x*.31,w.y*.13,float(AIRL))).r,b=texture(sN,vec3(w.x*.47+.3,w.y*.21,float(AIRL))).g,q=clamp(a*ss(.35,.6,n.b)+b*ss(.4,.65,n.a),0.,1.),run=ss(.42,.74,texture(dice,vec2(w.x*.13,w.y*.007)).b);
 s.c*=1.9*(1.-.78*q)*(1.-.5*run)*(.55+.90*n.r);s.ro=mix(s.ro*mix(.52,.72,n.b),.16,q*.8);s.g*=l==PLAS?.55:1.35;   // plaster is trowelled flat, more made it a lumpy mass; rain: the whole front shines at a flat angle, the relief breaks it
 s.ro=mix(s.ro,s.ro*.6,run);if(!small)s.c*=1.-.55*ss(2.6+n.g*2.,.0,w.y);
 return s;}`;
SCAN.FS=`vec3 q=vec3(U,float(la)),al=vec3(0),rm=vec3(.6,0.,1.);bool gives=la==LAMP||la==ROOM||la==FAR;float wet=0.;vec3 n=ng;
 {vec2 wv=abs(ng.x)>.5?W.zy:abs(ng.y)>.5?W.xz:W.xy;Sf s;if(gives||pane&&!up||mode>.5){s=ph(U,la);if(gives)s.c*=.25;if(la==LAMP){s.c=vec3(.02);s.g=vec2(0.);}}   // a sign has its letters from signC alone, else those of sheet 0 shine through as ghosts
    // in mirrors the plain picture is enough
  else if(up&&pane&&mode<.5)s=ph(U,la);
  else if(up&&la==ASPH)s=road(W.xz,U,false,wet);else if(up&&la==SLAB)s=road(W.xz,U,true,wet);
  else if(up&&la==PLAS){float x;Sf r=road(W.xz,W.xz/3.,false,x);s=r;float wo=ss(.30,.62,texture(dice,W.xz*.31).r*.55+texture(dice,W.xz*.06).g*.5+(r.h-.5)*.5);s.c=mix(vec3(.32,.31,.28)*(.4+r.h),r.c/max(Ti,vec3(.05)),1.-wo);wet=x;}
  else if(la>=PRO){s=ph(U,la);s.c*=(.55+.9*texture(dice,wv*.21).r)*mix(1.,.45,ss(.35,.0,W.y)*ss(.3,.7,texture(dice,wv*.4).g));s.ro*=mix(1.,.45,clamp(ng.y,0.,1.));}
  else s=wall(wv,U,la,small,abs(ng.y)>.2?-1.:abs(ng.x));
  al=(P[2]>.5?s.c:mean[la].rgb)*Ti;if(P[4]>.5)rm=vec3(s.ro,la==RUST?.10:la==PAINT?.10:la>=PRO?s.h:0.,s.ao);if(P[3]>.5&&mode<.5){vec2 g=s.g*(1.-ss(60.,170.,d)*.6);n=normalize(ng+t*g.x+b*g.y);}
  if(up&&pane){vec2 a=W.xz*.045+T*vec2(.012,.019),c=W.zx*.13-T*vec2(.03,.021);vec4 e=texture(dice,a),f=texture(dice,c);n=normalize(vec3((e.r-.5)*.30+(f.g-.5)*.16,1.,(e.g-.5)*.30+(f.b-.5)*.16));al=vec3(.004,.009,.013);rm=vec3(.17,0.,1.);wet=1.;}}`;
})();
