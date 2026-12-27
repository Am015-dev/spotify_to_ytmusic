// The boxes: base-box gaps (B), prism tiles (P). Hand-made positions with exact values, then seeded games with the invariants checked after every move.
'use strict';
const test=require('node:test'),assert=require('node:assert');const {eng}=require('./harness');const e=eng();
const start=(ex,np,seed)=>{np=np||2;e.rng.s=7;e.setSeed(seed||9);e.newGame({np,ex:ex||{},seats:Array(np).fill('ai'),lv:Array(np).fill('normal')});e.G.first=e.G.cur=0;return e.G};
const all=g=>[g.bag,g.lid,g.ctr,...g.fac];
const give=(g,c,n)=>{const o=[];for(let i=0;i<n;i++){const b=all(g).find(z=>z.includes(c));b.splice(b.indexOf(c),1);o.push(c)}return o};   // real tiles, so that the invariants still count right
const clear=g=>{for(const k of [g.ctr,...g.fac])while(k.length)g.lid.push(k.pop())};
const kiln=(g,f,a)=>{clear(g);g.fac[f]=a.flatMap(c=>give(g,c,1))};
const put=(g,p,r,c,k)=>{p.wall[r][c]=give(g,k,1)[0]};
const take=(src,c,line,j)=>e.performMove({act:'take',src,c,j:j||0,line}).success;
// one last tile to the floor of the seat to move: the offer is over and the walls are tiled
const close=(g,c)=>{clear(g);g.fac[0]=give(g,c==null?4:c,1);assert.ok(take(0,c==null?4:c,5))};
const ok=()=>assert.deepEqual(e.checkInvariants(),[]);
const sorted=a=>a.slice().sort((x,y)=>x-y);
function play(ex,np,seed){const g=start(ex,np,seed);let n=0;while(!g.over&&n++<1200){const m=e.aiMove(),r=e.performMove(m);assert.ok(r.success,r.error);assert.deepEqual(e.checkInvariants(),[],JSON.stringify([ex,np,seed,m]))}assert.ok(g.over,'game ends '+JSON.stringify([ex,np,seed]));
  for(const p of g.pl)assert.equal(p.score,p.st.place+p.st.floor+p.st.rows+p.st.cols+p.st.colours);return g}

test('B1 blank wall: every free space of the row is offered, never a second one of its colour in the column',()=>{let g=start({gray:true});g.pl[0].lines[2]=give(g,0,3);close(g);assert.deepEqual(g.wt.q.cells,[0,1,2,3,4]);assert.deepEqual(e.validMoves(0),[0,1,2,3,4].map(c=>({act:'wall',r:2,c})));
  g=start({gray:true});put(g,g.pl[0],2,1,3);put(g,g.pl[0],0,4,0);g.pl[0].lines[2]=give(g,0,3);close(g);assert.deepEqual(g.wt.q.cells,[0,2,3]);assert.ok(e.performMove({act:'wall',r:2,c:3}).success);assert.equal(g.pl[0].wall[2][3],0);ok()});
test('B2 blank wall: a full rack with no legal space drops to the floor and costs points',()=>{const g=start({gray:true}),p=g.pl[0];p.score=20;[[1,0,1],[1,1,2],[1,2,3]].forEach(a=>put(g,p,...a));put(g,p,3,3,0);put(g,p,4,4,0);p.lines[1]=give(g,0,2);p.floor=[];close(g);
  assert.equal(g.stats.blocked,1);assert.equal(p.lines[1].length,0);assert.equal(p.score,20-4,'one tile from the last take, two from the rack');ok()});
test('B3 the Sun token on a full floor pushes the last tile into the shard box',()=>{const g=start(),p=g.pl[0];kiln(g,0,[1]);g.ctr=give(g,2,1);p.floor=give(g,3,7);const l=g.lid.length;assert.ok(take(-1,2,4));assert.equal(p.floor.length,7);assert.equal(p.floor[6],6);assert.equal(g.lid.length,l+1);assert.equal(g.markerIn,0);ok()});

