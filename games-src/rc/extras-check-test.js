// independent check of the extras: each switch alone, every pair, all, none, and 100 random mixes, 2 games each for 1 to 4 castaways.
// node extras-check-test.js           the rule rows and a short run (a few games of every kind)
// node extras-check-test.js full 0 4  the full run, part 0 of 4 (start the parts side by side)
const fs=require('fs'),vm=require('vm');
const files=['data-gen.js','data.js','cards-ev.js','cards-adv.js','driftwood-cards.js','text.js','engine.js','phases.js','driftwood.js','scen.js','driftwood-isles.js','driftwood-letters.js','moves.js','ship.js','survey.js','survey-ship.js','survey-sea.js','survey-tribes.js','voyage-sea.js','voyage-tribes.js','survey-fever.js','logbook.js','logbook-tales.js','logbook-lands.js','logbook-folk.js','logbook-roads.js','logbook-peaks.js','dark-cards.js','dark.js','dark-isles.js','dark-journey.js','dark-diary.js','ai.js'];
const code=files.map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
const cerr=[];const ctx={console:{log:console.log,error:(...a)=>cerr.push(a.join(' '))},Math,JSON,Date,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem(){return null},setItem(){},removeItem(){}},refresh(){},performance:{now:()=>Date.now()}};
vm.createContext(ctx);vm.runInContext(code+';UI.pause=true;UI.sim=true;',ctx);const E=s=>vm.runInContext(s,ctx);
let pass=0,fail=0;const T=(n,exp,s)=>{let r;try{r=JSON.stringify(E(`(()=>{setSeed(7);${s}})()`))}catch(e){r='ERR '+e.message}if(r===JSON.stringify(exp))pass++;else{fail++;console.log('FAIL',n,'\n   want',JSON.stringify(exp),'got',r)}};
const NG=(x,o)=>`newGame(Object.assign({scen:'marooned',chars:['carpenter','cook'],mode:'ai',x:${JSON.stringify(x)}},${JSON.stringify(o||{})}));G.stk=[];G.q=null;`;
// ---- the printed sheets
T('the Missionary has 10 hearts before the skull: 10 wounds and she lives, 11 and she does not',[false,true],NG({sfolk:1},{chars:['missionary','cook']})+`const c=P(0);wound(c,10);const a=c.dead;wound(c,1);return [a,c.dead]`);
T('the Ship’s Boy has 5 hearts before the skull',[true,false],NG({boy:1})+`boyWx(5,'rain');const a=boyUp();boyWx(1,'rain');return [a,boyUp()]`);
T('Artist 4 hearts, Old Cook 5, Sawbones 3, Gamer 12, Sailor 10',[5,6,4,13,11],`return [XCREW.artist.die,XCREW.oldcook.die,XCREW.sawbones.die,CHARS.gamer.die,CHARS.sailor.die]`);
T('a story skipped while an animal is looked for goes back into the shuffled pile',true,`let moved=0;for(let s=0;s<40;s++){setSeed(s+1);${NG({hadv:1})}G.beast=['h_calf','fox','bear','goats','h_hut','h_ram'].filter(k=>BEAST[k]||CARD[k]);takeBeast('beast');if(G.beast[0]!=='h_calf')moved++}return moved>10`);
T('no story skipped: the order of the pile stays',['bear','h_calf'],NG({hadv:1})+`G.beast=['fox','bear','h_calf'];takeBeast('beast');return G.beast`);
T('Mercy throws away a waiting card a job is planned on: the job goes too, the pawn is free again',[0,null,true],NG({sfolk:1},{chars:['missionary','cook']})+`G.phase='plan';G.plan.acts=[];G.ev.threat=['bicker',null];G.res.wood=G.res.food=9;place('c1_0','threat',0);const n=G.plan.acts.length;push({f:'fn',k:'mercyGo',i:0});run();return [G.plan.acts.length,G.ev.threat[0],n===1&&!placedIds().has('c1_0')]`);
T('a helper alone digs on the treasure island: no determination, nothing found, no fault',['ok',0],NG({crew:'artist'},{scen:'captain',chars:['carpenter','cook','soldier']})+`G.phase='act';G.plan.acts=[{id:1,type:'special',tgt:'d4',alt:0,pw:['crew'],pay:'wood'}];G.hand='crew';SPEC('d4').win({actor:-1,act:1});run();return ['ok',G.sc.dug.length]`);
for(const sc of ['marooned','captain','raiders','stranded'])T('Quartermaster: every starting item has 4 uses, '+sc,true,`let ok=true;for(let s=1;s<12;s++){setSeed(s);${NG({crew:'quarter'},{scen:sc,chars:['carpenter','cook','soldier']})}ok=ok&&G.items.length>0&&G.items.every(i=>i.uses===4)}return ok`);
T('without the Quartermaster 2 uses',true,NG({},{scen:'captain'})+`return G.items.every(i=>i.uses===2)`);
T('the Pirate takes the first exploring job of the game and fails: the treasure comes all the same',[1,1],`let r=[];const D=JSON.stringify(DICE);${NG({traits:1},{chars:['carpenter','cook']})}G.chars[0].tr='pirate';G.chars[1].tr='child';G.chars.forEach(c=>{c.sec=null});DICE['explore-success']=Array(6).fill('2 determination');DICE['explore-adventure']=Array(6).fill('');DICE['explore-wound']=Array(6).fill('');G.phase='act';const p=MAP[G.camp.pos].adj.find(p=>!targetWhy('explore',p));G.plan.acts=[{id:1,type:'explore',tgt:p,alt:0,pw:['c0_0'],pay:'wood'}];push({f:'fn',k:'resolve',id:1});run();const n=(G.futT||[]).length+Object.keys(G.kept).length+G.mys.disc.length;r=[G.stats.explored,n>0?1:0];Object.assign(DICE,JSON.parse(D));return r`);
module.exports={E,T,NG,cerr};
// ---- the games
const PARTS=E("Object.keys(XPARTS).filter(k=>k!=='dark')"),CREW=E('Object.keys(XCREW)').map(k=>'crew:'+k),SW=[...PARTS,...CREW,'hdog'];
const toX=l=>{const x={};for(const k of l){const [a,b]=k.split(':');x[a]=b||1}return x};
E(`function xchk(on){const bad=[];const ok=t=>!t||on[t];
 const seen=(k,w)=>{const c=CARD[k]||BEAST[k];if(c&&c.x&&!on[c.x])bad.push(w+': '+k)};
 for(const k of G.ev.deck.concat(G.ev.disc,G.ev.threat,G.ev.wait).filter(Boolean))seen(k,'morning');for(const k of G.mys.deck.concat(G.mys.disc,Object.keys(G.kept)))seen(k,'mystery');for(const k of G.beast.concat(G.hunt))seen(k,'animal');
 for(const d of G.discs.concat(G.own.map(o=>o.k)))if(DISCS[d]&&DISCS[d].x3&&!on[DISCS[d].x3])bad.push('find: '+d);
 const inv=G.inv.board.concat(G.inv.deck,Object.keys(G.inv.built));if(!on.glass&&inv.some(k=>(INVENTIONS[k]||{}).kind==='glass'))bad.push('glass');if(!on.homes&&(G.home||inv.some(k=>(INVENTIONS[k]||{}).kind==='home')))bad.push('home');
 if(!on.garden&&(G.herb||G.pen))bad.push('garden');if(!on.beach&&(G.beach||G.beachDay))bad.push('beach');if(!on.trail&&G.trail)bad.push('trail');if(!on.traits&&G.chars.some(c=>c.tr))bad.push('trait');if(!on.secrets&&G.chars.some(c=>c.sec!=null))bad.push('secret');
 if(!on.crew&&G.crew)bad.push('crew');if(!on.boy&&G.boy!=null)bad.push('boy');if(!on.surgeon&&G.herbS)bad.push('surgeon');if(!on.sevents&&(G.noFinds||[...Object.values(G.tok),...G.map.map(m=>m.tok)].some(t=>MTOK.some(k=>t[k]))))bad.push('mystery mark');
 const dup=(l,max,w)=>{const n={};for(const k of l)n[k]=(n[k]||0)+1;for(const k in n)if(n[k]>max(k))bad.push('too many '+w+' '+k)};
 dup(G.beast.concat(G.hunt),()=>1,'animals');dup(G.mys.deck.concat(G.mys.disc,Object.keys(G.kept).filter(k=>CARD[k]&&CARD[k].type&&k!=='m_web')),k=>CARD[k]&&CARD[k].cp||1,'mystery');dup(G.ev.deck.concat(G.ev.threat,G.ev.disc).filter(Boolean),k=>CARD[k].deck?99:CARD[k].cp||1,'morning');dup(G.items.map(i=>i.k),()=>1,'item');dup(G.map.map(m=>m.tile).filter(x=>x!=null).concat(G.tileDeck),()=>1,'land');dup(G.inv.board.concat(G.inv.deck),()=>1,'tool');
 if(G.np!==G.chars.filter(c=>!c.npc&&!c.nat).length||G.chars.filter(c=>c.nat).length!==(/^(survey|voyage)/.test(G.scen)?1:0))bad.push('number of castaways');for(const c of G.chars){const d=CHARS[c.k].die;if(d&&!c.npc&&!(SC().deathOk&&c.dead)&&(c.w>=d)!==!!c.dead)bad.push('life of '+c.k);if(c.dead&&!c.npc&&!G.over&&!SC().deathOk&&!G.stk.length&&!G.q)bad.push('dead and the game goes on')}
 if(G.x&&Object.keys(G.x).some(k=>!on[k]))bad.push('switch on by itself');
 if(planOpen()){const ids=allPawns().map(p=>p.id);for(const [k,id] of [['boy','boy'],['horse','horse'],['hdog','hdog']])if(!on[k]&&ids.includes(id))bad.push('pawn '+id);if(on.horse&&!ids.includes('horse'))bad.push('no horse');for(const s in SPECS())if(({beach:'beach',trail:'trail',dig:'folk'})[s]&&!on[({beach:'beach',trail:'trail',dig:'folk'})[s]])bad.push('job '+s)}
 return bad}
function rndMove(R,wild){if(G.q){const o=G.q.opts;const i=R()<wild?Math.floor(R()*o.length):aiChoose(G.q.title,o,G.chars[G.q.who],G.q)||0;answer(i);return true}
 if(G.over)return true;if(planOpen()){if(R()>=wild){aiPlan();const w=!G.over&&startActions();return !w||'plan refused: '+w}
  // random legal placing, then the computer fills what is left
  const ids=allPawns().map(p=>p.id);for(const id of ids){const t=['gather','explore','rest','camp','hunt','threat','special','build'][Math.floor(R()*8)];let tg=null;if(t==='explore')tg=Math.floor(R()*G.map.length);if(t==='gather')tg={pos:Math.floor(R()*G.map.length),i:Math.floor(R()*2)};if(t==='threat')tg=Math.floor(R()*2);if(t==='special'){const s=Object.keys(SPECS());if(!s.length)continue;tg=s[Math.floor(R()*s.length)]}if(t==='build'){const b=['shelter','roof','pal','weapon'].concat(G.inv.board);tg={k:b[Math.floor(R()*b.length)]}}try{if(!placeWhy(id,t,tg))place(id,t,tg)}catch(e){if(t==='gather'||t==='build')continue;throw e}}
  if(planProblems().length)aiPlan();if(planProblems().length){G.plan.acts.length=0;aiPlan()}const w=!G.over&&startActions();return !w||'plan refused: '+w}
 if(G.stk.length){run();return true}return 'stuck in '+G.phase}`);
