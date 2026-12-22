// Every stop rule, tool, order and style: exact points on hand-made positions, then 200 random mixes played to the end with the invariants checked.
'use strict';
const test=require('node:test'),assert=require('node:assert');const {eng}=require('./harness');const e=eng();
const start=o=>{e.rng.s=7;e.setSeed(o.seed||9);e.newGame(Object.assign({np:2,seats:['ai','ai'],lv:['normal','normal']},o));return e.G};
// take every tile away but one, so that the next take closes the round: the tests set racks, walls and floors by hand first
const toLid=(g,a)=>{while(a.length)g.lid.push(a.pop())};
function lastTake(g,seat,c,line){for(const k of g.fac)toLid(g,k);toLid(g,g.ctr);const b=[g.bag,g.lid].find(z=>z.includes(c));b.splice(b.indexOf(c),1);g.fac[0].push(c);g.cur=seat;assert.ok(e.performMove({act:'take',src:0,c,j:0,line},seat).success)}
const give=(g,c,n)=>{const o=[];for(let i=0;i<n;i++){const b=[g.bag,g.lid].find(z=>z.includes(c));b.splice(b.indexOf(c),1);o.push(c)}return o};
const set=(g,p,cells)=>{for(const [r,c] of cells){const k=((c-r)%5+5)%5;give(g,k,1);p.wall[r][c]=k}};
const ok=()=>assert.deepEqual(e.checkInvariants(),[]);
test('a normal game carries no rule, and pays 2, 7, 10',()=>{const g=start({});assert.equal(g.rule,null);assert.deepEqual(e.bonusOf(g.pl[0]),{row:2,col:7,colour:10});assert.equal(e.floorPenalty(3),-4);assert.equal(e.floorPenalty(3,g.pl[0]),-4)});
test('row, col, set change the end bonus for everyone',()=>{const g=start({rule:{row:6,col:10,set:16}});for(const p of g.pl)assert.deepEqual(e.bonusOf(p),{row:6,col:10,colour:16});
  set(g,g.pl[0],[[0,0],[0,1],[0,2],[0,3]]);lastTake(g,0,4,0);assert.ok(g.over);assert.equal(g.pl[0].st.rows,6);assert.equal(g.pl[0].tr.ended,1);assert.equal(g.pl[1].tr.ended,0)});
test('floorx doubles the floor',()=>{const g=start({rule:{floorx:2}});g.pl[0].score=20;g.pl[0].floor=give(g,1,3);lastTake(g,1,2,0);assert.equal(g.pl[0].st.floor,-8);assert.equal(g.pl[0].score,12);ok()});
test('sunpay: the holder of the Sun token gets the points after the floor',()=>{const g=start({rule:{sunpay:3}});g.pl[1].score=5;g.markerIn=1;g.pl[1].floor=[6];lastTake(g,0,2,0);assert.equal(g.pl[1].score,5-1+3);assert.equal(g.pl[1].st.extra,3);assert.equal(g.first,1);ok()});
test('lone: a tile without neighbours pays 3, one with neighbours as always',()=>{const g=start({rule:{lone:3}});lastTake(g,0,2,0);assert.equal(g.pl[0].score,3);assert.equal(e.adjPts(g.pl[0].wall,0,3),2)});
test('clean: a clean floor pays, also after round 1',()=>{const g=start({rule:{clean:3}});g.pl[0].floor=give(g,1,1);lastTake(g,1,2,0);assert.equal(g.pl[1].st.extra,3);assert.equal(g.pl[0].st.extra,0);ok()});
test('burn: racks that are not full are emptied without a penalty',()=>{const g=start({rule:{burn:1}});g.pl[0].lines[3]=give(g,1,2);lastTake(g,0,2,0);assert.deepEqual(g.pl.map(p=>p.lines.flat().length),[0,0]);assert.equal(g.pl[0].st.floor,0);assert.equal(g.pl[0].score,1);ok()});
test('start: everyone gets the same blue tiles',()=>{const g=start({np:4,seats:Array(4).fill('ai'),lv:Array(4).fill('normal'),rule:{start:3}});for(const p of g.pl)assert.deepEqual([0,1,2,3,4].map(r=>p.wall[r].filter(v=>v===0).length),[1,1,1,0,0]);ok()});
test('rounds, endrows, endcol decide when the game ends',()=>{let g=start({rule:{rounds:2}});set(g,g.pl[0],[[0,0],[0,1],[0,2],[0,3]]);lastTake(g,0,4,0);assert.ok(!g.over,'a full row does not end it');lastTake(g,0,1,1);assert.ok(g.over);
  g=start({rule:{endrows:2}});set(g,g.pl[0],[[0,0],[0,1],[0,2],[0,3]]);lastTake(g,0,4,0);assert.ok(!g.over);set(g,g.pl[0],[[1,0],[1,1],[1,2],[1,3],[1,4]]);lastTake(g,1,1,0);assert.ok(g.over);
  g=start({rule:{endcol:1}});set(g,g.pl[0],[[1,0],[2,0],[3,0],[4,0]]);lastTake(g,0,0,0);assert.ok(g.over);assert.equal(g.pl[0].tr.ended,1)});