test('P1 prism counts: 5 in and 1 of each out for two, 10 and 2 for three or four',()=>{for(const [np,c,w] of [[2,19,5],[3,18,10],[4,18,10]]){const g=start({prism:true},np),n=[0,0,0,0,0,0];for(const t of [...g.bag,...g.fac.flat()])n[t]++;assert.deepEqual(n,[c,c,c,c,c,w]);assert.deepEqual(g.counts,n)}});
test('P2 a take: all prisms of one place, with or without all of one colour there',()=>{const g=start({prism:true});kiln(g,0,[0,0,5,1]);const s=[...new Set(e.validMoves(0).map(m=>m.c+'/'+m.j))].sort();assert.deepEqual(s,['0/0','0/1','1/0','1/1','5/1']);assert.ok(take(0,0,4,1));assert.deepEqual(sorted(g.pl[0].lines[4]),[0,0,5]);assert.deepEqual(g.ctr,[1]);ok();
  const h=start({prism:true});kiln(h,0,[0,5,5,1]);assert.ok(take(0,5,4,1));assert.deepEqual(h.pl[0].lines[4],[5,5]);assert.deepEqual(sorted(h.ctr),[0,1]);
  const k=start({prism:true});kiln(k,0,[0,0,5,1]);assert.ok(take(0,0,4,0));assert.deepEqual(sorted(k.ctr),[1,5],'prisms may be left behind')});
test('P3 all tiles go on one rack, the overflow to the floor; a rack is one colour plus prisms',()=>{const g=start({prism:true}),p=g.pl[0];kiln(g,0,[0,0,5,1]);assert.ok(take(0,0,1,1));assert.deepEqual(p.lines[1],[0,0]);assert.deepEqual(p.floor,[5]);
  const h=start({prism:true}),q=h.pl[0];q.lines[3]=give(h,5,1);q.lines[4]=[...give(h,0,1),...give(h,5,1)];kiln(h,0,[1,5,0,0]);const on=(c,l)=>e.validMoves(0).some(m=>m.c===c&&m.line===l);assert.ok(on(1,3)&&on(5,3));assert.ok(on(0,4)&&on(5,4)&&!on(1,4))});
test('P4 a full rack with a prism sets the prism, on the colour space, and shuts that colour there',()=>{const g=start({prism:true}),p=g.pl[0];p.lines[2]=[...give(g,0,2),...give(g,5,1)];close(g);assert.equal(p.wall[2][e.WALLCOL(0,2)],10);ok();g.cur=0;kiln(g,0,[0,1]);const on=c=>e.validMoves(0).some(m=>m.c===c&&m.line===2);assert.ok(!on(0));assert.ok(on(1))});
test('P5 a rack of only prisms may use any free space of its row and shuts the colour printed there',()=>{const g=start({prism:true}),p=g.pl[0];put(g,p,1,0,4);p.lines[1]=give(g,5,2);close(g);assert.deepEqual(g.wt.q.cells,[1,2,3,4]);assert.ok(e.performMove({act:'wall',r:1,c:3}).success);assert.equal(p.wall[1][3],12);ok()});
test('P6 a prism counts for lines, rows and columns, never for the whole colour',()=>{const g=start({prism:true}),p=g.pl[0];p.wall[0][0]=10;p.wall[0][1]=1;p.wall[0][2]=2;assert.equal(e.adjPts(p.wall,0,1),3);p.wall=[0,1,2,3,4].map(r=>[0,1,2,3,4].map(c=>((c-r)%5+5)%5));assert.deepEqual(e.endBonus(p),{rows:5,cols:5,colours:5});p.wall[0][0]=10;assert.deepEqual(e.endBonus(p),{rows:5,cols:5,colours:4});p.wall[2][3]=11;assert.deepEqual(e.endBonus(p),{rows:5,cols:5,colours:3})});
test('P7 blank wall: a prism from a colour rack counts as that colour, one from an all-prism rack as none (our reading)',()=>{const g=start({prism:true,gray:true}),p=g.pl[0];p.lines[1]=[...give(g,0,1),...give(g,5,1)];p.lines[2]=give(g,5,3);p.lines[3]=give(g,0,4);close(g);assert.ok(e.performMove({act:'wall',r:1,c:2}).success);assert.equal(p.wall[1][2],10);assert.deepEqual(g.wt.q.cells,[0,1,2,3,4]);assert.ok(e.performMove({act:'wall',r:2,c:4}).success);assert.equal(p.wall[2][4],15);assert.deepEqual(g.wt.q.cells,[0,1,3,4],'blue is shut in column 3 only');ok()});
test('O2 odd kiln keep: the left-overs stay on the kiln, the turn passes',()=>{const g=start({kilns:'odd'});g.fk=[null,null,null,null,null];g.fk[0]='keep';kiln(g,0,[0,0,1,2]);g.ctr=[];assert.ok(take(0,0,4));assert.deepEqual(g.fac[0],[1,2]);assert.deepEqual(g.ctr,[]);assert.equal(g.cur,1);ok()});
test('O3 odd kiln share: the left-overs wait, the same seat sends each colour to a neighbour kiln',()=>{const g=start({kilns:'odd'});g.fk=[null,null,null,null,null];g.fk[0]='share';kiln(g,0,[0,1,1,2]);g.ctr=[];g.fac[1]=[];g.fac[4]=[];assert.ok(take(0,0,4));assert.equal(g.cur,0);assert.deepEqual(e.validMoves(0).map(m=>[m.c,m.to]),[[1,4],[1,1]]);
  assert.ok(e.performMove({act:'share',c:1,to:4}).success);assert.equal(g.cur,0);assert.ok(e.performMove({act:'share',c:2,to:1}).success);assert.deepEqual(sorted(g.fac[4]),[1,1]);assert.deepEqual(g.fac[1],[2]);assert.deepEqual(g.fac[0],[]);assert.equal(g.go,undefined);assert.equal(g.cur,1);ok()});
