// ===================== Short Fuse: what everybody can see, and what a careful person can work out =====================
// Pure functions of knowledge(seat) (K): no DOM, no G. Codes: 1..12 blue, 13 yellow, 14 red.
// Never reads x.v of an uncut slot that is not mine: that value is private to its owner.
function factCode(v){return v==='Y'?13:v==='R'?14:v==='E'?15:v}
function factStand(K,si){for(const s of K.stands)if(s.i===si)return s;return null}
// the value everybody can see on a slot: a cut wire, or a number token on an uncut one
function factKnown(x){if(x.cut)return {v:x.v,s:x.s};const t=x.tok.find(q=>q.t==='n');if(t)return {v:t.v,s:t.v==='Y'?null:t.v};return x.tok.some(q=>q.t==='w')?{v:'E',s:null}:null}
// nearest known sorted neighbours of slot k (slots with no public sort value, flipped or X wires are not in sort order)
function factNear(K,si,k){const w=factStand(K,si).slots;
  const ok=j=>{const x=w[j];if(!x||x.flip||x.x)return null;const f=factKnown(x);return f&&f.s!=null?{k:j,v:f.v,s:f.s}:null};
  let l=null,r=null;for(let j=k-1;j>=0&&!l;j--)l=ok(j);for(let j=k+1;j<w.length&&!r;j++)r=ok(j);return {l,r}}
// what a careful person can work out about slot k: {vals (sorted codes), l, r (bounds), w (code -> unseen copies)}
function factRead(K,si,k){const st=factStand(K,si),x=st.slots[k],nb=factNear(K,si,k);
  const f=factKnown(x);if(f){const c=factCode(f.v);return {vals:[c],l:nb.l,r:nb.r,w:{[c]:1}}}
  if(x.tok.some(q=>q.t==='y'))return {vals:[13],l:nb.l,r:nb.r,w:{13:1}};
  const bnd=x.flip||x.x?{l:null,r:null}:nb;
  // my own visible uncut wires, and the uncut crew wires whose value a token already shows (not this slot)
  const mine={},crew={};
  K.stands.forEach(s=>s.slots.forEach((y,j)=>{if(y.cut||(s.i===si&&j===k))return;
    if(s.mine){if(!y.flip&&y.v!=null){const c=factCode(y.v);mine[c]=(mine[c]||0)+1}}
    else for(const t of y.tok)if(t.t==='n'){const c=factCode(t.v);crew[c]=(crew[c]||0)+1}}));
  // reds and yellows already visible (cut, gone, or my own): their sort values are used up as markers
  const vis={13:[],14:[]};const note=(v,s)=>{const c=factCode(v);if(c===13||c===14)vis[c].push(s)};
  K.stands.forEach(s=>s.slots.forEach(y=>{if(y.cut)note(y.v,y.s);else if(s.mine&&!y.flip&&y.v!=null)note(y.v,y.s)}));
  for(const g of K.gone||[])if(g.c==='y'||g.c==='r')note(g.v,g.s);
  const nY=(K.tot.Y||0)-(K.cut.Y||0)-(mine[13]||0)-(crew[13]||0);
  const reds=(K.markers.red||[]).slice();if(K.ms.markedReds)for(const s of K.stands)if(s.i===si||K.ms.markedReds.moved)for(const t of s.side)if(t.mean==='red')reds.push(t.v+.5);
  const nR=(K.markers.redN||0)-vis[14].length;
  const between=(arr,c)=>arr.some(m=>(!bnd.l||m>bnd.l.s+1e-9)&&(!bnd.r||m<bnd.r.s-1e-9)&&!vis[c].some(s=>Math.abs(s-m)<1e-6));
  const lo=bnd.l?Math.ceil(bnd.l.s-1e-9):1,hi=bnd.r?Math.floor(bnd.r.s+1e-9):K.blueMax;
  const no=new Set(x.not.map(factCode)),ban=new Set(x.tok.filter(q=>q.t==='f').map(q=>factCode(q.v))),par=x.tok.filter(q=>q.t==='p');
  const vals=[],w={};
  for(let v=Math.max(1,lo);v<=Math.min(K.blueMax,hi);v++){
    if(no.has(v)||ban.has(v)||par.some(q=>(v%2===0)!==(q.v==='e')))continue;
    const n=(K.tot[v]||0)-(K.cut[v]||0)-(mine[v]||0)-(crew[v]||0);
    if(n>0){vals.push(v);w[v]=n}}
  if(nY>0&&!no.has(13)&&between(K.markers.yel||[],13)){vals.push(13);w[13]=nY}
  if(nR>0&&!no.has(14)&&between(reds,14)){vals.push(14);w[14]=nR}
  // an end wire is the very first or the very last of a stand
  if(K.ew&&!no.has(15)&&!ban.size&&!par.length){const at=s=>K.stands.some(q=>q.slots.some((y,j)=>(y.cut||q.mine)&&y.v==='E'&&y.s===s||y.tok.some(t=>t.t==='w')&&!(q.i===si&&j===k)&&(j===0)===(s===0)));
    const n=(k===0&&!at(0)?1:0)+(k===st.slots.length-1&&!at(13)?1:0);if(n){vals.push(15);w[15]=n}}
  return {vals,l:bnd.l,r:bnd.r,w}}
