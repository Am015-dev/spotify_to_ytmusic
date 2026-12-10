// Random clicking must lose. Seat 0 picks a uniformly random legal move every time it must act; seats 1-3 are the computer.
// Also runs a baseline where all 4 seats are the computer, for comparison.
//   NODE_PATH=<dir with jsdom> node random-test.js [games=60] [level=normal]
// A real tapper eventually presses End turn, so after 40 taps in one turn the random seat stops toggling gear and picks among moves that advance the game.
// Exit 1 if the random seat wins more than 12% (a fair seat in 4 wins ~25%) or any game stalls or errors.
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync('doorkick.html','utf8');
const N=+process.argv[2]||60,LV=process.argv[3]||'normal';
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'http://localhost/',beforeParse(w){w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}});
const w=dom.window;const errs=[];w.console.error=(...a)=>errs.push(a.join(' '));
w.eval('ANIM=0;AIDELAY=0;render=function(){};schedule=function(){};refresh=function(){};');
function play(seed,randomSeat){return w.eval(`(function(){setSeed(${seed});UI.lvl=${JSON.stringify(LV)};newGame('ai',4);let r=${seed*7919+1};const rr=n=>{r=(r*1103515245+12345)%2147483648;return r%n};
  let lt=-1,nt=0;for(let step=0;step<20000;step++){const s=sideToAct();if(s<0)break;let m;
    if(s===${randomSeat}){let vm=validMoves(s);if(G.turn===lt)nt++;else{lt=G.turn;nt=0}if(nt>40){const f=vm.filter(m=>!['equip','unequip','drop','sell','play'].includes(m.act));if(f.length)vm=f}if(!vm.length)return {err:'no moves '+G.phase};m=vm[rr(vm.length)]}
    else{m=aiMove(s);if(!m)return {err:'AI no move '+G.phase}}
    const res=performMove(m,s);if(!res.success){const vm=validMoves(s);if(!vm.length)return {err:'rejected '+res.error};performMove(vm[0],s)}}
  return {w:G.winner,turn:G.turn,why:G.winText,lv:G.pl.map(p=>p.lvl),ph:G.phase,act:G.active,acts:[...new Set(validMoves(sideToAct()).map(m=>m.act))].join()}})()`)}
let rw=0,bw=0,bad=[];const turns=[];
for(let g=0;g<N;g++){const a=play(1000+g,0);if(a.err||!a.w)bad.push(['rand',g,a.err||'no winner']);else{if(a.w==="P1")rw++;turns.push(a.turn)}
  if(!a.w&&g<3)console.log(JSON.stringify(a))
  const b=play(1000+g,-1);if(b.err||!b.w)bad.push(['ai',g,b.err||'no winner']);else if(b.w==='P1')bw++}
const pct=x=>(100*x/N).toFixed(0)+'%';
console.log(`random seat wins ${rw}/${N} (${pct(rw)}); same seat as computer wins ${bw}/${N} (${pct(bw)}); avg turns ${(turns.reduce((a,b)=>a+b,0)/turns.length).toFixed(1)}; problems ${bad.length} ${JSON.stringify(bad.slice(0,3))}; console errors ${errs.length} ${JSON.stringify(errs.slice(0,2))}`);
process.exit(rw/N>0.12||bad.length?1:0);
