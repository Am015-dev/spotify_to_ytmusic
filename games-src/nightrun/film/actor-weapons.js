/* Nightrun film look: the shots of every weapon, what the weapons leave in the air, pick-ups, shield, dash and EMP. All of it is ONE draw call: a quad each, the shape is worked out in the shader.
   Load after actor-fleet.js; it wraps ACTORS.make. Row: {kind: 'arm', s: shape name, x, y, dx, dy, a, b, c, k, al, z}: middle, direction, half length, half width (view pixels), colour, free number, strength, depth.
   ACTORS.arms(env, t, push, L, wall) turns the game's own lists into rows (called by parts/render/film.js; it only reads the game).
   Colour rule: own shots are cold and bright (cyan, ice, blue, mint, violet), pick-ups are pale, cool and without glow, warm light belongs to my ship, pink to the enemy alone. Each weapon is known by its SHAPE first. */
(function (ACTORS) { 'use strict';
  var N = 520, SH = {}; ['pulse', 'laser', 'swarm', 'beat', 'bolt', 'blade', 'disc', 'mine', 'frost', 'flame', 'wave', 'shell', 'shard', 'drone', 'echo', 'well', 'rail', 'charge', 'storm', 'heavy', 'ghost', 'ring', 'shield', 'neon', 'stand', 'dash', 'bubble', 'ice'].forEach(function (n, i) { SH[n] = i; });
  var ROUND = ['well', 'storm', 'ring', 'bubble', 'charge', 'stand', 'wave', 'mine', 'disc', 'blade', 'ice'].reduce(function (m, k) { return m | 1 << SH[k]; }, 0);   // these need a square
  var VS = 'layout(location=0)in vec2 q;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;layout(location=4)in vec4 i3;uniform vec2 R,J;out vec2 p;flat out vec2 S,D,Q;flat out vec3 C,L;flat out float K,A;flat out int M;'
    + 'void main(){M=int(i1.w+.5);S=i1.xy;D=i0.zw;C=i2.xyz;K=i2.w;L=i3.xyz;A=i3.w;Q=((1<<M)&' + ROUND + ')!=0?S.xx*1.08+12.:S+vec2(16.);vec2 h=Q;p=(q*2.-1.)*h;vec2 x=i0.xy+D*p.x+vec2(-D.y,D.x)*p.y;x=(x+J)/R*2.-1.;gl_Position=vec4(x.x,-x.y,1.-i1.z*2.,1);}';
  var FS = 'in vec2 p;flat in vec2 S,D,Q;flat in vec3 C,L;flat in float K,A;flat in int M;uniform float T;out vec4 o;const vec3 INK=vec3(.004,.006,.03),W=vec3(.93,.98,1.);vec3 e;float a,f;'
    + 'float h1(float n){return fract(sin(n*127.1)*43758.5);}float h2(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5);}float ns(vec2 v){vec2 i=floor(v),g=fract(v);g=g*g*(3.-2.*g);return mix(mix(h2(i),h2(i+vec2(1,0)),g.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),g.x),g.y);}'
    + 'float in_(float d){return 1.-smoothstep(-f,f,d);}void ov(vec3 c,float q){q=clamp(q,0.,1.);e=e*(1.-q)+c*q;a=a*(1.-q)+q;}float cap(vec2 v,float x0,float x1,float r){v.x-=clamp(v.x,x0,x1);return length(v)-r;}float bx(vec2 v,vec2 c,vec2 h){vec2 d=abs(v-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}'
    // energy: soft glow, thin dark edge so that it also reads on bright ground, colour, white heart
    + 'void en(float d,float dc,float g){e+=C*.42*exp(-max(d,0.)/g);ov(INK,.75*(1.-smoothstep(.6,2.2,d)));ov(C,in_(d));ov(W,1.-smoothstep(-1.,.7,dc));}'
    // metal: lit from above on the screen and by the lamp of the place
    + 'void me(float d,vec3 n,vec3 b){ov(INK,1.-smoothstep(.7,1.7,d));vec2 s=D*n.x+vec2(-D.y,D.x)*n.y;ov(b*(.35+.75*max(-s.y*.8+n.z*.5,0.))+L*.5*pow(1.-n.z,1.5)+vec3(.5,.6,.65)*pow(max(dot(normalize(vec3(s,n.z)),normalize(vec3(-.3,-.7,.65))),0.),18.),in_(d));}'
    + 'vec3 rnd(vec2 v,float r){v/=r;return vec3(v,sqrt(max(1.-dot(v,v),0.)));}'
    + 'void main(){f=fwidth(p.x)*.8;e=vec3(0);a=0.;float x=p.x/S.x,y=abs(p.y),r=length(p),g=atan(p.y,p.x),d,w;'
    // drop: round head, short tail
    + 'if(M==0){w=x>.35?S.y*sqrt(max(1.-pow((x-.35)/.65,2.),0.)):S.y*pow(clamp((x+1.)/1.35,0.,1.),1.2);d=max(y-w,abs(p.x)-S.x);en(d,length(p-vec2(S.x*.35,0.))-S.y*.45,4.);}'
    // lance: long, straight, pointed at both ends, light running along it
    + 'else if(M==1){w=S.y*smoothstep(-1.,-.2,x)*smoothstep(1.,.8,x);en(y-w,y-w*.45,5.);e+=C*.8*pow(.5+.5*sin(p.x*.32-T*42.),8.)*exp(-y/2.4)*step(abs(x),1.);}'
    // missile: dark body with fins, a wavy tail of light behind
    + 'else if(M==2){float q=clamp(-x*1.3+.05,0.,1.);w=1.5+3.4*q;d=y-w*(.55+.6*ns(vec2(p.x*.22+T*26.,2.)));float s=p.y-sin(p.x*.28+T*24.)*2.4*q;e+=(C*.95*exp(-s*s/(2.+9.*q))+W*.9*exp(-s*s/2.)*(1.-q))*smoothstep(-1.,-.5,x)*step(x,.1);d=cap(p,S.x*.12,S.x*.72,2.7);d=min(d,max(y-(S.x*.4-p.x)*.9,max(p.x-S.x*.42,S.x*.02-p.x)));me(d,vec3(0.,clamp(p.y/3.4,-1.,1.),.7),vec3(.5,.58,.7));ov(C,in_(cap(p,S.x*.74,S.x*.8,1.8)));}'
    // cannon: a heavy slug with two bands of light and a bow of pressure before it
    + 'else if(M==3){w=S.y*.62;d=cap(p,-S.x*.45,S.x*.3,w);e+=C*.5*exp(-max(d,0.)/6.);e+=C*exp(-y*y/14.)*smoothstep(-1.,-.4,x)*step(x,-.3)*.9;me(d,vec3(0.,clamp(p.y/w,-1.,1.),sqrt(max(1.-p.y*p.y/w/w,0.))),vec3(.34,.42,.55));float b=min(abs(p.x+S.x*.32),abs(p.x-S.x*.02))-1.3;ov(mix(C,W,.5),in_(max(b,d+.6)));ov(W,in_(length(p-vec2(S.x*.42,0.))-w*.42));vec2 v=p-vec2(-S.x*.1,0.);float rr=length(v),an=abs(atan(v.y,v.x));en(max(abs(rr-S.x*.98)-1.7*(1.-an/1.05),(an-1.05)*9.),9.,3.);}'
    // lightning between two places
    + 'else if(M==4){float u=(p.x+S.x),i=floor(u/11.),q=fract(u/11.),t=floor(T*22.)+K*7.,am=S.y*smoothstep(0.,14.,u)*smoothstep(0.,14.,2.*S.x-u),z=mix(h2(vec2(i,t)),h2(vec2(i+1.,t)),q)*2.-1.,z2=mix(h2(vec2(i,t+3.)),h2(vec2(i+1.,t+3.)),q)*2.-1.;float in1=step(0.,u)*step(u,2.*S.x);d=abs(p.y-z*am);en(mix(99.,d-1.7,in1),mix(99.,d-.5,in1),4.);d=abs(p.y-z2*am*1.3);e+=C*.8*exp(-d*d/1.6)*in1;}'
    // blade: a sickle that cuts forward
    + 'else if(M==5){d=max(r-S.x,S.x*.86-length(p+vec2(S.x*.52,0.)));en(d,d+S.x*.2,5.);e+=C*.3*smoothstep(-1.4,0.,x)*exp(-abs(r-S.x*.8)/3.)*step(p.x,0.);}'
    // saw: a steel wheel with teeth, bright rim, hub
    + 'else if(M==6){float sp=g+T*17.,tt=fract(sp*11./6.2832);d=r-S.x*(.8+.2*tt);e+=C*.6*exp(-max(d,0.)/4.);me(d,vec3(p/S.x*.6,.75),vec3(.42,.5,.6)*(.7+.3*sin(sp*3.+r*.6)));en(abs(r-S.x*.66)-1.1,9.,1.5);ov(W,in_(r-S.x*.24));ov(INK,in_(r-S.x*.1));}'
    // mine: a round body with spikes and a heart that beats
    + 'else if(M==7){float an=g+T*.8,k=pow(abs(cos(an*4.)),14.);d=r-S.x*(.58+.42*k);e+=C*(.25+.4*K)*exp(-max(d,0.)/6.);me(d,rnd(p,S.x*.62+.01),vec3(.5,.38,.85));en(abs(r-S.x*.42)-.7,9.,1.);ov(mix(C*.35,W,K),in_(r-S.x*.22));}'
    // ice: a broken crystal spear, flakes round it
    + 'else if(M==8){float pr=S.x*.22,s=floor(p.x/pr),v=.4+.6*h1(s+floor(K*9.)+step(0.,p.y)*7.),q=fract(p.x/pr);w=S.y*smoothstep(-1.,.3,x)*smoothstep(1.,.5,x)*(.35+.8*v*(1.-q));d=y-w;e+=C*.4*exp(-max(d,0.)/5.);ov(INK,.8*(1.-smoothstep(.6,2.,d)));ov(mix(C*.62,W,smoothstep(.75,.15,y/max(w,.1)+q*.35)),in_(d));vec2 c=floor((p-vec2(T*-60.,0.))/6.),z=fract((p-vec2(T*-60.,0.))/6.)-.5;e+=W*step(.84,h2(c))*smoothstep(.3,.0,max(abs(z.x),abs(z.y))+min(abs(z.x),abs(z.y)))*smoothstep(-1.1,-.6,x)*step(x,.4)*step(y,S.y+7.);}'
    // torch: a cone of blue gas fire, open and thin at its end so that nothing hides in it
    + 'else if(M==9){float u=(p.x+S.x)/(2.*S.x),an=y/max(2.+(p.x+S.x)*K,1.),n=ns(vec2(p.x*.05-T*9.,p.y*.12))*.5+ns(vec2(p.x*.11-T*15.,p.y*.21+9.))*.3+ns(vec2(p.x*.23-T*24.,p.y*.4+4.))*.2,b=smoothstep(1.05,.35,an+(n-.5)*.8)*smoothstep(1.,.45,u+(n-.5)*.7)*step(0.,u);e+=mix(vec3(.08,.2,1.),C,b)*b*.75+W*smoothstep(.55,1.,b)*smoothstep(.5,.0,u)*.8;}'
    // wave: three bows, one behind the other
    + 'else if(M==10){for(int i=2;i>=0;i--){float q=float(i),R=S.x*(1.-.2*q);vec2 v=p+vec2(S.x*.42+q*5.,0.);float rr=length(v),an=abs(atan(v.y,v.x));en(max(abs(rr-R*1.3)-(3.2-q)*(1.-an/.95),(an-.95)*R),i==0?max(abs(rr-R*1.3)-1.3*(1.-an/.8),(an-.8)*R):9.,4.);}}'
    // shrapnel shell: a ribbed cone, its ribs glow: it is about to burst
    + 'else if(M==11){w=S.y*(x>.2?sqrt(max(1.-pow((x-.2)/.8,2.),0.)):1.)*(x<-.55?.75:1.);d=max(y-w,-p.x-S.x*.8);e+=C*.45*exp(-max(d,0.)/5.);me(d,vec3(0.,clamp(p.y/w,-1.,1.),.6),vec3(.4,.46,.56));float b=abs(fract((p.x-S.x*.2)/(S.x*.42))-.5)*S.x*.42-.9;ov(mix(C,W,.35),in_(max(b,d+1.4)));e+=C*.9*exp(-y*y/8.)*smoothstep(-1.5,-.8,x)*step(x,-.8);}'
    // splinter: a turning triangle
    + 'else if(M==12){float an=T*14.+K*6.28;vec2 v=mat2(cos(an),-sin(an),sin(an),cos(an))*p;d=max(abs(v.x)*.87+v.y*.5,-v.y)-S.x*.5;en(d,d+S.x*.3,3.);}'
    // drone: a small winged craft with an eye
    + 'else if(M==13){vec2 v=vec2(p.x,y-S.y*.8);d=min(cap(p,-S.x*.4,S.x*.35,S.y*.3),min(cap(v,-S.x*.45,S.x*.05,S.y*.2),max(abs(p.x+S.x*.12)-S.x*.13,y-S.y*.8)));e+=C*.4*exp(-max(d,0.)/5.);e+=C*exp(-p.y*p.y/5.)*smoothstep(-1.6,-.7,x)*step(x,-.6);me(d,vec3(0.,clamp(p.y/S.y,-1.,1.),.65),vec3(.36,.38,.52));en(max(abs(y-S.y*.8)-.8,abs(p.x+S.x*.2)-S.x*.2),9.,1.);ov(mix(C,W,.55),in_(length(p-vec2(S.x*.42,0.))-2.4));}'
    // echo: the same arrow three times, paler each time
    + 'else if(M==14){for(int i=2;i>=0;i--){float q=float(i),z=p.x-S.x*(.8-.62*q)+y*.95;vec3 s=e;float s1=a;e=vec3(0);a=0.;en(max(abs(z)-1.9,y-S.y),abs(z)-.6+max(y-S.y*.7,0.),3.);float k=1.-.3*q;vec3 e1=e*k;float a1=a*k;e=s*(1.-a1)+e1;a=s1*(1.-a1)+a1;}}'
    // well: a black heart, arms that turn into it, a faint edge as far as it pulls
    + 'else if(M==15){float q=r/S.x,sw=.5+.5*sin(g*3.+log(r+1.)*7.+T*8.);e+=C*(.5*pow(sw,3.)*smoothstep(1.,.15,q)*smoothstep(1.,.7,q)+.35*exp(-pow((q-.97)*S.x/2.,2.)));en(abs(r-S.y)-1.8,abs(r-S.y)-.5,7.);ov(INK,in_(r-S.y+2.));}'
    // rail: one line right across, rings along it, gone in a third of a second
    + 'else if(M==16){w=S.y*K;en(y-w,y-w*.5,6.+6.*K);float q=abs(fract((p.x+S.x)/64.-(1.-K)*.6)-.5)*64.;e+=C*K*exp(-pow((length(vec2(q*2.4,p.y))-S.y*(2.4-K))/1.8,2.));}'
    // the rail loads: a ring that closes at the muzzle
    + 'else if(M==17){float an=abs(g)/3.1416;e+=C*.9*K*exp(-r/5.)+C*exp(-pow((r-S.x)/1.4,2.))*(an<K?1.:.18);}'
    // storm: a round field, broken edge, sparks jump inside
    + 'else if(M==18){float q=r/S.x,t=floor(T*11.),an=g+h1(t)*6.28,z=mix(h2(vec2(floor(r/9.),t)),h2(vec2(floor(r/9.)+1.,t)),fract(r/9.))-.5;e+=C*(.10*smoothstep(1.,.2,q)+.6*exp(-pow((r-S.x*.97)/1.5,2.))*step(.35,fract((g-T*.7)*14./6.2832)));for(int i=0;i<3;i++){float u=mod(an+float(i)*2.094+z*.9,6.2832)-3.1416;e+=C*.9*exp(-pow(u*r/1.5,2.))*step(q,.9)*step(6.,r);}en(r-S.y,r-S.y*.5,7.);}'
    // half-time blast: a comet with two standing rings
    + 'else if(M==19){float q=clamp((S.x*.45-p.x)/(S.x*1.45),0.,1.);w=p.x>S.x*.45?sqrt(max(S.y*S.y-pow(p.x-S.x*.45,2.),0.)):S.y*pow(1.-q,.8);d=max(y-w*(.86+.2*ns(vec2(p.x*.16+T*20.,1.))*q),p.x-S.x*.45-S.y);en(d,length((p-vec2(S.x*.42,0.))*vec2(.6,1.))-S.y*.5,8.);for(int i=0;i<2;i++){vec2 v=p-vec2(S.x*(.12-.5*float(i)),0.);d=abs(length(v*vec2(3.4,1.))-S.y*(1.45-.25*float(i)));e+=mix(C,W,.4)*exp(-d*d/3.);}}'
    // ghost shot: only its edge is there, and once more behind it
    + 'else if(M==20){for(int i=1;i>=0;i--){d=abs(cap(p,-S.x*.7+float(i)*-3.,S.x*.8-float(i)*S.x*.55,S.y*.7))-.8;float k=i==0?1.:.45;e+=C*k*.3*exp(-max(d,0.)/3.);ov(mix(C,W,.35)*k,in_(d)*k);}}'
    // shock ring: K = 1 fresh .. 0 gone
    + 'else if(M==21){float n=.75+.3*sin(g*5.+K*9.),d1=r-S.x;w=2.+S.y*K;e+=(C*exp(-pow(max(d1,0.)/3.,2.))*exp(min(d1,0.)/w)*n*.8+W*.9*exp(-d1*d1/(1.+w*.35)))*K;for(int i=1;i<4;i++){float z=d1+float(i)*w*.9;e+=C*K*.35*exp(-z*z/2.);}}'
    // shield: a glass skin, strongest at its edge
    + 'else if(M==22){float q=length(p/S);vec2 v=p/7.;v.x+=.5*step(.5,fract(v.y*.5))*0.;float hx=abs(sin(v.x*1.8)+sin(v.x*-.9+v.y*1.56)+sin(v.x*-.9-v.y*1.56));e+=C*step(q,1.02)*(.07+.55*pow(q,9.)*(.7+.3*sin(g*2.+T*3.))+.10*smoothstep(.35,.0,hx));}'
    // neon: a cut crystal that turns: dark glass with a thin pale edge, no glow
    + 'else if(M==23){float c=cos(K),wd=S.x*(.35+.65*abs(c));d=(abs(p.x)/wd+y/S.y-1.)*wd*.8;ov(INK,.9*(1.-smoothstep(.8,2.,d)));float s=step(0.,p.x*sign(c)-wd*.25),u=step(p.y,-S.y*.2);ov(C*mix(.34,.62,s)*mix(.8,1.2,u),in_(d));ov(C,in_(abs(d+1.)-.7));}'
    // stand of a pick-up: thin quiet ring with four marks, so that nobody takes it for a shot or for me
    + 'else if(M==24){float an=mod(g+T*.9,1.5708)-.7854;e+=C*(.10*exp(-pow((r-S.x*.3)/(S.x*.55),2.))+.5*exp(-pow((r-S.x)/1.1,2.))+.6*exp(-pow((r-S.x*.94)/2.,2.))*smoothstep(.34,.26,abs(an)));}'
    // dash: cold lines behind the ship, thick at the ship, thin at the back; with age (fract K) their ends run after the ship and they get thinner. floor(K) = the dice of this dash
    + 'else if(M==25){float t=fract(K),q=(p.y/S.y*.5+.5)*11.,l=clamp(floor(q),0.,10.),h=h1(l+floor(K)*13.),k=h1(l+floor(K)*7.+40.),u=(x+1.)*.5,hd=1.-.034*abs(l-5.)-.08*k,tl=.45*h+t*(.35+.45*k);w=(1.4+2.4*k*k)*(1.-.7*t)*smoothstep(tl-.02,hd,u);d=abs(q-l-.5)*S.y*2./11.-w;float m=smoothstep(tl,tl+.12,u)*smoothstep(hd,hd-.07,u)*step(y,S.y);e+=C*.55*exp(-max(d,0.)/3.)*m;ov(INK,.6*(1.-smoothstep(.5,2.,d))*m);ov(C,in_(d)*m);ov(W,in_(d+.8)*m*smoothstep(.15,.7,u));}'
    // ice on a slowed enemy: claws of ice round it, pale film over it, open in the middle. K = 1: only slowed with the whole world, three short bows
    + 'else if(M==27){float n=9.,a0=(g/6.2832+.5)*n,i=floor(a0),h=h1(i+3.),q=r/S.x,z=(fract(a0)-.5)*6.2832/n*r;if(K>.5){en(max(abs(r-S.x)-1.,(abs(fract(g*3./6.2832+T*.12)-.5)-.22)*S.x*2.),9.,3.);}else{float t0=S.x*(.66-.1*h),t1=S.x*(1.04+.26*h);w=S.x*.2*clamp((t1-r)/(t1-t0),0.,1.);d=max(abs(z)-w,t0-r);e+=C*.16*smoothstep(1.05,.6,q);e+=C*.35*exp(-max(d,0.)/4.);ov(INK,.8*(1.-smoothstep(.6,1.8,d)));ov(mix(C*.75,W,step(0.,z)*.85),in_(d));}}'
    // slow field
    + 'else{float q=r/S.x;e+=C*(.09*step(q,1.)+.5*exp(-pow((r-S.x)/1.6,2.))+.22*exp(-pow((r-S.x*fract(1.-T*.45))/3.,2.))*step(q,1.));}'
    + 'vec2 ed=smoothstep(vec2(0.),vec2(9.),Q-abs(p));o=vec4(e,a)*A*ed.x*ed.y;}';
  var LIFT = [.05, .05, .05], hash = function (n) { var s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

  var base = ACTORS.make; ACTORS.ARM = { VS: VS, FS: FS, SH: SH };
  ACTORS.make = function (gl, o) { var A = base(gl, o), W = o.w, H = o.h, P = null, buf = new Float32Array(16 * N), st = {};
    function init() { var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (s) { var h = gl.createShader(s[0]); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp int;\n' + s[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('weapons: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      P = { p: p, v: gl.createVertexArray(), b: gl.createBuffer(), R: gl.getUniformLocation(p, 'R'), J: gl.getUniformLocation(p, 'J'), T: gl.getUniformLocation(p, 'T') }; var q = gl.createBuffer(); gl.bindVertexArray(P.v); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, P.b); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW); for (var i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i + 1, 1); } gl.bindVertexArray(null); }
    init();   // here and not at the first shot: no hitch in a fight
    return { opt: A.opt, warm: A.warm, size: function (w, h) { W = w; H = h; A.size(w, h); }, get stat() { return st; },
      draw: function (list, t, light, flash) { var mine = [], rest = [], n, i; for (i = 0; i < list.length; i++) (list[i].kind === 'arm' ? mine : rest).push(list[i]); st = A.draw(rest, t, light, flash); if (A.opt.world) { A.opt.arm(mine); return st; } if (!mine.length) return st; var t0 = performance.now(); n = Math.min(N, mine.length);
        mine.sort(function (a, b) { return (a.z || .92) - (b.z || .92); });
        for (i = 0; i < n; i++) { var r = mine[i], l = Math.hypot(r.dx, r.dy) || 1, c = light ? light(r.x, r.y, t) : LIFT, m = c[3] == null ? 1 : c[3], lim = m / (1 + .7 * Math.max(c[0], c[1], c[2]) * m); buf.set([r.x, r.y, r.dx / l || (r.dy ? 0 : 1), r.dy / l || 0, r.a, r.b, r.z || .92, SH[r.s], r.c[0], r.c[1], r.c[2], r.k || 0, c[0] * lim, c[1] * lim, c[2] * lim, r.al == null ? 1 : r.al], i * 16); }
        gl.useProgram(P.p); gl.uniform2f(P.R, W, H); gl.uniform2f(P.J, A.opt.jx, A.opt.jy); gl.uniform1f(P.T, t); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.bindVertexArray(P.v); gl.bindBuffer(gl.ARRAY_BUFFER, P.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf, 0, n * 16); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.depthMask(true); gl.bindVertexArray(null);
        st = Object.assign({}, st, { calls: st.calls + 1, tris: st.tris + n * 2, arms: n, js: st.js + performance.now() - t0 }); return st; } }; };

  // ---- the table: weapon -> shape, half length, half width (game pixels), colour
  var W_ = ACTORS.WEAPONS = {
    pulse: ['pulse', 11, 5, [.5, .55, 1]], laser: ['laser', 40, 3.4, [.16, 1, .72]], swarm: ['swarm', 19, 6, [.2, .8, 1]], beat: ['beat', 19, 11, [.3, .75, 1]], arc: ['bolt', 14, 5, [.35, .9, 1]], orbit: ['blade', 13, 13, [.35, 1, .55]], disc: ['disc', 12, 12, [.25, .95, 1]], mine: ['mine', 14, 14, [.8, .58, 1.25]],
    frost: ['frost', 31, 6.5, [.55, .88, 1]], flame: ['flame', 60, 40, [.2, .62, 1]], wave: ['wave', 14, 16, [.22, .5, 1]], shell: ['shell', 15, 7.5, [.4, 1, .9]], drone: ['echo', 13, 7, [.68, .5, 1]], well: ['well', 90, 10, [.5, .3, 1]], rail: ['rail', 400, 6, [.6, .85, 1]], storm: ['storm', 70, 5, [.3, 1, .95]] };
  var ICE = [.3, .85, 1], VIO = [.62, .5, 1], PALE = [.62, .74, .8], PICK = { hp: [.3, .85, .55] };
  var trail = null, seen = typeof WeakSet === 'undefined' ? null : new WeakSet(), lastWall = -9;
  // e = {G, P, WP, WS, AX, SH, TP, PW, ABIL, PURL, W, U, port}: read only
  ACTORS.arms = function (e, t, push, L, wall) { var G = e.G, P = e.P, U = e.U, g = e.port ? 1.4 : 1, i, b, live = !G.dead,
      add = function (s, x, y, dx, dy, a, w, c, k, al, z) { L.push(push({ kind: 'arm', s: s, a: a * U, b: w * U, c: c, k: k || 0, al: al == null ? 1 : al, z: z }, x, y, dx, dy)); },
      own = function (id, x, y, dx, dy, m, k, al, z) { var w = W_[id]; add(w[0], x, y, dx, dy, w[1] * (m || 1), w[2] * (m || 1), w[3], k, al, z); }, line = function (x0, y0, x1, y1, al, k) { var l = Math.hypot(x1 - x0, y1 - y0) / 2; if (l > 2) add('bolt', (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, l, 9, W_.arc[3], k, al); }, has = function (id) { return e.WP.eqIds().indexOf(id) >= 0; };
    for (i = 0; i < G.pb.length; i++) { b = G.pb[i]; var al = Math.min(1, e.PURL.fade(b)), v = Math.hypot(b.vx || 0, b.vy || 0), sd = hash(i + 1); if (al < .05 || v < 5) continue;   // v = 1: damage without a shot
      if (b.hv) add('heavy', b.x, b.y, b.vx, b.vy, 30 * g, 9 * g, ICE, 0, al);
      else if (b.sh) own('shell', b.x, b.y, b.vx, b.vy, g, 0, al);
      else if (b.fz) add('shard', b.x, b.y, b.vx, b.vy, 7 * g, 7 * g, b.wid && W_[b.wid] ? W_[b.wid][3] : W_.shell[3], sd, al);
      else if (b.gw) own('wave', b.x, b.y, b.vx, b.vy, Math.max(1, (b.rad || 6) / 14) * (e.port ? 1.15 : 1), 0, al);
      else if (e.bolt && b.wid === 'pulse') { if (al > .3) L.push(push({ kind: 'shot', big: 1 }, b.x, b.y, b.vx || 1, b.vy || 0)); }   // the avenue: a light trail, no drop that looks like a pick-up
      else if (b.wid && /^(pulse|laser|swarm|beat|disc|frost|drone)$/.test(b.wid)) own(b.wid, b.x, b.y, b.vx, b.vy, g * (b.wid === 'beat' && b.len < 30 ? .7 : 1), sd, al);
      else if (b.ec || b.gh) add('ghost', b.x, b.y, b.vx, b.vy, 15 * g, 4.6 * g, b.ec ? ICE : VIO, 0, al);
      else if (b.hk) own('swarm', b.x, b.y, b.vx, b.vy, .85 * g, sd, al);
      else if (b.pl || b.pn && b.len > 40) add('laser', b.x, b.y, b.vx, b.vy, 30 * g, 4 * g, ICE, 0, al);
      else if (al > .3) L.push(push({ kind: 'shot', big: !!b.big }, b.x, b.y, b.vx || 1, b.vy || 0)); }
    for (i = 0; i < e.AX.arcs.length; i++) { b = e.AX.arcs[i]; line(b.x1, b.y1, b.x2, b.y2, Math.min(1, b.l * 6), i); }
    for (i = 0; i < G.pk.length; i++) { b = G.pk[i]; var y = b.y + Math.sin(b.bob) * 3; if (b.t === 'shard') { var q = push({ kind: 'arm', s: 'neon', a: 6.5 * U * g, b: 10.5 * U * g, c: [.2, .85, .72], k: t * 3 + b.bob, z: .91 }, b.x, y); q.dx = 1; q.dy = 0; L.push(q); } else add('stand', b.x, y, 1, 0, 20 * (e.port ? 1.1 : 1), 20, PICK[b.t] || PALE, 0, 1, .9); }
    var S = G.ab; if (S) { if (!(e.bolt && window.AVARMS && AVARMS.on)) S.rings.forEach(function (r) { if (r.r > 4) { var q = Math.max(0, 1 - r.t * r.t * 4); add('ring', r.x, r.y, 1, 0, r.r, 80, [.35, .85, 1], q, 1, .1); add('ring', r.x, r.y, 1, 0, r.r * .97, 46, [.6, .95, 1], q, 1, .1); if (r.r > 40) add('ring', r.x, r.y, 1, 0, r.r * .74, 40, [.25, .55, 1], q * .8, 1, .1); } if (seen && !seen.has(r)) { seen.add(r); if (Math.abs(t - lastWall) > ACTORS.FLASH_GAP) { lastWall = t; var f = push({}, r.x, r.y); wall(f.x, f.y, [.35, .75, 1], 1.4, t); } } });
      S.arcs.forEach(function (r, j) { line(r.x0, r.y0, r.x1, r.y1, Math.min(1, r.t * 4), j); }); if (S.bub) add('bubble', S.bub.x, S.bub.y, 1, 0, S.bub.r, 1, [.1, .9, .8], 0, Math.min(1, S.bub.t * 2), .1); if (S.dec) add('drone', S.dec.x, S.dec.y, 1, 0, 17, 13, ICE, 0, .55); for (i = 1; i < S.trail.length; i++) { var c0 = S.trail[i - 1], c1 = S.trail[i], cl = Math.hypot(c1.x - c0.x, c1.y - c0.y); if (cl > 1 && cl < 90) add('flame', (c0.x + c1.x) / 2, (c0.y + c1.y) / 2, c0.x - c1.x, c0.y - c1.y, cl, 14, W_.flame[3], .12, c1.t, .3); } }
    G.en.forEach(function (o) { if (o.type === 'boss' || o.type === 'gate') return; var cold = o.chl > 0; if (cold || e.PW.wk < .97) add('ice', o.x, o.y, 1, 0, (o.r + 8) * (cold ? 1.25 : 1.35), 1, cold ? W_.frost[3] : [.3, .9, .8], cold ? 0 : 1, cold ? Math.min(1, o.chl * 5) : .6, .8); });   // what is slowed shows it (gates and bosses are never slowed)
    if (!(e.bolt && window.AVARMS && AVARMS.on)) G.rings.forEach(function (r) { if (/^#(c08aff|7a4dff|ffa94d|5b8cff)$/i.test(r.c)) add('ring', r.x, r.y, 1, 0, 14 + 62 * (1 - r.l / r.m), 12, VIO, r.l / r.m, 1, .3); });   // the blasts of mine, well and shell
    var nv = G.p2 && G.p2.nv; if (nv) add('ring', nv.x, nv.y, 1, 0, Math.max(6, nv.r), 16, VIO, Math.max(0, 1 - nv.r / nv.R) * .9 + .1, 1, .1);
    if (!live) { trail = null; return; }
    e.WP.bl.forEach(function (r) { own('orbit', r.x, r.y, -Math.sin(r.a), Math.cos(r.a), e.port ? 1.15 : 1); }); e.WP.mn.forEach(function (r) { own('mine', r.x, r.y, 1, 0, e.port ? 1.15 : 1, r.t > .35 ? .5 + .5 * Math.sin(t * 8 + r.x) : .1); });
    e.WS.orb.forEach(function (r) { add('well', r.x, r.y, 1, 0, r.R * (.55 + .45 * Math.min(1, r.t / r.life)), 10, W_.well[3], 0, 1, .15); }); e.WS.fld.forEach(function (r) { add('storm', r.x, r.y, 1, 0, r.R, 5, W_.storm[3], 0, Math.min(1, (r.life - r.t) * 2), .12); });
    if (has('drone')) add('drone', e.WS.dr.x, e.WS.dr.y, 1, 0, 14 * g, 9 * g, W_.drone[3]); (e.TP.drones || []).forEach(function (r) { add('drone', r.x, r.y, 1, 0, 12 * g, 8 * g, ICE); }); if (e.PW.on('wing') && G.p2 && G.p2.wm.on) G.p2.wm.forEach(function (r) { add('drone', r.x, r.y, 1, 0, 13 * g, 9 * g, VIO); });
    var nd = e.SH.n('bd'); for (i = 0; i < nd; i++) { var an = G.bp * Math.PI / 2 + i * 6.2832 / nd; add('drone', P.x + Math.cos(an) * 46, P.y + Math.sin(an) * 46, 1, 0, 11 * g, 7.5 * g, W_.storm[3]); }
    if (has('flame') && e.WS.fa > 0) { var R = e.WS.R || 130; add('flame', P.x + 26 + R / 2, P.y, 1, 0, R / 2, R * .5, W_.flame[3], Math.tan(e.WS.half || .6) * .8, Math.min(1, e.WS.fa * 5), .85); }
    if (has('rail')) { var need = e.WP.lvOf('rail') >= 6 ? 2 : 3, fill = e.WS.rc / need; if (fill > 0) add('charge', P.x + 44, P.y, 1, 0, 14, 14, W_.rail[3], fill); } var rf = e.WS.rf; if (rf) add('rail', (rf.x + e.W) / 2, rf.y, 1, 0, (e.W - rf.x) / 2, Math.max(4, rf.w * .5), W_.rail[3], rf.l / rf.m);
    var hull = e.PURL.pl(); if (e.SH.sh > 0 || P.dashT > 0 && !P.dashSh) add('shield', P.x, P.y, 1, 0, hull * .56, hull * .3, ICE, 0, .8, .94); var ch = e.PW.on('chord') || G.px && G.px.chg && G.px.chg.k === 'bubble'; if (ch) add('shield', P.x, P.y, 1, 0, hull * .6, hull * .34, VIO, 0, .8, .94);
    // dash: the way flown and a piece behind it, as lines: from the first picture of the dash until .4 s after it
    if (trail && (t < trail.t1 || t - trail.t1 > .4)) trail = null; if (P.dashT > 0) { if (!trail || t - trail.t1 > .1) trail = { x: P.x, y: P.y, t0: t, k: Math.floor(hash(t) * 60) }; trail.x1 = P.x; trail.y1 = P.y; trail.t1 = t; }
    if (trail) { var tx = trail.x1 - trail.x, ty = trail.y1 - trail.y, tl = Math.hypot(tx, ty), age = Math.min(.99, (t - trail.t1) / .4); if (tl > 8) { var bk = Math.min(90, tl) / tl; add('dash', trail.x + tx * (1 - bk) / 2, trail.y + ty * (1 - bk) / 2, tx, ty, tl * (1 + bk) / 2, hull * .46, ICE, trail.k + age, 1 - age * age, .7); } } };
  if (typeof module !== 'undefined') module.exports = ACTORS;
})(typeof ACTORS === 'undefined' ? require('./actor-ships.js') : ACTORS);
