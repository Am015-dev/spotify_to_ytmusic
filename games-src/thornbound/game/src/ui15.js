// ===================== part 15: the first expansion ("Strange Season") on the table =====================
// Only drawn when the part is in the game (G.x). Pieces stand on the inner side of their Location; a tap on the Location tells what they do.
const XICON={
  market:'<path d="M-22 6H22V-6L14 -20H-14L-22 -6Z" fill="#b5452c" stroke="#2a1608" stroke-width="3.500"/><path d="M-22 -6H22M-11 -20V-6M0 -20V-6M11 -20V-6" stroke="#ffe9b0" stroke-width="3"/><path d="M-15 6L-19 22M-4 6L-3 22M8 6L10 22M17 6L22 20" stroke="#5a3418" stroke-width="5" stroke-linecap="round"/>',
  ferry:'<path d="M-24 4Q0 18 24 4L16 17H-16Z" fill="#8a5526" stroke="#2a1608" stroke-width="3"/><ellipse cx="0" cy="-10" rx="21" ry="12" fill="#e8d6a4" stroke="#2a1608" stroke-width="3"/><path d="M-13 0L-14 7M13 0L14 7M-7 -20Q-11 -10 -7 0M7 -20Q11 -10 7 0" stroke="#2a1608" stroke-width="2.500" fill="none"/>',
  light:'<path d="M-10 22L-3 -14H12L16 22Z" fill="#8b86a8" stroke="#1d1830" stroke-width="3"/><circle cx="5" cy="-17" r="9" fill="#ffe27a" stroke="#1d1830" stroke-width="3"/><path d="M0 0H10M-3 10H12" stroke="#1d1830" stroke-width="2.500"/>',
  nobility:'<path d="M-3 22V8Q-20 4 -14 -8Q-4 -18 8 -8L8 -20L22 -15L12 -12Q14 4 4 8V22" fill="#fffdf4" stroke="#1f1408" stroke-width="3" stroke-linejoin="round"/>',
  clans:'<path d="M-24 0Q-6 -17 12 -2L23 -12V12L12 2Q-6 17 -24 0Z" fill="#9fc4a0" stroke="#14261a" stroke-width="3" stroke-linejoin="round"/><circle cx="-13" cy="-2" r="3" fill="#14261a"/>',
  uprising:'<path d="M-14 -4Q-24 -8 -22 -20Q-14 -18 -9 -12H9Q14 -18 22 -20Q24 -8 14 -4V8Q8 20 0 20Q-8 20 -14 8Z" fill="#d9703a" stroke="#241008" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-1" r="2.800" fill="#241008"/><circle cx="6" cy="-1" r="2.800" fill="#241008"/>',
  gathering:'<path d="M-15 -20L-8 -14H8L15 -20V6Q12 21 0 21Q-12 21 -15 6Z" fill="#b8b3cf" stroke="#1b1630" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-4" r="5" fill="#ffe27a" stroke="#1b1630" stroke-width="2.500"/><circle cx="6" cy="-4" r="5" fill="#ffe27a" stroke="#1b1630" stroke-width="2.500"/>'};
const beastNm=s=>TB.X1.BEASTS[G.pl[s].fac].nm;
// what stands on place l: [{k icon, nm, col, txt}]
function xPieces(l){const X=G.x,o=[];if(!X)return o;const at=X.at||{};
  if(at.market===l)o.push({k:'market',nm:'The Walking Market',col:'#f0c860',n:X.mkInf,txt:'Claim this place and you may visit it: take its '+X.mkInf+' Influence and one road card. In Winter it moves on.'});
  if(at.ferry===l)o.push({k:'ferry',nm:'The Sky Ferry',col:'#9fd0dc',txt:X.crew&&X.crew.length?'Claim this place and you may visit it: 1 Influence or 1 Lore, and one of its crew. In Winter it moves on.':'Its crew is gone. Claim this place and the ship is yours.'});
  if(at.light===l)o.push({k:'light',nm:'The Leaning Light',col:'#c5bde8',txt:'Claim this place and you must climb it for charms. Then you move it.'});
  for(const p of G.pl)if(p.b===l)o.push({k:p.fac,nm:beastNm(p.seat),col:fcol(p.seat),txt:(p.seat===vs()?'Your':shortName(p.seat)+'\'s')+' second Herald.'});
  return o}
