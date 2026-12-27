// promo-test.js: the small promo boxes: fair tiles (fa), the arcade (px), the sixth shrine (cz), toll houses (tl); the village rules (ex.vil) and the big map (ex.map 11); one position a rule, then computer games.
// Run: node games-src/carc/promo-test.js [games]  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,TT,TSEG,SIDESEG,place,finalScores,aiMove,crossing,tollRoad,vilRoad,illFarms,brKind,MAPU,MAPF,MAPG,arcMoves,escOpen}';
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}},eq=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,5).join(' | '))}};
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;const TT=X.TT;
const fresh=(ex,np,seed,o)=>{X.setSeed(seed||1);X.newGame({np:np||2,mode:'ai',ex,...o});return X.G};
const id=s=>{const i=TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const clear=()=>Object.assign(X.G,{tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[],disc:[],stats:{placed:0,scored:{}},log:[]});
const lay=(t,r,x,y)=>X.place(id(t),r,x,y);
const at=(k,ty,n)=>{const T=X.G.tiles[k],L=X.TSEG[T.t].map((s,i)=>s.ty===ty?i:-1).filter(i=>i>=0);return T.s0+L[n||0]};
const fig=(p,s,k)=>{X.G.figs.push({p,k:k||'f',s});X.G.pl[p].sup[k||'f']--};
const hand=(p,t)=>{const G=X.G;G.stack=Array(12).fill(id('BA_L'));G.total=G.order.length+13;G.cur={p,t:id(t),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};G.step='place'};
const mv=(m,p)=>{const r=X.performMove(m,p);if(!r.success)throw new Error(r.error);return r};
const turn=(p,t,r,x,y,m)=>{hand(p,t);mv({act:'place',x,y,r},p);if(X.G.step==='fig')mv(m||{act:'skip'},p)};
const sc=()=>X.G.pl.map(p=>p.score);

tst('counts: ten fair tiles, one arcade, one shrine, ten toll tiles, nothing without a switch',()=>{const n=ex=>{const G=fresh(ex);return G.total},b=n({});eq('fa px cz tl',[10,1,1,10],['fa','px','cz','tl'].map(k=>n({[k]:true})-b));
  ok(!fresh({}).stack.some(t=>['fa','px','cz','tl'].includes(TT[t].set)),'none in a plain game')});
tst('new tiles with fields on both sides can carry a bridge',()=>{fresh({tl:true,sp:true});for(const t of ['TL_t04','TL_t08','FA_17'])ok([0,1].some(a=>X.brKind(id(t),a)!=null),t)});
// ---------- the arcade
function arcade(ex){fresh({px:true,...ex},3,4);clear();lay('BA_C',2,0,-1);lay('BA_LR',0,5,5);lay('BA_C',3,1,0);fig(0,at('5,5','R'));fig(1,at('1,0','C'))}
tst('arcade: the choice comes before the figure step, once',()=>{arcade();X.G.figs.pop();X.G.pl[1].sup.f++;hand(0,'PX_C4');mv({act:'place',x:0,y:0,r:0},0);eq('step',['arc',0],[X.G.step,X.sideToAct()]);mv({act:'arc',do:'no'},0);eq('then the figure','fig',X.G.step)});
tst('arcade: swap agreed',()=>{arcade();hand(0,'PX_C4');mv({act:'place',x:0,y:0,r:0},0);const m=X.arcMoves(0).find(m=>m.do==='swap');eq('swap offered',[1,'f'],[m.p2,m.k2]);mv(m,0);eq('seat 1 answers',['arcr',1],[X.G.step,X.sideToAct()]);mv({act:'arcr',yes:1},1);
  eq('places changed',[X.find(at('1,0','C')),X.find(at('5,5','R'))],X.G.figs.map(f=>X.find(f.s)));eq('sound',[],X.checkInvariants())});
tst('arcade: refused, a follower leaves the game',()=>{arcade();hand(0,'PX_C4');mv({act:'place',x:0,y:0,r:0},0);mv(X.arcMoves(0).find(m=>m.do==='swap'),0);mv({act:'arcr',k:'f',sup:1},1);eq('six left for seat 1',6,X.G.figTotal[1].f);eq('sound',[],X.checkInvariants());ok(X.G.figs.some(f=>f.p===1&&X.find(f.s)===X.find(at('1,0','C'))),'he stays where he was')});
tst('arcade: the bonus town, then open towns count as finished at the end',()=>{arcade();lay('BA_C',0,0,1);hand(0,'PX_C4');mv({act:'place',x:0,y:0,r:0},0);mv({act:'arc',do:'bonus'},0);
  turn(2,'BA_C',1,-1,0);eq('5 squares and a banner: 12 for seat 1',[0,12,0],sc());eq('only seat 1 has the right',{1:1},X.G.arc.el);lay('BA_C',0,9,9);fig(1,at('9,9','C'));lay('BA_C',0,12,9);fig(2,at('12,9','C'));const f=X.finalScores();eq('2 a tile for seat 1, 1 for seat 2',[2,1],[f.add[1].town,f.add[2].town])});
// ---------- the sixth shrine
tst('sixth shrine box: escape',()=>{const S=TT.find(d=>d.set==='sg'&&d.C.length&&d.C[0].e.length===1).id;for(const cz of [false,true]){fresh({sg:true,cz},2,2);clear();lay(S,0,0,0);lay('BA_CFcp',TT[id('BA_CFcp')].e[0]==='C'?0:1,0,-1);lay('BA_L',0,1,-2);eq('open with cz '+cz,cz,X.escOpen(X.find(at('0,0','C'))))}});
// ---------- toll houses
tst('crossroads: villages and crossings, no priory, tower, tunnel or field sign',()=>{for(const [t,w] of [['TL_t07',1],['TL_t08',1],['TL_t10',1],['TL_t04',0],['FA_15',1],['FA_18',0],['BA_RRRR',1],['TW_RRR',0],['TU_RRRR',0],['CS_RRR_c',0],['FE_CRCR',1],['AB_LRRRR',0],['BA_LR',0]])eq(t,!!w,X.crossing(id(t)))});
const toll=()=>{fresh({tl:true},2,3);clear();X.G.ill={};lay('TL_t09',0,0,0)};   // village: roads east, south, west
tst('toll: a house instead of a follower, only on a free crossroads',()=>{toll();turn(0,'BA_L',0,0,-1,{act:'toll',k:'0,0'});eq('house at',['0,0',null],X.G.toll.at);hand(1,'BA_L');mv({act:'place',x:1,y:-1,r:0},1);ok(!X.validMoves(1).some(m=>m.act==='toll'),'taken')});
tst('toll: 3 for travellers times the rate, whoever finishes; the house turns; the next road pays double',()=>{toll();X.G.toll.at[0]='0,0';lay('TL_t04',1,1,0);X.G.im={};turn(1,'BA_LR',1,2,0);eq('one group at rate 1',[3,0],sc());eq('rate now 2',2,X.G.toll.rate[0]);
  lay('TL_t04',1,-1,0);turn(1,'BA_LR',3,-2,0);eq('one group at rate 2',[9,0],sc());eq('back to 1',1,X.G.toll.rate[0])});
tst('toll: a picture counts 1 and does not turn the house',()=>{toll();X.G.toll.at[0]='0,0';lay('BA_RFr',0,1,0);X.G.im={'1,0':'f13.7'};turn(1,'BA_LR',1,2,0);eq('1 for the farm building',[1,0],sc());eq('still 1',1,X.G.toll.rate[0])});
tst('toll: open roads at the end pay 1 each, without the rate',()=>{toll();X.G.toll.at[0]='0,0';X.G.toll.rate[0]=2;lay('TL_t04',1,1,0);lay('BA_RFr',0,-1,0);X.G.im={'-1,0':'r13'};eq('a group and a rogue',2,X.finalScores().add[0].extra)});
// ---------- the village rules
const village=(vil,ex)=>{fresh({mp:true,vil,...ex},2,5);const M=X.MAPG&&vm.runInContext('mapNow()',ctx),q=[];M.grid.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='t'&&!X.G.tiles[x+','+y])q.push([x,y])}));return q[0]};
const onVil=vil=>{const [x,y]=village(vil),G=X.G;lay('BA_L',0,x,y+1);G.stack.unshift(id('BA_L'));hand(0,'BA_L');mv({act:'place',x,y,r:0},0);if(G.step==='fig')mv({act:'skip'},0);return X.G};
tst('village rule 1: one more tile at once, once',()=>{const G=onVil(1);eq('same seat, an extra turn',[0,true],[G.cur.p,G.cur.bonus])});
tst('village rule 2: 2 points',()=>{const G=onVil(2);eq('2 lost',-2,G.pl[0].score);eq('next seat',1,G.cur.p)});
tst('village rule 3: 2 for each open village that touches the finished road',()=>{const [x,y]=village(3),G=X.G;lay('BA_LR',1,x+1,y);const r=X.find(at((x+1)+','+y,'R')),n=X.vilRoad(G.fd[r]);ok(n>=1,'the village beside it');
  lay('BA_L',0,x,y);eq('covered: one fewer',n-1,X.vilRoad(G.fd[r]))});