test('P8 40 computer games with prism tiles',()=>{for(let i=0;i<40;i++)play({prism:true,gray:i%2===1},2+i%3,100+i)});
test('O1 doubling chips: one keep and one share kiln, five chips in play; without the box neither exists',()=>{for(const [np,k] of [[2,5],[3,7],[4,9]]){const g=start({kilns:'odd'},np);assert.equal(g.fk.length,k);assert.equal(g.fk.filter(x=>x==='keep').length,1);assert.equal(g.fk.filter(x=>x==='share').length,1);assert.equal(g.chips.length,5);ok()}
  const h=start({},2);assert.equal(h.fk,undefined);assert.ok(!('chips' in h))});
test('O5 a full rack of the colour takes the blue chip: the tile scores double, once; the next blue rack is set without a question',()=>{const g=start({kilns:'odd'}),p=g.pl[0];p.lines[0]=give(g,0,1);p.lines[1]=give(g,0,2);close(g);
  const c=e.WALLCOL(0,0);assert.equal(g.wt.q.p,0);assert.deepEqual(e.validMoves(0),[{act:'wall',r:0,c},{act:'wall',r:0,c,x2:1}]);
  assert.ok(e.performMove({act:'wall',r:0,c,x2:1}).success);assert.equal(p.wall[0][c],0);assert.equal(g.log.find(l=>l.t.includes('doubled')).t.includes('+2.'),true);assert.equal(p.chip,0);assert.deepEqual(g.chips,[1,2,3,4]);
  assert.equal(g.wt,null);assert.equal(p.wall[1][e.WALLCOL(0,1)],0);assert.equal(p.st.place,3);ok();
  const h=start({kilns:'odd'}),q=h.pl[1];q.lines[0]=give(h,0,1);q.lines[1]=give(h,2,2);h.chips=[1,2,3,4];h.pl[0].chip=0;close(h);
  assert.equal(q.wall[0][e.WALLCOL(0,0)],0,'blue placed without a question: no blue chip left');assert.equal(h.wt.q.r,1);assert.deepEqual(e.validMoves(1),[{act:'wall',r:1,c:e.WALLCOL(2,1)},{act:'wall',r:1,c:e.WALLCOL(2,1),x2:1}]);
  const r=start({kilns:'odd'}),s=r.pl[1];s.lines[0]=give(r,2,1);s.lines[1]=give(r,2,2);close(r);assert.ok(e.validMoves(1).some(m=>m.x2&&m.c===e.WALLCOL(2,0)))});
test('O6 declining keeps the chip for a later tile; the floor penalty and the end bonuses are the same as without it',()=>{const plain=start({}),pp=plain.pl[0];pp.lines[0]=give(plain,0,1);pp.lines[1]=give(plain,0,2);close(plain);
  const g=start({kilns:'odd'}),p=g.pl[0];p.lines[0]=give(g,0,1);p.lines[1]=give(g,0,2);close(g);
  assert.ok(e.performMove({act:'wall',r:0,c:e.WALLCOL(0,0)}).success);assert.equal(p.chip,null);assert.deepEqual(g.chips,[0,1,2,3,4]);
  assert.equal(g.wt.q.r,1);assert.ok(e.validMoves(0).some(m=>m.x2&&m.r===1));assert.ok(e.performMove({act:'wall',r:1,c:e.WALLCOL(0,1),x2:1}).success);
  assert.equal(p.st.place,pp.st.place+1);assert.equal(p.st.floor,pp.st.floor);assert.deepEqual(e.endBonus(p),e.endBonus(pp));assert.equal(p.score,pp.score+1);ok()});
