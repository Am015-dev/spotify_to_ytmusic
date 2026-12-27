// ---------- page code of the boxes with a start board or a panel of their own (continues exp-ui.js): the capital, the wheel, the wagers ----------
// ---------- the walled capital (switch cp): a stone ring, four quarters with their buildings, the figures and the overseer; no pointer events ----------
const CAPMID={minster:[120,95],castle:[280,95],smithy:[120,205],market:[280,205]};   // the middle of each quarter (world units)
const CAPNM={castle:'Castle',minster:'Minster',smithy:'Smithy',market:'Market'};
const CAPBOX={castle:[200,40,160,110,'#d9a53a'],minster:[40,40,160,110,'#6a9a3a'],smithy:[40,150,160,110,'#7a7a7a'],market:[200,150,160,110,'#c0392b']};   // x, y, width, height, quarter tint (opacity .16)
// the walled town: an outline with cut corners and uneven sides, the wall towers, and the house spots tested against the middle, the figures, the name and the streets
const CAPPOLY=[[76,40],[200,42],[326,40],[360,74],[358,150],[360,226],[326,260],[200,258],[74,260],[40,226],[42,150],[40,74]];
const CAPTOW=[[58,57],[342,57],[342,243],[58,243],[200,41],[200,259]];
const capIn=(x,y)=>{let c=false;for(let i=0,j=CAPPOLY.length-1;i<CAPPOLY.length;j=i++){const [xi,yi]=CAPPOLY[i],[xj,yj]=CAPPOLY[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const capOver=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
// the name baseline per quarter: just above the building's top
const CAPNMY={castle:57,minster:50,smithy:156,market:192};
function capHouses(q){const [mx,my]=CAPMID[q],[x0,y0,w,h]=CAPBOX[q],ny=CAPNMY[q],out=[];
  for(let gx=x0+14;gx<=x0+w-14;gx+=26)for(let gy=y0+14;gy<=y0+h-14;gy+=22){
    if(Math.abs(gx-200)<14||Math.abs(gy-150)<14)continue;
    if(!capIn(gx-8,gy-8)||!capIn(gx+8,gy-8)||!capIn(gx-8,gy+8)||!capIn(gx+8,gy+8))continue;
    if(Math.hypot(gx-mx,gy-my)<34)continue;
    const hb=[gx-6,gy-4,gx+6,gy+4];
    if(capOver(hb,[mx-64,my+22,mx+66,my+58])||capOver(hb,[mx-40,ny-12,mx+40,ny+4])||capOver(hb,[mx-36,my+CAPBOFF[q]-24,mx+36,my+CAPBOFF[q]+24]))continue;
    out.push([gx,gy])}
  const n=Math.min(out.length,6);return Array.from({length:n},(_,i)=>out[n<2?0:Math.round(i*(out.length-1)/(n-1))])}
const CAPBOFF={castle:-8,minster:-8,smithy:4,market:4};   // the building's offset from the middle (y)
// the buildings, painted from above, centred on (0,0)
const BS='#43200f',SHD=(x,y,w,h)=>`<rect x="${x+2.5}" y="${y+3}" width="${w}" height="${h}" fill="#22150a" opacity=".3"/>`;
const CAPBLD={
  castle:SHD(-33,-20,66,40)+`<rect x="-33" y="-20" width="66" height="40" fill="#cdbf98" stroke="${BS}" stroke-width="1.2"/><rect x="-33" y="-20" width="66" height="8" fill="#e6dab8"/>`+
    SHD(-13,-12,26,24)+`<rect x="-13" y="-12" width="26" height="24" fill="#e2d4ad" stroke="${BS}" stroke-width="1.2"/>`+
    [-13,-7,-1,5].map(x=>`<rect x="${x}" y="-16" width="6" height="4" fill="#e2d4ad" stroke="${BS}" stroke-width="1"/>`).join('')+
    `<rect x="-9" y="-8" width="18" height="16" fill="#d8c9a3"/><rect x="-3" y="4" width="6" height="8" fill="#6b4a2a"/>`+
    [[-33,-20],[33,-20],[-33,20],[33,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#c9b48a" stroke="${BS}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#b9502c" stroke="${BS}" stroke-width=".9"/><path d="M${x-4.5} ${y}A4.5 4.5 0 0 1 ${x+4.5} ${y}Z" fill="#dc7a4c"/>`).join('')+
    `<path d="M33 -20 L42 -18.5 L33 -16Z" fill="#c9482f" stroke="${BS}" stroke-width=".8"/>`,
  minster:SHD(-33,-12,66,24)+`<rect x="-33" y="-6" width="66" height="14" fill="#e9e0cc" stroke="${BS}" stroke-width="1.2"/>`+
    `<rect x="-33" y="-14" width="66" height="8" fill="#d9cfb8" stroke="${BS}" stroke-width="1"/>`+
    roof(0,-2,64,11,0,['#7f9fc2','#5b7ea6'])+
    `<rect x="22" y="-18" width="12" height="36" fill="#ddd3bd" stroke="${BS}" stroke-width="1.2"/><path d="M21 -18 L28 -34 L35 -18Z" fill="#5b7ea6" stroke="${BS}" stroke-width="1"/><path d="M28 -40 V-34 M25 -38 H31" stroke="${BS}" stroke-width="1.6"/>`+
    [-24,-12,0,12].map(x=>`<path d="M${x} -11 v-3 a2 2 0 0 1 4 0 v3z" fill="#43200f"/>`).join('')+
    `<rect x="-33" y="6" width="50" height="4" fill="#7a5a3a" opacity=".5"/>`,
  smithy:SHD(-30,-16,60,32)+`<rect x="-30" y="-16" width="60" height="30" fill="#b8a58a" stroke="${BS}" stroke-width="1.2"/><rect x="-30" y="-16" width="60" height="7" fill="#d2c6ac"/>`+
    roof(0,-4,58,12,0,['#a8583a','#7a3e26'])+
    `<rect x="-22" y="4" width="20" height="10" fill="#f08a2a" stroke="${BS}" stroke-width="1"/><circle cx="-12" cy="9" r="6" fill="#ffb347" opacity=".55"/><rect x="-24" y="2" width="24" height="3" fill="#5a4a3a"/>`+
    `<rect x="4" y="2" width="14" height="6" fill="#4a4540" stroke="${BS}" stroke-width="1"/><rect x="5" y="-1" width="10" height="3" fill="#3a3530"/>`+
    `<rect x="14" y="-30" width="7" height="16" fill="#6b4a3a" stroke="${BS}" stroke-width="1"/><circle cx="17" cy="-35" r="3.5" fill="#ddd9d0" opacity=".9"/><circle cx="21" cy="-41" r="4.5" fill="#ddd9d0" opacity=".75"/><circle cx="25" cy="-47" r="3.5" fill="#ddd9d0" opacity=".55"/>`+
    `<rect x="-12" y="16" width="10" height="5" fill="#3a3530" stroke="${BS}" stroke-width=".8"/>`,
  market:[0,1,2].map(i=>{const x=-30+i*21,col=['#c9482f','#3a6fb0','#e8c23a'][i],cr=i===1?'#fff8e0':'#fff8e0';return SHD(x,-12,18,22)+`<rect x="${x}" y="-12" width="18" height="22" fill="#f4efe2" stroke="${BS}" stroke-width="1.2"/><rect x="${x-2}" y="-14" width="22" height="6" fill="${col}" stroke="${BS}" stroke-width="1"/><path d="M${x+2} -14 l3 6 M${x+8} -14 l3 6 M${x+14} -14 l3 6" stroke="${cr}" stroke-width="1.6"/><rect x="${x+3}" y="0" width="12" height="4" fill="#8a5a33" opacity=".7"/>`}).join('')+
    `<rect x="-30" y="12" width="12" height="8" fill="#a06a3a" stroke="${BS}" stroke-width="1"/><circle cx="-24" cy="10" r="3" fill="#e0603a"/><circle cx="-20" cy="9" r="2.6" fill="#e8c23a"/>`+
    `<rect x="-14" y="12" width="12" height="8" fill="#a06a3a" stroke="${BS}" stroke-width="1"/><circle cx="-8" cy="10" r="3" fill="#7a4aa0"/><circle cx="-4" cy="9" r="2.6" fill="#c9482f"/>`+
    `<circle cx="18" cy="16" r="5" fill="#c9a86a" stroke="${BS}" stroke-width="1"/><circle cx="26" cy="16" r="4.5" fill="#e0603a" stroke="${BS}" stroke-width="1"/>`
};
// the ring, the quarters, their names, buildings, the overseer and the figure row (a '+n' label from the 5th on); the figures are overlays
function renderCapital(){
  if(!G||!G.cap)return;
  const SV='http://www.w3.org/2000/svg',C=G.cap;
  document.querySelectorAll('.cap-svg,.cap-fig').forEach(e=>e.remove());
  TXR=0;const poly=polyD(CAPPOLY);
  let g=`<clipPath id="capclip"><path d="${poly}"/></clipPath>`;
  g+=`<path d="${poly}" fill="${TX('town',PAL.town)}"/><path d="${poly}" fill="#f3d9a6" opacity=".42"/>`;
  for(const q in CAPBOX){const [x,y,w,h,c]=CAPBOX[q];g+=`<rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="${c}" opacity=".16" clip-path="url(#capclip)"/>`}
  // two streets crossing, the paved square and the well
  g+=`<path d="M200 42 V258 M42 150 H358" stroke="${PAL.roadEdge}" stroke-width="13.5" fill="none"/><path d="M200 42 V258 M42 150 H358" stroke="${TX('road',PAL.road)}" stroke-width="10" fill="none"/>`;
  g+=`<circle cx="200" cy="150" r="15" fill="${TX('road',PAL.road)}" stroke="${PAL.roadEdge}" stroke-width="1.5"/><circle cx="200" cy="150" r="5" fill="#2a1c10" stroke="#8a7a5c" stroke-width="1.5"/>`;
  // the wall: a dark line on both sides of the wall texture, round towers at the corners and the middle of the long sides
  g+=`<path d="${poly}" fill="none" stroke="${BS}" stroke-width="11.4" stroke-linejoin="round"/><path d="${poly}" fill="none" stroke="${TX('wall','#8a7f70')}" stroke-width="9" stroke-linejoin="round"/>`;
  for(const [x,y] of CAPTOW)g+=`<circle cx="${x}" cy="${y}" r="9" fill="#a8a39a" stroke="${BS}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="6" fill="#b9502c" stroke="${BS}" stroke-width=".9"/><path d="M${x-6} ${y}A6 6 0 0 1 ${x+6} ${y}Z" fill="#dc7a4c"/>`;
  for(const q in CAPMID){const [mx,my]=CAPMID[q],L=C.q[q]||[];
    capHouses(q).forEach(([hx,hy],i)=>{g+=roof(hx,hy,11,8,(hx+hy)%2?0:90,ROOFS[i%3])});
    g+=`<text x="${mx}" y="${CAPNMY[q]}" text-anchor="middle" font-size="13" font-weight="700" fill="${BS}" stroke="#fbf1d6" stroke-width="3" paint-order="stroke">${CAPNM[q]}</text>`;
    g+=`<g transform="translate(${mx} ${my+CAPBOFF[q]})">${CAPBLD[q]}</g>`;
    if(C.ov===q){const ox=mx<200?mx-74:mx+30;g+=xpSvg('overseer').replace('<svg viewBox="0 0 64 64"',`<svg x="${ox}" y="${my-26}" width="44" height="44" viewBox="0 0 64 64"`)}
    if(L.length>4)g+=`<text x="${mx+62}" y="${my+24}" text-anchor="middle" font-size="13" font-weight="700" fill="${BS}">+${L.length-4}</text>`}
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','40 40 320 220');s.setAttribute('class','cap-svg');
  s.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:220px;pointer-events:none;z-index:2';
  s.innerHTML=g;$('#world').appendChild(s);
  // the figures in each quarter: the first four, in a row under the building
  for(const q in CAPMID){const [mx,my]=CAPMID[q],L=C.q[q]||[];
    L.slice(0,4).forEach((f,i)=>{const el=document.createElement('div');el.className='cap-fig';el.style.cssText='width:34px;height:34px;pointer-events:none';el.innerHTML=pcHtml(FIGICON[f.k]||'meeple',f.p);addOv(el,mx+(i-2)*30,my+40)})}
  placeOverlay()}
// the camera for the capital's own steps: the whole town (capin, capov), the feature's tiles (capout), the farmers' fields (capend)
function capBoardCam(){boardCam(4,3,150)}
function capStepCam(){
  if(!G||!G.cur)return;
  if(G.step==='capout'&&G.cur.coq&&G.cur.coq.length){const F=G.fd[find(G.cur.coq[0].r)];if(!F)return;const cells=F.tiles?F.tiles.map(unkey):[[F.x,F.y]];tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400);return}
  if(G.step==='capend'&&G.cap&&G.cap.eq){const cells=validMoves(sideToAct()).filter(m=>m.act==='capend').map(m=>unkey(G.sk[m.s]));if(cells.length)tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400);return}
  capBoardCam()}
// step capout: the panel of the seat asked, one button per figure kind (Send) and Stay; the same css as the robber panel
function capoutPanel(){
  let p=$('#capp');
  if(!G||!G.cur||!G.cur.coq||G.step!=='capout'||G.over||UI.show||!myTurn('capout')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='capp';p.setAttribute('role','group');p.setAttribute('aria-label','The capital');document.body.appendChild(p)}
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='capout');
  const btns=ms.map(m=>`<button type="button" class="rbb" data-k="${m.k}">${fi(FIGICON[m.k]||'meeple',s)}<span>Send</span></button>`).join('');
  p.innerHTML=`<h3 class="bzh">The capital</h3><p class="bzl">Send a follower to the finished town (road, priory) before it scores?</p><div class="bzbtns">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Stay</button></div>`;
  p.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>performMove({act:'capout',k:b.dataset.k},s));
  p.querySelector('[data-no]').onclick=()=>performMove({act:'capstay'},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;panelAt(p,hr)}

// ---------- the wheel of luck (switch wf): a wooden wheel over the middle tiles, the hog on its sector, no pointer events ----------
// the crown spaces sit on the rim (radius 140 from the centre 200,200): one space at the middle of a sector, two at 20 and 40 degrees into it
function crownPos(i,j){const n=WHEEL_SPACES[i],a=(i*60+(n===2?[20,40][j]:30))*Math.PI/180;return [200+140*Math.sin(a),200-140*Math.cos(a)]}
// the wheel as one svg of 320 by 320 world units at 40,40: the sectors, the names, the crown spaces, the hog
function renderWheel(){
  if(!G||!G.whl)return;
  const SV='http://www.w3.org/2000/svg',W=G.whl;
  document.querySelectorAll('.wheel-svg').forEach(e=>e.remove());
  const cols=['#f2c94c','#3b78c2','#d49a2a','#6f8aa0','#8c2a22','#3b8a45'];
  // the six sector pictures, drawn about 10 units from their centre (the group scales them by 2)
  const RAT=xpSvg('rat').replace('<svg viewBox="0 0 64 64"','<svg x="-10" y="-10" width="20" height="20" viewBox="0 0 64 64"');
  const pics=['<circle cx="-5" cy="-5" r="4.5" fill="#2f8f3a"/><circle cx="5" cy="-5" r="4.5" fill="#2f8f3a"/><circle cx="-5" cy="5" r="4.5" fill="#2f8f3a"/><circle cx="5" cy="5" r="4.5" fill="#2f8f3a"/><path d="M0 8 L0 14" stroke="#2f6f2f" stroke-width="2"/>','<circle cx="-4" cy="2" r="6" fill="#e8b93a" stroke="#7a5a10" stroke-width="1.2"/><circle cx="5" cy="-2" r="6" fill="#e8b93a" stroke="#7a5a10" stroke-width="1.2"/>','<ellipse cx="0" cy="-2" rx="10" ry="2.5" fill="#7a5a3a"/><path d="M-10 -2 Q-8 10 0 10 Q8 10 10 -2 Z" fill="#5a3a1a"/>','<circle cx="-5" cy="-2" r="5" fill="#e0e4ea"/><circle cx="4" cy="-3" r="6" fill="#e0e4ea"/><ellipse cx="0" cy="1" rx="11" ry="5" fill="#e0e4ea"/><path d="M1 3 L-2 8 L2 7 L-1 13" fill="none" stroke="#f6d03a" stroke-width="2"/>','<rect x="-3" y="-8" width="6" height="18" fill="#f4efe2"/><path d="M0 -8 Q2 -12 0 -14" stroke="#e0a030" stroke-width="2" fill="none"/>',RAT];
  const names=['Luck','Tax','Famine','Storm','Inquisition','Plague'];
  let g=`<circle cx="200" cy="200" r="160" fill="#7b4f24" stroke="#4a2c12" stroke-width="6"/><circle cx="200" cy="200" r="158" fill="none" stroke="#9aa3ab" stroke-width="5"/>`;
  for(let i=0;i<6;i++){const a0=(i*60-90)*Math.PI/180,a1=((i+1)*60-90)*Math.PI/180;
    const x0=200+150*Math.cos(a0),y0=200+150*Math.sin(a0),x1=200+150*Math.cos(a1),y1=200+150*Math.sin(a1);
    g+=`<path d="M200 200 L${x0.toFixed(1)} ${y0.toFixed(1)} A150 150 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${cols[i]}" stroke="#4a2c12" stroke-width="3"/>`;
    const mid=(i*60+30)*Math.PI/180,px=200+95*Math.sin(mid),py=200-95*Math.cos(mid);
    g+=`<g transform="translate(${px.toFixed(1)} ${(py-12).toFixed(1)}) scale(2)">${pics[i]}</g>`;
    const dark=i===0||i===2;   // dark text on the light sectors, cream on the dark ones
    g+=`<text x="${px.toFixed(1)}" y="${(py+22).toFixed(1)}" text-anchor="middle" font-size="${names[i]==='Inquisition'?12:15}" font-weight="bold" fill="${dark?'#2a1a0a':'#fbf1d6'}">${names[i]}</text>`}
  for(let i=0;i<6;i++)for(let j=0;j<WHEEL_SPACES[i];j++){const [cx,cy]=crownPos(i,j);
    g+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="18" fill="#f7f1df" stroke="#6b4a22" stroke-width="1.5"/>`}
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','40 40 320 320');s.setAttribute('class','wheel-svg');
  s.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:320px;pointer-events:none;z-index:2';
  s.innerHTML=g;$('#world').appendChild(s);
  // the crown figures: the real follower pictures over their crown spaces (overlay, so they lie over the wheel and its glows)
  document.querySelectorAll('.wheel-fig').forEach(e=>e.remove());
  for(let i=0;i<6;i++)(W.cr[i]||[]).forEach((q,j)=>{const [fx2,fy2]=crownPos(i,j),el=document.createElement('div');el.className='wheel-fig';el.style.cssText='width:36px;height:36px;pointer-events:none';el.innerHTML=pcHtml(FIGICON[q.k]||'meeple',q.p);addOv(el,fx2,fy2)});
  placeOverlay();
  // the hog: one element for the whole game, moved by hogWalk (not made again at each render)
  if(!document.querySelector('.wheel-hog-svg')){const hs=document.createElementNS(SV,'svg');hs.setAttribute('viewBox','40 40 320 320');hs.setAttribute('class','wheel-hog-svg');
    hs.style.cssText='position:absolute;left:40px;top:40px;width:320px;height:320px;pointer-events:none;z-index:3';
    hs.innerHTML='<g class="wheel-hog" style="transition:'+(UI.reduce?'none':'transform .35s linear')+'"><ellipse cx="0" cy="2" rx="20" ry="13" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="2"/><ellipse cx="-21" cy="3" rx="6" ry="5" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="1.6"/><circle cx="-23" cy="2" r="1" fill="#7a2a4a"/><path d="M-9 -9 L-5 -21 L1 -10 Z" fill="#f3a6c0" stroke="#7a2a4a" stroke-width="1.6"/><circle cx="-12" cy="-3" r="1.8" fill="#7a2a4a"/><path d="M-13 12 V21 M-6 12 V21 M6 12 V21 M13 12 V21" stroke="#7a2a4a" stroke-width="4" stroke-linecap="round"/><path d="M20 0 q7 -5 9 1 q2 5 -3 6 q-4 1 -3 -3" fill="none" stroke="#7a2a4a" stroke-width="2" stroke-linecap="round"/></g>';
    document.getElementById('world').appendChild(hs)}
  hogWalk(W.at)}
// the hog's place on its sector: the middle of the sector at radius 62 from the hub
function hogPos(i){const m=(i*60+30)*Math.PI/180;return [200+62*Math.sin(m),200-62*Math.cos(m)]}
function hogSet(i){const h=document.querySelector('.wheel-hog');if(!h)return;const [x,y]=hogPos(i);h.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
// the hog walks clockwise one sector at a time, 350 ms each; it returns the time the walk takes (0 when there is nothing to walk)
function hogWalk(to){
  if(UI.hogGoal===to&&UI.hogT)return UI.hogLeft||0;
  clearTimeout(UI.hogT);UI.hogGoal=to;
  if(UI.hogAt==null)UI.hogAt=to;
  const n=(to-UI.hogAt+6)%6;
  if(UI.reduce||!n){UI.hogAt=to;UI.hogT=0;UI.hogLeft=0;hogSet(to);return 0}
  UI.hogLeft=n*350;
  const step=()=>{UI.hogAt=(UI.hogAt+1)%6;hogSet(UI.hogAt);UI.hogLeft-=350;UI.hogT=UI.hogAt===to?0:setTimeout(step,350)};
  UI.hogT=setTimeout(step,350);return n*350}
// the tray button data-k 'crown': a toggle like the tunnel; on = the whole wheel, off = back to the new tile
function crownTap(){if(!G||!myTurn('fig'))return;UI.camDue=null;UI.crown=!UI.crown;sfx('click');renderFigSpots();renderHand();renderStatus();
  if(UI.crown){wheelCam();return}
  const [cx,cy]=unkey(G.cur.k);tweenView(frameCells([[cx,cy],[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]],GLOWMIN(),CAMMAX()),400)}
// the glow buttons for a crown move: one per sector, on its first free space; the label is 3, or 6 for a lone figure in a two-space sector
function crownSpots(p){
  if(!G||!G.whl||!G.cur||!myTurn('fig'))return;
  const s=sideToAct(),seen=new Set();
  for(const m of validMoves(s)){
    if(m.act!=='crown'||m.i==null||seen.has(m.i))continue;seen.add(m.i);
    const C=G.whl.cr[m.i]||[],[cx,cy]=crownPos(m.i,C.length),pts=C.length===0&&WHEEL_SPACES[m.i]===2?6:3;
    xpGlowBtn(m,s,cx,cy,xpSvg('wheel'),String(pts),'Put the '+FIGN[m.k]+' on a crown space of this sector',()=>performMove(m,s));
  }
  placeOverlay()}
// step 'wplag': a glow on each follower the moves name, at most the 9 nearest to the board's middle; label 'Home'
function wplagSpots(){
  if(!G||!G.wq||!myTurn('wplag'))return;
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='wplag'&&m.s!=null&&G.sk[m.s]!=null)
    .map(m=>{const [x,y]=unkey(G.sk[m.s]);return {m,d:Math.hypot(x-1.5,y-1.5)}}).sort((a,b)=>a.d-b.d).slice(0,9);
  for(const {m} of ms){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,s,wx,wy,xpSvg('meeple'),'Home','Take this follower home',()=>performMove(m,s))}
  placeOverlay()}
function plagueCam(){if(!myTurn('wplag'))return;const s=sideToAct();tweenView(frameCells(validMoves(s).map(m=>unkey(G.sk[m.s])),GLOWMIN(),CAMMAX()),400)}
// step 'swapw' (switch sl): a glow on each own follower that may take the rival's place; label 'This one'
function swapSpots(){document.querySelectorAll('.swap-ring').forEach(e=>e.remove());   // a ring on the rival whose place is at stake
  if(!G||!G.fair||G.step!=='swapw'||!myTurn('swapw'))return;
  const s=sideToAct(),T=G.fair.tgt,[rx,ry]=spotWorld(G.sk[T.s],G.sl[T.s]),ring=document.createElement('div');ring.className='spotring swap-ring';ring.style.pointerEvents='none';ring.style.setProperty('--c',PCOL[T.p]);addOv(ring,rx,ry);
  for(const m of validMoves(s).filter(m=>m.act==='swapw'&&m.from==='map'&&m.s!=null&&G.sk[m.s]!=null)){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]);
    xpGlowBtn(m,s,wx,wy,pcHtml(FIGICON[m.k]||'meeple',s),'This one','Put this follower in the rival’s place',()=>performMove(m,s))}
  placeOverlay()}
// the camera frames the rival's tile and the tiles of the own followers that may swap
function swapCam(){if(!G||!G.fair||!myTurn('swapw'))return;const s=sideToAct(),cells=[unkey(G.sk[G.fair.tgt.s])];
  for(const m of validMoves(s))if(m.act==='swapw'&&m.from==='map'&&m.s!=null&&G.sk[m.s]!=null)cells.push(unkey(G.sk[m.s]));
  tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}
// the swap hand: a picture button per follower in the supply that may swap, and 'No swap'
function swapHand(h){
  const s=sideToAct(),ms=validMoves(s).filter(m=>m.act==='swapw'&&m.from==='sup');
  const btns=ms.map(m=>`<button type="button" class="swapk" data-k="${m.k}" aria-label="Swap in ${FIGN[m.k]}">${fi(FIGICON[m.k]||'meeple',s)}</button>`).join('');
  h.innerHTML=`<div class="supply" aria-label="Swap a follower in">${btns}</div><button id="hskip" type="button">No swap</button>`;
  h.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>performMove({act:'swapw',from:'sup',k:b.dataset.k},s));
  h.querySelector('#hskip').onclick=()=>performMove({act:'swapw',no:1},s)}
// the camera shows the whole wheel, the board tiles it sits on, then goes back (called by the tray button data-k 'crown')
function wheelCam(){boardCam(4,4,150)}
// the camera shows a whole start board of w by h tiles, on a PC larger than the map if need be (cmax: the largest cell)
function boardCam(w,h,cmax){const m=measure(),top=topSafe(),bot=botSafe(),ah=m.H-top-bot-12,s=Math.min((m.W-24)/w,ah/h,cmax)/100;tweenView({s,x:m.W/2-w*50*s,y:top+ah/2-h*50*s},400)}

// ---------- wagers, table side (switch be): the panel on step 'bet', the spots on step 'betw', the piles on the tiles, the settle pop-up ----------
// the label of a chip on its button: '2/6', '4 for 8', '4/7+'
function chipLabel(c){const ch=CHIPS[c];return ch.x2?ch.n[0]+' for 8':ch.n.join('/')+(ch.plus?'+':'')}
// the chip panel of one seat (robPanel's copy). With more than one person at this screen the seat first sees only 'choose in secret'
function betPanel(){
  let p=$('#betp');
  if(!G||!G.bets||G.step!=='bet'||G.over||UI.show||!myTurn('bet')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='betp';p.setAttribute('role','group');p.setAttribute('aria-label','Wagers');document.body.appendChild(p)}
  const s=sideToAct(),key=G.turn+':'+s,hidden=G.pl.filter(q=>q.human).length>1&&UI.betOpen!==key;
  if(hidden){
    p.innerHTML=`<h3 class="bzh">Wagers</h3><p class="bzl">${esc(shortName(s))}, choose in secret.</p><div class="bzbtns"><button type="button" class="bzb" data-show="1">Show my chips</button></div>`;
    p.querySelector('[data-show]').onclick=()=>{UI.betOpen=key;betPanel()};
  }else{
    const btns=P(s).chips.map(c=>`<button type="button" class="betc" data-c="${c}" style="--c:${PCOL[s]}" aria-label="Chip ${chipLabel(c)}"><i class="bst"></i><b>${chipLabel(c)}</b><i class="bst"></i></button>`).join('');
    p.innerHTML=`<h3 class="bzh">Wagers</h3><p class="bzl">How many tiles will this road or town have in the end?</p><div class="bzbtns">${btns}</div><div class="bzbtns"><button type="button" class="bzb" data-no="1">Not now</button></div>`;
    p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>performMove({act:'bet',c:+b.dataset.c},s));
    p.querySelector('[data-no]').onclick=()=>performMove({act:'bet',no:1},s);
  }
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;panelAt(p,hr)}
// step 'betw': a glow on each road or town the wager may count for; label 'Town' or 'Road'
function betSpots(){
  if(!G||!G.cur||!myTurn('betw'))return;
  const s=sideToAct();
  for(const m of validMoves(s).filter(m=>m.act==='betw'&&m.s!=null&&G.sk[m.s]!=null)){
    const k=G.sk[m.s],l=G.sl[m.s],[wx,wy]=spotWorld(k,l),town=TSEG[G.tiles[k].t][l].ty==='C';
    xpGlowBtn(m,s,wx,wy,xpSvg('chip'),town?'Town':'Road',(town?'Town':'Road')+': the wager counts for it',()=>performMove(m,s))}
  placeOverlay()}
// the camera: step 'bet' shows the bet tile and the largest open feature of it; step 'betw' frames the spots
function betCam(){
  if(!G||!G.cur)return;
  if(G.step==='betw'){const ks=validMoves(sideToAct()).filter(m=>m.act==='betw'&&m.s!=null&&G.sk[m.s]!=null).map(m=>unkey(G.sk[m.s]));if(ks.length)tweenView(frameCells(ks,GLOWMIN(),CAMMAX()),400);return}
  if(G.step!=='bet'||!G.bets||!G.bets[G.cur.k])return;
  let F=null;for(const g of G.bets[G.cur.k].open){const f=G.fd[find(g)];if(f&&(!F||(f.tiles||[]).length>(F.tiles||[]).length))F=f}
  const cells=(F&&F.tiles?F.tiles.map(unkey):[]).concat([unkey(G.cur.k)]);tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}
// where a pile lies on its tile (tile units): the betting place, turned with the tile as spotWorld does
function betPos(k){const T=G.tiles[k],g=buildGeo(T.t).bet;if(!g)return null;const p=rotP([g.x,g.y],T.r);return p}
// the piles on the map: one chip per chip laid, in the seat's colour, blank side up, 3 units higher each; a count from 4 on; no pointer events
function renderBets(){
  for(const e of document.querySelectorAll('.bet-pile'))e.remove();
  if(!G||!G.bets)return;
  for(const k in G.bets){const B=G.bets[k],p=G.tiles[k]&&betPos(k);if(!p||!B.l.length)continue;
    const [px,py]=p,n=B.l.length;let inner='';
    B.l.forEach((e,i)=>{inner+=`<rect x="${(px-10).toFixed(1)}" y="${(py-6-3*i).toFixed(1)}" width="20" height="8" rx="2.5" fill="${PCOL[e.p]}" stroke="#3a1a10" stroke-width="1"/>`});
    if(n>=4)inner+=`<text x="${px.toFixed(1)}" y="${(py-12-3*(n-1)).toFixed(1)}" text-anchor="middle" font-size="7" font-weight="700" fill="#3a1a10">${n}</text>`;
    ferryLayer(k,inner,'bet-pile')}}
// fx 'bet': a settled pile shows its chips with the numbers and the points ('+4') on its tile for 1.6 s; no movement
function betShow(x){
  if(!G||!x||x.k==null||!G.tiles[x.k])return;
  const [tx,ty]=unkey(x.k),p=betPos(x.k)||[50,50];let inner='';
  x.l.forEach((e,i)=>{inner+=`<rect x="${(p[0]-10).toFixed(1)}" y="${(p[1]-6-3*i).toFixed(1)}" width="20" height="8" rx="2.5" fill="${PCOL[e.p]}" stroke="#3a1a10" stroke-width="1"/><text x="${p[0].toFixed(1)}" y="${(p[1]-0.5-3*i).toFixed(1)}" text-anchor="middle" font-size="5.5" font-weight="700" fill="#fff8e0">${chipLabel(e.c)}</text>`});
  const lay=ferryLayer(x.k,inner,'bet-pile bet-show'),pops=[];
  x.l.filter(e=>e.pts>0).forEach((e,j)=>{const el=document.createElement('div');el.className='pop still';el.style.setProperty('--c',PCOL[e.p]);el.textContent='+'+e.pts;addOv(el,tx*100+50,ty*100+50,{dy:-30-j*46});pops.push(el)});
  placeOverlay();
  setTimeout(()=>{lay.remove();pops.forEach(el=>el.remove())},1600)}

// ---------- the market city (switch fm): a walled town of 4 by 2 tiles, four trade quarters, their figures, and the panel of step 'mkt' ----------
const MKTMID={wagon:[118,68],mint:[282,68],binder:[118,134],tanner:[282,134]};   // the middle of each quarter (world units)
const MKTNM={wagon:'Wagons',mint:'Mint',binder:'Books',tanner:'Tannery'};
const MKTNMY={wagon:50,mint:50,binder:118,tanner:118};   // the name baseline, above the building
const MKTBOFF={wagon:4,mint:4,binder:6,tanner:6};        // the building's offset from the middle (y)
const MKTBOX={wagon:[40,40,154,54,'#d9a53a'],mint:[206,40,154,54,'#7f9fc2'],binder:[40,106,154,54,'#6a9a3a'],tanner:[206,106,154,54,'#c0392b']};   // quarter tints
const MKTTXT={wagon:'Wagons: 1 more for each road tile',mint:'Mint: 3 for each banner',binder:'Books: 4 for each finished priory',tanner:'Tannery: at the end 2 for each town by your fields'};
const MKTPOLY=[[60,34],[340,34],[366,60],[366,140],[340,166],[60,166],[34,140],[34,60]];   // the town with cut corners
const MKTTOW=[[47,47],[353,47],[353,153],[47,153],[200,34],[200,166],[34,100],[366,100]];
const mktIn=(x,y)=>{let c=false;for(let i=0,j=MKTPOLY.length-1;i<MKTPOLY.length;j=i++){const [xi,yi]=MKTPOLY[i],[xj,yj]=MKTPOLY[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
// the house spots along the outer wall of a quarter: tested against the town, the streets, the name, the building and the figure row
function mktHouses(q){const [mx,my]=MKTMID[q],[x0,y0,w,h]=MKTBOX[q],by=my+MKTBOFF[q],ny=MKTNMY[q],out=[];
  const rows=y0<100?[48]:[152];
  for(const gy of rows)for(let gx=x0+14;gx<=x0+w-14;gx+=26){
    if(Math.abs(gx-200)<14||Math.abs(gy-100)<14)continue;
    if(!mktIn(gx-8,gy-8)||!mktIn(gx+8,gy-8)||!mktIn(gx-8,gy+8)||!mktIn(gx+8,gy+8))continue;
    const hb=[gx-6,gy-4,gx+6,gy+4];
    if(capOver(hb,[mx-30,ny-11,mx+30,ny+3])||capOver(hb,[mx-26,by-14,mx+26,by+14])||capOver(hb,[mx+24,by-14,mx+24+104,by+14]))continue;
    out.push([gx,gy])}
  return out}
// the buildings, painted from above, centred on (0,0): a barn with a wheel, a stone house with a coin sign, a house with a book sign, a shed with hides and a vat
const MKTBLD={
  wagon:SHD(-23,-6,46,16)+`<rect x="-23" y="-6" width="46" height="16" fill="#b8502f" stroke="${BS}" stroke-width="1.2"/>`+
    roof(0,-4,48,10,0,['#7a3e26','#5a2a18'])+
    `<rect x="-5" y="2" width="10" height="8" fill="#5a3a1a"/><path d="M-23 -6 L-5 2 M23 -6 L5 2" stroke="#f3e2b8" stroke-width=".8" opacity=".6"/>`+
    `<circle cx="-33" cy="-2" r="10" fill="none" stroke="#5a3a1a" stroke-width="3"/><circle cx="-33" cy="-2" r="2" fill="#5a3a1a"/><path d="M-33 -12 V8 M-43 -2 H-23 M-39 -8 L-27 4 M-27 -8 L-39 4" stroke="#7a5a3a" stroke-width="1"/>`,
  mint:SHD(-20,-8,40,18)+`<rect x="-20" y="-8" width="40" height="18" fill="#e3dccb" stroke="${BS}" stroke-width="1.2"/>`+
    roof(0,-6,42,11,0,['#7f9fc2','#5b7ea6'])+
    `<rect x="-4" y="2" width="8" height="8" fill="#6b4a2a"/><rect x="-16" y="-3" width="5" height="4" fill="#9fb3c8"/><rect x="11" y="-3" width="5" height="4" fill="#9fb3c8"/>`+
    `<path d="M16 -10 V-20" stroke="${BS}" stroke-width="1"/><circle cx="16" cy="-20" r="6" fill="#e8c23a" stroke="#8a6a10" stroke-width="1.2"/><circle cx="16" cy="-20" r="3.2" fill="none" stroke="#b8901a" stroke-width=".9"/>`,
  binder:SHD(-20,-6,40,16)+`<rect x="-20" y="-6" width="40" height="16" fill="#f0e6cf" stroke="${BS}" stroke-width="1.2"/>`+
    roof(0,-4,42,10,0,['#a8583a','#7a3e26'])+
    `<rect x="-4" y="2" width="8" height="8" fill="#6b4a2a"/>`+
    `<path d="M-30 -12 Q-24 -16 -18 -12 Q-12 -16 -6 -12 V6 Q-12 2 -18 6 Q-24 2 -30 6Z" fill="#fff8e0" stroke="#6a3a1a" stroke-width="1.2"/><path d="M-18 -12 V6" stroke="#6a3a1a" stroke-width=".9"/>`,
  tanner:SHD(-23,-4,46,12)+`<rect x="-23" y="-4" width="46" height="12" fill="#a88a5a" stroke="${BS}" stroke-width="1.2"/>`+
    `<path d="M-23 -4 L0 -12 L23 -4Z" fill="#7a5a3a" stroke="${BS}" stroke-width="1"/>`+
    `<path d="M-20 -14 H20" stroke="#6b4a2a" stroke-width="1.2"/>`+
    [-15,-4,7].map(x=>`<rect x="${x}" y="-14" width="6" height="7" fill="#d9b98a" stroke="#6b4a2a" stroke-width=".8"/>`).join('')+
    `<ellipse cx="28" cy="6" rx="8" ry="6" fill="#6b4a2a" stroke="${BS}" stroke-width="1"/><ellipse cx="28" cy="4" rx="6" ry="3" fill="#7a9a4a"/>`
};
// the market city: one svg over world x 34..366, y 34..166 (the four quarters, the wall, the streets and the square), the figures as overlays
function renderMarket(){
  if(!G||!G.mkt)return;
  const SV='http://www.w3.org/2000/svg',Q=G.mkt.q||{};
  document.querySelectorAll('.mkt-svg,.mkt-fig').forEach(e=>e.remove());
  TXR=0;const poly=polyD(MKTPOLY);
  let g=`<clipPath id="mktclip"><path d="${poly}"/></clipPath>`;
  g+=`<path d="${poly}" fill="${TX('town',PAL.town)}"/><path d="${poly}" fill="#f3d9a6" opacity=".42"/>`;
  for(const q in MKTBOX){const [x,y,w,h,c]=MKTBOX[q];g+=`<rect x="${x+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="${c}" opacity=".16" clip-path="url(#mktclip)"/>`}
  // one street along the middle, one across, meeting in the small square with the fountain
  g+=`<path d="M200 34 V166 M34 100 H366" stroke="${PAL.roadEdge}" stroke-width="13.5" fill="none"/><path d="M200 34 V166 M34 100 H366" stroke="${TX('road',PAL.road)}" stroke-width="10" fill="none"/>`;
  g+=`<circle cx="200" cy="100" r="14" fill="${TX('road',PAL.road)}" stroke="${PAL.roadEdge}" stroke-width="1.5"/><circle cx="200" cy="100" r="6" fill="#8fc3d8" stroke="#5a7a8a" stroke-width="1.5"/><circle cx="200" cy="100" r="2" fill="#dff4ff"/>`;
  // the wall with its towers
  g+=`<path d="${poly}" fill="none" stroke="${BS}" stroke-width="11.4" stroke-linejoin="round"/><path d="${poly}" fill="none" stroke="${TX('wall','#8a7f70')}" stroke-width="9" stroke-linejoin="round"/>`;
  for(const [x,y] of MKTTOW)g+=`<circle cx="${x}" cy="${y}" r="7" fill="#a8a39a" stroke="${BS}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="4.5" fill="#b9502c" stroke="${BS}" stroke-width=".9"/>`;
  for(const q in MKTMID){const [mx,my]=MKTMID[q],by=my+MKTBOFF[q];
    mktHouses(q).forEach(([hx,hy],i)=>{g+=roof(hx,hy,11,8,(hx+hy)%2?0:90,ROOFS[i%3])});
    g+=`<text x="${mx}" y="${MKTNMY[q]}" text-anchor="middle" font-size="11" font-weight="700" fill="${BS}" stroke="#fbf1d6" stroke-width="3" paint-order="stroke">${MKTNM[q]}</text>`;
    g+=`<g transform="translate(${mx} ${by})">${MKTBLD[q]}</g>`;
    const L=Q[q]||[];if(L.length>4)g+=`<text x="${mx+26+4*26+4}" y="${by+4}" text-anchor="start" font-size="11" font-weight="700" fill="${BS}" stroke="#fbf1d6" stroke-width="3" paint-order="stroke">+${L.length-4}</text>`}
  const s=document.createElementNS(SV,'svg');s.setAttribute('viewBox','34 34 332 132');s.setAttribute('class','mkt-svg');
  s.style.cssText='position:absolute;left:34px;top:34px;width:332px;height:132px;pointer-events:none;z-index:2';
  s.innerHTML=g;$('#world').appendChild(s);
  // the figures of each quarter: the first four, in a row to the right of the building
  for(const q in MKTMID){const [mx,my]=MKTMID[q],by=my+MKTBOFF[q],L=Q[q]||[];
    L.slice(0,4).forEach((f,i)=>{const el=document.createElement('div');el.className='cap-fig mkt-fig';el.style.cssText='width:26px;height:26px;pointer-events:none';el.innerHTML=pcHtml(FIGICON[f.k]||'meeple',f.p);addOv(el,mx+26+i*26,by-13)})}
  placeOverlay()}
// the camera for step 'mkt': the tiles of the road that may be scored or sent from
function mktStepCam(){
  if(!G||!G.cur||!G.cur.mq||!G.cur.mq.length)return;
  const F=G.fd[find(G.cur.mq[0].r)];if(!F)return;
  const cells=F.tiles?F.tiles.map(unkey):[[F.x,F.y]];tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}
// step 'mkt': the panel of the seat asked. The first button scores the road (its tiles as points), then one button per quarter that a follower may go to;
// small kind buttons above choose the figure when several kinds can go
function marketPanel(){
  let p=$('#mktp');
  if(!G||!G.cur||!G.mkt||G.step!=='mkt'||G.over||UI.show||!myTurn('mkt')){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='mktp';p.setAttribute('role','group');p.setAttribute('aria-label','The market city');document.body.appendChild(p)}
  const s=sideToAct(),all=validMoves(s),ms=all.filter(m=>m.act==='mkt'),sc=all.find(m=>m.act==='mktno');
  const F=G.cur.mq&&G.cur.mq[0]?G.fd[find(G.cur.mq[0].r)]:null,N=F&&F.tiles?F.tiles.length:0;
  const kinds=[...new Set(ms.map(m=>m.k))];
  if(!UI.mktK||!kinds.includes(UI.mktK))UI.mktK=kinds[0];
  const kb=kinds.length>1?`<div class="bzbtns">${kinds.map(k=>`<button type="button" class="rbb" data-kk="${k}" aria-pressed="${k===UI.mktK}">${fi(FIGICON[k]||'meeple',s)}<span>${FIGN[k]||k}</span></button>`).join('')}</div>`:'';
  const qs=[...new Set(ms.map(m=>m.q))];
  const btns=qs.map(q=>{const k=ms.some(m=>m.q===q&&m.k===UI.mktK)?UI.mktK:ms.find(m=>m.q===q).k;
    return `<button type="button" class="rbb" data-q="${q}" data-k="${k}">${fi(FIGICON[k]||'meeple',s)}<span>${MKTTXT[q]||MKTNM[q]}</span></button>`}).join('');
  const scb=sc?`<div class="bzbtns"><button type="button" class="bzb" data-sc="1">Score ${N} points</button></div>`:'';
  const title=G.pl.filter(q=>q.human).length>1?esc(shortName(s)):'The market city';
  p.innerHTML=`<h3 class="bzh">${title}</h3><p class="bzl">Score the road, or send a follower to a trade?</p>${scb}${kb}<div class="bzbtns">${btns}</div>`;
  p.querySelectorAll('[data-kk]').forEach(b=>b.onclick=()=>{UI.mktK=b.dataset.kk;marketPanel()});
  p.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const m=ms.find(x=>x.q===b.dataset.q&&x.k===b.dataset.k)||ms.find(x=>x.q===b.dataset.q);if(m)performMove(m,s)});
  const scBtn=p.querySelector('[data-sc]');if(scBtn)scBtn.onclick=()=>performMove({act:'mktno'},s);
  const hand=$('#hand'),hr=hand?hand.getBoundingClientRect():null;panelAt(p,hr)}
// ---------- fog and ghosts (switch gh) ----------
// the name of a graveyard or an old castle (a priory-like feature), null for all others
function ghName(F){const p=G.gh&&F&&F.ty==='M'&&ghPlace(F);return p?p==='yard'?'graveyard':'old castle':null}
// the ghosts that stand beside a follower on the map
function ghBadge(e,f){let b=e.querySelector('.ghb');const n=f.gh||0;if(!n){if(b)b.remove();return}if(!b){b=document.createElement('span');b.className='ghb';e.appendChild(b)}if(b.childElementCount!==n)b.innerHTML=xpSvg('ghost').repeat(n);b.setAttribute('aria-label',n+(n>1?' ghosts':' ghost'))}
// step 'ghost': a glow on each follower that can get the ghost; the label counts the ghosts it has
function ghostSpots(){if(!G||!G.gh||!G.cur||!myTurn('ghost'))return;const s=sideToAct();
  for(const m of validMoves(s)){const [wx,wy]=spotWorld(G.sk[m.s],G.sl[m.s]),f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p),n=f.gh||0;
    xpGlowBtn(m,m.p,wx,wy,xpSvg('ghost'),n===2?'Drives off':n?'2nd ghost':'1st ghost',`A ghost for ${m.p===s?'your own':P(m.p).nm+'’s'} ${FIGN[m.k]}, which has ${n}`,()=>{if(UI.moved)return;buzz(10);performMove(m,s);markSeen()})}
  placeOverlay()}
function ghostCam(){if(!myTurn('ghost'))return;const s=sideToAct();tweenView(frameCells(validMoves(s).map(m=>unkey(G.sk[m.s])).concat([unkey(G.cur.k)]),GLOWMIN(),CAMMAX()),400)}
// ---------- the country map (switch mp): the printed squares, with a cottage on each village; a red edge on the villages where a game may start ----------
function mapSheet(M){let s='';for(const [a,b] of M.ferry||[]){const e=k=>{const [,x,y,r]=M.link.find(l=>l[1]+','+l[2]===k);return [x*100+[50,74,50,26][r],y*100+[26,50,74,50][r],r]},[x,y,r]=e(a),[u,v,w]=e(b),L=90;
    const d=`M${x} ${y}C${x-[0,1,0,-1][r]*L} ${y+[1,0,-1,0][r]*L} ${u-[0,1,0,-1][w]*L} ${v+[1,0,-1,0][w]*L} ${u} ${v}`;s+=`<path d="${d}" fill="none" stroke="#8a6a3a" stroke-width="12"/><path d="${d}" fill="none" stroke="#efe2bf" stroke-width="8.5" stroke-dasharray="14 5"/>`}
  if(M.isle)s+=`<ellipse cx="${M.isle[0]*100}" cy="${M.isle[1]*100}" rx="66" ry="100" fill="#cfd9ae" stroke="#4a7a3a" stroke-width="4"/>`;
  for(const [c,x,y,z] of M.isles||[])s+=`<path d="M${x*100-62} ${y*100-66}q60-22 122 4q18 110 0 ${(z-y)*100+130}q-60 24-122 0q-20-120 0-${(z-y)*100+134}z" fill="#cfd9ae" stroke="${MKCOL[c]}" stroke-width="9"/>`;
  if(M.sight)s+=`<path d="M750 1410C750 1510 730 1550 700 1550" fill="none" stroke="#efe2bf" stroke-width="8.5" stroke-dasharray="14 5"/>`;   // the ferry to a sight
  for(const c in M.bands||{})for(let y=M.bands[c][0];y<=M.bands[c][1];y++){const r=M.grid[y],x=r.search(/[^.]/)*100;s+=`<rect x="${x-26}" y="${y*100}" width="16" height="100" fill="${MKCOL[c]}"/>`}
  const cx=(X,Y,t,c)=>`<rect x="${X+9}" y="${Y+9}" width="82" height="82" rx="4" fill="${t}" stroke="${c}" stroke-width="9"/>`,W=(M.grid[0].length+2)*100,H=(M.grid.length+2)*100;
  M.grid.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='.')return;const X=x*100,Y=y*100,k=x+','+y;
    if(c==='~'){s+=[34,52,70].map(q=>`<path d="M${X+16} ${Y+q}q8.5-9 17 0t17 0t17 0t17 0" fill="none" stroke="#7fa6b8" stroke-width="4"/>`).join('');return}
    s+=`<rect x="${X+2}" y="${Y+2}" width="96" height="96" rx="5" fill="${(x+y)%2?'#dcd3a8':'#d6cc9d'}" stroke="${c==='s'?'#a8322a':'#8f8152'}" stroke-width="${c==='s'?5:2}"/>`;
    if(c==='H'){const q=M.sight[k];s+=cx(X,Y,['#b8c78f','#a9cfe0','#e4d3a4'][q],MKCOL[q])+[`<path d="M${X+50} ${Y+20}l22 34h-12l14 20h-48l14-20h-12z" fill="#3f6b3a" stroke="#2c2418" stroke-width="2.4"/><path d="M${X+50} ${Y+74}v10" stroke="#5a3a1c" stroke-width="7"/>`,`<path d="M${X+20} ${Y+30}h20v50h-20zM${X+60} ${Y+30}h20v50h-20z" fill="#77706a" stroke="#2c2418" stroke-width="2.4"/><path d="M${X+42} ${Y+28}h16v50h-16z" fill="#fff" stroke="#2f8fcb" stroke-width="2.4"/><path d="M${X+22} ${Y+82}q14-8 28 0t28 0" stroke="#2f8fcb" stroke-width="5" fill="none"/>`,`<path d="M${X+16} ${Y+80}l26-50l12 20l8-12l22 42z" fill="#8a8078" stroke="#2c2418" stroke-width="2.4" stroke-linejoin="round"/><path d="M${X+42} ${Y+30}l-9 17l8-4l5 6l5-3z" fill="#fff"/>`][q];return}
    if(M.out&&M.out[k]!=null)s+=cx(X,Y,'#efe6c4',MKCOL[M.out[k]]);
    if(c==='t'||c==='s')s+=roof(X+44,Y+48,26,17,0,ROOFS[0])+roof(X+60,Y+60,17,12,90,ROOFS[1]);
    if(c==='k')s+=[0,1,2,3].map(i=>{const z=M.carts[k],[a,b]=CARTXY[i];return `<circle cx="${X+a}" cy="${Y+b}" r="17" fill="#efe6c4" stroke="${MKCOL['psa'.indexOf(z[2*i])]}" stroke-width="5"/><text x="${X+a}" y="${Y+b+8}" text-anchor="middle" font-size="24" font-weight="800" fill="#3a1a10" font-family="inherit">${z[2*i+1]}</text>`}).join('')+`<path d="M${X+40} ${Y+44}h22l-3 10h-16z" fill="#8a5a2c" stroke="#2c2418" stroke-width="2"/><circle cx="${X+46}" cy="${Y+58}" r="5" fill="#c9a36a" stroke="#2c2418" stroke-width="2"/><circle cx="${X+57}" cy="${Y+58}" r="5" fill="#c9a36a" stroke="#2c2418" stroke-width="2"/>`;
    const n=(M.isq||{})[k];if(n)s+=n>1?COAT(X+22,Y+20)+COAT(X+40,Y+20):COAT(X+22,Y+20);const w=(M.wine||{})[k];if(w!=null)s+=`<path d="M${X+80} ${Y+84}v-32l4-6v-14h8v14l4 6v32z" fill="${MKCOL[w]}" stroke="#2c2418" stroke-width="2.4" stroke-linejoin="round"/>`}));
  return `<svg class="mapsh" viewBox="-100 -100 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`}
const CARTXY=[[24,24],[76,24],[24,76],[76,76]];
// what is special on a map, for the picker
const MAPSAY=M=>`${M.grid.join('').replace(/[.~H]/g,'').length} squares, ${M.town.length} printed towns. With markers: ${{up:'four points of markers make a follower count twice.',isle:'a follower on the isle brings one more turn.',wine:'two of a colour are a wine to sell.',isles:'pay a marker for an open tile from an island.',treat:'a marker you take is laid out again and then pays double.',peek:'look at hidden tiles and turn them over for 2 points.',norse:'markers and sights make finished roads worth more.',cart:'trade secret markers on the cart squares.'}[M.mk]}`;
