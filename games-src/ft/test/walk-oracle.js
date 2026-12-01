// Walk-hint oracle (Sands of Qamar). DOM-free, Node only. Run (from the repo root, about 35 s):
//   node games-src/ft/test/walk-oracle.js [states=5000] [seed=1]      (MAXHAND=7 env: bigger hands, slower)
// Builds mid-walk states by letting the computer play seeded games, stops at every drop of a walk (incl. partly dropped
// walks), then checks the walk hint against an independent brute force over the engine's own legal step moves:
//   - the hinted path is legal drop by drop (every drop is in validMoves, exactly what the board accepts) and continues
//     from the current position (already-dropped steps are not repeated),
//   - executing it really takes what the advice and the button say ('take N <tribe>' on that tile),
//   - its value (the computer's own evaluation of an ending, no noise) equals the best value over ALL legal walks,
//   - the advice sentence, the button and the numbered drops use the same end tile, numbers and drops.
// Prints every failing state with its seed. Exit code 1 on any failure.
const fs=require('fs'),vm=require('vm');const D=process.env.FT_SRC||__dirname+'/../src/';
const files=['data.js','djinns.js','engine.js','ai.js','walkplan.js'];
const stubs=`var document={addEventListener(){},querySelectorAll(){return []},getElementById(){return null},documentElement:{classList:{contains(){return false}}}};
function placeChz(){}function render(){}function toast(){}function online(){return false}function me(){return G&&G.pl[G.cur]}
function tileEl(){return null}function esc(s){return String(s)}function mdotHtml(){return ''}function go(){}function plPop(){}function seatName(){return ''}function plName(n){return n}function hintsOn(){return false}function bestKill(){return null}var ANIM=0;`;
const tshort=(fs.readFileSync(D+'ui.js','utf8').match(/^const TSHORT=.*$/m)||[''])[0];
const src=stubs+files.map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+'\n'+tshort+`
;if(typeof f3Best==='undefined'){/* old code: the hint picked by most people, then tile value (hlp.js hlpWalk) */
  var f3Ranked=()=>[];var f3HintText=o=>'Try ending here: take '+o.n+' '+(o.n>1?MPLUR[o.c]:MNAME[o.c])+' '+TILEDEF[G.board[o.e].k].n;
  var f3Best=function(){let b=null;for(const o of f3Outs()){const v=o.n*10+(G.board[o.e].v||0);if(!b||v>b.v0)b={o,v0:v}}if(!b)return null;const o=b.o;const os=f3Opts(f3Ends()[o.e]);const t=os[0];
    const steps=f3Try(t,false)||f3Try(t,true);if(!steps)return Object.assign(t,{v:-1e9,rem:-1});const snap=JSON.stringify(G);for(const m of steps)performMove(m,G.cur);const rem=G.board[t.e].m.length;G=JSON.parse(snap);
    t.rem=rem;t.v=evalOutcome(Object.assign({},P(G.cur),{__nz:0}),Object.assign({s:G.move.start},t),rem);if(t.e!==o.e||t.c!==o.c||t.n!==o.n)t.v=-1e9;return t}}
;globalThis.__X={UI,get G(){return G},set G(v){G=v},newGame,setSeed,sideToAct,validMoves,performMove,aiMove,evalOutcome,P,F3,f3Ranked,f3Best,f3Plan,f3Live,f3Key,f3HintText,f3ActsHtml,MNAME,MPLUR,TILEDEF,TSHORT,f3Mine};`;
const mk=()=>{const ctx={console:{log(){},error(){}},Math,JSON,Date,setTimeout(){}};vm.createContext(ctx);vm.runInContext(src,ctx);return ctx.__X};
const N=+process.argv[2]||5000,SEED=+process.argv[3]||1,MAXHAND=+process.env.MAXHAND||6;
const t0=Date.now();
// ---------- brute force: every legal completion of the current walk, by the engine's own step moves ----------
function allWalks(X){const G=X.G;const out=[];const mv=G.move;
  const rec=()=>{const steps=X.validMoves(G.cur).filter(m=>m.act==='step');
    for(const m of steps){const t=G.board[m.tile];const sv={at:mv.at,prev:mv.prev,hand:mv.hand.slice()};
      mv.hand.splice(mv.hand.indexOf(m.c),1);t.m.push(m.c);mv.prev=mv.at;mv.at=m.tile;mv.path.push(m.tile);
      if(!mv.hand.length){const n=t.m.filter(x=>x===m.c).length;out.push({e:m.tile,c:m.c,n,rem:t.m.length-n,path:mv.path.slice()})}else rec();
      mv.path.pop();t.m.pop();mv.at=sv.at;mv.prev=sv.prev;mv.hand=sv.hand}};
  rec();return out}
