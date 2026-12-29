// The ram of the shield man, keyed body by body (own work): the rear foot steps back, the hips go back over it, the shield comes up to the shoulder; a short dip; the rear leg drives, hips first, the front foot is thrown ahead and planted where he will stand, shoulder and shield go through; he stands in it, then comes up.
//   STREETRAM(me, q, dt) -> null, or the pose of now {words of PO}; it writes q.feet = [right, left] as [x, z, height, pitch] in the street (metres), so that a foot which carries stays exactly where it is. The rules (when he winds up, how fast he comes) are not touched.
(function(){
const W=['hx','hy','hp','sp','sy','np','yaw','rx','ry','rz','lx','ly','lz','w','sh'];
//            t     hx   hy    hp   sp    sy   np    yaw   rx   ry    rz   lx   ly    lz    w   sh
const WIND=[[.00,  .02,-.06, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00],
            [.16,  .10,-.05, .16, .12,-.42,-.12,-.50, .26,-.24, .02, .36,-.26,-.20, .9, .04],   // the weight rolls onto the front foot, the rear one is free
            [.40, -.12,-.05,-.08, .00,-.85, .06,-.80, .16,-.18, .02, .25,-.16,-.10, .9, .20],   // hips back over the rear foot
            [.60, -.30,-.09,-.18,-.08,-1.10, .10,-.92, .12,-.12, .02, .25,-.06,-.06, .9, .32],   // sits on it, shield up at the shoulder
            [.72, -.29,-.21, .08, .18,-1.10,-.20,-.90, .12,-.17, .02, .25,-.10,-.06, .9, .34],   // the last dip: this is the warning
            [.80, -.24,-.24, .22, .26,-1.05,-.32,-.86, .12,-.18, .02, .24,-.11,-.06, .9, .34]];
const RAM =[[.00, -.24,-.24, .22, .26,-1.05,-.32,-.86, .12,-.18, .02, .24,-.11,-.06, .9, .34],
            [.07, -.02,-.14, .32, .16,-.80,-.34,-.66, .20,-.12, .02, .23,-.08,-.06, .9, .34],   // the hips go first, the trunk after them
            [.15,  .08,-.06, .56, .26,-.30,-.56,-.36, .26,-.04, .02, .22,-.05,-.08, .9, .34],
            [.22,  .08,-.06, .62, .28,-.10,-.62,-.22, .27,-.02, .02, .22,-.04,-.08, .9, .34],   // rear foot, hip, shoulder, shield: one line
            [.34,  .02,-.12, .44, .20,-.12,-.44,-.24, .30,-.08, .02, .27,-.08,-.10, .9, .24],
            [.80,  .00,-.12, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00]];
const at=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const n=K.length-1,h=K[i+1][0]-K[i][0],u=Math.min(1,Math.max(0,(t-K[i][0])/h)),d=(j,c)=>j<1||j>=n?0:(K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]),o={};
 W.forEach((w,j)=>{const c=j+1;o[w]=K[i][c]*(1+2*u)*(1-u)*(1-u)+d(i,c)*h*u*(1-u)*(1-u)+K[i+1][c]*u*u*(3-2*u)+d(i+1,c)*h*u*u*(u-1);});return o;};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mx=(a,b,k)=>a+(b-a)*k,BACK=-.48,LAND=.19,OFF=.10,DRAG=.36,TAIL=.62,DIP=.20,GO=.25;   // DIP: the last seconds of the announcement. GO: how long the rules drive him ahead
