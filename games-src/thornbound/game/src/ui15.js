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
function xOverlay(f,m,V,fs,F){if(!G.x)return;xShip(f,fs,F);xGems(f,V,F);
  for(let l=0;l<6;l++){const p=m.locPos(LOCID[l]),side=l%2?1:-1,L=xPieces(l),x0=p.x-side*(UI.phone?62:78);
    L.forEach((q,i)=>f.push('<g class="xpiece" data-x="'+q.k+'" transform="translate('+(UI.phone?x0+' '+(p.y-30+i*42)+') scale(.72':(x0-side*Math.floor(i/2)*56)+' '+(p.y+6+(i%2)*60))+')"><circle r="29" fill="'+q.col+'" stroke="#2a1608" stroke-width="3"/><circle r="25" fill="none" stroke="#fff3c4" stroke-width="2"/><g transform="scale(.86)">'+XICON[q.k]+'</g>'+(q.n?'<g transform="translate('+(-side*24)+' -22)"><circle r="17" fill="#f0c860" stroke="#4a3208" stroke-width="3"/><text y="9" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="26" fill="#2a1608">'+q.n+'</text></g>':'')+'</g>'));
    const n=G.x.li&&G.x.li[l];if(n)f.push('<g transform="translate('+(p.x+side*8)+' '+(p.y+30)+')"><circle r="19" fill="#f0c860" stroke="#7c1b2c" stroke-width="4"/><text y="10" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="28" fill="#2a1608">'+n+'</text></g>')}}
// the ship stands in a Region with its 3 Strength
function xShip(f,fs,F){const X=G.x;if(!X||X.ship==null||X.ship<0||X.shipR<0)return;
  f.push('<g transform="translate('+Math.round(seatX(X.ship)+(G.np>2?48:84))+' '+(cardY(X.shipR)+12)+')'+(UI.phone?' scale(.7)':'')+(X.shipU?'" opacity=".55':'')+'"><circle r="31" fill="'+fcol(X.ship)+'" stroke="#fff3c4" stroke-width="4"/><g transform="scale(.9)">'+XICON.ferry+'</g><g transform="translate(24 -20)"><circle r="18" fill="'+fcol(X.ship)+'" stroke="#fff3c4" stroke-width="3"/><text y="10" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="28" fill="#fff">3</text></g></g>')}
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
  if(G.x&&G.x.ch){const L=xMyCharms(s);h+='<p class="lc-h"><b>Charms:</b> '+(s===vs()?(L.length?'</p>'+L.map(n=>'<p class="lc-x"><b>'+esc(charmOf(n).nm)+'.</b> '+esc(charmOf(n).txt)+'</p>').join('')+'<p class="hint">In Spring, put them on your hidden cards (Powers).':'<em>none</em>'):L.length+' hidden')+'</p>'}
  if(G.x&&G.x.dc){const n=G.x.dc[s].length,al=G.x.al.find(p=>p.includes(s)),pr=G.x.pr.filter(p=>p.by===s);h+='<p class="lc-h"><b>Deal cards:</b> '+n+' ('+(TB.x.dealScore(s)>0?'+':'')+TB.x.dealScore(s)+' Influence at the end)</p>'+(al?'<p class="lc-h"><b>Allied</b> with '+esc(shortName(al.find(x=>x!==s)))+' this round.</p>':'')+pr.map(p=>'<p class="lc-h"><b>Promise:</b> does not claim '+esc(LOCN[LK(p.l)])+' this round.</p>').join('')}
  if(G.x&&G.x.ship===s)h+='<p class="lc-h"><b>The Sky Ferry</b> is '+(G.x.shipR<0?'at home':'in '+esc(REG[G.x.shipR]))+': a Supporter with 3 Strength.</p>';
  const c=xCards(s);if(c.length)h+='<p class="lc-h"><b>On the Market:</b> '+c.map(n=>'<button class="lk" data-a="kc" data-n="'+n+'">'+esc(TB.kingdomInfo(n).name)+'</button>').join(', ')+'</p>';return h}
// ---- the Leaning Light: charms
const charmOf=n=>TB.X1.CHARMS[n-1],GEM='<path d="M0 -17L15 -4L8 16H-8L-15 -4Z" fill="#8f7fd0" stroke="#fff3c4" stroke-width="3" stroke-linejoin="round"/>';
// charms seat s has on its cards in Region r: {n how many, open [numbers I may know]}
function charmsOn(V,r,s){const X=V.x,o={n:0,open:[]};if(!X||!X.ch)return o;for(const id of V.reg[r].up.concat(V.reg[r].down))if(ownerOf(id)===s&&X.on&&X.on[id]){o.n+=X.on[id].length;o.open.push(...X.on[id])}
  o.n+=X.onDown?X.onDown[r][s]:0;return o}