tst('no village rule without the switch or without a map',()=>{ok(!fresh({vil:1}).ex.vil,'no map');const [x,y]=village(0);lay('BA_L',0,x,y+1);turn(0,'BA_L',0,x,y);eq('nothing',[0,1],[X.G.pl[0].score,X.G.cur.p])});
// ---------- the big map
tst('big map: both sheets and the column between them',()=>{const U=X.MAPU,n=g=>g.join('').replace(/[.~H]/g,'').length;eq('squares',n(X.MAPF.grid)+n(X.MAPG.grid)+12,n(U.grid));eq('towns, links, hidden, villages',[19,23,30,30],[U.town.length,U.link.length,Object.keys(U.out).length,(U.grid.join('').match(/t/g)||[]).length]);
  const G=fresh({mp:true,mk:true,map:11,ic:true,tb:true},2,6);eq('four start villages',4,G.order.filter(k=>TT[G.tiles[k].t].c).length);eq('30 hidden, 30 markers',[30,30],[Object.keys(G.mk.cov).length,Object.keys(G.mk.on).length]);eq('228 tiles in all',228,G.stack.length+1+30+4+(G.cur.t==null?-1:0));eq('sound',[],X.checkInvariants())});
// ---------- computer games: each part with two other boxes
const N=+process.argv[2]||10,P=[['fa',{fa:true,ic:true,abb:true}],['px',{px:true,tb:true,sp:true}],['cz',{cz:true,sg:true,sh:true}],['tl',{tl:true,ic:true,tb:true}],['da',{da:true,ic:true,sh:true}],['wf',{wf:true,ic:true,tb:true}],['cp',{cp:true,ic:true,sh:true}],['fm',{fm:true,tb:true,go:true}],['vil 1',{mp:true,vil:1,ic:true,tb:true}],['vil 2',{mp:true,vil:2,map:5,mk:true,ic:true}],['vil 3',{mp:true,vil:3,map:4,ic:true,tb:true}],['big map',{mp:true,mk:true,map:11,ic:true,tb:true}],['all',{fa:true,px:true,cz:true,tl:true,da:true,ic:true,tb:true,sp:true,abb:true,wy:true,ci:true,hi:true,mg:true}]];
for(const [n,ex] of P)tst('games '+n,()=>{let win=0,hard=0,acts={},pts=0;const t0=Date.now();for(let g=1;g<=N;g++){const np=2+g%2,G=fresh(ex,np,100+g,{seats:Array(np).fill('ai'),lv:Array.from({length:np},(_,i)=>i===g%np?'hard':'easy')});let k=0;
    while(!X.G.over&&k++<6000){const s=X.sideToAct(),m=X.aiMove(s),r=X.performMove(m,s);if(!r.success)throw new Error(n+' '+g+' refused '+JSON.stringify(m)+' in '+X.G.step);acts[m.act+(m.do||'')]=(acts[m.act+(m.do||'')]||0)+1;if(k%20===0){const v=X.checkInvariants();if(v.length)throw new Error(v[0])}}
    ok(!!X.G.over,'ends '+g);eq('graph '+n+g,[],['wf','cp','fm'].includes(n)?[]:X.rebuildCheck());if(X.G.over.win.includes(g%np))win++;pts+=Math.max(...X.G.over.scores)}
  console.log(n.padEnd(8),`${N} games, hard beats easy ${win}/${N}, best score on average ${Math.round(pts/N)}, ${((Date.now()-t0)/1000).toFixed(1)} s`,['toll','arcbonus','arcswap','arcr','crown','capin','capout','mkt','peek'].filter(a=>acts[a]).map(a=>a+' '+acts[a]).join(', '))});
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