// "3", "3 or 4", "3, 4 or 5", "3 to 7" (4 or more in a row), "yellow"; red is left out unless it is all there is
function factList(vals){const b=vals.filter(c=>c<=12),y=vals.includes(13);if(vals.includes(15)){const r=vals.filter(c=>c!==15);return r.some(c=>c<14)?factList(r)+', or an end wire':'an end wire'}
  if(!b.length&&!y)return vals.includes(14)?'red':'nothing';
  const it=[];let i=0;while(i<b.length){let j=i;while(j+1<b.length&&b[j+1]===b[j]+1)j++;
    if(j-i>=3)it.push(b[i]+' to '+b[j]);else for(let q=i;q<=j;q++)it.push(String(b[q]));i=j+1}
  if(y)it.push('yellow');
  return it.length===1?it[0]:it.length===2?it.join(' or '):it.slice(0,-1).join(', ')+' or '+it[it.length-1]}
// why a crewmate says v at slot k, only from what everybody can see
function factWhy(K,si,k,v){const w=factStand(K,si).slots,f=factKnown(w[k]);if(f)return 'its token shows '+(f.v==='Y'?'yellow':f.v);if(v==='Y')return 'a yellow marker fits there';if(v==='E')return k===0?'it is the lowest wire':'it is the highest wire';
  const {l,r}=factNear(K,si,k),n=x=>x.v==='Y'?'yellow':x.v==='R'?'red':x.v;
  if(l&&r&&r.s-l.s<=3&&v>=l.s&&v<=r.s)return n(l)===n(r)?`it is between two ${n(l)}s`:`it is between the ${n(l)} and the ${n(r)}`;
  if(l&&l.k===k-1&&v-l.s>=0&&v-l.s<=1)return `it is next to the ${n(l)}`;if(r&&r.k===k+1&&r.s-v>=0&&r.s-v<=1)return `it is next to the ${n(r)}`;
  if(r&&!l&&r.s-v>=0&&r.s-v<=2)return `it is left of the ${n(r)}`;if(l&&!r&&v-l.s>=0&&v-l.s<=2)return `it is right of the ${n(l)}`;
  if(k===0&&v<=3)return 'it is the lowest wire';if(k===w.length-1&&v>=K.blueMax-2)return 'it is the highest wire';
  return 'a guess from the order and their own wires'}
// the cut a careful person would try: the best odds from factRead alone, staying off wires that may explode. The hint and careful-sim.js use it
function factOdds(K,si,k,v){const r=factRead(K,si,k),sum=r.vals.reduce((a,c)=>a+(r.w[c]||0),0),p=c=>r.vals.includes(c)&&sum?(r.w[c]||0)/sum:0;return {p:p(factCode(v)),red:p(14)+(K.ew===2?p(15):0)}}
function factPick(K){let best=null,bs=-Infinity;for(const m of K.legal.plain||[]){const o=factOdds(K,m.st,m.ks[0],m.v),s=o.p-3*o.red;if(s>bs){bs=s;best=m}}return best}
