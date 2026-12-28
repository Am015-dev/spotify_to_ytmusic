// The new Zeil street in the film look (?street=new, STREET-PLAN.md, WORLD): a raised pavement with a bright kerb right behind the fighters, a front edge, a floor that mirrors only outside the walking strip, houses darker and out of focus.
// It wraps STREETBUILD.make and STREET.make; without the switch it does nothing. The layout itself (what stands where) is parts/street/world-new.js.
(function(){
if(!/[?&]street=new\b/.test(location.search)||!window.STREET||!window.STREETBUILD)return;
const ZB=STREET.ZB,make=STREETBUILD.make,G=CITYGLSL,open=STREET.make;
STREETBUILD.make=function(len){const d=make.apply(this,arguments),a=[],s=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v);};
 const b=(x,y,z,sx,sy,sz,c)=>a.push(x,y,z,1,sx,sy,sz,s(x+z),c[0],c[1],c[2],0,0,0,0,0);
 for(let x=-24;x<len+26;x+=1.5){const t=.9+.2*s(x);b(x,0,ZB-.35,1.47,.17,.36,[.86*t,.87*t,.9*t]);}   // kerb stones
 for(let x=-24;x<len+26;x+=3){const t=.85+.3*s(x+7);b(x,0,ZB-2.9,2.96,.13,4.7,[.17*t,.17*t,.19*t]);}   // pavement
 const f=new Float32Array(a.length+d.box.length);f.set(a);f.set(d.box,a.length);d.box=f;   // near first
 d.cars=d.cars.filter((c,i)=>i%2);return d;};   // half the parked cars: a gap between them lets one see the houses
const put=(s,a,b)=>{if(!s.includes(a))throw Error('street-world: the city shader has changed: '+a);return s.split(a).join(b);};
STREET.make=function(){const B=G.BOXF,F=G.FINF;
 try{G.BOXF=put(put(put(B,'uniform float grey;','uniform float grey;uniform vec2 edge;'),'vec2 g=vec2(0),g2;float rd=0.;','float in_=smoothstep(edge.x-.1,edge.x,P.z)*(1.-smoothstep(edge.x+edge.y+.30,edge.x+edge.y+.34,P.z)),out_=smoothstep(edge.x+edge.y+.54,edge.x+edge.y+.57,P.z),rim=smoothstep(edge.x+edge.y+.30,edge.x+edge.y+.34,P.z)*(1.-out_);bc=mix(bc,mix(vec3(.105,.11,.125),vec3(.15,.155,.17),nB)*(.75+.4*nC),in_);bc=mix(bc,vec3(.30,.31,.34)*(.55+.7*nB)*(.75+.5*nC)*(1.-.7*smoothstep(.46,.485,abs(fract(ax/1.5)-.5))),rim);bc*=1.-.9*out_;\n   vec2 g=vec2(0),g2;float rd=0.;'),
   'vec3 l=amb+low*.8;float uu','rs=mix(rs,min(rs,vec3(.22)),in_);F*=1.-.80*in_-.9*rim;F*=1.-.75*out_;vec3 l=amb+low*.8;float uu');
  // the picture above the kerb: out of focus and darker, the closer to the street the more haze
  G.FINF=put(F,'c=c*.92+b*.13;','float bk=smoothstep(band.z+.002,band.z+.03,u.y);if(band.z>0.&&bk>0.){vec3 s=c;for(int i=0;i<12;i++){float a=float(i)*2.4,r=.00105*sqrt(float(i)+1.);s+=texture(S,u+vec2(cos(a),sin(a)*R.x/R.y)*r).rgb;}s=s/13.*.55+b*.075;float l0=dot(s,vec3(.2126,.7152,.0722));s=mix(vec3(l0),s,.78)/(1.+1.1*l0)*.74;c=mix(c,s,bk);b*=1.-.8*bk;}c=c*.92+b*.13;');
  return open.apply(this,arguments);}finally{G.BOXF=B;G.FINF=F;}};
})();
