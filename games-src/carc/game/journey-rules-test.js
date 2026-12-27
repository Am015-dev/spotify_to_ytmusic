// house rules and finer computer strength: full headless computer games; each rule must hold after every move
// run: node games-src/carc/game/journey-rules-test.js   (prints PASS n of n; exit 1 on failure)
const fs=require('fs'),vm=require('vm');const D=__dirname+'/src/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},TT,newGame,setSeed,sideToAct,performMove,aiMove,checkInvariants,UI,nextTile,lvOf,find};';
const EX={river:true,ic:true,tb:true,abb:true},GAMES=6,TILES=50;
const R=[];const check=(name,cond,why)=>R.push({name,pass:!!cond,why:cond?'':(why||'')});
// one full game between two computer seats; every move is checked
function play(o){const ctx={console:{log(){},error(){}},Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;
  X.setSeed(o.seed);X.UI.sim=1;X.newGame({np:2,mode:'ai',ex:EX,rules:o.rules||{},sk:o.sk,style:o.style,lv:['normal','normal']});
  const rl=o.rules||{};const seen={inv:[],rule:[],next:[],lv:[],kinds:{},fieldFigs:0,draws:0,moves:0,over:false,count:0,total:0};
  let n=0;
  while(!X.G.over&&n++<3000){
    const s=X.sideToAct();if(s<0){seen.inv.push('stuck');break}
    let G=X.G;if(G.pl[s].sk!=null)seen.lv.push({sk:G.pl[s].sk,lv:X.lvOf(s)});
    // nextTile must change nothing, and must be the tile the next draw really gives
    const before=JSON.stringify(G),nt=X.nextTile();if(JSON.stringify(X.G)!==before)seen.inv.push('nextTile changed the state');
    const t0=G.turn,d0=G.disc.length;
    const m=X.aiMove(s);if(!m){seen.inv.push('no move');break}
    G=X.G;const fx=G.fix,cur=G.cur.t;
    const r=X.performMove(m,s);if(!r.success){seen.inv.push('rejected '+r.error);break}
    seen.moves++;G=X.G;
    if(m.act==='fig')seen.kinds[m.k]=(seen.kinds[m.k]||0)+1;
    if(m.act==='place'&&fx&&fx.t===cur&&!X.TT[cur].V.length&&m.r!==fx.r)seen.rule.push(`tile turned at ${m.x},${m.y}`);
    if(G.turn>t0&&!G.over){seen.draws++;const dd=G.disc.length>d0;
      if(!(G.cur.t===nt||(dd&&G.disc[d0]===nt)||(nt!=null&&X.TT[nt].V.length>0&&G.rstack.includes(nt))))seen.next.push(`nextTile ${nt} but drew ${G.cur.t}`)}
    for(const v of X.checkInvariants())seen.inv.push(v);
    const F=f=>G.fd[X.find(f.s)];
    if(G.figs.some(f=>F(f)&&F(f).ty==='F'))seen.fieldFigs++;
    if(rl.nofield&&G.figs.some(f=>F(f)&&F(f).ty==='F'))seen.rule.push('figure on a field');
    if(rl.nochamp&&(G.figs.some(f=>f.k==='big')||G.pl.some(p=>p.sup.big)))seen.rule.push('champion');
    if(rl.nomason&&(G.figs.some(f=>f.k==='bld'||f.k==='pig')||G.pl.some(p=>p.sup.bld||p.sup.pig)))seen.rule.push('mason or hog');
  }
  const G=X.G;seen.over=!!G.over;seen.count=G.order.length+G.disc.length;seen.total=G.total;seen.stackLeft=G.stack.length+G.rstack.length+(G.lake!=null?1:0);
  return seen}
const sum=(rs,k)=>rs.flatMap(x=>x[k]);
// the six rules, each over six full games
const RULES=[['tiles',{tiles:TILES},'the bag holds 50 tiles'],['nofield',{nofield:true},'no figure on any field'],['nochamp',{nochamp:true},'no champion, in play or in supply'],
  ['nomason',{nomason:true},'no mason and no hog, in play or in supply'],['noturn',{noturn:true},'each drawn tile lies in the orientation G.fix gave it'],
  ['all rules',{tiles:TILES,nofield:true,nochamp:true,nomason:true,noturn:true},'every rule together']];
for(const [name,rules,claim] of RULES){const gs=[];for(let g=0;g<GAMES;g++)gs.push(play({rules,seed:100+g*7}));
  check(`${name}: ${GAMES} games end`,gs.every(x=>x.over),`${gs.filter(x=>!x.over).length} unfinished`);
  check(`${name}: invariants clean after every move`,sum(gs,'inv').length===0,sum(gs,'inv').slice(0,3).join('; '));
  check(`${name}: ${claim}`,sum(gs,'rule').length===0,sum(gs,'rule').slice(0,3).join('; '));
  check(`${name}: nextTile() is the tile drawn next`,sum(gs,'next').length===0&&gs.reduce((a,x)=>a+x.draws,0)>0,sum(gs,'next').slice(0,3).join('; '));
  if(rules.tiles)check(`${name}: ${TILES} tiles in all, placed or set aside at the end`,gs.every(x=>x.total===TILES&&x.count===TILES),gs.map(x=>x.total+'/'+x.count).join(' '))}
// control: without the rules the same kinds of figure do turn up, so the checks above are not empty
{const gs=[];for(let g=0;g<GAMES;g++)gs.push(play({rules:{},seed:100+g*7}));const k=key=>gs.reduce((a,x)=>a+(x.kinds[key]||0),0);
  check('control without rules: champions, masons, hogs and field figures do appear',k('big')>0&&k('bld')>0&&k('pig')>0&&gs.reduce((a,x)=>a+x.fieldFigs,0)>0,`big ${k('big')} bld ${k('bld')} pig ${k('pig')}`)}
// finer strength: sk 0 always easy, 100 always normal, 200 always hard; 50 mixes two levels
const want={0:'easy',100:'normal',200:'hard'};
for(const [sk,lbl] of [[[0,200],'0 and 200'],[[100,0],'100 and 0'],[[200,100],'200 and 100']]){const gs=[];for(let g=0;g<2;g++)gs.push(play({seed:300+g,sk}));
  const lv=sum(gs,'lv');check(`sk ${lbl}: every turn gives the level that sk names`,lv.every(x=>want[x.sk]===x.lv)&&lv.length>0,lv.filter(x=>want[x.sk]!==x.lv).slice(0,2).map(x=>JSON.stringify(x)).join(' '))}
{const gs=[play({seed:400,sk:[50,50]})];const lv=sum(gs,'lv').map(x=>x.lv);check('sk 50: both easy and normal turns occur',lv.includes('easy')&&lv.includes('normal'),[...new Set(lv)].join('/'))}
// styled seats: multipliers by feature type and opp only change choices; the game must still play out cleanly
{const gs=[];for(let g=0;g<GAMES;g++)gs.push(play({seed:500+g,rules:{},sk:[120,60],style:[{C:3,R:0,M:1,F:0,opp:.5},{F:2,M:.5,opp:1.5}]}));
  check('styled seats: games end with invariants clean',gs.every(x=>x.over)&&sum(gs,'inv').length===0,sum(gs,'inv').slice(0,3).join('; '))}
const passed=R.filter(x=>x.pass).length;
for(const x of R)console.log((x.pass?'PASS ':'FAIL ')+x.name+(x.pass?'':' :: '+x.why));
console.log(`PASS ${passed} of ${R.length}`);
if(passed<R.length)process.exit(1);
