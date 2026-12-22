// Balance by plan: node balance.js <rand|hint|plain|journey|govern|bidhigh|bidlow|supp|nosupp> <games> <seed> <players> <rival level>
const D='./src/';require(D+'data.js');require(D+'engine.js');require(D+'ai.js');
const [,,mode,N,seed0,np,rv,fac]=process.argv;const F=TB.DATA.FACTIONS,LV=TB.AI.LV;
const P={plain:{},journey:{jb:0.8,gb:-0.6},govern:{gb:0.8,jb:-0.6},bidhigh:{bidT:2},bidlow:{bidT:-2},supp:{sup:4},nosupp:{sup:1.3}};for(const k in P)LV['P'+k]=Object.assign({},LV.normal,P[k]);
let r=+seed0*7919+1;const rnd=()=>{r=(Math.imul(r,1103515245)+12345)>>>0;return ((r>>>8)&0xffffff)/16777216};
let w=0,n=0,inf=0,opp=0,by={};
for(let g=0;g<+N;g++){const fs=F.slice();for(let i=3;i>0;i--){const j=Math.floor(rnd()*(i+1));[fs[i],fs[j]]=[fs[j],fs[i]]}
 if(fac){const i=fs.indexOf(fac);[fs[0],fs[i]]=[fs[i],fs[0]]}
 const G=TB.newGame({players:fs.slice(0,+np).map((f,i)=>({faction:f,name:'P'+i,ai:i?rv:'normal'})),seed:+seed0*100000+g,length:'standard'});let s=0;
 while(G.phase!=='over'&&s++<8000){const p=TB.pending(G);if(!p)break;for(const t of p.seats.slice()){const q=TB.pending(G);if(!q||!q.seats.includes(t))continue;let m;
  if(t===0){const mv=TB.moves(G,0);if(mode==='rand')m=mv[Math.floor(rnd()*mv.length)];else if(mode==='hint')m=TB.AI.choose(G,0,'hard',{samples:3});else m=TB.AI.choose(G,0,'P'+mode)}
  else m=TB.AI.choose(G,t,rv,{samples:3});TB.apply(G,m)}}
 n++;if(G.over&&G.over.winner===0)w++;inf+=G.pl[0].inf;opp+=Math.max(...G.pl.slice(1).map(p=>p.inf));const b=by[fs[0]]=by[fs[0]]||[0,0];b[1]++;if(G.over.winner===0)b[0]++}
console.log(mode,'np'+np,'vs',rv,(100*w/n).toFixed(1)+'%','n'+n,'me',(inf/n).toFixed(1),'best rival',(opp/n).toFixed(1),JSON.stringify(by));
