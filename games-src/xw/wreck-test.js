// The drifting wreck (optional rule of box x5): 1 big obstacle and 3 asteroids instead of 6 asteroids. Run: node wreck-test.js
const run=require('./headless.js')();
const src=function(){
  let pass=0;const bad=[],T=(n,f)=>{let r;try{r=f()}catch(e){r=[['no error',e.stack.split('\n').slice(0,2).join(' ')]]}r.some(([a,b])=>JSON.stringify(a)!==JSON.stringify(b))?bad.push(n+': '+JSON.stringify(r)):pass++};
  const AI=[{human:false},{human:false}],SQ=[[{p:'slate',u:[]}],[{p:'slate',u:[]}]],halt=()=>{G.q=null;G.phase='plan';RQ=[]};
  const mk=(ex,seed,o)=>{newGame(Object.assign({fac:[0,1],players:AI,squads:[[{p:'kael',u:[]}],[{p:'slate',u:[]}]],ex,seed},o||{}))};
  const pos=()=>G.rocks.map(o=>[o.x,o.y,o.r]);
  T('off: 6 asteroids, none a wreck; the switch is in the list right after x5',()=>{mk({},3);const a=EXPS.map(e=>e.k);return [[6,G.rocks.length],[false,G.rocks.some(o=>o.wreck)],[1,a.indexOf('wreck')-a.indexOf('x5')],[true,allEx().wreck]]});
  T('on: 1 wreck placed first and 3 asteroids, all beyond range 2 of the edges and range 1 of each other, 40 seeds',()=>{const out=[];for(let s=0;s<40;s++){mk({wreck:1},s);const R=G.rocks.slice();if(R.length!==4||!R[0].wreck||R.slice(1).some(o=>o.wreck))out.push([s,R.length]);R.forEach((o,i)=>{G.rocks=R.filter((x,j)=>j!==i);const w=rockWhy(o);if(w)out.push([s,i,w])});G.rocks=R}return [[[],out]]});
  T('two huge sections big: 80 by 160.5',()=>{mk({wreck:1},1);const P=wreckPoly(Object.assign(wreckShape(),{x:300,y:300,rot:0})),x=P.map(p=>p.x),y=P.map(p=>p.y);return [[160.5,Math.max(...x)-Math.min(...x)],[80,Math.round(Math.max(...y)-Math.min(...y))]]});
  T('never debris, the others every second one, with the second core box',()=>{mk({wreck:1,x13:1},2);return [[[undefined,1,undefined,1],G.rocks.map(o=>o.deb)]]});
  T('not in the epic battle, not in a mission, not without rocks',()=>{const f=(ex,o)=>{newGame(Object.assign({fac:[0,1],players:AI,ex,seed:5},o));return G.rocks.some(o=>o.wreck)};return [[false,f(allEx(),{sizeK:'epic'})],[false,f(allEx(),{mission:'escort'})],[false,f({wreck:1,noRocks:1},{})]]});
  // a ship at 300,300 facing right flies straight 2; the wreck lies across its way
  const fly=(x,rot,ex)=>{mk(Object.assign({noRocks:true},ex||{}),7);halt();const s=G.ships[0],o=G.ships[1];Object.assign(s,{x:300,y:300,h:0,moved:false,stress:0});Object.assign(o,{x:800,y:800,h:0});s.flags={};G.rocks=[Object.assign(wreckShape(),{x,y:300,rot})];G.log.length=0;s.rev={t:'S',s:x<400?3:2,c:'w',d:0};G.cur=s.id;executeMove(s,s.rev,()=>{});return [s,G.log.map(l=>l.t).join(' ')]};
  T('flown through: one die, the action is lost, it may still attack',()=>{const [s,l]=fly(370,Math.PI/2);return [[true,s.rockHit],[false,!!s.flags.noAtk],[1,(l.match(/rolls/g)||[]).length],[true,/(flies through|lands on) the wreck: rolls/.test(l)]]}  );
  T('landed on: one die, no attack while it sits there',()=>{const [s,l]=fly(420,0);return [[true,s.rockHit],[true,s.flags.noAtk],[1,(l.match(/lands on the wreck: rolls/g)||[]).length]]});
  T('a shot past it is obstructed',()=>{const f=w=>{mk({noRocks:true},7);halt();const [s,o]=G.ships;Object.assign(s,{x:300,y:300,h:0});Object.assign(o,{x:520,y:300,h:Math.PI});G.rocks=w?[Object.assign(wreckShape(),{x:410,y:300,rot:Math.PI/2})]:[];const l=weaponsFor(s);return l.length?l[0].targets[0].obstructed:'none'};return [[[true,false],[f(1),f(0)]]]});
  T('a person can place it, turned any way, and the outline spots are legal',()=>{let n=0,b=0;for(let s=0;s<12;s++){newGame({fac:[0,1],players:[{human:true},{human:true}],squads:SQ,ex:{wreck:1},seed:s});let k=0;while(G.q&&G.q.key!=='rock'&&k++<5)performMove({act:'ask',k:G.q.opts[0].k},G.q.side);if(!G.q||!G.q.free.rock.wreck){b++;continue}n++;for(const o of G.q.opts)if(placeWhy(G.q,o.p.x,o.p.y,o.p.h))b++;if(placeWhy(G.q,457,457,1))b++;performMove({act:'place',x:457,y:457,h:1},G.q.side);if(!G.rocks[0]||!G.rocks[0].wreck||Math.abs(G.rocks[0].rot-1)>1e-9)b++}return [[[12,0],[n,b]]]});
  T('its rule page only with the switch',()=>{const p=BOXPAGES.flatMap(f=>{try{return f({},()=>'',()=>'')}catch(e){return []}}).find(p=>p.id==='wreck');UI.info=false;mk({wreck:1},1);const a=p.on();mk({},1);return [[[true,false],[a,p.on()]]]});
  bad.forEach(b=>console.log('FAIL '+b));console.log('wreck-test: '+pass+' pass, '+bad.length+' fail');return bad.length;
};
process.exit(run('('+src+')()')?1:0);