test('a later ending is over after 9 rounds at the latest',()=>{for(const rule of [{endcol:1},{endrows:2}])for(let k=1;k<=40;k++){const g=start({np:3,seed:k,seats:Array(3).fill('ai'),lv:Array(3).fill('normal'),slip:[.1,.8,.8],ex:{gray:true},rule});let n=0;while(!g.over&&n++<900)assert.ok(e.performMove(e.aiMove()).success);assert.ok(g.over&&g.round<=9)}});
test('pattern of the stop pays everyone who has it',()=>{const g=start({rule:{pat:'corners',patpay:9,rounds:1}});for(const p of g.pl)set(g,p,[[0,4],[4,0],[4,4]]);lastTake(g,0,0,0);assert.ok(g.over);assert.equal(g.pl[0].st.extra,9);assert.equal(g.pl[1].st.extra,0)});
test('orders: every id counts to its goal and pays only its owner',()=>{const ids=require('../../journey.json').orders.map(o=>o.id);const g=start({});const p=g.pl[0];
  for(const id of ids){const [a,b]=e.orderState(p,id);assert.ok(b>=1&&a<=b,id);assert.equal(e.orderDone(p,id),['clean','nosun'].includes(id),id+' on an empty wall')}
  for(let r=0;r<5;r++)for(let c=0;c<5;c++)p.wall[r][c]=((c-r)%5+5)%5;Object.assign(p.tr,{big:9,suns:3,ended:1,broke:10});for(const id of ids)assert.equal(e.orderDone(p,id),!['clean','nosun'].includes(id),id+' on a full wall');
  const h=start({rule:{rounds:1},order:[{id:'corners',pay:7},{id:'nosun',pay:5}]});set(h,h.pl[0],[[0,4],[4,0],[4,4]]);lastTake(h,0,0,0);assert.equal(h.pl[0].st.order,7);assert.equal(h.pl[1].st.order,5)});
test('tongs: one swap per game, the turn goes on, the Sun token costs 1 more',()=>{const g=start({tool:['tongs','tongs'],seed:12});g.cur=0;assert.equal(e.toolMoves(0).length,0,'nothing in the middle yet');const f=g.fac[0];const c=f[0];e.performMove(e.validMoves(0).find(m=>m.src===0&&m.c===c&&m.line===4),0);
  const s=e.sideToAct(),ms=e.toolMoves(s);if(!ms.length)return;const m=ms[0],mid=g.ctr.length;assert.ok(e.performMove(m,s).success);assert.equal(e.sideToAct(),s);assert.equal(g.ctr.length,mid);assert.equal(e.toolMoves(s).length,0);assert.ok(!e.performMove(m,s).success);ok();
  const p=g.pl[s];p.tu=0;assert.equal(e.floorPenalty(2,p,false),-2);assert.equal(e.floorPenalty(1,p,true),-2)});
