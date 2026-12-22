// ===================== Tidewake: the Journey (page, rules of progress, rewards). Voyages and texts: src/voyages.js. The whole journey on one page: ../JOURNEY.md =====================
// The map, the cards and the result are the shared kit's (shell/gx-journey.js), the acted scenes too (shell/gx-story.js); this file has the rules of progress and the rewards.
// Progress (localStorage tw_journey): L level 0-2, ex expansions on, v {id:{full:L, base:L, lost:n, passed}}, told {id:1}, met {leviathan id:1}, got [gift ids], look {chart,wood,sail,back}
window.JR=(function(){
'use strict';
const LV=['Easy','Medium','Hard'];
const P=Object.assign({L:0,ex:1,v:{},met:{},got:[],look:{}},lsGet('tw_journey',{})),save=()=>lsSet('tw_journey',P);
let view='map',last=null;   // last: how the last voyage ended
const index=id=>VOYAGES.findIndex(v=>v.id===id),byId=id=>VOYAGES[index(id)],rec=id=>P.v[id]||{},won=id=>rec(id).full!=null||rec(id).base!=null;
const open=i=>i<=0||won(VOYAGES[i-1].id)||rec(VOYAGES[i-1].id).passed||(rec(VOYAGES[i-1].id).lost||0)>=2||won(VOYAGES[i].id);   // two losses open the next voyage: losing never blocks
const next=()=>VOYAGES.findIndex(v=>!won(v.id)&&!passed(v.id));
function line(){const n=next();return n<0?'The Far Light burns':n===0&&!rec('v1').lost?'Carry the flame to the Far Light':`Voyage ${n+1} of 20`}
const goalOf=(v,o)=>v.alone?`Stay afloat for ${o.goalTurns} turns.`:v.team?'Be the last team afloat.':'Be the last junk afloat.';
const COLN=['Red','Yellow','Green','Blue','Violet','Orange','Pink','Ivory'];
function crew(v){const mine=(UI.setup||defaultSetup()).seats[0].col,free=[3,2,1,4,5,6,7,0].filter(c=>c!==mine);return v.who.map((w,i)=>({col:free[i],nm:v.who.filter(x=>x===w).length>1?COLN[free[i]]+' '+w.toLowerCase():w}))}
const PIECE={cannon:'Deck Cannon',rift:'Rift Gate',wave:'Rogue Wave',maelstrom:'Maelstrom'},on=v=>!!(v.ex&&P.ex);

const charmsFor=(e)=>CHARMS[P.L]+(e?1:0);

// ---------------------------------------------------------------- the voyages as the shared map wants them (shell/gx-journey.js); the story: journey-story.json; the pictures: place.js
const FLAME=on=>`<path d="M12 1C13 6.500 19 8 19 13A7 6.500 0 0 1 5 13C5 9.500 7.500 8.500 8.500 5.500C9.500 7.500 11 7.500 12 1Z" fill="${on?'#ffb21f':'#e4d8b6'}" stroke="${on?'#8a4a12':'#a3926a'}" stroke-width="1.4" stroke-linejoin="round"/>`;
const PEOPLE={wick:1,harrow:1,sabel:1,ysolde:1,osk:1};
const giftText=g=>g[0]==='title'?'You are the '+g[2]:g[2]+{sail:', on your junk',wood:', on your junk',chart:', on your table',back:', in your hand'}[g[0]];
const many=l=>{const n={};l.forEach(w=>n[w]=(n[w]||0)+1);return Object.keys(n).map(w=>n[w]===1?(w in {Harrow:1,Sabel:1,Ysolde:1,Wick:1}?w:'one '+w.toLowerCase()):['','','two','three','four'][n[w]]+' '+w.toLowerCase()+'s').join(' and ')};
const up=t=>t[0].toUpperCase()+t.slice(1);
const CH=VOYAGES.map((v,i)=>({id:v.id,act:(i/5|0)+1,title:v.nm,boss:!!v.boss,setup:{n:2},opponent:{cast:v.boss?v.boss.toLowerCase():v.id,name:v.alone?'Alone at sea':v.team?v.who[1]+' sails with you':up(many(v.who)),aiLevel:'normal'},
  goal:{text:''},stars:[{text:''},{text:'Win on Medium'},{text:'Win on Hard'}],stop:{},unlock:v.gift?[{type:'gift',id:v.gift[1],text:giftText(v.gift)}]:[]}));
// what a card says depends on the level and on the expansions switch
function tune(e){VOYAGES.forEach((v,i)=>{const c=CH[i],on_=on(v),o=voyageGame(v,P.L,on_,e);c.goal.text=c.stars[0].text=goalOf(v,o);c.stop.line=!on_&&v.off||v.say;c.stop.after=v.end;c.stop.new=!on_&&v.nwOff||(!on_&&v.ex&&pieceLine(v)?'The base game: no extra pieces.':v.nw)})}
const pieceLine=v=>/Cannon|Rift|Wave|wave|Maelstrom|cannons|pieces/.test(v.nw)&&!v.nwOff;
const best=id=>{const r=rec(id);return Math.max(r.full==null?-1:r.full,r.base==null?-1:r.base)};
const passed=id=>{const i=index(id);return !!rec(id).passed||VOYAGES.slice(i+1).some(v=>won(v.id))};   // an old save may have gone on after two losses
const REC=id=>({beaten:won(id)||passed(id),stars:best(id)+1,losses:rec(id).lost||0,lv:won(id)?LV[best(id)].toLowerCase():0,set passed(x){(P.v[id]=P.v[id]||{}).passed=1}});
const prog={ch:new Proxy({},{get:(_,id)=>index(id)>=0?REC(id):undefined}),get level(){return LV[P.L].toLowerCase()},set level(l){P.L=['easy','medium','hard'].indexOf(l);tune()}};
let ov=null;
const shut=()=>{if(ov){ov.hidden=true;ov.innerHTML=''}};
const but=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='gxj-sec';b.textContent=t;b.addEventListener('click',f);return b};
const told=(id,ph,how)=>new Promise(ok=>GXStory.play(id,ph,ok,how));
const jopts={journey:{wide:TW_PLACE.wide,tall:TW_PLACE.tall,markName:'flame',mark:FLAME,done:'The Far Light burns. Everybody is home.',
  figure:id=>PEOPLE[id]?{src:'media/fig-'+id+'.webp',ar:440/520}:TW_LAMP,
  face:id=>{const i=index(id),v=VOYAGES[i],w=i<0?id:v.alone?'':v.team?v.who[1].toLowerCase():v.who[0].toLowerCase();return PEOPLE[w]?{src:'media/fig-'+w+'.webp',ar:440/520}:{src:w?junkURL(crew(v)[0].col,{uid:'f'},200):levURL(8,200),ar:1}},
  me:()=>({src:junkURL((UI.setup||defaultSetup()).seats[0].col,{me:1,wood:TWLOOK.wood,sail:TWLOOK.sail,uid:'map'},200),ar:1}),
  whoLine:d=>{const v=byId(d.id),e=on(v),o=voyageGame(v,P.L,e,d.easy),n=(o.startLev||o.soloLev||0)-(o.early||[]).length;return (v.alone?'':v.team?'Against '+many([v.who[0],v.who[2]])+'. ':(d.easy?'Clumsy':['Clumsy','Careful','Sharp'][P.L])+(v.who.length>1?' rivals. ':' rival. '))+(n?n+' leviathans.':'No leviathans yet.')},
  startLine:d=>{const n=charmsFor(d.easy);return n?`${n===1?"One of Osk's charms: it undoes":n+" of Osk's charms: each undoes"} one sinking.`:''},
  lostLine:c=>{const w=last&&last.why;return w||'The sea was stronger this time.'},
  built:(d,r)=>{const v=byId(d.id);return `<span class="jlit"><img alt="A lamp for the way home" src="${TW_LAMP.src}">${r.first&&v.gift&&v.gift[0]!=='title'?giftArt(v.gift[0],v.gift[1]):''}</span>`},
  beforeStop:d=>{if((P.told||(P.told={}))[d.id])return null;P.told[d.id]=1;save();return told(d.id,'before')},
  afterStop:(d,r)=>r.won&&!r.first?null:told(d.id,r.won?'won':'lost',r.won&&r.close?'close':''),
  cardButtons:c=>{const v=byId(c.id),b=[];if(v.ex)b.push(but('Extra pieces: '+(P.ex?'on':'off'),()=>{P.ex=P.ex?0:1;save();tune();GXJ.card(c)}));if(won(c.id))b.push(but('See the scene again',()=>{told(c.id,'before').then(()=>told(c.id,'won')).then(()=>GXJ.card(c))}));return b},
  buttons:()=>[but('My cabin',()=>{shut();view='cabin';goPage('journey')})]}};
GXJ.attach({
  screen(){if(!ov){ov=document.createElement('div');document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click')});
      addEventListener('keydown',e=>{if(e.key!=='Escape'||!ov||ov.hidden||GXStory.now)return;const x=ov.querySelector('[data-gxc-esc]');if(x){e.stopPropagation();x.click()}},true)}
    ov.className='gxc gxj-on tw-map';ov.hidden=false;ov.innerHTML='<div class="gxc-screen"></div>';return ov.firstChild},
  exit(){shut();goPage('home')},close:shut,opts:()=>jopts,data:()=>({title:'The Far Light',acts:WATERS.map((w,i)=>({act:i+1,title:w.nm}))}),progress:()=>prog,save,
  chapters:()=>CH,byId:id=>CH[index(id)],rec:id=>{const r=P.v[id]=P.v[id]||{};return Object.defineProperties({},{tries:{get:()=>r.tries||0,set(n){r.tries=n}},beaten:{set(){},get:()=>won(id)||!!r.passed},passed:{set(x){r.passed=1}},stars:{set(){},get:()=>best(id)+1}})},
  isOpen:c=>open(index(c.id)),resolve:(c,easy)=>{tune(easy);const d=JSON.parse(JSON.stringify(c));if(easy)tune();return Object.assign(d,{easy:!!easy})},start:d=>{shut();sail(d.id,d.easy)}});
GXStory.init(Object.assign({story:window.JSTORY,theme:'tw-stage',lines:(id,ph,l)=>{const s=window.JSTORY.stops[id],v=byId(id);return ph==='before'&&s.off&&v&&!on(v)?s.off:l}},TWSTAGE));
function openMap(id){tune();view='map';GXJ.map();if(id)GXJ.card(CH[index(id)])}

// ---------------------------------------------------------------- my cabin: what I won, and the log of leviathans met
const DEF={sail:[['plain','Plain sail']],wood:[['oak','Oak hull']],chart:[['old','Old chart']],back:[['default','Lantern tile backs']]};
const gifts=k=>DEF[k].map(g=>[g[0],g[1],0]).concat(VOYAGES.map((v,i)=>v.gift&&v.gift[0]===k?[v.gift[1],v.gift[2],i+1]:null).filter(Boolean)),mineIs=(k,id,n)=>!n||P.got.includes(k+':'+id);
function giftArt(k,id){const c=(UI.setup||defaultSetup()).seats[0].col;return k==='sail'?`<img alt="" src="${junkURL(c,{me:1,wood:TWLOOK.wood,sail:id,uid:'g'+id})}">`:k==='wood'?`<img alt="" src="${junkURL(c,{me:1,wood:id,sail:TWLOOK.sail,uid:'w'+id})}">`:k==='chart'?`<img class="wide" alt="" src="media/table-${id==='old'?'default':id}.webp">`:k==='back'?`<img class="tall" alt="" src="media/back-${id}.webp">`:'<img alt="" src="media/ui-node-done.webp">'}
function cabin(){const pick=(k,t)=>`<section><h2>${t}</h2><div class="gf ${k}">${gifts(k).map(([id,nm,n])=>{const ok=mineIs(k,id,n),is=(k==='back'?P.look.back||'default':TWLOOK[k])===id;return `<button type="button" ${ok?`data-j="look" data-k="${k}" data-v="${id}"`:'disabled'} aria-pressed="${is}">${giftArt(k,id)}<span>${ok?nm:'Voyage '+n}</span></button>`}).join('')}</div></section>`;
  const met=LEV.filter(l=>P.met[l.id]).length;
  return `<div class="pg cab"><header><button type="button" class="bn bk" data-j="map"><span>Back</span></button><h1>My cabin</h1></header><div class="pgb">${pick('sail','Sails')}${pick('wood','Hulls')}${pick('chart','Charts')}${pick('back','Tile backs')}
   <section><h2>Leviathans met: ${met} of 10</h2><div class="mdl"><img alt="" src="models/leviathan.webp"><p>Every leviathan that rises on your chart is written down here.</p></div><div class="lg">${LEV.map(l=>P.met[l.id]?`<figure><img alt="" src="${l.id===8?'media/camp-saltshade.webp':l.id===9?'media/camp-crown.webp':levURL(l.id,140)}"><figcaption>${l.nm}</figcaption></figure>`:`<figure class="un"><img alt="" src="${levURL(l.id,140)}"><figcaption>Not met yet</figcaption></figure>`).join('')}</div></section></div></div>`}
function wear(k,id){P.look[k]=id;save();dress()}
function dress(){const l=P.look;window.TWBACK='back-'+(l.back||'default');TWLOOK.apply({chart:l.chart||'old',wood:l.wood||'oak',sail:l.sail||'plain'})}

// ---------------------------------------------------------------- sailing
function sail(id,ease){if(!id&&UI.jr){id=UI.jr.id;ease=UI.jr.ease}const v=byId(id),e=on(v),g=voyageGame(v,P.L,e,ease),cr=crew(v),s=defaultSetup();
  g.names=['You'].concat(cr.map(c=>c.nm));s.np=v.np;s.variant=g.variant;s.noMon=g.noMon;s.exp=g.exp;s.seats.forEach((x,i)=>{x.h=i===0;if(i&&cr[i-1])x.col=cr[i-1].col;x.lv=g.lv[i]||'normal'});
  startGame(JSON.parse(JSON.stringify(s)),{game:g,jr:{id:v.id,L:P.L,on:e,ease:!!ease,charms:charmsFor(ease),push:g.push}})}
function meet(){if(!G||typeof lessonOn==='function'&&lessonOn())return;let n=0;for(const m of G.mons)if(m.k==='L'&&!P.met[m.id]){P.met[m.id]=1;n=1}if(n)save()}
// a sinking with a charm left: hold everything and ask
function check(){const j=UI.jr;UI.charmAsk=!!(j&&j.charms>0&&UI.snap&&G&&!G.ships[0].alive&&!(G.over&&(G.over.win||[]).includes(0)))}
function charmHTML(){const j=UI.jr,c=causeOf(G.ships[0].out);return `<div class="prompt" data-charm="1"><h4>Osk's charm glows</h4><p>Your junk sank: ${esc(c.t)}</p><p>Take back your last move? The dice will fall differently.</p><div class="row"><button class="btn pri" data-j="charm">Use the charm (${j.charms} left)</button><button class="btn" data-j="sink">Let it sink</button></div></div>`}
function useCharm(yes){const j=UI.jr;UI.charmAsk=false;if(!yes){j.charms=0;overCheck();render();schedule();return}
  const n=--j.charms;j.used=1;rewindLast();G.rng=(G.rng^0x9E3779B9*(n+1))|0;saveAll();sfx('confirm')}
// the end of a voyage
const HINT={edge:'Turn inwards early: keep two squares between you and the edge.',mon:'Look where the gold line ends. A leviathan on that square is the end.',crush:'Do not stop next to a leviathan: it swims one square when it wakes.',block:'Keep one empty square between your bow and every leviathan.',collision:'Do not end on a line another junk is waiting on.',wave:'Stay out of the blue row, or cross it early while its number is low.',maelstrom:'The Maelstrom moves on calm rolls. Keep two squares away.',rift:'Lay the gate far from the edge.'};
function finish(){const j=UI.jr;if(!j||j.done)return;const v=byId(j.id),r=P.v[j.id]=P.v[j.id]||{},w=(G.over.win||[]).includes(0);j.done=w?'won':'lost';j.first=!won(j.id);
  if(w){const k=j.on||!v.ex?'full':'base';r[k]=Math.max(r[k]==null?-1:r[k],j.L);r.lost=0;if(v.gift){const id=v.gift[0]+':'+v.gift[1];if(!P.got.includes(id)){P.got.push(id);j.gift=v.gift;if(v.gift[0]!=='title')P.look[v.gift[0]]=v.gift[1]}}}
  else{r.lost=(r.lost||0)+1}save();if(j.gift)dress()}
// on the table: how it ended and why; then the scene, and the result on the map
function overHTML(){finish();const j=UI.jr,i=index(j.id),w=j.done==='won',c=w?null:causeOf(G.ships[0].out),v=byId(j.id);
  return `<div class="prompt jo" data-over="1"><div class="tw-endart ${w?'win':'lose'}" aria-hidden="true"></div><h4>${w?'Voyage '+(i+1)+' won':'You sank'}</h4>
   <p${w?'':' class="why"'}>${w?goalOf(v,voyageGame(v,j.L,j.on,j.ease)).replace(/^Be the last (.*) afloat\.$/,'You are the last $1 afloat.').replace(/^Stay afloat for (\d+) turns\.$/,'You stayed afloat for $1 turns.'):'<b>Why:</b> '+esc(up(c.t))}</p>
   <div class="row"><button class="btn pri" data-j="tell">Go on</button></div></div>`}
function tell(){const j=UI.jr,w=j.done==='won',c=w?null:causeOf(G.ships[0].out),id=j.id,ch_=CH[index(id)],r=rec(id);
  last={why:w?'':(HINT[c.k]||'Every captain sinks now and then.')};tune();showStart();
  const d=GXJ.prepare(ch_,j.ease);
  GXJ.result({def:d,won:w,first:w&&j.first,close:!!j.used,stars:w?j.L+1:0,got:[w,w&&best(id)>0,w&&best(id)>1],unlocks:w&&j.gift?ch_.unlock:[],losses:r.lost||0}).then(a=>{
    if(a==='retry'||a==='easier')return GXJ.play(id,{easy:a==='easier'||(j.ease&&a==='retry')});openMap(a==='next'&&CH[index(id)+1]?CH[index(id)+1].id:null)})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-j]');if(!b||b.disabled)return;const a=b.dataset.j,D=b.dataset;e.stopPropagation();sfx('click');
  if(a==='map'){UI.page='home';renderStart();openMap()}
  else if(a==='look'){const y=($('#start .pgb')||{}).scrollTop||0;wear(D.k,D.v);renderStart();const p=$('#start .pgb');if(p)p.scrollTop=y}
  else if(a==='charm')useCharm(true);else if(a==='sink')useCharm(false);else if(a==='tell')tell()},true);
// ---------------------------------------------------------------- joins to the table
{const _sg=startGame;startGame=function(s,o){UI.charmAsk=false;UI.jr=o&&o.jr||null;CAMP_PUSH=UI.jr&&UI.jr.push||null;return _sg.apply(this,arguments)};
 const _rs=resumeSaved;resumeSaved=function(){UI.charmAsk=false;UI.jr=lsGet('tw_ui1',{}).jr||null;CAMP_PUSH=UI.jr&&UI.jr.push||null;return _rs.apply(this,arguments)};
 const _ks=kitSync;kitSync=function(){const r=_ks.apply(this,arguments);try{meet()}catch(e){}return r};
 const _ss=showStart;showStart=function(){UI.charmAsk=false;UI.jr=null;view='map';shut();return _ss.apply(this,arguments)}}
dress();
tune();
window.TWT={ch:i=>CH[i],level:l=>{prog.level=l}};   // for journey-test.js
return {html:cabin,open:openMap,cabinOn:()=>view==='cabin',line,byId,index,sail,check,charmHTML,overHTML,finish,progress:P,won};
})();
