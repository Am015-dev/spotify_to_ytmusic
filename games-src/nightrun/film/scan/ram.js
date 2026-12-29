// The ram of the shield man, keyed body by body (own work): the rear foot steps back, the shield is drawn to the chest and the weight sits on the rear leg; he sinks; the rear leg drives, the front foot is thrown ahead and planted, shoulder and shield go through; he stands in it, then comes up.
//   STREETRAM(me, q, dt) -> null, or the pose of now {words of PO}; it writes q.feet = [right, left] as [x, z, height, pitch] in the street (metres), so that a foot which carries stays exactly where it is. The rules (when he winds up, how fast he comes) are not touched.
(function(){
const W=['hx','hy','hp','sp','sy','np','yaw','rx','ry','rz','lx','ly','lz','w','sh'];
//            t     hx   hy    hp   sp    sy   np    yaw   rx   ry    rz   lx   ly    lz    w   sh
const WIND=[[.00,  .00,-.12, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00],
            [.20, -.06,-.14, .02, .04,-.45,-.04,-.55, .26,-.24, .02, .34,-.26,-.20, .9, .05],
            [.42, -.24,-.20,-.16,-.06,-.95, .10,-.85, .14,-.20, .02, .22,-.18,-.08, .9, .22],
            [.66, -.30,-.26,-.10, .06,-1.10,-.02,-.92, .12,-.20, .02, .21,-.15,-.06, .9, .32],
            [.80, -.28,-.28, .06, .16,-1.10,-.20,-.90, .12,-.20, .02, .21,-.15,-.06, .9, .34]];
const RAM =[[.00, -.28,-.28, .06, .16,-1.10,-.20,-.90, .12,-.20, .02, .21,-.15,-.06, .9, .34],
            [.09, -.06,-.22, .46, .26,-.80,-.62,-.66, .24,-.14, .02, .20,-.08,-.08, .9, .34],
            [.20,  .16,-.15, .66, .30,-.10,-.76,-.20, .44, .00, .02, .46, .02,-.10, .9, .36],
            [.28,  .18,-.17, .56, .26, .02,-.62,-.12, .44, .00, .02, .48, .02,-.10, .9, .34],
            [.44,  .12,-.17, .34, .20,-.10,-.36,-.24, .36,-.12, .02, .42,-.12,-.14, .9, .14],
            [.80,  .00,-.12, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00]];
const at=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const n=K.length-1,h=K[i+1][0]-K[i][0],u=Math.min(1,Math.max(0,(t-K[i][0])/h)),d=(j,c)=>j<1||j>=n?0:(K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]),o={};
 W.forEach((w,j)=>{const c=j+1;o[w]=K[i][c]*(1+2*u)*(1-u)*(1-u)+d(i,c)*h*u*(1-u)*(1-u)+K[i+1][c]*u*u*(3-2*u)+d(i+1,c)*h*u*u*(u-1);});return o;};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mx=(a,b,k)=>a+(b-a)*k,BACK=-.46,LAND=.13,OFF=.08,DRAG=.36,TAIL=.62;
