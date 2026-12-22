// ---------------------------------------------------------------- the journey (gx-campaign.js + gx-journey.js; stops: campaign.json, tables: journey-rules.js, map: place.js, people: folk.js)
// A stop is a normal game with its own table and rivals. Seat 1 is always the rival the stop is about.
const COURTS=[['clans',null],['nobility','c7'],['uprising','n6'],['gathering','c9']];   // the court I lead: a stop won brings its court along
function campCourt(){let f='clans';try{f=localStorage.getItem('tb_court')||f}catch(e){}return campCourts().includes(f)?f:'clans'}
function campCourts(){let ch={};try{ch=GXC.progress().ch}catch(e){}return COURTS.filter(c=>!c[1]||(ch[c[1]]&&ch[c[1]].beaten&&!ch[c[1]].passed)).map(c=>c[0])}
const campWho=id=>((window.CAMPAIGN.cast[id]||{}).name||id).replace(/^(Captain|Brother|Marshal|Mother|Steward|The) /,'').split(' ')[0];
function campOpts(def){const f=TBJ.factions(def,campCourt()),s=def.setup;
  return Object.assign({np:f.length,faction:f[0],seatFactions:f,levels:['normal'].concat(TBJ.levels(def,def.level)),guide:def.hints?'full':'off',camp:def},TBJ.options(def))}
// the table is laid: the rivals get their names, and the stop's own rule touches every seat alike
function campApply(def){if(!G)return;def.setup.rivals.forEach((r,i)=>{if(G.pl[i+1])G.pl[i+1].name=campWho(r[0])});TBJ.apply(G,def);
  if(def.stop.also)lg(def.stop.also,-1,'big')}
function campMetrics(g){const me=g.pl[0];const rivals=g.pl.slice(1).map(p=>p.inf);const won=!!(g.over&&g.over.winner===0);
  const cnt=re=>g.log.filter(e=>e.s===0&&re.test(e.t)).length;
  let gov=0;try{['relics','secrets','oaths'].forEach(k=>g.council[k].forEach(id=>{if(((id/100)|0)===0)gov++}))}catch(e){}
  return {won,score:me.inf,margin:me.inf-Math.max.apply(null,rivals),rounds:g.round,clashWins:cnt(/wins the Clash/),heraldHits:(g.infl&&g.infl[0]&&g.infl[0]['Herald Reward'])||0,
    kingdomCards:(me.ks||[]).filter(x=>x).length,siteBought:5-(me.site?me.site.length:5),governs:gov,favourUses:g.log.filter(e=>e.m&&e.m.k==='fav'&&e.m.s===0).length}}
function campIsWon(g){return !!(g.over&&g.over.winner===0)}
// how it ended, for the words after a stop
function campHow(){const m=G?campMetrics(G).margin:5;return m<=2?'close':m>=10?'big':''}
// the story on its stage (shell/gx-story.js): words journey-story.json, people folk.js, places scenes.js
const campTale=(function(){if(typeof GXStory==='undefined'||!window.JSTORY)return {};const HI=20;
  const fig=id=>TBFOLK.ids.includes(id)?{box:[120,184+(id==='stag'?HI:0)],size:id==='stag'?1.12:id==='halvard'||id==='ida'?1.05:id==='you'?.92:1,moods:['oh','sad','cross','sly','flat','laugh'],
    svg:m=>'<g transform="translate(0 '+(id==='stag'?HI:0)+')">'+TBFOLK.svg(id,m,{noArms:1,bare:m==='sad'})+'</g>',
    arms:{box:[24,60],pivot:[12,8],hand:[12,52],at:[[38,90+(id==='stag'?HI:0)],[82,90+(id==='stag'?HI:0)]],svg:TBFOLK.arm(id)}}:null;
  GXStory.init({story:window.JSTORY,theme:'tb-tale',figures:fig,things:n=>{const t=TBFOLK.thing(n);return t?{box:[60,60],svg:t}:null},backdrops:n=>({box:[1000,500],svg:TBSCENE.inner(n)}),colours:id=>(window.CAMPAIGN.cast[id]||{color:'#4e6c33'}).color});
  return GXStory.hooks({how:campHow})})();
function campOver(){if(!UI.camp||UI.campDone||typeof GXC==='undefined'||!GXC.active())return;UI.campDone=true;const g=G;
  setTimeout(()=>{if(G!==g||!GXC.active())return;try{clearSave()}catch(e){}GXC.finish(g)},window.CAMP_WAIT!=null?window.CAMP_WAIT:2200)}