window.STREETRAM=(me,q,dt)=>{const st=q.st,B=me.B,r=me.ramS||(me.ramS={st:'',t:0,f:null});if(st!=='s_wind')r.cl=0;
 if(st!==r.st){const go=st==='s_wind'||st==='s_hit';if(st==='s_wind'){r.f=null;r.l0=0;r.t=0;}if(go||r.st!=='s_hit'){r.t=0;}r.was=r.st;if(!go&&r.st==='s_hit')r.tail=1;else if(st!=='s_idle')r.tail=0;r.st=st;}else r.t+=dt;
 q.ram=1;if(st==='s_wind'){const left=me.dn?me.tm*(1-me.dg):9;
  if(!me.dn){r.f=null;r.t=0;if(r.cl||Math.abs(q.vx)>.6){r.cl=(r.cl||0)+dt;r.t=.2*ss(0,.5,r.cl);const o=at(WIND,r.t);o.hx=0;o.hy=mx(-.08,-.13,ss(0,.55,r.cl));return o;}q.st='s_idle';return null;}   // the word is up: he closes in, shield to the chest, lower with each step. Before that he only stands behind his shield
  if(Math.abs(q.vx)>.6&&!r.f){r.t=Math.max(r.t<.8?r.t:0,.42*Math.min(1,me.dg/.6));r.l0=0;const o=at(WIND,r.t);o.hx=0;o.hy=mx(-.08,-.13,Math.min(1,r.t/.42));return o;}   // he still closes in: the shield goes back to the chest while he walks
  if(!r.l0){r.z=undefined;r.l0=Math.max(left,.05);r.t0=Math.min(r.t<.8?r.t:0,.10);r.s=0;}else r.s+=dt;r.l0=Math.max(r.l0,left);const dp=Math.min(DIP,r.l0*.35);r.t=left>dp?r.t0+(.60-r.t0)*Math.min(1,(r.l0-left)/Math.max(.01,r.l0-dp)):.80-.20*left/dp;}   // he plants his feet, and the coil ends with the announcement, however short that is; its first picture does not know its length yet
 const ram=st==='s_hit'||r.tail&&st==='s_idle'&&r.t<TAIL;if(!B||!B.F||q.fallen>=0||me.rag||q.air||!(st==='s_wind'||ram)){r.f=null;if(!ram)r.tail=0;return null;}
 const d=q.face<0?-1:1,sc=me.sc||1,F=r.f||(r.f=B.F.map((f,i)=>({x:f.x,z:f.z,up:f.up||0,p:f.t||0,x0:f.x,u0:f.up||0,z1:me.z+(i?-1:1)*.20*sc*d})));   // B.F: right, left, as the walk left them
 if(r.z!==undefined)F.forEach(f=>{f.z+=me.z-r.z;f.z1+=me.z-r.z;});r.z=me.z;   // the street may put him into Kai's lane within a few pictures: his feet go with him, or his legs stand in two lanes
 const[R,L]=F,k=e=>1-Math.exp(-dt*e);
 if(st==='s_wind'){if(!r.s)r.step=(L.x-me.x)*d<.05*sc||(L.x-me.x)*d>.26*sc;const t=r.t,n=Math.min(1,r.l0/.7),e=r.step?ss(.14*n,.38*n,r.s):ss(.05*n,.30*n,r.s),g=ss(0,.15*n,r.s);if(e<1||R.x1===undefined)R.x1=me.x+d*BACK*sc;R.x=mx(R.x0,R.x1,e);R.up=mx(R.u0,0,e)+.07*Math.sin(Math.PI*e);R.p=-.30*Math.sin(Math.PI*e);R.z+=(R.z1-R.z)*k(e>0&&e<1?14:0);
  if(r.step){if(g<1||L.x1===undefined)L.x1=me.x+d*.15*sc;L.x=mx(L.x0,L.x1,g);L.up=mx(L.u0,0,g)+.07*Math.sin(Math.PI*g);L.z+=(L.z1-L.z)*k(g<1?18:0);}else L.up*=1-k(20);L.p=.30*ss(.30,.46,t)*ss(.70,.60,t);}   // the front foot goes ahead first if the walk left it behind; its toes come up while he sits on the rear one
 else{const t=r.t;if(t<=dt*1.5&&!r.go){r.go=1;L.x0=L.x;L.dn=0;R.x1=L.x1=undefined;R.off=0;R.set=0;}
  const e=ss(0,LAND,t);if(!L.dn){L.x=mx(L.x0,me.x+d*(.32*sc+Math.min(5,Math.abs(q.vx))*Math.max(0,GO-t)),e);L.up=Math.max(.006,.10*Math.sin(Math.PI*e));L.p=.34*ss(0,.10,t);if(t>=LAND){L.dn=1;L.up=0;}}else{L.up=0;L.p*=1-k(34);}
  if(t<OFF)R.p=-.75*ss(0,OFF,t);else{if(!R.off){R.off=1;R.x0=R.x;}const u=ss(OFF,DRAG,t);if(!R.set)R.x=mx(R.x0,me.x+d*-.42*sc,u);if(u>=1)R.set=1;R.up=u<1?.012+.02*Math.sin(Math.PI*u):0;R.p=mx(-.75,-.45,u);}
  const far=me.x+d*((me.hip?me.hip[0]:0)-.56)*sc;if(t>=OFF&&(R.x-far)*d<0){R.x=far;R.up=Math.max(R.up,.010);}}   // the toe of the pushing leg is dragged after him, heel up
 if(st!=='s_hit'&&!r.tail)r.go=0;if(st==='s_wind')r.go=0;
 if(F.some(f=>Math.abs(f.x-me.x)>1.1*sc)){r.f=null;return null;}q.feet=F.map(f=>[f.x,f.z,f.up,f.p]);q.sp=60;const o=at(st==='s_wind'?WIND:RAM,r.t);return o;};
})();