const SCN=E('Object.keys(SCENARIOS).filter(k=>!SCENARIOS[k].dark)');
const words=E(`Object.fromEntries([...XEVENTS,...XMYST,...HADV,...XBEASTS].map(c=>[c.k,[c.x,c.n]]))`);
// names a base card has too say nothing about an extra
const base=E('[...EVENTS,...WRECKS,...ADVENTURES,...MYSTERIES].flatMap(c=>[c.n,c.ev&&c.ev.n])');
const stat={games:0,moves:0,bad:{},over:0,win:0,days:0};
function game(l,np,seed){const x=toX(l),pool=E(`Object.keys(CHARS).filter(k=>!CHARS[k].npc&&(!CHARS[k].x3||${JSON.stringify(x)}[CHARS[k].x3]))`);let s=seed>>>0||1;const R=()=>{s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5>>>0;return ((s^s>>>14)>>>0)/4294967296};ctx.__R=R;
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const o={scen:SCN[seed%SCN.length],chars:pool.slice(0,np),mode:'ai',x},tag=`${l.join('+')||'none'} np${np} ${o.scen} seed${seed}`;const note=m=>{const k=String(m).slice(0,process.env.STACK?900:90);(stat.bad[k]=stat.bad[k]||[]).push(tag)};cerr.length=0;stat.games++;
 try{E(`setSeed(${seed});newGame(${JSON.stringify(o)})`);ctx.__on=x;let n=0;for(;n<900;n++){if(seed%4>1)E('if(planOpen())for(const c of G.chars)c.w=0');   // half of the games are nursed, so that they reach the last day
  for(const b of E('checkInvariants().concat(xchk(__on))'))note(b);if(E('!!G.over'))break;const r=E(`rndMove(__R,${seed%2?1:.15})`);stat.moves++;if(r!==true){note(r);break}}
  if(n>=900)note('no end');if(E('!!G.over'))stat.over++;if(E('!!(G.over&&G.over.win)'))stat.win++;stat.days+=E('G.round');
  const t=E('G.log.map(l=>l.t).join("\\n")');for(const k in words)if(!x[words[k][0]]&&!base.includes(words[k][1])&&t.includes(words[k][1]))note('word of an extra that is off: '+words[k][1])}
 catch(e){note('ERR '+e.message+' '+(process.env.STACK?e.stack:(e.stack.split('\n').find(q=>/evalmachine/.test(q))||'')))}
 if(cerr.length)note('console '+cerr[0])}