function campLine(){try{const p=GXC.progress(),ch=window.CAMPAIGN.chapters,k=ch.findIndex(c=>!(p.ch[c.id]&&p.ch[c.id].beaten));return k<0?'All '+ch.length+' stops done':k?'Stop '+(k+1)+' of '+ch.length:'Why did the king walk out?'}catch(e){return ''}}
// old saves (ten chapters c1 to c10): what was won stays won; the new stops before the furthest old win count as passed, so nobody goes back
function campOldSave(){try{const k='gns-campaign-thornbound',P=JSON.parse(localStorage.getItem(k)||'null');if(!P||!P.ch||P.j)return;const ch=window.CAMPAIGN.chapters;let far=-1;ch.forEach((c,i)=>{if(P.ch[c.id]&&P.ch[c.id].beaten)far=i});
  for(let i=0;i<far;i++){const r=P.ch[ch[i].id]=P.ch[ch[i].id]||{};if(!r.beaten){r.beaten=r.passed=true;r.stars=0}}P.j=1;localStorage.setItem(k,JSON.stringify(P))}catch(e){}}
function campBtn(t,f){const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',f);return b}
function campChoose(){const own=campCourts(),now=campCourt();
  GXJ.sheet('My court','<h3>My court</h3><p class="gxj-line">Whose cards do you lead? Every court has its own strong cards, tactics and Favour. Against his own court a rival keeps it, and you lead the Reedfolk.</p><div class="tb-courts">'+COURTS.map(([f,c])=>{const ok=own.includes(f),i=c?window.CAMPAIGN.chapters.findIndex(x=>x.id===c)+1:0;
    return '<button type="button" data-court="'+f+'" aria-pressed="'+(f===now)+'"'+(ok?'':' disabled')+'><img src="media/emblem-'+f+'.webp" alt=""><span><b>'+esc(DD.FSHORT[f])+'</b><small>'+esc(ok?DD.FBLURB[f].split('. ').slice(1).join('. '):'Win stop '+i+' first.')+'</small></span></button>'}).join('')+'</div>',[],GXJ.shut);
  document.querySelectorAll('[data-court]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem('tb_court',b.dataset.court)}catch(e){}GXC.open()}))}
const FOLKAR=120/204,campFig=(id,m)=>TBFOLK.ids.includes(id)?{src:TBFOLK.pic(id,m||''),ar:FOLKAR}:null;
function campHooks(){return Object.assign({},window.TB_PLACE,{markName:'rose',done:'The king is home, and the hens have the throne.',
  figure:id=>campFig(id),me:()=>campFig('you'),face:id=>{const c=window.CAMPAIGN.cast[id];return c?{src:'media/'+c.portrait,ar:1}:null},
  mark:on=>on?'<path d="M4 16q-3 -1 -3 -4q4 -1 6 1zM20 16q3 -1 3 -4q-4 -1 -6 1z" fill="#6f8f4c" stroke="#23170f" stroke-width="1"/><circle cx="12" cy="10" r="8" fill="#d8455a" stroke="#23170f" stroke-width="1.4"/><circle cx="10.6" cy="8.8" r="4.6" fill="#ee7f8c" stroke="#8c2331" stroke-width="1"/><path d="M8.4 8.4q2 -3 4.4 0q-.6 2.6 -2.6 1.6" fill="none" stroke="#8c2331" stroke-width="1.2" stroke-linecap="round"/>':'<circle cx="12" cy="10" r="7.4" fill="#ddd0ac" stroke="#8a7a55" stroke-width="1.4"/><circle cx="12" cy="10" r="3" fill="none" stroke="#8a7a55" stroke-width="1.3"/>',
  startLine:d=>{const f=TBJ.factions(d,campCourt())[0];return !d.setup.lead&&f!=='clans'?'You lead the '+DD.FSHORT[f]+'.':''},
  levelSetup:d=>{d.setup.easier=!!d.easy},
  showReward:u=>u.type==='court'||u.type==='table'||u.type==='cardback',
  beforeStop:campTale.beforeStop,afterStop:campTale.afterStop,
  buttons:()=>[campBtn('My court',campChoose)].concat(innerWidth>=900?[campBtn('Learn to play',()=>{GXC.close();tutStart()})]:[])})}
function campInit(){if(typeof GXC==='undefined'||!window.CAMPAIGN)return;campOldSave();
  GXC.init({game:'thornbound',artBase:'media/',data:window.CAMPAIGN,journey:campHooks(),startChapter:def=>{hideStart();newGame('me',campOpts(def))},isWon:campIsWon,metrics:campMetrics,
    onExit(){showStart()},scores:g=>g.pl.map(p=>p.inf),seats:g=>g.pl.map((p,i)=>({name:p.name,me:i===0,ai:i?(UI.camp?UI.camp.opponent.aiLevel:p.ai):undefined}))})}
campInit();