function xOverlay(f,m,V,fs,F){if(!G.x)return;xShip(f,fs,F);
  for(let l=0;l<6;l++){const p=m.locPos(LOCID[l]),side=l%2?1:-1,L=xPieces(l),x0=p.x-side*78;
    L.forEach((q,i)=>f.push('<g class="xpiece" data-x="'+q.k+'" transform="translate('+(x0-side*Math.floor(i/2)*56)+' '+(p.y+6+(i%2)*60)+')"><circle r="29" fill="'+q.col+'" stroke="#2a1608" stroke-width="3"/><circle r="25" fill="none" stroke="#fff3c4" stroke-width="2"/><g transform="scale(.86)">'+XICON[q.k]+'</g>'+(q.n?'<g transform="translate('+(-side*24)+' -22)"><circle r="17" fill="#f0c860" stroke="#4a3208" stroke-width="3"/><text y="9" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="26" fill="#2a1608">'+q.n+'</text></g>':'')+'</g>'));
    const n=G.x.li&&G.x.li[l];if(n)f.push('<g transform="translate('+(p.x+side*8)+' '+(p.y+30)+')"><circle r="19" fill="#f0c860" stroke="#7c1b2c" stroke-width="4"/><text y="10" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="28" fill="#2a1608">'+n+'</text></g>')}}
// the ship stands in a Region with its 3 Strength
function xShip(f,fs,F){const X=G.x;if(!X||X.ship==null||X.ship<0||X.shipR<0)return;
  f.push('<g transform="translate('+Math.round(seatX(X.ship)+(G.np>2?48:84))+' '+(cardY(X.shipR)+12)+')'+(X.shipU?'" opacity=".55':'')+'"><circle r="31" fill="'+fcol(X.ship)+'" stroke="#fff3c4" stroke-width="4"/><g transform="scale(.9)">'+XICON.ferry+'</g><g transform="translate(24 -20)"><circle r="18" fill="'+fcol(X.ship)+'" stroke="#fff3c4" stroke-width="3"/><text y="10" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="28" fill="#fff">3</text></g></g>')}
// the lines of the Location sheet
function xLoc(l){if(!G.x)return '';let h=xPieces(l).map(q=>'<p class="lc-x"><b>'+esc(q.nm)+'.</b> '+esc(q.txt)+'</p>').join('');
  const n=G.x.li&&G.x.li[l];if(n)h+='<p class="lc-x"><b>'+n+' Influence lies here.</b> Whoever claims this place takes it.</p>';return h}
// my Kingdom Cards that are not on my board: on the Market (and in the garden)
function xCards(s){return ((G.x&&G.x.mk)||[]).filter(m=>m&&m.o===s).map(m=>m.kc).concat(G.pl[s].gd||[])}
// the Kingdom sheet: what lies on the Market
function xKingdom(){const X=G.x;if(!X)return '';let h='';
  if(X.mk)h+='<h5>The Walking Market</h5><p class="lc-h">At '+esc(LOCN[LK(X.at.market)])+', '+X.mkInf+' Influence on its card.</p><div class="road4">'+X.mk.map(m=>m?'<button class="kcth" data-a="kc" data-n="'+m.kc+'" aria-label="'+esc(TB.kingdomInfo(m.kc).name)+'">'+kcEl(m.kc,52).outerHTML+'<small>'+esc(shortName(m.o))+'</small></button>':'<span class="kcth empty"></span>').join('')+'</div>';
  return h}
function xRival(s){const P=G.pl[s];let h='';if(P.sup2)h+='<p class="lc-h"><b>'+esc(beastNm(s))+':</b> '+(P.b>=0?'stands on '+esc(LOCN[LK(P.b)]):'at home')+'. Its card (13) is '+(P.sup2.length?'waiting':'in play')+'.</p>';
  if(G.x&&G.x.ship===s)h+='<p class="lc-h"><b>The Sky Ferry</b> is '+(G.x.shipR<0?'at home':'in '+esc(REG[G.x.shipR]))+': a Supporter with 3 Strength.</p>';
  const c=xCards(s);if(c.length)h+='<p class="lc-h"><b>On the Market:</b> '+c.map(n=>'<button class="lk" data-a="kc" data-n="'+n+'">'+esc(TB.kingdomInfo(n).name)+'</button>').join(', ')+'</p>';return h}
