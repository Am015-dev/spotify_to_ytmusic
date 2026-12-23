// The standard game (Play): the ready 100-point squadrons, asteroids, start zones, Normal computer on both sides. Run: node sim100.js [N=200]
const fs=require('fs'),vm=require('vm'),path=require('path');
const C={console,Math,Date,JSON,setTimeout,clearTimeout,performance:{now:Date.now}};vm.createContext(C);
for(const f of ['geo','data','hooks','exp','engine','ai'])vm.runInContext(fs.readFileSync(path.join(__dirname,f+'.js'),'utf8'),C,{filename:f});
const run=s=>vm.runInContext(s,C),N=+process.argv[2]||200,rounds=[],w={P1:0,P2:0};let open=0,other=0;
run('refresh=function(){};ANIM=0;AIDELAY=0;');
for(let g=0;g<N;g++){run(`newGame({fac:[0,1],players:[{human:false,lvl:'normal'},{human:false,lvl:'normal'}],sizeK:'ready',ex:{w1:true,w2:true,w3:true},seed:${1000+g}})`);
  if(!g)console.log('points',run('JSON.stringify(G.pts)'),'rocks',run('G.rocks.length'));
  let n=0;while(!run('G.winner')&&n++<20000&&run('G.round')<=100){if(run("G.phase==='roundend'"))run('startRound()');run('aiStep()')}
  const x=run('G.winner');if(!x)open++;else if(x in w)w[x]++;else other++;rounds.push(run('G.round'))}
rounds.sort((a,b)=>a-b);
console.log(`N=${N} P1=${w.P1} P2=${w.P2} draw=${other} unfinished=${open} median=${rounds[N>>1]} p90=${rounds[Math.floor(N*.9)]} max=${rounds[N-1]}`);
