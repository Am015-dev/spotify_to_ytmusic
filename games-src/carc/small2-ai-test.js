// small2-ai-test.js: computer players with the second group of small sets (signs, shadow, houses, gold, gliders, mage, roses).
// Run: node games-src/carc/small2-ai-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},UI,newGame,setSeed,performMove,validMoves,checkInvariants,sideToAct,aiMove}';
const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
// one whole game; lv null = random legal moves. Counts every act, the shadow, the rose bonus and the bars taken
function play(ex,np,seed,lvs){const u={ph:0,rose:0,bars:0};X.setSeed(seed);X.newGame({np,ex:Object.fromEntries(ex.split(',').map(k=>[k,true])),mode:'ai',lv:lvs.map(l=>l||'normal')});
  let r=seed*7919,n=0,bad=null;const rnd=q=>{r=(r*16807)%2147483647;return r%q};
  while(!X.G.over&&n++<6000){const s=X.sideToAct();let m;if(lvs[s])m=X.aiMove(s);else{const v=X.validMoves(s);m=v[rnd(v.length)]}
    if(!m){bad='no move in '+X.G.step;break}u[m.act]=(u[m.act]||0)+1;if(m.k==='ph')u.ph++;
    const q=X.performMove(m,s);if(!q.success){bad='refused '+JSON.stringify(m);break}const v=X.checkInvariants();if(v.length){bad='invariants '+v.slice(0,2).join('; ');break}}
  ok(!bad&&X.G.over,`${ex} np${np} seed${seed}: ${bad||'did not end'}`);
  u.rose=X.G.log.filter(l=>/quarter of the wind rose/.test(l.t)).length;if(X.G.gold)u.bars=X.G.pl.reduce((a,p)=>a+p.bars,0);u.score=X.G.pl.map(p=>p.score);return u}
const two=ex=>{const t={};for(const s of [1,2]){const u=play(ex,3,s,['normal','normal','hard']);for(const k in u)if(k!=='score')t[k]=(t[k]||0)+u[k]}return t};
const ph=two('ph'),wr=two('wr'),go=two('go'),lb=two('lb'),mg=two('mg'),fl=two('fl'),cs=two('cs,c2');
ok(ph.ph>=5,'the shadow helper is placed: '+ph.ph);ok(wr.rose>=2,'rose bonuses: '+wr.rose);ok(go.bars>0,'bars taken: '+go.bars);
ok(lb.house>0,'houses: '+lb.house);ok(mg.mage>0,'mage moves: '+mg.mage);ok(cs.sign>0,'signs: '+cs.sign);ok((fl.fly||0)>0,'flights: '+fl.fly);
play('ph,wr,go,lb,mg,fl,cs,c2',2,5,['easy','normal']);play('ph,wr,go,lb,mg,fl,cs,c2,ic,tb,wy,ab',3,6,['easy','normal','hard']);
let wins=0;for(let s=1;s<=10;s++){const u=play('ph,wr,go,lb,mg',2,100+s,['normal',null]);if(u.score[0]>u.score[1])wins++}
ok(wins>=9,'normal beats random: '+wins+' of 10');console.log('shadow '+ph.ph+', roses '+wr.rose+', bars '+go.bars+', houses '+lb.house+', mage '+mg.mage+', flights '+fl.fly+', wins '+wins);
console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);
