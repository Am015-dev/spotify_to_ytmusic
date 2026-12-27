// content-test.js: every tile of every offered box against the printed record in content/: edges, joins (roads, towns, fields, water), banners, marks, copies.
// The record names not every field half; what it does not state is not checked. Run: node games-src/carc/content-test.js
const fs=require('fs'),vm=require('vm');const D=__dirname+'/game/src/';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(['data.js','exp-data.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.T=TT.concat(PRT)',ctx);const TT=ctx.T;
const rec=b=>JSON.parse(fs.readFileSync(__dirname+'/content/'+b+'.json','utf8')).cards;
// offered boxes with tiles: box -> tile set
const BOX={base:'base',x1:'river',x2:'ic',x3:'tb',x4:'kr',x6:'sg',x7:'wy',x8:'r2',x9:'tw',x10:'r3',x11:'ab',x12:'sh',x14:'sl',x16:'tu',x17:'sp',x18:'cs',x19:'pl',x21:'fe',x23:'sc',x24:'fl',x26:'fr',x27:'go',x28:'mg',x29:'rb',x30:'c2',x31:'wr',x33:'sk',x34:'hi',x35:'mo',x36:'m2',x40:'lo',x41:'ci',x43:'tr',x46:'ri',x48:'si',x49:'be',x20:'px',x38:'da',x39:'fa',x44:'tl',x15:'wf'};
const MARK={arcade:'arc',hall:'hall',lily:'lily',travellers:'trv','wyrm mark':'wyr','fire mount':'vol',gate:'gate',lady:'lady',festival:'fes',shrine:'shr','siege mark':'siege','camped army':'siege',sling:'fair',bazaar:'baz',fever:'fev',ore:'gold',thief:'bag',spellcaster:'mag','watch-keep base':'base',hill:'hill',vineyard:'vin',priory:'mon','tent spot':'cir','tumbler spot':'acr','glider NW':'dir','glider W':'dir','field sign fork':'sign','field sign club':'sign','field sign shield':'sign'};
const KEYS=[...new Set(Object.values(MARK))],BONUS=['','2 per follower','2 per shield','3 per priory','1 per lane tile','1 per town tile'],SIGN={s:'shield',f:'fork',c:'club'};
const S='NESW';
function card(c){
  if(c.edges){   // the wagers record: edges, lanes and towns in words
    const e=c.edges.split(''),names=c.signs;return {e,groups:[],towns:c.towns.map(t=>t.split('+').map(x=>S.indexOf(x))),lanes:c.lanes.map(l=>l.split(' ')[0].split('-').map(x=>S.indexOf(x)).filter(x=>x>=0)),signs:names.map(n=>[n])}}
  return {e:c.sides.split('').map(x=>x==='W'?'V':x),groups:(c.fields_and_town_halves||[]).map(g=>g.map(h=>h-5)),signs:(c.signs||[]).map(s=>Array.isArray(s)?s:[s]),linked:(c.linked_sides||[]).map(l=>l.map(x=>x-1)),towns:null,bonus:c.tower_bonus}}
function fits(d,c,r,box){
  const p=card(c),turn=s=>(s+r)%4,half=h=>(h+2*r)%8,names=p.signs.map(s=>s[0]);
  if([0,1,2,3].map(s=>d.e[(s-r+4)%4]).join('')!==p.e.join(''))return 0;
  const inT=d.C.map((t,i)=>t.e.flatMap(s=>[2*s,2*s+1]).map(half));
  if(d.split===1){const sd=d.sh===undefined?1:d.sh;inT[0]=inT[0].filter(h=>h!==half(2*sd+1));inT[1]=inT[1].concat(half(2*sd+1))}
  const key=a=>a.slice().sort().join();
  const townH=c.edges?p.towns.map(t=>t.flatMap(s=>[2*s,2*s+1])):p.groups.filter(g=>g.every(h=>p.e[h>>1]==='C'));
  if(townH.length&&townH.some(g=>!inT.some(t=>key(t)===key(g))))return 0;
  if(townH.length&&c.edges&&townH.length!==inT.length)return 0;
  const sh=p.signs.filter(s=>s[0]==='shield');
  for(let i=0;i<d.C.length;i++){const want=sh.some(s=>s.length>1?s[1].some(x=>inT[i].includes(x-5)):d.C.length===1||c.edges);if(!!d.C[i].p!==!!want&&!(c.edges&&d.C.length>1))return 0}
  const F=d.F.map(f=>f.h.map(half)),used=new Set();
  for(const g of p.groups.filter(g=>!g.every(h=>p.e[h>>1]==='C'))){const j=F.findIndex(f=>g.every(h=>f.includes(h)));if(j<0||used.has(j))return 0;used.add(j)}
  const R=d.R.map(x=>x.e.map(turn));
  const linked=(c.edges?p.lanes:p.linked).map(l=>l.filter(x=>p.e[x]==='R')).filter(l=>l.length>1);
  if(linked.some(l=>!R.some(x=>l.every(s=>x.includes(s)))))return 0;
  const apart=p.signs.filter(s=>s[0]==='junction').map(s=>s[1].filter(x=>x<=4).map(x=>x-1).filter(x=>p.e[x]==='R'));
  if(box==='x41'||c.edges)apart.push([0,1,2,3].filter(s=>p.e[s]==='R'));
  for(const J of apart)for(const a of J)for(const b of J)if(a<b&&!linked.some(l=>l.includes(a)&&l.includes(b))&&R.some(x=>x.includes(a)&&x.includes(b)))return 0;
  const want=new Set(names.map(n=>MARK[n]).filter(Boolean));if(want.has('shr'))want.add('mon');
  for(const k of ['wine','grain','cloth'])if(names.includes(k))want.add(k);
  if(names.includes('tavern'))want.add('inn');if(names.includes('minster'))want.add('cat');if(c.edges)want.add('bet');
  const has=new Set(KEYS.concat('bet').filter(k=>k==='lady'?k in d:d[k]));
  if(d.R.some(x=>x.inn))has.add('inn');if(d.C.some(x=>x.cat))has.add('cat');for(const t of d.C)if(t.g)has.add(t.g);
  if(key([...has])!==key([...want]))return 0;
  if(d.sign&&!names.includes('field sign '+SIGN[d.sign]))return 0;
  if(d.dir!==undefined&&(d.dir+2*r)%8!==(names.includes('glider W')?6:7))return 0;
  if(d.look&&c.tower_bonus!==BONUS[d.look])return 0;
  // box marks: fruit colour, compass quarter, rising sign, way arrows (side and kind)
  const has1=(p,v)=>v===undefined?!names.some(n=>n.startsWith(p)):names.includes(p+v);
  if(!has1('fruit ',[,'blue','orange','red','black','green','yellow'][d.tree]))return 0;
  if(!has1('compass ',d.rose===undefined?undefined:{0:'NW',1:'NE',2:'SE',3:'SW',5:'full'}[d.rose]))return 0;
  if(!has1('rising ',[,'town','road','priory'][d.rise]))return 0;
  if((box==='x10')&&(!!d.spring!==names.includes('spring')||!d.spring&&!!d.V.length!==names.includes('river tile')))return 0;
  if(!has1('wheel number ',d.whl))return 0;
  const mine=(d.way||'').match(/../g)||[],arrows=p.signs.filter(s=>s[0].startsWith('arrow ')).map(s=>(s[1][0]-1+r)%4+{left:'L',ahead:'A',right:'R'}[s[0].slice(6)]);
  if(key(mine)!==key(arrows))return 0;
  return 1}
let fail=0,tiles=0;
// the start boards: the outer edges as printed, clockwise from the north-west corner
const at=(id,s)=>TT.find(d=>d.id===id).e[s],bad1=(n,a,b)=>{if(a!==b){fail++;console.log(`FAIL ${n}: ours ${a}, printed ${b}`)}},O=JSON.parse(fs.readFileSync(__dirname+'/content/x15.json','utf8')).board.outer,q4=[0,1,2,3];
bad1('wheel board',[q4.map(x=>at('WB_'+x+0,0)),q4.map(y=>at('WB_3'+y,1)),q4.map(x=>at('WB_'+x+3,2)),q4.map(y=>at('WB_0'+y,3))].map(l=>l.join(' ')).join('/'),[O.north,O.east,O.south,O.west].join('/'));
{const p=rec('x5').map(c=>c.sides.replace(/([A-Z])\/([A-Z])/g,(_,a,b)=>a===b?a:'k').split(''));   // k: an edge half wall, half field, between two squares of the board
  let i=0;for(const y of [0,1,2])for(const x of q4){const c=p[i++],o=[y===0,x===3,y===2,x===0];o.forEach((on,s)=>{if(on)bad1(`capital ${x},${y} side ${s}`,at('CP_'+x+y,s),c[s])})}}
for(const [k,n] of [['w','+1'],['t','+2'],['m','+3'],['b','+4']]){const c=rec('x42').find(c=>c.text.includes('badge '+n));bad1('market '+k,[at(`FM_${k}a`,0),at(`FM_${k}a`,2),at(`FM_${k}a`,3),at(`FM_${k}d`,2)].join(),[c.edges.left_square_N,c.edges.left_S,c.edges.left_W,c.edges.right_S].join())}
for(const [box,set] of Object.entries(BOX)){
  const src=rec(box).filter(c=>!/abbey/.test(JSON.stringify(c.signs||''))&&(box!=='x49'||c.edges));
  const pool=src.flatMap(c=>Array(c.copies||1).fill(c)),slots=TT.filter(d=>d.set===set).flatMap(d=>Array(d.c||1).fill(d));
  const adj=slots.map(d=>pool.map((c,j)=>[0,1,2,3].some(r=>fits(d,c,r,box))?j:-1).filter(j=>j>=0)),m={};
  const aug=(i,seen)=>adj[i].some(j=>{if(seen.has(j))return false;seen.add(j);if(m[j]===undefined||aug(m[j],seen)){m[j]=i;return true}return false});
  const bad=slots.filter((d,i)=>!aug(i,new Set())).map(d=>d.id);tiles+=slots.length;
  const spare=pool.length-slots.length,allow=box==='x12'?1:0;   // x12: the record holds 6, the box prints 5
  if(bad.length||spare!==allow){fail++;console.log(`FAIL ${box} ${set}: ours ${slots.length}, record ${pool.length}, not in the record: ${bad.join(' ')}`)}
}
console.log(`content: ${Object.keys(BOX).length} boxes, ${tiles} tiles, ${fail} boxes failed`);process.exit(fail?1:0);