test('glove: the rest stays in the kiln, once',()=>{const g=start({tool:['glove',null],seed:3});g.cur=0;const i=g.fac.findIndex(k=>new Set(k).size>1),k=g.fac[i].slice(),c=k[0];assert.ok(e.performMove({act:'take',src:i,c,j:0,line:4,gl:1},0).success);assert.equal(g.ctr.length,0);assert.equal(g.fac[i].length,k.filter(t=>t!==c).length);ok();
  g.cur=0;const j=g.fac.findIndex((z,n)=>n!==i&&new Set(z).size>1);assert.ok(!e.performMove({act:'take',src:j,c:g.fac[j][0],j:0,line:5,gl:1},0).success);assert.equal(e.bonusOf(g.pl[0]).col,6)});
test('sponge: empties one rack, once; plumb, wheel, apron change what pays',()=>{const g=start({tool:['sponge','apron']});g.cur=0;g.pl[0].lines[2]=give(g,1,2);assert.ok(e.performMove({act:'tool',t:'sponge',line:2},0).success);assert.equal(g.pl[0].lines[2].length,0);assert.equal(e.sideToAct(),0);assert.equal(e.toolMoves(0).length,0);assert.equal(e.bonusOf(g.pl[0]).row,0);ok();
  const a=g.pl[1];assert.equal(e.floorPenalty(1,a,false),0);assert.equal(e.floorPenalty(3,a,false),-2);assert.equal(e.floorPenalty(1,a,true),-1);assert.equal(e.floorPenalty(2,a,true),-1);a.tu=3;assert.equal(e.floorPenalty(1,a,false),-1,'three rounds, then no more');
  const h=start({tool:['plumb','wheel']});assert.equal(e.bonusOf(h.pl[0]).col,9);assert.equal(e.bonusOf(h.pl[0]).colour,6);assert.equal(e.bonusOf(h.pl[1]).colour,16)});
test('a rule tool is given to everyone',()=>{assert.deepEqual(start({rule:{tool:'tongs'},tool:['plumb',null]}).pl.map(p=>p.tool),['tongs','tongs'])});
test('200 random mixes end, and nothing gets lost',()=>{let x=11;const r=n=>{x=(x*1103515245+12345)&0x7fffffff;return Math.floor(x/7)%n};const pick=a=>a[r(a.length)];const J=require('../../journey.json');const rules=J.stops.map(s=>s.rule||null);
  const tools=[null,...J.tools.map(t=>t.id)],styles=[null,...Object.keys(J.styles)];const seen=new Set();
  for(let i=0;i<200;i++){const np=2+r(3),A=()=>Array(np).fill(0);const o={np,seed:i+1,seats:A().map(()=>'ai'),lv:A().map(()=>'normal'),slip:A().map(()=>r(2)?.3:0),rule:Object.assign({},pick(rules),pick(rules)),ex:{gray:!r(3),prism:!r(3)},tool:A().map(()=>pick(tools)),style:A().map(()=>pick(styles)),order:A().map(()=>{const q=pick(J.orders);return {id:q.id,pay:q.pay}})};
    const g=start(o);let n=0;while(!g.over&&n++<500){const m=e.aiMove();if(m.t||m.gl)seen.add(m.t||'glove');const z=e.performMove(m);assert.ok(z.success,JSON.stringify([o.rule,m,z.error]));const v=e.checkInvariants();assert.deepEqual(v,[],JSON.stringify([i,o,m]))}
    assert.ok(g.over,'game '+i+' ends '+JSON.stringify(o.rule));for(const p of g.pl)assert.equal(p.score,p.st.place+p.st.floor+p.st.rows+p.st.cols+p.st.colours+p.st.extra+p.st.order)}
  assert.deepEqual([...seen].sort(),['glove','sponge','tongs'])});