test('O7 tiling starts at the Sun seat: seat 1 is asked before seat 0',()=>{const g=start({kilns:'odd'});g.pl[1].lines[0]=give(g,0,1);g.pl[0].lines[0]=give(g,0,1);g.first=1;close(g);
  assert.equal(g.wt.order.join(),'1,0');assert.equal(g.wt.q.p,1);assert.ok(e.validMoves(1).some(m=>m.x2))});
// glass boards (x3): printed spaces, floor line, bonus box, prisms, the doubling side with the chip
const SIDES={x2:PRINT_X2(),bonus:PRINT_BONUS()};
function PRINT_X2(){return Object.entries(e.PRINT.x2).map(([k,v])=>[k.split(',').map(Number),v])}
function PRINT_BONUS(){return Object.entries(e.PRINT.bonus).map(([k,v])=>[k.split(',').map(Number),v])}
test('G1 glass: a printed space accepts only its colour; any other free space is free; the 5 printed spaces of both sides are as in PRINT',()=>{
  for(const side of ['x2','bonus'])for(const [[r,c],k] of SIDES[side]){
    const g=start({glass:side});assert.equal(e.printAt(r,c),k,side+' '+r+','+c);
    const j=(k+1)%5;g.pl[0].lines[r]=give(g,k,r+1);close(g);assert.equal(g.wt.q.r,r);
    const want=[0,1,2,3,4].filter(x=>e.printAt(r,x)<0||e.printAt(r,x)===k);assert.deepEqual(g.wt.q.cells,want,'colour '+k+' on row '+r);assert.ok(g.wt.q.cells.includes(c));
    const h=start({glass:side});h.pl[0].lines[r]=give(h,j,r+1);close(h);assert.deepEqual(h.wt.q.cells,[0,1,2,3,4].filter(x=>e.printAt(r,x)<0||e.printAt(r,x)===j));assert.ok(!h.wt.q.cells.includes(c),'colour '+j+' refused at '+r+','+c);ok()}
  assert.equal(e.printAt(0,0),-1);assert.equal(e.printAt(4,4),-1)});
test('G2 glass: the breakage line of both sides is -1 -1 -2 -4 -5 -7 -10; without the box -1 -2 -4 -6 -8 -11 -14',()=>{const pen=()=>[1,2,3,4,5,6,7].map(n=>e.floorPenalty(n));
  for(const side of ['x2','bonus']){start({glass:side});assert.deepEqual(pen(),[-1,-1,-2,-4,-5,-7,-10],side)}
  start({});assert.deepEqual(pen(),[-1,-2,-4,-6,-8,-11,-14])});
test('G3 doubling side: a lone tile on (0,3) scores 2, with two neighbours in the row 6; bonusOf is 2, 7, 10',()=>{const g=start({glass:'x2'}),p=g.pl[0];
  assert.equal(e.adjPts(p.wall,0,3),2);p.wall[0][2]=1;p.wall[0][4]=2;assert.equal(e.adjPts(p.wall,0,3),6);p.wall[0][2]=-1;p.wall[0][4]=-1;
  assert.equal(e.adjPts(p.wall,0,0),1,'other spaces are not doubled');const B=e.bonusOf(p);assert.deepEqual([B.row,B.col,B.colour],[2,7,10])});
test('G4 bonus side: bonusOf is 3, 10, 12 and no space doubles',()=>{const g=start({glass:'bonus'}),p=g.pl[0];const B=e.bonusOf(p);assert.deepEqual([B.row,B.col,B.colour],[3,10,12]);
  for(let r=0;r<5;r++)for(let c=0;c<5;c++)assert.equal(e.adjPts(p.wall,r,c),1,r+','+c);ok()});
