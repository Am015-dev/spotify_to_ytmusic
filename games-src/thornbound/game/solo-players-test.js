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

// P Work Stoppage: each Kingdom Card of the user makes the Bramble discard one top deck card, no question.
{
  const G=TB.newGame({players:[{faction:'uprising',name:'Ironmen'}],seed:5});I.setG(G);G.q=null;G.ag=[];G.sim.main=2;G.sim.side=[];G.sim.briar=[0,0,0];G.sim.cw=3;G.sim.cr=0;
  const s=G.sim.s;
  TB.test.giveKC(G,0,1,13,0);
  G.sim.deck=[1,2,3];
  G.pl[s].deck=[100,101,102];G.pl[s].disc=[];
  G.order=[0,s];TB.test.run(G,[['menus',{step:'spring',i:0}]]);
  const mv=(TB.moves(G,0)||[]).find(m=>m.label&&/Work Stoppage/.test(m.label));
  if(mv){TB.apply(G,mv);}
  check('P Work Stoppage: the Bramble discards one card per Kingdom Card',G.pl[s].disc.length===1,G.pl[s].disc);
  check('P Work Stoppage: the discard comes from the top of the Bramble deck',G.pl[s].disc[0]===100,G.pl[s].disc);
}

// P side: the Location side is 2*Region + (arrow R ? 1 : 0) of the top wish.
{
  const G=scene();
  const W=TB.SOLO.WILL[3];
  const want=2*W.r[0]+(W.a==='R'?1:0);
  check('P side: Location side from the top wish of the open Will card',TB.solo.side()===want,{got:TB.solo.side(),want});
}

// the rest of the player cards that name a rival
function open_(kc,step,o){const G=TB.newGame(Object.assign({players:[{faction:'uprising',name:'Guild'}],seed:5},o||{}));I.setG(G);G.q=null;G.ag=[];G.sim.main=2;G.sim.side=[];G.sim.briar=[0,0,0];G.sim.cw=3;G.sim.cr=0;G.order=[0,1];if(kc)TB.test.giveKC(G,0,kc,12,0);G._go=()=>{delete G._go;TB.test.run(G,[['menus',{step,i:0}]])};return G}
const go=(G,re)=>{const m=TB.moves(G,0).find(x=>re.test(x.label||''));if(!m)throw new Error('no move '+re+' in '+TB.moves(G,0).map(x=>x.label).join(' / '));const r=TB.apply(G,m);if(!r.ok)throw new Error(r.err)};
{const G=open_(19,'spring');const top=G.pl[1].deck[0];G._go();go(G,/Tavern Gossip/);go(G,/its top card/);if(G.q&&G.q.kind==='rumours')go(G,/^Done/);check('P Tavern Gossip: its top card goes under its deck',G.pl[1].deck[G.pl[1].deck.length-1]===top,G.pl[1].deck)}
{const G=open_(38,'spring');G.pl[1].deck=[103,104,105].concat(G.pl[1].deck.filter(x=>![103,104,105].includes(x)));TB.test.put(G,13,'hand');G._go();go(G,/Melee Trial/);go(G,/Heir/);check('P Melee Trial: it plays its top card and keeps it when it loses',G.pl[1].deck[0]===103&&G.q&&G.q.kind==='joustLoc',G.pl[1].deck.slice(0,3))}
{const G=open_(38,'spring');const d=G.pl[1].deck.filter(x=>x!==109);if(d.length===G.pl[1].deck.length)TB.test.put(G,109,'deck');else G.pl[1].deck=[109].concat(d);const i0=G.pl[1].inf;TB.test.put(G,2,'hand');G._go();go(G,/Melee Trial/);go(G,/\(1\)/);check('P Melee Trial: it wins the Location of its top wish',G.pl[1].inf===i0+1&&G.pl[1].lore===2,[G.pl[1].inf,G.pl[1].lore])}
{const G=open_(28,'spring');const n=G.sim.deck.length;G._go();go(G,/Mask Maker/);check('P Mask Maker: its Favour reveals one more Thorn',G.sim.side.length>=1&&G.sim.deck.length<n,G.sim.side);check('P Mask Maker: once a Round',!TB.moves(G,0).some(m=>/Mask Maker/.test(m.label)))}
{const G=open_(21,'day');for(const id of[100,105])TB.test.put(G,id,'up',0);G.pl[0].hand=G.pl[0].hand.filter(x=>x!==2);TB.test.put(G,4,'hand');G.clash={r:0,parts:[0,1],first:true,cards:{0:[],1:[100,105]},added:[],used:{},bonus:{},n:1,skip:false,winner:-1,tot:{}};G._go();go(G,/True Ledger/);check('P True Ledger: matching cards go on top of its deck',G.pl[1].deck.includes(100)&&!G.reg[0].up.includes(100),G.reg[0].up)}
{const G=open_(30,'spring');G.pl[1].herald=1;G._go();go(G,/Lure Song/);for(let i=0;i<4&&G.q&&G.q.kind!=='menu';i++){const mv=TB.moves(G,0);const m=mv.find(x=>/Bramble/.test(x.label||''))||mv.find(x=>x.loc===4)||mv.find(x=>x.t==='seldone')||mv[0];TB.apply(G,m)}check('P Lure Song: its Herald can be moved',G.pl[1].herald!==1,G.pl[1].herald)}
{const G=open_(0,'spring');for(const [id,r]of[[100,0],[105,1]])TB.test.put(G,id,'down',r);G._go();go(G,/False Orders/);for(let i=0;i<6&&G.q&&G.q.kind!=='menu';i++){const mv=TB.moves(G,0);TB.apply(G,mv.find(x=>x.t==='seldone')&&i>0?mv.find(x=>x.t==='seldone'):mv[0])}check('P False Orders: two of its face-down cards change places',G.reg[0].down.includes(105)&&G.reg[1].down.includes(100),G.reg.map(R=>R.down))}
{const G=TB.newGame({players:[{faction:'clans',name:'Reedfolk'}],seed:5});I.setG(G);G.q=null;G.ag=[];G.sim.cw=3;G.sim.cr=0;G.order=[0,1];const v=G.sim.seeds.shift();TB.test.kcRemove(G,13);G.pl[1].ks[0]={kc:13,occ:150+v};TB.test.run(G,[['menus',{step:'autumn',i:0}]]);go(G,/Reed Ambush/);TB.apply(G,TB.moves(G,0)[0]);check('P Reed Ambush: takes its card, the seed is used up',G.pl[0].ks.some(x=>x&&x.kc===13)&&G.sim.used.includes(v)&&!TB.invariants(G).length,TB.invariants(G))}

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