function xGems(f,V,F){if(!V.x||!V.x.ch)return;for(let r=0;r<3;r++)for(let s=0;s<G.np;s++){const c=charmsOn(V,r,s);if(c.n)f.push('<g class="gem" transform="translate('+Math.round(seatX(s)-52)+' '+(cardY(r)+34)+') scale(1.25)">'+GEM+'<text y="8" text-anchor="middle" font-family="'+F+'" font-weight="700" font-size="22" fill="#fff">'+c.n+'</text></g>')}}
function xRegion(r){const V=UI.V;if(!V.x||!V.x.ch)return '';return V.pl.map(p=>{const c=charmsOn(V,r,p.seat);if(!c.n)return '';return '<p class="lc-x"><b>Charms of '+esc(p.seat===vs()?'yours':shortName(p.seat))+':</b> '+(c.open.length?c.open.map(n=>'<b>'+esc(charmOf(n).nm)+'</b>: '+esc(charmOf(n).txt)).join(' '):'')+(c.n>c.open.length?' '+(c.n-c.open.length)+' hidden':'')+'</p>'}).join('')}
function xMyCharms(s){return G.x&&G.x.ch?G.x.ch.own[s]:[]}
// a chip beside my Kingdom Cards
function xChip(s){const L=s===vs()?xMyCharms(s):[];return L.length?'<button class="mk" data-a="rival" data-s="'+s+'" style="--fc:#8f7fd0" aria-label="'+L.length+' charms. Tap to read them"><span class="kt gemt"><svg viewBox="-20 -20 40 40">'+GEM+'</svg></span><span class="mt"><b>'+L.length+' charm'+(L.length>1?'s':'')+'</b><span>'+esc(L.length>1?'Tap to read them':charmOf(L[0]).nm)+'</span></span></button>':''}
// ---- strange Kingdom Cards 52..66: a short word for the chips, and their drawing as a picture address
const XKC={52:'+3 at the end, wins ties',53:'Hand size +2',54:'Pays 2 when you pass',55:'Burn lost cards: 2 Lore',56:'Influence at once',57:'Holds more road cards',58:'Double Influence once',59:'Move Council pieces',60:'Buy rivals\u2019 cards',61:'Take any lost card',62:'Herald fights: +5',63:'Eliminations pay you',64:'Nobody is Invulnerable',65:'Blanks a region',66:'Take a used Tactic'};
const _xk={};function xkcImg(n){if(!_xk[n]){const a=TBKit.art('c_kc_'+n,'neutral',330).innerHTML,d=TBKit.defsSVG().replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
  _xk[n]=URL.createObjectURL(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 152" width="440" height="304">'+d+a+'</svg>'],{type:'image/svg+xml'}))}return _xk[n]}
// ---- the coach: a window tells once what is new at this table, and a reason for every hint about the new things
const XNEW={solo:'The Bramble plays without a hand. Green signs show where its Thorn hurts you. Tap its name to read its plans.',night:'The Night Map: the six places stand in new spots. Look before you place your Herald.',strange:'Strange Kingdom Cards: stronger than you are used to. Read them before you bid.',
  ferry:'The Sky Ferry: win its place to take one of its crew into your hand.',beasts:'Great Creatures: after your Herald you place a second piece. Lose where it stands, and a card of 13 comes to you.',market:'The Walking Market: win its place to take its Influence and one more road card.',light:'The Leaning Light: win its place for secret charms. In Spring you put them on your hidden cards.',table:'The Long Table: after the bids you may trade, pay for a promise, or ally for one round.'};
function xParts(){const X=G.x||{},o=[];if(G.sim)o.push('solo');if(G.map)o.push('night');if(X.out)o.push('strange');for(const p of ['ferry','beasts','market','light'])if(X[p])o.push(p);if(X.dc)o.push('table');return o}
function xIntro(){if(!G||G.over||!window.ANIM||UI.mode!=='me'||UI.camp||NET.on||UI.cfg.tutorial||UI.cfg.first||document.getElementById('tbgoal')||(typeof scnOn==='function'&&scnOn()))return;
  let seen=[];try{seen=(localStorage.getItem('tb_xnew')||'').split(',').filter(Boolean)}catch(e){}const L=xParts().filter(p=>!seen.includes(p)).slice(0,3);if(!L.length)return;
  try{localStorage.setItem('tb_xnew',seen.concat(L).join())}catch(e){}
  tbCard('New at this table',L.map(p=>XNEW[p]),'Got it','',null)}
const XWHY={beast:()=>'A second Herald earns too. Put it where you can win, or where a lost Clash brings you its card.',visit:m=>m.k==='visit'?'Its Influence and a Kingdom Card are worth more than this reward.':m.k==='ferry'?'A crew card stays with you for the whole game.':'The normal reward is worth more here.',
  market:()=>'The strongest power on offer. It works for you without a card under it.',marketSlot:()=>'Push out the card that hurts you most.',ferryGift:m=>m.k==='lore'?'Lore buys strong Site cards.':'Influence wins the game.',crew:()=>'The crew member that helps most in Clashes.',ostra:m=>m.yes?'You save more than you lose.':'The lost cards are worth less than Captain Ostra.',
  lightUp:m=>m.yes?'One more charm for you.':'Too late in the game for more charms.',lightTop:m=>m.yes?'Three new charms to choose from for 1 Lore.':'The Lore is worth more.',lightKeep:()=>'The better charm for you. Mind who gets the other.',lightMove:()=>'Put it where a rival hopes for the normal reward.',
  allyBid:m=>m.pass?'Allies are strong. Keep them for the Clashes.':'You have nothing better to bid.',allyPlace:m=>m.pass?'Keep it for later.':'A strong Ally wins this region.',table:m=>m.k==='ally'?'Together you can catch the leader.':m.k==='trade'?'A little Lore more buys a Site card.':'Nothing to gain from talking now.',
  deal:m=>m.yes?'You get more than you give.':'You give more than you get.',promise:m=>m.yes?'Good pay for a place you may not need.':'The place is worth more.',alliance:m=>m.yes?'Together you can catch the leader.':'You are ahead. You need no ally.',allyWin:()=>'The reward is worth most to you.',still:()=>'The strongest card there. It is yours for good.'};