test('G5 glass: a prism from an all-prism rack on a printed space counts as its colour',()=>{const g=start({prism:true,glass:'x2'}),p=g.pl[0];p.lines[0]=give(g,5,1);close(g);assert.equal(g.wt.q.r,0);assert.ok(g.wt.q.cells.includes(3));
  assert.ok(e.performMove({act:'wall',r:0,c:3}).success);assert.equal(p.wall[0][3],13);assert.equal(e.checkInvariants().length,0);
  const h=start({prism:true,glass:'x2'}),q=h.pl[0];q.lines[0]=give(h,5,1);close(h);assert.ok(e.performMove({act:'wall',r:0,c:0}).success);assert.equal(q.wall[0][0],15,'a plain space keeps the blank-wall prism');ok()});
test('G6 glass with the odd kiln box: a chip on a printed space gives four times the points',()=>{const g=start({kilns:'odd',glass:'x2'}),p=g.pl[0];p.lines[0]=give(g,3,1);close(g);
  assert.ok(e.validMoves(0).some(m=>m.c===3&&m.x2===1));assert.ok(e.performMove({act:'wall',r:0,c:3,x2:1}).success);assert.equal(p.st.place,4);assert.equal(p.wall[0][3],3);assert.equal(p.chip,3);ok()});
test('G7 40 computer games on glass boards: both sides, 2 to 4 players, prism on in half',()=>{for(let i=0;i<40;i++)play({glass:i%2?'x2':'bonus',prism:i%4<2},2+i%3,200+i)});
// expansion x4: gold kilns (kinds in G.fk: extra, pull0-4, keep, share, spare)
const KINDS=['extra','pull0','pull1','pull2','pull3','pull4','keep','share','spare'];
test('K1 gold kilns: 5, 7, 9 kilns with exactly np kinds, each at most once, in rounds 1 and 2',()=>{for(const np of [2,3,4]){const g=start({kilns:'gold'},np);
  for(let round=1;round<=2;round++){if(round===2)while(g.round<2&&!g.over)assert.ok(e.performMove(e.aiMove()).success);
    const on=g.fk.filter(k=>k!=null);assert.equal(g.fk.length,2*np+1);assert.equal(on.length,np,'np='+np+' round '+round);assert.equal(new Set(on).size,np);for(const k of on)assert.ok(KINDS.includes(k),k);ok()}}});
test('K2 gold kilns: extra kiln +1 tile, pull kilns take colour k from both neighbours, the rest 4; all tiles still count right',()=>{
  for(let s=1;s<=60;s++){const np=2+s%3,g=start({kilns:'gold'},np,s);const pool=all(g).flatMap(z=>z.splice(0));g.ctr=[];g.lid=[];g.fac=[];g.bag=pool.slice();
    e.newRound();const n=g.fac.length,fk=g.fk,draws=pool.slice().reverse();let di=0;const want=[],got=Array(n).fill(0),taken=Array(n).fill(0);
    for(let f=0;f<n;f++){const a=[];for(let k=0;k<4;k++)a.push(draws[di++]);want.push(a)}
    fk.forEach((k,i)=>{if(k==='extra')want[i].push(draws[di++])});
    fk.forEach((k,i)=>{if(!k||k.slice(0,4)!=='pull')return;const c=+k.slice(4);for(const j of [(i+n-1)%n,(i+1)%n]){const x=want[j].indexOf(c);if(x>=0){want[j].splice(x,1);want[i].push(c);taken[j]++;got[i]++}}});
    assert.deepEqual(g.fac,want,'seed '+s);
    fk.forEach((k,i)=>{if(k==='extra')assert.equal(g.fac[i].length,5-taken[i],'extra kiln seed '+s);else if(k&&k.slice(0,4)==='pull')assert.equal(g.fac[i].length,4+got[i]-taken[i]);else assert.equal(g.fac[i].length,4-taken[i])});
    assert.equal(g.fac.flat().length+g.bag.length,pool.length);ok()}});
test('K3 gold kilns: keep leaves its left-overs and passes the turn; share waits and sends each colour to a neighbour (as O2, O3)',()=>{
  const g=start({kilns:'gold'});g.fk=g.fk.map((_,i)=>i===0?'keep':null);kiln(g,0,[0,0,1,2]);g.ctr=[];assert.ok(take(0,0,4));assert.deepEqual(g.fac[0],[1,2]);assert.deepEqual(g.ctr,[]);assert.equal(g.cur,1);ok();
  const h=start({kilns:'gold'});h.fk=h.fk.map((_,i)=>i===0?'share':null);kiln(h,0,[0,1,1,2]);h.ctr=[];assert.ok(take(0,0,4));assert.equal(h.cur,0);assert.deepEqual(e.validMoves(0).map(m=>[m.c,m.to]),[[1,4],[1,1]]);
  assert.ok(e.performMove({act:'share',c:1,to:4}).success);assert.ok(e.performMove({act:'share',c:2,to:1}).success);assert.deepEqual(sorted(h.fac[4]),[1,1]);assert.deepEqual(h.fac[1],[2]);assert.equal(h.go,undefined);assert.equal(h.cur,1);ok()});
