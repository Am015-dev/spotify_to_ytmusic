// LIVE.surf(gl, {n}): all surfaces of the avenue, painted once at the start by code, no picture is loaded. Three stacks n x n (1024) with smaller copies, one layer for each name in LIVE.LAYERS:
//   colour: rgb (sRGB, read as linear) + a = height 0..1 | normal: rg = slope along tangent and bitangent (n + T*(r*2-1) + B*(g*2-1)), b = height, a = 1 | rough: r = rough, g = metal, b = shade in the gaps
//   Light given off = emit * colour. asphalt, brick, redbrick: the fitted ones of film/fit/ground/ground.js (window.GROUNDFIT); the others are made here, K = measured on free photographs with surf-check.py (numbers only).
//   LIVE.TILE = metres of one tile. Order: pass A lays down colour, metal, height in mm, rough; pass B makes slope and gaps out of the height; emit and room are drawn with lines and letters.
(function(){
const LIVE=window.LIVE=window.LIVE||{},FIT={asphalt:'asphalt_02',brick:'brick_wall_10',redbrick:'red_brick'},KIND={concrete:0,plaster:1,paint:2,rust:3,slabs:4,shutter:5,glass:6,far:7},RANGE={concrete:16,plaster:16,paint:16,rust:8,slabs:24,shutter:48,glass:4,far:900};
const VS=`#version 300 es
layout(location=0)in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0,1);}`,H=`#version 300 es
precision highp float;precision highp int;in vec2 v;uniform float M,RG;`;
const A=H+`layout(location=0)out vec4 c;layout(location=1)out vec4 d;
uvec3 pc(uvec3 q){q=q*1664525u+1013904223u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;q^=q>>16u;q.x+=q.y*q.z;q.y+=q.z*q.x;q.z+=q.x*q.y;return q;}
vec3 h3(ivec2 i,ivec2 n,int s){return vec3(pc(uvec3(((i%n)+n)%n,s))>>8u)/16777216.;}
float vn(vec2 u,ivec2 n,int s){vec2 p=u*vec2(n),f=fract(p);ivec2 i=ivec2(floor(p));f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h3(i,n,s).x,h3(i+ivec2(1,0),n,s).x,f.x),mix(h3(i+ivec2(0,1),n,s).x,h3(i+1,n,s).x,f.x),f.y);}
float fb(vec2 u,ivec2 n,int s,int o){float a=.5,r=0.,w=0.;for(int i=0;i<o;i++){r+=a*vn(u,n,s+i);w+=a;n*=2;a*=.56;}return r/w-.5;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
// x = way to the nearest crack line, y = which field
vec2 cr(vec2 u,int n,int s){vec2 p=u*float(n);ivec2 i=ivec2(floor(p));float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 q=i+ivec2(x,y);vec3 r=h3(q,ivec2(n),s);float l=length(vec2(q)+r.xy-p);if(l<a){b=a;a=l;id=r.z;}else if(l<b)b=l;}return vec2(b-a,id);}
vec3 col;float hg,ro,me;
// dirt that ran down with the rain, longest where it starts at a joint
float runs(vec2 u,int s){return ss(.02,.26,fb(u+vec2(0,.0),ivec2(26,1),s,3)*.75+fb(u,ivec2(90,3),s+9,3)*.55);}
void main(){vec2 u=v*.5+.5,mm=u*M*1000.;vec2 uw=u+vec2(fb(u,ivec2(3),201,3),fb(u,ivec2(3),205,3))*.22;float big=fb(uw,ivec2(2),1,5),mid=fb(uw,ivec2(14),7,4),fine=fb(u,ivec2(110),13,3),dust=fb(u,ivec2(400),19,1);me=0.;ro=.8;hg=0.;col=vec3(.2);

#if KIND==0
 {vec2 j=u*vec2(4,6),f=fract(j),e=min(f,1.-f)*vec2(M*250.,M*166.);vec3 r=h3(ivec2(floor(j)),ivec2(4,6),3);float jo=ss(5.,1.,min(e.x,e.y)+mid*5.),tie=1e9;for(int i=0;i<4;i++){vec2 q=(vec2(float(i&1),float(i>>1))*.5+.25-f)*vec2(M*250.,M*166.);tie=min(tie,length(q));}
  float pit=ss(.80,.90,vn(uw,ivec2(150),41)*.70+vn(uw,ivec2(60),42)*.36),wet=runs(u,50),old=ss(.02,.22,big+mid*.7),crk=ss(.035,.0,cr(u+mid*.03,5,60).x)*ss(.03,.12,fb(u+.4,ivec2(3),63,2));
  col=vec3(.235,.222,.196)*(1.+big*.75+mid*.55+fine*.45+dust*.25)*(.86+.28*r.x);col=mix(col,vec3(.105,.098,.086),old*.45);col=mix(col,vec3(.085,.075,.062),wet*.62);col=mix(col,vec3(.21,.115,.055),ss(.12,.3,fb(u,ivec2(18,2),70,4))*.35);col*=1.-.55*jo;col*=1.-.6*pit;col*=1.-.7*crk;col*=1.-.75*ss(13.,9.,tie);
  hg=big*2.+mid*1.7+fine*.7+dust*.3+(r.y-.5)*1.6-jo*3.5-pit*1.8-crk*2.5-ss(13.,9.,tie)*6.;ro=.80+.12*fine-.18*wet;}

#elif KIND==1
 {float gone=ss(.185,.200,fb(u,ivec2(6),80,6)+.05*mid),rim=ss(.150,.190,fb(u,ivec2(6),80,6)+.05*mid)-gone,wet=runs(u,90),k=ss(.02,.0,cr(u+vec2(mid,fine)*.03,4,95).x)*ss(-.02,.1,fb(u,ivec2(3),97,2))*(1.-gone);
  col=vec3(.300,.275,.228)*(1.+big*.9+mid*.6+fine*.35+dust*.15);col=mix(col,vec3(.115,.105,.088),wet*.60);col=mix(col,vec3(.17,.17,.12),ss(.05,.28,fb(u,ivec2(7,2),101,4))*.4);vec3 un=vec3(.165,.122,.088)*(1.+mid*1.2+fine*1.1);col=mix(col,un,gone);col*=1.-.38*rim;col*=1.-.72*k;
  hg=big*3.+mid*1.3+fine*(.5+1.8*gone)+dust*.35-gone*5.-k*1.6;ro=.86-.12*wet+.08*fine;}

#elif KIND==2||KIND==3
 {vec2 j=u*vec2(4,2),f=fract(j),e=min(f,1.-f)*vec2(M*250.,M*500.);vec3 r=h3(ivec2(floor(j)),ivec2(4,2),5);float se=min(e.x,e.y),lap=ss(34.,30.,se),jo=ss(3.,.5,se),along=e.x<e.y?mm.y:mm.x;vec2 rv=vec2(se-17.,(fract(along/120.)-.5)*120.);float riv=ss(8.5,6.,length(rv)),near=ss(130.,0.,se);
  float ch=fb(u,ivec2(22),110,6),chip=KIND==3?1.:ss(.150,.168,ch+near*.075+.05*big+riv*.06),halo=ss(.07,.16,ch+near*.075+.05*big),drip=ss(.10,.30,fb(u,ivec2(44,2),120,4)+near*.05)*.8,scr=ss(.9,.99,vn(u*mat2(1,0,.0,1)+vec2(mid*.02,0),ivec2(6,300),130))*ss(.02,.2,fb(u,ivec2(5),131,3));
  float rn=fb(u,ivec2(9),140,6),pit=ss(.62,.74,vn(u,ivec2(160),141)*.6+vn(u,ivec2(60),142)*.4);vec3 ru=mix(vec3(.060,.024,.013),vec3(.235,.088,.026),ss(-.22,.22,rn+fine*.55));ru=mix(ru,vec3(.36,.155,.045),ss(.13,.30,rn+mid*.5)*.6);ru*=1.-.45*pit;
  vec3 pa=vec3(.150,.172,.180)*(.86+.24*r.x)*(1.+big*.65+mid*.35+fine*.12);pa=mix(pa,vec3(.075,.070,.062),runs(u,150)*.55);pa=mix(pa,vec3(.17,.075,.030),max(drip*.55,halo*.38));pa=mix(pa,vec3(.30,.31,.31),scr*.5);
  if(KIND==3)lap*=.5;col=mix(pa,ru,chip);col*=1.-.62*jo;col*=1.-.35*ss(12.,8.,length(rv))*(1.-riv);ro=mix(.44+.16*fine+.22*halo+.1*mid,.86-.1*rn,chip);me=mix(.0,.12,chip)+.5*scr*(1.-chip);
  hg=big*4.+(KIND==3?rn*1.6+fine*.9-pit*.7:-chip*.45+fine*.06+chip*fine*.8)+lap*1.6+riv*2.6-jo*3.;}

#elif KIND==4
 {ivec2 n=ivec2(4,5);vec2 j=u*vec2(n);j.x+=.5*float(int(floor(j.y))&1);ivec2 id=ivec2(floor(j));vec3 r=h3(id,n,6),r2=h3(id,n,8);vec2 f=fract(j),e=min(f,1.-f)*M*1000./vec2(n);float jo=ss(7.,2.5,min(e.x,e.y)+mid*6.),ed=ss(22.,0.,min(e.x,e.y)),st=ss(.70,.78,vn(u,ivec2(210),160)),brk=ss(.03,.0,cr(u+mid*.02,6,165).x)*step(.72,r2.x),gum=0.;for(int i=0;i<2;i++){vec2 q=u*vec2(9.)+float(i)*.37;vec3 g=h3(ivec2(floor(q)),ivec2(9),170+i);if(g.z<.4)gum=max(gum,ss(1.,.75,length((fract(q)-.2-.6*g.xy)*M*111./(10.+16.*g.z))+mid));}
  float oil=ss(.05,.25,big+mid*.6);col=mix(vec3(.205,.192,.170),vec3(.165,.160,.152),r.x)*(.78+.44*r.y)*(1.+big*.5+mid*.55+fine*.7+dust*.4);col=mix(col,vec3(.36,.34,.30),st*.3);col=mix(col,vec3(.085,.080,.072),oil*.5);col=mix(col,vec3(.045,.042,.038),gum*.75);col=mix(col,vec3(.040,.036,.030),max(jo,brk*.8));
  hg=(r.z-.5)*3.+(f.x-.5)*(r2.y-.5)*3.+(f.y-.5)*(r2.z-.5)*3.+mid*1.+fine*.8+dust*.4-jo*6.-brk*3.-ed*ed*1.2+gum*.7;ro=.80+.12*fine-.12*oil-.1*gum;}

#elif KIND==5
 {float sl=u.y*20.,f=fract(sl);vec3 r=h3(ivec2(0,int(floor(sl))),ivec2(1,20),9);float x=abs(f-.5)*2.,cv=1.-pow(x,2.6),gr=ss(.78,1.,x);float dent=fb(u,ivec2(3,5),180,3),ch=ss(.17,.19,fb(u,ivec2(18,26),183,5)+gr*.05);
  col=vec3(.215,.225,.230)*(.86+.28*r.x)*(1.+big*.5+mid*.4+fine*.2);col=mix(col,vec3(.060,.052,.043),gr*.72);col=mix(col,vec3(.075,.068,.058),runs(u,190)*.5);col=mix(col,vec3(.17,.070,.026)*(1.+fine),ch);hg=cv*13.+dent*9.+fine*.15;ro=.46+.3*ch+.2*gr+.14*mid;me=.35*(1.-ch)*(1.-gr);}

#elif KIND==6
 {float sm=ss(.0,.3,mid+big),sp=ss(.74,.8,vn(u,ivec2(190),200)),wet=runs(u,205);col=vec3(.014,.017,.020)*(1.+big);col=mix(col,vec3(.060,.056,.048),wet*.45+sp*.25+sm*.15);hg=big*1.6+mid*.10;ro=.07+.20*wet+.10*sm+.2*sp;}

#else
 {vec2 j=u*vec2(10,8),f=fract(j);ivec2 id=ivec2(floor(j));vec3 r=h3(id,ivec2(10,8),210),q=h3(ivec2(id.x/3,id.y),ivec2(4,8),211);float w=ss(.16,.18,f.x)*ss(.86,.84,f.x)*ss(.24,.26,f.y)*ss(.84,.82,f.y),on=max(step(r.x,.20),step(q.x,.16));vec3 t=mix(vec3(1.,.56,.24),vec3(.62,.84,1.),step(.62,mix(r.y,q.y,.6)));float in_=.45+.55*ss(.25,.8,f.y+.3*(r.z-.5));if(r.z>.6)in_*=ss(.30,.42,abs(f.x-.5)+.1);
  col=vec3(.013,.013,.015)*(1.+big+mid);col=mix(col,vec3(.004,.005,.008)+t*on*in_*(.25+.75*r.y*r.y),w);hg=-w*300.+ss(.10,.05,min(f.x,1.-f.x))*140.;ro=mix(.8,.12,w);}
#endif
 float z=clamp(hg/RG+.5,0.,.99999)*255.;c=vec4(clamp(col,.002,1.),me);d=vec4(floor(z)/255.,fract(z),clamp(ro,.04,1.),1.);}`;
// pass B: from the height; mode 1: the fitted grounds, only sorted into the three stacks
const B=H+`uniform sampler2D a,b;uniform highp sampler2DArray ga,gb;uniform int mode;layout(location=0)out vec4 c;layout(location=1)out vec4 n;layout(location=2)out vec4 r;int S;
float Z(ivec2 p){vec2 t=texelFetch(b,(p+S*4)%S,0).xy;return((t.x*255.+t.y)/255.-.5)*RG;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);if(mode==1){vec4 x=texelFetch(ga,ivec3(p,0),0),y=texelFetch(gb,ivec3(p,0),0);c=x;n=vec4(y.xy,x.a,1);r=vec4(y.z,0,y.w,1);return;}
 if(mode==2){vec4 x=texelFetch(a,p,0);c=vec4(x.rgb,.5);n=vec4(.502,.502,.5,1);r=vec4(.30,0,1,1);return;}
 S=textureSize(b,0).x;float mm=M*1000./float(S),h=Z(p);vec2 g=vec2(Z(p-ivec2(1,0))-Z(p+ivec2(1,0)),Z(p-ivec2(0,1))-Z(p+ivec2(0,1)))/(2.*mm);float o=0.;for(int i=0;i<16;i++){float t=float(i)*2.4,q=1.5+float(i)*.7;vec2 k=vec2(cos(t),sin(t))*q;o+=clamp((Z(p+ivec2(round(k)))-h)/(q*mm),0.,1.5);}
 vec4 q=texelFetch(a,p,0),e=texelFetch(b,p,0);c=vec4(q.rgb,h/RG+.5);n=vec4(g/sqrt(1.+dot(g,g))*.5+.5,h/RG+.5,1);r=vec4(e.z,q.a,1./(1.+3.*o/16.),1);}`;
// ---- letters and rooms, drawn with the browser's own pen. White = as bright as its tube; the world gives the colour
const ctx=n=>{const c=new OffscreenCanvas(n,n);return c.getContext('2d',{willReadFrequently:false});},rnd=s=>()=>(s=Math.imul(s,1103515245)+12345>>>0)/4294967296;
const TALL=['HOTEL','NOODLES','PARTS','ARCADE','PAWN','CLINIC','LIQUOR','GARAGE'],WIDE=['NIGHT MARKET','REPAIR 24H','TEA HOUSE','CASH + LOAN','LAUNDRY','FISH & RICE','TOOLS','BAR','RECORDS','PHARMACY','KEYS CUT','DUMPLINGS','TAILOR','ELECTRONICS','GYM','PRINT SHOP','BARBER','NO VACANCY'];
// places on the layer emit: 8 tall ones above (1/8 x 5/8), 18 wide ones below (1/3 x 1/16), a white corner at 0,0 for plain lamps
LIVE.signUV={tall:i=>{i%=8;return[i/8+.003,.378,(i+1)/8-.003,.997];},wide:i=>{i%=18;const x=i%3,y=i/3|0;return[x/3+.004,.018+y*.0595,(x+1)/3-.004,.018+(y+1)*.0595-.003];},white:[.002,.002,.008,.008]};
function emit(n){const g=ctx(n),R=rnd(5);g.fillStyle='#000';g.fillRect(0,0,n,n);g.textAlign='center';g.textBaseline='middle';const box=u=>[u[0]*n,(1-u[3])*n,(u[2]-u[0])*n,(u[3]-u[1])*n];
 const tube=(draw,w)=>{g.lineJoin='round';for(const[k,s]of[[w*3.4,'rgba(255,255,255,.10)'],[w*2,'rgba(255,255,255,.22)'],[w,'#fff']]){g.lineWidth=k;g.strokeStyle=s;draw();}};
 TALL.forEach((t,i)=>{const[x,y,w,h]=box(LIVE.signUV.tall(i)),plate=i%3===1;g.fillStyle=plate?'#c9c9c9':'#141414';g.fillRect(x,y,w,h);const L=[...t],st=h*.86/Math.max(5,L.length),f=Math.min(w*.72,st*.92),y0=y+h/2-st*(L.length-1)/2;g.font='900 '+f+'px "DejaVu Sans","Arial Black",Arial,sans-serif';L.forEach((c,j)=>{const cy=y0+st*j;if(j===2&&i===4){g.fillStyle='#2a2a2a';g.fillText(c,x+w/2,cy);return;}if(plate){g.fillStyle='#050505';g.fillText(c,x+w/2,cy);}else tube(()=>g.strokeText(c,x+w/2,cy),f*.07);});if(!plate)tube(()=>g.strokeRect(x+w*.08,y+w*.08,w*.84,h-w*.16),w*.03);
  for(let k=0;k<26;k++){g.fillStyle='rgba(0,0,0,'+(.08+.2*R())+')';const a=x+R()*w;g.fillRect(a,y+R()*h*.5,1+R()*5,h*R()*.6);}});
 WIDE.forEach((t,i)=>{const[x,y,w,h]=box(LIVE.signUV.wide(i)),plate=i%2;g.fillStyle=plate?'#bdbdbd':'#101010';g.fillRect(x,y,w,h);g.font='800 '+h*.62+'px "DejaVu Sans",Arial,sans-serif';if(plate){for(let k=0;k<9;k++){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+w*(k+.3)/9,y,w*.045,h);}g.fillStyle='#070707';g.fillText(t,x+w/2,y+h*.54,w*.92);}else tube(()=>g.strokeText(t,x+w/2,y+h*.54,w*.9),h*.055);for(let k=0;k<9;k++){g.fillStyle='rgba(0,0,0,'+(.1+.25*R())+')';g.fillRect(x+R()*w,y,1+R()*6,h);}});
 g.fillStyle='#fff';g.fillRect(0,n-n*.012,n*.012,n*.012);return g.canvas;}
// 16 back walls of rooms and shops: shelves, pictures, doors, people as dark shapes; lamp light from above
function room(n){const g=ctx(n),s=n/4,R=rnd(77);for(let i=0;i<16;i++){g.save();g.beginPath();g.rect(i%4*s,(i>>2)*s,s,s);g.clip();g.translate(i%4*s,(i>>2)*s);const hue=[30,38,24,200,45,15,210,34][R()*8|0],C=(l,a=1,h=hue,q=22)=>`hsla(${h},${q}%,${l}%,${a})`,rc=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*s,y*s,w*s,h*s);};
  const w=g.createLinearGradient(0,0,0,s);w.addColorStop(0,C(74));w.addColorStop(.45,C(50));w.addColorStop(1,C(20));g.fillStyle=w;g.fillRect(0,0,s,s);if(i%3===0)for(let k=0;k<14;k++)rc(k/14,0,.012,1,C(30,.35));rc(0,.93,1,.07,C(9));
  const k=i%4;if(k===0||k===3){const x=.05+.35*R(),W=.4+.2*R();rc(x,.18,W,.76,C(13));for(let r=0;r<5;r++){rc(x+.015,.20+r*.145,W-.03,.125,C(24));for(let q=x+.02;q<x+W-.05;){const b=.012+.03*R(),h=.05+.07*R();rc(q,.325+r*.145-h,b,h,C(15+50*R(),1,R()*360|0,35));q+=b+.004;}}}
  if(k===1){rc(.62,.30,.24,.64,C(12));rc(.64,.32,.20,.62,C(27));for(let q=0;q<3;q++){const x=.06+q*.18;rc(x,.22+.05*R(),.13,.17,C(10));rc(x+.01,.235+.05*R(),.11,.13,C(35+30*R(),1,R()*360|0,30));}rc(.05,.68,.5,.25,C(11));rc(.05,.60,.08,.33,C(13));rc(.47,.60,.08,.33,C(13));}
  if(k===2){for(let q=0;q<4;q++){rc(.04+q*.24,.52,.21,.10,C(16));rc(.06+q*.24,.38,.13,.13,C(8));rc(.068+q*.24,.39,.114,.105,'hsl(205,55%,62%)');}rc(0,.62,1,.32,C(14));rc(0,.05,1,.025,C(92));}
  const men=R()<.62?1+(R()*2|0):0;for(let q=0;q<men;q++){const x=.18+.64*R(),h=.60+.08*R(),y=.94-h;g.fillStyle='hsl(20,14%,'+(4+4*R())+'%)';g.beginPath();g.arc(x*s,(y+.05)*s,.042*s,0,7);g.fill();g.beginPath();g.moveTo((x-.03)*s,(y+.08)*s);g.quadraticCurveTo((x-.10)*s,(y+.10)*s,(x-.10)*s,(y+.34)*s);g.lineTo((x-.06)*s,.95*s);g.lineTo((x+.06)*s,.95*s);g.lineTo((x+.10)*s,(y+.34)*s);g.quadraticCurveTo((x+.10)*s,(y+.10)*s,(x+.03)*s,(y+.08)*s);g.fill();}
  const l=g.createRadialGradient(s/2,0,0,s/2,0,s*1.1);l.addColorStop(0,'rgba(255,250,235,.45)');l.addColorStop(.5,'rgba(255,250,235,0)');l.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=l;g.fillRect(0,0,s,s);g.restore();}return g.canvas;}

