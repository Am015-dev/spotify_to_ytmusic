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
test('P8 40 computer games with prism tiles',()=>{for(let i=0;i<40;i++)play({prism:true,gray:i%2===1},2+i%3,100+i)});