test('K4 spare kiln: blue onto rack 1: one on the rack, one on the spare space, one on the floor; the kiln is gone; the round end costs one',()=>{
  const g=start({kilns:'gold'});g.fk=g.fk.map((_,i)=>i===0?'spare':null);kiln(g,0,[0,0,0,1]);
  assert.ok(take(0,0,0));assert.deepEqual(g.ctr,[1]);assert.deepEqual(g.pl[0].lines[0],[0]);assert.equal(g.pl[0].sp,0);assert.deepEqual(g.pl[0].floor,[0]);assert.equal(g.fk[0],'gone');assert.equal(g.cur,1);ok();
  const h=start({kilns:'gold'}),p=h.pl[0];clear(h);h.fk=h.fk.map((_,i)=>i===0?'spare':null);h.fac[0]=give(h,0,3);h.fac[1]=give(h,4,1);
  assert.ok(take(0,0,0));assert.equal(p.sp,0);assert.equal(p.floor.length,1);assert.equal(h.fk[0],'gone');
  assert.ok(take(1,4,1));assert.equal(h.round,2,'the round ended');
  assert.equal(p.sp,undefined,'the spare tile is gone at the round end');assert.equal(p.st.floor,-1,'the one floor tile costs one');ok();
  const k=start({kilns:'gold'});k.pl[0].sp=-1;clear(k);k.ctr=give(k,2,2);k.fac[1]=give(k,4,1);assert.ok(take(-1,2,5));assert.deepEqual(k.pl[0].floor,[2,2]);assert.equal(k.pl[0].sp,6,'the Sun token lies on the spare kiln');assert.equal(k.markerIn,0);ok()});
test('K5 40 computer games with gold kilns, 2 to 4 players, glass bonus or prism',()=>{for(let i=0;i<40;i++)play({kilns:'gold',...(i%2?{glass:'bonus'}:{prism:true})},2+i%3,400+i)});
test('O4 keep next to share: the keep kiln may receive tiles from the share kiln beside it (right neighbour)',()=>{
  const g=start({kilns:'gold'});g.fk=g.fk.map((_,i)=>i===0?'share':i===1?'keep':null);kiln(g,0,[0,1,1,2]);g.ctr=[];assert.ok(take(0,0,4));
  assert.ok(e.validMoves(0).some(m=>m.act==='share'&&m.to===1));  assert.ok(e.performMove({act:'share',c:1,to:1}).success);assert.deepEqual(sorted(g.fac[1]),[1,1]);assert.equal(g.cur,0);
  assert.ok(e.performMove({act:'share',c:2,to:1}).success);assert.deepEqual(sorted(g.fac[1]),[1,1,2]);assert.deepEqual(g.fac[0],[]);assert.equal(g.go,undefined);assert.equal(g.cur,1);ok()});
test('K6 a sharing kiln next to a gone kiln offers the kiln beyond it',()=>{
  const g=start({kilns:'gold'});g.fk=g.fk.map((_,i)=>i===0?'share':i===1?'gone':null);kiln(g,0,[0,1,1,2]);g.ctr=[];assert.ok(take(0,0,4));
  assert.deepEqual(e.validMoves(0).map(m=>m.to).sort(),[2,4]);assert.ok(e.performMove({act:'share',c:1,to:2}).success);assert.deepEqual(sorted(g.fac[2]),[1,1]);ok()});
test('O4 keep next to share: the keep kiln may receive tiles from the share kiln beside it (wrap-around neighbour)',()=>{
  const g=start({kilns:'gold'});g.fk=g.fk.map((_,i)=>i===0?'share':i===4?'keep':null);kiln(g,0,[0,1]);g.ctr=[];assert.ok(take(0,0,4));
  assert.ok(e.validMoves(0).some(m=>m.act==='share'&&m.to===4));assert.ok(e.performMove({act:'share',c:1,to:4}).success);assert.deepEqual(g.fac[4],[1]);assert.deepEqual(g.fac[0],[]);assert.equal(g.go,undefined);assert.equal(g.cur,1);ok()});