function value(X,o){const p=X.P(X.G.cur);return X.evalOutcome(Object.assign({},p,{__nz:0}),Object.assign({s:X.G.move.start},o),o.rem)}
let states=0,fails=0,skipped=0,games=0,partial=0;const bad=[];const kinds={};
function check(X,seed,label){const G=X.G;const snap=JSON.stringify(G);const where=`seed ${seed} ${label} round ${G.round} at ${G.move.at} hand ${G.move.hand.join(',')} dropped ${G.move.path.length-1}`;const fail=msg=>{fails++;kinds[msg.split(/[ :(]/).slice(0,2).join(' ')]=(kinds[msg.split(/[ :(]/).slice(0,2).join(' ')]||0)+1;if(bad.length<40)bad.push(where+': '+msg)};
  X.F3.key='';X.F3.plan=null;X.F3.opts=null;X.F3.ranked=null;
  const walks=allWalks(X);if(JSON.stringify(X.G)!==snap)throw new Error('oracle changed the state');
  if(!walks.length){skipped++;return}
  let best=-1e9;const memo={};for(const w of walks){const k=w.e+'|'+w.c+'|'+w.n+'|'+w.rem;if(!(k in memo))memo[k]=value(X,w);w.v=memo[k];if(w.v>best)best=w.v}   // the value depends only on the ending
  const o=X.f3Best();if(!o){fail('no hint although '+walks.length+' legal walks exist');return}
  if(JSON.stringify(X.G)!==snap){fail('hint changed the state');X.G=JSON.parse(snap);return}
  // value: hint must be among the best legal walks
  if(o.v<best-1e-9)fail(`hint value ${o.v.toFixed(2)} (${o.e}/${o.c} take ${o.n}) < best legal ${best.toFixed(2)}`);
  // the hinted ending exists in the brute force with the same n and leftover
  const twin=walks.find(w=>w.e===o.e&&w.c===o.c&&w.n===o.n&&w.rem===o.rem&&w.path.join()===o.path.join());if(!twin)fail(`hinted path ${o.path.join('>')} / take ${o.n} rem ${o.rem} is not a legal walk outcome`);
  // replay the planned drops through the real rules, from the current position
  const k0=X.G.move.path.length;if(o.path.slice(0,k0).join()!==X.G.move.path.join())fail('hint path does not continue the current walk');
  X.f3Plan(o,null);const pl=X.f3Live();if(!pl){fail('plan refused');return}
  const html=X.f3ActsHtml(),txt=X.f3HintText(o);const nm=o.n>1?X.MPLUR[o.c]:X.MNAME[o.c];
  if(!html.includes(`take ${o.n} ${nm}`))fail('button text does not say take '+o.n+' '+nm+': '+html.replace(/<[^>]+>/g,' ').trim());
  if(!txt.includes(`take ${o.n} ${nm}`)||!txt.includes('the '+X.TSHORT[X.G.board[o.e].k]+' '))fail('advice text mismatch: '+txt);
  if(pl.path.join()!==o.path.slice(k0).join())fail('numbered drops '+pl.path.join('>')+' differ from the hinted path '+o.path.slice(k0).join('>'));
  if(pl.n!==o.n||pl.e!==o.e||pl.c!==o.c)fail('plan result differs from the hint');
  for(const m of pl.steps){if(!X.validMoves(X.G.cur).some(x=>JSON.stringify(x)===JSON.stringify(m))){fail('drop '+JSON.stringify(m)+' would be refused');break}const r=X.performMove(m,X.G.cur);if(!r.success){fail('performMove refused '+JSON.stringify(m));break}}
  if(X.G.move||!X.G.act||X.G.act.tile!==o.e||X.G.act.color!==o.c||X.G.act.n!==o.n)fail(`executing the path yields ${X.G.act?X.G.act.tile+'/'+X.G.act.color+' take '+X.G.act.n:'no ending'} not ${o.e}/${o.c} take ${o.n}`);
  X.G=JSON.parse(snap);X.F3.plan=null}
let seed=SEED*100003;
while(states<N){const X=mk();seed++;games++;X.setSeed(seed);X.UI.sim=1;
  X.newGame({np:2+seed%3,seats:Array(2+seed%3).fill('ai'),lv:Array(2+seed%3).fill('normal'),ex:{artisans:seed%2===0,sultan:false,thieves:false,promos:false},mode:'ai'});
  let n=0;while(!X.G.over&&n++<4000&&states<N){const side=X.sideToAct();if(side<0)break;const G=X.G;
    if(G.step==='move'&&G.move&&G.cur===side&&G.move.hand.length>=2&&G.move.hand.length<=MAXHAND&&!G.q&&!G.turnFx.carpet){if(X.f3Mine()){states++;if(G.move.path.length>1)partial++;check(X,seed,'turn '+G.turn)}}
    const m=X.aiMove(side);if(!m)break;const r=X.performMove(m,side);if(!r.success)break}}
for(const b of bad)console.log('FAIL '+b);if(fails)console.log('by kind: '+JSON.stringify(kinds));
console.log(`walk-oracle: ${states} states (${partial} partly dropped) from ${games} games, ${skipped} without a legal walk, ${fails} failures, ${((Date.now()-t0)/1000).toFixed(1)} s`);
process.exit(fails?1:0);
