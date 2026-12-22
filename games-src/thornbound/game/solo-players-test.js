const TB=require('./src/data.js');require('./src/solo-data.js');require('./src/engine.js');require('./src/solo.js');require('./src/ai.js');const I=TB.internal;
function scene(o){const G=TB.newGame(Object.assign({players:[{faction:'clans',name:'Reedfolk'}],seed:5},o||{}));I.setG(G);G.q=null;G.ag=[];G.sim.main=2;G.sim.side=[];G.sim.briar=[0,0,0];G.sim.cw=3;G.sim.cr=0;return G}

let pass=0,fail=0;
function check(name,cond,info){
  if(cond){pass++;console.log('ok   '+name);}
  else{fail++;console.log('FAIL '+name+(info!==undefined?' ('+JSON.stringify(info)+')':''));}
}

// P Bell Tower: governing at the Bell Tower clears the Bramble's tokens on that Council.
{
  const G=scene();
  const s=G.sim.s;
  G.sim.co.relics=2;
  TB.test.put(G,13,'hand');
  I.PICKH.castle(0,{id:13,c:'relics'});
  check('P Bell Tower: Bramble tokens on the Council are cleared',G.sim.co.relics===0,G.sim.co.relics);
  check('P Bell Tower: the governing card is on the Council',G.council.relics.includes(13));
}

// P Purge the Benches: the Bramble's tokens on the purged Council are cleared.
{
  const G=scene();
  G.sim.co.oaths=3;
  TB.test.put(G,13,'council','oaths');
  TB.solo.clear('oaths');
  check('P Purge the Benches: clear() empties the Bramble tokens',G.sim.co.oaths===0,G.sim.co.oaths);
  check('P Purge the Benches: clear() exported',typeof TB.solo.clear==='function');
}

// P Steward Seal: each Bramble token on the Council is offered and, when chosen, lowers its count.
{
  const G=scene();
  G.sim.co.secrets=2;
  TB.test.put(G,12,'council','secrets');
  TB.test.giveKC(G,0,1,24,0);
  const handlerOk=typeof I.SELH.ledger==='function';
  I.SELH.ledger(0,['sol0','sol1'],{c:'secrets'});
  check('P Steward Seal: chosen Bramble tokens lower the Council count',G.sim.co.secrets===0,G.sim.co.secrets);
  check('P Steward Seal: ledger handler registered',handlerOk);
}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