test('O8 40 computer games with odd kilns, prism and unmarked walls mixed in',()=>{for(let i=0;i<40;i++)play({kilns:'odd',prism:i%2===0,gray:i%3===0},2+i%3,500+i)});
// expansion x5: mix kiln (one place, opens to one tile of each kind) and big kiln (6 tiles, last to be taken)
const mixAt0=(g,k)=>{g.fk=g.fk.map((_,i)=>i===0?k:null);return g};
test('M1 mix kiln: blue to rack 2 opens it: the second blue to the middle, the kiln keeps one of each; the seat moves on only when the kiln is empty',()=>{
  const g=mixAt0(start({kilns:'mix'}),'mix');kiln(g,0,[0,0,1,2]);g.ctr=[];
  assert.ok(take(0,0,1));assert.deepEqual(g.ctr,[0]);assert.deepEqual(g.fac[0],[1,2]);assert.equal(g.cur,0);assert.equal(g.go.t,'mix');
  assert.ok(e.validMoves(0).every(m=>m.src===0));assert.ok(take(0,1,0));assert.deepEqual(g.pl[0].lines[0],[1]);assert.deepEqual(g.fac[0],[2]);
  assert.ok(take(0,2,5));assert.deepEqual(g.pl[0].floor,[2]);assert.equal(g.go,undefined);assert.equal(g.cur,1);assert.deepEqual(g.ctr,[0]);ok()});
test('M2 mix kiln with prism: blue, one prism and yellow wait; the second prism goes to the middle',()=>{
  const g=mixAt0(start({prism:true,kilns:'mix'}),'mix');kiln(g,0,[0,5,5,1]);g.ctr=[];
  assert.ok(take(0,0,0));assert.deepEqual(g.ctr,[5]);assert.deepEqual(sorted(g.fac[0]),[1,5]);assert.equal(g.cur,0);
  assert.ok(take(0,5,4,1));assert.deepEqual(g.pl[0].lines[4],[5]);assert.deepEqual(g.fac[0],[1]);assert.ok(take(0,1,1));assert.equal(g.go,undefined);assert.equal(g.cur,1);assert.deepEqual(sorted(g.ctr),[5]);ok()});
test('M3 big kiln: starts each round with 6 tiles, 5, 7 or 9 kilns with one special; offered only when no other kiln has tiles',()=>{
  for(const np of [2,3,4]){const g=start({kilns:'big'},np,300+np);assert.equal(g.fac.length,2*np+1);const b=g.fk.indexOf('big');assert.equal(g.fk.filter(k=>k==='big').length,1);
    assert.equal(g.fac[b].length,6);g.fac.forEach((a,i)=>{if(i!==b)assert.equal(a.length,4)});ok()}
  const g=mixAt0(start({kilns:'big'}),'big');kiln(g,0,[0,0,0,1,1,2]);g.fac[1]=give(g,4,1);g.ctr=[];
  assert.deepEqual([...new Set(e.validMoves(0).map(m=>m.src))].sort(),[1]);
  clear(g);kiln(g,0,[0,0,0,1,1,2]);g.ctr=give(g,3,1);assert.deepEqual([...new Set(e.validMoves(0).map(m=>m.src))].sort(),[-1,0]);
  clear(g);kiln(g,0,[0,0,0,1,1,2]);assert.deepEqual([...new Set(e.validMoves(0).map(m=>m.src))],[0]);ok()});
test('M4 40 computer games with mix kilns, 2 to 4 players, glass bonus or prism',()=>{for(let i=0;i<40;i++)play({kilns:'mix',...(i%2?{glass:'bonus'}:{prism:true})},2+i%3,600+i)});
test('M4b 40 computer games with big kilns, 2 to 4 players, glass bonus or prism',()=>{for(let i=0;i<40;i++)play({kilns:'big',...(i%2?{glass:'bonus'}:{prism:true})},2+i%3,700+i)});
test('M5 10 computer games each with prism, glass x2 and kilns odd, gold, mix, big',()=>{for(const kilns of ['odd','gold','mix','big'])for(let i=0;i<10;i++)play({kilns,prism:true,glass:'x2'},2+i%3,800+i)});