const crewMax=l=>l.filter(k=>E(`(XPARTS['${k}']||{}).b==='crew'`)).length<=2&&l.filter(k=>/^crew:/.test(k)).length<=1;
function lists(){const L=[[],PARTS.filter(k=>E(`XPARTS.${k}.b!=='crew'`))];L.push([...L[1],'boy','horse','crew:oldcook','hdog'],[...L[1],'parrot','surgeon','crew:sawbones']);for(const a of SW)L.push([a]);for(let i=0;i<SW.length;i++)for(let j=i+1;j<SW.length;j++)if(crewMax([SW[i],SW[j]]))L.push([SW[i],SW[j]]);let s=99;const R=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;for(let i=0;i<100;){const l=SW.filter(()=>R()<.5);while(!crewMax(l))l.splice(Math.floor(R()*l.length),1);L.push(l);i++}return L}
module.exports.game=game;module.exports.stat=stat;
if(require.main===module){const full=process.argv[2]==='full',p=+process.argv[3]||0,of=+process.argv[4]||1,L=lists();let i=0;for(const l of L)for(let np=1;np<=4;np++)for(let g=0;g<2;g++){i++;if(full?i%of!==p:i%23)continue;game(l,np,i*7+g)}
 console.log(`${L.length} mixes; this part: ${stat.games} games, ${stat.moves} moves, ${stat.over} ended, ${stat.win} won, ${(stat.days/stat.games).toFixed(1)} days on average`);for(const k in stat.bad){fail++;console.log('BAD',k,stat.bad[k].length,'x, first:',stat.bad[k].slice(0,2).join(' | '))}
 console.log(`extras check: ${pass} rule rows pass, ${fail} fail`);process.exitCode=fail?1:0}
