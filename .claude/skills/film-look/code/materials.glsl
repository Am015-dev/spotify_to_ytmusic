// Materials by code for WebGL2 (paste after "#version 300 es" and the precision lines). After cab-9-chase (MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase), rewritten for the browser.
// Units are metres. Every function is a pure function of place, seed and time.
uvec3 pcg3(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 hash33(ivec3 p){return vec3(pcg3(uvec3(p))>>8u)*(1./16777216.);}
vec3 hash32(vec2 p,uint s){return hash33(ivec3(ivec2(floor(p)),int(s)));}
vec3 noise3(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash33(i),hash33(i+ivec3(1,0,0)),f.x),mix(hash33(i+ivec3(0,1,0)),hash33(i+ivec3(1,1,0)),f.x),f.y),mix(mix(hash33(i+ivec3(0,0,1)),hash33(i+ivec3(1,0,1)),f.x),mix(hash33(i+ivec3(0,1,1)),hash33(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float noise(vec3 p){return noise3(p).x;}
float fbm(vec3 p,int oct){float a=.5,s=0.,n=0.;for(int i=0;i<oct;i++){s+=a*noise(p);n+=a;p=p*2.03+17.1;a*=.5;}return s/n;}   // phone: 3 octaves, laptop: 5
vec3 bump(vec3 N,vec3 p,float k){return normalize(N+(noise3(p)-.5)*k);}
struct Surf{vec3 N,Nc,base;float rough,metal,coat,coatRough;vec3 emit;};   // N = dry material, Nc = the skin of water or varnish over it
// Worn paint. amount 0 = new, .3 = old taxi, .6 = scrap. low 0..1 = near the ground.
void worn(inout Surf s,vec3 p,vec3 paint,float amount,float low,int oct){
  float big=fbm(p*1.7,oct),mid=fbm(p*7.+3.1,oct),fine=noise(p*46.),drip=fbm(vec3(p.x*13.,p.y*1.1,p.z*13.),3);
  float r=amount+.24*low+(big-.5)*1.5+(mid-.5)*.75+(drip-.5)*.45+(fine-.5)*.1-.5;
  float rust=smoothstep(0.,.07,r),prim=smoothstep(-.06,-.01,r),stain=smoothstep(-.32,0.,r);
  vec3 rc=mix(vec3(.06,.02,.009),vec3(.42,.145,.036),clamp(mid*1.5-.25+(fine-.5)*.5,0.,1.));rc=mix(rc,vec3(.5,.23,.07),smoothstep(.62,.8,drip)*.6);
  vec3 c=paint*(.72+.42*big);c=mix(c,c*vec3(.62,.42,.28),stain*.65);c=mix(c,vec3(.21,.17,.145),prim*(1.-rust));s.base=mix(c,rc,rust);
  s.rough=mix(mix(.42,.62,stain),.86,rust);s.metal=0.;s.coat=mix(1.,.45,rust);s.coatRough=mix(.06+.1*stain,.24,rust);s.N=bump(s.N,p*60.,.65*rust+.02);s.Nc=bump(s.Nc,p*34.,.22*rust+.012);}
void droplets(inout Surf s,vec3 p,float k){vec3 q=p*42.;vec3 h=hash33(ivec3(floor(q))),d=fract(q)-.5-(h-.5)*.4;if(h.x<.5&&length(d)<.36)s.Nc=normalize(s.Nc+d*2.6*k);}
// rings of rain drops: g = slope of the water
void ringWave(vec2 p,float t,uint s,out vec2 g){vec2 c=floor(p);g=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=c+vec2(x,y);vec3 h=hash32(q,s);float tt=t*1.7+h.z;vec3 k=hash32(q+57.,s+uint(int(floor(tt))));float age=fract(tt);
  vec2 d=p-q-k.xy;float r=length(d),e=r-age*.85,a=exp(-e*e*260.)*(1.-age)*(1.-age);g+=d/max(r,1e-3)*cos(e*48.)*a;}}
// Wet asphalt. q = place on the ground, low 0..1 = ruts, kerbs, hollows where water stands
void wetRoad(inout Surf s,vec2 q,float t,float low,float dist,int oct){float nA=fbm(vec3(q*.35,1.),oct),nB=fbm(vec3(q*3.1,2.),oct),nC=noise(vec3(q*38.,3.)),nD=fbm(vec3(q*.085,4.),4);
  vec3 c=mix(vec3(.03),vec3(.068),nB)*(.65+.7*nC);c*=mix(1.,.6,step(.63,noise(vec3(floor(q/vec2(3.7,5.3)),7.))));c*=1.-.65*smoothstep(.016,0.,abs(fbm(vec3(q*.9,9.),4)-.5));
  float pud=smoothstep(.43,.54,nD*.75+nA*.3+low*.13);s.base=c*mix(.85,.55,pud);s.rough=mix(.72,.9,nC);s.metal=0.;s.coat=2.2;s.coatRough=mix(.11+.08*nC,.025,pud);
  s.N=bump(s.N,vec3(q*45.,0.),.35);vec3 w=(noise3(vec3(q*26.,5.))-.5)*.17+(noise3(vec3(q*2.3,6.))-.5)*.045;vec2 g=vec2(0),g2;if(dist<40.){ringWave(q*3.1,t,11u,g);ringWave(q*4.7+9.,t+.37,12u,g2);g+=g2;}
  s.Nc=normalize(s.Nc+vec3(w.x,0,w.y)*mix(1.,.07,pud)+vec3(g.x,0,g.y)*mix(.05,.13,pud));}
// A room behind a flat pane. uv: whole numbers = one window; d = view ray in window units (x along the wall, y up, z into the house). lit = share of lit rooms
vec3 room(vec2 uv,vec3 d,float depth,uint seed,float lit){vec2 cell=floor(uv),f=fract(uv);vec3 h=hash32(cell,seed);float on=step(h.x,lit);vec3 warm=mix(vec3(1,.56,.24),vec3(1,.76,.47),h.y),cool=mix(vec3(.72,.88,1),vec3(.85,1,.9),h.y),col=mix(warm,cool,step(.8,h.z));
  float power=on*mix(.4,2.1,h.z*h.z)+.004;d.z=max(d.z,1e-3);vec3 dd=vec3(d.xy,d.z/depth);float tx=(d.x>0.?1.-f.x:f.x)/max(abs(d.x),1e-4),ty=(d.y>0.?1.-f.y:f.y)/max(abs(d.y),1e-4),tz=1./dd.z,t=min(tx,min(ty,tz));vec3 q=vec3(f,0)+dd*t,c,wall=mix(vec3(.75),h.zxy,.25);
  if(t==tz){c=wall*.75;vec2 g=abs(fract(q.xy*vec2(2,1)+h.xy)-.5);if(g.x<.17&&abs(q.y-.55)<.16)c*=mix(vec3(.25),h.yzx,.6);}                         // back wall with a picture
  else if(t==ty)c=d.y>0.?wall*.6+step(abs(q.x-.5),.28)*step(abs(q.z-.45),.13)*5.:wall*vec3(.35,.27,.22);else c=wall*.6;c*=1.-.45*q.z;                  // ceiling with a lamp, floor, sides
  float tf=.45/dd.z;vec2 fp=f+d.xy*tf;if(tf<t&&fp.x>0.&&fp.x<1.){if(fp.y<.2+.16*hash33(ivec3(int(fp.x*5.),ivec2(cell))).x)c=wall*.12;vec2 pp=vec2(fp.x-.2-.6*h.x,fp.y);if(h.y>.6&&(length((pp-vec2(0,.55))*vec2(1,1.2))<.055||(abs(pp.x)<.085&&pp.y<.49)))c=vec3(.03);} // furniture, somebody at home
  float bl=fract(h.z*5.);if(bl<.3)c=mix(c,vec3(.55)*(.7+.3*sin(f.x*70.+3.*sin(f.x*9.))),step(.14+bl*.6,abs(f.x-.5))*.95);else if(bl>.62&&f.y>1.35-bl)c=mix(c,vec3(.5),.35+.6*step(.35,fract(f.y*26.)));                       // curtains, blinds
  return c*col*power;}
// Neon from a distance d to the tube, in tube widths; flicker for one in ten
vec3 neon(vec3 c,float d,float t,float id){float fl=id>.9?.35+.65*step(.35,noise(vec3(t*13.,id*99.,1.))):1.,core=smoothstep(.42,.22,d),halo=exp(-max(d-.3,0.)*1.25)*.34;return(mix(c,vec3(1),.45*core)*core*9.+c*halo+c*.02)*fl;}
// Finishing: cool shadows, film curve, darker corners, grain. uv 0..1, c linear
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
vec3 finish(vec3 c,vec2 uv,float exposure,float grain){vec2 u=uv-.5;float r2=u.x*u.x+u.y*u.y*.6;c*=exposure*(1.-1.05*r2*(.55+r2));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(.9,1.,1.13),.55*exp(-l*5.));c=aces(max(mix(vec3(l),c,1.06),0.));c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));return c+(grain-.5)*(.026+.024*(1.-l));}