window.STREETRAM=(me,q,dt)=>{const st=q.st,B=me.B,r=me.ramS||(me.ramS={st:'',t:0,f:null});if(st!=='s_wind')r.cl=0;
 if(st!==r.st){const go=st==='s_wind'||st==='s_hit';if(st==='s_wind'){r.f=null;r.l0=0;r.t=0;}if(go||r.st!=='s_hit'){r.t=0;}r.was=r.st;if(!go&&r.st==='s_hit')r.tail=1;else if(st!=='s_idle')r.tail=0;r.st=st;}else r.t+=dt;
 q.ram=1;if(st==='s_wind'){const left=me.dn?me.tm*(1-me.dg):9;
  if(!me.dn){r.f=null;r.t=0;if(r.cl||Math.abs(q.vx)>.6){r.cl=(r.cl||0)+dt;r.t=.2*ss(0,.5,r.cl);const o=at(WIND,r.t);o.hx=0;o.hy=mx(-.12,-.18,ss(0,.55,r.cl));return o;}q.st='s_idle';return null;}   // the word is up: he closes in, shield to the chest, lower with each step. Before that he only stands behind his shield
  if(Math.abs(q.vx)>.6&&!r.f){r.t=Math.max(r.t<.8?r.t:0,.42*Math.min(1,me.dg/.6));r.l0=0;const o=at(WIND,r.t);o.hx=0;o.hy=mx(-.10,-.36,Math.min(1,r.t/.42));return o;}   // he still closes in: the shield goes back to the chest while he walks
  if(!r.l0){r.z=undefined;r.l0=Math.max(left,.05);r.t0=r.t<.8?r.t:0;r.s=0;}else r.s+=dt;r.l0=Math.max(r.l0,left);r.t=r.t0+(.8-r.t0)*Math.min(1,Math.max(0,1-left/r.l0));}   // he plants his feet, and the coil ends with the announcement, however short that is; its first picture does not know its length yet
 const ram=st==='s_hit'||r.tail&&st==='s_idle'&&r.t<TAIL;if(!B||!B.F||q.fallen>=0||me.rag||q.air||!(st==='s_wind'||ram)){r.f=null;if(!ram)r.tail=0;return null;}
 const d=q.face<0?-1:1,sc=me.sc||1,F=r.f||(r.f=B.F.map((f,i)=>({x:f.x,z:f.z,up:f.up||0,p:f.t||0,x0:f.x,u0:f.up||0,z1:me.z+(i?-1:1)*.20*sc*d})));   // B.F: right, left, as the walk left them
 if(r.z!==undefined)F.forEach(f=>{f.z+=me.z-r.z;f.z1+=me.z-r.z;});r.z=me.z;   // the street may put him into Kai's lane within a few pictures: his feet go with him, or his legs stand in two lanes
 const[R,L]=F,k=e=>1-Math.exp(-dt*e);
 if(st==='s_wind'){if(!r.s)r.step=(L.x-me.x)*d<.20*sc||(L.x-me.x)*d>.50*sc;const t=r.t,e=r.step?ss(.07,.20,r.s):ss(0,.16,r.s),g=ss(0,.12,r.s);if(e<1||R.x1===undefined)R.x1=me.x+d*BACK*sc;R.x=mx(R.x0,R.x1,e);R.up=mx(R.u0,0,e)+.07*Math.sin(Math.PI*e);R.p=-.30*Math.sin(Math.PI*e);R.z+=(R.z1-R.z)*k(e<1?14:0);
  if(r.step){if(g<1||L.x1===undefined)L.x1=me.x+d*.33*sc;L.x=mx(L.x0,L.x1,g);L.up=mx(L.u0,0,g)+.07*Math.sin(Math.PI*g);L.z+=(L.z1-L.z)*k(g<1?18:0);}else L.up*=1-k(20);L.p=.30*ss(.30,.46,t)*ss(.70,.60,t);}   // the front foot goes ahead first if the walk left it behind; its toes come up while he sits on the rear one
 else{const t=r.t;if(t<=dt*1.5&&!r.go){r.go=1;L.x0=L.x;L.dn=0;R.x1=L.x1=undefined;R.off=0;}
  const e=ss(0,LAND,t);if(!L.dn){L.x=mx(L.x0,me.x+d*.60*sc,e);L.up=Math.max(.006,.10*Math.sin(Math.PI*e));L.p=.34*ss(0,.10,t);if(t>=LAND){L.dn=1;L.up=0;}}else{L.up=0;L.p*=1-k(34);}
  if(t<OFF)R.p=-.75*ss(0,OFF,t);else{if(!R.off){R.off=1;R.x0=R.x;}const u=ss(OFF,DRAG,t);R.x=mx(R.x0,me.x+d*-.42*sc,u);R.up=u<1?.012+.02*Math.sin(Math.PI*u):0;R.p=mx(-.75,-.45,u);}
  const far=me.x+d*((me.hip?me.hip[0]:0)-.56)*sc;if(t>=OFF&&(R.x-far)*d<0)R.x=far;}   // the toe of the pushing leg is dragged after him, heel up
 if(st!=='s_hit'&&!r.tail)r.go=0;if(st==='s_wind')r.go=0;
 if(F.some(f=>Math.abs(f.x-me.x)>1.1*sc)){r.f=null;return null;}q.feet=F.map(f=>[f.x,f.z,f.up,f.p]);q.sp=60;const o=at(st==='s_wind'?WIND:RAM,r.t);if(st==='s_wind')o.hy=Math.min(o.hy,-.18);return o;};
})();
