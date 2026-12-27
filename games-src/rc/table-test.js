// What the table SAYS against what the engine then DOES, over whole computer games of all four stories.
//  1 tonight(): with calm dice (only sure jobs, no weather dice) the promised loss of life for shelter and food is the loss of that night
//  2 ideas(): legal plans, all different, each with a price, and the real plan is untouched
//  3 every closed place has a reason in plain words (no engine jargon), every open one a chance
// node table-test.js [games=6]
const fs=require('fs'),vm=require('vm');const files=['data-gen.js','data.js','cards-ev.js','cards-adv.js','driftwood-cards.js','text.js','engine.js','phases.js','driftwood.js','scen.js','driftwood-isles.js','driftwood-letters.js','moves.js','ship.js','survey.js','survey-ship.js','survey-sea.js','survey-tribes.js','voyage-sea.js','voyage-tribes.js','survey-fever.js','logbook.js','logbook-tales.js','logbook-lands.js','logbook-folk.js','logbook-roads.js','logbook-peaks.js','dark-cards.js','dark.js','dark-isles.js','dark-journey.js','dark-diary.js','ai.js','story.js','advisor.js','words.js'];
const ui=fs.readFileSync(__dirname+'/ui.js','utf8'),fn=n=>{const i=ui.indexOf('function '+n+'(');return ui.slice(i,ui.indexOf('\n',i))};
const src='const esc=s=>String(s),$=()=>null;const ART_HAVE=[];'+files.map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')+'\n'+fn('pawnLabel')+'\n'+fn('invNeedPlain');
const N=+process.argv[2]||6;let nights=0,plans=0,reasons=0,bad=0;const seen={};const no=(k,m)=>{bad++;seen[k]=(seen[k]||0)+1;if(seen[k]<4)console.log('FAIL',k,m)};
for(let g=0;g<N;g++){const ctx={console,Math,JSON,Date,Set,Object,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem(){return null},setItem(){},removeItem(){}},refresh(){},render(){},performance:{now:()=>Date.now()}};vm.createContext(ctx);vm.runInContext(src,ctx);const R=c=>vm.runInContext(c,ctx);
  R(`UI.pause=true;setSeed(${31+g*17});newGame({scen:'${['marooned','hexed','stranded','settlers','volcano','raiders'][g%6]}',chars:['carpenter','cook'${g%3===2?",'explorer','soldier'":''}],humans:[true,true,true,true],mode:'solo',items:2,noIntro:true})`);
  for(let n=0;n<400&&!R('G.over');n++){if(R('!!G.q')){R('answer(aiChoose(G.q.title,G.q.opts,G.chars[G.q.who],G.q)||0)');continue}if(!R('planOpen()')){if(!R('G.stk.length'))break;R('run()');continue}
    const r=JSON.parse(R(`(()=>{const keep=JSON.stringify(G.plan),L=ideas(),o={same:keep===JSON.stringify(G.plan),n:L.length,dif:new Set(L.map(x=>JSON.stringify(x.acts.map(a=>[a.type,a.tgt,a.pw.length]).sort()))).size,txt:L.map(x=>x.t+' '+x.p),illegal:0,why:[],open:0};
      for(const x of L){G.plan.acts=JSON.parse(JSON.stringify(x.acts));if(!planLegal())o.illegal++}G.plan=JSON.parse(keep);
      const ids=[['build',{k:'shelter'}],['build',{k:'roof'}],['build',{k:'pal'}],['build',{k:'weapon'}],['hunt',null],['camp',null],['rest',null]].concat(MAP.map(m=>['explore',m.id]),G.inv.board.map(k=>['build',{k}]));
      for(const [t,g] of ids){const w=jobWords(t,g);if(w.why)o.why.push(w.why);else if(!w.lines.length||!w.name||!w.gives)o.why.push('EMPTY '+t+JSON.stringify(g));else o.open++}return JSON.stringify(o)})()`));plans++;
    if(!r.same)no('plan touched','day '+R('G.round'));if(!r.n)no('no idea','day '+R('G.round'));if(r.n!==r.dif)no('two ideas alike',r.txt.join(' | '));if(r.illegal)no('illegal idea',r.txt.join(' | '));if(r.txt.some(t=>/undefined|NaN|Price: *$/.test(t)))no('idea text',r.txt.join(' | '));
    for(const w of r.why){reasons++;if(/undefined|NaN|explored$|EMPTY|resources|planned/.test(w))no('reason',w)}
    R(`clearPlan(G.chars.map(c=>c.i));suggestPlan()`);if(R('planProblems().length')){R(`clearPlan();for(const p of allPawns())if(p.c!=null)place(p.id,'rest',null)`)}
    const calm=R(`!(wxTab()[G.round]||[]).length&&!G.wx.rain&&!G.wx.snow&&!G.wx.storm&&!G.wx.animals&&!G.night.food&&!G.night.wound&&G.plan.acts.every(a=>jobSure(a)===1&&a.type!=='hunt')`);
    const say=calm&&JSON.parse(R(`JSON.stringify({l:tonight().items.filter(x=>x.st==='bad'&&['shelter','food'].includes(x.k)).reduce((s,x)=>s+x.life,0),d:G.round,n:G.logN,t:tonight().items.map(x=>x.t)})`));
    if(R('startActions()'))break;for(let k=0;k<200&&!R('G.over')&&!R('planOpen()');k++){if(R('!!G.q'))R('answer(aiChoose(G.q.title,G.q.opts,G.chars[G.q.who],G.q)||0)');else if(R('G.stk.length'))R('run()');else break}
    if(say&&!R('G.over')){const got=R(`G.log.filter(l=>l.r===${say.d}&&l.i>${say.n}).reduce((s,l)=>{const m=/takes (\\d+) wounds? \\((hunger|sleeping in the open)\\)/.exec(l.t);return s+(m?+m[1]:0)},0)`);
      const extra=R(`G.log.some(l=>l.r===${say.d}&&l.i>${say.n}&&/Adventure:|Mystery:|found|Rain|Used:|remed|eats what|heals|away|night in the wild/i.test(l.t))`);nights++;if(got>say.l||got<say.l&&!extra)no('night differs from the forecast',`said ${say.l}, lost ${got} (day ${say.d}) ${say.t.join(' / ')}`)}}}
console.log(`table test: ${plans} plans, ${reasons} reasons, ${nights} calm nights as foretold, ${bad} failures`);process.exit(bad||!nights?1:0);
