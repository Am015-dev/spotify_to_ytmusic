// Words named in proof/newcomer/REPORT.md, faults 2, 3, 4, 16. Run after a build: python3 game/src/build.py && node newcomer-words-test.js
const {chromium}=require('playwright'),path=require('path'),gx=require('../scripts/gx-serve.js');
(async()=>{const URL=await gx.url('rampart-and-vine',{file:path.join(__dirname,'game/rampart.html')});
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']}),p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>typeof beginGame==='function');
const R=await p.evaluate(()=>{beginGame({np:2,seats:['human','ai'],lv:['normal','normal'],ex:{},seed:3});const said=[];window.showCap=(s,t)=>said.push(t);window.beat=(ms,f)=>{};
  const say=(f)=>{said.length=0;showSteps([f],null).forEach(x=>x(()=>{}));return said[0]},you=who(0),r=who(1),o={};
  G.toll={at:[0,0],rate:[1,1]};G.arc={};
  const ai=m=>{said.length=0;showAI(m,1);return said[0]||''};
  o.toll=[ai({act:'toll'}),`${r} puts a toll house.`];
  o.swapAsk=[ai({act:'arc',do:'swap',p2:0}),`${r} asks you for a swap.`];
  o.swapYes=[say({t:'arc',x:{p:0,q:1,yes:1}}),`${r} agrees to the swap.`];
  o.swapNo=[say({t:'arc',x:{p:1,q:0,yes:0}}),`${you} refuse the swap and give up a follower.`];
  o.wheelYou=[say({t:'crown',x:{p:0,i:0,k:'f'}}),'You put a follower on luck.'];
  o.wheelRival=[say({t:'crown',x:{p:1,i:1,k:'f'}}),`${r} puts a follower on tax.`];
  o.crown=[say({t:'crown',x:{p:0,k:'crown'}}),'You take the crown.'];
  const cap=(extra,pts,more)=>scoreCap(Object.assign({r:-1,pts,win:[0],extra},more),false);
  o.tollPay=[cap('toll',3,{tn:1,n:0}),'You +3: toll, 1 group of travellers'];
  o.village=[cap('vil',-2),'You −2: a village'];
  o.books=[cap('books',4),'You +4: books'];o.mint=[cap('mint',6),'You +6: the mint'];o.wagon=[cap('wagon',5),'You +5: wagons'];
  return o});
let bad=errs.length;errs.forEach(e=>console.log('FAIL page error',e));for(const [k,[got,want]] of Object.entries(R))if(got!==want){bad++;console.log('FAIL',k,JSON.stringify(got),'want',JSON.stringify(want))}
console.log(bad?'newcomer-words-test FAILED '+bad:'newcomer-words-test: ok');await b.close();process.exit(bad?1:0)})();