// for the drawing shader: s_all() reads the three stacks and takes away the repeat: the same layer, 7 times larger and turned, moves the brightness. Costs one small sample more
LIVE.SAMPLE=`struct Surf{vec3 c;vec2 g;float h,ro,me,ao;};
Surf s_all(sampler2DArray SC,sampler2DArray SN,sampler2DArray SR,vec2 uv,float l){vec3 k=vec3(uv,l);vec4 a=texture(SC,k),b=texture(SN,k),r=texture(SR,k);if(l<6.5||l>7.5&&l<9.5){float m=dot(textureLod(SC,vec3(.5,.5,l),20.).rgb,vec3(.33)),w=dot(texture(SC,vec3(uv.y*.137+.31,uv.x*.137+.17,l),4.5).rgb,vec3(.33));a.rgb*=clamp(1.+1.1*(w/m-1.),.6,1.5);}return Surf(a.rgb,b.xy*2.-1.,b.z,r.r,r.g,r.b);}`;
LIVE.surf=(gl,o={})=>{const n=o.n||1024,names=LIVE.LAYERS,D=names.length,lev=Math.log2(n)+1,sh=(k,t)=>{const s=gl.createShader(k);gl.shaderSource(s,t);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('LIVE.surf: '+gl.getShaderInfoLog(s));return s;},prog=t=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,t));gl.linkProgram(p);return p;},pb=prog(B),u=(p,k)=>gl.getUniformLocation(p,k);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic'),stack=(f,d,l)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,l,f,n,n,d);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,l>1?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST);if(l>1&&aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,o.aniso||4);return t;},flat=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,n,n);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t;};
 gl.activeTexture(gl.TEXTURE0);const out=[stack(gl.SRGB8_ALPHA8,D,lev),stack(gl.RGBA8,D,lev),stack(gl.RGBA8,D,lev)],ga=stack(gl.SRGB8_ALPHA8,1,1),gb=stack(gl.RGBA8,1,1),ta=flat(gl.SRGB8_ALPHA8),tb=flat(gl.RGBA8),F1=gl.createFramebuffer(),F2=gl.createFramebuffer(),va=gl.createVertexArray(),vb=gl.createBuffer(),CA=[0,1,2].map(i=>gl.COLOR_ATTACHMENT0+i);
 gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,F1);[ta,tb].forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,CA[i],gl.TEXTURE_2D,t,0));gl.drawBuffers(CA.slice(0,2));
 names.forEach((k,i)=>{let mode=0;if(FIT[k]){if(!window.GROUNDFIT)throw Error('LIVE.surf needs film/fit/ground/ground.js');GROUNDFIT.bake(gl,VS,FIT[k],ga,gb,0,n);mode=1;}else if(k==='emit'||k==='room'){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,k==='emit'?emit(n):room(n));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);mode=2;}
  else{gl.bindFramebuffer(gl.FRAMEBUFFER,F1);gl.viewport(0,0,n,n);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);const pa=prog(A.replace('es\n','es\n#define KIND '+KIND[k]+'\n'));gl.useProgram(pa);gl.uniform1f(u(pa,'M'),LIVE.TILE[k]);gl.uniform1f(u(pa,'RG'),RANGE[k]);gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteProgram(pa);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,F2);out.forEach((t,j)=>gl.framebufferTextureLayer(gl.FRAMEBUFFER,CA[j],t,0,i));gl.drawBuffers(CA);gl.viewport(0,0,n,n);gl.useProgram(pb);[[gl.TEXTURE_2D,ta,'a'],[gl.TEXTURE_2D,tb,'b'],[gl.TEXTURE_2D_ARRAY,ga,'ga'],[gl.TEXTURE_2D_ARRAY,gb,'gb']].forEach(([T,t,m],j)=>{gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(T,t);gl.uniform1i(u(pb,m),j);});gl.uniform1i(u(pb,'mode'),mode);gl.uniform1f(u(pb,'M'),LIVE.TILE[k]);gl.uniform1f(u(pb,'RG'),RANGE[k]||1);gl.drawArrays(gl.TRIANGLES,0,3);});
 gl.activeTexture(gl.TEXTURE0);for(const t of out){gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);for(const t of[ga,gb,ta,tb])gl.deleteTexture(t);gl.deleteFramebuffer(F1);gl.deleteFramebuffer(F2);gl.deleteBuffer(vb);gl.deleteVertexArray(va);gl.deleteProgram(pb);
 return{colour:out[0],normal:out[1],rough:out[2],n,layers:D,mb:Math.round(D*3*4*n*n*1.333/1048576)};};
})();
