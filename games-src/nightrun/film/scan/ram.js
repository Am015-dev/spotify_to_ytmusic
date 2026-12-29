// The ram of the shield man, keyed body by body (own work): the rear foot steps back, the shield is drawn to the chest and the weight sits on the rear leg; he sinks; the rear leg drives, the front foot is thrown ahead and planted, shoulder and shield go through; he stands in it, then comes up.
//   STREETRAM(me, q, dt) -> null, or the pose of now {words of PO}; it writes q.feet = [right, left] as [x, z, height, pitch] in the street (metres), so that a foot which carries stays exactly where it is. The rules (when he winds up, how fast he comes) are not touched.
(function(){
const W=['hx','hy','hp','sp','sy','np','yaw','rx','ry','rz','lx','ly','lz','w','sh'];
//            t     hx   hy    hp   sp    sy   np    yaw   rx   ry    rz   lx   ly    lz    w   sh
const WIND=[[.00,  .00,-.12, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00],
            [.20, -.06,-.10, .06, .02,-.40,-.10,-.50, .28,-.24, .02, .34,-.28,-.20, .9, .05],
            [.42, -.25,-.16,-.06,-.12,-.62, .02,-.62, .20,-.22, .02, .23,-.24,-.16, .9, .16],
            [.66, -.28,-.33, .28, .26,-.70,-.36,-.62, .18,-.24, .02, .20,-.24,-.14, .9, .24],
            [.80, -.24,-.34, .44, .36,-.72,-.56,-.60, .18,-.24, .02, .20,-.22,-.14, .9, .26]];
const RAM =[[.00, -.24,-.34, .44, .36,-.72,-.56,-.60, .18,-.24, .02, .20,-.22,-.14, .9, .26],
            [.08, -.20,-.26, .74, .46,-.62,-.80,-.52, .22,-.22, .02, .17,-.16,-.12, .9, .20],
            [.17,  .02,-.27, .92, .52,-.52,-.92,-.44, .32,-.18, .02, .17,-.12,-.11, .9, .18],
            [.25,  .20,-.31, .92, .52,-.46,-.90,-.40, .36,-.18, .02, .19,-.12,-.11, .9, .18],
            [.42,  .20,-.33, .72, .44,-.44,-.70,-.40, .32,-.22, .02, .24,-.16,-.14, .9, .14],
            [.80,  .00,-.12, .14, .12,-.30,-.16,-.40, .30,-.24, .02, .42,-.30,-.24, .9, .00]];
const at=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const n=K.length-1,h=K[i+1][0]-K[i][0],u=Math.min(1,Math.max(0,(t-K[i][0])/h)),d=(j,c)=>j<1||j>=n?0:(K[j+1][c]-K[j-1][c])/(K[j+1][0]-K[j-1][0]),o={};
 W.forEach((w,j)=>{const c=j+1;o[w]=K[i][c]*(1+2*u)*(1-u)*(1-u)+d(i,c)*h*u*(1-u)*(1-u)+K[i+1][c]*u*u*(3-2*u)+d(i+1,c)*h*u*u*(u-1);});return o;};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mx=(a,b,k)=>a+(b-a)*k,BACK=-.46,LAND=.19,OFF=.09,DRAG=.36,TAIL=.62;
window.STREETRAM=(me,q,dt)=>{const st=q.st,B=me.B,r=me.ramS||(me.ramS={st:'',t:0,f:null});
 if(st!==r.st){const go=st==='s_wind'||st==='s_hit';if(st==='s_wind')r.f=null;if(go||r.st!=='s_hit'){r.t=0;}r.was=r.st;if(!go&&r.st==='s_hit')r.tail=1;else if(st!=='s_idle')r.tail=0;r.st=st;}else r.t+=dt;
 if(st==='s_wind'&&(!me.dn||Math.abs(q.vx)>.6)){r.f=null;r.t=0;return null;}   // the street shows him ready while he still comes: he plants his feet when the blow is really announced
 const ram=st==='s_hit'||r.tail&&st==='s_idle'&&r.t<TAIL;if(!B||!B.F||q.fallen>=0||me.rag||q.air||!(st==='s_wind'||ram)){r.f=null;if(!ram)r.tail=0;return null;}
 const d=q.face<0?-1:1,sc=me.sc||1,F=r.f||(r.f=B.F.map((f,i)=>({x:f.x,z:f.z,up:f.up||0,p:f.t||0,x0:f.x,u0:f.up||0,z1:me.z+(i?-1:1)*.20*sc*d})));   // B.F: right, left, as the walk left them
 const[R,L]=F,k=e=>1-Math.exp(-dt*e);
 if(st==='s_wind'){const t=r.t=Math.max(r.t,.8*(me.dg||0)),e=ss(.02,.24,t);if(e<1||R.x1===undefined)R.x1=me.x+d*BACK*sc;R.x=mx(R.x0,R.x1,e);R.up=mx(R.u0,0,e)+.07*Math.sin(Math.PI*e);R.p=-.30*Math.sin(Math.PI*e);R.z+=(R.z1-R.z)*k(e<1?14:0);
  L.up*=1-k(20);L.p=.30*ss(.30,.46,t)*ss(.70,.60,t);if(Math.abs(L.x-me.x)>.75*sc){r.f=null;r.t=.2;}}   // the toes of the front foot come up while he sits on the rear one
 else{const t=r.t;if(t<=dt*1.5&&!r.go){r.go=1;L.x0=L.x;L.dn=0;R.x1=undefined;R.off=0;}
  const e=ss(0,LAND,t);if(!L.dn){L.x=mx(L.x0,me.x+d*.60*sc,e);L.up=Math.max(.006,.10*Math.sin(Math.PI*e));L.p=.34*ss(0,.10,t);if(t>=LAND){L.dn=1;L.up=0;}}else{L.up=0;L.p*=1-k(34);}
  if(t<OFF)R.p=-.75*ss(0,OFF,t);else{if(!R.off){R.off=1;R.x0=R.x;}const u=ss(OFF,DRAG,t);R.x=mx(R.x0,me.x+d*-.42*sc,u);R.up=.02*Math.sin(Math.PI*u);R.p=mx(-.75,-.45,u);}
  const far=me.x+d*((me.hip?me.hip[0]:0)-.60)*sc;if(t>=OFF&&(R.x-far)*d<0)R.x=far;}   // the toe of the pushing leg is dragged after him, heel up
 if(st!=='s_hit'&&!r.tail)r.go=0;if(st==='s_wind')r.go=0;
 if(F.some(f=>Math.abs(f.x-me.x)>1.1*sc)){r.f=null;return null;}q.feet=F.map(f=>[f.x,f.z,f.up,f.p]);q.sp=60;return at(st==='s_wind'?WIND:RAM,r.t);};
})();
